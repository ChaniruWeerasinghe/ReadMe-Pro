import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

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

const DEFAULT_TITLE = "ReadMe \u2014 Professional Note Sharing";
const DEFAULT_DESC =
  "Securely share structured notes, markdown files, and code snippets with your team. Create beautiful collections and collaborate seamlessly.";

async function getDocData(collectionName, docId) {
  try {
    const doc = await db.collection(collectionName).doc(docId).get();
    if (doc.exists) {
      return doc.data();
    }
  } catch (err) {
    console.error(`Error fetching ${collectionName}/${docId}:`, err);
  }
  return null;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatSnippet(text, fallback = DEFAULT_DESC) {
  if (!text) return fallback;
  const cleaned = String(text)
    .replace(/<[^>]*>?/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~>#]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return fallback;
  return cleaned.length > 160 ? `${cleaned.slice(0, 157)}...` : cleaned;
}

function replaceMetaTag(html, attr, key, value) {
  const regex = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*\\/?>`, "i");
  const tag = `<meta ${attr}="${key}" content="${value}" />`;
  return regex.test(html) ? html.replace(regex, tag) : html.replace("</head>", `${tag}</head>`);
}

async function renderHtmlWithMetaTags(req, res, title, description) {
  try {
    const protocol = req.headers["x-forwarded-proto"] || "https";
    const host = req.headers.host;
    const siteUrl = `${protocol}://${host}`;
    const urlPath = (req.url || "").split("?")[0];

    const response = await fetch(`${siteUrl}/index.html`);
    if (!response.ok) {
      throw new Error(`Failed to fetch index.html: ${response.status}`);
    }

    let html = await response.text();
    const safeTitle = escapeHtml(title);
    const safeDesc = escapeHtml(description);
    const safeUrl = escapeHtml(`${siteUrl}${urlPath}`);
    const safeImage = escapeHtml(`${siteUrl}/SocialPreview.png`);

    html = html.replace(/<title>.*<\/title>/, `<title>${safeTitle}</title>`);
    html = replaceMetaTag(html, "property", "og:title", safeTitle);
    html = replaceMetaTag(html, "property", "og:description", safeDesc);
    html = replaceMetaTag(html, "property", "og:url", safeUrl);
    html = replaceMetaTag(html, "property", "og:image", safeImage);
    html = replaceMetaTag(html, "name", "twitter:title", safeTitle);
    html = replaceMetaTag(html, "name", "twitter:description", safeDesc);
    html = replaceMetaTag(html, "name", "twitter:url", safeUrl);
    html = replaceMetaTag(html, "name", "twitter:image", safeImage);

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(html);
  } catch (err) {
    console.error("Error rendering HTML:", err);
    return res.status(500).send("Server Error");
  }
}

export default async function handler(req, res) {
  try {
    const urlPath = (req.url || "").split("?")[0];
    const parts = urlPath.split("/").filter(Boolean);
    const route = parts[0];
    const id = parts[1];

    if (route === "share" && id) {
      const note = await getDocData("notes", id);
      if (note) {
        if (note.isPublic === false) {
          return await renderHtmlWithMetaTags(
            req,
            res,
            "Private Note - ReadMe",
            DEFAULT_DESC
          );
        }
        return await renderHtmlWithMetaTags(
          req,
          res,
          `${note.title} - ReadMe`,
          formatSnippet(note.content)
        );
      }
      return await renderHtmlWithMetaTags(
        req,
        res,
        "Note Not Found - ReadMe",
        DEFAULT_DESC
      );
    }

    if (route === "collection" && id) {
      const collection = await getDocData("collections", id);
      if (collection) {
        const cleanDesc = collection.description
          ? collection.description.substring(0, 160)
          : "Check out this collection on ReadMe.";
        return await renderHtmlWithMetaTags(
          req,
          res,
          `${collection.title} (Collection) - ReadMe`,
          cleanDesc
        );
      }
      return await renderHtmlWithMetaTags(
        req,
        res,
        "Collection Not Found - ReadMe",
        DEFAULT_DESC
      );
    }

    if (route === "s" && id) {
      const share = await getDocData("shares", id);
      if (share) {
        if (share.itemType === "note") {
          const note = await getDocData("notes", share.itemId);
          if (note) {
            let cleanDesc = note.content
              ? note.content.replace(/<[^>]*>?/gm, "").substring(0, 160)
              : DEFAULT_DESC;
            if (cleanDesc.length >= 160) cleanDesc += "...";
            return await renderHtmlWithMetaTags(
              req,
              res,
              `${note.title} - ReadMe`,
              cleanDesc
            );
          }
        } else if (share.itemType === "collection") {
          const collection = await getDocData("collections", share.itemId);
          if (collection) {
            const cleanDesc = collection.description
              ? collection.description.substring(0, 160)
              : "Check out this collection on ReadMe.";
            return await renderHtmlWithMetaTags(
              req,
              res,
              `${collection.title} (Collection) - ReadMe`,
              cleanDesc
            );
          }
        }
      }
      return await renderHtmlWithMetaTags(
        req,
        res,
        "Shared Item Not Found - ReadMe",
        DEFAULT_DESC
      );
    }

    return await renderHtmlWithMetaTags(req, res, DEFAULT_TITLE, DEFAULT_DESC);
  } catch (err) {
    console.error("Handler error:", err);
    return res.status(500).send("Server Error");
  }
}
