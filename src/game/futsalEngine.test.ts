import test from "node:test";
import assert from "node:assert/strict";
import {
  canPlayTournamentMatch,
  computeOneTouchBonus,
  computeUserGoalkeeperTarget,
  getDefenderMarkingCushion,
  getStageDifficulty,
  isPassLaneOpen,
  isTacticCounteringPlay,
  pickBestRotationPocket
} from "./futsalEngine";

test("difficulty strictly increases fecha a fecha and round by round through Final", () => {
  const stages = [
    getStageDifficulty("league", 0, 0),
    getStageDifficulty("league", 1, 0),
    getStageDifficulty("league", 2, 0),
    getStageDifficulty("league", 3, 0),
    getStageDifficulty("knockout", 4, 0),
    getStageDifficulty("knockout", 4, 1),
    getStageDifficulty("knockout", 4, 2),
    getStageDifficulty("knockout", 4, 3)
  ];

  for (let i = 1; i < stages.length; i++) {
    assert.ok(
      stages[i].speedMult > stages[i - 1].speedMult,
      `Expected speedMult at stage ${i} > stage ${i - 1}`
    );
    assert.ok(
      stages[i].passCooldownSec < stages[i - 1].passCooldownSec,
      `Expected faster CPU pass tempo at stage ${i}`
    );
    assert.ok(
      stages[i].interceptRadius > stages[i - 1].interceptRadius,
      `Expected tighter interceptions at stage ${i}`
    );
    assert.ok(
      stages[i].gkReaction > stages[i - 1].gkReaction,
      `Expected stronger GK at stage ${i}`
    );
  }
});

test("night-gate blocks daytime play and blocks second match on same night", () => {
  const morning = canPlayTournamentMatch({
    currentDay: 1,
    currentPhase: "mañana",
    nextMatchDay: 1,
    tournamentPhase: "league"
  });
  assert.equal(morning.canPlay, false);
  assert.equal(morning.reasonCode, "wait_night");

  const matchNight = canPlayTournamentMatch({
    currentDay: 1,
    currentPhase: "noche",
    nextMatchDay: 1,
    tournamentPhase: "league"
  });
  assert.equal(matchNight.canPlay, true);
  assert.equal(matchNight.reasonCode, "ready");

  // After playing on Day 1 night, nextMatchDay becomes 2
  const sameNightAgain = canPlayTournamentMatch({
    currentDay: 1,
    currentPhase: "noche",
    nextMatchDay: 2,
    tournamentPhase: "league"
  });
  assert.equal(sameNightAgain.canPlay, false);
  assert.equal(sameNightAgain.reasonCode, "wait_next_day");
});

test("goalkeeper never leaves goal crease unless Arquero Jugador is activated", () => {
  const normal = computeUserGoalkeeperTarget({
    flyingGkActive: false,
    teamHasPossession: true,
    ballX: 500,
    ballY: 120,
    currentGkX: 70
  });
  assert.equal(normal.x, 70);
  assert.equal(normal.isAttacking, false);
  assert.equal(normal.goalLeftOpen, false);
  assert.ok(normal.y >= 190 && normal.y <= 260);

  const flyingAttack = computeUserGoalkeeperTarget({
    flyingGkActive: true,
    teamHasPossession: true,
    ballX: 460,
    ballY: 160,
    currentGkX: 390
  });
  assert.ok(flyingAttack.x >= 350);
  assert.equal(flyingAttack.isAttacking, true);
  assert.equal(flyingAttack.goalLeftOpen, true);

  // When possession is lost during Arquero Jugador, keeper rushes back to x = 70
  const flyingRecover = computeUserGoalkeeperTarget({
    flyingGkActive: true,
    teamHasPossession: false,
    ballX: 410,
    ballY: 225,
    currentGkX: 380
  });
  assert.equal(flyingRecover.x, 70);
  assert.equal(flyingRecover.goalLeftOpen, true);
});

test("defensive counter matrix matches real futsal plays", () => {
  assert.equal(isTacticCounteringPlay("individual", "Paralela"), true);
  assert.equal(isTacticCounteringPlay("rombo", "Corte Diagonal"), true);
  assert.equal(isTacticCounteringPlay("bloque", "Juego de Pívot"), true);
  assert.equal(isTacticCounteringPlay("bloque", "Paralela"), false);
});

test("one-touch passing builds combo streak and speed multiplier", () => {
  const fast = computeOneTouchBonus(0.7, 2);
  assert.equal(fast.isOneTouch, true);
  assert.equal(fast.nextStreak, 3);
  assert.ok(fast.speedMultiplier > 1.2);

  const slow = computeOneTouchBonus(2.4, 3);
  assert.equal(slow.isOneTouch, false);
  assert.equal(slow.nextStreak, 0);
  assert.equal(slow.speedMultiplier, 1.0);
});

test("pass lane openness and rotation pocket unmark away from close defenders", () => {
  const holder = { x: 250, y: 225 };
  const target = { x: 430, y: 225 };
  const blockerOnLine = [{ x: 340, y: 225 }];
  const defenderOffLine = [{ x: 340, y: 120 }];

  assert.equal(isPassLaneOpen(holder, target, blockerOnLine), false);
  assert.equal(isPassLaneOpen(holder, target, defenderOffLine), true);

  const pocket = pickBestRotationPocket(holder, target, [{ x: 430, y: 225 }, { x: 340, y: 225 }]);
  assert.ok(Math.abs(pocket.y - 225) >= 30, "Teammate should peel away vertically to open passing lane");
  assert.equal(isPassLaneOpen(holder, pocket, [{ x: 430, y: 225 }, { x: 340, y: 225 }]), true);
});

test("defender marking cushion stays realistic even at Gran Final", () => {
  const early = getDefenderMarkingCushion(0);
  const final = getDefenderMarkingCushion(7);
  assert.ok(early.carrierPressDist > final.carrierPressDist);
  assert.ok(final.carrierPressDist >= 26);
  assert.ok(final.offballMarkDist >= 32);
});

