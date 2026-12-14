# C-Stacks SaaS Playbook (Vercel + Polar + Firebase + Cloudflare)

A reusable one-shot blueprint for launching paid SaaS tools under **C-Stacks** with zero upfront cost, Sri Lanka payouts, and real-time subscription enforcement.

> **Task-by-Task & Screenshot Verification Rule:**
> 1. **Think Deeply, Practically & Approve Plan First:** Before writing any code, inspect **every** existing feature across the entire app so nothing is missed, design practical business-viable tiers (keep Free as a limited trial so users actually convert, separate paid tiers meaningfully by price/value, and include credits + daily rate guards to prevent abuse/blocking), and **present the full plan table and end-to-end flow to the user for verification and approval first** — then implement part-by-part with user approval after each part.
> 2. **Beginner-Friendly Setup Checklist:** Produce a step-by-step manual checklist (`SUBSCRIPTION_SETUP_CHECKLIST.md`) with exact menu paths, copy-paste values, and one action per step.
> 3. **One Step at a Time (Screenshot-Verified):** Guide the user through **one step at a time**. Never mark any checklist item as done (`[x]`) by assuming it works — only check off `[x]` and move to the next step after the user sends a screenshot proving that step works.

---

## 1. Architecture Overview

- **Frontend & Serverless API:** Vercel (Hobby/Pro)
- **Database & Auth:** Firebase (Firestore + Firebase Auth)
- **Payments & Merchant of Record:** Polar (`polar.sh`, under the `cStacks` organization)
- **Domain & DNS:** Cloudflare (`*.cstacks.app` -> `CNAME` to Vercel, Proxy = DNS only)

---

## 2. Issues We Hit & How to Avoid Them in One Shot

### A. Vercel Node.js ESM + `firebase-admin` Crashes
1. **`admin.apps` is `undefined`:**
   - Never use `import admin from "firebase-admin"` in ESM (`"type": "module"`).
   - Always use modular imports: `initializeApp`, `getApps`, `cert` from `firebase-admin/app`, and `getFirestore`, `FieldValue` from `firebase-admin/firestore`.
2. **`ERR_REQUIRE_ESM` (`jwks-rsa` / `jose`) on Node 26:**
   - Never import `firebase-admin/auth` in Vercel serverless functions.
   - Verify Firebase ID tokens using Firebase's official REST endpoint:
     `POST https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${VITE_FIREBASE_API_KEY}` with `{ idToken }`.

### B. Polar Webhook Signature (`whsec_...`)
- Polar uses **Standard Webhooks** (`webhook-id`, `webhook-timestamp`, `webhook-signature`).
- Strip `whsec_` and **base64-decode** the rest: `Buffer.from(secret.slice(6), "base64")`.
- Disable Vercel's default body parser (`export const config = { api: { bodyParser: false } }`) so you hash the raw request bytes.
- Resolve `planId` from `data.product_id` first (not only `metadata.plan_id`) so plan switches sync accurately.
- **Multi-Product Org:** Keep one `C-Stacks` Polar org, turn **ON** `"Allow multiple subscriptions"` in **Settings -> Subscriptions** (so one customer email can subscribe to multiple C-Stacks apps simultaneously), and turn **OFF** `"Allow plan changes"` in **Settings -> Customer Portal** (so users never see other C-Stacks apps' products).
- Treat `data.status` in `["canceled", "revoked", "unpaid", "incomplete_expired"]` as `"free"` on `subscription.updated` too—Polar sends `subscription.updated` (`status: "canceled"`) right after `subscription.revoked`, which otherwise overwrites `"free"` back to `"pro"`.
- *(Note: When a user cancels at period end, Polar keeps `data.status === "active"` with `cancel_at_period_end: true` until the period ends, so keeping `"active"`/`"trialing"` as paid works accurately.)*

### C. Environment Variables Checklist (Vercel)
Make sure **all** of these are added in Vercel **before** testing:
- Frontend (`VITE_*`): `VITE_FIREBASE_*` (from `.env`) and `VITE_POLAR_*_PRODUCT_ID`
- Backend: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (from Firebase Service Account `.json`)
- Polar: `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET`

### D. Firestore Security Rules (`firestore.rules`)
- Add `match /users/{userId}` with `allow read: if request.auth != null && request.auth.uid == userId; allow write: if false;` so only the backend webhook can change `plan`.
- Enforce plan limits (e.g., `content.size() <= maxContentLengthForPlan()`) directly in `firestore.rules` so nobody can bypass limits from DevTools.

### E. UI / Layout Rules
- Never render a `position: fixed` modal inside `<header>` (CSS `backdrop-filter` / `sticky` traps fixed positioning). Use a dedicated `/pricing` route.
- Add your Vercel and custom domains to **Firebase Console -> Authentication -> Settings -> Authorized domains**.
- Never add links on the website to GitHub release repositories or source code repositories — use on-site Changelog/Download sections instead, and only link to your personal GitHub profile (`@ChaniruWeerasinghe` / `@Chanii2024`) in the social/profile section when requested.
- **Feature-by-Feature Plan Gating Audit:** Whether building a web app or desktop app, list every single feature one-by-one and verify that **all** UI controls (buttons, file pickers, dropdowns, toggles, and action triggers) are properly disabled/locked per tier — never let a user pick files or configure a locked feature only to block them at the final submit button.
- **No Unnecessary Card Boxes:** Place status/plan indicators cleanly on the existing panel or page background using subtle dividers instead of wrapping everything in extra bordered cards.
- **Desktop / Separate-Storage Apps -> Web Billing Handoff:** Electron, Tauri, and mobile apps have isolated storage separate from the system browser, so users sign in once in Chrome. Never import `firebase-admin/auth` to mint custom tokens on Node 26 Vercel. Instead, open `<site>/pricing?hint=<encodedEmail>` externally, show a "Sign in as `<hint>`" prompt when logged out, and display an **Account Mismatch** warning + **Switch Google Account** button if the browser is logged into a different email so users never subscribe on the wrong account.
- **Replace Legacy Local Quotas:** Remove or replace any old hardcoded `localStorage` hourly/daily quota displays in the UI so users never see conflicting limits alongside live plan credits and daily guards.
- **Consistent Pricing Card Buttons:** Keep `Manage Billing / Cancel` in the top account bar, show **no** button on the `Free` card when the user is already on a paid plan, show `Current Plan` on the active card, and label other paid cards `Upgrade to ...` / `Downgrade to ...` (never `Switch to ...`).

### F. Legal Pages (`/privacy` & `/terms`)
- **Privacy Policy:** Disclose **Polar (`polar.sh`)** as Merchant of Record (payment card numbers are not stored on your servers), plus your auth/DB and hosting providers (e.g., Firebase, Vercel), and what subscription metadata is stored (`plan`, `subscriptionStatus`, `currentPeriodEnd`, customer/subscription IDs).
- **Terms of Service:** Cover paid tiers, recurring billing, upgrading/canceling auto-renewal via the Customer Portal, automatic downgrade at period end, and what happens to existing user content after a downgrade.

---

## 3. Zero-Cost Testing Flow (No Card Charges)

1. **Create (or Update) a 100% Off Test Code:**
   - In Polar **Catalog -> Discounts**, create a `100%` off test code (e.g. `TEST100`) — or if it already exists from a previous project, make sure it includes this project's products and has unused redemptions:
     - **Percentage:** `100%`
     - **Recurring options:** Set to **`Forever`** so in-app plan switches (e.g., Pro -> Team) are also `$0` and don't charge your card during testing.
     - **Restrictions -> Products:** Select **all** paid tiers for the project you are testing (required so the discount carries over when switching plans).
     - **Maximum redemptions:** Small total cap (e.g. `10`), and leave **per customer** unlimited (or >1) so you can still re-test checkout with the same account after revoking.
     - *(Note: If you want to test the `"once"` promo warning in the Plan Switch modal, temporarily switch Recurring to `Once` or create a second test code — just remember `Once` will charge normal prorated pricing on upgrade.)*
   - Always enable `allow_discount_codes: true` in `/api/create-checkout`.
2. **Test Checkout:**
   - Click **Upgrade** on `/pricing` -> apply `TEST100` -> total becomes `$0/mo` (zero Polar/transaction fees).
   - Verify Polar **Webhooks -> Deliveries** returns `200` and the app updates to `PRO PLAN` in real time.
3. **Test Cancel / Revoke (Verified):**
   - In Polar **Sales -> Subscriptions -> View Subscription -> Cancel Subscription -> Immediately (Revoke)**, the webhook fires and resets the user back to `Free` in real time.

---

## 4. Verified End-to-End Tests

- [x] **Checkout with 100% Off (`TEST100`):** Redirected to Polar checkout, applied `TEST100` (`$0`), synced to Firestore in real time (`PRO Plan` and `TEAM Plan`).
- [x] **Immediate Revoke (`Free` Reset):** Revoked subscription in Polar -> webhook updated Firestore to `free` in real time.
- [x] **Customer Portal (`Manage Billing / Cancel`):** Opened Polar Customer Portal from `/pricing` via `/api/customer-portal`.
- [x] **Downgrade (`Team -> Pro`):** Switched from Team (`$15`) to Pro (`$6`) inside Customer Portal (`$0` today, `$6` on next renewal) -> synced to Firestore in real time.

## 5. Production Promo Code Best Practices (Polar)

- Set **Recurring options -> Once** so a discount applies only to the first billing cycle (unless intentionally offering lifetime discounts).
- Under **Restrictions -> Products**, restrict the code to specific products (e.g., **ReadMe Pro** only) instead of **All products** if you don't want it used across higher tiers.
- Set **Ends at** and **Maximum redemptions** for social media / seasonal campaigns.
- Delete or expire `TEST100` before public launch.
