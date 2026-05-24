# Tanushaj Beach Resort

A custom hotel reservation system and marketing site, built and 
deployed for a 4-star resort on the Adriatic coast of Albania.

🔗 **Live site:** https://tanushajresort.com

---

## Overview

Built end-to-end: design, frontend, custom reservation system, 
admin dashboard, transactional emails, SEO foundation, and 
deployment infrastructure. Replaced an aging WordPress site, 
giving the resort a fully owned booking system with no per-
reservation fees from third parties.

## Key Features

- **Custom 4-step booking flow** with date logic, guest capacity 
  rules, and seasonal pricing
- **Admin dashboard** with two-stage approval workflow (guest 
  submits → reception approves/rejects)
- **5 automated transactional emails** (guest confirmation, 
  reception alert, approval/rejection, day-before reminder)
- **Seasonal pricing engine** with configurable rules and 
  minimum-night requirements per season
- **Mobile-first responsive design** with luxury hospitality 
  aesthetic
- **SEO-optimized** with structured data (Hotel/FAQ/Organization 
  schema), valid sitemap, indexed and ranking on Google

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, 
  Auth)
- **Email:** Resend with custom branded domain (DKIM, SPF, DMARC)
- **Hosting:** Vercel with custom domain, edge functions
- **DNS:** Cloudflare
- **Email Hosting:** Zoho Mail for resort inbox

## Architecture Highlights

- **Row Level Security** on Supabase for guest data isolation 
  between roles (authenticated vs admin)
- **Server-side rendering** for SEO-critical pages
- **No third-party booking widgets** — all booking flow built 
  in-house for full design control and zero per-booking fees
- **Static asset pipeline** through Supabase Storage for resort 
  imagery

## What I Designed and Decided

- Reservation system architecture and data model
- Two-stage approval workflow (vs instant booking) — chosen for 
  the resort's preference to manually screen guests
- Pricing model (per-night base + seasonal multipliers, min-
  nights enforcement)
- Visual design and brand presentation
- Email tone and structure for guest communications
- SEO strategy and indexing approach

## Development Process

Built with AI-assisted development using Claude Code as a 
pair-programming partner. All architectural decisions, design 
choices, and product direction are mine — AI accelerated 
implementation while I directed and reviewed every change.

## Screenshots

[Add 3-5 screenshots here: homepage, booking flow, admin 
dashboard, mobile view, email template]

## License

Source code published for portfolio reference. Not licensed for 
reuse or redistribution.
