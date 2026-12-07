const nodemailer = require('nodemailer');

/**
 * sendMail — Sends transactional emails (OTP verification, mentorship & opportunity alerts)
 * when SMTP credentials are configured in .env; otherwise logs cleanly in dev mode.
 */
const sendMail = async ({ to, subject, text, html }) => {
  try {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || `"ANVAYA Platform" <${process.env.SMTP_USER}>`,
        to,
        subject,
        text,
        html,
      });
      return { delivered: true, mode: 'smtp' };
    }

    // Local development fallback (no SMTP configured)
    console.log(`[MAILER:DEV] To: ${to} | Subject: ${subject} | ${text}`);
    return { delivered: true, mode: 'dev-log' };
  } catch (err) {
    console.error('[MAILER:ERROR]', err.message);
    return { delivered: false, error: err.message };
  }
};

module.exports = { sendMail };
