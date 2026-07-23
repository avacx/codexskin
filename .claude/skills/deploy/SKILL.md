---
name: deploy
description: "First-time production deployment pipeline: create GitHub repo, deploy to Vercel, configure custom domain DNS, integrate Google Analytics, and submit to search engines. Use when taking a new project from local dev to production for the first time. Triggers on: 'deploy this', 'put this online', 'ship it', 'go live', '部署上线', '上线', '发布到生产环境'."
argument-hint: "[domain] — the custom domain to use (e.g. thecodexskin.com). Omit to use Vercel's default .vercel.app domain."
user-invocable: true
---

# Deploy to Production — $ARGUMENTS

End-to-end pipeline for taking a ShipAny project from local development to a live
production URL. Handles GitHub, Vercel, DNS, analytics, and search engine submission.

## Prerequisites

- `pnpm build` passes locally
- `gh` CLI authenticated (`gh auth status`)
- `vercel` CLI authenticated (`vercel whoami`) — if outdated run `npm i -g vercel@latest`
- A domain purchased (GoDaddy, Namecheap, etc.) — or skip to use `.vercel.app`
- Google Analytics measurement ID (optional, format: `G-XXXXXXXXXX`)

## Workflow

### Phase 1: GitHub Repository

1. `gh auth status` — confirm authenticated user
2. Create public repo via `mcp__github__create_repository` (name from project directory)
3. Add remote: `git remote add origin https://github.com/<user>/<repo>.git`
4. If push fails with HTTP 400: `git config http.postBuffer 524288000 && git repack -a -d`
5. Push: `git push -u origin main`

### Phase 2: Vercel Deployment

**Pre-flight check:**
- Verify `schema.ts` is committed (not gitignored) — Vercel has no persistent filesystem
- The `prebuild` script should skip when `schema.ts` exists: `test -f src/config/db/schema.ts || node scripts/db-setup.mjs`
- If using SQLite for a static/gallery site, this is fine as a placeholder — the DB won't be written to in production

**Deploy:**
1. `vercel project add <name>` — create project
2. Write `.vercel/project.json` with `projectId` and `orgId`
3. Set framework: `vercel project update <name> --framework nextjs`
4. Add environment variables (use `printf` to avoid trailing newline):
   ```bash
   printf '<value>' | vercel env add <KEY> production --force
   ```
   Required vars:
   - `NEXT_PUBLIC_APP_URL` = `https://<domain>` (or Vercel URL)
   - `NEXT_PUBLIC_APP_NAME` = project name
   - `NEXT_PUBLIC_APP_DESCRIPTION` = one-line description
   - `DATABASE_PROVIDER` = `sqlite` (or turso/postgres)
   - `DATABASE_URL` = `file:data/local.db` (or real connection string)
   - `AUTH_SECRET` = generate with `openssl rand -base64 32`
5. Deploy: `vercel --prod --yes`
6. Connect Git for auto-deploy: `echo "y" | vercel git connect https://github.com/<user>/<repo>`

### Phase 3: Custom Domain

1. `vercel domains add <domain> <project>`
2. `vercel domains add www.<domain> <project>`
3. `vercel domains inspect <domain>` — get required DNS records

**Tell user to configure DNS:**

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | @ | 76.76.21.21 | 600 |
| CNAME | www | cname.vercel-dns.com | 600 |

Also: delete any existing `A @ Parked` or `CNAME www <self>` records.

4. Wait for user confirmation, then verify: `vercel domains verify <domain>`
5. Redeploy to pick up domain alias: `vercel --prod --yes`
6. Verify HTTPS works: `curl --resolve <domain>:443:76.76.21.21 -sI https://<domain>`

### Phase 4: www Redirect

Ensure `src/middleware.ts` redirects www to bare domain (308 Permanent):

```typescript
const host = request.headers.get('host') || '';
if (host.startsWith('www.')) {
  const url = request.nextUrl.clone();
  url.host = host.replace('www.', '');
  return NextResponse.redirect(url, 308);
}
```

### Phase 5: Google Analytics

If user provides a GA measurement ID:

1. Hardcode in `src/components/analytics/index.tsx`:
   ```typescript
   const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
   ```
   Do NOT use `NEXT_PUBLIC_` env var — pre-rendered pages won't pick it up when DB is
   unavailable and the component catches the error.

2. Verify after deploy: `curl -s https://<domain> | grep "G-XXXXXXXXXX"`

### Phase 6: Search Engine Submission

**Cannot be fully automated** — requires user's browser OAuth. Guide the user:

1. **Google Search Console** (https://search.google.com/search-console):
   - Add property → URL prefix → `https://<domain>`
   - Verify via HTML tag (add `<meta>` to layout) or DNS TXT record
   - Submit sitemap: `https://<domain>/sitemap.xml`

2. **Bing Webmaster** (https://www.bing.com/webmasters):
   - Import from Google Search Console (one-click)

### Phase 7: SEO Quick Fixes

Before declaring "ready for indexing":

- [ ] Homepage `<title>` is descriptive (not just brand name)
- [ ] No 500 errors on public pages (check auth API graceful degradation)
- [ ] No irrelevant demo content in sitemap (delete ShipAny default blog posts)
- [ ] `www` → bare domain 308 redirect working
- [ ] `robots.txt` and `sitemap.xml` accessible
- [ ] canonical URLs consistent (no duplicate content across hosts)

## Common Pitfalls

| Problem | Cause | Fix |
|---------|-------|-----|
| `db-setup: unknown DATABASE_PROVIDER` | schema.ts gitignored, env var has hidden chars | Commit schema.ts directly, skip prebuild when file exists |
| Vercel CLI version too old | `npm i -g vercel@latest` | Upgrade before deploying |
| 404 on all routes after deploy | Framework not set | `vercel project update <name> --framework nextjs` |
| GA not in HTML | Server component catches DB error, env var empty | Hardcode GA ID, don't use env var |
| Local DNS shows old IP | Browser/OS cache | `sudo dscacheutil -flushcache && sudo killall -HUP mDNSResponder` |
| git push HTTP 400 | Large pack, small buffer | `git config http.postBuffer 524288000 && git repack -a -d` |

## Post-deploy Verification Checklist

```bash
# DNS resolved correctly
dig @8.8.8.8 +short <domain> A

# HTTPS working, 200 OK
curl --resolve <domain>:443:76.76.21.21 -sI https://<domain> | head -5

# www redirects
curl --resolve www.<domain>:443:76.76.21.21 -sI https://www.<domain> | grep -i location

# GA present
curl -s https://<domain> | grep "gtag"

# Sitemap accessible
curl -sI https://<domain>/sitemap.xml | head -3

# Auth API not 500
curl -s https://<domain>/api/auth/get-session | head -1
```
