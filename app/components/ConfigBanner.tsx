import { isSupabaseConfigured } from "@/lib/supabase";

/** Bannière affichée tant que Supabase n'est pas branché. */
export function ConfigBanner() {
  if (isSupabaseConfigured) return null;
  return (
    <div
      className="panel"
      style={{
        borderColor: "var(--amber)",
        padding: "0.9rem 1.2rem",
        maxWidth: 640,
        margin: "0 auto 1.5rem",
      }}
    >
      <p className="eg-kicker" style={{ color: "var(--amber)" }}>
        Configuration requise
      </p>
      <p style={{ color: "var(--ink-dim)", marginTop: 6, fontSize: "0.9rem" }}>
        Copie <code>.env.example</code> en <code>.env.local</code>, renseigne
        les clés Supabase, exécute <code>supabase/schema.sql</code>, puis
        redémarre. Le design est visible, mais les données ne se chargeront pas.
      </p>
    </div>
  );
}
