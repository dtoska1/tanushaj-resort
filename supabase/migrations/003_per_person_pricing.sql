-- Phase 1: Switch to per-person pricing
-- Run in Supabase SQL editor before deploying the corresponding code changes.

-- Add per-person price column to seasonal_rules
ALTER TABLE seasonal_rules
  ADD COLUMN IF NOT EXISTS price_per_person NUMERIC(10,2) NOT NULL DEFAULT 0;

-- Seed placeholder prices — reception edits via admin panel
UPDATE seasonal_rules SET price_per_person = 25 WHERE season_name ILIKE '%may%' OR season_name ILIKE '%early%';
UPDATE seasonal_rules SET price_per_person = 30 WHERE season_name ILIKE '%june%' OR season_name ILIKE '%pre%';
UPDATE seasonal_rules SET price_per_person = 45 WHERE season_name ILIKE '%july%' OR season_name ILIKE '%august%' OR season_name ILIKE '%peak%';
UPDATE seasonal_rules SET price_per_person = 30 WHERE season_name ILIKE '%september%' OR season_name ILIKE '%late%';

-- Drop the now-unused per-room pricing table
DROP TABLE IF EXISTS seasonal_pricing CASCADE;

-- Verify: every row must have a non-zero price_per_person
-- SELECT season_name, start_date, end_date, min_nights, price_per_person
-- FROM seasonal_rules ORDER BY start_date;
