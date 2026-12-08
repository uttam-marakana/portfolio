create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.portfolio_admins enable row level security;

drop policy if exists "Portfolio admins can view their own access"
  on public.portfolio_admins;

create policy "Portfolio admins can view their own access"
  on public.portfolio_admins
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.portfolio_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to authenticated;

create table if not exists public.portfolio_content (
  content_key text primary key check (
    content_key in ('projects', 'personal', 'home', 'services', 'site')
  ),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

drop policy if exists "Portfolio content is public"
  on public.portfolio_content;

create policy "Portfolio content is public"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Portfolio admins can insert content"
  on public.portfolio_content;

create policy "Portfolio admins can insert content"
  on public.portfolio_content
  for insert
  to authenticated
  with check ((select public.is_portfolio_admin()));

drop policy if exists "Portfolio admins can update content"
  on public.portfolio_content;

create policy "Portfolio admins can update content"
  on public.portfolio_content
  for update
  to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));

drop policy if exists "Portfolio admins can delete content"
  on public.portfolio_content;

create policy "Portfolio admins can delete content"
  on public.portfolio_content
  for delete
  to authenticated
  using ((select public.is_portfolio_admin()));

grant select on public.portfolio_content to anon, authenticated;
grant insert, update, delete on public.portfolio_content to authenticated;
grant select on public.portfolio_admins to authenticated;

insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Portfolio media is public"
  on storage.objects;

create policy "Portfolio media is public"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Portfolio admins can upload media"
  on storage.objects;

create policy "Portfolio admins can upload media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-media'
    and (select public.is_portfolio_admin())
  );

drop policy if exists "Portfolio admins can update media"
  on storage.objects;

create policy "Portfolio admins can update media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and (select public.is_portfolio_admin())
  )
  with check (
    bucket_id = 'portfolio-media'
    and (select public.is_portfolio_admin())
  );

drop policy if exists "Portfolio admins can delete media"
  on storage.objects;

create policy "Portfolio admins can delete media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and (select public.is_portfolio_admin())
  );
