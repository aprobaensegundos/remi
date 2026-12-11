/**
 * Pure VIP Reputation & Charisma Rank system for Carlos Paz RPG.
 * Gives real, tangible gameplay rewards for building romantic/VIP reputation
 * with Dany and the girls of Carlos Paz (Firenze discounts, combat crit chance,
 * bonus Max HP, and dynamic NPC respect).
 */

export interface VipRankSpec {
  level: number;
  title: string;
  badge: string;
  minScore: number;
  firenzeDiscount: number; // e.g., 0.15 = 15% off
  combatCritChance: number; // e.g., 0.12 = 12% chance of 1.5x crit
  bonusMaxHp: number;
  perkSummary: string;
}

export const VIP_RANKS: VipRankSpec[] = [
  {
    level: 0,
    title: "Fantasma del Barrio",
    badge: "👻",
    minScore: 0,
    firenzeDiscount: 0,
    combatCritChance: 0,
    bonusMaxHp: 0,
    perkSummary: "Sin beneficios VIP todavía. Encará chicas o avanzá con Dany."
  },
  {
    level: 1,
    title: "Chamuyero de Costanera",
    badge: "😎",
    minScore: 2,
    firenzeDiscount: 0.15,
    combatCritChance: 0.08,
    bonusMaxHp: 0,
    perkSummary: "-15% en Sánguches de Firenze · +8% Crítico de Facha en combate"
  },
  {
    level: 2,
    title: "Galán del Cucú",
    badge: "🔥",
    minScore: 4,
    firenzeDiscount: 0.2,
    combatCritChance: 0.14,
    bonusMaxHp: 10,
    perkSummary: "-20% en Firenze · +14% Crítico de Facha (x1.5) · +10 HP Máx"
  },
  {
    level: 3,
    title: "Leyenda VIP de las Sierras",
    badge: "👑",
    minScore: 7,
    firenzeDiscount: 0.25,
    combatCritChance: 0.2,
    bonusMaxHp: 20,
    perkSummary: "-25% en Firenze · +20% Crítico de Facha (x1.5) · +20 HP Máx · Trato VIP"
  }
];

export interface VipReputationInput {
  charmedGirlsCount: number;
  danyRomanceCompleted: boolean;
  fachaLevel: number;
}

export function computeVipReputationScore(input: VipReputationInput): number {
  const girls = Math.max(0, Math.floor(input.charmedGirlsCount || 0));
  const facha = Math.max(0, Math.floor(input.fachaLevel || 0));
  const danyBonus = input.danyRomanceCompleted ? 3 : 0;
  return girls + facha + danyBonus;
}

export function getVipRank(input: VipReputationInput): VipRankSpec & { score: number; nextMinScore: number | null } {
  const score = computeVipReputationScore(input);
  let active = VIP_RANKS[0];
  for (const tier of VIP_RANKS) {
    if (score >= tier.minScore) active = tier;
  }
  const next = VIP_RANKS.find((t) => t.level === active.level + 1) || null;
  return {
    ...active,
    score,
    nextMinScore: next ? next.minScore : null
  };
}

export function applyVipFirenzePrice(basePrice: number, discount: number): number {
  const safe = Math.max(1, Math.round(basePrice || 1));
  const clamped = Math.max(0, Math.min(0.4, discount || 0));
  return Math.max(1, Math.round(safe * (1 - clamped)));
}
