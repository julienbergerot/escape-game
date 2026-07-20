import { requireSupabase } from "./supabase";
import type { GameState, Team } from "./types";

/** Clés de cache TanStack Query, centralisées. */
export const queryKeys = {
  gameState: ["game_state"] as const,
  teams: ["teams"] as const,
};

/** Toutes les tables écoutées en Realtime -> clé de cache à invalider. */
export const realtimeTables: { table: string; key: readonly unknown[] }[] = [
  { table: "game_state", key: queryKeys.gameState },
  { table: "teams", key: queryKeys.teams },
  { table: "access_codes", key: queryKeys.teams },
];

// ---------- Lectures ----------

export async function fetchGameState(): Promise<GameState> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("game_state")
    .select("*")
    .eq("id", 1)
    .single();
  if (error) throw error;
  return data as GameState;
}

export async function fetchTeams(): Promise<Team[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .order("slug");
  if (error) throw error;
  return (data ?? []) as Team[];
}

// ---------- Écritures ----------

export interface ClaimResult {
  id: string;
  slug: string;
  name: string;
  color: string;
  code: string;
}

/**
 * Valide un code d'accès : rattache le joueur à une équipe et marque
 * cette équipe comme connectée.
 */
export async function claimCode(rawCode: string): Promise<ClaimResult> {
  const supabase = requireSupabase();
  const code = rawCode.trim().toUpperCase();

  const { data: codeRow, error } = await supabase
    .from("access_codes")
    .select("id, code, team_id, teams(id, slug, name, color)")
    .eq("code", code)
    .maybeSingle();

  if (error) throw error;
  if (!codeRow) throw new Error("Code inconnu. Cherche encore…");

  // `teams` peut être renvoyé en objet ou en tableau selon l'inférence.
  const team = (
    Array.isArray(codeRow.teams) ? codeRow.teams[0] : codeRow.teams
  ) as Team;

  const now = new Date().toISOString();
  await supabase
    .from("access_codes")
    .update({ claimed_at: now })
    .eq("id", codeRow.id);
  await supabase
    .from("teams")
    .update({ connected: true, connected_at: now })
    .eq("id", team.id);

  return {
    id: team.id,
    slug: team.slug,
    name: team.name,
    color: team.color,
    code,
  };
}

/** Lance la partie (vue organisateur). */
export async function launchGame(): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase
    .from("game_state")
    .update({ status: "launched", started_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) throw error;
}

/** Remet la partie à zéro : statut idle, équipes déconnectées, codes libérés. */
export async function resetGame(): Promise<void> {
  const supabase = requireSupabase();
  await supabase
    .from("game_state")
    .update({ status: "idle", current_phase: "intro", started_at: null })
    .eq("id", 1);
  await supabase
    .from("teams")
    .update({ connected: false, connected_at: null })
    .not("slug", "is", null);
  await supabase
    .from("access_codes")
    .update({ claimed_at: null })
    .not("code", "is", null);
}
