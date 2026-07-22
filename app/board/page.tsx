"use client";

import { QRCodeCanvas } from "qrcode.react";
import { ConfigBanner } from "@/app/components/ConfigBanner";
import {
  useAllAttempts,
  useGameState,
  useRealtimeSync,
  useTeams,
} from "@/lib/hooks";
import type { Attempt, Team } from "@/lib/types";
import { FinalBoard } from "./FinalBoard";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "";
const JOIN_URL = APP_URL ? `${APP_URL.replace(/\/$/, "")}/welcome` : "";

export default function BoardPage() {
  useRealtimeSync();
  const game = useGameState();
  const teams = useTeams();
  const attempts = useAllAttempts();

  const teamList = teams.data ?? [];
  const connected = teamList.filter((t) => t.connected).length;
  const total = teamList.length || 3;
  const allConnected = total > 0 && connected >= total;
  const launched = game.data?.status === "launched";
  const isFinal = game.data?.current_phase === "final";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12 text-center">
      <ConfigBanner />

      {/* En-tête commun */}
      <p className="eg-kicker">Avis de recherche</p>
      <h1
        className="eg-title flicker"
        style={{ fontSize: "clamp(3rem, 11vw, 8rem)", margin: "0.4rem 0 0.2rem" }}
      >
        Disparition
      </h1>
      <p style={{ color: "var(--ink-dim)", maxWidth: 620, marginBottom: "2.5rem" }}>
        Quelqu&apos;un manque à l&apos;appel. La dernière personne qui organisait
        ces soirées s&apos;est volatilisée. Ce soir, c&apos;est vous qui menez
        l&apos;enquête.
      </p>

      {!launched ? (
        <StandbyView />
      ) : isFinal ? (
        <FinalBoard />
      ) : allConnected ? (
        <Scoreboard teams={teamList} attempts={attempts.data ?? []} />
      ) : (
        <JoinView teams={teamList} connected={connected} total={total} />
      )}
    </main>
  );
}

function StandbyView() {
  return (
    <div className="panel" style={{ padding: "2.5rem 3rem", maxWidth: 560 }}>
      <span className="pulse-dot" style={{ color: "var(--amber)", fontSize: "2rem" }}>
        ●
      </span>
      <p className="eg-display" style={{ fontSize: "1.4rem", marginTop: "0.8rem" }}>
        L&apos;enquête n&apos;a pas encore commencé.
      </p>
      <p style={{ color: "var(--ink-dim)", marginTop: "0.6rem" }}>
        En attente de l&apos;organisateur…
      </p>
    </div>
  );
}

function JoinView({
  teams,
  connected,
  total,
}: {
  teams: Team[];
  connected: number;
  total: number;
}) {
  return (
    <div
      className="w-full grid items-center gap-10"
      style={{ maxWidth: 980, gridTemplateColumns: "minmax(240px, 1fr) 1fr" }}
    >
      {/* QR code */}
      <div className="flex flex-col items-center">
        <div
          style={{
            background: "#f4f1e8",
            padding: "1.1rem",
            borderRadius: 14,
            boxShadow: "0 20px 40px -20px rgba(0,0,0,0.8)",
          }}
        >
          {JOIN_URL ? (
            <QRCodeCanvas value={JOIN_URL} size={220} fgColor="#0a0a0a" bgColor="#f4f1e8" />
          ) : (
            <div
              style={{
                width: 220,
                height: 220,
                display: "grid",
                placeItems: "center",
                color: "#7a2019",
                fontSize: "0.8rem",
                padding: 12,
                textAlign: "center",
              }}
            >
              Définis NEXT_PUBLIC_APP_URL pour générer le QR code
            </div>
          )}
        </div>
        <p className="eg-kicker" style={{ marginTop: "1rem" }}>
          Scanne pour entrer
        </p>
      </div>

      {/* Suivi des connexions */}
      <div className="text-left">
        <p className="eg-quote">
          « Trois voies s&apos;ouvrent dans l&apos;ombre. Trouve le signe qui
          t&apos;est destiné, et il te dira à qui tu appartiens. »
        </p>

        <div style={{ marginTop: "1.8rem" }}>
          <div
            className="eg-kicker"
            style={{ display: "flex", justifyContent: "space-between" }}
          >
            <span>Équipes rassemblées</span>
            <span style={{ color: "var(--amber)" }}>
              {connected}/{total}
            </span>
          </div>

          <div className="flex flex-col gap-3" style={{ marginTop: "0.9rem" }}>
            {teams.map((t) => (
              <TeamSlot key={t.id} team={t} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TeamSlot({ team }: { team: Team }) {
  return (
    <div
      className="panel"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.9rem",
        padding: "0.85rem 1.1rem",
        opacity: team.connected ? 1 : 0.5,
        borderColor: team.connected ? team.color : "var(--edge)",
      }}
    >
      <span
        className={team.connected ? "" : "pulse-dot"}
        style={{
          width: 12,
          height: 12,
          borderRadius: 999,
          background: team.connected ? team.color : "transparent",
          border: `2px solid ${team.color}`,
          flexShrink: 0,
        }}
      />
      <span className="eg-display" style={{ fontSize: "1.05rem", flex: 1 }}>
        {team.connected ? team.name : "· · · · · ·"}
      </span>
      <span className={`badge ${team.connected ? "badge--on" : "badge--off"}`}>
        {team.connected ? "En jeu" : "Absente"}
      </span>
    </div>
  );
}

function Scoreboard({ teams, attempts }: { teams: Team[]; attempts: Attempt[] }) {
  const rows = teams
    .map((t) => {
      const solved = new Set(
        attempts
          .filter((a) => a.team_id === t.id && a.is_correct)
          .map((a) => a.challenge_id),
      ).size;
      return { team: t, solved };
    })
    .sort((a, b) => b.solved - a.solved);

  return (
    <div style={{ width: "100%", maxWidth: 900 }}>
      <span className="eg-stamp">En cours</span>
      <p className="eg-kicker" style={{ marginTop: "1.4rem" }}>
        Progression de l&apos;enquête
      </p>

      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${teams.length || 3}, 1fr)`,
          gap: "1.4rem",
          marginTop: "1.2rem",
        }}
      >
        {rows.map((r) => (
          <div
            key={r.team.id}
            className="panel"
            style={{ padding: "2rem 1.5rem", borderColor: r.team.color }}
          >
            <div
              className="eg-display"
              style={{ color: r.team.color, fontSize: "1.15rem" }}
            >
              {r.team.name}
            </div>
            <div
              className="eg-title flicker"
              style={{ fontSize: "clamp(3rem, 7vw, 5rem)", margin: "0.4rem 0" }}
            >
              {r.solved}
            </div>
            <div className="eg-kicker">
              étape{r.solved > 1 ? "s" : ""} réussie{r.solved > 1 ? "s" : ""}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
