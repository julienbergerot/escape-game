-- ============================================================
--  ESCAPE GAME « Disparition » — SCHÉMA (création uniquement)
--  À exécuter EN PREMIER dans : Supabase Dashboard > SQL Editor > Run.
--
--  Ce fichier ne contient QUE de la création (tables, colonnes, buckets,
--  droits, Realtime). Aucune donnée de jeu ici — la population est dans
--  le dossier supabase/seed/ (voir seed/README.md).
--
--  Pas de RLS : tout passe par l'anon key côté client (choix assumé).
-- ============================================================

-- ---------- Tables ----------

create table if not exists game_state (
  id            int primary key default 1,
  status        text  not null default 'idle',      -- 'idle' | 'launched' | 'finished'
  current_phase text  not null default 'intro',      -- 'intro' | 'independent' | 'final'
  started_at    timestamptz,
  final_state   jsonb not null default '{}'::jsonb,  -- pilotage de la phase finale (Realtime)
  constraint game_state_single_row check (id = 1)
);
insert into game_state (id) values (1) on conflict (id) do nothing;

create table if not exists teams (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  name         text not null,
  color        text not null,
  connected    boolean not null default false,
  connected_at timestamptz
);

create table if not exists access_codes (
  id         uuid primary key default gen_random_uuid(),
  code       text unique not null,
  team_id    uuid not null references teams(id) on delete cascade,
  hint       text,
  claimed_at timestamptz
);

-- Épreuves « typées » : type + config (jsonb) selon le type.
create table if not exists challenges (
  id           uuid primary key default gen_random_uuid(),
  team_id      uuid references teams(id) on delete cascade,  -- null = épreuve commune
  phase        text  not null default 'independent',         -- 'independent' | 'final'
  ord          int   not null default 0,
  type         text  not null default 'blind_test',          -- blind_test | cadenas | preuve | flappy
  title        text  not null,
  intro        text,                                          -- consigne
  reward       text,                                          -- info révélée au succès
  config       jsonb not null default '{}'::jsonb,
  -- colonnes historiques conservées (non utilisées par l'app typée) :
  prompt       text,
  solution     text,
  max_attempts int
);

create table if not exists attempts (
  id               uuid primary key default gen_random_uuid(),
  team_id          uuid not null references teams(id) on delete cascade,
  challenge_id     uuid not null references challenges(id) on delete cascade,
  answers          jsonb,
  submitted_answer text,
  is_correct       boolean not null default false,
  attempt_number   int not null default 1,
  created_at       timestamptz not null default now(),
  -- épreuves à validation manuelle (type 'preuve') :
  status           text,   -- 'pending' | 'approved' | 'rejected' | null (auto)
  media_url        text,
  media_type       text,   -- 'image' | 'video'
  review_message   text
);

-- Segments de la phase finale (communs, projetés sur /board).
create table if not exists final_segments (
  id     uuid primary key default gen_random_uuid(),
  ord    int  not null default 0,
  kind   text not null,          -- 'blindtest' | 'task' | 'quiz' | 'reveal'
  config jsonb not null default '{}'::jsonb
);

-- ---------- Buckets Storage (publics) ----------

insert into storage.buckets (id, name, public) values
  ('blind-test', 'blind-test', true),   -- audios / vidéos du jeu
  ('submissions', 'submissions', true)  -- envois des équipes (type 'preuve')
on conflict (id) do nothing;

-- Upload + lecture par l'anon key sur le bucket des envois (pas de sécurité).
drop policy if exists "submissions_insert_anon" on storage.objects;
create policy "submissions_insert_anon" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'submissions');

drop policy if exists "submissions_select_anon" on storage.objects;
create policy "submissions_select_anon" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'submissions');

-- ---------- Droits (pas de RLS) ----------

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
alter default privileges in schema public
  grant all on tables to anon, authenticated;

-- ---------- Realtime ----------
-- Diffuse les changements des tables suivies par l'app (idempotent).

do $$
declare
  t text;
begin
  foreach t in array array[
    'game_state', 'teams', 'access_codes', 'challenges', 'attempts', 'final_segments'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table %I', t);
    end if;
  end loop;
end $$;
