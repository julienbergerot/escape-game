-- ============================================================
--  SEED 00 — Reset du CONTENU de jeu (optionnel)
--  À exécuter AVANT de re-seed les parcours / la finale, pour repartir
--  d'une base propre. Ne touche PAS aux tables ni aux équipes.
--
--  ⚠️ Supprime toutes les épreuves, tous les segments finaux et toutes
--     les tentatives (les attempts sont supprimées en cascade avec les
--     challenges, mais on nettoie explicitement au cas où).
-- ============================================================

delete from attempts;
delete from challenges;
delete from final_segments;

-- Remet la partie en phase « parcours » et vide le pilotage du finale.
update game_state
set current_phase = 'independent',
    final_state   = '{}'::jsonb
where id = 1;
