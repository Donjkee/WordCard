-- Run this once in the Supabase SQL Editor (Project > SQL Editor > New query).

create extension if not exists pgcrypto;

create table if not exists topics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics(id) on delete cascade,
  front text not null,
  back text not null,
  owner_id uuid references auth.users(id) on delete cascade,
  liked boolean not null default false,
  created_at timestamptz not null default now()
);

-- Safe to re-run: adds the column for databases created before it existed.
alter table cards add column if not exists liked boolean not null default false;

create index if not exists cards_topic_id_idx on cards(topic_id);
create index if not exists cards_liked_idx on cards(owner_id, liked);

alter table topics enable row level security;
alter table cards enable row level security;

-- Anyone (including anonymous visitors) can read system rows (owner_id is null)
-- plus their own rows when logged in.
create policy "topics_select" on topics
  for select
  using (owner_id is null or owner_id = auth.uid());

create policy "topics_insert_own" on topics
  for insert
  with check (owner_id = auth.uid());

create policy "topics_update_own" on topics
  for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "topics_delete_own" on topics
  for delete
  using (owner_id = auth.uid());

create policy "cards_select" on cards
  for select
  using (owner_id is null or owner_id = auth.uid());

create policy "cards_insert_own" on cards
  for insert
  with check (owner_id = auth.uid());

create policy "cards_update_own" on cards
  for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "cards_delete_own" on cards
  for delete
  using (owner_id = auth.uid());
