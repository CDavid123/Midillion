-- The device id now comes from Supabase sign-in (anonymous sign-in for every player), not from the browser, so a script
-- can no longer invent a new player per call: new sign-ins are rate limited per IP by Supabase Auth.
-- `scores.device` holds auth.uid().

drop function if exists public.submit_score(int, uuid, int, int);

create or replace function public.submit_score(p_day int, p_distance int, p_score int)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  today int := ((now() at time zone 'utc')::date - date '2026-11-16');
  mine int;
  players int;
  beaten int;
  buckets int[];
begin
  if me is null then
    raise exception 'not signed in';
  end if;
  -- A player's local date can be one day either side of the UTC date. Day 1 is 2026-11-17.
  if p_day < 1 or p_day < today - 1 or p_day > greatest(today, 0) + 1 then
    raise exception 'bad day';
  end if;
  if p_score < 0 or p_score > 700 or p_distance <> p_score * 10 then
    raise exception 'bad score';
  end if;

  insert into scores (day, device, distance, score) values (p_day, me, p_distance, p_score)
  on conflict (day, device) do nothing;

  select distance into mine from scores where day = p_day and device = me;
  select count(*), count(*) filter (where distance < mine) into players, beaten from scores where day = p_day;
  select array_agg(n order by b) into buckets from (
    select b, (select count(*) from scores where day = p_day and least(6, distance / 1000) = b)::int as n
    from generate_series(0, 6) as b
  ) t;

  return json_build_object('players', players, 'beaten', beaten, 'distance', mine, 'buckets', buckets);
end;
$$;

revoke all on function public.submit_score(int, int, int) from public, anon;
grant execute on function public.submit_score(int, int, int) to authenticated;
