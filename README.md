# H/P News

A responsive news and mini-games website built with Next.js, designed for deployment on Vercel.

## Features

- Current headlines from Google News RSS, with a five-minute cache and optional Supabase-backed article cache/fallback.
- Eight mini-games: Snake, Memory Match, Tic-Tac-Toe, Quick Draw, News Trivia, Word Scramble, Number Hunt, and Speed Click.
- Three open games and five that require an account.
- Email/password accounts managed by Supabase Auth.
- Supabase tables for cached news, the editable game catalog, and private user scores.
- Vercel deployment settings, Node 20 runtime guidance, and friendly page error boundaries.

## Vercel deployment

1. Import this repository into Vercel: https://vercel.com/new
2. Keep the framework preset set to **Next.js**. `vercel.json` sets the standard install, build, and dev commands.
3. Set the project Node.js version to **20.x** (also specified by `.nvmrc` and `package.json`).
4. Deploy. The site should start without Supabase variables; news and games have safe fallbacks, while account features explain that configuration is needed.

## Database and accounts (optional, required for persistence)

1. Create a Supabase project at https://supabase.com/.
2. In **Project Settings → API**, copy the project URL, anon/publishable key, and service-role key.
3. Run [`supabase/schema.sql`](supabase/schema.sql) in **Supabase → SQL Editor**. This creates tables and seeds all eight games; Supabase Auth stores accounts.
4. Add these environment variables in **Vercel → Project → Settings → Environment Variables** (and `.env.local` locally):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` — server only. Never prefix this with `NEXT_PUBLIC_` or expose it in browser code.
5. Redeploy after setting or changing environment variables. Do not copy the placeholder values from `.env.example` into Vercel.

Missing or malformed Supabase credentials now disable database features gracefully instead of crashing the app. A Vercel restart still needs its exact deployment runtime log to diagnose if it persists.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## API routes

- `GET /api/news` fetches current headlines, saves them when the database is configured, and falls back to saved news if the feed is unavailable.
- `GET /api/games` returns the enabled database catalog or built-in defaults.
- `POST /api/scores` stores a validated score for the authenticated user.
