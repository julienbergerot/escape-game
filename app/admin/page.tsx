"use client";

import Link from "next/link";
import { ConfigBanner } from "@/app/components/ConfigBanner";
import {
  useAllAttempts,
  useAllChallenges,
  useGameState,
  useLaunchGame,
  useRealtimeSync,
  useResetGame,
  useSetPhase,
  useTeams,
} from "@/lib/hooks";
import type { GamePhase, GameStatus } from "@/lib/types";
import { FinalControl } from "./FinalControl";
import { ReviewQueue } from "./ReviewQueue";
import { StepsOverview } from "./StepsOverview";

const STATUS_LABEL: Record<GameStatus, string> = {
  idle: "En attente",
  launched: "En cours",
  finished: "Terminée",
};

export default function AdminPage() {
  useRealtimeSync();
  const game = useGameState();
  const teams = useTeams();
  const challenges = useAllChallenges();
  const attempts = useAllAttempts();
  const launch = useLaunchGame();
  const reset = useResetGame();
  const setPhase = useSetPhase();

  const status = game.data?.status ?? "idle";
  const phase: GamePhase = game.data?.current_phase ?? "intro";
  const isFinal = phase === "final";
  const teamList = teams.data ?? [];
  const connected = teamList.filter((t) => t.connected).length;

  return (
    <main className="min-h-screen px-6 py-12" style={{ maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <p className="eg-kicker">Poste de commandement</p>
          <h1 className="eg-title" style={{ fontSize: "2.6rem", margin: "0.3rem 0 2rem" }}>
            Organisateur
          </h1>
        </div>
        <Link
          href="/admin/epreuves"
          className="eg-btn eg-btn--ghost"
          style={{ fontSize: "0.72rem" }}
        >
          Gérer les épreuves →
        </Link>
      </div>

      <ConfigBanner />

      {isFinal && <FinalControl />}

      <ReviewQueue
        teams={teamList}
        challenges={challenges.data ?? []}
        attempts={attempts.data ?? []}
      />

      {/* État de la partie */}
      <section
        className="panel"
        style={{ padding: "1.6rem 1.8rem", marginBottom: "1.5rem" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div>
            <span className="eg-kicker">Statut de la partie</span>
            <div
              className="eg-display flicker"
              style={{
                fontSize: "1.8rem",
                color: status === "launched" ? "var(--amber)" : "var(--ink)",
              }}
            >
              {STATUS_LABEL[status]}
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.8rem" }}>
            <button
              className="eg-btn eg-btn--danger"
              onClick={() => launch.mutate()}
              disabled={launch.isPending || status === "launched"}
            >
              {status === "launched" ? "Partie lancée" : "Lancer la partie"}
            </button>
            <button
              className="eg-btn eg-btn--ghost"
              onClick={() => {
                if (confirm("Réinitialiser la partie et les connexions ?"))
                  reset.mutate();
              }}
              disabled={reset.isPending}
            >
              Réinitialiser
            </button>
          </div>
        </div>

        {/* Bascule de phase — clique « épreuve finale » au bon moment. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
            marginTop: "1.4rem",
            paddingTop: "1.2rem",
            borderTop: "1px solid var(--edge)",
          }}
        >
          <div>
            <span className="eg-kicker">Phase en cours</span>
            <div className="eg-display" style={{ fontSize: "1.1rem" }}>
              {isFinal ? "Épreuve finale" : "Parcours des équipes"}
            </div>
          </div>
          {!isFinal ? (
            <button
              className="eg-btn eg-btn--danger"
              onClick={() => {
                if (confirm("Basculer en épreuve finale ? Les parcours des équipes seront verrouillés."))
                  setPhase.mutate("final");
              }}
              disabled={setPhase.isPending || status !== "launched"}
            >
              Passer à l&apos;épreuve finale →
            </button>
          ) : (
            <button
              className="eg-btn eg-btn--ghost"
              onClick={() => setPhase.mutate("independent")}
              disabled={setPhase.isPending}
            >
              ← Revenir aux parcours
            </button>
          )}
        </div>
      </section>

      {/* Équipes */}
      <section className="panel" style={{ padding: "1.6rem 1.8rem" }}>
        <div
          className="eg-kicker"
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "1.1rem",
          }}
        >
          <span>Équipes connectées</span>
          <span style={{ color: "var(--amber)" }}>
            {connected}/{teamList.length || 3}
          </span>
        </div>

        {teams.isLoading ? (
          <p style={{ color: "var(--ink-dim)" }}>Chargement…</p>
        ) : teamList.length === 0 ? (
          <p style={{ color: "var(--ink-dim)" }}>
            Aucune équipe. As-tu exécuté le SQL de seed ?
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {teamList.map((t) => (
              <div
                key={t.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  padding: "0.85rem 1rem",
                  borderRadius: 10,
                  border: "1px solid var(--edge)",
                  background: "rgba(0,0,0,0.25)",
                }}
              >
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 999,
                    background: t.connected ? t.color : "transparent",
                    border: `2px solid ${t.color}`,
                    flexShrink: 0,
                  }}
                />
                <span className="eg-display" style={{ flex: 1, fontSize: "1.05rem" }}>
                  {t.name}
                </span>
                <span style={{ color: "var(--ink-faint)", fontSize: "0.78rem" }}>
                  {t.connected_at
                    ? new Date(t.connected_at).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"}
                </span>
                <span className={`badge ${t.connected ? "badge--on" : "badge--off"}`}>
                  {t.connected ? "Connectée" : "En attente"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <StepsOverview
        teams={teamList}
        challenges={challenges.data ?? []}
        attempts={attempts.data ?? []}
        loading={challenges.isLoading || attempts.isLoading}
      />
    </main>
  );
}
