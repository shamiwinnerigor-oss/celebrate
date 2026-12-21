-- Celebrate database setup
create extension if not exists pgcrypto;
create table if not exists public.celebrations (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 slug text not null unique,
 title text not null,
 recipient text not null default 'Someone special',
 message text not null default '',
 occasion text not null default 'birthday',
 theme text not null default 'Blush',
 theme_bg text not null default '#fff0ed',
 theme_ink text not null default '#49333b',
 theme_accent text not null default '#e87989',
 photos jsonb not null default '[]'::jsonb,
 customization jsonb not null default '{}'::jsonb,
 published boolean not null default false,
 visibility text not null default 'public' check (visibility in ('public','unlisted','private')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.celebrations enable row level security;
grant select, insert, update, delete on public.celebrations to authenticated;
grant select on public.celebrations to anon;
drop policy if exists "Owners can view their celebrations" on public.celebrations;
create policy "Owners can view their celebrations" on public.celebrations for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists "Owners can create celebrations" on public.celebrations;
create policy "Owners can create celebrations" on public.celebrations for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists "Owners can update celebrations" on public.celebrations;
create policy "Owners can update celebrations" on public.celebrations for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists "Owners can delete celebrations" on public.celebrations;
create policy "Owners can delete celebrations" on public.celebrations for delete to authenticated using ((select auth.uid())=user_id);
alter table public.celebrations add column if not exists visibility text not null default 'public';
alter table public.celebrations drop constraint if exists celebrations_visibility_check;
alter table public.celebrations add constraint celebrations_visibility_check check (visibility in ('public','unlisted','private'));
drop policy if exists "Public can view published celebrations" on public.celebrations;
create policy "Public can view published celebrations" on public.celebrations for select to anon, authenticated using (published=true and visibility in ('public','unlisted'));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('celebration-photos','celebration-photos',true,10485760,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=true,file_size_limit=10485760;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('private-celebration-photos','private-celebration-photos',false,10485760,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=false,file_size_limit=10485760;

drop policy if exists "Owners upload private celebration photos" on storage.objects;
create policy "Owners upload private celebration photos" on storage.objects for insert to authenticated
with check (bucket_id='private-celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Owners view private celebration photos" on storage.objects;
create policy "Owners view private celebration photos" on storage.objects for select to authenticated
using (bucket_id='private-celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Owners update private celebration photos" on storage.objects;
create policy "Owners update private celebration photos" on storage.objects for update to authenticated
using (bucket_id='private-celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='private-celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Owners delete private celebration photos" on storage.objects;
create policy "Owners delete private celebration photos" on storage.objects for delete to authenticated
using (bucket_id='private-celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users upload own celebration photos" on storage.objects;
create policy "Users upload own celebration photos" on storage.objects for insert to authenticated with check (bucket_id='celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
-- Public bucket downloads are intentionally public by URL. Do not add a broad SELECT policy,
-- which would also expose object listing. Uploads remain restricted to each user's folder.
drop policy if exists "Public can view celebration photos" on storage.objects;
drop policy if exists "Users update own celebration photos" on storage.objects;
create policy "Users update own celebration photos" on storage.objects for update to authenticated using (bucket_id='celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users delete own celebration photos" on storage.objects;
create policy "Users delete own celebration photos" on storage.objects for delete to authenticated using (bucket_id='celebration-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);