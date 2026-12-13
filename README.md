# ZEROKHANN — Digital Goods, Plans & License Keys Platform

Full-stack Next.js 16 App Router store with Clerk authentication (Email + Password, Google OAuth, 6-box Email OTP), interactive SVG doodle mascot, Preloader Concept A ("Zero morph"), MongoDB Atlas + Mongoose, atomic slot-based stock reservation, private Supabase Storage, Gmail SMTP transactional & campaign emails, `@react-pdf/renderer` PDF invoices, Account Wallet (Add Funds in PKR & Crypto), My Plans with warranty replacements, Support Tickets, and an Admin Dashboard.

## Environment Setup

```bash
pnpm install
cp .env.example .env.local
```

Fill in `.env.local`:
- `MONGODB_URI` — MongoDB Atlas connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PRIVATE_BUCKET` (private bucket, e.g. `zerokhann-private`)
- `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_ALERT_EMAIL`
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- `LICENSE_ENCRYPTION_KEY` (32+ chars / 64 hex chars for AES-256-GCM)
- `CRON_SECRET` (protects `/api/cron/daily`)
- `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`

## Running Locally & Seeding

```bash
pnpm dev
# Optional: seed products & variants into MongoDB
npx tsx scripts/seed.ts
```

## Managing the Store (Admin Guide)
1. Promote your account to `admin` in MongoDB (`users` collection: `role: "admin"`).
2. Visit `/admin` to access:
   - **Payments Queue (`/admin/payments`):** Inspect uploaded PKR/Crypto proofs (signed URLs) and approve or reject in one click. Approval converts stock reservations, creates `ActivePlan` records, generates numbered PDF invoices, and emails the buyer.
   - **Fulfillment Queue (`/admin/fulfillment`):** Complete own-account activations and invite links.
   - **Inventory & CSV (`/admin/inventory`):** Bulk-import encrypted credentials/keys with slot capacity and batch labels.
   - **Tickets (`/admin/tickets`):** Reply to customer support & warranty replacement tickets (with internal notes).
   - **Newsletter (`/admin/newsletter`):** Send test emails or quota-aware campaigns within Gmail SMTP daily limits.
   - **Audit Log (`/admin/audit-log`):** Immutable log of all admin actions.
