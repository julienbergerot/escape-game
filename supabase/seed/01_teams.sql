-- ============================================================
--  SEED 01 — Équipes + codes d'accès
--  À exécuter APRÈS schema.sql.
--
--  3 équipes. Chaque code d'accès est caché physiquement ; un seul
--  suffit à connecter l'équipe (voir /welcome).
-- ============================================================

insert into teams (slug, name, color) values
  ('brume',   'La Brume',     '#4fa8a3'),  -- Équipe 1
  ('cendre',  'Les Cendres',  '#d69a3c'),  -- Équipe 2
  ('corbeau', 'Les Corbeaux', '#7d74c9')   -- Équipe 3
on conflict (slug) do nothing;

insert into access_codes (code, team_id, hint)
select v.code, t.id, v.hint
from (values
  ('BRUME-742',  'brume',   'Près de la fenêtre condamnée'),
  ('ECHO-19',    'brume',   'Sous le portrait décroché'),
  ('CENDRE-204', 'cendre',  'Dans les pages du vieux registre'),
  ('BRAISE-51',  'cendre',  'Au fond du tiroir verrouillé'),
  ('OMBRE-317',  'corbeau', 'Sous la lanterne éteinte'),
  ('SUAIRE-88',  'corbeau', 'Derrière le miroir')
) as v(code, slug, hint)
join teams t on t.slug = v.slug
on conflict (code) do nothing;
