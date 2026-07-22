-- ============================================================
--  Migration 004 — épreuve « preuve » (photo/vidéo, validation manuelle)
--  À coller dans : Supabase Dashboard > SQL Editor > Run
--  Idempotent.
-- ============================================================

-- ---------- Colonnes de validation sur les tentatives ----------
alter table attempts add column if not exists status         text;   -- 'pending' | 'approved' | 'rejected' | null (auto)
alter table attempts add column if not exists media_url      text;
alter table attempts add column if not exists media_type     text;   -- 'image' | 'video'
alter table attempts add column if not exists review_message text;

-- ---------- Bucket Storage pour les envois ----------
insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', true)
on conflict (id) do nothing;

-- Autorise l'upload et la lecture par l'anon key (pas de sécurité, choix assumé).
drop policy if exists "submissions_insert_anon" on storage.objects;
create policy "submissions_insert_anon" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'submissions');

drop policy if exists "submissions_select_anon" on storage.objects;
create policy "submissions_select_anon" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'submissions');

-- (attempts est déjà en Realtime depuis la migration 002 → les envois et les
--  validations se propagent en direct, rien à ajouter.)

-- ============================================================
--  Seed : une épreuve « preuve » par équipe (si absente)
--  Récompenses de démo à adapter.
-- ============================================================

insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select
  t.id,
  'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'preuve',
  v.title, null, v.reward, v.config::jsonb
from (values
  ('corbeau',
   'La preuve du corbeau',
   'Fragment obtenu : le chiffre 4.',
   '{"media":"video","statement":"Filmez votre equipe en train de faire 10 pompes, tous ensemble, sans vous arreter."}'),

  ('cendre',
   'La preuve des cendres',
   'Fragment obtenu : la lettre L.',
   '{"media":"image","statement":"Trouvez le fruit cache dans la piece et photographiez-le clairement."}'),

  ('brume',
   'La preuve de brume',
   'Fragment obtenu : la lettre S.',
   '{"media":"image","statement":"Prenez une photo de votre binome imitant la pose de la personne disparue."}')
) as v(slug, title, reward, config)
join teams t on t.slug = v.slug
where not exists (
  select 1 from challenges c where c.team_id = t.id and c.type = 'preuve'
);
