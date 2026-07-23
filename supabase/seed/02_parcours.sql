-- ============================================================
--  SEED 02 — Parcours des 3 équipes (phase « independent »)
--  À exécuter APRÈS 01_teams.sql. (Vide d'abord les challenges si tu
--  re-seed : voir 00_reset.sql.)
--
--  PRINCIPE : le contenu des 3 SECTIONS (les énigmes) est écrit UNE
--  SEULE FOIS (CTE sections_content), puis distribué aux 3 équipes avec
--  un ORDRE TOURNANT (CTE team_rotation) :
--     brume   (Équipe 1) : sections 1 → 2 → 3
--     cendre  (Équipe 2) : sections 2 → 3 → 1
--     corbeau (Équipe 3) : sections 3 → 1 → 2
--  ord = (rang_de_section - 1) * 100 + position_dans_la_section
--  (les trous d'ord n'ont pas d'importance : l'app trie par ord.)
--
--  ÉNIGME FINALE « pastèque » — mécanique par ÉQUIPE :
--    Chaque équipe reconstitue UNE phrase à partir de ses 3 fins de
--    section. Comme les mots dépendent de l'ÉQUIPE (sa phrase) et de son
--    RANG de section (1re/2e/3e finie) — et non de la section elle-même —
--    ils NE PEUVENT PAS suivre la rotation des énigmes. Ils sont donc
--    découplés dans la CTE team_fragments (équipe, rang -> morceau) puis
--    collés au message de fin de section.
--    Les 4 phrases (toutes -> PASTÈQUE) :
--      Éq.1 brume    : On me choisit sans jamais voir ce que l'on espère trouver.
--      Éq.2 cendre   : Ce que je renferme est plus nombreux que ce que l'on emporte.
--      Éq.3 corbeau  : Ma première blessure marque le commencement de ma raison d'être.
--      FINALE (tous) : Je ne prends tout mon sens que lorsque le soleil devient une excuse.
--    La 4e phrase est révélée à la phase finale (voir 03_final.sql), où
--    les équipes mettent leurs phrases en commun.
--  ⚠️ Mots à AJUSTER librement (CTE team_fragments ci-dessous).
--
--  Sections :
--   1 = Chambre (Arcane)   2 = Jardin (Olivier)   3 = Cuisine (Jérémy)
--  Prérequis médias (bucket blind-test) : love-lion / boom-vengaboys /
--  o-toulouse-nougaro / disney-ocean.mp3 / disney-homme / disney-chemin /
--  jeremy-vegedream / jeremy-2 / jeremy-3 (.mp3). Images public/ : heimer, turret.
-- ============================================================

with sections_content(section, pos, is_final, ctype, title, intro, reward, config) as (
  values

  -- ============ SECTION 1 — Chambre (Arcane) ============
  (1, 1, false, 'blind_test', $x$Transition 1$x$,
   $x$Écoutez ces morceaux. Ensemble, ils désignent un lieu. Où devez-vous aller ?$x$,
   $x$Rendez-vous dans la chambre de Morgan et Margaux.$x$,
   $x${"tracks":[{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/love-lion.mp3","label":"Morceau 1"},{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/boom-vengaboys.mp3","label":"Morceau 2"},{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/o-toulouse-nougaro.mp3","label":"Morceau 3"}],"questions":[{"key":"q1","label":"Où devez-vous aller ? Nommez le lieu et la personne.","placeholder":"...","answers":[],"requireAll":[["chambre"],["margaux","morgan","margot"]]}]}$x$),

  (1, 2, false, 'cadenas', $x$Emojis$x$, null,
   $x$Bravo, ce mot de passe devrait vous être utile.$x$,
   $x${"statement":"🌙 🌳 💡 🐞","placeholder":"Un seul mot","codes":["luciole"]}$x$),

  (1, 3, false, 'cadenas', $x$Le pendu$x$, null,
   $x$Indice obtenu : « Conseil ».$x$,
   $x${"statement":"Terminez le pendu, puis entrez le mot trouvé.","placeholder":"Le mot du pendu","codes":["conseil"]}$x$),

  (1, 4, false, 'cadenas', $x$L'anagramme$x$, null,
   $x$Bravo. Pour trouver le dernier indice, il va falloir lever les yeux et retourner en enfance.$x$,
   $x${"statement":"Anagramme à résoudre : CUYTIENRD","placeholder":"...","codes":["undercity"]}$x$),

  (1, 5, false, 'cadenas', $x$La devinette$x$, null,
   $x$Fragment de mémoire récupéré : Powder.$x$,
   $x${"statement":"Le fragment de mémoire semble provenir d'un document rédigé en anglais. Traduisez votre réponse.","placeholder":"En anglais","codes":["powder"]}$x$),

  (1, 6, false, 'cadenas', $x$Le défloutage$x$, null,
   $x$Mot de passe validé. Un dernier défi vous attend…$x$,
   $x${"statement":"Terminez le défloutage sur l'ordinateur pour révéler le mot de passe final.","placeholder":"Le mot de passe","codes":["arcane"]}$x$),

  (1, 7, true, 'flappy', $x$Le vol final$x$,
   $x$Dépassez le score pour terminer votre parcours.$x$,
   $x$Épreuve terminée ! Vous récoltez des mots de votre phrase secrète, en vrac : $x$,
   $x${"target":15,"birdUrl":"/heimer.png","pipeUrl":"/turret.png"}$x$),

  -- ============ SECTION 2 — Jardin (Olivier) ============
  (2, 1, false, 'blind_test', $x$Transition 2$x$,
   $x$Écoutez ces reprises. Quel est leur point commun ?$x$,
   $x$Allez dans le jardin et posez-vous devant le barbecue.$x$,
   $x${"tracks":[{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/disney-ocean.mp3","label":"Reprise 1"},{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/disney-homme.mp3","label":"Reprise 2"},{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/disney-chemin.mp3","label":"Reprise 3"}],"questions":[{"key":"q1","label":"Quel est le point commun de ces chansons ?","placeholder":"...","answers":["disney","walt disney"]}]}$x$),

  (2, 2, false, 'preuve', $x$La chasse au trésor$x$, null,
   $x$Bravo. Une nouvelle énigme vous attend…$x$,
   $x${"media":"video","statement":"Debout, là où l'on ne cuisine presque jamais en hiver. Notre sujet aimait passer du temps ici. Depuis cette position, après s'être retourné, il marchait jusqu'à l'endroit où il jetait ses restes de pastèque. Ici, en regardant vers le sud-ouest, il aimait se prélasser au soleil — mais il ne faudrait pas trop lever les yeux pour trouver le premier fragment de ce souvenir. Après s'être prélassé, il faisait toujours deux pompes avant de partir : faites de même, tous les deux, pour reproduire son parcours. Puis, admirant la belle maison et sans tomber dans l'eau, il faisait 20 pas vers l'avant, avant d'être bloqué. Ce blocage ne saurait vous interrompre. Une fois l'obstacle passé, il se tournait de 90 degrés vers la droite puis de 180 degrés vers la gauche. Malgré l'éblouissement du soleil, il marchait 10 pas de plus avant d'en refaire 17 vers la droite. Ici, il aimait se réfugier auprès de son plus vieil ami de la nature. Quelques minutes à discuter avec lui rappelaient que, de l'autre côté de la barrière, près du grill, pouvait commencer sa quête finale : s'asseoir sur les marches du temps qui court. Depuis ce poste d'observation, il voyait la ville s'illuminer ; mais cette lumière n'était qu'un passage vers une seconde, qui concluait ses péripéties. Réunissez les trois fragments de souvenir, résolvez l'énigme cachée, puis filmez-vous."}$x$),

  (2, 3, false, 'cadenas', $x$$x$, null,
   $x$Olivier… mais à quoi cela peut-il vous faire penser ?$x$,
   $x${"statement":"On m'a vu marquer pour les Bleus la barbe au vent, animer les aventuriers de Fort Boyard, et défendre Roland à Roncevaux. Pourtant, planté au soleil de Provence, je donne aussi un fruit et une branche de paix. Qui suis-je ?","placeholder":"...","codes":["olivier"]}$x$),

  (2, 4, true, 'preuve', $x$L'exercice$x$, null,
   $x$Bravo ! Vous récoltez des mots de votre phrase secrète, en vrac : $x$,
   $x${"media":"video","statement":"Vous avez trouvé le message ? Filmez alors votre équipe — tous les deux — en train de réaliser l'exercice sportif indiqué."}$x$),

  -- ============ SECTION 3 — Cuisine (Jérémy) ============
  (3, 1, false, 'blind_test', $x$Transition 4$x$,
   $x$Écoutez. Ces morceaux ont un point commun.$x$,
   $x$Direction la cuisine ! D'ailleurs, saviez-vous que Jérémy est devenu végé ?$x$,
   $x${"tracks":[{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/jeremy-vegedream.mp3","label":"Morceau 1"},{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/jeremy-2.mp3","label":"Morceau 2"},{"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/jeremy-3.mp3","label":"Morceau 3"}],"questions":[{"key":"q1","label":"Où aller ?","placeholder":"...","answers":["cuisine","la cuisine"]}]}$x$),

  (3, 2, false, 'cadenas', $x$Le code de la cuisine$x$, null,
   $x$Félicitations ! Jérémy cherche toujours à grimper plus haut. Bloqué sur le frigo, il veut atteindre le plafond : aidez-le à empiler jusqu'en haut.$x$,
   $x${"statement":"Trouvez le code à 3 chiffres. 1) Le nombre minimum de rayures sur le maillot de l'arbitre. 2) Le temps de redémarrage. 3) La température maximale.","placeholder":"Code à 3 chiffres","codes":["839"]}$x$),

  (3, 3, false, 'preuve', $x$L'empilement$x$, null,
   $x$Bravo ! Mais âgé et fragile, Jérémy est tombé et s'est fait les croisés… le voilà dans le coma. Dans un dernier souffle, il murmure ce message chiffré, à vous de le décoder : « P'goskxgoy buay buox putmrkx »$x$,
   $x${"media":"video","statement":"Aidez Jérémy à atteindre le plafond : empilez ce que vous pouvez jusqu'en haut, puis filmez le résultat."}$x$),

  (3, 4, false, 'cadenas', $x$Casis$x$, null,
   $x$Message déchiffré ! Jérémy vous voit déjà à l'œuvre… à vous de jouer.$x$,
   $x${"statement":"Déchiffrez le message laissé par Jérémy, puis entrez-le en entier : « P'goskxgoy buay buox putmrkx »","placeholder":"...","codes":["j'aimerais vous voir jongler","jaimerais vous voir jongler"]}$x$),

  (3, 5, true, 'preuve', $x$Le réveil$x$, null,
   $x$Il se réveille ! En guise de merci, Jérémy vous glisse des mots de votre phrase secrète : $x$,
   $x${"media":"video","statement":"Filmez-vous en train de jongler pour tirer Jérémy de son coma."}$x$)

),
team_rotation(team_slug, section, section_order) as (
  values
    ('brume',   1, 1), ('brume',   2, 2), ('brume',   3, 3),
    ('cendre',  2, 1), ('cendre',  3, 2), ('cendre',  1, 3),
    ('corbeau', 3, 1), ('corbeau', 1, 2), ('corbeau', 2, 3)
),
-- Morceaux de phrase par (équipe, rang de section finie), mots MÉLANGÉS.
-- Réunis dans l'ordre des rangs, ils reconstituent la phrase de l'équipe.
--   brume   -> On me choisit sans jamais voir ce que l'on espère trouver.
--   cendre  -> Ce que je renferme est plus nombreux que ce que l'on emporte.
--   corbeau -> Ma première blessure marque le commencement de ma raison d'être.
team_fragments(team_slug, section_order, frag) as (
  values
    ('brume',   1, $x$« sans · voir · ce · que »$x$),
    ('brume',   2, $x$« on · jamais · espère · me »$x$),
    ('brume',   3, $x$« choisit · l'on · trouver »$x$),
    ('cendre',  1, $x$« renferme · que · je · ce »$x$),
    ('cendre',  2, $x$« nombreux · plus · est · que »$x$),
    ('cendre',  3, $x$« emporte · l'on · ce · que »$x$),
    ('corbeau', 1, $x$« blessure · première · ma »$x$),
    ('corbeau', 2, $x$« commencement · le · marque »$x$),
    ('corbeau', 3, $x$« raison · de · ma · d'être »$x$)
)
insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select
  tm.id,
  'independent',
  (r.section_order - 1) * 100 + s.pos,
  s.ctype,
  s.title,
  s.intro,
  case
    when s.is_final then
      s.reward || f.frag
      || $x$. Réunis à ceux de vos autres sections, ces mots reconstituent votre phrase — gardez-les.$x$
    else s.reward
  end,
  s.config::jsonb
from sections_content s
join team_rotation r on r.section = s.section
join teams tm on tm.slug = r.team_slug
left join team_fragments f
  on s.is_final
 and f.team_slug = r.team_slug
 and f.section_order = r.section_order;
