# SPEC: Xerokhann redesign and rebuild (wallet-based digital plans marketplace)

Companion to `PROMPT.md`. Fresh build, no migration. **Light theme only.**

## Stack
**Frontend**
- Next.js (latest, App Router), TypeScript, Tailwind CSS v4, shadcn/ui
- Framer Motion, GSAP + ScrollTrigger, Lenis
- `three`, `@react-three/fiber`, `@react-three/drei` (lazy-loaded hero only, with 2D fallback)
- `react-hook-form`, `zod`, `@tanstack/react-table`, `recharts`, `fuse.js`

**Backend**
- Next.js Route Handlers and Server Actions
- MongoDB Atlas (replica set for transactions) + Mongoose
- Clerk: Google + email/password + email code OTP (`email_code`), custom UI, Svix webhooks
- Private File Storage: Cloudflare R2 or Supabase private bucket (signed URLs)
- Upstash Redis for rate limiting; Gmail SMTP (`nodemailer`) / Resend for email; Gemini API (server-side) for XERO Assistant; Telegram Bot API for admin alerts; `@react-pdf/renderer` for invoices
- Daily scheduled job (`/api/cron/daily`) for reservation cleanup, reminders, and nightly wallet-ledger reconciliation

## Environment variables (.env.local, never commit)
```env
NEXT_PUBLIC_SITE_URL=https://zerokhann.com

MONGODB_URI=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Private Storage (Supabase or Cloudflare R2)
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_PRIVATE_BUCKET=zerokhann-private
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
R2_PUBLIC_BUCKET=

UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

GMAIL_USER=
GMAIL_APP_PASSWORD=
RESEND_API_KEY=
EMAIL_FROM=
ADMIN_EMAIL=

GEMINI_API_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_ADMIN_CHAT_ID=

STOCK_ENCRYPTION_KEY=
CRON_SECRET=
STOCK_RESERVATION_MINUTES=30
LOW_STOCK_DEFAULT_THRESHOLD=5
NEXT_PUBLIC_WHATSAPP_NUMBER=
```
Payment destination details (account numbers, Binance Pay ID, TRC20 address) live in the admin-managed database, never in env or code.

## Design tokens (light only)
- Surfaces: off-white (`#F8FAFC`) and cool white (`#FFFFFF`), tinted section bands (pale blue, lavender, mint).
- Text: deep navy (`#0F172A`), never pure black.
- Accent: brand blue-indigo (`#4F46E5`) plus one warm secondary (`#F59E0B`).
- Motion: `cubic-bezier(0.76, 0, 0.24, 1)` for curtains and transitions, spring physics for interactions, centralized in `src/lib/motion-tokens.ts`.

## Security & Quality
- Lighthouse targets: Performance 90+, Accessibility 95+, SEO 100. Responsive at 360 / 768 / 1280 / 1920.
- Append-only ledger, transactions, idempotency keys, non-negative balance checks, nightly reconciliation.
- AES-256-GCM encryption for credentials/keys; private storage with short-lived signed links; server-side Zod validation & ownership checks; rate limiting & honeypots.
