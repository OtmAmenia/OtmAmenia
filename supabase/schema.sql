-- OTM Amenia Christmas Retreat public comments
-- Run this file in Supabase Dashboard → SQL Editor as a project administrator.
-- No secret or service-role key is used by this schema or the website.

create table if not exists public.retreat_comments (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  comment_text text not null,
  created_at timestamptz not null default now(),
  constraint retreat_comments_name_length check (
    char_length(display_name) between 1 and 50
    and display_name = btrim(display_name, E' \t\n\r')
  ),
  constraint retreat_comments_text_length check (
    char_length(comment_text) between 2 and 800
    and comment_text = btrim(comment_text, E' \t\n\r')
  )
);

create index if not exists retreat_comments_created_at_idx
  on public.retreat_comments (created_at desc);

create table if not exists public.retreat_comment_organizers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

-- This project uses a single authorized organizer account.
create unique index if not exists retreat_comment_organizers_one_account_idx
  on public.retreat_comment_organizers ((true));

alter table public.retreat_comments enable row level security;
alter table public.retreat_comment_organizers enable row level security;

-- Start from no API privileges, then grant only the operations the page needs.
revoke all on table public.retreat_comments from public, anon, authenticated;
revoke all on table public.retreat_comment_organizers from public, anon, authenticated;
grant usage on schema public to anon, authenticated;

grant select (id, display_name, comment_text, created_at)
  on public.retreat_comments to anon, authenticated;
grant insert (display_name, comment_text)
  on public.retreat_comments to anon, authenticated;
grant delete on public.retreat_comments to authenticated;
grant select (user_id) on public.retreat_comment_organizers to authenticated;

drop policy if exists "Anyone can read retreat comments" on public.retreat_comments;
create policy "Anyone can read retreat comments"
  on public.retreat_comments
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Visitors can submit valid retreat comments" on public.retreat_comments;
create policy "Visitors can submit valid retreat comments"
  on public.retreat_comments
  for insert
  to anon, authenticated
  with check (
    char_length(display_name) between 1 and 50
    and display_name = btrim(display_name, E' \t\n\r')
    and char_length(comment_text) between 2 and 800
    and comment_text = btrim(comment_text, E' \t\n\r')
  );

drop policy if exists "Only listed organizers can delete comments" on public.retreat_comments;
create policy "Only listed organizers can delete comments"
  on public.retreat_comments
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.retreat_comment_organizers as organizer
      where organizer.user_id = (select auth.uid())
    )
  );

drop policy if exists "Organizers can check their own access" on public.retreat_comment_organizers;
create policy "Organizers can check their own access"
  on public.retreat_comment_organizers
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- There are deliberately no UPDATE policies or grants. There are deliberately
-- no INSERT/UPDATE/DELETE policies or grants on the organizer allowlist.
