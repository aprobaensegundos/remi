export type WeaponId = "puños" | "gomera" | "sifon" | "reposera";
export type SpecialWeaponId = "metralleta" | "motosierra" | "bazooka";

export interface SpecialWeaponSpec {
  id: SpecialWeaponId;
  name: string;
  emoji: string;
  cost: number;
  damage: number;
  range: number;
  cd: number;
  maxAmmo: number;
  reloadMs: number;
  desc: string;
}

export const SPECIAL_WAVE_WEAPONS: SpecialWeaponSpec[] = [
  {
    id: "metralleta",
    name: "SÚPER BLASTER",
    emoji: "🔫",
    cost: 180,
    damage: 34,
    range: 9.5,
    cd: 165,
    maxAmmo: 18,
    reloadMs: 1900,
    desc: "Ráfaga automática de operativo · Recarga rápida"
  },
  {
    id: "motosierra",
    name: "MOTOSIERRA DEL CUCÚ",
    emoji: "🪚",
    cost: 220,
    damage: 86,
    range: 2.1,
    cd: 260,
    maxAmmo: 8,
    reloadMs: 1800,
    desc: "Tritura hordas y jefes cuerpo a cuerpo 360°"
  },
  {
    id: "bazooka",
    name: "PRITY BOMB BAZOOKA",
    emoji: "🚀",
    cost: 280,
    damage: 135,
    range: 10.5,
    cd: 1050,
    maxAmmo: 3,
    reloadMs: 2600,
    desc: "Explosión masiva de Prity con daño en área"
  }
];

export interface WeaponTierSpec {
  level: number;
  title: string;
  cost: number;
  damage: number;
  range: number;
  cd: number;
  maxAmmo: number; // 0 = infinite
  reloadMs: number;
  desc: string;
}

export interface UpgradeState {
  weaponLevels: Record<WeaponId, number>;
  fachaLevel: number;
  botinesLevel: number;
  unlockedSpecialWeapons?: SpecialWeaponId[];
}

export const WEAPON_UPGRADE_TREE: Record<WeaponId, WeaponTierSpec[]> = {
  "puños": [
    { level: 1, title: "PUÑOS", cost: 0, damage: 15, range: 1.5, cd: 300, maxAmmo: 0, reloadMs: 0, desc: "Cuerpo a cuerpo rápido" },
    { level: 2, title: "GUANTES CUERO", cost: 35, damage: 24, range: 1.7, cd: 265, maxAmmo: 0, reloadMs: 0, desc: "Piñas más picantes y rápidas" },
    { level: 3, title: "NUDILLERAS SERRANAS", cost: 75, damage: 36, range: 1.9, cd: 230, maxAmmo: 0, reloadMs: 0, desc: "Impacto pesado que frena zombis" },
    { level: 4, title: "PUÑO DEL CUCÚ", cost: 130, damage: 52, range: 2.1, cd: 195, maxAmmo: 0, reloadMs: 0, desc: "Golpe legendario de Carlos Paz" }
  ],
  "gomera": [
    { level: 1, title: "GOMERA", cost: 0, damage: 20, range: 8, cd: 500, maxAmmo: 6, reloadMs: 1250, desc: "Tira piedritas del cerro de Carlos Paz" },
    { level: 2, title: "GOMERA DOBLE", cost: 40, damage: 30, range: 9, cd: 440, maxAmmo: 8, reloadMs: 1050, desc: "Elástico reforzado de tiro veloz" },
    { level: 3, title: "PIEDRAS GRANITO", cost: 85, damage: 44, range: 10.5, cd: 380, maxAmmo: 10, reloadMs: 850, desc: "Proyectiles pesados de gran alcance" },
    { level: 4, title: "GOMERA LÁSER", cost: 145, damage: 64, range: 12, cd: 310, maxAmmo: 12, reloadMs: 680, desc: "Disparo certero de precisión aérea" }
  ],
  "sifon": [
    { level: 1, title: "SIFÓN", cost: 0, damage: 6, range: 5, cd: 400, maxAmmo: 4, reloadMs: 2400, desc: "Empuja zombies con soda líquida" },
    { level: 2, title: "SIFÓN TURBO", cost: 35, damage: 13, range: 5.8, cd: 340, maxAmmo: 5, reloadMs: 2000, desc: "Chorro a presión que barre hordas" },
    { level: 3, title: "SODA POLAR", cost: 75, damage: 22, range: 6.5, cd: 280, maxAmmo: 7, reloadMs: 1650, desc: "Soda helada con fuerte retroceso" },
    { level: 4, title: "HIDROLAVADORA", cost: 125, damage: 34, range: 7.5, cd: 220, maxAmmo: 9, reloadMs: 1300, desc: "Cañón de soda imparable" }
  ],
  "reposera": [
    { level: 1, title: "REPOSERA", cost: 0, damage: 35, range: 1.5, cd: 800, maxAmmo: 3, reloadMs: 1500, desc: "Golpe de aluminio 360 grados" },
    { level: 2, title: "REPOSERA PRO", cost: 45, damage: 50, range: 1.8, cd: 690, maxAmmo: 4, reloadMs: 1280, desc: "Aluminio reforzado de playa" },
    { level: 3, title: "REPOSERA FILO", cost: 95, damage: 70, range: 2.0, cd: 580, maxAmmo: 5, reloadMs: 1060, desc: "Barrido brutal alrededor de Rami" },
    { level: 4, title: "REPOSERA DORADA", cost: 160, damage: 98, range: 2.3, cd: 470, maxAmmo: 7, reloadMs: 850, desc: "Reliquia dorada del San Roque" }
  ]
};

export interface PassiveTierSpec {
  level: number;
  title: string;
  cost: number;
  benefit: string;
}

export const FACHA_TIERS: PassiveTierSpec[] = [
  { level: 0, title: "Look de Barrio", cost: 0, benefit: "Sin bonus VIP extra" },
  { level: 1, title: "Remera Fachera", cost: 45, benefit: "+15% Ortizas en conquistas VIP" },
  { level: 2, title: "Lentes de Costanera", cost: 90, benefit: "+30% Ortizas VIP y mejor primera impresión" },
  { level: 3, title: "Perfume & Reloj VIP", cost: 150, benefit: "+45% Ortizas VIP y +1 margen ante tropiezos" }
];

export const BOTINES_TIERS: PassiveTierSpec[] = [
  { level: 0, title: "Zapatillas Comunes", cost: 0, benefit: "Velocidad y remate estándar en futsal" },
  { level: 1, title: "Botines Papi", cost: 40, benefit: "+8% agilidad y +6% potencia de pase/remate" },
  { level: 2, title: "Tapones Pro", cost: 85, benefit: "+16% agilidad y +12% potencia de pase/remate" },
  { level: 3, title: "Botines Dorados Emmy", cost: 140, benefit: "+24% agilidad y +18% potencia de pase/remate" }
];

export const CONSUMABLES = [
  { id: "mate", name: "Mate Energizante", emoji: "🧉", cost: 15, healAmount: 45, fullHeal: false, desc: "Cura +45 HP al instante" },
  { id: "prity", name: "Prity Fría 2L", emoji: "🥤", cost: 30, healAmount: 999, fullHeal: true, desc: "Recupera el 100% de tu vida" }
] as const;

export function createDefaultUpgradeState(): UpgradeState {
  return {
    weaponLevels: { "puños": 1, "gomera": 1, "sifon": 1, "reposera": 1 },
    fachaLevel: 0,
    botinesLevel: 0,
    unlockedSpecialWeapons: []
  };
}

export function purchaseSpecialWeapon(
  state: UpgradeState,
  ortizas: number,
  weaponId: SpecialWeaponId,
  effectiveCost?: number
): { ok: boolean; reason?: string; ortizas: number; state: UpgradeState; spec?: SpecialWeaponSpec } {
  const spec = SPECIAL_WAVE_WEAPONS.find((w) => w.id === weaponId);
  if (!spec) return { ok: false, reason: "Arma desconocida", ortizas, state };
  const owned = state.unlockedSpecialWeapons || [];
  if (owned.includes(weaponId)) {
    return { ok: false, reason: "Ya tenés esta arma pesada", ortizas, state };
  }
  const price = effectiveCost !== undefined ? Math.max(1, Math.round(effectiveCost)) : spec.cost;
  if (ortizas < price) {
    return { ok: false, reason: "Ortizas insuficientes", ortizas, state };
  }
  return {
    ok: true,
    ortizas: ortizas - price,
    state: {
      ...state,
      unlockedSpecialWeapons: [...owned, weaponId]
    },
    spec
  };
}

export function getWeaponSpec(weaponId: WeaponId, level: number): WeaponTierSpec {
  const tree = WEAPON_UPGRADE_TREE[weaponId];
  const clamped = Math.max(1, Math.min(tree.length, Math.floor(level || 1)));
  return tree[clamped - 1];
}

export function getNextWeaponUpgrade(weaponId: WeaponId, currentLevel: number): WeaponTierSpec | null {
  const tree = WEAPON_UPGRADE_TREE[weaponId];
  if (currentLevel >= tree.length) return null;
  return tree[currentLevel] || null;
}

export function purchaseWeaponUpgrade(
  state: UpgradeState,
  ortizas: number,
  weaponId: WeaponId
): { ok: boolean; reason?: string; ortizas: number; state: UpgradeState; newSpec?: WeaponTierSpec } {
  const currLv = state.weaponLevels[weaponId] || 1;
  const next = getNextWeaponUpgrade(weaponId, currLv);
  if (!next) {
    return { ok: false, reason: "Arma ya al nivel máximo", ortizas, state };
  }
  if (ortizas < next.cost) {
    return { ok: false, reason: "Ortizas insuficientes", ortizas, state };
  }
  return {
    ok: true,
    ortizas: ortizas - next.cost,
    state: {
      ...state,
      weaponLevels: { ...state.weaponLevels, [weaponId]: next.level }
    },
    newSpec: next
  };
}

export function purchasePassiveUpgrade(
  state: UpgradeState,
  ortizas: number,
  kind: "facha" | "botines"
): { ok: boolean; reason?: string; ortizas: number; state: UpgradeState; newSpec?: PassiveTierSpec } {
  const tiers = kind === "facha" ? FACHA_TIERS : BOTINES_TIERS;
  const currLv = kind === "facha" ? state.fachaLevel : state.botinesLevel;
  if (currLv >= tiers.length - 1) {
    return { ok: false, reason: "Ya al nivel máximo", ortizas, state };
  }
  const next = tiers[currLv + 1];
  if (ortizas < next.cost) {
    return { ok: false, reason: "Ortizas insuficientes", ortizas, state };
  }
  return {
    ok: true,
    ortizas: ortizas - next.cost,
    state: {
      ...state,
      fachaLevel: kind === "facha" ? next.level : state.fachaLevel,
      botinesLevel: kind === "botines" ? next.level : state.botinesLevel
    },
    newSpec: next
  };
}

export function getFachaMultiplier(fachaLevel: number): number {
  const lv = Math.max(0, Math.min(3, Math.floor(fachaLevel || 0)));
  return 1 + lv * 0.15;
}

export function getBotinesBonuses(botinesLevel: number): { dribbleMult: number; powerMult: number } {
  const lv = Math.max(0, Math.min(3, Math.floor(botinesLevel || 0)));
  return {
    dribbleMult: 1 + lv * 0.08,
    powerMult: 1 + lv * 0.06
  };
}
