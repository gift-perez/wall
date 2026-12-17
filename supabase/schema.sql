-- Run this once in the Supabase SQL editor. It is safe to run again.

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_name text not null default 'Guest'
    check (char_length(author_name) <= 40 and author_name ~ '\S'),
  body text not null
    check (char_length(body) <= 280 and body ~ '\S'),
  photo_path text
    check (photo_path ~ '^[0-9a-f-]{36}\.(jpg|png|gif|webp)$'),
  created_at timestamptz not null default now()
);

create index if not exists posts_created_at_idx on public.posts (created_at desc);

-- Visitors can read and add posts. Nothing lets them edit or delete, and they
-- can't choose a post's id or timestamp.
alter table public.posts enable row level security;

revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (author_name, body, photo_path) on public.posts to anon, authenticated;

drop policy if exists "Anyone can read posts" on public.posts;
create policy "Anyone can read posts" on public.posts
  for select to anon, authenticated using (true);

drop policy if exists "Anyone can add posts" on public.posts;
create policy "Anyone can add posts" on public.posts
  for insert to anon, authenticated with check (true);

-- Realtime: send new posts to everyone who has the wall open.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'posts'
  ) then
    alter publication supabase_realtime add table public.posts;
  end if;
end $$;

-- Photos: a public bucket that only accepts images up to 5 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wall-photos', 'wall-photos', true, 5242880,
        array['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can add wall photos" on storage.objects;
create policy "Anyone can add wall photos" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'wall-photos'
    and name ~ '^[0-9a-f-]{36}\.(jpg|png|gif|webp)$'
  );
