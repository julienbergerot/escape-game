"use client";

import Link from "next/link";
import { useState } from "react";
import { ConfigBanner } from "@/app/components/ConfigBanner";
import {
  useAllChallenges,
  useDeleteChallenge,
  useTeams,
} from "@/lib/hooks";
import type { Challenge } from "@/lib/types";
import { CHALLENGE_TYPES, ChallengeEditor } from "./ChallengeEditor";

type Editing = { mode: "new" } | { mode: "edit"; challenge: Challenge } | null;

const TYPE_LABEL: Record<string, string> = Object.fromEntries(
  CHALLENGE_TYPES.map((t) => [t.value, t.label]),
);

export default function EpreuvesPage() {
  const teams = useTeams();
  const challenges = useAllChallenges();
  const del = useDeleteChallenge();
  const [editing, setEditing] = useState<Editing>(null);

  const teamList = teams.data ?? [];
  const teamById = new Map(teamList.map((t) => [t.id, t]));

  const rows = [...(challenges.data ?? [])].sort((a, b) => {
    const an = a.team_id ? (teamById.get(a.team_id)?.name ?? "") : "~";
    const bn = b.team_id ? (teamById.get(b.team_id)?.name ?? "") : "~";
    return an === bn ? a.ord - b.ord : an.localeCompare(bn);
  });

  return (
    <main className="min-h-screen px-6 py-12" style={{ maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <p className="eg-kicker">Poste de commandement</p>
          <h1 className="eg-title" style={{ fontSize: "2.4rem", margin: "0.3rem 0" }}>
            Épreuves
          </h1>
        </div>
        <Link href="/admin" className="eg-btn eg-btn--ghost" style={{ fontSize: "0.72rem" }}>
          ← Organisateur
        </Link>
      </div>

      <div style={{ margin: "1.4rem 0" }}>
        <ConfigBanner />
      </div>

      {editing ? (
        <ChallengeEditor
          key={editing.mode === "edit" ? editing.challenge.id : "new"}
          challenge={editing.mode === "edit" ? editing.challenge : null}
          teams={teamList}
          onDone={() => setEditing(null)}
        />
      ) : (
        <>
          <div style={{ marginBottom: "1.2rem" }}>
            <button
              className="eg-btn eg-btn--danger"
              onClick={() => setEditing({ mode: "new" })}
            >
              + Nouvelle épreuve
            </button>
          </div>

          <section className="panel" style={{ padding: "1rem 1.2rem" }}>
            {challenges.isLoading ? (
              <p style={{ color: "var(--ink-dim)", padding: "0.8rem" }}>Chargement…</p>
            ) : rows.length === 0 ? (
              <p style={{ color: "var(--ink-dim)", padding: "0.8rem" }}>
                Aucune épreuve. Clique sur « Nouvelle épreuve ».
              </p>
            ) : (
              <div className="flex flex-col">
                {rows.map((c, i) => {
                  const team = c.team_id ? teamById.get(c.team_id) : undefined;
                  return (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.9rem",
                        padding: "0.8rem 0.4rem",
                        borderTop: i === 0 ? "none" : "1px solid var(--edge)",
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 999,
                          background: team?.color ?? "var(--ink-faint)",
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          width: 130,
                          flexShrink: 0,
                          color: "var(--ink-dim)",
                          fontSize: "0.85rem",
                        }}
                      >
                        {team?.name ?? "Commune"}
                      </span>
                      <span className="badge" style={{ flexShrink: 0 }}>
                        {TYPE_LABEL[c.type] ?? c.type}
                      </span>
                      <span
                        className="eg-display"
                        style={{ color: "var(--ink-faint)", width: 24, flexShrink: 0 }}
                      >
                        {c.ord}
                      </span>
                      <span style={{ flex: 1 }}>{c.title}</span>
                      <button
                        className="eg-btn eg-btn--ghost"
                        style={{ padding: "0.4rem 0.7rem", fontSize: "0.68rem" }}
                        onClick={() => setEditing({ mode: "edit", challenge: c })}
                      >
                        Éditer
                      </button>
                      <button
                        className="eg-btn eg-btn--ghost"
                        style={{ padding: "0.4rem 0.7rem", fontSize: "0.68rem" }}
                        disabled={del.isPending}
                        onClick={() => {
                          if (confirm(`Supprimer « ${c.title} » ?`)) del.mutate(c.id);
                        }}
                      >
                        Suppr.
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
