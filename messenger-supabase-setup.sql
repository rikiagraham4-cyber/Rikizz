-- Menui Digital Messenger schema
-- Review this script before running it in Supabase SQL Editor.
-- This file is prepared only; it has NOT been executed on the live database.
-- Phone numbers remain in Supabase Auth and are never copied into public profile tables.

create table if not exists public.messenger_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Pengguna Menui'
    check (char_length(btrim(display_name)) between 2 and 80),
  avatar_url text,
  allow_phone_discovery boolean not null default false,
  show_online boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messenger_conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete restrict,
  title text check (title is null or char_length(title) <= 120),
  is_group boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messenger_conversation_members (
  conversation_id uuid not null references public.messenger_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz,
  primary key (conversation_id, user_id)
);

create table if not exists public.messenger_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.messenger_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete restrict,
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);

create table if not exists public.messenger_user_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.messenger_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reported_user_id uuid not null references auth.users(id) on delete cascade,
  message_id uuid references public.messenger_messages(id) on delete set null,
  reason text not null check (reason in ('spam', 'pelecehan', 'penipuan', 'konten_tidak_pantas', 'lainnya')),
  details text check (details is null or char_length(details) <= 2000),
  created_at timestamptz not null default now(),
  check (reporter_id <> reported_user_id)
);

create index if not exists messenger_members_user_idx
  on public.messenger_conversation_members(user_id, conversation_id);
create index if not exists messenger_messages_conversation_time_idx
  on public.messenger_messages(conversation_id, created_at desc);
create index if not exists messenger_messages_sender_idx
  on public.messenger_messages(sender_id, created_at desc);
create index if not exists messenger_blocks_blocked_idx
  on public.messenger_user_blocks(blocked_id, blocker_id);
create index if not exists messenger_reports_reporter_time_idx
  on public.messenger_reports(reporter_id, created_at desc);

alter table public.messenger_profiles enable row level security;
alter table public.messenger_conversations enable row level security;
alter table public.messenger_conversation_members enable row level security;
alter table public.messenger_messages enable row level security;
alter table public.messenger_user_blocks enable row level security;
alter table public.messenger_reports enable row level security;

revoke all on table public.messenger_profiles from public, anon, authenticated;
revoke all on table public.messenger_conversations from public, anon, authenticated;
revoke all on table public.messenger_conversation_members from public, anon, authenticated;
revoke all on table public.messenger_messages from public, anon, authenticated;
revoke all on table public.messenger_user_blocks from public, anon, authenticated;
revoke all on table public.messenger_reports from public, anon, authenticated;

grant select, insert, update (display_name, avatar_url, allow_phone_discovery, show_online, last_seen_at)
  on public.messenger_profiles to authenticated;
grant select, insert on public.messenger_conversations to authenticated;
grant select, insert, update (last_read_at) on public.messenger_conversation_members to authenticated;
grant select, insert on public.messenger_messages to authenticated;
grant select, insert, delete on public.messenger_user_blocks to authenticated;
grant select, insert on public.messenger_reports to authenticated;

drop policy if exists "messenger profile visible to signed-in users" on public.messenger_profiles;
create policy "messenger profile visible to signed-in users"
on public.messenger_profiles for select to authenticated
using (true);

drop policy if exists "users create own messenger profile" on public.messenger_profiles;
create policy "users create own messenger profile"
on public.messenger_profiles for insert to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "users update own messenger profile" on public.messenger_profiles;
create policy "users update own messenger profile"
on public.messenger_profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "members read their conversations" on public.messenger_conversations;
create policy "members read their conversations"
on public.messenger_conversations for select to authenticated
using (
  exists (
    select 1 from public.messenger_conversation_members m
    where m.conversation_id = id and m.user_id = (select auth.uid())
  )
);

drop policy if exists "users create conversations" on public.messenger_conversations;
create policy "users create conversations"
on public.messenger_conversations for insert to authenticated
with check (created_by = (select auth.uid()));

-- Private helper functions avoid recursive RLS checks on the membership table.
-- They are not exposed through the public Data API and always bind decisions to auth.uid().
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.messenger_is_member(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.messenger_conversation_members m
      where m.conversation_id = p_conversation_id
        and m.user_id = (select auth.uid())
    );
$$;

create or replace function private.messenger_is_creator(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.messenger_conversations c
      where c.id = p_conversation_id
        and c.created_by = (select auth.uid())
    );
$$;

create or replace function private.messenger_is_blocked(p_other_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.messenger_user_blocks b
      where (b.blocker_id = (select auth.uid()) and b.blocked_id = p_other_user_id)
         or (b.blocker_id = p_other_user_id and b.blocked_id = (select auth.uid()))
    );
$$;

create or replace function private.messenger_can_send(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and private.messenger_is_member(p_conversation_id)
    and not exists (
      select 1
      from public.messenger_conversation_members other_member
      join public.messenger_user_blocks b
        on (b.blocker_id = (select auth.uid()) and b.blocked_id = other_member.user_id)
        or (b.blocker_id = other_member.user_id and b.blocked_id = (select auth.uid()))
      where other_member.conversation_id = p_conversation_id
        and other_member.user_id <> (select auth.uid())
    );
$$;

revoke all on function private.messenger_is_member(uuid) from public;
revoke all on function private.messenger_is_creator(uuid) from public;
revoke all on function private.messenger_is_blocked(uuid) from public;
revoke all on function private.messenger_can_send(uuid) from public;
grant execute on function private.messenger_is_member(uuid) to authenticated;
grant execute on function private.messenger_is_creator(uuid) to authenticated;
grant execute on function private.messenger_is_blocked(uuid) to authenticated;
grant execute on function private.messenger_can_send(uuid) to authenticated;

drop policy if exists "members read their conversations" on public.messenger_conversations;
create policy "members read their conversations"
on public.messenger_conversations for select to authenticated
using (private.messenger_is_member(id));

drop policy if exists "conversation creator adds members" on public.messenger_conversation_members;
create policy "conversation creator adds members"
on public.messenger_conversation_members for insert to authenticated
with check (
  private.messenger_is_creator(conversation_id)
  and not private.messenger_is_blocked(user_id)
);

drop policy if exists "members read conversation membership" on public.messenger_conversation_members;
create policy "members read conversation membership"
on public.messenger_conversation_members for select to authenticated
using (private.messenger_is_member(conversation_id));

drop policy if exists "members update own read marker" on public.messenger_conversation_members;
create policy "members update own read marker"
on public.messenger_conversation_members for update to authenticated
using (user_id = (select auth.uid()) and private.messenger_is_member(conversation_id))
with check (user_id = (select auth.uid()) and private.messenger_is_member(conversation_id));

drop policy if exists "members read messages" on public.messenger_messages;
create policy "members read messages"
on public.messenger_messages for select to authenticated
using (private.messenger_is_member(conversation_id));

drop policy if exists "members send messages when not blocked" on public.messenger_messages;
create policy "members send messages when not blocked"
on public.messenger_messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and private.messenger_can_send(conversation_id)
);

-- Enable Postgres Changes for live chat delivery. This does not make rows public;
-- row visibility remains controlled by the RLS policies above.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messenger_messages'
  ) then
    execute 'alter publication supabase_realtime add table public.messenger_messages';
  end if;
end $$;

drop policy if exists "users read their own reports" on public.messenger_reports;
create policy "users read their own reports"
on public.messenger_reports for select to authenticated
using (reporter_id = (select auth.uid()));

drop policy if exists "users submit reports" on public.messenger_reports;
create policy "users submit reports"
on public.messenger_reports for insert to authenticated
with check (
  reporter_id = (select auth.uid())
  and reported_user_id <> (select auth.uid())
);

-- Users can manage only the block records they created.
drop policy if exists "users read own messenger blocks" on public.messenger_user_blocks;
create policy "users read own messenger blocks"
on public.messenger_user_blocks for select to authenticated
using (blocker_id = (select auth.uid()));

drop policy if exists "users create own messenger blocks" on public.messenger_user_blocks;
create policy "users create own messenger blocks"
on public.messenger_user_blocks for insert to authenticated
with check (blocker_id = (select auth.uid()));

drop policy if exists "users remove own messenger blocks" on public.messenger_user_blocks;
create policy "users remove own messenger blocks"
on public.messenger_user_blocks for delete to authenticated
using (blocker_id = (select auth.uid()));

-- Private per-conversation Presence: members can see presence only inside
-- conversations they belong to. A block also hides presence.
drop policy if exists "messenger members receive conversation presence" on realtime.messages;
create policy "messenger members receive conversation presence"
on realtime.messages for select to authenticated
using (
  extension = 'presence'
  and realtime.topic() ~ '^menui-messenger-presence:[0-9a-f-]{36}$'
  and private.messenger_can_send(substring(realtime.topic() from 26)::uuid)
);

drop policy if exists "messenger members publish conversation presence" on realtime.messages;
create policy "messenger members publish conversation presence"
on realtime.messages for insert to authenticated
with check (
  extension = 'presence'
  and realtime.topic() ~ '^menui-messenger-presence:[0-9a-f-]{36}$'
  and private.messenger_can_send(substring(realtime.topic() from 26)::uuid)
);
