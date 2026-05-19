INSERT INTO rooms (
  name, slug, description, short_desc,
  max_guests, total_inventory, images,
  sort_order, is_active
) VALUES (
  'Premium Suite',
  'premium-suite',
  'Our largest suite, comfortably accommodating up to 5 guests with private bathroom, balcony, and air conditioning.',
  'Spacious suite for up to 5 guests',
  5,
  1,
  '["https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DB__5225-scaled.jpg"]'::jsonb,
  5,
  true
);
