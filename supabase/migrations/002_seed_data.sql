-- ═══════════════════════════════════════════
-- Tanushaj Beach Resort — Seed Data
-- ═══════════════════════════════════════════
-- Run this AFTER 001_create_tables.sql

-- ═══ ROOMS ═══
INSERT INTO rooms (name, slug, description, short_desc, max_guests, total_inventory, images, sort_order) VALUES
(
  'Deluxe Suite',
  'deluxe-suite',
  'Our most spacious room, comfortably accommodating up to 4 guests with a private bathroom, balcony, and air conditioning.',
  'Spacious suite for up to 4 guests',
  4, 3,
  '["https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DB__5092-1-scaled.jpg"]',
  1
),
(
  'Standard Suite',
  'standard-suite',
  'A comfortable suite for up to 2 guests with private bathroom, balcony, and air conditioning.',
  'Comfortable suite for up to 2 guests',
  2, 5,
  '["https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DB__5225-scaled.jpg"]',
  2
),
(
  'Standard Double Room',
  'standard-double',
  'A well-appointed room for up to 2 guests with private bathroom, balcony, and air conditioning.',
  'Well-appointed room for up to 2 guests',
  2, 4,
  '["https://tanushaj-beachresort.com/wp-content/uploads/2023/08/2V2A1557-scaled.jpg"]',
  3
),
(
  'Triple Room',
  'triple-room',
  'Ideal for families or groups of 3, with private bathroom, balcony, and air conditioning.',
  'Ideal for families — up to 3 guests',
  3, 3,
  '["https://tanushaj-beachresort.com/wp-content/uploads/2023/08/2V2A1615-scaled.jpg"]',
  4
);

-- ═══ SEASONAL RULES ═══
INSERT INTO seasonal_rules (season_name, start_date, end_date, min_nights) VALUES
('Early Season',  '2026-05-01', '2026-05-31', 2),
('Pre-Summer',    '2026-06-01', '2026-06-30', 2),
('Peak Summer',   '2026-07-01', '2026-08-31', 3),
('Late Season',   '2026-09-01', '2026-09-30', 2);

-- ═══ SEASONAL PRICING ═══
-- Early Season (May)
INSERT INTO seasonal_pricing (season_id, room_id, price_per_night)
SELECT s.id, r.id,
  CASE r.slug
    WHEN 'deluxe-suite' THEN 120
    WHEN 'standard-suite' THEN 90
    WHEN 'standard-double' THEN 70
    WHEN 'triple-room' THEN 85
  END
FROM seasonal_rules s, rooms r
WHERE s.season_name = 'Early Season';

-- Pre-Summer (June)
INSERT INTO seasonal_pricing (season_id, room_id, price_per_night)
SELECT s.id, r.id,
  CASE r.slug
    WHEN 'deluxe-suite' THEN 140
    WHEN 'standard-suite' THEN 105
    WHEN 'standard-double' THEN 80
    WHEN 'triple-room' THEN 95
  END
FROM seasonal_rules s, rooms r
WHERE s.season_name = 'Pre-Summer';

-- Peak Summer (July–August)
INSERT INTO seasonal_pricing (season_id, room_id, price_per_night)
SELECT s.id, r.id,
  CASE r.slug
    WHEN 'deluxe-suite' THEN 180
    WHEN 'standard-suite' THEN 135
    WHEN 'standard-double' THEN 100
    WHEN 'triple-room' THEN 120
  END
FROM seasonal_rules s, rooms r
WHERE s.season_name = 'Peak Summer';

-- Late Season (September)
INSERT INTO seasonal_pricing (season_id, room_id, price_per_night)
SELECT s.id, r.id,
  CASE r.slug
    WHEN 'deluxe-suite' THEN 130
    WHEN 'standard-suite' THEN 95
    WHEN 'standard-double' THEN 75
    WHEN 'triple-room' THEN 88
  END
FROM seasonal_rules s, rooms r
WHERE s.season_name = 'Late Season';
