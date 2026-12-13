import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

if (!getApps().length) {
  try {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  } catch (err) {
    console.error("Firebase Admin initialization error:", err);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const authHeader = req.headers.authorization || "";
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!idToken) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const decoded = await getAuth().verifyIdToken(idToken);
    const userId = decoded.uid;
    const userEmail = decoded.email;

    const { productId } = req.body || {};
    if (!productId || !userEmail) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const proProductId = process.env.VITE_POLAR_PRO_PRODUCT_ID;
    const teamProductId = process.env.VITE_POLAR_TEAM_PRODUCT_ID;

    let verifiedPlanId = null;
    if (proProductId && productId === proProductId) {
      verifiedPlanId = "pro";
    } else if (teamProductId && productId === teamProductId) {
      verifiedPlanId = "team";
    } else {
      return res.status(400).json({ error: "Invalid product selected" });
    }

    const accessToken = process.env.POLAR_ACCESS_TOKEN;
    if (!accessToken) {
      return res.status(500).json({ error: "Payment service not configured" });
    }

    const protocol = req.headers["x-forwarded-proto"] || "https";
    const host = req.headers.host;
    const successUrl = `${protocol}://${host}/?upgrade=success`;

    const response = await fetch("https://api.polar.sh/v1/checkouts/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        products: [productId],
        customer_email: userEmail,
        success_url: successUrl,
        allow_discount_codes: true,
        metadata: {
          user_id: userId,
          plan_id: verifiedPlanId,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.url) {
      console.error("Polar checkout error:", data);
      return res.status(response.status || 500).json({ error: "Failed to create checkout" });
    }

    return res.status(200).json({ url: data.url });
  } catch (err) {
    console.error("Checkout handler error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
