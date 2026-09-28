REVOKE ALL ON FUNCTION public.verify_certificate(text) FROM PUBLIC, anon, authenticated;
DROP FUNCTION public.verify_certificate(text);