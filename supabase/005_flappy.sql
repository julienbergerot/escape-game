-- ============================================================
--  Migration 005 — une épreuve « flappy » (mini-jeu) par équipe
--  À coller dans : Supabase Dashboard > SQL Editor > Run
--  Idempotent. Aucun changement de schéma : le flappy est auto-validé
--  (score > cible), le score est stocké dans attempts.answers.
--
--  L'oiseau utilise public/faker.svg par défaut (remplace ce fichier par
--  la tête de Faker en SVG), ou une URL via config.birdUrl.
-- ============================================================

insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select
  t.id,
  'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'flappy',
  v.title, 'Dépasse 15 points pour valider.', v.reward, '{"target":15}'::jsonb
from (values
  ('corbeau', 'Le vol de Faker',      'Fragment obtenu : le chiffre 6.'),
  ('cendre',  'Faker prend son envol', 'Fragment obtenu : la lettre O.'),
  ('brume',   'Envol dans la brume',   'Fragment obtenu : la lettre N.')
) as v(slug, title, reward)
join teams t on t.slug = v.slug
where not exists (
  select 1 from challenges c where c.team_id = t.id and c.type = 'flappy'
);
