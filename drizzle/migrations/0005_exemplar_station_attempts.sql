CREATE TABLE public.exemplar_station_attempts (id uuid PRIMARY KEY, user_id uuid NOT NULL, station_id text NOT NULL, state jsonb NOT NULL, revision integer NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.exemplar_station_attempts TO service_role;
ALTER TABLE public.exemplar_station_attempts ENABLE ROW LEVEL SECURITY;
CREATE INDEX exemplar_station_attempts_user_idx ON public.exemplar_station_attempts(user_id, updated_at DESC);