"use client";

import { useFinalSegments, useGameState } from "@/lib/hooks";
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

/**
 * Vue projetée de la phase finale : AFFICHAGE PUR. Tout l'état vient de
 * game_state.final_state (piloté depuis /admin) et arrive par Realtime.
 */
export function FinalBoard() {
  const game = useGameState();
  const segmentsQ = useFinalSegments();

  const segments = segmentsQ.data ?? [];
  const state: FinalState = game.data?.final_state ?? EMPTY_FINAL_STATE;

  if (segments.length === 0) {
    return (
      <div className="panel" style={{ padding: "2.5rem 3rem", maxWidth: 620 }}>
        <span className="eg-stamp">Épreuve finale</span>
        <p className="eg-display" style={{ fontSize: "1.4rem", marginTop: "1rem" }}>
          En préparation…
        </p>
      </div>
    );
  }

  const step = Math.min(state.step, segments.length - 1);
  const segment = segments[step];
  const title = titleOf(segment);

  return (
    <div style={{ width: "100%", maxWidth: 1000 }}>
      <span className="eg-stamp">Épreuve finale</span>
      {title && (
        <p className="eg-kicker" style={{ marginTop: "1.2rem" }}>
          {title}
        </p>
      )}

      <div style={{ marginTop: "1rem" }}>
        {segment.kind === "blindtest" && (
          <BlindtestView config={segment.config as BlindtestFinalConfig} state={state} />
        )}
        {segment.kind === "task" && (
          <TaskView config={segment.config as TaskFinalConfig} />
        )}
        {segment.kind === "quiz" && (
          <QuizView config={segment.config as QuizFinalConfig} state={state} />
        )}
        {segment.kind === "reveal" && (
          <RevealView config={segment.config as RevealFinalConfig} state={state} />
        )}
        {segment.kind === "outro" && (
          <OutroView config={segment.config as OutroFinalConfig} />
        )}
      </div>

      {state.note && (
        <div
          className="panel"
          style={{ padding: "1.4rem 1.8rem", marginTop: "1.6rem", borderColor: "var(--amber)" }}
        >
          <p className="eg-display" style={{ fontSize: "clamp(1.4rem, 4vw, 2.4rem)" }}>
            {state.note}
          </p>
        </div>
      )}
    </div>
  );
}

function titleOf(s: FinalSegment): string | undefined {
  const c = s.config as { title?: string };
  return c.title;
}

function BlindtestView({
  config,
  state,
}: {
  config: BlindtestFinalConfig;
  state: FinalState;
}) {
  return (
    <div>
      <p
        className="eg-display"
        style={{ fontSize: "clamp(1.6rem, 4vw, 2.6rem)", marginBottom: "1.6rem" }}
      >
        {config.question}
      </p>

      <div
        className="grid"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        {config.tracks.map((t, i) => (
          <div key={i} className="panel" style={{ padding: "1rem 1.2rem" }}>
            <p className="eg-kicker" style={{ marginBottom: "0.5rem" }}>
              {t.label ?? `Morceau ${i + 1}`}
            </p>
            <audio controls preload="none" src={t.url} style={{ width: "100%" }} />
          </div>
        ))}
      </div>

      {state.reveal && (
        <AnswerBig label="Réponse" value={config.answer} />
      )}
    </div>
  );
}

function TaskView({ config }: { config: TaskFinalConfig }) {
  return (
    <p
      className="eg-display"
      style={{ fontSize: "clamp(1.6rem, 4.5vw, 3rem)", lineHeight: 1.3 }}
    >
      {config.statement}
    </p>
  );
}

function QuizView({ config, state }: { config: QuizFinalConfig; state: FinalState }) {
  const pairs = config.pairs ?? [];
  const i = Math.min(state.quizIndex, Math.max(0, pairs.length - 1));
  const pair = pairs[i];
  if (!pair) return null;

  return (
    <div>
      <p className="eg-kicker" style={{ marginBottom: "0.8rem" }}>
        Question {i + 1} / {pairs.length}
      </p>

      <div
        className="grid items-center"
        style={{ gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 1fr)", gap: "1.6rem" }}
      >
        <video
          controls
          preload="metadata"
          src={pair.videoUrl}
          style={{ width: "100%", borderRadius: 12, border: "1px solid var(--edge)" }}
        />
        <div className="text-left">
          <p
            className="eg-display"
            style={{ fontSize: "clamp(1.4rem, 3.5vw, 2.4rem)" }}
          >
            {pair.question}
          </p>
          {state.quizReveal && <AnswerBig label="Réponse" value={pair.answer} />}
        </div>
      </div>
    </div>
  );
}

function RevealView({ config, state }: { config: RevealFinalConfig; state: FinalState }) {
  if (!state.reveal) {
    return (
      <div className="panel" style={{ padding: "3rem", textAlign: "center" }}>
        <span
          className="pulse-dot"
          style={{ color: "var(--amber)", fontSize: "2.4rem" }}
        >
          ●
        </span>
        <p className="eg-display" style={{ fontSize: "1.4rem", marginTop: "1rem" }}>
          L&apos;heure de vérité approche…
        </p>
      </div>
    );
  }
  return (
    <p
      className="eg-title flicker"
      style={{ fontSize: "clamp(1.3rem, 3.2vw, 2.2rem)", lineHeight: 1.35, textAlign: "center" }}
    >
      {config.text}
    </p>
  );
}

function OutroView({ config }: { config: OutroFinalConfig }) {
  return (
    <div className="panel" style={{ padding: "3.5rem 3rem", textAlign: "center" }}>
      <span className="eg-stamp" style={{ color: "var(--amber)" }}>
        Fin de l&apos;enquête
      </span>
      <p
        className="eg-title flicker"
        style={{
          fontSize: "clamp(2rem, 6vw, 4rem)",
          lineHeight: 1.15,
          marginTop: "1.4rem",
        }}
      >
        {config.title ?? "Merci d'avoir joué."}
      </p>
      {config.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={config.imageUrl}
          alt=""
          style={{
            display: "block",
            margin: "1.8rem auto 0",
            maxWidth: "min(100%, 480px)",
            maxHeight: "50vh",
            borderRadius: 16,
            border: "1px solid var(--edge)",
          }}
        />
      )}
      {config.text && (
        <p
          className="eg-display"
          style={{ fontSize: "clamp(1.2rem, 3vw, 1.8rem)", marginTop: "1.4rem", lineHeight: 1.4 }}
        >
          {config.text}
        </p>
      )}
    </div>
  );
}

function AnswerBig({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginTop: "1.8rem" }}>
      <span className="eg-kicker" style={{ color: "var(--amber)" }}>
        {label}
      </span>
      <div
        className="eg-title flicker"
        style={{ fontSize: "clamp(2.2rem, 6vw, 4.2rem)", color: "var(--amber)" }}
      >
        {value}
      </div>
    </div>
  );
}
