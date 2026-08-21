const nodemailer = require("nodemailer");

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;

const hasSmtpConfig = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

let transporter = null;
if (hasSmtpConfig) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

function bookingEmailHtml(booking) {
  return `
  <div style="font-family: Karla, Arial, sans-serif; max-width: 480px; margin: 0 auto;">
    <div style="background:#495E57; padding: 24px; text-align:center;">
      <h1 style="color:#F4CE14; font-family: Georgia, serif; margin:0;">Little Lemon</h1>
    </div>
    <div style="padding: 24px; border: 1px solid #eee; border-top: none;">
      <h2 style="color:#333;">Your reservation is confirmed</h2>
      <p>Hi ${booking.name}, we've saved your table. Here are the details:</p>
      <table style="width:100%; border-collapse: collapse;">
        <tr><td style="padding:6px 0; color:#495E57;"><strong>Confirmation code</strong></td><td>${booking.id}</td></tr>
        <tr><td style="padding:6px 0; color:#495E57;"><strong>Date</strong></td><td>${booking.date}</td></tr>
        <tr><td style="padding:6px 0; color:#495E57;"><strong>Time</strong></td><td>${booking.time}</td></tr>
        <tr><td style="padding:6px 0; color:#495E57;"><strong>Diners</strong></td><td>${booking.diners}</td></tr>
        <tr><td style="padding:6px 0; color:#495E57;"><strong>Seating</strong></td><td>${booking.seating}</td></tr>
        <tr><td style="padding:6px 0; color:#495E57;"><strong>Occasion</strong></td><td>${booking.occasion || "-"}</td></tr>
        ${booking.comments ? `<tr><td style="padding:6px 0; color:#495E57;"><strong>Notes</strong></td><td>${booking.comments}</td></tr>` : ""}
      </table>
      <p style="margin-top:24px; color:#666; font-size: 14px;">
        Need to change your date, time or party size? Use confirmation code
        <strong>${booking.id}</strong> on the "Manage my booking" page.
      </p>
    </div>
  </div>`;
}

async function sendBookingConfirmation(booking) {
  const subject = `Little Lemon: table for ${booking.diners} confirmed`;
  const html = bookingEmailHtml(booking);

  if (!transporter) {
    // Dev fallback: no SMTP configured, so just log what would be sent.
    console.log("\n--- (SMTP not configured, email not actually sent) ---");
    console.log(`To: ${booking.email}`);
    console.log(`Subject: ${subject}`);
    console.log(`Confirmation code: ${booking.id}`);
    console.log("-------------------------------------------------------\n");
    return { simulated: true };
  }

  const info = await transporter.sendMail({
    from: MAIL_FROM || '"Little Lemon" <reservations@littlelemon.test>',
    to: booking.email,
    subject,
    html,
  });

  return { simulated: false, messageId: info.messageId };
}

module.exports = { sendBookingConfirmation };
