# PROMPT: Full redesign and rebuild of the Xerokhann store (zerokhann.com)

You are a senior full-stack engineer and creative front-end designer. Read `SPEC.md` first and follow it for the stack, packages, data entities, flows and security rules. Where this prompt and `SPEC.md` differ, this prompt wins.

## 1. Goal
Redesign the live store at https://zerokhann.com completely, and rebuild its backend from scratch. The business is a PKR wallet-based marketplace of digital plans: AI tools (Gemini, Claude, ChatGPT and similar), streaming (YouTube, Crunchyroll), music (Spotify, Musi), design and creative tools, VPN and security, software and APIs. The result must be an Awwwards-level, premium, animated experience in a **LIGHT color palette** that feels brand new. This is a paid client project that will handle real money in wallets, so reliability, security and data safety come first.

## 2. Backend & Transition (Decided: Fresh Build)
- Fresh build with no data migration from the old system.
- Include an admin **Opening Balance CSV Import** tool (`reason: "opening_balance"`) with preview, duplicate protection, and an audit trail.
- Plan a cutover: staging environment, launch checklist, redirects from old URLs, and rollback plan.

## 3. Brand & Design Direction (LIGHT Palette Only)
- **Light only.** No dark sections and no dark mode. Soft off-white (`#F8FAFC` / `#F6F7FB`) and cool-white (`#FFFFFF` / `#F1F5F9`) surfaces, subtle tinted section bands (pale blue, lavender, mint), deep navy text (`#0F172A`, never pure black), a blue-indigo primary accent (`#4F46E5`) plus one warm secondary accent (`#F59E0B` / `#EA580C`).
- Keep the **XEROKHANN** wordmark with the blue vertical bar mark.
- Third-party brand names appear only as plain descriptive marks with a "not affiliated with the brands listed" disclaimer in the footer and on plan pages.

## 4. Core Architecture & Phases
- **Header & Navigation:** 3 zones (Left: Profile + Notifications + Latest Order; Center: Logo; Right: Search `Ctrl+K`, PKR Wallet Pill + Add Funds Modal, Cart, Hamburger-to-X Menu Overlay).
- **Preloader Concept A ("Zero morph"):** Light background, brand-blue 0–100 ring tied to real asset loading, wordmark stroke draw, travel into header center logo, curtain lift.
- **Auth & Mascot:** Clerk (Email/Password, Google, 6-box Email OTP), split-screen desktop layout with light-pastel/navy-outline doodle mascot on the left (`MASCOT_COVER_EYES_ON_MASKED_PASSWORD = true`).
- **Catalog:** Category -> Brand -> Plan with structured fields, per-plan admin-configured warranty, atomic stock reservations, and supplier API adapter + manual queue.
- **Wallet & Deposits:** Append-only PKR `LedgerEntry` inside MongoDB transactions, idempotency keys, duplicate TxID & proof-hash checks, admin-managed `PaymentMethod`s (local + Binance Pay ID `1137394967` / TRC20).
- **Client Vault Portal & Admin Dashboard:** Full portal, `@react-pdf/renderer` invoices, tickets & warranty replacements, XERO Assistant (Gemini), newsletter double opt-in, and light-theme shadcn Admin Dashboard.
- **Launch Deliverable:** Mobile-first (9:16) launch video aimed at mobile phone users.
