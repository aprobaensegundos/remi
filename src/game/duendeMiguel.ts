/**
 * Pure state machine for El Duende Miguel's high-stakes pickpocket chase!
 * Challenging shell-game / quick-reflex thief chase:
 * - 4 hits required within 8.2s (small +450ms bonus on hit)
 * - 2 decoy hats at once that steal extra Ortizas & burn 1.8s if tapped
 * - Rapid shuffling so players can genuinely lose Ortizas if they hesitate or misclick
 */

export interface MiguelSpot {
  id: number;
  label: string;
  emoji: string;
}

export const MIGUEL_HIDING_SPOTS: MiguelSpot[] = [
  { id: 0, label: "Parrilla de Chori", emoji: "🌭" },
  { id: 1, label: "Tacho Municipal", emoji: "🗑️" },
  { id: 2, label: "Macetón de Tipa", emoji: "🌿" },
  { id: 3, label: "Fernet Gigante", emoji: "🥃" },
  { id: 4, label: "Estuche de Guitarra", emoji: "🎸" },
  { id: 5, label: "Buzón Viejo", emoji: "📮" }
];

export const MIGUEL_MAX_TIME_MS = 8200;

export interface MiguelHeistState {
  stolenAmount: number;
  maxStealable: number;
  hits: number;
  requiredHits: number;
  timeLeftMs: number;
  realSpotIndex: number;
  decoySpotIndex: number;
  decoySpotIndices: number[];
  mistakes: number;
  status: "active" | "caught" | "escaped";
  taunt: string;
}

export const MIGUEL_TAUNTS = [
  "¡Jijiji! ¡Me llevo tus Ortizas, ingeniero lento! ¡Atrapame si podés!",
  "¡Casi me agarrás, culiau! ¡Soy más rápido que el 110 de Paco!",
  "¡JAJAJA le pegaste al sombrero trucho! ¡Me llevo más monedas y pierdo el rastro!",
  "¡Dos sombreros truchos y un solo duende! ¡Tic-tac, se te acaba el tiempo!"
] as const;

export function calculateMiguelStealAmount(playerOrtizas: number, rng: () => number = Math.random): number {
  const safe = Math.max(0, Math.floor(playerOrtizas || 0));
  if (safe <= 0) return 0;
  const base = Math.min(safe, Math.max(15, Math.min(42, Math.floor(safe * 0.22))));
  const jitter = Math.floor(rng() * 7) - 3;
  return Math.max(1, Math.min(safe, base + jitter));
}

export function pickMiguelPositions(
  prevReal: number,
  rng: () => number = Math.random
): { realSpotIndex: number; decoySpotIndex: number; decoySpotIndices: number[] } {
  const count = MIGUEL_HIDING_SPOTS.length;
  let real = Math.floor(rng() * count) % count;
  if (real === prevReal) real = (real + 1) % count;

  const others = MIGUEL_HIDING_SPOTS.map((s) => s.id).filter((id) => id !== real);
  const d1Idx = Math.floor(rng() * others.length) % others.length;
  const d1 = others[d1Idx];
  const remaining = others.filter((id) => id !== d1);
  const d2Idx = Math.floor(rng() * remaining.length) % remaining.length;
  const d2 = remaining[d2Idx];

  return { realSpotIndex: real, decoySpotIndex: d1, decoySpotIndices: [d1, d2] };
}

export function getMiguelShuffleIntervalMs(hits: number): number {
  if (hits <= 0) return 760;
  if (hits === 1) return 630;
  if (hits === 2) return 520;
  return 430;
}

export function createMiguelHeist(
  playerOrtizas: number,
  rng: () => number = Math.random
): MiguelHeistState {
  const safeMax = Math.max(0, Math.floor(playerOrtizas || 0));
  const stolenAmount = calculateMiguelStealAmount(safeMax, rng);
  const pos = pickMiguelPositions(-1, rng);
  return {
    stolenAmount,
    maxStealable: safeMax,
    hits: 0,
    requiredHits: 4,
    timeLeftMs: MIGUEL_MAX_TIME_MS,
    realSpotIndex: pos.realSpotIndex,
    decoySpotIndex: pos.decoySpotIndex,
    decoySpotIndices: pos.decoySpotIndices,
    mistakes: 0,
    status: "active",
    taunt: MIGUEL_TAUNTS[0]
  };
}

export function tapMiguelSpot(
  state: MiguelHeistState,
  spotIndex: number,
  rng: () => number = Math.random
): { state: MiguelHeistState; outcome: "hit" | "decoy" | "miss" | "caught" } {
  if (state.status !== "active") {
    return { state, outcome: "miss" };
  }

  if (spotIndex === state.realSpotIndex) {
    const nextHits = state.hits + 1;
    if (nextHits >= state.requiredHits) {
      return {
        state: {
          ...state,
          hits: nextHits,
          status: "caught",
          taunt: "¡AY AY SOLTAME DEL COGOTE, RAMI! ¡Ahí te devuelvo todo y te tiro propina!"
        },
        outcome: "caught"
      };
    }
    const nextPos = pickMiguelPositions(state.realSpotIndex, rng);
    return {
      state: {
        ...state,
        hits: nextHits,
        realSpotIndex: nextPos.realSpotIndex,
        decoySpotIndex: nextPos.decoySpotIndex,
        decoySpotIndices: nextPos.decoySpotIndices,
        timeLeftMs: Math.min(MIGUEL_MAX_TIME_MS, state.timeLeftMs + 450),
        taunt:
          nextHits === 1
            ? "¡UYY me rozaste la oreja! ¡Ahora me muevo el doble de rápido!"
            : nextHits === 2
            ? "¡Para loco, no te regales con los sombreros truchos! ¡Jijiji!"
            : "¡NOOO UN GOLPE MÁS Y ME AGARRÁS! ¡TURBO DUENDE!"
      },
      outcome: "hit"
    };
  }

  const isDecoy = state.decoySpotIndices.includes(spotIndex);
  if (isDecoy) {
    const nextTime = Math.max(0, state.timeLeftMs - 1800);
    const nextPos = pickMiguelPositions(state.realSpotIndex, rng);
    const extraSteal = Math.min(Math.max(0, state.maxStealable - state.stolenAmount), 7);
    const nextMistakes = state.mistakes + 1;
    const escaped = nextTime <= 0 || nextMistakes >= 3;
    return {
      state: {
        ...state,
        stolenAmount: state.stolenAmount + extraSteal,
        mistakes: nextMistakes,
        timeLeftMs: escaped ? 0 : nextTime,
        status: escaped ? "escaped" : "active",
        realSpotIndex: nextPos.realSpotIndex,
        decoySpotIndex: nextPos.decoySpotIndex,
        decoySpotIndices: nextPos.decoySpotIndices,
        taunt: escaped
          ? "¡TRES TRAMPAS COMIDAS! ¡Gracias por el fernet, ingeniero! 🎩💨"
          : MIGUEL_TAUNTS[2]
      },
      outcome: "decoy"
    };
  }

  const nextTime = Math.max(0, state.timeLeftMs - 950);
  const nextPos = pickMiguelPositions(state.realSpotIndex, rng);
  return {
    state: {
      ...state,
      timeLeftMs: nextTime,
      status: nextTime <= 0 ? "escaped" : "active",
      realSpotIndex: nextPos.realSpotIndex,
      decoySpotIndex: nextPos.decoySpotIndex,
      decoySpotIndices: nextPos.decoySpotIndices,
      taunt: "¡Ahí no hay nadie, ciego! ¡Mientras tanto me escapo! ¡Jijiji!"
    },
    outcome: "miss"
  };
}

export function tickMiguelHeist(
  state: MiguelHeistState,
  dtMs: number,
  shuffleNow: boolean,
  rng: () => number = Math.random
): MiguelHeistState {
  if (state.status !== "active") return state;
  const nextTime = Math.max(0, state.timeLeftMs - dtMs);
  if (nextTime <= 0) {
    return {
      ...state,
      timeLeftMs: 0,
      status: "escaped",
      taunt: "¡CHAU INGENIERO! ¡Me voy a comprar fernet con tus Ortizas! 🎩💨"
    };
  }
  if (shuffleNow) {
    const pos = pickMiguelPositions(state.realSpotIndex, rng);
    return {
      ...state,
      timeLeftMs: nextTime,
      realSpotIndex: pos.realSpotIndex,
      decoySpotIndex: pos.decoySpotIndex,
      decoySpotIndices: pos.decoySpotIndices
    };
  }
  return { ...state, timeLeftMs: nextTime };
}
