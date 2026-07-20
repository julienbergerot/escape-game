import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const hasEnv = Boolean(url && anonKey);

/**
 * Client Supabase partagé (côté navigateur).
 * `null` si l'env n'est pas configuré OU mal renseigné (ex. URL invalide) —
 * les pages affichent alors une bannière de configuration au lieu de crasher.
 */
function makeClient() {
  if (!hasEnv) return null;
  try {
    return createClient(url as string, anonKey as string);
  } catch (err) {
    console.error(
      "Client Supabase invalide (vérifie NEXT_PUBLIC_SUPABASE_URL) :",
      err,
    );
    return null;
  }
}

export const supabase = makeClient();

/** True quand le client Supabase est prêt à l'emploi. */
export const isSupabaseConfigured = supabase !== null;

/** Petit helper pour garantir un client non-null dans les fetchers. */
export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      "Supabase n'est pas configuré : copie .env.example en .env.local et renseigne les clés.",
    );
  }
  return supabase;
}
