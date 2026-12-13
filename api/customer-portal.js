import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

async function verifyFirebaseIdToken(idToken) {
  const apiKey = process.env.VITE_FIREBASE_API_KEY;
  if (!apiKey) {
    throw new Error("Missing VITE_FIREBASE_API_KEY");
  }

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    }
  );

  if (!res.ok) {
    return null;
  }

  const data = await res.json();
  const user = data?.users?.[0];
  return user ? { uid: user.localId, email: user.email } : null;
}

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

const db = getFirestore();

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

    const decoded = await verifyFirebaseIdToken(idToken);
    if (!decoded) {
      return res.status(401).json({ error: "Invalid or expired session" });
    }
    const userId = decoded.uid;

    const accessToken = process.env.POLAR_ACCESS_TOKEN;
    if (!accessToken) {
      return res.status(500).json({ error: "Payment service not configured" });
    }

    const userDoc = await db.collection("users").doc(userId).get();
    const customerId = userDoc.exists ? userDoc.data()?.polarCustomerId : null;

    if (!customerId) {
      return res.status(404).json({ error: "No active billing profile found" });
    }

    const protocol = req.headers["x-forwarded-proto"] || "https";
    const host = req.headers.host;
    const returnUrl = `${protocol}://${host}/pricing`;

    const response = await fetch("https://api.polar.sh/v1/customer-sessions/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        customer_id: customerId,
        return_url: returnUrl,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.customer_portal_url) {
      console.error("Polar customer portal error:", data);
      return res.status(response.status || 500).json({ error: "Failed to open billing portal" });
    }

    return res.status(200).json({ url: data.customer_portal_url });
  } catch (err) {
    console.error("Customer portal handler error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
