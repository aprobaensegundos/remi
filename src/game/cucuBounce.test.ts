import test from "node:test";
import assert from "node:assert/strict";
import {
  advanceBounceRows,
  clampAimAngle,
  computeBounceOrtizasReward,
  DEFAULT_BOUNCE_CONFIG,
  getBlockRect,
  resolveCircleRectCollision,
  spawnBounceRow
} from "./cucuBounce";

test("clampAimAngle keeps aim strictly upward within playable bounce cone", () => {
  const flatRight = clampAimAngle(100, 10);
  assert.ok(flatRight <= -0.2);
  const flatLeft = clampAimAngle(-100, 10);
  assert.ok(flatLeft >= -Math.PI + 0.2);
  const straightUp = clampAimAngle(0, -100);
  assert.ok(Math.abs(straightUp + Math.PI / 2) < 0.01);
});

test("resolveCircleRectCollision detects clean bounce normal on block hit", () => {
  const rect = getBlockRect(2, 1, DEFAULT_BOUNCE_CONFIG);
  const hitBottom = resolveCircleRectCollision(rect.x + rect.w / 2, rect.y + rect.h + 3, 5, rect);
  assert.equal(hitBottom.hit, true);
  assert.ok(hitBottom.ny > 0.5);

  const miss = resolveCircleRectCollision(rect.x + rect.w / 2, rect.y + rect.h + 25, 5, rect);
  assert.equal(miss.hit, false);
});

test("spawnBounceRow creates blocks and +1 pickup, and advanceBounceRows flags game over at bottom", () => {
  const { blocks, pickup } = spawnBounceRow(3, 1, () => 0.35);
  assert.ok(blocks.length >= 1);
  assert.ok(pickup !== null);

  let curBlocks = blocks;
  let curPickups = pickup ? [pickup] : [];
  let gameOver = false;
  for (let i = 0; i < DEFAULT_BOUNCE_CONFIG.maxRows; i++) {
    const next = advanceBounceRows(curBlocks, curPickups, DEFAULT_BOUNCE_CONFIG.maxRows);
    curBlocks = next.blocks;
    curPickups = next.pickups;
    gameOver = next.gameOver;
  }
  assert.equal(gameOver, true);
});

test("computeBounceOrtizasReward respects daily cap", () => {
  assert.equal(computeBounceOrtizasReward(6, 0, 30), 9);
  assert.equal(computeBounceOrtizasReward(40, 27, 30), 3);
  assert.equal(computeBounceOrtizasReward(10, 30, 30), 0);
});
