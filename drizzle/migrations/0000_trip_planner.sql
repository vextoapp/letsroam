COMMENT ON TABLE public.checks IS 'DEPRECATED: replaced by trip_checks';
COMMENT ON TABLE public.campsite_votes IS 'DEPRECATED: replaced by trip_votes';
COMMENT ON TABLE public.trip_settings IS 'DEPRECATED: replaced by trips';
COMMENT ON TABLE public.notes IS 'DEPRECATED: replaced by trip_notes';
COMMENT ON TABLE public.expenses IS 'DEPRECATED: replaced by trip_expenses';
COMMENT ON TABLE public.item_prices IS 'DEPRECATED: unused';

CREATE TABLE public.trips (
  id text PRIMARY KEY,
  code_hash text NOT NULL,
  title text NOT NULL DEFAULT 'New trip',
  brief jsonb NOT NULL DEFAULT '{}'::jsonb,
  plan jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.trip_checks (
  trip_id text NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  item_key text NOT NULL,
  done_by text NOT NULL,
  done_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (trip_id, item_key)
);
CREATE TABLE public.trip_votes (
  trip_id text NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  poll_id text NOT NULL,
  member text NOT NULL,
  choice text NOT NULL,
  PRIMARY KEY (trip_id, poll_id, member)
);
CREATE TABLE public.trip_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id text NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  day_index int NOT NULL DEFAULT 0,
  category text NOT NULL DEFAULT 'Other',
  label text NOT NULL,
  amount_cents int NOT NULL,
  paid_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.trip_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id text NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  author text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.trips, public.trip_checks, public.trip_votes, public.trip_expenses, public.trip_notes TO service_role;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_notes ENABLE ROW LEVEL SECURITY;