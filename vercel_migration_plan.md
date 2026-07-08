# Migrating to Vercel (Next Steps)

If we decide to host the frontend on Vercel instead of upgrading the Firebase plan, we can achieve the dynamic Open Graph (OG) tags using Vercel Serverless Functions.

Since the project already uses Firebase for Authentication and Firestore, we will continue using Firebase for the backend database, but we will move the frontend hosting and the link preview generation to Vercel.

## 1. Clean Up Firebase Functions
First, we will remove the Firebase Functions setup since we won't be deploying them:
- Delete the `functions/` directory.
- Remove the `"functions"` configuration block from `firebase.json`.
- Remove the function `rewrites` from `firebase.json`.

## 2. Set Up Vercel Serverless Functions
Vercel allows you to write serverless functions inside an `/api` directory at the root of the project.

- Create `api/dynamicMeta.js`.
- Install `firebase-admin` in the main project (not in a functions folder) using `npm install firebase-admin`.
- Port the logic from `functions/index.js` into `api/dynamicMeta.js`, adapting it to Vercel's standard export format:
  ```javascript
  export default async function handler(req, res) {
    // Logic to fetch from Firestore and inject HTML
  }
  ```

## 3. Configure Vercel Rewrites
To ensure the share links are intercepted by the serverless function, we need to create a `vercel.json` file at the root of the project:

```json
{
  "rewrites": [
    { "source": "/share/(.*)", "destination": "/api/dynamicMeta" },
    { "source": "/collection/(.*)", "destination": "/api/dynamicMeta" },
    { "source": "/s/(.*)", "destination": "/api/dynamicMeta" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## 4. Environment Variables
Since Vercel runs outside of Google Cloud, the `firebase-admin` SDK needs service account credentials to access Firestore.
- Generate a new private key from the Firebase Console (Project Settings > Service Accounts).
- Add the credentials to Vercel as Environment Variables (e.g., `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`).
- Update `api/dynamicMeta.js` to initialize the app using these environment variables.

## 5. Deploy
- Push the changes to GitHub.
- Import the repository into the Vercel dashboard.
- Vercel will automatically build the Vite app and deploy the serverless functions.
