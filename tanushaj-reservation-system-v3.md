# Tanushaj Beach Resort — Reservation System
## Technical Plan (v3 — Final Business Rules)

---

## BUSINESS RULES

1. **Reservation only** — no online payment. Guest pays at the hotel.
2. **No specific room promises** — room descriptions are general (room type + capacity). No "king bed", "sea view", etc. because guest may be assigned a different unit of the same type on arrival. First come, first served.
3. **No booking reference numbers** — the resort doesn't use them. Bookings are identified by guest name + dates.
4. **No special requests field** — removed from site and all emails.
5. **No check-in time / arrival time** — whoever arrives first gets the room.
6. **Minimum nights:**
   - 1 July – 31 August → 3 nights minimum
   - May, June & September → 2 nights minimum
7. **Double confirmation** — guest receives email + reception receives email.
8. **Day-before reminder** — automated email asking guest to confirm via WhatsApp.
9. **No-show fee** — stated in every email. Enforced at reception's discretion.

---

## SYSTEM OVERVIEW

```
┌──────────────────────────────────────────────────────────────┐
│                       GUEST JOURNEY                          │
│                                                              │
│  1. Guest visits tanushaj-beachresort.com                    │
│  2. Clicks "Reserve Your Stay"                               │
│  3. Picks dates on calendar                                  │
│     ── Enforces min nights (2 or 3 depending on month)       │
│  4. Selects room type(s) + guest count                       │
│  5. Fills in details (name, email, phone, country)           │
│     ── NO special requests, NO arrival time                  │
│  6. Clicks "Send Reservation"                                │
│     ── Reservation created (status: PENDING)                 │
│     ── Email → GUEST (confirmation + no-show terms)          │
│     ── Email → RECEPTION (new booking alert)                 │
│  7. Reception reviews in dashboard                           │
│     ── Approves → CONFIRMED → guest notified                 │
│     ── Rejects → REJECTED → guest notified                   │
│  8. 1 day before check-in → reminder email to guest          │
│     ── "Please confirm via WhatsApp: +355 69 707 7775"       │
│  9. Guest arrives → first come, first served for room unit   │
│     ── Reception marks CHECK-IN                              │
│     ── OR guest doesn't arrive → NO-SHOW → fee               │
└──────────────────────────────────────────────────────────────┘
```

---

## TECH STACK

| Layer          | Technology        | Cost    |
|----------------|-------------------|---------|
| Frontend       | Next.js 14        | Free    |
| Database       | Supabase (Postgres)| Free   |
| Emails         | Resend            | Free    |
| Scheduled jobs | Vercel Cron       | Free    |
| WhatsApp       | Manual (for now)  | Free    |
| Hosting        | Vercel            | Free    |
| Admin Auth     | Supabase Auth     | Free    |
| **TOTAL**      |                   | **€0/mo** |

---

## RESERVATION STATUSES

```
PENDING → CONFIRMED → REMINDED → CHECKED IN → COMPLETED
   │          │            │
   │          │            └──→ NO-SHOW (fee applies)
   │          └──→ CANCELLED
   └──→ REJECTED
```

---

## DATABASE SCHEMA

### rooms

| Column          | Type      | Example                                    |
|-----------------|-----------|--------------------------------------------|
| id              | uuid (PK) |                                            |
| name            | text      | "Deluxe Suite"                             |
| slug            | text      | "deluxe-suite"                             |
| description     | text      | General description — NO unit-specific details like "king bed" or "sea view" |
| short_desc      | text      | "Spacious suite for up to 4 guests"        |
| max_guests      | int       | 4                                          |
| total_inventory | int       | 3                                          |
| images          | jsonb     | Array of photo URLs                        |
| sort_order      | int       |                                            |
| is_active       | boolean   | true                                       |

**Room descriptions should be generic.** Example:

| Room Type            | Description                                                  |
|----------------------|--------------------------------------------------------------|
| Deluxe Suite         | Our most spacious room, comfortably accommodating up to 4 guests with a private bathroom, balcony, and air conditioning. |
| Standard Suite       | A comfortable suite for up to 2 guests with private bathroom, balcony, and air conditioning. |
| Standard Double Room | A well-appointed room for up to 2 guests with private bathroom, balcony, and air conditioning. |
| Triple Room          | Ideal for families or groups of 3, with private bathroom, balcony, and air conditioning. |

No mention of bed types, views, or specific amenities that may vary between units.

### seasonal_rules

| Column          | Type      | Example                                    |
|-----------------|-----------|--------------------------------------------|
| id              | uuid (PK) |                                            |
| room_id         | uuid (FK) | NULL = all rooms                           |
| season_name     | text      | "Peak Summer"                              |
| start_date      | date      | 2026-07-01                                 |
| end_date        | date      | 2026-08-31                                 |
| min_nights      | int       | 3                                          |
| price_per_night | decimal   |                                            |

**Seed data:**

| Season         | Start      | End        | Min Nights |
|----------------|------------|------------|------------|
| Early Season   | 2026-05-01 | 2026-05-31 | 2          |
| Pre-Summer     | 2026-06-01 | 2026-06-30 | 2          |
| Peak Summer    | 2026-07-01 | 2026-08-31 | 3          |
| Late Season    | 2026-09-01 | 2026-09-30 | 2          |

### blocked_dates

| Column | Type      |                                                |
|--------|-----------|------------------------------------------------|
| id     | uuid (PK) |                                                |
| room_id| uuid (FK) |                                                |
| date   | date      |                                                |
| reason | text      | "maintenance", "private"                       |

### guests

| Column         | Type      |                                             |
|----------------|-----------|---------------------------------------------|
| id             | uuid (PK) |                                             |
| first_name     | text      |                                             |
| last_name      | text      |                                             |
| email          | text      |                                             |
| phone          | text      |                                             |
| country        | text      |                                             |
| total_bookings | int       |                                             |
| created_at     | timestamp |                                             |

### bookings

| Column             | Type      | Notes                                     |
|--------------------|-----------|-------------------------------------------|
| id                 | uuid (PK) | Internal only, never shown to guest       |
| status             | text      | pending/confirmed/rejected/reminded/checked_in/completed/no_show/cancelled |
| check_in           | date      |                                           |
| check_out          | date      |                                           |
| total_guests       | int       |                                           |
| total_nights       | int       |                                           |
| estimated_total    | decimal   | Shown to guest as estimate                |
| guest_id           | uuid (FK) |                                           |
| reminder_sent      | boolean   | false                                     |
| whatsapp_confirmed | boolean   | false                                     |
| no_show_fee        | decimal   | NULL unless no-show                       |
| staff_notes        | text      | Internal reception notes                  |
| confirmed_by       | uuid      | Staff member                              |
| confirmed_at       | timestamp |                                           |
| cancelled_at       | timestamp |                                           |
| cancel_reason      | text      |                                           |
| created_at         | timestamp |                                           |
| updated_at         | timestamp |                                           |

**No reference column.** Bookings are identified in the dashboard by guest name + dates. Internally the UUID is used for API calls.

### booking_rooms

| Column          | Type      |                                            |
|-----------------|-----------|--------------------------------------------|
| id              | uuid (PK) |                                            |
| booking_id      | uuid (FK) |                                            |
| room_id         | uuid (FK) |                                            |
| guests_in_room  | int       |                                            |
| price_per_night | decimal   |                                            |

---

## GUEST-FACING FORM FIELDS

**Only these fields — nothing else:**

| Field        | Required | Type     |
|--------------|----------|----------|
| First Name   | ✓        | text     |
| Last Name    | ✓        | text     |
| Email        | ✓        | email    |
| Phone        | ✓        | tel      |
| Country      | ✓        | select   |

**Removed:** special requests, arrival time, any reference display.

---

## EMAIL TEMPLATES

### Email 1: Guest Confirmation (sent on submission)

```
Subject: Reservation Received — Tanushaj Beach Resort

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TANUSHAJ BEACH RESORT
Kune KM 1, Shëngjin, Albania

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Andi,

Thank you for your reservation. Our team will review
your booking and confirm availability shortly.

YOUR RESERVATION

  Check-in        13 July 2026
  Check-out       16 July 2026
  Duration        3 nights
  Room            Deluxe Suite
  Guests          4
  Estimated Total €450.00 (payable at the hotel)

CANCELLATION & NO-SHOW POLICY

  • Free cancellation up to 48 hours before check-in.
  • Cancellations within 48 hours: 1-night fee applies.
  • No-show without notice: full stay fee applies.

  To cancel or modify, contact us:
  📞 +355 69 707 7775
  ✉  tanushaj2@tanushaj-beachresort.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Tanushaj Beach Resort
Kune KM 1 · Shëngjin · Albania 4503
```

### Email 2: Reception Alert (sent on submission)

```
Subject: 🔔 New Reservation — Andi Kola — Deluxe Suite — 13-16 July

━━━ NEW RESERVATION ━━━━━━━━━━━━━━━━━━━━

  Status: ⏳ PENDING — needs approval

━━━ GUEST ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Name:     Andi Kola
  Email:    andi@example.com
  Phone:    +355 69 000 0000
  Country:  Albania

━━━ BOOKING ━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Room:     Deluxe Suite (4 guests)
  Dates:    13 July → 16 July (3 nights)
  Total:    €450.00

━━━ ACTION ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  → Log in to approve or reject:
    https://admin.tanushaj-beachresort.com
```

### Email 3: Booking Approved (reception confirms)

```
Subject: ✓ Reservation Confirmed — Tanushaj Beach Resort

Dear Andi,

Great news — your reservation has been confirmed!

  Check-in        13 July 2026
  Check-out       16 July 2026
  Room            Deluxe Suite
  Guests          4

GETTING HERE

  From Tirana Airport: ~55 min (50 km)
  From Shëngjin Centre: ~2 min (1 km)

  Need a transfer? Contact us:
  📞 +355 69 707 7775 (WhatsApp available)

We look forward to welcoming you!
Tanushaj Beach Resort
```

### Email 4: Day-Before Reminder (automated, 24h before check-in)

```
Subject: Tomorrow! Please confirm your arrival — Tanushaj Beach Resort

Dear Andi,

Your stay at Tanushaj Beach Resort begins tomorrow,
13 July 2026.

Please confirm your arrival by sending us a
message on WhatsApp:

  📱 +355 69 707 7775
  Just say: "Confirmed, Andi Kola, 13 July"

REMINDER

  No-shows without notice will be charged
  the full stay fee.

See you tomorrow!
Tanushaj Beach Resort
```

### Email 5: Booking Rejected

```
Subject: Reservation Update — Tanushaj Beach Resort

Dear Andi,

Unfortunately, we are unable to accommodate your
reservation for the requested dates.

  Dates requested: 13–16 July 2026
  Room: Deluxe Suite

This may be due to full occupancy for those dates.

We'd love to help you find alternative dates.
Please contact us:
  📞 +355 69 707 7775
  ✉  tanushaj2@tanushaj-beachresort.com

Tanushaj Beach Resort
```

---

## RECEPTION DASHBOARD

```
┌──────────────────────────────────────────────────────────┐
│  TANUSHAJ — Reception                         Staff: Ana │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐  │
│  │ ⏳ PENDING│ │ TODAY'S  │ │ THIS WEEK│ │  OCCUPANCY │  │
│  │     2    │ │ ARRIVALS │ │ BOOKINGS │ │    RATE    │  │
│  │          │ │    3     │ │    12    │ │    74%     │  │
│  └──────────┘ └──────────┘ └──────────┘ └────────────┘  │
│                                                          │
│  ⚠️  PENDING APPROVAL                                    │
│  ┌────────────────────────────────────────────────────┐  │
│  │ Andi Kola     │ Deluxe Suite │ 13-16 Jul │ 4 pax  │  │
│  │ +355690000000 │ 3 nights     │ €450      │        │  │
│  │                     [✓ APPROVE]  [✗ REJECT]        │  │
│  │────────────────────────────────────────────────────│  │
│  │ Maria Rossi   │ Triple Room  │ 14-17 Jul │ 3 pax  │  │
│  │ +39333000000  │ 3 nights     │ €330      │        │  │
│  │                     [✓ APPROVE]  [✗ REJECT]        │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  TODAY'S ARRIVALS                                        │
│  ┌────────────────────────────────────────────────────┐  │
│  │ Hans Weber    │ Std Suite │ ☑ WhatsApp confirmed   │  │
│  │ Elena Koci    │ Deluxe    │ ☐ Not confirmed yet    │  │
│  │ Marco Ferro   │ Triple    │ ☑ WhatsApp confirmed   │  │
│  │                    [CHECK IN]  [NO-SHOW]            │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  AVAILABILITY — next 14 days                             │
│  ┌────────────────────────────────────────────────────┐  │
│  │            │13│14│15│16│17│18│19│20│21│22│         │  │
│  │ Deluxe (3) │ 1│ 1│ 2│ 3│ 3│ 2│ 2│ 1│ 0│ 0│       │  │
│  │ StdSte (5) │ 3│ 3│ 4│ 5│ 5│ 4│ 3│ 2│ 2│ 1│       │  │
│  │ StdDbl (4) │ 2│ 2│ 3│ 4│ 4│ 3│ 2│ 2│ 1│ 1│       │  │
│  │ Triple (3) │ 1│ 1│ 2│ 3│ 3│ 2│ 2│ 1│ 1│ 0│       │  │
│  │        green = available    red = full              │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

Bookings identified by **guest name + dates** — no reference numbers.

---

## MINIMUM NIGHTS LOGIC

```
function getMinNights(checkInDate) {
  const month = checkInDate.getMonth() + 1;  // 1-12
  const day = checkInDate.getDate();

  // Peak Summer: 1 July – 31 August → 3 nights
  if (month === 7 || month === 8) return 3;

  // May, June, September → 2 nights
  if (month >= 5 && month <= 9) return 2;

  // Should not happen (resort closed Oct-Apr)
  return 1;
}
```

Calendar behaviour:
- Guest picks check-in → system calculates min nights
- Check-out dates before the minimum are disabled/greyed out
- Backend re-validates on submission (never trust frontend)

---

## IMPLEMENTATION PHASES

### PHASE 1 — Foundation (Week 1–2)
- [ ] Next.js project setup
- [ ] Port existing HTML/CSS to React components
- [ ] Supabase: create tables, seed room data
- [ ] Seasonal rules (min nights + pricing)
- [ ] Availability API
- [ ] Min-nights enforcement

### PHASE 2 — Reservation Flow (Week 3–4)
- [ ] Booking overlay → React components
- [ ] Calendar connected to availability API
- [ ] Min-nights enforced in calendar
- [ ] Guest form: name, email, phone, country ONLY
- [ ] Reservation creation API
- [ ] Confirmation page (no reference shown)
- [ ] Multi-room support

### PHASE 3 — Emails (Week 5)
- [ ] Resend setup + domain verification
- [ ] Guest confirmation email
- [ ] Reception alert email
- [ ] Booking approved email
- [ ] Booking rejected email
- [ ] Day-before reminder email
- [ ] Cancellation email

### PHASE 4 — Reception Dashboard (Week 6–7)
- [ ] Admin login
- [ ] Dashboard overview
- [ ] Approve / reject reservations
- [ ] Mark WhatsApp confirmed
- [ ] Mark check-in / no-show
- [ ] Availability grid
- [ ] Block dates
- [ ] Staff notes

### PHASE 5 — Automation + Deploy (Week 8)
- [ ] Vercel Cron for daily reminders
- [ ] Mobile testing
- [ ] Error handling
- [ ] Deploy + custom domain
- [ ] Train reception staff
- [ ] Go live
