-- ============================================================
--  Migration 002 — épreuves « typées » + blind test
--  À coller dans : Supabase Dashboard > SQL Editor > Run
--  Idempotent : peut être ré-exécuté sans casse.
-- ============================================================

-- ---------- Évolution du schéma ----------

alter table challenges add column if not exists type   text not null default 'blind_test';
alter table challenges add column if not exists intro  text;
alter table challenges add column if not exists reward text;
alter table challenges add column if not exists config jsonb not null default '{}'::jsonb;

alter table attempts add column if not exists answers jsonb;

-- Droits (pas de RLS) sur les nouvelles colonnes / tables déjà couverts par
-- le grant global de 001, mais on le refait au cas où :
grant all on all tables in schema public to anon, authenticated;

-- ---------- Bucket Storage public pour les audios ----------
insert into storage.buckets (id, name, public)
values ('blind-test', 'blind-test', true)
on conflict (id) do nothing;

-- ---------- Realtime (idempotent) ----------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'challenges'
  ) then
    alter publication supabase_realtime add table challenges;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'attempts'
  ) then
    alter publication supabase_realtime add table attempts;
  end if;
end $$;

-- ============================================================
--  Seed de démo (uniquement si aucune épreuve n'existe encore)
--  ⚠️ Les URLs pointent vers des mp3 publics de test (SoundHelix).
--     Remplace-les par tes fichiers uploadés dans le bucket Storage :
--     https://<projet>.supabase.co/storage/v1/object/public/blind-test/<fichier>.mp3
--
--  Réponses de démo (pour tester la validation) :
--    Corbeaux #1 artiste=soundhelix   |  #2 ville=bruxelles, objet=horloge
--    Cendres  #1 artiste=soundhelix   |  #2 emotion=colere
--    Brume    #1 artiste=soundhelix   |  #2 animal=corbeau
-- ============================================================

insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent', v.ord, 'blind_test', v.title, v.intro, v.reward, v.config::jsonb
from (values
  ('corbeau', 1, 'Premier signal',
   'Ouvrez grand vos oreilles. Un seul indice suffira.',
   'Fragment obtenu : le chiffre 3.',
   '{"tracks":[{"url":"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3","label":"Extrait 1"}],"questions":[{"key":"artiste","label":"Quel artiste se cache derriere cet extrait ?","placeholder":"Nom de l artiste","answers":["soundhelix"]}]}'),
  ('corbeau', 2, 'Double echo',
   'Deux reponses vous seront demandees. Il faut les deux justes.',
   'Fragment obtenu : la lettre R.',
   '{"tracks":[{"url":"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3","label":"Extrait unique"}],"questions":[{"key":"ville","label":"Quelle ville evoque ce morceau ?","answers":["bruxelles"]},{"key":"objet","label":"Quel objet a produit ce bruit ?","answers":["horloge"]}]}'),

  ('cendre', 1, 'Braises',
   'Ecoutez, puis nommez ce que vous entendez.',
   'Fragment obtenu : le chiffre 7.',
   '{"tracks":[{"url":"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3","label":"Extrait 1"}],"questions":[{"key":"artiste","label":"Quel artiste se cache derriere cet extrait ?","answers":["soundhelix"]}]}'),
  ('cendre', 2, 'Cendre chaude',
   'Une seule reponse, mais soyez precis.',
   'Fragment obtenu : la lettre A.',
   '{"tracks":[{"url":"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3","label":"Extrait 1"}],"questions":[{"key":"emotion","label":"Quelle emotion domine ce morceau ?","answers":["colere"]}]}'),

  ('brume', 1, 'Voile',
   'Le premier signe se cache dans ce son.',
   'Fragment obtenu : le chiffre 1.',
   '{"tracks":[{"url":"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3","label":"Extrait 1"}],"questions":[{"key":"artiste","label":"Quel artiste se cache derriere cet extrait ?","answers":["soundhelix"]}]}'),
  ('brume', 2, 'Brouillard',
   'Tendez l oreille dans le brouillard.',
   'Fragment obtenu : la lettre E.',
   '{"tracks":[{"url":"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3","label":"Extrait 1"}],"questions":[{"key":"animal","label":"Quel animal se devine dans ce morceau ?","answers":["corbeau"]}]}')
) as v(slug, ord, title, intro, reward, config)
join teams t on t.slug = v.slug
where (select count(*) from challenges) = 0;
