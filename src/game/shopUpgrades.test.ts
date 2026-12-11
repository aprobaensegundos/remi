import test from "node:test";
import assert from "node:assert/strict";
import {
  createDefaultUpgradeState,
  getBotinesBonuses,
  getFachaMultiplier,
  getWeaponSpec,
  purchasePassiveUpgrade,
  purchaseWeaponUpgrade
} from "./shopUpgrades";

test("weapon upgrades scale damage, capacity, reload speed, and deduct Ortizas", () => {
  let state = createDefaultUpgradeState();
  const base = getWeaponSpec("puños", 1);
  const res = purchaseWeaponUpgrade(state, 100, "puños");
  assert.equal(res.ok, true);
  assert.equal(res.ortizas, 65);
  assert.equal(res.state.weaponLevels["puños"], 2);
  assert.ok(res.newSpec!.damage > base.damage);
  assert.ok(res.newSpec!.cd < base.cd);

  const baseSifon = getWeaponSpec("sifon", 1);
  const resSifon = purchaseWeaponUpgrade(res.state, 100, "sifon");
  assert.equal(resSifon.ok, true);
  assert.ok(resSifon.newSpec!.damage > baseSifon.damage);
  assert.ok(resSifon.newSpec!.maxAmmo > baseSifon.maxAmmo);
  assert.ok(resSifon.newSpec!.reloadMs < baseSifon.reloadMs);
});

test("weapon upgrade blocks purchase with insufficient Ortizas or max level", () => {
  let state = createDefaultUpgradeState();
  const poor = purchaseWeaponUpgrade(state, 10, "reposera");
  assert.equal(poor.ok, false);
  assert.equal(poor.ortizas, 10);

  let ortizas = 500;
  for (let i = 0; i < 3; i++) {
    const r = purchaseWeaponUpgrade(state, ortizas, "gomera");
    assert.equal(r.ok, true);
    state = r.state;
    ortizas = r.ortizas;
  }
  const overMax = purchaseWeaponUpgrade(state, ortizas, "gomera");
  assert.equal(overMax.ok, false);
  assert.equal(state.weaponLevels["gomera"], 4);
});

test("facha and botines passive upgrades scale VIP payouts and futsal agility", () => {
  let state = createDefaultUpgradeState();
  const f1 = purchasePassiveUpgrade(state, 200, "facha");
  assert.equal(f1.ok, true);
  assert.equal(f1.state.fachaLevel, 1);
  assert.ok(getFachaMultiplier(f1.state.fachaLevel) >= 1.08);
  assert.ok(getFachaMultiplier(3) <= 1.25);

  const b1 = purchasePassiveUpgrade(f1.state, f1.ortizas, "botines");
  assert.equal(b1.ok, true);
  assert.equal(b1.state.botinesLevel, 1);
  const bonus = getBotinesBonuses(b1.state.botinesLevel);
  assert.ok(bonus.dribbleMult > 1);
  assert.ok(bonus.powerMult > 1);
});
