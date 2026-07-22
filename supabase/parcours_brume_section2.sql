-- ============================================================
--  BROUILLON — Parcours BRUME, Section 2 (étapes 8 à 11)
--  À RELIRE. S'exécute APRÈS parcours_brume.sql (ord s'enchaînent).
--
--  ⚠️ Avant de lancer : uploader les 3 enregistrements Disney dans le bucket
--     blind-test (disney-ocean.mp3 / disney-homme.mp3 / disney-chemin.mp3).
--  Énigme Olivier : OK. Réponse blind test : « disney ».
-- ============================================================

-- 8) Transition 2 — blind test Disney -> réponse "Disney"
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'blind_test', 'Transition 2',
  'Écoutez ces reprises. Quel est leur point commun ?',
  'Allez dans le jardin et posez-vous devant le barbecue.',
  '{
    "tracks": [
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/disney-ocean.mp3","label":"Reprise 1"},
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/disney-homme.mp3","label":"Reprise 2"},
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/disney-chemin.mp3","label":"Reprise 3"}
    ],
    "questions": [
      {"key":"q1","label":"Quel est le point commun de ces chansons ?","placeholder":"Un univers…","answers":["disney","walt disney"]}
    ]
  }'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Transition 2');

-- 9) La chasse au trésor -> vidéo de la mélodie (validation manuelle)
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'preuve', 'La chasse au trésor', null,
  'Bravo. Une nouvelle énigme vous attend…',
  '{"media":"video","statement":"Debout, là où l''on ne cuisine presque jamais en hiver. Notre sujet aimait passer du temps ici. Depuis cette position, après s''être retourné, il marchait jusqu''à l''endroit où il jetait ses restes de pastèque. Ici, en regardant vers le sud-ouest, il aimait se prélasser au soleil — mais il ne faudrait pas trop lever les yeux pour trouver le premier fragment de ce souvenir. Après s''être prélassé, il faisait toujours deux pompes avant de partir : faites de même, tous les deux, pour reproduire son parcours. Puis, admirant la belle maison et sans tomber dans l''eau, il faisait 20 pas vers l''avant, avant d''être bloqué. Ce blocage ne saurait vous interrompre. Une fois l''obstacle passé, il se tournait de 90 degrés vers la droite puis de 180 degrés vers la gauche. Malgré l''éblouissement du soleil, il marchait 10 pas de plus avant d''en refaire 17 vers la droite. Ici, il aimait se réfugier auprès de son plus vieil ami de la nature. Quelques minutes à discuter avec lui rappelaient que, de l''autre côté de la barrière, près du grill, pouvait commencer sa quête finale : s''asseoir sur les marches du temps qui court. Depuis ce poste d''observation, il voyait la ville s''illuminer ; mais cette lumière n''était qu''un passage vers une seconde, qui concluait ses péripéties. Réunissez les trois fragments de souvenir, résolvez l''énigme cachée, puis filmez-vous."}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'La chasse au trésor');

-- 10) Olivier -> cadenas "olivier"
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas', '', null,
  'Olivier… mais à quoi cela peut-il vous faire penser ?',
  '{"statement":"On m''a vu marquer pour les Bleus la barbe au vent, animer les aventuriers de Fort Boyard, et défendre Roland à Roncevaux. Pourtant, planté au soleil de Provence, je donne aussi un fruit et une branche de paix. Qui suis-je ?","placeholder":"Un prénom","codes":["olivier"]}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Olivier');

-- 11) L'exercice sportif -> vidéo (validation manuelle)
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'preuve', 'L''exercice', null,
  'Bravo ! Un nouveau blind test se débloque bientôt…',
  '{"media":"video","statement":"Vous avez trouvé le message ? Filmez alors votre équipe — tous les deux — en train de réaliser l''exercice sportif indiqué."}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'L''exercice');
