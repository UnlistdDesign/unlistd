# Unlistd — Real Estate Auction Platform

> The housing market, finally free.

A full-featured real estate auction platform where homeowners sell directly to pre-approved buyers via transparent, 14-day auctions. No agents. No commission. Real prices.

---

## Quick Start

### Prerequisites
- Node.js 18+ (v25 tested)
- npm 9+

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.local.example .env.local
# (fill in your actual keys — see Environment Variables section)

# 3. Initialize the database
DATABASE_URL="file:./dev.db" npx prisma db push

# 4. Seed with mock data
DATABASE_URL="file:./dev.db" npx tsx prisma/seed.ts

# 5. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

Create `.env.local` with the following (template already exists):

```bash
# Database (SQLite for dev, swap to Postgres for prod)
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Google OAuth (get from console.cloud.google.com)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Stripe (get from dashboard.stripe.com)
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Pusher (get from pusher.com)
PUSHER_APP_ID="..."
PUSHER_KEY="..."
PUSHER_SECRET="..."
PUSHER_CLUSTER="us2"
NEXT_PUBLIC_PUSHER_KEY="..."
NEXT_PUBLIC_PUSHER_CLUSTER="us2"

# Resend (get from resend.com)
RESEND_API_KEY="re_..."
```

---

## Test Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@unlistd.com | admin123 |
| Admin | ops@unlistd.com | admin123 |
| Bidder | bidder1@example.com | password123 |
| Bidder | bidder2@example.com | password123 |
| Bidder | bidder3@example.com | password123 |
| Seller | seller1@example.com | password123 |
| Seller | seller2@example.com | password123 |

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page — marketing, featured listings, testimonials |
| `/listings` | Browse all active auctions with filters and map view |
| `/listings/[id]` | Listing detail — photo gallery, bid panel, community Q&A |
| `/sell` | Multi-step seller onboarding (6 steps) |
| `/register/bidder` | Bidder verification and earnest deposit |
| `/login` | Sign in (email/password + Google OAuth) |
| `/register` | Create account (buyer or seller) |
| `/dashboard` | User dashboard — active bids, watching, won, selling |
| `/admin` | Admin panel — listing review, bidder verification, auctions |

## API Routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth handler |
| `/api/auth/register` | POST | Create new account |
| `/api/listings` | GET | List with filters |
| `/api/listings` | POST | Create listing (seller) |
| `/api/listings/[id]` | GET | Single listing detail |
| `/api/bids` | POST | Place bid (verified bidder) |
| `/api/bids/[listingId]` | GET | Bid history |
| `/api/comments` | POST | Post comment/question |
| `/api/comments/[listingId]` | GET | Get comments |
| `/api/admin/listings/[id]/approve` | POST | Admin approve listing |
| `/api/admin/listings/[id]/reject` | POST | Admin reject listing |
| `/api/admin/bidders/[id]/approve` | POST | Admin approve bidder |
| `/api/webhooks/stripe` | POST | Stripe webhook handler |

---

## Database Commands

```bash
# View database in browser UI
npm run db:studio

# Push schema changes
npm run db:push

# Re-seed database
npm run db:seed

# Generate Prisma client
npm run db:generate
```

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS with custom brand config
- **Database**: Prisma ORM + SQLite (dev) / PostgreSQL (prod)
- **Auth**: NextAuth.js (email/password + Google OAuth)
- **Real-time**: Pusher (stubbed — wire up keys in .env)
- **Payments**: Stripe (stubbed — wire up keys in .env)
- **Maps**: MapLibre GL JS (OpenStreetMap tiles)
- **Email**: Resend (stubbed — wire up API key in .env)
- **State**: React useState (Zustand available for complex state)
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React

---

## Deployment (Vercel)

```bash
# 1. Push to GitHub
git init && git add . && git commit -m "Initial commit"

# 2. Connect to Vercel via dashboard or CLI
vercel

# 3. Set environment variables in Vercel dashboard

# 4. Switch DATABASE_URL to Postgres (Vercel Postgres or Supabase)
# 5. Run prisma migrate in production
```

---

## Fonts

Both fonts are loaded from Google Fonts in `globals.css`:
- **Familjen Grotesk** — headings and display (600/700)
- **DM Sans** — body text (300/400/500)
