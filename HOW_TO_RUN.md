# HOW TO RUN — CompTrack

End-to-end setup guide: clone → configure → run.

---

## Prerequisites

| Tool | Min version | Check |
|------|-------------|-------|
| Node.js | 20+ | `node --version` |
| npm | 9+ | `npm --version` |
| Git | any | `git --version` |

---

## 1. Clone the repo

```bash
git clone <your-repo-url>
cd comptrack
```

---

## 2. Install dependencies

```bash
npm install
```

---

## 3. Create your `.env.local`

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in values. See the table below for what's required vs optional.

### Required for dev (minimum to run locally)

| Variable | Value | Where to get it |
|----------|-------|-----------------|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Hard-code for local dev |
| `NEXT_PUBLIC_APP_NAME` | `CompTrack` | Any name you like |

> **The app ships with bundled static salary data.** All Explorer, Compare, Companies, and Level Map pages work out of the box without any backend. The env vars below are only needed when you enable specific features.

---

### Optional — Supabase (database + auth)

Needed when `NEXT_PUBLIC_ENABLE_OFFER_UPLOAD=true` or any server-side data fetch is added.

| Variable | Where to get it |
|----------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | [supabase.com](https://supabase.com) → New project → **Settings → API → Project URL** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same page → **anon / public** key |
| `SUPABASE_SERVICE_ROLE_KEY` | Same page → **service_role** key — ⚠️ never expose to browser |

Steps:
1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **Settings → API**
3. Copy the three values above

---

### Optional — Auth (NextAuth)

| Variable | Value / Where to get it |
|----------|------------------------|
| `NEXTAUTH_SECRET` | Run: `openssl rand -base64 32` — paste the output |
| `NEXTAUTH_URL` | `http://localhost:3000` for local; set to your domain in production |

---

### Optional — Analytics (PostHog)

| Variable | Where to get it |
|----------|-----------------|
| `NEXT_PUBLIC_POSTHOG_KEY` | [posthog.com](https://posthog.com) → Project → **Settings → Project API Key** |
| `NEXT_PUBLIC_POSTHOG_HOST` | `https://app.posthog.com` (default) or your self-hosted URL |

---

### Optional — Rate limiting (Upstash Redis)

| Variable | Where to get it |
|----------|-----------------|
| `UPSTASH_REDIS_REST_URL` | [console.upstash.com](https://console.upstash.com) → Create Database → **REST URL** |
| `UPSTASH_REDIS_REST_TOKEN` | Same page → **REST Token** |

---

### Optional — File uploads (offer letter parser)

Enable with `NEXT_PUBLIC_ENABLE_OFFER_UPLOAD=true`.

| Variable | Where to get it |
|----------|-----------------|
| `UPLOADTHING_SECRET` | [uploadthing.com](https://uploadthing.com) → Dashboard → **API Keys** |
| `UPLOADTHING_APP_ID` | Same page |

---

### Optional — Email (Resend)

| Variable | Where to get it |
|----------|-----------------|
| `RESEND_API_KEY` | [resend.com](https://resend.com) → **API Keys → Create API Key** |
| `EMAIL_FROM` | A verified sender address in your Resend account |

---

### Feature flags (all default `false`)

| Variable | Effect when `true` |
|----------|--------------------|
| `NEXT_PUBLIC_ENABLE_OFFER_UPLOAD` | Shows offer letter upload/parser UI |
| `NEXT_PUBLIC_ENABLE_TRENDS` | Enables the Trends page |
| `NEXT_PUBLIC_ENABLE_NEGOTIATION_WORKSPACE` | Enables negotiation workspace |

Leave all as `false` for a standard dev run.

---

## 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Hot reload is enabled — changes to `src/` reflect instantly.

---

## 5. Other useful commands

| Command | What it does |
|---------|-------------|
| `npm run build` | Production build (runs type-check + compile) |
| `npm run start` | Serve the production build on port 3000 |
| `npm run type-check` | TypeScript check with no emit |
| `npm run lint` | ESLint across `src/` |
| `npm run lint:fix` | ESLint with auto-fix |
| `npm run format` | Prettier write across `src/` |
| `ANALYZE=true npm run build` | Bundle analyzer — opens treemap in browser |

---

## 6. Production deploy (Vercel — recommended)

1. Push to GitHub
2. Import repo at [vercel.com/new](https://vercel.com/new)
3. Add all required env vars in **Vercel → Project → Settings → Environment Variables**
4. Set `NEXT_PUBLIC_APP_URL` and `NEXTAUTH_URL` to your production domain
5. Deploy — Vercel auto-detects Next.js

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `Cannot find module` after pull | `npm install` |
| Type errors on `npm run build` | `npm run type-check` for details |
| Port 3000 in use | `npm run dev -- -p 3001` |
| Blank page / hydration error | Clear `.next/` with `rm -rf .next && npm run dev` |
| Framer Motion rows invisible | Hard-reload (Ctrl+Shift+R) to clear stale bundle cache |
