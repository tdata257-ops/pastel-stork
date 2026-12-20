CREATE TABLE public.rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 120),
  attending boolean NOT NULL,
  companions int NOT NULL DEFAULT 0 CHECK (companions BETWEEN 0 AND 10),
  message text CHECK (char_length(message) <= 1000),
  prediction text CHECK (prediction IN ('nino','nina')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.rsvps TO anon, authenticated;
GRANT ALL ON public.rsvps TO service_role;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit rsvp" ON public.rsvps FOR INSERT TO anon, authenticated WITH CHECK (true);