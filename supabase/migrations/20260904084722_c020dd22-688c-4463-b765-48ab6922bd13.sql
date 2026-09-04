CREATE TABLE public.expenses (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  day_id text NOT NULL,
  category text NOT NULL DEFAULT 'other',
  label text NOT NULL,
  amount_cents integer NOT NULL DEFAULT 0,
  paid_by text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO authenticated;
GRANT ALL ON public.expenses TO service_role;

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "crew can read expenses" ON public.expenses FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "crew can add expenses" ON public.expenses FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "crew can update expenses" ON public.expenses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "crew can remove expenses" ON public.expenses FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE public.item_prices (
  key text NOT NULL PRIMARY KEY,
  list_key text NOT NULL,
  item_id text NOT NULL,
  cents integer NOT NULL DEFAULT 0,
  set_by text NOT NULL,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.item_prices TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.item_prices TO authenticated;
GRANT ALL ON public.item_prices TO service_role;

ALTER TABLE public.item_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "crew can read prices" ON public.item_prices FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "crew can add prices" ON public.item_prices FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "crew can update prices" ON public.item_prices FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "crew can remove prices" ON public.item_prices FOR DELETE TO anon, authenticated USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.expenses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.item_prices;