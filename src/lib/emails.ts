import { Resend } from 'resend';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Tanushaj Beach Resort <reservations@tanushaj-beachresort.com>',
      to,
      subject,
      html,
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

export async function sendGuestConfirmation(booking: any, guest: any, rooms: any[]) {
  const roomList = rooms.map(r => `${r.room.name} (${r.guests_in_room} guests)`).join(', ');
  const html = buildGuestConfirmationHtml(booking, guest, roomList);

  return sendEmail({
    to: guest.email,
    subject: `Reservation Received — Tanushaj Beach Resort`,
    html,
  });
}

export async function sendReceptionAlert(booking: any, guest: any, rooms: any[]) {
  const roomList = rooms.map(r => `${r.room.name} (${r.guests_in_room} guests)`).join(', ');
  const html = buildReceptionAlertHtml(booking, guest, roomList);

  return sendEmail({
    to: process.env.ADMIN_EMAIL || 'tanushaj2@tanushaj-beachresort.com',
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
  });
}

export async function sendDayBeforeReminder(booking: any, guest: any) {
  const html = buildReminderHtml(booking, guest);

  return sendEmail({
    to: guest.email,
    subject: `Tomorrow! Please confirm your arrival — Tanushaj Beach Resort`,
    html,
  });
}

export async function sendBookingRejected(booking: any, guest: any, rooms: any[]) {
  const roomList = rooms.map(r => r.room.name).join(', ');
  const html = buildRejectedHtml(booking, guest, roomList);

  return sendEmail({
    to: guest.email,
    subject: `Reservation Update — Tanushaj Beach Resort`,
    html,
  });
}

// ═══ Helpers ═══

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const HEADER = `
<div style="background:#0c0b09;padding:32px;font-family:'Helvetica Neue',Arial,sans-serif;color:#f5f0e8;max-width:600px;margin:0 auto;">
  <div style="border-bottom:1px solid rgba(196,169,125,0.3);padding-bottom:20px;margin-bottom:24px;">
    <h1 style="font-size:20px;font-weight:300;color:#c4a97d;margin:0;letter-spacing:2px;">TANUSHAJ BEACH RESORT</h1>
    <p style="font-size:12px;color:#5a5347;margin:4px 0 0;letter-spacing:1px;">Kune KM 1, Shëngjin, Albania</p>
  </div>`;

const FOOTER = `
  <div style="border-top:1px solid rgba(196,169,125,0.15);padding-top:20px;margin-top:28px;">
    <p style="font-size:12px;color:#5a5347;margin:0;">Tanushaj Beach Resort</p>
    <p style="font-size:12px;color:#5a5347;margin:4px 0;">tanushaj2@tanushaj-beachresort.com · +355 69 707 7775</p>
    <p style="font-size:12px;color:#5a5347;margin:4px 0;">Kune KM 1 · Shëngjin · Albania 4503</p>
  </div>
</div>`;

const ROW = (label: string, value: string) =>
  `<tr><td style="padding:8px 0;color:#8a8070;font-size:14px;width:140px;">${label}</td><td style="padding:8px 0;color:#f5f0e8;font-size:14px;">${value}</td></tr>`;

function buildGuestConfirmationHtml(booking: any, guest: any, roomList: string) {
  return `${HEADER}
  <p style="font-size:15px;color:#f5f0e8;line-height:1.7;">Dear ${guest.first_name},</p>
  <p style="font-size:15px;color:#8a8070;line-height:1.7;">Thank you for your reservation. Our team will review your booking and confirm availability shortly.</p>
  
  <div style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);padding:20px;margin:20px 0;">
    <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0 0 12px;">YOUR RESERVATION</p>
    <table style="width:100%;border-collapse:collapse;">
      ${ROW('Check-in', formatDate(booking.check_in))}
      ${ROW('Check-out', formatDate(booking.check_out))}
      ${ROW('Duration', `${booking.total_nights} night${booking.total_nights > 1 ? 's' : ''}`)}
      ${ROW('Room', roomList)}
      ${ROW('Guests', String(booking.total_guests))}
      ${ROW('Estimated Total', `€${booking.estimated_total} (payable at the hotel)`)}
    </table>
  </div>

  <div style="background:rgba(196,90,90,0.08);border:1px solid rgba(196,90,90,0.2);padding:16px;margin:20px 0;">
    <p style="font-size:11px;color:#c45a5a;letter-spacing:2px;margin:0 0 8px;">CANCELLATION & NO-SHOW POLICY</p>
    <p style="font-size:13px;color:#8a8070;line-height:1.7;margin:0;">
      • Free cancellation up to 48 hours before check-in.<br>
      • Cancellations within 48 hours: 1-night fee applies.<br>
      • No-show without notice: full stay fee applies.
    </p>
  </div>

  <p style="font-size:13px;color:#8a8070;line-height:1.7;">To cancel or modify, contact us:<br>📞 +355 69 707 7775<br>✉ tanushaj2@tanushaj-beachresort.com</p>
  ${FOOTER}`;
}

function buildReceptionAlertHtml(booking: any, guest: any, roomList: string) {
  return `${HEADER}
  <div style="background:rgba(196,169,125,0.08);border:1px solid rgba(196,169,125,0.3);padding:16px;margin-bottom:20px;">
    <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0;">⏳ PENDING — NEEDS APPROVAL</p>
  </div>

  <div style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);padding:20px;margin-bottom:16px;">
    <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0 0 12px;">GUEST</p>
    <table style="width:100%;border-collapse:collapse;">
      ${ROW('Name', `${guest.first_name} ${guest.last_name}`)}
      ${ROW('Email', guest.email)}
      ${ROW('Phone', guest.phone)}
      ${ROW('Country', guest.country || '—')}
    </table>
  </div>

  <div style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);padding:20px;">
    <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0 0 12px;">BOOKING</p>
    <table style="width:100%;border-collapse:collapse;">
      ${ROW('Room', roomList)}
      ${ROW('Dates', `${formatDate(booking.check_in)} → ${formatDate(booking.check_out)}`)}
      ${ROW('Nights', String(booking.total_nights))}
      ${ROW('Guests', String(booking.total_guests))}
      ${ROW('Est. Total', `€${booking.estimated_total}`)}
    </table>
  </div>

  <p style="font-size:14px;color:#c4a97d;margin-top:20px;">→ Log in to approve or reject:<br>
  <a href="${process.env.NEXT_PUBLIC_BASE_URL}/admin" style="color:#c4a97d;">${process.env.NEXT_PUBLIC_BASE_URL}/admin</a></p>
  ${FOOTER}`;
}

function buildApprovedHtml(booking: any, guest: any, roomList: string) {
  return `${HEADER}
  <p style="font-size:15px;color:#f5f0e8;line-height:1.7;">Dear ${guest.first_name},</p>
  <p style="font-size:15px;color:#8a8070;line-height:1.7;">Great news — your reservation has been confirmed! We look forward to welcoming you.</p>
  
  <div style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);padding:20px;margin:20px 0;">
    <table style="width:100%;border-collapse:collapse;">
      ${ROW('Check-in', formatDate(booking.check_in))}
      ${ROW('Check-out', formatDate(booking.check_out))}
      ${ROW('Room', roomList)}
      ${ROW('Guests', String(booking.total_guests))}
    </table>
  </div>

  <div style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);padding:20px;margin:20px 0;">
    <p style="font-size:11px;color:#c4a97d;letter-spacing:2px;margin:0 0 12px;">GETTING HERE</p>
    <p style="font-size:13px;color:#8a8070;line-height:1.7;margin:0;">
      From Tirana Airport: ~55 min (50 km)<br>
      From Shëngjin Centre: ~2 min (1 km)<br><br>
      Need a transfer? Contact us:<br>
      📞 +355 69 707 7775 (WhatsApp available)
    </p>
  </div>

  <p style="font-size:15px;color:#8a8070;">See you soon!</p>
  ${FOOTER}`;
}

function buildReminderHtml(booking: any, guest: any) {
  return `${HEADER}
  <p style="font-size:15px;color:#f5f0e8;line-height:1.7;">Dear ${guest.first_name},</p>
  <p style="font-size:15px;color:#8a8070;line-height:1.7;">Your stay at Tanushaj Beach Resort begins <strong style="color:#f5f0e8;">tomorrow, ${formatDate(booking.check_in)}</strong>.</p>
  
  <div style="background:rgba(196,169,125,0.08);border:1px solid rgba(196,169,125,0.3);padding:20px;margin:20px 0;text-align:center;">
    <p style="font-size:14px;color:#f5f0e8;margin:0 0 8px;">Please confirm your arrival on WhatsApp:</p>
    <p style="font-size:20px;color:#c4a97d;margin:0;">📱 +355 69 707 7775</p>
    <p style="font-size:13px;color:#8a8070;margin:8px 0 0;">Just say: "Confirmed, ${guest.first_name} ${guest.last_name}, ${formatDate(booking.check_in)}"</p>
  </div>

  <div style="background:rgba(196,90,90,0.08);border:1px solid rgba(196,90,90,0.2);padding:12px;margin:20px 0;">
    <p style="font-size:12px;color:#c45a5a;margin:0;">No-shows without notice will be charged the full stay fee.</p>
  </div>

  <p style="font-size:15px;color:#8a8070;">We look forward to seeing you!</p>
  ${FOOTER}`;
}

function buildRejectedHtml(booking: any, guest: any, roomList: string) {
  return `${HEADER}
  <p style="font-size:15px;color:#f5f0e8;line-height:1.7;">Dear ${guest.first_name},</p>
  <p style="font-size:15px;color:#8a8070;line-height:1.7;">Unfortunately, we are unable to accommodate your reservation for the requested dates.</p>
  
  <div style="background:#1a1814;border:1px solid rgba(196,169,125,0.15);padding:20px;margin:20px 0;">
    <table style="width:100%;border-collapse:collapse;">
      ${ROW('Dates requested', `${formatDate(booking.check_in)} – ${formatDate(booking.check_out)}`)}
      ${ROW('Room', roomList)}
    </table>
  </div>

  <p style="font-size:14px;color:#8a8070;line-height:1.7;">We'd love to help you find alternative dates. Please contact us:<br>📞 +355 69 707 7775<br>✉ tanushaj2@tanushaj-beachresort.com</p>
  ${FOOTER}`;
}
