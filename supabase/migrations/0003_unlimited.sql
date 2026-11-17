-- Unlimited: one row per player who bought it. Only the polar-webhook Edge Function (service role) writes here; a
-- signed-in player can read only their own row. delete_me removes a player with their scores and purchase record.

create table if not exists public.entitlements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'unlimited',
  polar_order_id text not null unique,
  created_at timestamptz not null default now()
);
alter table public.entitlements enable row level security;
revoke all on public.entitlements from anon, authenticated;
grant select on public.entitlements to authenticated;
drop policy if exists "read own entitlement" on public.entitlements;
create policy "read own entitlement" on public.entitlements for select to authenticated using (user_id = auth.uid());

create or replace function public.delete_me()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from scores where device = auth.uid();
  delete from auth.users where id = auth.uid(); -- the entitlement goes with it (on delete cascade)
end;
$$;

revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
