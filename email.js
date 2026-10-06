import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

let activeTransporter = null;

/**
 * Gets or initializes the email transporter.
 * If custom SMTP credentials in .env are valid, uses them.
 * If credentials are missing/placeholder or fail, automatically creates an Ethereal Test Account
 * so emails can be previewed live in browser!
 */
export async function getTransporter() {
  if (activeTransporter) return activeTransporter;

  const isPlaceholder = !process.env.SMTP_PASSWORD || process.env.SMTP_PASSWORD.includes('your-email');

  if (!isPlaceholder && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    activeTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });
    return activeTransporter;
  }

  // Fallback: Create Ethereal test SMTP account automatically
  console.log('[Email] Real SMTP_PASSWORD not set in .env. Creating Ethereal test account for email delivery...');
  try {
    const testAccount = await nodemailer.createTestAccount();
    activeTransporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log(`[Email] Ethereal Test Account active: ${testAccount.user}`);
    return activeTransporter;
  } catch (err) {
    console.error('[Email] Failed to create test account, falling back to dummy transporter:', err);
    activeTransporter = nodemailer.createTransport({ jsonTransport: true });
    return activeTransporter;
  }
}

/**
 * Escapes HTML characters to prevent XSS / formatting issues in emails
 */
export function sanitizeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Send notification email to church administration
 */
export async function sendAdminNotification({ name, email, phone, inquiry_type, message, messageId }) {
  const safeName = sanitizeHtml(name);
  const safeEmail = sanitizeHtml(email);
  const safePhone = sanitizeHtml(phone || 'Not provided');
  const safeInquiry = sanitizeHtml(inquiry_type);
  const safeMessage = sanitizeHtml(message).replace(/\n/g, '<br>');

  const mailOptions = {
    from: `"${safeName} via WCI Website" <${process.env.SMTP_USER || 'middlesbrough@winnerschapel.org.uk'}>`,
    to: process.env.ADMIN_EMAIL || process.env.NOTIFICATION_EMAIL || 'ctrlelz0952@gmail.com',
    replyTo: email,
    subject: `New Contact Form Message #${messageId} - ${inquiry_type}`,
    text: `
New Contact Form Submission (#${messageId})
------------------------------------------
Name: ${name}
Email: ${email}
Phone: ${phone || 'Not provided'}
Inquiry Type: ${inquiry_type}

Message:
${message}

Message ID: #${messageId}
Received: ${new Date().toLocaleString()}
    `,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; background: #f9f9f9; padding: 24px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <div style="background: #C8102E; padding: 16px 20px; border-radius: 6px; color: #FFFFFF; text-align: center;">
          <h2 style="margin: 0; font-size: 20px; letter-spacing: 0.5px;">WMA - WINNERS CHAPEL INTERNATIONAL</h2>
          <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Middlesbrough • New Website Message</p>
        </div>

        <div style="background: #FFFFFF; padding: 20px; border-radius: 6px; margin-top: 16px; border: 1px solid #eee;">
          <p style="margin-top: 0;"><strong>Message ID:</strong> #${messageId}</p>
          <p><strong>Sender Name:</strong> ${safeName}</p>
          <p><strong>Email Address:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
          <p><strong>Phone Number:</strong> ${safePhone}</p>
          <p><strong>Inquiry Type:</strong> <span style="background: #FFF3E0; color: #E65100; padding: 4px 10px; border-radius: 4px; font-weight: bold;">${safeInquiry}</span></p>
          <hr style="border: none; border-top: 1px solid #eeeeee; margin: 16px 0;">
          <h4 style="margin-bottom: 8px; color: #333;">Message Content:</h4>
          <div style="background: #f8f9fa; padding: 14px; border-left: 4px solid #C8102E; border-radius: 4px; color: #222; font-size: 14px; line-height: 1.6;">
            ${safeMessage}
          </div>
        </div>
        <p style="font-size: 12px; color: #777; text-align: center; margin-top: 16px;">
          To reply directly to ${safeName}, simply hit <strong>Reply</strong> in your email client.
        </p>
      </div>
    `
  };

  const transport = await getTransporter();
  const info = await transport.sendMail(mailOptions);
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`[Email] Ethereal Admin Notification Preview: ${previewUrl}`);
  }
  return { info, previewUrl };
}

/**
 * Send auto-acknowledgement confirmation email to the visitor
 */
export async function sendCustomerConfirmation({ name, email, inquiry_type, messageId }) {
  const safeName = sanitizeHtml(name);
  const safeInquiry = sanitizeHtml(inquiry_type);

  const mailOptions = {
    from: `"Winners Chapel Middlesbrough" <${process.env.SMTP_USER || 'middlesbrough@winnerschapel.org.uk'}>`,
    to: email,
    subject: `We've received your message - Winners Chapel International Middlesbrough`,
    text: `
Dear ${name},

Thank you for contacting Winners Chapel International Middlesbrough.

We have safely received your inquiry (${inquiry_type}) under Reference Number #${messageId}. Our team will review your message and get back to you as soon as possible.

God bless you!
Winners Chapel International Middlesbrough
    `,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; background: #ffffff; padding: 24px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <div style="background: #111116; padding: 20px; border-radius: 6px; color: #FFFFFF; text-align: center; border-bottom: 3px solid #C8102E;">
          <h2 style="margin: 0; color: #C8102E; font-size: 22px;">Winners Chapel International</h2>
          <p style="margin: 4px 0 0; color: #aaa; font-size: 13px;">Middlesbrough • Home of Signs & Wonders</p>
        </div>
        <div style="padding: 24px 10px; color: #333; line-height: 1.6;">
          <h3 style="color: #111; margin-top: 0;">Thank you, ${safeName}!</h3>
          <p>We have successfully received your message regarding <strong>${safeInquiry}</strong>.</p>
          <p>Your message reference number is: <strong style="color: #C8102E; background: #FFEBEE; padding: 4px 8px; border-radius: 4px;">#${messageId}</strong></p>
          <p>Our pastoral and administrative team will review your message and respond promptly.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="margin-bottom: 4px;"><strong>Blessings & Regards,</strong></p>
          <p style="margin-top: 0; color: #666;">Winners Chapel International Middlesbrough Team</p>
        </div>
      </div>
    `
  };

  const transport = await getTransporter();
  const info = await transport.sendMail(mailOptions);
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`[Email] Ethereal Customer Confirmation Preview: ${previewUrl}`);
  }
  return { info, previewUrl };
}
