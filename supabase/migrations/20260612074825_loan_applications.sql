CREATE TABLE loan_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  current_step INT NOT NULL DEFAULT 1,
  loan_type TEXT,
  personal_info JSONB DEFAULT '{}',
  identity_verification JSONB DEFAULT '{}',
  address_details JSONB DEFAULT '{}',
  employment_income JSONB DEFAULT '{}',
  loan_details JSONB DEFAULT '{}',
  documents JSONB DEFAULT '{}',
  e_signature TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  pre_approval JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE loan_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_applications" ON loan_applications FOR SELECT
  TO authenticated USING (auth.uid()::text = session_id);
CREATE POLICY "insert_own_applications" ON loan_applications FOR INSERT
  TO authenticated WITH CHECK (auth.uid()::text = session_id);
CREATE POLICY "update_own_applications" ON loan_applications FOR UPDATE
  TO authenticated USING (auth.uid()::text = session_id) WITH CHECK (auth.uid()::text = session_id);
CREATE POLICY "delete_own_applications" ON loan_applications FOR DELETE
  TO authenticated USING (auth.uid()::text = session_id);

-- Allow public access for demo (session-based)
CREATE POLICY "public_select" ON loan_applications FOR SELECT USING (true);
CREATE POLICY "public_insert" ON loan_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON loan_applications FOR UPDATE USING (true) WITH CHECK (true);
