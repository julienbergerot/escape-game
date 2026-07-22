"use client";

import { useState } from "react";
import { useCreateChallenge, useUpdateChallenge } from "@/lib/hooks";
import type { ChallengeInput } from "@/lib/queries";
import type {
  BlindTestConfig,
  CadenasConfig,
  Challenge,
  ChallengeConfig,
  ChallengeType,
  FlappyConfig,
  PreuveConfig,
  Team,
} from "@/lib/types";
import {
  BlindTestConfigEditor,
  emptyBlindTestConfig,
} from "./BlindTestConfigEditor";
import {
  CadenasConfigEditor,
  emptyCadenasConfig,
} from "./CadenasConfigEditor";
import {
  PreuveConfigEditor,
  emptyPreuveConfig,
} from "./PreuveConfigEditor";
import {
  FlappyConfigEditor,
  emptyFlappyConfig,
} from "./FlappyConfigEditor";

// --- Registre des types d'épreuve (on en ajoute un par un) ---

export const CHALLENGE_TYPES: { value: ChallengeType; label: string }[] = [
  { value: "blind_test", label: "Blind test" },
  { value: "cadenas", label: "Cadenas" },
  { value: "preuve", label: "Preuve (photo/vidéo)" },
  { value: "flappy", label: "Flappy (mini-jeu)" },
];

function emptyConfigFor(type: ChallengeType): ChallengeConfig {
  if (type === "cadenas") return emptyCadenasConfig();
  if (type === "preuve") return emptyPreuveConfig();
  if (type === "flappy") return emptyFlappyConfig();
  return emptyBlindTestConfig();
}

function ConfigEditor({
  type,
  config,
  onChange,
}: {
  type: ChallengeType;
  config: ChallengeConfig;
  onChange: (c: ChallengeConfig) => void;
}) {
  if (type === "blind_test") {
    return (
      <BlindTestConfigEditor
        config={config as BlindTestConfig}
        onChange={onChange}
      />
    );
  }
  if (type === "cadenas") {
    return (
      <CadenasConfigEditor
        config={config as CadenasConfig}
        onChange={onChange}
      />
    );
  }
  if (type === "preuve") {
    return (
      <PreuveConfigEditor
        config={config as PreuveConfig}
        onChange={onChange}
      />
    );
  }
  if (type === "flappy") {
    return (
      <FlappyConfigEditor
        config={config as FlappyConfig}
        onChange={onChange}
      />
    );
  }
  return (
    <p style={{ color: "var(--ink-dim)" }}>
      Ce type d&apos;épreuve n&apos;a pas encore d&apos;éditeur.
    </p>
  );
}

/** Nettoie + valide la config selon le type. Renvoie une erreur le cas échéant. */
function sanitizeConfig(
  type: ChallengeType,
  config: ChallengeConfig,
): { config: ChallengeConfig; error?: string } {
  if (type === "blind_test") {
    const c = config as BlindTestConfig;
    const tracks = (c.tracks ?? [])
      .filter((t) => t.url.trim())
      .map((t) => ({
        url: t.url.trim(),
        label: t.label?.trim() || undefined,
      }));

    const questions = (c.questions ?? [])
      .map((q) => {
        const requireAll = (q.requireAll ?? [])
          .map((g) => g.map((x) => x.trim()).filter(Boolean))
          .filter((g) => g.length > 0);
        return {
          label: q.label.trim(),
          placeholder: q.placeholder?.trim() || undefined,
          answers: q.answers.map((a) => a.trim()).filter(Boolean),
          requireAll: requireAll.length ? requireAll : undefined,
        };
      })
      .filter((q) => q.label)
      .map((q, i) => ({ key: `q${i + 1}`, ...q }));

    if (questions.length === 0) {
      return { config, error: "Ajoute au moins une question avec un intitulé." };
    }
    if (questions.some((q) => q.answers.length === 0 && !q.requireAll)) {
      return {
        config,
        error:
          "Chaque question doit avoir au moins une réponse acceptée ou des mots requis.",
      };
    }
    return { config: { tracks, questions } };
  }

  if (type === "cadenas") {
    const c = config as CadenasConfig;
    const codes = (c.codes ?? []).map((x) => x.trim()).filter(Boolean);
    if (codes.length === 0) {
      return { config, error: "Ajoute au moins un code accepté." };
    }
    return {
      config: {
        statement: c.statement?.trim() || undefined,
        hint: c.hint?.trim() || undefined,
        placeholder: c.placeholder?.trim() || undefined,
        codes,
      },
    };
  }

  if (type === "preuve") {
    const c = config as PreuveConfig;
    return {
      config: {
        media: c.media === "video" ? "video" : "image",
        statement: c.statement?.trim() || undefined,
      },
    };
  }

  if (type === "flappy") {
    const c = config as FlappyConfig;
    const target = Number.isFinite(c.target) && c.target > 0 ? c.target : 15;
    return {
      config: {
        target,
        birdUrl: c.birdUrl?.trim() || undefined,
        pipeUrl: c.pipeUrl?.trim() || undefined,
      },
    };
  }

  return { config };
}

// --- Styles de champs ---

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: "0.4rem",
};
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

export function ChallengeEditor({
  challenge,
  teams,
  onDone,
}: {
  challenge: Challenge | null;
  teams: Team[];
  onDone: () => void;
}) {
  const create = useCreateChallenge();
  const update = useUpdateChallenge();

  const [teamId, setTeamId] = useState(challenge?.team_id ?? "");
  const [phase, setPhase] = useState(challenge?.phase ?? "independent");
  const [ord, setOrd] = useState(String(challenge?.ord ?? 1));
  const [type, setType] = useState<ChallengeType>(
    challenge?.type ?? "blind_test",
  );
  const [title, setTitle] = useState(challenge?.title ?? "");
  const [intro, setIntro] = useState(challenge?.intro ?? "");
  const [reward, setReward] = useState(challenge?.reward ?? "");
  const [maxAttempts, setMaxAttempts] = useState(
    challenge?.max_attempts != null ? String(challenge.max_attempts) : "",
  );
  const [config, setConfig] = useState<ChallengeConfig>(
    challenge?.config ?? emptyConfigFor(type),
  );
  const [error, setError] = useState<string | null>(null);

  const pending = create.isPending || update.isPending;

  function onSave() {
    setError(null);
    const t = title.trim();
    if (!t) {
      setError("Le titre est obligatoire.");
      return;
    }
    const sanitized = sanitizeConfig(type, config);
    if (sanitized.error) {
      setError(sanitized.error);
      return;
    }

    const input: ChallengeInput = {
      team_id: teamId || null,
      phase,
      ord: Number.parseInt(ord, 10) || 0,
      type,
      title: t,
      intro: intro.trim() || null,
      reward: reward.trim() || null,
      config: sanitized.config,
      max_attempts: maxAttempts.trim()
        ? Number.parseInt(maxAttempts, 10)
        : null,
    };

    const onError = (e: unknown) => setError((e as Error).message);
    if (challenge) {
      update.mutate({ id: challenge.id, input }, { onSuccess: onDone, onError });
    } else {
      create.mutate(input, { onSuccess: onDone, onError });
    }
  }

  return (
    <div className="panel" style={{ padding: "1.8rem", maxWidth: 720 }}>
      <p className="eg-kicker">{challenge ? "Éditer" : "Nouvelle épreuve"}</p>
      <h2 className="eg-title" style={{ fontSize: "1.7rem", margin: "0.3rem 0 1.6rem" }}>
        {challenge ? challenge.title : "Créer une épreuve"}
      </h2>

      {/* Champs communs */}
      <div
        className="grid"
        style={{ gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}
      >
        <div>
          <label className="eg-kicker" style={labelStyle}>
            Équipe
          </label>
          <select
            style={inputStyle}
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
          >
            <option value="">Commune (aucune)</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="eg-kicker" style={labelStyle}>
            Type
          </label>
          <select
            style={inputStyle}
            value={type}
            onChange={(e) => {
              const next = e.target.value as ChallengeType;
              setType(next);
              // config vierge si on change de type sur une nouvelle épreuve
              if (!challenge) setConfig(emptyConfigFor(next));
            }}
          >
            {CHALLENGE_TYPES.map((ct) => (
              <option key={ct.value} value={ct.value}>
                {ct.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="eg-kicker" style={labelStyle}>
            Phase
          </label>
          <select
            style={inputStyle}
            value={phase}
            onChange={(e) => setPhase(e.target.value)}
          >
            <option value="independent">Indépendante</option>
            <option value="final">Finale</option>
          </select>
        </div>

        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: "0.8rem" }}
        >
          <div>
            <label className="eg-kicker" style={labelStyle}>
              Ordre
            </label>
            <input
              style={inputStyle}
              type="number"
              value={ord}
              onChange={(e) => setOrd(e.target.value)}
            />
          </div>
          <div>
            <label className="eg-kicker" style={labelStyle}>
              Essais max
            </label>
            <input
              style={inputStyle}
              type="number"
              placeholder="∞"
              value={maxAttempts}
              onChange={(e) => setMaxAttempts(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label className="eg-kicker" style={labelStyle}>
          Titre
        </label>
        <input
          style={inputStyle}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nom de l'épreuve"
        />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label className="eg-kicker" style={labelStyle}>
          Consigne (intro)
        </label>
        <textarea
          style={{ ...inputStyle, minHeight: 64, resize: "vertical" }}
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          placeholder="Texte affiché au-dessus de l'épreuve"
        />
      </div>

      <div style={{ marginBottom: "1.6rem" }}>
        <label className="eg-kicker" style={labelStyle}>
          Récompense (indice révélé si réussi)
        </label>
        <textarea
          style={{ ...inputStyle, minHeight: 64, resize: "vertical" }}
          value={reward}
          onChange={(e) => setReward(e.target.value)}
          placeholder="Ex. Fragment obtenu : le chiffre 3."
        />
      </div>

      {/* Éditeur spécifique au type */}
      <div
        style={{
          borderTop: "1px solid var(--edge)",
          paddingTop: "1.4rem",
          marginBottom: "1.4rem",
        }}
      >
        <ConfigEditor type={type} config={config} onChange={setConfig} />
      </div>

      {error && (
        <p style={{ color: "var(--blood-bright)", marginBottom: "1rem", fontSize: "0.9rem" }}>
          {error}
        </p>
      )}

      <div style={{ display: "flex", gap: "0.8rem" }}>
        <button
          className="eg-btn eg-btn--danger"
          onClick={onSave}
          disabled={pending}
        >
          {pending ? "Enregistrement…" : challenge ? "Enregistrer" : "Créer"}
        </button>
        <button
          className="eg-btn eg-btn--ghost"
          onClick={onDone}
          disabled={pending}
        >
          Annuler
        </button>
      </div>
    </div>
  );
}
