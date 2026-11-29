# H/P News

A small, responsive news and games website built with Next.js, ready to deploy on Vercel.

## What’s included

- Live headlines from Google News RSS, served through a cached Next.js route (`/api/news`). Articles open at their original publishers.
- Eight playable mini games: Pocket Snake, Memory Match, Tic-Tac-Toe, Quick Draw, News Trivia, Word Scramble, Number Hunt, and Speed Click.
- The first three games are open; the remaining five require a signed-in account.
- Email/password account creation and sign-in using Supabase Auth.
- Responsive layout, loading/error states, and a Vercel-compatible production build.

## Run locally

Requires Node.js 18.17 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The headlines work without credentials. Accounts require Supabase configuration; without it, sign-in explains what needs to be configured and the five member games remain locked.

## Configure accounts

1. Create a project at [Supabase](https://supabase.com/).
2. In **Project Settings → API**, copy the project URL and the `anon`/publishable key.
3. Set these environment variables in `.env.local` for local development and in **Vercel → Project → Settings → Environment Variables** for deployment:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. In Supabase **Authentication → URL Configuration**, set the site URL to your Vercel domain and add local/deployment callback URLs to the redirect allow list as appropriate.
5. Redeploy after adding or changing environment variables.

Supabase handles password storage and sessions; this app never stores passwords itself. Configure confirmation emails and authentication policies in the Supabase dashboard before inviting users.

## Deploy to Vercel

Import this GitHub repository into [Vercel](https://vercel.com/new), leave the framework preset as **Next.js**, add the Supabase variables if accounts are desired, and deploy. Vercel detects the build settings automatically. The live news route is cached for five minutes and uses Google News RSS, so no news API key is needed.

The news feed currently uses Google News US English headlines. Change the RSS URL in `app/api/news/route.ts` to use another supported region or edition.
