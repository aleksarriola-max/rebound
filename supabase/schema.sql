-- Planned data model for REBOUND. Not wired into the prototype yet. Row-level security on every table.
create table profiles (user_id uuid primary key references auth.users, fitzpatrick_self_report text, sensitivities text[], goals jsonb, locale text);
create table clinics (id uuid primary key default gen_random_uuid(), name text not null, code text unique not null);
create table passports (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users not null,
  procedure_type text not null, procedure_date date not null, clinic_id uuid references clinics,
  clinician_instructions_raw text, clinician_overrides jsonb default '{}', share_token text unique, status text default 'active');
create table protocols (
  id uuid primary key default gen_random_uuid(), procedure_type text not null, phase text not null,
  day_start int not null, day_end int not null, guidance jsonb not null, source_note text, version int default 1);
create table shelf_items (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users not null, product_name text, brand text,
  ingredient_classes text[], status text check (status in ('use','pause','ask')), pause_until_day int, reason text);
create table checkins (
  id uuid primary key default gen_random_uuid(), passport_id uuid references passports on delete cascade, day_number int not null,
  ratings jsonb, sun_exposure text, products_used text[], photo_path text, red_flags text[], created_at timestamptz default now());
create table education_cards (id uuid primary key default gen_random_uuid(), topic text, phase text, body text, reading_level text);
create table shares (id uuid primary key default gen_random_uuid(), passport_id uuid references passports on delete cascade, recipient_type text, expires_at timestamptz, consented_at timestamptz);

alter table profiles enable row level security; alter table passports enable row level security; alter table shelf_items enable row level security;
alter table checkins enable row level security; alter table shares enable row level security;
create policy own_profile on profiles for all using (auth.uid() = user_id);
create policy own_passport on passports for all using (auth.uid() = user_id);
create policy own_shelf on shelf_items for all using (auth.uid() = user_id);
create policy own_checkins on checkins for all using (exists (select 1 from passports p where p.id = passport_id and p.user_id = auth.uid()));
create policy own_shares on shares for all using (exists (select 1 from passports p where p.id = passport_id and p.user_id = auth.uid()));
