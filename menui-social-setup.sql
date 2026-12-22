-- Menui Digital: feed video pendek dan Status 24 jam
-- Jalankan sekali di Supabase SQL Editor setelah meninjau.
create table if not exists public.menui_social_posts (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 author_name text not null check (char_length(btrim(author_name)) between 2 and 80),
 caption text not null default '' check (char_length(caption)<=1200),
 media_type text not null check (media_type in ('image','video')),
 media_url text not null,
 media_path text not null,
 created_at timestamptz not null default now()
);
create index if not exists menui_social_posts_created_idx on public.menui_social_posts(created_at desc);
alter table public.menui_social_posts enable row level security;
grant select on public.menui_social_posts to anon, authenticated;
grant insert, delete on public.menui_social_posts to authenticated;
drop policy if exists "menui feed public read" on public.menui_social_posts;
create policy "menui feed public read" on public.menui_social_posts for select to anon, authenticated using (true);
drop policy if exists "menui feed own insert" on public.menui_social_posts;
create policy "menui feed own insert" on public.menui_social_posts for insert to authenticated with check (author_id=(select auth.uid()));
drop policy if exists "menui feed own delete" on public.menui_social_posts;
create policy "menui feed own delete" on public.menui_social_posts for delete to authenticated using (author_id=(select auth.uid()));

create table if not exists public.menui_social_statuses (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 author_name text not null check (char_length(btrim(author_name)) between 2 and 80),
 caption text not null default '' check (char_length(caption)<=500),
 media_type text not null check (media_type in ('image','video')),
 media_url text not null,
 media_path text not null,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '24 hours')
);
create index if not exists menui_social_statuses_expiry_idx on public.menui_social_statuses(expires_at desc);
alter table public.menui_social_statuses enable row level security;
grant select on public.menui_social_statuses to anon, authenticated;
grant insert, delete on public.menui_social_statuses to authenticated;
drop policy if exists "menui status public active read" on public.menui_social_statuses;
create policy "menui status public active read" on public.menui_social_statuses for select to anon, authenticated using (expires_at>now());
drop policy if exists "menui status own insert" on public.menui_social_statuses;
create policy "menui status own insert" on public.menui_social_statuses for insert to authenticated with check (author_id=(select auth.uid()) and expires_at<=now()+interval '24 hours 5 minutes' and expires_at>now());
drop policy if exists "menui status own delete" on public.menui_social_statuses;
create policy "menui status own delete" on public.menui_social_statuses for delete to authenticated using (author_id=(select auth.uid()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('menui-media','menui-media',true,83886080,array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do update set public=true,file_size_limit=83886080,allowed_mime_types=array['image/jpeg','image/png','image/webp','video/mp4','video/webm'];

drop policy if exists "Menui media public view" on storage.objects;
create policy "Menui media public view" on storage.objects for select to anon, authenticated using (bucket_id='menui-media');
drop policy if exists "Menui media authenticated upload own folder" on storage.objects;
create policy "Menui media authenticated upload own folder" on storage.objects for insert to authenticated with check (bucket_id='menui-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Menui media owner delete" on storage.objects;
create policy "Menui media owner delete" on storage.objects for delete to authenticated using (bucket_id='menui-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
