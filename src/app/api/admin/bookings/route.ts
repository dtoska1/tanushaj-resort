import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { sendBookingApproved, sendBookingRejected } from '@/lib/emails';

// GET /api/admin/bookings — list all bookings with filters
export async function GET(request: Request) {
  const supabase = await createServerClient();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  let query = supabase
    .from('bookings')
    .select(`
      *,
      guest:guests(*),
      rooms:booking_rooms(*, room:rooms(*))
    `)
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);
  if (from) query = query.gte('check_in', from);
  if (to) query = query.lte('check_in', to);

  const { data, error } = await query.limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// PATCH /api/admin/bookings — update booking status
export async function PATCH(request: Request) {
  const supabase = await createServerClient();
  const body = await request.json();
  const { booking_id, action, staff_notes } = body;

  if (!booking_id || !action) {
    return NextResponse.json({ error: 'booking_id and action required' }, { status: 400 });
  }

  // Fetch booking with guest and rooms
  const { data: booking } = await supabase
    .from('bookings')
    .select(`
      *,
      guest:guests(*),
      rooms:booking_rooms(*, room:rooms(*))
    `)
    .eq('id', booking_id)
    .single();

  if (!booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
  }

  const updates: any = { updated_at: new Date().toISOString() };

  switch (action) {
    case 'approve':
      updates.status = 'confirmed';
      updates.confirmed_at = new Date().toISOString();
      break;

    case 'reject':
      updates.status = 'rejected';
      break;

    case 'check_in':
      updates.status = 'checked_in';
      break;

    case 'no_show':
      updates.status = 'no_show';
      updates.no_show_fee = booking.estimated_total;
      break;

    case 'cancel':
      updates.status = 'cancelled';
      updates.cancelled_at = new Date().toISOString();
      updates.cancel_reason = body.cancel_reason || 'Cancelled by reception';
      break;

    case 'whatsapp_confirm':
      updates.whatsapp_confirmed = true;
      break;

    case 'complete':
      updates.status = 'completed';
      break;

    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  if (staff_notes !== undefined) {
    updates.staff_notes = staff_notes;
  }

  const { error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', booking_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Send emails for relevant actions
  if (action === 'approve') {
    console.log('[approve] Sending approval email');
    console.log('[approve] RESEND_API_KEY exists:', !!process.env.RESEND_API_KEY);
    console.log('[approve] Guest email:', booking.guest?.email);
    try {
      const emailResult = await sendBookingApproved(booking, booking.guest, booking.rooms);
      console.log('[approve] sendBookingApproved result:', JSON.stringify(emailResult));
    } catch (emailErr) {
      console.error('[approve] sendBookingApproved threw:', emailErr);
    }
  } else if (action === 'reject') {
    console.log('[reject] Sending rejection email to:', booking.guest?.email);
    try {
      const emailResult = await sendBookingRejected(booking, booking.guest, booking.rooms);
      console.log('[reject] sendBookingRejected result:', JSON.stringify(emailResult));
    } catch (emailErr) {
      console.error('[reject] sendBookingRejected threw:', emailErr);
    }
  }

  return NextResponse.json({ success: true, status: updates.status });
}
