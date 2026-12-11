/**
 * Pure logic for WhatsApp Character Favor Quests & daily economy anti-exploit caps.
 * Characters message Rami asking for hilarious favors; accepting updates their
 * in-person dialogue and awards balanced one-time Ortizas upon completion.
 */

export type FavorId = "favor_gian_speed" | "favor_nico_plaza" | "favor_paco_milanese";

export type FavorStatus = "locked" | "offered" | "accepted" | "completed";

export interface FavorDefinition {
  id: FavorId;
  senderName: string;
  senderAvatar: string;
  chatId: string;
  rewardOrtizas: number;
  summary: string;
}

export const NPC_FAVORS: Record<FavorId, FavorDefinition> = {
  favor_gian_speed: {
    id: "favor_gian_speed",
    senderName: "Gian 🎬",
    senderAvatar: "🎬",
    chatId: "favor_gian_speed",
    rewardOrtizas: 30,
    summary: "Llevarle un Speed helado (o rescatarlo despierto) a la Casa de Gian"
  },
  favor_nico_plaza: {
    id: "favor_nico_plaza",
    senderName: "Nico 💻",
    senderAvatar: "💻",
    chatId: "favor_nico_plaza",
    rewardOrtizas: 35,
    summary: "Bajar 3 zombies en la Plaza del Cucú y pasarle el reporte a Nico"
  },
  favor_paco_milanese: {
    id: "favor_paco_milanese",
    senderName: "Paco Bichordo 🏍️",
    senderAvatar: "🏍️",
    chatId: "favor_paco_milanese",
    rewardOrtizas: 30,
    summary: "Conseguirle un Sánguche de Milanesa de Firenze a Paco en la cuadra"
  }
};

export interface EconomyCapsState {
  day: number;
  ciberEarnedToday: number;
  emmyTrainingWinsToday: number;
  pacoRematchLastDay: number;
  miguelBountyLastDay: number;
}

export const MAX_CIBER_ORTIZAS_PER_DAY = 40;
export const MAX_EMMY_TRAINING_WINS_PER_DAY = 2;

export function claimCiberPayout(
  caps: EconomyCapsState,
  requested: number
): { granted: number; capped: boolean; nextCaps: EconomyCapsState } {
  const safeReq = Math.max(0, Math.floor(requested || 0));
  const remaining = Math.max(0, MAX_CIBER_ORTIZAS_PER_DAY - (caps.ciberEarnedToday || 0));
  const granted = Math.min(safeReq, remaining);
  return {
    granted,
    capped: granted < safeReq,
    nextCaps: {
      ...caps,
      ciberEarnedToday: (caps.ciberEarnedToday || 0) + granted
    }
  };
}

export function canClaimDailyPacoRematch(caps: EconomyCapsState, currentDay: number): boolean {
  return (caps.pacoRematchLastDay || 0) < currentDay;
}
