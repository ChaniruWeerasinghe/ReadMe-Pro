# C-Stacks SaaS Playbook (Vercel + Polar + Firebase + Cloudflare)

A reusable one-shot blueprint for launching paid SaaS tools under **C-Stacks** with zero upfront cost, Sri Lanka payouts, and real-time subscription enforcement.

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
- Resolve `planId` from `data.product_id` first (not only `metadata.plan_id`) so plan switches in the Customer Portal sync accurately.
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

### F. Legal Pages (`/privacy` & `/terms`)
- **Privacy Policy:** Disclose **Polar (`polar.sh`)** as Merchant of Record (payment card numbers are not stored on your servers), plus your auth/DB and hosting providers (e.g., Firebase, Vercel), and what subscription metadata is stored (`plan`, `subscriptionStatus`, `currentPeriodEnd`, customer/subscription IDs).
- **Terms of Service:** Cover paid tiers, recurring billing, upgrading/canceling auto-renewal via the Customer Portal, automatic downgrade at period end, and what happens to existing user content after a downgrade.

---

## 3. Zero-Cost Testing Flow (No Card Charges)

1. **Create a 100% Off Test Code:**
   - In Polar **Catalog -> Discounts**, create `TEST100` (`100%` off, **Max redemptions:** `2`).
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
