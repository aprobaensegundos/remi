import test from "node:test";
import assert from "node:assert/strict";
import {
  checkVehicleCollision,
  createCrossingState,
  createPenaltyState,
  evaluatePenaltyPowerBand,
  getBaMinigameReward,
  moveCrossingPlayer,
  takePenaltyShot,
  tickCrossingState
} from "./buenosAiresGames";

test("Obelisco 9 de Julio crossing advances rounds and wins after 3 crossings", () => {
  let st = createCrossingState(3);
  assert.equal(st.round, 1);
  assert.equal(st.status, "playing");
  assert.equal(st.vehicles.length, 15);

  // Move safely to goal row with vehicles cleared for deterministic progression check
  st = { ...st, vehicles: [] };
  for (let r = 0; r < 3; r++) {
    st = { ...st, playerRow: 1, vehicles: [] };
    st = moveCrossingPlayer(st, 0, -1);
  }
  assert.equal(st.status, "won");
});

test("Obelisco crossing detects vehicle collision and decrements lives", () => {
  let st = createCrossingState(3);
  st = {
    ...st,
    playerCol: 4,
    playerRow: 2,
    vehicles: [{ id: "t1", lane: 2, x: 45, width: 15, speed: 30, kind: "taxi", label: "TAXI" }]
  };
  assert.equal(checkVehicleCollision(st.playerCol, st.playerRow, st.vehicles), true);

  const afterHit = tickCrossingState(st, 16);
  assert.equal(afterHit.lives, 2);
  assert.equal(afterHit.playerRow, 7);
  assert.equal(afterHit.status, "playing");
});

test("Caminito penalty shootout resolves skyed misses, saves, goals, and 3/5 win condition", () => {
  assert.equal(evaluatePenaltyPowerBand(15), "weak");
  assert.equal(evaluatePenaltyPowerBand(60), "sweet");
  assert.equal(evaluatePenaltyPowerBand(92), "skyed");

  let st = createPenaltyState(5, 3);
  // Skyed shot always misses
  const sky = takePenaltyShot(st, "top_left", 95, () => 0.99);
  assert.equal(sky.result.outcome, "miss");
  st = sky.nextState;

  // Sweet-spot shots when keeper dives wrong way score goals
  for (let i = 0; i < 4; i++) {
    const res = takePenaltyShot(st, "top_right", 62, () => 0.95);
    assert.equal(res.result.outcome, "goal");
    st = res.nextState;
  }
  assert.equal(st.goals, 4);
  assert.equal(st.status, "won");
});

test("Buenos Aires minigame rewards only pay once (anti-exploit)", () => {
  assert.equal(getBaMinigameReward("obelisco_crossing", false), 30);
  assert.equal(getBaMinigameReward("obelisco_crossing", true), 0);
  assert.equal(getBaMinigameReward("caminito_penalties", false), 30);
  assert.equal(getBaMinigameReward("caminito_penalties", true), 0);
});
