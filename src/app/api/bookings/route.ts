import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { calculatePrice } from '@/lib/availability';
import { validateMinNights } from '@/lib/min-nights';
import { sendGuestConfirmation, sendReceptionAlert } from '@/lib/emails';
import { z } from 'zod';

// Validation schema
const BookingSchema = z.object({
  check_in: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  check_out: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  total_guests: z.number().min(1).max(11),
  rooms: z.array(z.object({
    room_id: z.string().uuid(),
    guests_in_room: z.number().min(1),
  })).min(1).max(4),
  guest: z.object({
    first_name: z.string().min(1).max(100),
    last_name: z.string().min(1).max(100),
    email: z.string().email(),
    phone: z.string().min(5).max(30),
    country: z.string().min(1).max(100),
  }),
});

export async function POST(request: Request) {
  const supabase = await createServerClient();

  // 1. Parse and validate request
  let body;
  try {
    body = BookingSchema.parse(await request.json());
  } catch (err: any) {
    return NextResponse.json({ error: 'Invalid request', details: err.errors }, { status: 400 });
  }

  // 2. Validate dates
  if (new Date(body.check_out) <= new Date(body.check_in)) {
    return NextResponse.json({ error: 'Check-out must be after check-in' }, { status: 400 });
  }

  // Don't allow booking in the past
  const today = new Date().toISOString().split('T')[0];
  if (body.check_in < today) {
    return NextResponse.json({ error: 'Cannot book dates in the past' }, { status: 400 });
  }

  // 3. Validate minimum nights
  const minNightsCheck = await validateMinNights(body.check_in, body.check_out);
  if (!minNightsCheck.valid) {
    return NextResponse.json({
      error: `Minimum ${minNightsCheck.minNights} nights required for these dates. You selected ${minNightsCheck.actualNights}.`,
    }, { status: 400 });
  }

  // 4. Validate guest count matches room allocation
  const allocatedGuests = body.rooms.reduce((sum, r) => sum + r.guests_in_room, 0);
  if (allocatedGuests !== body.total_guests) {
    return NextResponse.json({
      error: `Guest allocation (${allocatedGuests}) doesn't match total guests (${body.total_guests}).`,
    }, { status: 400 });
  }

  // 5. Validate per-room capacity against DB max_guests
  for (const r of body.rooms) {
    const { data: roomData } = await supabase
      .from('rooms')
      .select('name, max_guests')
      .eq('id', r.room_id)
      .single();

    if (!roomData) {
      return NextResponse.json({ error: `Room not found.` }, { status: 400 });
    }

    if (r.guests_in_room > roomData.max_guests) {
      return NextResponse.json({
        error: `${roomData.name} holds up to ${roomData.max_guests} guests; you requested ${r.guests_in_room}.`,
      }, { status: 400 });
    }
  }

  // 6. Calculate total price
  let estimatedTotal = 0;
  const roomsWithPricing = [];
  for (const room of body.rooms) {
    const pricing = await calculatePrice(room.room_id, body.check_in, body.check_out);
    estimatedTotal += pricing.totalPrice;
    roomsWithPricing.push({ ...room, price_per_night: pricing.pricePerNight });
  }

  const totalNights = minNightsCheck.actualNights;

  // 8. Create or find guest
  let guestId: string;
  const { data: existingGuest } = await supabase
    .from('guests')
    .select('id')
    .eq('email', body.guest.email)
    .eq('phone', body.guest.phone)
    .limit(1)
    .single();

  if (existingGuest) {
    guestId = existingGuest.id;
    // Update guest info and increment bookings
    await supabase
      .from('guests')
      .update({
        first_name: body.guest.first_name,
        last_name: body.guest.last_name,
        country: body.guest.country,
        total_bookings: (existingGuest as any).total_bookings + 1,
      })
      .eq('id', guestId);
  } else {
    const { data: newGuest, error: guestError } = await supabase
      .from('guests')
      .insert({
        first_name: body.guest.first_name,
        last_name: body.guest.last_name,
        email: body.guest.email,
        phone: body.guest.phone,
        country: body.guest.country,
        total_bookings: 1,
      })
      .select('id')
      .single();

    if (guestError || !newGuest) {
      return NextResponse.json({ error: 'Failed to create guest record' }, { status: 500 });
    }
    guestId = newGuest.id;
  }

  // 8. Create booking
  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .insert({
      status: 'pending',
      check_in: body.check_in,
      check_out: body.check_out,
      total_guests: body.total_guests,
      total_nights: totalNights,
      estimated_total: estimatedTotal,
      guest_id: guestId,
    })
    .select('*')
    .single();

  if (bookingError || !booking) {
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }

  // 9. Create booking_rooms
  const bookingRoomsInsert = roomsWithPricing.map(r => ({
    booking_id: booking.id,
    room_id: r.room_id,
    guests_in_room: r.guests_in_room,
    price_per_night: r.price_per_night,
  }));

  const { error: roomsError } = await supabase
    .from('booking_rooms')
    .insert(bookingRoomsInsert);

  if (roomsError) {
    // Rollback booking
    await supabase.from('bookings').delete().eq('id', booking.id);
    return NextResponse.json({ error: 'Failed to assign rooms' }, { status: 500 });
  }

  // 10. Fetch full booking with rooms for emails
  const { data: fullBookingRooms } = await supabase
    .from('booking_rooms')
    .select('*, room:rooms(*)')
    .eq('booking_id', booking.id);

  // 11. Send emails (non-blocking)
  const guest = body.guest;
  Promise.allSettled([
    sendGuestConfirmation(booking, guest, fullBookingRooms || []),
    sendReceptionAlert(booking, guest, fullBookingRooms || []),
  ]).then(results => {
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        console.error(`Email ${i} failed:`, r.reason);
      }
    });
  });

  // 12. Return success
  return NextResponse.json({
    success: true,
    booking_id: booking.id,
    check_in: booking.check_in,
    check_out: booking.check_out,
    total_nights: booking.total_nights,
    estimated_total: booking.estimated_total,
    status: booking.status,
  }, { status: 201 });
}
