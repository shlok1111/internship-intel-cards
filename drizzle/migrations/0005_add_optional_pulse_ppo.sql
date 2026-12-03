ALTER TABLE public.pulse_answers ADD COLUMN ppo text NOT NULL DEFAULT 'unsaid' CHECK (ppo IN ('yes', 'no', 'unsaid'));
CREATE OR REPLACE VIEW public.visible_pulse_answers WITH (security_invoker = true) AS
SELECT a.* FROM public.pulse_answers a
WHERE NOT EXISTS (
 SELECT 1 FROM public.card_reports r
 WHERE r.card_key = a.card_key AND r.reviewed = false
 AND r.reason IN ('Names a person', 'Confidential work')
);
REVOKE ALL ON public.visible_pulse_answers FROM anon, authenticated;
GRANT SELECT ON public.visible_pulse_answers TO service_role;