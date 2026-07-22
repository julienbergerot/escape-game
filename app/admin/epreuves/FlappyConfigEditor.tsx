"use client";

import type { FlappyConfig } from "@/lib/types";

export function emptyFlappyConfig(): FlappyConfig {
  return { target: 15, birdUrl: "", pipeUrl: "" };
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

export function FlappyConfigEditor({
  config,
  onChange,
}: {
  config: FlappyConfig;
  onChange: (c: FlappyConfig) => void;
}) {
  return (
    <div className="flex flex-col" style={{ gap: "1.2rem" }}>
      <div>
        <label className="eg-kicker" style={labelStyle}>
          Score à dépasser
        </label>
        <input
          style={inputStyle}
          type="number"
          min={1}
          value={String(config.target ?? 15)}
          onChange={(e) =>
            onChange({ ...config, target: Number.parseInt(e.target.value, 10) || 0 })
          }
        />
      </div>

      <div>
        <label className="eg-kicker" style={labelStyle}>
          Image de l&apos;oiseau (URL, optionnel)
        </label>
        <input
          style={inputStyle}
          placeholder="/heimer.png (défaut) ou une URL d'image"
          value={config.birdUrl ?? ""}
          onChange={(e) => onChange({ ...config, birdUrl: e.target.value })}
        />
        <p style={{ color: "var(--ink-faint)", fontSize: "0.8rem", marginTop: "0.4rem" }}>
          Par défaut <code>/heimer.png</code> (dans <code>public/</code>).
          Laisse vide pour l&apos;utiliser, ou colle une autre URL d&apos;image.
        </p>
      </div>

      <div>
        <label className="eg-kicker" style={labelStyle}>
          Image des obstacles (URL, optionnel)
        </label>
        <input
          style={inputStyle}
          placeholder="Ex. /tourelle.png — vide = rectangles rouges"
          value={config.pipeUrl ?? ""}
          onChange={(e) => onChange({ ...config, pipeUrl: e.target.value })}
        />
        <p style={{ color: "var(--ink-faint)", fontSize: "0.8rem", marginTop: "0.4rem" }}>
          Si renseigné, l&apos;image est dessinée en haut/bas de chaque obstacle
          (ex. une tourelle). Vide = tuyaux rectangulaires.
        </p>
      </div>
    </div>
  );
}
