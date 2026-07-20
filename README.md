# Disparition — Escape Game

Application Next.js pour animer un escape game entre amis, sur le thème
d'une **disparition inquiétante** : retrouver la personne qui organisait
ces soirées et qui, ce soir, a « disparu ».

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

# 2. Créer les tables + données de démo
#    Supabase Dashboard > SQL Editor > coller supabase/schema.sql > Run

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

## À faire ensuite

- Écran de suivi des épreuves sur `/board` (placeholder « À FAIRE »)
- Épreuves par équipe + validation auto sur `/play` (tables `challenges` /
  `attempts` déjà prêtes)
- Épreuves finales communes (phase `final`)
- Statistiques par équipe (réussites, nb d'essais) à partir de `attempts`
