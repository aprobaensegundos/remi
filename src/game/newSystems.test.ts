import test from "node:test";
import assert from "node:assert/strict";
import { formatEmmyTableMessage, pickEmmyScamForDay } from "./emmyWhatsapp";
import { createMiguelHeist, tapMiguelSpot, tickMiguelHeist } from "./duendeMiguel";
import { applyVipFirenzePrice, getVipRank } from "./vipReputation";
import { canClaimDailyPacoRematch, claimCiberPayout } from "./npcFavors";

test("Emmy WhatsApp rotates bizarre scams and formats live tournament table", () => {
  const scam1 = pickEmmyScamForDay(1);
  const scam2 = pickEmmyScamForDay(2);
  assert.notEqual(scam1.id, scam2.id);
  assert.ok(scam1.haggleCost < scam1.cost);

  const tableMsg = formatEmmyTableMessage(
    {
      phase: "league",
      matchday: 2,
      nextMatchDay: 3,
      nextRivalName: "Patronato FC",
      roundName: "Fecha 2",
      standings: [
        { id: "rami", name: "Rami FC", pts: 6, gf: 5, ga: 1, pj: 2 },
        { id: "pat", name: "Patronato FC", pts: 3, gf: 2, ga: 2, pj: 2 }
      ]
    },
    3,
    "noche"
  );
  assert.match(tableMsg, /Rami FC: 6 pts/);
  assert.match(tableMsg, /ESTA NOCHE/);
});

test("Duende Miguel heist requires 4 hits, penalizes 2 decoys, and can genuinely escape on mistakes or timeout", () => {
  const rng = () => 0.2;
  let state = createMiguelHeist(100, rng);
  assert.ok(state.stolenAmount >= 15 && state.stolenAmount <= 42);
  assert.equal(state.decoySpotIndices.length, 2);
  assert.equal(state.status, "active");

  const decoyRes = tapMiguelSpot(state, state.decoySpotIndices[0], rng);
  assert.equal(decoyRes.outcome, "decoy");
  assert.ok(decoyRes.state.timeLeftMs < state.timeLeftMs);
  assert.ok(decoyRes.state.stolenAmount > state.stolenAmount);
  state = decoyRes.state;

  for (let i = 0; i < 4; i++) {
    const hitRes = tapMiguelSpot(state, state.realSpotIndex, rng);
    state = hitRes.state;
  }
  assert.equal(state.status, "caught");

  // 3 decoy mistakes cause immediate escape loss
  let failState = createMiguelHeist(100, rng);
  for (let i = 0; i < 3; i++) {
    failState = tapMiguelSpot(failState, failState.decoySpotIndices[0], rng).state;
  }
  assert.equal(failState.status, "escaped");

  const escaped = tickMiguelHeist(createMiguelHeist(80, rng), 10000, false, rng);
  assert.equal(escaped.status, "escaped");
});

test("VIP Reputation Rank grants scaling Firenze discounts, crit chance, and bonus HP", () => {
  const low = getVipRank({ charmedGirlsCount: 0, danyRomanceCompleted: false, fachaLevel: 0 });
  assert.equal(low.level, 0);
  assert.equal(low.firenzeDiscount, 0);

  const high = getVipRank({ charmedGirlsCount: 4, danyRomanceCompleted: true, fachaLevel: 2 });
  assert.equal(high.level, 3);
  assert.equal(high.firenzeDiscount, 0.25);
  assert.ok(high.combatCritChance >= 0.2);
  assert.equal(applyVipFirenzePrice(20, high.firenzeDiscount), 15);
});

test("Economy caps prevent infinite Ciber mining and same-day Paco rematch farming", () => {
  let caps = { day: 2, ciberEarnedToday: 0, emmyTrainingWinsToday: 0, pacoRematchLastDay: 1, miguelBountyLastDay: 0 };
  const first = claimCiberPayout(caps, 30);
  assert.equal(first.granted, 30);
  assert.equal(first.capped, false);

  const second = claimCiberPayout(first.nextCaps, 30);
  assert.equal(second.granted, 10);
  assert.equal(second.capped, true);

  const third = claimCiberPayout(second.nextCaps, 20);
  assert.equal(third.granted, 0);

  assert.equal(canClaimDailyPacoRematch(caps, 2), true);
  assert.equal(canClaimDailyPacoRematch({ ...caps, pacoRematchLastDay: 2 }, 2), false);
});
