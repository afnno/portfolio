# afnano.com - Portfolio

Personal portfolio for **afnano.com** with an admin panel at **admin.afnano.com**.

Built as a single Cloudflare Worker on the free plan:

- **Cloudflare Workers** - serves the public site and the admin API
- **D1** - all content (one JSON document: draft / published / last_published)
- **KV** - uploaded images and the 1-hour GitHub cache
- **GitHub API** - contribution graph (GraphQL) and public repos, cached 1 hour

## Features

**Public site** - hero, about, skills, projects, GitHub, contact. Mobile-first,
light/dark mode, all content editable from the admin.

**Admin** (`admin.afnano.com`)
- Password login (Worker secret), signed HttpOnly session cookie, CSRF on every
  change, lockout for 15 minutes after 5 failed attempts
- Dashboard, project CRUD with reordering and compressed image upload
- Edit every text, link, colour and font; show/hide/reorder sections
- Custom CSS and custom HTML sections with live preview
- Save draft, preview, publish, and undo the last publish

## Setup

Prerequisites: Node 18+, a Cloudflare account with the domain on Cloudflare.

```bash
npm install
npx wrangler login
```

Create the resources:

```bash
npx wrangler d1 create portfolio
npx wrangler kv namespace create KV
```

Copy the returned `database_id` and `id` into `wrangler.jsonc`.

Apply the schema:

```bash
npx wrangler d1 execute portfolio --remote --file=migrations/schema.sql
```

Secrets (never commit these):

```bash
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put SESSION_SECRET
npx wrangler secret put GITHUB_TOKEN
```

`GITHUB_TOKEN` needs read access to your profile: a classic PAT with `read:user`
(plus `repo` if you want private contributions counted).

Deploy:

```bash
npx wrangler deploy
```

`wrangler.jsonc` routes `afnano.com` and `admin.afnano.com` to this Worker as
custom domains.

## Local development

```bash
npx wrangler d1 execute portfolio --local --file=migrations/schema.sql
# create .dev.vars with ADMIN_PASSWORD=... and SESSION_SECRET=...
npm run dev
```

Open http://localhost:8787 for the site and http://localhost:8787/admin for the
admin.

## Layout

```
src/index.js    Worker entry: routing, API
src/auth.js     Sessions, CSRF, lockout
src/github.js   GitHub GraphQL/REST + cache
src/public.js   Public page renderer
admin/index.html  Admin SPA (single file)
migrations/     D1 schema
```
