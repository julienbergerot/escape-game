import { requireSupabase } from "./supabase";
import {
  EMPTY_FINAL_STATE,
  type Attempt,
  type Challenge,
  type ChallengeConfig,
  type ChallengeType,
  type FinalSegment,
  type FinalState,
  type GamePhase,
  type GameState,
  type Team,
} from "./types";

/** Clés de cache TanStack Query, centralisées. */
export const queryKeys = {
  gameState: ["game_state"] as const,
  teams: ["teams"] as const,
  challenges: (teamId?: string) => ["challenges", teamId] as const,
  attempts: (teamId?: string) => ["attempts", teamId] as const,
  allChallenges: ["challenges", "all"] as const,
  allAttempts: ["attempts", "all"] as const,
  finalSegments: ["final_segments"] as const,
};

/** Toutes les tables écoutées en Realtime -> clé de cache à invalider. */
export const realtimeTables: { table: string; key: readonly unknown[] }[] = [
  { table: "game_state", key: queryKeys.gameState },
  { table: "teams", key: queryKeys.teams },
  { table: "access_codes", key: queryKeys.teams },
  { table: "challenges", key: ["challenges"] },
  { table: "attempts", key: ["attempts"] },
  { table: "final_segments", key: queryKeys.finalSegments },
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
  const row = data as GameState;
  // final_state peut être {} (défaut SQL) : on complète les champs manquants.
  return { ...row, final_state: { ...EMPTY_FINAL_STATE, ...(row.final_state ?? {}) } };
}

export async function fetchFinalSegments(): Promise<FinalSegment[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("final_segments")
    .select("*")
    .order("ord");
  if (error) throw error;
  return (data ?? []) as FinalSegment[];
}

/** Bascule la phase de jeu (intro | independent | final). */
export async function setPhase(phase: GamePhase): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase
    .from("game_state")
    .update({ current_phase: phase })
    .eq("id", 1);
  if (error) throw error;
}

/** Écrit l'état de pilotage du finale (diffusé en Realtime sur /board). */
export async function updateFinalState(state: FinalState): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase
    .from("game_state")
    .update({ final_state: state })
    .eq("id", 1);
  if (error) throw error;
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

export async function fetchChallenges(teamId: string): Promise<Challenge[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("challenges")
    .select("*")
    .eq("team_id", teamId)
    .order("ord");
  if (error) throw error;
  return (data ?? []) as Challenge[];
}

export async function fetchAttempts(teamId: string): Promise<Attempt[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("attempts")
    .select("*")
    .eq("team_id", teamId)
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as Attempt[];
}

/** Toutes les épreuves, toutes équipes (pour /board et /admin). */
export async function fetchAllChallenges(): Promise<Challenge[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("challenges")
    .select("*")
    .order("team_id")
    .order("ord");
  if (error) throw error;
  return (data ?? []) as Challenge[];
}

/** Toutes les tentatives, toutes équipes (pour /board et /admin). */
export async function fetchAllAttempts(): Promise<Attempt[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("attempts")
    .select("*")
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as Attempt[];
}

export interface SubmitAttemptInput {
  teamId: string;
  challengeId: string;
  answers: Record<string, string>;
  isCorrect: boolean;
  attemptNumber: number;
}

// ---------- CRUD épreuves (admin) ----------

export interface ChallengeInput {
  team_id: string | null;
  phase: string;
  ord: number;
  type: ChallengeType;
  title: string;
  intro: string | null;
  reward: string | null;
  config: ChallengeConfig;
  max_attempts: number | null;
}

export async function createChallenge(input: ChallengeInput): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from("challenges").insert(input);
  if (error) throw error;
}

export async function updateChallenge(
  id: string,
  input: ChallengeInput,
): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from("challenges").update(input).eq("id", id);
  if (error) throw error;
}

export async function deleteChallenge(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from("challenges").delete().eq("id", id);
  if (error) throw error;
}

/** Enregistre une tentative (réussie ou non). */
export async function submitAttempt(input: SubmitAttemptInput): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from("attempts").insert({
    team_id: input.teamId,
    challenge_id: input.challengeId,
    answers: input.answers,
    is_correct: input.isCorrect,
    attempt_number: input.attemptNumber,
  });
  if (error) throw error;
}

// ---------- Épreuves à validation manuelle (type "preuve") ----------

const SUBMISSIONS_BUCKET = "submissions";

export interface SubmitMediaInput {
  teamId: string;
  challengeId: string;
  file: File;
  mediaType: "image" | "video";
  attemptNumber: number;
}

/** Uploade le média puis crée une tentative en attente de validation. */
export async function submitMedia(input: SubmitMediaInput): Promise<void> {
  const supabase = requireSupabase();
  const ext = input.file.name.split(".").pop() || "bin";
  const path = `${input.teamId}/${input.challengeId}/${crypto.randomUUID()}.${ext}`;

  const { error: upErr } = await supabase.storage
    .from(SUBMISSIONS_BUCKET)
    .upload(path, input.file, { upsert: false });
  if (upErr) throw upErr;

  const { data } = supabase.storage.from(SUBMISSIONS_BUCKET).getPublicUrl(path);

  const { error } = await supabase.from("attempts").insert({
    team_id: input.teamId,
    challenge_id: input.challengeId,
    answers: {},
    is_correct: false,
    attempt_number: input.attemptNumber,
    status: "pending",
    media_url: data.publicUrl,
    media_type: input.mediaType,
  });
  if (error) throw error;
}

export interface ReviewInput {
  id: string;
  approve: boolean;
  message?: string;
}

/** L'organisateur valide ou refuse une preuve. */
export async function reviewSubmission(input: ReviewInput): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase
    .from("attempts")
    .update({
      status: input.approve ? "approved" : "rejected",
      is_correct: input.approve,
      review_message: input.approve
        ? null
        : input.message?.trim() || "Réessayez.",
    })
    .eq("id", input.id);
  if (error) throw error;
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
