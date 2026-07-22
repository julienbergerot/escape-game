"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase, isSupabaseConfigured } from "./supabase";
import {
  claimCode,
  createChallenge,
  deleteChallenge,
  fetchAllAttempts,
  fetchAllChallenges,
  fetchAttempts,
  fetchChallenges,
  fetchFinalSegments,
  fetchGameState,
  fetchTeams,
  launchGame,
  queryKeys,
  realtimeTables,
  resetGame,
  reviewSubmission,
  setPhase,
  submitAttempt,
  submitMedia,
  updateChallenge,
  updateFinalState,
  type ChallengeInput,
} from "./queries";

// ---------- Lectures (useQuery, jamais de useEffect+fetch) ----------

export function useGameState() {
  return useQuery({
    queryKey: queryKeys.gameState,
    queryFn: fetchGameState,
    enabled: isSupabaseConfigured,
    staleTime: Infinity, // les mises à jour arrivent par le Realtime
  });
}

export function useTeams() {
  return useQuery({
    queryKey: queryKeys.teams,
    queryFn: fetchTeams,
    enabled: isSupabaseConfigured,
    staleTime: Infinity,
  });
}

export function useChallenges(teamId?: string) {
  return useQuery({
    queryKey: queryKeys.challenges(teamId),
    queryFn: () => fetchChallenges(teamId as string),
    enabled: isSupabaseConfigured && Boolean(teamId),
    staleTime: Infinity,
  });
}

export function useAttempts(teamId?: string) {
  return useQuery({
    queryKey: queryKeys.attempts(teamId),
    queryFn: () => fetchAttempts(teamId as string),
    enabled: isSupabaseConfigured && Boolean(teamId),
    staleTime: Infinity,
  });
}

export function useAllChallenges() {
  return useQuery({
    queryKey: queryKeys.allChallenges,
    queryFn: fetchAllChallenges,
    enabled: isSupabaseConfigured,
    staleTime: Infinity,
  });
}

export function useAllAttempts() {
  return useQuery({
    queryKey: queryKeys.allAttempts,
    queryFn: fetchAllAttempts,
    enabled: isSupabaseConfigured,
    staleTime: Infinity,
  });
}

export function useFinalSegments() {
  return useQuery({
    queryKey: queryKeys.finalSegments,
    queryFn: fetchFinalSegments,
    enabled: isSupabaseConfigured,
    staleTime: Infinity,
  });
}

// ---------- Écritures (useMutation) ----------

/**
 * Enregistre une tentative. N'invalide RIEN automatiquement : c'est le
 * composant qui décide quand rafraîchir (pour garder l'écran de récompense
 * affiché avant de passer à l'épreuve suivante).
 */
export function useSubmitAttempt() {
  return useMutation({ mutationFn: submitAttempt });
}

/** Envoi d'une preuve (upload + tentative en attente). Invalide au succès. */
export function useSubmitMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: submitMedia,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attempts"] }),
  });
}

/** Validation/refus d'une preuve par l'organisateur. */
export function useReviewSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reviewSubmission,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attempts"] }),
  });
}

// ---------- CRUD épreuves (admin) ----------

export function useCreateChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createChallenge,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["challenges"] }),
  });
}

export function useUpdateChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ChallengeInput }) =>
      updateChallenge(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["challenges"] }),
  });
}

export function useDeleteChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteChallenge,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["challenges"] }),
  });
}

export function useClaimCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: claimCode,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teams }),
  });
}

export function useLaunchGame() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: launchGame,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.gameState }),
  });
}

export function useResetGame() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: resetGame,
    onSuccess: () => qc.invalidateQueries(),
  });
}

/** Bascule la phase (intro | independent | final). */
export function useSetPhase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: setPhase,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.gameState }),
  });
}

/** Met à jour l'état de pilotage du finale. */
export function useUpdateFinalState() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateFinalState,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.gameState }),
  });
}

// ---------- Realtime ----------

/**
 * Unique `useEffect` du projet : il gère le CYCLE DE VIE d'un canal Realtime
 * Supabase (souscription au montage, désabonnement au démontage). Il ne
 * "fetch" aucune donnée — il se contente d'invalider les caches TanStack Query
 * quand Postgres change, et laisse les `useQuery` re-lire.
 *
 * À appeler une fois dans les pages qui doivent réagir en temps réel
 * (board, admin).
 */
export function useRealtimeSync() {
  const qc = useQueryClient();

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    const channel = client.channel("escape-game-sync");
    for (const { table, key } of realtimeTables) {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => qc.invalidateQueries({ queryKey: key }),
      );
    }
    channel.subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [qc]);
}
