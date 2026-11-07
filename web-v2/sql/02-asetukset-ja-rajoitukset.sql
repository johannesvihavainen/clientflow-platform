-- ClientFlow V2: single-demo-business settings and durable demo rate limiting.
-- Run ONCE in Supabase SQL Editor. Replace YOUR_OWNER_UUID with the real owner UID.
-- Does not make inquiries readable to anonymous users.

create table if not exists public.business_settings (
  id text primary key check (id = 'demo'),
  name text not null,
  tagline text not null,
  phone text not null,
  email text not null,
  street text not null,
  postal_code text not null,
  city text not null,
  brand_color text not null,
  notification_email text not null default '',
  services jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.business_settings enable row level security;
revoke all on public.business_settings from public, anon, authenticated;
grant select, update on public.business_settings to authenticated;
grant select, insert, update on public.business_settings to service_role;

create policy "Only demo owner can read settings"
on public.business_settings for select to authenticated
using ((select auth.uid()) = 'bf147b0d-ceac-44d5-b84d-6b3387efda39'::uuid);

create policy "Only demo owner can update settings"
on public.business_settings for update to authenticated
using ((select auth.uid()) = 'bf147b0d-ceac-44d5-b84d-6b3387efda39'::uuid)
with check ((select auth.uid()) = 'bf147b0d-ceac-44d5-b84d-6b3387efda39'::uuid);

insert into public.business_settings
(id, name, tagline, phone, email, street, postal_code, city, brand_color, notification_email, services)
values (
  'demo', 'Pohjolan Autopesu', 'Autosi ansaitsee parasta huolenpitoa', '040 000 0000',
  'asiakaspalvelu@example.com', 'Esimerkkikatu 12', '15110', 'Lahti', '#546778', '',
  '[{"id":"exterior","name":"Ulkopesu ja viimeistely","description":"Huolellinen käsinpesu, vanteiden puhdistus ja suojaava viimeistely.","price":95}, {"id":"interior","name":"Sisäpuhdistus","description":"Penkkien, mattojen, kojelaudan ja sisäpintojen perusteellinen puhdistus.","price":145}, {"id":"full","name":"Täyspuhdistus","description":"Auton sisä- ja ulkopintojen kattava puhdistus samassa paketissa.","price":225}]'::jsonb
) on conflict (id) do nothing;

-- Prevent public traffic from exhausting resources through rapid form submissions.
create table if not exists public.demo_rate_limits (
  fingerprint text primary key,
  window_started timestamptz not null default now(),
  request_count integer not null default 1
);
revoke all on public.demo_rate_limits from public, anon, authenticated;
revoke all on public.demo_rate_limits from service_role;
grant select, insert, update on public.demo_rate_limits to service_role;

-- SECURITY DEFINER: accessible only with the server secret key.
create or replace function public.take_demo_rate_limit(p_fingerprint text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  result_count integer;
begin
  if p_fingerprint is null or length(p_fingerprint) <> 64 then
    return false;
  end if;
  insert into public.demo_rate_limits as d (fingerprint, window_started, request_count)
  values (p_fingerprint, now(), 1)
  on conflict (fingerprint) do update set
    window_started = case
      when d.window_started < now() - interval '15 minutes' then now()
      else d.window_started
    end,
    request_count = case
      when d.window_started < now() - interval '15 minutes' then 1
      else d.request_count + 1
    end
  returning request_count into result_count;
  return result_count <= 5;
end;
$$;

revoke all on function public.take_demo_rate_limit(text) from public, anon, authenticated;
grant execute on function public.take_demo_rate_limit(text) to service_role;

-- Optional scheduled cleanup: delete rate-limit entries older than a day.
-- delete from public.demo_rate_limits where window_started < now() - interval '1 day';
