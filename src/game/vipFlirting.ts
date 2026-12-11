/**
 * Psychology-grounded flirting evaluation engine for VIP women in Carlos Paz RPG.
 *
 * Grounded in:
 * - Jeffrey Hall's Flirting Styles Inventory (Sincere, Playful, Physical, Polite, Traditional)
 * - John Gottman's "Bids for Connection" (Turning Toward vs. Turning Away / Against)
 * - Attraction Calibration (graduated escalation, reading subtext, avoiding supplication or reactance)
 */

export type FlirtingStyle = "sincere" | "playful" | "physical";

export type VipOutcomeTier = "jackpot" | "good" | "neutral" | "loss";

export interface VipChoiceImpact {
  /** Comfort, authenticity, and turning toward her bid (-3 to +3) */
  rapportDelta: number;
  /** Romantic/playful spark, polarity, calibrated boldness (-3 to +3) */
  tensionDelta: number;
  /** Social misstep / over-eagerness / arrogance / ignoring her cue (0 to 2) */
  misstepDelta?: number;
}

export interface VipConversationState {
  vipId: string;
  preferredStyle: FlirtingStyle;
  rapport: number;
  tension: number;
  missteps: number;
  turns: number;
}

export interface VipOutcomeResult {
  tier: VipOutcomeTier;
  ortizasDelta: number;
  score: number;
  summary: string;
}

export function createVipConversationState(
  vipId: string,
  preferredStyle: FlirtingStyle
): VipConversationState {
  return {
    vipId,
    preferredStyle,
    rapport: 0,
    tension: 0,
    missteps: 0,
    turns: 0
  };
}

export function applyVipChoice(
  state: VipConversationState,
  impact: VipChoiceImpact
): VipConversationState {
  return {
    ...state,
    rapport: state.rapport + impact.rapportDelta,
    tension: state.tension + impact.tensionDelta,
    missteps: state.missteps + (impact.misstepDelta ?? 0),
    turns: state.turns + 1
  };
}

/**
 * Evaluates a finished VIP conversation based on balanced rapport + tension
 * and low social missteps. Pure flattery (high rapport, zero tension) yields
 * a polite neutral/friendzone or modest reward; premature aggression (tension
 * without rapport + missteps) triggers reactance and a loss.
 */
export function evaluateVipOutcome(
  state: VipConversationState,
  rewardScale: { jackpot: number; good: number; loss: number } = {
    jackpot: 55,
    good: 22,
    loss: -18
  },
  fachaLevel = 0
): VipOutcomeResult {
  const { rapport, tension, missteps } = state;
  const effectiveMissteps = fachaLevel >= 3 ? Math.max(0, missteps - 1) : missteps;
  const fachaMult = 1 + Math.max(0, Math.min(3, fachaLevel)) * 0.15;
  const totalScore = rapport * 1.15 + tension * 1.25 - effectiveMissteps * 2.35;

  // Reactance / awkward social failure
  if (effectiveMissteps >= 3 || totalScore <= -1.5 || (tension <= -2 && rapport <= 0)) {
    return {
      tier: "loss",
      ortizasDelta: -Math.abs(rewardScale.loss),
      score: Math.round(totalScore * 10) / 10,
      summary: "Descalibración social: perdió interés y te costó caro."
    };
  }

  // Jackpot requires BOTH genuine rapport AND romantic tension, with strong calibration
  if (rapport >= 5 && tension >= 4 && effectiveMissteps <= 1 && totalScore >= 10.2) {
    return {
      tier: "jackpot",
      ortizasDelta: Math.round(Math.abs(rewardScale.jackpot) * fachaMult),
      score: Math.round(totalScore * 10) / 10,
      summary: "Gran química calibrada: conexión real y tensión justa."
    };
  }

  // Good connection: solid warmth + calibrated spark (cannot be farmed by random safe picks)
  if (totalScore >= 5.2 && rapport >= 3 && tension >= 2 && effectiveMissteps <= 1) {
    return {
      tier: "good",
      ortizasDelta: Math.round(Math.abs(rewardScale.good) * fachaMult),
      score: Math.round(totalScore * 10) / 10,
      summary: "Buena charla y onda genuina, aunque faltó un paso más para deslumbrarla."
    };
  }

  // Polite / neutral friendzone
  return {
    tier: "neutral",
    ortizasDelta: 0,
    score: Math.round(totalScore * 10) / 10,
    summary: "Charla correcta pero tibia: quedó en buena onda sin chispa."
  };
}

/**
 * Computes mid-conversation emotional mood so later turns can branch dynamically.
 */
export function getVipMoodBand(
  state: VipConversationState
): "intrigued" | "warm" | "guarded" | "cold" {
  if (state.missteps >= 2 || state.rapport + state.tension <= -2) {
    return "cold";
  }
  if (state.rapport >= 2 && state.tension >= 2 && state.missteps === 0) {
    return "intrigued";
  }
  if (state.rapport >= 1 && state.tension >= 0) {
    return "warm";
  }
  return "guarded";
}

/**
 * Anti-A-spam choice ordering: shuffles choices while ensuring the strongest choice
 * is NOT repeatedly placed in slot 0 ("A)") so blindly spamming A cannot win VIPs.
 */
export function orderVipChoicesAntiSpam<T extends { impact: VipChoiceImpact }>(
  choices: T[],
  turnIndex: number,
  lastBestSlot: number | null,
  rng: () => number = Math.random
): { ordered: T[]; bestSlot: number } {
  const arr = choices.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }

  const scoreOf = (c: T) =>
    c.impact.rapportDelta * 1.15 +
    c.impact.tensionDelta * 1.25 -
    (c.impact.misstepDelta ?? 0) * 2.35;

  let bestIdx = 0;
  let bestVal = -Infinity;
  arr.forEach((c, i) => {
    const s = scoreOf(c);
    if (s > bestVal) {
      bestVal = s;
      bestIdx = i;
    }
  });

  // Never allow best option in slot 0 on turns 0, 1, 2 (or twice in a row in any slot)
  const forbiddenSlot0 = arr.length >= 3 && turnIndex % 3 !== 2;
  if ((forbiddenSlot0 && bestIdx === 0) || (lastBestSlot !== null && bestIdx === lastBestSlot && arr.length > 1)) {
    const candidateSlots = arr
      .map((_, i) => i)
      .filter((i) => i !== bestIdx && (!forbiddenSlot0 || i !== 0) && i !== lastBestSlot);
    const swapTarget =
      candidateSlots.length > 0
        ? candidateSlots[Math.floor(rng() * candidateSlots.length)]
        : arr.length - 1;
    const tmp = arr[bestIdx];
    arr[bestIdx] = arr[swapTarget];
    arr[swapTarget] = tmp;
    bestIdx = swapTarget;
  }

  return { ordered: arr, bestSlot: bestIdx };
}

export type TimePhase = "mañana" | "tarde" | "noche";

export interface ScheduledVipNpc {
  id: string;
  sprite: string;
  name: string;
  mapId: 3 | 4 | 8;
  x: number;
  y: number;
  phase: TimePhase;
  style: FlirtingStyle;
  zoneLabel: string;
}

export const VIP_TIME_ROSTER: ScheduledVipNpc[] = [
  // Costanera (map3)
  { id: "vip_sofi_fit", sprite: "vip_sofi_fit", name: "Sofi (Runner Costanera)", mapId: 3, x: 10, y: 3, phase: "mañana", style: "physical", zoneLabel: "Costanera" },
  { id: "vip_valen", sprite: "vip_valen", name: "Valentina (Costanera)", mapId: 3, x: 10, y: 3, phase: "tarde", style: "sincere", zoneLabel: "Costanera" },
  { id: "vip_lola_dj", sprite: "vip_lola_dj", name: "Lola DJ (Sunset Lago)", mapId: 3, x: 10, y: 3, phase: "noche", style: "playful", zoneLabel: "Costanera" },
  // Peatonal (map4)
  { id: "vip_cami_cafe", sprite: "vip_cami_cafe", name: "Camila (Café Especial)", mapId: 4, x: 9, y: 6, phase: "mañana", style: "sincere", zoneLabel: "Peatonal" },
  { id: "vip_cata", sprite: "vip_cata", name: "Catalina (ShowBeach VIP)", mapId: 4, x: 9, y: 6, phase: "tarde", style: "playful", zoneLabel: "Peatonal" },
  { id: "vip_martu_vip", sprite: "vip_martu_vip", name: "Martina (Noche Peatonal)", mapId: 4, x: 9, y: 6, phase: "noche", style: "physical", zoneLabel: "Peatonal" },
  // Calle Arístides (map8)
  { id: "vip_juli_art", sprite: "vip_juli_art", name: "Juli (Atelier Arístides)", mapId: 8, x: 3, y: 8, phase: "mañana", style: "sincere", zoneLabel: "Arístides" },
  { id: "vip_clara_wine", sprite: "vip_clara_wine", name: "Clara (Vinoteca Boutique)", mapId: 8, x: 3, y: 8, phase: "tarde", style: "playful", zoneLabel: "Arístides" },
  { id: "vip_agustina", sprite: "vip_agustina", name: "Agustina (Bar Arístides)", mapId: 8, x: 3, y: 8, phase: "noche", style: "physical", zoneLabel: "Arístides" }
];

export function getActiveVipsForPhase(phase: TimePhase): ScheduledVipNpc[] {
  return VIP_TIME_ROSTER.filter((v) => v.phase === phase);
}

