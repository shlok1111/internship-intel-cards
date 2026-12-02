DROP POLICY "Anyone can read pulse responses" ON public.pulse_responses;
REVOKE SELECT ON public.pulse_responses FROM anon, authenticated;