-- Little Days. Review before running in a NEW Supabase project.
-- Requires Supabase Auth and Storage. Run once in the SQL Editor as project owner.
begin;

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- PostgreSQL counts Unicode code points; JS string.length counts UTF-16 units.
  -- This is a necessary DB ceiling; the app must enforce the stricter JS rule.
  constraint memories_description_length check (char_length(description) <= 1000),
  constraint memories_timestamps check (updated_at >= created_at),
  unique (id, user_id)
);

create table public.memory_photos (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  position smallint not null check (position between 0 and 2),
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  created_at timestamptz not null default now(),
  constraint memory_photos_owner_memory_fk foreign key (memory_id, user_id)
    references public.memories(id, user_id) on delete cascade,
  constraint memory_photos_unique_position unique (memory_id, position),
  constraint memory_photos_path_format check (
    storage_path ~ ('^' || user_id::text || '/' || memory_id::text || '/' || id::text || '\.(jpg|jpeg|png|webp)$')
  )
);

create index memories_user_date_created_idx on public.memories
  (user_id, date desc, created_at desc, id desc);
create index memory_photos_user_id_idx on public.memory_photos (user_id);

create function public.little_days_guard_memory_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.id is distinct from old.id or new.user_id is distinct from old.user_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Memory identity and creation time cannot change';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger little_days_guard_memory_update before update on public.memories
  for each row execute function public.little_days_guard_memory_update();

create function public.little_days_guard_photo_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.id is distinct from old.id or new.user_id is distinct from old.user_id
     or new.memory_id is distinct from old.memory_id
     or new.storage_path is distinct from old.storage_path then
    raise exception 'Photo identity and storage path cannot change';
  end if;
  return new;
end;
$$;
create trigger little_days_guard_photo_update before update on public.memory_photos
  for each row execute function public.little_days_guard_photo_update();

alter table public.memories enable row level security;
alter table public.memory_photos enable row level security;

-- Supabase projects may grant broad default privileges on public tables.
revoke all on table public.memories, public.memory_photos from anon, authenticated;
grant select, insert, update, delete on table public.memories, public.memory_photos to authenticated;
revoke all on function public.little_days_guard_memory_update(),
  public.little_days_guard_photo_update() from public, anon, authenticated;

create policy memories_select on public.memories for select to authenticated
  using (user_id = (select auth.uid()));
create policy memories_insert on public.memories for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy memories_update on public.memories for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy memories_delete on public.memories for delete to authenticated
  using (user_id = (select auth.uid()));

create policy memory_photos_select on public.memory_photos for select to authenticated
  using (user_id = (select auth.uid()));
create policy memory_photos_insert on public.memory_photos for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy memory_photos_update on public.memory_photos for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy memory_photos_delete on public.memory_photos for delete to authenticated
  using (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('memory-photos', 'memory-photos', false, 10485760,
        array['image/jpeg', 'image/png', 'image/webp']);

-- Object paths: <user UUID>/<memory UUID>/<photo UUID>.<jpg|jpeg|png|webp>.
-- Upload the object after creating its memory; then insert its metadata row.
-- Storage owner_id is set by Storage from the authenticated JWT.
create policy little_days_storage_select on storage.objects for select to authenticated
  using (bucket_id = 'memory-photos' and owner_id = (select auth.uid())::text
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy little_days_storage_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'memory-photos' and owner_id = (select auth.uid())::text
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ ('^' || (select auth.uid())::text || '/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$')
    and exists (
      select 1 from public.memories m
      where m.id::text = (storage.foldername(name))[2]
        and m.user_id = (select auth.uid())
    ));
create policy little_days_storage_delete on storage.objects for delete to authenticated
  using (bucket_id = 'memory-photos' and owner_id = (select auth.uid())::text
    and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;

-- App workflow: validate date <= today in the user's local timezone, JavaScript
-- UTF-16 description length, and 1-3 decodable photos. Server time cannot infer
-- the user's local date; SQL only enforces a valid calendar date.
-- Position 0..2 + UNIQUE prevents a fourth photo, not an empty memory.
-- Insert memory, upload files through Storage API, then insert photo rows.
-- On failure remove uploaded files through Storage API, then delete the memory;
-- retry failed cleanup. On deletion remove files through Storage API first, then
-- delete the memory row. A failed file removal must leave the memory row intact.
-- SQL cascades remove photo metadata, never Storage bytes. Auth-user deletion
-- also needs an application/server cleanup workflow; no SQL trigger deletes bytes.
-- Signed URLs grant temporary access to anyone holding the URL; do not create
-- or share them publicly. Never expose a service-role key in the browser.
