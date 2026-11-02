ALTER TABLE public.trips ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.trips ADD COLUMN IF NOT EXISTS creator_hash text;
CREATE INDEX IF NOT EXISTS trips_creator_hash_created_idx ON public.trips (creator_hash, created_at);