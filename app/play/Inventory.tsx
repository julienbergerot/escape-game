"use client";

import { useState } from "react";

export interface InventoryItem {
  id: string;
  title: string;
  reward: string | null;
  ord: number;
}

export function Inventory({
  items,
  color,
}: {
  items: InventoryItem[];
  color: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="eg-btn eg-btn--ghost"
        style={{ padding: "0.5rem 0.9rem", fontSize: "0.7rem" }}
        onClick={() => setOpen(true)}
      >
        Inventaire · {items.length}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem",
            background: "rgba(0,0,0,0.72)",
            backdropFilter: "blur(3px)",
          }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              padding: "1.8rem",
              width: "100%",
              maxWidth: 560,
              maxHeight: "80vh",
              overflowY: "auto",
              borderColor: color,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "1.3rem",
              }}
            >
              <div>
                <p className="eg-kicker" style={{ color }}>
                  Pièces à conviction
                </p>
                <h2 className="eg-title" style={{ fontSize: "1.6rem" }}>
                  Inventaire
                </h2>
              </div>
              <button
                className="eg-btn eg-btn--ghost"
                style={{ padding: "0.45rem 0.8rem", fontSize: "0.7rem" }}
                onClick={() => setOpen(false)}
              >
                Fermer
              </button>
            </div>

            {items.length === 0 ? (
              <p style={{ color: "var(--ink-dim)" }}>
                Aucun indice pour l&apos;instant. Résolvez des épreuves pour en
                récupérer.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {items.map((it, i) => (
                  <div
                    key={it.id}
                    style={{
                      border: "1px solid var(--edge)",
                      borderLeft: `3px solid ${color}`,
                      borderRadius: 10,
                      padding: "0.9rem 1.1rem",
                      background: "rgba(0,0,0,0.3)",
                    }}
                  >
                    <div
                      className="eg-kicker"
                      style={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <span>Indice n°{i + 1}</span>
                      <span style={{ color: "var(--ink-faint)" }}>{it.title}</span>
                    </div>
                    <p
                      className="eg-display"
                      style={{ fontSize: "1.1rem", marginTop: "0.5rem", lineHeight: 1.5 }}
                    >
                      {it.reward ?? "—"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
