"use client";

import { useState } from "react";
import { useFinalSegments, useGameState, useUpdateFinalState } from "@/lib/hooks";
import {
  EMPTY_FINAL_STATE,
  type BlindtestFinalConfig,
  type FinalSegment,
  type FinalState,
  type OutroFinalConfig,
  type QuizFinalConfig,
  type RevealFinalConfig,
  type TaskFinalConfig,
} from "@/lib/types";

const KIND_LABEL: Record<FinalSegment["kind"], string> = {
  blindtest: "Blind test",
  task: "Épreuve physique",
  quiz: "Mini-jeu vidéo",
  reveal: "Indice final",
  outro: "Écran de fin",
};

export function FinalControl() {
  const game = useGameState();
  const segmentsQ = useFinalSegments();
  const update = useUpdateFinalState();

  const segments = segmentsQ.data ?? [];
  const state: FinalState = game.data?.final_state ?? EMPTY_FINAL_STATE;
  const [noteDraft, setNoteDraft] = useState("");

  if (segmentsQ.isLoading) {
    return <Panel>Chargement du finale…</Panel>;
  }
  if (segments.length === 0) {
    return (
      <Panel>
        Aucun segment de finale. As-tu exécuté <code>006_final.sql</code> ?
      </Panel>
    );
  }

  const step = Math.min(state.step, segments.length - 1);
  const current = segments[step];

  function write(next: Partial<FinalState>) {
    update.mutate({ ...state, ...next });
  }
  function goStep(n: number) {
    const clamped = Math.max(0, Math.min(n, segments.length - 1));
    // Nouveau segment -> on repart propre.
    update.mutate({ ...EMPTY_FINAL_STATE, step: clamped });
    setNoteDraft("");
  }

  return (
    <section
      className="panel"
      style={{ padding: "1.6rem 1.8rem", marginBottom: "1.5rem", borderColor: "var(--amber)" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: "1rem",
        }}
      >
        <span className="eg-kicker" style={{ color: "var(--amber)" }}>
          Pilotage du finale — projeté sur /board
        </span>
        <span className="eg-kicker">
          Segment {step + 1} / {segments.length}
        </span>
      </div>

      {/* Fil des segments */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.2rem" }}>
        {segments.map((s, i) => (
          <button
            key={s.id}
            onClick={() => goStep(i)}
            className={`badge ${i === step ? "badge--on" : "badge--off"}`}
            style={{ cursor: "pointer", border: "none" }}
          >
            {i + 1}. {KIND_LABEL[s.kind]}
          </button>
        ))}
      </div>

      {/* Détail du segment courant */}
      <div style={{ marginBottom: "1.2rem" }}>
        <div className="eg-display" style={{ fontSize: "1.2rem" }}>
          {KIND_LABEL[current.kind]}
        </div>

        {current.kind === "blindtest" && (
          <BlindtestControls
            config={current.config as BlindtestFinalConfig}
            revealed={state.reveal}
            onToggleReveal={() => write({ reveal: !state.reveal })}
          />
        )}
        {current.kind === "task" && (
          <TaskControls config={current.config as TaskFinalConfig} />
        )}
        {current.kind === "quiz" && (
          <QuizControls
            config={current.config as QuizFinalConfig}
            index={state.quizIndex}
            revealed={state.quizReveal}
            onIndex={(i) => write({ quizIndex: i, quizReveal: false })}
            onToggleReveal={() => write({ quizReveal: !state.quizReveal })}
          />
        )}
        {current.kind === "reveal" && (
          <RevealControls
            config={current.config as RevealFinalConfig}
            revealed={state.reveal}
            onToggleReveal={() => write({ reveal: !state.reveal })}
          />
        )}
        {current.kind === "outro" && (
          <OutroControls config={current.config as OutroFinalConfig} />
        )}
      </div>

      {/* Texte libre à afficher sur l'écran (optionnel) */}
      <div style={{ marginBottom: "1.2rem" }}>
        <label className="eg-kicker">Afficher un texte sur l&apos;écran (optionnel)</label>
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.4rem" }}>
          <input
            className="eg-input"
            style={{ flex: 1 }}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Ex. réponse annoncée par les joueurs…"
          />
          <button className="eg-btn eg-btn--ghost" onClick={() => write({ note: noteDraft })}>
            Afficher
          </button>
          <button
            className="eg-btn eg-btn--ghost"
            onClick={() => {
              setNoteDraft("");
              write({ note: "" });
            }}
          >
            Effacer
          </button>
        </div>
        {state.note && (
          <p style={{ color: "var(--ink-faint)", fontSize: "0.78rem", marginTop: "0.4rem" }}>
            Affiché : « {state.note} »
          </p>
        )}
      </div>

      {/* Navigation entre segments */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: "0.8rem" }}>
        <button
          className="eg-btn eg-btn--ghost"
          onClick={() => goStep(step - 1)}
          disabled={step === 0}
        >
          ← Précédent
        </button>
        <button
          className="eg-btn eg-btn--danger"
          onClick={() => goStep(step + 1)}
          disabled={step >= segments.length - 1}
        >
          Continuer →
        </button>
      </div>
    </section>
  );
}

function BlindtestControls({
  config,
  revealed,
  onToggleReveal,
}: {
  config: BlindtestFinalConfig;
  revealed: boolean;
  onToggleReveal: () => void;
}) {
  return (
    <div style={{ marginTop: "0.6rem" }}>
      <p style={{ color: "var(--ink-dim)" }}>{config.question}</p>
      <p style={{ fontSize: "0.8rem", color: "var(--ink-faint)", marginTop: "0.3rem" }}>
        {config.tracks.length} morceau(x) • Réponse : <strong>{config.answer}</strong>
      </p>
      <button
        className="eg-btn eg-btn--ghost"
        style={{ marginTop: "0.6rem" }}
        onClick={onToggleReveal}
      >
        {revealed ? "Masquer la réponse" : "Révéler la réponse"}
      </button>
    </div>
  );
}

function TaskControls({ config }: { config: TaskFinalConfig }) {
  return (
    <p style={{ color: "var(--ink-dim)", marginTop: "0.6rem" }}>
      {config.statement}
      <br />
      <span style={{ fontSize: "0.8rem", color: "var(--ink-faint)" }}>
        Clique « Continuer » quand ils ont terminé.
      </span>
    </p>
  );
}

function QuizControls({
  config,
  index,
  revealed,
  onIndex,
  onToggleReveal,
}: {
  config: QuizFinalConfig;
  index: number;
  revealed: boolean;
  onIndex: (i: number) => void;
  onToggleReveal: () => void;
}) {
  const pairs = config.pairs ?? [];
  const i = Math.min(index, Math.max(0, pairs.length - 1));
  const pair = pairs[i];
  if (!pair) return <p style={{ color: "var(--ink-dim)" }}>Aucune paire.</p>;

  return (
    <div style={{ marginTop: "0.6rem" }}>
      <p className="eg-kicker">
        Paire {i + 1} / {pairs.length}
      </p>
      <p style={{ color: "var(--ink-dim)", marginTop: "0.3rem" }}>{pair.question}</p>
      <p style={{ fontSize: "0.8rem", color: "var(--ink-faint)", marginTop: "0.3rem" }}>
        Réponse : <strong>{pair.answer}</strong>
      </p>
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.6rem", flexWrap: "wrap" }}>
        <button className="eg-btn eg-btn--ghost" onClick={() => onIndex(i - 1)} disabled={i === 0}>
          ← Paire préc.
        </button>
        <button className="eg-btn eg-btn--ghost" onClick={onToggleReveal}>
          {revealed ? "Masquer la réponse" : "Révéler la réponse"}
        </button>
        <button
          className="eg-btn eg-btn--ghost"
          onClick={() => onIndex(i + 1)}
          disabled={i >= pairs.length - 1}
        >
          Paire suiv. →
        </button>
      </div>
    </div>
  );
}

function RevealControls({
  config,
  revealed,
  onToggleReveal,
}: {
  config: RevealFinalConfig;
  revealed: boolean;
  onToggleReveal: () => void;
}) {
  return (
    <div style={{ marginTop: "0.6rem" }}>
      <p style={{ fontSize: "0.8rem", color: "var(--ink-faint)" }}>
        Indice : <strong>{config.text}</strong> (caché sur l&apos;écran tant que non révélé)
      </p>
      <button
        className="eg-btn eg-btn--danger"
        style={{ marginTop: "0.6rem" }}
        onClick={onToggleReveal}
      >
        {revealed ? "Masquer l'indice" : "Révéler l'indice final"}
      </button>
    </div>
  );
}

function OutroControls({ config }: { config: OutroFinalConfig }) {
  return (
    <p style={{ color: "var(--ink-dim)", marginTop: "0.6rem" }}>
      {config.title ?? "Écran de fin"}
      {config.text ? ` — ${config.text}` : ""}
      <br />
      <span style={{ fontSize: "0.8rem", color: "var(--ink-faint)" }}>
        Écran de clôture affiché sur /board. C&apos;est le dernier segment.
        {config.imageUrl ? ` Image : ${config.imageUrl}` : " (aucune image)"}
      </span>
    </p>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <section
      className="panel"
      style={{ padding: "1.6rem 1.8rem", marginBottom: "1.5rem", color: "var(--ink-dim)" }}
    >
      {children}
    </section>
  );
}
