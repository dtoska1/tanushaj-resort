-- ═══════════════════════════════════════════
-- Tanushaj Beach Resort — Database Schema
-- ═══════════════════════════════════════════
-- Run this in your Supabase SQL editor to create all tables.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ═══ ROOMS ═══
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_desc TEXT NOT NULL,
  max_guests INT NOT NULL CHECK (max_guests > 0),
  total_inventory INT NOT NULL DEFAULT 1,
  images JSONB DEFAULT '[]'::jsonb,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ═══ SEASONAL RULES ═══
CREATE TABLE seasonal_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  min_nights INT NOT NULL DEFAULT 2 CHECK (min_nights > 0),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CHECK (end_date > start_date)
);

-- ═══ SEASONAL PRICING (per room per season) ═══
CREATE TABLE seasonal_pricing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID NOT NULL REFERENCES seasonal_rules(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  price_per_night DECIMAL(10,2) NOT NULL CHECK (price_per_night >= 0),
  UNIQUE(season_id, room_id)
);

-- ═══ BLOCKED DATES ═══
CREATE TABLE blocked_dates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  blocked_date DATE NOT NULL,
  reason TEXT DEFAULT 'maintenance',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(room_id, blocked_date)
);

-- ═══ GUESTS ═══
CREATE TABLE guests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  country TEXT,
  total_bookings INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_guests_email ON guests(email);

-- ═══ BOOKINGS ═══
CREATE TYPE booking_status AS ENUM (
  'pending',
  'confirmed',
  'rejected',
  'reminded',
  'checked_in',
  'completed',
  'no_show',
  'cancelled'
);

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  status booking_status NOT NULL DEFAULT 'pending',
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  total_guests INT NOT NULL CHECK (total_guests > 0),
  total_nights INT NOT NULL CHECK (total_nights > 0),
  estimated_total DECIMAL(10,2),
  guest_id UUID NOT NULL REFERENCES guests(id),
  reminder_sent BOOLEAN DEFAULT false,
  whatsapp_confirmed BOOLEAN DEFAULT false,
  no_show_fee DECIMAL(10,2),
  staff_notes TEXT,
  confirmed_by TEXT,
  confirmed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancel_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CHECK (check_out > check_in)
);

CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_checkin ON bookings(check_in);
CREATE INDEX idx_bookings_guest ON bookings(guest_id);

-- ═══ BOOKING ROOMS (junction table) ═══
CREATE TABLE booking_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id),
  guests_in_room INT NOT NULL CHECK (guests_in_room > 0),
  price_per_night DECIMAL(10,2) NOT NULL
);

CREATE INDEX idx_booking_rooms_booking ON booking_rooms(booking_id);
CREATE INDEX idx_booking_rooms_room ON booking_rooms(room_id);

-- ═══ UPDATED_AT TRIGGER ═══
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER seasonal_rules_updated_at
  BEFORE UPDATE ON seasonal_rules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ═══ ROW LEVEL SECURITY ═══
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasonal_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasonal_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_rooms ENABLE ROW LEVEL SECURITY;

-- Public read access to rooms and seasonal data
CREATE POLICY "Rooms are viewable by everyone" ON rooms FOR SELECT USING (true);
CREATE POLICY "Seasonal rules are viewable by everyone" ON seasonal_rules FOR SELECT USING (true);
CREATE POLICY "Seasonal pricing is viewable by everyone" ON seasonal_pricing FOR SELECT USING (true);

-- Service role has full access (for API routes)
CREATE POLICY "Service role full access rooms" ON rooms FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access seasonal_rules" ON seasonal_rules FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access seasonal_pricing" ON seasonal_pricing FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access blocked_dates" ON blocked_dates FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access guests" ON guests FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access bookings" ON bookings FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full access booking_rooms" ON booking_rooms FOR ALL USING (auth.role() = 'service_role');
