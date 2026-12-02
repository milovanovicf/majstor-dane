# Decisions

Changes to `brief.md` agreed with the client developer. Newest last.

## 2026-12-02: before Milestone 1

1. **Media uploads.** Client-side uploads to R2 stay on. Payload 3.94 downloads a client-uploaded file back from storage and runs `sharp` on it, so the 2400px resize and the image sizes still happen. To be confirmed with a real 8 MB phone photo on Vercel. Fallback: shrink to 2400px in the browser before upload and turn client uploads off.
2. **Inquiry attachments** hit the same 4.5 MB Vercel body limit. Solve in M4: browser-side shrinking or direct-to-R2 signed upload.
3. **Redirects.** Not looked up in middleware (a DB query per request). Old WordPress URL patterns become 301 rules in `next.config`; one-off redirects live in the redirects table and are checked only when a route would 404 (`permanentRedirect`, a 308, which Google treats like a 301).
4. **Backups** also copy the R2 media bucket nightly, not only the database.
5. **Migrations.** Local dev uses Payload's schema push. Production runs `payload migrate` during the Vercel build over the direct (unpooled) Neon connection; the app uses the pooled one.
6. **Static pages** (O nama, Kako naručiti, Politika privatnosti) are globals, not a Pages collection. To confirm in M2.

## Milestone 1

- The first user ever created becomes `admin` automatically; after that only an admin can set roles. The last admin can't be demoted or deleted.
- `NEXT_PUBLIC_SERVER_URL` becomes Payload's `serverURL`, and the admin then accepts its login cookie only from that exact origin. Locally: leave it empty. Production: the canonical domain, with `www` redirected to it in Vercel. Previews: leave it empty, since preview URLs change per deploy.
- Node is pinned per project through pnpm `devEngines.runtime` (24.23.0, as Payload 3.94 needs ≥ 24.22.3). pnpm downloads it; no system Node change needed.
