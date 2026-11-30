-- Run this once in Supabase Dashboard > SQL Editor.
-- Supabase Auth stores accounts. This schema stores the app's news cache,
-- editable game catalog, and private signed-in player results.

create table if not exists public.news_articles (
  url text primary key,
  title text not null,
  source text not null default 'Google News',
  description text not null default '',
  published_at timestamptz,
  fetched_at timestamptz not null default now()
);

create index if not exists news_articles_published_at_idx
  on public.news_articles (published_at desc nulls last);

create table if not exists public.games (
  id text primary key,
  name text not null,
  emoji text not null,
  description text not null,
  category text not null,
  locked boolean not null default false,
  position integer not null unique,
  enabled boolean not null default true
);

create table if not exists public.game_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null references public.games(id),
  score integer not null check (score >= 0 and score <= 1000000),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists game_scores_user_game_date_idx
  on public.game_scores (user_id, game_id, created_at desc);

alter table public.news_articles enable row level security;
alter table public.games enable row level security;
alter table public.game_scores enable row level security;

drop policy if exists "News is publicly readable" on public.news_articles;
create policy "News is publicly readable" on public.news_articles
  for select using (true);

drop policy if exists "Enabled games are publicly readable" on public.games;
create policy "Enabled games are publicly readable" on public.games
  for select using (enabled = true);

drop policy if exists "Players read their own scores" on public.game_scores;
create policy "Players read their own scores" on public.game_scores
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Players save their own scores" on public.game_scores;
create policy "Players save their own scores" on public.game_scores
  for insert to authenticated with check (auth.uid() = user_id);

grant select on public.news_articles, public.games to anon, authenticated;
grant select, insert on public.game_scores to authenticated;
grant usage, select on sequence public.game_scores_id_seq to authenticated;

grant all on public.news_articles, public.games, public.game_scores to service_role;

insert into public.games (id, name, emoji, description, category, locked, position)
values
  ('snake', 'Pocket Snake', '🐍', 'Grow your snake. Avoid your tail.', 'ARCADE', false, 1),
  ('memory', 'Memory Match', '🧠', 'Find all the matching pairs.', 'PUZZLE', false, 2),
  ('tic', 'Tic-Tac-Toe', '⭕', 'Can you outsmart the computer?', 'CLASSIC', false, 3),
  ('reaction', 'Quick Draw', '⚡', 'Test your reaction speed.', 'ARCADE', true, 4),
  ('trivia', 'News Trivia', '🗞️', 'A quick round of world knowledge.', 'QUIZ', true, 5),
  ('scramble', 'Word Scramble', '🔤', 'Unscramble the hidden word.', 'WORD', true, 6),
  ('guess', 'Number Hunt', '🎯', 'Find the secret number in 7 tries.', 'PUZZLE', true, 7),
  ('clicker', 'Speed Click', '🖱️', 'How many clicks in 10 seconds?', 'ARCADE', true, 8)
on conflict (id) do update set
  name = excluded.name,
  emoji = excluded.emoji,
  description = excluded.description,
  category = excluded.category,
  locked = excluded.locked,
  position = excluded.position;
