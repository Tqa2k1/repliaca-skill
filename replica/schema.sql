-- Original real-time translation app. Postgres (Supabase). RLS on every user table.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  ui_lang text not null default 'vi',
  default_lang_a text not null default 'vi',
  default_lang_b text not null default 'en',
  plan text not null default 'free' check (plan in ('free','pro')),
  monthly_seconds_cap int not null default 36000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table scenarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade, -- null = built-in preset
  name text not null,
  keywords text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on scenarios (user_id);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null default '',
  mode text not null check (mode in ('two_way','one_way','transcribe')),
  lang_a text not null,
  lang_b text,
  scenario_id uuid references scenarios(id) on delete set null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  seconds int not null default 0 check (seconds >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint two_langs check (mode = 'transcribe' or lang_b is not null)
);
create index on sessions (user_id, started_at desc);
create index on sessions (scenario_id);

create table segments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  seq int not null,
  speaker text not null default 'S1',
  start_ms int not null,
  end_ms int,
  lang_src text not null,
  text_src text not null,
  lang_tgt text,
  text_tgt text,
  created_at timestamptz not null default now(),
  unique (session_id, seq)               -- idempotent retries
);
create index on segments (user_id);

create table glossary_terms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  term text not null,
  translation text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, term)
);
create index on glossary_terms (user_id);

create table commands (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade, -- null = built-in
  name text not null,
  prompt text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on commands (user_id);

create table summaries (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  command_id uuid references commands(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);
create index on summaries (session_id);
create index on summaries (user_id);
create index on summaries (command_id);

create table usage_periods (
  user_id uuid not null references profiles(id) on delete cascade,
  period date not null,                  -- first day of month, UTC
  seconds int not null default 0,
  primary key (user_id, period)
);

-- 50-term glossary cap enforced in the database
create function enforce_glossary_cap() returns trigger language plpgsql as $$
begin
  if (select count(*) from glossary_terms where user_id = new.user_id) >= 50 then
    raise exception 'glossary limit (50) reached';
  end if;
  return new;
end $$;
create trigger glossary_cap before insert on glossary_terms
  for each row execute function enforce_glossary_cap();

-- Row level security: owner-only (built-in rows with null user_id are read-only)
alter table profiles enable row level security;
alter table scenarios enable row level security;
alter table sessions enable row level security;
alter table segments enable row level security;
alter table glossary_terms enable row level security;
alter table commands enable row level security;
alter table summaries enable row level security;
alter table usage_periods enable row level security;

create policy own_profile on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy own_sessions on sessions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_segments on segments for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_glossary on glossary_terms for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_summaries on summaries for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read_scenarios on scenarios for select using (user_id is null or user_id = auth.uid());
create policy write_scenarios on scenarios for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read_commands on commands for select using (user_id is null or user_id = auth.uid());
create policy write_commands on commands for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read_usage on usage_periods for select using (user_id = auth.uid());  -- writes by server (service role) only
