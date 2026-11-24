DROP POLICY IF EXISTS "Allow insert for all" ON public.worksheets;
DROP POLICY IF EXISTS "Allow update for all" ON public.worksheets;
DROP POLICY IF EXISTS "Allow read for all" ON public.worksheets;
ALTER TABLE public.worksheets ENABLE ROW LEVEL SECURITY;