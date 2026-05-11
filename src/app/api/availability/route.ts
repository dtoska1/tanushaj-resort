import { NextResponse } from 'next/server';
import { checkAvailability } from '@/lib/availability';
import { createServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomIds = searchParams.get('rooms')?.split(',') || [];
  const checkIn = searchParams.get('check_in');
  const checkOut = searchParams.get('check_out');

  if (!checkIn || !checkOut) {
    return NextResponse.json({ error: 'check_in and check_out required' }, { status: 400 });
  }

  // If no specific rooms, check all active rooms
  if (roomIds.length === 0 || (roomIds.length === 1 && roomIds[0] === '')) {
    const supabase = await createServerClient();
    const { data: rooms } = await supabase
      .from('rooms')
      .select('id')
      .eq('is_active', true);

    if (rooms) {
      roomIds.length = 0;
      rooms.forEach(r => roomIds.push(r.id));
    }
  }

  const results = await Promise.all(
    roomIds.map(id => checkAvailability(id, checkIn, checkOut))
  );

  return NextResponse.json(results);
}
