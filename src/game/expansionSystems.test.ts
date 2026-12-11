import test from "node:test";
import assert from "node:assert/strict";
import {
  getPacoInitialStats,
  computePacoCombatState,
  shouldUnlockDanyTripWhatsApp,
  isDanyWaitingAtGianHouse,
  getMayorDiscountedPrice,
  canClaimMayorDailyTax,
  shouldTriggerElonArrival,
  getRocketProgress,
  getIntercityTravelCost,
  checkMileiEligibility,
} from "./expansionSystems";

test("Paco rematch scales HP and cycles dynamic speeds & powers", () => {
  const r1 = getPacoInitialStats(1);
  const r2 = getPacoInitialStats(2);
  assert.equal(r1.isRematch, false);
  assert.equal(r2.isRematch, true);
  assert.ok(r2.maxHp > r1.maxHp * 1.7);

  const normalPhase = computePacoCombatState({ fightNumber: 2, hp: 700, maxHp: 840, elapsedMs: 500 });
  const turboPhase = computePacoCombatState({ fightNumber: 2, hp: 700, maxHp: 840, elapsedMs: 3600 });
  const tankPhase = computePacoCombatState({ fightNumber: 2, hp: 700, maxHp: 840, elapsedMs: 7000 });
  const desperatePhase = computePacoCombatState({ fightNumber: 2, hp: 200, maxHp: 840, elapsedMs: 1000 });

  assert.equal(normalPhase.mode, "normal");
  assert.equal(turboPhase.mode, "turbo");
  assert.ok(turboPhase.speed > normalPhase.speed);
  assert.equal(turboPhase.canShadowDash, true);

  assert.equal(tankPhase.mode, "tank");
  assert.equal(tankPhase.damageMultiplier, 0.5);
  assert.equal(tankPhase.canDropSmoke, true);

  assert.equal(desperatePhase.mode, "enraged_desperate");
  assert.equal(desperatePhase.projectileBurstCount, 8);
});

test("Dany out-of-town WhatsApp unlocks 2 days after night photoshoot and waits in the morning", () => {
  assert.equal(
    shouldUnlockDanyTripWhatsApp({
      danyQuestState: 4,
      danyPhotoshootDay: 3,
      currentDay: 4,
      currentPhase: "mañana",
      danyOutOfTownState: 0,
    }),
    false
  );
  assert.equal(
    shouldUnlockDanyTripWhatsApp({
      danyQuestState: 4,
      danyPhotoshootDay: 3,
      currentDay: 5,
      currentPhase: "mañana",
      danyOutOfTownState: 0,
    }),
    true
  );

  assert.equal(
    isDanyWaitingAtGianHouse({
      danyQuestState: 4,
      danyPhotoshootDay: 3,
      currentDay: 5,
      currentPhase: "mañana",
      danyOutOfTownState: 2,
    }),
    true
  );
  assert.equal(
    isDanyWaitingAtGianHouse({
      danyQuestState: 4,
      danyPhotoshootDay: 3,
      currentDay: 5,
      currentPhase: "noche",
      danyOutOfTownState: 2,
    }),
    false
  );
});

test("Mayor of Carlos Paz grants 40% discount and daily municipal tax", () => {
  assert.equal(getMayorDiscountedPrice(100, false), 100);
  assert.equal(getMayorDiscountedPrice(100, true), 60);
  assert.equal(getMayorDiscountedPrice(25, true), 15);

  assert.equal(canClaimMayorDailyTax(false, 0, 2), false);
  assert.equal(canClaimMayorDailyTax(true, 0, 2), true);
  assert.equal(canClaimMayorDailyTax(true, 2, 2), false);
  assert.equal(canClaimMayorDailyTax(true, 2, 3), true);
});

test("Elon Musk triggers once both Nico and Gian missions are completed in any order", () => {
  assert.equal(shouldTriggerElonArrival({ nicoMissionCompleted: true, gianMissionCompleted: false, elonIntroSeen: false }), false);
  assert.equal(shouldTriggerElonArrival({ nicoMissionCompleted: false, gianMissionCompleted: true, elonIntroSeen: false }), false);
  assert.equal(shouldTriggerElonArrival({ nicoMissionCompleted: true, gianMissionCompleted: true, elonIntroSeen: false }), true);
  assert.equal(shouldTriggerElonArrival({ nicoMissionCompleted: true, gianMissionCompleted: true, elonIntroSeen: true }), false);
});

test("Rocket parts progression and free travel unlock", () => {
  const p0 = getRocketProgress([]);
  assert.equal(p0.count, 0);
  assert.equal(p0.readyToLaunch, false);

  const p2 = getRocketProgress(["gyro_esteban", "core_abuela"]);
  assert.equal(p2.count, 2);
  assert.deepEqual(p2.missing, ["injector_cba"]);
  assert.equal(p2.readyToLaunch, false);

  const p3 = getRocketProgress(["gyro_esteban", "injector_cba", "core_abuela"]);
  assert.equal(p3.readyToLaunch, true);

  assert.equal(getIntercityTravelCost({ rocketUnlocked: false, isMayor: false }), 25);
  assert.equal(getIntercityTravelCost({ rocketUnlocked: false, isMayor: true }), 15);
  assert.equal(getIntercityTravelCost({ rocketUnlocked: true, isMayor: false }), 0);
});

test("Milei protocol gate requires rocket, Futsal Cup, AND Mayor status", () => {
  const blockedNoCup = checkMileiEligibility({
    rocketUnlocked: true,
    hasWonFutsalCup: false,
    isMayorOfCarlosPaz: true,
  });
  assert.equal(blockedNoCup.canMeetMilei, false);
  assert.equal(blockedNoCup.hasSportsMerit, false);
  assert.equal(blockedNoCup.missingReasons.length, 1);

  const blockedNoMayor = checkMileiEligibility({
    rocketUnlocked: true,
    hasWonFutsalCup: true,
    isMayorOfCarlosPaz: false,
  });
  assert.equal(blockedNoMayor.canMeetMilei, false);
  assert.equal(blockedNoMayor.isPublicOfficial, false);
  assert.equal(blockedNoMayor.missingReasons.length, 1);

  const allowed = checkMileiEligibility({
    rocketUnlocked: true,
    hasWonFutsalCup: true,
    isMayorOfCarlosPaz: true,
  });
  assert.equal(allowed.canMeetMilei, true);
  assert.equal(allowed.missingReasons.length, 0);
});
