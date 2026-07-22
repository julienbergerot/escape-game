"use client";

import type { CadenasConfig } from "@/lib/types";

export function emptyCadenasConfig(): CadenasConfig {
  return { statement: "", hint: "", placeholder: "", codes: [] };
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

export function CadenasConfigEditor({
  config,
  onChange,
}: {
  config: CadenasConfig;
  onChange: (c: CadenasConfig) => void;
}) {
  const codes = config.codes ?? [];

  return (
    <div className="flex flex-col" style={{ gap: "1.2rem" }}>
      <div>
        <label className="eg-kicker" style={labelStyle}>
          Énigme (optionnel — laisser vide si le puzzle est physique / IRL)
        </label>
        <textarea
          style={{ ...inputStyle, minHeight: 90, resize: "vertical" }}
          placeholder="Le texte de l'énigme affiché aux joueurs, ou rien si l'indice se trouve dans la vraie vie."
          value={config.statement ?? ""}
          onChange={(e) => onChange({ ...config, statement: e.target.value })}
        />
      </div>

      <div>
        <label className="eg-kicker" style={labelStyle}>
          Indice (optionnel — révélable à la demande par l&apos;équipe)
        </label>
        <input
          style={inputStyle}
          placeholder="Un coup de pouce si l'équipe bloque"
          value={config.hint ?? ""}
          onChange={(e) => onChange({ ...config, hint: e.target.value })}
        />
      </div>

      <div>
        <label className="eg-kicker" style={labelStyle}>
          Placeholder du champ code (optionnel)
        </label>
        <input
          style={inputStyle}
          placeholder="Ex. Code à 4 chiffres"
          value={config.placeholder ?? ""}
          onChange={(e) => onChange({ ...config, placeholder: e.target.value })}
        />
      </div>

      <div>
        <label className="eg-kicker" style={labelStyle}>
          Codes acceptés — un par ligne (comparaison exacte)
        </label>
        <textarea
          style={{ ...inputStyle, minHeight: 78, resize: "vertical" }}
          placeholder={"1789\nquatorze juillet"}
          value={codes.join("\n")}
          onChange={(e) =>
            onChange({ ...config, codes: e.target.value.split("\n") })
          }
        />
        <p style={{ color: "var(--ink-faint)", fontSize: "0.8rem", marginTop: "0.4rem" }}>
          La casse, les accents et les espaces sont ignorés. Mets plusieurs
          lignes pour accepter des variantes.
        </p>
      </div>
    </div>
  );
}
