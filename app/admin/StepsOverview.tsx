"use client";

import type { Attempt, Challenge, Team } from "@/lib/types";

type StepStatus = "done" | "current" | "todo";

const STATUS_STYLE: Record<StepStatus, { label: string; cls: string }> = {
  done: { label: "Réussie", cls: "badge--on" },
  current: { label: "En cours", cls: "" },
  todo: { label: "À venir", cls: "badge--off" },
};

export function StepsOverview({
  teams,
  challenges,
  attempts,
  loading,
}: {
  teams: Team[];
  challenges: Challenge[];
  attempts: Attempt[];
  loading: boolean;
}) {
  return (
    <section className="panel" style={{ padding: "1.6rem 1.8rem", marginTop: "1.5rem" }}>
      <p className="eg-kicker" style={{ marginBottom: "1.2rem" }}>
        Suivi des épreuves
      </p>

      {loading ? (
        <p style={{ color: "var(--ink-dim)" }}>Chargement…</p>
      ) : challenges.length === 0 ? (
        <p style={{ color: "var(--ink-dim)" }}>
          Aucune épreuve. As-tu exécuté <code>002_challenges.sql</code> ?
        </p>
      ) : (
        <div className="flex flex-col" style={{ gap: "1.6rem" }}>
          {teams.map((team) => (
            <TeamSteps
              key={team.id}
              team={team}
              challenges={challenges}
              attempts={attempts}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function TeamSteps({
  team,
  challenges,
  attempts,
}: {
  team: Team;
  challenges: Challenge[];
  attempts: Attempt[];
}) {
  const steps = challenges
    .filter((c) => c.team_id === team.id)
    .sort((a, b) => a.ord - b.ord);

  const teamAttempts = attempts.filter((a) => a.team_id === team.id);
  const solved = new Set(
    teamAttempts.filter((a) => a.is_correct).map((a) => a.challenge_id),
  );

  let currentAssigned = false;
  const rows = steps.map((c) => {
    const atts = teamAttempts.filter((a) => a.challenge_id === c.id);
    const isSolved = solved.has(c.id);
    let status: StepStatus;
    if (isSolved) {
      status = "done";
    } else if (!currentAssigned) {
      status = "current";
      currentAssigned = true;
    } else {
      status = "todo";
    }
    const winning = atts.find((a) => a.is_correct);
    return {
      challenge: c,
      status,
      attemptCount: atts.length,
      winningNumber: winning?.attempt_number,
    };
  });

  const doneCount = rows.filter((r) => r.status === "done").length;

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.7rem",
          marginBottom: "0.7rem",
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 999,
            background: team.color,
            flexShrink: 0,
          }}
        />
        <span className="eg-display" style={{ fontSize: "1.05rem" }}>
          {team.name}
        </span>
        <span className="eg-kicker" style={{ color: "var(--ink-faint)" }}>
          {doneCount}/{steps.length} réussies
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {rows.map((r) => {
          const s = STATUS_STYLE[r.status];
          return (
            <div
              key={r.challenge.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.9rem",
                padding: "0.6rem 0.9rem",
                borderRadius: 8,
                border: "1px solid var(--edge)",
                background:
                  r.status === "current"
                    ? "rgba(216,162,74,0.08)"
                    : "rgba(0,0,0,0.22)",
              }}
            >
              <span
                className="eg-display"
                style={{ color: "var(--ink-faint)", width: 22, flexShrink: 0 }}
              >
                {r.challenge.ord}
              </span>
              <span style={{ flex: 1 }}>{r.challenge.title}</span>
              <span style={{ color: "var(--ink-faint)", fontSize: "0.78rem" }}>
                {r.status === "done"
                  ? `réussie au ${r.winningNumber ?? "?"}e essai`
                  : r.attemptCount > 0
                    ? `${r.attemptCount} tentative${r.attemptCount > 1 ? "s" : ""}`
                    : "—"}
              </span>
              <span className={`badge ${s.cls}`}>{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
