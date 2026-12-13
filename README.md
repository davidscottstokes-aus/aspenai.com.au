# Aspen AI (`aspenai.com.au`)

AI Consultancy and Academy site hosted on **Cloudflare Workers** (`aspen-ai-auth`), with static frontend assets ready for upcoming **Firebase** (`ai-academy-b56b5`) integration.

## Repository Structure

- `worker.js` — Cloudflare Worker serving `https://aspenai.com.au`, `https://www.aspenai.com.au`, and `https://auth.aspenai.com.au`
- `wrangler.jsonc` — Cloudflare Workers configuration (custom domains, compatibility date, observability logs & traces)
- `public/` — Static frontend pages and assets (`index.html`, `academy.html`, `privacy.html`, `terms.html`, `css/theme.css`, `logo.png`, `Aspen_AI_icon_1024x1024.png`, `robots.txt`)

## Routes

- `/` — Home & Google OAuth 2.0 disclosure
- `/academy` — AI Academy portal
- `/privacy` (`/privacy-policy`) — Privacy Policy
- `/terms` (`/terms-of-service`) — Terms of Service
- `/logo.png` — Official `120×120` PNG OAuth logo
- `/css/theme.css` — Aspen AI light theme stylesheet

## Cloudflare Deployment

```powershell
npx wrangler login
npx wrangler deploy --dry-run
npx wrangler deploy
```

## Security Note

Never commit GCP/Firebase service account key JSON files (such as `ai-academy-b56b5-*.json`) or `.dev.vars` / `.env` files. They are excluded via `.gitignore`.
