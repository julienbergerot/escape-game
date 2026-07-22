"use client";

import { useState } from "react";
import { useReviewSubmission } from "@/lib/hooks";
import type { Attempt, Challenge, Team } from "@/lib/types";

export function ReviewQueue({
  teams,
  challenges,
  attempts,
}: {
  teams: Team[];
  challenges: Challenge[];
  attempts: Attempt[];
}) {
  const pending = attempts
    .filter((a) => a.status === "pending")
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  if (pending.length === 0) return null;

  const teamById = new Map(teams.map((t) => [t.id, t]));
  const challengeById = new Map(challenges.map((c) => [c.id, c]));

  return (
    <section
      className="panel"
      style={{ padding: "1.6rem 1.8rem", marginBottom: "1.5rem", borderColor: "var(--amber)" }}
    >
      <p className="eg-kicker" style={{ color: "var(--amber)", marginBottom: "1.1rem" }}>
        À valider · {pending.length}
      </p>
      <div className="flex flex-col gap-4">
        {pending.map((a) => (
          <PendingItem
            key={a.id}
            attempt={a}
            team={a.team_id ? teamById.get(a.team_id) : undefined}
            challenge={challengeById.get(a.challenge_id)}
          />
        ))}
      </div>
    </section>
  );
}

function PendingItem({
  attempt,
  team,
  challenge,
}: {
  attempt: Attempt;
  team?: Team;
  challenge?: Challenge;
}) {
  const review = useReviewSubmission();
  const [rejecting, setRejecting] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <div
      style={{
        border: "1px solid var(--edge)",
        borderRadius: 10,
        padding: "1rem",
        background: "rgba(0,0,0,0.25)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.8rem" }}>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            background: team?.color ?? "var(--ink-faint)",
          }}
        />
        <span className="eg-display" style={{ fontSize: "1rem" }}>
          {team?.name ?? "Équipe"}
        </span>
        <span style={{ color: "var(--ink-faint)", fontSize: "0.85rem" }}>
          · {challenge?.title ?? "épreuve"}
        </span>
      </div>

      {attempt.media_type === "video" ? (
        <video
          controls
          src={attempt.media_url ?? undefined}
          style={{ width: "100%", borderRadius: 8, maxHeight: 320 }}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={attempt.media_url ?? undefined}
          alt="preuve"
          style={{ width: "100%", borderRadius: 8, maxHeight: 320, objectFit: "contain" }}
        />
      )}

      {!rejecting ? (
        <div style={{ display: "flex", gap: "0.7rem", marginTop: "1rem" }}>
          <button
            className="eg-btn eg-btn--danger"
            disabled={review.isPending}
            onClick={() => review.mutate({ id: attempt.id, approve: true })}
          >
            Valider
          </button>
          <button
            className="eg-btn eg-btn--ghost"
            disabled={review.isPending}
            onClick={() => setRejecting(true)}
          >
            Refuser
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2" style={{ marginTop: "1rem" }}>
          <input
            style={{
              width: "100%",
              padding: "0.6rem 0.8rem",
              background: "rgba(0,0,0,0.4)",
              border: "1px solid var(--edge-strong)",
              borderRadius: 8,
              color: "var(--ink)",
              fontFamily: "var(--font-body)",
              fontSize: "0.9rem",
            }}
            placeholder="Message de retry (ex. On ne voit pas les pompes, refaites)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            autoFocus
          />
          <div style={{ display: "flex", gap: "0.7rem" }}>
            <button
              className="eg-btn eg-btn--danger"
              disabled={review.isPending}
              onClick={() =>
                review.mutate({ id: attempt.id, approve: false, message })
              }
            >
              Confirmer le refus
            </button>
            <button
              className="eg-btn eg-btn--ghost"
              disabled={review.isPending}
              onClick={() => setRejecting(false)}
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
