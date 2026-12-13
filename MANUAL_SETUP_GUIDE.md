# Manual Setup Guide (Vercel + Polar + Firebase)

All the code changes are ready. Follow these simple steps in order to go live and accept payments.

---

## Step 1: Get Your Firebase Service Account Keys

You already downloaded `readme-share-notes-firebase-adminsdk-fbsvc-e631c89e34.json`.
Open it in Notepad—you will need these 3 values for Step 3:
- `project_id`
- `client_email`
- `private_key`

(This file is ignored by `.gitignore`, so it will stay safe on your computer and will not be pushed to GitHub.)

---

## Step 2: Set Up Polar (For Subscriptions & Sri Lanka Payouts)

1. Create a free account at [Polar](https://polar.sh/).
2. Create an Organization (e.g., **cStacks**) so you can manage all your tools in one place.
3. Go to **Finance / Payouts** and connect your **Sri Lanka** payout account (via Stripe Connect Express).
4. Create two subscription products under **Products**:
   - **Pro Plan** ($6/month) -> copy its **Product ID**.
   - **Team Plan** ($15/month) -> copy its **Product ID**.
5. Go to **Settings -> Developers -> Access Tokens** and create a new **Access Token** (copy it).
6. Go to **Settings -> Developers -> Webhooks** and add a webhook:
   - **URL:** `https://readme.cstacks.app/api/webhook` (or your Vercel URL first)
   - **Secret:** Copy the webhook secret.
   - **Events:** Select `subscription.created`, `subscription.updated`, `subscription.active`, `subscription.canceled`, `subscription.revoked`.

---

## Step 3: Deploy to Vercel & Add Environment Variables

1. Push your updated code to **GitHub**.
2. Go to [Vercel Dashboard](https://vercel.com/new) and import your **ReadMe** GitHub repository.
3. Before clicking Deploy (or in **Project Settings -> Environment Variables**), add these variables:

| Variable Name | Where to get it |
| :--- | :--- |
| `FIREBASE_PROJECT_ID` | `project_id` from your Firebase `.json` file |
| `FIREBASE_CLIENT_EMAIL` | `client_email` from your Firebase `.json` file |
| `FIREBASE_PRIVATE_KEY` | `private_key` from your Firebase `.json` file |
| `POLAR_ACCESS_TOKEN` | Access Token from Polar Settings -> Developers |
| `POLAR_WEBHOOK_SECRET` | Webhook Secret from Polar Settings -> Webhooks |
| `VITE_POLAR_PRO_PRODUCT_ID` | Product ID of your Pro ($6/mo) product |
| `VITE_POLAR_TEAM_PRODUCT_ID` | Product ID of your Team ($15/mo) product |

4. Click **Deploy**.

---

## Step 4: Connect Your Cloudflare Subdomain (`readme.cstacks.app`)

1. In Vercel, go to **Project Settings -> Domains** and add `readme.cstacks.app`.
2. Vercel will show you a `CNAME` target (usually `cname.vercel-dns.com`).
3. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) -> select `cstacks.app` -> **DNS -> Records**.
4. Add/update the **CNAME** record:
   - **Name:** `readme`
   - **Target:** `cname.vercel-dns.com`
5. Wait a few minutes for SSL to activate, and your site will be live at `https://readme.cstacks.app/`!
