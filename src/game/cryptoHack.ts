/**
 * Pure logic for silent random-day crypto wallet hacks in Carlos Paz RPG.
 * Hacks occur silently every 2-4 random in-game days if Rami owns any crypto.
 * No notification is shown during normal gameplay — Rami only learns about
 * the missing coins when he visits Firenze's Crypto Terminal to buy or sell.
 */

export type CryptoCoinId = "criptonico" | "criptogian";

export interface CryptoHackIncident {
  coinId: CryptoCoinId;
  coinLabel: string;
  lostAmount: number;
  day: number;
  hackerTag: string;
}

export interface CryptoHackState {
  criptonicoOwned: number;
  criptogianOwned: number;
  nextHackDay: number;
  pendingHackAlerts: CryptoHackIncident[];
}

export const HACKER_TAGS = [
  "El Fantasma del San Roque",
  "Ciber-Trucho de la Terminal",
  "Bot Cuartetero 3000",
  "Phishing del Cucú"
] as const;

export function scheduleNextHackDay(currentDay: number, rng: () => number = Math.random): number {
  const safeDay = Math.max(1, Math.floor(currentDay || 1));
  const offset = 2 + Math.floor(rng() * 3); // 2, 3, or 4 days
  return safeDay + offset;
}

export function createInitialCryptoHackState(
  currentDay = 1,
  rng: () => number = Math.random
): CryptoHackState {
  return {
    criptonicoOwned: 0,
    criptogianOwned: 0,
    nextHackDay: scheduleNextHackDay(currentDay, rng),
    pendingHackAlerts: []
  };
}

/**
 * Evaluates whether a silent hack occurs on `currentDay`.
 * Returns updated state + whether a hack happened (never triggers UI toasts!).
 */
export function evaluateSilentDailyHack(
  state: CryptoHackState,
  currentDay: number,
  rng: () => number = Math.random
): { state: CryptoHackState; hacked: boolean; incident: CryptoHackIncident | null } {
  const safeDay = Math.max(1, Math.floor(currentDay || 1));
  const nextScheduled = state.nextHackDay > 0 ? state.nextHackDay : scheduleNextHackDay(safeDay, rng);

  if (safeDay < nextScheduled) {
    return {
      state: { ...state, nextHackDay: nextScheduled },
      hacked: false,
      incident: null
    };
  }

  // Schedule next future hack window regardless of whether user holds crypto today
  const futureHackDay = scheduleNextHackDay(safeDay, rng);

  const candidates: CryptoCoinId[] = [];
  if (state.criptonicoOwned > 0) candidates.push("criptonico");
  if (state.criptogianOwned > 0) candidates.push("criptogian");

  if (candidates.length === 0) {
    return {
      state: { ...state, nextHackDay: futureHackDay },
      hacked: false,
      incident: null
    };
  }

  const targetCoin = candidates[Math.floor(rng() * candidates.length) % candidates.length];
  const currentBalance =
    targetCoin === "criptonico" ? state.criptonicoOwned : state.criptogianOwned;

  // Steal at least 1 coin, up to ~20% for large wallets (capped at 3 so it stings without wiping)
  const lostAmount = Math.min(
    currentBalance,
    Math.max(1, Math.min(3, Math.floor(currentBalance * 0.2) || 1))
  );

  const incident: CryptoHackIncident = {
    coinId: targetCoin,
    coinLabel: targetCoin === "criptonico" ? "$CRIPTONICO" : "$CRYPTOGIAN",
    lostAmount,
    day: safeDay,
    hackerTag: HACKER_TAGS[Math.floor(rng() * HACKER_TAGS.length) % HACKER_TAGS.length]
  };

  const nextState: CryptoHackState = {
    criptonicoOwned:
      targetCoin === "criptonico" ? Math.max(0, state.criptonicoOwned - lostAmount) : state.criptonicoOwned,
    criptogianOwned:
      targetCoin === "criptogian" ? Math.max(0, state.criptogianOwned - lostAmount) : state.criptogianOwned,
    nextHackDay: futureHackDay,
    pendingHackAlerts: [...state.pendingHackAlerts, incident]
  };

  return { state: nextState, hacked: true, incident };
}

/**
 * Formats pending alerts for display inside Firenze's Crypto Terminal
 * and clears them once acknowledged/closed.
 */
export function acknowledgePendingHackAlerts(state: CryptoHackState): {
  acknowledged: CryptoHackIncident[];
  nextState: CryptoHackState;
} {
  return {
    acknowledged: [...state.pendingHackAlerts],
    nextState: {
      ...state,
      pendingHackAlerts: []
    }
  };
}
