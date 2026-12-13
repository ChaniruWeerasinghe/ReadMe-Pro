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

## 4. Pending Tests (To Be Added After Testing)

- [ ] **Customer Portal (`Manage Billing / Cancel`):** Test opening Polar Customer Portal from `/pricing` and canceling auto-renewal.
- [ ] **Upgrade (`Pro -> Team`) & Downgrade (`Team -> Pro`):** Test switching plans and verifying `product_id` syncs to Firestore.
