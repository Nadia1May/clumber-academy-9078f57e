CREATE TABLE public.consultation_enquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  learner_stage TEXT,
  subject_focus TEXT,
  preferred_times TEXT,
  message TEXT NOT NULL,
  emailed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT INSERT ON public.consultation_enquiries TO anon, authenticated;
GRANT ALL ON public.consultation_enquiries TO service_role;
ALTER TABLE public.consultation_enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit an enquiry" ON public.consultation_enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);