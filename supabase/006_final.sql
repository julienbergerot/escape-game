-- ============================================================
--  Phase finale — épreuves communes projetées sur /board,
--  pilotées à distance depuis /admin (Realtime).
--  À coller dans : Supabase Dashboard > SQL Editor > Run.
--
--  Modèle : la phase finale est un SCRIPT LINÉAIRE de segments
--  hétérogènes (final_segments), et sa progression (quel segment,
--  réponse révélée, index de la paire vidéo…) vit dans
--  game_state.final_state (jsonb) pour être diffusée en Realtime.
-- ============================================================

-- 1) État de pilotage du finale (une seule ligne, dans game_state).
alter table game_state
  add column if not exists final_state jsonb not null default '{}'::jsonb;

-- 2) Les segments du finale (ordonnés, communs à tous — team_id implicite = null).
create table if not exists final_segments (
  id     uuid primary key default gen_random_uuid(),
  ord    int  not null default 0,
  kind   text not null,          -- 'blindtest' | 'task' | 'quiz' | 'reveal'
  config jsonb not null default '{}'::jsonb
);

-- 3) Droits (pas de RLS) + Realtime.
grant all on final_segments to anon, authenticated;
alter publication supabase_realtime add table final_segments;
-- game_state est déjà publié (schema.sql) : final_state suivra automatiquement.

-- ============================================================
--  SEED — contenu à AJUSTER (URLs des médias, réponses, indice final).
--  Idempotent : guard par ord.
-- ============================================================

-- Segment 1 — Blind test « Coupe du monde » -> lieu = billard
insert into final_segments (ord, kind, config)
select 1, 'blindtest', '{
  "title": "Retrouvailles",
  "question": "Ces morceaux ont un point commun. Vers quel endroit doivent-ils vous mener ?",
  "answer": "billard",
  "tracks": [
    {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/cdm-1.mp3","label":"Morceau 1"},
    {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/cdm-2.mp3","label":"Morceau 2"},
    {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/cdm-3.mp3","label":"Morceau 3"},
    {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/cdm-4.mp3","label":"Morceau 4"},
    {"url":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/cdm-5.mp3","label":"Morceau 5"}
  ]
}'::jsonb
where not exists (select 1 from final_segments where ord = 1);

-- Segment 2 — Épreuve physique (organiser des papiers)
insert into final_segments (ord, kind, config)
select 2, 'task', '{
  "title": "La salle de billard",
  "statement": "Ensemble, remettez les documents dans le bon ordre. Quand tout est en place, l''organisateur passe à la suite."
}'::jsonb
where not exists (select 1 from final_segments where ord = 2);

-- Segment 3 — Mini-jeu : paires vidéo / question / réponse (série commune)
--   -> URLs des vidéos et Q/R À COMPLÉTER.
insert into final_segments (ord, kind, config)
select 3, 'quiz', '{
  "title": "Souvenirs en images",
  "pairs": [
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute 1.mov","question":"[QUESTION 1]","answer":"[RÉPONSE 1]"},
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute 2.mov","question":"[QUESTION 2]","answer":"[RÉPONSE 2]"},
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute 3.mov","question":"[QUESTION 3]","answer":"[RÉPONSE 3]"},
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute 4.mov","question":"[QUESTION 3]","answer":"[RÉPONSE 3]"},
    {"videoUrl":"https://oeuqiwkxgbktbvjhrwxf.supabase.co/storage/v1/object/public/blind-test/faute 5.mov","question":"[QUESTION 3]","answer":"[RÉPONSE 3]"}

  ]
}'::jsonb
where not exists (select 1 from final_segments where ord = 3);

-- Segment 4 — Indice final (à définir)
insert into final_segments (ord, kind, config)
select 4, 'reveal', '{
  "title": "Le dénouement",
  "text": "[INDICE FINAL À DÉFINIR]"
}'::jsonb
where not exists (select 1 from final_segments where ord = 4);
