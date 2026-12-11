import test from "node:test";
import assert from "node:assert/strict";
import {
  acknowledgePendingHackAlerts,
  createInitialCryptoHackState,
  evaluateSilentDailyHack,
  scheduleNextHackDay
} from "./cryptoHack";

test("scheduleNextHackDay picks between 2 and 4 days ahead", () => {
  assert.equal(scheduleNextHackDay(1, () => 0), 3);
  assert.equal(scheduleNextHackDay(1, () => 0.5), 4);
  assert.equal(scheduleNextHackDay(1, () => 0.99), 5);
});

test("silent hack does not trigger before nextHackDay", () => {
  const initial = {
    ...createInitialCryptoHackState(1, () => 0.5), // nextHackDay = 4
    criptonicoOwned: 3
  };
  const day2 = evaluateSilentDailyHack(initial, 2, () => 0.2);
  assert.equal(day2.hacked, false);
  assert.equal(day2.state.criptonicoOwned, 3);
  assert.equal(day2.state.pendingHackAlerts.length, 0);
});

test("silent hack steals coins when reaching nextHackDay and queues alert for Firenze visit", () => {
  const initial = {
    criptonicoOwned: 3,
    criptogianOwned: 0,
    nextHackDay: 4,
    pendingHackAlerts: []
  };
  const res = evaluateSilentDailyHack(initial, 4, () => 0.1);
  assert.equal(res.hacked, true);
  assert.equal(res.incident?.coinId, "criptonico");
  assert.equal(res.incident?.lostAmount, 1);
  assert.equal(res.state.criptonicoOwned, 2);
  assert.equal(res.state.pendingHackAlerts.length, 1);
  assert.ok(res.state.nextHackDay >= 6);

  const cleared = acknowledgePendingHackAlerts(res.state);
  assert.equal(cleared.acknowledged.length, 1);
  assert.equal(cleared.nextState.pendingHackAlerts.length, 0);
});

test("silent hack reschedules cleanly without creating false alert when wallet is empty", () => {
  const empty = {
    criptonicoOwned: 0,
    criptogianOwned: 0,
    nextHackDay: 3,
    pendingHackAlerts: []
  };
  const res = evaluateSilentDailyHack(empty, 3, () => 0.5);
  assert.equal(res.hacked, false);
  assert.equal(res.state.pendingHackAlerts.length, 0);
  assert.equal(res.state.nextHackDay, 6);
});
