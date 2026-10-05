-- ====================================================================
-- WINNERS CHAPEL INTERNATIONAL MIDDLESBROUGH
-- Supabase (PostgreSQL) Database Schema & Row Level Security (RLS)
-- ====================================================================

-- 1. Contact Form Submissions Table
CREATE TABLE IF NOT EXISTS contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  inquiry_type TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Welcome / First-Timer Submissions Table
CREATE TABLE IF NOT EXISTS welcome_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  location TEXT,
  transport_needed TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Praise Reports / Testimonies Table
CREATE TABLE IF NOT EXISTS praise_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  testimony TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Security Goal:
--   - Public (anon) visitors can ONLY insert records (Insert-only)
--   - Public (anon) CANNOT view, update, or delete any records (No exposure!)
--   - Staff (authenticated) users can SELECT & view all submissions after MFA login
-- ====================================================================

-- Enable RLS on all tables
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE welcome_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE praise_reports ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------------------
-- A. PUBLIC (anon) INSERT-ONLY POLICIES
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Public insert contact_submissions" ON contact_submissions;
CREATE POLICY "Public insert contact_submissions"
  ON contact_submissions
  FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert welcome_submissions" ON welcome_submissions;
CREATE POLICY "Public insert welcome_submissions"
  ON welcome_submissions
  FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert praise_reports" ON praise_reports;
CREATE POLICY "Public insert praise_reports"
  ON praise_reports
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- --------------------------------------------------------------------
-- B. STAFF (authenticated) SELECT POLICIES
-- --------------------------------------------------------------------
DROP POLICY IF EXISTS "Staff select contact_submissions" ON contact_submissions;
CREATE POLICY "Staff select contact_submissions"
  ON contact_submissions
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Staff select welcome_submissions" ON welcome_submissions;
CREATE POLICY "Staff select welcome_submissions"
  ON welcome_submissions
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Staff select praise_reports" ON praise_reports;
CREATE POLICY "Staff select praise_reports"
  ON praise_reports
  FOR SELECT
  TO authenticated
  USING (true);

-- ====================================================================
-- DATABASE TRIGGER / WEBHOOK NOTIFICATION (FOR EDGE FUNCTIONS)
-- ====================================================================
CREATE OR REPLACE FUNCTION notify_admin_on_submission()
RETURNS TRIGGER AS $$
BEGIN
  -- Database trigger payload used by Supabase Webhooks to trigger Deno Edge Function
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers for Webhooks
DROP TRIGGER IF EXISTS tr_contact_submission ON contact_submissions;
CREATE TRIGGER tr_contact_submission
  AFTER INSERT ON contact_submissions
  FOR EACH ROW EXECUTE FUNCTION notify_admin_on_submission();

DROP TRIGGER IF EXISTS tr_welcome_submission ON welcome_submissions;
CREATE TRIGGER tr_welcome_submission
  AFTER INSERT ON welcome_submissions
  FOR EACH ROW EXECUTE FUNCTION notify_admin_on_submission();

DROP TRIGGER IF EXISTS tr_praise_report ON praise_reports;
CREATE TRIGGER tr_praise_report
  AFTER INSERT ON praise_reports
  FOR EACH ROW EXECUTE FUNCTION notify_admin_on_submission();
