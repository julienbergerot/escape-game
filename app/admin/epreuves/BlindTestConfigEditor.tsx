"use client";

import type { BlindTestConfig } from "@/lib/types";

export function emptyBlindTestConfig(): BlindTestConfig {
  return { tracks: [], questions: [] };
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.6rem 0.8rem",
  background: "rgba(0,0,0,0.35)",
  border: "1px solid var(--edge-strong)",
  borderRadius: 8,
  color: "var(--ink)",
  fontFamily: "var(--font-body)",
  fontSize: "0.95rem",
};

const smallBtn: React.CSSProperties = {
  padding: "0.4rem 0.7rem",
  fontSize: "0.68rem",
};

export function BlindTestConfigEditor({
  config,
  onChange,
}: {
  config: BlindTestConfig;
  onChange: (c: BlindTestConfig) => void;
}) {
  const tracks = config.tracks ?? [];
  const questions = config.questions ?? [];

  function setTracks(next: BlindTestConfig["tracks"]) {
    onChange({ ...config, tracks: next });
  }
  function setQuestions(next: BlindTestConfig["questions"]) {
    onChange({ ...config, questions: next });
  }

  return (
    <div className="flex flex-col" style={{ gap: "1.8rem" }}>
      {/* ---- Extraits audio ---- */}
      <div>
        <div
          className="eg-kicker"
          style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.7rem" }}
        >
          <span>Extraits audio</span>
          <button
            type="button"
            className="eg-btn eg-btn--ghost"
            style={smallBtn}
            onClick={() => setTracks([...tracks, { url: "", label: "" }])}
          >
            + Ajouter un extrait
          </button>
        </div>

        {tracks.length === 0 && (
          <p style={{ color: "var(--ink-faint)", fontSize: "0.85rem" }}>
            Aucun extrait. Colle l&apos;URL publique d&apos;un mp3 (bucket Storage
            <code> blind-test</code>).
          </p>
        )}

        <div className="flex flex-col gap-3">
          {tracks.map((t, i) => (
            <div
              key={i}
              style={{
                border: "1px solid var(--edge)",
                borderRadius: 8,
                padding: "0.8rem",
                background: "rgba(0,0,0,0.2)",
              }}
            >
              <div className="flex flex-col gap-2">
                <input
                  style={inputStyle}
                  placeholder="Libellé (ex. Extrait 1)"
                  value={t.label ?? ""}
                  onChange={(e) => {
                    const next = [...tracks];
                    next[i] = { ...t, label: e.target.value };
                    setTracks(next);
                  }}
                />
                <input
                  style={inputStyle}
                  placeholder="https://…/fichier.mp3"
                  value={t.url}
                  onChange={(e) => {
                    const next = [...tracks];
                    next[i] = { ...t, url: e.target.value };
                    setTracks(next);
                  }}
                />
                {t.url.trim() && (
                  <audio controls preload="none" src={t.url} style={{ width: "100%" }} />
                )}
              </div>
              <div style={{ textAlign: "right", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  className="eg-btn eg-btn--ghost"
                  style={smallBtn}
                  onClick={() => setTracks(tracks.filter((_, j) => j !== i))}
                >
                  Retirer
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- Questions ---- */}
      <div>
        <div
          className="eg-kicker"
          style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.7rem" }}
        >
          <span>Questions ({questions.length})</span>
          <button
            type="button"
            className="eg-btn eg-btn--ghost"
            style={smallBtn}
            onClick={() =>
              setQuestions([
                ...questions,
                { key: "", label: "", placeholder: "", answers: [""] },
              ])
            }
          >
            + Ajouter une question
          </button>
        </div>

        {questions.length === 0 && (
          <p style={{ color: "var(--ink-faint)", fontSize: "0.85rem" }}>
            Ajoute au moins une question. L&apos;épreuve est réussie quand toutes
            les réponses sont justes.
          </p>
        )}

        <div className="flex flex-col gap-3">
          {questions.map((q, i) => (
            <div
              key={i}
              style={{
                border: "1px solid var(--edge)",
                borderLeft: "3px solid var(--amber)",
                borderRadius: 8,
                padding: "0.9rem",
                background: "rgba(0,0,0,0.2)",
              }}
            >
              <div
                className="eg-kicker"
                style={{ marginBottom: "0.6rem", color: "var(--ink-dim)" }}
              >
                Question {i + 1}
              </div>
              <div className="flex flex-col gap-2">
                <input
                  style={inputStyle}
                  placeholder="Intitulé (ex. Qui chante ?)"
                  value={q.label}
                  onChange={(e) => {
                    const next = [...questions];
                    next[i] = { ...q, label: e.target.value };
                    setQuestions(next);
                  }}
                />
                <input
                  style={inputStyle}
                  placeholder="Aide dans le champ (optionnel)"
                  value={q.placeholder ?? ""}
                  onChange={(e) => {
                    const next = [...questions];
                    next[i] = { ...q, placeholder: e.target.value };
                    setQuestions(next);
                  }}
                />
                <div>
                  <label
                    className="eg-kicker"
                    style={{ display: "block", marginBottom: "0.35rem" }}
                  >
                    Réponses acceptées — une par ligne
                  </label>
                  <textarea
                    style={{ ...inputStyle, minHeight: 78, resize: "vertical" }}
                    placeholder={"stromae\npaul van haver"}
                    value={q.answers.join("\n")}
                    onChange={(e) => {
                      const next = [...questions];
                      next[i] = { ...q, answers: e.target.value.split("\n") };
                      setQuestions(next);
                    }}
                  />
                </div>

                <div>
                  <label
                    className="eg-kicker"
                    style={{ display: "block", marginBottom: "0.35rem" }}
                  >
                    Mots requis (avancé) — un groupe par ligne
                  </label>
                  <textarea
                    style={{ ...inputStyle, minHeight: 60, resize: "vertical" }}
                    placeholder={"chambre\nmargaux, morgan, margot"}
                    value={(q.requireAll ?? []).map((g) => g.join(", ")).join("\n")}
                    onChange={(e) => {
                      const next = [...questions];
                      next[i] = {
                        ...q,
                        requireAll: e.target.value
                          .split("\n")
                          .map((line) =>
                            line.split(",").map((s) => s.trim()).filter(Boolean),
                          ),
                      };
                      setQuestions(next);
                    }}
                  />
                  <p style={{ color: "var(--ink-faint)", fontSize: "0.78rem", marginTop: "0.3rem" }}>
                    Optionnel. La réponse doit contenir l&apos;un des mots de
                    chaque ligne (alternatives séparées par des virgules). Si
                    rempli, remplace les réponses ci-dessus.
                  </p>
                </div>
              </div>
              <div style={{ textAlign: "right", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  className="eg-btn eg-btn--ghost"
                  style={smallBtn}
                  onClick={() => setQuestions(questions.filter((_, j) => j !== i))}
                >
                  Retirer la question
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
