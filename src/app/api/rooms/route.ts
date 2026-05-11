import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await createServerClient();
  const { searchParams } = new URL(request.url);
  const checkIn = searchParams.get('check_in');
  const checkOut = searchParams.get('check_out');

  // Get active rooms
  const { data: rooms, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // If dates provided, include pricing
  if (checkIn && checkOut) {
    const { data: pricing } = await supabase
      .from('seasonal_pricing')
      .select(`
        room_id,
        price_per_night,
        seasonal_rules!inner (start_date, end_date, season_name)
      `)
      .lte('seasonal_rules.start_date', checkIn)
      .gte('seasonal_rules.end_date', checkIn);

    const priceMap: Record<string, number> = {};
    (pricing || []).forEach((p: any) => {
      priceMap[p.room_id] = p.price_per_night;
    });

    const roomsWithPricing = rooms?.map(room => ({
      ...room,
      price_per_night: priceMap[room.id] || 0,
    }));

    return NextResponse.json(roomsWithPricing);
  }

  return NextResponse.json(rooms);
}
