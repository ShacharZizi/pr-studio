-- PR Studio — Supabase Schema
-- Run this in the Supabase SQL editor

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  contact_name text,
  contact_email text,
  contact_phone text,
  description text,
  goals text,
  status text not null default 'פעיל' check (status in ('פעיל', 'בתכנון', 'בהמתנה')),
  created_at timestamptz not null default now()
);

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  name text not null,
  type text not null,
  status text not null default 'בתכנון' check (status in ('פעיל', 'בתכנון', 'הושלם')),
  start_date date,
  end_date date,
  description text,
  media_hits integer not null default 0,
  target integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  outlet text not null,
  beat text[] not null default '{}',
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  title text not null,
  date timestamptz not null,
  duration integer,
  summary text,
  action_items text[],
  recording_url text,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (open for now — add auth policies later)
alter table clients enable row level security;
alter table campaigns enable row level security;
alter table contacts enable row level security;
alter table meetings enable row level security;

-- Allow all operations for anon key (dev mode — tighten with auth later)
create policy "allow all clients" on clients for all using (true) with check (true);
create policy "allow all campaigns" on campaigns for all using (true) with check (true);
create policy "allow all contacts" on contacts for all using (true) with check (true);
create policy "allow all meetings" on meetings for all using (true) with check (true);
