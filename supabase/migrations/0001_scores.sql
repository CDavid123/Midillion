-- The daily ranking. One row per device per day; nobody reads or writes the table directly, only through submit_score.
-- `device` is a random id made in the browser. No names, no emails, no typed answers.

create table if not exists public.scores (
  day int not null,
  device uuid not null,
  distance int not null,
  score int not null,
  created_at timestamptz not null default now(),
  primary key (day, device)
);
alter table public.scores enable row level security;
revoke all on public.scores from anon, authenticated;

-- Stores the first score a device sends for a day and returns where it stands among that day's players.
create or replace function public.submit_score(p_day int, p_device uuid, p_distance int, p_score int)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  today int := ((now() at time zone 'utc')::date - date '2026-11-16');
  mine int;
  players int;
  beaten int;
  buckets int[];
begin
  -- A player's local date can be one day either side of the UTC date. Day 1 is 2026-11-17.
  if p_day < 1 or p_day < today - 1 or p_day > greatest(today, 0) + 1 then
    raise exception 'bad day';
  end if;
  if p_score < 0 or p_score > 700 or p_distance <> p_score * 10 then
    raise exception 'bad score';
  end if;

  insert into scores (day, device, distance, score) values (p_day, p_device, p_distance, p_score)
  on conflict (day, device) do nothing;

  select distance into mine from scores where day = p_day and device = p_device;
  select count(*), count(*) filter (where distance < mine) into players, beaten from scores where day = p_day;
  select array_agg(n order by b) into buckets from (
    select b, (select count(*) from scores where day = p_day and least(6, distance / 1000) = b)::int as n
    from generate_series(0, 6) as b
  ) t;

  return json_build_object('players', players, 'beaten', beaten, 'distance', mine, 'buckets', buckets);
end;
$$;

revoke all on function public.submit_score(int, uuid, int, int) from public;
grant execute on function public.submit_score(int, uuid, int, int) to anon, authenticated;
