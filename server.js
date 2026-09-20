import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import { saveContactMessage, getAllContactMessages } from './database.js';
import { sendAdminNotification, sendCustomerConfirmation, sanitizeHtml } from './email.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5173;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static website files
app.use(express.static(__dirname));

/**
 * POST /api/contact
 * Endpoint to receive contact form submissions, save to SQLite DB first, and trigger Nodemailer notifications
 */
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, inquiry_type, message } = req.body;

    // 1. Validation
    if (!name || !name.trim() || !email || !email.trim() || !inquiry_type || !inquiry_type.trim() || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required fields.'
      });
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone ? phone.trim() : '';
    const cleanInquiry = inquiry_type.trim();
    const cleanMessage = message.trim();

    // 2. Save to database FIRST
    let messageResult;
    try {
      messageResult = await saveContactMessage({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        inquiry_type: cleanInquiry,
        message: cleanMessage
      });
    } catch (dbErr) {
      console.error('Database Error during message save:', dbErr);
      return res.status(500).json({
        success: false,
        message: 'Unable to save your message due to a database error.'
      });
    }

    const messageId = messageResult.id;
    console.log(`[DB] Contact message #${messageId} successfully saved to database.`);

    // 3. Email notifications (Attempted safely after DB save)
    let emailStatus = { adminSent: false, customerSent: false, previews: [] };

    try {
      const adminResult = await sendAdminNotification({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        inquiry_type: cleanInquiry,
        message: cleanMessage,
        messageId
      });
      emailStatus.adminSent = true;
      if (adminResult && adminResult.previewUrl) {
        emailStatus.previews.push({ type: 'admin', url: adminResult.previewUrl });
      }

      const customerResult = await sendCustomerConfirmation({
        name: cleanName,
        email: cleanEmail,
        inquiry_type: cleanInquiry,
        messageId
      });
      emailStatus.customerSent = true;
      if (customerResult && customerResult.previewUrl) {
        emailStatus.previews.push({ type: 'customer', url: customerResult.previewUrl });
      }
    } catch (emailErr) {
      console.error('[Email] Email notification dispatch error:', emailErr.message);
      // Note: The message is already safely saved in SQLite DB. We do not fail the user's submission.
    }

    // 4. Return success response
    return res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully.',
      id: messageId,
      emailStatus
    });

  } catch (err) {
    console.error('Unhandled error in /api/contact:', err);
    return res.status(500).json({
      success: false,
      message: 'An unexpected server error occurred. Please try again later.'
    });
  }
});

/**
 * GET /api/contact/messages
 * Admin endpoint to list all stored database contact messages
 */
app.get('/api/contact/messages', async (req, res) => {
  try {
    const messages = await getAllContactMessages();
    return res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (err) {
    console.error('Error fetching contact messages:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve database messages.'
    });
  }
});

// Fallback route to serve index.html for root or SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`Winners Chapel Middlesbrough Web Server running on:`);
  console.log(`http://localhost:${PORT}/`);
  console.log(`Database endpoint: http://localhost:${PORT}/api/contact/messages`);
  console.log(`==================================================\n`);
});
