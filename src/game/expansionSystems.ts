/**
 * Pure game logic for Carlos Paz RPG Expansion:
 * - Paco Rematch (Round 2+ Turbo/Tank dynamic speed & powers)
 * - Dany post-photoshoot WhatsApp & morning road-trip quest
 * - Mayor of Carlos Paz (Intendente de Facto) perks, tax & discounts
 * - Elon Musk arrival, Córdoba shuttle & Aerospace Rocket prototype
 * - President Milei Casa Rosada dual-merit eligibility gate
 */

export type PacoPhaseMode = "normal" | "turbo" | "tank" | "enraged_desperate";

export interface PacoBossStateInput {
  fightNumber: number; // 1 = first fight, 2+ = hard rematch
  hp: number;
  maxHp: number;
  elapsedMs: number;
}

export interface PacoBossStateOutput {
  isRematch: boolean;
  mode: PacoPhaseMode;
  speed: number;
  stepTickMs: number;
  damageMultiplier: number; // incoming damage multiplier (0.5 in tank shield)
  contactDamage: number;
  canShadowDash: boolean;
  canDropSmoke: boolean;
  projectileBurstCount: number;
  fireIntervalMs: number;
  label: string;
}

export function getPacoInitialStats(fightNumber: number): { maxHp: number; baseSpeed: number; isRematch: boolean } {
  const isRematch = fightNumber >= 2;
  return {
    isRematch,
    maxHp: isRematch ? 840 : 450,
    baseSpeed: isRematch ? 3.2 : 2.5,
  };
}

export function computePacoCombatState(input: PacoBossStateInput): PacoBossStateOutput {
  const isRematch = input.fightNumber >= 2;
  const hpRatio = input.maxHp > 0 ? input.hp / input.maxHp : 0;

  if (!isRematch) {
    const enraged = hpRatio <= 0.5;
    const desperate = hpRatio <= 0.25;
    return {
      isRematch: false,
      mode: enraged ? "enraged_desperate" : "normal",
      speed: enraged ? 3.2 : 2.5,
      stepTickMs: enraged ? 460 : 700,
      damageMultiplier: 1.0,
      contactDamage: enraged ? 13 : 10,
      canShadowDash: false,
      canDropSmoke: false,
      projectileBurstCount: desperate ? 5 : enraged ? 3 : 0,
      fireIntervalMs: desperate ? 850 : 1200,
      label: enraged ? "💢 MODO FURIA" : "PACO BICHORDO",
    };
  }

  // Rematch (2nd+ fight): dynamic tempo cycle every 3.4 seconds + desperate phase <= 30% HP
  const cycleIndex = Math.floor(Math.max(0, input.elapsedMs) / 3400) % 3;
  if (hpRatio <= 0.3) {
    return {
      isRematch: true,
      mode: "enraged_desperate",
      speed: 4.8,
      stepTickMs: 240,
      damageMultiplier: 0.85,
      contactDamage: 20,
      canShadowDash: true,
      canDropSmoke: true,
      projectileBurstCount: 8,
      fireIntervalMs: 780,
      label: "⚡ PACO TURBO OVERDRIVE",
    };
  }

  if (cycleIndex === 1) {
    // Turbo speed burst
    return {
      isRematch: true,
      mode: "turbo",
      speed: 4.4,
      stepTickMs: 270,
      damageMultiplier: 1.0,
      contactDamage: 16,
      canShadowDash: true,
      canDropSmoke: false,
      projectileBurstCount: 5,
      fireIntervalMs: 1050,
      label: "⚡ VELOCIDAD TURBO 110",
    };
  }

  if (cycleIndex === 2) {
    // Heavy armored stance (slower, 50% dmg reduction, drops toxic exhaust smoke + radial burst)
    return {
      isRematch: true,
      mode: "tank",
      speed: 1.5,
      stepTickMs: 620,
      damageMultiplier: 0.5,
      contactDamage: 18,
      canShadowDash: false,
      canDropSmoke: true,
      projectileBurstCount: 6,
      fireIntervalMs: 1250,
      label: "🛡️ CORAZA DE ESCAPE",
    };
  }

  // Aggressive baseline
  return {
    isRematch: true,
    mode: "normal",
    speed: 3.3,
    stepTickMs: 420,
    damageMultiplier: 1.0,
    contactDamage: 15,
    canShadowDash: true,
    canDropSmoke: false,
    projectileBurstCount: 4,
    fireIntervalMs: 1150,
    label: "🔥 PACO REVANCHA",
  };
}

// ==========================================
// DANY OUT-OF-TOWN WHATSAPP & MORNING QUEST
// ==========================================

export interface DanyTripInput {
  danyQuestState: number; // >= 4 means night photoshoot won
  danyPhotoshootDay: number;
  currentDay: number;
  currentPhase: string; // "mañana" | "tarde" | "noche"
  danyOutOfTownState: number; // 0=not unlocked, 1=whatsapp sent, 2=accepted/active, 3=completed
}

export function shouldUnlockDanyTripWhatsApp(input: DanyTripInput): boolean {
  if (input.danyQuestState < 4) return false;
  if (input.danyPhotoshootDay <= 0) return false;
  if (input.danyOutOfTownState >= 1) return false;
  return input.currentDay >= input.danyPhotoshootDay + 2;
}

export function isDanyWaitingAtGianHouse(input: DanyTripInput): boolean {
  if (input.danyOutOfTownState !== 2 && input.danyOutOfTownState !== 1) return false;
  return input.currentPhase === "mañana";
}

// ==========================================
// MAYOR OF CARLOS PAZ (INTENDENTE DE FACTO)
// ==========================================

export const MAYOR_DISCOUNT_RATE = 0.4; // 40% off store & shuttle
export const MAYOR_DAILY_TAX_REWARD = 120;
export const MAYOR_BONUS_MAX_HP = 40;
export const MAYOR_DAMAGE_MULTIPLIER = 1.25;
export const MAYOR_VIP_PAYOUT_BONUS = 1.15;

export function getMayorDiscountedPrice(baseCost: number, isMayor: boolean): number {
  const safeBase = Math.max(0, Math.round(baseCost));
  if (!isMayor) return safeBase;
  return Math.max(1, Math.round(safeBase * (1 - MAYOR_DISCOUNT_RATE)));
}

export function canClaimMayorDailyTax(isMayor: boolean, lastTaxDay: number, currentDay: number): boolean {
  if (!isMayor) return false;
  return currentDay > (lastTaxDay || 0);
}

// ==========================================
// ELON MUSK, CÓRDOBA & AEROSPACE ROCKET
// ==========================================

export type RocketPartId = "gyro_esteban" | "injector_cba" | "core_abuela";

export const ALL_ROCKET_PARTS: RocketPartId[] = [
  "gyro_esteban",
  "injector_cba",
  "core_abuela",
];

export interface ElonTriggerInput {
  nicoMissionCompleted: boolean;
  gianMissionCompleted: boolean;
  elonIntroSeen: boolean;
}

export function shouldTriggerElonArrival(input: ElonTriggerInput): boolean {
  return input.nicoMissionCompleted && input.gianMissionCompleted && !input.elonIntroSeen;
}

export function getRocketProgress(collectedParts: string[]): {
  collected: RocketPartId[];
  missing: RocketPartId[];
  count: number;
  total: number;
  readyToLaunch: boolean;
} {
  const unique = ALL_ROCKET_PARTS.filter((p) => collectedParts.includes(p));
  const missing = ALL_ROCKET_PARTS.filter((p) => !unique.includes(p));
  return {
    collected: unique,
    missing,
    count: unique.length,
    total: ALL_ROCKET_PARTS.length,
    readyToLaunch: missing.length === 0,
  };
}

export function getIntercityTravelCost(opts: {
  rocketUnlocked: boolean;
  isMayor: boolean;
  baseCost?: number;
}): number {
  if (opts.rocketUnlocked) return 0; // Free rocket travel anywhere!
  const base = opts.baseCost ?? 25;
  return getMayorDiscountedPrice(base, opts.isMayor);
}

// ==========================================
// PRESIDENTE MILEI — CASA ROSADA PROTOCOL GATE
// ==========================================

export interface MileiEligibilityInput {
  rocketUnlocked: boolean;
  hasWonFutsalCup: boolean;
  isMayorOfCarlosPaz: boolean;
}

export interface MileiEligibilityResult {
  canMeetMilei: boolean;
  hasRocket: boolean;
  hasSportsMerit: boolean;
  isPublicOfficial: boolean;
  missingReasons: string[];
}

export function checkMileiEligibility(input: MileiEligibilityInput): MileiEligibilityResult {
  const missingReasons: string[] = [];
  if (!input.rocketUnlocked) {
    missingReasons.push("Terminar y despegar el prototipo aeroespacial con Elon Musk en Córdoba.");
  }
  if (!input.hasWonFutsalCup) {
    missingReasons.push("Mérito Deportivo: Ganar la Copa Carlos Paz de Futsal con Emmy.");
  }
  if (!input.isMayorOfCarlosPaz) {
    missingReasons.push("Funcionario Público: Vencer la Batalla Royale contra la Muni y ser Intendente de Carlos Paz.");
  }
  return {
    canMeetMilei: input.rocketUnlocked && input.hasWonFutsalCup && input.isMayorOfCarlosPaz,
    hasRocket: input.rocketUnlocked,
    hasSportsMerit: input.hasWonFutsalCup,
    isPublicOfficial: input.isMayorOfCarlosPaz,
    missingReasons,
  };
}
