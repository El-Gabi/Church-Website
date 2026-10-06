import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { sendAdminNotification } from './email.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5173;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static website files directly to browser
app.use(express.static(__dirname));

// Supabase Status Endpoint
app.get('/api/supabase-status', (req, res) => {
  return res.status(200).json({
    success: true,
    backend: 'Supabase PostgreSQL (Serverless)',
    rlsEnforced: true,
    targetAdminEmail: process.env.ADMIN_EMAIL || 'ctrlelz0952@gmail.com',
    tables: ['contact_submissions', 'welcome_submissions', 'praise_reports']
  });
});

// Contact & Form Submissions Email Notification Fallback Endpoint
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, inquiry_type, message, form_type, full_name, category, testimony, location, transport_needed } = req.body;

    const senderName = name || full_name || 'Church Visitor';
    const senderEmail = email || 'no-email@provided.com';
    const senderPhone = phone || 'Not provided';
    const inquiry = inquiry_type || (form_type ? `Form Submission: ${form_type}` : 'Website Inquiry');
    const content = message || testimony || (location ? `Location: ${location}. Transport Needed: ${transport_needed}` : 'New submission received.');

    const messageId = 'SUB-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const emailResult = await sendAdminNotification({
      name: senderName,
      email: senderEmail,
      phone: senderPhone,
      inquiry_type: inquiry,
      message: content,
      messageId
    });

    return res.status(200).json({
      success: true,
      message: 'Notification email dispatched to church admin (ctrlelz0952@gmail.com)',
      messageId,
      previewUrl: emailResult?.previewUrl || null
    });
  } catch (err) {
    console.error('[Server API] Contact email error:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to dispatch notification email.'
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
  console.log(`Winners Chapel Middlesbrough Server running on:`);
  console.log(`http://localhost:${PORT}/`);
  console.log(`Backend: Supabase PostgreSQL (Row-Level Security Enabled)`);
  console.log(`Target Admin Email: ${process.env.ADMIN_EMAIL || 'ctrlelz0952@gmail.com'}`);
  console.log(`==================================================\n`);
});
