import test from "node:test";
import assert from "node:assert/strict";
import {
  applyVipChoice,
  createVipConversationState,
  evaluateVipOutcome,
  getActiveVipsForPhase,
  getVipMoodBand,
  orderVipChoicesAntiSpam,
  VIP_TIME_ROSTER
} from "./vipFlirting";

test("calibrated sincere + playful escalation reaches jackpot tier", () => {
  let st = createVipConversationState("vip_valen", "sincere");
  st = applyVipChoice(st, { rapportDelta: 2, tensionDelta: 1 });
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 2 });
  st = applyVipChoice(st, { rapportDelta: 2, tensionDelta: 2 });
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 1 });

  const res = evaluateVipOutcome(st, { jackpot: 60, good: 22, loss: -20 });
  assert.equal(res.tier, "jackpot");
  assert.equal(res.ortizasDelta, 60);

  const fachaRes = evaluateVipOutcome(st, { jackpot: 60, good: 22, loss: -20 }, 2);
  assert.equal(fachaRes.ortizasDelta, 78);
});

test("over-polite validation without tension lands in neutral friendzone", () => {
  let st = createVipConversationState("vip_cata", "playful");
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 0 });
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 0 });
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 0 });
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 0 });

  const res = evaluateVipOutcome(st);
  assert.equal(res.tier, "neutral");
  assert.equal(res.ortizasDelta, 0);
});

test("arrogant missteps and reactance cause loss penalty", () => {
  let st = createVipConversationState("vip_agustina", "physical");
  st = applyVipChoice(st, { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 });
  st = applyVipChoice(st, { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 });
  st = applyVipChoice(st, { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 });

  const res = evaluateVipOutcome(st, { jackpot: 65, good: 25, loss: -22 });
  assert.equal(res.tier, "loss");
  assert.equal(res.ortizasDelta, -22);
});

test("early slip can recover to good tier with calibrated responses", () => {
  let st = createVipConversationState("vip_valen", "sincere");
  st = applyVipChoice(st, { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 });
  assert.equal(getVipMoodBand(st), "guarded");

  st = applyVipChoice(st, { rapportDelta: 2, tensionDelta: 1 });
  st = applyVipChoice(st, { rapportDelta: 2, tensionDelta: 1 });
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 1 });

  const res = evaluateVipOutcome(st);
  assert.equal(res.tier, "good");
  assert.ok(res.ortizasDelta > 0);
});

test("mood band classifies intrigued when both rapport and tension build cleanly", () => {
  let st = createVipConversationState("vip_cata", "playful");
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 1 });
  st = applyVipChoice(st, { rapportDelta: 1, tensionDelta: 1 });
  assert.equal(getVipMoodBand(st), "intrigued");
});

test("anti-A-spam keeps strongest option out of slot 0 on turns 0-1 and avoids repeated slot", () => {
  const sample = [
    { id: "best", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 } },
    { id: "safe", impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 } },
    { id: "cocky", impact: { rapportDelta: -1, tensionDelta: 1, misstepDelta: 1 } },
    { id: "bad", impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 } }
  ];

  const t0 = orderVipChoicesAntiSpam(sample, 0, null, () => 0.1);
  assert.notEqual(t0.bestSlot, 0);
  const t1 = orderVipChoicesAntiSpam(sample, 1, t0.bestSlot, () => 0.1);
  assert.notEqual(t1.bestSlot, 0);
  assert.notEqual(t1.bestSlot, t0.bestSlot);
});

test("time-of-day VIP roster provides 3 distinct personalities per phase (9 total)", () => {
  assert.equal(VIP_TIME_ROSTER.length, 9);
  const morning = getActiveVipsForPhase("mañana");
  const afternoon = getActiveVipsForPhase("tarde");
  const night = getActiveVipsForPhase("noche");
  assert.equal(morning.length, 3);
  assert.equal(afternoon.length, 3);
  assert.equal(night.length, 3);
  const uniqueIds = new Set([...morning, ...afternoon, ...night].map((v) => v.id));
  assert.equal(uniqueIds.size, 9);
});

