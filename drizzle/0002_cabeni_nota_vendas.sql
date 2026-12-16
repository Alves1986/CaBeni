ALTER TABLE offers ADD COLUMN IF NOT EXISTS rating numeric(3,1);
ALTER TABLE offers ADD COLUMN IF NOT EXISTS sales_count integer;
