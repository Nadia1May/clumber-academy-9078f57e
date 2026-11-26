DROP POLICY IF EXISTS "Anyone can submit an enquiry" ON public.consultation_enquiries;
REVOKE INSERT ON public.consultation_enquiries FROM anon, authenticated;