# Aspen AI (`aspenai.com.au`)

AI Consultancy and Academy portal hosted on **Cloudflare Workers** (`aspen-ai-auth`) and powered by **Firebase Authentication** and **Cloud Firestore** (`ai-academy-b56b5`, `australia-southeast2`).

## Repository Structure

- `worker.js` — Cloudflare Worker serving `https://aspenai.com.au`, `https://www.aspenai.com.au`, and `https://auth.aspenai.com.au` (built from `public/` via `scripts/build-worker.mjs`)
- `wrangler.jsonc` — Cloudflare Workers configuration (custom domains, compatibility date, observability logs & traces)
- `public/` — Static frontend pages and assets:
  - `index.html`, `privacy.html`, `terms.html`, `robots.txt`
  - `academy.html` & `js/academy.js` — Firebase Auth + Firestore AI Academy Portal (9 Consulting Skills, 20 Scribe Workflows, 3-Phase Diagnostic Sandbox, Cohort & Facilitator Console)
  - `css/theme.css` — Aspen AI light theme stylesheet
  - `logo.png` (`120×120` OAuth logo), `Aspen_AI_icon_1024x1024.png`
- `firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json` — Firebase & Cloud Firestore security rules and project configuration (`ai-academy-b56b5`)
- `seed/seed_data.json` & `scripts/seed-firestore.mjs` — Firestore seed dataset and zero-dependency REST seeder

## Routes

- `/` — Home & Google OAuth 2.0 disclosure
- `/academy` — AI Academy Portal (Google Sign-In + Firestore)
- `/privacy` (`/privacy-policy`) — Privacy Policy
- `/terms` (`/terms-of-service`) — Terms of Service
- `/logo.png` — Official `120×120` PNG OAuth logo
- `/css/theme.css` — Aspen AI light theme stylesheet
- `/js/academy.js` — Academy Portal Firebase client module

## Local Build & Deployment

```powershell
# Rebuild worker.js from public/ assets and deploy to Cloudflare
npm run build:worker
npx wrangler deploy --dry-run
npx wrangler deploy

# Deploy Firestore security rules & indexes
npx firebase deploy --only firestore

# Seed Firestore (requires GOOGLE_APPLICATION_CREDENTIALS pointing to a local service account JSON)
$env:GOOGLE_APPLICATION_CREDENTIALS="path\to\service-account.json"
npm run seed:firestore
```

## Security Note

Never commit GCP/Firebase service account key JSON files (such as `ai-academy-b56b5-*.json`) or `.dev.vars` / `.env` files. They are excluded via `.gitignore`.
