import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createServerClient();
  const today = new Date().toISOString().split('T')[0];
  const weekEnd = new Date();
  weekEnd.setDate(weekEnd.getDate() + 7);
  const weekEndStr = weekEnd.toISOString().split('T')[0];

  const [pendingResult, arrivalsResult, weekResult, rooms] = await Promise.all([
    // Pending approvals
    supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),

    // Today's arrivals (confirmed or reminded)
    supabase
      .from('bookings')
      .select(`
        *,
        guest:guests(first_name, last_name, phone),
        rooms:booking_rooms(guests_in_room, room:rooms(name))
      `)
      .eq('check_in', today)
      .in('status', ['confirmed', 'reminded', 'checked_in']),

    // This week's bookings count
    supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .gte('check_in', today)
      .lte('check_in', weekEndStr)
      .in('status', ['pending', 'confirmed', 'reminded', 'checked_in']),

    // All rooms for occupancy
    supabase.from('rooms').select('id, name, total_inventory, slug').eq('is_active', true),
  ]);

  // Occupancy next 14 days: count occupied nights per room
  const next14End = new Date();
  next14End.setDate(next14End.getDate() + 14);
  const next14EndStr = next14End.toISOString().split('T')[0];

  const { data: overlapping } = await supabase
    .from('booking_rooms')
    .select('room_id, booking:bookings!inner(check_in, check_out, status)')
    .in('booking.status', ['confirmed', 'reminded', 'checked_in'])
    .lt('booking.check_in', next14EndStr)
    .gt('booking.check_out', today);

  const roomList = rooms.data || [];
  const totalSlots = roomList.reduce((s: number, r: any) => s + r.total_inventory * 14, 0);
  let occupiedSlots = 0;
  (overlapping || []).forEach((br: any) => {
    const ci = new Date(br.booking.check_in);
    const co = new Date(br.booking.check_out);
    const start = ci < new Date(today) ? new Date(today) : ci;
    const end = co > next14End ? next14End : co;
    const nights = Math.max(0, Math.round((end.getTime() - start.getTime()) / 86400000));
    occupiedSlots += nights;
  });
  const occupancyRate = totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;

  return NextResponse.json({
    pending_count: pendingResult.count ?? 0,
    todays_arrivals: arrivalsResult.data ?? [],
    week_bookings_count: weekResult.count ?? 0,
    occupancy_rate: occupancyRate,
  });
}
