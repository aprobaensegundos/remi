/**
 * Pure logic for Police Battle Royale (Map 20) waves, diverse enemy archetypes,
 * smart wall-avoidance pathfinding, tear-gas cloud generation, and Mayor Police Backup cooldown.
 */

export type WaveEnemyArchetype =
  | "policia_lento"
  | "motochorro_operativo"
  | "dron_seguridad"
  | "infante_escudo"
  | "super_boss_policia";

export interface WaveEnemySpec {
  type: WaveEnemyArchetype;
  name: string;
  hp: number;
  speed: number;
  tickMs: number;
  canShoot: boolean;
  fliesOverWalls: boolean;
}

export const TOTAL_POLICE_WAVES = 5;
export const MAYOR_BACKUP_COOLDOWN_MS = 75_000;
export const MAYOR_BACKUP_DURATION_MS = 25_000;

export function pickWaveEnemyType(wave: number, roll: number): WaveEnemyArchetype {
  const safeRoll = Math.max(0, Math.min(0.9999, roll));
  if (wave <= 1) {
    if (safeRoll < 0.35) return "policia_lento";
    if (safeRoll < 0.7) return "motochorro_operativo";
    return "dron_seguridad";
  }
  if (safeRoll < 0.22) return "policia_lento";
  if (safeRoll < 0.52) return "motochorro_operativo";
  if (safeRoll < 0.8) return "dron_seguridad";
  return "infante_escudo";
}

export function getWaveEnemySpec(type: WaveEnemyArchetype, wave: number): WaveEnemySpec {
  const w = Math.max(1, Math.floor(wave || 1));
  switch (type) {
    case "motochorro_operativo":
      return {
        type,
        name: "⚡ Motopibe Veloz",
        hp: 58 + w * 14,
        speed: 3.3,
        tickMs: 360,
        canShoot: false,
        fliesOverWalls: false
      };
    case "dron_seguridad":
      return {
        type,
        name: "🛸 Dron Táctico Muni",
        hp: 65 + w * 16,
        speed: 2.1,
        tickMs: 520,
        canShoot: true,
        fliesOverWalls: true
      };
    case "infante_escudo":
      return {
        type,
        name: "🛡️ Infante Blindado",
        hp: 155 + w * 32,
        speed: 1.5,
        tickMs: 780,
        canShoot: false,
        fliesOverWalls: false
      };
    case "super_boss_policia":
      return {
        type,
        name: "🚨 COMISARIO ALBERTO F.",
        hp: 1350,
        speed: 2.2,
        tickMs: 420,
        canShoot: true,
        fliesOverWalls: false
      };
    default:
      return {
        type: "policia_lento",
        name: "Oficial de Operativo",
        hp: 70 + w * 16,
        speed: 1.8,
        tickMs: 580,
        canShoot: false,
        fliesOverWalls: false
      };
  }
}

export function getWaveComposition(wave: number, rng: () => number = Math.random): WaveEnemyArchetype[] {
  if (wave >= TOTAL_POLICE_WAVES) {
    return ["super_boss_policia", "dron_seguridad", "motochorro_operativo", "dron_seguridad"];
  }
  const count = 4 + wave * 2;
  const list: WaveEnemyArchetype[] = [];
  // Guarantee variety in every single wave so enemies are never all identical
  list.push("motochorro_operativo", "dron_seguridad");
  if (wave >= 2) list.push("infante_escudo");
  while (list.length < count) {
    list.push(pickWaveEnemyType(wave, rng()));
  }
  return list;
}

export function getTearGasWaveSpec(wave: number): { count: number; minRadiusTiles: number; maxRadiusTiles: number } {
  const w = Math.max(1, Math.min(TOTAL_POLICE_WAVES, Math.floor(wave || 1)));
  return {
    count: 3 + w,
    minRadiusTiles: 3.6,
    maxRadiusTiles: 5.1
  };
}

export function isPoliceRoyaleFinished(currentWave: number, remainingEnemies: number): boolean {
  return currentWave >= TOTAL_POLICE_WAVES && remainingEnemies <= 0;
}

/**
 * Smart 4-way obstacle-detour step calculator so enemies never freeze against walls.
 */
export function computeSmartEnemyStep(
  gx: number,
  gy: number,
  targetX: number,
  targetY: number,
  isWalkable: (x: number, y: number) => boolean,
  preferredDetourSign: number = 1
): { nextX: number; nextY: number; nextDetourSign: number } {
  const dx = targetX - gx;
  const dy = targetY - gy;
  const sx = Math.sign(dx);
  const sy = Math.sign(dy);

  const tryMove = (nx: number, ny: number) => (nx !== gx || ny !== gy) && isWalkable(nx, ny);

  const primaryCandidates: [number, number][] =
    Math.abs(dx) >= Math.abs(dy)
      ? [
          [gx + sx, gy],
          [gx, gy + sy]
        ]
      : [
          [gx, gy + sy],
          [gx + sx, gy]
        ];

  for (const [nx, ny] of primaryCandidates) {
    if (tryMove(nx, ny)) {
      return { nextX: nx, nextY: ny, nextDetourSign: preferredDetourSign };
    }
  }

  // Primary axes blocked: steer perpendicularly around the wall!
  const sign = preferredDetourSign >= 0 ? 1 : -1;
  const detourCandidates: [number, number, number][] =
    Math.abs(dx) >= Math.abs(dy)
      ? [
          [gx, gy + sign, sign],
          [gx, gy - sign, -sign],
          [gx - sx, gy, sign]
        ]
      : [
          [gx + sign, gy, sign],
          [gx - sign, gy, -sign],
          [gx, gy - sy, sign]
        ];

  for (const [nx, ny, nextSign] of detourCandidates) {
    if (tryMove(nx, ny)) {
      return { nextX: nx, nextY: ny, nextDetourSign: nextSign };
    }
  }

  return { nextX: gx, nextY: gy, nextDetourSign: -sign };
}

export function canCallMayorBackup(isMayor: boolean, lastCalledAt: number, now: number): boolean {
  if (!isMayor) return false;
  if (!lastCalledAt || lastCalledAt <= 0) return true;
  return now - lastCalledAt >= MAYOR_BACKUP_COOLDOWN_MS;
}

export function getMayorBackupRemainingSec(lastCalledAt: number, now: number): number {
  if (!lastCalledAt || lastCalledAt <= 0) return 0;
  const remMs = MAYOR_BACKUP_COOLDOWN_MS - (now - lastCalledAt);
  return remMs > 0 ? Math.ceil(remMs / 1000) : 0;
}
