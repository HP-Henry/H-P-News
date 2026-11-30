# H/P News

A responsive news and mini-games website built with Next.js, designed for deployment on Vercel.

## Features

- Current headlines from Google News RSS, with a five-minute cache and Supabase-backed article cache/fallback.
- Eight playable mini-games: Snake, Memory Match, Tic-Tac-Toe, Quick Draw, News Trivia, Word Scramble, Number Hunt, and Speed Click.
- Three open games and five that require an account.
- Email/password accounts managed by Supabase Auth.
- Supabase tables for cached news, the editable game catalog, and private user scores.
- Server-side API routes and responsive design.

## Run locally

Use Node.js 18.18 or newer (Node 20 LTS recommended).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The headlines and games can run without Supabase as a preview; account creation and database persistence need the setup below.

## Set up the database and accounts

1. Create a Supabase project at https://supabase.com/.
2. In **Project Settings → API**, copy the project URL, anon/publishable key, and service-role key.
3. In **Supabase → SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql). This creates the tables and seeds all eight games. Supabase Auth stores the user accounts.
4. Add the following to local `.env.local` and to **Vercel → Project → Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only; never expose this as a `NEXT_PUBLIC_` variable)
5. In Supabase **Authentication → URL Configuration**, set the site URL to your Vercel domain and include the relevant local/deployment redirect URLs.
6. Redeploy after setting environment variables.

The service-role key is used only in server routes for writing and reading the news cache and loading the editable game catalog. Game-score submissions use the user's Supabase session and database row-level security. Never commit actual credentials to GitHub.

## Deploy to Vercel

Import the GitHub repository at https://vercel.com/new. Choose the **Next.js** preset and deploy. Add Supabase environment variables before deployment for accounts and persistence. The project keeps the existing TypeScript Next config and uses Next 15, which supports `next.config.ts`.

The news feed is Google News US English. To change its edition, edit the RSS URL in `app/api/news/route.ts`.

## API routes

- `GET /api/news` fetches current headlines, stores them in Supabase when configured, and falls back to saved articles if the feed is unavailable.
- `GET /api/games` returns the enabled game catalog from Supabase, or built-in defaults for preview.
- `POST /api/scores` stores a validated score for the authenticated user. Requires a Supabase bearer token and the schema above.
