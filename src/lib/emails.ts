import { Resend } from 'resend';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export async function sendEmail({ to, subject, html, replyTo }: SendEmailParams) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Tanushaj Beach Resort <reservations@tanushajresort.com>',
      to,
      subject,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    });

    if (error) {
      console.error('Email send error:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err) {
    console.error('Email exception:', err);
    return { success: false, error: err };
  }
}

const REPLY_TO = 'reservations@tanushajresort.com';

export async function sendGuestConfirmation(booking: any, guest: any, rooms: any[]) {
  const roomList = rooms.map(r => `${r.room.name} (${r.guests_in_room} guests)`).join(', ');
  const html = buildGuestConfirmationHtml(booking, guest, roomList);

  return sendEmail({
    to: guest.email,
    subject: `Reservation Received — Tanushaj Beach Resort`,
    html,
    replyTo: REPLY_TO,
  });
}

export async function sendReceptionAlert(booking: any, guest: any, rooms: any[]) {
  const roomList = rooms.map(r => `${r.room.name} (${r.guests_in_room} guests)`).join(', ');
  const html = buildReceptionAlertHtml(booking, guest, roomList);

  return sendEmail({
    to: process.env.ADMIN_EMAIL || 'reception@tanushajresort.com',
    subject: `🔔 New Reservation — ${guest.first_name} ${guest.last_name} — ${roomList} — ${formatDate(booking.check_in)}–${formatDate(booking.check_out)}`,
    html,
  });
}

export async function sendBookingApproved(booking: any, guest: any, rooms: any[]) {
  const roomList = rooms.map(r => `${r.room.name} (${r.guests_in_room} guests)`).join(', ');
  const html = buildApprovedHtml(booking, guest, roomList);

  return sendEmail({
    to: guest.email,
    subject: `✓ Reservation Confirmed — Tanushaj Beach Resort`,
    html,
    replyTo: REPLY_TO,
  });
}

export async function sendDayBeforeReminder(booking: any, guest: any) {
  const html = buildReminderHtml(booking, guest);

  return sendEmail({
    to: guest.email,
    subject: `Tomorrow! Please confirm your arrival — Tanushaj Beach Resort`,
    html,
    replyTo: REPLY_TO,
  });
}

export async function sendBookingRejected(booking: any, guest: any, rooms: any[]) {
  const roomList = rooms.map(r => r.room.name).join(', ');
  const html = buildRejectedHtml(booking, guest, roomList);

  return sendEmail({
    to: guest.email,
    subject: `Reservation Update — Tanushaj Beach Resort`,
    html,
    replyTo: REPLY_TO,
  });
}

// ═══ Helpers ═══

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const HEADER = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
</head>
<body style="margin:0;padding:0;background:#f0ede8;">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f0ede8;">
  <tr><td align="center" style="padding:24px 16px;">
    <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background:#0c0b09;font-family:'Helvetica Neue',Arial,sans-serif;color:#f5f0e8;" bgcolor="#0c0b09">
      <tr><td style="padding:32px;">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border-bottom:1px solid rgba(196,169,125,0.3);padding-bottom:20px;margin-bottom:24px;">
          <tr>
            <td>
              <h1 style="font-size:20px;font-weight:300;color:#c4a97d;margin:0;letter-spacing:2px;">TANUSHAJ BEACH RESORT</h1>
              <p style="font-size:12px;color:#5a5347;margin:4px 0 0;letter-spacing:1px;">Kune KM 1, Shëngjin, Albania</p>
            </td>
          </tr>
        </table>`;

const FOOTER = `
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border-top:1px solid rgba(196,169,125,0.15);padding-top:20px;margin-top:28px;">
          <tr>
            <td>
              <p style="font-size:12px;color:#5a5347;margin:0;">Tanushaj Beach Resort</p>
              <p style="font-size:12px;color:#5a5347;margin:4px 0;">reception@tanushajresort.com · +355 69 707 7775</p>
              <p style="font-size:12px;color:#5a5347;margin:4px 0;">Kune KM 1 · Shëngjin · Albania 4503</p>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

const ROW = (label: string, value: string) =>
  `<tr><td style="padding:8px 0;color:#8a8070;font-size:14px;width:140px;">${label}</td><td style="padding:8px 0;color:#f5f0e8;font-size:14px;">${value}</td></tr>`;

function pricingBreakdown(booking: any): string {
  const nights = booking.total_nights ?? 0;
  const guests = booking.total_guests ?? 0;
  const total = booking.estimated_total ?? 0;
  if (!nights || !guests || !total) return `€${total}`;
  const ppn = Math.round((total / (guests * nights)) * 100) / 100;
  return `€${ppn}/person × ${guests} guests × ${nights} night${nights !== 1 ? 's' : ''} = €${total}`;
}

function buildGuestConfirmationHtml(booking: any, guest: any, roomList: string) {
  return `${HEADER}
        <p style="font-size:15px;color:#f5f0e8;line-height:1.7;margin:0 0 8px;">Dear ${guest.first_name},</p>
        <p style="font-size:15px;color:#8a8070;line-height:1.7;margin:0 0 20px;">Thank you for your reservation. Our team will review your booking and confirm availability shortly.</p>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);margin:0 0 20px;">
          <tr><td style="padding:20px;">
            <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0 0 12px;">YOUR RESERVATION</p>
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
              ${ROW('Check-in', formatDate(booking.check_in))}
              ${ROW('Check-out', formatDate(booking.check_out))}
              ${ROW('Duration', `${booking.total_nights} night${booking.total_nights > 1 ? 's' : ''}`)}
              ${ROW('Room', roomList)}
              ${ROW('Guests', String(booking.total_guests))}
              ${ROW('Est. Total', `${pricingBreakdown(booking)} (payable at the hotel)`)}
            </table>
          </td></tr>
        </table>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#1e0e0e;border:1px solid rgba(196,90,90,0.2);margin:0 0 20px;">
          <tr><td style="padding:16px;">
            <p style="font-size:11px;color:#c45a5a;letter-spacing:2px;margin:0 0 8px;">CANCELLATION &amp; NO-SHOW POLICY</p>
            <p style="font-size:13px;color:#8a8070;line-height:1.7;margin:0;">
              &bull; Free cancellation up to 48 hours before check-in.<br>
              &bull; Cancellations within 48 hours: 1-night fee applies.<br>
              &bull; No-show without notice: full stay fee applies.
            </p>
          </td></tr>
        </table>

        <p style="font-size:13px;color:#8a8070;line-height:1.7;margin:0;">To cancel or modify, contact us:<br>&#128222; +355 69 707 7775<br>&#9993; reception@tanushajresort.com</p>
  ${FOOTER}`;
}

function buildReceptionAlertHtml(booking: any, guest: any, roomList: string) {
  return `${HEADER}
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#151208;border:1px solid rgba(196,169,125,0.3);margin:0 0 16px;">
          <tr><td style="padding:16px;">
            <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0;">&#9201; PENDING &mdash; NEEDS APPROVAL</p>
          </td></tr>
        </table>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);margin:0 0 16px;">
          <tr><td style="padding:20px;">
            <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0 0 12px;">GUEST</p>
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
              ${ROW('Name', `${guest.first_name} ${guest.last_name}`)}
              ${ROW('Email', guest.email)}
              ${ROW('Phone', guest.phone)}
              ${ROW('Country', guest.country || '&mdash;')}
            </table>
          </td></tr>
        </table>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);margin:0 0 20px;">
          <tr><td style="padding:20px;">
            <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0 0 12px;">BOOKING</p>
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
              ${ROW('Room', roomList)}
              ${ROW('Dates', `${formatDate(booking.check_in)} &rarr; ${formatDate(booking.check_out)}`)}
              ${ROW('Nights', String(booking.total_nights))}
              ${ROW('Guests', String(booking.total_guests))}
              ${ROW('Est. Total', pricingBreakdown(booking))}
            </table>
          </td></tr>
        </table>

        <p style="font-size:14px;color:#c4a97d;margin:0;">&rarr; Log in to approve or reject:<br>
        <a href="${process.env.NEXT_PUBLIC_BASE_URL}/admin" style="color:#c4a97d;">${process.env.NEXT_PUBLIC_BASE_URL}/admin</a></p>
  ${FOOTER}`;
}

function buildApprovedHtml(booking: any, guest: any, roomList: string) {
  return `${HEADER}
        <p style="font-size:15px;color:#f5f0e8;line-height:1.7;margin:0 0 8px;">Dear ${guest.first_name},</p>
        <p style="font-size:15px;color:#8a8070;line-height:1.7;margin:0 0 20px;">Great news &mdash; your reservation has been confirmed! We look forward to welcoming you.</p>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);margin:0 0 16px;">
          <tr><td style="padding:20px;">
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
              ${ROW('Check-in', formatDate(booking.check_in))}
              ${ROW('Check-out', formatDate(booking.check_out))}
              ${ROW('Room', roomList)}
              ${ROW('Guests', String(booking.total_guests))}
            </table>
          </td></tr>
        </table>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);margin:0 0 20px;">
          <tr><td style="padding:20px;">
            <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0 0 12px;">GETTING HERE</p>
            <p style="font-size:13px;color:#8a8070;line-height:1.7;margin:0;">
              From Tirana Airport: ~55 min (50 km)<br>
              From Shëngjin Centre: ~2 min (1 km)<br><br>
              Need a transfer? Contact us:<br>
              &#128222; +355 69 707 7775 (WhatsApp available)
            </p>
          </td></tr>
        </table>

        <p style="font-size:15px;color:#8a8070;margin:0;">See you soon!</p>
  ${FOOTER}`;
}

function buildReminderHtml(booking: any, guest: any) {
  return `${HEADER}
        <p style="font-size:15px;color:#f5f0e8;line-height:1.7;margin:0 0 8px;">Dear ${guest.first_name},</p>
        <p style="font-size:15px;color:#8a8070;line-height:1.7;margin:0 0 20px;">Your stay at Tanushaj Beach Resort begins <strong style="color:#f5f0e8;">tomorrow, ${formatDate(booking.check_in)}</strong>.</p>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#151208;border:1px solid rgba(196,169,125,0.3);margin:0 0 16px;">
          <tr><td style="padding:20px;text-align:center;">
            <p style="font-size:14px;color:#f5f0e8;margin:0 0 8px;">Please confirm your arrival on WhatsApp:</p>
            <p style="font-size:20px;color:#c4a97d;margin:0;">&#128242; +355 69 707 7775</p>
            <p style="font-size:13px;color:#8a8070;margin:8px 0 0;">Just say: &ldquo;Confirmed, ${guest.first_name} ${guest.last_name}, ${formatDate(booking.check_in)}&rdquo;</p>
          </td></tr>
        </table>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#1e0e0e;border:1px solid rgba(196,90,90,0.2);margin:0 0 20px;">
          <tr><td style="padding:12px;">
            <p style="font-size:12px;color:#c45a5a;margin:0;">No-shows without notice will be charged the full stay fee.</p>
          </td></tr>
        </table>

        <p style="font-size:15px;color:#8a8070;margin:0;">We look forward to seeing you!</p>
  ${FOOTER}`;
}

function buildRejectedHtml(booking: any, guest: any, roomList: string) {
  return `${HEADER}
        <p style="font-size:15px;color:#f5f0e8;line-height:1.7;margin:0 0 8px;">Dear ${guest.first_name},</p>
        <p style="font-size:15px;color:#8a8070;line-height:1.7;margin:0 0 20px;">Unfortunately, we are unable to accommodate your reservation for the requested dates.</p>

        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);margin:0 0 20px;">
          <tr><td style="padding:20px;">
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
              ${ROW('Dates requested', `${formatDate(booking.check_in)} &ndash; ${formatDate(booking.check_out)}`)}
              ${ROW('Room', roomList)}
            </table>
          </td></tr>
        </table>

        <p style="font-size:14px;color:#8a8070;line-height:1.7;margin:0;">We&rsquo;d love to help you find alternative dates. Please contact us:<br>&#128222; +355 69 707 7775<br>&#9993; reception@tanushajresort.com</p>
  ${FOOTER}`;
}
