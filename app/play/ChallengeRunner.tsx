"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useSubmitAttempt, useSubmitMedia } from "@/lib/hooks";
import { queryKeys } from "@/lib/queries";
import { matchesAnswer, matchesContains, matchesExact } from "@/lib/answer";
import type {
  Attempt,
  BlindTestConfig,
  CadenasConfig,
  Challenge,
  PreuveConfig,
  StoredTeam,
} from "@/lib/types";
import { FlappyGame } from "./FlappyGame";

/**
 * Rend l'épreuve ACTIVE (pas encore résolue). L'écran de récompense, lui, est
 * géré par le parent (`/play`) car pour le type "preuve" la réussite est
 * déclenchée à distance par l'organisateur.
 */
export function ChallengeRunner({
  team,
  challenge,
  attemptsForChallenge,
}: {
  team: StoredTeam;
  challenge: Challenge;
  attemptsForChallenge: Attempt[];
}) {
  switch (challenge.type) {
    case "blind_test":
      return <BlindTest team={team} challenge={challenge} attempts={attemptsForChallenge} />;
    case "cadenas":
      return <Cadenas team={team} challenge={challenge} attempts={attemptsForChallenge} />;
    case "preuve":
      return <Preuve team={team} challenge={challenge} attempts={attemptsForChallenge} />;
    case "flappy":
      return <FlappyGame team={team} challenge={challenge} attempts={attemptsForChallenge} />;
    default:
      return (
        <div className="panel" style={{ padding: "2rem", maxWidth: 560 }}>
          <p style={{ color: "var(--ink-dim)" }}>
            Type d&apos;épreuve inconnu&nbsp;: <code>{challenge.type}</code>.
          </p>
        </div>
      );
  }
}

/** Enregistre une tentative auto-validée et rafraîchit le cache. */
export function useSubmitFlow(
  team: StoredTeam,
  challenge: Challenge,
  attempts: Attempt[],
) {
  const qc = useQueryClient();
  const submitMut = useSubmitAttempt();
  const [wrong, setWrong] = useState(false);

  function submit(isCorrect: boolean, answers: Record<string, string>) {
    submitMut.mutate(
      {
        teamId: team.id,
        challengeId: challenge.id,
        answers,
        isCorrect,
        attemptNumber: attempts.length + 1,
      },
      {
        onSuccess: () =>
          qc.invalidateQueries({ queryKey: queryKeys.attempts(team.id) }),
      },
    );
    if (!isCorrect) setWrong(true);
  }

  return {
    wrong,
    clearWrong: () => setWrong(false),
    submit,
    pending: submitMut.isPending,
    attemptNumber: attempts.length + 1,
  };
}

/** Écran de récompense partagé (rendu par le parent quand une épreuve est résolue). */
export function SolvedReveal({
  team,
  reward,
  attemptCount,
  onContinue,
}: {
  team: StoredTeam;
  reward: string;
  attemptCount: number;
  onContinue: () => void;
}) {
  return (
    <div
      className="panel"
      style={{
        padding: "2.5rem",
        maxWidth: 620,
        width: "100%",
        borderColor: team.color,
        boxShadow: `0 30px 60px -30px ${team.color}55`,
      }}
    >
      <span className="eg-stamp">Résolu</span>
      <p className="eg-kicker" style={{ marginTop: "1.4rem", color: team.color }}>
        Indice débloqué
      </p>
      <p
        className="eg-display"
        style={{ fontSize: "1.5rem", lineHeight: 1.5, margin: "0.6rem 0 1.4rem" }}
      >
        {reward}
      </p>
      <p style={{ color: "var(--ink-faint)", fontSize: "0.85rem" }}>
        Épreuve réussie en {attemptCount} tentative{attemptCount > 1 ? "s" : ""}.
      </p>
      <button
        className="eg-btn eg-btn--danger"
        style={{ marginTop: "1.6rem" }}
        onClick={onContinue}
      >
        Continuer →
      </button>
    </div>
  );
}

// ---------- Blind test ----------

function BlindTest({
  team,
  challenge,
  attempts,
}: {
  team: StoredTeam;
  challenge: Challenge;
  attempts: Attempt[];
}) {
  const run = useSubmitFlow(team, challenge, attempts);
  const config = challenge.config as BlindTestConfig;
  const questions = config.questions ?? [];
  const tracks = config.tracks ?? [];
  const [answers, setAnswers] = useState<Record<string, string>>({});

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const allCorrect = questions.every((q) =>
      q.requireAll && q.requireAll.length
        ? matchesContains(answers[q.key] ?? "", q.requireAll)
        : matchesAnswer(answers[q.key] ?? "", q.answers),
    );
    run.submit(allCorrect, answers);
  }

  return (
    <div className="panel" style={{ padding: "2.25rem", maxWidth: 620, width: "100%" }}>
      <p className="eg-kicker">Épreuve — blind test</p>
      <h2 className="eg-title" style={{ fontSize: "1.9rem", margin: "0.35rem 0 0.8rem" }}>
        {challenge.title}
      </h2>
      {challenge.intro && (
        <p style={{ color: "var(--ink-dim)", marginBottom: "1.4rem", lineHeight: 1.6 }}>
          {challenge.intro}
        </p>
      )}

      <div className="flex flex-col gap-3" style={{ marginBottom: "1.8rem" }}>
        {tracks.map((t, i) => (
          <div
            key={i}
            style={{
              border: "1px solid var(--edge)",
              borderRadius: 10,
              padding: "0.8rem 1rem",
              background: "rgba(0,0,0,0.3)",
            }}
          >
            <div className="eg-kicker" style={{ marginBottom: "0.5rem" }}>
              {t.label ?? `Extrait ${i + 1}`}
            </div>
            <audio controls preload="none" src={t.url} style={{ width: "100%" }} />
          </div>
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {questions.map((q) => (
          <label key={q.key} className="flex flex-col gap-2">
            <span className="eg-display" style={{ fontSize: "1rem" }}>
              {q.label}
            </span>
            <input
              className="eg-input"
              style={{ fontSize: "1.05rem", letterSpacing: "0.06em", textTransform: "none" }}
              placeholder={q.placeholder ?? "Ta réponse"}
              value={answers[q.key] ?? ""}
              onChange={(e) => {
                run.clearWrong();
                setAnswers((a) => ({ ...a, [q.key]: e.target.value }));
              }}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        ))}

        <button type="submit" className="eg-btn eg-btn--danger" disabled={run.pending}>
          {run.pending ? "Vérification…" : "Valider"}
        </button>
      </form>

      {run.wrong && (
        <p style={{ color: "var(--blood-bright)", marginTop: "1rem", fontSize: "0.9rem" }}>
          Ce n&apos;est pas ça… réécoutez et réessayez.
        </p>
      )}
    </div>
  );
}

// ---------- Cadenas ----------

function Cadenas({
  team,
  challenge,
  attempts,
}: {
  team: StoredTeam;
  challenge: Challenge;
  attempts: Attempt[];
}) {
  const run = useSubmitFlow(team, challenge, attempts);
  const config = challenge.config as CadenasConfig;
  const [code, setCode] = useState("");
  const [showHint, setShowHint] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    run.submit(matchesExact(code, config.codes ?? []), { code });
  }

  return (
    <div className="panel" style={{ padding: "2.25rem", maxWidth: 560, width: "100%" }}>
      <p className="eg-kicker">Épreuve — cadenas</p>
      <h2 className="eg-title" style={{ fontSize: "1.9rem", margin: "0.35rem 0 0.8rem" }}>
        {challenge.title}
      </h2>
      {challenge.intro && (
        <p style={{ color: "var(--ink-dim)", marginBottom: "1.2rem", lineHeight: 1.6 }}>
          {challenge.intro}
        </p>
      )}

      {config.statement && (
        <p className="eg-quote" style={{ marginBottom: "1.6rem" }}>
          {config.statement}
        </p>
      )}

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <input
          className="eg-input"
          placeholder={config.placeholder ?? "Entre le code"}
          value={code}
          onChange={(e) => {
            run.clearWrong();
            setCode(e.target.value);
          }}
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
        <button
          type="submit"
          className="eg-btn eg-btn--danger"
          disabled={run.pending || !code.trim()}
        >
          {run.pending ? "Vérification…" : "Ouvrir le cadenas"}
        </button>
      </form>

      {run.wrong && (
        <p style={{ color: "var(--blood-bright)", marginTop: "1rem", fontSize: "0.9rem" }}>
          Le cadenas résiste…
        </p>
      )}

      {config.hint && (
        <div style={{ marginTop: "1.4rem" }}>
          {showHint ? (
            <p style={{ color: "var(--amber)", fontSize: "0.9rem" }}>
              Indice&nbsp;: {config.hint}
            </p>
          ) : (
            <button
              className="eg-btn eg-btn--ghost"
              style={{ fontSize: "0.68rem" }}
              onClick={() => setShowHint(true)}
            >
              Besoin d&apos;un indice ?
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ---------- Preuve (photo / vidéo, validation manuelle) ----------

function Preuve({
  team,
  challenge,
  attempts,
}: {
  team: StoredTeam;
  challenge: Challenge;
  attempts: Attempt[];
}) {
  const config = challenge.config as PreuveConfig;
  const media = useSubmitMedia();
  const [file, setFile] = useState<File | null>(null);

  const latest = attempts[attempts.length - 1];
  const isPending = latest?.status === "pending";
  const rejection =
    latest?.status === "rejected" ? latest.review_message : null;

  // --- En attente de validation ---
  if (isPending) {
    return (
      <div className="panel" style={{ padding: "2.25rem", maxWidth: 560, width: "100%" }}>
        <p className="eg-kicker">Épreuve — preuve</p>
        <h2 className="eg-title" style={{ fontSize: "1.9rem", margin: "0.35rem 0 1.2rem" }}>
          {challenge.title}
        </h2>
        <MediaPreview url={latest.media_url} type={latest.media_type} />
        <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", marginTop: "1.4rem" }}>
          <span className="pulse-dot" style={{ color: "var(--amber)", fontSize: "1.4rem" }}>
            ●
          </span>
          <p className="eg-display" style={{ fontSize: "1.15rem" }}>
            En attente de validation par l&apos;organisateur…
          </p>
        </div>
      </div>
    );
  }

  const mediaType = config.media;
  const accept = mediaType === "video" ? "video/*" : "image/*";

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    media.mutate(
      {
        teamId: team.id,
        challengeId: challenge.id,
        file,
        mediaType,
        attemptNumber: attempts.length + 1,
      },
      { onSuccess: () => setFile(null) },
    );
  }

  return (
    <div className="panel" style={{ padding: "2.25rem", maxWidth: 560, width: "100%" }}>
      <p className="eg-kicker">Épreuve — preuve</p>
      <h2 className="eg-title" style={{ fontSize: "1.9rem", margin: "0.35rem 0 0.8rem" }}>
        {challenge.title}
      </h2>
      {(config.statement || challenge.intro) && (
        <p style={{ color: "var(--ink-dim)", marginBottom: "1.4rem", lineHeight: 1.6 }}>
          {config.statement || challenge.intro}
        </p>
      )}

      {rejection && (
        <div
          style={{
            border: "1px solid var(--blood)",
            borderRadius: 8,
            padding: "0.8rem 1rem",
            marginBottom: "1.2rem",
            background: "rgba(179,55,44,0.1)",
          }}
        >
          <p className="eg-kicker" style={{ color: "var(--blood-bright)" }}>
            Envoi refusé
          </p>
          <p style={{ color: "var(--ink)", marginTop: "0.35rem", fontSize: "0.9rem" }}>
            {rejection}
          </p>
        </div>
      )}

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <label className="eg-kicker" style={{ display: "block" }}>
          {mediaType === "video" ? "Envoie une vidéo" : "Envoie une photo"}
          <input
            type="file"
            accept={accept}
            capture={mediaType === "video" ? "environment" : undefined}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            style={{
              display: "block",
              marginTop: "0.6rem",
              color: "var(--ink-dim)",
              fontFamily: "var(--font-body)",
            }}
          />
        </label>

        <button
          type="submit"
          className="eg-btn eg-btn--danger"
          disabled={media.isPending || !file}
        >
          {media.isPending ? "Envoi…" : "Envoyer la preuve"}
        </button>
      </form>

      {media.isError && (
        <p style={{ color: "var(--blood-bright)", marginTop: "1rem", fontSize: "0.9rem" }}>
          {(media.error as Error).message}
        </p>
      )}
    </div>
  );
}

function MediaPreview({
  url,
  type,
}: {
  url: string | null;
  type: string | null;
}) {
  if (!url) return null;
  if (type === "video") {
    return (
      <video
        controls
        src={url}
        style={{ width: "100%", borderRadius: 10, maxHeight: 320 }}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt="preuve envoyée"
      style={{ width: "100%", borderRadius: 10, maxHeight: 320, objectFit: "cover" }}
    />
  );
}
