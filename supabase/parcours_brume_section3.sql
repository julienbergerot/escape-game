-- ============================================================
--  BROUILLON — Parcours BRUME, Section 3 (étapes 12 à 16) — CUISINE
--  À RELIRE. S'exécute APRÈS parcours_brume_section2.sql (ord s'enchaînent).
--
--  ⚠️ À confirmer / compléter :
--   - blind test : réponse = "cuisine" (thème Jérémy végé / Vegedream) ;
--     morceaux à uploader dans le bucket blind-test
--   - code = 839 (8 = rayures arbitre, 3 = redémarrage lave-vaisselle, 9 = Max/four)
--   - message coma = César +6 : « P'goskxgoy buay buox putmrkx » = « J'aimerais vous voir jongler »
--   - Casis = cadenas de décodage (titre = indice « 6 ») -> mot attendu : jongler
--   - message final (étape 16) : [À DÉFINIR] = transition Section 4
-- ============================================================

-- 12) Transition 4 — blind test -> pièce "cuisine"
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'blind_test', 'Transition 4',
  'Écoutez. Ces morceaux ont un point commun.',
  'Direction la cuisine ! D''ailleurs, saviez-vous que Jérémy est devenu végé ?',
  '{
    "tracks": [
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/jeremy-vegedream.mp3","label":"Morceau 1"},
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/jeremy-2.mp3","label":"Morceau 2"},
      {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/jeremy-3.mp3","label":"Morceau 3"}
    ],
    "questions": [
      {"key":"q1","label":"Point commun ?","placeholder":"...","answers":["cuisine","la cuisine"]}
    ]
  }'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Transition 4');

-- 13) Le code de la cuisine -> cadenas "839"
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas', 'Le code de la cuisine', null,
  'Félicitations ! Jérémy cherche toujours à grimper plus haut. Bloqué sur le frigo, il veut atteindre le plafond : aidez-le à empiler jusqu''en haut.',
  '{"statement":"Trouvez le code à 3 chiffres. 1) Le nombre minimum de rayures sur le maillot de l''arbitre. 2) Le temps de redémarrage. 3) La température maximale.","placeholder":"Code à 3 chiffres","codes":["839"]}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Le code de la cuisine');

-- 14) L'empilement -> vidéo (validation manuelle) ; récompense = message chiffré César +6
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'preuve', 'L''empilement', null,
  'Bravo ! Mais âgé et fragile, Jérémy est tombé et s''est fait les croisés… le voilà dans le coma. Dans un dernier souffle, il murmure ce message chiffré, à vous de le décoder : « P''goskxgoy buay buox putmrkx »',
  '{"media":"video","statement":"Aidez Jérémy à atteindre le plafond : empilez ce que vous pouvez jusqu''en haut, puis filmez le résultat."}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'L''empilement');

-- 15) Casis -> cadenas de décodage (titre = indice « 6 ») ; mot attendu : jongler
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas', 'Casis', null,
  'Message déchiffré ! Jérémy vous voit déjà à l''œuvre… à vous de jouer.',
  '{"statement":"Déchiffrez le message laissé par Jérémy, puis entrez-le en entier : « P''goskxgoy buay buox putmrkx »","placeholder":"La phrase déchiffrée","codes":["j''aimerais vous voir jongler","jaimerais vous voir jongler"]}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Casis');

-- 16) Le réveil -> vidéo du jonglage (validation manuelle) ; récompense = message final [À DÉFINIR]
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select t.id, 'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'preuve', 'Le réveil', null,
  'Il se réveille ! Jérémy vous transmet un dernier message : [À DÉFINIR — suite du parcours].',
  '{"media":"video","statement":"Filmez-vous en train de jongler pour tirer Jérémy de son coma."}'::jsonb
from teams t
where t.slug = 'brume'
  and not exists (select 1 from challenges c where c.team_id = t.id and c.title = 'Le réveil');
