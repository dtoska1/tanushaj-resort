import { NextResponse } from 'next/server';
import { checkAvailability, calculateBookingPrice } from '@/lib/availability';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomIds = searchParams.get('rooms')?.split(',') || [];
  const checkIn = searchParams.get('check_in');
  const checkOut = searchParams.get('check_out');
  const totalGuests = Number(searchParams.get('total_guests') ?? 0);

  if (!checkIn || !checkOut) {
    return NextResponse.json({ error: 'check_in and check_out required' }, { status: 400 });
  }

  // If no specific rooms, check all active rooms
  if (roomIds.length === 0 || (roomIds.length === 1 && roomIds[0] === '')) {
    const supabase = createAdminClient();
    const { data: rooms } = await supabase
      .from('rooms')
      .select('id')
      .eq('is_active', true);

    if (rooms) {
      roomIds.length = 0;
      rooms.forEach(r => roomIds.push(r.id));
    }
  }

  const [roomResults, priceResult] = await Promise.all([
    Promise.all(roomIds.map(id => checkAvailability(id, checkIn, checkOut))),
    totalGuests >= 2
      ? calculateBookingPrice(checkIn, checkOut, totalGuests)
      : Promise.resolve(null),
  ]);

  return NextResponse.json({
    rooms: roomResults,
    total_price: priceResult?.total ?? null,
    breakdown: priceResult?.breakdown ?? null,
  });
}
