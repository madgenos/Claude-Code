# The Final Feast · LDC Year-End Dinner 2026

Invitation and voting site for the team's year-end dinner, on **Cloudflare Pages + Pages Functions + D1**.
Guests vote without logging in; only the organisers (Nabil and Sabrina) can see the results at `/admin`.

- Guest invite: https://ldc-final-feast.pages.dev
- Organiser board: https://ldc-final-feast.pages.dev/admin (passcode = the `ADMIN_KEY` secret, not stored in this repo)

## How it works

| Piece | Where |
| --- | --- |
| Guest page (design and copy unchanged from the original artifact) | `public/index.html` |
| Organiser dashboard | `public/admin.html` |
| Venue photos (cropped 3:2, compressed) | `public/img/` |
| Security headers, noindex | `public/_headers`, `public/robots.txt` |
| API | `functions/api/manifest.js`, `functions/api/admin/summary.js`, `functions/api/admin/export.csv.js` |
| Shared validation, auth, rate limit | `lib/shared.js` |
| D1 schema | `migrations/0001_init.sql` |

**Identity.** On first visit the guest page creates a random id (`crypto.randomUUID()`) and keeps it in
`localStorage` as `ldcFeastVoterId`. Submitting upserts that guest's row; coming back prefills the form.
A guest on a second device gets a second row, and the admin board flags names that appear twice.

**API**

- `POST /api/manifest`: upsert by `voter_id`. Validated server-side (UUID, name 1–60 chars, known option values,
  a date and destination unless attending is `no`, diet ≤ 200, notes ≤ 500). Bodies over 4 KB are rejected;
  20 POSTs per IP per 10 minutes (hashed IPs in D1).
- `GET /api/manifest?voter=<uuid>`: that guest's own row only, or 404.
- `GET /api/admin/summary`, `GET /api/admin/export.csv`: require header `x-admin-key` equal to the `ADMIN_KEY`
  secret (constant-time compare, failed attempts rate-limited). 401 otherwise.

Guests never see tallies: the "Destination" and "Shipment status" boxes are static text.

## Local development

```bash
npm install
echo 'ADMIN_KEY="local-dev-passcode"' > .dev.vars   # local passcode for /admin
npm run dev                                          # applies migrations locally, serves on http://localhost:8788
```

## Deploy

The Pages project is connected to GitHub (`madgenos/Claude-Code`, root directory `ldc-final-feast`, output `public`,
no build command). **Every push to branch `claude/inspiring-mendel-b3l29o` deploys to production automatically.**
Bindings come from `wrangler.toml` (D1 `DB`); the `ADMIN_KEY` secret lives in the Pages project settings.

Manual deploy from a laptop also works: `npx wrangler login && npm run deploy`.
New migrations: `npm run db:migrate:remote`.

Change the organiser passcode: `npx wrangler pages secret put ADMIN_KEY --project-name ldc-final-feast`.

Clear all votes (e.g. after testing):
`npx wrangler d1 execute ldc-final-feast --remote --command "DELETE FROM manifests; DELETE FROM rate_limits;"`
