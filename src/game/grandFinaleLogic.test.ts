import test from "node:test";
import assert from "node:assert/strict";
import {
  getFinalBossStageConfig,
  resolveGrandFinaleEnding,
  sortWhatsAppContacts,
  spreadFutsalDefenders
} from "./grandFinaleLogic";

test("WhatsApp universal sorting bubbles ANY unread or newest contact to the top", () => {
  const sorted = sortWhatsAppContacts([
    { id: "girl_kari", unread: false, lastActivityAt: 100, baseOrder: 0 },
    { id: "emmy", unread: true, lastActivityAt: 500, baseOrder: 5 },
    { id: "favor_gian_speed", unread: true, lastActivityAt: 900, baseOrder: 6 },
    { id: "girl_dany", unread: false, lastActivityAt: 800, baseOrder: 1 }
  ]);
  assert.deepEqual(
    sorted.map((c) => c.id),
    ["favor_gian_speed", "emmy", "girl_dany", "girl_kari"]
  );
});

test("Grand Finale ending selects Dany couple branch when romance completed and girls crowd otherwise", () => {
  const danyEnd = resolveGrandFinaleEnding({ danyRomanceCompleted: true, charmedGirlsCount: 5 });
  assert.equal(danyEnd.branch, "dany_couple");
  assert.match(danyEnd.headline, /DANY/);

  const crowdEnd = resolveGrandFinaleEnding({ danyRomanceCompleted: false, charmedGirlsCount: 4 });
  assert.equal(crowdEnd.branch, "girls_crowd");
  assert.match(crowdEnd.subline, /4 chicas/);
});

test("Armored Knight Final Boss escalates across 3 distinct non-repetitive stages", () => {
  const s1 = getFinalBossStageConfig(1);
  const s2 = getFinalBossStageConfig(2);
  const s3 = getFinalBossStageConfig(3);
  assert.ok(s1.bossSpeed < s2.bossSpeed && s2.bossSpeed < s3.bossSpeed);
  assert.equal(s1.hasHazardRings, false);
  assert.equal(s2.hasHazardRings, true);
  assert.equal(s2.dropsLegendaryWeapon, true);
  assert.notDeepEqual(s1.summonTypes, s2.summonTypes);
});

test("Futsal anti-bunching prevents multiple CPU defenders from packing inside the goalmouth", () => {
  const bunched = [
    { id: 6, x: 585, y: 220 },
    { id: 7, x: 575, y: 215 },
    { id: 8, x: 570, y: 235 },
    { id: 9, x: 560, y: 225 }
  ];
  const spread = spreadFutsalDefenders(bunched);
  const deepCount = spread.filter((d) => d.x > 522 && Math.abs(d.y - 225) < 78).length;
  assert.ok(deepCount <= 1, `Expected <= 1 defender deep in box, got ${deepCount}`);
});
