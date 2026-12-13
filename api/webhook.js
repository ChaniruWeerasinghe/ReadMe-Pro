import crypto from "crypto";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

export const config = {
  api: {
    bodyParser: false,
  },
};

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

async function getRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

function verifyPolarSignature(rawBody, headers, secret, toleranceSeconds = 300) {
  const webhookId = headers["webhook-id"];
  const webhookTimestamp = headers["webhook-timestamp"];
  const webhookSignature = headers["webhook-signature"];

  if (!webhookId || !webhookTimestamp || !webhookSignature) {
    return false;
  }

  const now = Math.floor(Date.now() / 1000);
  const timestamp = Number.parseInt(webhookTimestamp, 10);
  if (Number.isNaN(timestamp) || Math.abs(now - timestamp) > toleranceSeconds) {
    return false;
  }

  const secretBytes = secret.startsWith("whsec_")
    ? Buffer.from(secret.slice(6), "base64")
    : Buffer.from(secret, "utf8");

  const signedContent = `${webhookId}.${webhookTimestamp}.${rawBody.toString("utf8")}`;
  const expectedSig = crypto
    .createHmac("sha256", secretBytes)
    .update(signedContent)
    .digest("base64");

  const expectedBuffer = Buffer.from(expectedSig, "utf8");
  const signatures = String(webhookSignature).split(" ");

  return signatures.some((sig) => {
    const [version, hash] = sig.split(",");
    if (version !== "v1" || !hash) return false;
    const providedBuffer = Buffer.from(hash, "utf8");
    return (
      providedBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(providedBuffer, expectedBuffer)
    );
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

    // Resolve plan from product_id first so Customer Portal switches (Pro <-> Team) stay accurate
    let planId = "pro";
    if (data.product_id && data.product_id === process.env.VITE_POLAR_TEAM_PRODUCT_ID) {
      planId = "team";
    } else if (data.product_id && data.product_id === process.env.VITE_POLAR_PRO_PRODUCT_ID) {
      planId = "pro";
    } else if (metadata.plan_id === "team") {
      planId = "team";
    }

    if (!userId) {
      return res.status(200).json({ received: true, skipped: "No user_id in metadata" });
    }

    const activeEvents = [
      "subscription.created",
      "subscription.updated",
      "subscription.active",
      "subscription.uncanceled",
      "subscription.resumed",
    ];
    const inactiveEvents = ["subscription.canceled", "subscription.revoked"];
    const endedStatuses = ["canceled", "revoked", "unpaid", "incomplete_expired"];
    const incomingSubId = String(data.id || "");

    if (activeEvents.includes(eventType) || inactiveEvents.includes(eventType)) {
      const userRef = db.collection("users").doc(userId);
      const userSnap = await userRef.get();
      const existingSubId = userSnap.exists ? userSnap.data()?.polarSubscriptionId : null;

      const isActive =
        activeEvents.includes(eventType) &&
        (data.status === "active" || data.status === "trialing") &&
        !endedStatuses.includes(data.status);
      const isEnded =
        eventType === "subscription.revoked" || endedStatuses.includes(data.status);

      // Ignore delayed cancellation/revocation webhooks for an older subscription
      if (isEnded && existingSubId && incomingSubId && existingSubId !== incomingSubId) {
        return res.status(200).json({ received: true, skipped: "Older subscription ignored" });
      }

      await userRef.set(
        {
          plan: isEnded ? "free" : (isActive ? planId : planId),
          subscriptionStatus: data.status || (isEnded ? "canceled" : "active"),
          cancelAtPeriodEnd: Boolean(data.cancel_at_period_end),
          polarCustomerId: String(data.customer_id || ""),
          polarSubscriptionId: incomingSubId,
          currentPeriodEnd: data.current_period_end || null,
          updatedAt: FieldValue.serverTimestamp(),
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
