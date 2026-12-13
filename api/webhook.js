import crypto from "crypto";
import admin from "firebase-admin";

export const config = {
  api: {
    bodyParser: false,
  },
};

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  } catch (err) {
    console.error("Firebase Admin initialization error:", err);
  }
}

const db = admin.firestore();

async function getRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

function verifyPolarSignature(rawBody, headers, secret) {
  const webhookId = headers["webhook-id"];
  const webhookTimestamp = headers["webhook-timestamp"];
  const webhookSignature = headers["webhook-signature"];

  if (!webhookId || !webhookTimestamp || !webhookSignature) {
    return false;
  }

  const signedContent = `${webhookId}.${webhookTimestamp}.${rawBody.toString("utf8")}`;
  const expectedSig = crypto
    .createHmac("sha256", Buffer.from(secret, "utf8"))
    .update(signedContent)
    .digest("base64");

  const signatures = String(webhookSignature).split(" ");
  return signatures.some((sig) => {
    const [, hash] = sig.split(",");
    return hash === expectedSig;
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const secret = process.env.POLAR_WEBHOOK_SECRET;
    if (!secret) {
      return res.status(500).json({ error: "Webhook secret not configured" });
    }

    const rawBody = await getRawBody(req);
    const isValid = verifyPolarSignature(rawBody, req.headers, secret);

    if (!isValid) {
      return res.status(401).json({ error: "Invalid signature" });
    }

    const payload = JSON.parse(rawBody.toString("utf8"));
    const eventType = payload?.type;
    const data = payload?.data || {};
    const metadata = data?.metadata || {};
    const userId = metadata.user_id;
    const planId = metadata.plan_id || "pro";

    if (!userId) {
      return res.status(200).json({ received: true, skipped: "No user_id in metadata" });
    }

    const activeEvents = ["subscription.created", "subscription.updated", "subscription.active"];
    const inactiveEvents = ["subscription.canceled", "subscription.revoked"];

    if (activeEvents.includes(eventType)) {
      const isActive = data.status === "active" || data.status === "trialing";
      await db.collection("users").doc(userId).set(
        {
          plan: isActive ? planId : "free",
          subscriptionStatus: data.status || "active",
          polarCustomerId: String(data.customer_id || ""),
          polarSubscriptionId: String(data.id || ""),
          currentPeriodEnd: data.current_period_end || null,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    } else if (inactiveEvents.includes(eventType)) {
      await db.collection("users").doc(userId).set(
        {
          plan: eventType === "subscription.revoked" ? "free" : planId,
          subscriptionStatus: data.status || "canceled",
          currentPeriodEnd: data.current_period_end || null,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("Webhook handler error:", err);
    return res.status(500).json({ error: "Webhook processing failed" });
  }
}
