-- ============================================================
--  Migration 003 — une épreuve « cadenas » par équipe
--  À coller dans : Supabase Dashboard > SQL Editor > Run
--  Idempotent : n'ajoute pas de 2e cadenas si déjà présent.
--
--  Codes de démo (à remplacer par les tiens) :
--    Corbeaux = 0317   |   Cendres = 0204   |   Brume = 0742
--  (casse / accents / espaces ignorés à la validation)
-- ============================================================

insert into challenges (team_id, phase, ord, type, title, intro, reward, config)
select
  t.id,
  'independent',
  coalesce((select max(c.ord) from challenges c where c.team_id = t.id), 0) + 1,
  'cadenas',
  v.title, v.intro, v.reward, v.config::jsonb
from (values
  ('corbeau',
   'Le coffre du corbeau',
   'Un cadenas verrouille la suite. Trouvez sa combinaison.',
   'Fragment obtenu : le chiffre 9.',
   '{"statement":"Sous la lanterne eteinte, un nombre a ete grave. Quatre chiffres, dans le noir. Saisissez-les.","hint":"Regardez ce qui est ecrit sous la lanterne.","placeholder":"Code a 4 chiffres","codes":["0317"]}'),

  ('cendre',
   'Le cadenas des cendres',
   'Un code ouvre la voie.',
   'Fragment obtenu : la lettre M.',
   '{"statement":"Dans le vieux registre, une page cornee revele une suite de chiffres. Recomposez-la.","hint":"Cherchez la page cornee du registre.","placeholder":"Code a 4 chiffres","codes":["0204"]}'),

  ('brume',
   'Le verrou de brume',
   'Le brouillard cache un code.',
   'Fragment obtenu : la lettre E.',
   '{"statement":"Pres de la fenetre condamnee, des chiffres se devinent dans la buee. Notez-les.","hint":"Approchez-vous de la fenetre condamnee.","placeholder":"Code a 4 chiffres","codes":["0742"]}')
) as v(slug, title, intro, reward, config)
join teams t on t.slug = v.slug
where not exists (
  select 1 from challenges c where c.team_id = t.id and c.type = 'cadenas'
);
