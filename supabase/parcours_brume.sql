-- ============================================================
--  Parcours complet — équipe BRUME
--  Transition 1 (chambre Morgan/Margaux) + étapes 2 à 7.
--  À coller dans : Supabase Dashboard > SQL Editor > Run.
--
--  Les ord s'enchaînent automatiquement (1 à 7).
--  Idempotent (guard par titre). Pour une autre équipe, remplace
--  partout `t.slug = 'brume'`.
--
--  Prérequis :
--   - bucket blind-test avec les 3 mp3 (love-lion / boom-vengaboys / o-toulouse-nougaro)
--   - images public/heimer.png et public/turret.png (déjà présentes)
-- ============================================================

-- 1) Transition 1 — blind test -> "la chambre de Morgan et Margaux"
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'blind_test', 'Transition 1',
  'Écoutez ces morceaux. Ensemble, ils désignent un lieu. Où devez-vous aller ?',
  'Rendez-vous dans la chambre de Morgan et Margaux.',
  '{
    "tracks": [
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/love-lion.mp3","label":"Morceau 1"},
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/boom-vengaboys.mp3","label":"Morceau 2"},
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/o-toulouse-nougaro.mp3","label":"Morceau 3"}
    ],
    "questions": [
      {"key":"q1","label":"Où devez-vous aller ? Nommez le lieu et la personne.","placeholder":"Ex. la chambre de ...","answers":[],"requireAll":[["chambre"],["margaux","morgan","margot"]]}
    ]
  }'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Transition 1');

-- 2) Émojis -> luciole
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas', 'Emojis', null,
  'Bravo, ce mot de passe devrait vous être utile.',
  '{"statement":"🌙 🌳 💡 🐞","placeholder":"Un seul mot","codes":["luciole"]}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'La luciole');

-- 3) Pendu (sur le Mac) -> Conseil
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas', 'Le pendu', null,
  'Indice obtenu : « Conseil ».',
  '{"statement":"Terminez le pendu, puis entrez le mot trouvé.","placeholder":"Le mot du pendu","codes":["conseil"]}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Le pendu');

-- 4) Anagramme CUYTIENRD -> undercity
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas', null, null,
  'Bravo. Pour trouver le dernier indice, il va falloir lever les yeux et retourner en enfance.',
  '{"statement":"UYTIENRD","placeholder":"Le mot reconstitué","codes":["undercity"]}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id);

-- 5) Devinette papier -> Powder (traduire Poudre en anglais)
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas', 'La devinette', null,
  'Fragment de mémoire récupéré : Powder.',
  '{"statement":"Le fragment de mémoire semble provenir d’un document rédigé en anglais. Traduisez votre réponse.","placeholder":"En anglais","codes":["powder"]}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'La devinette');

-- 6) Défloutage Arcane (sur le Mac) -> Arcane
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas', 'Le défloutage', null,
  'Mot de passe validé. Un dernier défi vous attend…',
  '{"statement":"Terminez le défloutage sur l’ordinateur pour révéler le mot de passe final.","placeholder":"Le mot de passe","codes":["arcane"]}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Le défloutage');

-- 7) Flappy final — oiseau = Heimer, obstacles = turret
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'flappy', 'Le vol final', 'Dépassez le score pour terminer votre parcours.',
  'Parcours terminé ! (récompense finale à définir)',
  '{"target":15,"birdUrl":"/heimer.png","pipeUrl":"/turret.png"}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Le vol final');
