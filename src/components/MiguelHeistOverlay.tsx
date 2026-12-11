import { useEffect, useRef, useState } from "react";
import {
  MIGUEL_HIDING_SPOTS,
  MIGUEL_MAX_TIME_MS,
  MiguelHeistState,
  createMiguelHeist,
  getMiguelShuffleIntervalMs,
  tapMiguelSpot,
  tickMiguelHeist
} from "../game/duendeMiguel";

interface MiguelHeistOverlayProps {
  playerOrtizas: number;
  onStolen: (stolenAmount: number) => void;
  onFinish: (result: { caught: boolean; stolenAmount: number }) => void;
}

export function MiguelHeistOverlay({ playerOrtizas, onStolen, onFinish }: MiguelHeistOverlayProps) {
  const [heist, setHeist] = useState<MiguelHeistState>(() => createMiguelHeist(playerOrtizas));
  const [feedback, setFeedback] = useState<{ spot: number; kind: "hit" | "decoy" | "miss" } | null>(null);
  const stolenDeductedRef = useRef(0);
  const shuffleAccumRef = useRef(0);

  // Deduct stolen Ortizas (including any extra Ortizas stolen from decoy traps!)
  useEffect(() => {
    const delta = heist.stolenAmount - stolenDeductedRef.current;
    if (delta > 0) {
      stolenDeductedRef.current = heist.stolenAmount;
      onStolen(delta);
    }
  }, [heist.stolenAmount, onStolen]);

  // Live countdown + rapid escalating shuffle loop
  useEffect(() => {
    if (heist.status !== "active") return;
    const interval = window.setInterval(() => {
      setHeist((prev) => {
        if (prev.status !== "active") return prev;
        const shuffleEveryMs = getMiguelShuffleIntervalMs(prev.hits);
        shuffleAccumRef.current += 80;
        const shouldShuffle = shuffleAccumRef.current >= shuffleEveryMs;
        if (shouldShuffle) shuffleAccumRef.current = 0;
        return tickMiguelHeist(prev, 80, shouldShuffle);
      });
    }, 80);
    return () => window.clearInterval(interval);
  }, [heist.status]);

  const handleSpotTap = (spotIdx: number) => {
    if (heist.status !== "active") return;
    const res = tapMiguelSpot(heist, spotIdx);
    setHeist(res.state);
    shuffleAccumRef.current = 0;
    const kind = res.outcome === "caught" || res.outcome === "hit" ? "hit" : res.outcome;
    setFeedback({ spot: spotIdx, kind });

    const w = window as any;
    if (w.AudioEngine && !w.AudioEngine.isMuted && typeof w.AudioEngine.play === "function") {
      w.AudioEngine.play(kind === "hit" ? "coin" : "hit");
    }
    window.setTimeout(() => {
      setFeedback((cur) => (cur && cur.spot === spotIdx ? null : cur));
    }, 280);
  };

  const pct = Math.max(0, Math.min(100, Math.round((heist.timeLeftMs / MIGUEL_MAX_TIME_MS) * 100)));
  const secondsLeft = (heist.timeLeftMs / 1000).toFixed(1);

  return (
    <div
      data-testid="miguel-heist-overlay"
      className="absolute inset-0 z-[26000] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-4 font-sans select-none"
    >
      <div className="w-full max-w-md bg-[#0b1312] border-4 border-emerald-400 outline outline-3 outline-black rounded-2xl p-4 shadow-[0_0_35px_rgba(16,185,129,0.35)] text-slate-100">
        {/* Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-emerald-500/30">
          <div className="w-12 h-12 rounded-xl bg-emerald-950/90 border-2 border-emerald-400 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src="/assets/duende_miguel.svg"
              alt="Duende Miguel"
              className="w-11 h-11 object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm sm:text-base font-black text-emerald-300 tracking-tight leading-tight">
              🎩 ¡EL DUENDE MIGUEL TE PUNGUEÓ!
            </div>
            <div className="text-xs text-amber-300 font-bold mt-0.5">
              {heist.stolenAmount > 0
                ? `Te lleva ${heist.stolenAmount} Ortizas · ¡Pegale 4 veces rápido antes que raje!`
                : "¡Quiere verduguearte igual! ¡Atrapalo 4 veces antes que escape!"}
            </div>
          </div>
        </div>

        {/* Timer, Hit Counter & Trap Strikes */}
        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-emerald-300">
              🎯 Golpes: {heist.hits}/{heist.requiredHits}
            </span>
            <span className="text-rose-300">
              🎩 Trampas: {heist.mistakes}/3
            </span>
            <span
              className={
                pct > 45 ? "text-emerald-300" : pct > 22 ? "text-amber-300" : "text-rose-400 animate-pulse"
              }
            >
              ⏱️ {secondsLeft}s
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
            <div
              className={`h-full transition-all duration-75 ${
                pct > 45 ? "bg-emerald-400" : pct > 22 ? "bg-amber-400" : "bg-rose-500"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Taunt bubble */}
        <div className="mt-3 px-3 py-2 rounded-xl bg-slate-900/95 border border-emerald-500/35 text-xs text-emerald-100 font-semibold leading-snug min-h-[44px] flex items-center">
          <span>“{heist.taunt}”</span>
        </div>

        {/* 6 Hiding Spots with 2 Decoys */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          {MIGUEL_HIDING_SPOTS.map((spot) => {
            const isReal = heist.status === "active" && heist.realSpotIndex === spot.id;
            const isDecoy = heist.status === "active" && heist.decoySpotIndices.includes(spot.id);
            const fb = feedback && feedback.spot === spot.id ? feedback.kind : null;

            return (
              <button
                key={spot.id}
                type="button"
                disabled={heist.status !== "active"}
                data-spot-role={isReal ? "real" : isDecoy ? "decoy" : "empty"}
                aria-label={
                  isReal
                    ? `Atrapar al Duende Miguel en ${spot.label}`
                    : `Revisar ${spot.label}`
                }
                onClick={() => handleSpotTap(spot.id)}
                className={`relative min-h-[86px] p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
                  fb === "hit"
                    ? "bg-emerald-700/80 border-emerald-200 scale-105"
                    : fb === "decoy" || fb === "miss"
                    ? "bg-rose-900/80 border-rose-400"
                    : isReal
                    ? "bg-emerald-950/90 border-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.5)] hover:bg-emerald-900"
                    : isDecoy
                    ? "bg-emerald-950/55 border-emerald-600/70 hover:bg-amber-900/60"
                    : "bg-slate-900/90 border-slate-700 hover:border-slate-500"
                }`}
              >
                {isReal ? (
                  <div className="relative flex items-center justify-center">
                    <img
                      src="/assets/duende_miguel.svg"
                      alt=""
                      className="w-11 h-11 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                    />
                    <span className="absolute -top-1 -right-2 text-sm">💰</span>
                  </div>
                ) : isDecoy ? (
                  <div className="flex flex-col items-center">
                    <span className="text-2xl leading-none">🎩</span>
                    <span className="text-[9px] font-black text-emerald-300 uppercase mt-0.5">¿Miguel?</span>
                  </div>
                ) : (
                  <span className="text-2xl leading-none opacity-80">{spot.emoji}</span>
                )}
                <span className="text-[10px] font-bold text-slate-200 leading-tight text-center line-clamp-1">
                  {spot.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Legend / Result Footer */}
        {heist.status === "active" ? (
          <div className="mt-3 text-[11px] text-slate-400 text-center font-semibold">
            ⚠️ Hay 2 sombreros truchos 🎩 (roban más Ortizas y -1.8s; 3 errores = escapa). ¡Pegale al que tiene la bolsa 💰!
          </div>
        ) : heist.status === "caught" ? (
          <div className="mt-3 space-y-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-400 text-center text-xs font-extrabold text-emerald-200">
              🏆 ¡LO AGARRASTE DEL COGOTE! Recuperás tus {heist.stolenAmount} Ortizas + recompensa por cazaduendes.
            </div>
            <button
              type="button"
              onClick={() => onFinish({ caught: true, stolenAmount: heist.stolenAmount })}
              className="w-full min-h-[46px] py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm uppercase border-b-4 border-emerald-800 cursor-pointer active:scale-95 transition"
            >
              💰 Cobrar y soltar al Duende
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500 text-center text-xs font-extrabold text-rose-200">
              💨 ¡PERDISTE! Se te escapó cagándose de risa con {heist.stolenAmount} Ortizas.
            </div>
            <button
              type="button"
              onClick={() => onFinish({ caught: false, stolenAmount: heist.stolenAmount })}
              className="w-full min-h-[46px] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm uppercase border-b-4 border-rose-950 cursor-pointer active:scale-95 transition"
            >
              😤 Seguir caminando caliente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
