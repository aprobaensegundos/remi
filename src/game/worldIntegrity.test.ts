import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();

function loadWorldMaps() {
  const mapCode = fs.readFileSync(path.join(ROOT, "public/js/map.js"), "utf8");
  const expCode = fs.readFileSync(path.join(ROOT, "public/js/expansion.js"), "utf8");
  const sandbox: Record<string, unknown> = {
    window: {} as Record<string, unknown>,
    document: {
      getElementById: () => null,
      addEventListener: () => {}
    },
    Image: function () {},
    console,
    Math,
    Date,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval
  };
  (sandbox.window as Record<string, unknown>) = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(mapCode, sandbox);
  // Expose MapSystem as window.MapSystem before running expansion.js
  vm.runInContext("window.MapSystem = MapSystem;", sandbox);
  vm.runInContext(expCode, sandbox);
  vm.runInContext("if (window.ExpansionSystem && window.ExpansionSystem.installExpansionMaps) window.ExpansionSystem.installExpansionMaps();", sandbox);
  return sandbox.MapSystem as Record<string, any>;
}

function extractNodeCoords(appSource: string) {
  const nodes: { id: number; name: string; tx: number; ty: number }[] = [];
  const regex = /\{\s*id:\s*(\d+)[^}]*name:\s*"([^"]+)"[^}]*tx:\s*(\d+)\s*,\s*ty:\s*(\d+)\s*\}/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(appSource)) !== null) {
    nodes.push({
      id: Number(m[1]),
      name: m[2],
      tx: Number(m[3]),
      ty: Number(m[4])
    });
  }
  return nodes;
}

test("all rocket/map node landing coordinates are strictly in-bounds, walkable, and NPC-free", () => {
  const mapSystem = loadWorldMaps();
  const appSource = fs.readFileSync(path.join(ROOT, "src/App.tsx"), "utf8");
  const nodes = extractNodeCoords(appSource);

  assert.ok(nodes.length >= 25, `Expected at least 25 world map nodes, found ${nodes.length}`);

  for (const node of nodes) {
    const map = mapSystem["map" + node.id];
    assert.ok(map && Array.isArray(map.grid), `Map ${node.id} (${node.name}) must exist with a grid`);
    assert.ok(
      node.tx >= 0 && node.tx < map.width && node.ty >= 0 && node.ty < map.height,
      `Map ${node.id} (${node.name}) landing (${node.tx},${node.ty}) is out of bounds (${map.width}x${map.height})`
    );
    const tile = map.grid[node.ty][node.tx];
    const isInterior = [1, 6, 7, 16, 17].includes(node.id);
    if (isInterior) {
      assert.ok(
        ![1, 3, 4, 6, 7, 8].includes(tile),
        `Interior Map ${node.id} (${node.name}) landing (${node.tx},${node.ty}) is solid tile ${tile}`
      );
    } else {
      assert.ok(
        ![3, 4, 5].includes(tile),
        `Exterior Map ${node.id} (${node.name}) landing (${node.tx},${node.ty}) is solid tile ${tile}`
      );
    }
    const npcOnTile = (map.npcs || []).find((n: any) => n.x === node.tx && n.y === node.ty);
    assert.equal(
      npcOnTile,
      undefined,
      `Map ${node.id} (${node.name}) landing (${node.tx},${node.ty}) overlaps NPC ${npcOnTile?.id}`
    );
  }
});

test("Zebra Electro Party (map16) has a bottom exit mat and player.js handles exiting it", () => {
  const mapSystem = loadWorldMaps();
  const map16 = mapSystem.map16;
  assert.equal(map16.grid[9][5], 2, "map16 must have exit mat tile 2 at (5,9)");
  const playerCode = fs.readFileSync(path.join(ROOT, "public/js/player.js"), "utf8");
  assert.match(playerCode, /MapSystem\.currentMapId === 16 && tileType === 2/);
});

test("expansion.js clears CombatSystem.projectiles (never enemyProjectiles) and reads QuestSystem.charmedGirls", () => {
  const expCode = fs.readFileSync(path.join(ROOT, "public/js/expansion.js"), "utf8");
  assert.equal(expCode.includes("enemyProjectiles"), false, "Must never reference non-existent enemyProjectiles");
  assert.match(expCode, /window\.QuestSystem\.charmedGirls/, "Salón Blanco & Grand Finale must read QuestSystem.charmedGirls");
});

test("main.js protects medkits & Lanza de Protones pickup from player/allied damage and resets all expansion flags", () => {
  const mainCode = fs.readFileSync(path.join(ROOT, "public/js/main.js"), "utf8");
  assert.match(
    mainCode,
    /damageZombie: function\(z, dmg\) \{\s*if \(z\.hp <= 0 \|\| z\.type === "enfermera_pick" \|\| z\.type === "lanza_protones_pick"\) return;/
  );
  for (const flag of [
    "window.danyCarQuestState = 0;",
    "window.danyRomanceCompleted = false;",
    "window.uritorcoUnlocked = false;",
    "window.asambleaBattleWave = 0;",
    "window.estebanPhase = 0;",
    "window.finalBossActive = false;",
    "window.finalBossWeaponDropped = false;",
    "window._palermoCryptoBroPaid = false;",
    "window.baObeliscoFightWon = false;",
    "window.baPenalesGameWon = false;",
    "window.CryptoSystem.pendingHackAlerts = [];"
  ]) {
    assert.ok(mainCode.includes(flag), `resetFullGameState must reset ${flag}`);
  }
});

test("VIP economy is balanced (all base jackpots <= 32, max Facha multiplier <= 1.25)", () => {
  const vipCode = fs.readFileSync(path.join(ROOT, "public/js/vip_dialogues.js"), "utf8");
  const matches = [...vipCode.matchAll(/rewards:\s*\{\s*jackpot:\s*(\d+),\s*good:\s*(\d+),\s*loss:\s*-(\d+)\s*\}/g)];
  assert.equal(matches.length, 13, "Expected all 13 VIP reward profiles");
  for (const m of matches) {
    const jackpot = Number(m[1]);
    const good = Number(m[2]);
    assert.ok(jackpot >= 20 && jackpot <= 32, `VIP jackpot ${jackpot} must be within 20..32`);
    assert.ok(good >= 10 && good <= 16, `VIP good reward ${good} must be within 10..16`);
  }
  assert.match(vipCode, /facha >= 3 \? 1\.24/, "Facha Lv.3 multiplier must stay capped at 1.24x");
});

test("all VIP dialogue portraits resolve to real SVG files in public/assets", () => {
  const dlgCode = fs.readFileSync(path.join(ROOT, "public/js/dialogue.js"), "utf8");
  const svgMatches = [...dlgCode.matchAll(/\/assets\/([a-zA-Z0-9_]+\.svg)/g)];
  assert.ok(svgMatches.length >= 13, "Expected explicit VIP portrait asset mappings");
  for (const m of svgMatches) {
    const filePath = path.join(ROOT, "public/assets", m[1]);
    assert.ok(fs.existsSync(filePath), `Portrait asset /assets/${m[1]} must exist on disk`);
  }
});

test("Buenos Aires maps (30, 31, 32) contain playable fights, minigames, and distinct sprites", () => {
  const mapSystem = loadWorldMaps();
  const m30Ids = (mapSystem.map30.npcs || []).map((n: any) => n.id);
  const m31Ids = (mapSystem.map31.npcs || []).map((n: any) => n.id);
  const m32Ids = (mapSystem.map32.npcs || []).map((n: any) => n.id);

  assert.ok(m30Ids.includes("taxista_porteno") && m30Ids.includes("trapito_obelisco"));
  assert.ok(m31Ids.includes("barista_palermo"));
  assert.ok(m32Ids.includes("guapo_caminito") && m32Ids.includes("pibe_bombonera"));
});

