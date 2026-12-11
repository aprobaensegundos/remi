export type BlockKind = "normal" | "bomb" | "lightning";

export interface BounceBlock {
  id: number;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  kind: BlockKind;
  flash: number;
}

export interface BouncePickup {
  id: number;
  col: number;
  row: number;
  collected: boolean;
}

export interface BounceBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

export interface BounceConfig {
  width: number;
  height: number;
  cols: number;
  maxRows: number;
  topOffset: number;
  cellHeight: number;
  ballRadius: number;
  ballSpeed: number;
}

export const DEFAULT_BOUNCE_CONFIG: BounceConfig = {
  width: 240,
  height: 310,
  cols: 6,
  maxRows: 7,
  topOffset: 36,
  cellHeight: 34,
  ballRadius: 5,
  ballSpeed: 370
};

export function getBlockRect(col: number, row: number, cfg: BounceConfig = DEFAULT_BOUNCE_CONFIG) {
  const pad = 3;
  const cellW = cfg.width / cfg.cols;
  return {
    x: col * cellW + pad,
    y: cfg.topOffset + row * cfg.cellHeight + pad,
    w: cellW - pad * 2,
    h: cfg.cellHeight - pad * 2
  };
}

export function clampAimAngle(dx: number, dy: number): number {
  let ang = Math.atan2(dy, dx);
  // Always aim upward between -165 deg and -15 deg
  const minAng = -Math.PI + 0.24;
  const maxAng = -0.24;
  if (ang > 0) {
    ang = dx >= 0 ? maxAng : minAng;
  }
  return Math.max(minAng, Math.min(maxAng, ang));
}

export function resolveCircleRectCollision(
  cx: number,
  cy: number,
  r: number,
  rect: { x: number; y: number; w: number; h: number }
): { hit: boolean; nx: number; ny: number; overlap: number } {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= r * r) {
    return { hit: false, nx: 0, ny: 0, overlap: 0 };
  }
  const dist = Math.sqrt(distSq);
  if (dist < 0.0001) {
    // Center inside rect — push out along shallowest axis
    const leftPen = cx - rect.x;
    const rightPen = rect.x + rect.w - cx;
    const topPen = cy - rect.y;
    const botPen = rect.y + rect.h - cy;
    const minPen = Math.min(leftPen, rightPen, topPen, botPen);
    if (minPen === leftPen) return { hit: true, nx: -1, ny: 0, overlap: r + leftPen };
    if (minPen === rightPen) return { hit: true, nx: 1, ny: 0, overlap: r + rightPen };
    if (minPen === topPen) return { hit: true, nx: 0, ny: -1, overlap: r + topPen };
    return { hit: true, nx: 0, ny: 1, overlap: r + botPen };
  }
  return {
    hit: true,
    nx: dx / dist,
    ny: dy / dist,
    overlap: r - dist
  };
}

export function spawnBounceRow(
  round: number,
  nextIdStart: number,
  rng: () => number = Math.random,
  cols: number = DEFAULT_BOUNCE_CONFIG.cols
): { blocks: BounceBlock[]; pickup: BouncePickup | null; nextId: number } {
  let id = nextIdStart;
  const blocks: BounceBlock[] = [];
  const pickupCol = Math.floor(rng() * cols);
  let pickup: BouncePickup | null = null;

  // Guarantee at least 2 blocks and at most cols - 1 so there is always space for +1 ball pickup
  const baseChance = Math.min(0.75, 0.42 + round * 0.025);
  for (let col = 0; col < cols; col++) {
    if (col === pickupCol) {
      pickup = { id: id++, col, row: 0, collected: false };
      continue;
    }
    if (rng() < baseChance) {
      const specialRoll = rng();
      let kind: BlockKind = "normal";
      if (round >= 2 && specialRoll < 0.1) kind = "bomb";
      else if (round >= 3 && specialRoll < 0.18) kind = "lightning";
      const hp = kind === "normal"
        ? Math.max(1, round + (rng() < 0.25 ? Math.ceil(round * 0.5) : 0))
        : Math.max(1, Math.ceil(round * 0.75));
      blocks.push({ id: id++, col, row: 0, hp, maxHp: hp, kind, flash: 0 });
    }
  }

  if (blocks.length === 0) {
    const fallbackCol = (pickupCol + 1) % cols;
    blocks.push({ id: id++, col: fallbackCol, row: 0, hp: Math.max(1, round), maxHp: Math.max(1, round), kind: "normal", flash: 0 });
  }

  return { blocks, pickup, nextId: id };
}

export function advanceBounceRows(
  blocks: BounceBlock[],
  pickups: BouncePickup[],
  maxRows: number = DEFAULT_BOUNCE_CONFIG.maxRows
): { blocks: BounceBlock[]; pickups: BouncePickup[]; gameOver: boolean } {
  const shiftedBlocks = blocks.map((b) => ({ ...b, row: b.row + 1 }));
  const shiftedPickups = pickups
    .filter((p) => !p.collected)
    .map((p) => ({ ...p, row: p.row + 1 }))
    .filter((p) => p.row < maxRows);
  const gameOver = shiftedBlocks.some((b) => b.row >= maxRows);
  return { blocks: shiftedBlocks, pickups: shiftedPickups, gameOver };
}

export function computeBounceOrtizasReward(roundsCleared: number, alreadyAwardedToday: number, dailyCap = 30): number {
  const earned = Math.floor(Math.max(0, roundsCleared) / 2) * 3;
  const remaining = Math.max(0, dailyCap - Math.max(0, alreadyAwardedToday));
  return Math.min(earned, remaining);
}
