import React, { useEffect, useRef, useState } from "react";
import {
  BaMinigameMode,
  CROSSING_COLS,
  CROSSING_ROWS,
  CrossingState,
  PENALTY_ZONES,
  PenaltyRoundResult,
  PenaltyState,
  PenaltyZone,
  createCrossingState,
  createPenaltyState,
  getBaMinigameReward,
  moveCrossingPlayer,
  takePenaltyShot,
  tickCrossingState
} from "../game/buenosAiresGames";

interface BuenosAiresMinigameProps {
  mode: BaMinigameMode;
  alreadyWon: boolean;
  onComplete: (won: boolean, rewardOrtizas: number) => void;
  onClose: () => void;
}

const ZONE_META: Record<PenaltyZone, { label: string; icon: string; gx: number; gy: number }> = {
  top_left: { label: "Ángulo Izq.", icon: "↖", gx: 112, gy: 76 },
  top_center: { label: "Arriba Centro", icon: "⬆", gx: 230, gy: 72 },
  top_right: { label: "Ángulo Der.", icon: "↗", gx: 348, gy: 76 },
  bottom_left: { label: "Abajo Izq.", icon: "↙", gx: 118, gy: 152 },
  bottom_right: { label: "Abajo Der.", icon: "↘", gx: 342, gy: 152 }
};

export const BuenosAiresMinigame: React.FC<BuenosAiresMinigameProps> = ({
  mode,
  alreadyWon,
  onComplete,
  onClose
}) => {
  // === MODE 1: OBELISCO 9 DE JULIO CROSSING ===
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const crossingRef = useRef<CrossingState>(createCrossingState(3));
  const [crossingHud, setCrossingHud] = useState({
    round: 1,
    maxRounds: 3,
    lives: 3,
    status: "playing" as CrossingState["status"]
  });
  const reportedRef = useRef(false);

  // === MODE 2: CAMINITO PENALTIES ===
  const [penaltyState, setPenaltyState] = useState<PenaltyState>(() => createPenaltyState(5, 3));
  const [aimZone, setAimZone] = useState<PenaltyZone>("top_right");
  const [powerVal, setPowerVal] = useState(50);
  const [isShooting, setIsShooting] = useState(false);
  const [lastResult, setLastResult] = useState<PenaltyRoundResult | null>(null);
  const powerDirRef = useRef(1);
  const powerRef = useRef(50);

  // Reset when mode changes
  useEffect(() => {
    reportedRef.current = false;
    if (mode === "obelisco_crossing") {
      crossingRef.current = createCrossingState(3);
      setCrossingHud({ round: 1, maxRounds: 3, lives: 3, status: "playing" });
    } else {
      setPenaltyState(createPenaltyState(5, 3));
      setAimZone("top_right");
      setLastResult(null);
      setIsShooting(false);
      powerRef.current = 50;
      setPowerVal(50);
    }
  }, [mode]);

  // Trigger reward callback once when won
  useEffect(() => {
    if (reportedRef.current) return;
    if (mode === "obelisco_crossing" && crossingHud.status === "won") {
      reportedRef.current = true;
      onComplete(true, getBaMinigameReward(mode, alreadyWon));
    } else if (mode === "caminito_penalties" && penaltyState.status === "won") {
      reportedRef.current = true;
      onComplete(true, getBaMinigameReward(mode, alreadyWon));
    }
  }, [mode, crossingHud.status, penaltyState.status, alreadyWon, onComplete]);

  // === OBELISCO CROSSING LOOP & KEYBOARD ===
  useEffect(() => {
    if (mode !== "obelisco_crossing") return;

    const handleMove = (dCol: number, dRow: number) => {
      const next = moveCrossingPlayer(crossingRef.current, dCol, dRow);
      crossingRef.current = next;
      setCrossingHud({
        round: next.round,
        maxRounds: next.maxRounds,
        lives: next.lives,
        status: next.status
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        handleMove(0, -1);
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        handleMove(0, 1);
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        handleMove(-1, 0);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        handleMove(1, 0);
      } else if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    let rafId = 0;
    let lastTs = performance.now();
    const renderLoop = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;

      const prev = crossingRef.current;
      const next = tickCrossingState(prev, dt);
      crossingRef.current = next;
      if (
        next.lives !== prev.lives ||
        next.round !== prev.round ||
        next.status !== prev.status
      ) {
        setCrossingHud({
          round: next.round,
          maxRounds: next.maxRounds,
          lives: next.lives,
          status: next.status
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          const rowH = H / CROSSING_ROWS;
          const colW = W / CROSSING_COLS;

          // Sky / sidewalk background
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(0, 0, W, H);

          // Row 0: Obelisco Plaza goal zone
          ctx.fillStyle = "#0ea5e9";
          ctx.fillRect(0, 0, W, rowH);
          ctx.fillStyle = "#e0f2fe";
          ctx.font = "bold 13px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("🗼 OBELISCO — META DE LA 9 DE JULIO 🗼", W / 2, rowH * 0.62);

          // Rows 1..6: Asphalt lanes with dashed dividers
          for (let r = 1; r <= 6; r++) {
            ctx.fillStyle = r % 2 === 0 ? "#334155" : "#273449";
            ctx.fillRect(0, r * rowH, W, rowH);
            ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
            ctx.setLineDash([12, 10]);
            ctx.beginPath();
            ctx.moveTo(0, r * rowH);
            ctx.lineTo(W, r * rowH);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Row 7: South sidewalk start (split left/right so center Rami token never overlaps text)
          ctx.fillStyle = "#475569";
          ctx.fillRect(0, 7 * rowH, W, rowH);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 10px system-ui, sans-serif";
          ctx.textAlign = "left";
          ctx.fillText("VEREDA CORRIENTES", 14, 7.6 * rowH);
          ctx.textAlign = "right";
          ctx.fillText("LLEGÁ AL OBELISCO ▲", W - 14, 7.6 * rowH);

          // Draw vehicles (with wrap-around)
          for (const v of next.vehicles) {
            const drawCar = (vxPx: number) => {
              const vwPx = (v.width / 100) * W;
              const vyPx = v.lane * rowH + 6;
              const vhPx = rowH - 12;

              if (v.kind === "taxi") {
                ctx.fillStyle = "#111827";
                ctx.fillRect(vxPx, vyPx, vwPx, vhPx);
                ctx.fillStyle = "#facc15";
                ctx.fillRect(vxPx + 8, vyPx + 3, Math.max(8, vwPx - 16), vhPx - 6);
              } else if (v.kind === "bondi") {
                ctx.fillStyle = "#2563eb";
                ctx.fillRect(vxPx, vyPx, vwPx, vhPx);
                ctx.fillStyle = "#fef08a";
                ctx.fillRect(vxPx + 4, vyPx + 3, vwPx - 8, 5);
              } else if (v.kind === "piquete") {
                ctx.fillStyle = "#dc2626";
                ctx.fillRect(vxPx, vyPx, vwPx, vhPx);
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(vxPx + 3, vyPx + 2, vwPx - 6, 3);
                ctx.fillRect(vxPx + 3, vyPx + vhPx - 5, vwPx - 6, 3);
              } else {
                ctx.fillStyle = "#f97316";
                ctx.fillRect(vxPx, vyPx + 4, vwPx, vhPx - 8);
              }

              ctx.fillStyle = v.kind === "taxi" ? "#111827" : "#ffffff";
              ctx.font = "bold 10px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(v.label, vxPx + vwPx / 2, vyPx + vhPx * 0.68);
            };

            const xPx = (v.x / 100) * W;
            drawCar(xPx);
            if (v.x + v.width > 100) {
              drawCar(((v.x - 100) / 100) * W);
            }
          }

          // Draw Rami
          const px = (next.playerCol + 0.5) * colW;
          const py = (next.playerRow + 0.5) * rowH;
          if (next.hitFlashMs > 0) {
            ctx.fillStyle = "rgba(239, 68, 68, 0.35)";
            ctx.fillRect(0, 0, W, H);
          }
          ctx.fillStyle = "#22c55e";
          ctx.beginPath();
          ctx.arc(px, py, Math.min(colW, rowH) * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("RAMI", px, py + 4);
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      cancelAnimationFrame(rafId);
    };
  }, [mode, onClose]);

  // === PENALTY POWER BAR OSCILLATION ===
  useEffect(() => {
    if (mode !== "caminito_penalties" || penaltyState.status !== "playing" || isShooting) return;
    let rafId = 0;
    let lastTs = performance.now();
    const tickPower = (now: number) => {
      const dt = Math.min(50, now - lastTs);
      lastTs = now;
      const speed = 0.088 + penaltyState.shotsTaken * 0.012;
      let nextP = powerRef.current + powerDirRef.current * dt * speed;
      if (nextP >= 100) {
        nextP = 100;
        powerDirRef.current = -1;
      } else if (nextP <= 0) {
        nextP = 0;
        powerDirRef.current = 1;
      }
      powerRef.current = nextP;
      setPowerVal(Math.round(nextP));
      rafId = requestAnimationFrame(tickPower);
    };
    rafId = requestAnimationFrame(tickPower);
    return () => cancelAnimationFrame(rafId);
  }, [mode, penaltyState.status, penaltyState.shotsTaken, isShooting]);

  const handleCrossingStep = (dCol: number, dRow: number) => {
    const next = moveCrossingPlayer(crossingRef.current, dCol, dRow);
    crossingRef.current = next;
    setCrossingHud({
      round: next.round,
      maxRounds: next.maxRounds,
      lives: next.lives,
      status: next.status
    });
  };

  const handleRestart = () => {
    reportedRef.current = false;
    if (mode === "obelisco_crossing") {
      crossingRef.current = createCrossingState(3);
      setCrossingHud({ round: 1, maxRounds: 3, lives: 3, status: "playing" });
    } else {
      setPenaltyState(createPenaltyState(5, 3));
      setLastResult(null);
      setIsShooting(false);
    }
  };

  const handleKick = () => {
    if (isShooting || penaltyState.status !== "playing") return;
    setIsShooting(true);
    const { nextState, result } = takePenaltyShot(penaltyState, aimZone, powerRef.current);
    setLastResult(result);
    setTimeout(() => {
      setPenaltyState(nextState);
      setIsShooting(false);
    }, 650);
  };

  const rewardPreview = getBaMinigameReward(mode, alreadyWon);

  return (
    <div
      className="fixed inset-0 z-[35000] flex items-center justify-center bg-slate-950/88 !p-3 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-label={mode === "obelisco_crossing" ? "Cruce de la 9 de Julio" : "Penales en Caminito"}
    >
      <div className="w-full max-w-lg rounded-2xl border-2 border-amber-400/75 bg-slate-900 !p-4 text-white shadow-2xl">
        {/* Header */}
        <div className="!mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-amber-300">
              {mode === "obelisco_crossing"
                ? "🚕 Cruce de la Av. 9 de Julio"
                : "⚽ Penales en Caminito / La Boca"}
            </h2>
            <p className="text-xs text-slate-300 !mt-0.5">
              {mode === "obelisco_crossing"
                ? "Esquivá taxis, bondis y piquetes 3 veces hasta el Obelisco"
                : "Elegí palo y pateá en la zona verde · Meté 3 de 5 para ganar"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg border border-slate-600 bg-slate-800 !px-3 !py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            Salir ✕
          </button>
        </div>

        {/* MODE 1: OBELISCO CROSSING */}
        {mode === "obelisco_crossing" && (
          <div>
            <div className="!mb-2.5 flex items-center justify-between rounded-xl bg-slate-800/90 !px-3 !py-2 text-xs font-bold">
              <span className="text-sky-300">
                🗼 Cruce {crossingHud.round}/{crossingHud.maxRounds}
              </span>
              <span className="text-rose-400">
                {"❤️".repeat(Math.max(0, crossingHud.lives))}
                {"🖤".repeat(Math.max(0, 3 - crossingHud.lives))}
              </span>
              <span className="text-amber-300">
                {alreadyWon ? "🏆 Ya ganado" : `Premio: +${rewardPreview} Ortizas`}
              </span>
            </div>

            <canvas
              ref={canvasRef}
              width={460}
              height={320}
              data-testid="ba-crossing-canvas"
              className="!mx-auto block w-full rounded-xl border border-slate-700 bg-slate-950"
            />

            {crossingHud.status === "playing" ? (
              <div className="!mt-3 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCrossingStep(0, -1)}
                  aria-label="Subir hacia el Obelisco"
                  className="h-11 w-20 rounded-xl bg-amber-500 font-black text-slate-950 shadow active:scale-95 cursor-pointer"
                >
                  ▲
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCrossingStep(-1, 0)}
                    aria-label="Mover a la izquierda"
                    className="h-11 w-16 rounded-xl bg-slate-700 font-black text-white active:scale-95 cursor-pointer"
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCrossingStep(0, 1)}
                    aria-label="Bajar"
                    className="h-11 w-16 rounded-xl bg-slate-700 font-black text-white active:scale-95 cursor-pointer"
                  >
                    ▼
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCrossingStep(1, 0)}
                    aria-label="Mover a la derecha"
                    className="h-11 w-16 rounded-xl bg-slate-700 font-black text-white active:scale-95 cursor-pointer"
                  >
                    ▶
                  </button>
                </div>
                <span className="text-[11px] text-slate-400">
                  También podés moverte con Flechas o WASD
                </span>
              </div>
            ) : (
              <div className="!mt-3 rounded-xl border border-slate-700 bg-slate-800/90 !p-3.5 text-center">
                <p className="text-base font-extrabold text-amber-300">
                  {crossingHud.status === "won"
                    ? rewardPreview > 0
                      ? `🏆 ¡CRUZASTE LA 9 DE JULIO! +${rewardPreview} Ortizas`
                      : "🏆 ¡CRUCE LEGENDARIO! Ya dominás el tránsito porteño"
                    : "💥 ¡Te pasó por arriba el 60! Probá otra vez"}
                </p>
                <div className="!mt-3 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="rounded-xl bg-amber-400 !px-4 !py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    Jugar de nuevo
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-slate-700 !px-4 !py-2 text-xs font-bold text-white hover:bg-slate-600 cursor-pointer"
                  >
                    Volver al Obelisco
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE 2: CAMINITO PENALTIES */}
        {mode === "caminito_penalties" && (
          <div>
            <div className="!mb-2.5 flex items-center justify-between rounded-xl bg-blue-950/90 !px-3 !py-2 text-xs font-bold border border-amber-400/50">
              <span className="text-amber-300">
                ⚽ Goles: {penaltyState.goals}/{penaltyState.requiredGoals}
              </span>
              <span className="text-sky-200">
                Tiros: {penaltyState.shotsTaken}/{penaltyState.maxShots}
              </span>
              <span className="text-emerald-300">
                {alreadyWon ? "🏆 Copa Boca ganada" : `Premio: +${rewardPreview} Ortizas`}
              </span>
            </div>

            {/* Interactive Boca Juniors Goal SVG */}
            <div className="relative overflow-hidden rounded-xl border-2 border-amber-400/70 bg-gradient-to-b from-blue-950 via-blue-900 to-emerald-800 !p-2">
              <svg
                viewBox="0 0 460 225"
                className="!mx-auto block w-full"
                data-testid="ba-penalties-stage"
              >
                {/* Stadium yellow stripe */}
                <rect x="0" y="18" width="460" height="22" fill="#facc15" opacity="0.92" />
                <text
                  x="230"
                  y="33"
                  textAnchor="middle"
                  fill="#1e3a8a"
                  fontSize="12"
                  fontWeight="900"
                >
                  LA BOCA · DESAFÍO DE PENALES EN CAMINITO
                </text>

                {/* Pitch */}
                <rect x="0" y="168" width="460" height="57" fill="#15803d" />
                <line x1="0" y1="168" x2="460" y2="168" stroke="#ffffff" strokeWidth="2.5" />

                {/* Goal Net */}
                <rect
                  x="76"
                  y="52"
                  width="308"
                  height="118"
                  fill="rgba(15,23,42,0.45)"
                  stroke="#f8fafc"
                  strokeWidth="6"
                />
                {/* Net grid */}
                {[115, 154, 193, 232, 271, 310, 349].map((gx) => (
                  <line
                    key={gx}
                    x1={gx}
                    y1="54"
                    x2={gx}
                    y2="168"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="1"
                  />
                ))}
                {[82, 112, 142].map((gy) => (
                  <line
                    key={gy}
                    x1="78"
                    y1={gy}
                    x2="382"
                    y2={gy}
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="1"
                  />
                ))}

                {/* Target reticule */}
                <circle
                  cx={ZONE_META[aimZone].gx}
                  cy={ZONE_META[aimZone].gy}
                  r="17"
                  fill="rgba(250, 204, 21, 0.28)"
                  stroke="#facc15"
                  strokeWidth="3"
                  strokeDasharray="5 3"
                />

                {/* Goalkeeper */}
                {(() => {
                  const kPos =
                    isShooting && lastResult
                      ? ZONE_META[lastResult.keeperZone]
                      : { gx: 230, gy: 132 };
                  return (
                    <g transform={`translate(${kPos.gx}, ${kPos.gy})`}>
                      <rect x="-14" y="-12" width="28" height="24" rx="5" fill="#f97316" />
                      <circle cx="0" cy="-20" r="10" fill="#fde68a" />
                      <circle cx="-18" cy="-4" r="6" fill="#22c55e" />
                      <circle cx="18" cy="-4" r="6" fill="#22c55e" />
                    </g>
                  );
                })()}

                {/* Ball */}
                {(() => {
                  const bPos =
                    isShooting && lastResult
                      ? lastResult.outcome === "miss"
                        ? { gx: ZONE_META[lastResult.aimZone].gx, gy: 20 }
                        : ZONE_META[lastResult.aimZone]
                      : { gx: 230, gy: 198 };
                  return (
                    <circle
                      cx={bPos.gx}
                      cy={bPos.gy}
                      r={isShooting ? 10 : 13}
                      fill="#ffffff"
                      stroke="#0f172a"
                      strokeWidth="2.5"
                    />
                  );
                })()}
              </svg>
            </div>

            {lastResult && (
              <div className="!mt-2.5 rounded-lg bg-slate-800 !px-3 !py-2 text-center text-xs font-bold text-amber-200">
                {lastResult.commentary}
              </div>
            )}

            {penaltyState.status === "playing" ? (
              <div className="!mt-3 flex flex-col gap-2.5">
                {/* 5 Aim Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  {PENALTY_ZONES.map((z) => (
                    <button
                      key={z}
                      type="button"
                      disabled={isShooting}
                      onClick={() => setAimZone(z)}
                      className={`rounded-lg border !px-2 !py-2 text-xs font-bold transition cursor-pointer ${
                        aimZone === z
                          ? "border-amber-300 bg-amber-400 text-slate-950"
                          : "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      {ZONE_META[z].icon} {ZONE_META[z].label}
                    </button>
                  ))}
                </div>

                {/* Power Meter */}
                <div>
                  <div className="!mb-1 flex justify-between text-[11px] font-bold text-slate-300">
                    <span>⚡ Precisión / Potencia</span>
                    <span>{powerVal}%</span>
                  </div>
                  <div className="relative h-5 w-full overflow-hidden rounded-full border border-slate-600 bg-slate-950">
                    <div
                      className="absolute inset-y-0 bg-emerald-500/80"
                      style={{ left: "22%", width: "64%" }}
                    />
                    <div
                      className="absolute inset-y-0 bg-amber-300/80"
                      style={{ left: "56%", width: "18%" }}
                    />
                    <div
                      className="absolute inset-y-0 w-2 rounded bg-white shadow"
                      style={{ left: `calc(${powerVal}% - 4px)` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isShooting}
                  onClick={handleKick}
                  className="w-full rounded-xl bg-amber-400 !py-3 text-sm font-black text-slate-950 shadow hover:bg-amber-300 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                >
                  {isShooting ? "⚽ PATEANDO..." : "⚽ ¡PATEAR PENAL!"}
                </button>
              </div>
            ) : (
              <div className="!mt-3 rounded-xl border border-amber-400/50 bg-slate-800/90 !p-3.5 text-center">
                <p className="text-base font-extrabold text-amber-300">
                  {penaltyState.status === "won"
                    ? rewardPreview > 0
                      ? `🏆 ¡GANASTE LA TANDA EN CAMINITO! +${rewardPreview} Ortizas`
                      : "🏆 ¡CAMPEÓN DE LA BOCA! La hinchada corea tu nombre"
                    : `🧤 Te atajaron la tanda (${penaltyState.goals}/${penaltyState.maxShots}). ¡Probá la revancha!`}
                </p>
                <div className="!mt-3 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="rounded-xl bg-amber-400 !px-4 !py-2 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    Revancha
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-slate-700 !px-4 !py-2 text-xs font-bold text-white hover:bg-slate-600 cursor-pointer"
                  >
                    Volver a Caminito
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
