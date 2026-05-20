# Pre-Launch Smoke Test Report
Generated: 2026-05-11

## Summary

| Severity | Count | Change since last report |
|----------|-------|--------------------------|
| 🔴 Critical | 2 | (was 3 — admin API auth fixed) |
| ⚠️ Warning | 7 | (was 5 — +1 npm audit, +1 test data) |
| ✅ Passing | 22 | — |

---

## Status of previous findings

| Original finding | Status | Notes |
|---|---|---|
| 🔴 Admin API auth (`/api/admin/*` unauthenticated) | ✅ FIXED | `proxy.ts` returns 401 on all four admin API routes; `/admin/*` UI redirects 307 to login. Verified by curl. |
| 🔴 EMAIL_FROM sandbox sender | 🔴 OPEN | `EMAIL_FROM=onboarding@resend.dev` still in `.env.local`. Blocked on domain purchase. |
| 🔴 No server-side capacity check | 🔴 OPEN | Confirmed: `POST /api/bookings` with 6 guests in a max-2 room returned HTTP 201. Client-side guard only. |
| ⚠️ 18 WordPress image URLs | ⚠️ UNCHANGED | 18 URLs across 10 files still point to `tanushaj-beachresort.com/wp-content/`. Files: `Navbar.tsx`, `Footer.tsx`, `Hero.tsx`, `CTAStrip.tsx`, `About.tsx`, `Rooms.tsx`, `Offers.tsx`, `BookingOverlay.tsx`, `confirmation/page.tsx`, `layout.tsx`. |
| ⚠️ ESLint 54 errors | ⚠️ UNCHANGED | 59 total problems: 54 errors / 5 warnings. No change since last audit. `no-explicit-any` (30+), `react-hooks/set-state-in-effect` (6), `no-html-link-for-pages` (2), `no-unescaped-entities` (1), `prefer-const` (2), unused vars. |
| ⚠️ No October pricing | ⚠️ UNCHANGED | `seasonal_rules` ends `2026-09-30`. Footer says "Open May–October". Bookings for October fall through to default pricing. |
| ⚠️ Multi-room builder mobile grid | ⚠️ UNCHANGED | `BookingOverlay.tsx:1083` — inline `gridTemplateColumns: '1fr 1fr'` has no className and is not covered by any media query. Room-type + guests selects overflow on narrow screens. |
| ⚠️ Admin touch targets | ⚠️ UNCHANGED | `ActionBtn` component: `width: 30, height: 30` (30×30px, min recommended 44×44px). Affects approve/reject/check-in/no-show buttons. "Save Notes" button: `padding: '.4rem .9rem'`, `fontSize: '.55rem'`. Multi-room ✕ remove button: `width: 28, height: 28`. |

---

## New findings (since last report)

| Area | Check | Status | Detail | Suggested fix |
|------|-------|--------|--------|---------------|
| DB | Test bookings from smoke test | ⚠️ Warning | Two synthetic bookings were inserted during this audit: `booking_id=64e706f8-2a7d-4987-8ba1-ca4293c94710` (over-capacity test, incorrectly accepted) and `booking_id=16c79c75-688a-4cea-9096-2e175e013b09` (valid smoke test). Both have `guest.email=smoketest@delete.me` or `test@test.com`. | Delete via Supabase dashboard: `DELETE FROM bookings WHERE id IN ('64e706f8-...', '16c79c75-...')` |
| Build | `supabase.ts` client/server split | ✅ NEW FIX | `src/lib/supabase.ts` has been split into `src/lib/supabase/client.ts` (browser, `@supabase/ssr`) and `src/lib/supabase/server.ts` (server, static `next/headers` import). Eliminates the "Client Component SSR" error that would occur when `next/headers` was transitively bundled into client components. Build passes cleanly. | — |
| npm audit | PostCSS XSS (build-time only) | ⚠️ Warning | 2 moderate vulnerabilities. PostCSS `<8.5.10` via bundled `next` dependency. Fix requires breaking `next@9.3.3` major upgrade. Risk is low: PostCSS runs at build time, not in the browser. | Monitor; acceptable for launch. |

---

## Build & code health

| Area | Check | Status | Detail |
|------|-------|--------|--------|
| Build | `npm run build` | ✅ Pass | 18 pages, 0 errors, exit 0 |
| TypeScript | `npx tsc --noEmit` | ✅ Pass | No type errors |
| ESLint | `npm run lint` | 🔴 Fail | 54 errors, 5 warnings (non-blocking at build time) |
| npm audit | Dependencies | ⚠️ Warning | 2 moderate (PostCSS XSS, build-time only) |
| Module warning | `tailwind.config.ts` | ⚠️ Warning | `MODULE_TYPELESS_PACKAGE_JSON` perf warning — add `"type": "module"` to `package.json` to resolve |

---

## Auth middleware (regression check)

| Route | Expected | Actual | Status |
|-------|----------|--------|--------|
| `GET /api/admin/bookings` | 401 | 401 | ✅ |
| `GET /api/admin/stats` | 401 | 401 | ✅ |
| `GET /api/admin/seasons` | 401 | 401 | ✅ |
| `GET /api/admin/blocked` | 401 | 401 | ✅ |
| `GET /admin` | 307 | 307 | ✅ |
| `GET /admin/bookings` | 307 | 307 | ✅ |
| `GET /` | 200 | 200 | ✅ |
| `GET /api/rooms` | 200 | 200 | ✅ |

---

## Booking flow

| Test | Expected | Actual | Status |
|------|----------|--------|--------|
| 6 guests in Standard Suite (max 2) | 400 | 201 | 🔴 FAIL |
| Past check-in date | 400 | 400 | ✅ |
| 1-night stay in July (min 3) | 400 | 400 | ✅ |
| Valid 2-guest / Standard Suite / 4 nights in July | 201 | 201 | ✅ |

---

## Public pages

| Route | Status | Domain check |
|-------|--------|-------------|
| `/` | ✅ 200 | No non-image `tanushaj-beachresort.com` refs in rendered HTML |
| `/confirmation` | ✅ 200 | — |
| `/admin/login` | ✅ 200 | Does not redirect (correct) |

---

## Environment & email

| Key | Present | Value |
|-----|---------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | — |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | — |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | — |
| `RESEND_API_KEY` | ✅ | — |
| `EMAIL_FROM` | 🔴 | `onboarding@resend.dev` — still Resend sandbox |
| `ADMIN_EMAIL` | ✅ | `reception@tanushajresort.com` |

---

## Database (migration static check)

| Check | Status | Detail |
|-------|--------|--------|
| 7 tables in migration | ✅ | `rooms`, `bookings`, `booking_rooms`, `guests`, `seasonal_rules`, `seasonal_pricing`, `blocked_dates` |
| RLS on all tables | ✅ | `ENABLE ROW LEVEL SECURITY` on all 7 |
| 4 rooms seeded | ✅ | Deluxe Suite (4), Standard Suite (2), Standard Double (2), Triple (3) |
| Seasonal rules | ✅ (partial) | May, Jun, Jul–Aug, Sep covered. **October missing.** |
| Seasonal pricing | ✅ | 4 seasons × 4 rooms = 16 pricing rows |
| October pricing | ⚠️ | `end_date = 2026-09-30`. Footer says "Open May–October". October bookings fall back to default. |
| 2027 season coverage | ⚠️ | No 2027 rows. Must add before Jan 2027. |
| Secrets in git history | ✅ | `git log -p` shows only variable name references, no key values |

---

## Mobile responsiveness

| Component | Grid | Breakpoint | Status |
|-----------|------|-----------|--------|
| `Amenities.tsx` | 4→2→1 col | ✅ 1024px + 600px | ✅ |
| `Rooms.tsx` | 2→1 col | ✅ 1024px | ✅ |
| `Footer.tsx` | 4→2→1 col | ✅ 1024px + 600px | ✅ |
| `BookingOverlay` cal-grid | 2→1 col | ✅ 600px `.cal-grid` | ✅ |
| `BookingOverlay` form-grid | 2→1 col | ✅ 600px `.form-grid` | ✅ |
| `BookingOverlay` multi-room builder | 2 col (inline, no class) | ❌ None | ⚠️ |
| Admin `stat-grid` | 4→2→1 col | ✅ 600px | ✅ |
| `ActionBtn` tap target | 30×30px | — | ⚠️ Below 44px |
| Multi-room ✕ button | 28×28px | — | ⚠️ Below 44px |

---

## Ready-for-client checklist

- ✅ Build passes
- ✅ TypeScript clean
- 🔴 No critical security issues open — **FAIL** (no server-side capacity check: API accepts bookings over room max_guests)
- ✅ Booking flow accepts valid bookings
- 🔴 Booking flow rejects invalid capacity — **FAIL** (past dates and min-nights correct; capacity bypass confirmed)
- ✅ Admin auth enforced server-side
- ✅ No secrets in git
- 🔴 No external WordPress dependencies for images — **FAIL** (18 wp-content URLs in 10 files)
- 🔴 EMAIL_FROM uses verified domain — **FAIL** (still `onboarding@resend.dev`)
- ⚠️ Mobile responsive on all main sections — mostly yes; multi-room builder row breaks on narrow screens
- ⚠️ All operating-season pricing covered — October missing

---

## Recommendation

**Not ready — must fix before client preview:**

1. **Add server-side capacity check in `POST /api/bookings`** — fetch `max_guests` per room from DB and return 400 if `guests_in_room > max_guests`. This is a data-integrity and guest-trust issue: a guest could submit a booking for more people than the room holds, and reception would have to manually catch it.

2. **Set `EMAIL_FROM` to verified domain** — change `onboarding@resend.dev` to `Tanushaj Beach Resort <reservations@tanushajresort.com>` once domain is verified in Resend dashboard. Until then, all confirmation and approval emails come from Resend's sandbox address; guests who reply get no response.

3. **Delete smoke-test bookings** — two synthetic bookings remain in the database from this audit run (emails: `test@test.com`, `smoketest@delete.me`).

Everything else (image migration, ESLint, October pricing, mobile touch targets) can follow after the preview deploy.
