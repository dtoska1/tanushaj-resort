import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

// GET — list all seasons
export async function GET() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('seasonal_rules')
    .select('*')
    .order('start_date');

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ seasons: data || [] });
}

// POST — create a new season
export async function POST(request: Request) {
  const supabase = createAdminClient();
  const body = await request.json();
  const { season_name, start_date, end_date, min_nights, price_per_person } = body;

  if (!season_name || !start_date || !end_date || !min_nights) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const { data: season, error } = await supabase
    .from('seasonal_rules')
    .insert({ season_name, start_date, end_date, min_nights, price_per_person: price_per_person ?? 0 })
    .select()
    .single();

  if (error || !season) return NextResponse.json({ error: error?.message }, { status: 500 });
  return NextResponse.json({ success: true, season }, { status: 201 });
}

// PATCH — update a season
export async function PATCH(request: Request) {
  const supabase = createAdminClient();
  const body = await request.json();
  const { season_id, season_name, start_date, end_date, min_nights, price_per_person } = body;

  if (!season_id) return NextResponse.json({ error: 'season_id required' }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (season_name !== undefined)     updates.season_name = season_name;
  if (start_date !== undefined)      updates.start_date = start_date;
  if (end_date !== undefined)        updates.end_date = end_date;
  if (min_nights !== undefined)      updates.min_nights = min_nights;
  if (price_per_person !== undefined) updates.price_per_person = price_per_person;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ success: true });
  }

  const { error } = await supabase
    .from('seasonal_rules')
    .update(updates)
    .eq('id', season_id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

// DELETE — remove a season
export async function DELETE(request: Request) {
  const supabase = createAdminClient();
  const { searchParams } = new URL(request.url);
  const season_id = searchParams.get('season_id');

  if (!season_id) return NextResponse.json({ error: 'season_id required' }, { status: 400 });

  const { error } = await supabase.from('seasonal_rules').delete().eq('id', season_id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
