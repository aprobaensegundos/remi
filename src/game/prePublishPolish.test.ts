import test from "node:test";
import assert from "node:assert/strict";
import {
  MAYOR_BACKUP_COOLDOWN_MS,
  TOTAL_POLICE_WAVES,
  canCallMayorBackup,
  computeSmartEnemyStep,
  getMayorBackupRemainingSec,
  getTearGasWaveSpec,
  getWaveComposition,
  getWaveEnemySpec,
  isPoliceRoyaleFinished
} from "./policeWaveLogic";
import {
  SPECIAL_WAVE_WEAPONS,
  createDefaultUpgradeState,
  purchaseSpecialWeapon
} from "./shopUpgrades";

test("Police Battle Royale spawns varied non-identical enemies and a Final Boss on Wave 5", () => {
  const wave1 = getWaveComposition(1, () => 0.5);
  assert.ok(wave1.includes("motochorro_operativo"), "Wave 1 must include fast flanker");
  assert.ok(wave1.includes("dron_seguridad"), "Wave 1 must include ranged drone");

  const wave2 = getWaveComposition(2, () => 0.9);
  assert.ok(wave2.includes("infante_escudo"), "Wave 2+ must include heavy shield brute");

  const wave5 = getWaveComposition(TOTAL_POLICE_WAVES, () => 0.5);
  assert.ok(wave5.includes("super_boss_policia"), "Wave 5 must spawn the Final Boss");
  assert.equal(isPoliceRoyaleFinished(4, 0), false, "Wave 4 clear must NOT finish before Boss Wave 5");
  assert.equal(isPoliceRoyaleFinished(5, 0), true, "Clearing Wave 5 boss completes Battle Royale");

  const fastSpec = getWaveEnemySpec("motochorro_operativo", 2);
  const slowSpec = getWaveEnemySpec("policia_lento", 2);
  const droneSpec = getWaveEnemySpec("dron_seguridad", 2);
  assert.ok(fastSpec.speed > slowSpec.speed);
  assert.equal(droneSpec.canShoot, true);
  assert.equal(droneSpec.fliesOverWalls, true);
});

test("Tear gas clouds are larger and more numerous in Police Battle Royale", () => {
  const w1 = getTearGasWaveSpec(1);
  const w4 = getTearGasWaveSpec(4);
  assert.ok(w1.count >= 4);
  assert.ok(w1.minRadiusTiles >= 3.5);
  assert.ok(w4.count > w1.count);
});

test("Smart enemy wall-detour pathfinding steers around walls instead of getting stuck", () => {
  // Wall directly between enemy (2,5) and player (6,5) at (3,5)
  const isWalkable = (x: number, y: number) => !(x === 3 && y === 5);
  const step = computeSmartEnemyStep(2, 5, 6, 5, isWalkable, 1);
  assert.ok(step.nextX !== 2 || step.nextY !== 5, "Enemy must move around wall instead of freezing");
  assert.equal(step.nextX, 2);
  assert.equal(step.nextY, 6);
});

test("Mayor Police Backup enforces Mayor check and long cooldown", () => {
  assert.equal(canCallMayorBackup(false, 0, 100000), false);
  assert.equal(canCallMayorBackup(true, 0, 100000), true);
  assert.equal(canCallMayorBackup(true, 100000, 100000 + 30000), false);
  assert.equal(getMayorBackupRemainingSec(100000, 100000 + 30000), 45);
  assert.equal(canCallMayorBackup(true, 100000, 100000 + MAYOR_BACKUP_COOLDOWN_MS), true);
});

test("Special wave weapons can be purchased permanently at high Ortizas cost", () => {
  assert.ok(SPECIAL_WAVE_WEAPONS.length === 3);
  const state = createDefaultUpgradeState();
  const tooPoor = purchaseSpecialWeapon(state, 100, "bazooka");
  assert.equal(tooPoor.ok, false);

  const bought = purchaseSpecialWeapon(state, 300, "bazooka");
  assert.equal(bought.ok, true);
  assert.equal(bought.ortizas, 20);
  assert.ok(bought.state.unlockedSpecialWeapons?.includes("bazooka"));

  const duplicate = purchaseSpecialWeapon(bought.state, 500, "bazooka");
  assert.equal(duplicate.ok, false);
});
