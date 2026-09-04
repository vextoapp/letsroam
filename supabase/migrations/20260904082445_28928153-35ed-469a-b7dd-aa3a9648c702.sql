CREATE TABLE public.checks (
  key TEXT PRIMARY KEY,
  list_key TEXT NOT NULL,
  item_id TEXT NOT NULL,
  owner TEXT,
  done_by TEXT NOT NULL,
  done_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.checks TO anon, authenticated;
GRANT ALL ON public.checks TO service_role;
ALTER TABLE public.checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "crew can read checks" ON public.checks FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "crew can add checks" ON public.checks FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "crew can update checks" ON public.checks FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "crew can remove checks" ON public.checks FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE public.campsite_votes (
  crew_id TEXT PRIMARY KEY,
  choice TEXT NOT NULL,
  voted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.campsite_votes TO anon, authenticated;
GRANT ALL ON public.campsite_votes TO service_role;
ALTER TABLE public.campsite_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "crew can read votes" ON public.campsite_votes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "crew can add votes" ON public.campsite_votes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "crew can update votes" ON public.campsite_votes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "crew can remove votes" ON public.campsite_votes FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE public.trip_settings (
  id INT PRIMARY KEY DEFAULT 1,
  booked BOOLEAN NOT NULL DEFAULT false,
  chosen_site TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.trip_settings TO anon, authenticated;
GRANT ALL ON public.trip_settings TO service_role;
ALTER TABLE public.trip_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "crew can read settings" ON public.trip_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "crew can add settings" ON public.trip_settings FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "crew can update settings" ON public.trip_settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
INSERT INTO public.trip_settings (id, booked, chosen_site) VALUES (1, false, NULL);

CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notes TO anon, authenticated;
GRANT ALL ON public.notes TO service_role;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "crew can read notes" ON public.notes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "crew can add notes" ON public.notes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "crew can remove notes" ON public.notes FOR DELETE TO anon, authenticated USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.checks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.campsite_votes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.trip_settings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notes;