import { createServerClient } from './supabase/server';
import type { AvailabilityResponse } from '@/types';

/**
 * Check availability for a specific room type over a date range.
 * Returns whether the room is available and remaining inventory.
 */
export async function checkAvailability(
  roomId: string,
  checkIn: string,
  checkOut: string
): Promise<AvailabilityResponse> {
  const supabase = await createServerClient();

  // 1. Get room inventory
  const { data: room } = await supabase
    .from('rooms')
    .select('total_inventory, max_guests')
    .eq('id', roomId)
    .single();

  if (!room) {
    return { room_id: roomId, available: false, remaining: 0, price_per_night: 0, total_price: 0, min_nights: 2 };
  }

  // 2. Count overlapping confirmed/pending bookings for this room type
  const { data: overlapping } = await supabase
    .from('booking_rooms')
    .select(`
      booking_id,
      bookings!inner (status, check_in, check_out)
    `)
    .eq('room_id', roomId)
    .in('bookings.status', ['pending', 'confirmed', 'reminded']);

  // Filter for actual date overlap
  const overlapCount = (overlapping || []).filter((br: any) => {
    const bCheckIn = br.bookings.check_in;
    const bCheckOut = br.bookings.check_out;
    return bCheckIn < checkOut && bCheckOut > checkIn;
  }).length;

  // 3. Check blocked dates
  const { data: blocked } = await supabase
    .from('blocked_dates')
    .select('blocked_date')
    .eq('room_id', roomId)
    .gte('blocked_date', checkIn)
    .lt('blocked_date', checkOut);

  const hasBlocked = (blocked || []).length > 0;

  // 4. Calculate remaining
  const remaining = room.total_inventory - overlapCount;
  const available = remaining > 0 && !hasBlocked;

  // 5. Calculate pricing
  const { pricePerNight, totalPrice } = await calculatePrice(roomId, checkIn, checkOut);

  // 6. Get min nights
  const { data: seasonRule } = await supabase
    .from('seasonal_rules')
    .select('min_nights')
    .lte('start_date', checkIn)
    .gte('end_date', checkIn)
    .limit(1)
    .single();

  return {
    room_id: roomId,
    available,
    remaining,
    price_per_night: pricePerNight,
    total_price: totalPrice,
    min_nights: seasonRule?.min_nights || 2,
  };
}

/**
 * Calculate the price for a room over a date range.
 * Uses seasonal pricing if available, with per-night calculation
 * to handle bookings that span multiple seasons.
 */
export async function calculatePrice(
  roomId: string,
  checkIn: string,
  checkOut: string
): Promise<{ pricePerNight: number; totalPrice: number; nights: number }> {
  const supabase = await createServerClient();
  const nights = Math.round(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000
  );

  // Get all seasonal pricing for this room
  const { data: allPricing } = await supabase
    .from('seasonal_pricing')
    .select(`
      price_per_night,
      seasonal_rules!inner (start_date, end_date)
    `)
    .eq('room_id', roomId);

  // Calculate total by checking each night
  let total = 0;
  let firstNightPrice = 0;
  const currentDate = new Date(checkIn);
  const endDate = new Date(checkOut);

  while (currentDate < endDate) {
    const dateStr = currentDate.toISOString().split('T')[0];

    // Find matching season
    const match = (allPricing || []).find((p: any) => {
      return dateStr >= p.seasonal_rules.start_date && dateStr <= p.seasonal_rules.end_date;
    });

    const nightPrice = match ? match.price_per_night : 0;
    total += nightPrice;
    if (firstNightPrice === 0) firstNightPrice = nightPrice;

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return {
    pricePerNight: firstNightPrice,
    totalPrice: total,
    nights,
  };
}
