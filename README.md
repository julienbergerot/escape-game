# Disparition — Escape Game

> Application temps réel pour animer un escape game entre amis : un écran projeté, un téléphone par joueur, trois équipes qui s'ignorent au départ.

Thème : une **disparition inquiétante**. Il faut retrouver la personne qui organisait
ces soirées et qui, ce soir, a « disparu ».

## En bref

- **Temps réel** : le board projeté, les téléphones des joueurs et l'écran de l'organisateur se synchronisent via Supabase Realtime.
- **Épreuves extensibles par type** : blind test, cadenas, preuve photo/vidéo validée par l'organisateur, mini-jeu en canvas. Ajouter un type se fait en 3 endroits.
- **Éditeur d'épreuves** dans l'interface d'administration.
- **Réponses tolérantes** : casse, accents et fautes de frappe ignorés ; chaque tentative est enregistrée pour les statistiques.
- **Code de données propre** : toutes les lectures/écritures passent par TanStack Query, sans `useEffect` pour les données.

**Stack** : Next.js 16 · TypeScript · Tailwind v4 · Supabase (Postgres, Realtime, Storage) · TanStack Query

---

## Principe

1. La **vue générale** (`/board`) est projetée : intro + QR code.
2. Chaque joueur scanne, tombe sur `/welcome`, résout une énigme qui
   l'envoie chercher un **code caché**. Le code le rattache à l'une des
   **3 équipes** (les gens ignorent au départ qu'il y a plusieurs camps).
3. Quand les 3 équipes sont connectées, le board bascule sur l'écran de jeu.
4. L'**organisateur** (`/admin`) lance la partie et suit les connexions.

## Stack

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind v4**
- **Supabase** (Postgres + **Realtime**) — sans RLS, tout via l'anon key
- **TanStack Query** pour toutes les lectures/écritures (pas de `useEffect`
  pour les données ; un seul `useEffect` isolé gère le canal Realtime)
- **pnpm**

## Mise en route

```bash
pnpm install

# 1. Configurer Supabase
cp .env.example .env.local        # puis remplir les clés

# 2. Créer les tables + données de démo (dans l'ordre)
#    Supabase Dashboard > SQL Editor (dans l'ordre) :
#      - coller supabase/schema.sql         > Run
#      - coller supabase/002_challenges.sql > Run
#      - coller supabase/003_cadenas.sql    > Run
#      - coller supabase/004_preuve.sql     > Run
#      - coller supabase/005_flappy.sql     > Run

# 3. Lancer
pnpm dev
```

### Variables d'environnement (`.env.local`)

| Variable | Où la trouver |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings > Data API > Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings > Data API > anon public |
| `NEXT_PUBLIC_APP_URL` | URL publique pour le QR code (voir ci-dessous) |

> **QR code & téléphones** : `NEXT_PUBLIC_APP_URL` doit être joignable
> depuis les téléphones. En dev, mets l'**IP locale** de ton PC
> (ex. `http://192.168.1.42:3000`), pas `localhost`. En prod, l'URL Vercel.

## Pages

| Route | Rôle |
|---|---|
| `/` | Aiguillage (dev) |
| `/board` | Vue projetée : intro + QR, suivi des équipes, écran « en cours » |
| `/welcome` | Page joueur : énigme + saisie du code → révélation de l'équipe |
| `/play` | Espace de l'équipe (épreuves à venir) |
| `/admin` | Lancer la partie, suivre les connexions |

## Codes de démo

Cachés « physiquement » dans le décor (voir `supabase/schema.sql`) :

- `OMBRE-317`, `SUAIRE-88` → Les Corbeaux
- `CENDRE-204`, `BRAISE-51` → Les Cendres
- `BRUME-742`, `ECHO-19` → La Brume

## Structure

```
app/
  board/       vue projetée
  welcome/     entrée joueur
  play/        espace équipe
  admin/       organisateur
  components/  ConfigBanner
lib/
  supabase.ts    client + garde de config
  queries.ts     fetchers + mutations (Supabase)
  hooks.ts       useQuery / useMutation + useRealtimeSync
  team-store.ts  équipe locale (useSyncExternalStore, sans useEffect)
  types.ts
supabase/schema.sql
```

## Épreuves (blind test)

Chaque épreuve porte un `type` (`blind_test` pour l'instant) et une `config`
JSON propre à ce type. Le parcours d'une équipe = ses épreuves ordonnées (`ord`).

Un blind test contient :

```jsonc
{
  "tracks":    [{ "url": "https://…/extrait.mp3", "label": "Extrait 1" }],
  "questions": [
    { "key": "artiste", "label": "Qui chante ?", "answers": ["stromae"] },
    { "key": "ville",   "label": "Quelle ville ?", "answers": ["bruxelles"] }
  ]
}
```

- **Nombre de questions libre** (1, 3, …) — tu le définis par épreuve.
- **Toutes** les questions doivent être justes → l'épreuve est résolue et la
  `reward` (l'indice) est révélée.
- Comparaison **souple** : casse/accents ignorés, tolérance aux fautes de
  frappe (`lib/answer.ts`).
- Chaque validation (juste ou fausse) crée une ligne dans `attempts`
  → base des statistiques (« réussi au 1er coup / au 4e essai »).

### Audios

Bucket **public** `blind-test` (créé par `002_challenges.sql`). Uploade tes mp3
dans Supabase Storage, puis mets l'URL publique dans `config.tracks[].url` :
`https://<projet>.supabase.co/storage/v1/object/public/blind-test/<fichier>.mp3`

Le seed de démo utilise des mp3 de test (SoundHelix) — remplace-les.

## Éditeur d'épreuves (`/admin/epreuves`)

Liste de toutes les épreuves (équipe · type · titre) + création/édition/suppression.
L'éditeur est **extensible par type** : les champs communs (équipe, phase, ordre,
titre, consigne, récompense) sont génériques, et chaque `type` branche son propre
éditeur de `config` via le registre `CHALLENGE_TYPES` dans
`app/admin/epreuves/ChallengeEditor.tsx`.

Types disponibles :
- **`blind_test`** — extraits audio + N questions (comparaison souple).
- **`cadenas`** — trouver un code (énigme optionnelle in-app ou puzzle IRL,
  indice révélable, comparaison **exacte**).
- **`preuve`** — envoyer une photo ou vidéo (choix dans la config) pour une
  tâche à réaliser. **Validation manuelle** : l'envoi crée une tentative
  `pending`, l'organisateur valide/refuse (avec message de retry) depuis la
  file « À valider » de `/admin` ; joueur et admin voient tout en **Realtime**.
  Fichiers dans le bucket Storage public **`submissions`**.
- **`flappy`** — mini-jeu Flappy Bird (canvas). **Auto-validé** si le score
  dépasse `config.target` (défaut 15). Boutons Start/Réessayer. L'oiseau utilise
  `config.birdUrl` ou `public/faker.svg` (à remplacer par la tête de Faker).
  Score stocké dans `attempts.answers`. Le moteur de jeu utilise `requestAnimationFrame`
  dans un `useEffect` (moteur, pas de données).

Ajouter un nouveau type plus tard (3 endroits) :
1. étendre `ChallengeType` (`lib/types.ts`) + ajouter une `XxxConfig` à l'union
   `ChallengeConfig`, et un `matchesXxx` si besoin (`lib/answer.ts`) ;
2. ajouter la valeur au registre `CHALLENGE_TYPES` + `emptyConfigFor` /
   `ConfigEditor` / `sanitizeConfig` (`ChallengeEditor.tsx`) et un `XxxConfigEditor` ;
3. brancher le composant de jeu dans le `switch` de `app/play/ChallengeRunner.tsx`.

## À faire ensuite

- Écran de suivi des épreuves sur `/board` (placeholder « À FAIRE »)
- Épreuves finales communes (phase `final`)
- Autres types d'épreuves (photo, énigme…) via de nouveaux `type` + `config`
- Statistiques par équipe à partir de `attempts`
