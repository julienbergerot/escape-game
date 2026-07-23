# Base de données — ordre d'exécution

Colle chaque fichier dans **Supabase Dashboard → SQL Editor → Run**, dans cet ordre.

## 1. Création (une seule fois)

| Fichier | Rôle |
|---|---|
| `../schema.sql` | **Création uniquement** : tables, buckets Storage (`blind-test`, `submissions`), droits (pas de RLS), Realtime. Aucune donnée de jeu. |

## 2. Population (le contenu du jeu)

| Fichier | Rôle |
|---|---|
| `00_reset.sql` | *(optionnel)* Vide le **contenu** (épreuves, segments finaux, tentatives) pour re-seed proprement. Ne supprime ni les tables ni les équipes. |
| `01_teams.sql` | Les 3 équipes + leurs codes d'accès (cachés physiquement). |
| `02_parcours.sql` | Les parcours des 3 équipes (phase `independent`). |
| `03_final.sql` | La phase finale commune (segments projetés sur `/board`). |

> Séparation volontaire : **création de tables** (`schema.sql`) ≠ **population**
> (`seed/`). On ne re-crée jamais les tables pour changer du contenu.

## Ordre tournant des sections

Le contenu des 3 sections est écrit **une seule fois** dans `02_parcours.sql`
(CTE `sections_content`), puis distribué aux équipes avec un ordre tournant
(CTE `team_rotation`) pour qu'elles ne se croisent pas :

| Équipe | Slug | Ordre des sections |
|---|---|---|
| 1 | `brume` | 1 → 2 → 3 |
| 2 | `cendre` | 2 → 3 → 1 |
| 3 | `corbeau` | 3 → 1 → 2 |

Sections : **1** = Chambre (Arcane) · **2** = Jardin (Olivier) · **3** = Cuisine (Jérémy).

## Énigme finale « pastèque »

Il y a **4 phrases**, toutes des devinettes désignant la pastèque. **Une phrase
par équipe** : chaque équipe reconstitue SA phrase à partir de ses **3 fins de
section** (mots donnés en vrac), et la **4ᵉ phrase** est révélée à la finale
(segment `reveal` de `03_final.sql`). Les équipes réunies mettent leurs phrases
en commun pour deviner le fruit.

| Équipe | Phrase |
|---|---|
| 1 `brume` | On me choisit sans jamais voir ce que l'on espère trouver. |
| 2 `cendre` | Ce que je renferme est plus nombreux que ce que l'on emporte. |
| 3 `corbeau` | Ma première blessure marque le commencement de ma raison d'être. |
| Finale | Je ne prends tout mon sens que lorsque le soleil devient une excuse. |

⚠️ Les mots ne suivent **pas** la rotation des énigmes (ils dépendent de
l'équipe, pas de la section) : ils vivent dans la CTE `team_fragments` de
`02_parcours.sql`. Ajuste les découpages là, et la 4ᵉ phrase dans `03_final.sql`
(segment 4).

## À compléter avant le jour J

- **Bucket `blind-test`** : uploader les audios (`love-lion`, `boom-vengaboys`,
  `o-toulouse-nougaro`, `disney-*`, `jeremy-*`, `cdm-1..5`) + les vidéos du quiz final.
- **Quiz final** (`03_final.sql`) : questions/réponses des paires vidéo.
- **Réponses de finale** : blind test → `billard`.
