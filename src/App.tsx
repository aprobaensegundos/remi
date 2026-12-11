import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GIRL_CHATS, GirlChatChoice, GirlChatDefinition, GirlChatProgress } from "./data/girlChats";
import { CucuBounceGame } from "./components/CucuBounceGame";
import { MiguelHeistOverlay } from "./components/MiguelHeistOverlay";
import { BuenosAiresMinigame } from "./components/BuenosAiresMinigame";
import { MobileSettingsPanel } from "./components/MobileSettingsPanel";
import { BaMinigameMode } from "./game/buenosAiresGames";
import {
  DEFAULT_MOBILE_SETTINGS,
  MobileGameplaySettings,
  applyMobileSettingsToDom,
  loadMobileSettings,
  saveMobileSettings
} from "./game/mobileSettings";
import {
  BOTINES_TIERS,
  CONSUMABLES,
  FACHA_TIERS,
  SPECIAL_WAVE_WEAPONS,
  UpgradeState,
  WeaponId,
  createDefaultUpgradeState,
  getNextWeaponUpgrade,
  getWeaponSpec
} from "./game/shopUpgrades";
import {
  GHOSTED_NODE_ID,
  buildGhostedNode,
  canRetryGhostedChat,
  computeChatReward,
  getEffectiveNodeChoices,
  isSlipNode
} from "./game/whatsappChatLogic";
import { EmmyTourneySnapshot, formatEmmyTableMessage, pickEmmyScamForDay } from "./game/emmyWhatsapp";
import { getVipRank } from "./game/vipReputation";
import { FavorId, FavorStatus, NPC_FAVORS } from "./game/npcFavors";
import { resolveGrandFinaleEnding, sortWhatsAppContacts } from "./game/grandFinaleLogic";

interface MissionItem {
  id: string;
  label: string;
  done: boolean;
  hint: string;
}

interface EmmyTournamentSummary {
  initialized: boolean;
  season: number;
  phase: "league" | "knockout" | "eliminated" | "champion";
  leagueRound: number;
  knockoutRound: number;
  roundName: string;
  rank: number;
  pts: number;
  pj: number;
  rivalKey: string;
  rivalName: string;
  elimReason: string;
}

interface MissionSnapshotData {
  currentMapId: number;
  ortizas: number;
  targetOrtizas: number;
  hasStartedQuest: boolean;
  completed: boolean;
  hasCellphone: boolean;
  isCombatUnlocked: boolean;
  hasIanBeaten: boolean;
  isNicoBeaten: boolean;
  isGianBeaten: boolean;
  isNachoBeaten: boolean;
  isPacoBeaten: boolean;
  emmyGame1Won: boolean;
  emmyGame2Won: boolean;
  emmyGame3Won: boolean;
  emmyMatchScheduledDay: number;
  emmyNextMatchDay?: number;
  emmyTournamentSummary?: EmmyTournamentSummary | null;
  danyQuestState: number;
  danyNextNightDay: number;
  charmedGirls: string[];
  vipResolvedGirls?: Record<string, string>;
  currentDay: number;
  currentPhase: string;
}

interface ProgressFlags {
  isCombatUnlocked: boolean;
  isPacoBeaten: boolean;
  hasCellphone: boolean;
  hasIanBeaten: boolean;
  isNicoBeaten: boolean;
  isGianBeaten: boolean;
  isEmmyBeaten: boolean;
  isNachoBeaten: boolean;
  emmyGame1Won: boolean;
  emmyGame2Won: boolean;
  emmyGame3Won: boolean;
  emmyMatchScheduledDay: number;
  emmyNextMatchDay: number;
  nicoHackGaveOrtizas: boolean;
  gianTikTokGaveOrtizas: boolean;
  danyQuestState: number;
  danyNextNightDay: number;
  charmedGirls: string[];
  vipResolvedGirls: Record<string, string>;
  currentDay: number;
  currentPhase: string;
  ortizas: number;
  currentMapId: number;
  isMayorOfCarlosPaz: boolean;
  lastMayorTaxDay: number;
  danyOutOfTownState: number;
  danyCarQuestState: number;
  danyCordobaDone: boolean;
  elonIntroSeen: boolean;
  npcFavors: Record<string, FavorStatus>;
  cordobaUnlocked: boolean;
  rocketParts: string[];
  grandmaDragonClueFound: boolean;
  grandmaDragonDefeated: boolean;
  magoEstebanDefeated: boolean;
  rocketUnlocked: boolean;
  hasWonFutsalCup: boolean;
  mileiChallengeCompleted: boolean;
}

interface ChatContact {
  id: string;
  name: string;
  avatar: string;
  lastMsg: string;
  lastTime?: string;
  lastSender?: string;
  status: string;
  unlocked: boolean;
  isGirl?: boolean;
  isInteractiveNpc?: boolean;
  favorId?: FavorId;
  badgeText?: string;
  unread?: boolean;
  rewarded?: boolean;
  isCompleted?: boolean;
  messages: { sender: string; text: string; time?: string }[];
}

const FAVOR_PITCHES: Record<
  FavorId,
  {
    opening: string;
    acceptRami: string;
    acceptNpc: string;
    roastRami: string;
    roastNpc: string;
  }
> = {
  favor_gian_speed: {
    opening:
      "RAMI SOCORRO 💀 Llevo 28 horas editando un TikTok y me estoy desmayando sobre la placa de video. Comprame un Speed helado en Firenze y traémelo a casa que te tiro 30 Ortizas cash.",
    acceptRami: "Aguantá vivo, zombie de Premiere. Paso por Firenze y te llevo combustible.",
    acceptNpc: "¡SOS MI HÉROE AEROESPACIAL! Traelo bien frío o te dedico un Reel bardeándote la frente.",
    roastRami: "Tomate un mate cocido y dormí como un ser humano normal, fantasma.",
    roastNpc: "Jajaja qué forro... dale culiau que si no subo esto me baja el algoritmo 😭 Si cambiás de opinión aceptame el favor."
  },
  favor_nico_plaza: {
    opening:
      "Che Rami, los zombies de la Plaza del Cucú me están colgando el Wi-Fi del laboratorio y no puedo compilar. Bajate 3 en la plaza y pasate por casa que te pago 35 Ortizas limpias.",
    acceptRami: "Dale maestro, voy al Cucú a repartir bifes y paso a cobrar.",
    acceptNpc: "Crack absoluto. El conteo ya arrancó, cuando bajes 3 caé por el Puente Oeste y cobrás.",
    roastRami: "¿Por qué no les tirás un cable Ethernet vos, gordo compu?",
    roastNpc: "Porque si salgo me muerden la placa madre, culiau. Te dejo la oferta abierta por si querés plata fácil."
  },
  favor_paco_milanese: {
    opening:
      "Eu Rami... no me descanses pero me morí de hambre haciendo guardia en la cuadra. Comprame un Sánguche de Milanesa en Firenze y te pago 30 Ortizas (sin patada voladora incluida).",
    acceptRami: "Mirá que sos pesado eh... te llevo el sánguche pero pagame sin chistar.",
    acceptNpc: "¡Esooo! Con mayonesa y sin verdura que me da alergia. Te espero en la cuadra, fenómeno.",
    roastRami: "Caminá media cuadra vos, vago de mierda, que Firenze está a 10 metros.",
    roastNpc: "Jajaja pará un poco padreador, me duele la rodilla de la última pelea. Si te pinta la changa aceptá y ganás 30."
  }
};

interface MapNode {
  id: number;
  short: string;
  name: string;
  npc: string;
  route: string;
  tx?: number;
  ty?: number;
}

const MAP_NODES: MapNode[] = [
  { id: 1, short: "🏠 Casa", name: "Dormitorio de Rami", npc: "Cama para descansar", route: "Puerta ↔ Cuadra", tx: 5, ty: 7 },
  { id: 2, short: "🏘️ Cuadra", name: "Cuadra de Rami", npc: "Abuela / Paco / Sanguchería", route: "Oeste: Firenze · Sur: Costanera", tx: 7, ty: 8 },
  { id: 6, short: "🥪 Firenze", name: "Sanguchería Firenze", npc: "Mamá de Gian (Curación & Crypto)", route: "Puerta Norte de la Cuadra", tx: 3, ty: 6 },
  { id: 3, short: "🌊 Costanera", name: "La Costanera", npc: "Lago San Roque / Caminantes", route: "Este: Peatonal · Sur: Plaza · Oeste: Terminal", tx: 7, ty: 8 },
  { id: 4, short: "🍻 Peatonal", name: "La Peatonal", npc: "Dany / Sol / Sofía", route: "Oeste ↔ Costanera", tx: 6, ty: 7 },
  { id: 9, short: "🚌 Terminal", name: "La Terminal (Ian)", npc: "Ian 110cc (Carrera)", route: "Solo conecta al Este con Costanera", tx: 7, ty: 7 },
  { id: 5, short: "⛲ Cucú", name: "Plaza del Cucú", npc: "Fili / Zombies / Fiesta Zebra", route: "Puerta: Ciber · Sur: Arístides", tx: 7, ty: 8 },
  { id: 7, short: "💻 Ciber", name: "El Ciber", npc: "Capi / PC Tubolux (Minijuego)", route: "Salida ↔ Plaza del Cucú", tx: 3, ty: 6 },
  { id: 8, short: "🎸 Arístides", name: "Calle Arístides", npc: "Nacho / Clínica / Puentes", route: "O: Puente O · E: Puente E · S: Puente S", tx: 7, ty: 7 },
  { id: 17, short: "🏥 Clínica", name: "Clínica Médica", npc: "Guardia médica (Cura HP)", route: "Entrada en Arístides", tx: 3, ty: 6 },
  { id: 10, short: "🌉 Pte. O", name: "Puente Oeste", npc: "Horda / Emboscadas", route: "Arístides ↔ Casa de Nico", tx: 7, ty: 7 },
  { id: 13, short: "🛸 Nico", name: "Casa de Nico", npc: "Nico (PID) · Parada a Córdoba", route: "Este ↔ Puente Oeste", tx: 7, ty: 7 },
  { id: 12, short: "🌉 Pte. E", name: "Puente Este", npc: "Horda / Emboscadas", route: "Arístides ↔ Casa de Gian", tx: 7, ty: 7 },
  { id: 14, short: "🌀 Gian", name: "Casa de Gian", npc: "Gian (EigenFlow) · Parada a Córdoba", route: "Oeste ↔ Puente Este", tx: 7, ty: 7 },
  { id: 11, short: "🌉 Pte. S", name: "Puente Sur", npc: "Horda / Emboscadas", route: "Arístides ↔ Cancha de Emmy", tx: 7, ty: 7 },
  { id: 15, short: "⚽ Emmy", name: "Cancha de Emmy", npc: "Emi DT (Copa Carlos Paz Futsal)", route: "Norte ↔ Puente Sur", tx: 7, ty: 6 },
  { id: 16, short: "🎧 Zebra", name: "Fiesta Electro", npc: "Kari y el cierre (500 Ortizas)", route: "Reloj del Cucú con 500 Ortizas", tx: 5, ty: 7 }
];

const CORDOBA_NODES: MapNode[] = [
  { id: 21, short: "🚀 Sede Elon", name: "Sede Aeroespacial de Elon", npc: "Elon Musk · Laboratorio StarCucú X-1", route: "Norte: P. Sarmiento · Este: Nueva Córdoba", tx: 7, ty: 11 },
  { id: 22, short: "🌳 Sarmiento", name: "Parque Sarmiento", npc: "Faro del Bicentenario · Lago y choripanes", route: "Norte: Cerro Uritorco · Sur: Sede Elon · Este: La Cañada", tx: 7, ty: 11 },
  { id: 27, short: "🛸 Uritorco", name: "Cima del Cerro Uritorco", npc: "Sendero serrano de energía mística", route: "Sur: Parque Sarmiento", tx: 7, ty: 12 },
  { id: 23, short: "⛲ Nva. Cba", name: "Nueva Córdoba & Buen Pastor", npc: "Paseo del Buen Pastor · Vecinos y músicos", route: "Oeste: Sede Elon · Norte: La Cañada · Este: Güemes", tx: 7, ty: 7 },
  { id: 24, short: "🏛️ La Cañada", name: "La Cañada & Plaza San Martín", npc: "Centro Histórico · Arroyo y viejos conocidos", route: "Oeste: Sarmiento · Sur: Nueva Cba · Este: Patio Olmos", tx: 7, ty: 7 },
  { id: 25, short: "🎨 Güemes", name: "Barrio Güemes & Mirador Kempes", npc: "Paseo de las Artes · Mirador del Kempes", route: "Oeste: Nueva Córdoba · Norte: Patio Olmos", tx: 7, ty: 7 },
  { id: 28, short: "📢 P. Olmos", name: "Patio Olmos & Asambleas", npc: "Explanada céntrica · Asamblea permanente", route: "Oeste: La Cañada · Sur: Barrio Güemes", tx: 7, ty: 11 }
];

const BSAS_NODES: MapNode[] = [
  { id: 26, short: "🏛️ Rosada", name: "Casa Rosada (Buenos Aires)", npc: "🦁 Presidente Javier Milei · Ceremonia Nacional", route: "Oeste: Av. 9 de Julio & Obelisco", tx: 7, ty: 11 },
  { id: 30, short: "🗼 Obelisco", name: "Av. 9 de Julio & Obelisco", npc: "🚕 Juego 9 de Julio · 🦺 Pelea Trapito · 💕 Sofi VIP", route: "Este: Rosada · Norte: Palermo · Sur: Caminito", tx: 7, ty: 8 },
  { id: 31, short: "🌿 Palermo", name: "Palermo Soho & Bosques", npc: "🥊 Pelea Barista & Hipsters · 📱 Crypto-Bro", route: "Sur: Av. 9 de Julio & Obelisco", tx: 7, ty: 11 },
  { id: 32, short: "🎨 Caminito", name: "Caminito & La Boca", npc: "⚽ Penales Boca · 🥊 Pelea Guapo · 🥩 Chori Gratis", route: "Norte: Av. 9 de Julio & Obelisco", tx: 7, ty: 3 }
];

function isGirlChatUnlocked(girlId: string, f: ProgressFlags): boolean {
  if (!f.hasCellphone) return false;
  switch (girlId) {
    case "girl_mili":
    case "girl_jenny":
    case "girl_micaela":
    case "girl_sol":
    case "girl_kari":
      return true;
    case "girl_sofia":
      return f.currentMapId === 4 || f.ortizas >= 40 || f.charmedGirls.includes("chica_sofia");
    case "girl_camila":
      return f.currentMapId === 6 || f.ortizas >= 30 || f.charmedGirls.includes("chica_camila");
    case "girl_dany":
      return f.danyQuestState >= 4;
    case "girl_dany_trip":
      return f.danyOutOfTownState >= 1;
    case "girl_luli_alumna":
      return f.currentDay >= 2;
    case "girl_rocio_bici":
      return f.currentDay >= 3 || f.hasIanBeaten;
    case "girl_belu_cba":
      return f.cordobaUnlocked;
    case "girl_tami_fernet":
      return f.currentDay >= 4 || f.isNachoBeaten;
    case "girl_enfermera":
      return f.currentMapId === 17 || f.isNachoBeaten || f.ortizas >= 60;
    case "girl_vip_valen":
      return f.charmedGirls.includes("vip_valen");
    case "girl_vip_cata":
      return f.charmedGirls.includes("vip_cata");
    case "girl_vip_agustina":
      return f.charmedGirls.includes("vip_agustina");
    case "girl_vip_sofi_fit":
      return f.charmedGirls.includes("vip_sofi_fit");
    case "girl_vip_lola_dj":
      return f.charmedGirls.includes("vip_lola_dj");
    case "girl_vip_cami_cafe":
      return f.charmedGirls.includes("vip_cami_cafe");
    case "girl_vip_martu_vip":
      return f.charmedGirls.includes("vip_martu_vip");
    case "girl_vip_juli_art":
      return f.charmedGirls.includes("vip_juli_art");
    case "girl_vip_clara_wine":
      return f.charmedGirls.includes("vip_clara_wine");
    case "girl_vip_cba_agus":
      return f.charmedGirls.includes("vip_cba_agus") || (f.cordobaUnlocked && f.currentMapId === 23);
    case "girl_vip_cba_cami":
      return f.charmedGirls.includes("vip_cba_cami") || (f.cordobaUnlocked && f.currentMapId === 24);
    case "girl_vip_cba_rochi":
      return f.charmedGirls.includes("vip_cba_rochi") || (f.cordobaUnlocked && f.currentMapId === 25);
    case "girl_vip_ba_sofi":
      return f.charmedGirls.includes("vip_ba_sofi") || f.currentMapId === 30;
    default:
      return false;
  }
}

function getWaClockTime(): string {
  const domTime = typeof document !== "undefined" ? document.getElementById("phone-status-time")?.textContent?.trim() : "";
  if (domTime && /^\d{1,2}:\d{2}$/.test(domTime)) return domTime;
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function buildInitialGirlProgress(girl: GirlChatDefinition, clockTime?: string): GirlChatProgress {
  const startNode = girl.nodes.start;
  const time = clockTime || getWaClockTime();
  return {
    history: startNode ? startNode.incoming.map((text) => ({ sender: "her", text, time })) : [],
    currentNode: "start",
    read: false,
    rewarded: false,
    completed: false
  };
}

type GamepadMode = "auto" | "show" | "hide";
type PhoneTab = "whatsapp" | "map" | "shop" | "cucu";

const WEAPON_UI_META: { id: WeaponId; emoji: string; short: string }[] = [
  { id: "puños", emoji: "👊", short: "Puños" },
  { id: "gomera", emoji: "🎯", short: "Gomera" },
  { id: "sifon", emoji: "🍾", short: "Sifón" },
  { id: "reposera", emoji: "🪑", short: "Reposera" }
];

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [showStartMenu, setShowStartMenu] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return !new URLSearchParams(window.location.search).has("autostart");
  });
  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const [pauseMenuTab, setPauseMenuTab] = useState<"saves" | "settings">("saves");
  const [saveSlots, setSaveSlots] = useState<any[]>([]);
  const [startMenuSubView, setStartMenuSubView] = useState<"main" | "load" | "controls">("main");
  const [showTrucosHack, setShowTrucosHack] = useState(false);

  const [hasCellphone, setHasCellphone] = useState(false);
  const [isIanRaceActive, setIsIanRaceActive] = useState(false);
  const [isPhoneActive, setIsPhoneActive] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => localStorage.getItem("cp_muted") === "1");
  const [mobileSettings, setMobileSettings] = useState<MobileGameplaySettings>(() => loadMobileSettings());
  const gamepadMode = mobileSettings.gamepadMode;

  const [phoneTab, setPhoneTab] = useState<PhoneTab>("whatsapp");
  const [mapRegion, setMapRegion] = useState<"cp" | "cba" | "ba">("cp");
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [selectedMapNode, setSelectedMapNode] = useState<number | null>(null);
  const [typingGirlId, setTypingGirlId] = useState<string | null>(null);
  const [chatReadLocked, setChatReadLocked] = useState(false);
  const choiceInFlightRef = useRef(false);
  const typingTimeoutsRef = useRef<number[]>([]);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const [emmyChatLog, setEmmyChatLog] = useState<{ sender: string; text: string; time: string }[]>([]);
  const [emmyScamResolvedDays, setEmmyScamResolvedDays] = useState<Record<number, boolean>>({});
  const [favorChatLogs, setFavorChatLogs] = useState<Record<string, { sender: string; text: string; time: string }[]>>({});
  const [contactActivityAt, setContactActivityAt] = useState<Record<string, number>>({});
  const [readNonGirlKeys, setReadNonGirlKeys] = useState<Record<string, boolean>>({});
  const [rocketDrawerOpen, setRocketDrawerOpen] = useState(false);
  const [rocketDrawerRegion, setRocketDrawerRegion] = useState<"cp" | "cba" | "ba">("ba");
  const [finaleOverlay, setFinaleOverlay] = useState<{
    danyRomanceCompleted: boolean;
    charmedGirlsCount: number;
    ortizas: number;
  } | null>(null);
  const [miguelHeistOpen, setMiguelHeistOpen] = useState(false);
  const [miguelStartOrtizas, setMiguelStartOrtizas] = useState(0);
  const lastObservedDayRef = useRef<number>(1);
  const lastObservedOrtizas500Ref = useRef<boolean>(false);

  const touchContactActivity = useCallback((contactId: string, ts?: number) => {
    const now = ts ?? Date.now();
    setContactActivityAt((prev) => ({ ...prev, [contactId]: Math.max(now, (prev[contactId] || 0) + 1) }));
  }, []);

  const clearTypingTimers = () => {
    typingTimeoutsRef.current.forEach((tid) => window.clearTimeout(tid));
    typingTimeoutsRef.current = [];
  };

  const [whatsappProgress, setWhatsappProgress] = useState<Record<string, GirlChatProgress>>({});
  const [snapshotData, setSnapshotData] = useState<MissionSnapshotData | null>(null);
  const [upgradeState, setUpgradeState] = useState<UpgradeState>(() => createDefaultUpgradeState());
  const [flags, setFlags] = useState<ProgressFlags>({
    isCombatUnlocked: false,
    isPacoBeaten: false,
    hasCellphone: false,
    hasIanBeaten: false,
    isNicoBeaten: false,
    isGianBeaten: false,
    isEmmyBeaten: false,
    isNachoBeaten: false,
    emmyGame1Won: false,
    emmyGame2Won: false,
    emmyGame3Won: false,
    emmyMatchScheduledDay: 0,
    emmyNextMatchDay: 1,
    nicoHackGaveOrtizas: false,
    gianTikTokGaveOrtizas: false,
    danyQuestState: 0,
    danyNextNightDay: 0,
    charmedGirls: [],
    vipResolvedGirls: {},
    currentDay: 1,
    currentPhase: "mañana",
    ortizas: 0,
    currentMapId: 1,
    isMayorOfCarlosPaz: false,
    lastMayorTaxDay: 0,
    danyOutOfTownState: 0,
    danyCarQuestState: 0,
    danyCordobaDone: false,
    elonIntroSeen: false,
    npcFavors: {},
    cordobaUnlocked: false,
    rocketParts: [],
    grandmaDragonClueFound: false,
    grandmaDragonDefeated: false,
    magoEstebanDefeated: false,
    rocketUnlocked: false,
    hasWonFutsalCup: false,
    mileiChallengeCompleted: false
  });

  const [mayorBackupRemSec, setMayorBackupRemSec] = useState(0);
  const [baMinigameMode, setBaMinigameMode] = useState<BaMinigameMode | null>(null);

  // Tick Mayor Police Backup cooldown live only while active
  useEffect(() => {
    if (mayorBackupRemSec <= 0) return;
    const t = window.setInterval(() => {
      const w = window as any;
      const rem = w.CombatSystem && typeof w.CombatSystem.getMayorBackupRemainingSec === "function"
        ? w.CombatSystem.getMayorBackupRemainingSec()
        : Math.max(0, mayorBackupRemSec - 1);
      setMayorBackupRemSec(rem);
    }, 1000);
    return () => window.clearInterval(t);
  }, [mayorBackupRemSec > 0]);

  // Sync game state via cp-hud-sync events (no 250ms polling)
  useEffect(() => {
    const readFromWindow = () => {
      const w = window as any;
      setHasCellphone(!!w.hasCellphone);
      setIsIanRaceActive(!!w.isIanRaceActive);
      setIsPhoneActive(!!w.isPhoneActive);
      if (w.AudioEngine) {
        setIsMuted(!!w.AudioEngine.isMuted);
      }

      const snap: MissionSnapshotData | null =
        w.QuestSystem && typeof w.QuestSystem.getMissionSnapshot === "function"
          ? w.QuestSystem.getMissionSnapshot()
          : null;
      if (snap && typeof snap === "object" && !Array.isArray(snap)) {
        setSnapshotData(snap);
      }
      if (w.UpgradeSystem && typeof w.UpgradeSystem.getState === "function") {
        setUpgradeState(w.UpgradeSystem.getState());
      }
      if (w.CombatSystem && typeof w.CombatSystem.getMayorBackupRemainingSec === "function") {
        setMayorBackupRemSec(w.CombatSystem.getMayorBackupRemainingSec());
      }

      const nextFlags: ProgressFlags = {
        isCombatUnlocked: !!(w.CombatSystem && w.CombatSystem.isCombatUnlocked),
        isPacoBeaten: !!w.isPacoBeaten,
        hasCellphone: !!w.hasCellphone,
        hasIanBeaten: !!w.hasIanBeaten,
        isNicoBeaten: !!w.isNicoBeaten,
        isGianBeaten: !!w.isGianBeaten,
        isEmmyBeaten: !!w.isEmmyBeaten,
        isNachoBeaten: !!w.isNachoBeaten,
        emmyGame1Won: !!w.emmyGame1Won,
        emmyGame2Won: !!w.emmyGame2Won,
        emmyGame3Won: !!w.emmyGame3Won,
        emmyMatchScheduledDay: snap?.emmyMatchScheduledDay ?? w.emmyMatchScheduledDay ?? 0,
        emmyNextMatchDay: snap?.emmyNextMatchDay ?? w.emmyNextMatchDay ?? 1,
        nicoHackGaveOrtizas: !!w.nicoHackGaveOrtizas,
        gianTikTokGaveOrtizas: !!w.gianTikTokGaveOrtizas,
        danyQuestState: snap?.danyQuestState ?? (w.QuestSystem ? w.QuestSystem.danyQuestState || 0 : 0),
        danyNextNightDay: snap?.danyNextNightDay ?? w.danyNextNightDay ?? 0,
        charmedGirls: snap?.charmedGirls ?? (w.QuestSystem && Array.isArray(w.QuestSystem.charmedGirls) ? [...w.QuestSystem.charmedGirls] : []),
        vipResolvedGirls: snap?.vipResolvedGirls ?? (w.QuestSystem && w.QuestSystem.vipResolvedGirls ? { ...w.QuestSystem.vipResolvedGirls } : {}),
        currentDay: snap?.currentDay ?? (w.TimeAndSpawnSystem ? w.TimeAndSpawnSystem.currentDay : 1),
        currentPhase: snap?.currentPhase ?? (w.TimeAndSpawnSystem ? w.TimeAndSpawnSystem.currentPhase : "mañana"),
        ortizas: snap?.ortizas ?? (w.QuestSystem ? w.QuestSystem.ortizasCollected || 0 : 0),
        currentMapId: snap?.currentMapId ?? (w.MapSystem ? w.MapSystem.currentMapId || 1 : 1),
        isMayorOfCarlosPaz: !!w.isMayorOfCarlosPaz,
        lastMayorTaxDay: Number(w.lastMayorTaxDay || 0),
        danyOutOfTownState: Number(w.danyOutOfTownState || 0),
        danyCarQuestState: Number(w.danyCarQuestState || 0),
        danyCordobaDone: !!(w.danyRomanceCompleted || w.danyCordobaDone),
        elonIntroSeen: !!w.elonIntroSeen,
        npcFavors: w.npcFavors && typeof w.npcFavors === "object" ? { ...w.npcFavors } : {},
        cordobaUnlocked: !!w.cordobaUnlocked,
        rocketParts: Array.isArray(w.rocketParts) ? [...w.rocketParts] : [],
        grandmaDragonClueFound: !!w.grandmaDragonClueFound,
        grandmaDragonDefeated: !!w.grandmaDragonDefeated,
        magoEstebanDefeated: !!w.magoEstebanDefeated,
        rocketUnlocked: !!w.rocketUnlocked,
        hasWonFutsalCup: !!(
          w.hasWonFutsalCup ||
          w.isEmmyBeaten ||
          (w.emmyTournamentState && w.emmyTournamentState.phase === "champion")
        ),
        mileiChallengeCompleted: !!w.mileiChallengeCompleted
      };
      setFlags(nextFlags);

      // Sync persisted WhatsApp girl chat state from window.whatsappProgress; seed only 1 starter chat on cellphone unlock
      const rawWa: Record<string, GirlChatProgress> =
        w.whatsappProgress && typeof w.whatsappProgress === "object" ? { ...w.whatsappProgress } : {};
      let mutated = false;
      const newlyArrivedIds: string[] = [];
      if (nextFlags.hasCellphone && Object.keys(rawWa).length === 0) {
        const starterGirl =
          GIRL_CHATS.find((g) => g.id === "girl_kari" && isGirlChatUnlocked(g.id, nextFlags)) ||
          GIRL_CHATS.find((g) => isGirlChatUnlocked(g.id, nextFlags));
        if (starterGirl) {
          rawWa[starterGirl.id] = buildInitialGirlProgress(starterGirl);
          newlyArrivedIds.push(starterGirl.id);
          mutated = true;
          if (!w.whatsappLastArrivalAt) {
            w.whatsappLastArrivalAt = Date.now();
          }
        }
      }
      // Deliver Dany's photoshoot chat once photoshoot is completed (never before!)
      if (nextFlags.hasCellphone && nextFlags.danyQuestState >= 4 && !rawWa["girl_dany"]) {
        const danyGirl = GIRL_CHATS.find((g) => g.id === "girl_dany");
        if (danyGirl) {
          rawWa["girl_dany"] = buildInitialGirlProgress(danyGirl);
          newlyArrivedIds.push("girl_dany");
          mutated = true;
        }
      }
      // Deliver Dany's urgent out-of-town WhatsApp immediately when triggered!
      if (nextFlags.hasCellphone && nextFlags.danyOutOfTownState >= 1 && !rawWa["girl_dany_trip"]) {
        const danyTripGirl = GIRL_CHATS.find((g) => g.id === "girl_dany_trip");
        if (danyTripGirl) {
          rawWa["girl_dany_trip"] = buildInitialGirlProgress(danyTripGirl);
          newlyArrivedIds.push("girl_dany_trip");
          mutated = true;
        }
      }
      // Deliver newly charmed VIP / Córdoba / Buenos Aires girls immediately so they bubble to the top
      if (nextFlags.hasCellphone && nextFlags.charmedGirls.length > 0) {
        nextFlags.charmedGirls.forEach((vipId) => {
          const gid = `girl_${vipId}`;
          if (!rawWa[gid]) {
            const match = GIRL_CHATS.find((g) => g.id === gid);
            if (match && isGirlChatUnlocked(gid, nextFlags)) {
              rawWa[gid] = buildInitialGirlProgress(match);
              newlyArrivedIds.push(gid);
              mutated = true;
            }
          }
        });
      }
      if (mutated) {
        w.whatsappProgress = rawWa;
      }
      if (newlyArrivedIds.length > 0) {
        const baseNow = Date.now();
        setContactActivityAt((prev) => {
          const next = { ...prev };
          newlyArrivedIds.forEach((id, idx) => {
            next[id] = baseNow + idx + 1;
          });
          return next;
        });
      }
      if (nextFlags.hasCellphone && nextFlags.currentDay > lastObservedDayRef.current) {
        lastObservedDayRef.current = nextFlags.currentDay;
        setContactActivityAt((prev) => ({ ...prev, emmy: Date.now() + 2 }));
      }
      if (nextFlags.hasCellphone && nextFlags.ortizas >= 500 && !lastObservedOrtizas500Ref.current) {
        lastObservedOrtizas500Ref.current = true;
        setContactActivityAt((prev) => ({ ...prev, abuela: Date.now() + 3 }));
      }
      setWhatsappProgress(rawWa);
    };

    readFromWindow();
    window.addEventListener("cp-hud-sync", readFromWindow);
    return () => window.removeEventListener("cp-hud-sync", readFromWindow);
  }, [loaded]);

  // Gradual WhatsApp message arrivals every ~40s of active exploration instead of all at once
  useEffect(() => {
    if (!loaded || !hasCellphone || showStartMenu || showSaveMenu || isIanRaceActive) return;

    const tryDeliverNextChat = () => {
      const w = window as any;
      if (w.DialogueEngine?.active || w.isMenuOpen) return;
      const now = Date.now();
      const lastAt = w.whatsappLastArrivalAt || 0;
      if (lastAt > 0 && now - lastAt < 40000) return;

      const currentWa: Record<string, GirlChatProgress> =
        w.whatsappProgress && typeof w.whatsappProgress === "object" ? { ...w.whatsappProgress } : {};
      const candidates = GIRL_CHATS.filter((g) => isGirlChatUnlocked(g.id, flags) && !currentWa[g.id]);
      if (candidates.length === 0) return;
      // Pick randomly among unlocked undelivered girls so periodic non-VIP and VIP girls mix naturally
      const nextGirl = candidates[Math.floor(Math.random() * candidates.length)];

      const updated = {
        ...currentWa,
        [nextGirl.id]: buildInitialGirlProgress(nextGirl)
      };
      w.whatsappProgress = updated;
      w.whatsappLastArrivalAt = now;
      setWhatsappProgress(updated);
      touchContactActivity(nextGirl.id, now);

      if (w.showNotification) {
        w.showNotification(`💬 WhatsApp de ${nextGirl.name}: "${nextGirl.teaser}"`);
      }
      if (w.AudioEngine && !w.AudioEngine.isMuted && typeof w.AudioEngine.play === "function") {
        w.AudioEngine.play("coin");
      }
    };

    const intervalId = window.setInterval(tryDeliverNextChat, 10000);
    return () => window.clearInterval(intervalId);
  }, [loaded, hasCellphone, showStartMenu, showSaveMenu, isIanRaceActive, flags]);

  // Clear typing timers on unmount
  useEffect(() => {
    return () => clearTypingTimers();
  }, []);

  // Scroll chat to bottom when messages or typing state changes
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeChat, whatsappProgress, typingGirlId, emmyChatLog, favorChatLogs]);

  // Compute live VIP Reputation rank & expose bridge for CombatSystem & FirenzeShop
  const vipRank = useMemo(() => {
    const completedGirlChats = (Object.entries(whatsappProgress) as [string, GirlChatProgress][]).filter(
      ([id, prog]) => id !== "girl_dany_trip" && prog && prog.completed && !prog.failed
    ).length;
    const charmedCount = Math.max(flags.charmedGirls.length, completedGirlChats);
    return getVipRank({
      charmedGirlsCount: charmedCount,
      danyRomanceCompleted: flags.danyOutOfTownState >= 3 || flags.danyCordobaDone,
      fachaLevel: upgradeState.fachaLevel || 0
    });
  }, [flags.charmedGirls, flags.danyOutOfTownState, flags.danyCordobaDone, whatsappProgress, upgradeState.fachaLevel]);

  useEffect(() => {
    const w = window as any;
    w.getVipReputationStats = () => ({
      level: vipRank.level,
      title: vipRank.title,
      badge: vipRank.badge,
      score: vipRank.score,
      firenzeDiscountPct: Math.round(vipRank.firenzeDiscount * 100),
      critChance: vipRank.combatCritChance,
      bonusMaxHp: vipRank.bonusMaxHp
    });
    return () => {
      delete w.getVipReputationStats;
    };
  }, [vipRank]);

  // Listen for Buenos Aires arcade minigame launch events from expansion.js
  useEffect(() => {
    const onOpenBaGame = (ev: Event) => {
      const detail = (ev as CustomEvent<{ mode?: BaMinigameMode }>).detail;
      if (detail?.mode === "obelisco_crossing" || detail?.mode === "caminito_penalties") {
        setBaMinigameMode(detail.mode);
      }
    };
    window.addEventListener("cp-open-ba-game", onOpenBaGame);
    return () => window.removeEventListener("cp-open-ba-game", onOpenBaGame);
  }, []);

  const handleBaMinigameComplete = useCallback(
    (won: boolean, rewardOrtizas: number) => {
      if (!won || !baMinigameMode) return;
      const w = window as any;
      if (baMinigameMode === "obelisco_crossing") {
        w.baObeliscoGameWon = true;
      } else {
        w.baPenalesGameWon = true;
      }
      if (rewardOrtizas > 0 && w.QuestSystem) {
        w.QuestSystem.addOrtizas(rewardOrtizas, false);
        if (w.AudioEngine) w.AudioEngine.play("register");
        if (w.showNotification) {
          w.showNotification(
            baMinigameMode === "obelisco_crossing"
              ? `🚕 ¡Cruzaste la 9 de Julio como un campeón! +${rewardOrtizas} Ortizas 🏆`
              : `⚽ ¡Ganaste la tanda de penales en Caminito! +${rewardOrtizas} Ortizas 🏆`
          );
        }
      }
      if (w.syncGameHUD) w.syncGameHUD();
    },
    [baMinigameMode]
  );

  // Expose Duende Miguel pickpocket heist trigger to expansion.js
  useEffect(() => {
    const w = window as any;
    w.startMiguelHeist = () => {
      const currOrt = w.QuestSystem ? w.QuestSystem.ortizasCollected || 0 : 0;
      setMiguelStartOrtizas(currOrt);
      setMiguelHeistOpen(true);
      w.isShopping = true;
    };
    return () => {
      delete w.startMiguelHeist;
    };
  }, []);

  const handleMiguelStolen = useCallback((stolenAmount: number) => {
    const w = window as any;
    if (stolenAmount > 0 && w.QuestSystem && typeof w.QuestSystem.spendOrtizas === "function") {
      w.QuestSystem.spendOrtizas(stolenAmount);
    } else if (stolenAmount > 0 && w.QuestSystem) {
      w.QuestSystem.ortizasCollected = Math.max(0, (w.QuestSystem.ortizasCollected || 0) - stolenAmount);
      if (w.syncGameHUD) w.syncGameHUD();
    }
  }, []);

  const handleMiguelFinish = useCallback((result: { caught: boolean; stolenAmount: number }) => {
    const w = window as any;
    setMiguelHeistOpen(false);
    w.isShopping = false;
    // Remove Duende Miguel NPC from current map after encounter
    if (w.MapSystem) {
      const m = w.MapSystem[`map${w.MapSystem.currentMapId}`];
      if (m && Array.isArray(m.npcs)) {
        m.npcs = m.npcs.filter((n: any) => n.id !== "duende_miguel");
      }
    }
    const currDay = w.TimeAndSpawnSystem ? w.TimeAndSpawnSystem.currentDay || 1 : 1;
    if (result.caught) {
      const giveBounty = (w._miguelBountyLastDay || 0) < currDay;
      const bounty = giveBounty ? 25 : 0;
      if (giveBounty) w._miguelBountyLastDay = currDay;
      const totalReturn = result.stolenAmount + bounty;
      if (totalReturn > 0 && w.QuestSystem && typeof w.QuestSystem.addOrtizas === "function") {
        w.QuestSystem.addOrtizas(totalReturn, false);
      }
      if (w.AudioEngine && typeof w.AudioEngine.play === "function") w.AudioEngine.play("coin");
      if (w.showNotification) {
        w.showNotification(
          bounty > 0
            ? `🎩 ¡Atrapaste al Duende Miguel! Recuperaste ${result.stolenAmount} + ${bounty} Ortizas de recompensa!`
            : `🎩 ¡Atrapaste al Duende Miguel! Recuperaste tus ${result.stolenAmount} Ortizas intactas.`
        );
      }
    } else if (w.showNotification) {
      w.showNotification(
        `💨 El Duende Miguel se fugó con ${result.stolenAmount} Ortizas entre los choripanes. ¡La próxima no se salva!`
      );
    }
    if (w.syncGameHUD) w.syncGameHUD();
  }, []);

  // Listen for Grand Finale ceremony completion event
  useEffect(() => {
    const onGrandFinale = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail || {};
      const w = window as any;
      const qsCharmed = w.QuestSystem && Array.isArray(w.QuestSystem.charmedGirls) ? w.QuestSystem.charmedGirls : [];
      const rawCharmed = Array.isArray(detail.charmedGirls) && detail.charmedGirls.length > 0 ? detail.charmedGirls : qsCharmed;
      const danyDone = Boolean(
        detail.danyRomanceCompleted ||
        w.danyRomanceCompleted ||
        (w.danyOutOfTownState || 0) >= 3 ||
        w.danyCordobaDone
      );
      setFinaleOverlay({
        danyRomanceCompleted: danyDone,
        charmedGirlsCount: rawCharmed.length,
        ortizas: Number(detail.ortizas ?? w.QuestSystem?.ortizasCollected ?? 0)
      });
    };
    window.addEventListener("cp-grand-finale", onGrandFinale);
    return () => window.removeEventListener("cp-grand-finale", onGrandFinale);
  }, []);

  // Pause engine movement & day timer whenever a React menu modal is open
  useEffect(() => {
    (window as any).isMenuOpen = showStartMenu || showSaveMenu || showTrucosHack || miguelHeistOpen || Boolean(finaleOverlay);
  }, [showStartMenu, showSaveMenu, showTrucosHack, miguelHeistOpen, finaleOverlay]);

  // Apply virtual gamepad & mobile gameplay settings cleanly to DOM + engine
  useEffect(() => {
    const clean = applyMobileSettingsToDom(mobileSettings);
    saveMobileSettings(clean);
  }, [mobileSettings, loaded]);

  // Ensure standalone Moto 110 runner stops whenever Ian's race is not active
  useEffect(() => {
    const w = window as any;
    if (!isPhoneActive || !isIanRaceActive) {
      if (w.stopStandalonePhoneGame) w.stopStandalonePhoneGame();
    }
  }, [isPhoneActive, isIanRaceActive]);

  const unlockedGirlIds = useMemo(() => {
    return GIRL_CHATS.filter((g) => Boolean(whatsappProgress[g.id]) && isGirlChatUnlocked(g.id, flags)).map((g) => g.id);
  }, [flags, whatsappProgress]);

  const visibleContacts: ChatContact[] = useMemo(() => {
    const girlContacts: (ChatContact & { lastActivityAt?: number; baseOrder?: number })[] = GIRL_CHATS.filter(
      (g) => Boolean(whatsappProgress[g.id]) && isGirlChatUnlocked(g.id, flags)
    ).map((girl, idx) => {
      const state = whatsappProgress[girl.id] || buildInitialGirlProgress(girl);
      const lastEntry = state.history[state.history.length - 1];
      const currentNodeObj = girl.nodes[state.currentNode];
      const dynamicStatus = state.failed
        ? "👀 Te clavó el visto"
        : state.completed && currentNodeObj?.statusAfter
        ? currentNodeObj.statusAfter
        : girl.status;
      return {
        id: girl.id,
        name: girl.name,
        avatar: girl.avatar,
        lastMsg: lastEntry ? lastEntry.text : girl.teaser,
        lastTime: lastEntry?.time || "Hoy",
        lastSender: lastEntry?.sender,
        status: dynamicStatus,
        unlocked: true,
        isGirl: true,
        unread: !state.read,
        rewarded: state.rewarded,
        isCompleted: state.completed,
        messages: state.history,
        lastActivityAt: contactActivityAt[girl.id] || state.completedAt || 0,
        baseOrder: 10 + idx
      };
    });

    const todayEmmyScam = pickEmmyScamForDay(flags.currentDay);
    const emmyBaseMsgs: { sender: string; text: string; time?: string }[] = [
      {
        sender: "emmy",
        text: "Rami querido, los choques oficiales de la Copa Carlos Paz son de NOCHE en mi cancha. Preguntame la tabla cuando quieras.",
        time: "Hoy"
      },
      {
        sender: "emmy",
        text: `💸 ${todayEmmyScam.pitch}`,
        time: "Hoy"
      }
    ];
    const emmyAllMsgs = [...emmyBaseMsgs, ...emmyChatLog];
    const lastEmmyMsg = emmyAllMsgs[emmyAllMsgs.length - 1];
    const emmyReadKey = `emmy_d${flags.currentDay}`;
    const emmyUnread = !emmyScamResolvedDays[flags.currentDay] && emmyChatLog.length === 0 && !readNonGirlKeys[emmyReadKey];

    const favorIds: FavorId[] = ["favor_gian_speed", "favor_nico_plaza", "favor_paco_milanese"];
    const favorContacts: (ChatContact & { lastActivityAt?: number; baseOrder?: number })[] = favorIds
      .filter((fid) => {
        if (!flags.hasCellphone) return false;
        if (fid === "favor_paco_milanese") return flags.isPacoBeaten;
        return true;
      })
      .map((fid, idx) => {
        const def = NPC_FAVORS[fid];
        const pitch = FAVOR_PITCHES[fid];
        const status: FavorStatus = (flags.npcFavors && flags.npcFavors[fid]) || "offered";
        const extra = favorChatLogs[fid] || [];
        const allMsgs = [{ sender: "npc", text: pitch.opening, time: "Hoy" }, ...extra];
        const last = allMsgs[allMsgs.length - 1];
        const badge =
          status === "completed" ? "✅ Listo" : status === "accepted" ? "⏳ En curso" : `📌 +${def.rewardOrtizas}`;
        const favorReadKey = `${fid}_${status}`;
        return {
          id: fid,
          name: `${def.senderName} · Favor`,
          avatar: def.senderAvatar,
          lastMsg: last ? last.text : def.summary,
          lastTime: last?.time || "Hoy",
          lastSender: last?.sender,
          status:
            status === "completed"
              ? "✅ Favor completado"
              : status === "accepted"
              ? "⏳ Favor aceptado · Ver en persona"
              : `📌 Pide favor (+${def.rewardOrtizas} Ortizas)`,
          unlocked: true,
          isInteractiveNpc: true,
          favorId: fid,
          badgeText: badge,
          unread: status === "offered" && extra.length === 0 && !readNonGirlKeys[favorReadKey],
          messages: allMsgs,
          lastActivityAt: contactActivityAt[fid] || 0,
          baseOrder: 100 + idx
        };
      });

    const abuelaUnread = flags.ortizas >= 500 && !readNonGirlKeys["abuela_500"];

    const npcContacts: (ChatContact & { lastActivityAt?: number; baseOrder?: number })[] = [
      {
        id: "emmy",
        name: "Emi DT ⚽💸",
        avatar: "⚽",
        lastMsg: lastEmmyMsg ? lastEmmyMsg.text : todayEmmyScam.pitch,
        lastTime: lastEmmyMsg?.time || "Hoy",
        lastSender: lastEmmyMsg?.sender,
        status: emmyScamResolvedDays[flags.currentDay] ? "En la cancha (tabla en vivo)" : "💸 Pidiendo plata + Tabla",
        unlocked: flags.hasCellphone,
        isInteractiveNpc: true,
        badgeText: emmyScamResolvedDays[flags.currentDay] ? "📊 Tabla" : "💸 Mangazo",
        unread: emmyUnread,
        messages: emmyAllMsgs,
        lastActivityAt: contactActivityAt["emmy"] || 0,
        baseOrder: 90
      },
      ...favorContacts,
      {
        id: "abuela",
        name: "La Abuela 👵",
        avatar: "👵",
        lastMsg: flags.ortizas >= 500 ? "¡Ya tenés 500! Volá al Cucú antes que te la fumen." : "Si cobrás piñas, dormí en tu cama y no llores.",
        status: "Espiando desde la ventana",
        unlocked: flags.hasCellphone,
        unread: abuelaUnread,
        lastActivityAt: contactActivityAt["abuela"] || 0,
        baseOrder: 120,
        messages: [
          { sender: "abuela", text: "Ramiro, 500 Ortizas para entrar a Zebra con Kari. No me vengas con excusas de ingeniero." },
          { sender: "rami", text: "Tranquila abuela, soy literalmente el más facha de Punilla. En dos patadas las junto." },
          {
            sender: "abuela",
            text: flags.ortizas >= 500
              ? "¡Ya pasaste las 500! Andá al reloj del Cucú que Kari se te enfría."
              : "Si te dejan hecho puré, tirate en tu cama y recuperás toda la vida. Pero sacate las zapatillas antes."
          }
        ]
      },
      {
        id: "paco",
        name: "Paco / Facu 👊",
        avatar: "👊",
        lastMsg: "¡Qué mano me clavaste culiau!",
        status: "Aplicándose hielo",
        unlocked: flags.isPacoBeaten || flags.hasCellphone,
        lastActivityAt: contactActivityAt["paco"] || 0,
        baseOrder: 130,
        messages: [
          { sender: "paco", text: "Eh Rami, entregá las Ortizas o te desarmo el peinado." },
          { sender: "rami", text: "Vení a cobrar si te da la nafta, salame." },
          { sender: "paco", text: "Uf, qué piña me clavaste... Quedate el celu y no cuentes nada en el grupo del barrio." }
        ]
      },
      {
        id: "fili_capi",
        name: "Fili & Capi 💪",
        avatar: "💪",
        lastMsg: "Sifón, gomera y reposera listos para repartir.",
        status: "Tomando Prity en el Cucú",
        unlocked: flags.isCombatUnlocked,
        lastActivityAt: contactActivityAt["fili_capi"] || 0,
        baseOrder: 140,
        messages: [
          { sender: "fili", text: "Rami, te dejamos habilitado el bardo. Si querés pasear tranqui sin que te fajen, apagá el modo pelea." },
          { sender: "rami", text: "Con la reposera en la mano soy intocable, muchachos." },
          { sender: "fili", text: "Ojo con el sifón que cuando se queda sin gas tarda un toque en recargar. ¡Mejorá las armas en la Tienda!" }
        ]
      },
      {
        id: "ian",
        name: "Ian 110cc 🏍️",
        avatar: "🏍️",
        lastMsg: flags.hasIanBeaten ? "Me dejaste olor a nafta súper, bestia." : "¿Corremos en La Terminal por 50 Ortizas?",
        status: flags.hasIanBeaten ? "A pie y humillado" : "Tirando cortes",
        unlocked: flags.hasIanBeaten || flags.currentMapId === 9,
        lastActivityAt: contactActivityAt["ian"] || 0,
        baseOrder: 150,
        messages: [
          { sender: "ian", text: "¿Tanto te la bancás en la 110 o sos puro chamuyo?" },
          { sender: "rami", text: "Te corro con una mano en el manubrio y la otra tomando mate." },
          {
            sender: "ian",
            text: flags.hasIanBeaten
              ? "Tomá tus 50 Ortizas campeón, me sacaste hasta las calcomanías."
              : "Caé por La Terminal al oeste de la Costanera si no te da miedo."
          }
        ]
      }
    ];

    return sortWhatsAppContacts([...girlContacts, ...npcContacts.filter((c) => c.unlocked)]);
  }, [flags, whatsappProgress, emmyChatLog, emmyScamResolvedDays, favorChatLogs, contactActivityAt, readNonGirlKeys]);

  const unreadCount = useMemo(() => {
    return visibleContacts.filter((c) => Boolean(c.unread)).length;
  }, [visibleContacts]);

  const missionItems: MissionItem[] = useMemo(() => {
    const f = snapshotData
      ? {
          ...flags,
          ortizas: snapshotData.ortizas ?? flags.ortizas,
          hasCellphone: snapshotData.hasCellphone ?? flags.hasCellphone,
          isCombatUnlocked: snapshotData.isCombatUnlocked ?? flags.isCombatUnlocked,
          hasIanBeaten: snapshotData.hasIanBeaten ?? flags.hasIanBeaten,
          isNicoBeaten: snapshotData.isNicoBeaten ?? flags.isNicoBeaten,
          isGianBeaten: snapshotData.isGianBeaten ?? flags.isGianBeaten,
          isNachoBeaten: snapshotData.isNachoBeaten ?? flags.isNachoBeaten,
          isPacoBeaten: snapshotData.isPacoBeaten ?? flags.isPacoBeaten,
          emmyGame1Won: snapshotData.emmyGame1Won ?? flags.emmyGame1Won,
          emmyGame2Won: snapshotData.emmyGame2Won ?? flags.emmyGame2Won,
          emmyGame3Won: snapshotData.emmyGame3Won ?? flags.emmyGame3Won,
          emmyMatchScheduledDay: snapshotData.emmyMatchScheduledDay ?? flags.emmyMatchScheduledDay,
          emmyNextMatchDay: snapshotData.emmyNextMatchDay ?? flags.emmyNextMatchDay,
          danyQuestState: snapshotData.danyQuestState ?? flags.danyQuestState,
          danyNextNightDay: snapshotData.danyNextNightDay ?? flags.danyNextNightDay,
          currentDay: snapshotData.currentDay ?? flags.currentDay,
          currentPhase: snapshotData.currentPhase ?? flags.currentPhase
        }
      : flags;

    const emmySummary = snapshotData?.emmyTournamentSummary;
    const nextMatchDay = f.emmyNextMatchDay || 1;
    const isNightNow = f.currentPhase === "noche";
    const scheduleTag =
      f.currentDay < nextMatchDay
        ? `Próximo partido: Noche del Día ${nextMatchDay}.`
        : isNightNow
        ? "¡Disponible esta noche!"
        : "Jugable de NOCHE (dormí en tu cama hasta la noche).";
    let emmyHint = `Cancha de Emmy (Puente Sur): Liga por Puntos (4 Fechas). ${scheduleTag}`;
    let emmyDone = f.isEmmyBeaten;
    if (emmySummary) {
      if (emmySummary.phase === "champion") {
        emmyHint = `👑 ¡Campeón Copa Carlos Paz (Temp. ${emmySummary.season})! Podés jugar otra copa con Emmy.`;
        emmyDone = true;
      } else if (emmySummary.phase === "knockout") {
        emmyHint = `🏆 ${emmySummary.roundName} vs ${emmySummary.rivalName}. ${scheduleTag}`;
      } else if (emmySummary.phase === "eliminated") {
        emmyHint = `💔 Eliminado (${emmySummary.elimReason}). Hablá con Emmy para arrancar nueva copa.`;
      } else {
        emmyHint = `📊 Liga Temp. ${emmySummary.season} · Fecha ${emmySummary.leagueRound + 1}/4 (${emmySummary.rank}° · ${emmySummary.pts} pts) vs ${emmySummary.rivalName}. ${scheduleTag}`;
      }
    } else if (f.isEmmyBeaten) {
      emmyHint = "👑 ¡Campeón Copa Carlos Paz!";
      emmyDone = true;
    }

    let danyHint = "Buscá a Dany en La Peatonal o Firenze.";
    if (f.danyQuestState === 1) {
      danyHint =
        f.danyNextNightDay > f.currentDay
          ? `Volvé con Dany de noche a partir del Día ${f.danyNextNightDay}.`
          : "¡Pasá de noche por Firenze/Peatonal para la sesión de fotos!";
    } else if (f.danyQuestState >= 2) {
      danyHint = "Sesión completada (+120 Ortizas).";
    }

    return [
      {
        id: "celu",
        label: "Conseguir el celular",
        done: f.isPacoBeaten || f.hasCellphone,
        hint: "Arrancá hablando con tu abuela en la cuadra."
      },
      {
        id: "pelea",
        label: "Desbloquear modo pelea",
        done: f.isCombatUnlocked,
        hint: "Dá una vuelta por la Plaza del Cucú."
      },
      {
        id: "ian",
        label: "Desafío en La Terminal",
        done: f.hasIanBeaten,
        hint: "Pasá por La Terminal a ver quién anda tirando cortes."
      },
      {
        id: "nico",
        label: "Calibrar el dron PID de Nico",
        done: f.isNicoBeaten,
        hint: "Visitá a Nico por el Puente Oeste."
      },
      {
        id: "gian",
        label: "Resolver EigenFlow de Gian",
        done: f.isGianBeaten,
        hint: "Visitá a Gian por el Puente Este."
      },
      {
        id: "nacho",
        label: "Enfrentar a Nacho en Arístides",
        done: f.isNachoBeaten,
        hint: "Pasate por Calle Arístides."
      },
      {
        id: "emmy",
        label: "Copa Carlos Paz Futsal (Emmy DT)",
        done: emmyDone,
        hint: emmyHint
      },
      {
        id: "dany",
        label:
          f.danyOutOfTownState >= 1 || f.danyCarQuestState >= 1
            ? "Escapada a Córdoba con Dany"
            : "Sesión privada con Dany",
        done: f.danyOutOfTownState >= 3 || f.danyCordobaDone,
        hint:
          f.danyOutOfTownState >= 3 || f.danyCordobaDone
            ? "💋 ¡Escapada a Córdoba completada con beso incluido!"
            : f.danyCarQuestState === 1
            ? "🚗 La Kangoo de Dany murió: rebuscatelas por Carlos Paz para conseguir un auto."
            : f.danyCarQuestState === 2
            ? "🚗 ¡Auto listo! Volvé con Dany para arrancar a Córdoba."
            : f.danyOutOfTownState >= 1
            ? "🚗 Dany te escribió para pasarla a buscar a la MAÑANA."
            : danyHint
      },
      {
        id: "mayor",
        label: "Intendente de Carlos Paz (Batalla Royale)",
        done: f.isMayorOfCarlosPaz,
        hint: f.isMayorOfCarlosPaz
          ? "🏛️ ¡Sos Intendente! 40% OFF en Tienda, +45/día en Tesorería, 🚓 Refuerzos y 🚨 Decreto."
          : "Ganale a la Batalla Royale policial para asumir como Intendente de Facto."
      },
      {
        id: "cordoba",
        label: `Cohete StarCucú X-1 (${f.rocketParts.length}/3 piezas)`,
        done: f.rocketUnlocked,
        hint: f.rocketUnlocked
          ? "🚀 ¡Cohete listo! Llamalo desde el Celular para volar GRATIS a todo el país."
          : f.cordobaUnlocked
          ? "Recorré Córdoba y hablá con la gente para descubrir las 3 piezas del prototipo."
          : "Completá los desafíos de Nico y Gian y fijate quién aparece."
      },
      {
        id: "milei",
        label: "Audiencia Presidencial en Buenos Aires",
        done: f.mileiChallengeCompleted,
        hint: f.mileiChallengeCompleted
          ? "🏅🇦🇷 ¡LEYENDA NACIONAL! Recibiste la Medalla Honorífica."
          : "Cohete despegado + Copa Futsal + Intendente para que te reciban en Casa Rosada."
      },
      {
        id: "zebra",
        label: `Juntar 500 Ortizas (${f.ortizas}/500)`,
        done: f.ortizas >= 500,
        hint: f.ortizas >= 500 ? "¡Ya las tenés! Andá al reloj del Cucú para entrar a Zebra." : "Sumá Ortizas explorando, peleando y hablando por la ciudad."
      }
    ];
  }, [snapshotData, flags]);

  const triggerReadBeat = () => {
    setChatReadLocked(true);
    const tid = window.setTimeout(() => setChatReadLocked(false), 620);
    typingTimeoutsRef.current.push(tid);
  };

  const openChat = (chatId: string) => {
    clearTypingTimers();
    choiceInFlightRef.current = false;
    setTypingGirlId(null);
    setActiveChat(chatId);
    if (chatId === "emmy") {
      setReadNonGirlKeys((prev) => ({ ...prev, [`emmy_d${flags.currentDay}`]: true }));
      return;
    }
    if (chatId === "abuela" && flags.ortizas >= 500) {
      setReadNonGirlKeys((prev) => ({ ...prev, abuela_500: true }));
      return;
    }
    if (chatId.startsWith("favor_")) {
      const st = (flags.npcFavors && flags.npcFavors[chatId]) || "offered";
      setReadNonGirlKeys((prev) => ({ ...prev, [`${chatId}_${st}`]: true }));
      return;
    }
    const girl = GIRL_CHATS.find((g) => g.id === chatId);
    if (!girl) return;
    triggerReadBeat();
    setWhatsappProgress((prev) => {
      const current = prev[chatId] || buildInitialGirlProgress(girl);
      if (current.read) return prev;
      const updated = { ...prev, [chatId]: { ...current, read: true } };
      (window as any).whatsappProgress = updated;
      return updated;
    });
  };

  const handleGirlChoice = (girl: GirlChatDefinition, choice: GirlChatChoice) => {
    // Synchronous ref lock prevents rapid double-tap duplicate message sends!
    if (choiceInFlightRef.current || typingGirlId || chatReadLocked) return;
    choiceInFlightRef.current = true;
    clearTypingTimers();
    setTypingGirlId(girl.id);

    const sentTime = getWaClockTime();
    const currentProgress = whatsappProgress[girl.id] || buildInitialGirlProgress(girl, sentTime);
    const currentAttempt = currentProgress.attempt || 0;
    const isGhosted = choice.nextNode === GHOSTED_NODE_ID;
    const slippedThisTurn = !isGhosted && isSlipNode(choice.nextNode);
    const nextMistakes = (currentProgress.mistakes || 0) + (slippedThisTurn ? 1 : 0);

    setWhatsappProgress((prev) => {
      const current = prev[girl.id] || buildInitialGirlProgress(girl, sentTime);
      const updated: Record<string, GirlChatProgress> = {
        ...prev,
        [girl.id]: {
          ...current,
          read: true,
          mistakes: nextMistakes,
          history: [...current.history, { sender: "rami", text: choice.ramiText, time: sentTime }]
        }
      };
      (window as any).whatsappProgress = updated;
      return updated;
    });

    const nextNodeObj = isGhosted
      ? buildGhostedNode(girl.id, currentAttempt)
      : girl.nodes[choice.nextNode];
    if (!nextNodeObj) {
      choiceInFlightRef.current = false;
      setTypingGirlId(null);
      return;
    }

    const incomingLines = nextNodeObj.incoming || [];
    const hasMultiple = incomingLines.length > 1;

    const finalizeNode = (linesToAppend: string[], isFinalBatch: boolean) => {
      const w = window as any;
      const replyTime = getWaClockTime();
      let shouldAward = false;
      const rawReward = isFinalBatch ? nextNodeObj.rewardOrtizas || 0 : 0;
      const rewardAmount = computeChatReward(rawReward, nextMistakes, isGhosted);
      const isNodeCompleted = isFinalBatch && (isGhosted || !nextNodeObj.choices || nextNodeObj.choices.length === 0);

      setWhatsappProgress((prev) => {
        const current = prev[girl.id] || buildInitialGirlProgress(girl, replyTime);
        const alreadyRewarded = !!current.rewarded;
        if (rewardAmount > 0 && !alreadyRewarded) {
          shouldAward = true;
        }
        const incomingMsgs = linesToAppend.map((text) => ({ sender: "her" as const, text, time: replyTime }));
        const updated: Record<string, GirlChatProgress> = {
          ...prev,
          [girl.id]: {
            ...current,
            read: true,
            mistakes: nextMistakes,
            currentNode: isFinalBatch ? choice.nextNode : current.currentNode,
            history: [...current.history, ...incomingMsgs],
            rewarded: alreadyRewarded || rewardAmount > 0,
            completed: current.completed || isNodeCompleted,
            failed: isFinalBatch ? isGhosted : current.failed,
            failedDay: isFinalBatch && isGhosted ? flags.currentDay : current.failedDay,
            failedPhase: isFinalBatch && isGhosted ? flags.currentPhase : current.failedPhase,
            completedAt: isNodeCompleted ? Date.now() : current.completedAt,
            completedDay: isNodeCompleted ? flags.currentDay : current.completedDay
          }
        };
        w.whatsappProgress = updated;
        return updated;
      });
      touchContactActivity(girl.id);

      if (girl.id === "girl_dany_trip" && isFinalBatch && (w.danyOutOfTownState || 0) === 1) {
        w.danyOutOfTownState = 2;
        if (w.syncGameHUD) w.syncGameHUD();
      }

      if (isFinalBatch && isGhosted) {
        if (w.showNotification) {
          w.showNotification(`👀 ${girl.name} te clavó el visto (0 Ortizas). Probá en otro horario leyendo bien!`);
        }
      } else if (shouldAward && rewardAmount > 0) {
        if (w.QuestSystem && typeof w.QuestSystem.addOrtizas === "function") {
          w.QuestSystem.addOrtizas(rewardAmount, false);
        }
        if (w.AudioEngine && typeof w.AudioEngine.play === "function") {
          w.AudioEngine.play("coin");
        }
        if (w.showNotification) {
          const suffix = nextMistakes > 0 ? " (recuperada tras tropiezo)" : " (lectura perfecta!)";
          w.showNotification(`🔥 +${rewardAmount} Ortizas de ${girl.name}${suffix}`);
        }
        if (w.syncGameHUD) {
          w.syncGameHUD();
        }
      } else if (isFinalBatch && !isNodeCompleted) {
        triggerReadBeat();
      }
    };

    const t1 = window.setTimeout(() => {
      if (hasMultiple) {
        finalizeNode([incomingLines[0]], false);
        const t2 = window.setTimeout(() => {
          choiceInFlightRef.current = false;
          setTypingGirlId(null);
          finalizeNode(incomingLines.slice(1), true);
        }, 720);
        typingTimeoutsRef.current.push(t2);
      } else {
        choiceInFlightRef.current = false;
        setTypingGirlId(null);
        finalizeNode(incomingLines, true);
      }
    }, 480);
    typingTimeoutsRef.current.push(t1);
  };

  const handleEmmyAskTable = () => {
    const w = window as any;
    const t = getWaClockTime();
    const rawState = w.EmmyTournamentSync && typeof w.EmmyTournamentSync.read === "function"
      ? w.EmmyTournamentSync.read()
      : null;
    const summary = w.EmmyTournamentSync && typeof w.EmmyTournamentSync.getSummary === "function"
      ? w.EmmyTournamentSync.getSummary()
      : null;
    const teamNames: Record<string, string> = (w.EmmyTournamentSync && w.EmmyTournamentSync.TEAM_NAMES) || {};

    let snap: EmmyTourneySnapshot | null = null;
    if (rawState || summary) {
      const sortedStandings = Array.isArray(rawState?.standings)
        ? [...rawState.standings]
            .sort((a: any, b: any) => {
              if (b.pts !== a.pts) return b.pts - a.pts;
              return (b.gf - b.gc) - (a.gf - a.gc);
            })
            .map((row: any) => ({
              id: row.key,
              name: teamNames[row.key] || row.key,
              pts: Number(row.pts || 0),
              gf: Number(row.gf || 0),
              ga: Number(row.gc || 0),
              pj: Number(row.pj || 0)
            }))
        : [];
      snap = {
        phase: summary?.phase || rawState?.phase || "league",
        matchday: (summary?.leagueRound ?? rawState?.leagueRound ?? 0) + 1,
        nextMatchDay: flags.emmyNextMatchDay || 1,
        standings: sortedStandings,
        nextRivalName: summary?.rivalName || "el rival",
        roundName: summary?.roundName || "Fecha 1 / 4"
      };
    }

    const reply = formatEmmyTableMessage(snap, flags.currentDay, flags.currentPhase);
    setEmmyChatLog((prev) => [
      ...prev,
      { sender: "rami", text: "Che vendehumo, pasame la tabla y cuándo jugamos.", time: t },
      { sender: "emmy", text: reply, time: t }
    ]);
    touchContactActivity("emmy");
  };

  const handleEmmyScamAction = (mode: "pay" | "roast" | "haggle") => {
    if (emmyScamResolvedDays[flags.currentDay]) return;
    const w = window as any;
    const t = getWaClockTime();
    const scam = pickEmmyScamForDay(flags.currentDay);
    const currOrt = w.QuestSystem ? w.QuestSystem.ortizasCollected || 0 : flags.ortizas;

    if (mode === "pay" || mode === "haggle") {
      const cost = mode === "pay" ? scam.cost : scam.haggleCost;
      if (currOrt < cost) {
        setEmmyChatLog((prev) => [
          ...prev,
          { sender: "rami", text: `Te iba a pasar ${cost} Ortizas pero no tengo un mango partido al medio.`, time: t },
          { sender: "emmy", text: "Seco total saliste Rami... andá a fajar un par de zombies y volvé con billetes.", time: t }
        ]);
        return;
      }
      if (w.QuestSystem && typeof w.QuestSystem.spendOrtizas === "function") {
        w.QuestSystem.spendOrtizas(cost);
      } else if (w.QuestSystem) {
        w.QuestSystem.ortizasCollected = Math.max(0, (w.QuestSystem.ortizasCollected || 0) - cost);
        if (w.syncGameHUD) w.syncGameHUD();
      }
      setEmmyScamResolvedDays((prev) => ({ ...prev, [flags.currentDay]: true }));
      setEmmyChatLog((prev) => [
        ...prev,
        {
          sender: "rami",
          text:
            mode === "pay"
              ? `Tomá tus ${cost} Ortizas, ladrón de guante blanco. Más vale que ganemos.`
              : `No te pago ${scam.cost} ni mamado. Te transfiero ${cost} y dame factura AFIP.`,
          time: t
        },
        { sender: "emmy", text: mode === "pay" ? scam.payReply : scam.haggleReply, time: t }
      ]);
      if (w.showNotification) w.showNotification(`💸 Le transferiste ${cost} Ortizas a Emmy DT (estafador serial).`);
    } else {
      setEmmyScamResolvedDays((prev) => ({ ...prev, [flags.currentDay]: true }));
      setEmmyChatLog((prev) => [
        ...prev,
        { sender: "rami", text: "JAJAJA ¿en serio me mangueás para eso? Laburá un día en tu vida, fantasma.", time: t },
        { sender: "emmy", text: scam.roastReply, time: t }
      ]);
      if (w.showNotification) w.showNotification("🔥 Lo descansaste a Emmy DT gratis y te ahorraste las Ortizas!");
    }
    touchContactActivity("emmy");
  };

  const handleFavorAction = (favorId: FavorId, action: "accept" | "roast") => {
    const w = window as any;
    const t = getWaClockTime();
    const def = NPC_FAVORS[favorId];
    const pitch = FAVOR_PITCHES[favorId];
    if (action === "accept") {
      if (!w.npcFavors || typeof w.npcFavors !== "object") w.npcFavors = {};
      w.npcFavors[favorId] = "accepted";
      setFlags((prev) => ({
        ...prev,
        npcFavors: { ...prev.npcFavors, [favorId]: "accepted" }
      }));
      setFavorChatLogs((prev) => ({
        ...prev,
        [favorId]: [
          ...(prev[favorId] || []),
          { sender: "rami", text: pitch.acceptRami, time: t },
          { sender: "npc", text: pitch.acceptNpc, time: t }
        ]
      }));
      if (w.showNotification) {
        w.showNotification(`📌 Favor aceptado (${def.senderName}): ${def.summary} (+${def.rewardOrtizas} Ortizas)`);
      }
      if (w.syncGameHUD) w.syncGameHUD();
    } else {
      setFavorChatLogs((prev) => ({
        ...prev,
        [favorId]: [
          ...(prev[favorId] || []),
          { sender: "rami", text: pitch.roastRami, time: t },
          { sender: "npc", text: pitch.roastNpc, time: t }
        ]
      }));
    }
    touchContactActivity(favorId);
  };

  const resetGirlChat = (girl: GirlChatDefinition) => {
    if (typingGirlId) return;
    triggerReadBeat();
    setWhatsappProgress((prev) => {
      const current = prev[girl.id];
      const fresh = buildInitialGirlProgress(girl);
      const updated: Record<string, GirlChatProgress> = {
        ...prev,
        [girl.id]: {
          ...fresh,
          read: true,
          mistakes: 0,
          failed: false,
          failedDay: undefined,
          failedPhase: undefined,
          attempt: (current?.attempt || 0) + 1,
          rewarded: current ? current.rewarded : false,
          completedAt: current?.completedAt,
          completedDay: current?.completedDay
        }
      };
      (window as any).whatsappProgress = updated;
      return updated;
    });
  };

  const getMapName = (mapId: number) => {
    const maps: { [key: number]: string } = {
      1: "🛌 Dormitorio de Rami",
      2: "🏘️ Cuadra de Rami",
      3: "🌊 La Costanera",
      4: "🍻 La Peatonal",
      5: "⛲ Plaza del Cucú",
      6: "🥪 Sanguchería Firenze",
      7: "💻 El Ciber",
      8: "🎸 Calle Arístides",
      9: "🚌 Terminal (Ian)",
      10: "🌉 Puente Oeste",
      11: "🌉 Puente Sur",
      12: "🌉 Puente Este",
      13: "🛸 Casa de Nico",
      14: "🌀 Casa de Gian",
      15: "⚽ Cancha de Emmy",
      16: "🎧 Fiesta Electro",
      17: "🏥 Clínica Médica",
      20: "👮 Operativo Muni",
      21: "🚀 Sede Elon (Córdoba)",
      22: "🌳 Parque Sarmiento (Cba)",
      23: "⛲ Nueva Córdoba",
      24: "🏛️ La Cañada (Córdoba)",
      25: "🎨 Barrio Güemes (Cba)",
      26: "🇦🇷 Casa Rosada (Bs. As.)",
      27: "🛸 Cima del Cerro Uritorco",
      28: "📢 Patio Olmos & Asambleas",
      29: "⚡ Pico del Uritorco (Arena)",
      30: "🗼 Av. 9 de Julio & Obelisco",
      31: "🌿 Palermo Soho & Bosques",
      32: "🎨 Caminito & La Boca",
      33: "🏛️ Salón Blanco (Ceremonia)",
      34: "⚔️ Arena del Juicio Final"
    };
    return maps[mapId] || `Mapa ${mapId}`;
  };

  const getSaveSlots = () => {
    const slots = [];
    for (let i = 1; i <= 5; i++) {
      const data = localStorage.getItem(`rami_save_${i}`);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          slots.push({
            slot: i,
            empty: false,
            mapId: parsed.mapId,
            hp: Math.round(parsed.hp ?? 100),
            maxHp: parsed.maxHp ?? 100,
            ortizas: parsed.ortizas ?? 0,
            day: parsed.currentDay ?? 1,
            hasPhone: !!(parsed.hasCellphone || parsed.isPacoBeaten),
            timestamp: parsed.timestamp ? new Date(parsed.timestamp).toLocaleString("es-AR") : "Guardado antiguo"
          });
        } catch (e) {
          slots.push({ slot: i, empty: true });
        }
      } else {
        slots.push({ slot: i, empty: true });
      }
    }
    return slots;
  };

  const refreshSlots = () => {
    setSaveSlots(getSaveSlots());
  };

  const handleNewGame = () => {
    const w = window as any;
    clearTypingTimers();
    choiceInFlightRef.current = false;
    setTypingGirlId(null);
    setEmmyChatLog([]);
    setEmmyScamResolvedDays({});
    setFavorChatLogs({});
    setContactActivityAt({});
    setReadNonGirlKeys({});
    setRocketDrawerOpen(false);
    setFinaleOverlay(null);
    setMiguelHeistOpen(false);
    lastObservedDayRef.current = 1;
    lastObservedOrtizas500Ref.current = false;
    w.whatsappLastArrivalAt = 0;
    if (w.resetFullGameState) {
      w.resetFullGameState();
    }
    setWhatsappProgress({});
    setShowStartMenu(false);
    setShowSaveMenu(false);
    setActiveChat(null);
    setPhoneTab("whatsapp");
    w.currentSaveSlot = 1;
    if (w.startGameIntro) {
      w.startGameIntro();
    }
    if (w.showNotification) {
      w.showNotification("🎮 ¡Nueva aventura iniciada!");
    }
  };

  const handleLoadGame = (slot: number) => {
    const w = window as any;
    w.currentSaveSlot = slot;
    if (w.SaveSystem) {
      w.SaveSystem.load(slot);
    }
  };

  const handleSaveGame = (slot: number) => {
    const w = window as any;
    w.currentSaveSlot = slot;
    if (w.SaveSystem) {
      w.SaveSystem.save(slot);
    }
  };

  useEffect(() => {
    refreshSlots();
    (window as any).refreshSaveSlots = refreshSlots;
    (window as any).ReactLoadFinished = () => {
      setShowStartMenu(false);
      setShowSaveMenu(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "p" || e.key === "Escape") {
        if (!showStartMenu && loaded) {
          setShowSaveMenu((prev) => !prev);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      delete (window as any).refreshSaveSlots;
      delete (window as any).ReactLoadFinished;
    };
  }, [showStartMenu, loaded]);

  useEffect(() => {
    const loadScriptSequential = async () => {
      const scripts = [
        { src: "/js/vip_dialogues.js", p: 15, check: () => !!(window as any).VipDialogueManager },
        { src: "/js/dialogue.js", p: 30, check: () => !!(window as any).DialogueEngine },
        { src: "/js/map.js", p: 50, check: () => !!(window as any).MapSystem },
        { src: "/js/player.js", p: 70, check: () => !!(window as any).Player },
        { src: "/js/expansion.js", p: 85, check: () => !!(window as any).ExpansionSystem },
        { src: "/js/main.js", p: 100, check: () => !!(window as any).TransitionSystem }
      ];

      for (const item of scripts) {
        try {
          if (item.check()) {
            setProgress(item.p);
            continue;
          }

          await new Promise<void>((resolve, reject) => {
            const existingScript = document.querySelector(`script[src="${item.src}"]`) as HTMLScriptElement;
            if (existingScript) {
              if (item.check()) {
                setProgress(item.p);
                resolve();
              } else {
                existingScript.addEventListener("load", () => {
                  setProgress(item.p);
                  resolve();
                });
                existingScript.addEventListener("error", () => {
                  reject(new Error(`No se pudo cargar el script existente: ${item.src}`));
                });
                setTimeout(() => {
                  if (item.check() || document.readyState === "complete") {
                    setProgress(item.p);
                    resolve();
                  }
                }, 1000);
              }
              return;
            }

            const script = document.createElement("script");
            script.src = item.src;
            script.async = false;
            script.onload = () => {
              setProgress(item.p);
              resolve();
            };
            script.onerror = () => {
              reject(new Error(`No se pudo cargar el script: ${item.src}`));
            };
            document.body.appendChild(script);
          });
        } catch (err: any) {
          setError(err.message || "Error al cargar los módulos del juego.");
          return;
        }
      }

      setTimeout(() => {
        setLoaded(true);
        if ((window as any).syncGameHUD) {
          (window as any).syncGameHUD();
        }
      }, 250);
    };

    loadScriptSequential();
  }, []);

  const triggerFullscreen = () => {
    const w = window as any;
    if (w.toggleFullscreen) {
      w.toggleFullscreen();
    }
  };

  const triggerMute = () => {
    const w = window as any;
    if (w.AudioEngine) {
      const next = w.AudioEngine.toggleMute();
      setIsMuted(next);
    }
  };

  const triggerPhone = (status: boolean) => {
    const w = window as any;
    if (status && !w.isIanRaceActive) {
      setPhoneTab("whatsapp");
      setActiveChat(null);
    }
    if (w.toggleRamiPhone) {
      w.toggleRamiPhone(status);
    }
  };

  const nextWeapon = () => {
    const w = window as any;
    if (w.CombatSystem && w.CombatSystem.nextWeapon) {
      w.CombatSystem.nextWeapon();
    }
  };

  const toggleCombat = () => {
    const w = window as any;
    if (w.CombatSystem && w.CombatSystem.toggleCombat) {
      w.CombatSystem.toggleCombat();
    }
  };

  const triggerPhoneJump = () => {
    const w = window as any;
    if (w.triggerPhoneJump) {
      w.triggerPhoneJump();
    }
  };

  const updateMobileSettings = useCallback((patch: Partial<MobileGameplaySettings>) => {
    setMobileSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetMobileSettings = useCallback(() => {
    setMobileSettings({ ...DEFAULT_MOBILE_SETTINGS });
  }, []);

  const cycleGamepadMode = () => {
    setMobileSettings((prev) => ({
      ...prev,
      gamepadMode: prev.gamepadMode === "auto" ? "show" : prev.gamepadMode === "show" ? "hide" : "auto"
    }));
  };

  const allMapNodes = useMemo(() => [...MAP_NODES, ...CORDOBA_NODES, ...BSAS_NODES], []);

  const inspectedNode = useMemo(
    () => allMapNodes.find((m) => m.id === (selectedMapNode ?? flags.currentMapId)) || MAP_NODES[0],
    [allMapNodes, selectedMapNode, flags.currentMapId]
  );

  const effectiveShopPrice = (baseCost: number) =>
    flags.isMayorOfCarlosPaz ? Math.max(1, Math.round(baseCost * 0.6)) : baseCost;

  const launchRocketToNode = (node: MapNode) => {
    const w = window as any;
    if (!w.ExpansionSystem || !flags.rocketUnlocked) return;
    setRocketDrawerOpen(false);
    if (w.toggleRamiPhone) w.toggleRamiPhone(false);
    w.ExpansionSystem.travelViaRocket(node.id, node.tx ?? 7, node.ty ?? 8, node.name);
  };

  const activePhaseVips = useMemo(() => {
    const w = window as any;
    if (w.VipDialogueManager && typeof w.VipDialogueManager.getActiveVipsForPhase === "function") {
      return w.VipDialogueManager.getActiveVipsForPhase(flags.currentPhase) as {
        id: string;
        name: string;
        vibe: string;
        mapId: number;
        zoneName: string;
        sprite: string;
      }[];
    }
    return [];
  }, [flags.currentPhase, loaded]);

  const handleAwardCucuOrtizas = (amount: number, roundReached: number) => {
    if (amount <= 0) return;
    const w = window as any;
    if (w.QuestSystem && typeof w.QuestSystem.addOrtizas === "function") {
      w.QuestSystem.addOrtizas(amount, false);
    }
    if (w.AudioEngine && typeof w.AudioEngine.play === "function") {
      w.AudioEngine.play("coin");
    }
    if (w.triggerHaptic) {
      w.triggerHaptic([14, 24, 18]);
    }
    if (w.showNotification) {
      w.showNotification(`⚡ Cucú Bounce (Ronda ${roundReached}): +${amount} Ortizas`);
    }
    if (w.syncGameHUD) {
      w.syncGameHUD();
    }
  };

  const activeGirl = useMemo(
    () => (activeChat ? GIRL_CHATS.find((g) => g.id === activeChat) || null : null),
    [activeChat]
  );
  const activeGirlProgress = activeGirl ? whatsappProgress[activeGirl.id] || buildInitialGirlProgress(activeGirl) : null;
  const activeGirlChoices = useMemo(() => {
    if (!activeGirl || !activeGirlProgress || activeGirlProgress.failed) return [];
    return getEffectiveNodeChoices(
      activeGirl,
      activeGirlProgress.currentNode,
      activeGirlProgress.attempt || 0
    );
  }, [activeGirl, activeGirlProgress]);
  const activeNpcContact = useMemo(
    () => (activeChat && !activeGirl ? visibleContacts.find((c) => c.id === activeChat) || null : null),
    [activeChat, activeGirl, visibleContacts]
  );

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#0c0d14] text-red-400 font-sans p-6 text-center">
        <div className="text-2xl font-extrabold mb-4">⚠️ ERROR DE INICIALIZACIÓN</div>
        <div className="bg-red-950/40 border border-red-500 rounded-lg p-4 max-w-md mb-6 text-sm text-red-200 leading-relaxed">
          {error}
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-[#ffb703] text-black font-bold rounded-lg hover:bg-[#ffa200] transition active:scale-95 min-h-[44px]"
        >
          REINTENTAR CARGA
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#000000]">
      {/* Loading Overlay */}
      {!loaded && (
        <div className="absolute inset-0 z-[99999] flex flex-col items-center justify-center bg-[#0c0d14] text-[#ffb703] font-sans p-6 select-none">
          <div className="text-lg sm:text-xl mb-5 font-extrabold tracking-wide">
            Cargando Carlos Paz RPG...
          </div>
          <div className="w-60 bg-gray-950 h-3 rounded-full border-2 border-[#ffb703]/60 overflow-hidden shadow-[0_0_15px_rgba(255,183,3,0.2)]">
            <div
              className="bg-[#ffb703] h-full transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-4 text-sm text-slate-300 text-center max-w-xs leading-relaxed">
            {progress < 50
              ? "Cargando diálogos de Carlos Paz..."
              : progress < 75
              ? "Trazando calles de la Costanera..."
              : "Sincronizando el Cucú..."}
          </div>
        </div>
      )}

      {/* Main Game Shell */}
      <div id="game-container" style={{ visibility: loaded ? "visible" : "hidden" }}>
        {/* TOP HUD BAR */}
        <div
          className="absolute left-2 right-2 flex justify-between items-start gap-2 z-[100] pointer-events-none"
          style={{ top: "calc(8px + env(safe-area-inset-top))" }}
        >
          {/* Top-Left Utility Cluster */}
          <div className="flex flex-col items-start gap-1.5 pointer-events-auto">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => {
                  refreshSlots();
                  setShowSaveMenu((prev) => !prev);
                }}
                className="min-h-[36px] px-3 py-1.5 font-sans text-xs font-extrabold tracking-wide text-white bg-[#0284c7] border-2 border-[#38bdf8] outline outline-2 outline-black rounded-lg shadow-md hover:bg-[#0369a1] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                title="Pausa / Partida (Esc o P)"
              >
                💾 PARTIDA
              </button>
              <button
                onClick={triggerMute}
                aria-label={isMuted ? "Activar audio" : "Silenciar audio"}
                title={isMuted ? "Activar audio" : "Silenciar audio"}
                className="min-h-[36px] min-w-[38px] px-2.5 py-1.5 font-sans text-sm font-bold text-white bg-slate-900/90 border-2 border-slate-500 outline outline-2 outline-black rounded-lg shadow-md hover:bg-slate-800 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                {isMuted ? "🔇" : "🔊"}
              </button>
              <button
                id="fullscreen-btn"
                onClick={triggerFullscreen}
                aria-label="Pantalla completa"
                title="Pantalla completa"
                className="!m-0"
              >
                ⛶<span className="hidden sm:inline"> COMPLETA</span>
              </button>
            </div>
            {hasCellphone && (
              <button
                id="phone-trigger-btn"
                onClick={() => triggerPhone(true)}
              >
                <span>📱<span className="hidden sm:inline"> CELULAR</span></span>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold leading-none border border-black">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Top-Right Stats Cluster */}
          <div className="flex flex-col items-end gap-1.5 pointer-events-auto max-w-[65vw] sm:max-w-none">
            <div id="hud-top" className="flex-wrap justify-end">
              {flags.isMayorOfCarlosPaz && (
                <span
                  className="font-sans text-[11px] font-black text-slate-950 px-1.5 sm:px-2 py-0.5 border border-yellow-200 rounded-md bg-gradient-to-r from-amber-400 to-yellow-300 inline-flex items-center tracking-wide whitespace-nowrap shadow-sm"
                  title="Intendente de Facto de Villa Carlos Paz (+40 Max HP, +25% Daño, 40% OFF, +45 Ortizas/día, 🚓 Refuerzos Policiales)"
                >
                  👑 <span className="hidden sm:inline">INTENDENTE</span><span className="sm:hidden">INT.</span>
                </span>
              )}
              <span
                id="hud-time-of-day"
                className="font-sans text-[11px] sm:text-xs font-extrabold text-yellow-200 px-1.5 sm:px-2 py-0.5 border border-[#ffa200] rounded-md bg-black/65 inline-flex items-center tracking-wide whitespace-nowrap"
              >
                🌞 DÍA 1
              </span>
              <div id="hud-ortizas">
                💰 <span id="ortizas-val">0</span>
              </div>
              <div id="hud-quest">
                <span id="quest-text"></span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {flags.isMayorOfCarlosPaz && flags.isCombatUnlocked && (
                <>
                  <button
                    onClick={() => {
                      (window as any).CombatSystem?.triggerMayorBackup();
                      const rem = (window as any).CombatSystem?.getMayorBackupRemainingSec?.() || 0;
                      setMayorBackupRemSec(rem);
                    }}
                    disabled={mayorBackupRemSec > 0}
                    className={`min-h-[30px] px-2 sm:px-2.5 py-1 font-sans text-[11px] font-extrabold border-2 outline outline-2 outline-black rounded-lg shadow-md transition whitespace-nowrap ${
                      mayorBackupRemSec > 0
                        ? "text-slate-300 bg-slate-800 border-slate-500 cursor-not-allowed opacity-80"
                        : "text-sky-100 bg-gradient-to-b from-blue-700 to-indigo-900 border-sky-300 hover:brightness-110 active:scale-95 cursor-pointer"
                    }`}
                    title="Poder de Intendente: Llamar 2 Policías Aliados por 25s (Recarga 75s)"
                  >
                    {mayorBackupRemSec > 0 ? `🚓 ${mayorBackupRemSec}s` : <>🚓<span className="hidden sm:inline"> REFUERZOS</span></>}
                  </button>
                  <button
                    onClick={() => (window as any).CombatSystem?.triggerMayorCurfew()}
                    className="min-h-[30px] px-2 sm:px-2.5 py-1 font-sans text-[11px] font-extrabold text-amber-100 bg-gradient-to-b from-amber-700 to-amber-900 border-2 border-amber-300 outline outline-2 outline-black rounded-lg shadow-md hover:brightness-110 active:scale-95 transition cursor-pointer whitespace-nowrap"
                    title="Poder de Intendente: Decreto de Toque de Queda (Aturde y daña a todos los enemigos cercanos)"
                  >
                    🚨<span className="hidden sm:inline"> DECRETO</span>
                  </button>
                </>
              )}
              <div id="weapon-hud">
                <div className="weapon-hud-inner">
                  <span className="hp-label text-xs font-extrabold">💖 HP</span>
                  <div className="hp-bar-outer">
                    <div id="combat-hp-fill"></div>
                  </div>
                  <span id="combat-hp-text" className="text-xs font-bold whitespace-nowrap">
                    100/100
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Retro Smartphone OS Overlay */}
        <div id="retro-phone-container">
          <div id="retro-phone-body" className="relative">
            <button
              id="retro-phone-close"
              onClick={() => triggerPhone(false)}
              aria-label="Cerrar celular"
            >
              ×
            </button>

            <div id="retro-phone-screen" className="relative">
              {/* Phone Status Bar */}
              <div id="phone-status-bar">
                <span>📶 CLARO</span>
                <span id="phone-status-time">16:20</span>
                <span>🔋 99%</span>
              </div>

              {/* Always-Available Rocket Call Bar once StarCucú X-1 is unlocked */}
              {!isIanRaceActive && flags.rocketUnlocked && (
                <button
                  type="button"
                  data-testid="phone-call-rocket-btn"
                  onClick={() => setRocketDrawerOpen((prev) => !prev)}
                  className="w-full shrink-0 flex items-center justify-between gap-2 px-2.5 py-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-sans font-black text-[10.5px] border-b border-yellow-200 cursor-pointer hover:brightness-105 active:scale-[0.99] transition"
                >
                  <span className="truncate">🚀 COHETE STARCUCÚ X-1</span>
                  <span className="shrink-0 bg-slate-950 text-amber-300 px-1.5 py-0.5 rounded text-[9.5px] font-extrabold">
                    {rocketDrawerOpen ? "CERRAR ✕" : "VOLAR GRATIS ▾"}
                  </span>
                </button>
              )}

              {/* Moto 110 Canvas & Tap Bar (Exclusive to Ian's 110cc Race) */}
              <canvas
                id="phoneGameCanvas"
                width="220"
                height="230"
                style={{ display: isIanRaceActive ? "block" : "none" }}
              ></canvas>

              <button
                id="phone-tap-zone"
                style={{ display: isIanRaceActive ? "block" : "none" }}
              >
                💥 TOCÁ ACÁ O ESPACIO PARA SALTAR
              </button>

              {/* WhatsApp App */}
              {!isIanRaceActive && phoneTab === "whatsapp" && (
                <div className="flex-1 flex flex-col bg-[#111b21] text-[#e9edef] select-none min-h-0 font-sans">
                  {/* Authentic WhatsApp Top App Bar */}
                  <div className="flex items-center justify-between bg-[#202c33] px-2.5 py-2 border-b border-[#222e35] shrink-0">
                    {!activeChat ? (
                      <>
                        <span className="text-[#e9edef] font-bold text-[15px] tracking-tight pl-1">
                          WhatsApp
                        </span>
                        <div className="flex items-center gap-3 text-[#aebac1] pr-1">
                          <span className="text-[11px] font-semibold text-[#8696a0]">
                            {visibleContacts.length} chats
                          </span>
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                          </svg>
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="5" r="1.8" />
                            <circle cx="12" cy="12" r="1.8" />
                            <circle cx="12" cy="19" r="1.8" />
                          </svg>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <button
                            onClick={() => {
                              clearTypingTimers();
                              choiceInFlightRef.current = false;
                              setTypingGirlId(null);
                              setActiveChat(null);
                            }}
                            aria-label="Volver a chats"
                            className="min-w-[34px] min-h-[36px] flex items-center justify-center text-[#e9edef] hover:bg-white/10 rounded-full cursor-pointer active:scale-95 transition"
                          >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M15 18l-6-6 6-6" />
                            </svg>
                          </button>
                          <div className="w-8 h-8 rounded-full bg-[#2a3942] border border-white/10 flex items-center justify-center text-base shrink-0 relative">
                            <span>{activeGirl?.avatar || activeNpcContact?.avatar}</span>
                            {(activeGirl || activeNpcContact?.isInteractiveNpc) && (
                              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#00a884] border-2 border-[#202c33]" />
                            )}
                          </div>
                          <div className="flex flex-col items-start leading-tight min-w-0 ml-1">
                            <span className="text-[13.5px] font-semibold text-[#e9edef] truncate max-w-[140px]">
                              {activeGirl?.name || activeNpcContact?.name}
                            </span>
                            <span
                              className={`text-[11px] font-medium truncate max-w-[140px] ${
                                typingGirlId === activeChat || activeGirl || activeNpcContact?.isInteractiveNpc
                                  ? "text-[#00a884]"
                                  : "text-[#8696a0]"
                              }`}
                            >
                              {typingGirlId === activeChat
                                ? "escribiendo..."
                                : visibleContacts.find((c) => c.id === activeChat)?.status}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 text-[#aebac1] pr-1 shrink-0">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="23 7 16 12 23 17 23 7" />
                            <rect x="1" y="5" width="15" height="14" rx="2" />
                          </svg>
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                          </svg>
                        </div>
                      </>
                    )}
                  </div>

                  {!activeChat ? (
                    <div className="flex-1 overflow-y-auto bg-[#111b21] style-scrollbar min-h-0">
                      {/* VIP Facha Reputation Rank Card */}
                      <div
                        data-testid="vip-reputation-card"
                        className="mx-2.5 mt-2 mb-1 p-2 rounded-xl bg-gradient-to-r from-[#1d2b34] to-[#17242c] border border-emerald-500/35 text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11.5px] font-extrabold text-amber-300 truncate">
                            {vipRank.badge} {vipRank.title}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-300 shrink-0">
                            Facha {vipRank.score}{vipRank.nextMinScore ? `/${vipRank.nextMinScore}` : " MÁX"}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#aebac1] leading-snug mt-0.5">
                          {vipRank.perkSummary}
                        </div>
                      </div>

                      <div className="flex flex-col text-left">
                        {visibleContacts.map((chat) => (
                          <button
                            key={chat.id}
                            onClick={() => openChat(chat.id)}
                            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[58px] border-b border-[#222e35]/70 hover:bg-[#202c33]/75 active:bg-[#2a3942] transition-colors text-left cursor-pointer"
                          >
                            <div className="w-10 h-10 rounded-full bg-[#2a3942] border border-white/10 flex items-center justify-center text-xl shrink-0 relative">
                              <span>{chat.avatar}</span>
                              {((chat.isGirl && !chat.isCompleted) || chat.isInteractiveNpc) && (
                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#00a884] border-2 border-[#111b21]" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[13.5px] truncate text-[#e9edef]">
                                  {chat.name}
                                </span>
                                <span
                                  className={`text-[10.5px] shrink-0 font-medium ${
                                    chat.unread ? "text-[#00a884]" : "text-[#8696a0]"
                                  }`}
                                >
                                  {chat.badgeText || chat.lastTime || "Hoy"}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2 mt-0.5">
                                <p className="text-xs text-[#8696a0] truncate flex items-center gap-1 min-w-0">
                                  {chat.lastSender === "rami" && (
                                    <svg className="w-3.5 h-3.5 text-[#53bdeb] shrink-0" viewBox="0 0 16 15" fill="currentColor">
                                      <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.88a.32.32 0 0 1-.484.032l-.358-.325a.32.32 0 0 0-.484.032l-.378.48a.418.418 0 0 0 .036.54l1.32 1.267a.32.32 0 0 0 .484-.034l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.88a.32.32 0 0 1-.484.032L1.892 7.77a.366.366 0 0 0-.516.005l-.423.433a.364.364 0 0 0 .006.514l3.255 3.185a.32.32 0 0 0 .484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z" />
                                    </svg>
                                  )}
                                  <span className="truncate">{chat.lastMsg}</span>
                                </p>
                                {chat.unread ? (
                                  <span className="w-4 h-4 rounded-full bg-[#00a884] text-[#111b21] text-[10px] font-extrabold flex items-center justify-center shrink-0">
                                    1
                                  </span>
                                ) : chat.rewarded ? (
                                  <span className="text-[11px] shrink-0" title="Ortizas cobradas">
                                    💸
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col min-h-0 wa-wallpaper">
                      <div
                        ref={chatScrollRef}
                        className="flex-1 overflow-y-auto px-2.5 py-2 flex flex-col gap-1.5 text-left style-scrollbar min-h-0"
                      >
                        <div className="self-center my-1 px-2.5 py-0.5 rounded-lg bg-[#182229]/95 text-[#8696a0] text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                          HOY
                        </div>

                        {(activeGirlProgress?.history || activeNpcContact?.messages || []).map((m, idx) => {
                          const isRami = m.sender === "rami";
                          const msgTime = m.time || "16:20";
                          return (
                            <div
                              key={idx}
                              className={`flex flex-col max-w-[86%] rounded-lg px-2.5 py-1.5 shadow-sm ${
                                isRami
                                  ? "bg-[#005c4b] text-[#e9edef] self-end ml-auto rounded-tr-none"
                                  : "bg-[#202c33] text-[#e9edef] self-start mr-auto rounded-tl-none"
                              }`}
                            >
                              <span className="leading-[1.4] break-words whitespace-pre-line text-[12.5px] font-normal">
                                {m.text}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[9.5px] text-[#aebac1]/85 self-end mt-0.5 leading-none">
                                <span>{msgTime}</span>
                                {isRami && (
                                  <svg className="w-3.5 h-3.5 text-[#53bdeb]" viewBox="0 0 16 15" fill="currentColor">
                                    <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.88a.32.32 0 0 1-.484.032l-.358-.325a.32.32 0 0 0-.484.032l-.378.48a.418.418 0 0 0 .036.54l1.32 1.267a.32.32 0 0 0 .484-.034l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.88a.32.32 0 0 1-.484.032L1.892 7.77a.366.366 0 0 0-.516.005l-.423.433a.364.364 0 0 0 .006.514l3.255 3.185a.32.32 0 0 0 .484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z" />
                                  </svg>
                                )}
                              </span>
                            </div>
                          );
                        })}

                        {typingGirlId === activeChat && (
                          <div className="self-start bg-[#202c33] text-[#00a884] text-xs font-medium px-3 py-1.5 rounded-lg rounded-tl-none shadow-sm">
                            escribiendo...
                          </div>
                        )}
                      </div>

                      {/* WhatsApp Bottom Reply Composer */}
                      {activeGirl ? (
                        <div className="shrink-0 max-h-[48%] overflow-y-auto p-2 bg-[#111b21]/95 border-t border-[#222e35] space-y-1.5 style-scrollbar">
                          {typingGirlId === activeChat ? (
                            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#202c33] text-[#8696a0] text-xs">
                              <span className="flex-1 truncate">Esperando respuesta...</span>
                            </div>
                          ) : activeGirlChoices.length > 0 ? (
                            <>
                              <div className="flex items-center justify-between px-1 text-[10px] text-[#8696a0] font-semibold">
                                <span>
                                  {chatReadLocked ? "📖 Leyendo mensaje..." : "Elegí con cabeza (sin chamuyo barato)"}
                                </span>
                                {(activeGirlProgress?.mistakes || 0) > 0 && (
                                  <span className="text-amber-400">⚠️ En la cuerda floja</span>
                                )}
                              </div>
                              {activeGirlChoices.map((ch, idx) => (
                                <button
                                  key={`${activeGirlProgress?.currentNode}-${idx}`}
                                  disabled={chatReadLocked}
                                  onClick={() => handleGirlChoice(activeGirl, ch)}
                                  className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-left text-[12px] font-medium leading-snug transition-colors flex items-center justify-between gap-2 ${
                                    chatReadLocked
                                      ? "bg-[#1a242b] border-[#26333b] text-[#7a8a93] cursor-wait opacity-70"
                                      : "bg-[#202c33] hover:bg-[#2a3942] border-[#2f3d45] hover:border-[#00a884] text-[#e9edef] cursor-pointer active:scale-[0.99]"
                                  }`}
                                >
                                  <span className="flex-1">{ch.displayLabel}</span>
                                  <span className="w-6 h-6 rounded-full bg-[#00a884] text-[#111b21] flex items-center justify-center shrink-0">
                                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                                    </svg>
                                  </span>
                                </button>
                              ))}
                            </>
                          ) : activeGirlProgress?.failed ? (
                            canRetryGhostedChat(
                              activeGirlProgress.failedDay,
                              activeGirlProgress.failedPhase,
                              flags.currentDay,
                              flags.currentPhase
                            ) ? (
                              <button
                                onClick={() => resetGirlChat(activeGirl)}
                                className="w-full min-h-[44px] px-3 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer transition active:scale-95"
                              >
                                🔄 Volver a escribirle ahora (leé bien su onda)
                              </button>
                            ) : (
                              <div className="w-full px-3 py-2 rounded-lg bg-rose-950/50 border border-rose-500/40 text-center text-[11px] text-rose-200 leading-snug">
                                👀 {activeGirl.name} te clavó el visto · Esperá al próximo horario o día para intentar de nuevo
                              </div>
                            )
                          ) : flags.currentDay > (activeGirlProgress?.completedDay || 0) &&
                            Date.now() - (activeGirlProgress?.completedAt || 0) >= 180000 ? (
                            <button
                              onClick={() => resetGirlChat(activeGirl)}
                              className="w-full min-h-[44px] px-3 py-2 rounded-full bg-[#00a884] hover:bg-[#029071] text-[#111b21] font-bold text-xs cursor-pointer transition active:scale-95"
                            >
                              💬 Saludar otro día (sin recompensa extra)
                            </button>
                          ) : (
                            <div className="w-full px-3 py-2 rounded-lg bg-[#182229] border border-[#222e35] text-center text-[11px] text-[#8696a0] leading-snug">
                              🔒 Ya cerraste charla hoy con {activeGirl.name} · Cobraste las Ortizas una única vez
                            </div>
                          )}
                        </div>
                      ) : activeChat === "emmy" ? (
                        <div className="shrink-0 max-h-[50%] overflow-y-auto p-2 bg-[#111b21]/95 border-t border-[#222e35] space-y-1.5 style-scrollbar">
                          <button
                            type="button"
                            onClick={handleEmmyAskTable}
                            className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-sky-900/70 hover:bg-sky-800/80 border border-sky-400/50 text-sky-100 text-[11.5px] font-extrabold text-left cursor-pointer active:scale-[0.99] transition"
                          >
                            📊 ¿Cómo va la tabla y próxima fecha?
                          </button>
                          {!emmyScamResolvedDays[flags.currentDay] ? (
                            (() => {
                              const scam = pickEmmyScamForDay(flags.currentDay);
                              return (
                                <div className="space-y-1">
                                  <div className="text-[10px] text-amber-300 font-bold px-1">
                                    💸 Mangazo de hoy de Emmy (Día {flags.currentDay}):
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleEmmyScamAction("roast")}
                                    className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-[#202c33] hover:bg-[#2a3942] border border-emerald-500/45 text-[#e9edef] text-[11.5px] font-bold text-left cursor-pointer active:scale-[0.99]"
                                  >
                                    🔥 Descansarlo gratis (0 Ortizas)
                                  </button>
                                  <div className="grid grid-cols-2 gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleEmmyScamAction("haggle")}
                                      className="min-h-[36px] px-2 py-1.5 rounded-xl bg-[#202c33] hover:bg-[#2a3942] border border-amber-500/45 text-amber-200 text-[11px] font-bold cursor-pointer active:scale-[0.99]"
                                    >
                                      🧾 Regatear ({scam.haggleCost})
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleEmmyScamAction("pay")}
                                      className="min-h-[36px] px-2 py-1.5 rounded-xl bg-[#202c33] hover:bg-[#2a3942] border border-rose-500/45 text-rose-200 text-[11px] font-bold cursor-pointer active:scale-[0.99]"
                                    >
                                      💸 Pagar ({scam.cost})
                                    </button>
                                  </div>
                                </div>
                              );
                            })()
                          ) : (
                            <div className="w-full px-3 py-1.5 rounded-lg bg-[#182229] border border-[#222e35] text-center text-[10.5px] text-[#8696a0]">
                              ✅ Ya resolviste el mangazo de hoy · Mañana te inventa otra estafa
                            </div>
                          )}
                        </div>
                      ) : activeNpcContact?.favorId ? (
                        (() => {
                          const fid = activeNpcContact.favorId;
                          const def = NPC_FAVORS[fid];
                          const status: FavorStatus = (flags.npcFavors && flags.npcFavors[fid]) || "offered";
                          return (
                            <div className="shrink-0 max-h-[48%] overflow-y-auto p-2 bg-[#111b21]/95 border-t border-[#222e35] space-y-1.5">
                              {status === "completed" ? (
                                <div className="w-full px-3 py-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-center text-[11px] text-emerald-200 font-bold">
                                  ✅ Favor completado · Cobraste +{def.rewardOrtizas} Ortizas
                                </div>
                              ) : status === "accepted" ? (
                                <div className="w-full px-3 py-2 rounded-lg bg-amber-950/50 border border-amber-400/45 text-center text-[11px] text-amber-200 font-semibold leading-snug">
                                  ⏳ Activo: {def.summary} · Hablale en persona para cobrar +{def.rewardOrtizas} Ortizas
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleFavorAction(fid, "accept")}
                                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#00a884] hover:bg-[#029071] text-[#111b21] font-extrabold text-[11.5px] cursor-pointer active:scale-[0.99] transition"
                                  >
                                    🤝 Dale, te hago la segunda (+{def.rewardOrtizas} Ortizas)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleFavorAction(fid, "roast")}
                                    className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-[#202c33] hover:bg-[#2a3942] border border-[#2f3d45] text-[#e9edef] text-[11.5px] font-semibold cursor-pointer active:scale-[0.99]"
                                  >
                                    😂 Descansarlo un rato
                                  </button>
                                </>
                              )}
                            </div>
                          );
                        })()
                      ) : (
                        <div className="shrink-0 p-2 bg-[#111b21]/95 border-t border-[#222e35]">
                          <div className="flex items-center justify-between px-3 py-2 rounded-full bg-[#202c33] text-[#8696a0] text-[11.5px]">
                            <span>Solo lectura · Hablá en persona</span>
                            <span className="w-6 h-6 rounded-full bg-[#2a3942] flex items-center justify-center text-[#8696a0]">
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                              </svg>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Map & Missions App */}
              {!isIanRaceActive && phoneTab === "map" && (
                <div className="flex-1 flex flex-col bg-[#0f172a] text-slate-100 select-none min-h-0 font-sans">
                  <div className="flex items-center justify-between bg-slate-900 px-3 py-2 border-b border-slate-700 shrink-0">
                    <span className="text-sky-400 font-extrabold text-xs uppercase tracking-wide">
                      🗺️ GPS · Día {flags.currentDay}
                    </span>
                    <span className="text-amber-300 font-extrabold text-[11px] bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-md">
                      {flags.currentPhase === "mañana"
                        ? "🌞 Mañana"
                        : flags.currentPhase === "tarde"
                        ? "🌇 Tarde"
                        : "🌙 Noche"}
                    </span>
                  </div>

                  {/* Region Sub-Tabs: Carlos Paz | Córdoba | Bs. As. */}
                  <div className="grid grid-cols-3 gap-1 bg-slate-950 px-2 py-1.5 border-b border-slate-800 shrink-0">
                    <button
                      onClick={() => setMapRegion("cp")}
                      className={`py-1 px-1 rounded-md text-[10.5px] font-extrabold transition cursor-pointer ${
                        mapRegion === "cp"
                          ? "bg-sky-600 text-white"
                          : "bg-slate-900 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      🏔️ Carlos Paz
                    </button>
                    <button
                      onClick={() => setMapRegion("cba")}
                      className={`py-1 px-1 rounded-md text-[10.5px] font-extrabold transition cursor-pointer ${
                        mapRegion === "cba"
                          ? "bg-indigo-600 text-white"
                          : flags.cordobaUnlocked
                          ? "bg-slate-900 text-indigo-300 hover:text-white"
                          : "bg-slate-900 text-slate-500"
                      }`}
                    >
                      🏙️ Córdoba{flags.cordobaUnlocked ? "" : " 🔒"}
                    </button>
                    <button
                      onClick={() => setMapRegion("ba")}
                      className={`py-1 px-1 rounded-md text-[10.5px] font-extrabold transition cursor-pointer ${
                        mapRegion === "ba"
                          ? "bg-amber-500 text-slate-950"
                          : flags.rocketUnlocked
                          ? "bg-slate-900 text-amber-300 hover:text-white"
                          : "bg-slate-900 text-slate-500"
                      }`}
                    >
                      🏛️ Bs. As.{flags.rocketUnlocked ? "" : " 🔒"}
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 style-scrollbar min-h-0 text-left">
                    {mapRegion === "cp" && (
                      <>
                        {/* Live VIP Radar & Emmy Match Banner */}
                        <div className="bg-slate-950/85 border border-rose-500/35 rounded-xl p-2 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold text-rose-300 uppercase tracking-wide">
                              ✨ VIPs activas ahora
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">
                              Cambian por horario
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {activePhaseVips.map((vip) => {
                              const resolved = flags.vipResolvedGirls[vip.id];
                              const charmed = flags.charmedGirls.includes(vip.id);
                              return (
                                <button
                                  key={vip.id}
                                  onClick={() => setSelectedMapNode(vip.mapId)}
                                  className={`p-1.5 rounded-lg border text-left transition cursor-pointer ${
                                    inspectedNode.id === vip.mapId
                                      ? "bg-rose-950/60 border-rose-400"
                                      : "bg-slate-900/90 border-slate-700 hover:border-rose-400/60"
                                  }`}
                                >
                                  <div className="text-[10.5px] font-extrabold text-white truncate">
                                    {vip.name.split(" ")[0]}
                                  </div>
                                  <div className="text-[9.5px] text-rose-300 truncate">{vip.zoneName}</div>
                                  <div className="text-[9px] font-bold mt-0.5 truncate text-slate-300">
                                    {charmed ? "💘 WhatsApp" : resolved ? "🔒 Hoy lista" : "✨ Activa"}
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          <button
                            onClick={() => setSelectedMapNode(15)}
                            className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border text-[10.5px] font-bold cursor-pointer transition ${
                              flags.currentPhase === "noche" && flags.currentDay >= (flags.emmyNextMatchDay || 1)
                                ? "bg-emerald-950/70 border-emerald-400/70 text-emerald-200"
                                : "bg-slate-900/80 border-slate-700 text-slate-300"
                            }`}
                          >
                            <span className="truncate">
                              ⚽ Futsal Emmy:{" "}
                              {flags.currentDay < (flags.emmyNextMatchDay || 1)
                                ? `Próxima fecha Día ${flags.emmyNextMatchDay} (Noche)`
                                : flags.currentPhase === "noche"
                                ? "¡Se juega AHORA!"
                                : "Dormí hasta la Noche"}
                            </span>
                            <span className="shrink-0 text-amber-300">Ver →</span>
                          </button>
                        </div>

                        {/* Interactive Schematic Map (Aligned N/S/E/W connections) */}
                        <div className="bg-slate-950/80 border border-slate-700 rounded-xl p-2">
                          <div className="text-[11px] text-slate-300 font-bold mb-2 flex justify-between">
                            <span>Mapa conectado (Tocá zona)</span>
                            <span className="text-emerald-400">
                              {flags.rocketUnlocked ? "🚀 Viaje GRATIS" : "📍 Vos · ✨ VIP"}
                            </span>
                          </div>

                          <div className="grid grid-cols-5 gap-1 text-[10.5px] font-bold">
                            {[
                              null, 6, 2, 1, null,
                              null, 9, 3, 4, null,
                              null, null, 5, 7, 16,
                              13, 10, 8, 12, 14,
                              null, 17, 11, null, null,
                              null, null, 15, null, null,
                            ].map((nodeId, idx) => {
                              if (!nodeId) {
                                return <div key={`empty-${idx}`} className="min-h-[38px]" />;
                              }
                              const node = MAP_NODES.find((m) => m.id === nodeId);
                              if (!node) return <div key={`missing-${idx}`} className="min-h-[38px]" />;
                              const isHere = flags.currentMapId === node.id;
                              const isSelected = inspectedNode.id === node.id;
                              const zoneVip = activePhaseVips.find((v) => v.mapId === node.id);
                              return (
                                <button
                                  key={`node-${node.id}`}
                                  onClick={() => setSelectedMapNode(node.id)}
                                  className={`relative min-h-[38px] px-0.5 rounded-lg border text-center leading-tight flex flex-col items-center justify-center cursor-pointer transition-all ${
                                    isHere
                                      ? "bg-emerald-700 border-emerald-300 text-white shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                                      : isSelected
                                      ? "bg-sky-800 border-sky-300 text-white"
                                      : "bg-slate-800/90 border-slate-700 text-slate-200 hover:bg-slate-700"
                                  }`}
                                >
                                  {zoneVip && (
                                    <span
                                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border border-slate-950"
                                      title={`VIP activa: ${zoneVip.name}`}
                                    />
                                  )}
                                  <span className="truncate w-full">
                                    {isHere ? "📍" : ""}{node.short}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-2.5 bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs">
                            <div className="font-extrabold text-amber-300">{inspectedNode.name}</div>
                            <div className="text-slate-200 text-xs mt-0.5">{inspectedNode.npc}</div>
                            {activePhaseVips
                              .filter((v) => v.mapId === inspectedNode.id)
                              .map((v) => (
                                <div key={v.id} className="text-rose-300 text-[11px] font-bold mt-1">
                                  ✨ VIP ahora: {v.name} · {v.vibe}
                                </div>
                              ))}
                            <div className="text-sky-400 text-[11px] font-semibold mt-1">Ruta: {inspectedNode.route}</div>
                            {flags.rocketUnlocked && (
                              <button
                                onClick={() => launchRocketToNode(inspectedNode)}
                                className="mt-2 w-full py-1.5 px-2 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-[11px] border border-yellow-200 active:scale-95 transition cursor-pointer"
                              >
                                🚀 Volar GRATIS a {inspectedNode.short}
                              </button>
                            )}
                          </div>
                        </div>
                      </>
                    )}

                    {mapRegion === "cba" && (
                      <div className="space-y-2.5">
                        {!flags.cordobaUnlocked ? (
                          <div className="bg-slate-950/90 border border-indigo-500/40 rounded-xl p-3 text-center space-y-2">
                            <div className="text-2xl">🚀🔒</div>
                            <div className="text-xs font-extrabold text-indigo-300">Córdoba Capital Bloqueada</div>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              Completá las misiones de <b>Nico (PID)</b> y <b>Gian (EigenFlow)</b> para que aparezca{" "}
                              <b className="text-sky-300">Elon Musk</b> y habilite las paradas a su Sede Aeroespacial en Córdoba.
                            </p>
                          </div>
                        ) : (
                          <>
                            {/* 3-Part Rocket Prototype Tracker */}
                            <div className="bg-slate-950/90 border border-sky-500/40 rounded-xl p-2.5 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-extrabold text-sky-300 uppercase">
                                  🚀 Prototipo StarCucú X-1
                                </span>
                                <span className="text-[10.5px] font-extrabold text-amber-300">
                                  {flags.rocketUnlocked ? "¡DESPEGADO!" : `${flags.rocketParts.length}/3 piezas`}
                                </span>
                              </div>
                              <div className="space-y-1 text-[10.5px]">
                                <div className={flags.rocketParts.includes("gyro_esteban") ? "text-emerald-300" : "text-slate-300"}>
                                  {flags.rocketParts.includes("gyro_esteban")
                                    ? "✅ Giroscopio Cuántico obtenido"
                                    : "❓ Pieza #1 — Explorá Córdoba y hablá con la gente"}
                                </div>
                                <div className={flags.rocketParts.includes("injector_cba") ? "text-emerald-300" : "text-slate-300"}>
                                  {flags.rocketParts.includes("injector_cba")
                                    ? "✅ Inyector de Titanio FMA obtenido"
                                    : "❓ Pieza #2 — Recorré los barrios históricos"}
                                </div>
                                <div className={flags.rocketParts.includes("core_abuela") ? "text-emerald-300" : "text-slate-300"}>
                                  {flags.rocketParts.includes("core_abuela")
                                    ? "✅ Núcleo de Combustión Draconiano obtenido"
                                    : flags.grandmaDragonClueFound
                                    ? "🐉 Pista descubierta: confrontá a tu Abuela en Carlos Paz"
                                    : "❓ Pieza #3 — Secreto oculto en Córdoba"}
                                </div>
                              </div>
                            </div>

                            {/* Córdoba Interconnected Zones */}
                            <div className="bg-slate-950/85 border border-indigo-500/35 rounded-xl p-2 space-y-1.5">
                              <div className="text-[11px] font-bold text-indigo-300 flex justify-between">
                                <span>Zonas de Córdoba Capital</span>
                                <span>{flags.rocketUnlocked ? "🚀 GRATIS" : "🚌 Paradas Nico/Gian"}</span>
                              </div>
                              <div className="space-y-1.5">
                                {CORDOBA_NODES.map((node) => {
                                  const isHere = flags.currentMapId === node.id;
                                  const displayName =
                                    node.id === 21 && !flags.elonIntroSeen
                                      ? "🚧 Terreno en Venta (Futura Sede)"
                                      : node.name;
                                  const displayNpc =
                                    node.id === 21 && !flags.elonIntroSeen
                                      ? "Lote baldío en obra · Todavía sin laboratorio"
                                      : node.npc;
                                  return (
                                    <div
                                      key={node.id}
                                      className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                                        isHere
                                          ? "bg-emerald-950/70 border-emerald-400"
                                          : "bg-slate-900/90 border-slate-700"
                                      }`}
                                    >
                                      <div className="min-w-0">
                                        <div className="text-[11px] font-extrabold text-white truncate">
                                          {isHere ? "📍 " : ""}{displayName}
                                        </div>
                                        <div className="text-[10px] text-slate-300 truncate">{displayNpc}</div>
                                      </div>
                                      {flags.rocketUnlocked && (
                                        <button
                                          onClick={() => launchRocketToNode(node)}
                                          className="shrink-0 px-2 py-1 rounded-md bg-amber-400 text-slate-950 font-extrabold text-[10px] cursor-pointer active:scale-95"
                                        >
                                          🚀 Ir
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                              {!flags.rocketUnlocked && (
                                <button
                                  onClick={() => {
                                    const w = window as any;
                                    if (w.toggleRamiPhone) w.toggleRamiPhone(false);
                                    w.ExpansionSystem?.travelToCordoba();
                                  }}
                                  className="w-full py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[11px] border border-indigo-300 active:scale-95 transition cursor-pointer"
                                >
                                  🚌 Tomar Shuttle a Sede Elon ({effectiveShopPrice(25)} Ortizas)
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {mapRegion === "ba" && (
                      <div className="space-y-2.5">
                        <div className="bg-slate-950/90 border border-amber-400/50 rounded-xl p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-amber-300">🇦🇷 Casa Rosada · Milei</span>
                            <span className="text-[10px] font-bold text-slate-300">Protocolo Oficial</span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug">
                            El Presidente Javier Milei solo recibe en audiencia a ciudadanos con <b>Mérito Deportivo</b> y rango de <b>Funcionario Público</b>.
                          </p>
                          <div className="space-y-1.5 text-[11px] bg-slate-900/90 border border-slate-700 rounded-lg p-2">
                            <div className={flags.rocketUnlocked ? "text-emerald-300 font-bold" : "text-slate-400"}>
                              {flags.rocketUnlocked ? "✅" : "❌"} Cohete StarCucú X-1 despegado
                            </div>
                            <div className={flags.hasWonFutsalCup ? "text-emerald-300 font-bold" : "text-rose-300"}>
                              {flags.hasWonFutsalCup ? "✅" : "❌"} Mérito Deportivo: Copa de Futsal
                            </div>
                            <div className={flags.isMayorOfCarlosPaz ? "text-emerald-300 font-bold" : "text-rose-300"}>
                              {flags.isMayorOfCarlosPaz ? "✅" : "❌"} Funcionario Público: Intendente de Carlos Paz
                            </div>
                          </div>
                          {!flags.rocketUnlocked && (
                            <div className="text-[10.5px] text-center text-amber-200/80 font-bold bg-amber-950/40 border border-amber-500/30 rounded-lg py-1.5">
                              🔒 Terminá el cohete en Córdoba para volar a Buenos Aires
                            </div>
                          )}
                        </div>

                        {/* Expanded Buenos Aires Discoverable Zones */}
                        <div className="bg-slate-950/85 border border-amber-400/35 rounded-xl p-2 space-y-1.5">
                          <div className="text-[11px] font-bold text-amber-300 flex justify-between">
                            <span>Barrios de Buenos Aires (4 zonas)</span>
                            <span>{flags.rocketUnlocked ? "🚀 GRATIS" : "🔒 Bloqueado"}</span>
                          </div>
                          <div className="space-y-1.5">
                            {BSAS_NODES.map((node) => {
                              const isHere = flags.currentMapId === node.id;
                              return (
                                <div
                                  key={node.id}
                                  className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                                    isHere
                                      ? "bg-emerald-950/70 border-emerald-400"
                                      : "bg-slate-900/90 border-slate-700"
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-[11px] font-extrabold text-white truncate">
                                      {isHere ? "📍 " : ""}{node.name}
                                    </div>
                                    <div className="text-[10px] text-slate-300 truncate">{node.npc}</div>
                                  </div>
                                  {flags.rocketUnlocked && (
                                    <button
                                      onClick={() => launchRocketToNode(node)}
                                      className="shrink-0 px-2 py-1 rounded-md bg-amber-400 text-slate-950 font-extrabold text-[10px] cursor-pointer active:scale-95"
                                    >
                                      🚀 Ir
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Active Quests Checklist */}
                    <div className="bg-slate-950/80 border border-slate-700 rounded-xl p-2.5">
                      <div className="text-xs text-slate-300 font-extrabold uppercase tracking-wide mb-2">
                        Objetivos principales
                      </div>
                      <div className="space-y-1.5">
                        {missionItems.map((m) => (
                          <div
                            key={m.id}
                            className={`flex items-start gap-2 p-2 rounded-lg border text-xs ${
                              m.done
                                ? "bg-emerald-950/40 border-emerald-700/50 text-emerald-200"
                                : "bg-slate-900/90 border-slate-800 text-slate-100"
                            }`}
                          >
                            <span className="shrink-0 mt-0.5">{m.done ? "✅" : "⬜"}</span>
                            <div className="min-w-0">
                              <div className={`font-bold ${m.done ? "line-through opacity-75" : ""}`}>
                                {m.label}
                              </div>
                              <div className="text-[11px] text-slate-300 leading-snug mt-0.5">{m.hint}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Ortizas Store & Upgrades App */}
              {!isIanRaceActive && phoneTab === "shop" && (
                <div className="flex-1 flex flex-col bg-[#0d111d] text-slate-100 select-none min-h-0 font-sans">
                  <div className="flex items-center justify-between bg-slate-900 px-3 py-2 border-b border-amber-500/30 shrink-0">
                    <span className="text-amber-300 font-extrabold text-xs uppercase tracking-wide">
                      🛒 Tienda de Ortizas
                    </span>
                    <span className="text-amber-400 font-extrabold text-xs bg-amber-950/50 border border-amber-500/40 px-2 py-0.5 rounded-md">
                      💰 {flags.ortizas}
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-2.5 space-y-3 style-scrollbar min-h-0 text-left">
                    {/* Mayor Powers & Daily Municipal Treasury Card */}
                    {flags.isMayorOfCarlosPaz && (
                      <div className="bg-gradient-to-br from-amber-950/85 to-slate-950 border border-amber-400/70 rounded-xl p-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black text-amber-300 uppercase tracking-wide">
                            👑 Poderes de Intendente
                          </span>
                          <span className="text-[9.5px] font-extrabold bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded">
                            40% OFF ACTIVO
                          </span>
                        </div>
                        <div className="text-[10px] text-amber-100/90 leading-snug">
                          • +40 HP Máximo (140 HP) · +25% Daño · 🚨 Decreto · 🚓 Refuerzos Policiales (75s)
                        </div>
                        <button
                          onClick={() => (window as any).ExpansionSystem?.claimMayorDailyTax()}
                          disabled={flags.lastMayorTaxDay >= flags.currentDay}
                          className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-extrabold border transition cursor-pointer ${
                            flags.lastMayorTaxDay < flags.currentDay
                              ? "bg-amber-400 hover:bg-amber-300 text-slate-950 border-yellow-100 active:scale-95"
                              : "bg-slate-900 text-slate-400 border-slate-700 cursor-not-allowed"
                          }`}
                        >
                          {flags.lastMayorTaxDay < flags.currentDay
                            ? "🏛️ Cobrar Tesorería de Hoy (+45 Ortizas)"
                            : `✅ Tesorería del Día ${flags.currentDay} cobrada`}
                        </button>
                      </div>
                    )}

                    {/* Weapons Section */}
                    <div>
                      <div className="text-[11px] font-extrabold text-amber-300 uppercase tracking-wider mb-1.5">
                        ⚔️ Mejorar Armas {flags.isMayorOfCarlosPaz ? "(40% OFF)" : ""}
                      </div>
                      <div className="space-y-1.5">
                        {WEAPON_UI_META.map((wMeta) => {
                          const currLv = upgradeState.weaponLevels[wMeta.id] || 1;
                          const currSpec = getWeaponSpec(wMeta.id, currLv);
                          const nextSpec = getNextWeaponUpgrade(wMeta.id, currLv);
                          const effCost = nextSpec ? effectiveShopPrice(nextSpec.cost) : 0;
                          const canAfford = !!nextSpec && flags.ortizas >= effCost;
                          return (
                            <div
                              key={wMeta.id}
                              className="bg-slate-900/95 border border-slate-700/80 rounded-xl p-2 flex items-center justify-between gap-2 overflow-hidden"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1 min-w-0">
                                  <span className="text-sm shrink-0">{wMeta.emoji}</span>
                                  <span className="text-[11.5px] font-extrabold text-white truncate">
                                    {currSpec.title}
                                  </span>
                                  <span className="shrink-0 text-[9.5px] font-extrabold text-amber-300 bg-amber-950/60 px-1 py-0.2 rounded">
                                    Nv.{currLv}/4
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-300 mt-0.5 truncate">
                                  Daño <b className="text-emerald-300">{currSpec.damage}</b>
                                  {nextSpec ? <span className="text-amber-300"> → {nextSpec.damage}</span> : null}
                                  {currSpec.maxAmmo > 0 ? (
                                    <>
                                      {" "}· Cargas <b className="text-sky-300">{currSpec.maxAmmo}</b>
                                      {nextSpec && nextSpec.maxAmmo > currSpec.maxAmmo ? (
                                        <span className="text-amber-300"> → {nextSpec.maxAmmo}</span>
                                      ) : null}
                                    </>
                                  ) : (
                                    <> · ∞</>
                                  )}
                                </div>
                                {nextSpec && (
                                  <div className="text-[9.5px] text-sky-300 truncate mt-0.5">
                                    Próx: {nextSpec.title}
                                    {nextSpec.reloadMs > 0 && nextSpec.reloadMs < currSpec.reloadMs
                                      ? ` (recarga ${(nextSpec.reloadMs / 1000).toFixed(1)}s)`
                                      : ""}
                                  </div>
                                )}
                              </div>
                              {nextSpec ? (
                                <button
                                  onClick={() => (window as any).UpgradeSystem?.upgradeWeapon(wMeta.id)}
                                  disabled={!canAfford}
                                  className={`shrink-0 min-h-[36px] min-w-[56px] px-2 py-1 rounded-lg text-[10.5px] font-extrabold border whitespace-nowrap text-center transition cursor-pointer ${
                                    canAfford
                                      ? "bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-200 active:scale-95"
                                      : "bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed"
                                  }`}
                                >
                                  💰 {effCost}
                                </button>
                              ) : (
                                <span className="shrink-0 text-[10px] font-extrabold text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2 py-1 rounded-lg">
                                  MÁX
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Special Heavy Wave Weapons (Permanent & Expensive!) */}
                    <div>
                      <div className="text-[11px] font-extrabold text-cyan-300 uppercase tracking-wider mb-1.5">
                        💥 Armas Pesadas (Operativo) {flags.isMayorOfCarlosPaz ? "(40% OFF)" : ""}
                      </div>
                      <div className="space-y-1.5">
                        {SPECIAL_WAVE_WEAPONS.map((sw) => {
                          const unlocked = Array.isArray(upgradeState.unlockedSpecialWeapons)
                            && upgradeState.unlockedSpecialWeapons.includes(sw.id);
                          const effCost = effectiveShopPrice(sw.cost);
                          const canAfford = !unlocked && flags.ortizas >= effCost;
                          return (
                            <div
                              key={sw.id}
                              className="bg-slate-900/95 border border-cyan-500/35 rounded-xl p-2 flex items-center justify-between gap-2 overflow-hidden"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1 min-w-0">
                                  <span className="text-sm shrink-0">{sw.emoji}</span>
                                  <span className="text-[11.5px] font-extrabold text-white truncate">
                                    {sw.name}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-300 mt-0.5 truncate">
                                  Daño <b className="text-emerald-300">{sw.damage}</b> · Cargador <b className="text-sky-300">{sw.maxAmmo}</b> (recarga {(sw.reloadMs / 1000).toFixed(1)}s)
                                </div>
                                <div className="text-[9.5px] text-cyan-200/80 truncate mt-0.5">
                                  {sw.desc}
                                </div>
                              </div>
                              {unlocked ? (
                                <span className="shrink-0 text-[10px] font-extrabold text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2 py-1 rounded-lg">
                                  EQUIPADA
                                </span>
                              ) : (
                                <button
                                  onClick={() => (window as any).UpgradeSystem?.buySpecialWeapon(sw.id)}
                                  disabled={!canAfford}
                                  className={`shrink-0 min-h-[36px] min-w-[60px] px-2 py-1 rounded-lg text-[10.5px] font-extrabold border whitespace-nowrap text-center transition cursor-pointer ${
                                    canAfford
                                      ? "bg-cyan-400 hover:bg-cyan-300 text-slate-950 border-cyan-100 active:scale-95"
                                      : "bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed"
                                  }`}
                                >
                                  💰 {effCost}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Passive Upgrades: Facha & Botines */}
                    <div>
                      <div className="text-[11px] font-extrabold text-rose-300 uppercase tracking-wider mb-1.5">
                        ✨ Carisma & ⚽ Futsal
                      </div>
                      <div className="space-y-1.5">
                        {(() => {
                          const curr = FACHA_TIERS[upgradeState.fachaLevel] || FACHA_TIERS[0];
                          const next = FACHA_TIERS[upgradeState.fachaLevel + 1] || null;
                          const effCost = next ? effectiveShopPrice(next.cost) : 0;
                          const canAfford = !!next && flags.ortizas >= effCost;
                          return (
                            <div className="bg-slate-900/95 border border-rose-500/35 rounded-xl p-2 flex items-center justify-between gap-2 overflow-hidden">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1 min-w-0">
                                  <span className="text-sm shrink-0">😎</span>
                                  <span className="text-[11.5px] font-extrabold text-white truncate">{curr.title}</span>
                                  <span className="shrink-0 text-[9.5px] font-extrabold text-rose-300 bg-rose-950/60 px-1 rounded">
                                    Nv.{upgradeState.fachaLevel}/3
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                                  {next ? `Mejora: ${next.benefit}` : curr.benefit}
                                </div>
                              </div>
                              {next ? (
                                <button
                                  onClick={() => (window as any).UpgradeSystem?.upgradeFacha()}
                                  disabled={!canAfford}
                                  className={`shrink-0 min-h-[36px] min-w-[56px] px-2 py-1 rounded-lg text-[10.5px] font-extrabold border whitespace-nowrap text-center transition cursor-pointer ${
                                    canAfford
                                      ? "bg-rose-500 hover:bg-rose-400 text-white border-rose-200 active:scale-95"
                                      : "bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed"
                                  }`}
                                >
                                  💰 {effCost}
                                </button>
                              ) : (
                                <span className="shrink-0 text-[10px] font-extrabold text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2 py-1 rounded-lg">
                                  MÁX
                                </span>
                              )}
                            </div>
                          );
                        })()}

                        {(() => {
                          const curr = BOTINES_TIERS[upgradeState.botinesLevel] || BOTINES_TIERS[0];
                          const next = BOTINES_TIERS[upgradeState.botinesLevel + 1] || null;
                          const effCost = next ? effectiveShopPrice(next.cost) : 0;
                          const canAfford = !!next && flags.ortizas >= effCost;
                          return (
                            <div className="bg-slate-900/95 border border-emerald-500/35 rounded-xl p-2 flex items-center justify-between gap-2 overflow-hidden">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1 min-w-0">
                                  <span className="text-sm shrink-0">👟</span>
                                  <span className="text-[11.5px] font-extrabold text-white truncate">{curr.title}</span>
                                  <span className="shrink-0 text-[9.5px] font-extrabold text-emerald-300 bg-emerald-950/60 px-1 rounded">
                                    Nv.{upgradeState.botinesLevel}/3
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                                  {next ? `Mejora: ${next.benefit}` : curr.benefit}
                                </div>
                              </div>
                              {next ? (
                                <button
                                  onClick={() => (window as any).UpgradeSystem?.upgradeBotines()}
                                  disabled={!canAfford}
                                  className={`shrink-0 min-h-[36px] min-w-[56px] px-2 py-1 rounded-lg text-[10.5px] font-extrabold border whitespace-nowrap text-center transition cursor-pointer ${
                                    canAfford
                                      ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-200 active:scale-95"
                                      : "bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed"
                                  }`}
                                >
                                  💰 {effCost}
                                </button>
                              ) : (
                                <span className="shrink-0 text-[10px] font-extrabold text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2 py-1 rounded-lg">
                                  MÁX
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Consumables */}
                    <div>
                      <div className="text-[11px] font-extrabold text-sky-300 uppercase tracking-wider mb-1.5">
                        🧉 Kiosco Rápido (HP)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {CONSUMABLES.map((item) => {
                          const effCost = effectiveShopPrice(item.cost);
                          const canAfford = flags.ortizas >= effCost;
                          return (
                            <button
                              key={item.id}
                              onClick={() => (window as any).UpgradeSystem?.buyConsumable(item.id)}
                              disabled={!canAfford}
                              className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                                canAfford
                                  ? "bg-slate-900 border-sky-500/45 hover:bg-slate-800 active:scale-95"
                                  : "bg-slate-900/50 border-slate-800 opacity-55 cursor-not-allowed"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-base">{item.emoji}</span>
                                <span className="text-[11px] font-extrabold text-amber-300">💰 {effCost}</span>
                              </div>
                              <div className="text-[11px] font-extrabold text-white mt-1 truncate">{item.name}</div>
                              <div className="text-[10px] text-slate-300 leading-tight mt-0.5">{item.desc}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Cucú Bounce Arcade App */}
              {!isIanRaceActive && phoneTab === "cucu" && (
                <CucuBounceGame currentDay={flags.currentDay} onAwardOrtizas={handleAwardCucuOrtizas} />
              )}

              {/* Bottom OS Navigation Tabs (Hidden when forced into Ian's Race) */}
              {!isIanRaceActive && (
                <div className="grid grid-cols-4 bg-[#0f172a] border-t border-slate-700 shrink-0 font-sans">
                  <button
                    onClick={() => {
                      setPhoneTab("whatsapp");
                      setActiveChat(null);
                    }}
                    className={`min-h-[44px] py-1.5 text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      phoneTab === "whatsapp" ? "bg-emerald-900/60 text-emerald-300" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>💬 Chats</span>
                    {unreadCount > 0 && (
                      <span className="px-1 py-0.2 rounded-full bg-rose-600 text-white text-[9.5px] font-extrabold">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setPhoneTab("map")}
                    className={`min-h-[44px] py-1.5 text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors border-l border-slate-800 ${
                      phoneTab === "map" ? "bg-sky-900/60 text-sky-300" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>🗺️ Mapa</span>
                  </button>
                  <button
                    onClick={() => setPhoneTab("shop")}
                    className={`min-h-[44px] py-1.5 text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors border-l border-slate-800 ${
                      phoneTab === "shop" ? "bg-amber-900/60 text-amber-300" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>🛒 Tienda</span>
                  </button>
                  <button
                    onClick={() => setPhoneTab("cucu")}
                    className={`min-h-[44px] py-1.5 text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors border-l border-slate-800 ${
                      phoneTab === "cucu" ? "bg-fuchsia-900/60 text-fuchsia-300" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>⚡ Cucú</span>
                  </button>
                </div>
              )}

              {/* In-Phone Rocket Fast-Travel Launcher Overlay */}
              {!isIanRaceActive && flags.rocketUnlocked && rocketDrawerOpen && (
                <div
                  data-testid="rocket-launcher-drawer"
                  className="absolute inset-x-0 bottom-0 top-[46px] z-30 bg-[#090e1c] text-slate-100 flex flex-col font-sans select-none border-t border-amber-400/60"
                >
                  <div className="px-2.5 py-2 bg-slate-950 border-b border-amber-400/40 flex items-center justify-between gap-2 shrink-0">
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-black text-amber-300 truncate">🚀 DESTINOS STARCUCÚ X-1</div>
                      <div className="text-[9.5px] text-slate-300 truncate">Vuelo directo gratis a todo el país</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRocketDrawerOpen(false)}
                      className="shrink-0 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1 bg-slate-900 px-2 py-1.5 border-b border-slate-800 shrink-0">
                    <button
                      type="button"
                      onClick={() => setRocketDrawerRegion("cp")}
                      className={`py-1 rounded-md text-[10px] font-extrabold cursor-pointer ${
                        rocketDrawerRegion === "cp" ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      🏔️ Carlos Paz
                    </button>
                    <button
                      type="button"
                      onClick={() => setRocketDrawerRegion("cba")}
                      className={`py-1 rounded-md text-[10px] font-extrabold cursor-pointer ${
                        rocketDrawerRegion === "cba" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      🏙️ Córdoba
                    </button>
                    <button
                      type="button"
                      onClick={() => setRocketDrawerRegion("ba")}
                      className={`py-1 rounded-md text-[10px] font-extrabold cursor-pointer ${
                        rocketDrawerRegion === "ba" ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      🇦🇷 Bs. As.
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-1.5 bg-[#090e1c] style-scrollbar min-h-0">
                    {(rocketDrawerRegion === "cp"
                      ? MAP_NODES
                      : rocketDrawerRegion === "cba"
                      ? CORDOBA_NODES
                      : BSAS_NODES
                    ).map((node) => {
                      const isHere = flags.currentMapId === node.id;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => launchRocketToNode(node)}
                          className={`w-full px-2 py-2 rounded-lg border flex items-center justify-between gap-2 text-left transition cursor-pointer active:scale-[0.98] ${
                            isHere
                              ? "bg-emerald-950 border-emerald-400"
                              : "bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-amber-400/70"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-[10.5px] font-extrabold text-white truncate">
                              {isHere ? "📍 " : ""}{node.name}
                            </div>
                            <div className="text-[9.5px] text-slate-300 truncate">{node.npc}</div>
                          </div>
                          <span className="shrink-0 px-2 py-1 rounded-md bg-amber-400 text-slate-950 font-black text-[9.5px] whitespace-nowrap">
                            🚀 IR
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Physical Keypad only during active Ian's Moto 110 Race */}
            <div id="phone-keypad" style={{ display: isIanRaceActive ? "flex" : "none" }}>
              <div className="phone-key">⭐</div>
              <button className="phone-key active-key" onClick={triggerPhoneJump}>
                SALTAR
              </button>
              <div className="phone-key">ℹ️</div>
            </div>
          </div>
        </div>

        {/* Main Game Canvas */}
        <canvas id="gameCanvas"></canvas>

        {/* Floating Dialogue Box */}
        <div id="dialogue-box">
          <div id="dialogue-header-row">
            <div id="dialogue-portrait-wrap">
              <img id="dialogue-portrait-img" alt="Retrato" />
              <span id="dialogue-portrait-emoji">💬</span>
            </div>
            <div id="dialogue-speaker-meta">
              <div id="dialogue-speaker">NPC</div>
              <span id="dialogue-mood-badge">🧐 Atenta</span>
            </div>
          </div>
          <div id="dialogue-text">Bienvenidos a Carlos Paz...</div>
          <div id="dialogue-choices"></div>
          <div className="dialogue-arrow">▼</div>
        </div>

        {/* Virtual Left Joystick */}
        <div id="mobile-gamepad">
          <div id="joystick-wrapper" className="joystick-container">
            <div id="joystick-base" className="joystick-base">
              <div className="joystick-crosshair-v"></div>
              <div className="joystick-crosshair-h"></div>
              <div id="joystick-handle" className="joystick-handle">
                <div className="handle-grip-recess"></div>
                <div className="handle-gloss-flare"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-Right Action & Combat Cluster */}
        <div id="action-cluster">
          <div id="combat-dock">
            <button
              id="combat-toggle-btn"
              onClick={toggleCombat}
              title="Activar/Desactivar pelea (Tecla C o M)"
            >
              ⚔️ SÍ
            </button>
            <button
              id="weapon-selector-btn"
              onClick={nextWeapon}
              title="Cambiar arma (Tecla Q o Tab)"
            >
              <span id="weapon-emoji">👊</span>
              <span id="weapon-label">PUÑOS</span>
            </button>
          </div>
          <div className="bottom-action-row">
            <button
              className="attack-btn"
              id="btn-attack"
              aria-label="Atacar"
              title="Atacar al frente (Tecla F o K)"
            >
              👊
            </button>
            <button
              className="action-btn action-a"
              id="btn-action"
              aria-label="Interactuar"
              title="Hablar / Interactuar (Espacio o E)"
            >
              A
            </button>
          </div>
        </div>

        {/* Start Menu Overlay */}
        {showStartMenu && loaded && (
          <div className="absolute inset-0 z-[25000] flex flex-col items-center justify-center bg-gradient-to-b from-[#060814] via-[#0b0f19] to-[#05060b] text-[#ffb703] font-sans p-4 md:p-6 select-none overflow-y-auto style-scrollbar">
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] opacity-15" />

            {startMenuSubView === "main" && (
              <div className="w-full max-w-sm sm:max-w-md flex flex-col items-center justify-center py-4 animate-fade-in relative">
                <div className="text-center w-full mb-7 relative">
                  <div className="relative bg-[#0d0e17] border-x-4 border-t-4 border-[#ffb703] py-5 px-3 rounded-t-xl shadow-[0_6px_20px_rgba(0,0,0,0.7)]">
                    <h1 className="text-xl sm:text-2xl font-['Press_Start_2P'] uppercase text-[#ffb703] font-extrabold tracking-wider drop-shadow-[0_3px_0_#9a3412] leading-tight">
                      Carlos Paz RPG
                    </h1>
                    <p className="text-sm font-sans uppercase text-rose-400 mt-3 tracking-widest font-extrabold">
                      ⚔️ La Leyenda del Cucú 🚪
                    </p>
                  </div>
                  <div className="h-2 bg-[#ffb703] rounded-b w-[101%] -left-[0.5%] relative"></div>
                </div>

                <div className="w-full space-y-3.5 px-2">
                  <button
                    onClick={handleNewGame}
                    className="w-full min-h-[50px] py-3.5 px-5 font-sans text-base text-black bg-[#ffb703] border-2 border-white rounded-xl cursor-pointer uppercase font-extrabold tracking-wide shadow-[0_5px_0_#9a3412] hover:bg-[#ffa200] active:translate-y-[3px] active:shadow-[0_2px_0_#9a3412] transition-all"
                  >
                    🕹️ NUEVA AVENTURA
                  </button>

                  <button
                    onClick={() => {
                      refreshSlots();
                      setStartMenuSubView("load");
                    }}
                    className="w-full min-h-[50px] py-3.5 px-5 font-sans text-base text-[#ffb703] bg-[#161a2e] border-2 border-[#ffb703] rounded-xl cursor-pointer uppercase font-extrabold tracking-wide shadow-[0_5px_0_#090d16] hover:bg-[#1f2544] active:translate-y-[3px] active:shadow-[0_2px_0_#090d16] transition-all"
                  >
                    📂 CARGAR PARTIDA
                  </button>

                  <button
                    onClick={() => setStartMenuSubView("controls")}
                    className="w-full min-h-[48px] !py-3 !px-5 font-sans text-sm text-[#38bdf8] bg-[#0f172a] border-2 border-[#0284c7] rounded-xl cursor-pointer uppercase font-bold tracking-wide hover:bg-[#1e293b] active:scale-95 transition-all"
                  >
                    📱 CONTROLES Y CELULAR
                  </button>

                  <button
                    onClick={() => setShowTrucosHack(true)}
                    className="w-full min-h-[46px] py-2.5 px-5 font-sans text-sm text-[#f87171] bg-[#180a0a] border-2 border-[#b91c1c] rounded-xl cursor-pointer uppercase font-bold tracking-wide hover:bg-[#2d0f0f] hover:border-[#ef4444] active:scale-95 transition-all"
                  >
                    💀 TRUCOS Y HACKS
                  </button>
                </div>

                <div className="mt-8 text-center text-xs font-sans text-slate-400 font-semibold tracking-wider">
                  © 2026 · RAMI STUDIO CODES
                </div>
              </div>
            )}

            {startMenuSubView === "load" && (
              <div className="w-full max-w-sm sm:max-w-md flex flex-col max-h-full py-2 animate-fade-in relative">
                <div className="text-center mb-4">
                  <h2 className="font-sans text-lg text-[#ffb703] uppercase tracking-wide font-extrabold">
                    📂 CARGAR AVENTURA
                  </h2>
                  <div className="h-[2px] bg-gradient-to-r from-transparent via-[#ffb703]/50 to-transparent w-3/4 mx-auto mt-2"></div>
                </div>

                <div className="flex-1 space-y-3 my-2 overflow-y-auto pr-1 select-none max-h-[60dvh] style-scrollbar">
                  {saveSlots.map((s) => (
                    <div
                      key={s.slot}
                      className={`p-3.5 rounded-xl border-2 transition-all ${
                        s.empty
                          ? "bg-[#11131f]/70 border-dashed border-gray-800"
                          : "bg-[#13172c] border-[#3b82f6] shadow-[0_4px_12px_rgba(59,130,246,0.15)]"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2 font-sans">
                        <span
                          className={`px-2.5 py-1 rounded-md text-xs font-extrabold ${
                            s.empty ? "bg-gray-800 text-gray-400" : "bg-[#1d4ed8] text-white"
                          }`}
                        >
                          💾 SLOT {s.slot}
                        </span>
                        {!s.empty && <span className="text-slate-300 text-xs">{s.timestamp}</span>}
                      </div>

                      {s.empty ? (
                        <div className="text-slate-400 italic text-center py-2 text-sm">
                          Espacio sin grabar
                        </div>
                      ) : (
                        <div className="space-y-2.5 font-sans">
                          <div className="text-slate-100 flex items-center justify-between gap-2 text-sm font-bold">
                            <span className="truncate">📍 {getMapName(s.mapId)}</span>
                            <span className="text-amber-300 shrink-0">Día {s.day}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs font-semibold bg-black/40 p-2 rounded-lg text-slate-200 text-center">
                            <span>❤️ {s.hp}/{s.maxHp}</span>
                            <span>💰 {s.ortizas}</span>
                            <span>📱 {s.hasPhone ? "Sí" : "No"}</span>
                          </div>
                          <button
                            onClick={() => handleLoadGame(s.slot)}
                            className="w-full min-h-[44px] py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-sans text-sm transition rounded-lg border-b-4 border-blue-950 uppercase font-extrabold cursor-pointer active:scale-95"
                          >
                            📂 CARGAR PARTIDA
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setStartMenuSubView("main")}
                  className="w-full min-h-[46px] mt-3 py-3 bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 rounded-xl font-sans text-sm uppercase font-extrabold cursor-pointer transition active:scale-95"
                >
                  🔙 VOLVER AL MENÚ
                </button>
              </div>
            )}

            {startMenuSubView === "controls" && (
              <div className="w-full max-w-sm sm:max-w-md flex flex-col max-h-full !py-2 animate-fade-in relative">
                <div className="text-center !mb-3">
                  <h2 className="font-sans text-lg text-[#38bdf8] uppercase tracking-wide font-extrabold">
                    📱 CONTROLES Y JUGABILIDAD
                  </h2>
                  <div className="h-[2px] bg-gradient-to-r from-transparent via-[#0284c7]/50 to-transparent w-3/4 mx-auto !mt-2"></div>
                </div>

                <div className="flex-1 bg-[#0c101d] border-2 border-[#1e293b] !p-3.5 rounded-xl shadow-xl overflow-y-auto max-h-[68dvh] style-scrollbar">
                  <MobileSettingsPanel
                    settings={mobileSettings}
                    onChange={updateMobileSettings}
                    onReset={resetMobileSettings}
                    isMuted={isMuted}
                    onToggleMute={triggerMute}
                    showGuide
                  />
                </div>

                <button
                  onClick={() => setStartMenuSubView("main")}
                  className="w-full min-h-[46px] !mt-3 !py-3 bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 rounded-xl font-sans text-sm uppercase font-extrabold cursor-pointer transition active:scale-95"
                >
                  🔙 VOLVER AL MENÚ
                </button>
              </div>
            )}
          </div>
        )}

        {/* Pause / Save & Mobile Settings Modal */}
        {showSaveMenu && (
          <div className="absolute inset-0 z-[24000] flex items-center justify-center bg-black/85 backdrop-blur-sm font-sans !p-3 select-none">
            <div className="relative bg-[#0d0f17] border-4 border-[#3b82f6] outline outline-3 outline-black rounded-xl !p-4 sm:!p-5 w-full max-w-sm sm:max-w-md max-h-[92dvh] flex flex-col shadow-[0_0_25px_rgba(59,130,246,0.25)]">
              <button
                onClick={() => setShowSaveMenu(false)}
                aria-label="Cerrar menú de pausa"
                className="absolute top-2.5 right-2.5 text-[#3b82f6] font-extrabold border-2 border-[#3b82f6]/40 min-w-[42px] min-h-[42px] flex items-center justify-center rounded-lg hover:bg-red-600 hover:text-white hover:border-black transition-all cursor-pointer text-xl"
              >
                ×
              </button>

              <div className="text-center !mb-3 pt-1 shrink-0">
                <h2 className="font-sans text-lg text-[#60a5fa] uppercase tracking-wide font-extrabold">
                  ⏸️ PAUSA Y AJUSTES
                </h2>
                <span className="inline-block h-1 w-24 bg-gradient-to-r from-transparent via-[#3b82f6] to-transparent !mt-1"></span>
              </div>

              {/* Pause Menu Tabs: Partidas vs Celular y Controles */}
              <div className="grid grid-cols-2 gap-2 !mb-3 shrink-0" role="tablist" aria-label="Secciones de pausa">
                <button
                  type="button"
                  role="tab"
                  aria-selected={pauseMenuTab === "saves"}
                  onClick={() => setPauseMenuTab("saves")}
                  className={`min-h-[42px] !px-3 !py-2 rounded-lg border-2 font-extrabold text-xs uppercase cursor-pointer transition ${
                    pauseMenuTab === "saves"
                      ? "bg-[#2563eb] border-sky-300 text-white shadow-[0_2px_0_#1e3a8a]"
                      : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  💾 Partidas
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pauseMenuTab === "settings"}
                  onClick={() => setPauseMenuTab("settings")}
                  className={`min-h-[42px] !px-3 !py-2 rounded-lg border-2 font-extrabold text-xs uppercase cursor-pointer transition ${
                    pauseMenuTab === "settings"
                      ? "bg-[#ffb703] border-amber-200 text-slate-950 shadow-[0_2px_0_#92400e]"
                      : "bg-slate-900 border-slate-700 text-sky-300 hover:bg-slate-800"
                  }`}
                >
                  📱 Celular y Controles
                </button>
              </div>

              <div className="flex-1 overflow-y-auto style-scrollbar pr-0.5">
                {pauseMenuTab === "saves" ? (
                  <div>
                    {/* Quick Audio & Virtual Pad Controls */}
                    <div className="grid grid-cols-2 gap-2 !mb-3.5 font-sans text-xs">
                      <button
                        onClick={triggerMute}
                        className="min-h-[42px] !px-3 !py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 font-bold hover:bg-slate-800 cursor-pointer"
                      >
                        {isMuted ? "🔇 Audio: OFF" : "🔊 Audio: ON"}
                      </button>
                      <button
                        onClick={cycleGamepadMode}
                        className="min-h-[42px] !px-3 !py-2 rounded-lg border border-slate-700 bg-slate-900 text-sky-300 font-bold hover:bg-slate-800 cursor-pointer"
                      >
                        🎮 Táctil: {gamepadMode === "auto" ? "AUTO" : gamepadMode === "show" ? "SÍ" : "NO"}
                      </button>
                    </div>

                    <div className="space-y-3">
                      {saveSlots.map((s) => (
                        <div
                          key={s.slot}
                          className={`!p-3.5 rounded-xl border-2 transition-all ${
                            s.empty
                              ? "bg-[#11131f] border-dashed border-[#1e293b]"
                              : "bg-[#161a2d] border-[#ffb703]"
                          }`}
                        >
                          <div className="flex justify-between items-center !mb-2 font-bold">
                            <span
                              className={`!px-2.5 !py-0.5 rounded-md text-xs font-extrabold ${
                                s.empty ? "bg-gray-800 text-gray-400" : "bg-[#b45309] text-white"
                              }`}
                            >
                              📂 SLOT {s.slot}
                            </span>
                            {!s.empty && <span className="text-slate-300 text-xs">{s.timestamp}</span>}
                          </div>

                          {s.empty ? (
                            <div className="text-slate-400 italic !mb-2 text-sm">Espacio vacío</div>
                          ) : (
                            <div className="text-slate-200 space-y-1.5 !mb-2.5">
                              <div className="truncate flex items-center justify-between gap-2 text-sm font-bold">
                                <span>📍 {getMapName(s.mapId)}</span>
                                <span className="text-amber-300 shrink-0">Día {s.day}</span>
                              </div>
                              <div className="grid grid-cols-3 gap-2 text-xs font-semibold bg-black/40 !p-2 rounded-lg text-slate-200 text-center">
                                <span>❤️ {s.hp}/{s.maxHp}</span>
                                <span>💰 {s.ortizas}</span>
                                <span>📱 {s.hasPhone ? "Sí" : "No"}</span>
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-2.5 !mt-1">
                            <button
                              onClick={() => handleSaveGame(s.slot)}
                              className="min-h-[42px] !py-2 bg-[#d97706] hover:bg-[#b45309] text-white border-b-4 border-amber-950 rounded-lg uppercase font-extrabold text-xs cursor-pointer transition active:scale-95"
                            >
                              💾 GUARDAR
                            </button>
                            {!s.empty ? (
                              <button
                                onClick={() => handleLoadGame(s.slot)}
                                className="min-h-[42px] !py-2 bg-[#0284c7] hover:bg-[#0369a1] text-white border-b-4 border-sky-950 rounded-lg uppercase font-extrabold text-xs cursor-pointer transition active:scale-95"
                              >
                                📂 CARGAR
                              </button>
                            ) : (
                              <div className="min-h-[42px] bg-gray-900/30 border border-dashed border-gray-800 rounded-lg opacity-30"></div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => setShowTrucosHack(true)}
                      className="w-full min-h-[42px] !mt-3 !py-2 !px-3 text-xs text-rose-400 bg-[#180a0a] border border-dashed border-[#b91c1c] rounded-lg uppercase font-extrabold hover:bg-[#2d0f0f] active:scale-95 transition-all cursor-pointer"
                    >
                      💀 TRUCOS Y HACKS
                    </button>
                  </div>
                ) : (
                  <MobileSettingsPanel
                    settings={mobileSettings}
                    onChange={updateMobileSettings}
                    onReset={resetMobileSettings}
                    isMuted={isMuted}
                    onToggleMute={triggerMute}
                  />
                )}
              </div>

              <button
                onClick={() => setShowSaveMenu(false)}
                className="w-full min-h-[46px] !mt-3 !py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl border-b-4 border-red-950 text-sm uppercase font-extrabold cursor-pointer transition active:scale-95 shrink-0"
              >
                REANUDAR PARTIDA
              </button>
            </div>
          </div>
        )}

        {showTrucosHack && (
          <div className="absolute inset-0 z-[32000] flex items-center justify-center bg-black/95 font-sans p-4 select-none">
            <div className="bg-[#180a0a] border-4 border-red-600 rounded-xl p-6 max-w-sm w-full text-center shadow-[0_0_30px_rgba(220,38,38,0.4)] animate-fade-in">
              <div className="text-5xl mb-4">🤨🫵🛑</div>
              <h2 className="text-lg text-red-400 mb-3 font-extrabold leading-snug">
                ¡NO SEAS PUTO CHABON!
              </h2>
              <p className="text-sm text-slate-200 mb-6 leading-relaxed">
                Jugá limpio, culiau. Rami no programó hacks para vagos. ¡Ganate esas Ortizas sudando la camiseta!
              </p>
              <button
                onClick={() => setShowTrucosHack(false)}
                className="min-h-[46px] px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm uppercase font-extrabold rounded-lg border-b-4 border-red-950 transition active:scale-95 cursor-pointer"
              >
                Entendido (Mucha facha)
              </button>
            </div>
          </div>
        )}
        {miguelHeistOpen && (
          <MiguelHeistOverlay
            playerOrtizas={miguelStartOrtizas}
            onStolen={handleMiguelStolen}
            onFinish={handleMiguelFinish}
          />
        )}

        {baMinigameMode && (
          <BuenosAiresMinigame
            mode={baMinigameMode}
            alreadyWon={
              baMinigameMode === "obelisco_crossing"
                ? Boolean((window as any).baObeliscoGameWon)
                : Boolean((window as any).baPenalesGameWon)
            }
            onComplete={handleBaMinigameComplete}
            onClose={() => setBaMinigameMode(null)}
          />
        )}

        {finaleOverlay && (() => {
          const ending = resolveGrandFinaleEnding({
            danyRomanceCompleted: finaleOverlay.danyRomanceCompleted,
            charmedGirlsCount: finaleOverlay.charmedGirlsCount
          });
          return (
            <div
              data-testid="grand-finale-overlay"
              className="absolute inset-0 z-[36000] flex items-center justify-center bg-gradient-to-b from-[#070b18]/96 via-[#121024]/96 to-[#05070f]/98 backdrop-blur-md font-sans p-4 select-none overflow-y-auto"
            >
              <div className="relative w-full max-w-lg rounded-2xl border-4 border-amber-400 bg-[#0d1224] p-5 sm:p-6 text-center shadow-[0_0_50px_rgba(251,191,36,0.35)] space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/60 text-amber-300 text-xs font-black uppercase tracking-widest">
                  🏅🇦🇷 MEDALLA HONORÍFICA PRESIDENCIAL
                </div>
                <div className="text-4xl sm:text-5xl">
                  {ending.branch === "dany_couple" ? "❤️💋🏆🚀" : "🔥💃🏆🚀"}
                </div>
                <h2 className="text-lg sm:text-xl font-black text-amber-300 leading-snug">
                  {ending.headline}
                </h2>
                <p className="text-sm text-slate-100 leading-relaxed bg-slate-900/90 border border-slate-700 rounded-xl p-3.5">
                  {ending.subline}
                </p>
                <div className="text-xs italic text-sky-200/90 leading-relaxed px-2">
                  “Ser quien soy no es ser lo que soy, es hacer hasta dejar de ser lo que no quiero ser y ser lo que aún no sé que quiero ser... pero nunca dejar de ser yo para las personas que me quieren.”
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs font-extrabold">
                  <div className="bg-slate-950 border border-amber-500/35 rounded-xl p-2.5">
                    <div className="text-amber-300 text-base">💰 {finaleOverlay.ortizas}</div>
                    <div className="text-slate-400 text-[10px] mt-0.5">Ortizas</div>
                  </div>
                  <div className="bg-slate-950 border border-rose-500/35 rounded-xl p-2.5">
                    <div className="text-rose-300 text-base">
                      {ending.branch === "dany_couple" ? "❤️ Dany" : `💘 ${finaleOverlay.charmedGirlsCount}`}
                    </div>
                    <div className="text-slate-400 text-[10px] mt-0.5">
                      {ending.branch === "dany_couple" ? "Pareja Oficial" : "Chicas VIP"}
                    </div>
                  </div>
                  <div className="bg-slate-950 border border-sky-500/35 rounded-xl p-2.5">
                    <div className="text-sky-300 text-base">🚀 100%</div>
                    <div className="text-slate-400 text-[10px] mt-0.5">StarCucú X-1</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFinaleOverlay(null)}
                  className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:brightness-105 text-slate-950 font-black text-sm uppercase tracking-wide border-2 border-yellow-100 shadow-[0_4px_0_#92400e] active:translate-y-[2px] cursor-pointer transition"
                >
                  🌍 SEGUIR EXPLORANDO (MODO LIBRE)
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
