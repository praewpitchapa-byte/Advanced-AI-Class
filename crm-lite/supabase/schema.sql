-- ============================================================
-- CRM Lite - Supabase SQL Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- -----------------------------------------------
-- TABLES
-- -----------------------------------------------

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  phone       TEXT,
  email       TEXT,
  company     TEXT,
  source      TEXT,                          -- e.g. 'referral', 'website', 'cold-outreach'
  tags        TEXT[] DEFAULT '{}',           -- array of tag strings
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Leads table (pipeline stages)
CREATE TABLE IF NOT EXISTS leads (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id  UUID REFERENCES contacts(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  stage       TEXT NOT NULL DEFAULT 'new'
                CHECK (stage IN ('new','contacted','qualified','proposal','won','lost')),
  value       NUMERIC(12,2),                -- deal value in dollars
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tasks / follow-ups table
CREATE TABLE IF NOT EXISTS tasks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id  UUID REFERENCES contacts(id) ON DELETE SET NULL,
  lead_id     UUID REFERENCES leads(id) ON DELETE SET NULL,
  title       TEXT NOT NULL,
  due_date    DATE,
  status      TEXT NOT NULL DEFAULT 'todo'
                CHECK (status IN ('todo','done')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notes timeline per contact
CREATE TABLE IF NOT EXISTS notes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id  UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------
-- UPDATED_AT TRIGGER
-- (auto-updates updated_at on every row change)
-- -----------------------------------------------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- -----------------------------------------------
-- INDEXES (performance)
-- -----------------------------------------------

CREATE INDEX IF NOT EXISTS idx_leads_contact_id  ON leads(contact_id);
CREATE INDEX IF NOT EXISTS idx_leads_stage        ON leads(stage);
CREATE INDEX IF NOT EXISTS idx_tasks_contact_id   ON tasks(contact_id);
CREATE INDEX IF NOT EXISTS idx_tasks_lead_id      ON tasks(lead_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status       ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date     ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_notes_contact_id   ON notes(contact_id);
CREATE INDEX IF NOT EXISTS idx_notes_created_at   ON notes(created_at DESC);

-- -----------------------------------------------
-- ROW LEVEL SECURITY (optional - enable if using Supabase Auth)
-- -----------------------------------------------

-- Uncomment the block below if you enable Supabase Auth
/*
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads    ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks    ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes    ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to do everything
CREATE POLICY "auth users full access" ON contacts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth users full access" ON leads    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth users full access" ON tasks    FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth users full access" ON notes    FOR ALL USING (auth.role() = 'authenticated');
*/

-- -----------------------------------------------
-- SEED DATA (10 realistic records)
-- -----------------------------------------------

-- Insert contacts
INSERT INTO contacts (id, name, phone, email, company, source, tags) VALUES
  ('11111111-0000-0000-0000-000000000001', 'Sarah Chen',     '+1-415-555-0101', 'sarah.chen@techvista.io',    'TechVista Inc.',    'referral',      ARRAY['enterprise','hot']),
  ('11111111-0000-0000-0000-000000000002', 'Marcus Webb',    '+1-312-555-0202', 'marcus@growthloop.co',       'GrowthLoop Co.',    'website',       ARRAY['smb','newsletter']),
  ('11111111-0000-0000-0000-000000000003', 'Priya Nair',     '+1-512-555-0303', 'priya.nair@dataseed.com',   'DataSeed',          'cold-outreach', ARRAY['saas','follow-up']),
  ('11111111-0000-0000-0000-000000000004', 'Jordan Blake',   '+1-213-555-0404', 'jordan@blakemedia.net',      'Blake Media',       'event',         ARRAY['agency']),
  ('11111111-0000-0000-0000-000000000005', 'Aisha Okonkwo',  '+1-718-555-0505', 'aisha@novalabs.ai',          'Nova Labs AI',      'referral',      ARRAY['enterprise','ai']),
  ('11111111-0000-0000-0000-000000000006', 'Tom Reeves',     '+1-602-555-0606', 'treeves@sunstaterealty.com', 'Sunstate Realty',   'website',       ARRAY['real-estate']),
  ('11111111-0000-0000-0000-000000000007', 'Lena Schulz',    '+49-30-555-0707', 'lena@schulzdesign.de',       'Schulz Design',     'cold-outreach', ARRAY['design','eu']),
  ('11111111-0000-0000-0000-000000000008', 'Carlos Medina',  '+1-305-555-0808', 'carlos@medinatech.mx',       'Medina Tech',       'partner',       ARRAY['latam','smb']),
  ('11111111-0000-0000-0000-000000000009', 'Rachel Kim',     '+1-206-555-0909', 'rachel.kim@pixelcraft.io',   'Pixel Craft IO',    'event',         ARRAY['startup']),
  ('11111111-0000-0000-0000-000000000010', 'Devon Hart',     '+1-617-555-1010', 'devon@hartconsulting.com',   'Hart Consulting',   'referral',      ARRAY['consulting','hot'])
ON CONFLICT (id) DO NOTHING;

-- Insert leads
INSERT INTO leads (id, contact_id, title, stage, value) VALUES
  ('22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'TechVista Platform License',   'proposal',   24000.00),
  ('22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000002', 'GrowthLoop CRM Integration',   'qualified',   8500.00),
  ('22222222-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000003', 'DataSeed Analytics Module',    'contacted',   5000.00),
  ('22222222-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000004', 'Blake Media Campaign Tool',    'new',         3200.00),
  ('22222222-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000005', 'Nova Labs AI Partnership',     'won',        48000.00),
  ('22222222-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000010', 'Hart Consulting Retainer',     'proposal',   15000.00),
  ('22222222-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000007', 'Schulz Design Suite',         'lost',        2800.00)
ON CONFLICT (id) DO NOTHING;

-- Insert tasks
INSERT INTO tasks (id, contact_id, lead_id, title, due_date, status) VALUES
  ('33333333-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'Send TechVista proposal PDF',     CURRENT_DATE,        'todo'),
  ('33333333-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000002', 'Schedule demo call with Marcus',  CURRENT_DATE + 1,    'todo'),
  ('33333333-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000003', NULL,                                   'Follow up Priya re: pricing',     CURRENT_DATE - 1,    'todo'),
  ('33333333-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000005', '22222222-0000-0000-0000-000000000005', 'Send Nova Labs contract draft',   CURRENT_DATE - 2,    'done'),
  ('33333333-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000010', '22222222-0000-0000-0000-000000000006', 'Review Hart Consulting SOW',      CURRENT_DATE + 3,    'todo')
ON CONFLICT (id) DO NOTHING;

-- Insert notes
INSERT INTO notes (id, contact_id, body, created_at) VALUES
  ('44444444-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'Had intro call. Sarah is the decision maker. Very interested in the enterprise tier. Wants proposal by Friday.', NOW() - INTERVAL '2 days'),
  ('44444444-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', 'Sent proposal. She''s reviewing with her CTO. Follow up Monday.', NOW() - INTERVAL '1 day'),
  ('44444444-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000002', 'Marcus found us via the blog post on integrations. Budget ~$10k. Demo scheduled.', NOW() - INTERVAL '3 days'),
  ('44444444-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000005', 'Aisha confirmed verbal yes on the partnership. Contract being drafted now.', NOW() - INTERVAL '5 days'),
  ('44444444-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000010', 'Devon connected via old client referral. Looking for 6-month consulting engagement.', NOW() - INTERVAL '4 days')
ON CONFLICT (id) DO NOTHING;
