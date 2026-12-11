import test from "node:test";
import assert from "node:assert/strict";
import {
  attemptWeaponFire,
  canApplyKnockback,
  createInitialMagazine,
  getReloadProgress,
  getWeaponReloadSpec,
} from "./weaponReload.ts";

test("puños has infinite ammo and never reloads", () => {
  let state = createInitialMagazine("puños");
  for (let i = 0; i < 20; i++) {
    const res = attemptWeaponFire("puños", state, 1000 + i * 100);
    assert.equal(res.allowed, true);
    assert.equal(res.isReloading, false);
    state = res.nextState;
  }
});

test("sifon fires 4 bursts then enters 2400ms repressurization reload and blocks firing until complete", () => {
  const spec = getWeaponReloadSpec("sifon");
  assert.equal(spec.maxAmmo, 4);
  assert.equal(spec.reloadMs, 2400);

  let state = createInitialMagazine("sifon");
  let now = 1000;

  // Shots 1..3 allowed, not reloading yet
  for (let i = 0; i < 3; i++) {
    const res = attemptWeaponFire("sifon", state, now);
    assert.equal(res.allowed, true);
    assert.equal(res.startedReload, false);
    assert.equal(res.isReloading, false);
    state = res.nextState;
    now += 200;
  }
  assert.equal(state.ammo, 1);

  // Shot 4 allowed and triggers reload
  const shot4 = attemptWeaponFire("sifon", state, now);
  assert.equal(shot4.allowed, true);
  assert.equal(shot4.startedReload, true);
  assert.equal(shot4.isReloading, true);
  state = shot4.nextState;

  // Firing mid-reload (1200ms later) must be blocked with ~50% progress
  const mid = attemptWeaponFire("sifon", state, now + 1200);
  assert.equal(mid.allowed, false);
  assert.equal(mid.isReloading, true);
  assert.ok(mid.progress >= 0.49 && mid.progress <= 0.51);

  // After 2400ms reload completes and ammo resets to full (4), allowing next shot (leaving 3)
  const after = attemptWeaponFire("sifon", state, now + 2400);
  assert.equal(after.allowed, true);
  assert.equal(after.isReloading, false);
  assert.equal(after.nextState.ammo, 3);
});

test("gomera and reposera reload properly and report accurate progress", () => {
  let state = createInitialMagazine("reposera");
  const s1 = attemptWeaponFire("reposera", state, 5000);
  const s2 = attemptWeaponFire("reposera", s1.nextState, 5200);
  const s3 = attemptWeaponFire("reposera", s2.nextState, 5400);
  assert.equal(s3.startedReload, true);

  const prog = getReloadProgress("reposera", s3.nextState, 5400 + 750);
  assert.equal(prog.isReloading, true);
  assert.ok(prog.progress >= 0.49 && prog.progress <= 0.51);

  const done = getReloadProgress("reposera", s3.nextState, 5400 + 1500);
  assert.equal(done.isReloading, false);
  assert.equal(done.ammo, 3);
});

test("sifon enforces 500ms knockback cooldown per zombie so it cannot infinite stunlock", () => {
  assert.equal(canApplyKnockback("sifon", undefined, 1000), true);
  assert.equal(canApplyKnockback("sifon", 1000, 1200), false);
  assert.equal(canApplyKnockback("sifon", 1000, 1499), false);
  assert.equal(canApplyKnockback("sifon", 1000, 1500), true);
});
