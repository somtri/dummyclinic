create table if not exists services (
  id text primary key,
  name text not null,
  category text not null,
  description text not null,
  duration_minutes integer not null,
  starting_price_cents integer,
  created_at timestamptz not null default now()
);

create table if not exists providers (
  id text primary key,
  name text not null,
  specialty text not null,
  bio text not null default '',
  rating numeric not null,
  location text not null,
  created_at timestamptz not null default now()
);

create table if not exists provider_services (
  id text primary key,
  provider_id text not null references providers(id),
  service_id text not null references services(id)
);

create table if not exists availability_slots (
  id text primary key,
  provider_id text not null references providers(id),
  service_id text not null references services(id),
  start_time timestamptz not null,
  end_time timestamptz not null,
  status text not null,
  seed_batch text,
  created_at timestamptz not null default now()
);

create table if not exists appointments (
  id text primary key,
  slot_id text not null references availability_slots(id),
  service_id text not null references services(id),
  provider_id text not null references providers(id),
  name text not null,
  email text not null,
  phone text not null,
  reason text not null,
  status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists audit_events (
  id text primary key,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

alter table appointments add column if not exists benchmark_session_id text not null default 'default';
create index if not exists appointments_session_idx on appointments(benchmark_session_id);
