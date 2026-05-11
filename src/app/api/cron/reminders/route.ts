import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { sendDayBeforeReminder } from '@/lib/emails';

/**
 * Cron job: runs daily at 09:00 Albania time.
 * Sends reminder emails to guests checking in tomorrow.
 *
 * Vercel Cron config in vercel.json:
 * { "crons": [{ "path": "/api/cron/reminders", "schedule": "0 7 * * *" }] }
 * (7:00 UTC = 9:00 CEST Albania time)
 */
export async function GET(request: Request) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createServerClient();

  // Calculate tomorrow's date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // Find confirmed bookings checking in tomorrow that haven't been reminded
  const { data: bookings, error } = await supabase
    .from('bookings')
    .select(`
      *,
      guest:guests(*)
    `)
    .eq('status', 'confirmed')
    .eq('check_in', tomorrowStr)
    .eq('reminder_sent', false);

  if (error) {
    console.error('Cron error fetching bookings:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results = [];

  for (const booking of (bookings || [])) {
    try {
      // Send reminder email
      await sendDayBeforeReminder(booking, booking.guest);

      // Mark as reminded
      await supabase
        .from('bookings')
        .update({ reminder_sent: true, status: 'reminded' })
        .eq('id', booking.id);

      results.push({ booking_id: booking.id, status: 'sent' });
    } catch (err) {
      console.error(`Reminder failed for booking ${booking.id}:`, err);
      results.push({ booking_id: booking.id, status: 'failed', error: String(err) });
    }
  }

  return NextResponse.json({
    date: tomorrowStr,
    total: bookings?.length || 0,
    results,
  });
}
