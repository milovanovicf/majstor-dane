# Majstor Dane

Catalog site and admin for the Majstor Dane shoe workshop. Next.js + Payload CMS 3, Postgres (Neon), images on Cloudflare R2, hosted on Vercel.

Project brief: [docs/brief.md](docs/brief.md). Decisions that change the brief: [docs/decisions.md](docs/decisions.md).

## Local setup

Needs Docker and pnpm (`brew install pnpm`; `npm i -g` fails when Node came from the macOS installer). pnpm downloads the Node version the project pins, so your system Node doesn't matter.

```sh
pnpm install
cp .env.example .env.local      # then set PAYLOAD_SECRET: openssl rand -hex 32
pnpm db:up                      # Postgres 17 on localhost:5433
pnpm dev
```

Open `/admin` and create the first user. The first user is always an admin.

Without R2 variables, uploads are stored in `./media`.

`pnpm seed` adds example categories and models with plain-colour placeholder photos, all marked `[Primer]`. It runs only against a localhost database that has no categories yet. To start over: `docker compose down -v`, then `pnpm db:up`.

## Database changes

Locally, Payload pushes schema changes to the dev database automatically. Before merging a change to collections or fields:

```sh
pnpm payload migrate:create <short-name>
pnpm generate:types
```

Commit the new files in `src/migrations/`. The Vercel build runs `payload migrate` before `next build` (see `build:vercel` in `package.json`).

Don't run `payload migrate` against your local dev database once it has been pushed to. Payload will warn about the mix. To test a migration, use a fresh database.

## Adding an admin user

Log in as an admin → Korisnici → Kreiraj novi → Uloga: Administrator. Only admins see Korisnici. Payload refuses to demote or delete the last admin.

## Deploy, backup, restore

To be written in Milestone 6.
