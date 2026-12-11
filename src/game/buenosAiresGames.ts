/**
 * Pure game-logic module for Buenos Aires playable arcade minigames:
 * 1. Cruce de la 9 de Julio (Obelisco traffic Frogger across 6 avenida lanes)
 * 2. Penales en Caminito / La Bombonera (5-zone penalty shootout with oscillating power bar)
 */

export type BaMinigameMode = "obelisco_crossing" | "caminito_penalties";

// ============================================================================
// 1. CRUCE DE LA 9 DE JULIO (OBELISCO TRAFFIC CROSSING)
// ============================================================================

export type VehicleKind = "taxi" | "bondi" | "piquete" | "moto";

export interface AvenidaVehicle {
  id: string;
  lane: number; // 1..6 (0 = north safe sidewalk / Obelisco, 7 = south start)
  x: number; // 0..100 normalized width
  width: number; // normalized width (10..26)
  speed: number; // normalized units per second (positive = right, negative = left)
  kind: VehicleKind;
  label: string;
}

export interface CrossingState {
  playerCol: number; // 0..8
  playerRow: number; // 0..7 (start 7, goal 0)
  round: number; // 1..3
  maxRounds: number;
  lives: number;
  vehicles: AvenidaVehicle[];
  status: "playing" | "won" | "lost";
  hitFlashMs: number;
}

export const CROSSING_COLS = 9;
export const CROSSING_ROWS = 8; // 0 = goal, 1..6 = traffic, 7 = start

export function createAvenidaVehicles(round: number): AvenidaVehicle[] {
  const speedScale = 1 + Math.max(0, round - 1) * 0.24;
  const lanes: Array<{
    lane: number;
    dir: 1 | -1;
    speed: number;
    kind: VehicleKind;
    width: number;
    count: number;
    label: string;
  }> = [
    { lane: 1, dir: 1, speed: 28, kind: "bondi", width: 22, count: 2, label: "152" },
    { lane: 2, dir: -1, speed: 36, kind: "taxi", width: 14, count: 3, label: "TAXI" },
    { lane: 3, dir: 1, speed: 44, kind: "moto", width: 10, count: 3, label: "RAPI" },
    { lane: 4, dir: -1, speed: 24, kind: "piquete", width: 20, count: 2, label: "PIQUETE" },
    { lane: 5, dir: 1, speed: 34, kind: "taxi", width: 14, count: 3, label: "TAXI" },
    { lane: 6, dir: -1, speed: 26, kind: "bondi", width: 22, count: 2, label: "60" }
  ];

  const vehicles: AvenidaVehicle[] = [];
  lanes.forEach((cfg) => {
    const spacing = 100 / cfg.count;
    for (let i = 0; i < cfg.count; i++) {
      vehicles.push({
        id: `v_r${round}_l${cfg.lane}_${i}`,
        lane: cfg.lane,
        x: (i * spacing + cfg.lane * 11) % 100,
        width: cfg.width,
        speed: cfg.dir * cfg.speed * speedScale,
        kind: cfg.kind,
        label: cfg.label
      });
    }
  });
  return vehicles;
}

export function createCrossingState(maxRounds = 3): CrossingState {
  return {
    playerCol: 4,
    playerRow: CROSSING_ROWS - 1,
    round: 1,
    maxRounds,
    lives: 3,
    vehicles: createAvenidaVehicles(1),
    status: "playing",
    hitFlashMs: 0
  };
}

export function getPlayerNormalizedX(col: number): number {
  return ((col + 0.5) / CROSSING_COLS) * 100;
}

export function checkVehicleCollision(
  playerCol: number,
  playerRow: number,
  vehicles: AvenidaVehicle[]
): boolean {
  if (playerRow <= 0 || playerRow >= CROSSING_ROWS - 1) return false;
  const px = getPlayerNormalizedX(playerCol);
  const playerHalf = 3.2;
  for (const v of vehicles) {
    if (v.lane !== playerRow) continue;
    const left = v.x;
    const right = v.x + v.width;
    if (px + playerHalf > left + 1.2 && px - playerHalf < right - 1.2) {
      return true;
    }
    // Check wrap-around overlap near edges
    if (right > 100) {
      const wrapRight = right - 100;
      if (px - playerHalf < wrapRight - 1.2) return true;
    }
  }
  return false;
}

export function moveCrossingPlayer(
  state: CrossingState,
  dCol: number,
  dRow: number
): CrossingState {
  if (state.status !== "playing") return state;
  const nextCol = Math.max(0, Math.min(CROSSING_COLS - 1, state.playerCol + dCol));
  const nextRow = Math.max(0, Math.min(CROSSING_ROWS - 1, state.playerRow + dRow));

  // Reached the Obelisco safe zone (row 0)!
  if (nextRow === 0) {
    if (state.round >= state.maxRounds) {
      return {
        ...state,
        playerCol: nextCol,
        playerRow: 0,
        status: "won"
      };
    }
    const nextRound = state.round + 1;
    return {
      ...state,
      playerCol: 4,
      playerRow: CROSSING_ROWS - 1,
      round: nextRound,
      vehicles: createAvenidaVehicles(nextRound)
    };
  }

  const nextState: CrossingState = {
    ...state,
    playerCol: nextCol,
    playerRow: nextRow
  };

  if (checkVehicleCollision(nextCol, nextRow, state.vehicles)) {
    const remainingLives = state.lives - 1;
    return {
      ...nextState,
      playerCol: 4,
      playerRow: CROSSING_ROWS - 1,
      lives: remainingLives,
      status: remainingLives <= 0 ? "lost" : "playing",
      hitFlashMs: 360
    };
  }

  return nextState;
}

export function tickCrossingState(state: CrossingState, dtMs: number): CrossingState {
  if (state.status !== "playing") return state;
  const dtSec = Math.max(0, Math.min(0.1, dtMs / 1000));
  const movedVehicles = state.vehicles.map((v) => {
    let nx = (v.x + v.speed * dtSec) % 100;
    if (nx < 0) nx += 100;
    return { ...v, x: nx };
  });

  const nextFlash = Math.max(0, state.hitFlashMs - dtMs);

  if (checkVehicleCollision(state.playerCol, state.playerRow, movedVehicles)) {
    const remainingLives = state.lives - 1;
    return {
      ...state,
      vehicles: movedVehicles,
      playerCol: 4,
      playerRow: CROSSING_ROWS - 1,
      lives: remainingLives,
      status: remainingLives <= 0 ? "lost" : "playing",
      hitFlashMs: 360
    };
  }

  return {
    ...state,
    vehicles: movedVehicles,
    hitFlashMs: nextFlash
  };
}

// ============================================================================
// 2. PENALES EN CAMINITO / LA BOMBONERA
// ============================================================================

export type PenaltyZone =
  | "top_left"
  | "top_center"
  | "top_right"
  | "bottom_left"
  | "bottom_right";

export const PENALTY_ZONES: PenaltyZone[] = [
  "top_left",
  "top_center",
  "top_right",
  "bottom_left",
  "bottom_right"
];

export type PenaltyShotOutcome = "goal" | "saved" | "miss";

export interface PenaltyRoundResult {
  shotNumber: number;
  aimZone: PenaltyZone;
  keeperZone: PenaltyZone;
  powerValue: number; // 0..100 (sweet spot: 40..78)
  outcome: PenaltyShotOutcome;
  commentary: string;
}

export interface PenaltyState {
  shotsTaken: number;
  maxShots: number;
  goals: number;
  requiredGoals: number;
  history: PenaltyRoundResult[];
  status: "playing" | "won" | "lost";
}

export function createPenaltyState(maxShots = 5, requiredGoals = 3): PenaltyState {
  return {
    shotsTaken: 0,
    maxShots,
    goals: 0,
    requiredGoals,
    history: [],
    status: "playing"
  };
}

export function evaluatePenaltyPowerBand(powerValue: number): "weak" | "sweet" | "skyed" {
  if (powerValue < 22) return "weak";
  if (powerValue > 86) return "skyed";
  return "sweet";
}

export function takePenaltyShot(
  state: PenaltyState,
  aimZone: PenaltyZone,
  powerValue: number,
  rng: () => number = Math.random
): { nextState: PenaltyState; result: PenaltyRoundResult } {
  if (state.status !== "playing") {
    const fallback: PenaltyRoundResult = {
      shotNumber: state.shotsTaken,
      aimZone,
      keeperZone: aimZone,
      powerValue,
      outcome: "miss",
      commentary: "La tanda ya terminó."
    };
    return { nextState: state, result: fallback };
  }

  const band = evaluatePenaltyPowerBand(powerValue);
  // Keeper guesses aim zone more often on weak kicks, less often on sharp sweet-spot kicks
  const keeperGuessProb = band === "weak" ? 0.72 : band === "sweet" ? 0.28 : 0.25;
  let keeperZone: PenaltyZone;
  if (rng() < keeperGuessProb) {
    keeperZone = aimZone;
  } else {
    const others = PENALTY_ZONES.filter((z) => z !== aimZone);
    keeperZone = others[Math.floor(rng() * others.length) % others.length];
  }

  let outcome: PenaltyShotOutcome;
  let commentary: string;
  if (band === "skyed") {
    outcome = "miss";
    commentary = "🚀 ¡La mandaste a la tercera bandeja de La Bombonera!";
  } else if (keeperZone === aimZone) {
    // Even if keeper guesses right, a razor-sharp corner shot (55..74) has a small chance to squeeze in
    const unstoppable = band === "sweet" && powerValue >= 56 && powerValue <= 74 && rng() < 0.25;
    if (unstoppable) {
      outcome = "goal";
      commentary = "🔥 ¡PALO Y ADENTRO! La rozó el arquero pero entró igual!";
    } else {
      outcome = "saved";
      commentary = "🧤 ¡TAPADÓN DEL ARQUERO DE LA BOCA! Te adivinó el palo.";
    }
  } else if (band === "weak") {
    outcome = "goal";
    commentary = "⚽ ¡Entró pidiendo permiso al otro palo! Gol igual.";
  } else {
    outcome = "goal";
    commentary = "⚽🔥 ¡GOLAZO AL ÁNGULO! Tiembla Caminito entero!";
  }

  const nextShots = state.shotsTaken + 1;
  const nextGoals = state.goals + (outcome === "goal" ? 1 : 0);
  const remaining = state.maxShots - nextShots;

  let status: "playing" | "won" | "lost" = "playing";
  if (nextGoals >= state.requiredGoals && nextShots >= state.maxShots) {
    status = "won";
  } else if (nextGoals + remaining < state.requiredGoals) {
    status = "lost";
  } else if (nextShots >= state.maxShots) {
    status = nextGoals >= state.requiredGoals ? "won" : "lost";
  }

  const result: PenaltyRoundResult = {
    shotNumber: nextShots,
    aimZone,
    keeperZone,
    powerValue: Math.round(powerValue),
    outcome,
    commentary
  };

  return {
    nextState: {
      ...state,
      shotsTaken: nextShots,
      goals: nextGoals,
      history: [...state.history, result],
      status
    },
    result
  };
}

export function getBaMinigameReward(mode: BaMinigameMode, alreadyWon: boolean): number {
  if (alreadyWon) return 0;
  return mode === "obelisco_crossing" ? 30 : 30;
}
