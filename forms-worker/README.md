# Grid Mail forms Worker

One Cloudflare Worker + D1 database behind the four forms on gridmail.app: demo booking, newsletter, contact, feature request.

- `POST /submit` with JSON `{kind: "demo"|"newsletter"|"contact"|"feature", email, name?, message?, fields?, page?}`
- CORS allows `ALLOWED_ORIGINS` (gridmail.app, www.gridmail.app) and localhost for dev.
- Entries are saved in D1 (`form_entries`), then emailed to `NOTIFY_EMAIL`. Demo requests also get an auto-reply.
- Hidden `website` field = honeypot; 10 entries per IP per hour.

## Local test
    npm install && npm run migrate:local && npm run dev   # http://localhost:8787
    (optional .dev.vars: BRAINER_MAIL_URL, BRAINER_MAIL_KEY)

## Turn on (needs the founder's Cloudflare account)
1. `npx wrangler d1 create gridmail-forms`, paste the id into `wrangler.jsonc`.
2. `npx wrangler d1 migrations apply gridmail-forms --remote`
3. `npx wrangler secret put BRAINER_MAIL_URL` and `BRAINER_MAIL_KEY`
4. `npx wrangler deploy`
5. Build the site with `NEXT_PUBLIC_FORMS_URL=https://gridmail-forms.<account>.workers.dev`.
