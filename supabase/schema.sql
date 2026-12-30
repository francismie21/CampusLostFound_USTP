-- Campus Lost & Found database setup for Supabase
-- Run this entire script in Supabase Dashboard > SQL Editor.

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  location text not null,
  date_lost_found date not null,
  type text not null check (type in ('lost','found')),
  status text not null default 'open' check (status in ('open','claimed','returned')),
  image_url text,
  user_id uuid not null references auth.users(id) on delete cascade,
  contact text not null,
  created_at timestamptz not null default now()
);

alter table public.items enable row level security;

drop policy if exists "Anyone signed in can view reports" on public.items;
create policy "Anyone signed in can view reports" on public.items
  for select to authenticated using (true);

drop policy if exists "Users can create their own reports" on public.items;
create policy "Users can create their own reports" on public.items
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users can update report status" on public.items;
create policy "Users can update report status" on public.items
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own reports" on public.items;
create policy "Users can delete their own reports" on public.items
  for delete to authenticated using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('item-photos', 'item-photos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "Signed in users can upload item photos" on storage.objects;
create policy "Signed in users can upload item photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'item-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Public can view item photos" on storage.objects;
create policy "Public can view item photos" on storage.objects
  for select to public using (bucket_id = 'item-photos');
