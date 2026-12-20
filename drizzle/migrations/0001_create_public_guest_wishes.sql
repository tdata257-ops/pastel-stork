CREATE TABLE public.guest_wishes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 guest_name text NOT NULL,
 message text NOT NULL,
 CONSTRAINT wishes_name_length CHECK (char_length(btrim(guest_name)) BETWEEN 2 AND 120),
 CONSTRAINT wishes_message_length CHECK (char_length(btrim(message)) BETWEEN 1 AND 1000)
);
GRANT SELECT, INSERT ON public.guest_wishes TO anon, authenticated;
GRANT ALL ON public.guest_wishes TO service_role;
ALTER TABLE public.guest_wishes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guests can read public wishes" ON public.guest_wishes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Guests can publish wishes" ON public.guest_wishes FOR INSERT TO anon, authenticated WITH CHECK (char_length(btrim(guest_name)) BETWEEN 2 AND 120 AND char_length(btrim(message)) BETWEEN 1 AND 1000);