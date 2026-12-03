CREATE TABLE public.card_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_key text NOT NULL CHECK (char_length(card_key) BETWEEN 1 AND 200),
  reason text NOT NULL CHECK (reason IN ('Wrong or outdated', 'Names a person', 'Confidential work', 'Other')),
  note text CHECK (char_length(note) <= 200),
  reviewed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.card_reports TO service_role;
ALTER TABLE public.card_reports ENABLE ROW LEVEL SECURITY;
CREATE INDEX card_reports_pending_privacy_idx ON public.card_reports (card_key) WHERE reviewed = false AND reason IN ('Names a person', 'Confidential work');
CREATE VIEW public.visible_pulse_answers WITH (security_invoker = true) AS
SELECT a.* FROM public.pulse_answers a
WHERE NOT EXISTS (
  SELECT 1 FROM public.card_reports r
  WHERE r.card_key = a.card_key AND r.reviewed = false
    AND r.reason IN ('Names a person', 'Confidential work')
);
REVOKE ALL ON public.visible_pulse_answers FROM anon, authenticated;
GRANT SELECT ON public.visible_pulse_answers TO service_role;