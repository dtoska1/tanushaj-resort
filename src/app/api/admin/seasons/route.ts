import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

// GET — list all seasons with pricing for each room
export async function GET() {
  const supabase = await createServerClient();

  const [seasonsResult, pricingResult, roomsResult] = await Promise.all([
    supabase.from('seasonal_rules').select('*').order('start_date'),
    supabase.from('seasonal_pricing').select('*, room:rooms(id, name, slug, max_guests)'),
    supabase.from('rooms').select('id, name, slug, max_guests').eq('is_active', true).order('sort_order'),
  ]);

  if (seasonsResult.error) {
    return NextResponse.json({ error: seasonsResult.error.message }, { status: 500 });
  }

  // Attach pricing to each season
  const seasons = (seasonsResult.data || []).map((s: any) => ({
    ...s,
    pricing: (pricingResult.data || [])
      .filter((p: any) => p.season_id === s.id)
      .map((p: any) => ({
        id: p.id,
        room_id: p.room_id,
        room_name: p.room?.name,
        room_slug: p.room?.slug,
        price_per_night: p.price_per_night,
      })),
  }));

  return NextResponse.json({ seasons, rooms: roomsResult.data || [] });
}

// POST — create a new season with optional pricing
export async function POST(request: Request) {
  const supabase = await createServerClient();
  const body = await request.json();
  const { season_name, start_date, end_date, min_nights, pricing } = body;

  if (!season_name || !start_date || !end_date || !min_nights) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const { data: season, error } = await supabase
    .from('seasonal_rules')
    .insert({ season_name, start_date, end_date, min_nights })
    .select()
    .single();

  if (error || !season) {
    return NextResponse.json({ error: error?.message }, { status: 500 });
  }

  // Insert pricing if provided
  if (pricing && Array.isArray(pricing) && pricing.length > 0) {
    const rows = pricing.map((p: any) => ({
      season_id: season.id,
      room_id: p.room_id,
      price_per_night: p.price_per_night,
    }));
    await supabase.from('seasonal_pricing').insert(rows);
  }

  return NextResponse.json({ success: true, season }, { status: 201 });
}

// PATCH — update a season's fields and/or pricing
export async function PATCH(request: Request) {
  const supabase = await createServerClient();
  const body = await request.json();
  const { season_id, season_name, start_date, end_date, min_nights, pricing } = body;

  if (!season_id) {
    return NextResponse.json({ error: 'season_id required' }, { status: 400 });
  }

  // Update the season rule
  const updates: Record<string, any> = {};
  if (season_name !== undefined) updates.season_name = season_name;
  if (start_date !== undefined) updates.start_date = start_date;
  if (end_date !== undefined) updates.end_date = end_date;
  if (min_nights !== undefined) updates.min_nights = min_nights;

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase
      .from('seasonal_rules')
      .update(updates)
      .eq('id', season_id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Upsert pricing rows (by pricing row id if present, else by season+room)
  if (pricing && Array.isArray(pricing)) {
    for (const p of pricing) {
      if (p.id) {
        await supabase
          .from('seasonal_pricing')
          .update({ price_per_night: p.price_per_night })
          .eq('id', p.id);
      } else {
        await supabase.from('seasonal_pricing').upsert({
          season_id,
          room_id: p.room_id,
          price_per_night: p.price_per_night,
        }, { onConflict: 'season_id,room_id' });
      }
    }
  }

  return NextResponse.json({ success: true });
}

// DELETE — remove a season and its pricing
export async function DELETE(request: Request) {
  const supabase = await createServerClient();
  const { searchParams } = new URL(request.url);
  const season_id = searchParams.get('season_id');

  if (!season_id) {
    return NextResponse.json({ error: 'season_id required' }, { status: 400 });
  }

  // Cascade delete pricing first
  await supabase.from('seasonal_pricing').delete().eq('season_id', season_id);
  const { error } = await supabase.from('seasonal_rules').delete().eq('id', season_id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
