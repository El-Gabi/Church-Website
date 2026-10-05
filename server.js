import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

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
