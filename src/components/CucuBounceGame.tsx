import React, { useEffect, useRef, useState } from "react";
import {
  DEFAULT_BOUNCE_CONFIG,
  BounceBall,
  BounceBlock,
  BouncePickup,
  advanceBounceRows,
  clampAimAngle,
  computeBounceOrtizasReward,
  getBlockRect,
  resolveCircleRectCollision,
  spawnBounceRow
} from "../game/cucuBounce";

interface CucuBounceGameProps {
  currentDay: number;
  onAwardOrtizas: (amount: number, roundReached: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface BeamEffect {
  type: "row" | "col";
  index: number;
  life: number;
}

const BEST_SCORE_KEY = "cp_cucu_bounce_best";
const DAILY_CAP = 30;

function getDailyAwardedKey(day: number) {
  return `cp_cucu_bounce_paid_day_${day}`;
}

function readNumberLS(key: string, fallback = 0): number {
  try {
    const raw = window.localStorage.getItem(key);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? Math.floor(num) : fallback;
  } catch {
    return fallback;
  }
}

function writeNumberLS(key: string, val: number) {
  try {
    window.localStorage.setItem(key, String(Math.max(0, Math.floor(val))));
  } catch {
    // ignore storage errors
  }
}

function getBlockColors(hp: number, kind: BounceBlock["kind"]): { fill: string; stroke: string; glow: string } {
  if (kind === "bomb") {
    return { fill: "#ea580c", stroke: "#fed7aa", glow: "rgba(251, 146, 60, 0.55)" };
  }
  if (kind === "lightning") {
    return { fill: "#7c3aed", stroke: "#ddd6fe", glow: "rgba(167, 139, 250, 0.6)" };
  }
  if (hp <= 2) return { fill: "#10b981", stroke: "#a7f3d0", glow: "rgba(16, 185, 129, 0.35)" };
  if (hp <= 5) return { fill: "#0284c7", stroke: "#bae6fd", glow: "rgba(56, 189, 248, 0.35)" };
  if (hp <= 9) return { fill: "#d97706", stroke: "#fde68a", glow: "rgba(251, 191, 36, 0.38)" };
  if (hp <= 15) return { fill: "#e11d48", stroke: "#fecdd3", glow: "rgba(244, 63, 94, 0.42)" };
  return { fill: "#a21caf", stroke: "#f5d0fe", glow: "rgba(217, 70, 239, 0.45)" };
}

function playBounceTone(combo: number, special?: "bomb" | "lightning" | "pickup" | "over") {
  const audioEngine = (window as unknown as { AudioEngine?: { isMuted?: boolean } }).AudioEngine;
  if (audioEngine?.isMuted) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const win = window as unknown as { __cucuBounceCtx?: AudioContext };
    if (!win.__cucuBounceCtx) {
      win.__cucuBounceCtx = new AudioCtx();
    }
    const ctx = win.__cucuBounceCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (special === "bomb") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
      return;
    }
    if (special === "lightning") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.16);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
      return;
    }
    if (special === "pickup") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
      return;
    }
    if (special === "over") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.28);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.31);
      return;
    }

    const baseFreq = 320 + Math.min(20, combo) * 28;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.05);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // ignore WebAudio errors
  }
}

export const CucuBounceGame: React.FC<CucuBounceGameProps> = ({ currentDay, onAwardOrtizas }) => {
  const cfg = DEFAULT_BOUNCE_CONFIG;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [uiPhase, setUiPhase] = useState<"title" | "aim" | "firing" | "gameover">("title");
  const [round, setRound] = useState(1);
  const [ballCount, setBallCount] = useState(1);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readNumberLS(BEST_SCORE_KEY, 0));
  const [paidToday, setPaidToday] = useState(() => readNumberLS(getDailyAwardedKey(currentDay), 0));
  const [lastEarned, setLastEarned] = useState(0);
  const [fastForward, setFastForward] = useState(false);

  // Sync daily cap when game day advances
  useEffect(() => {
    setPaidToday(readNumberLS(getDailyAwardedKey(currentDay), 0));
  }, [currentDay]);

  const stateRef = useRef({
    phase: "title" as "title" | "aim" | "firing" | "gameover",
    round: 1,
    score: 0,
    ballCount: 1,
    pendingBonusBalls: 0,
    launcherX: cfg.width / 2,
    launcherY: cfg.height - 16,
    nextLauncherX: null as number | null,
    aimAngle: -Math.PI / 2,
    isDragging: false,
    blocks: [] as BounceBlock[],
    pickups: [] as BouncePickup[],
    balls: [] as BounceBall[],
    particles: [] as Particle[],
    beams: [] as BeamEffect[],
    nextId: 1,
    ballsToSpawn: 0,
    spawnTimer: 0,
    firingElapsed: 0,
    combo: 0,
    fastMode: false
  });

  const spawnParticles = (x: number, y: number, color: string, count = 8) => {
    const st = stateRef.current;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 110;
      st.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.34,
        maxLife: 0.34,
        color,
        size: 2.2 + Math.random() * 2.2
      });
    }
  };

  const startNewGame = () => {
    const st = stateRef.current;
    st.phase = "aim";
    st.round = 1;
    st.score = 0;
    st.ballCount = 1;
    st.pendingBonusBalls = 0;
    st.launcherX = cfg.width / 2;
    st.nextLauncherX = null;
    st.aimAngle = -Math.PI / 2;
    st.isDragging = false;
    st.balls = [];
    st.particles = [];
    st.beams = [];
    st.ballsToSpawn = 0;
    st.spawnTimer = 0;
    st.firingElapsed = 0;
    st.combo = 0;
    st.fastMode = false;

    const firstRow = spawnBounceRow(1, 1);
    st.blocks = firstRow.blocks;
    st.pickups = firstRow.pickup ? [firstRow.pickup] : [];
    st.nextId = firstRow.nextId;

    setRound(1);
    setBallCount(1);
    setScore(0);
    setLastEarned(0);
    setFastForward(false);
    setUiPhase("aim");
  };

  const finishGame = () => {
    const st = stateRef.current;
    st.phase = "gameover";
    st.isDragging = false;
    st.fastMode = false;
    setFastForward(false);
    playBounceTone(0, "over");

    const roundsCleared = Math.max(0, st.round - 1);
    const alreadyPaid = readNumberLS(getDailyAwardedKey(currentDay), 0);
    const payout = computeBounceOrtizasReward(roundsCleared, alreadyPaid, DAILY_CAP);
    if (payout > 0) {
      const newPaid = alreadyPaid + payout;
      writeNumberLS(getDailyAwardedKey(currentDay), newPaid);
      setPaidToday(newPaid);
      onAwardOrtizas(payout, st.round);
    }
    setLastEarned(payout);

    if (st.score > bestScore) {
      setBestScore(st.score);
      writeNumberLS(BEST_SCORE_KEY, st.score);
    }
    setUiPhase("gameover");
  };

  const launchVolley = (angle: number) => {
    const st = stateRef.current;
    if (st.phase !== "aim") return;
    st.aimAngle = angle;
    st.phase = "firing";
    st.balls = [];
    st.ballsToSpawn = st.ballCount;
    st.spawnTimer = 0;
    st.firingElapsed = 0;
    st.nextLauncherX = null;
    st.combo = 0;
    st.fastMode = false;
    setFastForward(false);
    setUiPhase("firing");
  };

  const recallBallsNow = () => {
    const st = stateRef.current;
    if (st.phase !== "firing") return;
    st.ballsToSpawn = 0;
    st.balls.forEach((b) => {
      b.active = false;
    });
  };

  const toggleFastMode = () => {
    const st = stateRef.current;
    if (st.phase !== "firing") return;
    st.fastMode = !st.fastMode;
    setFastForward(st.fastMode);
  };

  // Pointer aim helpers
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: cfg.width / 2, y: cfg.height / 2 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * cfg.width,
      y: ((e.clientY - rect.top) / rect.height) * cfg.height
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    if (st.phase !== "aim") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    st.isDragging = true;
    st.aimAngle = clampAimAngle(pt.x - st.launcherX, pt.y - st.launcherY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    if (st.phase !== "aim" || !st.isDragging) return;
    const pt = getCanvasPoint(e);
    st.aimAngle = clampAimAngle(pt.x - st.launcherX, pt.y - st.launcherY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current;
    if (st.phase !== "aim" || !st.isDragging) return;
    st.isDragging = false;
    const pt = getCanvasPoint(e);
    const ang = clampAimAngle(pt.x - st.launcherX, pt.y - st.launcherY);
    launchVolley(ang);
  };

  // Main Canvas Physics & Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = cfg.width * dpr;
    canvas.height = cfg.height * dpr;

    let rafId = 0;
    let lastTime = performance.now();

    const triggerSpecialBlock = (blk: BounceBlock) => {
      const st = stateRef.current;
      if (blk.kind === "bomb") {
        playBounceTone(0, "bomb");
        st.beams.push({ type: "row", index: blk.row, life: 0.25 });
        const haptic = (window as unknown as { triggerHaptic?: (p: number | number[]) => void }).triggerHaptic;
        if (haptic) haptic([18, 20, 24]);
        st.blocks.forEach((other) => {
          if (other.row === blk.row && other.hp > 0) {
            other.hp = 0;
            const r = getBlockRect(other.col, other.row, cfg);
            spawnParticles(r.x + r.w / 2, r.y + r.h / 2, "#fb923c", 7);
            st.score += 12;
          }
        });
      } else if (blk.kind === "lightning") {
        playBounceTone(0, "lightning");
        st.beams.push({ type: "col", index: blk.col, life: 0.25 });
        const haptic = (window as unknown as { triggerHaptic?: (p: number | number[]) => void }).triggerHaptic;
        if (haptic) haptic(20);
        st.blocks.forEach((other) => {
          if (other.col === blk.col && other.hp > 0) {
            other.hp = 0;
            const r = getBlockRect(other.col, other.row, cfg);
            spawnParticles(r.x + r.w / 2, r.y + r.h / 2, "#c084fc", 7);
            st.score += 12;
          }
        });
      }
    };

    const stepPhysics = (dt: number) => {
      const st = stateRef.current;

      // Particles & beams decay
      st.particles = st.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 190 * dt;
        p.life -= dt;
        return p.life > 0;
      });
      st.beams = st.beams.filter((b) => {
        b.life -= dt;
        return b.life > 0;
      });
      st.blocks.forEach((b) => {
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 5);
      });

      if (st.phase !== "firing") return;

      const speedMult = st.fastMode ? 2.15 : 1;
      const subSteps = st.fastMode ? 4 : 2;
      const subDt = (dt * speedMult) / subSteps;
      st.firingElapsed += dt;

      for (let s = 0; s < subSteps; s++) {
        // Spawn balls in sequence
        if (st.ballsToSpawn > 0) {
          st.spawnTimer -= subDt;
          if (st.spawnTimer <= 0) {
            st.balls.push({
              x: st.launcherX,
              y: st.launcherY,
              vx: Math.cos(st.aimAngle) * cfg.ballSpeed,
              vy: Math.sin(st.aimAngle) * cfg.ballSpeed,
              active: true
            });
            st.ballsToSpawn -= 1;
            st.spawnTimer = 0.055;
          }
        }

        // Move balls & resolve collisions
        for (const ball of st.balls) {
          if (!ball.active) continue;
          ball.x += ball.vx * subDt;
          ball.y += ball.vy * subDt;

          // Wall bounces
          if (ball.x - cfg.ballRadius < 4) {
            ball.x = 4 + cfg.ballRadius;
            ball.vx = Math.abs(ball.vx);
          } else if (ball.x + cfg.ballRadius > cfg.width - 4) {
            ball.x = cfg.width - 4 - cfg.ballRadius;
            ball.vx = -Math.abs(ball.vx);
          }
          if (ball.y - cfg.ballRadius < cfg.topOffset) {
            ball.y = cfg.topOffset + cfg.ballRadius;
            ball.vy = Math.abs(ball.vy);
          }

          // Anti-infinite horizontal bounce guard
          if (Math.abs(ball.vy) < 28) {
            ball.vy = ball.vy >= 0 ? 32 : -32;
          }

          // Floor catch
          if (ball.y >= st.launcherY && ball.vy > 0) {
            ball.active = false;
            if (st.nextLauncherX === null) {
              st.nextLauncherX = Math.max(18, Math.min(cfg.width - 18, ball.x));
            }
            continue;
          }

          // Pickups (+1 ball)
          for (const pk of st.pickups) {
            if (pk.collected) continue;
            const rect = getBlockRect(pk.col, pk.row, cfg);
            const px = rect.x + rect.w / 2;
            const py = rect.y + rect.h / 2;
            const dist = Math.hypot(ball.x - px, ball.y - py);
            if (dist < cfg.ballRadius + 10) {
              pk.collected = true;
              st.pendingBonusBalls += 1;
              playBounceTone(0, "pickup");
              spawnParticles(px, py, "#38bdf8", 10);
            }
          }

          // Block collisions
          for (const blk of st.blocks) {
            if (blk.hp <= 0) continue;
            const rect = getBlockRect(blk.col, blk.row, cfg);
            const hit = resolveCircleRectCollision(ball.x, ball.y, cfg.ballRadius, rect);
            if (hit.hit) {
              ball.x += hit.nx * hit.overlap;
              ball.y += hit.ny * hit.overlap;
              const dot = ball.vx * hit.nx + ball.vy * hit.ny;
              if (dot < 0) {
                ball.vx -= 2 * dot * hit.nx;
                ball.vy -= 2 * dot * hit.ny;
              }
              blk.hp -= 1;
              blk.flash = 1;
              st.combo += 1;
              st.score += 5;
              if (blk.hp <= 0) {
                const c = getBlockColors(1, blk.kind);
                spawnParticles(rect.x + rect.w / 2, rect.y + rect.h / 2, c.stroke, 9);
                st.score += 10;
                if (blk.kind === "bomb" || blk.kind === "lightning") {
                  triggerSpecialBlock(blk);
                } else {
                  playBounceTone(st.combo);
                }
              } else {
                playBounceTone(st.combo);
              }
              break;
            }
          }
        }

        // Prune dead blocks
        st.blocks = st.blocks.filter((b) => b.hp > 0);
      }

      // Check end of volley
      const anyActive = st.balls.some((b) => b.active);
      if (st.ballsToSpawn === 0 && !anyActive) {
        if (st.nextLauncherX !== null) {
          st.launcherX = st.nextLauncherX;
        }
        st.ballCount += st.pendingBonusBalls;
        st.pendingBonusBalls = 0;

        // Advance rows
        const adv = advanceBounceRows(st.blocks, st.pickups, cfg.maxRows);
        if (adv.gameOver) {
          st.blocks = adv.blocks;
          st.pickups = adv.pickups;
          setScore(st.score);
          finishGame();
          return;
        }

        const nextRound = st.round + 1;
        const fresh = spawnBounceRow(nextRound, st.nextId);
        st.round = nextRound;
        st.nextId = fresh.nextId;
        st.blocks = [...adv.blocks, ...fresh.blocks];
        st.pickups = fresh.pickup ? [...adv.pickups, fresh.pickup] : adv.pickups;
        st.phase = "aim";
        st.fastMode = false;

        setRound(st.round);
        setBallCount(st.ballCount);
        setScore(st.score);
        setFastForward(false);
        setUiPhase("aim");
      }
    };

    const renderFrame = () => {
      const st = stateRef.current;
      ctx.save();
      ctx.scale(dpr, dpr);

      // Background night-sky gradient
      const bg = ctx.createLinearGradient(0, 0, 0, cfg.height);
      bg.addColorStop(0, "#0b1120");
      bg.addColorStop(0.6, "#111827");
      bg.addColorStop(1, "#090d16");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cfg.width, cfg.height);

      // Subtle court grid
      ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
      ctx.lineWidth = 1;
      const cellW = cfg.width / cfg.cols;
      for (let c = 1; c < cfg.cols; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cellW, cfg.topOffset);
        ctx.lineTo(c * cellW, cfg.height - 26);
        ctx.stroke();
      }

      // Top header rail inside canvas
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.fillRect(0, 0, cfg.width, cfg.topOffset);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.beginPath();
      ctx.moveTo(0, cfg.topOffset);
      ctx.lineTo(cfg.width, cfg.topOffset);
      ctx.stroke();

      ctx.fillStyle = "#fde047";
      ctx.font = "800 10px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`RONDA ${st.round}`, 10, 22);
      ctx.fillStyle = "#38bdf8";
      ctx.textAlign = "center";
      ctx.fillText(`● x${st.ballCount}`, cfg.width / 2, 22);
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "right";
      ctx.fillText(`${st.score} PTS`, cfg.width - 10, 22);

      // Danger line (bottom row threshold)
      const dangerY = cfg.topOffset + cfg.maxRows * cfg.cellHeight;
      ctx.strokeStyle = "rgba(244, 63, 94, 0.45)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(6, dangerY);
      ctx.lineTo(cfg.width - 6, dangerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Beams (bomb / lightning)
      for (const bm of st.beams) {
        const alpha = Math.max(0, bm.life / 0.25);
        if (bm.type === "row") {
          const y = cfg.topOffset + bm.index * cfg.cellHeight;
          ctx.fillStyle = `rgba(251, 146, 60, ${alpha * 0.5})`;
          ctx.fillRect(4, y, cfg.width - 8, cfg.cellHeight);
        } else {
          const x = bm.index * cellW;
          ctx.fillStyle = `rgba(192, 132, 252, ${alpha * 0.5})`;
          ctx.fillRect(x, cfg.topOffset, cellW, cfg.height - cfg.topOffset - 24);
        }
      }

      // Draw blocks
      for (const blk of st.blocks) {
        const r = getBlockRect(blk.col, blk.row, cfg);
        const palette = getBlockColors(blk.hp, blk.kind);

        ctx.save();
        ctx.fillStyle = blk.flash > 0.2 ? "#ffffff" : palette.fill;
        ctx.strokeStyle = palette.stroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(r.x, r.y, r.w, r.h, 6);
        else ctx.rect(r.x, r.y, r.w, r.h);
        ctx.fill();
        ctx.stroke();

        // Top gloss
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.fillRect(r.x + 3, r.y + 2, r.w - 6, 4);

        // Label
        ctx.fillStyle = blk.flash > 0.2 ? "#0f172a" : "#ffffff";
        ctx.font = "800 11px 'Plus Jakarta Sans', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label = blk.kind === "bomb" ? `💣${blk.hp}` : blk.kind === "lightning" ? `⚡${blk.hp}` : String(blk.hp);
        ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
        ctx.restore();
      }

      // Draw +1 Ball pickups
      const pulse = (Math.sin(performance.now() / 190) + 1) * 0.5;
      for (const pk of st.pickups) {
        if (pk.collected) continue;
        const r = getBlockRect(pk.col, pk.row, cfg);
        const cx = r.x + r.w / 2;
        const cy = r.y + r.h / 2;

        ctx.strokeStyle = `rgba(56, 189, 248, ${0.45 + pulse * 0.45})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, 8 + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#082f49";
        ctx.font = "800 8px 'Plus Jakarta Sans', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+1", cx, cy + 0.5);
      }

      // Aim dotted trajectory (with 1 wall reflection!)
      if (st.phase === "aim") {
        let px = st.launcherX;
        let py = st.launcherY;
        let dx = Math.cos(st.aimAngle);
        let dy = Math.sin(st.aimAngle);
        const step = 11;
        const maxDots = st.isDragging ? 18 : 9;

        for (let i = 1; i <= maxDots; i++) {
          px += dx * step;
          py += dy * step;
          if (px < 6) {
            px = 6 + (6 - px);
            dx = Math.abs(dx);
          } else if (px > cfg.width - 6) {
            px = cfg.width - 6 - (px - (cfg.width - 6));
            dx = -Math.abs(dx);
          }
          if (py < cfg.topOffset + 6) break;
          ctx.fillStyle = `rgba(253, 224, 71, ${Math.max(0.18, 0.9 - i * 0.042)})`;
          ctx.beginPath();
          ctx.arc(px, py, st.isDragging ? 2.5 : 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Launcher puck
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(st.launcherX, st.launcherY, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Active balls
      for (const b of st.balls) {
        if (!b.active) continue;
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, cfg.ballRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Particles
      for (const p of st.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      stepPhysics(dt);
      renderFrame();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [cfg, currentDay, bestScore]);

  return (
    <div className="flex flex-col items-center w-full h-full px-2 py-2 bg-[#070b14] text-white select-none">
      {/* Compact top info strip */}
      <div className="w-full flex items-center justify-between text-[11px] font-bold mb-1.5 px-1">
        <span className="text-amber-300">⚡ Cucú Bounce</span>
        <span className="text-slate-300">🏆 {bestScore}</span>
        <span className="text-emerald-300">💰 {paidToday}/{DAILY_CAP} hoy</span>
      </div>

      {/* Interactive Canvas */}
      <div className="relative w-full max-w-[260px] rounded-xl overflow-hidden border-2 border-sky-500/45 shadow-lg bg-slate-950">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            stateRef.current.isDragging = false;
          }}
          className="w-full block touch-none cursor-crosshair"
          style={{ aspectRatio: `${cfg.width} / ${cfg.height}` }}
        />

        {/* Title Overlay */}
        {uiPhase === "title" && (
          <div className="absolute inset-0 bg-slate-950/82 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center">
            <div className="text-3xl mb-1">⚡</div>
            <div className="text-base font-extrabold text-amber-300 tracking-wide">CUCÚ BOUNCE</div>
            <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
              Arrastrá el dedo para apuntar, soltá la ráfaga de bolas y reventá bloques antes de que bajen.
            </p>
            <div className="flex gap-2 text-[10px] text-sky-200 mt-2.5 mb-3">
              <span>● +1 Bola</span>
              <span>💣 Fila</span>
              <span>⚡ Columna</span>
            </div>
            <button
              type="button"
              data-start="true"
              onClick={startNewGame}
              className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-extrabold text-xs tracking-wide shadow cursor-pointer transition"
            >
              ▶ JUGAR AHORA
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {uiPhase === "gameover" && (
          <div className="absolute inset-0 bg-slate-950/88 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center">
            <div className="text-sm font-extrabold text-rose-400 uppercase tracking-wider">¡FIN DE PARTIDA!</div>
            <div className="text-2xl font-black text-white mt-1">{score} PTS</div>
            <div className="text-xs text-slate-300 mt-0.5">
              Ronda {round} · Récord: <span className="text-amber-300 font-bold">{bestScore}</span>
            </div>
            <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-[11px] text-emerald-300 font-bold">
              {lastEarned > 0
                ? `💰 +${lastEarned} Ortizas ganadas`
                : paidToday >= DAILY_CAP
                ? "Tope diario de 30 Ortizas alcanzado"
                : "Superá 2 rondas para cobrar Ortizas"}
            </div>
            <button
              type="button"
              onClick={startNewGame}
              className="mt-3.5 px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-extrabold text-xs tracking-wide shadow cursor-pointer transition"
            >
              🔄 JUGAR DE NUEVO
            </button>
          </div>
        )}
      </div>

      {/* Bottom control bar */}
      <div className="w-full max-w-[260px] mt-1.5 flex items-center justify-between gap-1.5">
        {uiPhase === "firing" ? (
          <>
            <button
              type="button"
              onClick={toggleFastMode}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-extrabold border cursor-pointer transition ${
                fastForward
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-slate-800 text-amber-300 border-slate-600"
              }`}
            >
              {fastForward ? "⚡ x2 ACTIVO" : "⚡ ACELERAR"}
            </button>
            <button
              type="button"
              onClick={recallBallsNow}
              className="flex-1 py-1.5 rounded-lg text-[11px] font-extrabold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-600 cursor-pointer"
            >
              ⬇️ BAJAR BOLAS
            </button>
          </>
        ) : (
          <div className="w-full text-center text-[10.5px] text-slate-400 py-1">
            {uiPhase === "aim"
              ? "👆 Deslizá sobre el tablero para apuntar y soltá"
              : "Cada 2 rondas sumás +3 Ortizas (máx 30/día)"}
          </div>
        )}
      </div>
    </div>
  );
};
