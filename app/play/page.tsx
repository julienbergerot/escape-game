"use client";

import Link from "next/link";
import { clearStoredTeam, useStoredTeam } from "@/lib/team-store";

export default function PlayPage() {
  const team = useStoredTeam();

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

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <div
        className="panel"
        style={{ padding: "2.5rem", maxWidth: 560, width: "100%", borderColor: team.color }}
      >
        <p className="eg-kicker" style={{ color: team.color }}>
          Équipe
        </p>
        <h1 className="eg-title" style={{ fontSize: "2.4rem", margin: "0.4rem 0 1.2rem", color: team.color }}>
          {team.name}
        </h1>

        <p style={{ color: "var(--ink-dim)", lineHeight: 1.75 }}>
          Tu es l&apos;équipe <strong style={{ color: "var(--ink)" }}>{team.name}</strong>.
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
          tempor incididunt ut labore et dolore magna aliqua.
        </p>

        <p
          className="eg-kicker"
          style={{ color: "var(--blood-bright)", marginTop: "2rem" }}
        >
          [ À FAIRE — épreuves de l&apos;équipe ]
        </p>

        <button
          className="eg-btn eg-btn--ghost"
          style={{ marginTop: "2rem", fontSize: "0.7rem" }}
          onClick={() => clearStoredTeam()}
        >
          Quitter l&apos;équipe (dev)
        </button>
      </div>
    </main>
  );
}
