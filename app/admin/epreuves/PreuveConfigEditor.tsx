"use client";

import type { PreuveConfig } from "@/lib/types";

export function emptyPreuveConfig(): PreuveConfig {
  return { media: "image", statement: "" };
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

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: "0.4rem",
};

export function PreuveConfigEditor({
  config,
  onChange,
}: {
  config: PreuveConfig;
  onChange: (c: PreuveConfig) => void;
}) {
  return (
    <div className="flex flex-col" style={{ gap: "1.2rem" }}>
      <div>
        <label className="eg-kicker" style={labelStyle}>
          Média demandé
        </label>
        <select
          style={inputStyle}
          value={config.media}
          onChange={(e) =>
            onChange({ ...config, media: e.target.value as PreuveConfig["media"] })
          }
        >
          <option value="image">Photo (image)</option>
          <option value="video">Vidéo</option>
        </select>
      </div>

      <div>
        <label className="eg-kicker" style={labelStyle}>
          Consigne détaillée (optionnel)
        </label>
        <textarea
          style={{ ...inputStyle, minHeight: 90, resize: "vertical" }}
          placeholder="Ex. Filmez votre équipe faisant 10 pompes. / Photographiez le fruit caché."
          value={config.statement ?? ""}
          onChange={(e) => onChange({ ...config, statement: e.target.value })}
        />
      </div>

      <p style={{ color: "var(--ink-faint)", fontSize: "0.8rem" }}>
        L&apos;envoi est examiné par l&apos;organisateur, qui valide ou refuse
        avec un message.
      </p>
    </div>
  );
}
