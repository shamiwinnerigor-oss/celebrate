alter table public.celebrations
  add column if not exists visibility text not null default 'public';

alter table public.celebrations
  drop constraint if exists celebrations_visibility_check;

alter table public.celebrations
  add constraint celebrations_visibility_check
  check (visibility in ('public', 'unlisted', 'private'));

drop policy if exists "Public can view published celebrations" on public.celebrations;
create policy "Public can view published celebrations"
  on public.celebrations for select to anon, authenticated
  using (published = true and visibility in ('public', 'unlisted'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('private-celebration-photos', 'private-celebration-photos', false, 10485760,
        array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = false, file_size_limit = 10485760;

drop policy if exists "Owners upload private celebration photos" on storage.objects;
create policy "Owners upload private celebration photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'private-celebration-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Owners view private celebration photos" on storage.objects;
create policy "Owners view private celebration photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'private-celebration-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Owners update private celebration photos" on storage.objects;
create policy "Owners update private celebration photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'private-celebration-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'private-celebration-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Owners delete private celebration photos" on storage.objects;
create policy "Owners delete private celebration photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'private-celebration-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text);