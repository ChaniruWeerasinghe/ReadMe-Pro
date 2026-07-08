const functions = require("firebase-functions");
const admin = require("firebase-admin");
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

admin.initializeApp();
const db = admin.firestore();

const app = express();
app.use(cors({ origin: true }));

// Default static meta tags
const DEFAULT_TITLE = "ReadMe \u2014 Professional Note Sharing";
const DEFAULT_DESC = "Securely share structured notes, markdown files, and code snippets with your team. Create beautiful collections and collaborate seamlessly.";

/**
 * Helper to fetch a note by ID
 */
async function getNote(noteId) {
  try {
    const doc = await db.collection("notes").doc(noteId).get();
    if (doc.exists) {
      return doc.data();
    }
  } catch (err) {
    console.error("Error fetching note:", err);
  }
  return null;
}

/**
 * Helper to fetch a collection by ID
 */
async function getCollection(collectionId) {
  try {
    const doc = await db.collection("collections").doc(collectionId).get();
    if (doc.exists) {
      return doc.data();
    }
  } catch (err) {
    console.error("Error fetching collection:", err);
  }
  return null;
}

/**
 * Helper to fetch a share by ID
 */
async function getShare(shareId) {
  try {
    const doc = await db.collection("shares").doc(shareId).get();
    if (doc.exists) {
      return doc.data();
    }
  } catch (err) {
    console.error("Error fetching share:", err);
  }
  return null;
}

// Handler to generate HTML with dynamic OG tags
async function renderHtmlWithMetaTags(req, res, title, description) {
  try {
    // We fetch the live index.html from the public domain so we get all the correct script/css tags
    // Vite changes the hashes on every build, so we can't hardcode them easily.
    const SITE_URL = "https://readme-share-notes.web.app";
    const response = await fetch(`${SITE_URL}/index.html`);
    let html = await response.text();

    // Replace <title>
    html = html.replace(
      /<title>.*<\/title>/,
      `<title>${title}</title>`
    );

    // Replace or add OG Title
    if (html.includes('property="og:title"')) {
      html = html.replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:title" content="${title}" />`
      );
    } else {
      html = html.replace('</head>', `<meta property="og:title" content="${title}" /></head>`);
    }

    // Replace or add OG Description
    if (html.includes('property="og:description"')) {
      html = html.replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:description" content="${description}" />`
      );
    } else {
      html = html.replace('</head>', `<meta property="og:description" content="${description}" /></head>`);
    }

    res.status(200).send(html);
  } catch (err) {
    console.error("Error rendering HTML:", err);
    res.status(500).send("Server Error");
  }
}

app.get("/share/:noteId", async (req, res) => {
  const { noteId } = req.params;
  const note = await getNote(noteId);
  
  if (note) {
    // Strip markdown or html tags from content for a cleaner description
    let cleanDesc = note.content ? note.content.replace(/<[^>]*>?/gm, '').substring(0, 160) : DEFAULT_DESC;
    if (cleanDesc.length >= 160) cleanDesc += "...";
    
    await renderHtmlWithMetaTags(req, res, `${note.title} - ReadMe`, cleanDesc);
  } else {
    await renderHtmlWithMetaTags(req, res, "Note Not Found - ReadMe", DEFAULT_DESC);
  }
});

app.get("/collection/:collectionId", async (req, res) => {
  const { collectionId } = req.params;
  const collection = await getCollection(collectionId);
  
  if (collection) {
    let cleanDesc = collection.description ? collection.description.substring(0, 160) : `Check out this collection on ReadMe.`;
    await renderHtmlWithMetaTags(req, res, `${collection.title} (Collection) - ReadMe`, cleanDesc);
  } else {
    await renderHtmlWithMetaTags(req, res, "Collection Not Found - ReadMe", DEFAULT_DESC);
  }
});

app.get("/s/:shareId", async (req, res) => {
  const { shareId } = req.params;
  const share = await getShare(shareId);
  
  if (share) {
    if (share.itemType === 'note') {
      const note = await getNote(share.itemId);
      if (note) {
        let cleanDesc = note.content ? note.content.replace(/<[^>]*>?/gm, '').substring(0, 160) : DEFAULT_DESC;
        if (cleanDesc.length >= 160) cleanDesc += "...";
        await renderHtmlWithMetaTags(req, res, `${note.title} - ReadMe`, cleanDesc);
        return;
      }
    } else if (share.itemType === 'collection') {
      const collection = await getCollection(share.itemId);
      if (collection) {
        let cleanDesc = collection.description ? collection.description.substring(0, 160) : `Check out this collection on ReadMe.`;
        await renderHtmlWithMetaTags(req, res, `${collection.title} (Collection) - ReadMe`, cleanDesc);
        return;
      }
    }
  }
  
  await renderHtmlWithMetaTags(req, res, "Shared Item Not Found - ReadMe", DEFAULT_DESC);
});

exports.dynamicMeta = functions.https.onRequest(app);
