/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Player Entity and Input Module for Carlos Paz RPG - Villa Carlos Paz Retro RPG
 */

const Player = {
  // Coords in grid space
  gridX: 4,
  gridY: 7,

  // Render coords in pixel space (for smooth interpolation)
  x: 4 * TILE_SIZE,
  y: 7 * TILE_SIZE,

  // Target coords for interpolation
  targetX: 4 * TILE_SIZE,
  targetY: 7 * TILE_SIZE,

  isMoving: false,
  moveProgress: 0,
  moveSpeed: 0.18, // Progress increment per frame (smooth sprint)
  direction: "down", // "up", "down", "left", "right"
  activeDirection: null, // Active holding state for touchscreen joystick buttons
  moveEndTime: 0, // Precise timestamp marking the completion of the last grid step
  
  init: function() {
    this.resetToCoords(8, 2); // start spawn inside bedroom (next to bed)
    this.setupInputs();
  },

  resetToCoords: function(gx, gy) {
    this.gridX = gx;
    this.gridY = gy;
    this.x = gx * TILE_SIZE;
    this.y = gy * TILE_SIZE;
    this.targetX = this.x;
    this.targetY = this.y;
    this.isMoving = false;
    this.moveProgress = 0;
  },

  update: function() {
    if (this.isMoving) {
      // Interpolate x and y values
      this.moveProgress += this.moveSpeed;
      if (this.moveProgress >= 1) {
        this.x = this.targetX;
        this.y = this.targetY;
        this.isMoving = false;
        this.moveProgress = 0;
        this.onMoveEnd();
        this.moveEndTime = Date.now(); // Record when the tile action completed
      } else {
        // Linear interpolation
        this.x = this.x + (this.targetX - this.x) * this.moveSpeed * 2.5;
        this.y = this.y + (this.targetY - this.y) * this.moveSpeed * 2.5;
      }
    }

    // Continuous responsive walking when virtual D-PAD direction buttons are held down!
    if (!this.isMoving && this.activeDirection) {
      const now = Date.now();
      // Enforce sharp discrete step delay: 120ms from previous move completion
      if (now - this.moveEndTime >= 120) {
        this.tryMoveDirection(this.activeDirection);
      }
    }
  },

  tryMoveDirection: function(dir) {
    if (dir === "up") this.tryMove(0, -1, "up");
    else if (dir === "down") this.tryMove(0, 1, "down");
    else if (dir === "left") this.tryMove(-1, 0, "left");
    else if (dir === "right") this.tryMove(1, 0, "right");
  },

  onMoveEnd: function() {
    // Fluctuate crypto with every 100 steps
    window.cryptoSteps = (window.cryptoSteps || 0) + 1;
    if (window.cryptoSteps >= 100) {
      window.cryptoSteps = 0;
      if (window.CryptoSystem) {
        // Silent market update: players must inspect the app to spot price swings
        window.CryptoSystem.updatePrices();
      }
    }

    // Check if stepped on transitions trigger tiles
    const map = MapSystem.getActiveMap();
    const tileType = map.grid[this.gridY][this.gridX];

    // Check for Ortizas picking up
    if (window.QuestSystem) {
      window.QuestSystem.checkPickup(this.gridX, this.gridY);
    }

    // Check for ground weapon pickups
    if (window.CombatSystem && window.CombatSystem.checkWeaponPickup) {
      window.CombatSystem.checkWeaponPickup(this.gridX, this.gridY);
    }

    // Call ambush checking inside bridges!
    if (window.CombatSystem && window.CombatSystem.checkAmbushTrigger) {
      window.CombatSystem.checkAmbushTrigger(this.gridX, this.gridY);
    }

    if (MapSystem.currentMapId === 1 && tileType === 2) {
      if (window.pacoHasEscaped && window.CombatSystem && window.CombatSystem.zombies.some(z => z.id === "paco_boss")) {
        const now = Date.now();
        if (!window.lastPacoEscapeWarningTime || now - window.lastPacoEscapeWarningTime > 3000) {
          window.lastPacoEscapeWarningTime = now;
          if (window.showNotification) {
            window.showNotification("🚫 ¡Paco te tiene acorralado! No podés huir de tu propia casa.");
          }
        }
        this.gridY = 8;
        this.y = 8 * 32; // Assuming TILE_SIZE is 32 (defined globally as TILE_SIZE or 32)
        return;
      }
      // Step on exit mat -> Trigger transition to outside Zone 1 (Map 2) in front of Rami's house
      window.TransitionSystem.trigger(2, 7, 8, () => {
        console.log("Stepped outside using beautiful fade out/in!");
      });
    } else if (MapSystem.currentMapId === 6 && tileType === 2) {
      // Step on exit mat of Map 6 -> Transition to outside top-left house in Map 2
      window.TransitionSystem.trigger(2, 2, 3, () => {
        console.log("Left neighbor's house!");
      });
    } else if (MapSystem.currentMapId === 7 && tileType === 2) {
      // Step on exit mat of Map 7 -> Transition to outside Ciber in Map 5
      window.TransitionSystem.trigger(5, 3, 5, () => {
        console.log("Left the Ciber!");
      });
    } else if (MapSystem.currentMapId === 17 && tileType === 2) {
      // Step on exit mat of Map 17 -> Transition to outside Clinic in Map 8
      window.TransitionSystem.trigger(8, 12, 5, () => {
        console.log("Left the Clinic!");
      });
    } else if (MapSystem.currentMapId === 16 && tileType === 2) {
      // Step on exit mat of Zebra Electro Party (Map 16) -> Return cleanly to Plaza del Cucú (Map 5)
      window.TransitionSystem.trigger(5, 7, 6, () => {
        console.log("Left Zebra Electro Party!");
      });
    }
  },

  handleMapBoundaryTransition: function(dx, dy) {
    const currentMapId = MapSystem.currentMapId;
    let targetMapId = null;
    let spawnX = this.gridX;
    let spawnY = this.gridY;

    if (currentMapId === 2) {
      // Zone 1: La cuadra de Rami
      if (dy === 1 && this.gridY === 14) {
        // Move South -> Zone 2 (La Costanera) at top row
        targetMapId = 3;
        spawnX = Math.max(1, Math.min(13, this.gridX));
        spawnY = 0;
      }
    } else if (currentMapId === 3) {
      // Zone 2: La Costanera
      if (dy === -1 && this.gridY === 0) {
        // Move North -> Zone 1 (La Cuadra) at bottom row
        targetMapId = 2;
        spawnX = Math.max(1, Math.min(13, this.gridX));
        spawnY = 14;
      } else if (dy === 1 && this.gridY === 14) {
        // Move South -> Zone 4 (La Plaza del Ciber / map5) at top row
        targetMapId = 5;
        spawnX = Math.max(1, Math.min(13, this.gridX));
        spawnY = 0;
      } else if (dx === 1 && this.gridX === 14) {
        // Move East -> Zone 3 (La Peatonal) via concrete bridge (rows 7-8)
        if (this.gridY === 7 || this.gridY === 8) {
          targetMapId = 4;
          spawnX = 0;
          spawnY = this.gridY;
        }
      } else if (dx === -1 && this.gridX === 0) {
        // Move West -> Zone 8 (La Terminal / Map 9) crossing the left bridge
        if (this.gridY === 7 || this.gridY === 8) {
          targetMapId = 9;
          spawnX = 14;
          spawnY = this.gridY;
        }
      }
    } else if (currentMapId === 4) {
      // Zone 3: La Peatonal
      if (dx === -1 && this.gridX === 0) {
        // Move West -> Zone 2 (La Costanera) via bridge (rows 7-8)
        if (this.gridY === 7 || this.gridY === 8) {
          targetMapId = 3;
          spawnX = 14;
          spawnY = this.gridY;
        }
      }
    } else if (currentMapId === 5) {
      // Zone 4: Plaza del Ciber
      if (dy === -1 && this.gridY === 0) {
        // Move North -> Zone 2 (La Costanera) at bottom row
        targetMapId = 3;
        spawnX = Math.max(1, Math.min(13, this.gridX));
        spawnY = 14;
      } else if (dy === 1 && this.gridY === 14) {
        // Move South -> Zone 7 (Arístides) at top row
        targetMapId = 8;
        spawnX = Math.max(1, Math.min(13, this.gridX));
        spawnY = 0;
      }
    } else if (currentMapId === 8) {
      // Zone 7: Arístides (Nacho's Map)
      if (dy === -1 && this.gridY === 0) {
        targetMapId = 5;
        spawnX = Math.max(6, Math.min(8, this.gridX));
        spawnY = 14;
      } else if (dx === -1 && this.gridX === 0) {
        // Move West -> Puente Oeste (Map 10)
        targetMapId = 10;
        spawnX = 14;
        spawnY = (this.gridY <= 6) ? 6 : 7;
      } else if (dy === 1 && this.gridY === 14) {
        // Move South -> Puente Sur (Map 11)
        targetMapId = 11;
        spawnX = Math.max(3, Math.min(11, this.gridX));
        spawnY = 0;
      } else if (dx === 1 && this.gridX === 14) {
        // Move East -> Puente Este (Map 12)
        targetMapId = 12;
        spawnX = 0;
        spawnY = (this.gridY <= 6) ? 6 : 7;
      }
    } else if (currentMapId === 10) {
      if (dx === 1 && this.gridX === 14) {
        targetMapId = 8;
        spawnX = 0;
        spawnY = (this.gridY <= 6) ? 6 : 7;
      } else if (dx === -1 && this.gridX === 0) {
        targetMapId = 13;
        spawnX = 14;
        spawnY = (this.gridY <= 6) ? 6 : 7;
      }
    } else if (currentMapId === 11) {
      if (dy === -1 && this.gridY === 0) {
        targetMapId = 8;
        spawnX = Math.max(3, Math.min(11, this.gridX));
        spawnY = 14;
      } else if (dy === 1 && this.gridY === 14) {
        targetMapId = 15;
        spawnX = Math.max(3, Math.min(11, this.gridX));
        spawnY = 0;
      }
    } else if (currentMapId === 12) {
      if (dx === -1 && this.gridX === 0) {
        targetMapId = 8;
        spawnX = 14;
        spawnY = (this.gridY <= 6) ? 6 : 7;
      } else if (dx === 1 && this.gridX === 14) {
        targetMapId = 14;
        spawnX = 0;
        spawnY = (this.gridY <= 6) ? 6 : 7;
      }
    } else if (currentMapId === 13) {
      if (dx === 1 && this.gridX === 14) {
        targetMapId = 10;
        spawnX = 0;
        spawnY = (this.gridY <= 6) ? 6 : 7;
      }
    } else if (currentMapId === 14) {
      if (dx === -1 && this.gridX === 0) {
        targetMapId = 12;
        spawnX = 14;
        spawnY = (this.gridY <= 6) ? 6 : 7;
      }
    } else if (currentMapId === 15) {
      if (dy === -1 && this.gridY === 0) {
        targetMapId = 11;
        spawnX = Math.max(3, Math.min(11, this.gridX));
        spawnY = 14;
      }
    } else if (currentMapId === 9) {
      if (dx === -1 && this.gridX === 0) {
        // Ian's map no longer connects with Nacho's map (Map 8)
        targetMapId = null;
      } else if (dx === 1 && this.gridX === 14) {
        if (this.gridY === 7 || this.gridY === 8) {
          targetMapId = 3; // La Costanera (West bridge entry)
          spawnX = 0;
          spawnY = this.gridY;
        }
      }
    } else if (currentMapId === 21) {
      // Sede Aeroespacial Elon (Córdoba) -> North: Parque Sarmiento (22), East: Nueva Córdoba (23)
      if (dy === -1 && this.gridY === 0) {
        targetMapId = 22; spawnX = Math.max(5, Math.min(9, this.gridX)); spawnY = 14;
      } else if (dx === 1 && this.gridX === 14) {
        targetMapId = 23; spawnX = 0; spawnY = Math.max(5, Math.min(8, this.gridY));
      }
    } else if (currentMapId === 22) {
      // Parque Sarmiento -> North: Cerro Uritorco (27, gated), South: Sede Elon (21), East: La Cañada / Centro (24)
      if (dy === -1 && this.gridY === 0) {
        if (!window.uritorcoUnlocked) {
          if (window.showNotification) {
            window.showNotification("🌫️ ¡Neblina violeta y una melódica insoportable te frenan! Averiguá en el Buen Pastor cómo cruzar.");
          }
          if (window.AudioEngine && window.AudioEngine.play) window.AudioEngine.play("error");
          return;
        }
        targetMapId = 27; spawnX = Math.max(5, Math.min(9, this.gridX)); spawnY = 14;
      } else if (dy === 1 && this.gridY === 14) {
        targetMapId = 21; spawnX = Math.max(5, Math.min(9, this.gridX)); spawnY = 0;
      } else if (dx === 1 && this.gridX === 14) {
        targetMapId = 24; spawnX = 0; spawnY = Math.max(5, Math.min(8, this.gridY));
      }
    } else if (currentMapId === 23) {
      // Nueva Córdoba & Buen Pastor -> West: Sede Elon (21), North: La Cañada (24), East: Güemes & Kempes (25)
      if (dx === -1 && this.gridX === 0) {
        targetMapId = 21; spawnX = 14; spawnY = Math.max(5, Math.min(8, this.gridY));
      } else if (dy === -1 && this.gridY === 0) {
        targetMapId = 24; spawnX = Math.max(5, Math.min(9, this.gridX)); spawnY = 14;
      } else if (dx === 1 && this.gridX === 14) {
        targetMapId = 25; spawnX = 0; spawnY = Math.max(5, Math.min(8, this.gridY));
      }
    } else if (currentMapId === 24) {
      // La Cañada & Plaza San Martín -> West: Parque Sarmiento (22), South: Nueva Córdoba (23), East: Patio Olmos / Asambleas (28)
      if (dx === -1 && this.gridX === 0) {
        targetMapId = 22; spawnX = 14; spawnY = Math.max(5, Math.min(8, this.gridY));
      } else if (dy === 1 && this.gridY === 14) {
        targetMapId = 23; spawnX = Math.max(5, Math.min(9, this.gridX)); spawnY = 0;
      } else if (dx === 1 && this.gridX === 14) {
        targetMapId = 28; spawnX = 0; spawnY = Math.max(5, Math.min(8, this.gridY));
      }
    } else if (currentMapId === 25) {
      // Barrio Güemes & Kempes -> West: Nueva Córdoba (23), North: Patio Olmos / Asambleas (28)
      if (dx === -1 && this.gridX === 0) {
        targetMapId = 23; spawnX = 14; spawnY = Math.max(5, Math.min(8, this.gridY));
      } else if (dy === -1 && this.gridY === 0) {
        targetMapId = 28; spawnX = Math.max(5, Math.min(9, this.gridX)); spawnY = 14;
      }
    } else if (currentMapId === 27) {
      // Cima del Cerro Uritorco -> South: Parque Sarmiento (22)
      if (dy === 1 && this.gridY === 14) {
        targetMapId = 22; spawnX = Math.max(5, Math.min(9, this.gridX)); spawnY = 0;
      }
    } else if (currentMapId === 28) {
      // Patio Olmos & Bulevar de las Asambleas -> West: La Cañada (24), South: Güemes & Kempes (25)
      if (dx === -1 && this.gridX === 0) {
        targetMapId = 24; spawnX = 14; spawnY = Math.max(5, Math.min(8, this.gridY));
      } else if (dy === 1 && this.gridY === 14) {
        targetMapId = 25; spawnX = Math.max(5, Math.min(9, this.gridX)); spawnY = 0;
      }
    } else if (currentMapId === 26) {
      // Casa Rosada / Plaza de Mayo -> West: Av. 9 de Julio & Obelisco (30)
      if (dx === -1 && this.gridX === 0) {
        targetMapId = 30; spawnX = 14; spawnY = Math.max(6, Math.min(8, this.gridY));
      }
    } else if (currentMapId === 30) {
      // Av. 9 de Julio & Obelisco -> East: Casa Rosada (26), North: Palermo Soho (31), South: Caminito / La Boca (32)
      if (dx === 1 && this.gridX === 14) {
        targetMapId = 26; spawnX = 0; spawnY = Math.max(9, Math.min(10, this.gridY));
      } else if (dy === -1 && this.gridY === 0) {
        targetMapId = 31; spawnX = Math.max(6, Math.min(8, this.gridX)); spawnY = 14;
      } else if (dy === 1 && this.gridY === 14) {
        targetMapId = 32; spawnX = Math.max(6, Math.min(8, this.gridX)); spawnY = 0;
      }
    } else if (currentMapId === 31) {
      // Palermo Soho & Bosques -> South: Obelisco (30)
      if (dy === 1 && this.gridY === 14) {
        targetMapId = 30; spawnX = Math.max(6, Math.min(8, this.gridX)); spawnY = 0;
      }
    } else if (currentMapId === 32) {
      // Caminito & La Boca -> North: Obelisco (30)
      if (dy === -1 && this.gridY === 0) {
        targetMapId = 30; spawnX = Math.max(6, Math.min(8, this.gridX)); spawnY = 14;
      }
    }

    if (targetMapId) {
      window.TransitionSystem.trigger(targetMapId, spawnX, spawnY, () => {
        console.log(`Transición de zona completada a Mapa ${targetMapId}`);
      });
    }
  },

  tryMove: function(dx, dy, dirName) {
    if (window.isRamiSleeping) return; // Freeze entirely if Rami is still sleeping
    if (window.isShopping || window.isPhoneActive || window.isMenuOpen) return;
    if (window.BossSystem && window.BossSystem.active) return;
    if (DialogueEngine.active) return; // Freeze during dialogue text chats
    if (window.TransitionSystem && window.TransitionSystem.active) return; // Freeze during fade transitions
    if (this.isMoving) return;

    // Strict 120ms discrete tile delay for calm, exploration-friendly pacing
    const now = Date.now();
    if (now - this.moveEndTime < 120) {
      return;
    }

    this.direction = dirName;

    const nextX = this.gridX + dx;
    const nextY = this.gridY + dy;
    const map = MapSystem.getActiveMap();
    const nextTileType = (map && map.grid[nextY]) ? map.grid[nextY][nextX] : 0;

    if (MapSystem.currentMapId === 1 && nextTileType === 2) {
      if (window.pacoHasEscaped && window.CombatSystem && window.CombatSystem.zombies.some(z => z.id === "paco_boss")) {
        const now = Date.now();
        if (!window.lastPacoEscapeWarningTime || now - window.lastPacoEscapeWarningTime > 3000) {
          window.lastPacoEscapeWarningTime = now;
          if (window.showNotification) {
            window.showNotification("🚫 ¡Paco te tiene acorralado! No podés huir de tu propia casa.");
          }
        }
        return;
      }
    }

    // Check if player is entering rami's house chalet door in Zone 1 (Map 2)
    if (MapSystem.currentMapId === 2 && nextX === 7 && nextY === 7) {
      window.TransitionSystem.trigger(1, 5, 8, () => {
        console.log("Returned home to grandma via fade transition!");
      });
      return;
    }

    // Check if player is entering Sanguchería Firenze (Map 6) in Zone 1 (Map 2)
    if (MapSystem.currentMapId === 2 && nextX === 2 && nextY === 2) {
      window.TransitionSystem.trigger(6, 3, 6, () => {
        console.log("Entered Sanguchería Firenze!");
      });
      return;
    }

    // Check if player is entering El Ciber (Map 7) in Zone 4 (Map 5)
    if (MapSystem.currentMapId === 5 && nextX === 3 && nextY === 4) {
      window.TransitionSystem.trigger(7, 3, 6, () => {
        console.log("Entered local Ciber!");
      });
      return;
    }

    // Check if player is entering La Clinica (Map 17) in Zone 7 (Map 8)
    if (MapSystem.currentMapId === 8 && nextX === 12 && nextY === 4) {
      window.TransitionSystem.trigger(17, 3, 6, () => {
        console.log("Entered local Clinic!");
      });
      return;
    }

    // Check if player is interacting with playable PC terminal inside Ciber (Map 7) at any PC tile (8)
    if (MapSystem.currentMapId === 7 && nextTileType === 8) {
      if (window.triggerCyberMinigame) {
        window.triggerCyberMinigame();
      }
      return;
    }

    // Check boundary triggers for external maps (Carlos Paz, Córdoba & Buenos Aires)
    if (
      (MapSystem.currentMapId >= 2 && MapSystem.currentMapId <= 5) ||
      (MapSystem.currentMapId >= 8 && MapSystem.currentMapId <= 15) ||
      (MapSystem.currentMapId >= 21 && MapSystem.currentMapId <= 28) ||
      (MapSystem.currentMapId >= 30 && MapSystem.currentMapId <= 32)
    ) {
      if (nextX < 0 || nextX >= map.width || nextY < 0 || nextY >= map.height) {
        this.handleMapBoundaryTransition(dx, dy);
        return;
      }
    }

    // Bed quick-rest in Rami's bedroom (Map 1, tileType === 3) without advancing time
    if (MapSystem.currentMapId === 1 && nextTileType === 3) {
      this.restInBed();
      return;
    }

    // Check NPC interaction
    const npc = MapSystem.getNpcAt(nextX, nextY);
    if (npc) {
      // Act as a solid collision. We do not automatically trigger interaction;
      // instead, the player must press the interact/action button to talk.
      return;
    }

    // Check Walkable colision
    if (MapSystem.isWalkable(nextX, nextY)) {
      this.gridX = nextX;
      this.gridY = nextY;
      this.targetX = nextX * TILE_SIZE;
      this.targetY = nextY * TILE_SIZE;
      this.isMoving = true;
      this.moveProgress = 0;
    }
  },

  lastBedHealAt: 0,

  restInBed: function() {
    const now = Date.now();
    if (now - this.lastBedHealAt < 500) return;
    this.lastBedHealAt = now;

    if (window.DialogueEngine && typeof window.DialogueEngine.start === "function") {
      window.DialogueEngine.start("rami_bed");
      return;
    }

    if (window.CombatSystem) {
      const targetMax = window.CombatSystem.maxHp || 100;
      window.CombatSystem.hp = targetMax;
      if (typeof window.CombatSystem.updateHpBar === "function") {
        window.CombatSystem.updateHpBar();
      }
    }
    if (window.BossSystem) {
      window.BossSystem.playerHp = window.BossSystem.playerMaxHp || 100;
    }
    if (typeof window.syncGameHUD === "function") {
      window.syncGameHUD();
    }
  },

  triggerInteraction: function(npc) {
    console.log("Interacting with " + npc.name);
    // Pause player movement and trigger dialogue box
    DialogueEngine.start(npc.dialogue, () => {
      console.log("Conversation finished");
    });
  },

  interactFront: function() {
    if (window.TransitionSystem && window.TransitionSystem.active) return;

    // Check NPC directly in front of face
    let dx = 0;
    let dy = 0;
    if (this.direction === "up") dy = -1;
    else if (this.direction === "down") dy = 1;
    else if (this.direction === "left") dx = -1;
    else if (this.direction === "right") dx = 1;

    const frontX = this.gridX + dx;
    const frontY = this.gridY + dy;

    const map = MapSystem.getActiveMap();
    const frontTile = (map && map.grid[frontY]) ? map.grid[frontY][frontX] : null;

    if (DialogueEngine.active) {
      DialogueEngine.advance();
      return;
    }

    if (MapSystem.currentMapId === 1 && frontTile === 3) {
      this.restInBed();
      return;
    }

    // Interact with adjacent NPC
    const npc = MapSystem.getNpcAt(frontX, frontY);
    if (npc) {
      this.triggerInteraction(npc);
    }
  },

  draw: function(ctx, cameraX, cameraY, canvasWidth, canvasHeight) {
    const offsetX = Math.floor(canvasWidth / 2 - cameraX);
    const offsetY = Math.floor(canvasHeight / 2 - cameraY);
    const screenX = Math.round(this.x + offsetX);
    const screenY = Math.round(this.y + offsetY);

    if (window.isMayorOfCarlosPaz) {
      const pulse = 0.35 + Math.sin(Date.now() / 220) * 0.18;
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(screenX + 16, screenY + 29, 13, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (GameAssets.images.rami && GameAssets.images.rami.complete && GameAssets.images.rami.naturalWidth > 0) {
      ctx.drawImage(GameAssets.images.rami, screenX, screenY, TILE_SIZE, TILE_SIZE);
    } else {
      // Fallback protagonist block
      ctx.fillStyle = "#3498db";
      ctx.fillRect(screenX + 4, screenY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
    }

    if (window.isMayorOfCarlosPaz) {
      const bob = Math.sin(Date.now() / 240) * 1.5;
      ctx.save();
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 1;
      ctx.fillRect(screenX + 10, screenY - 5 + bob, 12, 4);
      ctx.fillRect(screenX + 10, screenY - 8 + bob, 3, 3);
      ctx.fillRect(screenX + 14.5, screenY - 9 + bob, 3, 4);
      ctx.fillRect(screenX + 19, screenY - 8 + bob, 3, 3);
      ctx.restore();
    }
  },

  setupInputs: function() {
    // --- Keyboard Control (Desktop WASD / Arrows) ---
    window.addEventListener("keydown", (e) => {
      if (window.isShopping) {
        if (e.key === "Escape") {
          if (window.FirenzeShop) window.FirenzeShop.close();
        }
        return;
      }
      if (window.isMenuOpen) return;
      if (window.BossSystem && window.BossSystem.active) return;

      const key = e.key.toLowerCase();

      // Prevent scrolling
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key) || ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      // If cellphone is open, let Spacebar, W, or ArrowUp control the bike jump, and M close it!
      if (window.isPhoneActive) {
        if ([" ", "arrowup", "w"].includes(key)) {
          if (window.triggerPhoneJump) {
            window.triggerPhoneJump();
          }
        } else if (key === "m") {
          if (window.toggleRamiPhone && !window.isIanRaceActive) {
            window.toggleRamiPhone(false);
          }
        }
        return;
      }

      if (DialogueEngine.active) {
        if (e.key === " " || key === "a" || key === "enter" || key === "e") {
          DialogueEngine.advance();
        }
        return;
      }

      if (window.TransitionSystem && window.TransitionSystem.active) return;

      switch (key) {
        case "c":
          if (window.CombatSystem && window.CombatSystem.toggleCombat) {
            window.CombatSystem.toggleCombat();
          }
          break;
        case "f":
        case "k":
          if (window.CombatSystem && window.CombatSystem.attackInFacingDirection) {
            window.CombatSystem.attackInFacingDirection();
          }
          break;
        case "q":
        case "tab":
          e.preventDefault();
          if (window.CombatSystem && window.CombatSystem.isCombatUnlocked) {
            window.CombatSystem.nextWeapon();
          }
          break;
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
        case "6":
        case "7":
        case "8":
          if (window.CombatSystem && window.CombatSystem.selectWeapon) {
            window.CombatSystem.selectWeapon(parseInt(key, 10) - 1);
          }
          break;
        case "m":
          if (window.hasCellphone && window.toggleRamiPhone) {
            window.toggleRamiPhone(true);
          } else if (window.CombatSystem && window.CombatSystem.toggleCombat) {
            window.CombatSystem.toggleCombat();
          }
          break;
        case "arrowup":
        case "w":
          this.tryMove(0, -1, "up");
          break;
        case "arrowdown":
        case "s":
          this.tryMove(0, 1, "down");
          break;
        case "arrowleft":
        case "a":
          this.tryMove(-1, 0, "left");
          break;
        case "arrowright":
        case "d":
          this.tryMove(1, 0, "right");
          break;
        case " ":
        case "e":
        case "enter":
          this.interactFront();
          break;
      }
    });

    // --- Mobile Swipe & Touch Tap Controls (100% clean GUI) ---
    const container = document.getElementById("game-container");
    if (container) {
      this.touchStartX = 0;
      this.touchStartY = 0;
      this.isSwipeTriggered = false;

      container.addEventListener("touchstart", (e) => {
        if (window.isShopping) return;
        if (e.touches && e.touches.length > 0) {
          this.touchStartX = e.touches[0].clientX;
          this.touchStartY = e.touches[0].clientY;
          this.isSwipeTriggered = false;
        }
      }, { passive: true });

      container.addEventListener("touchend", (e) => {
        if (window.isShopping || window.isMenuOpen || window.isPhoneActive) return;
        // If it was just a tap and not a swipe, handle interaction/advance
        if (!this.isSwipeTriggered) {
          // Ignore taps on dialogue choices, HUD buttons, or phone overlays
          const tappedUi = e.target && e.target.closest
            ? e.target.closest(".dialogue-choice-btn, button, #hud-top, #retro-phone-container, #weapon-hud")
            : null;
          if (tappedUi) return;

          if (DialogueEngine.active) {
            DialogueEngine.advance();
          }
        }
      }, { passive: true });

      // Support mouse clicks as fallback taps for mixed desktop/tablet touch environments
      container.addEventListener("click", (e) => {
        if (window.isShopping || window.isMenuOpen || window.isPhoneActive) return;
        // Only run for mouse clicks, touch registers on touchend
        if (e.pointerType === "touch" || (e.clientX === 0 && e.clientY === 0)) return;
        
        const tappedUi = e.target && e.target.closest
          ? e.target.closest(".dialogue-choice-btn, button, #hud-top, #retro-phone-container, #weapon-hud")
          : null;
        if (tappedUi) return;

        if (DialogueEngine.active) {
          DialogueEngine.advance();
        }
      });
    }

    // --- On-Screen Virtual AAA Analog Joystick Mobile Touch Bindings ---
    const joystickWrapper = document.getElementById("joystick-wrapper");
    const joystickBase = document.getElementById("joystick-base");
    const joystickHandle = document.getElementById("joystick-handle");
    const btnAction = document.getElementById("btn-action");

    if (joystickWrapper && joystickBase && joystickHandle) {
      const updateJoystick = (clientX, clientY) => {
        const rect = joystickBase.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Apply scale division so stick offsets match touch/cursor coordinate shifts exactly
        const scale = window.gameScale || 1;
        let dx = (clientX - centerX) / scale;
        let dy = (clientY - centerY) / scale;
        let distance = Math.sqrt(dx * dx + dy * dy);

        // Dynamically compute displacement bounds: ~35% of the actual rendered base diameter
        const maxRadius = rect.width * 0.35; 

        if (distance > maxRadius) {
          dx = (dx / distance) * maxRadius;
          dy = (dy / distance) * maxRadius;
          distance = maxRadius;
        }

        // Apply physical coordinate offset visual translation to handle stick
        joystickHandle.style.transform = `translate(${dx}px, ${dy}px) scale(0.96)`;
        joystickBase.classList.add("active-glow");

        // Action zone threshold trigger (respects user sensitivity setting)
        const deadzoneRatio =
          window.CP_MOBILE_SETTINGS && typeof window.CP_MOBILE_SETTINGS.deadzoneRatio === "number"
            ? window.CP_MOBILE_SETTINGS.deadzoneRatio
            : 0.22;
        const deadzone = maxRadius * deadzoneRatio;
        if (distance > deadzone) {
          const angle = Math.atan2(dy, dx); // radians from -PI to PI
          const deg = angle * (180 / Math.PI); // degrees -180 to 180

          let dir = null;
          // Segment circles into cleanly balanced 90-degree angular coordinates
          if (deg >= -45 && deg < 45) {
            dir = "right";
          } else if (deg >= 45 && deg < 135) {
            dir = "down";
          } else if (deg >= -135 && deg < -45) {
            dir = "up";
          } else {
            dir = "left";
          }

          if (this.activeDirection !== dir) {
            this.activeDirection = dir;
            // Initiate walk if resting
            if (!this.isMoving) {
              const now = Date.now();
              if (now - this.moveEndTime >= 120) {
                this.tryMoveDirection(dir);
              }
            }
          }
        } else {
          this.activeDirection = null;
        }
      };

      const resetJoystick = () => {
        this.activeDirection = null;
        joystickHandle.style.transform = "translate(0px, 0px) scale(1)";
        joystickBase.classList.remove("active-glow");
      };

      // Handle Pointer Captured events for optimal single-touch handling across mobile OS
      joystickWrapper.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        joystickWrapper.setPointerCapture(e.pointerId);
        updateJoystick(e.clientX, e.clientY);
      });

      joystickWrapper.addEventListener("pointermove", (e) => {
        if (joystickWrapper.hasPointerCapture(e.pointerId)) {
          e.preventDefault();
          e.stopPropagation();
          updateJoystick(e.clientX, e.clientY);
        }
      });

      const onRelease = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (joystickWrapper.hasPointerCapture(e.pointerId)) {
          joystickWrapper.releasePointerCapture(e.pointerId);
        }
        resetJoystick();
      };

      joystickWrapper.addEventListener("pointerup", onRelease);
      joystickWrapper.addEventListener("pointercancel", onRelease);

      // Support mobile touch fallback listeners to bypass webview restrictions
      joystickWrapper.addEventListener("touchstart", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.touches.length > 0) {
          updateJoystick(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: false });

      joystickWrapper.addEventListener("touchmove", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.touches.length > 0) {
          updateJoystick(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: false });

      joystickWrapper.addEventListener("touchend", (e) => {
        e.preventDefault();
        e.stopPropagation();
        resetJoystick();
      }, { passive: false });

      joystickWrapper.addEventListener("touchcancel", (e) => {
        e.preventDefault();
        e.stopPropagation();
        resetJoystick();
      }, { passive: false });
    }

    if (btnAction) {
      const handleAction = (e) => {
        e.preventDefault();
        e.stopPropagation();

        // If the smartphone mini-game is active, trigger modern jumping!
        if (window.isPhoneActive && window.triggerPhoneJump) {
          window.triggerPhoneJump();
          return;
        }

        if (DialogueEngine.active) {
          DialogueEngine.advance();
        } else {
          this.interactFront();
        }
      };

      btnAction.addEventListener("pointerdown", handleAction);
    }

    const btnAttack = document.getElementById("btn-attack");
    if (btnAttack) {
      btnAttack.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (window.CombatSystem && window.CombatSystem.attackInFacingDirection) {
          window.CombatSystem.attackInFacingDirection();
        }
      });
    }
  }
};

window.Player = Player;
