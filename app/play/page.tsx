"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  useAttempts,
  useChallenges,
  useGameState,
  useRealtimeSync,
} from "@/lib/hooks";
import { clearStoredTeam, useStoredTeam } from "@/lib/team-store";
import { ChallengeRunner, SolvedReveal } from "./ChallengeRunner";
import { Inventory } from "./Inventory";

export default function PlayPage() {
  useRealtimeSync(); // reçoit en direct les validations de l'organisateur
  const team = useStoredTeam();
  const game = useGameState();
  const challenges = useChallenges(team?.id);
  const attempts = useAttempts(team?.id);

  // Récompenses déjà acquittées avant cette session (seed unique au 1er
  // chargement) — évite de re-jouer d'anciens indices après un rechargement.
  const preAcknowledged = useRef<Set<string> | null>(null);
  const [sessionAck, setSessionAck] = useState<Set<string>>(new Set());

  if (!team) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p style={{ color: "var(--ink-dim)", marginBottom: "1.2rem" }}>
          Tu n&apos;es rattaché à aucune équipe pour l&apos;instant.
        </p>
        <Link href="/welcome" className="eg-btn">
          Entrer un code
        </Link>
      </main>
    );
  }

  const ordered = challenges.data ?? [];
  const allAttempts = attempts.data ?? [];
  const solved = new Set(
    allAttempts.filter((a) => a.is_correct).map((a) => a.challenge_id),
  );

  // Seed une seule fois, quand les tentatives sont chargées.
  if (preAcknowledged.current === null && !attempts.isLoading) {
    preAcknowledged.current = new Set(solved);
  }
  const seeded = preAcknowledged.current ?? new Set<string>();

  const attemptsFor = (id: string) =>
    allAttempts.filter((a) => a.challenge_id === id);

  const solvedChallenges = ordered.filter((c) => solved.has(c.id));
  const doneCount = solvedChallenges.length;

  const inventory = solvedChallenges.map((c) => ({
    id: c.id,
    title: c.title,
    reward: c.reward,
    ord: c.ord,
  }));

  // Phase finale : les équipes sont réunies, tout se passe sur l'écran projeté.
  // Sur les téléphones on ne laisse que l'inventaire (leurs indices récoltés).
  if (game.data?.current_phase === "final") {
    return (
      <main className="min-h-screen flex flex-col items-center px-6 py-12">
        <div
          className="w-full flex items-center justify-between"
          style={{ maxWidth: 620, marginBottom: "1.8rem" }}
        >
          <div className="flex items-center gap-3">
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: team.color,
                flexShrink: 0,
              }}
            />
            <span
              className="eg-display"
              style={{ color: team.color, fontSize: "1.1rem" }}
            >
              {team.name}
            </span>
          </div>
          <Inventory items={inventory} color={team.color} />
        </div>

        <div
          className="panel"
          style={{ padding: "2.5rem", maxWidth: 560, textAlign: "center" }}
        >
          <span className="eg-stamp">Épreuve finale</span>
          <h2
            className="eg-title"
            style={{ fontSize: "1.7rem", margin: "1.4rem 0 0.8rem" }}
          >
            Tout se joue maintenant ensemble.
          </h2>
          <p style={{ color: "var(--ink-dim)" }}>
            Rassemblez-vous devant l&apos;écran. Gardez votre inventaire à portée
            de main : vos indices vont servir.
          </p>
        </div>
      </main>
    );
  }

  // Une épreuve fraîchement résolue (pendant la session) → écran de récompense.
  const revealChallenge = ordered.find(
    (c) => solved.has(c.id) && !seeded.has(c.id) && !sessionAck.has(c.id),
  );
  // Sinon, la première épreuve non résolue.
  const active = ordered.find((c) => !solved.has(c.id));

  const loading = challenges.isLoading || attempts.isLoading;

  function acknowledge(id: string) {
    setSessionAck((prev) => new Set(prev).add(id));
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-12">
      <div
        className="w-full flex items-center justify-between"
        style={{ maxWidth: 620, marginBottom: "1.8rem" }}
      >
        <div className="flex items-center gap-3">
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: team.color,
              flexShrink: 0,
            }}
          />
          <span className="eg-display" style={{ color: team.color, fontSize: "1.1rem" }}>
            {team.name}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Inventory items={inventory} color={team.color} />
          {ordered.length > 0 && (
            <span className="eg-kicker">
              Épreuve {Math.min(doneCount + 1, ordered.length)} / {ordered.length}
            </span>
          )}
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--ink-dim)" }}>Chargement du parcours…</p>
      ) : ordered.length === 0 ? (
        <EmptyState />
      ) : revealChallenge ? (
        <SolvedReveal
          key={revealChallenge.id}
          team={team}
          reward={revealChallenge.reward ?? "Bien joué. Vous progressez."}
          attemptCount={
            attemptsFor(revealChallenge.id).find((a) => a.is_correct)
              ?.attempt_number ?? attemptsFor(revealChallenge.id).length
          }
          onContinue={() => acknowledge(revealChallenge.id)}
        />
      ) : active ? (
        <ChallengeRunner
          key={active.id}
          team={team}
          challenge={active}
          attemptsForChallenge={attemptsFor(active.id)}
        />
      ) : (
        <Completed />
      )}

      <button
        className="eg-btn eg-btn--ghost"
        style={{ marginTop: "2.5rem", fontSize: "0.7rem" }}
        onClick={() => clearStoredTeam()}
      >
        Quitter l&apos;équipe (dev)
      </button>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="panel" style={{ padding: "2.5rem", maxWidth: 560, textAlign: "center" }}>
      <span className="pulse-dot" style={{ color: "var(--amber)", fontSize: "1.8rem" }}>
        ●
      </span>
      <p className="eg-display" style={{ fontSize: "1.3rem", marginTop: "0.8rem" }}>
        Aucune épreuve pour l&apos;instant.
      </p>
      <p style={{ color: "var(--ink-dim)", marginTop: "0.5rem" }}>
        Restez à l&apos;écoute… votre aventure va commencer.
      </p>
    </div>
  );
}

function Completed() {
  return (
    <div className="panel" style={{ padding: "3rem", maxWidth: 560, textAlign: "center" }}>
      <span className="eg-stamp">Terminé</span>
      <h2 className="eg-title" style={{ fontSize: "1.8rem", margin: "1.4rem 0 0.8rem" }}>
        Votre parcours est bouclé.
      </h2>
      <p style={{ color: "var(--ink-dim)" }}>
        Rejoignez le point de rassemblement pour les épreuves finales.
      </p>
    </div>
  );
}
