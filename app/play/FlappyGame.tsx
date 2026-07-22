"use client";

import { useEffect, useRef, useState } from "react";
import type { Attempt, Challenge, FlappyConfig, StoredTeam } from "@/lib/types";
import { useSubmitFlow } from "./ChallengeRunner";

// Dimensions logiques du canvas (mises à l'échelle en CSS).
const W = 340;
const H = 480;
// Constantes de jeu.
const GRAV = 0.22;
const FLAP = -5.6;
const MAX_FALL = 6; // vitesse de chute max -> contrôle plus doux
const PIPE_W = 56;
const GAP = 170;
const SPEED = 1.9;
const SPACING = 230;
const BIRD_X = 84;
const BIRD_R = 17;
const BIRD_SIZE = 46;

type Phase = "idle" | "playing" | "over";

interface Pipe {
  x: number;
  gapY: number;
  passed: boolean;
}
interface GameState {
  birdY: number;
  vel: number;
  pipes: Pipe[];
  score: number;
}

function freshGame(): GameState {
  return { birdY: H / 2, vel: 0, pipes: [], score: 0 };
}

export function FlappyGame({
  team,
  challenge,
  attempts,
}: {
  team: StoredTeam;
  challenge: Challenge;
  attempts: Attempt[];
}) {
  const config = challenge.config as FlappyConfig;
  const target = config.target ?? 15;
  const birdUrl = config.birdUrl || "/heimer.png";
  const pipeUrl = config.pipeUrl || "";

  const run = useSubmitFlow(team, challenge, attempts);
  // Callback d'envoi toujours à jour (évite un closure figé dans la boucle).
  const submitRef = useRef(run.submit);
  submitRef.current = run.submit;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const pipeImgRef = useRef<HTMLImageElement | null>(null);
  const gameRef = useRef<GameState>(freshGame());
  const phaseRef = useRef<Phase>("idle");
  const endedRef = useRef(false);
  const rafRef = useRef(0);

  const [phase, setPhase] = useState<Phase>("idle");
  const [score, setScore] = useState(0);
  const [lastScore, setLastScore] = useState(0);
  const [won, setWon] = useState(false);

  function setPhaseBoth(p: Phase) {
    phaseRef.current = p;
    setPhase(p);
  }

  function start() {
    gameRef.current = freshGame();
    endedRef.current = false;
    setScore(0);
    setWon(false);
    setPhaseBoth("playing");
  }

  function endGame() {
    if (endedRef.current) return;
    endedRef.current = true;
    const finalScore = gameRef.current.score;
    const success = finalScore > target;
    setLastScore(finalScore);
    setWon(success);
    setPhaseBoth("over");
    // Enregistre la tentative (réussie si score > cible) -> le parent révèle
    // la récompense en cas de succès.
    submitRef.current(success, { score: String(finalScore) });
  }

  // Chargement de l'image de l'oiseau.
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
    };
    img.src = birdUrl;
    return () => {
      imgRef.current = null;
    };
  }, [birdUrl]);

  // Chargement de l'image des obstacles (optionnel).
  useEffect(() => {
    if (!pipeUrl) {
      pipeImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      pipeImgRef.current = img;
    };
    img.src = pipeUrl;
    return () => {
      pipeImgRef.current = null;
    };
  }, [pipeUrl]);

  // Boucle de jeu (moteur — pas de données ici).
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const context = ctx; // fige le type non-null pour la closure de la boucle

    function flap() {
      if (phaseRef.current === "playing") gameRef.current.vel = FLAP;
    }

    function step() {
      const g = gameRef.current;

      if (phaseRef.current === "playing") {
        g.vel = Math.min(g.vel + GRAV, MAX_FALL);
        g.birdY += g.vel;

        const last = g.pipes[g.pipes.length - 1];
        if (!last || last.x < W - SPACING) {
          const gapY = 60 + Math.random() * (H - 120 - GAP);
          g.pipes.push({ x: W, gapY, passed: false });
        }
        for (const p of g.pipes) p.x -= SPEED;
        g.pipes = g.pipes.filter((p) => p.x + PIPE_W > -10);

        for (const p of g.pipes) {
          if (!p.passed && p.x + PIPE_W < BIRD_X) {
            p.passed = true;
            g.score += 1;
            setScore(g.score);
          }
        }

        let hit = g.birdY - BIRD_R < 0 || g.birdY + BIRD_R > H;
        for (const p of g.pipes) {
          const inX = BIRD_X + BIRD_R > p.x && BIRD_X - BIRD_R < p.x + PIPE_W;
          if (inX && (g.birdY - BIRD_R < p.gapY || g.birdY + BIRD_R > p.gapY + GAP)) {
            hit = true;
          }
        }
        if (hit) endGame();
      }

      render(context, g, imgRef.current, pipeImgRef.current, phaseRef.current);
      rafRef.current = requestAnimationFrame(step);
    }

    function onKey(e: KeyboardEvent) {
      if (e.code === "Space") {
        e.preventDefault();
        flap();
      }
    }
    function onPointer(e: PointerEvent) {
      e.preventDefault();
      flap();
    }

    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", onPointer);
    rafRef.current = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", onPointer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="panel" style={{ padding: "1.6rem", maxWidth: 400, width: "100%" }}>
      <p className="eg-kicker">Épreuve — mini-jeu</p>
      <h2 className="eg-title" style={{ fontSize: "1.7rem", margin: "0.3rem 0 0.4rem" }}>
        {challenge.title}
      </h2>
      <p style={{ color: "var(--ink-dim)", marginBottom: "1rem", fontSize: "0.9rem" }}>
        Dépasse <strong style={{ color: "var(--amber)" }}>{target}</strong> points.
        Clique / espace pour voler.
      </p>

      <div style={{ position: "relative", width: "100%", aspectRatio: `${W} / ${H}` }}>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 10,
            border: "1px solid var(--edge)",
            display: "block",
            touchAction: "none",
            cursor: "pointer",
          }}
        />

        {phase === "playing" && (
          <div
            className="eg-title"
            style={{
              position: "absolute",
              top: 12,
              left: 0,
              right: 0,
              textAlign: "center",
              fontSize: "2rem",
              pointerEvents: "none",
              textShadow: "0 2px 6px rgba(0,0,0,0.7)",
            }}
          >
            {score}
          </div>
        )}

        {phase !== "playing" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.9rem",
              background: "rgba(6,7,9,0.72)",
              borderRadius: 10,
              padding: "1rem",
              textAlign: "center",
            }}
          >
            {phase === "over" && won ? (
              <>
                <span className="eg-stamp">Réussi</span>
                <p className="eg-display" style={{ fontSize: "1.2rem" }}>
                  {lastScore} points — validation…
                </p>
              </>
            ) : phase === "over" ? (
              <>
                <p className="eg-display" style={{ fontSize: "1.4rem" }}>
                  Score&nbsp;: {lastScore}
                </p>
                <p style={{ color: "var(--ink-dim)", fontSize: "0.9rem" }}>
                  Il fallait plus de {target} points.
                </p>
                <button className="eg-btn eg-btn--danger" onClick={start}>
                  Réessayer
                </button>
              </>
            ) : (
              <>
                <p className="eg-display" style={{ fontSize: "1.3rem" }}>
                  Prêt&nbsp;?
                </p>
                <button className="eg-btn eg-btn--danger" onClick={start}>
                  Start
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function render(
  ctx: CanvasRenderingContext2D,
  g: GameState,
  img: HTMLImageElement | null,
  pipeImg: HTMLImageElement | null,
  phase: Phase,
) {
  // fond
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#0d1016");
  grad.addColorStop(1, "#070809");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // obstacles
  for (const p of g.pipes) {
    if (pipeImg && pipeImg.width > 0) {
      // colonne sombre + « tourelle » (l'image) à l'ouverture du passage
      const capH = PIPE_W * (pipeImg.height / pipeImg.width);
      ctx.fillStyle = "#241a10";
      ctx.fillRect(p.x, 0, PIPE_W, Math.max(0, p.gapY - capH));
      ctx.fillRect(
        p.x,
        p.gapY + GAP + capH,
        PIPE_W,
        Math.max(0, H - (p.gapY + GAP + capH)),
      );
      // tourelle du haut (retournée vers le bas)
      ctx.save();
      ctx.translate(p.x, p.gapY);
      ctx.scale(1, -1);
      ctx.drawImage(pipeImg, 0, 0, PIPE_W, capH);
      ctx.restore();
      // tourelle du bas
      ctx.drawImage(pipeImg, p.x, p.gapY + GAP, PIPE_W, capH);
    } else {
      ctx.fillStyle = "#b3372c";
      ctx.fillRect(p.x, 0, PIPE_W, p.gapY);
      ctx.fillRect(p.x, p.gapY + GAP, PIPE_W, H - p.gapY - GAP);
      ctx.fillStyle = "#d64134";
      ctx.fillRect(p.x - 3, p.gapY - 14, PIPE_W + 6, 14);
      ctx.fillRect(p.x - 3, p.gapY + GAP, PIPE_W + 6, 14);
    }
  }

  // oiseau
  const angle = Math.max(-0.4, Math.min(0.9, g.vel * 0.05));
  ctx.save();
  ctx.translate(BIRD_X, g.birdY);
  ctx.rotate(phase === "playing" ? angle : 0);
  if (img) {
    // ajuste au plus grand côté en gardant les proportions
    const scale = BIRD_SIZE / Math.max(img.width, img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  } else {
    ctx.fillStyle = "#d8a24a";
    ctx.beginPath();
    ctx.arc(0, 0, BIRD_R, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
