export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'reminded'
  | 'checked_in'
  | 'completed'
  | 'no_show'
  | 'cancelled';

export interface Room {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_desc: string;
  max_guests: number;
  total_inventory: number;
  images: string[];
  sort_order: number;
  is_active: boolean;
}

export interface SeasonalRule {
  id: string;
  season_name: string;
  start_date: string;
  end_date: string;
  min_nights: number;
}

export interface SeasonalPricing {
  id: string;
  season_id: string;
  room_id: string;
  price_per_night: number;
}

export interface SeasonWithPricing extends SeasonalRule {
  pricing: Record<string, number>; // room_id -> price
}

export interface Guest {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  total_bookings: number;
}

export interface Booking {
  id: string;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  total_guests: number;
  total_nights: number;
  estimated_total: number;
  guest_id: string;
  reminder_sent: boolean;
  whatsapp_confirmed: boolean;
  no_show_fee: number | null;
  staff_notes: string | null;
  confirmed_by: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  guest?: Guest;
  rooms?: BookingRoom[];
}

export interface BookingRoom {
  id: string;
  booking_id: string;
  room_id: string;
  guests_in_room: number;
  price_per_night: number;
  // Joined
  room?: Room;
}

// API request/response types
export interface CreateBookingRequest {
  check_in: string;
  check_out: string;
  total_guests: number;
  rooms: { room_id: string; guests_in_room: number }[];
  guest: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    country: string;
  };
}

export interface AvailabilityRequest {
  room_id: string;
  check_in: string;
  check_out: string;
}

export interface AvailabilityResponse {
  room_id: string;
  available: boolean;
  remaining: number;
  price_per_night: number;
  total_price: number;
  min_nights: number;
}
