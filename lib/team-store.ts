"use client";

import { useSyncExternalStore } from "react";
import type { StoredTeam } from "./types";

const KEY = "escape-game:team";

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (typeof window !== "undefined") window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    if (typeof window !== "undefined") window.removeEventListener("storage", cb);
  };
}

// Cache pour garantir une référence stable entre deux lectures identiques
// (sinon useSyncExternalStore boucle à l'infini).
let cachedRaw: string | null = null;
let cachedVal: StoredTeam | null = null;

function getSnapshot(): StoredTeam | null {
  const raw =
    typeof window === "undefined" ? null : window.localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedVal = raw ? (JSON.parse(raw) as StoredTeam) : null;
    } catch {
      cachedVal = null;
    }
  }
  return cachedVal;
}

function getServerSnapshot(): StoredTeam | null {
  return null;
}

/**
 * Lit l'équipe stockée localement, sans useEffect ni mismatch d'hydratation
 * (React utilise le snapshot serveur = null au premier rendu).
 */
export function useStoredTeam(): StoredTeam | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setStoredTeam(team: StoredTeam) {
  window.localStorage.setItem(KEY, JSON.stringify(team));
  emit();
}

export function clearStoredTeam() {
  window.localStorage.removeItem(KEY);
  emit();
}
