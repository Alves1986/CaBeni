CREATE TABLE IF NOT EXISTS owners (
  id text PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO owners (id, name) VALUES ('anderson', 'Anderson Alves') ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL REFERENCES owners(id),
  marketplace text NOT NULL,
  external_id text,
  title text NOT NULL,
  image_url text,
  price_cents integer NOT NULL,
  old_price_cents integer,
  commission_rate numeric(6,2),
  category text NOT NULL DEFAULT 'geral',
  affiliate_url text NOT NULL,
  slug text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'radar',
  source text NOT NULL DEFAULT 'manual',
  copy text,
  valid_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS offers_owner_slug_unique ON offers(owner_id, slug);
CREATE INDEX IF NOT EXISTS offers_status_score_idx ON offers(status, score);
CREATE INDEX IF NOT EXISTS offers_external_idx ON offers(marketplace, external_id);

CREATE TABLE IF NOT EXISTS channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL REFERENCES owners(id),
  kind text NOT NULL,
  name text NOT NULL,
  destination_ref text NOT NULL,
  active integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES offers(id),
  channel text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'queued',
  sent_at timestamptz,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS publications_due_idx ON publications(status, scheduled_at);

CREATE TABLE IF NOT EXISTS clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES offers(id),
  channel text NOT NULL DEFAULT 'direto',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS clicks_offer_idx ON clicks(offer_id, created_at);

CREATE TABLE IF NOT EXISTS radar_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  marketplace text NOT NULL,
  keyword text NOT NULL,
  found integer NOT NULL DEFAULT 0,
  inserted integer NOT NULL DEFAULT 0,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS price_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid NOT NULL REFERENCES offers(id),
  price_cents integer NOT NULL,
  observed_at timestamptz NOT NULL DEFAULT now()
);
