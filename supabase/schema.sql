-- ============================================================
--  ESCAPE GAME « Disparition » — schéma Supabase
--  À coller dans : Supabase Dashboard > SQL Editor > New query > Run
--  Pas de RLS : tout passe par l'anon key côté client (choix assumé).
-- ============================================================

-- ---------- Tables ----------

create table if not exists game_state (
  id            int primary key default 1,
  status        text not null default 'idle',       -- 'idle' | 'launched' | 'finished'
  current_phase text not null default 'intro',       -- 'intro' | 'independent' | 'final'
  started_at    timestamptz,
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
  hint       text,                                   -- où le code est caché
  claimed_at timestamptz
);

-- Préparé pour la suite (épreuves + statistiques par équipe) :
create table if not exists challenges (
  id          uuid primary key default gen_random_uuid(),
  team_id     uuid references teams(id) on delete cascade,  -- null = épreuve commune
  phase       text not null default 'independent',          -- 'independent' | 'final'
  ord         int not null default 0,
  title       text not null,
  prompt      text,
  solution    text,
  max_attempts int
);

create table if not exists attempts (
  id             uuid primary key default gen_random_uuid(),
  team_id        uuid not null references teams(id) on delete cascade,
  challenge_id   uuid not null references challenges(id) on delete cascade,
  submitted_answer text,
  is_correct     boolean not null default false,
  attempt_number int not null default 1,
  created_at     timestamptz not null default now()
);

-- ---------- Seed : 3 équipes ----------

insert into teams (slug, name, color) values
  ('corbeau', 'Les Corbeaux', '#7d74c9'),
  ('cendre',  'Les Cendres',  '#d69a3c'),
  ('brume',   'La Brume',     '#4fa8a3')
on conflict (slug) do nothing;

-- ---------- Seed : codes d'accès à cacher physiquement ----------
-- (2 codes par équipe — un seul suffit à connecter l'équipe)

insert into access_codes (code, team_id, hint)
select v.code, t.id, v.hint
from (values
  ('OMBRE-317',  'corbeau', 'Sous la lanterne éteinte'),
  ('SUAIRE-88',  'corbeau', 'Derrière le miroir'),
  ('CENDRE-204', 'cendre',  'Dans les pages du vieux registre'),
  ('BRAISE-51',  'cendre',  'Au fond du tiroir verrouillé'),
  ('BRUME-742',  'brume',   'Près de la fenêtre condamnée'),
  ('ECHO-19',    'brume',   'Sous le portrait décroché')
) as v(code, slug, hint)
join teams t on t.slug = v.slug
on conflict (code) do nothing;

-- ---------- Droits (pas de RLS) ----------
-- L'anon key doit pouvoir lire/écrire ces tables.

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
alter default privileges in schema public
  grant all on tables to anon, authenticated;

-- ---------- Realtime ----------
-- Active la diffusion des changements sur les tables suivies par l'app.

alter publication supabase_realtime add table game_state;
alter publication supabase_realtime add table teams;
alter publication supabase_realtime add table access_codes;
