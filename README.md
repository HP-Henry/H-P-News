# H/P News

A responsive news and mini-games website built with Next.js, designed for deployment on Vercel.

## Features

- Current headlines from Google News RSS, with a five-minute cache and optional Supabase-backed article cache/fallback.
- Eight mini-games: Snake, Memory Match, Tic-Tac-Toe, Quick Draw, News Trivia, Word Scramble, Number Hunt, and Speed Click.
- Three open games and five that require an account.
- Email/password accounts managed by Supabase Auth.
- Supabase tables for cached news, the editable game catalog, and private user scores.
- Vercel Web Analytics integration and a health-check endpoint.

## Vercel deployment

1. Import this repository into Vercel: https://vercel.com/new
2. Keep the framework preset set to **Next.js** and the root directory set to the repository root.
3. Set the project Node.js version to **20.x** (also specified by `.nvmrc` and `package.json`). Use the default build command `npm run build`.
4. Deploy the `main` branch. A change to GitHub does not become the production website until Vercel completes a successful deployment and assigns it as **Production**.
5. After a successful deployment, open `https://YOUR-DOMAIN/api/health`. It should return JSON with `"ok": true`. If Vercel says **No Production Deployment**, the domain is not serving this app yet; open **Deployments**, select the failed deployment, and inspect its **Build Logs**.

## Enable Vercel Web Analytics

The project includes `@vercel/analytics` and renders its `<Analytics />` component in the root layout. In the Vercel project, open **Analytics** and choose **Enable** (or **Set up**). Then redeploy if Vercel asks. Analytics data appears only after a successful deployment receives visits; preview/local visits do not populate production analytics. Vercel Web Analytics counts page views and visitors. It does not repair or deploy a failed build.

## Database and accounts (optional, required for persistence)

1. Create a Supabase project at https://supabase.com/.
2. In **Project Settings → API**, copy the project URL, anon/publishable key, and service-role key.
3. Run [`supabase/schema.sql`](supabase/schema.sql) in **Supabase → SQL Editor**. This creates tables and seeds all eight games; Supabase Auth stores accounts.
4. Add these environment variables in **Vercel → Project → Settings → Environment Variables** (and `.env.local` locally):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` — server only. Never prefix this with `NEXT_PUBLIC_` or expose it in browser code.
5. Redeploy after setting or changing environment variables. Do not copy the placeholder values from `.env.example` into Vercel.

Without valid Supabase settings, news and games still render with fallbacks; account creation and database persistence are unavailable. Never commit actual credentials to GitHub.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The `/api/health` route can help confirm the server responds.

## API routes

- `GET /api/health` reports whether the application server is responding and whether database environment variables are present (it never returns their values).
- `GET /api/news` fetches current headlines, saves them when the database is configured, and falls back to saved news if the feed is unavailable.
- `GET /api/games` returns the enabled database catalog or built-in defaults.
- `POST /api/scores` stores a validated score for the authenticated user.
