CREATE TABLE public.pulse_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_key text NOT NULL,
  company text NOT NULL,
  role text NOT NULL,
  judged_on text[] NOT NULL DEFAULT '{}',
  first_two_weeks text[] NOT NULL DEFAULT '{}',
  prep_needed text[] NOT NULL DEFAULT '{}',
  prep_not_needed text[] NOT NULL DEFAULT '{}',
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pulse_responses TO anon, authenticated;
GRANT ALL ON public.pulse_responses TO service_role;
ALTER TABLE public.pulse_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read pulse responses" ON public.pulse_responses FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX pulse_responses_card_key_idx ON public.pulse_responses (card_key, created_at DESC);
INSERT INTO public.pulse_responses (card_key, company, role, judged_on, first_two_weeks, prep_needed, prep_not_needed, is_sample, created_at) VALUES
('hul|marketing','HUL','Marketing',ARRAY['Project delivery','Consumer insight','Presentation to leadership'],ARRAY['Market visits with sales team','Read past brand plans','Shadowed brand manager in reviews'],ARRAY['Excel','PowerPoint'],ARRAY['FactSet'],true, now() - interval '20 days'),
('hul|marketing','HUL','Marketing',ARRAY['Project delivery','Consumer insight','Stakeholder management'],ARRAY['Retail store audits','Built a competitor tracker'],ARRAY['Excel','Consumer research basics'],ARRAY['SQL'],true, now() - interval '10 days'),
('deloitte|consulting','Deloitte','Consulting',ARRAY['Structured problem solving','Excel modelling','Client communication'],ARRAY['Data cleaning for client deck','Interview notes','Slide formatting'],ARRAY['Excel','PowerPoint'],ARRAY['Python'],true, now() - interval '60 days'),
('tata steel|operations','Tata Steel','Operations',ARRAY['Process improvement','Shop-floor presence'],ARRAY['Plant safety training','Shift observation','Downtime data collection'],ARRAY['Excel'],ARRAY['FactSet','SAP'],true, now() - interval '19 months');