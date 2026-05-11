import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

// GET — list blocked dates, optionally filtered by room_id
export async function GET(request: Request) {
  const supabase = await createServerClient();
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get('room_id');

  let query = supabase
    .from('blocked_dates')
    .select('*, room:rooms(id, name, slug)')
    .order('blocked_date');

  if (roomId) query = query.eq('room_id', roomId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data || []);
}

// POST — block one or more dates for a room
export async function POST(request: Request) {
  const supabase = await createServerClient();
  const body = await request.json();
  const { room_id, dates, reason } = body;

  if (!room_id || !dates || !Array.isArray(dates) || dates.length === 0) {
    return NextResponse.json({ error: 'room_id and dates[] required' }, { status: 400 });
  }

  const rows = dates.map((d: string) => ({
    room_id,
    blocked_date: d,
    reason: reason || 'blocked',
  }));

  const { error } = await supabase
    .from('blocked_dates')
    .upsert(rows, { onConflict: 'room_id,blocked_date', ignoreDuplicates: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true, count: rows.length }, { status: 201 });
}

// DELETE — unblock a specific blocked_date entry
export async function DELETE(request: Request) {
  const supabase = await createServerClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  const { error } = await supabase.from('blocked_dates').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
