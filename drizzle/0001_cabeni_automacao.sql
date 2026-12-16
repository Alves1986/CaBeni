ALTER TABLE offers ADD COLUMN IF NOT EXISTS coupon_code text;
ALTER TABLE offers ADD COLUMN IF NOT EXISTS coupon_price_cents integer;
ALTER TABLE offers ADD COLUMN IF NOT EXISTS video_url text;
CREATE TABLE IF NOT EXISTS settings (
  owner_id text NOT NULL REFERENCES owners(id),
  key text NOT NULL,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, key)
);
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL REFERENCES owners(id),
  marketplace text NOT NULL,
  code text NOT NULL,
  description text NOT NULL DEFAULT '',
  discount_percent numeric,
  discount_cents integer,
  min_price_cents integer,
  max_discount_cents integer,
  category text,
  valid_until timestamptz,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS scheduled_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL REFERENCES owners(id),
  channel text NOT NULL,
  text text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'queued',
  sent_at timestamptz,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS scheduled_messages_due_idx ON scheduled_messages (status, scheduled_at);
CREATE TABLE IF NOT EXISTS entry_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL REFERENCES owners(id),
  source text NOT NULL DEFAULT 'direto',
  destination text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
