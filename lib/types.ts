export type GameStatus = "idle" | "launched" | "finished";
export type GamePhase = "intro" | "independent" | "final";

export interface GameState {
  id: number;
  status: GameStatus;
  current_phase: GamePhase;
  started_at: string | null;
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
