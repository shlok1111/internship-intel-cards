CREATE TABLE public.pulse_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL,
  role text NOT NULL,
  card_key text GENERATED ALWAYS AS (lower(btrim(company)) || '|' || lower(btrim(role))) STORED,
  judged_on text[] NOT NULL DEFAULT '{}' CHECK (judged_on <@ ARRAY['Project delivery','Communication','Meeting deadlines','Visibility / speaking up','Problem-solving','Relationship with manager','Tools / technical skills','Other']::text[]),
  first_two_weeks text[] NOT NULL DEFAULT '{}' CHECK (cardinality(first_two_weeks) <= 3),
  prep_needed text[] NOT NULL DEFAULT '{}',
  prep_not_needed text[] NOT NULL DEFAULT '{}',
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.pulse_answers TO service_role;
ALTER TABLE public.pulse_answers ENABLE ROW LEVEL SECURITY;
CREATE INDEX pulse_answers_card_key_idx ON public.pulse_answers (card_key, created_at DESC);
INSERT INTO public.pulse_answers (company, role, judged_on, first_two_weeks, prep_needed, prep_not_needed, is_sample, created_at) VALUES
('Sample Co A','Analyst',ARRAY['Project delivery','Communication','Meeting deadlines'],ARRAY['Cleaned a client data sheet','Joined daily team stand-ups','Made a 5-slide summary for my manager'],ARRAY['Excel'],ARRAY['FactSet'],true,'2026-12-01T10:00:00Z'),
('Sample Co A','Analyst',ARRAY['Project delivery','Communication','Problem-solving'],ARRAY['Fixed errors in a weekly report','Got access to company tools'],ARRAY['PowerPoint'],ARRAY['Python'],true,'2026-11-10T10:00:00Z'),
('Sample Co B','Marketing',ARRAY['Visibility / speaking up','Communication'],ARRAY['Wrote social media copy','Sat in on a campaign review'],ARRAY['Canva'],ARRAY['SQL'],true,'2025-05-15T10:00:00Z');
COMMENT ON TABLE public.pulse_responses IS 'DEPRECATED: replaced by pulse_answers';