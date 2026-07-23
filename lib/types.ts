export type GameStatus = "idle" | "launched" | "finished";
export type GamePhase = "intro" | "independent" | "final";

export interface GameState {
  id: number;
  status: GameStatus;
  current_phase: GamePhase;
  started_at: string | null;
  final_state: FinalState;
}

// ---------- Phase finale (projetée sur /board, pilotée depuis /admin) ----------

/** État de pilotage du finale, diffusé en Realtime via game_state.final_state. */
export interface FinalState {
  step: number; // index (0-based) du segment courant dans final_segments ordonnés
  reveal: boolean; // réponse / indice du segment courant révélé ?
  note: string; // texte libre saisi par l'orga, affiché sur /board
  quizIndex: number; // paire courante du mini-jeu vidéo
  quizReveal: boolean; // réponse de la paire courante révélée ?
}

export const EMPTY_FINAL_STATE: FinalState = {
  step: 0,
  reveal: false,
  note: "",
  quizIndex: 0,
  quizReveal: false,
};

export type FinalSegmentKind = "blindtest" | "task" | "quiz" | "reveal" | "outro";

export interface BlindtestFinalConfig {
  title?: string;
  question: string;
  answer: string;
  tracks: BlindTestTrack[];
}

export interface TaskFinalConfig {
  title?: string;
  statement: string;
}

export interface QuizPair {
  videoUrl: string;
  question: string;
  answer: string;
}

export interface QuizFinalConfig {
  title?: string;
  pairs: QuizPair[];
}

export interface RevealFinalConfig {
  title?: string;
  text: string;
}

/** Écran de clôture, affiché en fin de finale (l'orga clique « Continuer »). */
export interface OutroFinalConfig {
  title?: string;
  text?: string; // sous-texte optionnel
  imageUrl?: string; // image de fin (ex. "/disparue-pasteque.png" dans public/)
}

export type FinalSegmentConfig =
  | BlindtestFinalConfig
  | TaskFinalConfig
  | QuizFinalConfig
  | RevealFinalConfig
  | OutroFinalConfig;

export interface FinalSegment {
  id: string;
  ord: number;
  kind: FinalSegmentKind;
  config: FinalSegmentConfig;
}

export interface Team {
  id: string;
  slug: string;
  name: string;
  color: string;
  connected: boolean;
  connected_at: string | null;
}

export interface AccessCode {
  id: string;
  code: string;
  team_id: string;
  hint: string | null;
  claimed_at: string | null;
}

/** Ce qu'on stocke dans le localStorage du joueur une fois son code entré. */
export interface StoredTeam {
  id: string;
  slug: string;
  name: string;
  color: string;
  code: string;
}

// ---------- Épreuves ----------

export type ChallengeType =
  | "blind_test"
  | "cadenas"
  | "preuve"
  | "flappy"; // extensible

export interface BlindTestTrack {
  url: string;
  label?: string;
}

export interface BlindTestQuestion {
  key: string; // identifiant stable de la question dans l'épreuve
  label: string; // intitulé affiché
  placeholder?: string;
  answers: string[]; // réponses acceptées (comparaison souple)
  /**
   * Mode « mots requis » : si présent, la réponse doit CONTENIR un élément de
   * chaque groupe (ET entre les groupes, OU à l'intérieur d'un groupe).
   * Ex. [["chambre"], ["margaux","morgan","margot"]] = doit contenir "chambre"
   * ET l'un de margaux/morgan/margot. Prioritaire sur `answers` si non vide.
   */
  requireAll?: string[][];
}

export interface BlindTestConfig {
  tracks: BlindTestTrack[];
  questions: BlindTestQuestion[];
}

export interface CadenasConfig {
  statement?: string; // texte de l'énigme (vide = énigme physique / IRL)
  hint?: string; // indice optionnel, révélable à la demande
  placeholder?: string; // placeholder du champ code
  codes: string[]; // codes acceptés (comparaison EXACTE normalisée)
}

export interface PreuveConfig {
  media: "image" | "video"; // ce qui est demandé au joueur
  statement?: string; // consigne détaillée optionnelle (sinon on utilise `intro`)
}

export interface FlappyConfig {
  target: number; // score à dépasser (strictement >), défaut 15
  birdUrl?: string; // image de l'oiseau (svg/png), défaut /heimer.png
  pipeUrl?: string; // image des obstacles (ex. tourelle) ; défaut = rectangles
}

/** Union des configs selon le type. Tagguée par `Challenge.type`. */
export type ChallengeConfig =
  | BlindTestConfig
  | CadenasConfig
  | PreuveConfig
  | FlappyConfig;

export interface Challenge {
  id: string;
  team_id: string | null; // null = épreuve commune (phase finale)
  phase: string; // 'independent' | 'final'
  ord: number; // ordre dans le parcours de l'équipe
  type: ChallengeType;
  title: string;
  intro: string | null; // consigne
  reward: string | null; // info révélée en cas de succès
  config: ChallengeConfig;
  max_attempts: number | null;
}

export type SubmissionStatus = "pending" | "approved" | "rejected";

export interface Attempt {
  id: string;
  team_id: string;
  challenge_id: string;
  answers: Record<string, string> | null;
  is_correct: boolean;
  attempt_number: number;
  created_at: string;
  // Épreuves à validation manuelle (type "preuve") :
  status: SubmissionStatus | null; // null = auto-validée (blind_test, cadenas)
  media_url: string | null;
  media_type: string | null; // "image" | "video"
  review_message: string | null; // message de l'organisateur si refusé
}
