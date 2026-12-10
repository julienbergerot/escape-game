-- ============================================================
--  SEED 03 — Phase finale (segments projetés sur /board)
--  À exécuter APRÈS schema.sql. (Vide d'abord final_segments si tu
--  re-seed : voir 00_reset.sql.)
--
--  Script linéaire piloté depuis /admin, affiché sur /board.
--  Kinds : blindtest | task | quiz | reveal.
--
--  ÉNIGME FINALE « pastèque » : le segment 'reveal' révèle la 4e phrase
--  (mots mélangés). Chaque équipe est arrivée avec SA phrase reconstituée
--  en fin de parcours (voir 02_parcours.sql) ; mises en commun, les 4
--  phrases pointent toutes vers le même fruit :
--    Éq.1 : On me choisit sans jamais voir ce que l'on espère trouver.
--    Éq.2 : Ce que je renferme est plus nombreux que ce que l'on emporte.
--    Éq.3 : Ma première blessure marque le commencement de ma raison d'être.
--    4e   : Je ne prends tout mon sens que lorsque le soleil devient une excuse.
--  -> PASTÈQUE
--
--  ⚠️ À COMPLÉTER : URLs des 5 morceaux Coupe du monde (cdm-1..5.mp3),
--     vidéos + questions/réponses du quiz, mots du fragment final.
--  ⚠️ Fichiers .mov : encoder les espaces en %20 ; .mov n'est pas lu par
--     tous les navigateurs (préférer .mp4 / projeter depuis Safari).
-- ============================================================

-- Segment 1 — Blind test « Coupe du monde » -> lieu = billard
insert into final_segments (ord, kind, config)
values (1, 'blindtest', $x${
  "title": "Retrouvailles",
  "question": "Ces morceaux ont un point commun. Vers quel endroit doivent-ils vous mener ?",
  "answer": "billard",
  "tracks": [
    {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/flower.mp3","label":"Morceau 1"},
    {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/marseillaise.mp3","label":"Morceau 2"},
    {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/shakira.mp3","label":"Morceau 3"}
  ]
}$x$::jsonb);

-- Segment 2 — Épreuve physique (organiser des papiers dans la salle de billard)
insert into final_segments (ord, kind, config)
values (2, 'task', $x${
  "title": "La salle de billard",
  "statement": "Ensemble, remettez les documents dans le bon ordre. Quand tout est en place, l'organisateur passe à la suite."
}$x$::jsonb);

-- Segment 3 — Mini-jeu : paires vidéo / question / réponse (série commune)
insert into final_segments (ord, kind, config)
values (3, 'quiz', $x${
  "title": "Souvenirs en images",
  "pairs": [
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute%201.mov","question":"Cette vidéo représente-t-elle une faute du Paraguay ?","answer":"Oui"},
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute%202.mov","question":"Donner un coup de poing au foot, est-ce autorisé ?","answer":"Oui, pour le Paraguay"},
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute%203.mov","question":"Creuser un trou comme à la plage, mais sur le stade pendant un match : est-ce légal au foot ?","answer":"Oui, pour le Paraguay"},
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute%204.mov","question":"L'Argentine a-t-elle le droit d'obstruer le passage plus que les autres équipes ?","answer":"Oui, selon la FIFA"},
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute%205.mov","question":"Même question, même réponse — mais on vous met un deuxième extrait quand même !","answer":"Oui, selon la FIFA"}
  ]
}$x$::jsonb);

-- Segment 4 — La 4e et dernière phrase de l'énigme « pastèque » (mots mélangés)
insert into final_segments (ord, kind, config)
values (4, 'reveal', $x${
  "title": "Le dénouement",
  "text": "La dernière phrase, en vrac : « soleil · que · prends · mon · lorsque · je · sens · devient · le · tout · une · ne · excuse ». Reconstituez-la, réunissez les phrases des trois équipes, et devinez ce qu'elles désignent toutes."
}$x$::jsonb);

-- Segment 5 — Écran de clôture : révèle LA solution (l'orga clique « Continuer »)
insert into final_segments (ord, kind, config)
values (5, 'outro', $x${
  "title": "PASTÈQUE",
  "text": "Vos quatre phrases ne désignaient qu'une chose : la pastèque. C'est là que la disparue s'était réfugiée. Enquête bouclée — merci d'avoir joué, et à très vite !",
  "imageUrl": "/disparue-pasteque.png"
}$x$::jsonb);
