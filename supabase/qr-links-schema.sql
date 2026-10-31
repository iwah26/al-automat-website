-- QR דינמי: הקוד מצביע תמיד על /qr/{slug}, היעד מתחלף כאן (31.10.26)
create table if not exists qr_links (
  slug        text primary key,
  target_url  text not null,
  scans       integer not null default 0,
  updated_at  timestamptz not null default now()
);

alter table public.qr_links enable row level security;
grant select, insert, update, delete on public.qr_links to service_role;

create or replace function qr_hit(p_slug text) returns text
language sql as $$
  update qr_links set scans = scans + 1 where slug = p_slug returning target_url;
$$;
grant execute on function qr_hit(text) to service_role;

insert into qr_links (slug, target_url) values ('kudsha', 'https://kudsha.co.il')
on conflict (slug) do nothing;
