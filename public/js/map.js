/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Map and Asset System for Carlos Paz RPG - Villa Carlos Paz Retro RPG
 */

const TILE_SIZE = 32;

const GameAssets = {
  images: {},
  loadedCount: 0,
  totalToLoad: 0,
  onLoadedCallback: null,
  _completed: false,

  init: function(onComplete) {
    this.onLoadedCallback = onComplete;
    this.loadedCount = 0;
    this._completed = false;

    const sources = {
      arbol: "/assets/arbol.svg",
      casa: "/assets/casa.svg",
      rami: "/assets/rami.svg",
      paco_moto: "/assets/paco_moto.svg",
      paco_fight: "/paco_fight.svg",
      abuela: "/assets/abuela.svg",
      chica: "/assets/chica.svg",
      chica_sexy: "/assets/chica_sexy.svg",
      vip_valen: "/assets/vip_valen.svg",
      vip_cata: "/assets/vip_cata.svg",
      vip_agustina: "/assets/vip_agustina.svg",
      vip_sofi_fit: "/assets/vip_sofi_fit.svg",
      vip_lola_dj: "/assets/vip_lola_dj.svg",
      vip_cami_cafe: "/assets/vip_cami_cafe.svg",
      vip_martu_vip: "/assets/vip_martu_vip.svg",
      vip_juli_art: "/assets/vip_juli_art.svg",
      vip_clara_wine: "/assets/vip_clara_wine.svg",
      dany_striper: "/assets/dany_striper.svg",
      enfermera: "/assets/enfermera.svg",
      policia: "/assets/policia.svg",
      zombie_normal: "/assets/zombie_normal.svg",
      zombie_tank: "/assets/zombie_tank.svg",
      zombie_super: "/assets/zombie_super.svg",
      elon_musk: "/assets/elon_musk.svg",
      mago_esteban: "/assets/mago_esteban.svg",
      abuela_dragon: "/assets/abuela_dragon.svg",
      milei: "/assets/milei.svg",
      parada_bus: "/assets/parada_bus.svg",
      cohete_cucu: "/assets/cohete_cucu.svg",
      becario_unc: "/assets/becario_unc.svg",
      choripanero: "/assets/choripanero.svg",
      tia_pocha: "/assets/tia_pocha.svg",
      don_hector: "/assets/don_hector.svg",
      musico_cba: "/assets/musico_cba.svg",
      artesano_guemes: "/assets/artesano_guemes.svg",
      hincha_kempes: "/assets/hincha_kempes.svg",
      asambleista: "/assets/asambleista.svg",
      duende_miguel: "/assets/duende_miguel.svg"
    };

    const keys = Object.keys(sources);
    this.totalToLoad = keys.length;

    const finishOne = () => {
      this.loadedCount++;
      if (this.loadedCount >= this.totalToLoad && !this._completed) {
        this._completed = true;
        // Alias paco -> paco_fight without issuing a duplicate network request
        if (this.images.paco_fight && !this.images.paco) {
          this.images.paco = this.images.paco_fight;
        }
        if (this.onLoadedCallback) this.onLoadedCallback();
      }
    };

    const loadSingleAsset = (key, url, done) => {
      const img = new Image();
      this.images[key] = img;
      if (key === "paco_fight") {
        this.images.paco = img;
      }

      const maxRetries = 3;
      let attempt = 0;

      const tryFetchFallback = () => {
        fetch(url, { cache: "reload" })
          .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.text();
          })
          .then((svgText) => {
            img.onload = () => done();
            img.onerror = () => {
              console.warn("Asset fallback failed for: " + key);
              done();
            };
            img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
          })
          .catch(() => {
            console.warn("Asset failed after retries: " + key);
            done();
          });
      };

      const startAttempt = () => {
        img.onload = () => done();
        img.onerror = () => {
          attempt++;
          if (attempt <= maxRetries) {
            const delay = attempt * 300;
            const sep = url.includes("?") ? "&" : "?";
            setTimeout(() => {
              img.src = url + sep + "retry=" + attempt + "&t=" + Date.now();
            }, delay);
          } else {
            tryFetchFallback();
          }
        };
        img.src = url;
      };

      startAttempt();
    };

    // Load in bounded batches (max 4 concurrent requests) to avoid proxy/connection burst drops
    const MAX_CONCURRENT = 4;
    let cursor = 0;
    let inFlight = 0;

    const pump = () => {
      while (inFlight < MAX_CONCURRENT && cursor < keys.length) {
        const key = keys[cursor++];
        inFlight++;
        loadSingleAsset(key, sources[key], () => {
          inFlight--;
          finishOne();
          pump();
        });
      }
    };

    pump();
  }
};

const MapSystem = {
  currentMapId: 1, // Start inside Rami's house

  // MAP 1: Interior Casa de Rami (10x10) - Realístic Cozy Bedroom & Kitchen Split
  // Legend: 
  // 0 = Wooden floor (camino libre)
  // 1 = Brick wall (colisión)
  // 2 = Exit Door (salida al barrio)
  // 3 = Bed (colisión)
  // 4 = Kitchen counter/stove (colisión)
  // 5 = Clothes pile (walkable décor)
  // 6 = Nightstand with Lays-like chips (colisión)
  // 7 = Wardrobe / Closet drawers (colisión)
  map1: {
    width: 10,
    height: 10,
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 4, 4, 0, 0, 0, 1, 3, 3, 1], // Bed at right upper corner (3)
      [1, 0, 0, 0, 0, 0, 1, 6, 0, 1], // Nightstand (6)
      [1, 0, 0, 0, 0, 0, 1, 5, 5, 1], // Walkable Clothes pile (5)
      [1, 1, 1, 0, 1, 1, 1, 7, 0, 1], // Wardrobe drawers (7)
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 2, 1, 1, 1, 1]
    ],
    // Exit tile teleport destination
    exitDestination: { mapId: 2, x: 7, y: 8 }, // Spawns directly in front of the house in Zone 1
    npcs: [
      { id: "abuela", sprite: "abuela", x: 2, y: 2, dialogue: "abuela", name: "La Abuela" }
    ]
  },

  // ZONE 1: La cuadra de Rami (15x15)
  // Conexión Sur (Y = 14) -> Zona 2 (La Costanera) en Y = 0
  map2: {
    width: 15,
    height: 15,
    grid: [
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      [3, 4, 4, 1, 1, 1, 4, 4, 1, 1, 1, 1, 1, 4, 3],
      [3, 4, 5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 3], // chalet enterable (Camila) at grid (2, 2)
      [3, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 3],
      [3, 1, 1, 0, 0, 0, 0, 2, 2, 0, 0, 0, 1, 1, 3], // street
      [3, 1, 4, 0, 2, 2, 2, 2, 2, 2, 2, 0, 0, 4, 3],
      [3, 1, 1, 0, 2, 2, 0, 0, 0, 2, 2, 0, 1, 1, 3],
      [3, 1, 1, 0, 0, 0, 0, 5, 0, 0, 0, 0, 1, 1, 3], // Rami's Cabin exterior (5) at (7, 7)
      [3, 4, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 4, 1, 3], // sidewalk in front
      [3, 4, 4, 1, 1, 1, 0, 0, 0, 1, 1, 4, 4, 1, 3],
      [3, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 3],
      [3, 1, 1, 1, 0, 0, 0, 2, 2, 0, 0, 1, 1, 1, 3],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3], // horizontal street (closed east boundary)
      [3, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 3], // sidewalk
      [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0]  // Fila Y = 14: South open exit to costanera
    ],
    // Back entrance to Rami's house inside mapping
    enterHouseDestination: { mapId: 1, x: 5, y: 8 },
    npcs: [
      { id: "paco_moto", sprite: "paco_moto", x: 8, y: 11, dialogue: "paco_moto", name: "Paco Bichordo" },
      { id: "chica_jenny", sprite: "chica", x: 3, y: 5, dialogue: "chica_jenny", name: "Jenny (La Jenny)" },
      { id: "chica_camila", sprite: "chica", x: 12, y: 3, dialogue: "chica_camila", name: "Cami (La Hippie)" }
    ]
  },

  // ZONE 2: La Costanera (15x15)
  // Conexión Norte (Y = 0) -> Zona 1 (La Cuadra) en Y = 14
  // Conexión Este (X = 14) -> Zona 3 (La Peatonal) en X = 0
  // Conexión Sur (Y = 14) -> Zona 4 (La Plaza del Ciber / map5) en Y = 0
  map3: {
    width: 15,
    height: 15,
    grid: [
      [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3], // Fila Y = 0: North open exit to Zone 1
      [3, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 3],
      [3, 1, 1, 1, 0, 0, 2, 2, 2, 0, 0, 1, 3, 3, 3], // Water at right (3 = Lago San Roque)
      [3, 4, 1, 1, 0, 0, 0, 2, 2, 0, 0, 1, 3, 3, 3],
      [3, 4, 4, 1, 1, 0, 0, 2, 2, 0, 1, 1, 3, 3, 3],
      [3, 1, 1, 1, 1, 0, 0, 2, 2, 0, 1, 1, 3, 3, 3],
      [3, 1, 1, 0, 0, 0, 0, 2, 2, 0, 0, 0, 3, 3, 3],
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], // Concrete bridge over San Roque crossing West & East (Highly visible!)
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], // Concrete bridge over San Roque crossing West & East (Highly visible!)
      [3, 1, 1, 0, 0, 0, 0, 2, 2, 0, 0, 0, 3, 3, 3],
      [3, 4, 1, 1, 1, 0, 0, 2, 2, 0, 1, 1, 3, 3, 3],
      [3, 4, 4, 1, 1, 0, 0, 2, 2, 0, 1, 1, 3, 3, 3],
      [3, 1, 1, 1, 0, 0, 2, 2, 2, 0, 0, 1, 3, 3, 3],
      [3, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 3],
      [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3]  // South exits to Map 5 (Plaza)
    ],
    npcs: [
      { id: "chica_mili", sprite: "chica", x: 4, y: 8, dialogue: "chica_mili", name: "Mili (La Mili)" },
      { id: "vip_valen", sprite: "vip_valen", x: 10, y: 3, dialogue: "vip_valen", name: "Valentina (Costanera)" }
    ]
  },

  // ZONE 3: La Peatonal (15x15)
  // Conexión Oeste (X = 0) -> Zona 2 (La Costanera) en X = 14
  map4: {
    width: 15,
    height: 15,
    grid: [
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      [3, 1, 1, 1, 0, 4, 4, 1, 1, 4, 4, 0, 0, 0, 3],
      [3, 1, 1, 1, 0, 4, 4, 1, 1, 4, 4, 0, 1, 1, 3],
      [3, 1, 4, 1, 0, 1, 1, 1, 1, 1, 1, 0, 4, 1, 3],
      [3, 1, 4, 1, 0, 0, 0, 0, 1, 1, 1, 0, 4, 1, 3],
      [3, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 3],
      [3, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 3],
      [2, 2, 2, 0, 4, 0, 0, 1, 0, 0, 4, 0, 0, 0, 3], // West bridge aligns cleanly with Costanera rows 7-8
      [2, 2, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 3],
      [3, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 3],
      [3, 1, 4, 1, 0, 0, 0, 0, 1, 1, 1, 0, 4, 1, 3],
      [3, 1, 4, 1, 0, 1, 1, 1, 1, 1, 1, 0, 4, 1, 3],
      [3, 1, 1, 1, 0, 4, 4, 1, 1, 4, 4, 0, 1, 1, 3],
      [3, 0, 0, 0, 0, 4, 4, 1, 1, 4, 4, 0, 0, 0, 3],
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]
    ],
    npcs: [
      { id: "chica_sol", sprite: "chica", x: 7, y: 7, dialogue: "chica_sol", name: "Sol (La Gringuita)" },
      { id: "chica_sofia", sprite: "chica", x: 11, y: 13, dialogue: "chica_sofia", name: "Sofía la Cheta" },
      { id: "vip_cata", sprite: "vip_cata", x: 9, y: 6, dialogue: "vip_cata", name: "Catalina (ShowBeach VIP)" }
    ]
  },

  // ZONE 4: Plaza del Ciber (15x15)
  // Conexión Norte (Y = 0) -> Zona 2 (La Costanera) en Y = 14
  // Conexión Sur (Y = 14) -> Zona 7 (Arístides / Map 8)
  map5: {
    width: 15,
    height: 15,
    grid: [
      [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0], // Fila Y = 0: North exit to map3 Y=14
      [3, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 3],
      [3, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 3],
      [3, 1, 4, 4, 1, 1, 0, 0, 0, 1, 1, 4, 4, 1, 3],
      [3, 1, 4, 5, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 3], // (3, 4) is El Ciber entrance (5)! Enterable 100%!
      [3, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 3],
      [3, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 3],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3], // South street
      [3, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 3],
      [3, 1, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 1, 3],
      [3, 1, 4, 4, 1, 1, 1, 1, 1, 1, 1, 4, 4, 1, 3],
      [3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
      [3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
      [3, 3, 3, 3, 3, 3, 2, 2, 2, 3, 3, 3, 3, 3, 3],
      [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0] // South exit to Map 8 (Arístides)
    ],
    npcs: [
      { id: "chica_micaela", sprite: "chica", x: 8, y: 5, dialogue: "chica_micaela", name: "Micaela (La Atrevida)" },
      { id: "fili_capi", sprite: "capi", x: 6, y: 5, dialogue: "fili_capi", name: "Fili (El Capi)" }
    ]
  },

  // ZONE 5: Sanguchería Firenze (8x8)
  map6: {
    width: 8,
    height: 8,
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 3, 3, 0, 0, 4, 4, 1], // Bed (3) & kitchen stove (4) as decorative blocking
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 2, 1, 1, 1, 1]  // Exit door mat (2) at (3, 7)
    ],
    npcs: [
      { id: "mama_gian", sprite: "chica", x: 4, y: 3, dialogue: "mama_gian", name: "Dany (La Firenze)" }
    ]
  },

  // ZONE 6: Interior de El Ciber (8x8)
  map7: {
    width: 8,
    height: 8,
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 8, 8, 8, 0, 1], // PC Monitors
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 8, 0, 0, 0, 0, 8, 1], // More PCs
      [1, 8, 0, 0, 0, 0, 8, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 2, 1, 1, 1, 1]  // Exit door mat (2) at (3, 7)
    ],
    npcs: [
      { id: "ciber_negro", sprite: "paco_moto", x: 4, y: 3, dialogue: "ciber_negro", name: "El Negro del Ciber" },
      { id: "enfermera", sprite: "enfermera", x: 2, y: 4, dialogue: "enfermera", name: "Enfermera" }
    ]
  },

  // ZONE 17: Interior de la Clínica/Enfermería (8x8)
  map17: {
    width: 8,
    height: 8,
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 4, 4, 4, 4, 4, 4, 1], // Camillas (represented by kitchen stove blocking)
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 6, 0, 0, 0, 1], // Counter / vitrinas
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 2, 1, 1, 1, 1]  // Exit door mat (2) at (3, 7)
    ],
    npcs: [
      { id: "enfermera", sprite: "enfermera", x: 2, y: 4, dialogue: "enfermera", name: "Enfermera" }
    ]
  },

  // ZONE 7: Calle Arístides / Zona Cheta (15x15)
  // Conexión Norte (Y = 0) -> Zona 4 (Plaza) en Y = 14
  // Conexión Este (X = 14) -> Zona 8 (Terminal / Map 9)
  map8: {
    width: 15,
    height: 15,
    grid: [
      [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0], // North exit to Map 5
      [1, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 1],
      [1, 5, 5, 5, 1, 0, 2, 2, 2, 0, 1, 5, 5, 5, 1], // Luxury buildings (5)
      [1, 5, 5, 5, 1, 0, 2, 2, 2, 0, 1, 5, 5, 5, 1],
      [1, 1, 1, 1, 1, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], // Arístides Main St
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1],
      [1, 5, 5, 5, 1, 0, 2, 2, 2, 0, 1, 5, 5, 5, 1], // Casino area (5)
      [1, 5, 5, 5, 1, 0, 2, 2, 2, 0, 1, 5, 5, 5, 1],
      [1, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 1],
      [4, 4, 4, 1, 1, 1, 2, 2, 2, 1, 1, 1, 4, 4, 4]
    ],
    npcs: [
      { id: "nacho_cheto", sprite: "nacho", x: 7, y: 5, dialogue: "nacho_cheto", name: "Nacho" },
      { id: "vip_agustina", sprite: "vip_agustina", x: 3, y: 8, dialogue: "vip_agustina", name: "Agustina (Bar Arístides)" }
    ]
  },

  // ZONE 8: La Terminal / Periferia (15x15)
  // Conexión Oeste (X=0) -> Zona 7 (Arístides) en X = 14
  map9: {
    width: 15,
    height: 15,
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], // Bus platforms (blocked west)
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 4, 4, 4, 4, 4, 1, 1, 1, 1, 1], // Bus wall / fences
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], // Row 7 (main west-east connection road, blocked west)
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], // Row 8 (main west-east connection road, blocked west)
      [1, 0, 1, 4, 1, 0, 0, 0, 0, 0, 1, 4, 1, 0, 1], // Suburb trees
      [1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 2, 4, 1, 4, 0, 0, 0, 0, 0, 4, 1, 4, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ],
    npcs: [
      { id: "terrible_ian", sprite: "ian", x: 7, y: 11, dialogue: "terrible_ian", name: "El Terrible Ian" }
    ]
  },

  // Puente Oeste (Map 10)
  map10: {
    width: 15,
    height: 15,
    grid: [
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      [3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3],
      [2, 2, 2, 4, 2, 2, 2, 4, 2, 2, 2, 4, 2, 2, 2],
      [2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2],
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      [2, 2, 4, 2, 2, 4, 4, 2, 2, 4, 4, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 4, 4, 2, 2, 4, 4, 2, 2, 4, 2, 2],
      [2, 2, 2, 4, 2, 2, 2, 4, 2, 2, 2, 4, 2, 2, 2],
      [2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2],
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      [3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3],
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]
    ],
    npcs: []
  },

  // Puente Sur (Map 11)
  map11: {
    width: 15,
    height: 15,
    grid: [
      [3, 3, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 3, 3],
      [3, 3, 4, 2, 4, 2, 2, 4, 2, 2, 4, 2, 4, 3, 3],
      [3, 3, 4, 2, 4, 2, 2, 4, 2, 2, 4, 2, 4, 3, 3],
      [3, 3, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 3, 3],
      [3, 3, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 3, 3],
      [3, 3, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 3, 3],
      [3, 3, 4, 4, 2, 2, 4, 4, 2, 2, 4, 4, 4, 3, 3],
      [3, 3, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 3, 3],
      [3, 3, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 3, 3],
      [3, 3, 4, 2, 4, 2, 2, 4, 2, 2, 4, 2, 4, 3, 3],
      [3, 3, 4, 2, 4, 2, 2, 4, 2, 2, 4, 2, 4, 3, 3],
      [3, 3, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 3, 3],
      [3, 3, 4, 4, 2, 2, 4, 4, 2, 2, 4, 4, 4, 3, 3],
      [3, 3, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 3, 3],
      [3, 3, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 3, 3]
    ],
    npcs: []
  },

  // Puente Este (Map 12)
  map12: {
    width: 15,
    height: 15,
    grid: [
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      [3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3],
      [2, 2, 2, 4, 2, 2, 2, 4, 2, 2, 2, 4, 2, 2, 2],
      [2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2],
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      [2, 2, 4, 2, 2, 4, 4, 2, 2, 4, 4, 2, 2, 2, 2],
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      [2, 2, 2, 2, 4, 4, 2, 2, 4, 4, 2, 2, 4, 2, 2],
      [2, 2, 2, 4, 2, 2, 2, 4, 2, 2, 2, 4, 2, 2, 2],
      [2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2],
      [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      [3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3],
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]
    ],
    npcs: []
  },

  // Map 13: La Casa de Nico (Epic House)
  map13: {
    width: 15,
    height: 15,
    grid: [
      [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3],
      [4, 1, 1, 1, 5, 5, 5, 5, 5, 5, 5, 1, 1, 4, 3],
      [4, 1, 1, 1, 5, 8, 8, 8, 8, 8, 5, 1, 1, 4, 3],
      [4, 1, 1, 1, 5, 8, 8, 8, 8, 8, 5, 1, 1, 4, 3],
      [4, 1, 1, 1, 1, 1, 1, 8, 8, 1, 1, 1, 1, 4, 3],
      [4, 1, 7, 7, 7, 1, 1, 8, 8, 1, 1, 7, 7, 7, 1],
      [4, 1, 7, 7, 7, 1, 1, 8, 8, 2, 2, 2, 2, 2, 2],
      [4, 1, 7, 7, 7, 1, 1, 8, 8, 2, 2, 2, 2, 2, 2],
      [4, 4, 4, 1, 1, 4, 1, 8, 8, 1, 1, 1, 1, 1, 1],
      [4, 4, 4, 1, 1, 4, 1, 8, 8, 1, 1, 4, 4, 4, 3],
      [3, 3, 3, 3, 3, 3, 3, 8, 8, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 3, 8, 8, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 3, 8, 8, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 3, 8, 8, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 3, 8, 8, 3, 3, 3, 3, 3, 3]
    ],
    npcs: [
      { id: "nico_house", sprite: "nico", x: 7, y: 3, dialogue: "nico_house", name: "Estudiante Nico" } // Custom blonde y fachero sprite
    ]
  },

  // Map 14: La Casa de Gian (Epic House)
  map14: {
    width: 15,
    height: 15,
    grid: [
      [3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
      [3, 4, 1, 1, 5, 5, 5, 5, 5, 5, 5, 1, 1, 4, 4],
      [3, 4, 1, 1, 5, 9, 9, 9, 9, 9, 5, 1, 1, 4, 4],
      [3, 4, 1, 1, 5, 9, 9, 9, 9, 9, 5, 1, 1, 4, 4],
      [3, 4, 1, 1, 1, 1, 9, 9, 1, 1, 1, 1, 1, 4, 4],
      [1, 4, 1, 4, 1, 1, 9, 9, 1, 1, 1, 4, 4, 4, 4],
      [2, 2, 2, 2, 2, 2, 9, 9, 1, 1, 1, 4, 4, 4, 4],
      [2, 2, 2, 2, 2, 2, 9, 9, 1, 1, 1, 1, 1, 4, 4],
      [1, 1, 1, 1, 1, 1, 9, 9, 1, 4, 1, 1, 1, 4, 4],
      [3, 4, 4, 4, 1, 1, 9, 9, 1, 4, 1, 4, 4, 4, 4],
      [3, 3, 3, 3, 3, 3, 9, 9, 3, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 9, 9, 3, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 9, 9, 3, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 9, 9, 3, 3, 3, 3, 3, 3, 3],
      [3, 3, 3, 3, 3, 3, 9, 9, 3, 3, 3, 3, 3, 3, 3]
    ],
    npcs: [
      { id: "gian_house", sprite: "gian", x: 7, y: 3, dialogue: "gian_house", name: "Editor Gian" } // Custom black-haired morocho sprite
    ]
  },

  // Map 15: Cancha de Emmy
  map15: {
    width: 15,
    height: 15,
    grid: [
      [4, 4, 4, 1, 1, 1, 2, 2, 2, 1, 1, 1, 4, 4, 4],
      [4, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 4],
      [4, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 4],
      [4, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 4],
      [4, 1, 1, 2, 6, 6, 6, 2, 6, 6, 6, 2, 1, 1, 4],
      [4, 1, 1, 2, 6, 6, 6, 2, 6, 6, 6, 2, 1, 1, 4],
      [4, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 4],
      [4, 1, 1, 2, 6, 6, 6, 2, 6, 6, 6, 2, 1, 1, 4],
      [4, 1, 1, 2, 6, 6, 6, 2, 6, 6, 6, 2, 1, 1, 4],
      [4, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 4],
      [4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4],
      [4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4],
      [4, 4, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 4, 4],
      [4, 4, 4, 4, 4, 1, 1, 1, 1, 1, 4, 4, 4, 4, 4],
      [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]
    ],
    npcs: [
      { id: "emmy", sprite: "emmy", x: 7, y: 7, dialogue: "emmy_dt", name: "Entrenador Emmy" } // Custom age 42 athletic coach sprite
    ]
  },

  // Map 16: La Fiesta Electro de las Sierras (10x10)
  map16: {
    width: 10,
    height: 10,
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 2, 1, 1, 1, 1]
    ],
    npcs: [
      { id: "paco_party", sprite: "paco_moto", x: 3, y: 3, dialogue: "paco_party_talk", name: "Paco Bichordo" },
      { id: "nico_party", sprite: "nico", x: 5, y: 3, dialogue: "nico_party_talk", name: "Estudiante Nico" },
      { id: "gian_party", sprite: "gian", x: 7, y: 3, dialogue: "gian_party_talk", name: "Editor Gian" },
      { id: "mili_party", sprite: "chica", x: 2, y: 6, dialogue: "mili_party_talk", name: "La Mili" },
      { id: "sol_party", sprite: "chica", x: 8, y: 6, dialogue: "sol_party_talk", name: "Solci" }
    ]
  },

  // MAP 20: El Campo de Batalla Gigante (40x40) - "Battle Royale" vs La Muni
  // Un mapa descampado y enorme para la batalla final
  map20: {
    width: 40,
    height: 40,
    grid: Array.from({ length: 40 }, (_, y) => 
      Array.from({ length: 40 }, (_, x) => {
        // Poner bordes de arbustos (3)
        if (x === 0 || x === 39 || y === 0 || y === 39) return 3;
        // Algunos árboles dispersos (3)
        if (x === 20 && y === 20) return 0;
        if (Math.random() < 0.05) return 3;
        // Caminos de tierra (0)
        return 0;
      })
    ),
    npcs: [],
    isCombatMap: true // Marcar como mapa de combate
  },

  getActiveMap: function() {
    if (this.currentMapId === 1) return this.map1;
    if (this.currentMapId === 2) {
      if (window.pacoHasEscaped && this.map2 && this.map2.npcs) {
        this.map2.npcs = this.map2.npcs.filter(n => n.id !== "paco" && n.id !== "paco_moto");
      }
      return this.map2;
    }
    if (this.currentMapId === 3) return this.map3;
    if (this.currentMapId === 4) return this.map4;
    if (this.currentMapId === 5) return this.map5;
    if (this.currentMapId === 6) {
      if (this.map6 && this.map6.npcs) {
        const dany = this.map6.npcs.find(n => n.id === "mama_gian");
        if (dany) {
          const state = window.QuestSystem ? window.QuestSystem.danyQuestState : 0;
          const isNight = window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentPhase === "noche";
          const meetsDay = window.danyNextNightDay && window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentDay >= window.danyNextNightDay;
          if (state >= 3 && meetsDay && isNight) {
            dany.sprite = "dany_striper";
            dany.name = "Dany (Striper Edition 🔥)";
          } else {
            dany.sprite = "chica";
            dany.name = "Dany (La Firenze)";
          }
        }
      }
      return this.map6;
    }
    if (this.currentMapId === 7) return this.map7;
    if (this.currentMapId === 8) return this.map8;
    if (this.currentMapId === 10) return this.map10;
    if (this.currentMapId === 11) return this.map11;
    if (this.currentMapId === 12) return this.map12;
    if (this.currentMapId === 13) {
      if (window.ExpansionSystem && window.ExpansionSystem.syncDynamicNpcsForMap) {
        window.ExpansionSystem.syncDynamicNpcsForMap(13, this.map13);
      }
      return this.map13;
    }
    if (this.currentMapId === 14) {
      if (window.ExpansionSystem && window.ExpansionSystem.syncDynamicNpcsForMap) {
        window.ExpansionSystem.syncDynamicNpcsForMap(14, this.map14);
      }
      return this.map14;
    }
    if (this.currentMapId === 15) return this.map15;
    if (this.currentMapId === 16) return this.map16;
    if (this.currentMapId === 17) return this.map17;
    if (this.currentMapId === 18) return this.map18;
    if (this.currentMapId === 19) return this.map19;
    if (this.currentMapId === 20) return this.map20;
    if (this.currentMapId >= 21 && this.currentMapId <= 34) {
      const m = this["map" + this.currentMapId];
      if (m) {
        if (window.ExpansionSystem && window.ExpansionSystem.syncDynamicNpcsForMap) {
          window.ExpansionSystem.syncDynamicNpcsForMap(this.currentMapId, m);
        }
        return m;
      }
    }
    return this.map9;
  },

  resetWorldState: function() {
    if (!this._baseNpcs && this.map2 && this.map3 && this.map4 && this.map6 && this.map8 && this.map16) {
      this._baseNpcs = {
        map2: this.map2.npcs.map(n => ({ ...n })),
        map3: this.map3.npcs.map(n => ({ ...n })),
        map4: this.map4.npcs.map(n => ({ ...n })),
        map6: this.map6.npcs.map(n => ({ ...n })),
        map8: this.map8.npcs.map(n => ({ ...n })),
        map16: this.map16.npcs.map(n => ({ ...n }))
      };
    }
    if (this._baseNpcs) {
      if (this.map2) this.map2.npcs = this._baseNpcs.map2.map(n => ({ ...n }));
      if (this.map3 && this._baseNpcs.map3) this.map3.npcs = this._baseNpcs.map3.map(n => ({ ...n }));
      if (this.map4 && this._baseNpcs.map4) this.map4.npcs = this._baseNpcs.map4.map(n => ({ ...n }));
      if (this.map6) this.map6.npcs = this._baseNpcs.map6.map(n => ({ ...n }));
      if (this.map8 && this._baseNpcs.map8) this.map8.npcs = this._baseNpcs.map8.map(n => ({ ...n }));
      if (this.map16) this.map16.npcs = this._baseNpcs.map16.map(n => ({ ...n }));
    }
    const phase = (window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentPhase) || "mañana";
    this.syncTimeVips(phase);
  },

  syncTimeVips: function(phase) {
    const activePhase = phase || (window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentPhase) || "tarde";
    const roster = window.VipDialogueManager && typeof window.VipDialogueManager.getActiveVipsForPhase === "function"
      ? window.VipDialogueManager.getActiveVipsForPhase(activePhase)
      : [
          { id: "vip_valen", sprite: "vip_valen", mapId: 3, x: 10, y: 3, name: "Valentina (Costanera)" },
          { id: "vip_cata", sprite: "vip_cata", mapId: 4, x: 9, y: 6, name: "Catalina (ShowBeach VIP)" },
          { id: "vip_agustina", sprite: "vip_agustina", mapId: 8, x: 3, y: 8, name: "Agustina (Bar Arístides)" }
        ];

    const mapLookup = { 3: this.map3, 4: this.map4, 8: this.map8 };
    [3, 4, 8].forEach((mId) => {
      const m = mapLookup[mId];
      if (!m || !Array.isArray(m.npcs)) return;
      m.npcs = m.npcs.filter((n) => !(typeof n.id === "string" && n.id.startsWith("vip_")));
    });

    roster.forEach((entry) => {
      const m = mapLookup[entry.mapId];
      if (!m || !Array.isArray(m.npcs)) return;
      m.npcs.push({
        id: entry.id,
        sprite: entry.sprite,
        x: entry.x,
        y: entry.y,
        dialogue: entry.id,
        name: entry.name
      });
    });
  },

  // ZONE - Plaza para Batallas de Rap
  map18: {
    width: 15,
    height: 15,
    grid: Array.from({ length: 15 }, (_, y) => Array(15).fill(0)),
    npcs: [
       { id: "rapero", sprite: "chica", x: 7, y: 7, dialogue: "rap_battle_intro", name: "Raperito" }
    ]
  },

  // ZONE - Shopping Mall
  map19: {
    width: 15,
    height: 15,
    grid: Array.from({ length: 15 }, (_, y) => Array(15).fill(1)),
    npcs: [
       { id: "vendedor", sprite: "chica", x: 7, y: 7, dialogue: "shop_intro", name: "Vendedor" }
    ]
  },

  getNpcAt: function(x, y) {
    const map = this.getActiveMap();
    return map.npcs.find((npc) => npc.x === x && npc.y === y);
  },

  isWalkable: function(x, y) {
    const map = this.getActiveMap();
    if (!map || !map.grid || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= map.width || iy < 0 || iy >= map.height || !map.grid[iy]) return false;

    const tileType = map.grid[iy][ix];
    // In Map 1, 6, 7, 16, and 17 (interiors/party/clinic), floors (0), clothes (5) and exit (2) are walkable. Solid details like nightstand (6), wardrobe (7), beds (3), walls (1), stoves/camillas (4) are blocking.
    if (this.currentMapId === 1 || this.currentMapId === 6 || this.currentMapId === 7 || this.currentMapId === 16 || this.currentMapId === 17) {
      if (tileType === 1 || tileType === 3 || tileType === 4 || tileType === 6 || tileType === 7) return false;
    }
    // In external maps (2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15, 20, 21-28), vereda (0), pasture (1), asphalt (2), futsal (6) are walkable.
    // Pines/walls (4), water/canal (3), and buildings (5) are solid and blocking.
    if ((this.currentMapId >= 2 && this.currentMapId <= 5) || (this.currentMapId >= 8 && this.currentMapId <= 15) || this.currentMapId === 20 || (this.currentMapId >= 21 && this.currentMapId <= 34)) {
      if (tileType === 3 || tileType === 4 || tileType === 5) return false;
    }

    // Check NPC collision
    const npc = this.getNpcAt(x, y);
    if (npc) return false;

    return true;
  },

  drawTerrain: function(ctx, cameraX, cameraY, canvasWidth, canvasHeight) {
    const map = this.getActiveMap();
    const cols = map.width;
    const rows = map.height;

    // Centering offsets
    const offsetX = Math.floor(canvasWidth / 2 - cameraX);
    const offsetY = Math.floor(canvasHeight / 2 - cameraY);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tileType = map.grid[r][c];
        const screenX = c * TILE_SIZE + offsetX;
        const screenY = r * TILE_SIZE + offsetY;

        // Skip draw if offscreen (with padding to prevent black lines/clipping during screen shake)
        if (screenX + TILE_SIZE < -TILE_SIZE || screenX > canvasWidth + TILE_SIZE || 
            screenY + TILE_SIZE < -TILE_SIZE || screenY > canvasHeight + TILE_SIZE) {
          continue;
        }

        if (this.currentMapId >= 21 && this.currentMapId <= 34 && window.ExpansionSystem && window.ExpansionSystem.drawExpansionTile) {
          window.ExpansionSystem.drawExpansionTile(ctx, this.currentMapId, tileType, screenX, screenY, r, c);
        } else if (this.currentMapId === 16) {
          // --- STUNNING ELECTRO PARTY SYSTEM RENDERER ---
          if (tileType === 1) {
            // DJ Synth stage / Wall blocking
            ctx.fillStyle = "#1e1b4b"; // Deep dark purple wall
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            // Draw neon trim
            const neonPulse = Math.sin(Date.now() / 150) > 0;
            ctx.fillStyle = neonPulse ? "#a855f7" : "#6366f1";
            ctx.fillRect(screenX, screenY, TILE_SIZE, 3);
          } else if (tileType === 2) {
            // Neon exit doormat back to Plaza del Cucú
            ctx.fillStyle = "#dc2626";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#fde047";
            ctx.fillRect(screenX + 4, screenY + 6, TILE_SIZE - 8, TILE_SIZE - 12);
            ctx.fillStyle = "#111827";
            ctx.fillRect(screenX + 12, screenY + 12, 8, 8);
          } else {
            // Flashing dance floor! Each grid tile gets a beautiful cyclic light pattern
            const freq = 0.003;
            // Pulsing pattern based on coordinates + time
            const hash = Math.sin(r * 4.5 + c * 3.2 + Date.now() * freq);
            if (hash > 0.5) {
              ctx.fillStyle = "#ec4899"; // Pulsing Neon Pink
            } else if (hash > 0) {
              ctx.fillStyle = "#a855f7"; // Neon Purple
            } else if (hash > -0.5) {
              ctx.fillStyle = "#06b6d4"; // Neon Cyan
            } else {
              ctx.fillStyle = "#111827"; // Dark strobe shadow
            }
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            
            // Draw neat dark retro grids
            ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
            ctx.lineWidth = 1;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          }
        } else if (this.currentMapId === 20) {
          // --- BATTLE ROYALE MAP RENDERER ---
          if (tileType === 3) {
            // Bush / Border
            ctx.fillStyle = "#065f46"; // Dark green forest
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            // Draw a quick tree top
            ctx.fillStyle = "#047857";
            ctx.beginPath();
            ctx.arc(screenX + 16, screenY + 16, 12, 0, Math.PI * 2);
            ctx.fill();
            // Tree trunk highlight
            ctx.fillStyle = "#064e3b";
            ctx.fillRect(screenX + 14, screenY + 14, 4, 4);
          } else {
            // Grass / Ground
            ctx.fillStyle = "#10b981"; // Emerald green
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            // Subtle grass patterns
            ctx.strokeStyle = "#059669";
            ctx.beginPath();
            ctx.moveTo(screenX + 8, screenY + 24);
            ctx.lineTo(screenX + 12, screenY + 18);
            ctx.moveTo(screenX + 22, screenY + 12);
            ctx.lineTo(screenX + 26, screenY + 6);
            ctx.stroke();
            
            // Grid for "Fortnite 2D" feel
            ctx.strokeStyle = "rgba(0, 0, 0, 0.05)";
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          }
        } else if (this.currentMapId === 1 || this.currentMapId === 6 || this.currentMapId === 7 || this.currentMapId === 17) {
          // --- Inside Rami's, Camila's, Ciber room, or Clinic rendering ---
          if (tileType === 1) {
            // Wood-paneled brick dark wall
            ctx.fillStyle = "#2b2e3a";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#3c4051";
            ctx.fillRect(screenX, screenY, TILE_SIZE, 4); // Trim highlight
          } else if (tileType === 2) {
            // Door exit mat
            ctx.fillStyle = "#e53935";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#ffe082";
            ctx.fillRect(screenX + 4, screenY + 6, TILE_SIZE - 8, TILE_SIZE - 12); // Welcome center
          } else if (tileType === 8) {
            // PC monitors in the Ciber
            ctx.fillStyle = "#1e293b"; // Desk
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#0f172a"; // Monitor screen
            ctx.fillRect(screenX + 4, screenY + 2, TILE_SIZE - 8, TILE_SIZE - 12);
            ctx.fillStyle = "#06b6d4"; // Cyan glowing code
            ctx.fillRect(screenX + 6, screenY + 4, 10, 2);
            ctx.fillStyle = "#10b981"; // Green glowing code
            ctx.fillRect(screenX + 6, screenY + 8, 14, 2);
          } else if (tileType === 3) {
            // Bed
            ctx.fillStyle = "#3d5afe";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#fff";
            ctx.fillRect(screenX, screenY, TILE_SIZE, 8); // White pillow
          } else if (tileType === 4) {
            // Kitchen Stove / Sink area
            ctx.fillStyle = "#546e7a";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#263238";
            ctx.fillRect(screenX + 4, screenY + 4, 10, 10); // Stove burner black dots
            ctx.fillStyle = "#fff";
            ctx.fillRect(screenX + 18, screenY + 4, 8, 8); // Sink plate
          } else if (tileType === 5) {
            // Cozily styled wooden parquet floor under
            ctx.fillStyle = "#8d6e63";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = "#6d4c41";
            ctx.lineWidth = 1;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            
            // Messy clothes pile (ropa sucia)
            ctx.fillStyle = "#e63946"; // Red shirt
            ctx.fillRect(screenX + 4, screenY + 14, 12, 10);
            ctx.fillStyle = "#3a4f7c"; // Blue jeans
            ctx.fillRect(screenX + 14, screenY + 8, 14, 12);
            ctx.fillStyle = "#f1faee"; // White socks
            ctx.fillRect(screenX + 8, screenY + 4, 8, 4);
          } else if (tileType === 6) {
            // Nightstand with food/chips
            ctx.fillStyle = "#5d4037"; // Dark wood stand
            ctx.fillRect(screenX + 4, screenY + 4, TILE_SIZE - 8, TILE_SIZE - 4);
            ctx.fillStyle = "#e63946"; // Red potato chip bag!
            ctx.fillRect(screenX + 8, screenY + 2, 10, 10);
            ctx.fillStyle = "#ffb703"; // Yellow chip logo
            ctx.fillRect(screenX + 11, screenY + 5, 4, 3);
          } else if (tileType === 7) {
            // Wardrobe/closet drawers
            ctx.fillStyle = "#4e342e"; // Rich reddish mahogany wood
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#3e2723"; // Drawer slots outline
            ctx.fillRect(screenX + 2, screenY + 6, TILE_SIZE - 4, 4);
            ctx.fillRect(screenX + 2, screenY + 18, TILE_SIZE - 4, 4);
            ctx.fillStyle = "#ffb703"; // Gold drawer handles
            ctx.fillRect(screenX + 14, screenY + 7, 4, 2);
            ctx.fillRect(screenX + 14, screenY + 19, 4, 2);
          } else {
            // Cozily styled wooden parquet floor
            ctx.fillStyle = "#8d6e63";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = "#6d4c41";
            ctx.lineWidth = 1;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE); // Board joints
          }
        } else {
          // --- Exterior Barrio Carlos Paz rendering ---
          if (tileType === 0) {
            // Sidewalk (Vereda)
            ctx.fillStyle = "#a0a0a0";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            // Draw tile cracks for retro realism
            ctx.strokeStyle = "#888";
            ctx.lineWidth = 1;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          } else if (tileType === 1) {
            // Sidewalk Green Grass (Pasto / Serrano lawn)
            ctx.fillStyle = "#40916c";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            // Sprinkle small wild flowers
            if ((r + c) % 5 === 0) {
              ctx.fillStyle = "#ffb703";
              ctx.fillRect(screenX + 8, screenY + 8, 2, 2);
            } else if ((r + c) % 7 === 0) {
              ctx.fillStyle = "#fff";
              ctx.fillRect(screenX + 20, screenY + 12, 2, 2);
            }
            // Visible Clinic entrance doormat & red cross indicator in Map 8 at (12, 4)
            if (this.currentMapId === 8 && c === 12 && r === 4) {
              ctx.fillStyle = "#f8fafc";
              ctx.fillRect(screenX + 4, screenY + 6, TILE_SIZE - 8, TILE_SIZE - 10);
              ctx.strokeStyle = "#dc2626";
              ctx.lineWidth = 2;
              ctx.strokeRect(screenX + 4, screenY + 6, TILE_SIZE - 8, TILE_SIZE - 10);
              ctx.fillStyle = "#dc2626";
              ctx.fillRect(screenX + 14, screenY + 9, 4, 14);
              ctx.fillRect(screenX + 9, screenY + 14, 14, 4);
            }
          } else if (tileType === 2) {
            // Asphalt (Asfalto de calle)
            ctx.fillStyle = "#343a40";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            // Yellow street lines in the horizontal road center
            if (r === 12 && c % 2 === 0) {
              ctx.fillStyle = "#ffcc00";
              ctx.fillRect(screenX, screenY, TILE_SIZE, 2);
            }
          } else if (tileType === 3) {
            if (this.currentMapId === 3 || this.currentMapId === 10 || this.currentMapId === 11 || this.currentMapId === 12) {
              // Lago San Roque (Agua azul pixelada)
              ctx.fillStyle = "#1d3557"; 
              ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
              // Draw dynamic shimmering pixel waves
              ctx.fillStyle = "#457b9d";
              if ((r + c + Math.floor(Date.now() / 320)) % 4 === 0) {
                ctx.fillRect(screenX + 6, screenY + 12, 12, 2);
              }
              if ((r - c + Math.floor(Date.now() / 450)) % 5 === 0) {
                ctx.fillRect(screenX + 16, screenY + 4, 8, 2);
              }
            } else {
              // Green mountains/fences bounds for neighborhood
              ctx.fillStyle = "#004b23";
              ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
              ctx.fillStyle = "#007200";
              ctx.fillRect(screenX + 4, screenY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
            }
          } else if (tileType === 4) {
            if (this.currentMapId === 10 || this.currentMapId === 11 || this.currentMapId === 12) {
              // Draw asphalt base first
              ctx.fillStyle = "#343a40";
              ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
              
              // Draw a bold orange municipal construction cone with reflective stripes!
              ctx.fillStyle = "#f97316"; // Bright neon orange
              ctx.beginPath();
              ctx.moveTo(screenX + 16, screenY + 6);
              ctx.lineTo(screenX + 8, screenY + 26);
              ctx.lineTo(screenX + 24, screenY + 26);
              ctx.closePath();
              ctx.fill();
              
              // White reflective stripes
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(screenX + 11, screenY + 12, 10, 4);
              ctx.fillRect(screenX + 9, screenY + 19, 14, 3);
              
              ctx.fillStyle = "#ea580c"; // Darker base
              ctx.fillRect(screenX + 6, screenY + 26, 20, 3);
            } else {
              // Tree tile: Draw grass background first, then arbol SVG on top centered
              ctx.fillStyle = "#40916c";
              ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
              if (GameAssets.images.arbol && GameAssets.images.arbol.complete && GameAssets.images.arbol.naturalWidth > 0) {
                ctx.drawImage(GameAssets.images.arbol, screenX, screenY, TILE_SIZE, TILE_SIZE);
              } else {
                // Retro tree shape fallback
                ctx.fillStyle = "#1e3f20";
                ctx.beginPath();
                ctx.arc(screenX + 16, screenY + 14, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#5c4033";
                ctx.fillRect(screenX + 14, screenY + 22, 4, 8);
              }
            }
          } else if (tileType === 5) {
            // House tile: Draw grass/vereda background, then cottage SVG on top
            ctx.fillStyle = "#40916c";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            if (GameAssets.images.casa && GameAssets.images.casa.complete && GameAssets.images.casa.naturalWidth > 0) {
              ctx.drawImage(GameAssets.images.casa, screenX, screenY, TILE_SIZE, TILE_SIZE);
            } else {
              // Retro house shape fallback
              ctx.fillStyle = "#f5f5f5";
              ctx.fillRect(screenX + 4, screenY + 12, TILE_SIZE - 8, TILE_SIZE - 12);
              ctx.fillStyle = "#e63946";
              ctx.beginPath();
              ctx.moveTo(screenX + 2, screenY + 12);
              ctx.lineTo(screenX + 16, screenY + 3);
              ctx.lineTo(screenX + 30, screenY + 12);
              ctx.fill();
            }
          } else if (tileType === 6) {
            // Futsal Court (Red floor)
            ctx.fillStyle = "#ef4444";
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          } else if (tileType === 7) {
            // Pool (Agua)
            ctx.fillStyle = "#38bdf8"; // Light blue water
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            // Ripple effect
            if ((r - c + Math.floor(Date.now() / 300)) % 4 === 0) {
                 ctx.fillStyle = "#bae6fd";
                 ctx.fillRect(screenX + 8, screenY + 8, 16, 2);
            }
          } else if (tileType === 8) {
            // Golden Mansion Floor
            ctx.fillStyle = "#f59e0b"; // Gold floor
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2;
            ctx.strokeRect(screenX + 2, screenY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          } else if (tileType === 9) {
            // Gian's LED floor
            ctx.fillStyle = "#1e1b4b"; // Dark purple ground
            ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = ((r + c + Math.floor(Date.now() / 200)) % 2 === 0) ? "#ec4899" : "#06b6d4"; // Blinking neon LED
            ctx.fillRect(screenX + 4, screenY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          }
        }
      }
    }
  },

  drawNpcs: function(ctx, cameraX, cameraY, canvasWidth, canvasHeight, isForeground) {
    const map = this.getActiveMap();
    const offsetX = Math.floor(canvasWidth / 2 - cameraX);
    const offsetY = Math.floor(canvasHeight / 2 - cameraY);
    
    // Default to a fallback Y if Player is not initialized
    const playerY = (window.Player && window.Player.y !== undefined) ? window.Player.y / TILE_SIZE : 0;

    map.npcs.forEach((npc) => {
      // If isForeground is provided, filter based on Y position (Z-sorting relative to player)
      if (isForeground === true && npc.y < playerY) return;
      if (isForeground === false && npc.y >= playerY) return;

      // Bobbing animation for cinematically walking npcs
      let walkBob = 0;
      if (npc.isWalkingCinematic) {
         walkBob = Math.abs(Math.sin(Date.now() / 100)) * 5;
      }
      const screenX = npc.x * TILE_SIZE + offsetX;
      const screenY = (Math.round(npc.y * TILE_SIZE) + offsetY) - walkBob;

      // Skip draw if offscreen (with padding to prevent clipping/flickering during screen shake)
      if (screenX + TILE_SIZE < -TILE_SIZE || screenX > canvasWidth + TILE_SIZE || 
          screenY + TILE_SIZE < -TILE_SIZE || screenY > canvasHeight + TILE_SIZE) {
        return;
      }

      if (npc.sprite === "capi") {
        // Draw El Capi procedurally with gorgeous retro detail!
        // Shirt/Body
        ctx.fillStyle = "#0284c7"; // Light sky blue cool shirt
        ctx.fillRect(screenX + 6, screenY + 12, TILE_SIZE - 12, 14);
        
        // Face/Skin
        ctx.fillStyle = "#ffdbac"; // Skin-tone
        ctx.fillRect(screenX + 10, screenY + 4, TILE_SIZE - 20, 8);
        
        // Sunglasses / Lentes de sol
        ctx.fillStyle = "#111111"; // Black lens
        ctx.fillRect(screenX + 11, screenY + 6, 11, 3);
        ctx.fillStyle = "#ffb703"; // Gold frames highlight
        ctx.fillRect(screenX + 10, screenY + 5, 12, 1);
        
        // Fun orange cap / Visera
        ctx.fillStyle = "#f97316"; // Bright orange
        ctx.fillRect(screenX + 8, screenY, 16, 4);
        ctx.fillRect(screenX + 12, screenY + 2, 10, 2); // visor rim
        
        // Legs/Shorts
        ctx.fillStyle = "#475569"; // grey beach shorts
        ctx.fillRect(screenX + 8, screenY + 26, 7, 4);
        ctx.fillRect(screenX + 17, screenY + 26, 7, 4);
        ctx.fillStyle = "#ffdbac"; // feet
        ctx.fillRect(screenX + 9, screenY + 30, 5, 2);
        ctx.fillRect(screenX + 18, screenY + 30, 5, 2);
        return;
      }

      if (npc.sprite === "ian") {
        // Draw El Terrible Ian procedurally! Shakes slightly from his intense sugar high
        const sugarVibeX = (Math.floor(Date.now() / 60) % 2) * 2 - 1; // Vibrates/shatters rapidly -1, 1
        const rx = screenX + sugarVibeX;
        const ry = screenY;

        // Smaller child scale (hoodie starts slightly lower, height is smaller)
        ctx.fillStyle = "#ec4899"; // Neon magenta hyper-hoodie
        ctx.fillRect(rx + 8, ry + 14, TILE_SIZE - 16, 14);
        
        // Hair (wired wild spikes)
        ctx.fillStyle = "#78350f"; 
        ctx.fillRect(rx + 8, ry + 2, 16, 4);
        ctx.fillRect(rx + 6, ry + 4, 2, 6);
        ctx.fillRect(rx + 24, ry + 4, 2, 6);

        // Face
        ctx.fillStyle = "#fed7aa"; // light skin
        ctx.fillRect(rx + 10, ry + 6, TILE_SIZE - 20, 8);
        
        // Gigantic white eyes with tiny black pupils (Hyperactive wired gaze)
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rx + 11, ry + 8, 4, 4);
        ctx.fillRect(rx + 17, ry + 8, 4, 4);
        ctx.fillStyle = "#000";
        ctx.fillRect(rx + 12, ry + 9, 2, 2);
        ctx.fillRect(rx + 18, ry + 9, 2, 2);

        // Huge energetic grin
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(rx + 12, ry + 12, 8, 2);

        // Legs/Kicks (Sneakers)
        ctx.fillStyle = "#3b82f6"; // Blue sneakers
        ctx.fillRect(rx + 9, ry + 28, 4, 4);
        ctx.fillRect(rx + 19, ry + 28, 4, 4);
        return;
      }

      if (npc.sprite === "nico") {
        // Draw Nico: Blonde, stylish, and cool "fachero"
        const rx = screenX;
        const ry = screenY;

        // Pants / Jeans
        ctx.fillStyle = "#2563eb"; // Cool blue jeans
        ctx.fillRect(rx + 8, ry + 22, 16, 7);

        // Sneakers (white/neon)
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rx + 8, ry + 28, 6, 4);
        ctx.fillRect(rx + 18, ry + 28, 6, 4);

        // Body: Fashionable Teal jacket with white shirt underneath
        ctx.fillStyle = "#06b6d4"; // Teal jacket
        ctx.fillRect(rx + 6, ry + 12, TILE_SIZE - 12, 11);
        ctx.fillStyle = "#f8fafc"; // White designer t-shirt line
        ctx.fillRect(rx + 14, ry + 12, 4, 11);

        // Face
        ctx.fillStyle = "#ffdbac"; // Skin-tone
        ctx.fillRect(rx + 10, ry + 4, TILE_SIZE - 20, 8);

        // Cool blonde fachero styled hair
        ctx.fillStyle = "#facc15"; // Vibrant blonde highlight
        ctx.fillRect(rx + 9, ry + 1, 14, 4);
        ctx.fillRect(rx + 17, ry + 4, 4, 4); // styled fringe
        ctx.fillRect(rx + 10, ry + 4, 3, 3); // sideburns

        // Sunglasses (fachero style)
        ctx.fillStyle = "#1e293b"; // cool dark shades
        ctx.fillRect(rx + 11, ry + 5, 11, 2);

        // Silver chain (choker look)
        ctx.fillStyle = "#cbd5e1"; // Silver chain color
        ctx.fillRect(rx + 13, ry + 12, 6, 1);

        return;
      }

      if (npc.sprite === "gian") {
         // Draw Gian: dark-haired editor/producer guy
         const rx = screenX;
         const ry = screenY;

         // Pants
         ctx.fillStyle = "#4b5563"; // Dark grey stylish pants
         ctx.fillRect(rx + 8, ry + 22, 16, 7);

         // Boots
         ctx.fillStyle = "#7c2d12"; // Tanned brown editor boots
         ctx.fillRect(rx + 8, ry + 28, 6, 4);
         ctx.fillRect(rx + 18, ry + 28, 6, 4);

         // Body: Dark producer hoodie/jacket
         ctx.fillStyle = "#1e293b"; // Charcoal jacket
         ctx.fillRect(rx + 6, ry + 12, TILE_SIZE - 12, 11);
         // Neo red graphic print detail
         ctx.fillStyle = "#ef4444"; 
         ctx.fillRect(rx + 11, ry + 15, 10, 4);

         // Face
         ctx.fillStyle = "#ffd1a9"; // Warm tanned skin
         ctx.fillRect(rx + 10, ry + 4, TILE_SIZE - 20, 8);

         // Dark brown/black gelled hair ("morocho")
         ctx.fillStyle = "#171717"; // Slate dark hair
         ctx.fillRect(rx + 9, ry + 1, 14, 4);
         ctx.fillRect(rx + 19, ry + 3, 3, 4); // cool side crop

         // Smart creator glasses
         ctx.fillStyle = "#000000";
         ctx.fillRect(rx + 11, ry + 5, 4, 2);
         ctx.fillRect(rx + 17, ry + 5, 4, 2);
         ctx.fillRect(rx + 15, ry + 5, 2, 1); // bridge

         // Headphones around neck
         ctx.fillStyle = "#3b82f6"; // Blue headphone band
         ctx.fillRect(rx + 11, ry + 11, 10, 1);

         return;
      }

      if (npc.sprite === "emmy") {
         // Draw Emmy: 42-year-old athletic futsal trainer
         const rx = screenX;
         const ry = screenY;

         // Sport shorts/pants
         ctx.fillStyle = "#18181b"; // Black soccer training shorts
         ctx.fillRect(rx + 8, ry + 22, 16, 7);

         // Sports sneakers (running shoes)
         ctx.fillStyle = "#ef4444"; // Red trainer kicks
         ctx.fillRect(rx + 8, ry + 28, 6, 4);
         ctx.fillRect(rx + 18, ry + 28, 6, 4);

         // Body: Athletic coach track top (Royal Blue with white stripe)
         ctx.fillStyle = "#1e3a8a"; // Royal Blue
         ctx.fillRect(rx + 6, ry + 12, TILE_SIZE - 12, 11);
         ctx.fillStyle = "#ffffff"; // Side white coaching stripe
         ctx.fillRect(rx + 15, ry + 12, 2, 11);

         // Face
         ctx.fillStyle = "#e0ac69"; // Mature athletic tan
         ctx.fillRect(rx + 10, ry + 4, TILE_SIZE - 20, 8);

         // Salt & pepper hair (42-year-old look)
         ctx.fillStyle = "#4b5563"; // Charcoal base
         ctx.fillRect(rx + 9, ry + 1, 14, 4);
         // Silver/gray temple highlights to mark 42 years of wisdom
         ctx.fillStyle = "#cbd5e1";
         ctx.fillRect(rx + 9, ry + 4, 2, 3);
         ctx.fillRect(rx + 21, ry + 4, 2, 3);

         // Silver coach whistle on chest
         ctx.fillStyle = "#9ca3af"; // Silver whistle
         ctx.fillRect(rx + 14, ry + 16, 4, 3);
         ctx.fillStyle = "#000000"; // Whistle lanyard string
         ctx.fillRect(rx + 15, ry + 11, 2, 5);

         return;
      }

      if (npc.sprite === "nacho") {
        // Draw Nacho the eccentric seducer procedurally
        const rx = screenX;
        const ry = screenY;

        // Body / Designer Suit
        ctx.fillStyle = "#fef08a"; // Gold designer jacket
        ctx.fillRect(rx + 6, ry + 12, TILE_SIZE - 12, 14);
        ctx.fillStyle = "#111827"; // Dark silk shirt
        ctx.fillRect(rx + 12, ry + 12, 8, 14);

        // Face
        ctx.fillStyle = "#ffdbac";
        ctx.fillRect(rx + 10, ry + 4, TILE_SIZE - 20, 8);

        // Perfectly gelled hair
        ctx.fillStyle = "#27272a";
        ctx.fillRect(rx + 9, ry + 2, 14, 4);
        ctx.fillRect(rx + 20, ry + 4, 3, 4);

        // Expensive Sunglasses
        ctx.fillStyle = "#000000";
        ctx.fillRect(rx + 11, ry + 6, 11, 3);
        ctx.fillStyle = "#fbbf24"; // Mirror gold highlight
        if (Math.floor(Date.now() / 400) % 2 === 0) {
           ctx.fillRect(rx + 11, ry + 7, 11, 1);
        }

        // Smug grin
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rx + 14, ry + 11, 4, 1);

        // Fancy Italian shoes
        ctx.fillStyle = "#3e2723";
        ctx.fillRect(rx + 8, ry + 28, 7, 4);
        ctx.fillRect(rx + 17, ry + 28, 7, 4);
        return;
      }

      // --- CRISP CUSTOM BUENOS AIRES CHARACTER SPRITES ---
      if (
        npc.sprite === "taxista_ba" ||
        npc.sprite === "trapito_boss" ||
        npc.sprite === "guapo_caminito" ||
        npc.sprite === "pibe_bombonera" ||
        npc.sprite === "barista_palermo"
      ) {
        const rx = screenX;
        const ry = screenY;
        ctx.save();
        // Ground contact shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.beginPath();
        ctx.ellipse(rx + 16, ry + 30, 10, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        if (npc.sprite === "taxista_ba") {
          // Classic Porteño taxi driver: black jacket with yellow taxi stripe, cap & mustache
          ctx.fillStyle = "#111827";
          ctx.fillRect(rx + 8, ry + 23, 6, 7);
          ctx.fillRect(rx + 18, ry + 23, 6, 7);
          ctx.fillStyle = "#18181b";
          ctx.fillRect(rx + 6, ry + 12, 20, 12);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(rx + 6, ry + 16, 20, 3);
          ctx.fillStyle = "#09090b";
          ctx.fillRect(rx + 9, ry + 16, 3, 3);
          ctx.fillRect(rx + 15, ry + 16, 3, 3);
          ctx.fillRect(rx + 21, ry + 16, 3, 3);
          ctx.fillStyle = "#f1c27d";
          ctx.fillRect(rx + 10, ry + 4, 12, 8);
          ctx.fillStyle = "#18181b";
          ctx.fillRect(rx + 9, ry + 1, 14, 4);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(rx + 9, ry + 4, 15, 1.5);
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(rx + 12, ry + 7, 2, 2);
          ctx.fillRect(rx + 18, ry + 7, 2, 2);
          ctx.fillStyle = "#3f3f46";
          ctx.fillRect(rx + 12, ry + 10, 8, 1.5);
        } else if (npc.sprite === "trapito_boss") {
          // Neon safety vest + baseball cap + waving red rag
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(rx + 8, ry + 23, 6, 7);
          ctx.fillRect(rx + 18, ry + 23, 6, 7);
          ctx.fillStyle = "#a3e635";
          ctx.fillRect(rx + 6, ry + 12, 20, 12);
          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(rx + 6, ry + 15, 20, 2);
          ctx.fillRect(rx + 6, ry + 20, 20, 2);
          ctx.fillStyle = "#e0ac69";
          ctx.fillRect(rx + 10, ry + 4, 12, 8);
          ctx.fillStyle = "#dc2626";
          ctx.fillRect(rx + 9, ry + 1, 15, 4);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(rx + 11, ry + 6, 10, 2.5);
          // Waving red cloth
          const wave = Math.sin(Date.now() / 160) * 2;
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(rx + 25, ry + 11 + wave, 5, 7);
        } else if (npc.sprite === "guapo_caminito") {
          // Tango brawler: dark suit, white silk scarf, fedora hat
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(rx + 8, ry + 23, 6, 7);
          ctx.fillRect(rx + 18, ry + 23, 6, 7);
          ctx.fillStyle = "#1e1b4b";
          ctx.fillRect(rx + 6, ry + 12, 20, 12);
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(rx + 12, ry + 12, 8, 5);
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(rx + 15, ry + 15, 2, 7);
          ctx.fillStyle = "#ffdbac";
          ctx.fillRect(rx + 10, ry + 5, 12, 7);
          ctx.fillStyle = "#09090b";
          ctx.fillRect(rx + 7, ry + 3, 18, 2);
          ctx.fillRect(rx + 10, ry + 0, 12, 3);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(rx + 10, ry + 2, 12, 1);
          ctx.fillStyle = "#111827";
          ctx.fillRect(rx + 12, ry + 7, 2, 2);
          ctx.fillRect(rx + 18, ry + 7, 2, 2);
        } else if (npc.sprite === "pibe_bombonera") {
          // Blue & Gold Boca jersey with soccer ball at feet
          ctx.fillStyle = "#1d4ed8";
          ctx.fillRect(rx + 8, ry + 23, 6, 6);
          ctx.fillRect(rx + 18, ry + 23, 6, 6);
          ctx.fillStyle = "#1e3a8a";
          ctx.fillRect(rx + 6, ry + 12, 20, 12);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(rx + 6, ry + 16, 20, 4);
          ctx.fillStyle = "#f1c27d";
          ctx.fillRect(rx + 10, ry + 4, 12, 8);
          ctx.fillStyle = "#27272a";
          ctx.fillRect(rx + 9, ry + 1, 14, 4);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(rx + 12, ry + 7, 2, 2);
          ctx.fillRect(rx + 18, ry + 7, 2, 2);
          // Mini soccer ball
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(rx + 27, ry + 27, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (npc.sprite === "barista_palermo") {
          // Palermo Soho hipster: beanie, beard, brown barista apron & matcha cup
          ctx.fillStyle = "#334155";
          ctx.fillRect(rx + 8, ry + 23, 6, 7);
          ctx.fillRect(rx + 18, ry + 23, 6, 7);
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(rx + 6, ry + 12, 20, 12);
          ctx.fillStyle = "#78350f";
          ctx.fillRect(rx + 9, ry + 13, 14, 11);
          ctx.fillStyle = "#ffdbac";
          ctx.fillRect(rx + 10, ry + 4, 12, 8);
          ctx.fillStyle = "#451a03";
          ctx.fillRect(rx + 10, ry + 9, 12, 3);
          ctx.fillStyle = "#d97706";
          ctx.fillRect(rx + 9, ry + 0, 14, 5);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(rx + 11, ry + 6, 4, 2);
          ctx.fillRect(rx + 17, ry + 6, 4, 2);
          // Matcha jar
          ctx.fillStyle = "#84cc16";
          ctx.fillRect(rx + 25, ry + 15, 5, 6);
        }
        ctx.restore();

        // Still render floating badgeText cleanly above custom BA sprites!
        if (npc.badgeText) {
          const bob = Math.sin(Date.now() / 230) * 1.8;
          ctx.save();
          ctx.font = "700 7.5px 'Plus Jakarta Sans', system-ui, sans-serif";
          const tw = ctx.measureText(npc.badgeText).width;
          const bw = tw + 9;
          const bx = Math.round(screenX + 16 - bw / 2);
          const by = Math.round(screenY - 16 + bob);
          ctx.fillStyle = npc.badgeBg || "rgba(15, 23, 42, 0.94)";
          ctx.strokeStyle = npc.badgeBorder || "#38bdf8";
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(bx, by, bw, 12, 4);
          else ctx.rect(bx, by, bw, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = npc.badgeColor || "#f8fafc";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(npc.badgeText, screenX + 16, by + 6.3);
          ctx.restore();
        }
        return;
      }

      const isVipSprite = npc.sprite === "chica_sexy" || (typeof npc.sprite === "string" && npc.sprite.startsWith("vip_"));
      const VIP_PALETTES = {
        vip_cata: { aura: "16, 185, 129", bg: "rgba(6, 95, 70, 0.94)", border: "#fbbf24", text: "#fef08a" },
        vip_agustina: { aura: "217, 70, 239", bg: "rgba(88, 28, 135, 0.94)", border: "#f0abfc", text: "#fae8ff" },
        vip_sofi_fit: { aura: "251, 146, 60", bg: "rgba(154, 52, 18, 0.94)", border: "#fdba74", text: "#fff7ed" },
        vip_lola_dj: { aura: "139, 92, 246", bg: "rgba(76, 29, 149, 0.94)", border: "#22d3ee", text: "#ecfeff" },
        vip_cami_cafe: { aura: "217, 119, 6", bg: "rgba(120, 53, 15, 0.94)", border: "#fde68a", text: "#fffbeb" },
        vip_martu_vip: { aura: "59, 130, 246", bg: "rgba(30, 58, 138, 0.94)", border: "#fbbf24", text: "#fef9c3" },
        vip_juli_art: { aura: "236, 72, 153", bg: "rgba(131, 24, 67, 0.94)", border: "#f9a8d4", text: "#fdf2f8" },
        vip_clara_wine: { aura: "190, 18, 60", bg: "rgba(136, 19, 55, 0.94)", border: "#fda4af", text: "#fff1f2" }
      };
      const vipPalette = VIP_PALETTES[npc.sprite] || { aura: "244, 63, 94", bg: "rgba(190, 18, 60, 0.94)", border: "#fda4af", text: "#fff1f2" };

      if (isVipSprite) {
        const pulse = (Math.sin(Date.now() / 260) + 1) * 0.5;
        ctx.save();
        ctx.strokeStyle = `rgba(${vipPalette.aura}, ${0.42 + pulse * 0.45})`;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.ellipse(screenX + 16, screenY + 29, 12 + pulse * 2.5, 4.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const img = GameAssets.images[npc.sprite];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, screenX, screenY, TILE_SIZE, TILE_SIZE);
      } else {
        // Fallback pixelated colored indicators for NPCs
        ctx.fillStyle = (npc.sprite === "paco_moto" || npc.sprite === "paco" || npc.sprite === "paco_fight") ? "#f59e0b" : npc.sprite === "abuela" ? "#fb7185" : isVipSprite ? "#e11d48" : "#a855f7";
        ctx.fillRect(screenX + 4, screenY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 8px 'Press Start 2P', monospace";
        ctx.fillText(npc.name ? npc.name[0] : "?", screenX + 11, screenY + 22);
      }

      // Only draw default "💋 VIP" pill when the NPC does NOT already have a custom badgeText (prevents double-stacked badges!)
      const resolvedMap = window.QuestSystem && window.QuestSystem.vipResolvedGirls;
      const alreadyDoneVip = isVipSprite && resolvedMap && resolvedMap[npc.id];
      if (isVipSprite && !npc.badgeText) {
        if (!alreadyDoneVip) {
          const bob = Math.sin(Date.now() / 220) * 2;
          ctx.save();
          ctx.fillStyle = vipPalette.bg;
          ctx.strokeStyle = vipPalette.border;
          ctx.lineWidth = 1;
          const by = Math.round(screenY - 15 + bob);
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(screenX - 4, by, 40, 11, 4);
          else ctx.rect(screenX - 4, by, 40, 11);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = vipPalette.text;
          ctx.font = "700 7px 'Plus Jakarta Sans', system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("💋 VIP", screenX + 16, by + 5.8);
          ctx.restore();
        }
      }

      // Draw crisp HiDPI floating label badges for key expansion NPCs & landmarks
      if (npc.badgeText) {
        const bob = Math.sin(Date.now() / 230) * 1.8;
        const label = alreadyDoneVip && !npc.badgeText.startsWith("✅") ? `✅ ${npc.badgeText}` : npc.badgeText;
        ctx.save();
        ctx.font = "700 7.5px 'Plus Jakarta Sans', system-ui, sans-serif";
        const tw = ctx.measureText(label).width;
        const bw = tw + 9;
        const bx = Math.round(screenX + 16 - bw / 2);
        const by = Math.round(screenY - 16 + bob);
        ctx.fillStyle = npc.badgeBg || "rgba(15, 23, 42, 0.94)";
        ctx.strokeStyle = alreadyDoneVip ? "#34d399" : (npc.badgeBorder || "#38bdf8");
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, bw, 12, 4);
        else ctx.rect(bx, by, bw, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = npc.badgeColor || "#f8fafc";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, screenX + 16, by + 6.3);
        ctx.restore();
      }

      // Draw dramatic bouncing gold indicator arrow over El Terrible Ian!
      if (npc.id === "terrible_ian") {
        const bounce = Math.sin(Date.now() / 150) * 4;
        
        // Gold Neon Arrow
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(screenX + 16, screenY - 12 + bounce);
        ctx.lineTo(screenX + 10, screenY - 20 + bounce);
        ctx.lineTo(screenX + 22, screenY - 20 + bounce);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        ctx.fillRect(screenX + 13, screenY - 26 + bounce, 6, 7);
        ctx.strokeRect(screenX + 13, screenY - 26 + bounce, 6, 7);
        
        // Semi-transparent dark layout text plate
        ctx.fillStyle = "rgba(10, 15, 30, 0.9)";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1;
        
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(screenX - 28, screenY - 39 + bounce, 88, 11, 3);
        else ctx.rect(screenX - 28, screenY - 39 + bounce, 88, 11);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 5.5px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText("🏁 TERRIBLE IAN 🏁", screenX + 16, screenY - 31 + bounce);
      }
    });
  }
};

const QuestSystem = {
  ortizasCollected: 0,
  targetOrtizas: 500,
  hasStartedQuest: false,
  completed: false,
  charmedGirls: [], // Track successfully charmed girls to prevent repeating rewards
  vipResolvedGirls: {}, // Daily outcome lock for high-stakes VIP women { [id]: "win" | "small" | "neutral" | "loss" }
  danyQuestState: 0, // 0 = start, 1 = asked rami, 2 = got item, 3 = returned, 4 = photoshoot done
  partyTalks: new Set(),

  startQuest: function() {
    this.hasStartedQuest = true;
    if (window.syncGameHUD) window.syncGameHUD();
  },

  addOrtizas: function(amount, capAtTarget = true) {
    const val = Math.max(0, Math.round(Number(amount) || 0));
    if (capAtTarget) {
      this.ortizasCollected = Math.min(this.targetOrtizas, this.ortizasCollected + val);
    } else {
      this.ortizasCollected += val;
    }
    if (window.updateQuestHUD) window.updateQuestHUD();
    return this.ortizasCollected;
  },

  spendOrtizas: function(amount) {
    const cost = Math.max(0, Math.round(Number(amount) || 0));
    if (this.ortizasCollected < cost) return false;
    this.ortizasCollected -= cost;
    if (window.updateQuestHUD) window.updateQuestHUD();
    return true;
  },

  getMissionSnapshot: function() {
    const day = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
    const phase = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentPhase : "mañana";
    return {
      currentMapId: MapSystem.currentMapId,
      ortizas: this.ortizasCollected,
      targetOrtizas: this.targetOrtizas,
      hasStartedQuest: this.hasStartedQuest,
      completed: this.completed,
      hasCellphone: !!window.hasCellphone,
      isCombatUnlocked: !!(window.CombatSystem && window.CombatSystem.isCombatUnlocked),
      hasIanBeaten: !!window.hasIanBeaten,
      isNicoBeaten: !!window.isNicoBeaten,
      isGianBeaten: !!window.isGianBeaten,
      isNachoBeaten: !!window.isNachoBeaten,
      isPacoBeaten: !!window.isPacoBeaten,
      emmyGame1Won: !!window.emmyGame1Won,
      emmyGame2Won: !!window.emmyGame2Won,
      emmyGame3Won: !!window.emmyGame3Won,
      emmyMatchScheduledDay: window.emmyMatchScheduledDay || 0,
      emmyNextMatchDay: window.emmyNextMatchDay || 1,
      emmyTournamentSummary: window.EmmyTournamentSync ? window.EmmyTournamentSync.getSummary() : null,
      danyQuestState: this.danyQuestState || 0,
      danyNextNightDay: window.danyNextNightDay || 0,
      charmedGirls: Array.isArray(this.charmedGirls) ? [...this.charmedGirls] : [],
      vipResolvedGirls: this.vipResolvedGirls ? { ...this.vipResolvedGirls } : {},
      currentDay: day,
      currentPhase: phase
    };
  },

  checkPickup: function() {
    // Reserved for future world pickups (test cheat coin removed)
  },

  drawPickups: function() {
    // No-op after removing debug test coin
  }
};

// Snapshot baseline NPC layouts immediately on module load
if (MapSystem.map2 && MapSystem.map3 && MapSystem.map4 && MapSystem.map6 && MapSystem.map8 && MapSystem.map16) {
  MapSystem._baseNpcs = {
    map2: MapSystem.map2.npcs.map(n => ({ ...n })),
    map3: MapSystem.map3.npcs.map(n => ({ ...n })),
    map4: MapSystem.map4.npcs.map(n => ({ ...n })),
    map6: MapSystem.map6.npcs.map(n => ({ ...n })),
    map8: MapSystem.map8.npcs.map(n => ({ ...n })),
    map16: MapSystem.map16.npcs.map(n => ({ ...n }))
  };
}

window.GameAssets = GameAssets;
window.MapSystem = MapSystem;
window.QuestSystem = QuestSystem;
