/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Game Lifecycle and Graphics Pipeline for Carlos Paz RPG - Villa Carlos Paz Retro RPG
 */

const TransitionSystem = {
  alpha: 0,
  active: false,
  fadeDirection: "idle", // "out" (darkening), "in" (lightening)
  targetMapId: null,
  targetX: 0,
  targetY: 0,
  fadeSpeed: 0.06,
  callback: null,

  trigger: function(mapId, tx, ty, onComplete) {
    if (this.active) return;
    this.active = true;
    this.fadeDirection = "out";
    this.alpha = 0;
    this.targetMapId = mapId;
    this.targetX = tx;
    this.targetY = ty;
    this.callback = onComplete;
  },

  update: function() {
    if (!this.active) return;

    if (this.fadeDirection === "out") {
      this.alpha += this.fadeSpeed;
      if (this.alpha >= 1) {
        this.alpha = 1;
        this.fadeDirection = "in";
        
        // Execute map swap mid-transition while screen is pitch black
        if (MapSystem.currentMapId === 2 && this.targetMapId !== 2) {
          if (window.CombatSystem && window.CombatSystem.zombies.some(z => z.id === "paco_boss" || z.type === "paco_fight")) {
            window.pacoHasEscaped = true;
            if (window.MapSystem && window.MapSystem.map2) {
              window.MapSystem.map2.npcs = window.MapSystem.map2.npcs.filter(n => n.id !== "paco" && n.id !== "paco_moto");
            }
          }
        }
        MapSystem.currentMapId = this.targetMapId;
        window._mapEnterNonce = (window._mapEnterNonce || 0) + 1;
        if (this.targetMapId >= 21 && this.targetMapId <= 28 && this.targetMapId !== 26) {
          window.hasVisitedCordoba = true;
        }
        Player.resetToCoords(this.targetX, this.targetY);

        if (window.CombatSystem && window.CombatSystem.onMapChange) {
          window.CombatSystem.onMapChange(this.targetMapId);
        }

        if (this.callback) this.callback();
      }
    } else if (this.fadeDirection === "in") {
      this.alpha -= this.fadeSpeed;
      if (this.alpha <= 0) {
        this.alpha = 0;
        this.active = false;
        this.fadeDirection = "idle";
      }
    }
  },

  draw: function(ctx, width, height) {
    if (this.alpha > 0) {
      ctx.fillStyle = `rgba(12, 13, 20, ${this.alpha})`;
      ctx.fillRect(0, 0, width, height);
    }
  }
};

window.TransitionSystem = TransitionSystem;

/* --- SAFE TACTILE HAPTIC FEEDBACK --- */
window.triggerHaptic = function(pattern) {
  try {
    if (window.CP_MOBILE_SETTINGS && window.CP_MOBILE_SETTINGS.hapticsEnabled === false) return;
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch (e) {}
};

/* --- SINGLETON AUDIO ENGINE + ZONE CHIPTUNE AMBIENCE --- */
window.AudioEngine = {
  ctx: null,
  isMuted: localStorage.getItem("cp_muted") === "1",
  bgmInterval: null,
  bgmStep: 0,
  bgmStarted: false,

  ensureContext: function() {
    if (this.isMuted) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch (e) {
      return null;
    }
  },

  getBgmMode: function() {
    if (window.MapSystem && window.MapSystem.currentMapId === 16) return "zebra";
    if (
      window.CombatSystem &&
      window.CombatSystem.isCombatUnlocked &&
      window.CombatSystem.isCombatEnabled &&
      Array.isArray(window.CombatSystem.zombies) &&
      window.CombatSystem.zombies.length > 0
    ) {
      return "combat";
    }
    if (window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentPhase === "noche") return "night";
    return "day";
  },

  playBgmStep: function() {
    if (this.isMuted || document.hidden) return;
    if (window.isMenuOpen || (window.BossSystem && window.BossSystem.active)) return;
    if (!this.ctx || this.ctx.state !== "running") return;

    const mode = this.getBgmMode();
    const step = this.bgmStep++;
    const palettes = {
      day: {
        lead: [523.25, 0, 659.25, 587.33, 783.99, 0, 659.25, 587.33, 523.25, 0, 659.25, 783.99, 880.0, 0, 783.99, 0],
        bass: [130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0, 130.81, 0, 164.81, 0, 174.61, 0, 196.0, 0],
        leadType: "triangle",
        bassType: "sine",
        vol: 0.022
      },
      night: {
        lead: [392.0, 0, 466.16, 0, 523.25, 0, 466.16, 392.0, 349.23, 0, 440.0, 0, 392.0, 0, 0, 0],
        bass: [98.0, 0, 0, 146.83, 116.54, 0, 0, 146.83, 87.31, 0, 0, 130.81, 98.0, 0, 146.83, 0],
        leadType: "sine",
        bassType: "triangle",
        vol: 0.02
      },
      zebra: {
        lead: [261.63, 392.0, 523.25, 392.0, 311.13, 466.16, 622.25, 466.16, 349.23, 523.25, 698.46, 523.25, 392.0, 587.33, 783.99, 587.33],
        bass: [65.41, 0, 65.41, 0, 77.78, 0, 77.78, 0, 87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0],
        leadType: "square",
        bassType: "sawtooth",
        vol: 0.018
      },
      combat: {
        lead: [329.63, 0, 392.0, 440.0, 329.63, 0, 493.88, 440.0, 293.66, 0, 349.23, 392.0, 329.63, 392.0, 440.0, 0],
        bass: [110.0, 110.0, 0, 110.0, 98.0, 98.0, 0, 98.0, 87.31, 87.31, 0, 87.31, 82.41, 0, 98.0, 0],
        leadType: "square",
        bassType: "triangle",
        vol: 0.018
      }
    };

    const p = palettes[mode] || palettes.day;
    const idx = step % p.lead.length;
    const leadFreq = p.lead[idx];
    const bassFreq = p.bass[idx];
    if (leadFreq > 0) {
      this.tone(leadFreq, leadFreq, 0.16, p.leadType, p.vol);
    }
    if (bassFreq > 0) {
      this.tone(bassFreq, bassFreq, 0.2, p.bassType, p.vol * 0.9);
    }
  },

  startBgm: function() {
    if (this.isMuted) return;
    this.ensureContext();
    if (this.bgmInterval) return;
    this.bgmStarted = true;
    this.bgmInterval = setInterval(() => this.playBgmStep(), 280);
  },

  stopBgm: function() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  },

  toggleMute: function() {
    this.isMuted = !this.isMuted;
    try {
      localStorage.setItem("cp_muted", this.isMuted ? "1" : "0");
    } catch (e) {}
    if (this.isMuted) {
      this.stopBgm();
    } else if (this.bgmStarted) {
      this.startBgm();
    }
    const iframes = document.querySelectorAll("#boss-overlay iframe");
    iframes.forEach((frame) => {
      try {
        if (frame.contentWindow) {
          frame.contentWindow.postMessage({ type: "cp_mute_sync", muted: this.isMuted }, "*");
        }
      } catch (e) {}
    });
    if (window.syncGameHUD) window.syncGameHUD();
    if (window.showNotification) {
      window.showNotification(this.isMuted ? "🔇 Audio silenciado" : "🔊 Audio activado");
    }
    return this.isMuted;
  },

  tone: function(freqStart, freqEnd, duration, type = "sine", vol = 0.1, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const startTime = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, startTime);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
      }
      gain.gain.setValueAtTime(Math.max(0.001, vol), startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    } catch (e) {}
  },

  play: function(name) {
    if (name === "punch") window.triggerHaptic(14);
    else if (name === "reposera") window.triggerHaptic([16, 14, 18]);
    else if (name === "bite" || name === "crash") window.triggerHaptic([28, 22, 28]);
    else if (name === "kill" || name === "coin" || name === "register") window.triggerHaptic(12);

    if (this.isMuted) return;
    switch (name) {
      case "coin":
        this.tone(660, 880, 0.08, "triangle", 0.09, 0);
        this.tone(987.77, 1318.5, 0.12, "triangle", 0.09, 0.07);
        break;
      case "jump":
        this.tone(160, 580, 0.12, "sine", 0.08);
        break;
      case "score":
        this.tone(440, 440, 0.08, "triangle", 0.07, 0);
        this.tone(554.37, 554.37, 0.1, "triangle", 0.07, 0.08);
        break;
      case "crash":
        this.tone(180, 30, 0.35, "sawtooth", 0.16);
        break;
      case "punch":
        this.tone(140, 40, 0.15, "sine", 0.14);
        break;
      case "gomera":
        this.tone(400, 800, 0.1, "triangle", 0.08);
        break;
      case "sifon":
        this.tone(1200, 120, 0.09, "sawtooth", 0.06);
        break;
      case "reposera":
        this.tone(250, 40, 0.28, "sawtooth", 0.16);
        break;
      case "bite":
        this.tone(110, 45, 0.18, "triangle", 0.18);
        break;
      case "kill":
        this.tone(300, 1100, 0.22, "sine", 0.12);
        break;
      case "ambush":
        this.tone(80, 320, 0.45, "sawtooth", 0.15);
        break;
      case "register":
        this.tone(880, 880, 0.08, "sine", 0.08, 0);
        this.tone(1200, 1200, 0.2, "sine", 0.08, 0.08);
        break;
    }
  }
};

window.addEventListener("pointerdown", () => {
  if (window.AudioEngine && !window.AudioEngine.isMuted) {
    window.AudioEngine.ensureContext();
    window.AudioEngine.startBgm();
  }
}, { passive: true });

window.addEventListener("keydown", () => {
  if (window.AudioEngine && !window.AudioEngine.isMuted) {
    window.AudioEngine.ensureContext();
    window.AudioEngine.startBgm();
  }
}, { passive: true });

/* --- ORTIZAS UPGRADE STORE SYSTEM (WEAPONS + FACHA + BOTINES + CONSUMABLES) --- */
window.UpgradeSystem = {
  weaponLevels: { "puños": 1, gomera: 1, sifon: 1, reposera: 1 },
  unlockedSpecialWeapons: [],
  fachaLevel: 0,
  botinesLevel: 0,

  SPECIAL_WEAPONS: {
    metralleta: {
      id: "metralleta",
      name: "SÚPER BLASTER",
      emoji: "🔫",
      cost: 180,
      damage: 34,
      range: 9,
      cd: 165,
      maxAmmo: 14,
      reloadMs: 1700,
      reloadLabel: "Cambiando cargador...",
      desc: "Ráfaga pesada del Operativo (permanente)"
    },
    motosierra: {
      id: "motosierra",
      name: "MOTOSIERRA DEL CUCÚ",
      emoji: "🪚",
      cost: 220,
      damage: 95,
      range: 2.1,
      cd: 240,
      maxAmmo: 8,
      reloadMs: 1850,
      reloadLabel: "Cebando nafta...",
      desc: "Sierra serrana demoledora 360° (permanente)"
    },
    bazooka: {
      id: "bazooka",
      name: "PRITY BOMB BAZOOKA",
      emoji: "🚀",
      cost: 280,
      damage: 135,
      range: 10.5,
      cd: 980,
      maxAmmo: 3,
      reloadMs: 2500,
      reloadLabel: "Cargando Prity 2L...",
      desc: "Lanzador explosivo en área (permanente)"
    }
  },

  WEAPON_TREE: {
    "puños": [
      { level: 1, title: "PUÑOS", cost: 0, damage: 15, range: 1.5, cd: 300, maxAmmo: 0, reloadMs: 0, desc: "Cuerpo a cuerpo rápido" },
      { level: 2, title: "GUANTES CUERO", cost: 35, damage: 24, range: 1.7, cd: 265, maxAmmo: 0, reloadMs: 0, desc: "Piñas más picantes y rápidas" },
      { level: 3, title: "NUDILLERAS SERRANAS", cost: 75, damage: 36, range: 1.9, cd: 230, maxAmmo: 0, reloadMs: 0, desc: "Impacto pesado que frena zombis" },
      { level: 4, title: "PUÑO DEL CUCÚ", cost: 130, damage: 52, range: 2.1, cd: 195, maxAmmo: 0, reloadMs: 0, desc: "Golpe legendario de Carlos Paz" }
    ],
    gomera: [
      { level: 1, title: "GOMERA", cost: 0, damage: 20, range: 8, cd: 500, maxAmmo: 6, reloadMs: 1250, desc: "Tira piedritas del cerro de Carlos Paz" },
      { level: 2, title: "GOMERA DOBLE", cost: 40, damage: 30, range: 9, cd: 440, maxAmmo: 8, reloadMs: 1050, desc: "Elástico reforzado de tiro veloz" },
      { level: 3, title: "PIEDRAS GRANITO", cost: 85, damage: 44, range: 10.5, cd: 380, maxAmmo: 10, reloadMs: 850, desc: "Proyectiles pesados de gran alcance" },
      { level: 4, title: "GOMERA LÁSER", cost: 145, damage: 64, range: 12, cd: 310, maxAmmo: 12, reloadMs: 680, desc: "Disparo certero de precisión aérea" }
    ],
    sifon: [
      { level: 1, title: "SIFÓN", cost: 0, damage: 6, range: 5, cd: 400, maxAmmo: 4, reloadMs: 2400, desc: "Empuja zombies con soda líquida" },
      { level: 2, title: "SIFÓN TURBO", cost: 35, damage: 13, range: 5.8, cd: 340, maxAmmo: 5, reloadMs: 2000, desc: "Chorro a presión que barre hordas" },
      { level: 3, title: "SODA POLAR", cost: 75, damage: 22, range: 6.5, cd: 280, maxAmmo: 7, reloadMs: 1650, desc: "Soda helada con fuerte retroceso" },
      { level: 4, title: "HIDROLAVADORA", cost: 125, damage: 34, range: 7.5, cd: 220, maxAmmo: 9, reloadMs: 1300, desc: "Cañón de soda imparable" }
    ],
    reposera: [
      { level: 1, title: "REPOSERA", cost: 0, damage: 35, range: 1.5, cd: 800, maxAmmo: 3, reloadMs: 1500, desc: "Golpe de aluminio 360 grados" },
      { level: 2, title: "REPOSERA PRO", cost: 45, damage: 50, range: 1.8, cd: 690, maxAmmo: 4, reloadMs: 1280, desc: "Aluminio reforzado de playa" },
      { level: 3, title: "REPOSERA FILO", cost: 95, damage: 70, range: 2.0, cd: 580, maxAmmo: 5, reloadMs: 1060, desc: "Barrido brutal alrededor de Rami" },
      { level: 4, title: "REPOSERA DORADA", cost: 160, damage: 98, range: 2.3, cd: 470, maxAmmo: 7, reloadMs: 850, desc: "Reliquia dorada del San Roque" }
    ]
  },

  FACHA_TIERS: [
    { level: 0, title: "Look de Barrio", cost: 0 },
    { level: 1, title: "Remera Fachera", cost: 45 },
    { level: 2, title: "Lentes de Costanera", cost: 90 },
    { level: 3, title: "Perfume & Reloj VIP", cost: 150 }
  ],

  BOTINES_TIERS: [
    { level: 0, title: "Zapatillas Comunes", cost: 0 },
    { level: 1, title: "Botines Papi", cost: 40 },
    { level: 2, title: "Tapones Pro", cost: 85 },
    { level: 3, title: "Botines Dorados Emmy", cost: 140 }
  ],

  CONSUMABLES: {
    mate: { name: "Mate Energizante", cost: 15, healAmount: 45, fullHeal: false },
    prity: { name: "Prity Fría 2L", cost: 30, healAmount: 999, fullHeal: true }
  },

  getState: function() {
    return {
      weaponLevels: {
        "puños": this.weaponLevels["puños"] || 1,
        gomera: this.weaponLevels.gomera || 1,
        sifon: this.weaponLevels.sifon || 1,
        reposera: this.weaponLevels.reposera || 1
      },
      unlockedSpecialWeapons: Array.isArray(this.unlockedSpecialWeapons) ? [...this.unlockedSpecialWeapons] : [],
      fachaLevel: this.fachaLevel || 0,
      botinesLevel: this.botinesLevel || 0
    };
  },

  syncBotinesStorage: function() {
    try {
      localStorage.setItem("cp_botines_level", String(this.botinesLevel || 0));
    } catch (e) {}
  },

  applyToCombat: function(refillWeaponId) {
    if (!window.CombatSystem || !Array.isArray(window.CombatSystem.weapons)) return;
    window.CombatSystem.weapons.forEach((w) => {
      const tree = this.WEAPON_TREE[w.id];
      if (!tree) return;
      const lv = Math.max(1, Math.min(tree.length, this.weaponLevels[w.id] || 1));
      const spec = tree[lv - 1];
      if (spec) {
        w.name = spec.title;
        w.damage = spec.damage;
        w.range = spec.range;
        w.cd = spec.cd;
        w.desc = spec.desc;
        w.level = spec.level;
        if (window.CombatSystem.weaponReloadSpecs && window.CombatSystem.weaponReloadSpecs[w.id]) {
          window.CombatSystem.weaponReloadSpecs[w.id].maxAmmo = spec.maxAmmo || 0;
          window.CombatSystem.weaponReloadSpecs[w.id].reloadMs = spec.reloadMs || 0;
          if (refillWeaponId === w.id && spec.maxAmmo > 0) {
            window.CombatSystem.weaponMagazines[w.id] = {
              ammo: spec.maxAmmo,
              reloadStartedAt: 0,
              reloadingUntil: 0
            };
          } else if (window.CombatSystem.weaponMagazines[w.id] && spec.maxAmmo > 0) {
            window.CombatSystem.weaponMagazines[w.id].ammo = Math.min(
              spec.maxAmmo,
              window.CombatSystem.weaponMagazines[w.id].ammo
            );
          }
        }
      }
    });

    // Ensure permanently purchased Special Wave Weapons exist & are rechargeable
    const ownedSpecials = Array.isArray(this.unlockedSpecialWeapons) ? this.unlockedSpecialWeapons : [];
    ownedSpecials.forEach((sid) => {
      const sp = this.SPECIAL_WEAPONS[sid];
      if (!sp) return;
      if (window.CombatSystem.weaponReloadSpecs) {
        window.CombatSystem.weaponReloadSpecs[sid] = {
          maxAmmo: sp.maxAmmo,
          reloadMs: sp.reloadMs,
          label: sp.reloadLabel || "Recargando...",
          kbCd: 0
        };
      }
      const existing = window.CombatSystem.weapons.find((w) => w.id === sid);
      if (existing) {
        existing.name = sp.name;
        existing.emoji = sp.emoji;
        existing.damage = sp.damage;
        existing.range = sp.range;
        existing.cd = sp.cd;
        existing.desc = sp.desc;
        existing.isPermanentSpecial = true;
        delete existing.ammo; // Permanent rechargeable weapon
      } else {
        window.CombatSystem.weapons.push({
          id: sp.id,
          name: sp.name,
          emoji: sp.emoji,
          damage: sp.damage,
          range: sp.range,
          cd: sp.cd,
          desc: sp.desc,
          isPermanentSpecial: true
        });
      }
      if (refillWeaponId === sid || !window.CombatSystem.weaponMagazines[sid]) {
        window.CombatSystem.weaponMagazines[sid] = {
          ammo: sp.maxAmmo,
          reloadStartedAt: 0,
          reloadingUntil: 0
        };
      }
    });
  },

  buySpecialWeapon: function(weaponId) {
    const sp = this.SPECIAL_WEAPONS[weaponId];
    if (!sp || !window.QuestSystem) return false;
    if (!Array.isArray(this.unlockedSpecialWeapons)) this.unlockedSpecialWeapons = [];
    if (this.unlockedSpecialWeapons.includes(weaponId)) {
      if (window.showNotification) window.showNotification(`✅ Ya tenés ${sp.name} en tu arsenal.`);
      return false;
    }
    const finalCost = this.getEffectiveCost(sp.cost);
    if ((window.QuestSystem.ortizasCollected || 0) < finalCost) {
      if (window.showNotification) window.showNotification(`❌ Te faltan Ortizas para ${sp.name} (sale ${finalCost})`);
      return false;
    }
    window.QuestSystem.spendOrtizas(finalCost);
    this.unlockedSpecialWeapons.push(weaponId);
    if (window.CombatSystem) {
      window.CombatSystem.isCombatUnlocked = true;
    }
    this.applyToCombat(weaponId);
    if (window.CombatSystem) {
      const idx = window.CombatSystem.weapons.findIndex((w) => w.id === weaponId);
      if (idx >= 0) window.CombatSystem.activeWeaponIndex = idx;
    }
    if (window.AudioEngine) window.AudioEngine.play("register");
    if (window.triggerHaptic) window.triggerHaptic([20, 30, 40]);
    if (window.showNotification) {
      window.showNotification(`${sp.emoji} ¡${sp.name} comprada para siempre! Daño: ${sp.damage} · Cargador: ${sp.maxAmmo}`);
    }
    if (window.syncGameHUD) window.syncGameHUD();
    return true;
  },

  reset: function() {
    this.weaponLevels = { "puños": 1, gomera: 1, sifon: 1, reposera: 1 };
    this.unlockedSpecialWeapons = [];
    this.fachaLevel = 0;
    this.botinesLevel = 0;
    this.syncBotinesStorage();
    this.applyToCombat();
  },

  load: function(saved) {
    if (saved && typeof saved === "object") {
      const wl = saved.weaponLevels || {};
      this.weaponLevels = {
        "puños": Math.max(1, Math.min(4, wl["puños"] || 1)),
        gomera: Math.max(1, Math.min(4, wl.gomera || 1)),
        sifon: Math.max(1, Math.min(4, wl.sifon || 1)),
        reposera: Math.max(1, Math.min(4, wl.reposera || 1))
      };
      this.unlockedSpecialWeapons = Array.isArray(saved.unlockedSpecialWeapons)
        ? saved.unlockedSpecialWeapons.filter((id) => !!this.SPECIAL_WEAPONS[id])
        : [];
      this.fachaLevel = Math.max(0, Math.min(3, saved.fachaLevel || 0));
      this.botinesLevel = Math.max(0, Math.min(3, saved.botinesLevel || 0));
    } else {
      this.reset();
    }
    this.syncBotinesStorage();
    this.applyToCombat();
  },

  getEffectiveCost: function(baseCost) {
    const safe = Math.max(0, Math.round(baseCost || 0));
    if (window.isMayorOfCarlosPaz) {
      return Math.max(1, Math.round(safe * 0.6)); // 40% Descuento de Intendencia
    }
    return safe;
  },

  upgradeWeapon: function(weaponId) {
    const tree = this.WEAPON_TREE[weaponId];
    if (!tree || !window.QuestSystem) return false;
    const currLv = this.weaponLevels[weaponId] || 1;
    if (currLv >= tree.length) {
      if (window.showNotification) window.showNotification("✅ ¡Arma ya al nivel máximo!");
      return false;
    }
    const nextSpec = tree[currLv];
    const finalCost = this.getEffectiveCost(nextSpec.cost);
    if ((window.QuestSystem.ortizasCollected || 0) < finalCost) {
      if (window.showNotification) window.showNotification(`❌ Te faltan Ortizas (sale ${finalCost})`);
      return false;
    }
    window.QuestSystem.spendOrtizas(finalCost);
    this.weaponLevels[weaponId] = nextSpec.level;
    this.applyToCombat(weaponId);
    if (window.AudioEngine) window.AudioEngine.play("register");
    if (window.triggerHaptic) window.triggerHaptic([15, 25, 20]);
    if (window.showNotification) {
      const ammoTxt = nextSpec.maxAmmo > 0 ? ` · Cargas: ${nextSpec.maxAmmo}` : "";
      window.showNotification(`⚔️ ¡${nextSpec.title} (Nv.${nextSpec.level}) equipada! Daño: ${nextSpec.damage}${ammoTxt}`);
    }
    if (window.syncGameHUD) window.syncGameHUD();
    return true;
  },

  upgradeFacha: function() {
    if (!window.QuestSystem) return false;
    const next = this.FACHA_TIERS[this.fachaLevel + 1];
    if (!next) {
      if (window.showNotification) window.showNotification("😎 ¡Facha ya al máximo!");
      return false;
    }
    const finalCost = this.getEffectiveCost(next.cost);
    if ((window.QuestSystem.ortizasCollected || 0) < finalCost) {
      if (window.showNotification) window.showNotification(`❌ Te faltan Ortizas (sale ${finalCost})`);
      return false;
    }
    window.QuestSystem.spendOrtizas(finalCost);
    this.fachaLevel = next.level;
    if (window.AudioEngine) window.AudioEngine.play("register");
    if (window.triggerHaptic) window.triggerHaptic([15, 25, 20]);
    if (window.showNotification) {
      window.showNotification(`😎 ¡${next.title} (Facha Nv.${next.level}) activada!`);
    }
    if (window.syncGameHUD) window.syncGameHUD();
    return true;
  },

  upgradeBotines: function() {
    if (!window.QuestSystem) return false;
    const next = this.BOTINES_TIERS[this.botinesLevel + 1];
    if (!next) {
      if (window.showNotification) window.showNotification("👟 ¡Botines ya al máximo!");
      return false;
    }
    const finalCost = this.getEffectiveCost(next.cost);
    if ((window.QuestSystem.ortizasCollected || 0) < finalCost) {
      if (window.showNotification) window.showNotification(`❌ Te faltan Ortizas (sale ${finalCost})`);
      return false;
    }
    window.QuestSystem.spendOrtizas(finalCost);
    this.botinesLevel = next.level;
    this.syncBotinesStorage();
    if (window.AudioEngine) window.AudioEngine.play("register");
    if (window.triggerHaptic) window.triggerHaptic([15, 25, 20]);
    if (window.showNotification) {
      window.showNotification(`👟 ¡${next.title} (Nv.${next.level}) listos para el Futsal!`);
    }
    if (window.syncGameHUD) window.syncGameHUD();
    return true;
  },

  buyConsumable: function(id) {
    const item = this.CONSUMABLES[id];
    if (!item || !window.QuestSystem || !window.CombatSystem) return false;
    const maxHp = window.CombatSystem.maxHp || 100;
    if (window.CombatSystem.hp >= maxHp) {
      if (window.showNotification) window.showNotification("💖 ¡Ya tenés la vida al 100%!");
      return false;
    }
    const finalCost = this.getEffectiveCost(item.cost);
    if ((window.QuestSystem.ortizasCollected || 0) < finalCost) {
      if (window.showNotification) window.showNotification(`❌ Te faltan Ortizas (sale ${finalCost})`);
      return false;
    }
    window.QuestSystem.spendOrtizas(finalCost);
    window.CombatSystem.hp = item.fullHeal ? maxHp : Math.min(maxHp, window.CombatSystem.hp + item.healAmount);
    if (typeof window.CombatSystem.updateHpBar === "function") {
      window.CombatSystem.updateHpBar();
    }
    if (window.AudioEngine) window.AudioEngine.play("coin");
    if (window.showNotification) {
      window.showNotification(`💖 ¡${item.name} consumido! HP: ${Math.round(window.CombatSystem.hp)}/${maxHp}`);
    }
    if (window.syncGameHUD) window.syncGameHUD();
    return true;
  }
};
window.UpgradeSystem.syncBotinesStorage();

/* --- SINGLE-QUEUE TOAST NOTIFICATION MANAGER --- */
window.ToastManager = {
  queue: [],
  active: false,
  lastMsg: "",
  lastMsgTime: 0,
  hideTimer: null,

  push: function(msg, kind = "info") {
    if (!msg) return;
    const now = Date.now();
    if (msg === this.lastMsg && now - this.lastMsgTime < 1200) return;
    this.lastMsg = msg;
    this.lastMsgTime = now;

    if (this.queue.length >= 2) {
      this.queue.shift();
    }
    this.queue.push({ msg, kind });
    if (!this.active) {
      this.showNext();
    }
  },

  showNext: function() {
    if (this.queue.length === 0) {
      this.active = false;
      return;
    }
    this.active = true;
    const item = this.queue.shift();
    let el = document.getElementById("game-toast-banner");
    if (!el) {
      el = document.createElement("div");
      el.id = "game-toast-banner";
      el.className = "ortizas-pickup-popup";
      const targetParent = document.getElementById("game-container") || document.body;
      targetParent.appendChild(el);
    }
    el.textContent = item.msg;
    el.dataset.kind = item.kind || "info";
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");

    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => {
        this.showNext();
      }, 240);
    }, 2200);
  }
};

/* --- UNIFIED HUD SYNC & FULL RESET HELPERS --- */
window.syncGameHUD = function() {
  const qs = window.QuestSystem;
  const cs = window.CombatSystem;
  const ts = window.TimeAndSpawnSystem;

  const oVal = document.getElementById("ortizas-val");
  if (oVal && qs) {
    oVal.textContent = String(qs.ortizasCollected);
  }

  const qText = document.getElementById("quest-text");
  if (qText) {
    qText.textContent = "";
    qText.style.display = "none";
  }

  const combatDock = document.getElementById("combat-dock");
  const combatHud = document.getElementById("weapon-hud");
  const weaponBtn = document.getElementById("weapon-selector-btn");
  const toggleBtn = document.getElementById("combat-toggle-btn");
  const attackBtn = document.getElementById("btn-attack");

  const unlocked = !!(cs && cs.isCombatUnlocked);
  const enabled = !!(cs && cs.isCombatEnabled);

  if (combatDock) {
    combatDock.style.display = unlocked ? "flex" : "none";
  }
  if (combatHud) {
    combatHud.style.display = unlocked ? "flex" : "none";
    combatHud.style.opacity = unlocked ? (enabled ? "1" : "0.45") : "0";
  }
  if (weaponBtn) {
    weaponBtn.style.display = unlocked ? "inline-flex" : "none";
    weaponBtn.style.opacity = enabled ? "1" : "0.45";
  }
  if (toggleBtn) {
    toggleBtn.style.display = unlocked ? "inline-flex" : "none";
    toggleBtn.textContent = enabled ? "⚔️ SÍ" : "🛡️ NO";
  }
  if (attackBtn) {
    attackBtn.style.display = unlocked && enabled ? "flex" : "none";
  }

  if (cs) {
    const maxHp = cs.maxHp || 100;
    const hpVal = Math.max(0, Math.round(cs.hp));
    const fill = document.getElementById("combat-hp-fill");
    const hpText = document.getElementById("combat-hp-text");
    if (fill) {
      fill.style.width = Math.max(0, Math.min(100, (cs.hp / maxHp) * 100)) + "%";
    }
    if (hpText) {
      hpText.textContent = `${hpVal}/${maxHp}`;
    }

    const activeW = cs.weapons[cs.activeWeaponIndex] || cs.weapons[0];
    const emojiBar = document.getElementById("weapon-emoji");
    const labelBar = document.getElementById("weapon-label");
    if (activeW) {
      if (emojiBar) emojiBar.textContent = activeW.emoji;
      if (labelBar) {
        if (activeW.ammo !== undefined) {
          labelBar.textContent = `${activeW.name} (${activeW.ammo})`;
        } else if (typeof cs.getWeaponReloadInfo === "function") {
          const rInfo = cs.getWeaponReloadInfo(activeW.id, Date.now());
          if (rInfo.isReloading) {
            labelBar.textContent = `⏳ ${rInfo.label}`;
          } else if (rInfo.maxAmmo > 0) {
            labelBar.textContent = `${activeW.name} [${rInfo.ammo}/${rInfo.maxAmmo}]`;
          } else {
            labelBar.textContent = activeW.name;
          }
        } else {
          labelBar.textContent = activeW.name;
        }
      }
    }
  }

  const timeEl = document.getElementById("hud-time-of-day");
  if (timeEl && ts) {
    if (ts.currentPhase === "mañana") {
      timeEl.textContent = `🌞 DÍA ${ts.currentDay}`;
      timeEl.style.color = "#fef08a";
      timeEl.style.borderColor = "#ffa200";
    } else if (ts.currentPhase === "tarde") {
      timeEl.textContent = `🌅 TARDE ${ts.currentDay}`;
      timeEl.style.color = "#fb923c";
      timeEl.style.borderColor = "#c2410c";
    } else {
      timeEl.textContent = `🌙 NOCHE ${ts.currentDay}`;
      timeEl.style.color = "#38bdf8";
      timeEl.style.borderColor = "#0369a1";
    }
  }

  window.dispatchEvent(new CustomEvent("cp-hud-sync"));
};

window.EmmyTournamentSync = {
  STORAGE_KEY: "futsal_championship_v2",
  TEAM_NAMES: {
    us: "Carlos Paz Futsal",
    patronato: "Patronato Futsal",
    makabi: "Makabi Futsal",
    talleres: "Talleres de CBA",
    belgrano: "Belgrano de CBA",
    boca: "Boca Futsal",
    river: "River Futsal",
    cacp: "Atl. Carlos Paz",
    rosario: "Rosario Central Futsal",
    bikini: "Fondo de Bikini FC",
    niupi: "Niupi FC (Supercampeones)",
    carpinchos: "Carpinchos de Nordelta",
    muni: "Inspectores Muni FC",
    flamengo: "Flamengo Playa",
    napoli: "Napoli del Diego",
    shrek: "Ogros del Pantano",
    tubolux: "Cyber Tubolux Esports",
    madrid: "Real Galácticos",
    akatsuki: "Akatsuki Futsal",
    japon: "Blue Lock Selección",
    secret_boss: "El Cucú Supremo XI"
  },
  ROUND_NAMES: ["Octavos de Final", "Cuartos de Final", "Semifinal", "GRAN FINAL"],
  read: function() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.version === 2 ? parsed : null;
    } catch (e) {
      return null;
    }
  },
  write: function(data) {
    try {
      if (data && data.version === 2) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
        window.emmyTournamentState = data;
      } else {
        localStorage.removeItem(this.STORAGE_KEY);
        window.emmyTournamentState = null;
      }
    } catch (e) {}
  },
  getSummary: function() {
    const st = this.read();
    if (!st) {
      return {
        initialized: false,
        season: 1,
        phase: "league",
        leagueRound: 0,
        knockoutRound: 0,
        roundName: "Fecha 1 / 4",
        rank: 1,
        pts: 0,
        pj: 0,
        rivalKey: "patronato",
        rivalName: "Patronato Futsal",
        elimReason: ""
      };
    }
    const sorted = Array.isArray(st.standings)
      ? [...st.standings].sort((a, b) => {
          if (b.pts !== a.pts) return b.pts - a.pts;
          const dg = (b.gf - b.gc) - (a.gf - a.gc);
          if (dg !== 0) return dg;
          if (b.gf !== a.gf) return b.gf - a.gf;
          if (a.key === "us") return -1;
          if (b.key === "us") return 1;
          return 0;
        })
      : [];
    const rank = Math.max(1, sorted.findIndex((t) => t.key === "us") + 1);
    const usEntry = sorted.find((t) => t.key === "us") || { pts: 0, pj: 0 };

    let rivalKey = "patronato";
    if (st.phase === "league" && Array.isArray(st.leagueSchedule)) {
      rivalKey = st.leagueSchedule[Math.min(st.leagueRound || 0, st.leagueSchedule.length - 1)] || "patronato";
    } else if (st.phase === "knockout" && st.bracket && Array.isArray(st.bracket.rounds)) {
      const roundMatches = st.bracket.rounds[st.knockoutRound || 0] || [];
      const match = roundMatches.find((m) => m.a === "us" || m.b === "us");
      if (match) rivalKey = match.a === "us" ? match.b : match.a;
    }

    const secretRevealed = st.phase === "champion" || (st.phase === "knockout" && (st.knockoutRound || 0) >= 3);
    const rivalName =
      rivalKey === "secret_boss" && !secretRevealed
        ? "??? · Jefe Secreto (Solo se revela en la Final)"
        : (this.TEAM_NAMES[rivalKey] || "Rival del Torneo");

    let roundName = `Fecha ${(st.leagueRound || 0) + 1} / 4`;
    if (st.phase === "knockout") {
      roundName = this.ROUND_NAMES[st.knockoutRound || 0] || "Eliminatoria";
    } else if (st.phase === "champion") {
      roundName = "¡CAMPEÓN!";
    } else if (st.phase === "eliminated") {
      roundName = "Eliminado en Fase de Puntos";
    }

    return {
      initialized: true,
      season: st.season || 1,
      phase: st.phase || "league",
      leagueRound: st.leagueRound || 0,
      knockoutRound: st.knockoutRound || 0,
      roundName,
      rank,
      pts: usEntry.pts || 0,
      pj: usEntry.pj || 0,
      rivalKey,
      rivalName,
      elimReason: st.elimReason || ""
    };
  }
};

window.getEmmyMatchAvailability = function() {
  const currentDay = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
  const currentPhase = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentPhase : "mañana";
  const nextMatchDay = window.emmyNextMatchDay || 1;
  const isNight = currentPhase === "noche";

  if (currentDay < nextMatchDay) {
    return {
      canPlay: false,
      isNight,
      currentDay,
      nextMatchDay,
      reason: `Ya dejaste todo en el parqué hoy. Descansá en tu cama hasta mañana a la noche (Día ${nextMatchDay}) para el próximo choque.`
    };
  }
  if (!isNight) {
    return {
      canPlay: false,
      isNight,
      currentDay,
      nextMatchDay,
      reason: "Los partidos oficiales del torneo se juegan de NOCHE bajo los reflectores. Dormí en tu cama hasta la Noche o volvé cuando oscurezca."
    };
  }
  return {
    canPlay: true,
    isNight: true,
    currentDay,
    nextMatchDay,
    reason: ""
  };
};

window.resetFullGameState = function() {
  if (window.MapSystem) {
    window.MapSystem.currentMapId = 1;
    if (window.MapSystem.resetWorldState) {
      window.MapSystem.resetWorldState();
    }
  }
  if (window.Player) {
    window.Player.resetToCoords(8, 2);
    window.Player.direction = "down";
    window.Player.activeDirection = null;
  }

  window.isRamiSleeping = true;
  window.hasCellphone = false;
  window.isIanRaceActive = false;
  window.pacoHasEscaped = false;
  window.hasIanBeaten = false;
  window.isEmmyBeaten = false;
  window.isNicoBeaten = false;
  window.isGianBeaten = false;
  window.isPacoBeaten = false;
  window.isNachoBeaten = false;
  window.emmyGame1Won = false;
  window.emmyGame1WinDay = 0;
  window.emmyGame2Won = false;
  window.emmyGame2WinDay = 0;
  window.emmyGame3Won = false;
  window.emmyMatchScheduledDay = 0;
  window.emmyNextMatchDay = 1;
  window.emmyLastMatchReport = null;
  window.emmyPendingPostMatchTalk = false;
  window.emmySelectedOpponent = "patronato";
  if (window.EmmyTournamentSync) {
    window.EmmyTournamentSync.write(null);
  }
  window.danyNextNightDay = 0;
  window.danyPhotoshootDay = 0;
  window.danyOutOfTownState = 0;
  window.danyCarQuestState = 0;
  window.danyCarModel = "";
  window.danyRoadTripStage = 0;
  window.danyRomanceCompleted = false;
  window.danyRomanceVipBonus = 0;
  window.danyCordobaDone = false;
  window.uritorcoUnlocked = false;
  window.uritorcoQuestState = 0;
  window.npcFavors = {};
  window.hasSpeedForGian = false;
  window.hasMilanesaForPaco = false;
  window.nicoPlazaKillsProgress = 0;
  window.asambleaBattleWave = 0;
  window.estebanPhase = 0;
  window.finalBossActive = false;
  window.finalBossStage = 0;
  window.finalBossWeaponDropped = false;
  window._palermoCryptoBroPaid = false;
  window.baObeliscoFightWon = false;
  window.baPalermoFightWon = false;
  window.baCaminitoFightWon = false;
  window.baObeliscoGameWon = false;
  window.baPenalesGameWon = false;
  window.activeBaFightZone = null;
  window._ciberEarnedToday = 0;
  window._emmyTrainingWinsToday = 0;
  window._pacoFirstWinPaid = false;
  window._pacoRematchFirstPaid = false;
  window._pacoRematchRewardDay = 0;
  window._nicoPidRewardPaid = false;
  window._gianEigenPaid = false;
  window._nachoWinPaid = false;
  window._danyPhotoFirstPaid = false;
  window._danyPhotoLastPaidDay = 0;
  window._miguelBountyLastDay = 0;
  window.pacoFightCount = 0;
  window.isMayorOfCarlosPaz = false;
  window.lastMayorTaxDay = 0;
  window.nicoMissionCompleted = false;
  window.gianMissionCompleted = false;
  window.elonIntroSeen = false;
  window.cordobaUnlocked = false;
  window.hasVisitedCordoba = false;
  window._miguelCheckedNonce = -1;
  window._miguelNextSpawnAt = 0;
  window._miguelEncounteredOnce = false;
  window.rocketParts = [];
  window.grandmaDragonClueFound = false;
  window.grandmaDragonDefeated = false;
  window.magoEstebanDefeated = false;
  window.rocketUnlocked = false;
  window.hasWonFutsalCup = false;
  window.mileiChallengeCompleted = false;
  window.nicoHackGaveOrtizas = false;
  window.gianTikTokGaveOrtizas = false;
  window.cryptoSteps = 0;
  window.whatsappProgress = {};

  if (window.QuestSystem) {
    window.QuestSystem.ortizasCollected = 0;
    window.QuestSystem.hasStartedQuest = false;
    window.QuestSystem.completed = false;
    window.QuestSystem.charmedGirls = [];
    window.QuestSystem.vipResolvedGirls = {};
    window.QuestSystem.danyQuestState = 0;
    window.QuestSystem.partyTalks = new Set();
  }

  if (window.CombatSystem) {
    window.CombatSystem.isCombatUnlocked = false;
    window.CombatSystem.isCombatEnabled = true;
    window.CombatSystem.hp = 100;
    window.CombatSystem.maxHp = 100;
    window.CombatSystem.activeWeaponIndex = 0;
    window.CombatSystem.tutorialZombiesKilled = 0;
    window.CombatSystem.hardZombiesSpawnedInPlaza = false;
    window.CombatSystem.zombies = [];
    window.CombatSystem.projectiles = [];
    window.CombatSystem.particles = [];
    window.CombatSystem.groundItems = [];
    window.CombatSystem.hazardZones = [];
    window.CombatSystem.alliedCops = [];
    window.CombatSystem.miguelChaser = null;
    window.CombatSystem.cucuFlyover = null;
    window.CombatSystem.finalBlowFlash = 0;
    window.CombatSystem.lastMayorBackupTime = 0;
    window.CombatSystem.shakeTimer = 0;
    window.CombatSystem.weapons = [
      { id: "puños", name: "PUÑOS", emoji: "👊", damage: 15, range: 1.5, cd: 300, desc: "Cuerpo a cuerpo rápido" },
      { id: "gomera", name: "GOMERA", emoji: "🎯", damage: 20, range: 8, cd: 500, desc: "Tira piedritas del cerro de Carlos Paz" },
      { id: "sifon", name: "SIFÓN", emoji: "🧴", damage: 6, range: 5, cd: 400, desc: "Empuja zombies con soda líquida" },
      { id: "reposera", name: "REPOSERA", emoji: "🪑", damage: 35, range: 1.5, cd: 800, desc: "Golpe de aluminio 360 grados" }
    ];
  }

  if (window.CryptoSystem) {
    window.CryptoSystem.criptonicoPrice = 15;
    window.CryptoSystem.criptogianPrice = 35;
    window.CryptoSystem.criptonicoOwned = 0;
    window.CryptoSystem.criptogianOwned = 0;
    window.CryptoSystem.criptonicoTrend = 1;
    window.CryptoSystem.criptogianTrend = 1;
    window.CryptoSystem.pendingHackAlerts = [];
    window.CryptoSystem.nextHackDay = 4;
  }

  if (window.UpgradeSystem) {
    window.UpgradeSystem.reset();
  }

  if (window.TimeAndSpawnSystem) {
    window.TimeAndSpawnSystem.init();
  }
  if (window.BossSystem) {
    window.BossSystem.active = false;
    window.BossSystem.hide();
  }
  if (window.FirenzeShop && window.FirenzeShop.active) {
    window.FirenzeShop.close(true);
  }
  if (window.DialogueEngine) {
    window.DialogueEngine.cancel();
  }
  if (window.toggleRamiPhone) {
    window.toggleRamiPhone(false);
  }
  window.syncGameHUD();
};


const GameEngine = {
  canvas: null,
  ctx: null,
  lastTime: 0,
  virtualWidth: 480,
  virtualHeight: 320,
  renderScale: 2,
  
  camera: {
    x: 0,
    y: 0
  },

  init: function() {
    window.GameEngine = this;
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    
    // Initialize starting state with sleeping overlay enabled
    window.isRamiSleeping = true;

    // Pixel Art scaling
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.mozImageSmoothingEnabled = false;
    this.ctx.webkitImageSmoothingEnabled = false;

    // Listen to resize
    window.addEventListener("resize", () => this.resizeCanvas());
    this.resizeCanvas();

    // Intercept pointers and taps on Canvas
    const onPtDown = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const screenX = e.clientX - rect.left;
      const screenY = e.clientY - rect.top;
      const clickX = (screenX / (rect.width || 1)) * (this.virtualWidth || this.canvas.width);
      const clickY = (screenY / (rect.height || 1)) * (this.virtualHeight || this.canvas.height);

      if (window.BossSystem && window.BossSystem.active) {
        window.BossSystem.handlePointerDown(clickX, clickY);
        e.stopPropagation();
        e.preventDefault();
        return;
      }

      // Never swing/fire weapons while talking, in menus/phone/shop, transitioning, or immediately after closing dialogue
      const isUiBusy = !!(
        window.isMenuOpen ||
        window.isPhoneActive ||
        window.isShopping ||
        (window.DialogueEngine && window.DialogueEngine.active) ||
        (window.TransitionSystem && window.TransitionSystem.active) ||
        (Date.now() - (window._lastDialogueClosedAt || 0) < 380)
      );
      if (isUiBusy) {
        return;
      }

      if (
        window.CombatSystem &&
        window.CombatSystem.isCombatUnlocked &&
        !(window.CP_MOBILE_SETTINGS && window.CP_MOBILE_SETTINGS.tapToAttack === false)
      ) {
        if (window.CombatSystem.handleCanvasTap(clickX, clickY)) {
          e.stopPropagation();
          e.preventDefault();
        }
      }
    };

    const onPtMove = (e) => {
      if (window.BossSystem && window.BossSystem.active) {
        const rect = this.canvas.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const clickX = (screenX / (rect.width || 1)) * (this.virtualWidth || this.canvas.width);
        const clickY = (screenY / (rect.height || 1)) * (this.virtualHeight || this.canvas.height);
        window.BossSystem.handlePointerMove(clickX, clickY);
        e.stopPropagation();
        e.preventDefault();
      }
    };

    const onPtUp = () => {
      if (window.BossSystem && window.BossSystem.active) {
        window.BossSystem.handlePointerUp();
      }
    };

    this.canvas.addEventListener("pointerdown", onPtDown, true);
    this.canvas.addEventListener("pointermove", onPtMove, { passive: false });
    window.addEventListener("pointerup", onPtUp, true);

    // Load assets
    GameAssets.init(() => {
      console.log("All pixel graphics loaded successfully.");
      
      // Initialize Player after assets load
      Player.init();

      // Initialize Time and Spawn System
      if (window.TimeAndSpawnSystem) {
        window.TimeAndSpawnSystem.init();
      }

      // Trigger initial HUD state
      if (window.syncGameHUD) {
        window.syncGameHUD();
      }

      // Define a custom trigger so the Start Menu can trigger the new game intro
      window.startGameIntro = () => {
        DialogueEngine.start("intro_celular", () => {
          console.log("Intro completed!");
        });
      };
      
      this.lastTime = performance.now();
      requestAnimationFrame((timestamp) => this.loop(timestamp));
    });
  },

  lastParentW: 0,
  lastParentH: 0,

  scaleGameContainer: function() {
    const container = document.getElementById("game-container");
    if (!container) return;
    
    window.gameScale = 1; // Direct scale, no CSS transform used
    
    container.style.width = "100%";
    container.style.height = "100%";
    container.style.transform = "none";
    container.style.position = "absolute";
    container.style.left = "0px";
    container.style.top = "0px";
    container.style.border = "none";
    container.style.borderRadius = "0px";
    container.style.boxShadow = "none";
  },

  resizeCanvas: function() {
    this.scaleGameContainer();

    const parent = this.canvas.parentElement;
    let w = parent ? parent.clientWidth : window.innerWidth;
    let h = parent ? parent.clientHeight : window.innerHeight;
    
    this.lastParentW = w;
    this.lastParentH = h;
    
    // Choose logical virtual resolution for consistent world framing
    let virtualW, virtualH;
    if (w < h) {
      // Portrait: Base scale on screen width to guarantee a clear visual grid
      virtualW = 320;
      virtualH = Math.round(320 * (h / w));
    } else {
      // Landscape: Base scale on screen height matching portrait base sizing (320px) to prevent clipping or giant scaling
      virtualH = 320;
      virtualW = Math.round(320 * (w / h));
    }

    // Supersample backing canvas to native display resolution so text, badges, and SVG sprites are razor-sharp
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const desiredScale = Math.max(2, (w / virtualW) * dpr);
    const maxScaleByDim = Math.min(1920 / virtualW, 1280 / virtualH);
    const renderScale = Math.max(1.5, Math.min(3, desiredScale, maxScaleByDim));

    this.virtualWidth = virtualW;
    this.virtualHeight = virtualH;
    this.renderScale = renderScale;
    this.canvas.width = Math.round(virtualW * renderScale);
    this.canvas.height = Math.round(virtualH * renderScale);

    // Reset pixel-art rendering flags upon re-allocation of buffers
    if (this.ctx) {
      this.ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      this.ctx.imageSmoothingEnabled = false;
      this.ctx.mozImageSmoothingEnabled = false;
      this.ctx.webkitImageSmoothingEnabled = false;
    }
  },

  update: function() {
    // Dynamically keep canvas sizing in absolute sync with container to correct immediate viewport adjustments or mobile panel expansions
    if (this.canvas && this.canvas.parentElement) {
      const parent = this.canvas.parentElement;
      if (this.lastParentW !== parent.clientWidth || this.lastParentH !== parent.clientHeight) {
        this.resizeCanvas();
      }
    }

    // Bypass standard map update when Boss Duel is active directly inside canvas!
    if (window.BossSystem && window.BossSystem.active) {
      window.BossSystem.update();
      return;
    }

    // Update desaturating transition
    TransitionSystem.update();

    // Update Time of Day (freezes internally while paused/in dialogs)
    if (window.TimeAndSpawnSystem) {
      window.TimeAndSpawnSystem.update();
    }

    const isGamePaused = !!(
      window.isShopping ||
      window.isPhoneActive ||
      window.isMenuOpen ||
      (window.DialogueEngine && window.DialogueEngine.active) ||
      (window.TransitionSystem && window.TransitionSystem.active)
    );

    if (!isGamePaused) {
      // Update player slide-stepping animation physically
      Player.update();

      // Update combat elements, projectiles and zombie chasing behaviors
      if (window.CombatSystem) {
        window.CombatSystem.update();
      }
    } else if (window.CombatSystem && window.CombatSystem.shakeTimer > 0) {
      // Prevent lingering screen shakes while reading dialogues or in menus
      window.CombatSystem.shakeTimer = 0;
    }

    // Smooth Camera follow (LERP)
    const targetCamX = Player.x + TILE_SIZE / 2;
    const targetCamY = Player.y + TILE_SIZE / 2;

    this.camera.x += (targetCamX - this.camera.x) * 0.1;
    this.camera.y += (targetCamY - this.camera.y) * 0.1;

    // Clamp camera within map bounds using logical viewport dimensions
    const viewW = this.virtualWidth || this.canvas.width;
    const viewH = this.virtualHeight || this.canvas.height;
    const map = MapSystem.getActiveMap();
    const mapWidthInPx = map.width * TILE_SIZE;
    const mapHeightInPx = map.height * TILE_SIZE;

    // If map width fits fully inside canvas width, just center camera coordinates
    if (mapWidthInPx < viewW) {
      this.camera.x = mapWidthInPx / 2;
    } else {
      const minCamX = viewW / 2;
      const maxCamX = mapWidthInPx - viewW / 2;
      if (this.camera.x < minCamX) this.camera.x = minCamX;
      if (this.camera.x > maxCamX) this.camera.x = maxCamX;
    }

    // Similarly clamp height
    if (mapHeightInPx < viewH) {
      this.camera.y = mapHeightInPx / 2;
    } else {
      const minCamY = viewH / 2;
      const maxCamY = mapHeightInPx - viewH / 2;
      if (this.camera.y < minCamY) this.camera.y = minCamY;
      if (this.camera.y > maxCamY) this.camera.y = maxCamY;
    }
  },

  draw: function() {
    const viewW = this.virtualWidth || this.canvas.width;
    const viewH = this.virtualHeight || this.canvas.height;
    const scale = this.renderScale || 1;
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
    this.ctx.imageSmoothingEnabled = false;

    // Clear whole canvas with solid carbon-black borders as preferred!
    this.ctx.fillStyle = "#0c0d14";
    this.ctx.fillRect(0, 0, viewW, viewH);

    // Bypass standard map rendering when Boss Duel is active directly inside canvas!
    if (window.BossSystem && window.BossSystem.active) {
      window.BossSystem.draw(this.ctx);
      return;
    }

    // Save state
    this.ctx.save();

    // Screen Shake effect when damaged or slamming reposera - rounded to integers to prevent subpixel black seam lines!
    if (
      window.CombatSystem &&
      window.CombatSystem.shakeTimer > 0 &&
      !(window.CP_MOBILE_SETTINGS && window.CP_MOBILE_SETTINGS.screenShake === false)
    ) {
      const sdx = (Math.random() - 0.5) * window.CombatSystem.shakeAmount;
      const sdy = (Math.random() - 0.5) * window.CombatSystem.shakeAmount;
      this.ctx.translate(Math.round(sdx), Math.round(sdy));
    }

    // Draw Map grid centered around camera
    MapSystem.drawTerrain(this.ctx, this.camera.x, this.camera.y, viewW, viewH);

    // Draw retro spinning golden coins
    if (window.QuestSystem) {
      window.QuestSystem.drawPickups(this.ctx, this.camera.x, this.camera.y, viewW, viewH);
    }

    // Draw non-player characters BEHIND player
    MapSystem.drawNpcs(this.ctx, this.camera.x, this.camera.y, viewW, viewH, false);

    // Draw player in the foreground
    Player.draw(this.ctx, this.camera.x, this.camera.y, viewW, viewH);

    // Draw non-player characters IN FRONT of player
    MapSystem.drawNpcs(this.ctx, this.camera.x, this.camera.y, viewW, viewH, true);

    // Draw active zombies, bullets/pebbles and floating text numbers
    if (window.CombatSystem) {
      window.CombatSystem.draw(this.ctx, this.camera.x, this.camera.y, viewW, viewH);
    }

    this.ctx.restore();

    // Draw Time of Day warm/cool filter lighting overlay
    if (window.TimeAndSpawnSystem) {
      window.TimeAndSpawnSystem.drawOverlay(this.ctx, viewW, viewH);
    }

    // Draw Fade transition overlay at absolute top layer
    TransitionSystem.draw(this.ctx, viewW, viewH);

    // Warm, ambient sleep overlay blocking action view and coordinates till Rami awakes
    if (window.isRamiSleeping) {
      this.ctx.fillStyle = "rgba(7, 8, 14, 0.95)"; // Cozy dark shroud over the pixel scene
      this.ctx.fillRect(0, 0, viewW, viewH);

      const bounce = Math.sin(Date.now() / 240) * 3.5;
      
      // Floating Zzz letters
      this.ctx.fillStyle = "#ffb703";
      this.ctx.font = "8px 'Press Start 2P', monospace, sans-serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText("💤 Zzz...", viewW / 2, viewH / 2 - 12 + bounce);

      // Sincere story status overlay details
      this.ctx.fillStyle = "#94a3b8";
      this.ctx.font = "6.5px 'Press Start 2P', monospace, sans-serif";
      this.ctx.fillText("Rami está disociando profundamente", viewW / 2, viewH / 2 + 10);
      this.ctx.fillText("en su cuarto...", viewW / 2, viewH / 2 + 20);
    }
  },

  loop: function(timestamp) {
    this.update();
    if (!window.isPhoneActive) {
      this.draw();
    }
    
    requestAnimationFrame((timestamp) => this.loop(timestamp));
  }
};

// Resilient initialization supporting both instant start, deferred evaluation, and fallback listeners
function startEverything() {
  if (window.alreadyInitializedEverything) return;
  window.alreadyInitializedEverything = true;
  GameEngine.init();
  setupPhoneMiniGameEvents();
}

if (document.readyState === "complete" || document.readyState === "interactive") {
  // Let the browser settle its initial box layouts for 50ms, then start!
  setTimeout(startEverything, 50);
} else {
  window.addEventListener("DOMContentLoaded", startEverything);
  // Also register window load as standard fallback
  window.addEventListener("load", startEverything);
}

window.updateQuestHUD = function() {
  if (window.syncGameHUD) {
    window.syncGameHUD();
  }
};

/* --- FLOATING NOTIFICATION SYSTEM --- */
window.showNotification = function(msg, kind = "info") {
  if (window.ToastManager) {
    window.ToastManager.push(msg, kind);
  }
};

/* --- RAMI CELLPHONE RETRO 110cc MINI GAME --- */
window.isPhoneActive = false;

let phoneCanvas = null;
let phoneCtx = null;
let phoneLoopId = null;

let phoneBikeY = 160;
let phoneBikeVY = 0;
let phoneBikeIsJumping = false;
const phoneGravity = 0.52;
let phoneObstacles = [];
let phoneScore = 0;
let phoneGameSpeed = 3.0;
let isPhoneGameOver = false;
let phoneBackgroundX = 0;

function playRetroBeep(type) {
  if (window.AudioEngine) {
    window.AudioEngine.play(type);
  }
}

window.startStandalonePhoneGame = function() {
  if (!phoneCanvas) {
    phoneCanvas = document.getElementById("phoneGameCanvas");
    if (phoneCanvas) {
      phoneCtx = phoneCanvas.getContext("2d");
      phoneCtx.imageSmoothingEnabled = false;
    }
  }
  resetPhoneGame();
  startPhoneGameLoop();
};

window.stopStandalonePhoneGame = function() {
  stopPhoneGameLoop();
};

window.toggleRamiPhone = function(visible) {
  const container = document.getElementById("retro-phone-container");
  if (!container) return;

  window.isPhoneActive = visible;
  container.style.display = visible ? "flex" : "none";

  const gameContainer = document.getElementById("game-container");
  if (gameContainer) {
    if (visible) {
      gameContainer.classList.add("phone-active");
    } else {
      gameContainer.classList.remove("phone-active");
    }
  }

  if (visible) {
    if (!phoneCanvas) {
      phoneCanvas = document.getElementById("phoneGameCanvas");
      if (phoneCanvas) {
        phoneCtx = phoneCanvas.getContext("2d");
        phoneCtx.imageSmoothingEnabled = false;

        phoneCanvas.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          e.preventDefault();
          if (window.triggerPhoneJump) {
            window.triggerPhoneJump();
          }
        });
      }
    }
    if (window.isIanRaceActive) {
      resetPhoneGame();
      startPhoneGameLoop();
    }
    if (window.syncGameHUD) window.syncGameHUD();
  } else {
    stopPhoneGameLoop();

    if (window.isIanRaceActive) {
      window.isIanRaceActive = false;
      const finalScore = phoneScore;
      if (finalScore >= 8) {
        window.hasIanBeaten = true;
        if (window.QuestSystem) {
          window.QuestSystem.addOrtizas(35, false);
        }
        setTimeout(() => {
          DialogueEngine.start("ian_race_success_end");
        }, 250);
      } else {
        setTimeout(() => {
          DialogueEngine.start("ian_race_fail_end");
        }, 250);
      }
    }
    if (window.syncGameHUD) window.syncGameHUD();
  }
};

window.triggerCyberMinigame = function() {
  if (document.getElementById("boss-overlay")) return;
  const overlay = document.createElement("div");
  overlay.id = "boss-overlay";
  overlay.style.position = "absolute";
  overlay.style.top = "0"; overlay.style.left = "0";
  overlay.style.width = "100%"; overlay.style.height = "100%";
  overlay.style.backgroundColor = "rgba(0,0,0,0.92)";
  overlay.style.zIndex = "3000";
  overlay.style.display = "flex";
  overlay.style.flexDirection = "column";

  const mutedParam = window.AudioEngine && window.AudioEngine.isMuted ? "?muted=1" : "";
  overlay.innerHTML = `
    <div style="background:#000080; border-bottom:2px solid #c0c0c0; padding:4px 10px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
      <span style="color:white; font-weight:bold; font-size:9px; font-family: 'Tahoma', sans-serif;">💻 PC TUBOLUX - CIBER</span>
      <button onclick="document.getElementById('boss-overlay').remove()" aria-label="Cerrar minijuego" style="min-width:44px; min-height:36px; border:1px solid #ef4444; border-radius:4px; background:rgba(239,68,68,0.18); color:#fca5a5; font-weight:bold; font-size:18px; cursor:pointer; display:flex; align-items:center; justify-content:center;">×</button>
    </div>
    <iframe src="/reto_del_cyber.html${mutedParam}" style="flex:1; border:none; width:100%; height:calc(100% - 44px); background:#008080;" id="ciber-iframe"></iframe>
  `;
  document.body.appendChild(overlay);
};

window.startPoliceBattle = function() {
  if (window.TransitionSystem) {
    window.TransitionSystem.trigger(20, 20, 20, () => {
      CombatSystem.isCombatUnlocked = true;
      CombatSystem.isCombatEnabled = true;
      if (CombatSystem.zombies.length === 0 && window.PoliceBattleEngine) {
        window.PoliceBattleEngine.start();
      }
      if (window.syncGameHUD) window.syncGameHUD();
      if (window.showNotification) {
        window.showNotification("⚖️ ¡OPERATIVO MUNI DETECTADO! 🚓 ¡Sobreviví a las oleadas!");
      }
    });
  }
};

window.PoliceBattleEngine = {
  wave: 0,
  isBossActive: false,
  waveTimeout: null,
  totalKilled: 0,
  lavaTiles: [], // Large toxic municipal tear-gas clouds that slow and hurt

  isHostileWaveUnit: function(z) {
    if (!z || z.type === "enfermera_pick") return false;
    return (
      z.type.includes("policia") ||
      z.type === "motochorro_operativo" ||
      z.type === "dron_seguridad" ||
      z.type === "infante_escudo"
    );
  },

  start: function() {
    this.wave = 0;
    this.isBossActive = false;
    this.totalKilled = 0;
    this.lavaTiles = [];
    if (this.waveTimeout) {
      clearTimeout(this.waveTimeout);
      this.waveTimeout = null;
    }
    this.nextWave();
  },

  spawnTearGasClouds: function(count, minRadius, maxRadius) {
    const map = MapSystem.map20;
    for (let i = 0; i < count; i++) {
      let gx = 4 + Math.floor(Math.random() * (map.width - 8));
      let gy = 4 + Math.floor(Math.random() * (map.height - 8));
      let tries = 0;
      while (Math.hypot(gx - Player.gridX, gy - Player.gridY) < 6 && tries < 18) {
        gx = 4 + Math.floor(Math.random() * (map.width - 8));
        gy = 4 + Math.floor(Math.random() * (map.height - 8));
        tries++;
      }
      this.lavaTiles.push({
        x: gx,
        y: gy,
        r: minRadius + Math.random() * Math.max(0.2, maxRadius - minRadius),
        lastDamageAt: 0,
        seed: Math.random() * Math.PI * 2
      });
    }
    if (this.lavaTiles.length > 14) {
      this.lavaTiles = this.lavaTiles.slice(-14);
    }
  },

  nextWave: function() {
    if (this.isBossActive) return;
    this.wave++;

    const map = MapSystem.map20;

    // Wave 5: GRAND FINAL BOSS — COMISARIO ALBERTO F. + tactical escort!
    if (this.wave >= 5) {
      this.spawnTearGasClouds(3, 4.0, 5.2);
      this.spawnBoss();
      return;
    }

    // Much bigger and more numerous municipal tear-gas clouds each wave!
    this.spawnTearGasClouds(2 + this.wave, 3.5 + this.wave * 0.15, 4.6 + this.wave * 0.15);

    // Spawn Nurses (healing pickups)
    const nurseCount = 2;
    for (let i = 0; i < nurseCount; i++) {
      this.spawnCop("enfermera_pick");
    }

    // Spawn Ground Weapons so Rami has disposable heavy weapons to test (or buy permanently in the Store!)
    if (window.CombatSystem) {
      if (!window.CombatSystem.groundItems) window.CombatSystem.groundItems = [];
      const weaponsToDrop = [
        { id: "metralleta", name: "SÚPER BLASTER", emoji: "🔫", damage: 34, range: 9, cd: 165, desc: "Súper chorro descartable", ammo: 28 },
        { id: "bazooka", name: "PRITY BOMB", emoji: "🚀", damage: 135, range: 10.5, cd: 980, desc: "Lanzador de Prity explosiva", ammo: 5 },
        { id: "motosierra", name: "MOTOSIERRA DEL CUCÚ", emoji: "🪚", damage: 95, range: 2.1, cd: 230, desc: "Corte de barrio descartable", ammo: 14 }
      ];

      const dropCount = 2;
      for (let i = 0; i < dropCount; i++) {
        let rx, ry;
        let tries = 0;
        do {
          rx = Math.floor(Math.random() * map.width);
          ry = Math.floor(Math.random() * map.height);
          tries++;
        } while ((Math.hypot(rx - Player.gridX, ry - Player.gridY) < 5 || !MapSystem.isWalkable(rx, ry)) && tries < 30);

        if (MapSystem.isWalkable(rx, ry)) {
          const randomWeapon = weaponsToDrop[Math.floor(Math.random() * weaponsToDrop.length)];
          window.CombatSystem.groundItems.push({
            gridX: rx,
            gridY: ry,
            x: rx * TILE_SIZE,
            y: ry * TILE_SIZE,
            weapon: Object.assign({}, randomWeapon)
          });
        }
      }
    }

    // Diverse, non-identical enemy waves! (Fast Motopibes, Wall-Flying Laser Drones, Armored Riot Shields, Officers)
    const copCount = 5 + this.wave * 2;
    const guaranteed =
      this.wave === 1
        ? ["motochorro_operativo", "dron_seguridad"]
        : this.wave === 2
        ? ["motochorro_operativo", "dron_seguridad", "infante_escudo"]
        : ["motochorro_operativo", "motochorro_operativo", "dron_seguridad", "dron_seguridad", "infante_escudo"];

    for (let i = 0; i < copCount; i++) {
      let type;
      if (i < guaranteed.length) {
        type = guaranteed[i];
      } else {
        const roll = Math.random();
        if (roll < 0.28) type = "motochorro_operativo";
        else if (roll < 0.56) type = "dron_seguridad";
        else if (roll < 0.78) type = "infante_escudo";
        else type = "policia_lento";
      }
      this.spawnCop(type);
    }

    if (window.showNotification) {
      window.showNotification(
        `📢 OLEADA ${this.wave}/5: ¡Llegan Motopibes, Drones Láser, Infantes y Gas Lacrimógeno gigante! ☣️`
      );
    }
  },

  spawnCop: function(type) {
    const map = MapSystem.map20;
    let rx, ry;
    let tries = 0;
    do {
      rx = 2 + Math.floor(Math.random() * (map.width - 4));
      ry = 2 + Math.floor(Math.random() * (map.height - 4));
      tries++;
    } while ((Math.hypot(rx - Player.gridX, ry - Player.gridY) < 9 || (type !== "dron_seguridad" && !MapSystem.isWalkable(rx, ry))) && tries < 60);

    const isBoss = type === "super_boss_policia";
    const isNurse = type === "enfermera_pick";

    let hp = 65;
    let speed = 1.6;
    let name = "Oficial";
    let scale = 1.0;
    let damageMultiplier = 1.0;

    if (isNurse) {
      hp = 1; speed = 0; name = "Enfermera";
    } else if (isBoss) {
      hp = 1650; speed = 2.2; name = "Comisario Alberto F."; scale = 1.85;
    } else if (type === "motochorro_operativo") {
      hp = 72 + this.wave * 16;
      speed = 3.55 + Math.random() * 0.4;
      name = "⚡ Motopibe Veloz";
      scale = 1.08;
    } else if (type === "dron_seguridad") {
      hp = 68 + this.wave * 14;
      speed = 2.15 + Math.random() * 0.3;
      name = "🛸 Dron Táctico";
      scale = 1.05;
    } else if (type === "infante_escudo") {
      hp = 145 + this.wave * 32;
      speed = 1.45 + Math.random() * 0.2;
      name = "🛡️ Infante Blindado";
      scale = 1.22;
      damageMultiplier = 0.72;
    } else if (type === "policia_lento") {
      hp = 68 + this.wave * 15;
      speed = 1.6 + Math.random() * 0.3;
      name = "Oficial Muni";
    }

    CombatSystem.zombies.push({
      id: "cop_" + Date.now() + "_" + Math.random(),
      type: type,
      x: rx * TILE_SIZE,
      y: ry * TILE_SIZE,
      gridX: rx,
      gridY: ry,
      targetX: rx * TILE_SIZE,
      targetY: ry * TILE_SIZE,
      hp: hp,
      maxHp: hp,
      speed: speed,
      scale: scale,
      targetScale: scale,
      damageMultiplier: damageMultiplier,
      detourSign: Math.random() < 0.5 ? 1 : -1,
      lastMoveTime: Date.now() + Math.random() * 400,
      lastShootTime: Date.now() + 900 + Math.random() * 1400,
      lastSpecialTime: Date.now() + 3000,
      animFrame: 0,
      name: name
    });
  },

  spawnBoss: function() {
    this.isBossActive = true;
    this.spawnCop("super_boss_policia");
    this.spawnCop("motochorro_operativo");
    this.spawnCop("dron_seguridad");
    this.spawnCop("enfermera_pick");
    if (window.showNotification) {
      window.showNotification("🚨 OLEADA FINAL 5/5 · ¡COMISARIO ALBERTO F. EN ESCENA! '¡Querido Ramiro, ahora vas a ver!' 🚨");
    }
    if (window.AudioEngine) window.AudioEngine.play("ambush");
    if (window.CombatSystem && window.CombatSystem.triggerScreenShake) {
      window.CombatSystem.triggerScreenShake(14, 22);
    }
  },

  onEnemyKilled: function() {
    this.totalKilled++;
    const remaining = CombatSystem.zombies.filter((z) => this.isHostileWaveUnit(z)).length;
    if (remaining === 0) {
      if (this.wave < 5) {
        const nextNum = this.wave + 1;
        if (window.showNotification) {
          window.showNotification(
            nextNum === 5
              ? "🚨 ¡OLEADA 4 LIMPIA! Preparate... ¡SE VIENE EL JEFE FINAL DEL OPERATIVO!"
              : `✅ ¡Oleada ${this.wave}/5 superada! Próxima oleada en 2 segundos...`
          );
        }
        this.waveTimeout = setTimeout(() => this.nextWave(), 2000);
      } else {
        // Victory after defeating Wave 5 Final Boss Comisario Alberto F.!
        this.isBossActive = false;
        window.isMayorOfCarlosPaz = true;
        if (window.CombatSystem) {
          window.CombatSystem.maxHp = Math.max(window.CombatSystem.maxHp || 100, 140);
          window.CombatSystem.hp = window.CombatSystem.maxHp;
          if (window.CombatSystem.updateHpBar) window.CombatSystem.updateHpBar();
        }
        if (window.QuestSystem) {
          window.QuestSystem.ortizasCollected += 95; // Balanced major payout
          if (window.updateQuestHUD) window.updateQuestHUD();
        }
        if (window.syncGameHUD) window.syncGameHUD();
        if (window.showNotification) {
          window.showNotification("🏛️ ¡VICTORIA TOTAL! ¡Derrotaste al Comisario y sos INTENDENTE DE FACTO (+95 Ortizas, 140 HP, Refuerzos y 40% OFF)!");
        }
        setTimeout(() => {
          TransitionSystem.trigger(2, 7, 8, () => {
            if (window.DialogueEngine && window.DialogueEngine.dialogues && window.DialogueEngine.dialogues["intendente_coronacion"]) {
              window.DialogueEngine.start("intendente_coronacion");
            }
          });
        }, 2600);
      }
    }
  }
};

window.triggerPhoneMinigame = function() {
  window.toggleRamiPhone(true);
};

window.triggerPhoneJump = function() {
  if (isPhoneGameOver) {
    if (window.isIanRaceActive) {
      window.toggleRamiPhone(false); // Close the overlay so dialog outcomes display immediately
      return;
    }
    resetPhoneGame();
    return;
  }
  if (!phoneBikeIsJumping) {
    phoneBikeVY = -8.2;
    phoneBikeIsJumping = true;
    playRetroBeep('jump');
  }
};

function resetPhoneGame() {
  phoneBikeY = 165;
  phoneBikeVY = 0;
  phoneBikeIsJumping = false;
  phoneObstacles = [
    { x: 300, type: "cone", size: 16 },
    { x: 480, type: "police", size: 22 }
  ];
  phoneScore = 0;
  phoneGameSpeed = 3.0;
  isPhoneGameOver = false;
}

function startPhoneGameLoop() {
  stopPhoneGameLoop();
  function loop() {
    updatePhoneGame();
    drawPhoneGame();
    phoneLoopId = requestAnimationFrame(loop);
  }
  phoneLoopId = requestAnimationFrame(loop);
}

function stopPhoneGameLoop() {
  if (phoneLoopId) {
    cancelAnimationFrame(phoneLoopId);
    phoneLoopId = null;
  }
}

function setupPhoneMiniGameEvents() {
  const tapZone = document.getElementById("phone-tap-zone");
  if (tapZone) {
    tapZone.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      window.triggerPhoneJump();
    });
  }

  // Set real-time clock inside status bar on open
  setInterval(() => {
    const el = document.getElementById("phone-status-time");
    if (el) {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      el.textContent = `${hrs}:${mins}`;
    }
  }, 10000);
}

function updatePhoneGame() {
  if (isPhoneGameOver) return;

  // Background scroll
  phoneBackgroundX -= 0.5;
  if (phoneBackgroundX <= -220) phoneBackgroundX = 0;

  // Physics
  phoneBikeY += phoneBikeVY;
  phoneBikeVY += phoneGravity;

  // Ground level check
  const groundY = 165;
  if (phoneBikeY >= groundY) {
    phoneBikeY = groundY;
    phoneBikeVY = 0;
    phoneBikeIsJumping = false;
  }

  // Drive game difficulty progression
  phoneGameSpeed = 3.0 + (phoneScore * 0.15);
  if (phoneGameSpeed > 6.0) phoneGameSpeed = 6.0;

  // Obstacles update
  for (let i = 0; i < phoneObstacles.length; i++) {
    const obs = phoneObstacles[i];
    obs.x -= phoneGameSpeed;

    // Boundary check / Respawn to right
    if (obs.x < -30) {
      obs.x = 220 + Math.random() * 120 + 80;
      obs.type = Math.random() > 0.5 ? "police" : "cone";
      obs.size = obs.type === "police" ? 22 : 16;
      
      // Award single Ortizas point completely matching and dynamically persisting!
      phoneScore++;
      playRetroBeep('score');

      if (window.QuestSystem) {
        window.QuestSystem.addOrtizas(1, true);
      }
    }

    // AABB Collision Detection
    const bikeX = 40;
    const bikeWidth = 26;
    const bikeHeight = 24;

    const obsWidth = obs.type === "police" ? 18 : 12;
    const obsHeight = obs.size;

    const bikeLeft = bikeX;
    const bikeRight = bikeX + bikeWidth;
    const bikeTop = phoneBikeY;
    const bikeBottom = phoneBikeY + bikeHeight;

    const obsLeft = obs.x;
    const obsRight = obs.x + obsWidth;
    const obsTop = 188 - obsHeight;
    const obsBottom = 188;

    if (bikeRight > obsLeft && bikeLeft < obsRight && bikeBottom > obsTop && bikeTop < obsBottom) {
      isPhoneGameOver = true;
      playRetroBeep('crash');
    }
  }
}

function drawPhoneGame() {
  if (!phoneCtx) return;

  // Clear Phone Screen
  phoneCtx.fillStyle = "#22333b"; // Rich midnight blue
  phoneCtx.fillRect(0, 0, 220, 230);

  // Draw Mountains outline in the phone background
  phoneCtx.fillStyle = "#1e2d2f";
  phoneCtx.beginPath();
  phoneCtx.moveTo(0, 188);
  phoneCtx.lineTo(50, 110);
  phoneCtx.lineTo(110, 160);
  phoneCtx.lineTo(180, 95);
  phoneCtx.lineTo(220, 188);
  phoneCtx.fill();

  // Draw retro grid scrolling ground line
  phoneCtx.fillStyle = "#ff5722"; // Ground layer
  phoneCtx.fillRect(0, 188, 220, 42);

  phoneCtx.strokeStyle = "#ffe082";
  phoneCtx.lineWidth = 2;
  phoneCtx.beginPath();
  phoneCtx.moveTo(0, 188);
  phoneCtx.lineTo(220, 188);
  phoneCtx.stroke();

  // Draw scrolling perspective stripes
  phoneCtx.strokeStyle = "rgba(255,224,130,0.4)";
  phoneCtx.lineWidth = 2;
  for (let s = 0; s < 8; s++) {
    const laneX = ((s * 40) + phoneBackgroundX * 2) % 240;
    phoneCtx.beginPath();
    phoneCtx.moveTo(laneX, 188);
    phoneCtx.lineTo(laneX - 30, 230);
    phoneCtx.stroke();
  }

  // Draw Rami protagonist icon (Rami on his 110 bike)
  const bikeX = 40;
  phoneCtx.fillStyle = "#f44336"; // Red casing
  phoneCtx.fillRect(bikeX, phoneBikeY + 8, 24, 10);
  phoneCtx.fillStyle = "#e0e0e0"; // Engine silver metallic
  phoneCtx.fillRect(bikeX + 12, phoneBikeY + 12, 10, 8);

  // Wheels
  phoneCtx.fillStyle = "#000000"; // Tires
  phoneCtx.beginPath();
  phoneCtx.arc(bikeX + 4, phoneBikeY + 20, 5, 0, Math.PI * 2);
  phoneCtx.arc(bikeX + 22, phoneBikeY + 20, 5, 0, Math.PI * 2);
  phoneCtx.fill();

  // Rider helmet & visera (Paco style visera)
  phoneCtx.fillStyle = "#0d47a1"; // Blue jacket
  phoneCtx.fillRect(bikeX + 6, phoneBikeY, 12, 10);
  phoneCtx.fillStyle = "#ffb703"; // Yellow visera cap!
  phoneCtx.fillRect(bikeX + 10, phoneBikeY - 4, 12, 5);

  // Draw obstacles
  phoneObstacles.forEach((obs) => {
    if (obs.type === "police") {
      // Draw Police barrier or patrol car
      phoneCtx.fillStyle = "#0d47a1"; // Blue base
      phoneCtx.fillRect(obs.x, 188 - obs.size, 18, obs.size);
      phoneCtx.fillStyle = "#ffe082"; // Flashing siren light
      if (Math.floor(Date.now() / 150) % 2 === 0) {
        phoneCtx.fillStyle = "#f44336"; 
      }
      phoneCtx.fillRect(obs.x + 4, 188 - obs.size - 4, 10, 4);
    } else {
      // Draw Traffic Cone
      phoneCtx.fillStyle = "#ff5722"; // Orange cone
      phoneCtx.beginPath();
      phoneCtx.moveTo(obs.x + 6, 188 - obs.size);
      phoneCtx.lineTo(obs.x + 12, 188);
      phoneCtx.lineTo(obs.x, 188);
      phoneCtx.fill();
      // White stripe
      phoneCtx.fillStyle = "#ffffff";
      phoneCtx.fillRect(obs.x + 3, 188 - 10, 6, 4);
    }
  });

  // HUD Score / Title Display inside Cellphone Screen
  phoneCtx.fillStyle = "#00ff66";
  phoneCtx.font = "bold 9px monospace";
  phoneCtx.textAlign = "left";
  phoneCtx.fillText(`MOTO 110: ${phoneScore} pts`, 6, 18);

  phoneCtx.fillStyle = "#ffffff";
  phoneCtx.font = "8px monospace";
  phoneCtx.textAlign = "right";
  phoneCtx.fillText("MOTO CORTES v1.0", 214, 18);

  // Game Over popup
  if (isPhoneGameOver) {
    phoneCtx.fillStyle = "rgba(0,0,0,0.85)";
    phoneCtx.fillRect(10, 50, 200, 110);
    phoneCtx.strokeStyle = "#38bdf8";
    phoneCtx.lineWidth = 1.5;
    phoneCtx.strokeRect(10, 50, 200, 110);

    phoneCtx.fillStyle = "#f44336";
    phoneCtx.font = "bold 11px monospace";
    phoneCtx.textAlign = "center";
    phoneCtx.fillText("¡CHOCASTE LA 110!", 110, 80);

    phoneCtx.fillStyle = "#ffffff";
    phoneCtx.font = "9px monospace";
    phoneCtx.fillText(`Puntos: +${phoneScore} Ortizas`, 110, 108);

    phoneCtx.fillStyle = "#ffe082";
    phoneCtx.font = "bold 8px monospace";
    phoneCtx.fillText("PRESIONÁ ENTER O JUMP", 110, 138);
  }
}

/* --- CARLOS PAZ REALISTIC HUMOR COMBAT SYSTEM --- */
const CombatSystem = {
  isCombatUnlocked: false,
  isCombatEnabled: true,
  hp: 100,
  maxHp: 100,
  activeWeaponIndex: 0,
  lastAttackTime: 0,
  reposeraSweepAnimTimer: 0,
  
  shakeTimer: 0,
  shakeAmount: 0,

  isCombatMap: function(mapId) {
    if (mapId === 1 && window.pacoHasEscaped) {
      return true;
    }
    if (mapId === 5 || mapId === 10 || mapId === 11 || mapId === 12 || mapId === 20) {
      return true;
    }
    const mapName = "map" + mapId;
    if (window.MapSystem && window.MapSystem[mapName] && window.MapSystem[mapName].isCombatMap) {
      return true;
    }
    return false;
  },

  checkLava: function(gx, gy) {
    if (window.PoliceBattleEngine && window.PoliceBattleEngine.lavaTiles) {
      for (let lava of window.PoliceBattleEngine.lavaTiles) {
        if (Math.hypot(gx - lava.x, gy - lava.y) < lava.r) {
          return true;
        }
      }
    }
    return false;
  },

  weapons: [
    { id: "puños", name: "PUÑOS", emoji: "👊", damage: 15, range: 1.5, cd: 300, desc: "Cuerpo a cuerpo rápido" },
    { id: "gomera", name: "GOMERA", emoji: "🎯", damage: 20, range: 8, cd: 500, desc: "Tira piedritas del cerro de Carlos Paz" },
    { id: "sifon", name: "SIFÓN", emoji: "🧴", damage: 6, range: 5, cd: 400, desc: "Empuja zombies con soda líquida" },
    { id: "reposera", name: "REPOSERA", emoji: "🪑", damage: 35, range: 1.5, cd: 800, desc: "Golpe de aluminio 360 grados" }
  ],

  zombies: [],
  projectiles: [],
  particles: [],
  hazardZones: [],
  alliedCops: [],
  miguelChaser: null,
  cucuFlyoverUntil: 0,
  cucuFlyoverStart: 0,
  finalBlowFlashUntil: 0,
  lastBossHealSpawnAt: 0,
  lastMayorCurfewTime: 0,
  lastMayorBackupTime: 0,
  pendingRespawnTimers: [],

  triggerCucuFlyover: function() {
    this.cucuFlyoverStart = Date.now();
    this.cucuFlyoverUntil = this.cucuFlyoverStart + 1800;
    this.triggerScreenShake(16, 28);
    if (window.AudioEngine) window.AudioEngine.play("ambush");
  },

  triggerFinalBlowFlash: function() {
    this.finalBlowFlashUntil = Date.now() + 950;
    this.triggerScreenShake(22, 30);
    if (window.AudioEngine) window.AudioEngine.play("crash");
  },

  isInputBlockedByUi: function() {
    return !!(
      window.isMenuOpen ||
      window.isPhoneActive ||
      window.isShopping ||
      (window.DialogueEngine && window.DialogueEngine.active) ||
      (window.TransitionSystem && window.TransitionSystem.active) ||
      (Date.now() - (window._lastDialogueClosedAt || 0) < 380)
    );
  },

  computeSmartStep: function(gx, gy, targetGx, targetGy, detourSign, ignoreWalls) {
    const map = window.MapSystem && window.MapSystem.getActiveMap ? window.MapSystem.getActiveMap() : null;
    const maxW = map ? map.width : 15;
    const maxH = map ? map.height : 15;
    if (!Number.isFinite(gx) || !Number.isFinite(gy) || !Number.isFinite(targetGx) || !Number.isFinite(targetGy)) {
      return { gx: Number.isFinite(gx) ? gx : 2, gy: Number.isFinite(gy) ? gy : 2, detourSign: detourSign >= 0 ? 1 : -1 };
    }
    const canWalk = (cx, cy) => {
      if (!Number.isFinite(cx) || !Number.isFinite(cy) || cx < 1 || cy < 1 || cx >= maxW - 1 || cy >= maxH - 1) return false;
      if (ignoreWalls) return true;
      return window.MapSystem ? window.MapSystem.isWalkable(cx, cy) : true;
    };

    const dx = targetGx - gx;
    const dy = targetGy - gy;
    const stepX = Math.sign(dx);
    const stepY = Math.sign(dy);
    const sign = detourSign >= 0 ? 1 : -1;
    const candidates = [];

    if (Math.abs(dx) >= Math.abs(dy)) {
      if (stepX !== 0) candidates.push([gx + stepX, gy]);
      if (stepY !== 0) candidates.push([gx, gy + stepY]);
      candidates.push([gx, gy + sign]);
      candidates.push([gx, gy - sign]);
      if (stepX !== 0) candidates.push([gx - stepX, gy]);
    } else {
      if (stepY !== 0) candidates.push([gx, gy + stepY]);
      if (stepX !== 0) candidates.push([gx + stepX, gy]);
      candidates.push([gx + sign, gy]);
      candidates.push([gx - sign, gy]);
      if (stepY !== 0) candidates.push([gx, gy - stepY]);
    }

    for (let i = 0; i < candidates.length; i++) {
      const [nx, ny] = candidates[i];
      if ((nx !== gx || ny !== gy) && canWalk(nx, ny)) {
        const nextSign = i >= 3 ? -sign : sign;
        return { gx: nx, gy: ny, detourSign: nextSign };
      }
    }
    return { gx: gx, gy: gy, detourSign: -sign };
  },

  getMayorBackupRemainingSec: function(now) {
    const t = now || Date.now();
    const cooldownMs = 75000;
    const elapsed = t - (this.lastMayorBackupTime || 0);
    if (!this.lastMayorBackupTime || elapsed >= cooldownMs) return 0;
    return Math.ceil((cooldownMs - elapsed) / 1000);
  },

  triggerMayorBackup: function() {
    if (!window.isMayorOfCarlosPaz) return false;
    const now = Date.now();
    const remSec = this.getMayorBackupRemainingSec(now);
    if (remSec > 0) {
      if (window.showNotification) window.showNotification(`🚓 Refuerzos Policiales en recarga (${remSec}s)`);
      return false;
    }
    this.lastMayorBackupTime = now;
    if (!Array.isArray(this.alliedCops)) this.alliedCops = [];
    const offsets = [
      [-1, 0], [1, 0], [0, 1], [0, -1], [-1, 1], [1, 1]
    ];
    let spawned = 0;
    for (let i = 0; i < offsets.length && spawned < 2; i++) {
      const gx = Player.gridX + offsets[i][0];
      const gy = Player.gridY + offsets[i][1];
      if (!window.MapSystem || window.MapSystem.isWalkable(gx, gy)) {
        this.alliedCops.push({
          id: "ally_cop_" + now + "_" + spawned,
          gridX: gx,
          gridY: gy,
          x: gx * TILE_SIZE,
          y: gy * TILE_SIZE,
          targetX: gx * TILE_SIZE,
          targetY: gy * TILE_SIZE,
          expiresAt: now + 25000,
          createdAt: now,
          lastMoveTime: now,
          lastShootTime: now + 250 + spawned * 220,
          detourSign: spawned === 0 ? 1 : -1,
          label: spawned === 0 ? "🚓 Cabo Aliado" : "🚓 Sargento Aliado"
        });
        spawned++;
      }
    }
    if (spawned === 0) {
      this.alliedCops.push({
        id: "ally_cop_" + now + "_fallback",
        gridX: Player.gridX,
        gridY: Player.gridY,
        x: Player.x,
        y: Player.y,
        targetX: Player.x,
        targetY: Player.y,
        expiresAt: now + 25000,
        createdAt: now,
        lastMoveTime: now,
        lastShootTime: now + 200,
        detourSign: 1,
        label: "🚓 Cabo Aliado"
      });
    }
    if (window.AudioEngine) window.AudioEngine.play("ambush");
    if (window.triggerHaptic) window.triggerHaptic([20, 30, 40]);
    this.particles.push({
      x: Player.x + 16,
      y: Player.y - 22,
      text: "🚓 ¡REFUERZOS DEL INTENDENTE! (25s)",
      color: "#60a5fa",
      life: 45,
      maxLife: 45,
      type: "text"
    });
    if (window.showNotification) {
      window.showNotification("🚓 ¡Llamaste refuerzos policiales! 2 Oficiales aliados te cubren 25s (recarga 75s).");
    }
    if (window.syncGameHUD) window.syncGameHUD();
    return true;
  },

  spawnMiguelChaser: function(gx, gy) {
    const now = Date.now();
    const map = window.MapSystem && window.MapSystem.getActiveMap ? window.MapSystem.getActiveMap() : null;
    let spawnX = Number.isFinite(gx) ? gx : (map ? Math.min(map.width - 2, (Player.gridX || 7) + 4) : 11);
    let spawnY = Number.isFinite(gy) ? gy : (map ? Math.min(map.height - 2, (Player.gridY || 7) + 2) : 9);
    if (window.MapSystem && !window.MapSystem.isWalkable(spawnX, spawnY) && map) {
      for (let t = 0; t < 25; t++) {
        const tx = 2 + Math.floor(Math.random() * Math.max(1, map.width - 4));
        const ty = 2 + Math.floor(Math.random() * Math.max(1, map.height - 4));
        if (window.MapSystem.isWalkable(tx, ty)) { spawnX = tx; spawnY = ty; break; }
      }
    }
    this.miguelChaser = {
      gridX: spawnX,
      gridY: spawnY,
      x: spawnX * TILE_SIZE,
      y: spawnY * TILE_SIZE,
      targetX: spawnX * TILE_SIZE,
      targetY: spawnY * TILE_SIZE,
      speed: 2.15,
      detourSign: Math.random() < 0.5 ? 1 : -1,
      lastMoveTime: now + 220,
      lastTauntAt: now,
      expiresAt: now + 24000
    };
    if (window.showNotification) {
      window.showNotification("🧝‍♂️ ¡CUIDADO! ¡El Duende Miguel apareció y te está persiguiendo por tus Ortizas! ¡Corré!");
    }
  },

  triggerMayorCurfew: function() {
    if (!window.isMayorOfCarlosPaz) return false;
    const now = Date.now();
    if (now - (this.lastMayorCurfewTime || 0) < 18000) {
      const waitSec = Math.ceil((18000 - (now - this.lastMayorCurfewTime)) / 1000);
      if (window.showNotification) window.showNotification(`🚨 Toque de Queda en recarga (${waitSec}s)`);
      return false;
    }
    this.lastMayorCurfewTime = now;
    this.triggerScreenShake(14, 18);
    if (window.AudioEngine) window.AudioEngine.play("ambush");
    if (window.triggerHaptic) window.triggerHaptic([30, 40, 60]);
    this.particles.push({
      x: Player.x + 16,
      y: Player.y - 20,
      text: "🏛️ ¡DECRETO DE TOQUE DE QUEDA!",
      color: "#facc15",
      life: 45,
      maxLife: 45,
      type: "text"
    });
    let hitCount = 0;
    [...this.zombies].forEach((z) => {
      if (z.hp <= 0 || z.type === "enfermera_pick" || z.type === "lanza_protones_pick") return;
      const d = Math.hypot(z.x - Player.x, z.y - Player.y);
      if (d < 240) {
        hitCount++;
        const isBigBoss = z.id === "paco_boss" || z.id === "mago_esteban_boss" || z.id === "mago_esteban_p2_boss" || z.id === "abuela_dragon_boss" || z.id === "caballero_armadura_boss" || z.type === "super_boss_policia" || z.type === "productor_chanta";
        this.damageZombie(z, isBigBoss ? 48 : 85);
        z.lastMoveTime = now + 1400; // Brief stun
      }
    });
    if (window.showNotification) {
      window.showNotification(hitCount > 0 ? `🚨 ¡Decreto Municipal ejecutado! ${hitCount} enemigos frenados.` : "🚨 ¡Sirena de Intendencia activada!");
    }
    return true;
  },

  clearRespawnTimers: function() {
    if (this.pendingRespawnTimers && this.pendingRespawnTimers.length > 0) {
      this.pendingRespawnTimers.forEach(t => clearTimeout(t));
    }
    this.pendingRespawnTimers = [];
  },

  scheduleRespawn: function(fn, delayMs) {
    const id = setTimeout(() => {
      this.pendingRespawnTimers = this.pendingRespawnTimers.filter(t => t !== id);
      fn();
    }, delayMs);
    this.pendingRespawnTimers.push(id);
  },

  spawnZombieFromEdge: function(mapId, type = 'normal') {
    const edgeSpotsMap = {
      5: [[7, 1], [1, 7], [13, 7], [7, 13], [12, 13], [2, 12]],
      10: [[1, 6], [1, 7], [13, 6], [13, 7], [7, 5]],
      11: [[6, 1], [8, 1], [6, 13], [8, 13], [7, 2]],
      12: [[1, 6], [1, 7], [13, 6], [13, 7], [7, 5]]
    };
    const candidates = edgeSpotsMap[mapId] || [[2, 11], [12, 11]];
    const valid = candidates.filter(([gx, gy]) => {
      if (!MapSystem.isWalkable(gx, gy)) return false;
      const occupied = this.zombies.some(z => z.gridX === gx && z.gridY === gy);
      return !occupied;
    });
    const pool = valid.length > 0 ? valid : candidates;
    // Prefer an entrance far from Rami so zombies don't pop on top of him
    const farSpots = pool.filter(([gx, gy]) => Math.hypot(gx - Player.gridX, gy - Player.gridY) >= 5);
    const pickPool = farSpots.length > 0 ? farSpots : pool;
    const spot = pickPool[Math.floor(Math.random() * pickPool.length)];
    if (!spot) return;

    this.spawnZombie(spot[0], spot[1], type, true);
    this.particles.push({
      x: spot[0] * TILE_SIZE + 16,
      y: spot[1] * TILE_SIZE + 16,
      text: "💨",
      life: 18,
      maxLife: 18,
      type: "emoji"
    });
  },
  
  // Audios
  playAudio: function(type) {
    if (window.AudioEngine) {
      window.AudioEngine.play(type);
    }
  },

  unlockCombat: function() {
    this.isCombatUnlocked = true;
    this.hp = this.maxHp || 100;

    this.clearRespawnTimers();
    this.zombies = [];
    this.projectiles = [];
    this.particles = [];

    if (MapSystem.currentMapId === 5) {
      this.spawnZombie(4, 11);
      this.spawnZombie(10, 11);
      this.spawnZombie(7, 12);
    } else {
      this.onMapChange(MapSystem.currentMapId);
    }

    if (window.syncGameHUD) window.syncGameHUD();
    if (window.showNotification) {
      window.showNotification("¡Aprendiste a pelear! Usá 👊 o tocá zombies 👊");
    }
  },

  selectWeapon: function(idx) {
    if (!this.weapons || idx < 0 || idx >= this.weapons.length) return;
    this.activeWeaponIndex = idx;
    this.playAudio("gomera");
    if (window.syncGameHUD) window.syncGameHUD();
  },

  toggleCombat: function() {
    if (!this.isCombatUnlocked) return;
    this.isCombatEnabled = !this.isCombatEnabled;
    if (window.syncGameHUD) window.syncGameHUD();
    if (window.showNotification) {
      window.showNotification(this.isCombatEnabled ? "⚔️ Modo Pelea: ACTIVADO" : "🛡️ Modo Pelea: DESACTIVADO");
    }
  },

  attackInFacingDirection: function() {
    if (!this.isCombatUnlocked || this.isCombatEnabled === false) return false;
    if (this.isInputBlockedByUi()) return false;
    const canvas = document.getElementById("gameCanvas");
    if (!canvas || !window.Player || !window.GameEngine) return false;

    const dir = window.Player.direction || "down";
    let dx = 0;
    let dy = 0;
    if (dir === "up") dy = -1;
    else if (dir === "down") dy = 1;
    else if (dir === "left") dx = -1;
    else if (dir === "right") dx = 1;

    const viewW = GameEngine.virtualWidth || canvas.width;
    const viewH = GameEngine.virtualHeight || canvas.height;
    const offsetX = Math.floor(viewW / 2 - GameEngine.camera.x);
    const offsetY = Math.floor(viewH / 2 - GameEngine.camera.y);
    const worldX = window.Player.x + 16 + dx * TILE_SIZE * 2.5;
    const worldY = window.Player.y + 16 + dy * TILE_SIZE * 2.5;

    return this.handleCanvasTap(worldX + offsetX, worldY + offsetY);
  },

  checkWeaponPickup: function(gx, gy) {
    if (!this.groundItems) return;
    const foundIdx = this.groundItems.findIndex(item => item.gridX === gx && item.gridY === gy);
    if (foundIdx !== -1) {
      const picked = this.groundItems[foundIdx].weapon;
      this.groundItems.splice(foundIdx, 1);

      this.playAudio("sifon");

      const existingIdx = this.weapons.findIndex(w => w.id === picked.id);
      if (existingIdx !== -1) {
        if (this.weapons[existingIdx].isPermanentSpecial) {
          if (this.weaponMagazines[picked.id] && this.weaponReloadSpecs[picked.id]) {
            this.weaponMagazines[picked.id].ammo = this.weaponReloadSpecs[picked.id].maxAmmo;
            this.weaponMagazines[picked.id].reloadingUntil = 0;
          }
          if (window.showNotification) window.showNotification(`🔋 ¡Recarga instantánea para tu ${picked.name} permanente!`);
        } else {
          this.weapons[existingIdx].ammo = (this.weapons[existingIdx].ammo || 0) + picked.ammo;
          if (window.showNotification) window.showNotification(`🎒 ¡Sumaste munición para ${picked.name}! (${this.weapons[existingIdx].ammo})`);
        }
      } else {
        this.weapons.push(picked);
        this.activeWeaponIndex = this.weapons.length - 1;
        if (window.showNotification) window.showNotification(`🎁 ¡Equipaste: ${picked.name}! ${picked.desc}`);
      }

      if (window.syncGameHUD) window.syncGameHUD();
    }
  },

  onMapChange: function(mapId) {
    this.clearRespawnTimers();
    this.zombies = [];
    this.projectiles = [];
    this.particles = [];
    this.hazardZones = [];
    this.miguelChaser = null;
    this.shakeTimer = 0;
    if (mapId !== 27 && mapId !== 29) window.estebanPhase = 0;
    if (mapId !== 28) window.asambleaBattleWave = 0;
    if (mapId !== 34) {
      window.finalBossActive = false;
      window.finalBossStage = 0;
    }
    const now = Date.now();
    if (Array.isArray(this.alliedCops) && this.alliedCops.length > 0) {
      this.alliedCops = this.alliedCops
        .filter((c) => c.expiresAt > now)
        .map((c, idx) => {
          const gx = Math.max(1, Player.gridX + (idx === 0 ? -1 : 1));
          const gy = Math.max(1, Player.gridY);
          return {
            ...c,
            gridX: gx,
            gridY: gy,
            x: gx * TILE_SIZE,
            y: gy * TILE_SIZE,
            targetX: gx * TILE_SIZE,
            targetY: gy * TILE_SIZE
          };
        });
    }

    if (!this.isCombatUnlocked) {
      if (window.syncGameHUD) window.syncGameHUD();
      return;
    }

    if (this.isCombatMap(mapId)) {
      this.isCombatEnabled = true;

      if (mapId === 1 && window.pacoHasEscaped) {
        this.spawnZombie(5, 5, "paco_fight");
        if (window.showNotification) {
          window.showNotification("⚠️ ¡Paco Bichordo copó tu casa y te está esperando!");
        }
        if (window.syncGameHUD) window.syncGameHUD();
        return;
      }
      if (mapId === 5) {
        if (this.hardZombiesSpawnedInPlaza) {
          this.spawnZombie(3, 5, "super");
          this.spawnZombie(12, 10, "tank");
          this.spawnZombie(10, 5, "tank");
          this.spawnZombie(4, 11, "normal");
        } else {
          this.spawnZombie(4, 11);
          this.spawnZombie(10, 5);
        }
      } else if (mapId === 10) {
        this.spawnZombie(3, 6, "normal");
        this.spawnZombie(5, 7, "tank");
        this.spawnZombie(8, 6, "super");
        this.spawnZombie(11, 7, "normal");
        this.spawnZombie(13, 6, "tank");
      } else if (mapId === 11) {
        this.spawnZombie(7, 3, "tank");
        this.spawnZombie(6, 5, "normal");
        this.spawnZombie(8, 8, "super");
        this.spawnZombie(7, 10, "tank");
        this.spawnZombie(8, 12, "normal");
      } else if (mapId === 12) {
        this.spawnZombie(3, 6, "normal");
        this.spawnZombie(5, 7, "tank");
        this.spawnZombie(8, 6, "super");
        this.spawnZombie(11, 7, "normal");
        this.spawnZombie(13, 6, "tank");
      } else if (mapId === 20) {
        if (window.PoliceBattleEngine) {
          window.PoliceBattleEngine.start();
        }
      }
    }

    if (window.syncGameHUD) window.syncGameHUD();
  },

  lastAmbushTime: 0,
  checkAmbushTrigger: function(gx, gy) {
    if (!this.isCombatUnlocked) return;
    const mapId = MapSystem.currentMapId;
    if (mapId !== 10 && mapId !== 11 && mapId !== 12) return;

    const now = Date.now();
    if (now - this.lastAmbushTime < 4000) return;

    let triggerAmbush = false;
    if (mapId === 10 || mapId === 12) {
      if (gx === 4 || gx === 8 || gx === 11) triggerAmbush = true;
    } else if (mapId === 11) {
      if (gy === 4 || gy === 8 || gy === 11) triggerAmbush = true;
    }

    if (triggerAmbush) {
      this.lastAmbushTime = now;
      this.triggerScreenShake(12, 16);
      
      this.playAudio("ambush");

      // Spawn near the player on a walkable tile
      let spawnGx = gx;
      let spawnGy = gy;
      if (mapId === 10 || mapId === 12) {
        const candX = Math.max(1, Math.min(13, gx + (Math.random() > 0.5 ? 2 : -2)));
        if (MapSystem.isWalkable(candX, gy)) spawnGx = candX;
      } else {
        const candY = Math.max(1, Math.min(13, gy + (Math.random() > 0.5 ? 2 : -2)));
        if (MapSystem.isWalkable(gx, candY)) spawnGy = candY;
      }

      this.spawnZombie(spawnGx, spawnGy, "super", true);

      // Particle floating banner
      this.particles.push({
        x: Player.x + 16,
        y: Player.y - 14,
        text: "🚨 ¡EMBOSCADA DE INSPECTORES! 🚨",
        color: "#ef4444",
        life: 45,
        maxLife: 45,
        type: "text"
      });

      if (window.showNotification) {
        window.showNotification("⚠️ ¡Emboscada de Inspectores x la Muni! Zombie veloz invadió.");
      }
    }
  },

  spawnZombie: function(gx, gy, type = 'normal', fromEdge = false) {
    const isPaco = type === 'paco';
    const isPacoFight = type === 'paco_fight';
    const isMagoEsteban = type === 'mago_esteban';
    const isMagoEstebanP2 = type === 'mago_esteban_p2';
    const isAbuelaDragon = type === 'abuela_dragon';
    const isAsambleaMilitante = type === 'asamblea_militante';
    const isAsambleaBoss = type === 'asamblea_boss';
    const isProductor = type === 'productor_chanta';
    const isPatovica = type === 'patovica_chanta';
    const isHermanoMayor = type === 'hermano_abad_mayor';
    const isHermanaAbad = type === 'hermana_abad';
    const isHermanoMenor = type === 'hermano_abad_menor';
    const isCaballero = type === 'caballero_armadura';
    const isSombraRutina = type === 'sombra_rutina';
    const isCentinelaSillon = type === 'centinela_sillon';
    const isCuervoCucu = type === 'cuervo_cucu';
    const isEcoExcusa = type === 'eco_excusa';
    const isMotoBa = type === 'motochorro_ba';
    const isTrapitoBoss = type === 'trapito_boss';
    const isHipsterPalermo = type === 'hipster_palermo';
    const isBaristaBoss = type === 'barista_boss';
    const isCompadritoBa = type === 'compadrito_ba';
    const isGuapoBoss = type === 'guapo_boss';
    const isTank = type === 'tank';
    const isSuper = type === 'super';

    let isPacoRematch = false;
    let maxHp = 50;
    let speed = 1.8;
    let id = "zombie_" + Math.random();
    let baseScale = 1.0;

    if (type === "enfermera_pick" || type === "lanza_protones_pick") {
      maxHp = 9999;
      speed = 0;
      id = type + "_" + Math.random();
    } else if (isPaco || isPacoFight) {
      const fightNum = window.pacoFightCount || (window.isPacoBeaten ? 2 : 1);
      isPacoRematch = fightNum >= 2;
      maxHp = isPacoRematch ? 840 : 450;
      speed = isPacoRematch ? 3.2 : 2.5;
      id = "paco_boss";
    } else if (isMagoEsteban) {
      maxHp = 620;
      speed = 2.4;
      id = "mago_esteban_boss";
      baseScale = 1.25;
    } else if (isMagoEstebanP2) {
      maxHp = 980;
      speed = 2.85;
      id = "mago_esteban_p2_boss";
      baseScale = 1.48;
    } else if (isHermanoMayor) {
      maxHp = 155;
      speed = 1.9;
      id = "hermano_abad_mayor_" + Math.random();
      baseScale = 0.92;
    } else if (isHermanaAbad) {
      maxHp = 115;
      speed = 2.45;
      id = "hermana_abad_" + Math.random();
      baseScale = 0.86;
    } else if (isHermanoMenor) {
      maxHp = 75;
      speed = 3.1;
      id = "hermano_abad_menor_" + Math.random();
      baseScale = 0.72;
    } else if (isProductor) {
      maxHp = 440;
      speed = 2.35;
      id = "productor_chanta_boss";
      baseScale = 1.22;
    } else if (isPatovica) {
      maxHp = 260;
      speed = 1.95;
      id = "patovica_chanta_" + Math.random();
      baseScale = 1.28;
    } else if (isCaballero) {
      maxHp = 1850;
      speed = 2.95;
      id = "caballero_armadura_boss";
      baseScale = 1.68;
    } else if (isSombraRutina) {
      maxHp = 140;
      speed = 2.55;
      id = "sombra_rutina_" + Math.random();
      baseScale = 1.0;
    } else if (isCentinelaSillon) {
      maxHp = 240;
      speed = 1.65;
      id = "centinela_sillon_" + Math.random();
      baseScale = 1.2;
    } else if (isCuervoCucu) {
      maxHp = 110;
      speed = 3.15;
      id = "cuervo_cucu_" + Math.random();
      baseScale = 0.9;
    } else if (isEcoExcusa) {
      maxHp = 165;
      speed = 2.35;
      id = "eco_excusa_" + Math.random();
      baseScale = 1.05;
    } else if (isAbuelaDragon) {
      maxHp = 950;
      speed = 2.6;
      id = "abuela_dragon_boss";
      baseScale = 1.85;
    } else if (isAsambleaBoss) {
      maxHp = 640;
      speed = 2.35;
      id = "asamblea_boss";
      baseScale = 1.38;
    } else if (isAsambleaMilitante) {
      maxHp = 165;
      speed = 2.1;
      id = "asamblea_militante_" + Math.random();
      baseScale = 1.08;
    } else if (isMotoBa) {
      maxHp = 155;
      speed = 2.85;
      id = "motochorro_ba_" + Math.random();
      baseScale = 1.05;
    } else if (isTrapitoBoss) {
      maxHp = 520;
      speed = 2.4;
      id = "trapito_boss";
      baseScale = 1.32;
    } else if (isHipsterPalermo) {
      maxHp = 145;
      speed = 2.35;
      id = "hipster_palermo_" + Math.random();
      baseScale = 1.0;
    } else if (isBaristaBoss) {
      maxHp = 540;
      speed = 2.3;
      id = "barista_boss";
      baseScale = 1.32;
    } else if (isCompadritoBa) {
      maxHp = 175;
      speed = 2.55;
      id = "compadrito_ba_" + Math.random();
      baseScale = 1.08;
    } else if (isGuapoBoss) {
      maxHp = 600;
      speed = 2.6;
      id = "guapo_boss";
      baseScale = 1.36;
    } else if (isSuper) {
      maxHp = 250;
      speed = 2.4;
    } else if (isTank) {
      maxHp = 120;
      speed = 1.0;
    }

    this.zombies.push({
      id: id,
      type: type,
      gridX: gx,
      gridY: gy,
      x: gx * TILE_SIZE,
      y: gy * TILE_SIZE,
      targetX: gx * TILE_SIZE,
      targetY: gy * TILE_SIZE,
      hp: maxHp,
      maxHp: maxHp,
      scale: baseScale,
      targetScale: baseScale,
      isEnraged: false,
      isRematch: isPacoRematch,
      phaseMode: "normal",
      damageMultiplier: 1.0,
      spawnedAt: Date.now(),
      lastShootTime: Date.now(),
      lastSpecialTime: Date.now() + 1800,
      lastSummonTime: Date.now() + 2600,
      spawnAlpha: fromEdge ? 0.05 : 1.0,
      stepSeed: Math.random() * Math.PI * 2,
      isMoving: false,
      speed: speed,
      lastMoveTime: Date.now() + Math.random() * 500
    });
  },

  nextWeapon: function() {
    this.activeWeaponIndex = (this.activeWeaponIndex + 1) % this.weapons.length;
    this.playAudio("gomera");
    if (window.syncGameHUD) window.syncGameHUD();
  },

  updateHpBar: function() {
    if (window.syncGameHUD) {
      window.syncGameHUD();
    }
  },

  handlePlayerDeath: function() {
    if (MapSystem.currentMapId === 20) {
      window.restartPoliceBattle();
      return;
    }

    const wasFightingPaco = this.zombies.some(z => z.id === "paco_boss");
    const wasFightingMago = this.zombies.some(z => z.id === "mago_esteban_boss" || z.id === "mago_esteban_p2_boss") || MapSystem.currentMapId === 29;
    const wasFightingDragon = this.zombies.some(z => z.id === "abuela_dragon_boss");
    const wasFightingProducer = this.zombies.some(z => z.type === "productor_chanta" || z.type === "patovica_chanta");
    const wasFightingFinalBoss = this.zombies.some(z => z.id === "caballero_armadura_boss") || MapSystem.currentMapId === 34;
    const wasFightingAsamblea = this.zombies.some(
      z => z.type === "asamblea_militante" || z.type === "asamblea_boss"
    );
    const baFightTypes = ["motochorro_ba", "trapito_boss", "hipster_palermo", "barista_boss", "compadrito_ba", "guapo_boss"];
    const wasFightingBaStreet = this.zombies.some(z => baFightTypes.includes(z.type));
    const prevBaZone = window.activeBaFightZone;

    // Clear active bosses, minions, projectiles & ground hazards cleanly on defeat
    this.zombies = [];
    this.projectiles = [];
    this.hazardZones = [];
    window.estebanPhase = 0;
    window.asambleaBattleWave = 0;
    window.activeBaFightZone = null;
    window.finalBossActive = false;
    window.finalBossStage = 0;
    window.finalBossWeaponDropped = false;

    // Immediately restore Mago Esteban to his starting altar on the Uritorco summit (Map 27)
    if (wasFightingMago && !window.magoEstebanDefeated && window.MapSystem && window.MapSystem.map27) {
      if (!window.MapSystem.map27.npcs.some(n => n.id === "mago_esteban_npc")) {
        window.MapSystem.map27.npcs.push({
          id: "mago_esteban_npc",
          sprite: "mago_esteban",
          x: 7,
          y: 3,
          dialogue: "mago_esteban_intro",
          name: "El Mago Esteban",
          badgeText: "🧙‍♂️ Mago Jefe"
        });
      }
    }

    // Restore Patio Olmos Asamblea NPCs cleanly on defeat
    if (wasFightingAsamblea && window.ExpansionSystem && window.ExpansionSystem.restoreAsambleaNpcsOnDefeat) {
      window.ExpansionSystem.restoreAsambleaNpcsOnDefeat();
    }

    this.hp = this.maxHp || 100;
    this.updateHpBar();
    this.playAudio("kill");

    // If defeated by Final Boss, return directly to Casa Rosada (Map 26) to retry immediately!
    if (wasFightingFinalBoss) {
      TransitionSystem.trigger(26, 7, 9, () => {
        if (window.showNotification) {
          window.showNotification("⚔️ El Caballero te frenó... ¡Recuperá el aire y volvé a hablar con Milei para la revancha final!");
        }
      });
      return;
    }

    // If defeated by Mago Esteban (Phase 1 or Phase 2), return cleanly to Uritorco entrance (Map 27)
    if (wasFightingMago) {
      TransitionSystem.trigger(27, 7, 12, () => {
        if (window.showNotification) {
          window.showNotification("🧙‍♂️ El Mago Esteban te bajó con su melódica. ¡Recuperaste HP y te espera arriba en la cima!");
        }
      });
      return;
    }

    // Restore Buenos Aires street fight NPCs cleanly on defeat
    if (wasFightingBaStreet && window.ExpansionSystem && window.ExpansionSystem.restoreBaFightNpcs) {
      window.ExpansionSystem.restoreBaFightNpcs(prevBaZone);
      const retryMap = prevBaZone === "palermo" ? 31 : prevBaZone === "caminito" ? 32 : 30;
      const retryX = 7;
      const retryY = prevBaZone === "caminito" ? 3 : 11;
      TransitionSystem.trigger(retryMap, retryX, retryY, () => {
        if (window.showNotification) {
          window.showNotification("🥊 Te bajaron en Buenos Aires... ¡Recuperaste HP al 100%, volvé cuando quieras la revancha!");
        }
      });
      return;
    }

    // If defeated in Patio Olmos Asamblea, return cleanly to La Cañada (Map 24) right next door
    if (wasFightingAsamblea) {
      TransitionSystem.trigger(24, 12, 7, () => {
        if (window.showNotification) {
          window.showNotification("📢 La Asamblea te tapó a fotocopias. ¡Volvé a cruzar al Este para liquidarlos!");
        }
      });
      return;
    }

    // If defeated by Producer in Buen Pastor, return to Map 23 to retry immediately!
    if (wasFightingProducer) {
      TransitionSystem.trigger(23, 5, 7, () => {
        if (window.ExpansionSystem && window.MapSystem.map23) {
          window.ExpansionSystem.syncDynamicNpcsForMap(23, window.MapSystem.map23);
        }
        if (window.showNotification) {
          window.showNotification("🥊 Te bajó el patovica del productor. ¡Volvé a encararlos en Buen Pastor!");
        }
      });
      return;
    }
    
    // Deduct quite a few Ortizas!
    let lostOrtizas = 0;
    if (window.QuestSystem) {
      if (wasFightingPaco) {
        lostOrtizas = Math.min(36, window.QuestSystem.ortizasCollected);
      } else {
        lostOrtizas = Math.min(20, window.QuestSystem.ortizasCollected);
      }
      window.QuestSystem.ortizasCollected -= lostOrtizas;
      if (window.QuestSystem.ortizasCollected < 0) window.QuestSystem.ortizasCollected = 0;
      if (window.updateQuestHUD) window.updateQuestHUD();
    }
    
    // Warp player to Map 2 (In front of bedroom house)
    TransitionSystem.trigger(2, 7, 8, () => {
      if (wasFightingPaco) {
        if (!window.pacoHasEscaped) {
          if (window.MapSystem && window.MapSystem.map2 && !window.MapSystem.map2.npcs.some(n=>n.id==="paco")) {
              // Restore paco to map 2
              window.MapSystem.map2.npcs.push({ id: "paco", sprite: "paco", x: 8, y: 11, dialogue: "paco_duelo_ego_start", name: "Paco Bichordo" });
          }
        }
        if (window.DialogueEngine) {
            window.DialogueEngine.start("paco_after_fight_loss");
        }
      } else if (wasFightingMago) {
        if (window.showNotification) {
          window.showNotification("🧙‍♂️ ¡El Mago Esteban te bajó de un acorde! Volvió a su altar en la cima del Uritorco esperándote para la revancha.");
        }
      } else if (wasFightingDragon) {
        if (window.showNotification) {
          window.showNotification("🐉 ¡La Abuela Dragón te chamuscó! Recuperate, mejorá tus armas y volvé a enfrentarla.");
        }
      } else {
        if (window.showNotification) {
          if (lostOrtizas > 0) {
            window.showNotification(`👵 La nona te rescató desmayado con té de peperina. ¡Perdiste ${lostOrtizas} Ortizas de los bolsillos! 😭`);
          } else {
            window.showNotification("👵 La nona te rescató desmayado con un té de peperina bien carlospacense.");
          }
        }
      }
    });
  },

  triggerScreenShake: function(amount, durationFrames) {
    if (
      (window.CP_MOBILE_SETTINGS && window.CP_MOBILE_SETTINGS.screenShake === false) ||
      window.isMenuOpen ||
      window.isPhoneActive ||
      window.isShopping ||
      (window.DialogueEngine && window.DialogueEngine.active) ||
      (window.TransitionSystem && window.TransitionSystem.active)
    ) {
      return;
    }
    this.shakeTimer = durationFrames;
    this.shakeAmount = amount;
  },

  weaponReloadSpecs: {
    "puños": { maxAmmo: 0, reloadMs: 0, label: "", kbCd: 0 },
    gomera: { maxAmmo: 6, reloadMs: 1250, label: "Recargando...", kbCd: 0 },
    sifon: { maxAmmo: 4, reloadMs: 2400, label: "Cargando presión...", kbCd: 500 },
    reposera: { maxAmmo: 3, reloadMs: 1500, label: "Tomando aire...", kbCd: 350 }
  },
  weaponMagazines: {},
  _lastReloadWarnAt: 0,

  getWeaponReloadInfo: function(weaponId, now) {
    const t = now || Date.now();
    const spec = this.weaponReloadSpecs[weaponId];
    if (!spec || spec.maxAmmo <= 0) {
      return { isReloading: false, progress: 1, ammo: 0, maxAmmo: 0, label: "" };
    }
    if (!this.weaponMagazines[weaponId]) {
      this.weaponMagazines[weaponId] = { ammo: spec.maxAmmo, reloadStartedAt: 0, reloadingUntil: 0 };
    }
    const mag = this.weaponMagazines[weaponId];
    if (mag.reloadingUntil > 0 && t >= mag.reloadingUntil) {
      mag.ammo = spec.maxAmmo;
      mag.reloadStartedAt = 0;
      mag.reloadingUntil = 0;
      mag._justFinished = true;
    }
    if (mag.reloadingUntil > t) {
      const remaining = mag.reloadingUntil - t;
      const total = Math.max(1, mag.reloadingUntil - mag.reloadStartedAt);
      return {
        isReloading: true,
        progress: Math.max(0, Math.min(1, 1 - remaining / total)),
        ammo: 0,
        maxAmmo: spec.maxAmmo,
        label: spec.label
      };
    }
    return {
      isReloading: false,
      progress: 1,
      ammo: mag.ammo,
      maxAmmo: spec.maxAmmo,
      label: ""
    };
  },

  consumeWeaponCharge: function(weaponId, now) {
    const t = now || Date.now();
    const spec = this.weaponReloadSpecs[weaponId];
    if (!spec || spec.maxAmmo <= 0) {
      return { allowed: true, startedReload: false, isReloading: false, label: "" };
    }
    const info = this.getWeaponReloadInfo(weaponId, t);
    const mag = this.weaponMagazines[weaponId];
    if (info.isReloading) {
      return { allowed: false, startedReload: false, isReloading: true, label: spec.label };
    }
    mag.ammo = Math.max(0, mag.ammo - 1);
    if (mag.ammo === 0) {
      mag.reloadStartedAt = t;
      mag.reloadingUntil = t + spec.reloadMs;
      return { allowed: true, startedReload: true, isReloading: true, label: spec.label };
    }
    return { allowed: true, startedReload: false, isReloading: false, label: "" };
  },

  handleCanvasTap: function(clickX, clickY) {
    if (!this.isCombatUnlocked) return false;
    if (this.isCombatEnabled === false) return false;
    if (this.isInputBlockedByUi()) return false;

    // Translate click X/Y to world coordinates
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return false;

    const viewW = (window.GameEngine && GameEngine.virtualWidth) || canvas.width;
    const viewH = (window.GameEngine && GameEngine.virtualHeight) || canvas.height;
    const offsetX = Math.floor(viewW / 2 - GameEngine.camera.x);
    const offsetY = Math.floor(viewH / 2 - GameEngine.camera.y);

    const worldX = clickX - offsetX;
    const worldY = clickY - offsetY;

    const targetGridX = Math.floor(worldX / TILE_SIZE);
    const targetGridY = Math.floor(worldY / TILE_SIZE);

    const active = this.weapons[this.activeWeaponIndex];
    const now = Date.now();
    if (now - this.lastAttackTime < active.cd) {
      return true; // Click captured (prevent walking/interaction on cooldown)
    }

    // Enforce magazine / charge reload window for non-disposable rechargeable weapons
    if (active.ammo === undefined) {
      const charge = this.consumeWeaponCharge(active.id, now);
      if (!charge.allowed) {
        if (now - this._lastReloadWarnAt > 550) {
          this._lastReloadWarnAt = now;
          this.particles.push({
            x: Player.x + 16,
            y: Player.y - 14,
            text: `⏳ ${charge.label}`,
            color: "#38bdf8",
            life: 24,
            maxLife: 24,
            type: "text"
          });
        }
        return true;
      }
      if (charge.startedReload) {
        this.particles.push({
          x: Player.x + 16,
          y: Player.y - 16,
          text: active.id === "sifon" ? "🫧 ¡Sin presión! Cargando..." : `⏳ ${charge.label}`,
          color: "#38bdf8",
          life: 32,
          maxLife: 32,
          type: "text"
        });
      }
      if (window.syncGameHUD) window.syncGameHUD();
    }

    this.lastAttackTime = now;

    // Execute attack logic
    if (active.id === "puños") {
      this.playAudio("punch");
      // Find adjacent zombie or clicked cell zombie
      let hit = false;
      this.zombies.forEach((z) => {
        if (!z.hp) return;
        const dx = Math.abs(Player.gridX - z.gridX);
        const dy = Math.abs(Player.gridY - z.gridY);
        // within range and clicked cell matches z's grid or z is physically adjacent
        if (dx <= 1 && dy <= 1 && ((z.gridX === targetGridX && z.gridY === targetGridY) || dx + dy <= 2)) {
          this.damageZombie(z, active.damage);
          hit = true;
        }
      });
      
      // Swing visual trail
      this.particles.push({
        x: Player.x + 16,
        y: Player.y + 16,
        text: "💥",
        life: 10,
        maxLife: 10,
        type: "emoji"
      });
    } 
    else if (active.id === "gomera") {
      this.playAudio("gomera");
      // Bullet vector
      const px = Player.x + 16;
      const py = Player.y + 16;
      const angle = Math.atan2(worldY - py, worldX - px);
      this.projectiles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * 7,
        vy: Math.sin(angle) * 7,
        damage: active.damage,
        type: "gomera",
        life: 50
      });
    } 
    else if (active.id === "sifon") {
      this.playAudio("sifon");
      // 3 water jets spray
      const px = Player.x + 16;
      const py = Player.y + 16;
      const angle = Math.atan2(worldY - py, worldX - px);
      for (let i = -1; i <= 1; i++) {
        const ad = angle + i * 0.15;
        this.projectiles.push({
          x: px,
          y: py,
          vx: Math.cos(ad) * 5.5,
          vy: Math.sin(ad) * 5.5,
          damage: active.damage,
          type: "sifon",
          life: 30
        });
      }
    } 
    else if (active.id === "reposera") {
      this.playAudio("reposera");
      this.reposeraSweepAnimTimer = 12; // Draw concentric grey bounds
      this.triggerScreenShake(7, 10);

      // Hit all surrounding targets
      this.zombies.forEach((z) => {
        const dx = Math.abs(Player.gridX - z.gridX);
        const dy = Math.abs(Player.gridY - z.gridY);
        if (dx <= 1 && dy <= 1) {
          this.damageZombie(z, active.damage);
        }
      });
      
      // Draw splash text on player
      this.particles.push({
        x: Player.x + 16,
        y: Player.y - 12,
        text: "¡REVOLEO! 🪑",
        color: "#94a3b8",
        life: 20,
        maxLife: 20,
        type: "text"
      });
    }
    else if (active.id === "metralleta") {
      this.playAudio("sifon");
      const px = Player.x + 16;
      const py = Player.y + 16;
      const angle = Math.atan2(worldY - py, worldX - px);
      this.projectiles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * 11,
        vy: Math.sin(angle) * 11,
        damage: active.damage,
        type: "metralleta_bullet",
        life: 45
      });
    }
    else if (active.id === "bazooka") {
      this.playAudio("gomera");
      const px = Player.x + 16;
      const py = Player.y + 16;
      const angle = Math.atan2(worldY - py, worldX - px);
      this.projectiles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * 6.5,
        vy: Math.sin(angle) * 6.5,
        damage: active.damage,
        type: "bazooka_bullet",
        life: 55
      });
    }
    else if (active.id === "lanza_protones") {
      this.playAudio("crash");
      this.triggerScreenShake(7, 8);
      const px = Player.x + 16;
      const py = Player.y + 16;
      const angle = Math.atan2(worldY - py, worldX - px);
      [-0.12, 0, 0.12].forEach((spread) => {
        this.projectiles.push({
          x: px,
          y: py,
          vx: Math.cos(angle + spread) * 12.5,
          vy: Math.sin(angle + spread) * 12.5,
          damage: active.damage,
          type: "proton_lance",
          pierce: true,
          hitIds: {},
          life: 48
        });
      });
    }
    else if (active.id === "motosierra") {
      this.playAudio("reposera");
      this.reposeraSweepAnimTimer = 8;
      this.triggerScreenShake(8, 12);
      this.zombies.forEach((z) => {
        const dx = Math.abs(Player.gridX - z.gridX);
        const dy = Math.abs(Player.gridY - z.gridY);
        if (dx <= 1 && dy <= 1) {
          this.damageZombie(z, active.damage);
          for (let i = 0; i < 4; i++) {
            this.particles.push({
               x: z.x + 16, y: z.y + 16,
               vx: (Math.random() - 0.5) * 6,
               vy: (Math.random() - 0.5) * 6,
               color: "#f59e0b", life: 12, maxLife: 12, type: "spark"
            });
          }
        }
      });
      this.particles.push({
        x: Player.x + 16, y: Player.y - 12, text: "¡SIERRA SERRANA! 🪚", color: "#f59e0b", life: 16, maxLife: 16, type: "text"
      });
    }

    // Handle disposable sub-weapon ammo count reduction
    if (active.ammo !== undefined) {
      active.ammo--;
      if (active.ammo <= 0) {
        if (window.showNotification) window.showNotification(`⚠️ Se agotó el arma descartable: ${active.name}`);
        this.weapons = this.weapons.filter(w => w.id !== active.id);
        this.activeWeaponIndex = 0;
      }
      if (window.syncGameHUD) window.syncGameHUD();
    }

    return true; // capture tap event
  },

  damageZombie: function(z, dmg) {
    if (z.hp <= 0 || z.type === "enfermera_pick" || z.type === "lanza_protones_pick") return;
    let finalDmg = dmg;
    if (window.isMayorOfCarlosPaz) {
      finalDmg = Math.round(finalDmg * 1.25); // +25% Decreto de Fuerza del Intendente
    }
    // VIP Reputation "Facha Mortal" Critical Hit perk!
    let isVipFachaCrit = false;
    const vipStats = typeof window.getVipReputationStats === "function" ? window.getVipReputationStats() : null;
    if (vipStats && vipStats.critChance > 0 && Math.random() < vipStats.critChance) {
      isVipFachaCrit = true;
      finalDmg = Math.round(finalDmg * 1.5);
    }
    if (z.damageMultiplier && z.damageMultiplier !== 1.0) {
      finalDmg = Math.max(2, Math.round(finalDmg * z.damageMultiplier));
    }
    z.hp -= finalDmg;
    this.triggerScreenShake(isVipFachaCrit ? 5 : 3, isVipFachaCrit ? 6 : 4);
    
    // Float damage number particle
    const isReduced = z.damageMultiplier && z.damageMultiplier < 1;
    const isCritVuln = z.damageMultiplier && z.damageMultiplier > 1.05;
    this.particles.push({
      x: z.x + 16 + (Math.random() - 0.5) * 8,
      y: z.y - 5,
      text: isReduced
        ? `🛡️ -${finalDmg}`
        : isVipFachaCrit
        ? `💘✨ -${finalDmg} FACHA CRIT!`
        : isCritVuln
        ? `💥 -${finalDmg} CRÍTICO!`
        : "-" + finalDmg + " HP",
      color: isReduced ? "#38bdf8" : isVipFachaCrit ? "#f472b6" : isCritVuln ? "#fde047" : "#facc15",
      life: 26,
      maxLife: 26,
      type: "text"
    });

    if (z.hp <= 0) {
      z.hp = 0;
      this.playAudio("kill");
      
      // Spawn star burst effect
      for(let i=0; i<8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        this.particles.push({
          x: z.x + 16,
          y: z.y + 16,
          vx: Math.cos(angle) * 3,
          vy: Math.sin(angle) * 3,
          text: "✨",
          life: 15,
          maxLife: 15,
          type: "spark"
        });
      }
      
      const isSpecialBoss =
        z.id === "paco_boss" ||
        z.type === "paco_fight" ||
        z.id === "mago_esteban_boss" ||
        z.id === "mago_esteban_p2_boss" ||
        z.id === "abuela_dragon_boss" ||
        z.id === "caballero_armadura_boss" ||
        z.type === "asamblea_militante" ||
        z.type === "asamblea_boss" ||
        z.type === "productor_chanta" ||
        z.type === "patovica_chanta" ||
        z.type === "hermano_abad_mayor" ||
        z.type === "hermana_abad" ||
        z.type === "hermano_abad_menor" ||
        z.type === "sombra_rutina" ||
        z.type === "centinela_sillon" ||
        z.type === "cuervo_cucu" ||
        z.type === "eco_excusa" ||
        z.type === "motochorro_ba" ||
        z.type === "trapito_boss" ||
        z.type === "hipster_palermo" ||
        z.type === "barista_boss" ||
        z.type === "compadrito_ba" ||
        z.type === "guapo_boss";

      // Earn Ortizas on Zombie Defeat!
      if (window.QuestSystem && !z.type.includes("policia") && !isSpecialBoss) {
        const reward = Math.floor(Math.random() * 3) + 2;
        window.QuestSystem.addOrtizas(reward, true);
        if (window.showNotification) {
          window.showNotification(`¡Zombie derrotado! +${reward} Ortizas 💰`);
        }
      }
      
      if (MapSystem.currentMapId === 5 && !z.type.includes("policia")) {
        this.tutorialZombiesKilled = (this.tutorialZombiesKilled || 0) + 1;
        if (window.npcFavors && window.npcFavors.favor_nico_plaza === "accepted") {
          window.nicoPlazaKillsProgress = (window.nicoPlazaKillsProgress || 0) + 1;
          if (window.nicoPlazaKillsProgress === 3 && window.showNotification) {
            window.showNotification("💻 ¡Limpiaste los 3 zombies de la Plaza para Nico! Pasá por su casa a cobrar.");
          }
        }
        if (this.tutorialZombiesKilled >= 3 && !this.hardZombiesSpawnedInPlaza) {
          this.hardZombiesSpawnedInPlaza = true;
          if (window.showNotification) {
            window.showNotification("💀 ¡Se acercan inspectores pesados por las esquinas de la plaza!");
          }
          const reinforcements = ["super", "tank", "super"];
          reinforcements.forEach((rType, idx) => {
            this.scheduleRespawn(() => {
              if (MapSystem.currentMapId === 5) {
                this.spawnZombieFromEdge(5, rType);
              }
            }, 1500 + idx * 2200);
          });
        }
      }

      const killedType = z.type;
      const killedMapId = MapSystem.currentMapId;

      // Remove zombie from array
      this.zombies = this.zombies.filter(x => x.id !== z.id);

      const isPoliceWaveFoe = !!(
        window.PoliceBattleEngine &&
        typeof window.PoliceBattleEngine.isHostileWaveUnit === "function" &&
        window.PoliceBattleEngine.isHostileWaveUnit({ type: killedType })
      );

      // Handle Police Battle completion for ALL wave archetypes
      if (isPoliceWaveFoe && window.PoliceBattleEngine) {
        window.PoliceBattleEngine.onEnemyKilled();
      }

      // Handle Shady Producer Boss Fight (Map 23)
      if (killedType === "productor_chanta" || killedType === "patovica_chanta") {
        if (window.ExpansionSystem && window.ExpansionSystem.onProducerEnemyKilled) {
          window.ExpansionSystem.onProducerEnemyKilled();
        }
        return;
      }

      // Handle Patio Olmos Asamblea 3-Wave Battle progression
      if (killedType === "asamblea_militante" || killedType === "asamblea_boss") {
        if (window.ExpansionSystem && window.ExpansionSystem.onAsambleaEnemyKilled) {
          window.ExpansionSystem.onAsambleaEnemyKilled();
        }
        return;
      }

      // Handle Buenos Aires Street Fights (Obelisco, Palermo, Caminito)
      if (
        killedType === "motochorro_ba" ||
        killedType === "trapito_boss" ||
        killedType === "hipster_palermo" ||
        killedType === "barista_boss" ||
        killedType === "compadrito_ba" ||
        killedType === "guapo_boss"
      ) {
        if (window.ExpansionSystem && window.ExpansionSystem.onBaStreetEnemyKilled) {
          window.ExpansionSystem.onBaStreetEnemyKilled();
        }
        return;
      }

      // Handle Paco Boss completion
      if (z.id === "paco_boss") {
          this.hazardZones = [];
          window.BossSystem.hide();
          window.DialogueEngine.start(z.isRematch ? "paco_rematch_win" : "paco_after_fight_win");
          return;
      }

      // Handle Mago Esteban Phase 1 -> transitions to Giant Arena Phase 2!
      if (z.id === "mago_esteban_boss") {
          this.hazardZones = [];
          if (window.ExpansionSystem && window.ExpansionSystem.onMagoEstebanPhase1Defeated) {
            window.ExpansionSystem.onMagoEstebanPhase1Defeated();
          }
          return;
      }

      // Handle Mago Esteban Phase 2 completion
      if (z.id === "mago_esteban_p2_boss") {
          this.hazardZones = [];
          if (window.ExpansionSystem && window.ExpansionSystem.onMagoEstebanDefeated) {
            window.ExpansionSystem.onMagoEstebanDefeated();
          }
          return;
      }

      // Handle Grand Finale Armored Knight (Shadow Rami) defeat -> Unmasking & Speech!
      if (z.id === "caballero_armadura_boss") {
          this.hazardZones = [];
          if (window.ExpansionSystem && window.ExpansionSystem.onFinalBossDefeated) {
            window.ExpansionSystem.onFinalBossDefeated();
          }
          return;
      }

      // Handle Abuela Dragón Boss completion
      if (z.id === "abuela_dragon_boss") {
          this.hazardZones = [];
          if (window.ExpansionSystem && window.ExpansionSystem.onAbuelaDragonDefeated) {
            window.ExpansionSystem.onAbuelaDragonDefeated();
          }
          return;
      }

      // Natural edge-entry respawn with calm cooldown & population cap
      if (!isPoliceWaveFoe && !killedType.includes("policia") && !killedType.includes("paco") && !isSpecialBoss) {
        const respawnDelay = 14000 + Math.floor(Math.random() * 4000);
        this.scheduleRespawn(() => {
          if (MapSystem.currentMapId !== killedMapId) return;
          if (!this.isCombatMap(killedMapId)) return;
          const cap = killedMapId === 5 ? 4 : 5;
          const activeNormal = this.zombies.filter(e => !e.type.includes("policia") && e.id !== "paco_boss").length;
          if (activeNormal < cap) {
            this.spawnZombieFromEdge(killedMapId, "normal");
          }
        }, respawnDelay);
      }
    } else {
      this.playAudio("punch");
    }
  },
 
  update: function() {
    const now = Date.now();

    // Always update Duende Miguel chaser even if combat isn't unlocked yet!
    if (this.miguelChaser) {
      const m = this.miguelChaser;
      if (now >= m.expiresAt) {
        this.miguelChaser = null;
        if (window.showNotification) window.showNotification("🧝‍♂️ ¡El Duende Miguel se escabulló por un callejón! Zafaste esta vez.");
      } else {
        const mdx = m.targetX - m.x;
        const mdy = m.targetY - m.y;
        if (Math.abs(mdx) > 2 || Math.abs(mdy) > 2) {
          m.x += Math.sign(mdx) * Math.min(Math.abs(mdx), m.speed);
          m.y += Math.sign(mdy) * Math.min(Math.abs(mdy), m.speed);
        } else {
          m.x = m.targetX;
          m.y = m.targetY;
        }
        if (now - m.lastMoveTime > 260) {
          m.lastMoveTime = now;
          const step = this.computeSmartStep(m.gridX, m.gridY, Player.gridX, Player.gridY, m.detourSign, false);
          m.detourSign = step.detourSign;
          m.gridX = step.gx;
          m.gridY = step.gy;
          m.targetX = step.gx * TILE_SIZE;
          m.targetY = step.gy * TILE_SIZE;
        }
        if (now - (m.lastTauntAt || 0) > 2400) {
          m.lastTauntAt = now;
          this.particles.push({
            x: m.x + 16,
            y: m.y - 12,
            text: "¡Jijiji! 💰",
            color: "#4ade80",
            life: 24,
            maxLife: 24,
            type: "text"
          });
        }
        if (Math.hypot((Player.x + 16) - (m.x + 16), (Player.y + 16) - (m.y + 16)) < 24) {
          this.miguelChaser = null;
          window._miguelEncounteredOnce = true;
          window._miguelNextSpawnAt = now + 75000;
          if (typeof window.startMiguelHeist === "function") {
            window.startMiguelHeist();
          }
          return;
        }
      }
    }

    if (!this.isCombatUnlocked) {
      // Still animate particles if Miguel dropped any
      if (this.particles.length > 0) {
        this.particles.forEach((p) => { p.life--; });
        this.particles = this.particles.filter((p) => p.life > 0);
      }
      return;
    }

    if (this.shakeTimer > 0) this.shakeTimer--;
    if (this.reposeraSweepAnimTimer > 0) this.reposeraSweepAnimTimer--;

    // Update Mayor's Allied Police Backup (25s duration, follows Rami and shoots nearby hostiles!)
    if (Array.isArray(this.alliedCops) && this.alliedCops.length > 0) {
      this.alliedCops = this.alliedCops.filter((ally) => ally.expiresAt > now);
      this.alliedCops.forEach((ally, idx) => {
        const adx = ally.targetX - ally.x;
        const ady = ally.targetY - ally.y;
        if (Math.abs(adx) > 2 || Math.abs(ady) > 2) {
          ally.x += Math.sign(adx) * Math.min(Math.abs(adx), 2.5);
          ally.y += Math.sign(ady) * Math.min(Math.abs(ady), 2.5);
        } else {
          ally.x = ally.targetX;
          ally.y = ally.targetY;
        }

        // Find nearest hostile enemy
        let nearest = null;
        let bestDist = Infinity;
        this.zombies.forEach((z) => {
          if (z.hp <= 0 || z.type === "enfermera_pick" || z.type === "lanza_protones_pick") return;
          const d = Math.hypot(z.x - ally.x, z.y - ally.y);
          if (d < bestDist) {
            bestDist = d;
            nearest = z;
          }
        });

        if (now - ally.lastMoveTime > 360) {
          ally.lastMoveTime = now;
          const goalGx = nearest && bestDist < 260 ? nearest.gridX : Player.gridX + (idx === 0 ? -1 : 1);
          const goalGy = nearest && bestDist < 260 ? nearest.gridY : Player.gridY + 1;
          const distToGoal = Math.abs(goalGx - ally.gridX) + Math.abs(goalGy - ally.gridY);
          if (distToGoal > (nearest ? 2 : 1)) {
            const step = this.computeSmartStep(ally.gridX, ally.gridY, goalGx, goalGy, ally.detourSign, false);
            ally.detourSign = step.detourSign;
            ally.gridX = step.gx;
            ally.gridY = step.gy;
            ally.targetX = step.gx * TILE_SIZE;
            ally.targetY = step.gy * TILE_SIZE;
          }
        }

        if (nearest && bestDist < 240 && now - ally.lastShootTime > 720) {
          ally.lastShootTime = now;
          const ax = ally.x + 16;
          const ay = ally.y + 16;
          const ang = Math.atan2((nearest.y + 16) - ay, (nearest.x + 16) - ax);
          this.projectiles.push({
            x: ax,
            y: ay,
            vx: Math.cos(ang) * 8.5,
            vy: Math.sin(ang) * 8.5,
            damage: 24,
            type: "ally_bullet",
            life: 45
          });
          this.playAudio("gomera");
        }
      });
    }

    // Handle Toxic Tear-Gas Clouds in Police Battle (larger clouds, crisp 550ms damage tick)
    if (MapSystem.currentMapId === 20 && window.PoliceBattleEngine && window.PoliceBattleEngine.lavaTiles) {
      const pGridX = Player.gridX;
      const pGridY = Player.gridY;
      for (let gas of window.PoliceBattleEngine.lavaTiles) {
        const d = Math.hypot(pGridX - gas.x, pGridY - gas.y);
        if (d < gas.r && now - (gas.lastDamageAt || 0) > 550) {
          gas.lastDamageAt = now;
          this.hp -= 4;
          this.updateHpBar();
          this.particles.push({
            x: Player.x + 16,
            y: Player.y - 12,
            text: "☣️ -4 HP (Gas)",
            color: "#a3e635",
            life: 20,
            maxLife: 20,
            type: "text"
          });
          if (this.hp <= 0) {
            this.handlePlayerDeath();
            return;
          }
        }
      }
    }

    // Handle Boss Hazard Zones (Paco exhaust smoke, Mago Esteban arcane runes, Abuela Dragón fire trails & delayed meteors)
    if (this.hazardZones && this.hazardZones.length > 0) {
      this.hazardZones = this.hazardZones.filter(hz => hz.expiresAt > now);
      for (let hz of this.hazardZones) {
        if (hz.activatesAt && now < hz.activatesAt) {
          continue; // Still telegraphing before detonation
        }
        if (hz.activatesAt && !hz._detonated) {
          hz._detonated = true;
          this.triggerScreenShake(6, 7);
          this.particles.push({
            x: hz.x,
            y: hz.y - 10,
            text: "☄️ ¡PUM!",
            color: "#fb923c",
            life: 22,
            maxLife: 22,
            type: "text"
          });
        }
        const d = Math.hypot((Player.x + 16) - hz.x, (Player.y + 16) - hz.y);
        if (d < hz.radius && now - (hz.lastTick || 0) > 650) {
          hz.lastTick = now;
          this.hp -= hz.damage || 6;
          this.triggerScreenShake(4, 5);
          this.updateHpBar();
          this.particles.push({
            x: Player.x + 16,
            y: Player.y - 12,
            text: hz.hitText || `-${hz.damage || 6} HP! 🔥`,
            color: hz.color || "#f97316",
            life: 20,
            maxLife: 20,
            type: "text"
          });
          if (this.hp <= 0) {
            this.handlePlayerDeath();
            return;
          }
        }
      }
    }

    // Sync weapon reload completion with HUD automatically
    if (this.weaponMagazines) {
      let reloadFinished = false;
      Object.keys(this.weaponMagazines).forEach((wid) => {
        this.getWeaponReloadInfo(wid, now);
        if (this.weaponMagazines[wid] && this.weaponMagazines[wid]._justFinished) {
          this.weaponMagazines[wid]._justFinished = false;
          reloadFinished = true;
        }
      });
      if (reloadFinished && window.syncGameHUD) {
        window.syncGameHUD();
      }
    }

    // 1. Projectiles update
    this.projectiles.forEach((proj) => {
      proj.x += proj.vx;
      proj.y += proj.vy;
      proj.life--;

      // Check collision with zombies
      this.zombies.forEach((z) => {
        if (z.hp <= 0 || z.type === "enfermera_pick" || z.type === "lanza_protones_pick") return;
        const dist = Math.sqrt(Math.pow((proj.x - (z.x + 16)), 2) + Math.pow((proj.y - (z.y + 16)), 2));
        if (dist < (z.scale > 1.4 ? 26 : 18)) {
          if (proj.type === "police_bullet" || proj.type === "paco_bullet" || proj.type === "arcane_bullet" || proj.type === "dragon_fire") {
              // Enemy projectiles don't hurt enemies
              return;
          }
          if (proj.pierce) {
            if (proj.hitIds && proj.hitIds[z.id]) return;
            if (proj.hitIds) proj.hitIds[z.id] = true;
          } else {
            proj.life = 0; // kill bullet
          }

          if (proj.type === "bazooka_bullet") {
            // Explosive radius impact
            const explRadius = 80;
            this.triggerScreenShake(12, 15);
            for (let i = 0; i < 15; i++) {
              const angle = Math.random() * Math.PI * 2;
              const sp = 2 + Math.random() * 5;
              this.particles.push({
                 x: proj.x, y: proj.y,
                 vx: Math.cos(angle) * sp,
                 vy: Math.sin(angle) * sp,
                 color: ["#f97316", "#ef4444", "#eab308"][Math.floor(Math.random() * 3)],
                 life: 20 + Math.random() * 20,
                 maxLife: 40,
                 type: "spark"
              });
            }
            this.particles.push({
               x: proj.x, y: proj.y - 12, text: "¡PRITY EXPLOSIÓN! 💥", color: "#eab308", life: 30, maxLife: 30, type: "text"
            });
            
            [...this.zombies].forEach((nz) => {
              if (nz.hp <= 0) return;
              const zDist = Math.hypot((proj.x - (nz.x + 16)), (proj.y - (nz.y + 16)));
              if (zDist < explRadius) {
                const mult = Math.max(0.4, 1.0 - (zDist / explRadius));
                this.damageZombie(nz, Math.floor(proj.damage * mult));
              }
            });
          } else {
            this.damageZombie(z, proj.damage);
          }
          
          if (proj.type === "sifon" && z.type !== 'paco' && z.type !== 'paco_fight' && z.id !== 'paco_boss') {
            if (z.type === "policia_normal" || z.type === "policia_ranged") {
              z.scale = (z.scale || 1.0) * 1.25;
              if (z.scale > 3.0) z.scale = 3.0;
              z.speed = (z.speed || 1.6) * 1.2;
              if (z.speed > 5.2) z.speed = 5.2;
              z.hp = Math.min(z.maxHp * 2.5, z.hp + 25);
              z.maxHp = Math.min(1000, z.maxHp + 25);
              
              if (this.particles) {
                this.particles.push({
                  x: z.x + 16, y: z.y - 12, text: "💪 ¡CRECIÓ Y SE CURÓ! 🔥", color: "#10b9a2", life: 30, maxLife: 30, type: "text"
                });
              }
            } else if (!z.type.includes("policia")) {
              // Enforce 500ms knockback immunity per zombie so sifón can't infinite-stunlock hordes
              if (!z.lastSifonKbAt || now - z.lastSifonKbAt >= 500) {
                z.lastSifonKbAt = now;
                const pushDirX = Math.sign(proj.vx);
                const pushDirY = Math.sign(proj.vy);
                const pushDist = (z.type === "tank" || z.type === "super") ? 1 : 2;

                const targetGx = Math.max(1, Math.min(13, z.gridX + pushDirX * pushDist));
                const targetGy = Math.max(1, Math.min(13, z.gridY + pushDirY * pushDist));

                if (MapSystem.isWalkable(targetGx, targetGy)) {
                  z.gridX = targetGx;
                  z.gridY = targetGy;
                  z.targetX = targetGx * TILE_SIZE;
                  z.targetY = targetGy * TILE_SIZE;
                }
              }
            }
          }
        }
      });
    });
    this.projectiles = this.projectiles.filter(p => p.life > 0);
    
    // Check enemy boss/police projectiles hitting Player
    this.projectiles.forEach((proj) => {
        if (proj.type === "police_bullet" || proj.type === "paco_bullet" || proj.type === "arcane_bullet" || proj.type === "dragon_fire") {
            const dist = Math.hypot(proj.x - (Player.x + 16), proj.y - (Player.y + 16));
            if (dist < 15) {
                proj.life = 0;
                this.hp -= proj.damage;
                this.triggerScreenShake(8, 10);
                this.updateHpBar();
                const hitLabel =
                  proj.type === "paco_bullet" ? `-${proj.damage} HP! 🔧` :
                  proj.type === "arcane_bullet" ? `-${proj.damage} HP! 🔮` :
                  proj.type === "dragon_fire" ? `-${proj.damage} HP! 🔥` :
                  `-${proj.damage} HP! 🚓`;
                const hitColor =
                  proj.type === "arcane_bullet" ? "#c084fc" :
                  proj.type === "dragon_fire" ? "#fb923c" :
                  proj.type === "paco_bullet" ? "#f97316" : "#ef4444";
                this.particles.push({
                   x: Player.x + 16,
                   y: Player.y - 12,
                   text: hitLabel,
                   color: hitColor,
                   life: 25,
                   maxLife: 25,
                   type: "text"
                });
                if (this.hp <= 0) {
                    this.handlePlayerDeath();
                }
            }
        }
    });

    // 2. Chasing/Chomping AI path update
    const collectedNurseIds = new Set();
    [...this.zombies].forEach((z) => {
      if ((z.spawnAlpha ?? 1) < 1) {
        z.spawnAlpha = Math.min(1, (z.spawnAlpha ?? 0) + 0.05);
      }

      // Smooth scale growth (e.g., Paco Enrage)
      if (z.targetScale && z.scale !== z.targetScale) {
        z.scale += (z.targetScale - z.scale) * 0.12;
        if (Math.abs(z.targetScale - z.scale) < 0.01) z.scale = z.targetScale;
      }

      // Paco Boss AI (Round 1 standard + Round 2+ Turbo/Tank dynamic speed & powers!)
      if (z.id === "paco_boss" && z.hp > 0) {
        if (z.isRematch) {
          const elapsed = now - (z.spawnedAt || now);
          const hpRatio = z.hp / z.maxHp;
          const prevMode = z.phaseMode || "normal";
          let nextMode = "normal";
          if (hpRatio <= 0.3) {
            nextMode = "enraged_desperate";
          } else {
            const cycle = Math.floor(elapsed / 3400) % 3;
            nextMode = cycle === 1 ? "turbo" : cycle === 2 ? "tank" : "normal";
          }

          if (nextMode !== prevMode) {
            z.phaseMode = nextMode;
            if (nextMode === "turbo") {
              z.speed = 4.4;
              z.damageMultiplier = 1.0;
              z.targetScale = 1.25;
              this.particles.push({ x: z.x + 16, y: z.y - 18, text: "⚡ ¡TURBO 110!", color: "#38bdf8", life: 36, maxLife: 36, type: "text" });
            } else if (nextMode === "tank") {
              z.speed = 1.5;
              z.damageMultiplier = 0.5;
              z.targetScale = 1.55;
              this.particles.push({ x: z.x + 16, y: z.y - 18, text: "🛡️ ¡CORAZA ESCAPE!", color: "#fbbf24", life: 36, maxLife: 36, type: "text" });
              this.hazardZones.push({
                x: z.x + 16, y: z.y + 16, radius: 46, damage: 7,
                color: "#84cc16", fill: "rgba(101, 163, 13, 0.35)", stroke: "#bef264",
                hitText: "-7 HP! 💨", expiresAt: now + 5200
              });
            } else if (nextMode === "enraged_desperate") {
              z.isEnraged = true;
              z.speed = 4.8;
              z.damageMultiplier = 0.85;
              z.targetScale = 1.65;
              this.triggerScreenShake(14, 18);
              this.playAudio("ambush");
              this.particles.push({ x: z.x + 16, y: z.y - 20, text: "⚡ ¡PACO OVERDRIVE!", color: "#f97316", life: 45, maxLife: 45, type: "text" });
              if (window.showNotification) window.showNotification("⚡ ¡PACO REVANCHA entró en OVERDRIVE TOTAL! ¡Esquivá los anillos y embestidas!");
            } else {
              z.speed = 3.3;
              z.damageMultiplier = 1.0;
              z.targetScale = 1.2;
            }
          }

          // Special Power: Shadow Dash Blink behind Rami every 4.2s in turbo/overdrive
          if ((z.phaseMode === "turbo" || z.phaseMode === "enraged_desperate") && now - (z.lastSpecialTime || 0) >= 4200) {
            z.lastSpecialTime = now;
            const candidates = [
              { gx: Player.gridX + 2, gy: Player.gridY },
              { gx: Player.gridX - 2, gy: Player.gridY },
              { gx: Player.gridX, gy: Player.gridY + 2 },
              { gx: Player.gridX, gy: Player.gridY - 2 }
            ].filter(c => MapSystem.isWalkable(c.gx, c.gy));
            if (candidates.length > 0) {
              const spot = candidates[Math.floor(Math.random() * candidates.length)];
              z.gridX = spot.gx;
              z.gridY = spot.gy;
              z.x = spot.gx * TILE_SIZE;
              z.y = spot.gy * TILE_SIZE;
              z.targetX = z.x;
              z.targetY = z.y;
              this.triggerScreenShake(7, 8);
              this.particles.push({ x: z.x + 16, y: z.y - 12, text: "💨 ¡EMBESTIDA SOMBRA!", color: "#38bdf8", life: 28, maxLife: 28, type: "text" });
            }
          }

          // Radial Exhaust Ring Projectiles
          const fireInterval = z.phaseMode === "enraged_desperate" ? 820 : (z.phaseMode === "turbo" ? 1050 : 1200);
          if (now - (z.lastShootTime || 0) >= fireInterval) {
            z.lastShootTime = now;
            const px = z.x + 16;
            const py = z.y + 16;
            const shotCount = z.phaseMode === "enraged_desperate" ? 8 : (z.phaseMode === "tank" ? 6 : 5);
            const baseAngle = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
            for (let s = 0; s < shotCount; s++) {
              const ang = baseAngle + (s * (Math.PI * 2 / shotCount));
              this.projectiles.push({
                x: px, y: py,
                vx: Math.cos(ang) * (z.phaseMode === "turbo" ? 5.2 : 4.4),
                vy: Math.sin(ang) * (z.phaseMode === "turbo" ? 5.2 : 4.4),
                damage: z.phaseMode === "enraged_desperate" ? 11 : 9,
                type: "paco_bullet",
                life: 70
              });
            }
          }
        } else {
          // Original Fight #1 Enrage at <= 50% HP
          if (z.hp <= z.maxHp * 0.5 && !z.isEnraged) {
            z.isEnraged = true;
            z.targetScale = 1.55;
            z.speed = 3.2;
            z.lastShootTime = now;
            this.triggerScreenShake(12, 16);
            this.playAudio("ambush");
            this.particles.push({
              x: z.x + 16,
              y: z.y - 18,
              text: "💢 ¡MODO FURIA!",
              color: "#f97316",
              life: 40,
              maxLife: 40,
              type: "text"
            });
            if (window.showNotification) {
              window.showNotification("💢 ¡Paco tiene poca vida! ¡Se agrandó y empezó a tirar chispas al azar!");
            }
          }

          if (z.isEnraged) {
            const isDesperate = z.hp <= z.maxHp * 0.25;
            const fireInterval = isDesperate ? 850 : 1200;
            if (now - (z.lastShootTime || 0) >= fireInterval) {
              z.lastShootTime = now;
              const px = z.x + 16;
              const py = z.y + 16;
              const baseAngle = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
              const shotCount = isDesperate ? 5 : 3;
              for (let s = 0; s < shotCount; s++) {
                const randAngle = s === 0
                  ? baseAngle + (Math.random() - 0.5) * 0.7
                  : Math.random() * Math.PI * 2;
                this.projectiles.push({
                  x: px,
                  y: py,
                  vx: Math.cos(randAngle) * 4.6,
                  vy: Math.sin(randAngle) * 4.6,
                  damage: 8,
                  type: "paco_bullet",
                  life: 65
                });
              }
            }
          }
        }
      }

      // Mago Esteban Phase 1 & Phase 2 (Giant Arena + Pequeños Hermanos Abad + Healing Pickups!)
      if ((z.id === "mago_esteban_boss" || z.id === "mago_esteban_p2_boss") && z.hp > 0) {
        const isP2 = z.id === "mago_esteban_p2_boss";
        const enraged = z.hp <= z.maxHp * 0.45;
        if (enraged && !z.isEnraged) {
          z.isEnraged = true;
          z.targetScale = isP2 ? 1.62 : 1.48;
          this.triggerScreenShake(12, 15);
          this.playAudio("ambush");
          this.particles.push({ x: z.x + 16, y: z.y - 18, text: isP2 ? "⚡ ¡ESTEBAN & CLAN ABAD AL MÁXIMO!" : "🎵 ¡SOLO DE MELÓDICA EN LLAMAS!", color: "#c084fc", life: 45, maxLife: 45, type: "text" });
        }

        // Periodic healing medkit drop during Esteban fights (if < 2 pickups exist)
        const currentHeals = this.zombies.filter((u) => u.type === "enfermera_pick").length;
        if (currentHeals < 2 && now - (this.lastBossHealSpawnAt || 0) >= 13000) {
          this.lastBossHealSpawnAt = now;
          const mapObj = MapSystem.getActiveMap();
          const hx = 2 + Math.floor(Math.random() * ((mapObj ? mapObj.width : 15) - 4));
          const hy = 2 + Math.floor(Math.random() * ((mapObj ? mapObj.height : 15) - 4));
          if (MapSystem.isWalkable(hx, hy)) {
            this.spawnZombie(hx, hy, "enfermera_pick");
            this.particles.push({ x: hx * TILE_SIZE + 16, y: hy * TILE_SIZE, text: "💊 ¡BOTIQUÍN!", color: "#4ade80", life: 36, maxLife: 36, type: "text" });
          }
        }

        // Phase 2 ONLY: Summon Pequeños Hermanos Abad (big brothers, sisters, & a few fast little brothers!)
        if (isP2 && now - (z.lastSummonTime || 0) >= (enraged ? 5800 : 7500)) {
          z.lastSummonTime = now;
          const activeSiblings = this.zombies.filter(
            (u) => u.type === "hermano_abad_mayor" || u.type === "hermana_abad" || u.type === "hermano_abad_menor"
          ).length;
          if (activeSiblings < 5) {
            const roll = Math.random();
            const sibType = roll < 0.42 ? "hermano_abad_mayor" : roll < 0.8 ? "hermana_abad" : "hermano_abad_menor";
            const sx = Math.max(2, Math.min(19, z.gridX + (Math.random() < 0.5 ? -2 : 2)));
            const sy = Math.max(2, Math.min(15, z.gridY + 1));
            this.spawnZombie(sx, sy, sibType);
            const sibLabel = sibType === "hermano_abad_mayor" ? "🧙‍♂️ ¡HERMANO ABAD MAYOR!" : sibType === "hermana_abad" ? "👧 ¡HERMANA ABAD!" : "👦 ¡HERMANITO ABAD VELOZ!";
            this.particles.push({ x: z.x + 16, y: z.y - 22, text: sibLabel, color: "#38bdf8", life: 42, maxLife: 42, type: "text" });
          }
        }

        // Handle Esteban tripped-over-his-cape comedy punish window
        if (z.tripUntil && now < z.tripUntil) {
          z.damageMultiplier = 1.55;
        } else {
          z.damageMultiplier = 1.0;
        }

        // Unpredictable random spell every 2.8s (faster in P2)
        if (now - (z.lastSpecialTime || 0) >= (isP2 ? (enraged ? 2100 : 2700) : (enraged ? 2400 : 3200))) {
          z.lastSpecialTime = now;
          const spellRoll = Math.floor(Math.random() * 4);
          const mapW = isP2 ? 18 : 11;
          const mapH = isP2 ? 14 : 11;

          if (spellRoll === 0) {
            for (let k = 0; k < (isP2 ? 3 : 2); k++) {
              this.hazardZones.push({
                x: Player.x + 16 + (k > 0 ? (Math.random() - 0.5) * 90 : 0),
                y: Player.y + 16 + (k > 0 ? (Math.random() - 0.5) * 90 : 0),
                radius: 40,
                damage: isP2 ? 10 : 8,
                color: "#f59e0b",
                fill: "rgba(217, 119, 6, 0.32)",
                stroke: "#fbbf24",
                hitText: "-10 HP 🥟 PASAS!",
                expiresAt: now + 4200
              });
            }
            this.particles.push({ x: z.x + 16, y: z.y - 14, text: "🥟 ¡LLUVIA DE EMPANADAS CON PASAS!", color: "#fbbf24", life: 40, maxLife: 40, type: "text" });
          } else if (spellRoll === 1) {
            const rx = 2 + Math.floor(Math.random() * mapW);
            const ry = 2 + Math.floor(Math.random() * mapH);
            if (MapSystem.isWalkable(rx, ry)) {
              z.gridX = rx; z.gridY = ry;
              z.x = rx * TILE_SIZE; z.y = ry * TILE_SIZE;
              z.targetX = z.x; z.targetY = z.y;
            }
            const px = z.x + 16, py = z.y + 16;
            const burst = isP2 ? 10 : 8;
            for (let i = 0; i < burst; i++) {
              const ang = (i / burst) * Math.PI * 2;
              this.projectiles.push({
                x: px, y: py,
                vx: Math.cos(ang) * (isP2 ? 4.8 : 4.2), vy: Math.sin(ang) * (isP2 ? 4.8 : 4.2),
                damage: enraged ? 10 : 8,
                type: "arcane_bullet", life: 74
              });
            }
            this.particles.push({ x: z.x + 16, y: z.y - 14, text: "🪩 ¡BAILÁ CUARTETO, FANTASMA!", color: "#38bdf8", life: 38, maxLife: 38, type: "text" });
          } else if (spellRoll === 2) {
            const rx = 3 + Math.floor(Math.random() * (mapW - 2));
            const ry = 3 + Math.floor(Math.random() * (mapH - 2));
            if (MapSystem.isWalkable(rx, ry)) {
              z.gridX = rx; z.gridY = ry;
              z.x = rx * TILE_SIZE; z.y = ry * TILE_SIZE;
              z.targetX = z.x; z.targetY = z.y;
            }
            z.tripUntil = now + 1750;
            z.damageMultiplier = 1.55;
            this.particles.push({ x: z.x + 16, y: z.y - 16, text: "🤦 ¡AY MI RODILLA, ME PISÉ LA CAPA!", color: "#fde047", life: 48, maxLife: 48, type: "text" });
          } else {
            this.hazardZones.push({
              x: Player.x + 16, y: Player.y + 16, radius: 46, damage: 9,
              color: "#c084fc", fill: "rgba(147, 51, 234, 0.34)", stroke: "#e879f9",
              hitText: "-9 HP! 🎵", expiresAt: now + 4400
            });
            this.particles.push({ x: z.x + 16, y: z.y - 14, text: "🎵 ¡SI BEMOL DEL DESAMOR!", color: "#e879f9", life: 38, maxLife: 38, type: "text" });
          }
        }

        // Melodica Note Volley (skipped while tripped!)
        if ((!z.tripUntil || now >= z.tripUntil) && now - (z.lastShootTime || 0) >= (isP2 ? (enraged ? 900 : 1250) : (enraged ? 1050 : 1450))) {
          z.lastShootTime = now;
          const px = z.x + 16, py = z.y + 16;
          const baseAng = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
          const count = isP2 ? (enraged ? 7 : 5) : (enraged ? 6 : 4);
          for (let i = 0; i < count; i++) {
            const ang = baseAng + (i - (count - 1) / 2) * 0.3;
            this.projectiles.push({
              x: px, y: py,
              vx: Math.cos(ang) * (isP2 ? 4.9 : 4.4), vy: Math.sin(ang) * (isP2 ? 4.9 : 4.4),
              damage: enraged ? 10 : 8,
              type: "arcane_bullet", life: 74
            });
          }
        }
      }

      // Shady Producer Boss AI (Map 23 Buen Pastor)
      if (z.type === "productor_chanta" && z.hp > 0) {
        if (now - (z.lastShootTime || 0) >= 1500) {
          z.lastShootTime = now;
          const px = z.x + 16, py = z.y + 16;
          const ang = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
          [-0.18, 0, 0.18].forEach((off) => {
            this.projectiles.push({
              x: px, y: py,
              vx: Math.cos(ang + off) * 4.7, vy: Math.sin(ang + off) * 4.7,
              damage: 9, type: "paco_bullet", life: 66
            });
          });
          this.particles.push({ x: px, y: py - 14, text: "🕶️ ¡CANJE DE FERNET!", color: "#facc15", life: 28, maxLife: 28, type: "text" });
        }
      }

      // Pequeños Hermanos Abad ranged sister shots
      if (z.type === "hermana_abad" && z.hp > 0 && now - (z.lastShootTime || 0) >= 2100) {
        z.lastShootTime = now;
        const px = z.x + 16, py = z.y + 16;
        const ang = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
        this.projectiles.push({
          x: px, y: py,
          vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5,
          damage: 7, type: "arcane_bullet", life: 66
        });
      }

      // GRAND FINALE: 3-STAGE CABALLERO DE LA ARMADURA (SHADOW RAMI) BOSS AI!
      if (z.id === "caballero_armadura_boss" && z.hp > 0) {
        const ratio = z.hp / z.maxHp;
        const nextStage = ratio > 0.66 ? 1 : ratio > 0.33 ? 2 : 3;
        if (nextStage !== (window.finalBossStage || 1)) {
          window.finalBossStage = nextStage;
          z.targetScale = nextStage === 3 ? 1.92 : 1.78;
          this.triggerScreenShake(22, 32);
          this.playAudio("ambush");
          if (nextStage === 2) {
            // Stage 2: Drop the ONE legendary innovative weapon (⚡ LANZA DE PROTONES AERONÁUTICA!) + medkit + new enemy wave!
            if (!window.finalBossWeaponDropped) {
              window.finalBossWeaponDropped = true;
              this.spawnZombie(12, 9, "lanza_protones_pick");
            }
            this.spawnZombie(4, 5, "eco_excusa");
            this.spawnZombie(19, 5, "cuervo_cucu");
            this.spawnZombie(12, 13, "enfermera_pick");
            if (window.showNotification) {
              window.showNotification("⚡🔥 ¡ETAPA 2/3: TORMENTA DEL CUCÚ! ¡Cayó un arma única en el centro: ⚡ LANZA DE PROTONES!");
            }
          } else if (nextStage === 3) {
            this.spawnZombie(5, 8, "eco_excusa");
            this.spawnZombie(18, 8, "sombra_rutina");
            this.spawnZombie(12, 6, "cuervo_cucu");
            this.spawnZombie(4, 14, "enfermera_pick");
            this.spawnZombie(19, 14, "enfermera_pick");
            if (window.showNotification) {
              window.showNotification("💥⚔️ ¡ETAPA FINAL 3/3: CHOQUE DE IDENTIDADES! ¡Esquivá los anillos y rompelo todo!");
            }
          }
          if (window.syncGameHUD) window.syncGameHUD();
        }

        const st = window.finalBossStage || 1;
        // Periodic medkits in giant arena (Map 34)
        const heals34 = this.zombies.filter((u) => u.type === "enfermera_pick").length;
        if (heals34 < 2 && now - (this.lastBossHealSpawnAt || 0) >= 12500) {
          this.lastBossHealSpawnAt = now;
          const hx = 3 + Math.floor(Math.random() * 18);
          const hy = 3 + Math.floor(Math.random() * 12);
          if (MapSystem.isWalkable(hx, hy)) {
            this.spawnZombie(hx, hy, "enfermera_pick");
            this.particles.push({ x: hx * TILE_SIZE + 16, y: hy * TILE_SIZE, text: "💊 ¡BOTIQUÍN!", color: "#4ade80", life: 36, maxLife: 36, type: "text" });
          }
        }

        // Dynamic rotating patterns & terrain hazards per Stage!
        if (now - (z.lastSpecialTime || 0) >= (st === 3 ? 2100 : st === 2 ? 2600 : 3200)) {
          z.lastSpecialTime = now;
          const roll = Math.floor(Math.random() * 3);
          if (roll === 0) {
            // Shockwave Ring + Blink across the massive arena
            const rx = 3 + Math.floor(Math.random() * 18);
            const ry = 3 + Math.floor(Math.random() * 11);
            if (MapSystem.isWalkable(rx, ry)) {
              z.gridX = rx; z.gridY = ry;
              z.x = rx * TILE_SIZE; z.y = ry * TILE_SIZE;
              z.targetX = z.x; z.targetY = z.y;
            }
            const ringCount = st === 3 ? 12 : st === 2 ? 10 : 8;
            for (let i = 0; i < ringCount; i++) {
              const ang = (i / ringCount) * Math.PI * 2;
              this.projectiles.push({
                x: z.x + 16, y: z.y + 16,
                vx: Math.cos(ang) * (st === 3 ? 5.6 : 4.8),
                vy: Math.sin(ang) * (st === 3 ? 5.6 : 4.8),
                damage: st === 3 ? 12 : 9,
                type: st === 3 ? "dragon_fire" : "arcane_bullet",
                life: 82
              });
            }
            this.particles.push({ x: z.x + 16, y: z.y - 18, text: st === 3 ? "⚔️ ¡VOLVÉ A TU ZONA DE CONFORT!" : "🛡️ ¡NO SOS DIGNO!", color: "#facc15", life: 42, maxLife: 42, type: "text" });
          } else if (roll === 1) {
            // Pulsing doubt hazard rings across the arena!
            const rings = st === 3 ? 4 : st === 2 ? 3 : 2;
            for (let k = 0; k < rings; k++) {
              this.hazardZones.push({
                x: Player.x + 16 + (k > 0 ? (Math.random() - 0.5) * 140 : 0),
                y: Player.y + 16 + (k > 0 ? (Math.random() - 0.5) * 140 : 0),
                radius: st === 3 ? 48 : 42,
                damage: st === 3 ? 11 : 9,
                color: st === 3 ? "#ef4444" : "#a855f7",
                fill: st === 3 ? "rgba(220,38,38,0.34)" : "rgba(124,58,237,0.32)",
                stroke: "#facc15",
                hitText: "-11 HP ⚡ DUDA!",
                expiresAt: now + 4500
              });
            }
            this.particles.push({ x: z.x + 16, y: z.y - 18, text: "🦅 ¡CUCÚ SOMBRÍO: ARENA EN LLAMAS!", color: "#f87171", life: 40, maxLife: 40, type: "text" });
          } else {
            // Summon supporting enemy if fewer than 4 active
            const activeMinions = this.zombies.filter((u) => u.type === "sombra_rutina" || u.type === "centinela_sillon" || u.type === "cuervo_cucu" || u.type === "eco_excusa").length;
            if (activeMinions < 4) {
              const pool = st === 3 ? ["eco_excusa", "cuervo_cucu", "sombra_rutina"] : ["sombra_rutina", "centinela_sillon", "cuervo_cucu"];
              const pickType = pool[Math.floor(Math.random() * pool.length)];
              const mx = 3 + Math.floor(Math.random() * 18);
              const my = 3 + Math.floor(Math.random() * 11);
              if (MapSystem.isWalkable(mx, my)) this.spawnZombie(mx, my, pickType);
            }
          }
        }

        // Aimed sword-beam fan volley
        if (now - (z.lastShootTime || 0) >= (st === 3 ? 950 : st === 2 ? 1200 : 1450)) {
          z.lastShootTime = now;
          const px = z.x + 16, py = z.y + 16;
          const baseAng = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
          const count = st === 3 ? 5 : 3;
          for (let i = 0; i < count; i++) {
            const ang = baseAng + (i - (count - 1) / 2) * 0.25;
            this.projectiles.push({
              x: px, y: py,
              vx: Math.cos(ang) * (st === 3 ? 5.8 : 5.0),
              vy: Math.sin(ang) * (st === 3 ? 5.8 : 5.0),
              damage: st === 3 ? 12 : 9,
              type: "paco_bullet", life: 80
            });
          }
        }
      }

      // Eco Excusa ranged attacks in Final Boss arena
      if (z.type === "eco_excusa" && z.hp > 0 && now - (z.lastShootTime || 0) >= 2000) {
        z.lastShootTime = now;
        const px = z.x + 16, py = z.y + 16;
        const ang = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
        this.projectiles.push({
          x: px, y: py,
          vx: Math.cos(ang) * 4.6, vy: Math.sin(ang) * 4.6,
          damage: 8, type: "arcane_bullet", life: 70
        });
      }

      // Patio Olmos Asamblea Militantes AI (Megaphone blasts + Cuarto Intermedio zones)
      if (z.type === "asamblea_militante" && z.hp > 0) {
        if (now - (z.lastShootTime || 0) >= 1850) {
          z.lastShootTime = now;
          const px = z.x + 16, py = z.y + 16;
          const ang = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
          this.projectiles.push({
            x: px, y: py,
            vx: Math.cos(ang) * 4.1, vy: Math.sin(ang) * 4.1,
            damage: 7,
            type: "paco_bullet", life: 68
          });
          const slogans = ["📢 ¡DESCONSTRUITE!", "📣 ¡MOCIÓN DE ORDEN!", "📄 ¡TOMÁ VOLANTE!"];
          if (Math.random() < 0.45) {
            this.particles.push({
              x: z.x + 16, y: z.y - 10,
              text: slogans[Math.floor(Math.random() * slogans.length)],
              color: "#fca5a5", life: 28, maxLife: 28, type: "text"
            });
          }
        }
      }

      // Buenos Aires Street Bosses AI (Trapito Boss / Barista Boss / Guapo Boss)
      if ((z.type === "trapito_boss" || z.type === "barista_boss" || z.type === "guapo_boss") && z.hp > 0) {
        if (now - (z.lastShootTime || 0) >= 1650) {
          z.lastShootTime = now;
          const px = z.x + 16, py = z.y + 16;
          const baseAng = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
          const spread = z.type === "guapo_boss" ? [-0.28, 0, 0.28] : [-0.18, 0.18];
          spread.forEach((off) => {
            this.projectiles.push({
              x: px, y: py,
              vx: Math.cos(baseAng + off) * 4.5,
              vy: Math.sin(baseAng + off) * 4.5,
              damage: z.type === "guapo_boss" ? 10 : 8,
              type: "paco_bullet", life: 68
            });
          });
          const shout =
            z.type === "trapito_boss" ? "🦺 ¡SON 15 LUCAS ADELANTADO!" :
            z.type === "barista_boss" ? "☕ ¡TOMÁ FLAT WHITE HIRVIENDO!" :
            "🗡️ ¡BAILÁ ESTE TANGO, CORDOBÉS!";
          this.particles.push({ x: z.x + 16, y: z.y - 12, text: shout, color: "#fde047", life: 32, maxLife: 32, type: "text" });
        }
      }

      // Patio Olmos Comandante Fotocopia Boss AI (Photocopy Ring + Cuarto Intermedio Shield + Battery Dead Punish!)
      if (z.type === "asamblea_boss" && z.hp > 0) {
        if (z.shieldUntil && now < z.shieldUntil) {
          z.damageMultiplier = 0.5;
        } else if (z.vulnUntil && now < z.vulnUntil) {
          z.damageMultiplier = 1.35;
        } else {
          z.damageMultiplier = 1.0;
        }

        if (now - (z.lastSpecialTime || 0) >= 3400) {
          z.lastSpecialTime = now;
          const mode = (z._asambleaStep || 0) % 3;
          z._asambleaStep = mode + 1;
          if (mode === 0) {
            // Cuarto Intermedio Shield + Hazard Zone
            z.shieldUntil = now + 2100;
            this.hazardZones.push({
              x: Player.x + 16, y: Player.y + 16, radius: 44, damage: 8,
              color: "#ef4444", fill: "rgba(220, 38, 38, 0.30)", stroke: "#f87171",
              hitText: "-8 HP 📋 ACTA!", expiresAt: now + 4200
            });
            this.particles.push({ x: z.x + 16, y: z.y - 16, text: "🛡️ ¡CUARTO INTERMEDIO! (50% ESCUDO)", color: "#38bdf8", life: 42, maxLife: 42, type: "text" });
          } else if (mode === 1) {
            // Photocopy Ring!
            const px = z.x + 16, py = z.y + 16;
            for (let i = 0; i < 8; i++) {
              const ang = (i / 8) * Math.PI * 2;
              this.projectiles.push({
                x: px, y: py,
                vx: Math.cos(ang) * 4.3, vy: Math.sin(ang) * 4.3,
                damage: 9,
                type: "paco_bullet", life: 72
              });
            }
            this.particles.push({ x: z.x + 16, y: z.y - 16, text: "📄 ¡LLUVIA DE FOTOCOPIAS DOBLE FAZ!", color: "#f87171", life: 42, maxLife: 42, type: "text" });
          } else {
            // Megaphone battery died! Open punish window!
            z.vulnUntil = now + 2000;
            this.particles.push({ x: z.x + 16, y: z.y - 16, text: "😵 ¡SE QUEDÓ SIN PILAS EL MEGÁFONO!", color: "#fde047", life: 44, maxLife: 44, type: "text" });
          }
        }

        if (now - (z.lastShootTime || 0) >= 1350) {
          z.lastShootTime = now;
          const px = z.x + 16, py = z.y + 16;
          const baseAng = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
          for (let i = -1; i <= 1; i++) {
            const ang = baseAng + i * 0.28;
            this.projectiles.push({
              x: px, y: py,
              vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5,
              damage: 9,
              type: "paco_bullet", life: 68
            });
          }
        }
      }

      // Abuela Dragón Boss AI — Completely Distinct Multi-Phase Dragon Choreography:
      // 1) Stalking -> 2) Telegraphed Dragon Charge (leaves flame trail) -> 3) Wing Gust Knockback + Falling Meteors -> 4) Exhausted Punish Window (1.6x dmg!)
      if (z.id === "abuela_dragon_boss" && z.hp > 0) {
        const enraged = z.hp <= z.maxHp * 0.45;
        if (enraged && !z.isEnraged) {
          z.isEnraged = true;
          z.targetScale = 2.15;
          this.triggerScreenShake(16, 20);
          this.playAudio("ambush");
          this.particles.push({ x: z.x + 16, y: z.y - 24, text: "🐉 ¡FURIA DRACONIANA DE LA NONA!", color: "#fb923c", life: 45, maxLife: 45, type: "text" });
        }

        if (!z.dragonState) {
          z.dragonState = "stalking";
          z.dragonStateEndsAt = now + 1800;
          z.dragonCycleStep = 0;
          z.damageMultiplier = 1.0;
        }

        if (z.dragonState === "stalking") {
          z.damageMultiplier = 1.0;
          if (now >= z.dragonStateEndsAt) {
            const step = (z.dragonCycleStep || 0) % 3;
            z.dragonCycleStep = step + 1;
            if (step === 0 || step === 1) {
              // Begin Telegraphed Dragon Swoop Charge!
              z.dragonState = "telegraph_dash";
              z.dragonStateEndsAt = now + (enraged ? 720 : 900);
              const ang = Math.atan2((Player.y + 16) - (z.y + 16), (Player.x + 16) - (z.x + 16));
              // Lock a walkable landing tile up to 5 tiles past/toward player
              let bestGx = z.gridX;
              let bestGy = z.gridY;
              for (let s = 1; s <= 6; s++) {
                const cgx = Math.max(1, Math.min(13, Math.round(z.gridX + Math.cos(ang) * s)));
                const cgy = Math.max(2, Math.min(13, Math.round(z.gridY + Math.sin(ang) * s)));
                if (MapSystem.isWalkable(cgx, cgy)) {
                  bestGx = cgx;
                  bestGy = cgy;
                }
              }
              z.dashTargetX = bestGx * TILE_SIZE;
              z.dashTargetY = bestGy * TILE_SIZE;
              z.dashTargetGx = bestGx;
              z.dashTargetGy = bestGy;
              z.dashHitPlayer = false;
              z.lastTrailAt = 0;
              z.targetX = z.x;
              z.targetY = z.y;
              this.particles.push({ x: z.x + 16, y: z.y - 22, text: "🔥 ¡TOMA CARRERA! ¡CORRETE!", color: "#f97316", life: 32, maxLife: 32, type: "text" });
            } else {
              // Begin Wing Gust Shockwave + Falling Ember Meteors!
              z.dragonState = "wing_gust";
              z.dragonStateEndsAt = now + 1150;
              this.triggerScreenShake(13, 14);
              this.playAudio("ambush");
              this.particles.push({ x: z.x + 16, y: z.y - 22, text: "💨 ¡ALETEO SERRANO + LLUVIA DE BRASAS!", color: "#facc15", life: 36, maxLife: 36, type: "text" });

              // Push Rami 2 tiles away from the dragon if walkable
              const gustAng = Math.atan2(Player.y - z.y, Player.x - z.x);
              for (let pushStep = 2; pushStep >= 1; pushStep--) {
                const pgx = Math.max(1, Math.min(13, Math.round(Player.gridX + Math.cos(gustAng) * pushStep)));
                const pgy = Math.max(2, Math.min(13, Math.round(Player.gridY + Math.sin(gustAng) * pushStep)));
                if (MapSystem.isWalkable(pgx, pgy)) {
                  Player.gridX = pgx;
                  Player.gridY = pgy;
                  Player.x = pgx * TILE_SIZE;
                  Player.y = pgy * TILE_SIZE;
                  Player.targetX = Player.x;
                  Player.targetY = Player.y;
                  break;
                }
              }

              // Drop 3 (4 when enraged) telegraphed ember meteors that detonate after ~950ms
              const meteorCount = enraged ? 4 : 3;
              for (let m = 0; m < meteorCount; m++) {
                const mx = m === 0
                  ? Player.x + 16
                  : Math.max(64, Math.min(416, Player.x + 16 + (Math.random() - 0.5) * 190));
                const my = m === 0
                  ? Player.y + 16
                  : Math.max(96, Math.min(416, Player.y + 16 + (Math.random() - 0.5) * 190));
                this.hazardZones.push({
                  x: mx,
                  y: my,
                  radius: 38,
                  damage: enraged ? 13 : 10,
                  color: "#fb923c",
                  fill: "rgba(234, 88, 12, 0.38)",
                  stroke: "#fde047",
                  hitText: "-10 HP! ☄️",
                  createdAt: now,
                  activatesAt: now + 950,
                  expiresAt: now + 3800
                });
              }
            }
          }
        } else if (z.dragonState === "telegraph_dash") {
          if (now >= z.dragonStateEndsAt) {
            z.dragonState = "dragon_dash";
            z.dragonStateEndsAt = now + 900;
            this.playAudio("sifon");
            this.triggerScreenShake(7, 8);
          }
        } else if (z.dragonState === "dragon_dash") {
          const ddx = (z.dashTargetX ?? z.x) - z.x;
          const ddy = (z.dashTargetY ?? z.y) - z.y;
          const distRem = Math.hypot(ddx, ddy);
          const dashSpd = enraged ? 9.6 : 7.8;

          if (distRem > dashSpd && now < z.dragonStateEndsAt) {
            z.x += (ddx / distRem) * dashSpd;
            z.y += (ddy / distRem) * dashSpd;
            z.targetX = z.x;
            z.targetY = z.y;
            z.gridX = Math.max(1, Math.min(13, Math.round(z.x / TILE_SIZE)));
            z.gridY = Math.max(2, Math.min(13, Math.round(z.y / TILE_SIZE)));

            // Leave blazing flame trail every 140ms
            if (now - (z.lastTrailAt || 0) >= 140) {
              z.lastTrailAt = now;
              this.hazardZones.push({
                x: z.x + 16,
                y: z.y + 16,
                radius: 26,
                damage: 7,
                color: "#f97316",
                fill: "rgba(239, 68, 68, 0.34)",
                stroke: "#fbbf24",
                hitText: "-7 HP! 🔥",
                expiresAt: now + 2600
              });
            }

            // Direct charge impact check on Rami
            if (!z.dashHitPlayer && Math.hypot((Player.x + 16) - (z.x + 16), (Player.y + 16) - (z.y + 16)) < 28) {
              z.dashHitPlayer = true;
              const chargeDmg = enraged ? 20 : 15;
              this.hp -= chargeDmg;
              this.triggerScreenShake(12, 14);
              this.updateHpBar();
              this.particles.push({ x: Player.x + 16, y: Player.y - 16, text: `-${chargeDmg} HP! 🐉 ¡EMBESTIDA!`, color: "#ef4444", life: 30, maxLife: 30, type: "text" });
              if (this.hp <= 0) {
                this.handlePlayerDeath();
                return;
              }
            }
          } else {
            z.x = z.dashTargetX ?? z.x;
            z.y = z.dashTargetY ?? z.y;
            z.targetX = z.x;
            z.targetY = z.y;
            z.gridX = z.dashTargetGx ?? Math.round(z.x / TILE_SIZE);
            z.gridY = z.dashTargetGy ?? Math.round(z.y / TILE_SIZE);
            z.dragonState = "stalking";
            z.dragonStateEndsAt = now + (enraged ? 1150 : 1500);
          }
        } else if (z.dragonState === "wing_gust") {
          if (now >= z.dragonStateEndsAt) {
            // After her huge wing gust + meteor shower, she lands panting & vulnerable!
            z.dragonState = "exhausted";
            z.dragonStateEndsAt = now + (enraged ? 1900 : 2400);
            z.damageMultiplier = 1.6;
            z.targetX = z.x;
            z.targetY = z.y;
            this.particles.push({ x: z.x + 16, y: z.y - 24, text: "😮‍💨 ¡SE QUEDÓ SIN AIRE! ¡PEGALE! (x1.6)", color: "#fde047", life: 48, maxLife: 48, type: "text" });
          }
        } else if (z.dragonState === "exhausted") {
          z.damageMultiplier = 1.6;
          if (now >= z.dragonStateEndsAt) {
            z.damageMultiplier = 1.0;
            z.dragonState = "stalking";
            z.dragonStateEndsAt = now + (enraged ? 1300 : 1750);
            this.particles.push({ x: z.x + 16, y: z.y - 18, text: "🐉 ¡TOMÓ AIRE!", color: "#fb923c", life: 24, maxLife: 24, type: "text" });
          }
        }
      }

      // Slide zombie smoothly in pixel space (skip when dragon is executing custom dash/telegraph/exhausted)
      const dragonLocked = z.id === "abuela_dragon_boss" && z.dragonState && z.dragonState !== "stalking";
      if (!dragonLocked) {
        const dx = z.targetX - z.x;
        const dy = z.targetY - z.y;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
          const currentSpeed = (MapSystem.currentMapId === 20 && window.PoliceBattleEngine && this.checkLava(z.gridX, z.gridY)) ? z.speed * 0.5 : z.speed;
          z.x += Math.sign(dx) * currentSpeed;
          z.y += Math.sign(dy) * currentSpeed;
        } else {
          z.x = z.targetX;
          z.y = z.targetY;
        }
      }

      // Collect Nurse / Medkit Heal logic (+45 HP in Boss Arenas, +25 HP elsewhere!)
      if (z.type === "enfermera_pick") {
          const pd = Math.hypot(z.x - Player.x, z.y - Player.y);
          if (pd < 28) {
              const healAmt = (MapSystem.currentMapId === 27 || MapSystem.currentMapId === 28 || MapSystem.currentMapId === 29 || MapSystem.currentMapId === 34) ? 50 : 25;
              this.hp = Math.min(this.maxHp, this.hp + healAmt);
              this.updateHpBar();
              this.playAudio("sifon");
              collectedNurseIds.add(z.id);
              this.particles.push({ x: Player.x + 16, y: Player.y - 16, text: `+${healAmt} HP 💊`, color: "#4ade80", life: 30, maxLife: 30, type: "text" });
              if (window.showNotification) window.showNotification(`❤️ ¡Botiquín agarrado! +${healAmt} HP`);
          }
          return;
      }

      // Collect ONE Legendary Weapon in Final Boss Stage 2 (⚡ LANZA DE PROTONES AERONÁUTICA!)
      if (z.type === "lanza_protones_pick") {
          const pd = Math.hypot(z.x - Player.x, z.y - Player.y);
          if (pd < 32) {
              collectedNurseIds.add(z.id);
              let idx = this.weapons.findIndex((w) => w.id === "lanza_protones");
              if (idx === -1) {
                this.weapons.push({
                  id: "lanza_protones",
                  name: "LANZA PROTONES",
                  emoji: "⚡",
                  damage: 62,
                  range: 14,
                  cd: 360,
                  desc: "Rayo aeronáutico perforante legendario"
                });
                idx = this.weapons.length - 1;
              }
              this.activeWeaponIndex = idx;
              this.triggerScreenShake(16, 20);
              this.playAudio("crash");
              this.particles.push({ x: Player.x + 16, y: Player.y - 22, text: "⚡ ¡LANZA DE PROTONES EQUIPADA!", color: "#facc15", life: 50, maxLife: 50, type: "text" });
              if (window.showNotification) window.showNotification("⚡🔥 ¡ARMA LEGENDARIA EQUIPADA: LANZA DE PROTONES AERONÁUTICA! Atraviesa enemigos con daño masivo!");
              if (window.syncGameHUD) window.syncGameHUD();
          }
          return;
      }

      // Ranged Shooting logic (Drones, Ranged Officers, and Wave 5 Final Boss Comisario Alberto F.!)
      if (z.type === "dron_seguridad" && now - z.lastShootTime > 1850) {
        z.lastShootTime = now;
        const px = z.x + 16;
        const py = z.y + 16;
        const angle = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
        this.projectiles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * 6.2,
          vy: Math.sin(angle) * 6.2,
          damage: 11,
          type: "police_bullet",
          life: 62
        });
      } else if (z.type === "super_boss_policia") {
        // Boss shoots 3-bullet fan spread!
        if (now - z.lastShootTime > 1750) {
          z.lastShootTime = now;
          const px = z.x + 16;
          const py = z.y + 16;
          const baseAngle = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
          [-0.24, 0, 0.24].forEach((offset) => {
            this.projectiles.push({
              x: px,
              y: py,
              vx: Math.cos(baseAngle + offset) * 5.8,
              vy: Math.sin(baseAngle + offset) * 5.8,
              damage: 14,
              type: "police_bullet",
              life: 68
            });
          });
          this.particles.push({ x: px, y: py - 24, text: "🚨 ¡FUEGO A DISCRECIÓN!", color: "#f87171", life: 24, maxLife: 24, type: "text" });
        }
        // Boss deploys fresh tear-gas bomb every 5.5s!
        if (now - (z.lastSpecialTime || 0) > 5500 && window.PoliceBattleEngine) {
          z.lastSpecialTime = now;
          window.PoliceBattleEngine.lavaTiles.push({
            x: z.gridX,
            y: z.gridY,
            r: 4.2,
            lastDamageAt: 0,
            seed: Math.random() * Math.PI * 2
          });
          if (window.PoliceBattleEngine.lavaTiles.length > 14) {
            window.PoliceBattleEngine.lavaTiles.shift();
          }
          this.particles.push({ x: z.x + 16, y: z.y - 16, text: "☣️ ¡BOMBA DE GAS!", color: "#a3e635", life: 30, maxLife: 30, type: "text" });
        }
      } else if (z.type === "policia_ranged" && now - z.lastShootTime > 2300) {
        z.lastShootTime = now;
        const px = z.x + 16;
        const py = z.y + 16;
        const angle = Math.atan2((Player.y + 16) - py, (Player.x + 16) - px);
        this.projectiles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * 5.2,
          vy: Math.sin(angle) * 5.2,
          damage: 10,
          type: "police_bullet",
          life: 60
        });
      }

      const tickLimit =
        (z.id === "paco_boss" && z.isRematch)
          ? (z.phaseMode === "enraged_desperate" ? 240 : z.phaseMode === "turbo" ? 270 : z.phaseMode === "tank" ? 620 : 420)
          : (z.id === "paco_boss" && z.isEnraged) ? 460
          : (z.id === "abuela_dragon_boss" ? (z.isEnraged ? 340 : 480)
          : (z.id === "mago_esteban_boss" ? 540
          : (z.type === "motochorro_operativo" ? 260
          : (z.type === "super_boss_policia" ? 380
          : (z.type === "dron_seguridad" ? 440
          : (z.type === "infante_escudo" ? 760
          : (z.type === "super" ? 400 : (z.type === "tank" ? 1400 : 650))))))));
      if (!dragonLocked && now - z.lastMoveTime > tickLimit) {
        z.lastMoveTime = now;
        
        // Attack/Chase choice
        const gridDistX = Player.gridX - z.gridX;
        const gridDistY = Player.gridY - z.gridY;
        const totalDist = Math.abs(gridDistX) + Math.abs(gridDistY);
        
        if (totalDist <= 1) {
          // BITE / STRIKE RAMI!
          this.playAudio("bite");
          let baseDamage = Math.floor(Math.random() * 6) + 8; // 8-13 dmg
          if (z.id === "paco_boss" && z.isRematch) {
            baseDamage = z.phaseMode === "enraged_desperate" ? 20 : 15;
          } else if (z.id === "abuela_dragon_boss") {
            baseDamage = z.isEnraged ? 21 : 16;
          } else if (z.id === "mago_esteban_boss") {
            baseDamage = 14;
          } else if (z.type === "super_boss_policia") {
            baseDamage = 18;
          } else if (z.type === "infante_escudo") {
            baseDamage = 15;
          } else if (z.type === "motochorro_operativo") {
            baseDamage = 12;
          } else if (z.type === "super") {
            baseDamage = Math.floor(baseDamage * 1.8);
          }
          const dmg = baseDamage;
          this.hp -= dmg;
          this.triggerScreenShake(9, 12);
          this.updateHpBar();
          
          // Floating overlay on player
          this.particles.push({
            x: Player.x + 16,
            y: Player.y - 12,
            text: `-${dmg} HP! 😭`,
            color: "#ef4444",
            life: 25,
            maxLife: 25,
            type: "text"
          });
          
          if (this.hp <= 0) {
            this.handlePlayerDeath();
            return;
          }
        } else {
          // Smart 4-way detour pathfinding so enemies NEVER get stuck on walls!
          const ignoreWalls = z.type === "dron_seguridad";
          const step = this.computeSmartStep(
            z.gridX,
            z.gridY,
            Player.gridX,
            Player.gridY,
            z.detourSign || 1,
            ignoreWalls
          );
          z.detourSign = step.detourSign;
          const nextGx = step.gx;
          const nextGy = step.gy;
          
          // Avoid stepping on another zombie during final alignment (drones can fly over ground foes)
          const isSlotFree = ignoreWalls || !this.zombies.some(other => other.id !== z.id && other.gridX === nextGx && other.gridY === nextGy);
          if (isSlotFree && (nextGx !== z.gridX || nextGy !== z.gridY)) {
            z.gridX = nextGx;
            z.gridY = nextGy;
            z.targetX = nextGx * TILE_SIZE;
            z.targetY = nextGy * TILE_SIZE;
          } else {
            z.detourSign = -(z.detourSign || 1);
          }
        }
      }
    });
    if (collectedNurseIds.size > 0) {
      this.zombies = this.zombies.filter(z => !collectedNurseIds.has(z.id));
    }

    // 3. Particles update
    this.particles.forEach((part) => {
      part.life--;
      if (part.type === "spark") {
        part.x += part.vx || 0;
        part.y += part.vy || 0;
      }
    });
    this.particles = this.particles.filter(p => p.life > 0);
  },

  draw: function(ctx, cameraX, cameraY, canvasWidth, canvasHeight) {
    const offsetX = Math.floor(canvasWidth / 2 - cameraX);
    const offsetY = Math.floor(canvasHeight / 2 - cameraY);

    // 0. Always draw Duende Miguel chaser even if combat isn't unlocked yet!
    if (this.miguelChaser) {
      const m = this.miguelChaser;
      const mx = m.x + offsetX;
      const my = m.y + offsetY;
      const bob = Math.abs(Math.sin(Date.now() / 95)) * 4;
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.38)";
      ctx.beginPath();
      ctx.ellipse(mx + 16, my + 30, 10, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(74, 222, 128, 0.28)";
      ctx.beginPath();
      ctx.arc(mx + 16, my + 16 - bob, 16, 0, Math.PI * 2);
      ctx.fill();
      const migImg = window.GameAssets && window.GameAssets.images && window.GameAssets.images.duende_miguel;
      if (migImg && migImg.complete && migImg.naturalWidth > 0) {
        ctx.drawImage(migImg, mx, my - bob, TILE_SIZE, TILE_SIZE);
      } else {
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(mx + 8, my + 8 - bob, 16, 18);
      }
      ctx.font = "bold 7px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(5, 46, 22, 0.9)";
      ctx.fillRect(mx - 14, my - 15 - bob, 60, 11);
      ctx.fillStyle = "#86efac";
      ctx.fillText("🧝‍♂️ DUENDE MIGUEL", mx + 16, my - 7 - bob);
      ctx.restore();
    }

    if (!this.isCombatUnlocked) return;

    // 1. Draw Reposera Sweep ring effect
    if (this.reposeraSweepAnimTimer > 0) {
      ctx.beginPath();
      ctx.arc(Player.x + 16 + offsetX, Player.y + 16 + offsetY, 42, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(148, 163, 184, ${this.reposeraSweepAnimTimer / 12})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // 1b. Draw Large Billowing Toxic Municipal Tear-Gas Clouds
    if (MapSystem.currentMapId === 20 && window.PoliceBattleEngine && window.PoliceBattleEngine.lavaTiles) {
      const tNow = Date.now();
      window.PoliceBattleEngine.lavaTiles.forEach(gas => {
        const cx = gas.x * TILE_SIZE + offsetX + 16;
        const cy = gas.y * TILE_SIZE + offsetY + 16;
        const rad = gas.r * TILE_SIZE;
        const pulse = 1 + Math.sin(tNow / 280 + (gas.seed || 0)) * 0.05;
        ctx.save();
        const grad = ctx.createRadialGradient(cx, cy, rad * 0.12, cx, cy, rad * pulse);
        grad.addColorStop(0, "rgba(163, 230, 53, 0.52)");
        grad.addColorStop(0.55, "rgba(101, 163, 13, 0.34)");
        grad.addColorStop(1, "rgba(22, 101, 52, 0.08)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(190, 242, 100, 0.55)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ecfccb";
        ctx.fillText("☣️", cx, cy + 4);
        ctx.restore();
      });
    }

    // 1c. Draw Boss Hazard Zones (Smoke / Arcane Runes / Dragon Fire Trails & Telegraphed Meteors)
    if (this.hazardZones && this.hazardZones.length > 0) {
      const drawNow = Date.now();
      this.hazardZones.forEach(hz => {
        ctx.save();
        if (hz.activatesAt && drawNow < hz.activatesAt) {
          // Expanding inner warning ring showing imminent meteor impact
          const totalTelegraph = Math.max(1, hz.activatesAt - (hz.createdAt || (hz.activatesAt - 950)));
          const progress = Math.max(0.08, Math.min(1, 1 - (hz.activatesAt - drawNow) / totalTelegraph));
          ctx.fillStyle = "rgba(250, 204, 21, 0.14)";
          ctx.beginPath();
          ctx.arc(hz.x + offsetX, hz.y + offsetY, hz.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2.2;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "rgba(239, 68, 68, 0.34)";
          ctx.beginPath();
          ctx.arc(hz.x + offsetX, hz.y + offsetY, hz.radius * progress, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = hz.fill || "rgba(234, 88, 12, 0.35)";
          ctx.beginPath();
          ctx.arc(hz.x + offsetX, hz.y + offsetY, hz.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = hz.stroke || "#facc15";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.stroke();
        }
        ctx.restore();
      });
    }

    // 1d. Draw Abuela Dragón Dash Runway Telegraph
    this.zombies.forEach((z) => {
      if (z.id === "abuela_dragon_boss" && z.dragonState === "telegraph_dash" && z.dashTargetX !== undefined) {
        ctx.save();
        ctx.strokeStyle = "rgba(249, 115, 22, 0.88)";
        ctx.lineWidth = 18;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(z.x + 16 + offsetX, z.y + 16 + offsetY);
        ctx.lineTo(z.dashTargetX + 16 + offsetX, z.dashTargetY + 16 + offsetY);
        ctx.stroke();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 1e. Draw Mayor's Allied Police Backup Officers
    if (Array.isArray(this.alliedCops) && this.alliedCops.length > 0) {
      const nowAlly = Date.now();
      this.alliedCops.forEach((ally) => {
        const ax = ally.x + offsetX;
        const ay = ally.y + offsetY;
        const bob = Math.sin(nowAlly / 110) * 1.5;
        ctx.save();
        // Friendly blue beacon aura
        ctx.fillStyle = "rgba(59, 130, 246, 0.28)";
        ctx.beginPath();
        ctx.arc(ax + 16, ay + 16, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#60a5fa";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Crisp allied cop body
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(ax + 8, ay + 12 + bob, 16, 11);
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(ax + 9, ay + 23 + bob, 5, 6);
        ctx.fillRect(ax + 18, ay + 23 + bob, 5, 6);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(ax + 10, ay + 4 + bob, 12, 8);
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(ax + 8, ay + 1 + bob, 16, 4);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(ax + 14, ay + 2 + bob, 4, 2);

        // Remaining time bar & badge
        const remFrac = Math.max(0, Math.min(1, (ally.expiresAt - nowAlly) / 25000));
        ctx.fillStyle = "#090b10";
        ctx.fillRect(ax + 4, ay - 6, 24, 3);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(ax + 5, ay - 5, 22 * remFrac, 1.5);
        ctx.font = "bold 6.5px sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#bae6fd";
        ctx.fillText("🚓 ALIADO", ax + 16, ay - 9);
        ctx.restore();
      });
    }

    // 2. Draw zombies & Police Battle Royale archetypes
    this.zombies.forEach((z) => {
      const zx = z.x + offsetX;
      const zy = z.y + offsetY;
      
      // Skip if offscreen (with padding to prevent clipping/flickering during screen shake)
      if (zx + TILE_SIZE < -TILE_SIZE || zx > canvasWidth + TILE_SIZE || zy + TILE_SIZE < -TILE_SIZE || zy > canvasHeight + TILE_SIZE) return;

      const scale = z.scale || 1.0;
      ctx.save();
      ctx.globalAlpha = z.spawnAlpha !== undefined ? z.spawnAlpha : 1.0;
      if (scale !== 1.0) {
        ctx.translate(zx + TILE_SIZE / 2, zy + TILE_SIZE / 2);
        ctx.scale(scale, scale);
        ctx.translate(-(zx + TILE_SIZE / 2), -(zy + TILE_SIZE / 2));
      }

      const isTank = z.type === 'tank';
      const isSuper = z.type === 'super';
      const isPaco = z.type === 'paco' || z.type === 'paco_fight';
      const isMago = z.type === 'mago_esteban' || z.type === 'mago_esteban_p2';
      const isAbadSibling = z.type === 'hermano_abad_mayor' || z.type === 'hermana_abad' || z.type === 'hermano_abad_menor';
      const isProductor = z.type === 'productor_chanta' || z.type === 'patovica_chanta';
      const isCaballero = z.type === 'caballero_armadura';
      const isFinaleMinion = z.type === 'sombra_rutina' || z.type === 'centinela_sillon' || z.type === 'cuervo_cucu' || z.type === 'eco_excusa';
      const isDragon = z.type === 'abuela_dragon';
      const isAsamblea = z.type === 'asamblea_militante' || z.type === 'asamblea_boss';
      const isBaStreetFoe =
        z.type === 'motochorro_ba' ||
        z.type === 'trapito_boss' ||
        z.type === 'hipster_palermo' ||
        z.type === 'barista_boss' ||
        z.type === 'compadrito_ba' ||
        z.type === 'guapo_boss';
      const isMoto = z.type === 'motochorro_operativo';
      const isDrone = z.type === 'dron_seguridad';
      const isShield = z.type === 'infante_escudo';
      const isPolicia = z.type.includes('policia') || isMoto || isDrone || isShield;
      const isBoss = z.type === 'super_boss_policia';
      const isNurse = z.type === 'enfermera_pick';
      const isProtonPick = z.type === 'lanza_protones_pick';

      if (isNurse) {
          const pulse = Math.sin(Date.now() / 180) * 2;
          ctx.fillStyle = "rgba(34, 197, 94, 0.3)";
          ctx.beginPath();
          ctx.arc(zx + 16, zy + 16, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(zx + 8, zy + 8 + pulse, 16, 16);
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(zx + 14, zy + 10 + pulse, 4, 12);
          ctx.fillRect(zx + 10, zy + 14 + pulse, 12, 4);
          ctx.fillStyle = "#4ade80";
          ctx.font = "bold 8px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("💊 +HP", zx + 16, zy - 2 + pulse);
          ctx.restore();
          return;
      }

      if (isProtonPick) {
          const bounce = Math.sin(Date.now() / 150) * 3;
          ctx.save();
          ctx.shadowColor = "#38bdf8";
          ctx.shadowBlur = 16;
          ctx.fillStyle = "rgba(250, 204, 21, 0.32)";
          ctx.beginPath();
          ctx.arc(zx + 16, zy + 16 + bounce, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#facc15";
          ctx.fillRect(zx + 4, zy + 13 + bounce, 24, 6);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(zx + 22, zy + 10 + bounce, 8, 12);
          ctx.font = "bold 9px sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#fef08a";
          ctx.fillText("⚡ LANZA PROTONES", zx + 16, zy - 6 + bounce);
          ctx.restore();
          ctx.restore();
          return;
      }

      // Ground shadow under feet
      ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
      ctx.beginPath();
      ctx.ellipse(zx + 16, zy + 30, isDrone ? 7 : 9, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic Boss & Archetype Auras
      if (isCaballero) {
        const st = window.finalBossStage || 1;
        const pulse = 0.34 + Math.sin(Date.now() / 90) * 0.16;
        ctx.fillStyle = st === 3 ? `rgba(239, 68, 68, ${pulse + 0.12})` : st === 2 ? `rgba(168, 85, 247, ${pulse})` : `rgba(250, 204, 21, ${pulse})`;
        ctx.beginPath();
        ctx.arc(zx + 16, zy + 16, 23, 0, Math.PI * 2);
        ctx.fill();
      } else if (isBoss) {
        const flashBlue = Math.floor(Date.now() / 160) % 2 === 0;
        ctx.fillStyle = flashBlue ? "rgba(59, 130, 246, 0.36)" : "rgba(239, 68, 68, 0.36)";
        ctx.beginPath();
        ctx.arc(zx + 16, zy + 16, 20, 0, Math.PI * 2);
        ctx.fill();
      } else if (isPaco && (z.isEnraged || z.isRematch)) {
        const pulse = 0.28 + Math.sin(Date.now() / 100) * 0.14;
        ctx.fillStyle =
          z.phaseMode === "turbo" ? `rgba(56, 189, 248, ${pulse})` :
          z.phaseMode === "tank" ? `rgba(250, 204, 21, ${pulse})` :
          `rgba(239, 68, 68, ${pulse})`;
        ctx.beginPath();
        ctx.arc(zx + 16, zy + 16, 18, 0, Math.PI * 2);
        ctx.fill();
      } else if (isMago || isAbadSibling) {
        const pulse = 0.3 + Math.sin(Date.now() / 130) * 0.14;
        const tripped = z.tripUntil && Date.now() < z.tripUntil;
        ctx.fillStyle = tripped ? `rgba(250, 204, 21, ${pulse + 0.18})` : isAbadSibling ? `rgba(56, 189, 248, ${pulse})` : `rgba(168, 85, 247, ${pulse})`;
        ctx.beginPath();
        ctx.arc(zx + 16, zy + 16, isMago ? 20 : 14, 0, Math.PI * 2);
        ctx.fill();
      } else if (isProductor) {
        ctx.fillStyle = "rgba(234, 179, 8, 0.32)";
        ctx.beginPath();
        ctx.arc(zx + 16, zy + 16, 18, 0, Math.PI * 2);
        ctx.fill();
      } else if (isDragon) {
        const pulse = 0.32 + Math.sin(Date.now() / 100) * 0.16;
        if (z.dragonState === "exhausted") {
          ctx.fillStyle = `rgba(253, 224, 71, ${pulse + 0.15})`;
        } else if (z.dragonState === "telegraph_dash" || z.dragonState === "dragon_dash") {
          ctx.fillStyle = `rgba(239, 68, 68, ${pulse + 0.22})`;
        } else {
          ctx.fillStyle = `rgba(234, 88, 12, ${pulse})`;
        }
        ctx.beginPath();
        ctx.arc(zx + 16, zy + 16, 22, 0, Math.PI * 2);
        ctx.fill();
      } else if (isAsamblea) {
        const pulse = 0.28 + Math.sin(Date.now() / 120) * 0.14;
        const shielded = z.shieldUntil && Date.now() < z.shieldUntil;
        const vuln = z.vulnUntil && Date.now() < z.vulnUntil;
        ctx.fillStyle = shielded
          ? `rgba(56, 189, 248, ${pulse + 0.2})`
          : vuln
          ? `rgba(250, 204, 21, ${pulse + 0.18})`
          : `rgba(220, 38, 38, ${pulse})`;
        ctx.beginPath();
        ctx.arc(zx + 16, zy + 16, z.type === "asamblea_boss" ? 21 : 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle shambling step bob when moving
      const shambleY = isDrone || z.type === "cuervo_cucu"
        ? Math.sin(Date.now() / 140) * 3 - 4
        : (z.x !== z.targetX || z.y !== z.targetY)
        ? Math.sin(Date.now() / 110 + (z.stepSeed || 0)) * 1.4
        : 0;

      let drawnAsSvg = false;
      const imgs = window.GameAssets && window.GameAssets.images;
      if (imgs && !isCaballero && !isFinaleMinion && !isBaStreetFoe) {
        let spriteImg = null;
        if (isPaco && imgs.paco_fight) {
          spriteImg = imgs.paco_fight;
        } else if ((isMago || isAbadSibling) && imgs.mago_esteban) {
          spriteImg = imgs.mago_esteban;
        } else if (isProductor && imgs.nacho) {
          spriteImg = imgs.nacho;
        } else if (isDragon && imgs.abuela_dragon) {
          spriteImg = imgs.abuela_dragon;
        } else if (isAsamblea && imgs.asambleista) {
          spriteImg = imgs.asambleista;
        } else if (!isPolicia) {
          if (isSuper && imgs.zombie_super) spriteImg = imgs.zombie_super;
          else if (isTank && imgs.zombie_tank) spriteImg = imgs.zombie_tank;
          else if (imgs.zombie_normal) spriteImg = imgs.zombie_normal;
        }
        if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
          ctx.drawImage(spriteImg, zx, zy + shambleY, TILE_SIZE, TILE_SIZE);
          drawnAsSvg = true;
        }
      }

      if (!drawnAsSvg) {
        if (isCaballero) {
          // Dark-Gold Armored Knight (Shadow Rami!)
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(zx + 6, zy + 10 + shambleY, 20, 15);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(zx + 6, zy + 10 + shambleY, 20, 3);
          ctx.fillRect(zx + 14, zy + 13 + shambleY, 4, 12);
          // Metallic Knight Helmet + Glowing Visor
          ctx.fillStyle = "#334155";
          ctx.fillRect(zx + 8, zy + 1 + shambleY, 16, 10);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(zx + 13, zy - 3 + shambleY, 6, 4);
          ctx.fillStyle = (window.finalBossStage || 1) >= 3 ? "#ef4444" : "#38bdf8";
          ctx.fillRect(zx + 10, zy + 5 + shambleY, 12, 3);
          // Broadsword
          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(zx + 26, zy + 2 + shambleY, 4, 20);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(zx + 24, zy + 16 + shambleY, 8, 3);
        } else if (z.type === "cuervo_cucu") {
          // Flying dark Cucú crow minion
          ctx.fillStyle = "#78350f";
          ctx.fillRect(zx + 4, zy + 12 + shambleY, 24, 7);
          ctx.fillStyle = "#f59e0b";
          ctx.fillRect(zx + 12, zy + 8 + shambleY, 8, 8);
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(zx + 14, zy + 10 + shambleY, 4, 2);
        } else if (isFinaleMinion) {
          // Shadow Doubt / Routine / Excuse constructs
          ctx.fillStyle = z.type === "centinela_sillon" ? "#475569" : z.type === "eco_excusa" ? "#7c3aed" : "#312e81";
          ctx.fillRect(zx + 7, zy + 9 + shambleY, 18, 16);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(zx + 9, zy + 2 + shambleY, 14, 8);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(zx + 11, zy + 5 + shambleY, 3, 2);
          ctx.fillRect(zx + 18, zy + 5 + shambleY, 3, 2);
        } else if (isDrone) {
          ctx.fillStyle = "#334155";
          ctx.fillRect(zx + 5, zy + 11 + shambleY, 22, 8);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(zx + 2, zy + 8 + shambleY, 7, 3);
          ctx.fillRect(zx + 23, zy + 8 + shambleY, 7, 3);
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(zx + 16, zy + 15 + shambleY, 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (isMoto) {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(zx + 5, zy + 20 + shambleY, 22, 7);
          ctx.fillStyle = "#dc2626";
          ctx.fillRect(zx + 9, zy + 10 + shambleY, 14, 10);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(zx + 10, zy + 3 + shambleY, 12, 8);
          ctx.fillStyle = "#111827";
          ctx.fillRect(zx + 12, zy + 6 + shambleY, 8, 3);
        } else if (isShield) {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(zx + 7, zy + 10 + shambleY, 18, 14);
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(zx + 9, zy + 3 + shambleY, 14, 8);
          ctx.fillStyle = "rgba(56, 189, 248, 0.65)";
          ctx.fillRect(zx + 3, zy + 7 + shambleY, 8, 18);
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 1;
          ctx.strokeRect(zx + 3, zy + 7 + shambleY, 8, 18);
        } else {
          ctx.fillStyle = isBoss ? "#0f172a" : (isPolicia ? "#2563eb" : "#4ade80");
          ctx.fillRect(zx + 8, zy + 12 + shambleY, 16, 11);
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(zx + 9, zy + 23 + shambleY, 5, 6);
          ctx.fillRect(zx + 18, zy + 23 + shambleY, 5, 6);
          ctx.fillStyle = isPolicia ? "#ffdbac" : "#86efac";
          ctx.fillRect(zx + 10, zy + 4 + shambleY, 12, 8);
          ctx.fillStyle = isBoss ? "#991b1b" : (isPolicia ? "#172554" : "#334155");
          ctx.fillRect(zx + 8, zy + 2 + shambleY, 16, 3);
          if (isBoss) {
            ctx.fillStyle = "#facc15";
            ctx.fillRect(zx + 13, zy + 2 + shambleY, 6, 2);
            ctx.fillRect(zx + 10, zy + 14 + shambleY, 12, 2);
          }
        }
        if (isBaStreetFoe) {
          // Crisp Buenos Aires street-fighter pixel sprites
          const bodyColor =
            z.type === "trapito_boss" ? "#f97316" :
            z.type === "motochorro_ba" ? "#1e293b" :
            z.type === "barista_boss" ? "#3b0764" :
            z.type === "hipster_palermo" ? "#6d28d9" :
            z.type === "guapo_boss" ? "#111827" : "#334155";
          const accentColor =
            z.type === "trapito_boss" ? "#fde047" :
            z.type === "motochorro_ba" ? "#ef4444" :
            z.type === "barista_boss" ? "#c084fc" :
            z.type === "hipster_palermo" ? "#38bdf8" :
            z.type === "guapo_boss" ? "#ef4444" : "#facc15";
          ctx.fillStyle = bodyColor;
          ctx.fillRect(zx + 7, zy + 11 + shambleY, 18, 12);
          ctx.fillStyle = accentColor;
          ctx.fillRect(zx + 7, zy + 15 + shambleY, 18, 3);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(zx + 8, zy + 23 + shambleY, 5, 6);
          ctx.fillRect(zx + 19, zy + 23 + shambleY, 5, 6);
          ctx.fillStyle = "#fde68a";
          ctx.fillRect(zx + 10, zy + 3 + shambleY, 12, 8);
          ctx.fillStyle = "#111827";
          ctx.fillRect(zx + 8, zy + 1 + shambleY, 16, 3);
          ctx.fillRect(zx + 12, zy + 6 + shambleY, 2, 2);
          ctx.fillRect(zx + 18, zy + 6 + shambleY, 2, 2);
        }
      }

      // Draw Boss & Special Archetype Name Tags
      if (isBoss || isPaco || isMago || isAbadSibling || isProductor || isCaballero || isFinaleMinion || isDragon || isMoto || isDrone || isShield || isBaStreetFoe) {
          ctx.save();
          ctx.textAlign = "center";
          ctx.font = isBoss || isPaco || isMago || isDragon || isCaballero || z.type === "trapito_boss" || z.type === "barista_boss" || z.type === "guapo_boss" ? "bold 9px sans-serif" : "bold 7px sans-serif";
          let text = "🚨 COMISARIO ALBERTO F.";
          let tagColor = "#fbbf24";
          if (z.type === "trapito_boss") { text = "🦺 JEFE TRAPITO 9 DE JULIO"; tagColor = "#fb923c"; }
          else if (z.type === "motochorro_ba") { text = "🏍️ MOTO OBELISCO"; tagColor = "#f87171"; }
          else if (z.type === "barista_boss") { text = "☕ GRAN BARISTA DE FRASCO"; tagColor = "#e879f9"; }
          else if (z.type === "hipster_palermo") { text = "🧣 HIPSTER SOHO"; tagColor = "#c4b5fd"; }
          else if (z.type === "guapo_boss") { text = "🎩 EL GUAPO DE CAMINITO"; tagColor = "#facc15"; }
          else if (z.type === "compadrito_ba") { text = "🗡️ COMPADRITO"; tagColor = "#fda4af"; }
          else if (isCaballero) { text = `⚔️ CABALLERO (ETAPA ${window.finalBossStage || 1}/3)`; tagColor = "#facc15"; }
          else if (z.type === "sombra_rutina") { text = "🌑 RUTINA"; tagColor = "#a5b4fc"; }
          else if (z.type === "centinela_sillon") { text = "🛋️ CONFORT"; tagColor = "#cbd5e1"; }
          else if (z.type === "cuervo_cucu") { text = "🦅 CUCÚ"; tagColor = "#fbbf24"; }
          else if (z.type === "eco_excusa") { text = "💭 EXCUSA"; tagColor = "#c084fc"; }
          else if (z.type === "hermano_abad_mayor") { text = "🧙‍♂️ HNO ABAD MAYOR"; tagColor = "#93c5fd"; }
          else if (z.type === "hermana_abad") { text = "👧 HNA ABAD"; tagColor = "#f9a8d4"; }
          else if (z.type === "hermano_abad_menor") { text = "👦 HNIT0 ABAD"; tagColor = "#67e8f9"; }
          else if (z.type === "productor_chanta") { text = "🕶️ PRODUCTOR CHANTA"; tagColor = "#fde047"; }
          else if (z.type === "patovica_chanta") { text = "💪 PATOVICA"; tagColor = "#fb923c"; }
          else if (isMoto) { text = "⚡ MOTOPIBE"; tagColor = "#facc15"; }
          else if (isDrone) { text = "🛸 DRON LÁSER"; tagColor = "#38bdf8"; }
          else if (isShield) { text = "🛡️ INFANTE"; tagColor = "#93c5fd"; }
          else if (isPaco) {
            if (z.isRematch) {
              text = z.phaseMode === "enraged_desperate" ? "⚡ PACO OVERDRIVE" :
                     z.phaseMode === "turbo" ? "⚡ PACO TURBO 110" :
                     z.phaseMode === "tank" ? "🛡️ PACO CORAZA" : "🔥 PACO REVANCHA";
              tagColor = z.phaseMode === "turbo" ? "#38bdf8" : z.phaseMode === "tank" ? "#fde047" : "#fb923c";
            } else {
              text = z.isEnraged ? "🔥 PACO ENFURECIDO" : "PACO BICHORDO";
              tagColor = z.isEnraged ? "#fb923c" : "#f87171";
            }
          } else if (isMago) {
            text = z.id === "mago_esteban_p2_boss" ? "⚡ ESTEBAN FASE 2" : z.isEnraged ? "🔮 MAGO ESTEBAN SUPREMO" : "🧙‍♂️ MAGO ESTEBAN";
            tagColor = "#d8b4fe";
          } else if (isDragon) {
            text = z.isEnraged ? "🔥 ABUELA DRAGÓN INFERNAL" : "🐉 LA ABUELA DRAGÓN";
            tagColor = "#fb923c";
          }
          const textWidth = ctx.measureText(text).width;
          const bgWidth = textWidth + 10;
          const bgHeight = 13;
          const bgX = zx + 16 - bgWidth / 2;
          const bgY = zy - 22;
          ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
          ctx.fillRect(bgX, bgY, bgWidth, bgHeight);
          ctx.fillStyle = tagColor;
          ctx.fillText(text, zx + 16, zy - 12);
          ctx.restore();
      }

      // Show clean compact HP bar ONLY when damaged or boss
      if (z.hp < z.maxHp || isBoss || isPaco || isMago || isDragon || isCaballero || isProductor) {
        const hpPercent = Math.max(0, z.hp / z.maxHp);
        ctx.fillStyle = "#090b10";
        ctx.fillRect(zx + 5, zy - 6, TILE_SIZE - 10, 4);
        ctx.fillStyle = isCaballero ? "#facc15" : isMago ? "#a855f7" : (isDragon || (isPaco && z.isEnraged)) ? "#f97316" : "#ef4444";
        ctx.fillRect(zx + 6, zy - 5, (TILE_SIZE - 12) * hpPercent, 2);
      }

      ctx.restore();
    });

    // 2b. Draw ground items
    if (this.groundItems) {
      this.groundItems.forEach(item => {
        const ix = item.x + offsetX;
        const iy = item.y + offsetY;
        
        if (ix + TILE_SIZE < -TILE_SIZE || ix > canvasWidth + TILE_SIZE || iy + TILE_SIZE < -TILE_SIZE || iy > canvasHeight + TILE_SIZE) return;
        
        ctx.save();
        const bounce = Math.sin(Date.now() / 200) * 3;
        
        // draw shadow underneath
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(ix + 16, iy + 26, 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // draw glowing halo
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 8;
        
        // draw weapon emoji
        ctx.font = "20px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.weapon.emoji, ix + 16, iy + 14 + bounce);
        ctx.restore();
        
        ctx.save();
        ctx.font = "bold 6px 'Press Start 2P', monospace";
        ctx.fillStyle = "#fbbf24";
        ctx.textAlign = "center";
        ctx.fillText(item.weapon.name, ix + 16, iy - 2 + bounce);
        ctx.restore();
      });
    }

    // 3. Draw projectiles
    this.projectiles.forEach((proj) => {
      const px = proj.x + offsetX;
      const py = proj.y + offsetY;
      
      if (proj.type === "gomera") {
        // Drawing a round serrano gray pebble
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#94a3b8";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1;
        ctx.fill();
        ctx.stroke();
      } else if (proj.type === "sifon") {
        // Soda blue high-pressure spray
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
      } else if (proj.type === "ally_bullet") {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      } else if (proj.type === "metralleta_bullet") {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - proj.vx * 1.5, py - proj.vy * 1.5);
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();
      } else if (proj.type === "bazooka_bullet") {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((Date.now() / 150) % (Math.PI * 2));
        
        // spark trail particle effect
        if (Math.random() > 0.4) {
           this.particles.push({
             x: proj.x - proj.vx * 1.5,
             y: proj.y - proj.vy * 1.5,
             vx: (Math.random() - 0.5) * 2,
             vy: (Math.random() - 0.5) * 2,
             color: "#f97316", life: 8, maxLife: 8, type: "spark"
           });
        }
        
        ctx.fillStyle = "#22c55e"; // Prity green
        ctx.fillRect(-6, -10, 12, 20);
        ctx.fillStyle = "#f97316"; // Orange label
        ctx.fillRect(-6, -3, 12, 6);
        ctx.fillStyle = "#eeeeee"; // White bottle cap
        ctx.fillRect(-2, -13, 4, 3);
        ctx.restore();
      } else if (proj.type === "police_bullet") {
        // High-visibility glowing ammo stream
        ctx.save();
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 6;
        
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - proj.vx * 2, py - proj.vy * 2);
        ctx.strokeStyle = "#fbbf24"; // Bright gold bullet core
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.stroke();
        
        ctx.strokeStyle = "#38bdf8"; // cyan glow
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      } else if (proj.type === "paco_bullet") {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((Date.now() / 60) % (Math.PI * 2));
        ctx.shadowColor = "#f97316";
        ctx.shadowBlur = 8;
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(-4, -4, 8, 8);
        ctx.fillStyle = "#fde047";
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
      } else if (proj.type === "arcane_bullet") {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((Date.now() / 50) % (Math.PI * 2));
        ctx.shadowColor = "#a855f7";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#c084fc";
        ctx.fillRect(-5, -5, 10, 10);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
      } else if (proj.type === "proton_lance") {
        ctx.save();
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - proj.vx * 2.4, py - proj.vy * 2.4);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      } else if (proj.type === "dragon_fire") {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#fef08a";
        ctx.fill();
        ctx.restore();
      }
    });

    // 4. Draw damage numbers & text effects
    this.particles.forEach((part) => {
      const px = part.x + offsetX;
      const py = part.y + offsetY;
      
      if (part.type === "text") {
        ctx.fillStyle = part.color || "#fff";
        ctx.font = "bold 8px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText(part.text, px, py - (part.maxLife - part.life) * 0.4);
      } else if (part.type === "emoji") {
        ctx.font = "14px Arial";
        ctx.textAlign = "center";
        ctx.fillText(part.text, px, py);
      } else if (part.type === "spark") {
        ctx.fillStyle = part.color || "#ffb703";
        ctx.fillRect(px - 1, py - 1, 2, 2);
      }
    });

    // 5. Top-of-canvas Cinematic Boss HP Bar (Esteban P2, Producer, Armored Knight Final Boss!)
    const activeBigBoss = this.zombies.find(
      (z) => (z.id === "caballero_armadura_boss" || z.id === "mago_esteban_p2_boss" || z.type === "productor_chanta") && z.hp > 0
    );
    if (activeBigBoss) {
      ctx.save();
      const barW = Math.min(340, canvasWidth - 48);
      const barX = Math.floor((canvasWidth - barW) / 2);
      const barY = 14;
      const pct = Math.max(0, Math.min(1, activeBigBoss.hp / activeBigBoss.maxHp));
      const label =
        activeBigBoss.id === "caballero_armadura_boss"
          ? `⚔️ CABALLERO DE LA ARMADURA · ETAPA ${window.finalBossStage || 1}/3`
          : activeBigBoss.id === "mago_esteban_p2_boss"
          ? "⚡ MAGO ESTEBAN FASE 2 & HERMANOS ABAD"
          : "🕶️ PRODUCTOR HUMO VIP";
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(barX - 6, barY - 4, barW + 12, 28);
      ctx.strokeStyle = activeBigBoss.id === "caballero_armadura_boss" ? "#facc15" : "#c084fc";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barX - 6, barY - 4, barW + 12, 28);
      ctx.font = "bold 9px sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.fillText(label, canvasWidth / 2, barY + 7);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(barX, barY + 12, barW, 8);
      ctx.fillStyle = activeBigBoss.id === "caballero_armadura_boss" ? "#facc15" : "#a855f7";
      ctx.fillRect(barX, barY + 12, Math.floor(barW * pct), 8);
      ctx.restore();
    }

    // 6. Flying Cucú Cinematic Swoop Animation!
    const nowTs = Date.now();
    if (this.cucuFlyoverUntil && nowTs < this.cucuFlyoverUntil) {
      const prog = (nowTs - (this.cucuFlyoverStart || nowTs)) / 1800;
      const cx = -60 + (canvasWidth + 120) * prog;
      const cy = canvasHeight * 0.28 + Math.sin(prog * Math.PI * 3) * 26;
      ctx.save();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(cx - 26, cy - 8, 52, 16);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(cx - 38, cy - 18 + Math.sin(nowTs / 40) * 8, 28, 10);
      ctx.fillRect(cx + 10, cy - 18 - Math.sin(nowTs / 40) * 8, 28, 10);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(cx + 14, cy - 5, 6, 4);
      ctx.font = "bold 11px sans-serif";
      ctx.fillStyle = "#fef08a";
      ctx.textAlign = "center";
      ctx.fillText("🦅 ¡¡NO... RAMI!! ¡¡TÚ NO ERES DIGNO!!", cx, cy - 26);
      ctx.restore();
    }

    // 7. Final Blow Golden-White Impact Flash!
    if (this.finalBlowFlashUntil && nowTs < this.finalBlowFlashUntil) {
      const alpha = Math.max(0, Math.min(0.92, (this.finalBlowFlashUntil - nowTs) / 950));
      ctx.save();
      ctx.fillStyle = `rgba(254, 249, 195, ${alpha})`;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      ctx.restore();
    }

    // 5. Draw live weapon reload / pressure charge bar above Rami
    if (this.isCombatUnlocked && window.Player && this.weapons && this.weapons[this.activeWeaponIndex]) {
      const eq = this.weapons[this.activeWeaponIndex];
      const rInfo = this.getWeaponReloadInfo(eq.id, Date.now());
      if (rInfo.isReloading) {
        const rx = Math.round(Player.x + offsetX);
        const ry = Math.round(Player.y + offsetY) - 10;
        const barW = 30;
        const barH = 5;
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.fillRect(rx + 1, ry, barW, barH);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1;
        ctx.strokeRect(rx + 1, ry, barW, barH);
        ctx.fillStyle = eq.id === "sifon" ? "#38bdf8" : "#facc15";
        ctx.fillRect(rx + 2, ry + 1, Math.round((barW - 2) * rInfo.progress), barH - 2);
        ctx.restore();
      }
    }

    // 6. Draw prominent top-of-canvas Boss HP bar when Police Final Boss (Comisario Alberto F.) is active
    const policeBoss = this.zombies && this.zombies.find((z) => z.type === "super_boss_policia" && z.hp > 0);
    if (policeBoss) {
      const ratio = Math.max(0, Math.min(1, policeBoss.hp / (policeBoss.maxHp || 380)));
      const bw = Math.min(280, Math.floor(canvasWidth * 0.62));
      const bh = 10;
      const bx = Math.floor((canvasWidth - bw) / 2);
      const by = 48;
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(bx - 6, by - 16, bw + 12, bh + 22);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx - 6, by - 16, bw + 12, bh + 22);
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`🚨 COMISARIO ALBERTO F. · ${Math.ceil(policeBoss.hp)} / ${policeBoss.maxHp} HP`, bx + bw / 2, by - 5);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(bx + 1, by + 1, Math.round((bw - 2) * ratio), bh - 2);
      ctx.restore();
    }
  }
};

window.CombatSystem = CombatSystem;

// --- CRIPTOMONEDAS SERRANAS DE FIRENZE ---
window.CryptoSystem = {
    criptonicoPrice: 15,
    criptogianPrice: 35,
    criptonicoOwned: 0,
    criptogianOwned: 0,
    criptonicoTrend: 1, // 1 for up, -1 for down
    criptogianTrend: 1,
    nextHackDay: 3 + Math.floor(Math.random() * 3), // Random 2-4 days ahead silently
    pendingHackAlerts: [],

    scheduleNextHackDay: function(currentDay) {
        const safeDay = Math.max(1, Math.floor(currentDay || 1));
        return safeDay + 2 + Math.floor(Math.random() * 3); // 2, 3, or 4 days later
    },

    // Runs SILENTLY on day advance — zero toasts during exploration!
    // Rami only finds out when he enters Firenze to buy or sell crypto.
    checkDailyHack: function(currentDay) {
        const safeDay = Math.max(1, Math.floor(currentDay || 1));
        if (!this.nextHackDay || this.nextHackDay <= 0) {
            this.nextHackDay = this.scheduleNextHackDay(safeDay);
            return null;
        }
        if (safeDay < this.nextHackDay) return null;

        this.nextHackDay = this.scheduleNextHackDay(safeDay);

        const candidates = [];
        if (this.criptonicoOwned > 0) candidates.push("criptonico");
        if (this.criptogianOwned > 0) candidates.push("criptogian");
        if (candidates.length === 0) return null;

        const targetCoin = candidates[Math.floor(Math.random() * candidates.length)];
        const balance = targetCoin === "criptonico" ? this.criptonicoOwned : this.criptogianOwned;
        const lostAmount = Math.min(balance, Math.max(1, Math.min(3, Math.floor(balance * 0.2) || 1)));

        if (targetCoin === "criptonico") {
            this.criptonicoOwned = Math.max(0, this.criptonicoOwned - lostAmount);
        } else {
            this.criptogianOwned = Math.max(0, this.criptogianOwned - lostAmount);
        }

        const hackerTags = [
            "El Fantasma del San Roque",
            "Ciber-Trucho de la Terminal",
            "Bot Cuartetero 3000",
            "Phishing del Cucú"
        ];
        const incident = {
            coinId: targetCoin,
            coinLabel: targetCoin === "criptonico" ? "$CRIPTONICO" : "$CRYPTOGIAN",
            lostAmount: lostAmount,
            day: safeDay,
            hackerTag: hackerTags[Math.floor(Math.random() * hackerTags.length)]
        };
        if (!Array.isArray(this.pendingHackAlerts)) this.pendingHackAlerts = [];
        this.pendingHackAlerts.push(incident);
        return incident;
    },

    acknowledgeHackAlerts: function() {
        this.pendingHackAlerts = [];
    },

    updatePrices: function() {
        // Volatile Bitcoin-style fluctuation (-35% to +55%)
        const deltaC = (Math.random() * 0.90) - 0.35; // Range: [-35%, +55%]
        const deltaG = (Math.random() * 1.10) - 0.40; // Range: [-40%, +70%]

        const oldC = this.criptonicoPrice;
        const oldG = this.criptogianPrice;

        this.criptonicoPrice = Math.max(2, Math.floor(this.criptonicoPrice * (1 + deltaC)));
        this.criptogianPrice = Math.max(5, Math.floor(this.criptogianPrice * (1 + deltaG)));

        // Upper limits to avoid crazy numbers
        if (this.criptonicoPrice > 500) this.criptonicoPrice = Math.floor(250 + Math.random() * 100);
        if (this.criptogianPrice > 1000) this.criptogianPrice = Math.floor(450 + Math.random() * 200);

        this.criptonicoTrend = (this.criptonicoPrice >= oldC) ? 1 : -1;
        this.criptogianTrend = (this.criptogianPrice >= oldG) ? 1 : -1;
    }
};

// --- SANGUCHERÍA FIRENZE SHOP & CRYPTO SYSTEM ---
window.FirenzeShop = {
  active: false,
  elem: null,
  
  open: function() {
    if (this.active) return;
    this.active = true;
    window.isShopping = true;
    
    const hasPendingHack = window.CryptoSystem && Array.isArray(window.CryptoSystem.pendingHackAlerts) && window.CryptoSystem.pendingHackAlerts.length > 0;
    if (hasPendingHack && window.AudioEngine) {
      window.AudioEngine.play("ambush");
    } else {
      this.playRegisterSound();
    }
    this.render();
  },
  
  dismissHackAlerts: function() {
    if (window.CryptoSystem && window.CryptoSystem.acknowledgeHackAlerts) {
      window.CryptoSystem.acknowledgeHackAlerts();
    }
    this.render();
  },

  close: function(silent = false) {
    this.active = false;
    window.isShopping = false;
    // Clear seen hack alerts upon leaving the exchange terminal
    if (window.CryptoSystem && window.CryptoSystem.acknowledgeHackAlerts) {
      window.CryptoSystem.acknowledgeHackAlerts();
    }
    if (this.elem) {
      this.elem.remove();
      this.elem = null;
    }
    if (window.syncGameHUD) window.syncGameHUD();
    if (!silent && window.showNotification) {
      window.showNotification("¡Gracias por visitar Firenze! 😉");
    }
  },

  getItemCost: function(baseCost) {
    const vipStats = typeof window.getVipReputationStats === "function" ? window.getVipReputationStats() : null;
    const vipDiscount = vipStats ? (vipStats.firenzeDiscountPct || 0) : 0;
    const mayorDiscount = window.isMayorOfCarlosPaz ? 40 : 0;
    const totalPct = Math.min(50, Math.max(vipDiscount, mayorDiscount));
    return Math.max(1, Math.round(baseCost * (1 - totalPct / 100)));
  },

  buyItem: function(itemId) {
    if (!window.QuestSystem) return;

    let baseCost = 0;
    let name = "";
    let effectText = "";

    if (itemId === "sanguche") {
      baseCost = 15;
      name = "Sánguche de Milanesa Completo";
    } else if (itemId === "speed") {
      baseCost = 7;
      name = "Speed Helado de la Sierra";
    } else if (itemId === "amuleto") {
      if (window.CombatSystem && (window.CombatSystem.maxHp || 100) >= 150) {
        if (window.showNotification) window.showNotification("🦉 ¡Ya tenés el Amuleto del Cucú Dorado equipado!");
        this.flashStatus("Amuleto ya adquirido", "blue");
        return;
      }
      baseCost = 45;
      name = "Amuleto del Cucú Dorado";
    }

    const cost = this.getItemCost(baseCost);

    if (window.QuestSystem.ortizasCollected < cost) {
      if (window.showNotification) window.showNotification("❌ ¡No te alcanzan las Ortizas, culiau!");
      this.flashStatus("Falta plata...", "red");
      return;
    }

    if (itemId === "sanguche") {
      if (window.CombatSystem) {
        window.CombatSystem.hp = window.CombatSystem.maxHp || 100;
        window.CombatSystem.updateHpBar();
      }
      if (window.npcFavors && window.npcFavors.favor_paco_milanese === "accepted") {
        window.hasMilanesaForPaco = true;
        effectText = "¡HP 100% + guardaste el sánguche para Paco! 🥪🔥";
      } else {
        effectText = "¡Furia Milanesa! HP al 100% 🥪🔥";
      }
    } else if (itemId === "speed") {
      if (window.CombatSystem) {
        window.CombatSystem.hp = Math.min(window.CombatSystem.maxHp || 100, window.CombatSystem.hp + 45);
        window.CombatSystem.updateHpBar();
      }
      if (window.npcFavors && window.npcFavors.favor_gian_speed === "accepted") {
        window.hasSpeedForGian = true;
        effectText = "¡+45 HP + guardaste un Speed helado para Gian! ⚡❄️";
      } else {
        effectText = "¡Subidón de cafeína! +45 HP ⚡❄️";
      }
    } else if (itemId === "amuleto") {
      if (window.CombatSystem) {
        window.CombatSystem.maxHp = 150;
        window.CombatSystem.hp = 150;
        window.CombatSystem.updateHpBar();
      }
      effectText = "¡Max HP permanente aumentado a 150! 🦉✨";
    }

    window.QuestSystem.spendOrtizas(cost);
    if (window.syncGameHUD) window.syncGameHUD();

    this.playRegisterSound();
    if (window.showNotification) window.showNotification(`Compraste: ${name} (-${cost} Ort.). ${effectText}`);
    this.flashStatus(`¡Compraste ${name}!`, "green");
    this.render();
  },

  buyCrypto: function(coinId, amount) {
    if (!window.CryptoSystem || !window.QuestSystem) return;

    const price = coinId === "criptonico" ? window.CryptoSystem.criptonicoPrice : window.CryptoSystem.criptogianPrice;

    if (amount === "max") {
      amount = Math.floor(window.QuestSystem.ortizasCollected / price);
    }
    amount = parseInt(amount);
    if (isNaN(amount) || amount <= 0) {
      this.flashStatus("Cantidad inválida", "red");
      return;
    }

    const totalCost = price * amount;
    if (window.QuestSystem.ortizasCollected < totalCost) {
      if (window.showNotification) window.showNotification("❌ ¡Ocupás más Ortizas, culiau!");
      this.flashStatus("Ortizas insuficientes", "red");
      return;
    }

    window.QuestSystem.spendOrtizas(totalCost);
    if (coinId === "criptonico") {
      window.CryptoSystem.criptonicoOwned += amount;
    } else {
      window.CryptoSystem.criptogianOwned += amount;
    }

    if (window.syncGameHUD) window.syncGameHUD();
    this.playRegisterSound();
    this.flashStatus(`Compraste +${amount} ${coinId === "criptonico" ? "Críptónicos" : "CriptoGians"}!`, "green");
    this.render();
  },

  sellCrypto: function(coinId, amount) {
    if (!window.CryptoSystem || !window.QuestSystem) return;

    const price = coinId === "criptonico" ? window.CryptoSystem.criptonicoPrice : window.CryptoSystem.criptogianPrice;
    const owned = coinId === "criptonico" ? window.CryptoSystem.criptonicoOwned : window.CryptoSystem.criptogianOwned;

    if (amount === "max") {
      amount = owned;
    }
    amount = parseInt(amount);
    if (isNaN(amount) || amount <= 0) {
      this.flashStatus("Cantidad inválida", "red");
      return;
    }

    if (owned < amount) {
      if (window.showNotification) window.showNotification("❌ ¡No tenés esa cantidad!");
      this.flashStatus("Saldo insuficiente", "red");
      return;
    }

    if (coinId === "criptonico") {
      window.CryptoSystem.criptonicoOwned -= amount;
    } else {
      window.CryptoSystem.criptogianOwned -= amount;
    }

    const revenue = price * amount;
    window.QuestSystem.addOrtizas(revenue, true);

    if (window.syncGameHUD) window.syncGameHUD();
    this.playRegisterSound();
    this.flashStatus(`Vendiste ${amount} por ${revenue} Ortizas! 💸`, "green");
    this.render();
  },

  fluctuateCryptoManual: function() {
    if (!window.CryptoSystem) return;
    window.CryptoSystem.updatePrices();
    this.playRegisterSound();
    this.flashStatus("¡Mercado Fluctuado! 📊🚀", "blue");
    this.render();
  },

  playRegisterSound: function() {
    if (window.AudioEngine) {
      window.AudioEngine.play("register");
    }
  },

  flashStatus: function(text, color) {
    const st = document.getElementById("firenze-status-banner");
    if (st) {
      st.textContent = text;
      st.className = "p-2 text-center font-bold text-xs rounded border-2 ";
      if (color === "green") {
        st.className += "bg-emerald-950/80 text-emerald-300 border-emerald-500";
      } else if (color === "red") {
        st.className += "bg-rose-950/80 text-rose-300 border-rose-500";
      } else {
        st.className += "bg-sky-950/80 text-sky-300 border-sky-500";
      }
    }
  },

  render: function() {
    let container = document.getElementById("game-container");
    if (!container) return;

    if (!this.elem) {
      this.elem = document.createElement("div");
      this.elem.id = "firenze-shop-overlay";
      this.elem.className = "absolute inset-0 bg-black/95 z-[3000] flex flex-col p-4 md:p-6 font-sans text-white overflow-y-auto";
      container.appendChild(this.elem);
    }

    const ortizas = window.QuestSystem ? window.QuestSystem.ortizasCollected : 0;
    const hp = window.CombatSystem ? Math.round(window.CombatSystem.hp) : 100;
    const maxHp = (window.CombatSystem && window.CombatSystem.maxHp) ? window.CombatSystem.maxHp : 100;
    const hasAmuleto = maxHp >= 150;

    const cOwned = window.CryptoSystem ? window.CryptoSystem.criptonicoOwned : 0;
    const gOwned = window.CryptoSystem ? window.CryptoSystem.criptogianOwned : 0;
    const cPrice = window.CryptoSystem ? window.CryptoSystem.criptonicoPrice : 15;
    const gPrice = window.CryptoSystem ? window.CryptoSystem.criptogianPrice : 35;

    const cTrend = (window.CryptoSystem && window.CryptoSystem.criptonicoTrend > 0) ? "📈" : "📉";
    const gTrend = (window.CryptoSystem && window.CryptoSystem.criptogianTrend > 0) ? "📈" : "📉";
    const cTrendColor = (window.CryptoSystem && window.CryptoSystem.criptonicoTrend > 0) ? "text-emerald-400" : "text-rose-400";
    const gTrendColor = (window.CryptoSystem && window.CryptoSystem.criptogianTrend > 0) ? "text-emerald-400" : "text-rose-400";
    const hackAlerts = (window.CryptoSystem && Array.isArray(window.CryptoSystem.pendingHackAlerts))
      ? window.CryptoSystem.pendingHackAlerts
      : [];
    const hackBannerHtml = hackAlerts.length > 0
      ? `
        <div id="firenze-hack-alert" class="bg-rose-950/90 border-2 border-rose-500 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-lg">
          <div class="space-y-1">
            <div class="text-xs font-extrabold text-rose-300 uppercase tracking-wider">🚨 ALERTA DE SEGURIDAD: ¡TE HACKEARON LA WALLET CRIPTO!</div>
            ${hackAlerts.map((inc) => `
              <div class="text-xs text-rose-100">
                • <b>Día ${inc.day}:</b> <i>${inc.hackerTag}</i> se metió a tu cuenta y te robó <b class="text-amber-300">-${inc.lostAmount} ${inc.coinLabel}</b> sin que te dieras cuenta.
              </div>
            `).join("")}
          </div>
          <button onclick="window.FirenzeShop.dismissHackAlerts()" class="shrink-0 min-h-[36px] px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap">
            Entendido
          </button>
        </div>
      `
      : "";

    this.elem.innerHTML = `
      <div class="w-full max-w-4xl mx-auto flex flex-col h-full justify-between gap-4">

        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between border-b border-orange-500/40 pb-3 gap-2">
          <div class="flex items-center gap-3">
            <span class="text-3xl">🥪</span>
            <div>
              <h1 class="text-xl font-bold text-orange-400 tracking-wide">SANGUCHERÍA FIRENZE</h1>
              <p class="text-xs text-gray-300 uppercase tracking-wider font-sans font-semibold">Terminal de Compras & Crypto del Cucú</p>
            </div>
          </div>

          <div class="flex items-center gap-4 bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-700 font-sans text-sm">
            <div class="flex items-center gap-1.5">
              <span>💰 Ortizas: <b class="text-amber-400 text-sm font-bold">${ortizas}</b></span>
            </div>
            <div class="w-px h-4 bg-zinc-700"></div>
            <div class="flex items-center gap-1.5">
              <span>💖 HP: <b class="text-rose-400 text-sm font-bold">${hp}/${maxHp}</b></span>
            </div>
          </div>
        </div>

        <!-- Mamá de Gian Banner -->
        <div class="bg-gradient-to-r from-orange-950/40 to-amber-950/40 p-3 rounded-lg border border-orange-500/20 flex flex-col sm:flex-row items-center gap-4">
          <div class="text-4xl">👩🏼✨🔥</div>
          <div class="text-center sm:text-left flex-1">
            <h3 class="text-base font-bold text-orange-300">Mamá de Gian</h3>
            <p class="text-sm text-gray-200 italic">"¡Hola Rami querido! No te me disocies, mi amor. Mirá mis precios calientes y hacete rico, gordi..."</p>
          </div>
          <button onclick="window.FirenzeShop.close()" class="w-full sm:w-auto min-h-[44px] px-4 py-2 bg-rose-600 hover:bg-rose-700 font-bold rounded-lg text-sm select-none shadow transition-all cursor-pointer whitespace-nowrap">
            🛑 VOLVER AL BARRIO
          </button>
        </div>

        ${hackBannerHtml}

        <!-- STATUS BANNER -->
        <div id="firenze-status-banner" class="p-2 text-center text-sm rounded border border-transparent bg-zinc-900/60 text-gray-300 font-sans">
          Seleccioná un producto o realizá una transacción cripto...
        </div>

        <!-- Main split -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto">

          <!-- LEFT: SANDWICH SHOP -->
          <div class="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex flex-col gap-3">
            <h2 class="text-xs font-bold tracking-wider text-zinc-300 uppercase font-sans border-b border-zinc-800 pb-1.5">🍕 Sánguches & Objetos Útiles</h2>

            <div class="flex items-center justify-between gap-2 p-2.5 bg-zinc-900 hover:bg-zinc-800/85 rounded-lg border border-zinc-800 transition-all">
              <div class="flex items-center gap-2.5">
                <span class="text-2xl">🥪</span>
                <div>
                  <h4 class="text-sm font-bold text-amber-100">Sánguche de Milanesa</h4>
                  <p class="text-xs text-zinc-300">Sana el 100% de tu HP de inmediato.</p>
                </div>
              </div>
              <button onclick="window.FirenzeShop.buyItem('sanguche')" class="min-h-[40px] px-3 py-1.5 bg-orange-600 hover:bg-orange-500 font-sans text-xs font-bold text-white rounded-lg cursor-pointer transition-all whitespace-nowrap shrink-0">
                ${this.getItemCost(15)} Ort.
              </button>
            </div>

            <div class="flex items-center justify-between gap-2 p-2.5 bg-zinc-900 hover:bg-zinc-800/85 rounded-lg border border-zinc-800 transition-all">
              <div class="flex items-center gap-2.5">
                <span class="text-2xl">⚡</span>
                <div>
                  <h4 class="text-sm font-bold text-amber-100">Speed de la Sierra</h4>
                  <p class="text-xs text-zinc-300">Bebida fría energizante. Sana +45 HP.</p>
                </div>
              </div>
              <button onclick="window.FirenzeShop.buyItem('speed')" class="min-h-[40px] px-3 py-1.5 bg-orange-600 hover:bg-orange-500 font-sans text-xs font-bold text-white rounded-lg cursor-pointer transition-all whitespace-nowrap shrink-0">
                ${this.getItemCost(7)} Ort.
              </button>
            </div>

            <div class="flex items-center justify-between gap-2 p-2.5 bg-zinc-900 hover:bg-zinc-800/85 rounded-lg border border-zinc-800 transition-all">
              <div class="flex items-center gap-2.5">
                <span class="text-2xl">🦉</span>
                <div>
                  <h4 class="text-sm font-bold text-yellow-400">Amuleto del Cucú Dorado</h4>
                  <p class="text-xs text-zinc-300">Sube tu HP máxima permanente a 150.</p>
                </div>
              </div>
              ${hasAmuleto ? `
                <span class="min-h-[40px] px-3 py-1.5 inline-flex items-center bg-emerald-900/60 border border-emerald-500/60 font-mono text-[11px] font-bold text-emerald-300 rounded whitespace-nowrap shrink-0">
                  ADQUIRIDO ✓
                </span>
              ` : `
                <button onclick="window.FirenzeShop.buyItem('amuleto')" class="min-h-[40px] px-3 py-1.5 bg-yellow-600 hover:bg-yellow-500 font-mono text-xs font-bold text-black rounded cursor-pointer transition-all whitespace-nowrap shrink-0">
                  ${this.getItemCost(45)} Ort.
                </button>
              `}
            </div>
          </div>

          <!-- RIGHT: CRYPTO TERMINAL -->
          <div class="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex flex-col gap-3">
            <div class="flex items-center justify-between border-b border-zinc-800 pb-1.5">
              <h2 class="text-xs font-bold tracking-widest text-zinc-400 uppercase font-mono">📊 Finanzas CriptoGians</h2>
              <button onclick="window.FirenzeShop.fluctuateCryptoManual()" class="min-h-[36px] px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-[11px] rounded border border-zinc-600 font-mono text-zinc-200 cursor-pointer whitespace-nowrap">
                ⚡ FLUCTUAR
              </button>
            </div>

            <!-- Criptonicos -->
            <div class="p-3 bg-zinc-900 rounded-lg border border-zinc-800 flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🟠</span>
                  <div>
                    <h4 class="text-xs font-bold text-zinc-100 font-mono">Criptónicos ($CRIPTONICO)</h4>
                    <p class="text-[11px] text-zinc-400 font-mono">Posees: <b class="text-amber-400 font-bold">${cOwned} CRIPT</b></p>
                  </div>
                </div>
                <div class="text-right font-mono text-xs">
                  <div class="text-zinc-400 text-[10px]">Precio</div>
                  <div class="text-xs font-bold text-zinc-100 flex items-center justify-end gap-1">
                    <span>${cPrice} Ort.</span>
                    <span class="${cTrendColor}">${cTrend}</span>
                  </div>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-1.5 mt-1 font-mono">
                <div class="flex gap-1">
                  <button onclick="window.FirenzeShop.buyCrypto('criptonico', 1)" class="flex-1 min-h-[38px] bg-emerald-700 hover:bg-emerald-600 text-xs py-1 rounded cursor-pointer font-bold">+1</button>
                  <button onclick="window.FirenzeShop.buyCrypto('criptonico', 5)" class="flex-1 min-h-[38px] bg-emerald-700 hover:bg-emerald-600 text-xs py-1 rounded cursor-pointer font-bold">+5</button>
                  <button onclick="window.FirenzeShop.buyCrypto('criptonico', 'max')" class="flex-1 min-h-[38px] bg-emerald-800 hover:bg-emerald-700 text-xs py-1 rounded cursor-pointer font-bold font-mono">MAX</button>
                </div>
                <div class="flex gap-1">
                  <button onclick="window.FirenzeShop.sellCrypto('criptonico', 1)" class="flex-1 min-h-[38px] bg-rose-800 hover:bg-rose-700 text-xs py-1 rounded cursor-pointer font-bold">-1</button>
                  <button onclick="window.FirenzeShop.sellCrypto('criptonico', 5)" class="flex-1 min-h-[38px] bg-rose-800 hover:bg-rose-700 text-xs py-1 rounded cursor-pointer font-bold">-5</button>
                  <button onclick="window.FirenzeShop.sellCrypto('criptonico', 'max')" class="flex-1 min-h-[38px] bg-rose-900 hover:bg-rose-800 text-xs py-1 rounded cursor-pointer font-bold font-mono">MAX</button>
                </div>
              </div>
            </div>

            <!-- Criptogians -->
            <div class="p-3 bg-zinc-900 rounded-lg border border-zinc-800 flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="text-xl">🟣</span>
                  <div>
                    <h4 class="text-xs font-bold text-zinc-100 font-mono">CriptoGians ($CRYPTOGIAN)</h4>
                    <p class="text-[11px] text-zinc-400 font-mono">Posees: <b class="text-purple-400 font-bold">${gOwned} GIAN</b></p>
                  </div>
                </div>
                <div class="text-right font-mono text-xs">
                  <div class="text-zinc-400 text-[10px]">Precio</div>
                  <div class="text-xs font-bold text-zinc-100 flex items-center justify-end gap-1">
                    <span>${gPrice} Ort.</span>
                    <span class="${gTrendColor}">${gTrend}</span>
                  </div>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-1.5 mt-1 font-mono">
                <div class="flex gap-1">
                  <button onclick="window.FirenzeShop.buyCrypto('criptogian', 1)" class="flex-1 min-h-[38px] bg-emerald-700 hover:bg-emerald-600 text-xs py-1 rounded cursor-pointer font-bold">+1</button>
                  <button onclick="window.FirenzeShop.buyCrypto('criptogian', 5)" class="flex-1 min-h-[38px] bg-emerald-700 hover:bg-emerald-600 text-xs py-1 rounded cursor-pointer font-bold">+5</button>
                  <button onclick="window.FirenzeShop.buyCrypto('criptogian', 'max')" class="flex-1 min-h-[38px] bg-emerald-800 hover:bg-emerald-700 text-xs py-1 rounded cursor-pointer font-bold font-mono">MAX</button>
                </div>
                <div class="flex gap-1">
                  <button onclick="window.FirenzeShop.sellCrypto('criptogian', 1)" class="flex-1 min-h-[38px] bg-rose-800 hover:bg-rose-700 text-xs py-1 rounded cursor-pointer font-bold">-1</button>
                  <button onclick="window.FirenzeShop.sellCrypto('criptogian', 5)" class="flex-1 min-h-[38px] bg-rose-800 hover:bg-rose-700 text-xs py-1 rounded cursor-pointer font-bold">-5</button>
                  <button onclick="window.FirenzeShop.sellCrypto('criptogian', 'max')" class="flex-1 min-h-[38px] bg-rose-900 hover:bg-rose-800 text-xs py-1 rounded cursor-pointer font-bold font-mono">MAX</button>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    `;
  }
};

window.SaveSystem = {
  save: function(slot, silent = false) {
    window.currentSaveSlot = slot;
    const data = {
      version: 2,
      mapId: MapSystem.currentMapId,
      hp: window.CombatSystem ? window.CombatSystem.hp : 100,
      maxHp: window.CombatSystem ? (window.CombatSystem.maxHp || 100) : 100,
      isCombatUnlocked: window.CombatSystem ? window.CombatSystem.isCombatUnlocked : false,
      isCombatEnabled: window.CombatSystem ? window.CombatSystem.isCombatEnabled : true,
      weapons: window.CombatSystem ? window.CombatSystem.weapons : null,
      activeWeaponIndex: window.CombatSystem ? window.CombatSystem.activeWeaponIndex : 0,
      tutorialZombiesKilled: window.CombatSystem ? window.CombatSystem.tutorialZombiesKilled : 0,
      hardZombiesSpawnedInPlaza: window.CombatSystem ? window.CombatSystem.hardZombiesSpawnedInPlaza : false,
      ortizas: window.QuestSystem ? window.QuestSystem.ortizasCollected : 0,
      questStarted: window.QuestSystem ? !!window.QuestSystem.hasStartedQuest : false,
      questCompleted: window.QuestSystem ? !!window.QuestSystem.completed : false,
      charmedGirls: window.QuestSystem && Array.isArray(window.QuestSystem.charmedGirls) ? [...window.QuestSystem.charmedGirls] : [],
      vipResolvedGirls: window.QuestSystem && window.QuestSystem.vipResolvedGirls ? { ...window.QuestSystem.vipResolvedGirls } : {},
      danyQuestState: window.QuestSystem ? window.QuestSystem.danyQuestState : 0,
      partyTalks: window.QuestSystem && window.QuestSystem.partyTalks ? Array.from(window.QuestSystem.partyTalks) : [],
      x: Player.x,
      y: Player.y,
      gridX: Player.gridX,
      gridY: Player.gridY,
      criptonicoOwned: window.CryptoSystem ? window.CryptoSystem.criptonicoOwned : 0,
      criptogianOwned: window.CryptoSystem ? window.CryptoSystem.criptogianOwned : 0,
      criptonicoPrice: window.CryptoSystem ? window.CryptoSystem.criptonicoPrice : 15,
      criptogianPrice: window.CryptoSystem ? window.CryptoSystem.criptogianPrice : 35,
      cryptoNextHackDay: window.CryptoSystem ? window.CryptoSystem.nextHackDay : 4,
      cryptoPendingHackAlerts: window.CryptoSystem && Array.isArray(window.CryptoSystem.pendingHackAlerts) ? [...window.CryptoSystem.pendingHackAlerts] : [],
      hasCellphone: !!window.hasCellphone,
      hasIanBeaten: !!window.hasIanBeaten,
      isEmmyBeaten: !!window.isEmmyBeaten,
      isNicoBeaten: !!window.isNicoBeaten,
      isGianBeaten: !!window.isGianBeaten,
      isPacoBeaten: !!window.isPacoBeaten,
      isNachoBeaten: !!window.isNachoBeaten,
      emmyGame1Won: !!window.emmyGame1Won,
      emmyGame1WinDay: window.emmyGame1WinDay || 0,
      emmyGame2Won: !!window.emmyGame2Won,
      emmyGame2WinDay: window.emmyGame2WinDay || 0,
      emmyGame3Won: !!window.emmyGame3Won,
      emmyMatchScheduledDay: window.emmyMatchScheduledDay || 0,
      emmyNextMatchDay: window.emmyNextMatchDay || 1,
      emmySelectedOpponent: window.emmySelectedOpponent || "patronato",
      futsalTournament: window.EmmyTournamentSync ? window.EmmyTournamentSync.read() : null,
      danyNextNightDay: window.danyNextNightDay || 0,
      danyPhotoshootDay: window.danyPhotoshootDay || 0,
      danyOutOfTownState: window.danyOutOfTownState || 0,
      danyCarQuestState: window.danyCarQuestState || 0,
      danyCarModel: window.danyCarModel || "",
      danyRoadTripStage: window.danyRoadTripStage || 0,
      danyRomanceCompleted: !!window.danyRomanceCompleted,
      danyRomanceVipBonus: window.danyRomanceVipBonus || 0,
      uritorcoUnlocked: !!window.uritorcoUnlocked,
      uritorcoQuestState: window.uritorcoQuestState || 0,
      npcFavors: window.npcFavors ? { ...window.npcFavors } : {},
      hasSpeedForGian: !!window.hasSpeedForGian,
      hasMilanesaForPaco: !!window.hasMilanesaForPaco,
      nicoPlazaKillsProgress: window.nicoPlazaKillsProgress || 0,
      _ciberEarnedToday: window._ciberEarnedToday || 0,
      _emmyTrainingWinsToday: window._emmyTrainingWinsToday || 0,
      _pacoFirstWinPaid: !!window._pacoFirstWinPaid,
      _pacoRematchFirstPaid: !!window._pacoRematchFirstPaid,
      _pacoRematchRewardDay: window._pacoRematchRewardDay || 0,
      _nicoPidRewardPaid: !!window._nicoPidRewardPaid,
      _gianEigenPaid: !!window._gianEigenPaid,
      _nachoWinPaid: !!window._nachoWinPaid,
      _danyPhotoFirstPaid: !!window._danyPhotoFirstPaid,
      _danyPhotoLastPaidDay: window._danyPhotoLastPaidDay || 0,
      _miguelBountyLastDay: window._miguelBountyLastDay || 0,
      _palermoCryptoBroPaid: !!window._palermoCryptoBroPaid,
      baObeliscoFightWon: !!window.baObeliscoFightWon,
      baPalermoFightWon: !!window.baPalermoFightWon,
      baCaminitoFightWon: !!window.baCaminitoFightWon,
      baObeliscoGameWon: !!window.baObeliscoGameWon,
      baPenalesGameWon: !!window.baPenalesGameWon,
      pacoFightCount: window.pacoFightCount || 0,
      isMayorOfCarlosPaz: !!window.isMayorOfCarlosPaz,
      lastMayorTaxDay: window.lastMayorTaxDay || 0,
      nicoMissionCompleted: !!window.nicoMissionCompleted,
      gianMissionCompleted: !!window.gianMissionCompleted,
      elonIntroSeen: !!window.elonIntroSeen,
      cordobaUnlocked: !!window.cordobaUnlocked,
      hasVisitedCordoba: !!window.hasVisitedCordoba,
      lastMayorBackupTime: window.CombatSystem ? (window.CombatSystem.lastMayorBackupTime || 0) : 0,
      rocketParts: Array.isArray(window.rocketParts) ? [...window.rocketParts] : [],
      grandmaDragonClueFound: !!window.grandmaDragonClueFound,
      grandmaDragonDefeated: !!window.grandmaDragonDefeated,
      magoEstebanDefeated: !!window.magoEstebanDefeated,
      rocketUnlocked: !!window.rocketUnlocked,
      hasWonFutsalCup: !!window.hasWonFutsalCup || !!window.isEmmyBeaten,
      mileiChallengeCompleted: !!window.mileiChallengeCompleted,
      pacoHasEscaped: !!window.pacoHasEscaped,
      nicoHackGaveOrtizas: !!window.nicoHackGaveOrtizas,
      gianTikTokGaveOrtizas: !!window.gianTikTokGaveOrtizas,
      cryptoSteps: window.cryptoSteps || 0,
      whatsappProgress: window.whatsappProgress || {},
      currentDay: window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1,
      currentPhase: window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentPhase : "mañana",
      phaseTimer: window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.phaseTimer : 0,
      upgrades: window.UpgradeSystem ? window.UpgradeSystem.getState() : null,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem(`rami_save_${slot}`, JSON.stringify(data));
    if (!silent && window.showNotification) {
      window.showNotification(`💾 Partida guardada en Slot ${slot}`);
    }
    if (typeof window.refreshSaveSlots === "function") {
      window.refreshSaveSlots();
    }
  },

  load: function(slot) {
    window.currentSaveSlot = slot;
    const data = localStorage.getItem(`rami_save_${slot}`);
    if (!data) {
      if (window.showNotification) window.showNotification("❌ Slot vacío");
      return;
    }
    try {
      const state = JSON.parse(data);
      if (!state || typeof state !== "object") {
        if (window.showNotification) window.showNotification("❌ Datos corruptos");
        return;
      }

      // Close open overlays cleanly
      window.isRamiSleeping = false;
      window.isShopping = false;
      window.isIanRaceActive = false;
      if (window.FirenzeShop && window.FirenzeShop.active) {
        window.FirenzeShop.close(true);
      }
      if (window.BossSystem) {
        window.BossSystem.active = false;
        window.BossSystem.hide();
      }
      if (window.DialogueEngine) {
        window.DialogueEngine.cancel();
      }
      if (window.toggleRamiPhone) {
        window.toggleRamiPhone(false);
      }

      if (window.MapSystem && window.MapSystem.resetWorldState) {
        window.MapSystem.resetWorldState();
      }

      const targetMapId = state.mapId !== undefined && state.mapId !== null ? state.mapId : 1;
      let gx = 8;
      let gy = 2;
      if (state.gridX !== undefined && state.gridX !== null) {
        gx = state.gridX;
      } else if (state.x !== undefined && state.x !== null) {
        gx = Math.floor(state.x / TILE_SIZE);
      }
      if (state.gridY !== undefined && state.gridY !== null) {
        gy = state.gridY;
      } else if (state.y !== undefined && state.y !== null) {
        gy = Math.floor(state.y / TILE_SIZE);
      }

      MapSystem.currentMapId = targetMapId;
      Player.resetToCoords(gx, gy);
      if (state.x !== undefined && state.x !== null) Player.x = state.x;
      if (state.y !== undefined && state.y !== null) Player.y = state.y;

      window.hasCellphone = !!state.hasCellphone || !!state.isPacoBeaten;
      window.hasIanBeaten = !!state.hasIanBeaten;
      window.isEmmyBeaten = !!state.isEmmyBeaten;
      window.isNicoBeaten = !!state.isNicoBeaten;
      window.isGianBeaten = !!state.isGianBeaten;
      window.isPacoBeaten = !!state.isPacoBeaten;
      window.isNachoBeaten = !!state.isNachoBeaten;
      window.emmyGame1Won = !!state.emmyGame1Won;
      window.emmyGame1WinDay = state.emmyGame1WinDay || 0;
      window.emmyGame2Won = !!state.emmyGame2Won;
      window.emmyGame2WinDay = state.emmyGame2WinDay || 0;
      window.emmyGame3Won = !!state.emmyGame3Won;
      window.emmyMatchScheduledDay = state.emmyMatchScheduledDay || 0;
      window.emmyNextMatchDay = state.emmyNextMatchDay || 1;
      window.emmyLastMatchReport = null;
      window.emmyPendingPostMatchTalk = false;
      window.emmySelectedOpponent = state.emmySelectedOpponent || "patronato";
      if (window.EmmyTournamentSync) {
        window.EmmyTournamentSync.write(state.futsalTournament || null);
      }
      window.danyNextNightDay = state.danyNextNightDay || 0;
      window.danyPhotoshootDay = state.danyPhotoshootDay || 0;
      window.danyOutOfTownState = state.danyOutOfTownState || 0;
      window.danyCarQuestState = state.danyCarQuestState || 0;
      window.danyCarModel = state.danyCarModel || "";
      window.danyRoadTripStage = state.danyRoadTripStage || 0;
      window.danyRomanceCompleted = !!state.danyRomanceCompleted;
      window.danyRomanceVipBonus = state.danyRomanceVipBonus || 0;
      window.uritorcoUnlocked = !!state.uritorcoUnlocked;
      window.uritorcoQuestState = state.uritorcoQuestState || 0;
      window.npcFavors = state.npcFavors && typeof state.npcFavors === "object" ? { ...state.npcFavors } : {};
      window.hasSpeedForGian = !!state.hasSpeedForGian;
      window.hasMilanesaForPaco = !!state.hasMilanesaForPaco;
      window.nicoPlazaKillsProgress = state.nicoPlazaKillsProgress || 0;
      window._ciberEarnedToday = state._ciberEarnedToday || 0;
      window._emmyTrainingWinsToday = state._emmyTrainingWinsToday || 0;
      window._pacoFirstWinPaid = !!state._pacoFirstWinPaid;
      window._pacoRematchFirstPaid = !!state._pacoRematchFirstPaid;
      window._pacoRematchRewardDay = state._pacoRematchRewardDay || 0;
      window._nicoPidRewardPaid = !!state._nicoPidRewardPaid;
      window._gianEigenPaid = !!state._gianEigenPaid;
      window._nachoWinPaid = !!state._nachoWinPaid;
      window._danyPhotoFirstPaid = !!state._danyPhotoFirstPaid;
      window._danyPhotoLastPaidDay = state._danyPhotoLastPaidDay || 0;
      window._miguelBountyLastDay = state._miguelBountyLastDay || 0;
      window._palermoCryptoBroPaid = !!state._palermoCryptoBroPaid;
      window.baObeliscoFightWon = !!state.baObeliscoFightWon;
      window.baPalermoFightWon = !!state.baPalermoFightWon;
      window.baCaminitoFightWon = !!state.baCaminitoFightWon;
      window.baObeliscoGameWon = !!state.baObeliscoGameWon;
      window.baPenalesGameWon = !!state.baPenalesGameWon;
      window.activeBaFightZone = null;
      window.estebanPhase = 0;
      window.asambleaBattleWave = 0;
      window.finalBossActive = false;
      window.finalBossStage = 0;
      window.finalBossWeaponDropped = false;
      window.pacoFightCount = state.pacoFightCount || (state.isPacoBeaten ? 1 : 0);
      window.isMayorOfCarlosPaz = !!state.isMayorOfCarlosPaz;
      window.lastMayorTaxDay = state.lastMayorTaxDay || 0;
      window.nicoMissionCompleted = !!state.nicoMissionCompleted || !!state.isNicoBeaten;
      window.gianMissionCompleted = !!state.gianMissionCompleted || !!state.isGianBeaten;
      window.elonIntroSeen = !!state.elonIntroSeen;
      window.cordobaUnlocked = !!state.cordobaUnlocked;
      window.hasVisitedCordoba = !!state.hasVisitedCordoba || !!state.cordobaUnlocked;
      window.rocketParts = Array.isArray(state.rocketParts) ? [...state.rocketParts] : [];
      window.grandmaDragonClueFound = !!state.grandmaDragonClueFound;
      window.grandmaDragonDefeated = !!state.grandmaDragonDefeated;
      window.magoEstebanDefeated = !!state.magoEstebanDefeated;
      window.rocketUnlocked = !!state.rocketUnlocked;
      window.hasWonFutsalCup = !!state.hasWonFutsalCup || !!state.isEmmyBeaten || (state.futsalTournament && state.futsalTournament.phase === "champion");
      window.mileiChallengeCompleted = !!state.mileiChallengeCompleted;
      window.pacoHasEscaped = !!state.pacoHasEscaped;
      window.nicoHackGaveOrtizas = !!state.nicoHackGaveOrtizas;
      window.gianTikTokGaveOrtizas = !!state.gianTikTokGaveOrtizas;
      window.cryptoSteps = state.cryptoSteps || 0;
      window.whatsappProgress = state.whatsappProgress && typeof state.whatsappProgress === "object" ? state.whatsappProgress : {};

      if (window.pacoHasEscaped && window.MapSystem && window.MapSystem.map2) {
        window.MapSystem.map2.npcs = window.MapSystem.map2.npcs.filter(
          n => n.id !== "paco" && n.id !== "paco_moto"
        );
      }

      if (window.CombatSystem) {
        window.CombatSystem.maxHp = state.maxHp !== undefined ? state.maxHp : 100;
        window.CombatSystem.hp = state.hp !== undefined && state.hp !== null ? Math.min(state.hp, window.CombatSystem.maxHp) : window.CombatSystem.maxHp;
        window.CombatSystem.isCombatUnlocked = state.isCombatUnlocked !== undefined ? state.isCombatUnlocked : false;
        window.CombatSystem.isCombatEnabled = state.isCombatEnabled !== undefined ? state.isCombatEnabled : true;
        window.CombatSystem.tutorialZombiesKilled = state.tutorialZombiesKilled !== undefined ? state.tutorialZombiesKilled : 0;
        window.CombatSystem.hardZombiesSpawnedInPlaza = state.hardZombiesSpawnedInPlaza !== undefined ? state.hardZombiesSpawnedInPlaza : false;
        window.CombatSystem.lastMayorBackupTime = state.lastMayorBackupTime || 0;

        if (state.weapons && Array.isArray(state.weapons) && state.weapons.length > 0) {
          window.CombatSystem.weapons = state.weapons;
        } else {
          window.CombatSystem.weapons = [
            { id: "puños", name: "PUÑOS", emoji: "👊", damage: 15, range: 1.5, cd: 300, desc: "Cuerpo a cuerpo rápido" },
            { id: "gomera", name: "GOMERA", emoji: "🎯", damage: 20, range: 8, cd: 500, desc: "Tira piedritas del cerro de Carlos Paz" },
            { id: "sifon", name: "SIFÓN", emoji: "🧴", damage: 6, range: 5, cd: 400, desc: "Empuja zombies con soda líquida" },
            { id: "reposera", name: "REPOSERA", emoji: "🪑", damage: 35, range: 1.5, cd: 800, desc: "Golpe de aluminio 360 grados" }
          ];
        }
        window.CombatSystem.activeWeaponIndex = Math.min(
          state.activeWeaponIndex || 0,
          window.CombatSystem.weapons.length - 1
        );

        if (typeof window.CombatSystem.onMapChange === "function") {
          window.CombatSystem.onMapChange(targetMapId);
        }
      }

      if (window.QuestSystem) {
        window.QuestSystem.ortizasCollected = state.ortizas !== undefined && state.ortizas !== null ? state.ortizas : 0;
        window.QuestSystem.hasStartedQuest = !!state.questStarted;
        window.QuestSystem.completed = !!state.questCompleted;
        window.QuestSystem.charmedGirls = Array.isArray(state.charmedGirls) ? [...state.charmedGirls] : [];
        window.QuestSystem.vipResolvedGirls = state.vipResolvedGirls && typeof state.vipResolvedGirls === "object" ? { ...state.vipResolvedGirls } : {};
        window.QuestSystem.danyQuestState = state.danyQuestState !== undefined ? state.danyQuestState : 0;
        window.QuestSystem.partyTalks = new Set(Array.isArray(state.partyTalks) ? state.partyTalks : []);
      }

      if (window.CryptoSystem) {
        window.CryptoSystem.criptonicoOwned = state.criptonicoOwned !== undefined ? state.criptonicoOwned : 0;
        window.CryptoSystem.criptogianOwned = state.criptogianOwned !== undefined ? state.criptogianOwned : 0;
        window.CryptoSystem.criptonicoPrice = state.criptonicoPrice !== undefined ? state.criptonicoPrice : 15;
        window.CryptoSystem.criptogianPrice = state.criptogianPrice !== undefined ? state.criptogianPrice : 35;
        window.CryptoSystem.nextHackDay = state.cryptoNextHackDay !== undefined ? state.cryptoNextHackDay : window.CryptoSystem.scheduleNextHackDay(state.currentDay || 1);
        window.CryptoSystem.pendingHackAlerts = Array.isArray(state.cryptoPendingHackAlerts) ? [...state.cryptoPendingHackAlerts] : [];
      }

      if (window.UpgradeSystem) {
        window.UpgradeSystem.load(state.upgrades || null);
      }

      if (window.TimeAndSpawnSystem) {
        window.TimeAndSpawnSystem.currentDay = state.currentDay !== undefined ? state.currentDay : 1;
        window.TimeAndSpawnSystem.currentPhase = state.currentPhase || "mañana";
        window.TimeAndSpawnSystem.phaseTimer = state.phaseTimer || 0;
        window.TimeAndSpawnSystem.lastTick = Date.now();
        if (window.MapSystem && typeof window.MapSystem.syncTimeVips === "function") {
          window.MapSystem.syncTimeVips(window.TimeAndSpawnSystem.currentPhase);
        }
      }

      if (window.syncGameHUD) window.syncGameHUD();

      if (window.showNotification) {
        window.showNotification(`📂 Partida cargada desde Slot ${slot}`);
      }
      if (typeof window.ReactLoadFinished === "function") {
        window.ReactLoadFinished();
      }
    } catch (e) {
      console.error("Error al cargar partida:", e);
      if (window.showNotification) window.showNotification("❌ Error de lectura");
    }
  }
};

window.restartPoliceBattle = function() {
  MapSystem.currentMapId = 20;
  if (window.CombatSystem) {
    window.CombatSystem.hp = window.CombatSystem.maxHp || 100;
    window.CombatSystem.zombies = [];
    window.CombatSystem.projectiles = [];
    window.CombatSystem.particles = [];
    if (window.syncGameHUD) window.syncGameHUD();
  }

  if (window.TransitionSystem) {
    window.TransitionSystem.active = false;
    window.TransitionSystem.fadeDirection = "idle";
    window.TransitionSystem.alpha = 0;
  }

  window.startPoliceBattle();
};

window.BossSystem = {
  active: false,
  bossId: "nacho",
  bossName: "Nacho",
  bossHp: 100,
  bossMaxHp: 100,
  playerHp: 100,
  playerMaxHp: 100,
  turn: "player",
  logs: [],
  ramiGoals: 0,
  emmyGoals: 0,
  futsalLoopId: null,
  futsalTimer: null,
  futsalTimeLeft: 45,
  futsalHalf: 1,
  momentum: 50,
  activeComment: "¡Rami, hacete el carnet de una vez! ¡Nos van a sacar los puntos!",
  activeGianMessage: "💬 GIAN: Che, qué ganas de un Fernet calentito al sol.",
  isEmiEjected: false,
  isEmiInBuffet: false,
  buffetTimer: 0,
  halfTimeWait: false,
  ball: { x: 150, y: 135, vx: 0, vy: 0, owner: "Rami", state: "idle", targetX: 0, targetY: 0 },

  update: function() {},
  draw: function(ctx) {
    if (ctx && ctx.canvas) {
      ctx.fillStyle = "#022c22";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  },
  handlePointerDown: function(x, y) {},
  handlePointerMove: function(x, y) {},
  handlePointerUp: function() {},

  start: function(id) {
    this.active = true;
    this.bossId = id;
    if (id.startsWith("emmy")) {
      this.ramiGoals = 0;
      this.emmyGoals = 0;
      this.futsalHalf = 1;
      this.futsalTimeLeft = 45;
      this.momentum = 50;
      this.isEmiEjected = false;
      this.isEmiInBuffet = false;
      this.halfTimeWait = false;
      this.ball = { x: 150, y: 135, vx: 0, vy: 0, owner: "Rami", state: "idle", targetX: 0, targetY: 0 };
      this.activeComment = "¡Se viene la cátedra táctica! Rami, ¡hacete el carnet de una vez o te aumento la cuota!";
      this.activeGianMessage = "⚽ GIAN: Che Rami, ¿conocés alguna pizzería de Carlos Paz que acepte Mercado Pago?";
    } else if (id === "nico") {
      this.pidIsGameOver = false;
    } else if (id === "gian") {
      this.eigenflowIsGameOver = false;
    } else {
      this.bossHp = 100;
      this.bossMaxHp = 100;
      this.playerHp = 100;
      this.playerMaxHp = 100;
      this.turn = "player";
      if (id === "paco") {
        this.bossName = "Paco Bichordo";
        this.logs = ["¡Ramiro y Paco se desafían mano a mano en la vereda!"];
      } else {
        this.bossName = "Nacho";
        this.logs = ["¡Nacho te desafía a un Duelo de Ego!"];
      }
    }
    const dBox = document.getElementById("dialogue-box");
    if (dBox) dBox.style.display = "none";
    this.showUI();
  },

  showUI: function() {
    let overlay = document.getElementById("boss-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "boss-overlay";
      overlay.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;background:#022c22;z-index:3000;display:flex;flex-direction:column;color:#f8fafc;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:13px;box-sizing:border-box;";
      const container = document.getElementById("game-container");
      if (container) container.appendChild(overlay);
      else document.body.appendChild(overlay);
    }
    overlay.style.display = "flex";
    this.renderOverlayContent(overlay);
  },

  renderOverlayContent: function(overlay) {
    const muteParam = window.AudioEngine && window.AudioEngine.isMuted ? "1" : "0";
    const closeBtnStyle = "border:1px solid rgba(239,68,68,0.5); background:rgba(0,0,0,0.45); color:#f87171; font-weight:bold; font-size:18px; cursor:pointer; min-width:44px; min-height:36px; border-radius:6px; display:inline-flex; align-items:center; justify-content:center;";
    if (this.bossId === "emmy_1") {
      overlay.innerHTML = `
        <div style="background:#064e3b; border-bottom:2px solid #fbbf24; padding:6px 10px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
          <span style="color:#fbbf24; font-weight:800; font-size:13px;">⚽ RETO DE EMI DT: POSICIONES DE FUTSAL</span>
          <button onclick="BossSystem.emmyLeave()" style="${closeBtnStyle}" aria-label="Cerrar">×</button>
        </div>
        <iframe src="/reto_de_emmy.html?muted=${muteParam}" style="flex:1; border:none; width:100%; min-height:0; background:#022c22;" id="emmy-iframe"></iframe>
      `;
    } else if (this.bossId === "emmy_2") {
      overlay.innerHTML = `
        <div style="background:#064e3b; border-bottom:2px solid #fbbf24; padding:6px 10px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
          <span style="color:#fbbf24; font-weight:800; font-size:13px;">⚽ RETO DE EMI DT: PRÁCTICA DE PASES</span>
          <button onclick="BossSystem.emmyLeave()" style="${closeBtnStyle}" aria-label="Cerrar">×</button>
        </div>
        <iframe src="/emmy_juego_2.html?muted=${muteParam}" style="flex:1; border:none; width:100%; min-height:0; background:#022c22;" id="emmy-iframe"></iframe>
      `;
    } else if (this.bossId === "emmy_3") {
      const opp = window.emmySelectedOpponent || 'cacp';
      const avail = window.getEmmyMatchAvailability ? window.getEmmyMatchAvailability() : { canPlay: true, reason: "", currentDay: 1, nextMatchDay: 1 };
      const canPlayParam = avail.canPlay ? "1" : "0";
      const waitMsgParam = encodeURIComponent(avail.reason || "");
      overlay.innerHTML = `
        <div style="background:#064e3b; border-bottom:2px solid #fbbf24; padding:6px 10px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
          <span style="color:#fbbf24; font-weight:800; font-size:13px;">⚽ COPA CARLOS PAZ FUTSAL${avail.canPlay ? " · NOCHE DE PARTIDO 🌙" : " · SOLO CONSULTA"}</span>
          <button onclick="BossSystem.emmyLeave()" style="${closeBtnStyle}" aria-label="Cerrar">×</button>
        </div>
        <iframe src="/emmy_juego_3.html?opponent=${opp}&muted=${muteParam}&canPlay=${canPlayParam}&day=${avail.currentDay}&nextDay=${avail.nextMatchDay}&waitMsg=${waitMsgParam}" style="flex:1; border:none; width:100%; min-height:0; background:#022c22;" id="emmy-iframe"></iframe>
      `;
    } else if (this.bossId === "nico") {
      overlay.innerHTML = `
        <div style="background:#0b0f19; border-bottom:2px solid #06b6d4; padding:6px 10px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
          <span style="color:#06b6d4; font-weight:800; font-size:13px;">🛸 RETO DE NICO: ESTABILIZACIÓN PID</span>
          <button onclick="BossSystem.pidLeave()" style="${closeBtnStyle}" aria-label="Cerrar">×</button>
        </div>
        <iframe src="/reto_de_nico.html?muted=${muteParam}" style="flex:1; border:none; width:100%; min-height:0; background:#0b0f19;" id="pid-iframe"></iframe>
      `;
    } else if (this.bossId === "gian") {
      overlay.innerHTML = `
        <div style="background:#0b0f19; border-bottom:2px solid #3b82f6; padding:6px 10px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
          <span style="color:#3b82f6; font-weight:800; font-size:13px;">🌀 RETO DE GIAN: SISTEMAS DINÁMICOS EIGENFLOW</span>
          <button onclick="BossSystem.eigenflowLeave()" style="${closeBtnStyle}" aria-label="Cerrar">×</button>
        </div>
        <iframe src="/reto_de_gian.html?muted=${muteParam}" style="flex:1; border:none; width:100%; min-height:0; background:#0b0f19;" id="eigenflow-iframe"></iframe>
      `;
    } else if (this.bossId === "paco") {
      overlay.innerHTML = `
        <div style="background:#0b0f19; border-bottom:2px solid #f59e0b; padding:6px 10px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
          <span style="color:#f59e0b; font-weight:800; font-size:13px;">👊 MANO A MANO CONTRA PACO BICHORDO</span>
          <button onclick="BossSystem.pacoLeave()" style="${closeBtnStyle}" aria-label="Cerrar">×</button>
        </div>
        <iframe src="/paco_fight.html?muted=${muteParam}&round=${(window.pacoFightCount || 0) >= 2 || window.isPacoBeaten ? 2 : 1}" style="flex:1; border:none; width:100%; min-height:0; background:#0b0f19;" id="paco-iframe"></iframe>
      `;
    } else if (this.bossId === "dany_striper") {
      overlay.innerHTML = `
        <div style="background:#0f172a; border-bottom:2px solid #db2777; padding:6px 10px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
          <span style="color:#f472b6; font-weight:800; font-size:13px;">📸 SESIÓN DE FOTOS DE DANY</span>
          <button onclick="BossSystem.danyLeave()" style="${closeBtnStyle}" aria-label="Cerrar">×</button>
        </div>
        <iframe src="/dany_photos.html?muted=${muteParam}" style="flex:1; border:none; width:100%; min-height:0; background:#0f172a;" id="dany-iframe"></iframe>
      `;
    } else {
      const name = "NACHO";
      const title = "⚔️ DUELO DE EGO VS NACHO ⚔️";
      const color = "#ffb703";

      overlay.innerHTML = `
        <div style="background:#111827;color:${color};padding:12px;text-align:center;font-size:15px;font-weight:800;border-bottom:3px solid ${color};">
          ${title}
        </div>
        <div style="display:flex;justify-content:space-between;padding:12px;font-size:13px;font-weight:700;background:#0f172a;border-bottom:2px solid #334155;">
          <div style="flex:1;">
            <div style="margin-bottom:5px;color:#38bdf8;">RAMI</div>
            <div style="width:100%;height:12px;background:#334155;border:1px solid #111;border-radius:4px;overflow:hidden;">
              <div id="player-ego-bar" style="width:100%;height:100%;background:#3b82f6;transition:width 0.3s;"></div>
            </div>
            <div id="player-ego-val" style="margin-top:4px;text-align:right;font-size:12px;color:#cbd5e1;">100</div>
          </div>
          <div style="padding:0 14px;display:flex;align-items:center;color:#e2e8f0;font-weight:800;">VS</div>
          <div style="flex:1;text-align:right;">
            <div style="margin-bottom:5px;color:#f43f5e;">${name}</div>
            <div style="width:100%;height:12px;background:#334155;border:1px solid #111;border-radius:4px;overflow:hidden;transform:scaleX(-1);">
              <div id="boss-ego-bar" style="width:100%;height:100%;background:#ef4444;transition:width 0.3s;"></div>
            </div>
            <div id="boss-ego-val" style="margin-top:4px;text-align:left;font-size:12px;color:#cbd5e1;">100</div>
          </div>
        </div>
        <div style="flex:1;padding:12px;background:#0f172a;display:flex;flex-direction:column;overflow:hidden;">
          <div id="boss-logs" style="flex:1;background:rgba(5,7,12,0.92);padding:12px;border:2px solid #334155;border-radius:8px;overflow-y:auto;font-size:14px;line-height:1.55;color:#f1f5f9;display:flex;flex-direction:column-reverse;">
          </div>
        </div>
        <div id="boss-actions" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px;background:#1e293b;border-top:3px solid ${color};">
          ${this.bossId === "paco" ? `
            <button class="boss-btn" onclick="BossSystem.playerAction('piña')">👊 Piña en la pera</button>
            <button class="boss-btn" onclick="BossSystem.playerAction('cabezazo')">💥 Cabezazo táctico</button>
            <button class="boss-btn" onclick="BossSystem.playerAction('esquive')" style="grid-column:span 2;">🛡️ Amargar y esquivar</button>
          ` : `
            <button class="boss-btn" onclick="BossSystem.playerAction('chamuyo')">😎 Chamuyo Turro</button>
            <button class="boss-btn" onclick="BossSystem.playerAction('disociar')">🤣 Descansarlo</button>
            <button class="boss-btn" onclick="BossSystem.playerAction('plata')" style="grid-column:span 2;">💰 Presumir Ortizas (Cuesta 10 Ortizas)</button>
          `}
        </div>
        <style>
          .boss-btn { min-height:46px; padding:10px 12px; background:#273549; color:#f8fafc; border:2px solid #526d82; border-radius:8px; cursor:pointer; font-family:inherit; font-size:13px; font-weight:700; text-transform:uppercase; box-shadow:0 3px 0 #111; }
          .boss-btn:active { transform:translateY(2px); box-shadow:none; }
        </style>
      `;
      this.updateUI();
    }
  },

  updateUI: function() {
    const pBar = document.getElementById("player-ego-bar");
    const bBar = document.getElementById("boss-ego-bar");
    const pVal = document.getElementById("player-ego-val");
    const bVal = document.getElementById("boss-ego-val");
    const logsEl = document.getElementById("boss-logs");
    if (pBar) pBar.style.width = (this.playerHp / this.playerMaxHp * 100) + "%";
    if (bBar) bBar.style.width = (this.bossHp / this.bossMaxHp * 100) + "%";
    if (pVal) pVal.textContent = Math.ceil(this.playerHp);
    if (bVal) bVal.textContent = Math.ceil(this.bossHp);
    if (logsEl) {
      logsEl.innerHTML = this.logs.slice().reverse().map(l => `<div style="margin-bottom:8px;padding-bottom:6px;border-bottom:1px dotted #2d3748;">${l}</div>`).join("");
    }
  },

  addLog: function(msg) {
    this.logs.push(msg);
    if (this.logs.length > 15) this.logs.shift();
    this.updateUI();
  },

  futsalCommentary: function(category) {
    const quotes = {
      golUser: [
        "¡GOL DE CASUALIDAD! Eso lo metió el viento, sigan corriendo vagos que no les devuelvo la seña.",
        "Bueno, de pedo salió. ¡Igual la gloria táctica es mía que soy el estratega acá!",
        "¿Vieron lo que pasa cuando tocan? ¡Aprendan a jugar, liriquitos de Carlos Paz!",
        "¡Pura suerte, Rami! Pagá la cuota de una vez o te aumento el costo del carnet."
      ],
      golRival: [
        "¡SOS UN PECHO FRÍO RAMI! ¡HACETE EL CARNET DE UNA VEZ! ¡MIRA CÓMO NOS EMBOCAN!",
        "¡Pero qué manga de perros! ¡La novia que me fajaba tenía más puntería y huevo que todos ustedes pechos fríos!",
        "¡Les dije que el 9 de ellos tiene una rodilla baleada, por qué carajo no le entraron fuerte?!",
        "¡Se terminó, no los entreno más! Váyanse al carajo, me voy al buffet a comer un chori... (Se va)"
      ],
      passSuccess: [
        "¡Esoooo, al fin dan un pase redondo! Me va a dar un síncope de la alegría.",
        "Bien pibe, ahora dale velocidad. ¡Se mueven menos que Gian con yeso en la pelvis!",
        "Pase lírico... igual te falta potrero en Carlos Paz, pecho frío."
      ],
      passFail: [
        "¡¿A QUIÉN LE PASÁS, RAMI?! ¡¡¡LA NOVIA QUE ME FAJABA PATEABA MEJOR QUE VOS!!!",
        "¡Qué pase de mierda! Rami, vos cuando das clases a tus alumnos, no los cagas a pedo si no les sale una ecuacion????",
        "Se la diste al de rojo... ¿le debés plata al árbitro vos también? ¡La coima la manejo yo!"
      ],
      tackleSuccess: [
        "¡Eso! ¡Traben con la frente si hace falta! ¡Pónganle el codo en la nuez que el referí no ve!",
        "¡Así se juega, rascando los botines! ¡Garra, sangre y desprecio por la salud del rival!",
        "¡Buena traba, Rami! Ahora tocásela a un compañero, no te disocies."
      ],
      tackleFail: [
        "¡Nooo leee hacemos caso! Les dije que le apunten al tobillo lesionado y pasan de largo.",
        "¡¿Qué hacés, Nico?! ¡Te dejó parado un tipo con prótesis de fémur, muerto!",
        "¡Te pasó como un tren! ¡Meté cuerpo, carajo, suuu hijaaa tiene maaas huevooos!"
      ],
      saveRival: [
        "¡Le tiraste una masita, pecho frío! ¡Pateá con rabia que tengo deudas que pagar!",
        "¡Eso no es un tiro, es un pase al arquero de ellos! ¡Para eso les cobro el carnet?!"
      ],
      missRival: [
        "¡La mandaste al lago San Roque, animal! ¡Te falta comer guiso para patear!",
        "¡Qué desastre! Perdemos en nuestras mentes ya que somos mejores pero tomamos malas decisiones por sentirnos malísimos."
      ]
    };

    const list = quotes[category] || ["¡Corran!"];
    let comment = list[Math.floor(Math.random() * list.length)];

    // Ejected effect: scream in capitalized words
    if (this.isEmiEjected) {
      comment = comment.toUpperCase();
    }
    this.activeComment = comment;

    // Check if Emi gets ejected randomly during a foul/tackle fail
    if (category === "tackleFail" && !this.isEmiEjected && Math.random() < 0.35) {
      this.isEmiEjected = true;
      this.activeComment = "🚨 ¡¿QUÉ ME COBRÁS, REFERÍ IMPRESENTABLE CORRUPTO?! ¡TE VOY A ESPERAR A LA SALIDA CON LA BARRA DE ATENAS! *Emi es EXPULSADO por el árbitro hacia la tribuna*";
    }

    // Check if Emi goes to buffet on rival goals
    if (category === "golRival" && !this.isEmiInBuffet && Math.random() < 0.65) {
      this.isEmiInBuffet = true;
      this.buffetTimer = 11;
    }

    this.updateHUD();
  },

  updateHUD: function() {
    const tHud = document.getElementById("futsal-hud-time");
    const mHud = document.getElementById("futsal-hud-momentum");
    const mBar = document.getElementById("momentum-bar");
    const gUsr = document.getElementById("futsal-score-user");
    const gRiv = document.getElementById("futsal-score-rival");
    const speech = document.getElementById("emi-speech");
    const pName = document.getElementById("emi-name");
    const pBox = document.getElementById("emi-portrait");
    const gText = document.getElementById("gian-sms-text");

    if (tHud) tHud.textContent = `⏱️ ${this.futsalHalf}ºT - ${this.futsalTimeLeft}s`;
    if (mHud) mHud.textContent = `${this.momentum}%`;
    if (mBar) mBar.style.width = `${this.momentum}%`;
    if (gUsr) gUsr.textContent = `⚽ ${this.ramiGoals}`;
    if (gRiv) gRiv.textContent = `⚽ ${this.emmyGoals}`;
    if (speech) speech.textContent = `"${this.activeComment}"`;
    if (gText) gText.textContent = this.activeGianMessage;

    if (pName) {
      pName.textContent = this.isEmiInBuffet ? "EMI (EN EL BUFFET):" : (this.isEmiEjected ? "EMI (DESDE LA TRIBUNA):" : "EMI (DT CHANTA):");
    }
    if (pBox) {
      pBox.style.background = this.isEmiInBuffet ? "#fca5a5" : (this.isEmiEjected ? "#ef4444" : "#e2e8f0");
      pBox.textContent = this.isEmiInBuffet ? "🌭" : (this.isEmiEjected ? "😡" : "👴");
    }
  },

  futsalAlert: function(text, color = "#ef4444") {
    const el = document.getElementById("futsal-alert");
    if (!el) return;
    el.textContent = text;
    el.style.borderColor = color;
    el.style.boxShadow = `0 0 10px ${color}`;
    el.style.opacity = "1";
    setTimeout(() => { el.style.opacity = "0"; }, 1000);
  },

  futsalPlaySound: function(freq, duration, type = 'sine') {
    if (window.AudioEngine) {
      window.AudioEngine.tone(freq, freq, duration, type, 0.1);
    }
  },

  startSecondHalf: function() {
    this.halfTimeWait = false;
    this.showUI();
  },

  futsalTirar: function() {
    if (this.halfTimeWait || !this.active) return;
    const owner = this.ball.owner;
    if (owner === "Rival1" || owner === "Rival2" || owner === "Rival3") {
      this.futsalAlert("¡NO TENES LA PELOTA!");
      return;
    }
    
    // Play sound!
    this.futsalPlaySound(440, 0.15, 'triangle');
    
    // Physical shoot! Set direction towards top goal (Y = 10, X from 115 to 185)
    this.ball.state = "shooting";
    this.ball.owner = null;
    this.lastKicker = owner;
    
    // Choose a direct shot toward the net!
    this.ball.targetX = 115 + Math.random() * 70;
    this.ball.targetY = 10;
    
    this.userTargetX = undefined;
    this.userTargetY = undefined;
    this.futsalAlert("🎯 ¡REVENTÓ AL ARCO!", "#3b82f6");
    this.updateHUD();
  },

  futsalPase: function() {
    if (this.halfTimeWait || !this.active) return;
    const owner = this.ball.owner;
    if (owner === "Rival1" || owner === "Rival2" || owner === "Rival3") {
      this.futsalAlert("¡NO TENES LA PELOTA!");
      return;
    }

    this.futsalPlaySound(350, 0.1, 'sine');
    
    const nextRoster = ["Rami", "Nico", "Fili"].filter(x => x !== owner);
    // Determine the pass target!
    let receiver = nextRoster[0];
    if (this.userTargetX !== undefined && this.userTargetY !== undefined) {
      // Aim at player closest to click/target coordinate!
      let minD = 999;
      for (const r of nextRoster) {
        const d = Math.hypot(this.team[r].x - this.userTargetX, this.team[r].y - this.userTargetY);
        if (d < minD) { minD = d; receiver = r; }
      }
    } else {
      // Default auto-pass forward (lowest y value, closer to rival's goal)
      if (this.team[nextRoster[1]].y < this.team[nextRoster[0]].y) {
        receiver = nextRoster[1];
      }
    }

    // Set ball physical movement to the teammate
    this.ball.state = "passing";
    this.ball.owner = null;
    this.lastKicker = owner;
    this.ball.targetX = this.team[receiver].x;
    this.ball.targetY = this.team[receiver].y;

    this.userTargetX = undefined;
    this.userTargetY = undefined;
    
    this.futsalAlert("⚽ PASE SEGURO", "#38bdf8");
    this.futsalCommentary("passSuccess");
    this.momentum = Math.min(100, this.momentum + 5);
    this.updateHUD();
  },

  futsalEntrar: function() {
    if (this.halfTimeWait || !this.active) return;
    const owner = this.ball.owner;
    if (owner === "Rami" || owner === "Nico" || owner === "Fili") {
      this.futsalAlert("¡TENES LA PELOTA! ¡PATEÁ!");
      return;
    }

    // We do NOT have possession. Trigger a rapid physical slide tackle/surge towards the ball!
    // Set our active controlled player to start sliding
    let userActiveName = "Rami";
    let minDist = 999;
    for (const name of ["Rami", "Nico", "Fili"]) {
      const p = this.team ? this.team[name] : null;
      if (p) {
        const dist = Math.hypot(p.x - this.ball.x, p.y - this.ball.y);
        if (dist < minDist) { minDist = dist; userActiveName = name; }
      }
    }

    this.futsalPlaySound(220, 0.1, 'sawtooth');
    
    // Launch slide toward the ball
    this.isSliding = true;
    this.slideTicks = 15; // slide lasts 15 frames
    this.slideOwner = userActiveName;
    this.slideTargetX = this.ball.x;
    this.slideTargetY = this.ball.y;

    this.futsalAlert("🛡️ ¡ENTRADA BARRIENDO!", "#ef4444");
    this.userTargetX = undefined;
    this.userTargetY = undefined;
  },

  resetPositions: function(mode) {
    this.ball.state = "idle";
    this.ball.vx = 0; this.ball.vy = 0;
    this.userTargetX = undefined;
    this.userTargetY = undefined;
    this.isCanvasDown = false;
    this.isJoystickDown = false;
    this.lastKicker = null;
    this.isSliding = false;
    this.slideTicks = 0;
    this.slideOwner = null;
    this.joystickActive = false;
    this.joystickBaseX = undefined;
    this.joystickBaseY = undefined;
    this.joystickX = undefined;
    this.joystickY = undefined;
    
    if (mode === "RivalKickoff") {
      this.ball.owner = "Rival3";
      this.ball.x = 150; this.ball.y = 190;
      if (this.rivals) {
        this.rivals.Rival1.x = 90; this.rivals.Rival1.y = 110;
        this.rivals.Rival2.x = 210; this.rivals.Rival2.y = 110;
        this.rivals.Rival3.x = 150; this.rivals.Rival3.y = 190;
      }
      if (this.team) {
        this.team.Rami.x = 150; this.team.Rami.y = 245;
        this.team.Nico.x = 80; this.team.Nico.y = 280;
        this.team.Fili.x = 220; this.team.Fili.y = 280;
        this.team.GK.x = 150; this.team.GK.y = 370;
      }
    } else if (mode === "UserKickoff") {
      this.ball.owner = "Rami";
      this.ball.x = 150; this.ball.y = 190;
      if (this.team && this.team.Rami) {
        this.team.Rami.x = 150; this.team.Rami.y = 190;
        this.team.Nico.x = 80; this.team.Nico.y = 280;
        this.team.Fili.x = 220; this.team.Fili.y = 280;
        this.team.GK.x = 150; this.team.GK.y = 370;
      }
      if (this.rivals) {
        this.rivals.Rival1.x = 90; this.rivals.Rival1.y = 110;
        this.rivals.Rival2.x = 210; this.rivals.Rival2.y = 110;
        this.rivals.Rival3.x = 150; this.rivals.Rival3.y = 155;
        this.rivals.GK.x = 150; this.rivals.GK.y = 10;
      }
    } else if (mode === "RivalPossession") {
      const rivs = ["Rival1", "Rival2", "Rival3"];
      const rSelected = rivs[Math.floor(Math.random() * rivs.length)];
      this.ball.owner = rSelected;
      if (this.rivals && this.rivals[rSelected]) {
        this.ball.x = this.rivals[rSelected].x;
        this.ball.y = this.rivals[rSelected].y;
      } else {
        this.ball.x = 150; this.ball.y = 110;
      }
    }
    this.updateHUD();
  },

  initFutsalCanvasGame: function() {
    const canvas = document.getElementById("futsal-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
 
    if (this.futsalLoopId) cancelAnimationFrame(this.futsalLoopId);
    if (this.futsalTimer) clearInterval(this.futsalTimer);
 
    this.team = {
      Rami: { x: 150, y: 245, color: "#38bdf8", name: "RAMI" },
      Nico: { x: 80, y: 280, color: "#a855f7", name: "NICO" },
      Fili: { x: 220, y: 280, color: "#06b6d4", name: "FILI" },
      GK: { x: 150, y: 370, color: "#cbd5e1" }
    };
 
    this.rivals = {
      Rival1: { x: 90, y: 110, color: "#ef4444", name: "NACHITO" },
      Rival2: { x: 210, y: 110, color: "#ef4444", name: "PACO" },
      Rival3: { x: 150, y: 155, color: "#ef4444", name: "EL COCO" },
      GK: { x: 150, y: 10, color: "#fbbf24" }
    };
 
    const team = this.team;
    const rivals = this.rivals;
    const ball = this.ball;
    
    // Core game state additions
    this.isCanvasDown = false;
    this.isJoystickDown = false;
    this.userTargetX = undefined;
    this.userTargetY = undefined;
    this.lastKicker = null;
    this.isSliding = false;
    this.slideTicks = 0;
    this.slideOwner = null;
    this.rivalShotInCooldown = false;
    this.joystickActive = false;
    this.joystickBaseX = undefined;
    this.joystickBaseY = undefined;
    this.joystickX = undefined;
    this.joystickY = undefined;
    
    this.resetPositions("UserKickoff");
 
    // Touch/Pointer setup for Joystick Outside Court
    const joyContainer = document.getElementById("joystick-container");
    const joyKnob = document.getElementById("joystick-knob");
    
    if (joyContainer && joyKnob) {
      const handleJoyPointer = (e) => {
        const rect = joyContainer.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        let dx = e.clientX - centerX;
        let dy = e.clientY - centerY;
        let dist = Math.hypot(dx, dy);
        
        const limit = 24; // max travel distance of knob (updated for 76px container)
        if (dist > limit) {
          dx = (dx / dist) * limit;
          dy = (dy / dist) * limit;
          dist = limit;
        }
        
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        
        this.joystickActive = true;
        this.joystickBaseX = 0;
        this.joystickBaseY = 0;
        this.joystickX = dx;
        this.joystickY = dy;
      };
      
      joyContainer.addEventListener("pointerdown", (e) => {
        try { joyContainer.setPointerCapture(e.pointerId); } catch(err) {}
        this.isJoystickDown = true;
        handleJoyPointer(e);
      });
      
      joyContainer.addEventListener("pointermove", (e) => {
        if (this.isJoystickDown) {
          handleJoyPointer(e);
        }
      });
      
      const releaseJoy = (e) => {
        try { joyContainer.releasePointerCapture(e.pointerId); } catch(err) {}
        this.isJoystickDown = false;
        this.joystickActive = false;
        this.joystickX = undefined;
        this.joystickY = undefined;
        this.joystickBaseX = undefined;
        this.joystickBaseY = undefined;
        joyKnob.style.transform = `translate(0px, 0px)`;
      };
      
      joyContainer.addEventListener("pointerup", releaseJoy);
      joyContainer.addEventListener("pointercancel", releaseJoy);
      joyContainer.addEventListener("pointerleave", releaseJoy);
    }

    // Tapping on the actual pitch sets passing target directions!
    const onCanvasPointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / (rect.width || 1)) * canvas.width;
      const clickY = ((e.clientY - rect.top) / (rect.height || 1)) * canvas.height;
      this.userTargetX = clickX;
      this.userTargetY = clickY;
    };
 
    canvas.addEventListener("pointerdown", (e) => {
      this.isCanvasDown = true;
      onCanvasPointer(e);
    });
    
    canvas.addEventListener("pointermove", (e) => {
      if (this.isCanvasDown) {
        onCanvasPointer(e);
      }
    });
    
    const releasePointer = () => {
      this.isCanvasDown = false;
      this.userTargetX = undefined;
      this.userTargetY = undefined;
    };
    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("pointerleave", releasePointer);
 
    // Timer Loop
    this.futsalTimer = setInterval(() => {
      this.futsalTimeLeft--;
      if (this.futsalTimeLeft <= 0) {
        clearInterval(this.futsalTimer);
        this.futsalTimer = null;
        if (this.futsalHalf === 1) {
          this.halfTimeWait = true;
          this.futsalHalf = 2;
          this.futsalTimeLeft = 45;
          this.renderOverlayContent(document.getElementById("boss-overlay"));
        } else {
          this.checkFutsalMatchEnd();
        }
      } else {
        // WhatsApp messages from Gian every 9 seconds
        if (this.futsalTimeLeft % 9 === 0) {
          const sms = [
            "🟢 GIAN (En el Banco): Che muchachos, ¿el buffet tiene promo de fugazzetta?",
            "🟢 GIAN (En el Banco): Nico, el 3 de ellos tiene cara de que vende criptomonedas...",
            "🟢 GIAN (En el Banco): Tengo la rodilla inflada como termo de asado.",
            "🟢 GIAN (En el Banco): Qué ganas de clavar un fernet calentito al sol acá sentado.",
            "🟢 GIAN (En el Banco): Muchachos prestenme 5 lucas de nafta para la de Paco."
          ];
          this.activeGianMessage = sms[Math.floor(Math.random() * sms.length)];
        }
 
        // Buffet timer count down
        if (this.isEmiInBuffet) {
          this.buffetTimer--;
          if (this.buffetTimer <= 0) {
            this.isEmiInBuffet = false;
            this.activeComment = "¡VOLVÍ DE COMER! El pelado mudo me sacó volando por querer pagarle con tres devaluadas Ortizas. ¡Corran pechos fríos!";
          } else {
            this.activeComment = `*EMI EN EL BUFFET - Comiendo un chori resentido y peleando deudas... Vuelve en ${this.buffetTimer}s*`;
          }
        }
 
        this.updateHUD();
      }
    }, 1000);
 
    // Canvas render tick loop
    const tick = () => {
      if (!this.active || this.bossId !== "emmy" || !document.getElementById("futsal-canvas") || this.halfTimeWait) {
        return;
      }
 
      ctx.clearRect(0, 0, canvas.width, canvas.height);
 
      // Pitch Grass stripes
      ctx.fillStyle = "#022c22";
      ctx.fillRect(0, 0, 300, 380);
      ctx.fillStyle = "#043c2c";
      for (let i = 0; i < 380; i += 30) {
        if ((i / 30) % 2 === 0) ctx.fillRect(0, i, 300, 30);
      }
 
      // Markings
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 1.5;
      // Sidelines
      ctx.strokeRect(10, 10, 280, 360);
      // Center circle
      ctx.beginPath(); ctx.arc(150, 190, 25, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 190); ctx.lineTo(290, 190); ctx.stroke();
      // Penalty lines
      ctx.strokeRect(105, 10, 90, 25);
      ctx.strokeRect(105, 345, 90, 25);
 
      // Goal frames
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      ctx.strokeRect(115, 2, 70, 8);
      ctx.strokeRect(115, 370, 70, 8);
 
      const bOwner = ball.owner;
 
      // 1. Determine active controlled player (Rami, Nico, or Fili)
      let userActiveName = "Rami";
      if (bOwner === "Rami" || bOwner === "Nico" || bOwner === "Fili") {
        userActiveName = bOwner;
      } else {
        // Find closest defender to the ball
        let minD = 999;
        for (const name of ["Rami", "Nico", "Fili"]) {
          const d = Math.hypot(team[name].x - ball.x, team[name].y - ball.y);
          if (d < minD) { minD = d; userActiveName = name; }
        }
      }
      const userActive = team[userActiveName];
 
      // 2. Controlled player physics & slider mechanic
      if (this.isSliding && this.slideOwner) {
        const slider = team[this.slideOwner];
        const dx = ball.x - slider.x;
        const dy = ball.y - slider.y;
        const dist = Math.hypot(dx, dy);
        
        if (dist > 4 && this.slideTicks > 0) {
          slider.x += (dx / dist) * 5.5; // active slide speed dash!
          slider.y += (dy / dist) * 5.5;
          this.slideTicks--;
          
          // Collision during slide -> Tackle succeeds!
          if (dist < 15 && (bOwner && bOwner.startsWith("Rival"))) {
            ball.owner = this.slideOwner;
            ball.state = "idle";
            this.isSliding = false;
            this.futsalPlaySound(440, 0.1, 'sine');
            this.futsalAlert("🛡️ ¡QUITADA LÍRICA AL RIVAL!", "#10b981");
            this.futsalCommentary("tackleSuccess");
            this.momentum = Math.min(100, this.momentum + 15);
          }
        } else {
          this.isSliding = false;
        }
      } else {
        // Dynamic / Static virtual joystick input handling!
        if (this.joystickActive && this.joystickX !== undefined && this.joystickY !== undefined) {
          const dx = this.joystickX;
          const dy = this.joystickY;
          const dist = Math.hypot(dx, dy);
          if (dist > 2) {
            const playerSpeed = 2.45;
            // Scale velocity relative to the magnitude of the joystick pull (max 24px limit)
            const intensity = Math.min(1.0, dist / 24.0);
            userActive.x += (dx / dist) * playerSpeed * intensity;
            userActive.y += (dy / dist) * playerSpeed * intensity;
          }
        } else if (this.isCanvasDown && this.userTargetX !== undefined && this.userTargetY !== undefined) {
          // Fallback pointer target movement (if clicked on the right side)
          const dx = this.userTargetX - userActive.x;
          const dy = this.userTargetY - userActive.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 4) {
            const playerSpeed = 2.3;
            userActive.x += (dx / dist) * playerSpeed;
            userActive.y += (dy / dist) * playerSpeed;
          }
        }
        // If not holding/moving, the active player remains exactly still!
      }
 
      // 3. Teammates (Non-controlled) Tactical Runs
      for (const name of ["Rami", "Nico", "Fili"]) {
        if (name === userActiveName) continue; // manually controlled
        
        const p = team[name];
        let tX = p.x;
        let tY = p.y;
        
        if (bOwner === "Rami" || bOwner === "Nico" || bOwner === "Fili") {
          // Attack support: space runs
          if (name === "Rami") { tX = 150; tY = Math.max(40, ball.y - 75); }
          else if (name === "Nico") { tX = 65 + Math.sin(Date.now()*0.001)*15; tY = Math.max(35, ball.y - 50); }
          else if (name === "Fili") { tX = 235 + Math.cos(Date.now()*0.001)*15; tY = Math.max(35, ball.y - 50); }
        } else {
          // Defend zone coverage, track back
          if (name === "Rami") { tX = 150; tY = 245; }
          else if (name === "Nico") { tX = 85; tY = 295; }
          else if (name === "Fili") { tX = 215; tY = 295; }
        }
        
        p.x += (tX - p.x) * 0.05;
        p.y += (tY - p.y) * 0.05;
      }
 
      // 4. Rivals AI (Pressuring ball carrier & Dribbling & Shots)
      let closestRivalName = "Rival3";
      let minRivalDist = 999;
      for (const rName of ["Rival1", "Rival2", "Rival3"]) {
        const d = Math.hypot(rivals[rName].x - ball.x, rivals[rName].y - ball.y);
        if (d < minRivalDist) { minRivalDist = d; closestRivalName = rName; }
      }
 
      for (const rName of ["Rival1", "Rival2", "Rival3"]) {
        const r = rivals[rName];
        let targetSpeed = 1.05 + (this.momentum < 50 ? 0.15 : 0); // Lowered difficulty speed!
        
        if (bOwner === "Rival1" || bOwner === "Rival2" || bOwner === "Rival3") {
          // Attacking: dribble ball down field and shoot
          if (rName === bOwner) {
            let targetGoalX = 150 + Math.sin(Date.now() * 0.002) * 35;
            let targetGoalY = 350;
            
            const dx = targetGoalX - r.x;
            const dy = targetGoalY - r.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 4) {
              r.x += (dx / dist) * targetSpeed;
              r.y += (dy / dist) * targetSpeed;
            }
            
            // Physical rival shoots dynamically!
            if (r.y >= 265 && ball.state === "idle" && !this.rivalShotInCooldown) {
              this.rivalShotInCooldown = true;
              setTimeout(() => { this.rivalShotInCooldown = false; }, 5500); // Increased cooldown for shooting
              
              ball.state = "shooting";
              ball.owner = null;
              this.lastKicker = rName;
              ball.targetX = 115 + Math.random() * 70; // bottom goal
              ball.targetY = 370; // Bottom line
              
              this.futsalPlaySound(220, 0.25, 'sawtooth');
              this.futsalAlert("🚨 ¡TIRO RIVAL AL ARCO!", "#ef4444");
            }
          } else {
            // Wing support runs
            let tX = rName === "Rival1" ? 85 : 215;
            let tY = Math.min(320, ball.y + 25);
            r.x += (tX - r.x) * 0.05;
            r.y += (tY - r.y) * 0.05;
          }
        } else if (bOwner === "Rami" || bOwner === "Nico" || bOwner === "Fili") {
          // Defending: Closest defender actively pressures ball carrier to tackle
          if (rName === closestRivalName) {
            const carrier = team[bOwner];
            const dx = carrier.x - r.x;
            const dy = carrier.y - r.y;
            const dist = Math.hypot(dx, dy);
            
            if (dist > 3) {
              r.x += (dx / dist) * (targetSpeed * 1.2);
              r.y += (dy / dist) * (targetSpeed * 1.2);
            }
            
            // Active steal check of pressing rival (LOWERED DIFFICULTY: 1.5% chance)
            if (dist < 13 && ball.state === "idle") {
              if (Math.random() < 0.015) {
                ball.owner = rName;
                this.futsalPlaySound(180, 0.15, 'sawtooth');
                this.futsalAlert("⚠️ ¡CONTRAGOLPE EN CONTRA!", "#ef4444");
                this.futsalCommentary("passFail");
                this.momentum = Math.max(0, this.momentum - 15);
              }
            }
          } else {
            // Defenders coverage positioning
            let defaultX = rName === "Rival1" ? 95 : rName === "Rival2" ? 205 : 150;
            let defaultY = Math.max(50, ball.y - 50);
            r.x += (defaultX - r.x) * 0.05;
            r.y += (defaultY - r.y) * 0.05;
          }
        } else {
          // No owner -> Chasing free ball physical run
          const dx = ball.x - r.x;
          const dy = ball.y - r.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 3) {
            r.x += (dx / dist) * targetSpeed;
            r.y += (dy / dist) * targetSpeed;
          }
        }
      }
 
      // 5. Clamping players inside field bounds
      const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
      for (const k in team) {
        if (k !== 'GK') {
          team[k].x = clamp(team[k].x, 15, 285);
          team[k].y = clamp(team[k].y, 15, 365);
        }
      }
      for (const k in rivals) {
        if (k !== 'GK') {
          rivals[k].x = clamp(rivals[k].x, 15, 285);
          rivals[k].y = clamp(rivals[k].y, 15, 365);
        }
      }
 
      // Goalkeepers left-right oscillation
      team.GK.x = 150 + Math.sin(Date.now()*0.005) * 20;
      team.GK.y = 370;
      rivals.GK.x = 150 + Math.sin(Date.now()*0.006) * 20;
      rivals.GK.y = 10;
 
      // 6. Ball Coordination, Physical Flight & Interceptions
      if (ball.state === "idle") {
        let carrier = team[bOwner] || rivals[bOwner];
        if (carrier) {
          ball.x = carrier.x;
          let offsetSign = bOwner.startsWith("Rival") ? 5 : -5;
          ball.y = carrier.y + offsetSign;
        }
      } else if (ball.state === "passing" || ball.state === "shooting") {
        const dx = ball.targetX - ball.x;
        const dy = ball.targetY - ball.y;
        const dist = Math.hypot(dx, dy);
        
        const ballSpeed = ball.state === "shooting" ? 8 : 6;
        if (dist > ballSpeed) {
          ball.x += (dx / dist) * ballSpeed;
          ball.y += (dy / dist) * ballSpeed;
        } else {
          ball.x = ball.targetX;
          ball.y = ball.targetY;
          ball.state = "idle";
          
          if (!ball.owner) {
            // Claims ball by closest player
            let closestP = "Rami";
            let closestDst = 999;
            for (const name in team) {
              if (name === "GK") continue;
              const d = Math.hypot(team[name].x - ball.x, team[name].y - ball.y);
              if (d < closestDst) { closestDst = d; closestP = name; }
            }
            for (const name in rivals) {
              if (name === "GK" || name === this.lastKicker) continue;
              const d = Math.hypot(rivals[name].x - ball.x, rivals[name].y - ball.y);
              if (d < closestDst) { closestDst = d; closestP = name; }
            }
            ball.owner = closestP;
          }
        }
 
        // Real-time intercept checks along ball flight
        let potentialInterceptors = [];
        for (const name in team) {
          if (name === "GK" || name === this.lastKicker) continue;
          potentialInterceptors.push({ name, p: team[name], isRival: false });
        }
        for (const name in rivals) {
          if (name === "GK" || name === this.lastKicker) continue;
          potentialInterceptors.push({ name, p: rivals[name], isRival: true });
        }
        
        // Reset last kicker once ball moves far away
        if (this.lastKicker) {
          const kickerObj = team[this.lastKicker] || rivals[this.lastKicker];
          if (kickerObj && Math.hypot(kickerObj.x - ball.x, kickerObj.y - ball.y) > 22) {
            this.lastKicker = null;
          }
        }
 
        for (const item of potentialInterceptors) {
          const d = Math.hypot(item.p.x - Math.max(10, Math.min(290, ball.x)), item.p.y - Math.max(10, Math.min(220, ball.y)));
          if (d < 12) {
            ball.state = "idle";
            ball.owner = item.name;
            this.lastKicker = null;
            this.futsalPlaySound(300, 0.1, 'sine');
            
            if (item.isRival) {
              this.futsalAlert("🛡️ ¡PELOTA INTERCEPTADA POR EL RIVAL!", "#ef4444");
              this.futsalCommentary("passFail");
              this.momentum = Math.max(0, this.momentum - 10);
            } else {
              this.futsalAlert("🛡️ ¡PASAJE INTERCEPTADO DE RAMI!", "#10b981");
              this.futsalCommentary("tackleSuccess");
              this.momentum = Math.min(100, this.momentum + 10);
            }
            break;
          }
        }
      }
 
      // 7. Goalkeepers physical save collision & Goal ranges
      // Top Goal (Rivals guard y = 10)
      if (ball.y <= 18) {
        if (Math.hypot(rivals.GK.x - ball.x, 15 - ball.y) < 16) {
          ball.state = "idle";
          const usrList = ["Rival1", "Rival2", "Rival3"];
          ball.owner = usrList[Math.floor(Math.random() * usrList.length)];
          ball.y = 45;
          this.futsalAlert("❌ ¡ATAJADA DE EMY!", "#fbbf24");
          this.futsalPlaySound(180, 0.2, 'sawtooth');
          this.momentum = Math.max(0, this.momentum - 12);
          this.futsalCommentary("saveRival");
        } else if (ball.x >= 115 && ball.x <= 185) {
          this.ramiGoals++;
          this.futsalAlert("⚽ ¡GOOOOOOL TUYOOOO! cel", "#10b981");
          this.futsalPlaySound(600, 0.5, 'sine');
          this.futsalCommentary("golUser");
          this.momentum = Math.min(100, this.momentum + 20);
          this.resetPositions("RivalKickoff");
        } else {
          // Out of boundary top Goal kick
          this.futsalAlert("💨 ¡SE FUE AFUERA!", "#94a3b8");
          this.futsalPlaySound(150, 0.1, 'sawtooth');
          this.resetPositions("RivalPossession");
        }
      }
      
      // Bottom Goal (User Cucú guard y = 370)
      if (ball.y >= 362) {
        if (Math.hypot(team.GK.x - ball.x, 370 - ball.y) < 16) {
          ball.state = "idle";
          const usrList = ["Rami", "Nico", "Fili"];
          ball.owner = usrList[Math.floor(Math.random() * usrList.length)];
          ball.y = 315;
          this.futsalAlert("🧤 ¡ATAJADÓN DE CUCÚ!", "#10b981");
          this.futsalPlaySound(300, 0.25, 'sine');
          this.momentum = Math.min(100, this.momentum + 12);
        } else if (ball.x >= 115 && ball.x <= 185) {
          this.emmyGoals++;
          this.futsalAlert("🚨 ¡GOL DEL RIVAL!", "#ef4444");
          this.futsalPlaySound(150, 0.45, 'sawtooth');
          this.futsalCommentary("golRival");
          this.momentum = Math.max(0, this.momentum - 20);
          this.resetPositions("UserKickoff");
        } else {
          this.futsalAlert("💨 ¡FUERA DEL RIVAL!", "#94a3b8");
          this.futsalPlaySound(150, 0.1, 'sawtooth');
          this.resetPositions("UserKickoff");
        }
      }
 
      // 8. Draw active controlled/cursor indicator above active player
      const pulse = Math.sin(Date.now() * 0.01) * 2;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(userActive.x, userActive.y - 14 + pulse, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(userActive.x, userActive.y - 10 + pulse);
      ctx.lineTo(userActive.x - 3, userActive.y - 13 + pulse);
      ctx.lineTo(userActive.x + 3, userActive.y - 13 + pulse);
      ctx.fill();
 
      // 9. Draw Players Circles
      const drawPlayer = (p, color, numLabel) => {
        const bounce = Math.sin(Date.now() * 0.015 + numLabel.charCodeAt(0)) * 1.5;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(p.x, p.y + bounce, 8, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.stroke();
        // Number
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 5px sans-serif";
        ctx.textAlign = "center"; ctx.fillText(numLabel, p.x, p.y + bounce + 2);
      };
 
      drawPlayer(team.Rami, team.Rami.color, "10");
      drawPlayer(team.Nico, team.Nico.color, "7");
      drawPlayer(team.Fili, team.Fili.color, "11");
      drawPlayer(team.GK, team.GK.color, "GK");
 
      drawPlayer(rivals.Rival1, rivals.Rival1.color, "9");
      drawPlayer(rivals.Rival2, rivals.Rival2.color, "5");
      drawPlayer(rivals.Rival3, rivals.Rival3.color, "3");
      drawPlayer(rivals.GK, rivals.GK.color, "GK");
 
      // Draw Names on Field
      ctx.fillStyle = "#ffffff"; ctx.font = "5px monospace"; ctx.textAlign = "center";
      const bR = Math.sin(Date.now() * 0.015 + 82) * 1.5;
      const bN = Math.sin(Date.now() * 0.015 + 78) * 1.5;
      const bF = Math.sin(Date.now() * 0.015 + 70) * 1.5;
      ctx.fillText("RAMI", team.Rami.x, team.Rami.y + bR - 11);
      ctx.fillText("NICO", team.Nico.x, team.Nico.y + bN - 11);
      ctx.fillText("FILI", team.Fili.x, team.Fili.y + bF - 11);
 
      ctx.fillStyle = "#fca5a5";
      const bR1 = Math.sin(Date.now() * 0.015 + 57) * 1.5;
      const bR2 = Math.sin(Date.now() * 0.015 + 53) * 1.5;
      const bR3 = Math.sin(Date.now() * 0.015 + 51) * 1.5;
      ctx.fillText("NACHO", rivals.Rival1.x, rivals.Rival1.y + bR1 - 11);
      ctx.fillText("PACO", rivals.Rival2.x, rivals.Rival2.y + bR2 - 11);
      ctx.fillText("COCO", rivals.Rival3.x, rivals.Rival3.y + bR3 - 11);
 
      // Draw Ball
      ctx.fillStyle = "#ffff00";
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 4.5, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = "#000000"; ctx.lineWidth = 1; ctx.stroke();
      // Draw ball markings (lines)
      ctx.beginPath();
      ctx.moveTo(ball.x - 4.5, ball.y); ctx.lineTo(ball.x + 4.5, ball.y);
      ctx.moveTo(ball.x, ball.y - 4.5); ctx.lineTo(ball.x, ball.y + 4.5);
      ctx.stroke();
 
      this.futsalLoopId = requestAnimationFrame(tick);
    };
 
    this.futsalLoopId = requestAnimationFrame(tick);
  },

  checkFutsalMatchEnd: function() {
    if (this.futsalLoopId) { cancelAnimationFrame(this.futsalLoopId); this.futsalLoopId = null; }
    if (this.futsalTimer) { clearInterval(this.futsalTimer); this.futsalTimer = null; }

    const won = this.ramiGoals > this.emmyGoals;
    
    // Create final logs and trigger standard start transitions
    if (won) {
      this.win();
    } else {
      this.lose();
    }
  },

  playerAction: function(type) {
    if (this.turn !== "player") return;
    let quotes, dmg, act;
    if (this.bossId === "paco") {
      if (type === "piña") {
        quotes = [
          "¡Tomá por perderme el celular, culiau!",
          "¡Un gancho directo a la pera para que dejes de ser tan vividor!",
          "¡Te voy a enderezar la visera de un bife!"
        ];
        dmg = 13 + Math.random() * 6;
        act = "TROMPADA";
      } else if (type === "cabezazo") {
        quotes = [
          "¡Cabezazo táctico en la frente! ¡Ojo por ojo, visera por visera!",
          "¡Esto es por hacerme ruido a las 4 AM con la 110cc sin escape!",
          "¡Te dejo temblando como repisa de la costanera!"
        ];
        dmg = 18 + Math.random() * 8;
        act = "CABEZAZO";
      } else {
        quotes = [
          "¡Amago para un lado y salgo para el otro! ¡Olé Paco!",
          "¡Estás re lento con la 110cc, no me tocás ni con radar de la Muni!",
          "¡Tengo el lazo PID sintonizado al 100% para esquivar tus ganchos!"
        ];
        dmg = 25 + Math.random() * 10;
        act = "ESQUIVE Y GOLPE";
      }
    } else {
      if (type === "chamuyo") {
        quotes = [
          "¡Te hacés el cheto de Europa pero trabajás de botones juntando sábanas!",
          "¡Vivís en España pero te acordás de cuando te besabas con Gian tras los arbustos!",
          "¡Me querés cancherear y no te da la nafta para admitir los besos triples con Nico y Cufa!",
          "¡Gian y vos tuvieron sexo en plena Costanera y los vio todo Carlos Paz!"
        ];
        dmg = 11 + Math.random() * 8;
        act = "CHAMUYO";
      } else if (type === "disociar") {
        quotes = [
          "¡Me falta poco para Ing. Aeronáutica! Vos seguís limpiando piezas en España.",
          "¿Te quejás de mi motito? Yo doy clases de física y toco la pala. ¡Chapa de cheto!",
          "¡Callate cheto de cartón! Íbamos juntos al ciber, no me cancherees.",
          "¡Te hacés el crack pero tu novia te tiene cortito y te da órdenes!"
        ];
        dmg = 15 + Math.random() * 6;
        act = "DESCANSO";
      } else if (type === "plata") {
        if (window.QuestSystem && window.QuestSystem.ortizasCollected >= 10) {
          window.QuestSystem.spendOrtizas(10);
          dmg = 35 + Math.random() * 12;
          act = "TIRAR ORTIZAS";
          if (window.syncGameHUD) window.syncGameHUD();
        } else {
          this.addLog("<span style='color:#fca5a5;'>¡No tenés 10 Ortizas!</span>");
          return;
        }
      }
    }
    const qText = quotes ? quotes[Math.floor(Math.random() * quotes.length)] : "...";
    this.bossHp -= dmg;
    this.addLog(`⭐ <span style="color:#60a5fa;">Rami:</span> "${qText}"<br><span style="color:#f43f5e; font-weight:bold;">-${Math.floor(dmg)} HP AL RIVAL (${act})</span>`);
    
    this.checkEnd();
    if (this.active) {
      this.turn = "boss";
      setTimeout(() => this.bossTurn(), 1200);
    }
  },

  bossTurn: function() {
    if (!this.active) return;
    let quotes, dmg, bossNameColor;
    if (this.bossId === "paco") {
      quotes = [
        "¡Te voy a enderezar la visera de una castaña, culiau!",
        "¡Andá a reprogrammingar sintonías baratas! ¡Esto es Carlos Paz!",
        "¡Garrá la pala, vago! ¡O te meto un viaje en el mentón!",
        "¡Qué te metés con mi moto! ¡Tiene compresión para dejarte rengo!",
        "¡Tomá piña en las costillas para que respetes!",
        "¡Te tiro un corte de escape mezcla directo en la oreja!"
      ];
      dmg = 10 + Math.random() * 8;
      bossNameColor = "#f59e0b";
    } else {
      quotes = [
        "¡Por lo menos vivo en España laburando y me compré el auto! ¡Vos das clases particulares!",
        "¡¿Abril tóxica?! ¡Por favor! Tu ex Valee te dejó re paranoico y dañado.",
        "¡Mentira! Lo de los arbustos con Gian fue culpa del alcohol y las malas lenguas.",
        "¡Te hacés la estrella Aeronáutica pero te faltan materias hace cinco años!",
        "¡No nos hables de besos triples! ¡Ustedes daban asco en la costanera!",
        "¡Fue una hermosa noche de verano en Carlos Paz con mi mejor amigo Gian!"
      ];
      dmg = 8 + Math.random() * 10;
      bossNameColor = "#f87171";
    }
    const qText = quotes[Math.floor(Math.random() * quotes.length)];
    this.playerHp -= dmg;
    this.addLog(`⚡ <span style="color:${bossNameColor};">${this.bossName}:</span> "${qText}"<br><span style="color:#38bdf8; font-weight:bold;">-${Math.floor(dmg)} HP A RAMI</span>`);
    this.checkEnd();
    if (this.active) this.turn = "player";
  },

  checkEnd: function() {
    if (this.bossHp <= 0) {
      this.win();
    } else if (this.playerHp <= 0) {
      this.lose();
    }
  },

  win: function() {
    this.active = false;
    if (this.bossId.startsWith("emmy")) window.isEmmyBeaten = true;
    else if (this.bossId === "nico") window.isNicoBeaten = true;
    else if (this.bossId === "gian") window.isGianBeaten = true;
    else if (this.bossId === "paco") window.isPacoBeaten = true;
    else if (this.bossId === "dany_striper") { /* Dany photoshoot state win */ }
    else window.isNachoBeaten = true;

    if (window.QuestSystem) {
      const curDay = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
      if (this.bossId === "nacho" && !window._nachoWinPaid) {
        window._nachoWinPaid = true;
        window.QuestSystem.addOrtizas(20, true);
        if (window.showNotification) window.showNotification("¡Ganaste 20 Ortizas de Nacho! 💶💸");
      } else if (this.bossId === "gian" && !window._gianEigenPaid) {
        window._gianEigenPaid = true;
        window.QuestSystem.addOrtizas(85, true);
        if (window.showNotification) window.showNotification("¡Gian te dio 85 Ortizas de regalías! 🎬💸");
      } else if (this.bossId === "dany_striper") {
        if (!window._danyPhotoFirstPaid) {
          window._danyPhotoFirstPaid = true;
          window._danyPhotoLastPaidDay = curDay;
          window.QuestSystem.addOrtizas(70, true);
          if (window.showNotification) window.showNotification("¡Dany te pagó 70 Ortizas por la sesión premium! 📸💋");
        } else if ((window._danyPhotoLastPaidDay || 0) < curDay) {
          window._danyPhotoLastPaidDay = curDay;
          window.QuestSystem.addOrtizas(20, true);
          if (window.showNotification) window.showNotification("📸 ¡Sesión extra con Dany! +20 Ortizas (límite diario).");
        } else if (window.showNotification) {
          window.showNotification("📸 ¡Fotos sacadas! Ya cobraste el cachet fotográfico de hoy.");
        }
      }
      if (window.syncGameHUD) window.syncGameHUD();
    }
    setTimeout(() => {
      this.hide();
      let nextDialogue = "nacho_after_duel_win";
      if (this.bossId.startsWith("emmy")) nextDialogue = "emmy_after_duel_win";
      else if (this.bossId === "nico") nextDialogue = "nico_pid_success";
      else if (this.bossId === "gian") nextDialogue = "gian_eigenflow_success";
      else if (this.bossId === "paco") nextDialogue = "paco_after_fight_win";
      else if (this.bossId === "dany_striper") nextDialogue = "dany_after_photoshoot_win";
      DialogueEngine.start(nextDialogue);
    }, 1800);
  },

  lose: function() {
    this.active = false;
    if (window.QuestSystem) {
      if (this.bossId === "nacho") {
        window.QuestSystem.spendOrtizas(30);
        if (window.showNotification) window.showNotification("¡Perdiste 30 Ortizas!");
      } else if (this.bossId === "paco") {
        window.QuestSystem.spendOrtizas(36);
        if (window.showNotification) window.showNotification("¡Perdiste 36 Ortizas por la pelea!");
      } else if (this.bossId === "dany_striper" || this.bossId.startsWith("emmy")) {
        // Penalty for Emmy is applied once inside emmy_after_duel_loss
      } else {
        window.QuestSystem.spendOrtizas(10);
        if (window.showNotification) window.showNotification("¡Perdiste 10 Ortizas por la derrota!");
      }

      if (window.syncGameHUD) window.syncGameHUD();
    }
    setTimeout(() => {
      this.hide();
      let nextDialogue = "nacho_after_duel_loss";
      if (this.bossId.startsWith("emmy")) nextDialogue = "emmy_after_duel_loss";
      else if (this.bossId === "paco") nextDialogue = "paco_after_fight_loss";
      else if (this.bossId === "gian") nextDialogue = "gian_eigenflow_loss";
      else if (this.bossId === "nico") nextDialogue = "nico_pid_failure";
      else if (this.bossId === "ciber") nextDialogue = "ciber_loss";
      else if (this.bossId === "dany_striper") nextDialogue = "dany_after_photoshoot_loss";
      DialogueEngine.start(nextDialogue);
    }, 1800);
  },

  hide: function() {
    this.active = false;
    if (this.futsalLoopId) { cancelAnimationFrame(this.futsalLoopId); this.futsalLoopId = null; }
    if (this.futsalTimer) { clearInterval(this.futsalTimer); this.futsalTimer = null; }
    if (this.pidLoopId) { cancelAnimationFrame(this.pidLoopId); this.pidLoopId = null; }
    const overlay = document.getElementById("boss-overlay");
    if (overlay) { overlay.style.display = "none"; overlay.remove(); }
    if (window.syncGameHUD) window.syncGameHUD();
  },

  startPidLoop: function() {
    setTimeout(() => {
      this.pidLoadLevel(this.pidLevelIndex || 0);
    }, 100);
  },

  pidLoadLevel: function(index) {
    this.pidLevelIndex = index;
    const level = this.pidLevels[this.pidLevelIndex];
    if (!level) return;

    this.pidY = 30; // Reset drone position near the top
    this.pidVy = 0;
    this.pidErrorIntegral = 0;
    this.pidPrevError = this.pidY - this.pidTargetY;
    this.pidMass = level.mass;
    this.pidGravity = level.gravity;
    this.pidWind = level.wind;
    this.pidTolerance = level.tolerance;
    this.pidStableTimeRequired = level.stableTimeRequired;
    this.pidUnlockedSliders = level.unlockedSliders;
    this.pidTimeInStableZone = 0;
    this.pidIsGameOver = false;

    // Reset some UI elements
    const modal = document.getElementById("pid-modal-overlay");
    if (modal) modal.style.display = "none";

    const titleEl = document.getElementById("pid-level-title");
    if (titleEl) titleEl.innerText = level.title;

    const statusEl = document.getElementById("pid-level-status");
    if (statusEl) {
      statusEl.innerText = "SINTONIZANDO";
      statusEl.style.color = "#f59e0b";
    }

    const descEl = document.getElementById("pid-level-desc");
    if (descEl) descEl.innerText = level.desc;

    // Reset progress bar
    const bar = document.getElementById("pid-stability-bar");
    if (bar) bar.style.width = "0%";
    const txt = document.getElementById("pid-stability-text");
    if (txt) txt.innerText = "ESTABILIDAD DEL SISTEMA: 0%";

    // Enable/disable sliders based on unlocked sliders
    const slKp = document.getElementById("pid-slider-kp");
    const slKi = document.getElementById("pid-slider-ki");
    const slKd = document.getElementById("pid-slider-kd");

    const lblKp = document.getElementById("label-kp");
    const lblKi = document.getElementById("label-ki");
    const lblKd = document.getElementById("label-kd");

    if (slKp) {
      slKp.disabled = !level.unlockedSliders.includes('kp');
      if (slKp.disabled) {
        slKp.value = 0;
        if (lblKp) { lblKp.innerHTML = "KP [🔒]"; lblKp.style.color = "#475569"; }
      } else {
        slKp.value = 1.0;
        if (lblKp) { lblKp.innerHTML = "KP"; lblKp.style.color = "#06b6d4"; }
      }
    }
    if (slKi) {
      slKi.disabled = !level.unlockedSliders.includes('ki');
      if (slKi.disabled) {
        slKi.value = 0;
        if (lblKi) { lblKi.innerHTML = "KI [🔒]"; lblKi.style.color = "#475569"; }
      } else {
        slKi.value = 0.05;
        if (lblKi) { lblKi.innerHTML = "KI"; lblKi.style.color = "#f59e0b"; }
      }
    }
    if (slKd) {
      slKd.disabled = !level.unlockedSliders.includes('kd');
      if (slKd.disabled) {
        slKd.value = 0;
        if (lblKd) { lblKd.innerHTML = "KD [🔒]"; lblKd.style.color = "#475569"; }
      } else {
        slKd.value = 0.05;
        if (lblKd) { lblKd.innerHTML = "KD"; lblKd.style.color = "#ef4444"; }
      }
    }

    // Update Slider Value Texts on Screen
    this.updatePidSliders();

    if (this.pidLoopId) {
      cancelAnimationFrame(this.pidLoopId);
    }
    this.pidLastTick = Date.now();
    this.pidLoop();
  },

  updatePidSliders: function() {
    const slKp = document.getElementById("pid-slider-kp");
    const slKi = document.getElementById("pid-slider-ki");
    const slKd = document.getElementById("pid-slider-kd");

    const valKp = document.getElementById("pid-val-kp");
    const valKi = document.getElementById("pid-val-ki");
    const valKd = document.getElementById("pid-val-kd");

    const kp = slKp ? parseFloat(slKp.value) : 0;
    const ki = slKi ? parseFloat(slKi.value) : 0;
    const kd = slKd ? parseFloat(slKd.value) : 0;

    if (valKp) valKp.innerText = kp.toFixed(1);
    if (valKi) valKi.innerText = ki.toFixed(2);
    if (valKd) valKd.innerText = kd.toFixed(2);

    this.pidKp = kp;
    this.pidKi = ki;
    this.pidKd = kd;
  },

  pidReset: function() {
    this.pidY = 30;
    this.pidVy = 0;
    this.pidErrorIntegral = 0;
    this.pidTimeInStableZone = 0;
    this.pidTrackingHistory = [];
    if (window.showNotification) {
      window.showNotification("🔄 ¡Simulador restablecido!");
    }
  },

  pidDisturb: function() {
    this.pidDisturbanceForce = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 80);
    this.pidDisturbanceTimer = 0.8; // seconds duration
    if (window.showNotification) {
      window.showNotification("💨 ¡Ráfaga manual en el túnel de viento!");
    }
  },

  pidModalContinue: function() {
    if (this.pidLevelIndex < this.pidLevels.length - 1) {
      this.pidLoadLevel(this.pidLevelIndex + 1);
    } else {
      this.win();
    }
  },

  pidLeave: function() {
    this.active = false;
    this.hide();
    DialogueEngine.start("nico_house");
  },

  eigenflowLeave: function() {
    this.active = false;
    this.hide();
    DialogueEngine.start("gian_house");
  },

  emmyLeave: function() {
    const wasTournament = this.bossId === "emmy_3";
    this.active = false;
    this.hide();
    if (wasTournament && window.emmyPendingPostMatchTalk) {
      window.emmyPendingPostMatchTalk = false;
      DialogueEngine.start("emmy_post_match");
    } else if (!wasTournament) {
      DialogueEngine.start("emmy_dt");
    }
  },

  pacoLeave: function() {
    this.active = false;
    this.hide();
    DialogueEngine.start("paco_after_fight_loss");
  },

  danyLeave: function() {
    this.active = false;
    this.hide();
    DialogueEngine.start("dany_after_photoshoot_loss");
  },

  pidLoop: function() {
    if (!this.active || this.bossId !== "nico") return;

    const tick = () => {
      if (!this.active || this.bossId !== "nico" || this.pidIsGameOver) return;

      const now = Date.now();
      let dt = (now - (this.pidLastTick || now)) / 1000;
      if (dt <= 0) dt = 0.016;
      if (dt > 0.1) dt = 0.1; // clamp
      this.pidLastTick = now;

      this.pidSimTime += dt;

      // Calculate Error (y-setpoint coordinate offset)
      let error = this.pidY - this.pidTargetY; // positive meaning drone is physically below the setpoint line

      // Integral
      this.pidErrorIntegral += error * dt;
      const maxIntegral = 150;
      if (this.pidErrorIntegral > maxIntegral) this.pidErrorIntegral = maxIntegral;
      if (this.pidErrorIntegral < -maxIntegral) this.pidErrorIntegral = -maxIntegral;

      // Derivative (opposing velocity)
      let errorDerivative = this.pidVy; 

      // PID outputs
      let kpTerm = (this.pidKp || 0) * error;
      let kiTerm = (this.pidKi || 0) * this.pidErrorIntegral;
      let kdTerm = (this.pidKd || 0) * errorDerivative;

      let thrust = kpTerm + kiTerm - kdTerm;

      // Disturbance forces
      let windForce = 0;
      if (this.pidWind === 'dynamic') {
        const t = this.pidSimTime;
        windForce = Math.sin(t * 3.5) * 45 + Math.cos(t * 8) * 15;
      }

      // Manual disturbance timer
      if (this.pidDisturbanceTimer > 0) {
        windForce += this.pidDisturbanceForce;
        this.pidDisturbanceTimer -= dt;
      }

      // Physics integration (Y-axis points downwards in canvas)
      // Gravity pulls DOWN (increases Y), thrust pulls UP (decreases Y)
      let accY = this.pidGravity + (windForce / this.pidMass) - (thrust / this.pidMass);
      
      this.pidVy += accY * dt;
      
      // limit speed
      const maxVel = 400;
      if (this.pidVy > maxVel) this.pidVy = maxVel;
      if (this.pidVy < -maxVel) this.pidVy = -maxVel;

      this.pidY += this.pidVy * dt;

      // Clamp canvas boundaries
      if (this.pidY < 12) {
        this.pidY = 12;
        this.pidVy = 0;
      } else if (this.pidY > 218) {
        this.pidY = 218;
        this.pidVy = 0;
      }

      this.pidPrevError = error;

      // Oscilloscope history
      if (!this.pidTrackingHistory) this.pidTrackingHistory = [];
      this.pidTrackingHistory.push({ time: this.pidSimTime, y: this.pidY });
      if (this.pidTrackingHistory.length > 150) {
        this.pidTrackingHistory.shift();
      }

      // Progress bar & stability zone calculations
      let withinTolerance = Math.abs(this.pidY - this.pidTargetY) <= this.pidTolerance;
      if (withinTolerance) {
        this.pidTimeInStableZone += dt;
      } else {
        this.pidTimeInStableZone = Math.max(0, this.pidTimeInStableZone - dt * 2.2);
      }

      let stabilityPercentage = Math.min(100, Math.floor((this.pidTimeInStableZone / this.pidStableTimeRequired) * 100));
      
      // Update progress elements on screen
      const sBar = document.getElementById("pid-stability-bar");
      if (sBar) sBar.style.width = `${stabilityPercentage}%`;

      const sTxt = document.getElementById("pid-stability-text");
      if (sTxt) {
        sTxt.innerText = `ESTABILIDAD DEL SISTEMA: ${stabilityPercentage}%`;
      }

      this.drawPidCanvas();

      if (stabilityPercentage >= 100) {
        this.pidIsGameOver = true;
        
        // Show overlay with explanation
        const mod = document.getElementById("pid-modal-overlay");
        const mTitle = document.getElementById("pid-modal-title");
        const mText = document.getElementById("pid-modal-text");
        const mBtn = document.getElementById("pid-modal-btn");

        if (mod && mTitle && mText && mBtn) {
          mTitle.innerText = "¡NIVEL COMPLETADO!";
          mTitle.style.color = "#10b981";

          if (this.pidLevelIndex === 0) {
            mText.innerText = "¡Excelente! Lograste sintonizar el control Proporcional (Kp). Pero Nico le va a subir la gravedad al doble...";
            mBtn.innerText = "SIGUIENTE NIVEL 🛸";
          } else if (this.pidLevelIndex === 1) {
            mText.innerText = "¡Increíble! El control Integral (Ki) anuló el error de estado estacionario del peso extra. Ahora viene la prueba de alta inercia (alta masa)...";
            mBtn.innerText = "SIGUIENTE NIVEL 🛸";
          } else if (this.pidLevelIndex === 2) {
            mText.innerText = "¡Uauh! Amortiguaste las oscilaciones inerciales usando la ganancia Derivativa (Kd). Te queda la prueba final: ¡Ráfagas de Viento Serrano!";
            mBtn.innerText = "EXAMEN FINAL 🌬️";
          } else {
            mText.innerText = "¡SÍ! Sintonizaste un controlador PID robusto perfecto de grado aeronáutico rascando las ráfagas. ¡Nico quedó asombrado por tu expertise!";
            mBtn.innerText = "RECIBIR PREMIO Y FINALIZAR 🎁";
          }
          mod.style.display = "flex";
        }

        const statEl = document.getElementById("pid-level-status");
        if (statEl) {
          statEl.innerText = "ESTABLECIDO";
          statEl.style.color = "#10b981";
        }
      }

      this.pidLoopId = requestAnimationFrame(tick);
    };

    this.pidLoopId = requestAnimationFrame(tick);
  },

  drawPidCanvas: function() {
    const canvas = document.getElementById("pid-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    // Clear background
    ctx.fillStyle = "#0c111d";
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = "rgba(6, 182, 212, 0.05)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Target/Tolerance zone backband
    ctx.fillStyle = "rgba(16, 185, 129, 0.08)";
    ctx.fillRect(0, this.pidTargetY - this.pidTolerance, w, this.pidTolerance * 2);

    ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, this.pidTargetY - this.pidTolerance); ctx.lineTo(w, this.pidTargetY - this.pidTolerance);
    ctx.moveTo(0, this.pidTargetY + this.pidTolerance); ctx.lineTo(w, this.pidTargetY + this.pidTolerance);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target line
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, this.pidTargetY); ctx.lineTo(w, this.pidTargetY); ctx.stroke();

    ctx.fillStyle = "#06b6d4";
    ctx.font = "bold 8px monospace";
    ctx.fillText("SETPOINT (SP)", w - 75, this.pidTargetY - 4);

    // Oscilloscope line chart
    if (this.pidTrackingHistory && this.pidTrackingHistory.length > 1) {
      ctx.beginPath();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(245, 158, 11, 0.6)";
      for (let i = 0; i < this.pidTrackingHistory.length; i++) {
        let xPos = (i / 150) * (w - 80) + 10;
        let yPos = this.pidTrackingHistory[i].y;
        if (i === 0) ctx.moveTo(xPos, yPos);
        else ctx.lineTo(xPos, yPos);
      }
      ctx.stroke();
    }

    // Drone
    let dx = w / 2 + 50;
    let dy = this.pidY;

    // Plumes
    let error = dy - this.pidTargetY;
    if (error > 0 && Math.random() > 0.3) {
      let flameSize = Math.min(25, 4 + error * 0.15);
      ctx.fillStyle = Math.random() > 0.5 ? "#f97316" : "#ef4444";
      ctx.beginPath();
      ctx.moveTo(dx - 12, dy + 3); ctx.lineTo(dx - 10, dy + 3 + flameSize); ctx.lineTo(dx - 8, dy + 3);
      ctx.moveTo(dx + 8, dy + 3); ctx.lineTo(dx + 10, dy + 3 + flameSize); ctx.lineTo(dx + 12, dy + 3);
      ctx.fill();
    }

    // Arms
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx - 16, dy - 2); ctx.lineTo(dx + 16, dy + 2);
    ctx.moveTo(dx - 16, dy + 2); ctx.lineTo(dx + 16, dy - 2);
    ctx.stroke();

    // Rotors
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(dx - 18, dy - 5, 4, 4);
    ctx.fillRect(dx + 14, dy - 5, 4, 4);

    // Propellers
    ctx.strokeStyle = "rgba(226, 232, 240, 0.75)";
    ctx.lineWidth = 1;
    let simTime = this.pidSimTime || 0;
    let propOffset = Math.sin(simTime * 45) * 12;
    ctx.beginPath();
    ctx.moveTo(dx - 16 - propOffset, dy - 5); ctx.lineTo(dx - 16 + propOffset, dy - 5);
    ctx.moveTo(dx + 16 - propOffset, dy - 5); ctx.lineTo(dx + 16 + propOffset, dy - 5);
    ctx.stroke();

    // Core Pod
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(dx, dy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#22d3ee";
    ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill();

    // Struts
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dx - 5, dy + 7); ctx.lineTo(dx - 8, dy + 12); ctx.lineTo(dx - 11, dy + 12);
    ctx.moveTo(dx + 5, dy + 7); ctx.lineTo(dx + 8, dy + 12); ctx.lineTo(dx + 11, dy + 12);
    ctx.stroke();

    // Status Texts
    ctx.fillStyle = "#94a3b8";
    ctx.font = "7px Courier New, monospace";
    ctx.fillText(`DRON H-900: ALT: ${(230 - dy).toFixed(1)}m`, 10, 15);
    ctx.fillText(`VEL_Y: ${(-this.pidVy).toFixed(1)}m/s`, 10, 24);
    ctx.fillText(`ERROR_Y: ${(dy - this.pidTargetY).toFixed(1)}px`, 10, 33);
    ctx.fillText(`MASA: ${this.pidMass.toFixed(1)}kg`, 10, 42);
    ctx.fillText(`GRAVEDAD: ${this.pidGravity}m/s²`, 10, 51);

    let windText = "ESTABLE (0.0N)";
    let windColor = "#10b981";
    if (this.pidWind === 'dynamic') {
      windText = "DIN. (VIENTO SERRANO)";
      windColor = "#ef4444";
    } else if (this.pidDisturbanceTimer > 0) {
      windText = `RAFAGA (${(this.pidDisturbanceForce/10).toFixed(0)}N)`;
      windColor = "#fb923c";
    }
    ctx.fillStyle = windColor;
    ctx.fillText(`VIENTO: ${windText}`, 10, 60);

    // Target tracking dot
    let withinRange = Math.abs(dy - this.pidTargetY) <= this.pidTolerance;
    ctx.fillStyle = withinRange ? "#10b981" : "#f59e0b";
    ctx.beginPath(); ctx.arc(dx - 120, dy, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = withinRange ? "rgba(16, 185, 129, 0.4)" : "rgba(245, 158, 11, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(dx - 120, dy, 7, 0, Math.PI * 2); ctx.stroke();
  }
};

window.startNachoBattle = function() {
  BossSystem.start("nacho");
};

// --- SYSTEM: TIME OF DAY & LIVE WORLD SPW MECHANIC ---
window.TimeAndSpawnSystem = {
  currentPhase: "mañana", // mañana -> tarde -> noche
  currentDay: 1,
  phaseTimer: 0,
  PHASE_DURATION: 180000, // 3 minutes absolute duration per phase so it does not feel rushed!
  lastTick: Date.now(),

  init: function() {
    this.currentPhase = "mañana";
    this.currentDay = 1;
    this.phaseTimer = 0;
    this.lastTick = Date.now();
    if (window.MapSystem && typeof window.MapSystem.syncTimeVips === "function") {
      window.MapSystem.syncTimeVips(this.currentPhase);
    }
    this.updateHUD();
  },

  update: function() {
    const now = Date.now();
    const dt = now - this.lastTick;
    this.lastTick = now;

    if (window.isPhoneActive || window.isShopping || window.isMenuOpen) return;
    if (window.BossSystem && window.BossSystem.active) return;
    if (window.DialogueEngine && window.DialogueEngine.active) return;

    this.phaseTimer += dt;
    if (this.phaseTimer >= this.PHASE_DURATION) {
      this.phaseTimer = 0;
      this.advancePhase();
    }
  },

  advancePhase: function() {
    if (this.currentPhase === "mañana") {
      this.currentPhase = "tarde";
      if (window.showNotification) {
        window.showNotification("🌅 ¡Llegó la Tarde! El sol empieza a caer en Carlos Paz.");
      }
    } else if (this.currentPhase === "tarde") {
      this.currentPhase = "noche";
      if (window.showNotification) {
        window.showNotification("🌙 ¡Llegó la Noche! Cuidado con los inspectores verdes.");
      }
    } else {
      this.currentPhase = "mañana";
      this.currentDay++;
      if (window.QuestSystem) {
        window.QuestSystem.vipResolvedGirls = {};
      }
      if (window.CryptoSystem && typeof window.CryptoSystem.checkDailyHack === "function") {
        window.CryptoSystem.checkDailyHack(this.currentDay);
      }
      if (window.showNotification) {
        window.showNotification(`🌞 ¡DÍA ${this.currentDay}! Un hermoso amanecer en Carlos Paz (VIPs y calendario renovados).`);
      }
    }

    this.updateHUD();
    this.rotateNpcs();
    if (window.ExpansionSystem && window.ExpansionSystem.onDayOrPhaseChanged) {
      window.ExpansionSystem.onDayOrPhaseChanged();
    }
  },

  sleepUntilNight: function() {
    this.currentPhase = "noche";
    this.phaseTimer = 0;
    this.lastTick = Date.now();
    this.updateHUD();
    this.rotateNpcs();
    if (window.ExpansionSystem && window.ExpansionSystem.onDayOrPhaseChanged) {
      window.ExpansionSystem.onDayOrPhaseChanged();
    }
    if (window.showNotification) {
      window.showNotification(`🌙 ¡Cayó la Noche del Día ${this.currentDay}! Vida al 100% — Cancha de Emmy habilitada.`);
    }
  },

  sleepUntilNextDay: function(targetPhase = "mañana") {
    this.currentDay++;
    this.currentPhase = targetPhase === "noche" ? "noche" : "mañana";
    this.phaseTimer = 0;
    this.lastTick = Date.now();
    window._ciberEarnedToday = 0;
    window._emmyTrainingWinsToday = 0;
    if (window.QuestSystem) {
      window.QuestSystem.vipResolvedGirls = {};
    }
    if (window.CryptoSystem && typeof window.CryptoSystem.checkDailyHack === "function") {
      window.CryptoSystem.checkDailyHack(this.currentDay);
    }
    this.updateHUD();
    this.rotateNpcs();
    if (window.ExpansionSystem && window.ExpansionSystem.onDayOrPhaseChanged) {
      window.ExpansionSystem.onDayOrPhaseChanged();
    }
    if (window.showNotification) {
      window.showNotification(
        this.currentPhase === "noche"
          ? `🌙 ¡Noche del Día ${this.currentDay}! Vida al 100%, VIPs renovadas y listo para el próximo choque.`
          : `☀️ ¡Amaneció el Día ${this.currentDay}! Vida al 100%, VIPs renovadas y nueva jornada.`
      );
    }
  },

  updateHUD: function() {
    if (window.syncGameHUD) window.syncGameHUD();
  },

  drawOverlay: function(ctx, width, height) {
    if (this.currentPhase === "tarde") {
      // Discarded the afternoon sunset filter as requested to keep rendering crispy!
    } else if (this.currentPhase === "noche") {
      // Soft, highly readable dark-blue twilight filter
      ctx.fillStyle = "rgba(12, 16, 32, 0.16)";
      ctx.fillRect(0, 0, width, height);
    } else {
      // Crisp morning light touch
      ctx.fillStyle = "rgba(254, 240, 138, 0.03)";
      ctx.fillRect(0, 0, width, height);
    }
  },

  rotateNpcs: function() {
    // Reset regular street girls on phase change, while preserving conquered VIP WhatsApp unlocks!
    if (window.QuestSystem) {
      window.QuestSystem.charmedGirls = (window.QuestSystem.charmedGirls || []).filter(
        id => typeof id === "string" && id.startsWith("vip_")
      );
    }

    // Swap active VIP roster for current time phase (mañana / tarde / noche)
    if (window.MapSystem && typeof window.MapSystem.syncTimeVips === "function") {
      window.MapSystem.syncTimeVips(this.currentPhase);
    }

    const spots = {
      chica_jenny: [
        { x: 3, y: 5 },
        { x: 11, y: 3 },
        { x: 3, y: 10 }
      ],
      chica_mili: [
        { x: 4, y: 8 },
        { x: 10, y: 4 },
        { x: 9, y: 11 }
      ],
      chica_sol: [
        { x: 7, y: 7 },
        { x: 4, y: 2 },
        { x: 12, y: 11 }
      ],
      chica_sofia: [
        { x: 11, y: 13 },
        { x: 2, y: 6 },
        { x: 8, y: 2 }
      ],
      chica_micaela: [
        { x: 8, y: 5 },
        { x: 12, y: 8 },
        { x: 2, y: 8 }
      ],
      chica_camila: [
        { x: 4, y: 3 },
        { x: 3, y: 5 },
        { x: 5, y: 2 }
      ]
    };

    // Safely update NPC coordinates
    const map2 = window.MapSystem.map2;
    if (map2 && map2.npcs) {
      const jenny = map2.npcs.find(n => n.id === "chica_jenny");
      if (jenny) {
        const rSpot = spots.chica_jenny[Math.floor(Math.random() * spots.chica_jenny.length)];
        jenny.x = rSpot.x;
        jenny.y = rSpot.y;
      }
    }

    const map3 = window.MapSystem.map3;
    if (map3 && map3.npcs) {
      const mili = map3.npcs.find(n => n.id === "chica_mili");
      if (mili) {
        const rSpot = spots.chica_mili[Math.floor(Math.random() * spots.chica_mili.length)];
        mili.x = rSpot.x;
        mili.y = rSpot.y;
      }
    }

    const map4 = window.MapSystem.map4;
    if (map4 && map4.npcs) {
      const sol = map4.npcs.find(n => n.id === "chica_sol");
      if (sol) {
        const rSpot = spots.chica_sol[Math.floor(Math.random() * spots.chica_sol.length)];
        sol.x = rSpot.x;
        sol.y = rSpot.y;
      }
      const sofia = map4.npcs.find(n => n.id === "chica_sofia");
      if (sofia) {
        const rSpot = spots.chica_sofia[Math.floor(Math.random() * spots.chica_sofia.length)];
        sofia.x = rSpot.x;
        sofia.y = rSpot.y;
      }
    }

    const map5 = window.MapSystem.map5;
    if (map5 && map5.npcs) {
      const micaela = map5.npcs.find(n => n.id === "chica_micaela");
      if (micaela) {
        const rSpot = spots.chica_micaela[Math.floor(Math.random() * spots.chica_micaela.length)];
        micaela.x = rSpot.x;
        micaela.y = rSpot.y;
      }
    }

    const map6 = window.MapSystem.map6;
    if (map6 && map6.npcs) {
      const camila = map6.npcs.find(n => n.id === "chica_camila");
      if (camila) {
        const rSpot = spots.chica_camila[Math.floor(Math.random() * spots.chica_camila.length)];
        camila.x = rSpot.x;
        camila.y = rSpot.y;
      }
    }
  }
};

window.toggleFullscreen = function() {
  const elem = document.documentElement;
  const isFullScreen = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
  
  if (!isFullScreen) {
    const req = elem.requestFullscreen || elem.webkitRequestFullscreen || elem.mozRequestFullScreen || elem.msRequestFullscreen;
    if (req) {
      req.call(elem).then(() => {
        setTimeout(() => {
          if (window.GameEngine && window.GameEngine.resizeCanvas) {
            window.GameEngine.resizeCanvas();
          }
        }, 150);
      }).catch(err => {
        console.log("Fullscreen request rejected:", err);
      });
    }
  } else {
    const exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
    if (exitFs) {
      exitFs.call(document).then(() => {
        setTimeout(() => {
          if (window.GameEngine && window.GameEngine.resizeCanvas) {
            window.GameEngine.resizeCanvas();
          }
        }, 150);
      }).catch(err => console.log(err));
    }
  }
};

// Utility helper to trigger robust resizing that covers browser reflow delays
const triggerEngineResize = () => {
  if (window.GameEngine && window.GameEngine.resizeCanvas) {
    window.GameEngine.resizeCanvas();
  }
};

const triggerDelayedEngineResizes = () => {
  triggerEngineResize();
  setTimeout(triggerEngineResize, 50);
  setTimeout(triggerEngineResize, 150);
  setTimeout(triggerEngineResize, 300);
  setTimeout(triggerEngineResize, 500);
};

// Fullscreen state listener to dynamically update UI labels and trigger crisp canvas redraws
document.addEventListener("fullscreenchange", () => {
  const btn = document.getElementById("fullscreen-btn");
  if (btn) {
    const isFullScreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
    btn.innerHTML = isFullScreen ? "⛶ CHICA" : "⛶ COMPLETA";
  }
  triggerDelayedEngineResizes();
});

document.addEventListener("webkitfullscreenchange", () => {
  const btn = document.getElementById("fullscreen-btn");
  if (btn) {
    const isFullScreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
    btn.innerHTML = isFullScreen ? "⛶ CHICA" : "⛶ COMPLETA";
  }
  triggerDelayedEngineResizes();
});

// Explicitly hook orientationchange & resize with multi-frame checks
window.addEventListener("orientationchange", triggerDelayedEngineResizes);
window.addEventListener("resize", triggerDelayedEngineResizes);

// --- MOBILE BACK BUTTON / SWIPE-BACK INTERCEPTOR ---
// Direct support for hardware/browser back gesture to escape conversation dialogues, close the cellphone, or close boss duels
window.addEventListener("popstate", (e) => {
  let handled = false;
  
  if (window.DialogueEngine && window.DialogueEngine.active) {
    window.DialogueEngine.cancel();
    handled = true;
  }
  
  if (window.isPhoneActive) {
    if (window.toggleRamiPhone) {
      window.toggleRamiPhone(false);
    }
    handled = true;
  }
  
  if (window.BossSystem && window.BossSystem.active) {
    window.BossSystem.active = false;
    if (window.BossSystem.hide) {
      window.BossSystem.hide();
    }
    handled = true;
  }
  
  if (handled) {
    // Re-push state so next back gesture/hardware button press is also captured
    if (window.history && window.history.pushState) {
      window.history.pushState({ inGameNav: true }, "");
    }
  }
});

// Seed an initial back state when main.js executes so the very first popstate can be caught cleanly
if (window.history && window.history.pushState) {
  window.history.pushState({ inGameNav: true }, "");
}

// Capture PID/EigenFlow win events from the high-fidelity iframe
window.addEventListener("message", (e) => {
  if (e.data && e.data.type === "pid_win") {
    if (window.BossSystem && window.BossSystem.active && window.BossSystem.bossId === "nico") {
      window.BossSystem.win();
    }
  } else if (e.data && e.data.type === "gian_win") {
    if (window.BossSystem && window.BossSystem.active && window.BossSystem.bossId === "gian") {
      window.currentGianScore = e.data.score || 0;
      window.BossSystem.win();
    }
  } else if (e.data && e.data.type === "emmy_tournament_sync") {
    window.emmyTournamentState = e.data.tournament || null;
    if (window.syncGameHUD) window.syncGameHUD();
  } else if (e.data && e.data.type === "emmy_tournament_reward") {
    const res = e.data.result;
    const goals = e.data.goals || 0;
    const cpuGoals = e.data.cpuGoals || 0;
    const isChampion = !!e.data.isChampion;
    const roundName = e.data.roundName || "Torneo Futsal";
    const currentDay = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
    // Schedule next official tournament match for tomorrow night!
    window.emmyNextMatchDay = currentDay + 1;
    window.emmyLastMatchReport = {
      result: res,
      goals,
      cpuGoals,
      opponentName: e.data.opponentName || "el rival",
      phase: e.data.phase || "league",
      roundName,
      isChampion,
      justQualified: !!e.data.justQualified,
      nextRivalName: e.data.nextRivalName || "",
      nextRoundName: e.data.nextRoundName || "",
      rank: e.data.rank || 1,
      pts: e.data.pts || 0,
      elimReason: e.data.elimReason || ""
    };
    window.emmyPendingPostMatchTalk = true;

    if (res === "emmy_win") {
      window.emmyGame3Won = true;
      if (isChampion) {
        window.isEmmyBeaten = true;
        window.hasWonFutsalCup = true;
      }
      const reward = isChampion ? 90 : (10 + goals * 3);
      if (window.QuestSystem) {
        window.QuestSystem.addOrtizas(reward, false);
      }
      if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
        window.AudioEngine.play("coin");
      }
      if (window.showNotification) {
        window.showNotification(
          isChampion
            ? `👑 ¡CAMPEÓN DE LA COPA EN EL ESTADIO KEMPES! +${reward} Ortizas 🏆`
            : `⚽ ¡Victoria en ${roundName}! +${reward} Ortizas · Próximo choque: Noche Día ${window.emmyNextMatchDay}`
        );
      }
    } else if (res === "emmy_draw") {
      if (window.QuestSystem) {
        window.QuestSystem.addOrtizas(6, false);
      }
      if (window.showNotification) {
        window.showNotification(`🤝 Empate en Liga (+1 pt y +6 Ortizas) · Próximo choque: Noche Día ${window.emmyNextMatchDay}`);
      }
    } else if (res === "emmy_loss") {
      if (window.showNotification) {
        window.showNotification(`⚽ Partido cerrado. Hablá con Emmy · Próximo choque: Noche Día ${window.emmyNextMatchDay}`);
      }
    }
    if (window.syncGameHUD) window.syncGameHUD();
  } else if (e.data && e.data.type === "emmy_close_menu") {
    if (window.BossSystem) {
      window.BossSystem.emmyLeave();
    }
    if (window.syncGameHUD) window.syncGameHUD();
  } else if (e.data && e.data.type === "emmy_win") {
    if (window.BossSystem && window.BossSystem.active && window.BossSystem.bossId.startsWith("emmy")) {
      window.currentEmmyGoals = e.data.goals || e.data.score || 0;
      window.BossSystem.win();
    }
  } else if (e.data && e.data.type === "emmy_loss") {
    if (window.BossSystem && window.BossSystem.active && window.BossSystem.bossId.startsWith("emmy")) {
      window.BossSystem.lose();
    }
  } else if (e.data && e.data.type === "ciber_win") {
    const rawEarned = Math.max(0, e.data.score || 0);
    const alreadyToday = window._ciberEarnedToday || 0;
    const DAILY_CIBER_CAP = 25;
    const granted = Math.max(0, Math.min(rawEarned, DAILY_CIBER_CAP - alreadyToday));
    window._ciberEarnedToday = alreadyToday + granted;
    if (window.QuestSystem && granted > 0) {
      window.QuestSystem.addOrtizas(granted, true);
      if (window.syncGameHUD) window.syncGameHUD();
      if (window.showNotification) {
        const capNote = window._ciberEarnedToday >= DAILY_CIBER_CAP ? " (límite diario 25 Ort.)" : "";
        window.showNotification(`💻 +${granted} Ortizas en el Ciber!${capNote} 💸`);
      }
    } else if (window.showNotification) {
      window.showNotification("💻 El Negro del Ciber ya cerró la caja de minado por hoy (máx. 25 Ortizas/día). Volvé mañana.");
    }
    const overlay = document.getElementById("boss-overlay");
    if (overlay) overlay.remove();
  } else if (e.data && e.data.type === "paco_win") {
    if (window.BossSystem && window.BossSystem.active && window.BossSystem.bossId === "paco") {
      window.BossSystem.win();
    }
  } else if (e.data && e.data.type === "paco_loss") {
    if (window.BossSystem && window.BossSystem.active && window.BossSystem.bossId === "paco") {
      window.BossSystem.lose();
    }
  } else if (e.data && e.data.type === "dany_photos_complete") {
    if (window.BossSystem && window.BossSystem.active && window.BossSystem.bossId === "dany_striper") {
      window.BossSystem.win();
    }
  }
});


