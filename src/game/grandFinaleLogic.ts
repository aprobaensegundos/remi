/**
 * Pure domain logic for:
 * - Universal WhatsApp contact sorting (newest / unread message bubbles to TOP for ALL contacts)
 * - Grand Finale Armored Knight 3-phase progression & Dual Romantic Ending resolver
 * - Futsal CPU anti-goal-mouth-bunching spacing
 */

export interface SortableContact {
  id: string;
  unread?: boolean;
  lastActivityAt?: number;
  baseOrder?: number;
}

export function sortWhatsAppContacts<T extends SortableContact>(contacts: T[]): T[] {
  return [...contacts].sort((a, b) => {
    const aUnread = a.unread ? 1 : 0;
    const bUnread = b.unread ? 1 : 0;
    if (aUnread !== bUnread) return bUnread - aUnread;

    const aTime = a.lastActivityAt || 0;
    const bTime = b.lastActivityAt || 0;
    if (aTime !== bTime) return bTime - aTime;

    return (a.baseOrder ?? 999) - (b.baseOrder ?? 999);
  });
}

export interface FinaleEndingInput {
  danyRomanceCompleted: boolean;
  charmedGirlsCount: number;
}

export interface FinaleEndingResult {
  branch: "dany_couple" | "girls_crowd";
  headline: string;
  subline: string;
}

export function resolveGrandFinaleEnding(input: FinaleEndingInput): FinaleEndingResult {
  if (input.danyRomanceCompleted) {
    return {
      branch: "dany_couple",
      headline: "❤️ RAMI & DANY · LA PAREJA LEYENDA DE CARLOS PAZ",
      subline:
        "Dany cruza todo el Salón Blanco, te abraza fuerte y te besa frente a todos tus amigos y Milei. Se ven invencibles juntos."
    };
  }
  return {
    branch: "girls_crowd",
    headline: "🔥 RAMI EL CARISMÁTICO · RODEADO DE TODA LA HINCHADA",
    subline:
      input.charmedGirlsCount > 0
        ? `Terminás la ceremonia rodeado de las ${input.charmedGirlsCount} chicas que te chamuyaste, selfies y aplausos de todos tus amigos.`
        : "Terminás la ceremonia rodeado de chicas pidiéndote fotos y todos tus amigos levantándote en andas."
  };
}

export interface FinalBossStageConfig {
  stage: 1 | 2 | 3;
  title: string;
  bossSpeed: number;
  summonTypes: string[];
  hasHazardRings: boolean;
  dropsLegendaryWeapon: boolean;
  medkitIntervalMs: number;
}

export function getFinalBossStageConfig(stage: 1 | 2 | 3): FinalBossStageConfig {
  if (stage === 1) {
    return {
      stage: 1,
      title: "ETAPA 1/3 · SOMBRAS DE LA COMODIDAD",
      bossSpeed: 2.35,
      summonTypes: ["sombra_rutina", "centinela_sillon"],
      hasHazardRings: false,
      dropsLegendaryWeapon: false,
      medkitIntervalMs: 11000
    };
  }
  if (stage === 2) {
    return {
      stage: 2,
      title: "ETAPA 2/3 · TORBELLINO DE DUDAS",
      bossSpeed: 2.8,
      summonTypes: ["cuervo_cucu", "eco_excusa"],
      hasHazardRings: true,
      dropsLegendaryWeapon: true,
      medkitIntervalMs: 10000
    };
  }
  return {
    stage: 3,
    title: "ETAPA 3/3 · JUICIO FINAL DEL CUCÚ",
    bossSpeed: 3.35,
    summonTypes: ["cuervo_cucu", "sombra_rutina", "centinela_sillon"],
    hasHazardRings: true,
    dropsLegendaryWeapon: false,
    medkitIntervalMs: 9000
  };
}

export interface FutsalDefenderPos {
  id: number;
  x: number;
  y: number;
}

/**
 * Ensures CPU outfield defenders never crowd together in front of their own goalmouth
 * (x > 525, y in [150, 300]). At most 1 defender anchors deep; the rest hold wider/higher zones
 * with a minimum separation distance.
 */
export function spreadFutsalDefenders(
  defenders: FutsalDefenderPos[],
  goalX = 630,
  goalY = 225,
  minSep = 54
): FutsalDefenderPos[] {
  const out = defenders.map((d) => ({ ...d }));

  // 1. Keep at most 1 outfielder inside the deep goalmouth danger box (x > 522 && |y - 225| < 78)
  const inBox = out
    .filter((d) => d.x > 522 && Math.abs(d.y - goalY) < 78)
    .sort((a, b) => Math.hypot(a.x - goalX, a.y - goalY) - Math.hypot(b.x - goalX, b.y - goalY));

  for (let i = 1; i < inBox.length; i++) {
    inBox[i].x = Math.min(inBox[i].x, 502 - i * 16);
    inBox[i].y = inBox[i].y < goalY ? Math.min(inBox[i].y, 138) : Math.max(inBox[i].y, 312);
  }

  // 2. Mutual repulsion pass so two defenders never stack on top of each other
  for (let i = 0; i < out.length; i++) {
    for (let j = i + 1; j < out.length; j++) {
      const dx = out[j].x - out[i].x;
      const dy = out[j].y - out[i].y;
      const dist = Math.hypot(dx, dy);
      if (dist < minSep) {
        const nx = dist > 0.01 ? dx / dist : 0;
        const ny = dist > 0.01 ? dy / dist : (j % 2 === 0 ? 1 : -1);
        const push = (minSep - dist) * 0.55;
        out[i].x = Math.max(150, Math.min(548, out[i].x - nx * push));
        out[i].y = Math.max(58, Math.min(392, out[i].y - ny * push));
        out[j].x = Math.max(150, Math.min(548, out[j].x + nx * push));
        out[j].y = Math.max(58, Math.min(392, out[j].y + ny * push));
      }
    }
  }
  return out;
}
