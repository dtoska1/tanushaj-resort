import { createAdminClient } from './supabase/server';
import type { AvailabilityResponse } from '@/types';

/**
 * Calculate total price and average per-person nightly rate for a stay.
 * Iterates night-by-night to handle bookings that span multiple seasons.
 */
export async function calculateBookingPrice(
  checkIn: string,
  checkOut: string,
  totalGuests: number
): Promise<{ total: number; pricePerPerson: number; breakdown: Array<{ date: string; price_per_person: number }> }> {
  const supabase = createAdminClient();
  const { data: rules } = await supabase
    .from('seasonal_rules')
    .select('start_date, end_date, price_per_person');

  let totalPP = 0;
  const breakdown: Array<{ date: string; price_per_person: number }> = [];
  const current = new Date(checkIn);
  const end = new Date(checkOut);

  while (current < end) {
    const dateStr = current.toISOString().slice(0, 10);
    const rule = (rules || []).find(r => dateStr >= r.start_date && dateStr <= r.end_date);
    const ppp = rule?.price_per_person ?? 0;
    totalPP += ppp;
    breakdown.push({ date: dateStr, price_per_person: ppp });
    current.setDate(current.getDate() + 1);
  }

  const nightCount = breakdown.length;
  const avgPP = nightCount > 0 ? totalPP / nightCount : 0;
  return {
    total: Math.round(totalPP * totalGuests * 100) / 100,
    pricePerPerson: Math.round(avgPP * 100) / 100,
    breakdown,
  };
}

/**
 * Check room availability and get per-person pricing for the check-in season.
 */
export async function checkAvailability(
  roomId: string,
  checkIn: string,
  checkOut: string
): Promise<AvailabilityResponse> {
  const supabase = createAdminClient();

  // 1. Get room inventory
  const { data: room } = await supabase
    .from('rooms')
    .select('total_inventory, max_guests')
    .eq('id', roomId)
    .single();

  if (!room) {
    return { room_id: roomId, available: false, remaining: 0, price_per_person_per_night: 0, min_nights: 2 };
  }

  // 2. Count overlapping confirmed/pending bookings for this room
  const { data: overlapping } = await supabase
    .from('booking_rooms')
    .select(`booking_id, bookings!inner (status, check_in, check_out)`)
    .eq('room_id', roomId)
    .in('bookings.status', ['pending', 'confirmed', 'reminded']);

  const overlapCount = (overlapping || []).filter((br: any) => {
    const bIn = br.bookings.check_in;
    const bOut = br.bookings.check_out;
    return bIn < checkOut && bOut > checkIn;
  }).length;

  // 3. Check blocked dates
  const { data: blocked } = await supabase
    .from('blocked_dates')
    .select('blocked_date')
    .eq('room_id', roomId)
    .gte('blocked_date', checkIn)
    .lt('blocked_date', checkOut);

  const remaining = room.total_inventory - overlapCount;
  const available = remaining > 0 && (blocked || []).length === 0;

  // 4. Get price and min-nights from the check-in season
  const { data: seasonRule } = await supabase
    .from('seasonal_rules')
    .select('min_nights, price_per_person')
    .lte('start_date', checkIn)
    .gte('end_date', checkIn)
    .limit(1)
    .single();

  return {
    room_id: roomId,
    available,
    remaining,
    price_per_person_per_night: seasonRule?.price_per_person ?? 0,
    min_nights: seasonRule?.min_nights ?? 2,
  };
}
