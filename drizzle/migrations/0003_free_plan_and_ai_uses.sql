ALTER TABLE public.trips ADD COLUMN IF NOT EXISTS used_own_key boolean NOT NULL DEFAULT false;
ALTER TABLE public.trips ADD COLUMN IF NOT EXISTS device_id text;
CREATE INDEX IF NOT EXISTS trips_device_idx ON public.trips(device_id);
CREATE TABLE public.trip_ai_uses (
  id bigserial PRIMARY KEY,
  trip_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX trip_ai_uses_trip_idx ON public.trip_ai_uses(trip_id, created_at);
GRANT ALL ON public.trip_ai_uses TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.trip_ai_uses_id_seq TO service_role;
ALTER TABLE public.trip_ai_uses ENABLE ROW LEVEL SECURITY;