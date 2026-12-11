/**
 * Pure weapon magazine, charge & reload state machine for Carlos Paz RPG.
 * Prevents the Sifón (and other ranged/heavy weapons) from trivializing zombie hordes
 * by introducing realistic pressure/stamina reload windows and per-target knockback immunity.
 */

export type WeaponId = "puños" | "gomera" | "sifon" | "reposera" | "mate" | "cinturon";

export interface WeaponReloadSpec {
  maxAmmo: number; // 0 = infinite (no reload)
  reloadMs: number;
  reloadLabel: string;
  knockbackCooldownMs: number;
}

export interface WeaponMagazineState {
  ammo: number;
  reloadingUntil: number;
  reloadStartedAt: number;
}

export const WEAPON_RELOAD_SPECS: Record<string, WeaponReloadSpec> = {
  "puños": {
    maxAmmo: 0,
    reloadMs: 0,
    reloadLabel: "",
    knockbackCooldownMs: 0,
  },
  gomera: {
    maxAmmo: 6,
    reloadMs: 1250,
    reloadLabel: "Recargando gomera...",
    knockbackCooldownMs: 0,
  },
  sifon: {
    maxAmmo: 4,
    reloadMs: 2400,
    reloadLabel: "Cargando presión...",
    knockbackCooldownMs: 500,
  },
  reposera: {
    maxAmmo: 3,
    reloadMs: 1500,
    reloadLabel: "Tomando aire...",
    knockbackCooldownMs: 350,
  },
  mate: {
    maxAmmo: 5,
    reloadMs: 1600,
    reloadLabel: "Cebando mate...",
    knockbackCooldownMs: 0,
  },
  cinturon: {
    maxAmmo: 4,
    reloadMs: 1350,
    reloadLabel: "Acomodando cinto...",
    knockbackCooldownMs: 250,
  },
};

export function getWeaponReloadSpec(weapon: string): WeaponReloadSpec {
  return WEAPON_RELOAD_SPECS[weapon] || WEAPON_RELOAD_SPECS["puños"];
}

export function createInitialMagazine(weapon: string): WeaponMagazineState {
  const spec = getWeaponReloadSpec(weapon);
  return {
    ammo: spec.maxAmmo,
    reloadingUntil: 0,
    reloadStartedAt: 0,
  };
}

export function syncMagazineState(
  weapon: string,
  state: WeaponMagazineState | undefined,
  now: number
): WeaponMagazineState {
  const spec = getWeaponReloadSpec(weapon);
  if (spec.maxAmmo <= 0) {
    return { ammo: 0, reloadingUntil: 0, reloadStartedAt: 0 };
  }
  const current = state ? { ...state } : createInitialMagazine(weapon);
  if (current.reloadingUntil > 0 && now >= current.reloadingUntil) {
    current.ammo = spec.maxAmmo;
    current.reloadingUntil = 0;
    current.reloadStartedAt = 0;
  }
  return current;
}

export interface FireAttemptResult {
  allowed: boolean;
  startedReload: boolean;
  isReloading: boolean;
  progress: number; // 0..1 while reloading
  remainingMs: number;
  nextState: WeaponMagazineState;
}

export function attemptWeaponFire(
  weapon: string,
  state: WeaponMagazineState | undefined,
  now: number
): FireAttemptResult {
  const spec = getWeaponReloadSpec(weapon);
  if (spec.maxAmmo <= 0) {
    return {
      allowed: true,
      startedReload: false,
      isReloading: false,
      progress: 1,
      remainingMs: 0,
      nextState: { ammo: 0, reloadingUntil: 0, reloadStartedAt: 0 },
    };
  }

  const synced = syncMagazineState(weapon, state, now);

  if (synced.reloadingUntil > now) {
    const remainingMs = synced.reloadingUntil - now;
    const totalMs = Math.max(1, synced.reloadingUntil - synced.reloadStartedAt);
    const progress = Math.max(0, Math.min(1, 1 - remainingMs / totalMs));
    return {
      allowed: false,
      startedReload: false,
      isReloading: true,
      progress,
      remainingMs,
      nextState: synced,
    };
  }

  const nextAmmo = Math.max(0, synced.ammo - 1);
  if (nextAmmo === 0) {
    return {
      allowed: true,
      startedReload: true,
      isReloading: true,
      progress: 0,
      remainingMs: spec.reloadMs,
      nextState: {
        ammo: 0,
        reloadStartedAt: now,
        reloadingUntil: now + spec.reloadMs,
      },
    };
  }

  return {
    allowed: true,
    startedReload: false,
    isReloading: false,
    progress: 1,
    remainingMs: 0,
    nextState: {
      ammo: nextAmmo,
      reloadStartedAt: 0,
      reloadingUntil: 0,
    },
  };
}

export function getReloadProgress(
  weapon: string,
  state: WeaponMagazineState | undefined,
  now: number
): { isReloading: boolean; progress: number; ammo: number; maxAmmo: number; label: string } {
  const spec = getWeaponReloadSpec(weapon);
  if (spec.maxAmmo <= 0) {
    return { isReloading: false, progress: 1, ammo: 0, maxAmmo: 0, label: "" };
  }
  const synced = syncMagazineState(weapon, state, now);
  if (synced.reloadingUntil > now) {
    const remaining = synced.reloadingUntil - now;
    const total = Math.max(1, synced.reloadingUntil - synced.reloadStartedAt);
    return {
      isReloading: true,
      progress: Math.max(0, Math.min(1, 1 - remaining / total)),
      ammo: 0,
      maxAmmo: spec.maxAmmo,
      label: spec.reloadLabel,
    };
  }
  return {
    isReloading: false,
    progress: 1,
    ammo: synced.ammo,
    maxAmmo: spec.maxAmmo,
    label: "",
  };
}

export function canApplyKnockback(
  weapon: string,
  lastKnockbackAt: number | undefined,
  now: number
): boolean {
  const spec = getWeaponReloadSpec(weapon);
  if (spec.knockbackCooldownMs <= 0) return true;
  if (!lastKnockbackAt) return true;
  return now - lastKnockbackAt >= spec.knockbackCooldownMs;
}
