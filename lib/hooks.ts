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
  fetchGameState,
  fetchTeams,
  launchGame,
  queryKeys,
  realtimeTables,
  resetGame,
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

// ---------- Écritures (useMutation) ----------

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
