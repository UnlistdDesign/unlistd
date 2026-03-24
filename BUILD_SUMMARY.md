# Unlistd Build Summary — BringABid Merge

**Date:** 2026-03-23  
**Status:** ✅ All items merged, build passing

---

## What Was Merged

### 1. Fraud Detection Engine (`lib/fraud.ts`)
Ported from `bringabid-source/server/fraud.ts` with Drizzle → Prisma adaptation.

All 6 rules implemented:
1. **Self-bidding** — BLOCK (returns 403 immediately)
2. **Shill bidding** — FLAG high (checks `UserAssociation` table for bidder/seller links)
3. **IP/device fingerprint** — FLAG high (SHA-256 hashed IP stored on bids, matched against existing)
4. **Rapid small increments** — FLAG medium (<$2k increments within 1 hour window)
5. **Pattern analysis** — FLAG medium (bidder only bids on one seller's listings)
6. **Late-auction pump** — FLAG low (first-time bidder in final hour with no history)

**Trust score decrement system:** high=−10, medium=−5, low=−2 per flag, floored at 0.

Wired into `app/api/bids/route.ts` — fraud check runs before any bid is persisted.

---

### 2. Notification System (`lib/notifications.ts`)
Ported from `bringabid-source/server/notifications.ts` with:
- Drizzle → Prisma ORM
- All "BringABid" → "Unlistd" branding
- bringabid.com → unlistd.com URLs
- Email template updated to Unlistd brand (#00C882 green, #0A0A0A dark background)
- Wired into bid placement (`api/bids` POST)

Notifies: watchers + seller + all previous bidders (deduplicated, excluding actor).

---

### 3. Schema Additions (`prisma/schema.prisma`)
New models added and `db push` run:

| Model | Purpose |
|---|---|
| `FraudAlert` | Fraud detection flags with severity, evidence, resolve tracking |
| `UserAssociation` | Links between user accounts for shill bid detection |
| `EscrowAccount` | Property transaction escrow tracking |
| `EscrowTransaction` | Individual money movements within escrow |
| `BankLink` | Linked bank accounts for fund verification |
| `Activity` | Listing activity log (bids, comments, auction events) |
| `EmailLog` | Outbound email tracking |
| `Watcher` | User watchlist with email notification prefs |

Fields added to existing models:
- `User`: `trustScore` (Int, default 100), `ipHash`, `userAgent`
- `Bid`: `flagged` (Boolean), `flagReason`, `ipHash`, `userAgent`

---

### 4. Escrow Page (`app/dashboard/escrow/page.tsx`)
Full escrow dashboard ported from wouter → Next.js App Router.
- Fetches from `/api/escrow`
- Status badges with color coding
- Transaction history with icons
- Timeline/notes display
- Deposit and dispute action buttons
- Unlistd brand styling throughout

---

### 5. Fund Verification Page (`app/dashboard/funds/page.tsx`)
Full bank verification UI ported from wouter → Next.js App Router.
- Bank selection modal (Chase, BoA, Wells Fargo, Regions, BBVA, Navy Federal)
- Account type selection (checking/savings)
- Mock balance verification
- Verified balance display per linked account
- Unlink accounts
- Summary card when funds are verified

---

### 6. Admin Fraud Panel (`app/admin/page.tsx`)
New "Fraud Alerts" tab added to existing admin panel:
- Real-time fetch from `/api/fraud`
- Severity badges (high=red, medium=amber, low=yellow)
- Filter by: unresolved only, severity level
- One-click resolve per alert
- TypeScript helpers: `TrustBadge`, `SeverityBadge`

---

### 7. Trust Score Display
- `TrustBadge` component in admin panel (green 80-100, amber 50-79, red 0-49)
- Trust score field on User model

---

### 8. Watch Button + Watchlist Page
- **Watch button** added to listing detail page (`ListingDetailClient.tsx`)
  - Eye icon toggles watched/unwatched state
  - Persists via `/api/watchers` (GET/POST/DELETE)
  - Only shown to authenticated users
- **Watchlist page** at `/dashboard/watchlist` — lists all watched homes with status, countdown timer, unwatch button

---

## New API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/watchers` | GET | Check if current user watches a listing |
| `/api/watchers` | POST | Watch a listing |
| `/api/watchers` | DELETE | Unwatch a listing |
| `/api/watchers/my` | GET | Get all watched listings for current user |
| `/api/fraud` | GET | List fraud alerts (admin only) |
| `/api/fraud/[id]/resolve` | POST | Resolve a fraud alert (admin only) |
| `/api/escrow` | GET | Get escrow accounts for current user |
| `/api/funds` | GET | List bank links for current user |
| `/api/funds` | POST | Link a bank account |
| `/api/funds/[id]` | DELETE | Unlink a bank account |
| `/api/funds/[id]/verify` | POST | Verify a bank account (mock balance) |

---

## Dashboard Navigation — New Pages

Add these to dashboard nav links when ready:
- `/dashboard/escrow` — Escrow Accounts
- `/dashboard/funds` — Fund Verification  
- `/dashboard/watchlist` — Watchlist

---

## Notes / TODOs

- **Email sending:** `lib/notifications.ts` logs emails to the `EmailLog` table but does NOT actually send them. Swap the `// await sendEmail(...)` comment with a real provider (Resend, SendGrid, Postmark).
- **Escrow creation:** `EscrowAccount` records need to be created automatically when an auction ends and a winner is determined. Wire this into your auction-end job/webhook.
- **Bank verification:** Currently uses mock balances. Replace `/api/funds/[id]/verify` with real Plaid integration.
- **User associations:** The `UserAssociation` table is seeded empty. Populate it via admin tools or a detection pipeline to unlock Rule 2 (shill bid detection).
- **Trust score on profiles:** The `trustScore` field is on the User model; expose it on the profile UI and admin bidder queue when desired.
