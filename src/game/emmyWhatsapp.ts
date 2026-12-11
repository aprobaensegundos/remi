/**
 * Pure logic for Emmy's bizarre WhatsApp scams, live standings formatter,
 * and match schedule notifications in Carlos Paz RPG.
 */

export interface EmmyScamOffer {
  id: string;
  pitch: string;
  cost: number;
  payReply: string;
  roastReply: string;
  haggleReply: string;
  haggleCost: number;
}

export const EMMY_SCAM_OFFERS: EmmyScamOffer[] = [
  {
    id: "bidon_bendito",
    pitch: "Che Rami, transferime 18 Ortizas YA que el cura me vende un bidón de agua bendita para echarle a los botines. Si no aportás hoy vas al banco por rata.",
    cost: 18,
    payReply: "Sos un crack hermano, ya mismo paso por el kiosco... digo, por la parroquia. Esta noche mojás seguro 💸⚽",
    roastReply: "¿¿Agua bendita en un bidón de Prity me decís?? Qué irrespetuoso saliste culiau, igual te quiero de titular porque el 9 se desgarró comiendo criollos.",
    haggleReply: "Uhh qué contador de la AFIP te pusiste... bueno tirame 9 Ortizas para el hielo y hacemos de cuenta que nadie vio nada.",
    haggleCost: 9
  },
  {
    id: "conos_invisibles",
    pitch: "URGENTE PLANTEL: me cobraron 22 Ortizas por un set de conos tácticos 'invisibles' de última generación. Pone la tuya que vos cobrás en dólares dando física.",
    cost: 22,
    payReply: "Espectacular, ahí quedaron pagados los conos invisibles (por eso no los vas a ver en la cancha, no flashes estafa eh).",
    roastReply: "Jajaja dejá de bardearme el presupuesto técnico, atrevido! El día que ganemos la Copa me vas a pedir perdón de rodillas.",
    haggleReply: "Bueno che no te pongas gorra... con 10 Ortizas cubro la seña de los conos y dos facturas de grasa.",
    haggleCost: 10
  },
  {
    id: "impuesto_lateral",
    pitch: "Ramiro pasame 16 Ortizas toque que la liga inventó el 'Impuesto al Lateral Mal Sacado' y vos pisaste la línea el otro día.",
    cost: 16,
    payReply: "Impecable, ya le giré al tesorero (mi primo el Gordo). Quedaste habilitado para tirar caños.",
    roastReply: "¡Cómo me vas a decir chanta en mi propia cara virtual! Tenés suerte de que le pegás bien de puntín sino te mandaba a la reserva.",
    haggleReply: "Qué regateador infernal... dame 8 Ortizas y arreglamos con un chori para el línea.",
    haggleCost: 8
  },
  {
    id: "campera_termica",
    pitch: "Eu fenómeno, necesito 20 Ortizas para bordar el escudo del equipo en mi campera nueva de DT. Si el DT tiene facha, el equipo intimida.",
    cost: 20,
    payReply: "Así me gusta, invirtiendo en la imagen institucional del club. Después te dejo probártela 10 segundos.",
    roastReply: "Jaja me mandaste a laburar de en serio... sos un descanso andante Rami, venite igual a la cancha a la noche.",
    haggleReply: "Ok ok, 10 Ortizas para el hilo dorado y te pongo de capitán moral.",
    haggleCost: 10
  },
  {
    id: "fernet_charla_tecnica",
    pitch: "Rami tirame 15 Ortizas que estoy armando la charla técnica táctica con pizarra... y sin un Fernet Branca no me baja el esquema 1-2-1.",
    cost: 15,
    payReply: "¡Esa es la mentalidad campeona! A la noche te dibujo una jugada que ni Guardiola entiende.",
    roastReply: "Me dijiste borracho con elegancia, te la dejo pasar porque metés goles culiau.",
    haggleReply: "Dale 7 Ortizas para la Coca al menos, ratón aeroespacial.",
    haggleCost: 7
  }
];

export function pickEmmyScamForDay(day: number): EmmyScamOffer {
  const safeDay = Math.max(1, Math.floor(day || 1));
  return EMMY_SCAM_OFFERS[(safeDay - 1) % EMMY_SCAM_OFFERS.length];
}

export interface EmmyStandingsRow {
  id: string;
  name: string;
  pts: number;
  gf: number;
  ga: number;
  pj: number;
}

export interface EmmyTourneySnapshot {
  phase?: string;
  matchday?: number;
  nextMatchDay?: number;
  standings?: EmmyStandingsRow[];
  nextRivalName?: string;
  roundName?: string;
}

export function formatEmmyTableMessage(
  snapshot: EmmyTourneySnapshot | null | undefined,
  currentDay: number,
  currentPhase: string
): string {
  if (!snapshot) {
    return "Todavía ni arrancaste la Copa Carlos Paz, fantasma. Caé de NOCHE a la cancha del Puente Sur y empezamos a hacer historia (y recaudar).";
  }
  if (snapshot.phase === "champion") {
    return "🏆 ¡YA SOMOS CAMPEONES DE LA COPA CARLOS PAZ, PAPÁ! Quedamos primeros en la gloria eterna. Igual si querés jugar otra copa a la noche avisame.";
  }
  const rows = Array.isArray(snapshot.standings) ? snapshot.standings : [];
  const topLines = rows
    .slice(0, 4)
    .map((r, idx) => `${idx + 1}. ${r.name}: ${r.pts} pts (DG ${r.gf - r.ga >= 0 ? "+" : ""}${r.gf - r.ga})`)
    .join("\n");

  const nextDay = snapshot.nextMatchDay || currentDay;
  const whenTxt =
    currentDay < nextDay
      ? `Próximo partido: Noche del Día ${nextDay} vs ${snapshot.nextRivalName || "el rival"}.`
      : currentPhase === "noche"
        ? `¡SE JUEGA ESTA NOCHE vs ${snapshot.nextRivalName || "el rival"}! Traé los botines.`
        : `Jugamos HOY A LA NOCHE (Día ${currentDay}) vs ${snapshot.nextRivalName || "el rival"}. No te duermas.`;

  const phaseHeader = snapshot.roundName || `Fecha ${snapshot.matchday || 1}`;
  return `📊 TABLA (${phaseHeader}):\n${topLines || "Recién arranca la fecha 1."}\n\n⚽ ${whenTxt}`;
}
