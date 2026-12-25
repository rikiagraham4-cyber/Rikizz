-- Video Menui Reels: likes and comments for existing public video posts.
create table if not exists public.menui_social_likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.menui_social_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint menui_social_likes_post_user_unique unique(post_id,user_id)
);
create index if not exists menui_social_likes_post_idx on public.menui_social_likes(post_id);
alter table public.menui_social_likes enable row level security;
grant select on public.menui_social_likes to anon, authenticated;
grant insert, delete on public.menui_social_likes to authenticated;
drop policy if exists "menui likes public read" on public.menui_social_likes;
create policy "menui likes public read" on public.menui_social_likes for select to anon, authenticated using (true);
drop policy if exists "menui likes own insert" on public.menui_social_likes;
create policy "menui likes own insert" on public.menui_social_likes for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists "menui likes own delete" on public.menui_social_likes;
create policy "menui likes own delete" on public.menui_social_likes for delete to authenticated using (user_id=(select auth.uid()));

create table if not exists public.menui_social_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.menui_social_posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(btrim(author_name)) between 2 and 80),
  body text not null check (char_length(btrim(body)) between 1 and 800),
  created_at timestamptz not null default now()
);
create index if not exists menui_social_comments_post_created_idx on public.menui_social_comments(post_id,created_at);
alter table public.menui_social_comments enable row level security;
grant select on public.menui_social_comments to anon, authenticated;
grant insert, delete on public.menui_social_comments to authenticated;
drop policy if exists "menui comments public read" on public.menui_social_comments;
create policy "menui comments public read" on public.menui_social_comments for select to anon, authenticated using (true);
drop policy if exists "menui comments own insert" on public.menui_social_comments;
create policy "menui comments own insert" on public.menui_social_comments for insert to authenticated with check (author_id=(select auth.uid()));
drop policy if exists "menui comments own delete" on public.menui_social_comments;
create policy "menui comments own delete" on public.menui_social_comments for delete to authenticated using (author_id=(select auth.uid()));
