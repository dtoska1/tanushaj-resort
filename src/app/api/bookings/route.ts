import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { calculateBookingPrice } from '@/lib/availability';
import { validateMinNights } from '@/lib/min-nights';
import { sendGuestConfirmation, sendReceptionAlert } from '@/lib/emails';
import { z } from 'zod';

// Validation schema
const BookingSchema = z.object({
  check_in: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  check_out: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  total_guests: z.number().min(2).max(11),
  rooms: z.array(z.object({
    room_id: z.string().uuid(),
    guests_in_room: z.number().min(1),
  })).min(1).max(4),
  guest: z.object({
    first_name: z.string().min(1).max(100),
    last_name: z.string().min(1).max(100),
    email: z.string().email(),
    phone: z.string().min(5).max(30),
    country: z.string().max(100).optional(),
  }),
});

// Forced room assignment by guest count
const AUTO_ASSIGN: Record<number, string> = {
  2: 'standard-double',
  3: 'triple-room',
  4: 'deluxe-suite',
  5: 'premium-suite',
};

export async function POST(request: Request) {
  const supabase = createAdminClient();

  // 1. Parse and validate request
  let body;
  try {
    body = BookingSchema.parse(await request.json());
  } catch (err: any) {
    return NextResponse.json({ error: 'Invalid request', details: err.errors }, { status: 400 });
  }

  // 2. Minimum 2 guests
  if (body.total_guests < 2) {
    return NextResponse.json({ error: 'Minimum 2 guests required.' }, { status: 400 });
  }

  // 3. Validate dates
  if (new Date(body.check_out) <= new Date(body.check_in)) {
    return NextResponse.json({ error: 'Check-out must be after check-in' }, { status: 400 });
  }

  const today = new Date().toISOString().split('T')[0];
  if (body.check_in < today) {
    return NextResponse.json({ error: 'Cannot book dates in the past' }, { status: 400 });
  }

  // 4. Validate minimum nights
  const minNightsCheck = await validateMinNights(body.check_in, body.check_out);
  if (!minNightsCheck.valid) {
    return NextResponse.json({
      error: `Minimum ${minNightsCheck.minNights} nights required for these dates. You selected ${minNightsCheck.actualNights}.`,
    }, { status: 400 });
  }

  // 5. Validate guest count matches room allocation
  const allocatedGuests = body.rooms.reduce((sum, r) => sum + r.guests_in_room, 0);
  if (allocatedGuests !== body.total_guests) {
    return NextResponse.json({
      error: `Guest allocation (${allocatedGuests}) doesn't match total guests (${body.total_guests}).`,
    }, { status: 400 });
  }

  // 6. Enforce auto-assignment for 2–5 guests
  if (body.total_guests <= 5) {
    if (body.rooms.length !== 1) {
      return NextResponse.json(
        { error: 'For 2–5 guests, exactly one room must be assigned.' },
        { status: 400 }
      );
    }
    const expectedSlug = AUTO_ASSIGN[body.total_guests];
    const { data: roomCheck } = await supabase
      .from('rooms')
      .select('slug, name')
      .eq('id', body.rooms[0].room_id)
      .single();
    if (roomCheck?.slug !== expectedSlug) {
      const { data: expectedRoom } = await supabase
        .from('rooms')
        .select('name')
        .eq('slug', expectedSlug)
        .single();
      return NextResponse.json(
        { error: `For ${body.total_guests} guests, the assigned room is ${expectedRoom?.name ?? expectedSlug}.` },
        { status: 400 }
      );
    }
  }

  // 7. Capacity safety check
  for (const r of body.rooms) {
    const { data: roomData } = await supabase
      .from('rooms')
      .select('name, max_guests')
      .eq('id', r.room_id)
      .single();

    if (!roomData) {
      return NextResponse.json({ error: 'Room not found.' }, { status: 400 });
    }
    if (r.guests_in_room > roomData.max_guests) {
      return NextResponse.json({
        error: `${roomData.name} holds up to ${roomData.max_guests} guests; you requested ${r.guests_in_room}.`,
      }, { status: 400 });
    }
  }

  // 8. Calculate total price server-side
  const { total: estimatedTotal } = await calculateBookingPrice(
    body.check_in, body.check_out, body.total_guests
  );

  const totalNights = minNightsCheck.actualNights;

  // 9. Create or find guest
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

  // 10. Create booking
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

  // 11. Create booking_rooms
  const { error: roomsError } = await supabase
    .from('booking_rooms')
    .insert(body.rooms.map(r => ({
      booking_id: booking.id,
      room_id: r.room_id,
      guests_in_room: r.guests_in_room,
      price_per_night: 0, // pricing is now at booking level
    })));

  if (roomsError) {
    await supabase.from('bookings').delete().eq('id', booking.id);
    return NextResponse.json({ error: 'Failed to assign rooms' }, { status: 500 });
  }

  // 12. Fetch full booking with rooms for emails
  const { data: fullBookingRooms } = await supabase
    .from('booking_rooms')
    .select('*, room:rooms(*)')
    .eq('booking_id', booking.id);

  // 13. Send emails (non-blocking)
  const guest = body.guest;
  Promise.allSettled([
    sendGuestConfirmation(booking, guest, fullBookingRooms || []),
    sendReceptionAlert(booking, guest, fullBookingRooms || []),
  ]).then(results => {
    results.forEach((r, i) => {
      if (r.status === 'rejected') console.error(`Email ${i} failed:`, r.reason);
    });
  });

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
