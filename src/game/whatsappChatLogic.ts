import { GirlChatChoice, GirlChatDefinition, GirlChatNode } from "../data/girlChats";

export const GHOSTED_NODE_ID = "__ghosted__";

export interface EffectiveChoice extends GirlChatChoice {
  displayLabel: string;
  isTrap?: boolean;
}

const CLOSING_TRAPS: { label: string; ramiText: string }[] = [
  {
    label: "Igual decime ya si te gusto en serio o si solo estás aburrida, así no pierdo tiempo.",
    ramiText: "Igual decime ya si te gusto en serio o si solo estás aburrida, así no pierdo tiempo."
  },
  {
    label: "Sí re lindo, igual te aviso que suelo ser medio colgado y capaz te confirmo sobre la hora.",
    ramiText: "Sí re lindo, igual te aviso que suelo colgar y capaz te confirmo sobre la hora."
  },
  {
    label: "Dale buenísimo, cualquier cosa si no te pinta hoy lo dejamos para cuando vos puedas, sin presión.",
    ramiText: "Dale buenísimo, cualquier cosa si no te pinta hoy lo dejamos para cuando vos puedas, no pasa nada."
  },
  {
    label: "Obvio que va a salir bien, la verdad que casi nunca nadie me dice que no cuando invito.",
    ramiText: "Obvio que va a salir bien, la verdad casi nunca nadie me dice que no cuando armo un plan."
  },
  {
    label: "Qué bueno que me escribas, ya estaba pensando que no me ibas a contestar más hoy.",
    ramiText: "Qué bueno que me escribas, ya estaba pensando que me ibas a clavar el visto hoy."
  },
  {
    label: "Me copa, aunque primero prefiero que hablemos unos días más por acá para conocernos mejor.",
    ramiText: "Me copa la idea, aunque prefiero charlar unos días más por acá antes de vernos."
  }
];

const RECOVERY_TRAPS: { label: string; ramiText: string }[] = [
  {
    label: "Bueno che tampoco era para tomárselo tan a pecho, era un comentario tranqui.",
    ramiText: "Bueno che tampoco era para tomárselo tan a pecho, era un comentario tranqui nomás."
  },
  {
    label: "Perdón si te molestó, decime qué querés que te diga así nos llevamos bien.",
    ramiText: "Perdón si te cayó mal, decime cómo preferís que te hable así nos llevamos bien."
  },
  {
    label: "Jaja igual vos sos medio difícil de leer, nunca sé cuándo hablás en serio.",
    ramiText: "Jaja igual sos medio difícil de leer, nunca sé cuándo hablás en serio y cuándo no."
  },
  {
    label: "Tranqui, si hoy estás cruzada hablamos otro día cuando tengas mejor onda.",
    ramiText: "Tranqui, si hoy estás medio cruzada hablamos otro día cuando tengas mejor onda."
  }
];

const GHOSTED_RESPONSES: string[][] = [
  [
    "Mmm no, la verdad ese mensaje me bajó un poco la onda 😅",
    "Mejor lo dejamos acá por ahora, hablamos en otro momento. *Visto ✓✓*"
  ],
  [
    "Uf, venías tan bien y justo tiraste esa... me enfriaste todo el clima 🥶",
    "Me voy a hacer unas cosas, probá escribirme en otro horario. *Últ. vez hoy*"
  ],
  [
    "Mmm cero lectura de la vibra, Ramiro... no estábamos en la misma sintonía 🙄",
    "Por hoy paso. Cuando leas mejor el momento volvemos a hablar."
  ],
  [
    "Jaja nope, ahí patinaste mal. Qué lástima porque pintaba re bien 😂🚪",
    "Escribime recién más tarde o mañana si volvés más afilado."
  ]
];

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Strips leading giveaway emojis and decorative outer quotes so the player
 * actually has to read the response instead of tapping 🔥 / 😈 blindly.
 */
export function stripGiveawayFormatting(rawLabel: string): string {
  // Remove leading emoji/symbol clusters + whitespace
  let cleaned = rawLabel
    .replace(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D\s]+/gu, "")
    .trim();
  // Remove wrapping single quotes if present
  if (cleaned.startsWith("'") && cleaned.endsWith("'") && cleaned.length > 2) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned || rawLabel.trim();
}

export function isSlipNode(nodeId: string): boolean {
  return (
    nodeId.startsWith("roast_") ||
    nodeId.includes("guarded") ||
    nodeId.includes("flat") ||
    nodeId.includes("test") ||
    nodeId.includes("mid") ||
    nodeId.includes("soft") ||
    nodeId.includes("tease")
  );
}

export function isBadOutcomeNode(nodeId: string): boolean {
  return (
    nodeId === GHOSTED_NODE_ID ||
    isSlipNode(nodeId) ||
    nodeId.includes("lukewarm") ||
    nodeId.includes("cold") ||
    nodeId.includes("cool") ||
    nodeId.includes("calm")
  );
}

export function buildGhostedNode(girlId: string, attempt: number): GirlChatNode {
  const idx = hashString(`${girlId}:ghost:${attempt}`) % GHOSTED_RESPONSES.length;
  return {
    incoming: GHOSTED_RESPONSES[idx],
    rewardOrtizas: 0,
    statusAfter: "👀 Te clavó el visto"
  };
}

/**
 * Returns normalized choices for a node, ensuring every non-story flirty/VIP
 * turn has at least one genuine trap option and never puts the winning choice
 * predictably in slot 0.
 */
export function getEffectiveNodeChoices(
  girl: GirlChatDefinition,
  nodeId: string,
  attempt: number = 0
): EffectiveChoice[] {
  const node = girl.nodes[nodeId];
  if (!node || !node.choices || node.choices.length === 0) return [];

  // Story quest invite (Dany road-trip) stays welcoming without fail traps
  if (girl.id === "girl_dany_trip") {
    return node.choices.map((c) => ({
      ...c,
      displayLabel: stripGiveawayFormatting(c.label),
      isTrap: false
    }));
  }

  const baseChoices: EffectiveChoice[] = node.choices.map((c) => ({
    ...c,
    displayLabel: stripGiveawayFormatting(c.label),
    isTrap: isBadOutcomeNode(c.nextNode)
  }));

  // Ensure every node has at least one real trap/bad option so blind clicking can fail!
  const hasTrap = baseChoices.some((c) => c.isTrap);
  if (!hasTrap) {
    const pool = isSlipNode(nodeId) ? RECOVERY_TRAPS : CLOSING_TRAPS;
    const trapIdx = hashString(`${girl.id}:${nodeId}:trap:${attempt}`) % pool.length;
    const picked = pool[trapIdx];
    baseChoices.push({
      label: picked.label,
      ramiText: picked.ramiText,
      nextNode: GHOSTED_NODE_ID,
      displayLabel: picked.label,
      isTrap: true
    });
  }

  // Deterministic Fisher-Yates shuffle based on girlId + nodeId + attempt
  const shuffled = [...baseChoices];
  let seed = hashString(`${girl.id}:${nodeId}:order:${attempt}`);
  for (let i = shuffled.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  // Anti-top-spam safeguard: on closing or recovery turns (or half of start turns),
  // place a trap in slot 0 when all non-traps would otherwise allow blind top-button mashing!
  const trapIndex = shuffled.findIndex((c) => c.isTrap);
  const shouldGuardTopSlot =
    nodeId !== "start" || hashString(`${girl.id}:guard:${attempt}`) % 3 !== 0;

  if (shouldGuardTopSlot && trapIndex > 0 && !shuffled[0].isTrap) {
    const tmp = shuffled[0];
    shuffled[0] = shuffled[trapIndex];
    shuffled[trapIndex] = tmp;
  }

  return shuffled;
}

/**
 * Computes final Ortizas payout factoring in whether Rami slipped earlier in the chat.
 * Clean read = 100%, 1 slip + recovery = 60% (min 4), ghosted = 0.
 */
export function computeChatReward(baseReward: number, mistakesCount: number, isGhosted: boolean): number {
  if (isGhosted || baseReward <= 0) return 0;
  if (mistakesCount <= 0) return baseReward;
  return Math.max(4, Math.round(baseReward * 0.6));
}

/**
 * Failed/ghosted chats cannot be instantly spammed — Rami must wait for the
 * next time phase or next day to try chatting her up again.
 */
export function canRetryGhostedChat(
  failedDay: number | undefined,
  failedPhase: string | undefined,
  currentDay: number,
  currentPhase: string
): boolean {
  if (failedDay === undefined || !failedPhase) return true;
  if (currentDay > failedDay) return true;
  return currentPhase !== failedPhase;
}
