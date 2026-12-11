/**
 * Pure futsal tournament & tactical match rules for Copa Carlos Paz Futsal.
 * Decoupled for deterministic unit testing and mirrored in emmy_juego_3.html.
 */

export type TournamentPhase = "league" | "knockout" | "eliminated" | "champion";
export type DayPhase = "mañana" | "tarde" | "noche";
export type DefensiveTactic = "individual" | "rombo" | "bloque";
export type CpuOffensivePlay = "Paralela" | "Corte Diagonal" | "Juego de Pívot";

export interface StageDifficultyProfile {
  /** 0..7 monotonically increasing stage index (Fecha 1..4, Octavos..Final) */
  stageIndex: number;
  label: string;
  tierLabel: string;
  speedMult: number;
  /** Seconds between CPU passes (lower = faster ball circulation) */
  passCooldownSec: number;
  /** Interception radius in canvas px */
  interceptRadius: number;
  /** Goalkeeper tracking speed multiplier */
  gkReaction: number;
  /** Probability weight for CPU shots when open (0..1) */
  shotAggression: number;
  /** Whether CPU play telegraph badge is explicit or subtle */
  telegraphClarity: "full" | "partial" | "minimal";
}

export interface MatchScheduleCheckInput {
  currentDay: number;
  currentPhase: DayPhase;
  nextMatchDay: number;
  tournamentPhase: TournamentPhase;
}

export interface MatchScheduleStatus {
  canPlay: boolean;
  reasonCode: "ready" | "wait_night" | "wait_next_day" | "season_over";
  coachMessage: string;
}

export interface GoalkeeperTarget {
  x: number;
  y: number;
  isAttacking: boolean;
  goalLeftOpen: boolean;
}

const STAGE_PROFILES: StageDifficultyProfile[] = [
  {
    stageIndex: 0,
    label: "Fecha 1 / 4",
    tierLabel: "Inicial",
    speedMult: 0.78,
    passCooldownSec: 1.55,
    interceptRadius: 11,
    gkReaction: 0.75,
    shotAggression: 0.35,
    telegraphClarity: "full"
  },
  {
    stageIndex: 1,
    label: "Fecha 2 / 4",
    tierLabel: "Media-Baja",
    speedMult: 0.92,
    passCooldownSec: 1.35,
    interceptRadius: 13,
    gkReaction: 0.88,
    shotAggression: 0.45,
    telegraphClarity: "full"
  },
  {
    stageIndex: 2,
    label: "Fecha 3 / 4",
    tierLabel: "Media-Alta",
    speedMult: 1.06,
    passCooldownSec: 1.16,
    interceptRadius: 15,
    gkReaction: 1.02,
    shotAggression: 0.56,
    telegraphClarity: "partial"
  },
  {
    stageIndex: 3,
    label: "Fecha 4 / 4",
    tierLabel: "Clásico Alto",
    speedMult: 1.18,
    passCooldownSec: 1.02,
    interceptRadius: 16.5,
    gkReaction: 1.15,
    shotAggression: 0.65,
    telegraphClarity: "partial"
  },
  {
    stageIndex: 4,
    label: "Octavos de Final",
    tierLabel: "Difícil",
    speedMult: 1.26,
    passCooldownSec: 0.92,
    interceptRadius: 18,
    gkReaction: 1.24,
    shotAggression: 0.72,
    telegraphClarity: "partial"
  },
  {
    stageIndex: 5,
    label: "Cuartos de Final",
    tierLabel: "Muy Alta",
    speedMult: 1.34,
    passCooldownSec: 0.84,
    interceptRadius: 19.5,
    gkReaction: 1.34,
    shotAggression: 0.78,
    telegraphClarity: "minimal"
  },
  {
    stageIndex: 6,
    label: "Semifinal",
    tierLabel: "Élite",
    speedMult: 1.42,
    passCooldownSec: 0.76,
    interceptRadius: 21,
    gkReaction: 1.44,
    shotAggression: 0.85,
    telegraphClarity: "minimal"
  },
  {
    stageIndex: 7,
    label: "GRAN FINAL",
    tierLabel: "Jefe Secreto",
    speedMult: 1.52,
    passCooldownSec: 0.68,
    interceptRadius: 22.5,
    gkReaction: 1.55,
    shotAggression: 0.92,
    telegraphClarity: "minimal"
  }
];

export function getStageDifficulty(
  phase: TournamentPhase,
  leagueRound: number,
  knockoutRound: number
): StageDifficultyProfile {
  if (phase === "knockout") {
    const idx = Math.max(4, Math.min(7, 4 + Math.max(0, knockoutRound)));
    return STAGE_PROFILES[idx];
  }
  const idx = Math.max(0, Math.min(3, Math.max(0, leagueRound)));
  return STAGE_PROFILES[idx];
}

export function canPlayTournamentMatch(
  input: MatchScheduleCheckInput
): MatchScheduleStatus {
  const { currentDay, currentPhase, nextMatchDay, tournamentPhase } = input;
  if (tournamentPhase === "eliminated" || tournamentPhase === "champion") {
    return {
      canPlay: false,
      reasonCode: "season_over",
      coachMessage:
        tournamentPhase === "champion"
          ? "¡Ya levantaste la Copa! Podés abrir una nueva temporada desde el cuadro."
          : "Quedaste eliminado. Arrancá una nueva temporada por puntos para volver a jugar."
    };
  }

  const targetDay = Math.max(1, nextMatchDay || 1);
  if (currentDay < targetDay) {
    return {
      canPlay: false,
      reasonCode: "wait_next_day",
      coachMessage: `Ya jugamos hoy. Descansá en tu cama y volvé la NOCHE del Día ${targetDay} para el próximo choque.`
    };
  }

  if (currentPhase !== "noche") {
    return {
      canPlay: false,
      reasonCode: "wait_night",
      coachMessage: `Los partidos oficiales se juegan de NOCHE bajo los reflectores. Volvé esta noche (Día ${currentDay}) o descansá en tu cama hasta la noche.`
    };
  }

  return {
    canPlay: true,
    reasonCode: "ready",
    coachMessage: "¡Noche de futsal oficial! Las luces del playón están prendidas."
  };
}

export function isTacticCounteringPlay(
  tactic: DefensiveTactic,
  cpuPlay: CpuOffensivePlay
): boolean {
  if (cpuPlay === "Paralela" && tactic === "individual") return true;
  if (cpuPlay === "Corte Diagonal" && tactic === "rombo") return true;
  if (cpuPlay === "Juego de Pívot" && tactic === "bloque") return true;
  return false;
}

/**
 * Goalkeeper positioning rule:
 * - Standard mode (`flyingGkActive === false`): GK NEVER leaves his goal crease (x = 70),
 *   tracking ball Y smoothly within the goal frame [190..260].
 * - Arquero Jugador mode (`flyingGkActive === true`): GK joins the attack at x ~ 390
 *   (5v4 overload) while leaving the goal empty (`goalLeftOpen = true`).
 */
export function computeUserGoalkeeperTarget(params: {
  flyingGkActive: boolean;
  teamHasPossession: boolean;
  ballX: number;
  ballY: number;
  currentGkX: number;
}): GoalkeeperTarget {
  const clampedGoalY = Math.max(190, Math.min(260, params.ballY));

  if (!params.flyingGkActive) {
    return {
      x: 70,
      y: clampedGoalY,
      isAttacking: false,
      goalLeftOpen: params.currentGkX > 140
    };
  }

  // Arquero Jugador active: pushes up to support the 5v4 overload when attacking,
  // or sprints back urgently if possession is lost.
  if (params.teamHasPossession) {
    const attackY = Math.max(115, Math.min(335, params.ballY < 225 ? 295 : 155));
    return {
      x: 395,
      y: attackY,
      isAttacking: true,
      goalLeftOpen: params.currentGkX > 140
    };
  }

  return {
    x: 70,
    y: clampedGoalY,
    isAttacking: false,
    goalLeftOpen: params.currentGkX > 140
  };
}

export function computeOneTouchBonus(
  secondsSinceReceive: number,
  currentStreak: number
): { isOneTouch: boolean; nextStreak: number; speedMultiplier: number } {
  if (secondsSinceReceive <= 1.25) {
    const nextStreak = Math.min(4, currentStreak + 1);
    return {
      isOneTouch: true,
      nextStreak,
      speedMultiplier: 1 + nextStreak * 0.08
    };
  }
  return {
    isOneTouch: false,
    nextStreak: 0,
    speedMultiplier: 1.0
  };
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Distance from point P to segment AB — used to evaluate whether a passing lane
 * is open or blocked by a rival defender.
 */
export function pointToSegmentDistance(p: Point2D, a: Point2D, b: Point2D): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 0.0001) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * vx + (p.y - a.y) * vy) / lenSq;
  // Ignore the very first 28px out of the passer's foot (pass launch clearance)
  const minT = Math.min(0.45, 28 / Math.sqrt(lenSq));
  t = Math.max(minT, Math.min(0.92, t));
  const projX = a.x + t * vx;
  const projY = a.y + t * vy;
  return Math.hypot(p.x - projX, p.y - projY);
}

export function isPassLaneOpen(
  from: Point2D,
  to: Point2D,
  defenders: Point2D[],
  minClearance = 26
): boolean {
  for (const d of defenders) {
    if (pointToSegmentDistance(d, from, to) < minClearance) {
      return false;
    }
  }
  return true;
}

/**
 * Picks the best unmarking pocket for an attacking teammate during dynamic
 * futsal rotation so teammates actively peel away from markers to open passing lanes.
 */
export function pickBestRotationPocket(
  holder: Point2D,
  baseAnchor: Point2D,
  defenders: Point2D[],
  bounds = { minX: 140, maxX: 575, minY: 66, maxY: 384 }
): Point2D {
  const offsets: Point2D[] = [
    { x: 0, y: 0 },
    { x: 0, y: -58 },
    { x: 0, y: 58 },
    { x: -52, y: -38 },
    { x: -52, y: 38 },
    { x: 52, y: -36 },
    { x: 52, y: 36 }
  ];

  let best = baseAnchor;
  let bestScore = -Infinity;

  for (const off of offsets) {
    const cand = {
      x: Math.max(bounds.minX, Math.min(bounds.maxX, baseAnchor.x + off.x)),
      y: Math.max(bounds.minY, Math.min(bounds.maxY, baseAnchor.y + off.y))
    };
    let minDefDist = Infinity;
    let minLaneDist = Infinity;
    for (const d of defenders) {
      minDefDist = Math.min(minDefDist, Math.hypot(cand.x - d.x, cand.y - d.y));
      minLaneDist = Math.min(minLaneDist, pointToSegmentDistance(d, holder, cand));
    }
    const holderDist = Math.hypot(cand.x - holder.x, cand.y - holder.y);
    const idealPassDistPenalty = holderDist < 70 ? -60 : holderDist > 330 ? -25 : 0;
    const score = Math.min(minDefDist, 120) * 1.1 + Math.min(minLaneDist, 95) * 1.5 + idealPassDistPenalty;
    if (score > bestScore) {
      bestScore = score;
      best = cand;
    }
  }
  return best;
}

/**
 * Defender marking cushion keeps rivals realistic (never glued 10px on top of every player)
 * while still tightening progressively from Fecha 1 to Gran Final.
 */
export function getDefenderMarkingCushion(stageIndex: number): {
  carrierPressDist: number;
  offballMarkDist: number;
} {
  const clamped = Math.max(0, Math.min(7, stageIndex));
  return {
    carrierPressDist: Math.round(42 - clamped * 2.0), // 42px -> 28px
    offballMarkDist: Math.round(52 - clamped * 2.5)   // 52px -> 34.5px
  };
}

