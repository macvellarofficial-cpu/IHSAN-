/**
 * Albernath Children's Foundation - Supabase PostgreSQL Schema, RLS Policies, Realtime & Seed Script
 * Idempotent migration safe to paste directly into Supabase SQL Editor.
 */

export const SUPABASE_SQL_SCHEMA = `-- ==============================================================================
-- ALBERNATH CHILDREN'S FOUNDATION - LIVE SUPABASE MIGRATION SCRIPT
-- Head Office: Lubowa, Kampala, Uganda | Reg. No: 80034605161571 | Est. 2019
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Safe enum creation helpers (idempotent for repeat runs)
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('super_admin', 'administrator', 'editor', 'project_manager', 'finance_manager');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE project_status_type AS ENUM ('urgent', 'ongoing', 'completed', 'fully_funded');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE donation_status_type AS ENUM ('completed', 'pending', 'processing', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE donation_frequency_type AS ENUM ('one_time', 'monthly');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE volunteer_status_type AS ENUM ('new', 'reviewing', 'accepted', 'rejected', 'approved', 'reviewed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE partnership_status_type AS ENUM ('new', 'in_dialogue', 'partnered', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE safeguarding_urgency AS ENUM ('medium', 'high', 'critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE safeguarding_status AS ENUM ('received', 'investigating', 'action_taken', 'resolved');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE transparency_record_type AS ENUM ('policy', 'audit', 'allocation');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. PROFILES & ADMIN ROLES
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role DEFAULT 'editor'::user_role,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SITE SETTINGS
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ngo_name TEXT NOT NULL DEFAULT 'Albernath Children''s Foundation',
  head_office TEXT NOT NULL DEFAULT 'Lubowa, Kampala, Uganda',
  founded_year INT DEFAULT 2019,
  founders JSONB DEFAULT '["Mr. Ssebandeke Nathan", "Mr. Mawejje Herbert"]'::jsonb,
  ngo_registration_number TEXT DEFAULT '80034605161571',
  is_registration_verified BOOLEAN DEFAULT TRUE,
  contact_phone TEXT DEFAULT '+256771034023',
  whatsapp_number TEXT DEFAULT '+256771034023',
  contact_email TEXT DEFAULT 'info@albernathchildrensfoundation.org',
  office_hours TEXT DEFAULT 'Mon - Fri: 8:30 AM - 5:00 PM EAT',
  emergency_hotline TEXT DEFAULT '+256771034023',
  announcement_notice TEXT,
  show_announcement BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PROGRAMS
CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  tagline TEXT,
  description TEXT NOT NULL,
  detailed_scope JSONB DEFAULT '[]'::jsonb,
  key_objectives JSONB DEFAULT '[]'::jsonb,
  image_url TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'Heart',
  active_projects_count INT DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PROJECTS
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  status project_status_type DEFAULT 'ongoing'::project_status_type,
  location TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Uganda',
  region TEXT NOT NULL,
  hero_image TEXT NOT NULL,
  gallery_images JSONB DEFAULT '[]'::jsonb,
  situation TEXT NOT NULL,
  objective TEXT NOT NULL,
  planned_activities JSONB DEFAULT '[]'::jsonb,
  target_beneficiaries TEXT NOT NULL,
  target_beneficiaries_note TEXT,
  amount_required NUMERIC(12, 2) NOT NULL DEFAULT 0,
  amount_raised NUMERIC(12, 2) NOT NULL DEFAULT 0,
  featured BOOLEAN DEFAULT FALSE,
  urgent_appeal BOOLEAN DEFAULT FALSE,
  verified_data BOOLEAN DEFAULT TRUE,
  start_date DATE DEFAULT CURRENT_DATE,
  completion_date DATE,
  updates JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. BLOG POSTS & FIELD ARTICLES
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  author TEXT NOT NULL,
  featured_image TEXT NOT NULL,
  image_alt_text TEXT,
  featured_image_prompt TEXT,
  seo_title TEXT,
  meta_description TEXT,
  summary TEXT NOT NULL,
  featured_quote TEXT,
  pull_quotes JSONB DEFAULT '[]'::jsonb,
  sections JSONB DEFAULT '[]'::jsonb,
  content TEXT NOT NULL,
  tags JSONB DEFAULT '[]'::jsonb,
  focus_keywords JSONB DEFAULT '[]'::jsonb,
  reading_time TEXT DEFAULT '9 min read',
  location TEXT DEFAULT 'Uganda',
  donate_category TEXT,
  cta_headline TEXT,
  cta_body TEXT,
  safeguarding_notice TEXT,
  impact_outcome TEXT,
  related_article_ids JSONB DEFAULT '[]'::jsonb,
  social_excerpts JSONB DEFAULT '{}'::jsonb,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. STORIES OF HOPE
CREATE TABLE IF NOT EXISTS stories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'Uganda',
  date TEXT,
  author TEXT NOT NULL DEFAULT 'Field Communications Team',
  featured_image TEXT NOT NULL,
  image_alt_text TEXT,
  summary TEXT NOT NULL,
  content JSONB DEFAULT '[]'::jsonb,
  full_story TEXT,
  impact_outcome TEXT NOT NULL,
  safeguarding_notice TEXT NOT NULL,
  related_project_id TEXT,
  linked_article_id TEXT,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TRANSPARENCY REPORTS (POLICIES, ANNUAL AUDITS & FUND ALLOCATIONS)
CREATE TABLE IF NOT EXISTS transparency_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  record_type transparency_record_type NOT NULL DEFAULT 'policy'::transparency_record_type,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  full_text TEXT,
  fiscal_year TEXT,
  allocation_percent NUMERIC(5, 2),
  document_url TEXT,
  display_order INT DEFAULT 0,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (record_type, title)
);

-- 8. DONATIONS & DONOR LEDGER
CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_name TEXT NOT NULL,
  donor_email TEXT NOT NULL,
  donor_phone TEXT,
  amount_usd NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  original_amount NUMERIC(12, 2) NOT NULL,
  frequency donation_frequency_type DEFAULT 'one_time'::donation_frequency_type,
  fund_category TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  status donation_status_type DEFAULT 'completed'::donation_status_type,
  transaction_reference TEXT UNIQUE NOT NULL,
  receipt_number TEXT UNIQUE NOT NULL,
  is_anonymous BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. VOLUNTEER APPLICATIONS
CREATE TABLE IF NOT EXISTS volunteer_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  country TEXT NOT NULL,
  location_city TEXT NOT NULL,
  profession TEXT NOT NULL,
  skills JSONB DEFAULT '[]'::jsonb,
  area_of_interest TEXT NOT NULL,
  availability TEXT NOT NULL,
  experience_summary TEXT,
  motivation TEXT NOT NULL,
  has_child_protection_consent BOOLEAN DEFAULT TRUE,
  status volunteer_status_type DEFAULT 'new'::volunteer_status_type,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. PARTNERSHIP REQUESTS
CREATE TABLE IF NOT EXISTS partnership_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_name TEXT NOT NULL,
  organization_type TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  country TEXT NOT NULL,
  partnership_scope TEXT NOT NULL,
  message TEXT NOT NULL,
  status partnership_status_type DEFAULT 'new'::partnership_status_type,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. CONTACT MESSAGES
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  is_replied BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. CONFIDENTIAL SAFEGUARDING REPORTS
CREATE TABLE IF NOT EXISTS safeguarding_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference_number TEXT UNIQUE NOT NULL,
  reporter_type TEXT NOT NULL DEFAULT 'confidential',
  reporter_name TEXT,
  reporter_email TEXT,
  reporter_phone TEXT,
  incident_location TEXT NOT NULL,
  incident_date DATE,
  incident_details TEXT NOT NULL,
  urgency_level safeguarding_urgency DEFAULT 'high'::safeguarding_urgency,
  status safeguarding_status DEFAULT 'received'::safeguarding_status,
  investigation_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. IMPACT METRICS
CREATE TABLE IF NOT EXISTS impact_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  placeholder_text TEXT,
  icon_name TEXT NOT NULL DEFAULT 'Users',
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. NEWSLETTER SUBSCRIBERS
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure columns exist if an older blog_posts table existed before migration
ALTER TABLE IF EXISTS public.blog_posts
  ADD COLUMN IF NOT EXISTS image_alt_text TEXT,
  ADD COLUMN IF NOT EXISTS featured_image_prompt TEXT,
  ADD COLUMN IF NOT EXISTS seo_title TEXT,
  ADD COLUMN IF NOT EXISTS meta_description TEXT,
  ADD COLUMN IF NOT EXISTS featured_quote TEXT,
  ADD COLUMN IF NOT EXISTS pull_quotes JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS sections JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS focus_keywords JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS reading_time TEXT DEFAULT '9 min read',
  ADD COLUMN IF NOT EXISTS location TEXT DEFAULT 'Uganda',
  ADD COLUMN IF NOT EXISTS donate_category TEXT,
  ADD COLUMN IF NOT EXISTS cta_headline TEXT,
  ADD COLUMN IF NOT EXISTS cta_body TEXT,
  ADD COLUMN IF NOT EXISTS safeguarding_notice TEXT,
  ADD COLUMN IF NOT EXISTS impact_outcome TEXT,
  ADD COLUMN IF NOT EXISTS related_article_ids JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS social_excerpts JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT TRUE;

-- ==============================================================================
-- SCHEMA & TABLE GRANTS + ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
  public.site_settings,
  public.programs,
  public.projects,
  public.stories,
  public.blog_posts,
  public.transparency_reports,
  public.impact_metrics
TO anon;

GRANT INSERT ON
  public.donations,
  public.volunteer_applications,
  public.partnership_requests,
  public.contact_messages,
  public.safeguarding_reports,
  public.newsletter_subscribers
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transparency_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE partnership_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE safeguarding_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE impact_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
DROP POLICY IF EXISTS "Public Read Site Settings" ON site_settings;
CREATE POLICY "Public Read Site Settings" ON site_settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Programs" ON programs;
CREATE POLICY "Public Read Programs" ON programs FOR SELECT TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "Public Read Projects" ON projects;
CREATE POLICY "Public Read Projects" ON projects FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public Read Stories" ON stories;
CREATE POLICY "Public Read Stories" ON stories FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public Read Blog Posts" ON blog_posts;
CREATE POLICY "Public Read Blog Posts" ON blog_posts FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public Read Transparency Reports" ON transparency_reports;
CREATE POLICY "Public Read Transparency Reports" ON transparency_reports FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "Public Read Impact Metrics" ON impact_metrics;
CREATE POLICY "Public Read Impact Metrics" ON impact_metrics FOR SELECT TO anon, authenticated USING (true);

-- Public Intake Insert Policies (anonymous donor, volunteer, safeguarding, contact forms)
DROP POLICY IF EXISTS "Public Insert Donations" ON donations;
CREATE POLICY "Public Insert Donations" ON donations FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public Insert Volunteers" ON volunteer_applications;
CREATE POLICY "Public Insert Volunteers" ON volunteer_applications FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public Insert Partnerships" ON partnership_requests;
CREATE POLICY "Public Insert Partnerships" ON partnership_requests FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public Insert Contact" ON contact_messages;
CREATE POLICY "Public Insert Contact" ON contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public Insert Safeguarding" ON safeguarding_reports;
CREATE POLICY "Public Insert Safeguarding" ON safeguarding_reports FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public Insert Newsletter" ON newsletter_subscribers;
CREATE POLICY "Public Insert Newsletter" ON newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Authenticated Admin Full Access Policies
DROP POLICY IF EXISTS "Authenticated Read Own Profile" ON profiles;
CREATE POLICY "Authenticated Read Own Profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admin Full Access Settings" ON site_settings;
CREATE POLICY "Admin Full Access Settings" ON site_settings FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Programs" ON programs;
CREATE POLICY "Admin Full Access Programs" ON programs FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Projects" ON projects;
CREATE POLICY "Admin Full Access Projects" ON projects FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Stories" ON stories;
CREATE POLICY "Admin Full Access Stories" ON stories FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Blog" ON blog_posts;
CREATE POLICY "Admin Full Access Blog" ON blog_posts FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Transparency" ON transparency_reports;
CREATE POLICY "Admin Full Access Transparency" ON transparency_reports FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Donations" ON donations;
CREATE POLICY "Admin Full Access Donations" ON donations FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Volunteers" ON volunteer_applications;
CREATE POLICY "Admin Full Access Volunteers" ON volunteer_applications FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Partnerships" ON partnership_requests;
CREATE POLICY "Admin Full Access Partnerships" ON partnership_requests FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Contact" ON contact_messages;
CREATE POLICY "Admin Full Access Contact" ON contact_messages FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Safeguarding" ON safeguarding_reports;
CREATE POLICY "Admin Full Access Safeguarding" ON safeguarding_reports FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Metrics" ON impact_metrics;
CREATE POLICY "Admin Full Access Metrics" ON impact_metrics FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin Full Access Subscribers" ON newsletter_subscribers;
CREATE POLICY "Admin Full Access Subscribers" ON newsletter_subscribers FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Optional Storage Bucket for Uploaded Project & Article Photos (Safe / Idempotent)
DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public)
  VALUES ('foundation-media', 'foundation-media', TRUE)
  ON CONFLICT (id) DO NOTHING;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Public Read Foundation Media" ON storage.objects;
  CREATE POLICY "Public Read Foundation Media"
    ON storage.objects FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'foundation-media');

  DROP POLICY IF EXISTS "Authenticated Manage Foundation Media" ON storage.objects;
  CREATE POLICY "Authenticated Manage Foundation Media"
    ON storage.objects FOR ALL
    TO authenticated
    USING (bucket_id = 'foundation-media' AND auth.uid() IS NOT NULL)
    WITH CHECK (bucket_id = 'foundation-media' AND auth.uid() IS NOT NULL);
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- ==============================================================================
-- ENABLE SUPABASE REALTIME FOR LIVE UI SYNCHRONIZATION
-- ==============================================================================
DO $$
DECLARE
  tbl TEXT;
  realtime_tables TEXT[] := ARRAY[
    'projects',
    'programs',
    'stories',
    'blog_posts',
    'transparency_reports',
    'donations',
    'safeguarding_reports',
    'volunteer_applications',
    'site_settings',
    'impact_metrics'
  ];
BEGIN
  FOREACH tbl IN ARRAY realtime_tables LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE %I', tbl);
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END LOOP;
END $$;

-- ==============================================================================
-- INITIAL VERIFIED SEED DATA (IDEMPOTENT)
-- ==============================================================================

INSERT INTO site_settings (
  ngo_name, head_office, founded_year, ngo_registration_number, is_registration_verified,
  contact_phone, whatsapp_number, contact_email, office_hours, emergency_hotline, announcement_notice, show_announcement
)
SELECT
  'Albernath Children''s Foundation',
  'Lubowa, Kampala, Uganda',
  2019,
  '80034605161571',
  TRUE,
  '+256771034023',
  '+256771034023',
  'info@albernathchildrensfoundation.org',
  'Mon - Fri: 8:30 AM - 5:00 PM EAT',
  '+256771034023',
  'Emergency School & Child Nutrition Relief Active: Supporting vulnerable families across Uganda.',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM site_settings);

INSERT INTO transparency_reports (record_type, title, category, summary, full_text, fiscal_year, allocation_percent, display_order, is_published)
VALUES
  ('allocation', 'Direct Field Programs', 'Program Delivery', 'Scholastic materials, food parcels, clean water boreholes, safe homes, and medical outreach directly serving children.', NULL, '2026', 88, 1, TRUE),
  ('allocation', 'Field Logistics & Safeguarding', 'Operations & Vetting', 'Community transport, local warehouse stewardship, volunteer background screening, and safeguarding oversight.', NULL, '2026', 7, 2, TRUE),
  ('allocation', 'Administration & Audits', 'Governance', 'Secretariat utilities, Uganda NGO Bureau regulatory compliance, bank transaction fees, and independent external audits.', NULL, '2026', 5, 3, TRUE),
  ('audit', 'Uganda NGO Bureau Registration & Compliance Dossier', 'Regulatory Filing', 'Active NGO Bureau compliance standing under Registration Number 80034605161571 for Lubowa, Kampala operations.', 'ALBERNATH CHILDREN''S FOUNDATION - REGULATORY COMPLIANCE SUMMARY\n\nEntity Name: Albernath Children''s Foundation\nRegistration No: 80034605161571\nHeadquarters: Lubowa, Kampala, Uganda\nYear Established: 2019\nFounding Trustees: Mr. Ssebandeke Nathan & Mr. Mawejje Herbert\n\nAll statutory filings, safeguarding audits, and beneficiary reconciliation logs are maintained on file for partner and donor review.', '2025-2026', NULL, 4, TRUE),
  ('audit', 'Annual Program & Financial Stewardship Audit Review', 'Independent Audit', 'Verified reconciliation of project disbursements across Karamoja, Wakiso, Kampala, and Western Uganda relief appeals.', 'ANNUAL STEWARDSHIP AUDIT SUMMARY (2025 FISCAL YEAR)\n\n1. Restricted Fund Integrity: 100% of ring-fenced appeals (clean water, school bags, nutrition relief) reconciled against signed community handover receipts.\n2. Dual-Signatory Controls: Every procurement disbursement above threshold verified with dual Secretariat signatures.\n3. Safeguarding Compliance: Zero unresolved child protection compliance exceptions.', '2025', NULL, 5, TRUE),
  ('policy', 'Child Protection & Safeguarding Policy', 'Child Welfare & Protection', 'Mandatory zero-tolerance procedures governing child safety, staff/volunteer background screening, dignified photography, and 24-hour incident escalation.', 'ALBERNATH CHILDREN''S FOUNDATION - CHILD SAFEGUARDING CHARTER\n\n1. Core Mandate: Every child has an inherent right to protection from abuse, exploitation, neglect, and violence.\n2. Mandatory Vetting: All staff, volunteers, drivers, and visitors undergo reference checks and sign our enforceable protection charter.\n3. Dignified Storytelling: Identifiable real names of vulnerable minors and exact household locations are never published publicly.\n4. Confidential Escalation: Reports reach our Designated Safeguarding Officer immediately for 24-hour triage.', '2026', NULL, 6, TRUE),
  ('policy', 'Anti-Fraud, Bribery & Corruption Policy', 'Financial Governance', 'Zero-tolerance financial governance enforcing dual-signatory procurement, spot field verification, and protected whistleblowing.', 'ANTI-FRAUD & INTEGRITY FRAMEWORK\n\n1. Fiduciary Stewardship: Every contribution is tracked from receipt number to beneficiary handover.\n2. Procurement Separation: Field coordinators cannot single-handedly authorize payments to vendors.\n3. Spot Audits: Unannounced distribution inspections across rural partner schools and water sites.', '2026', NULL, 7, TRUE),
  ('policy', 'Conflict of Interest & Governance Charter', 'Board & Trustee Oversight', 'Annual disclosure and recusal mandates preventing self-dealing or vendor bias across trustees and staff.', 'CONFLICT OF INTEREST CODE\n\n1. Annual Declarations: All trustees and executives submit annual conflict disclosures.\n2. Mandatory Recusal: Any officer with familial or financial ties to a vendor recuses from evaluation.', '2026', NULL, 8, TRUE),
  ('policy', 'Complaints, Feedback & Whistleblower Procedure', 'Community Accountability', 'Retaliation-free grievance mechanism guaranteeing 48-hour acknowledgment and 14-day resolution reviews.', 'COMPLAINTS & WHISTLEBLOWER PROCEDURE\n\n1. Community Access: Confidential feedback channels at Lubowa Secretariat and field hubs.\n2. SLA: Written acknowledgment within 48 hours and independent investigation within 14 business days.', '2026', NULL, 9, TRUE),
  ('policy', 'Donation Acceptance & Ethical Fundraising Policy', 'Fundraising Integrity', 'Guarantees ring-fenced appeal integrity and principled refusal of illicit or coercive funding.', 'DONATION ACCEPTANCE POLICY\n\n1. Designated Appeals: Gifts designated to specific projects remain strictly ring-fenced.\n2. Ethical Screening: Contributions incompatible with child dignity are declined.', '2026', NULL, 10, TRUE)
ON CONFLICT (record_type, title) DO NOTHING;

INSERT INTO impact_metrics (label, value, is_verified, placeholder_text, icon_name, description)
VALUES
  ('Children Supported', '[Verified statistic in review]', FALSE, 'Data undergoing independent audit', 'Smile', 'Direct beneficiaries of school kits, protective safe spaces, and child support.'),
  ('Meals & Food Parcels Distributed', '[Verified statistic in review]', FALSE, 'Documented field logs being compiled', 'Utensils', 'Emergency rations and family nutritional packages deployed across target zones.'),
  ('Clean Water Points Built', '3 Wells in Progress', TRUE, 'Community boreholes and rainwater systems', 'Droplet', 'Sustainable water installations active or underway in rural communities.'),
  ('Active Program Sectors', '8 Core Areas', TRUE, 'From child protection to emergency relief', 'Layers', 'Dedicated humanitarian verticals managed by foundation coordinators.')
ON CONFLICT (label) DO NOTHING;
`;

export const SUPABASE_SCHEMA_SQL = SUPABASE_SQL_SCHEMA;
export const SUPABASE_SEED_SQL = `-- Initial data seeds are included directly at the bottom of SUPABASE_SCHEMA_SQL above.`;
