"use client";

import Link from "next/link";
import { useState } from "react";
import { ConfigBanner } from "@/app/components/ConfigBanner";
import { useClaimCode, useGameState } from "@/lib/hooks";
import { setStoredTeam, useStoredTeam } from "@/lib/team-store";

export default function WelcomePage() {
  const game = useGameState();
  const storedTeam = useStoredTeam();
  const claim = useClaimCode();
  const [code, setCode] = useState("");

  // 1) Déjà rattaché à une équipe -> écran d'accueil de l'équipe
  if (storedTeam) {
    return <TeamWelcome />;
  }

  const launched = game.data?.status === "launched";

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    claim.mutate(code, {
      onSuccess: (team) => setStoredTeam(team),
    });
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <ConfigBanner />
      <div className="panel" style={{ padding: "2.5rem", maxWidth: 520, width: "100%" }}>
        <p className="eg-kicker">Avis de recherche</p>
        <h1 className="eg-title" style={{ fontSize: "2.4rem", margin: "0.4rem 0 1.4rem" }}>
          Qui es-tu ?
        </h1>

        {!launched ? (
          <p style={{ color: "var(--ink-dim)" }}>
            L&apos;enquête n&apos;a pas encore commencé. Reviens quand
            l&apos;organisateur aura ouvert le dossier.
          </p>
        ) : (
          <>
            <p className="eg-quote" style={{ marginBottom: "1.6rem" }}>
              « Un nom se cache dans l&apos;ombre des lieux. Trouve le signe qui
              t&apos;attend, saisis-le ici, et tu sauras à qui tu appartiens. »
            </p>

            <form onSubmit={onSubmit} className="flex flex-col gap-4">
              <input
                className="eg-input"
                placeholder="Ton code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoFocus
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="submit"
                className="eg-btn eg-btn--danger"
                disabled={claim.isPending || !code.trim()}
              >
                {claim.isPending ? "Vérification…" : "Révéler mon équipe"}
              </button>
            </form>

            {claim.isError && (
              <p
                style={{
                  color: "var(--blood-bright)",
                  marginTop: "1rem",
                  fontSize: "0.9rem",
                }}
              >
                {(claim.error as Error).message}
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function TeamWelcome() {
  const team = useStoredTeam();
  if (!team) return null;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <div
        className="panel"
        style={{
          padding: "2.75rem",
          maxWidth: 560,
          width: "100%",
          borderColor: team.color,
          boxShadow: `0 30px 60px -30px ${team.color}55, 0 0 0 1px ${team.color}22`,
        }}
      >
        <p className="eg-kicker" style={{ color: team.color }}>
          Ton camp est révélé
        </p>
        <h1
          className="eg-title"
          style={{ fontSize: "2.8rem", margin: "0.5rem 0 1.4rem", color: team.color }}
        >
          {team.name}
        </h1>

        <p style={{ color: "var(--ink-dim)", lineHeight: 1.75, marginBottom: "1.2rem" }}>
          Le sort en est jeté : tu rejoins l&apos;équipe{" "}
          <strong style={{ color: "var(--ink)" }}>{team.name}</strong>. Quelqu&apos;un a
          disparu ce soir, et c&apos;est à vous de remonter sa trace. Choisis le
          coéquipier en qui tu as le plus confiance — vous ne serez que deux — puis
          éloignez-vous discrètement des autres camps.
        </p>
        <p style={{ color: "var(--ink-dim)", lineHeight: 1.75, marginBottom: "1.8rem" }}>
          Trouvez un endroit à l&apos;écart, où personne ne pourra vous entendre ni
          voir vos indices. Là, dans l&apos;ombre, votre enquête commence. Chaque
          fragment compte, et le temps joue contre vous. Ne faites confiance à
          personne d&apos;autre.
        </p>

        <Link href="/play" className="eg-btn eg-btn--danger" style={{ display: "inline-block" }}>
          Commencer l&apos;aventure →
        </Link>
      </div>
    </main>
  );
}
