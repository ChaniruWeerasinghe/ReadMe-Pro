import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

async function verifyFirebaseIdToken(idToken) {
  const apiKey = process.env.VITE_FIREBASE_API_KEY;
  if (!apiKey) throw new Error("Missing VITE_FIREBASE_API_KEY");

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const user = data?.users?.[0];
  return user ? { uid: user.localId, email: user.email } : null;
}

function getDb() {
  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  }
  return getFirestore();
}

const PRODUCT_IDS = {
  pro: process.env.VITE_POLAR_PRO_PRODUCT_ID,
  team: process.env.VITE_POLAR_TEAM_PRODUCT_ID,
};

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const authHeader = req.headers.authorization || "";
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!idToken) return res.status(401).json({ error: "Missing Authorization token" });

    const decoded = await verifyFirebaseIdToken(idToken);
    if (!decoded?.uid) return res.status(401).json({ error: "Invalid token" });

    const planId = req.method === "GET" ? req.query?.planId : req.body?.planId;
    const targetProductId = PRODUCT_IDS[planId];
    if (!targetProductId) return res.status(400).json({ error: "Invalid target plan" });

    const polarToken = process.env.POLAR_ACCESS_TOKEN;
    if (!polarToken) return res.status(500).json({ error: "POLAR_ACCESS_TOKEN not configured" });

    const db = getDb();
    const userSnap = await db.collection("users").doc(decoded.uid).get();
    const subscriptionId = userSnap.data()?.polarSubscriptionId;
    if (!subscriptionId) return res.status(400).json({ error: "No active subscription found" });

    if (req.method === "GET") {
      const subRes = await fetch(`https://api.polar.sh/v1/subscriptions/${subscriptionId}`, {
        headers: { Authorization: `Bearer ${polarToken}` },
      });
      if (!subRes.ok) return res.status(200).json({ discountNote: null });
      const sub = await subRes.json();
      const d = sub?.discount;
      if (!d) {
        const lastDiscount = userSnap.data()?.lastDiscount;
        if (lastDiscount?.duration === "once" && lastDiscount?.label) {
          return res.status(200).json({
            discountNote: `Your ${lastDiscount.label} promo code was for your first payment only, so normal pricing applies when you switch.`,
          });
        }
        return res.status(200).json({ discountNote: null });
      }

      const label =
        d.type === "percentage"
          ? `${(d.basis_points || 0) / 100}% off`
          : `$${((d.amount || 0) / 100).toFixed(2)} off`;

      let discountNote = null;
      if (d.duration === "once") {
        discountNote = `Your ${label} promo code was for your first payment only, so normal pricing applies when you switch.`;
      } else {
        const products = d.products || [];
        const appliesToTarget = products.length === 0 || products.some((p) => p.id === targetProductId);
        if (appliesToTarget) {
          discountNote =
            d.type === "percentage" && d.basis_points === 10000
              ? `Your ${label} discount also covers this plan, so you won't be charged today.`
              : `Your ${label} discount also applies to this plan.`;
        } else {
          discountNote = `Your ${label} discount only works on your current plan, so normal pricing applies when you switch.`;
        }
      }

      return res.status(200).json({ discountNote });
    }

    const polarRes = await fetch(`https://api.polar.sh/v1/subscriptions/${subscriptionId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${polarToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ product_id: targetProductId }),
    });

    const polarData = await polarRes.json().catch(() => ({}));
    if (!polarRes.ok) {
      return res.status(polarRes.status || 500).json({
        error: polarData?.detail || polarData?.error || "Failed to switch plan",
      });
    }

    return res.status(200).json({ ok: true, planId });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Plan switch failed" });
  }
}
