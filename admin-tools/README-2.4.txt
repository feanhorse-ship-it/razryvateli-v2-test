FC RAZRYVATELI — BETA 2.4

1. Apply patch to the existing test project (the one with updated npm packages).
2. If app/favicon.ico from the old version remains, rename it to favicon.ico.bak before building.
3. node admin-tools/regenerate-seed.cjs
4. npm run build
5. npm audit
6. npx wrangler d1 create fc-razryvateli-v2-content --binding CLUB_DB --update-config
   Only once. If the database already exists, use its ID in wrangler.jsonc:
   "d1_databases": [{"binding":"CLUB_DB","database_name":"fc-razryvateli-v2-content","database_id":"ACTUAL UUID"}]
   Do not replace an existing binding when updating later. Check name = fc-razryvateli-v2.
7. npx wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file=worker/schema.sql
8. npx wrangler deploy --config wrangler.jsonc --name fc-razryvateli-v2
9. node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   Save that random secret in a password manager. Never send it in chat or commit it to GitHub.
10. npx wrangler secret put ADMIN_TOKEN --config wrangler.jsonc --name fc-razryvateli-v2
    Paste the secret at the prompt. The API fails closed until configured.
11. Open https://fc-razryvateli-v2.feanhorse.workers.dev/admin/ and sign in with the secret.
    Open the public site in another browser. Publish a small approved test edit, verify it, then revert it via the editor.

IMPORTANT:
- No changes to the main worker. The new version uses static assets plus a small Worker API and a D1 database.
- The secret is a shared editor key for this beta, not individual accounts, MFA, or production-ready authentication. Rotate it when needed.
- Existing images only; upload and individual editor accounts are not implemented. New articles/profiles/matches use /entry/?kind=...&slug=...; old URLs remain supported.
- Publishing updates public data without building. A browser normally fetches fresh data on load, returning to the tab, and once per minute while visible. On API outage the bundled archive remains available; changes are not lost from D1.
- Data is stored as one validated snapshot; concurrent publishing conflicts are rejected. Download a JSON draft for backup (manual restore not implemented). If you need automated restore or granular edit history, those are separate features.
- Existing sitemap and metadata are build-time; beta is noindex. Before production, implement dynamic SEO and account-based admin protection, test security and privacy. Do not publish personal information without permission.
- Do not overwrite wrangler.jsonc in subsequent updates without retaining d1_databases. Do not run seed regeneration against untrusted TypeScript source.
