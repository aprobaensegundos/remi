/**
 * Carlos Paz RPG — Mega Expansion Module
 * - Paco Rematch rewards & dialogue
 * - Intendente de Facto (Mayor of Carlos Paz) perks & coronation
 * - Dany post-photoshoot WhatsApp & morning road-trip from Gian's house
 * - Elon Musk arrival (Nico + Gian completed) & Paradas a Córdoba
 * - Córdoba Capital 5 interconnected maps (Sede Elon, Parque Sarmiento, Nueva Córdoba, La Cañada, Güemes)
 * - Mago Esteban Boss, Family Secret -> Abuela Dragón Boss, Rocket Launch (Free Travel Everywhere!)
 * - Buenos Aires / Casa Rosada & Presidente Javier Milei (Dual Merit Protocol Gate: Futsal Cup + Mayor)
 */
(function () {
  const TILE_SIZE = 32;

  // =========================================================================
  // 1. NEW MAPS: CÓRDOBA CAPITAL (21..25) + BUENOS AIRES CASA ROSADA (26)
  // Tile Legend for maps 21-26:
  // 0 = Plaza/Vereda (walkable)
  // 1 = Césped / Parque / Alfombra (walkable)
  // 2 = Avenida / Asfalto / Pista (walkable)
  // 3 = Agua / Laguna / La Cañada (solid)
  // 4 = Árboles / Tipas / Muro (solid)
  // 5 = Edificio / Laboratorio / Casa Rosada (solid)
  // 6 = Plataforma Espacial / Fuente / Monumento (walkable decorative)
  // =========================================================================

  function createExpansionMaps() {
    if (!window.MapSystem) return;

    // MAP 21: Sede Aeroespacial de Elon Musk (Ciudad Universitaria, Córdoba)
    window.MapSystem.map21 = {
      width: 15,
      height: 15,
      name: "🚀 Sede Elon (Córdoba)",
      grid: [
        [4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4],
        [4, 5, 5, 5, 0, 2, 2, 2, 2, 2, 0, 5, 5, 5, 4],
        [4, 5, 5, 5, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5, 4],
        [4, 0, 0, 0, 0, 6, 6, 6, 6, 6, 0, 0, 0, 0, 4],
        [4, 0, 1, 1, 0, 6, 6, 6, 6, 6, 0, 1, 1, 0, 4],
        [4, 0, 1, 1, 0, 6, 6, 6, 6, 6, 0, 2, 2, 2, 2],
        [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2],
        [4, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        [4, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        [4, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 4],
        [4, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 4],
        [4, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 4],
        [4, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 4],
        [4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4],
        [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]
      ],
      npcs: [
        {
          id: "elon_sede",
          sprite: "elon_musk",
          x: 6,
          y: 6,
          dialogue: "elon_sede_cba",
          name: "Elon Musk",
          badgeText: "🚀 Elon Musk",
          badgeBorder: "#38bdf8",
          badgeColor: "#e0f2fe"
        },
        {
          id: "cohete_plataforma",
          sprite: "cohete_cucu",
          x: 7,
          y: 4,
          dialogue: "cohete_plataforma_talk",
          name: "StarCucú X-1",
          badgeText: "🚀 StarCucú X-1",
          badgeBorder: "#facc15",
          badgeColor: "#fef9c3"
        },
        {
          id: "parada_vuelta_cp",
          sprite: "parada_bus",
          x: 3,
          y: 11,
          dialogue: "parada_carlos_paz",
          name: "Parada a Carlos Paz",
          badgeText: "🚌 A Carlos Paz",
          badgeBorder: "#34d399",
          badgeColor: "#d1fae5"
        },
        {
          id: "becario_unc",
          sprite: "becario_unc",
          x: 11,
          y: 10,
          dialogue: "becario_unc_cba",
          name: "Becario Aeronáutico UNC",
          badgeText: "🎓 Becario UNC",
          badgeBorder: "#818cf8",
          badgeColor: "#e0e7ff"
        }
      ]
    };

    // MAP 22: Parque Sarmiento & Faro del Bicentenario (Camino Norte hacia el Cerro Uritorco)
    window.MapSystem.map22 = {
      width: 15,
      height: 15,
      name: "🌳 Parque Sarmiento (Córdoba)",
      grid: [
        [4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4],
        [4, 1, 1, 1, 1, 2, 2, 2, 2, 2, 1, 1, 1, 1, 4],
        [4, 1, 3, 3, 1, 0, 2, 2, 2, 0, 1, 1, 1, 1, 4],
        [4, 1, 3, 3, 1, 0, 0, 2, 0, 0, 1, 1, 1, 1, 4],
        [4, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 4],
        [4, 1, 0, 0, 0, 0, 0, 6, 0, 0, 0, 2, 2, 2, 2],
        [4, 1, 0, 0, 0, 0, 6, 6, 6, 0, 0, 2, 2, 2, 2],
        [4, 1, 0, 0, 0, 0, 0, 6, 0, 0, 0, 2, 2, 2, 2],
        [4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2],
        [4, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 4],
        [4, 1, 1, 1, 0, 2, 2, 2, 2, 2, 0, 1, 1, 1, 4],
        [4, 1, 1, 1, 0, 2, 2, 2, 2, 2, 0, 1, 1, 1, 4],
        [4, 1, 1, 1, 0, 2, 2, 2, 2, 2, 0, 1, 1, 1, 4],
        [4, 1, 1, 1, 0, 2, 2, 2, 2, 2, 0, 1, 1, 1, 4],
        [4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4]
      ],
      npcs: [
        {
          id: "vecino_faro",
          sprite: "becario_unc",
          x: 5,
          y: 3,
          dialogue: "vecino_faro_talk",
          name: "Senderista del Faro",
          badgeText: "🧭 Sendero Norte",
          badgeBg: "rgba(59, 7, 100, 0.92)",
          badgeBorder: "#c084fc",
          badgeColor: "#f3e8ff"
        },
        {
          id: "choripanero_parque",
          sprite: "choripanero",
          x: 3,
          y: 9,
          dialogue: "choripanero_parque_talk",
          name: "Choripanero del Dante",
          badgeText: "🌭 Dante Chori",
          badgeBorder: "#fb923c",
          badgeColor: "#ffedd5"
        }
      ]
    };

    // MAP 23: Nueva Córdoba & Paseo del Buen Pastor
    window.MapSystem.map23 = {
      width: 15,
      height: 15,
      name: "⛲ Nueva Córdoba & Buen Pastor",
      grid: [
        [5, 5, 5, 5, 5, 2, 2, 2, 2, 2, 5, 5, 5, 5, 5],
        [5, 0, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 6, 6, 6, 0, 0, 0, 1, 1, 1, 0, 0, 5],
        [5, 0, 0, 6, 3, 6, 0, 0, 0, 1, 1, 1, 0, 0, 5],
        [2, 2, 2, 6, 6, 6, 0, 0, 0, 0, 0, 2, 2, 2, 2],
        [2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2],
        [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 5],
        [5, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 5],
        [5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5],
        [5, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5],
        [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]
      ],
      npcs: [
        {
          id: "tia_pocha_cba",
          sprite: "tia_pocha",
          x: 10,
          y: 4,
          dialogue: "tia_pocha_cba",
          name: "Tía Pocha",
          badgeText: "🧶 Tía Pocha",
          badgeBorder: "#fb7185",
          badgeColor: "#ffe4e6"
        },
        {
          id: "musico_buen_pastor",
          sprite: "musico_cba",
          x: 5,
          y: 10,
          dialogue: "musico_buen_pastor",
          name: "Músico del Buen Pastor",
          badgeText: "🎸 Buen Pastor",
          badgeBorder: "#a855f7",
          badgeColor: "#f3e8ff"
        },
        {
          id: "vip_cba_agus",
          sprite: "vip_juli_art",
          x: 3,
          y: 10,
          dialogue: "vip_cba_agus",
          name: "Agus (Nueva Córdoba)",
          badgeText: "💕 Agus (Nva Cba)",
          badgeBg: "rgba(157, 23, 77, 0.92)",
          badgeBorder: "#f472b6",
          badgeColor: "#fdf2f8"
        }
      ]
    };

    // MAP 24: La Cañada, Catedral & Plaza San Martín (Centro Histórico de Córdoba)
    window.MapSystem.map24 = {
      width: 15,
      height: 15,
      name: "🏛️ La Cañada & Plaza San Martín",
      grid: [
        [5, 5, 5, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
        [5, 0, 0, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 3, 3, 0, 1, 1, 1, 1, 1, 0, 0, 0, 5],
        [5, 0, 0, 3, 3, 0, 1, 6, 6, 6, 1, 0, 0, 0, 5],
        [5, 0, 0, 3, 3, 0, 1, 6, 6, 6, 1, 0, 0, 0, 5],
        [2, 2, 2, 0, 0, 2, 2, 0, 0, 0, 2, 2, 2, 2, 2],
        [2, 2, 2, 0, 0, 2, 2, 0, 0, 0, 2, 2, 2, 2, 2],
        [2, 2, 2, 0, 0, 2, 2, 0, 0, 0, 2, 2, 2, 2, 2],
        [2, 2, 2, 0, 0, 2, 2, 0, 0, 0, 2, 2, 2, 2, 2],
        [5, 0, 0, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 3, 3, 0, 0, 2, 2, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 3, 3, 0, 0, 2, 2, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 3, 3, 0, 0, 2, 2, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 3, 3, 0, 2, 2, 2, 2, 0, 0, 0, 0, 5],
        [5, 5, 5, 3, 3, 2, 2, 2, 2, 2, 5, 5, 5, 5, 5]
      ],
      npcs: [
        {
          id: "don_hector_fma",
          sprite: "don_hector",
          x: 8,
          y: 3,
          dialogue: "don_hector_fma",
          name: "Don Héctor",
          badgeText: "🔧 Don Héctor",
          badgeBg: "rgba(124, 45, 18, 0.94)",
          badgeBorder: "#fb923c",
          badgeColor: "#ffedd5"
        },
        {
          id: "vip_cba_cami",
          sprite: "vip_cami_cafe",
          x: 11,
          y: 10,
          dialogue: "vip_cba_cami",
          name: "Cami (La Cañada)",
          badgeText: "💕 Cami (Cañada)",
          badgeBg: "rgba(157, 23, 77, 0.92)",
          badgeBorder: "#f472b6",
          badgeColor: "#fdf2f8"
        }
      ]
    };

    // MAP 25: Barrio Güemes (Paseo de las Artes) & Mirador Kempes (Norte -> Patio Olmos / Asambleas)
    window.MapSystem.map25 = {
      width: 15,
      height: 15,
      name: "🎨 Barrio Güemes & Kempes",
      grid: [
        [5, 5, 5, 5, 5, 2, 2, 2, 2, 2, 5, 5, 5, 5, 5],
        [5, 0, 0, 0, 0, 2, 6, 6, 6, 2, 0, 0, 0, 0, 5],
        [5, 0, 1, 1, 0, 0, 6, 6, 6, 0, 0, 1, 1, 0, 5],
        [5, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 5],
        [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 5],
        [2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5],
        [5, 5, 5, 5, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5, 5],
        [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]
      ],
      npcs: [
        {
          id: "artesano_guemes",
          sprite: "artesano_guemes",
          x: 7,
          y: 4,
          dialogue: "guemes_artesano",
          name: "Feriante de Güemes",
          badgeText: "🎨 Paseo Artes",
          badgeBorder: "#f59e0b",
          badgeColor: "#fef3c7"
        },
        {
          id: "hincha_kempes",
          sprite: "hincha_kempes",
          x: 11,
          y: 10,
          dialogue: "hincha_kempes_talk",
          name: "Mirador Estadio Kempes",
          badgeText: "🏟️ Estadio Kempes",
          badgeBorder: "#38bdf8",
          badgeColor: "#e0f2fe"
        },
        {
          id: "vip_cba_rochi",
          sprite: "vip_clara_wine",
          x: 3,
          y: 10,
          dialogue: "vip_cba_rochi",
          name: "Rochi (Barrio Güemes)",
          badgeText: "💕 Rochi (Güemes)",
          badgeBg: "rgba(157, 23, 77, 0.92)",
          badgeBorder: "#f472b6",
          badgeColor: "#fdf2f8"
        }
      ]
    };

    // MAP 27: Cima del Cerro Uritorco (Guarida Mística del Mago Esteban)
    window.MapSystem.map27 = {
      width: 15,
      height: 15,
      name: "🛸 Cima del Cerro Uritorco",
      grid: [
        [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
        [4, 4, 3, 3, 4, 0, 0, 6, 0, 0, 4, 3, 3, 4, 4],
        [4, 3, 3, 0, 0, 0, 6, 6, 6, 0, 0, 0, 3, 3, 4],
        [4, 0, 0, 0, 0, 6, 6, 6, 6, 6, 0, 0, 0, 0, 4],
        [4, 0, 0, 0, 0, 0, 6, 6, 6, 0, 0, 0, 0, 0, 4],
        [4, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 4],
        [4, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 4],
        [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4],
        [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4],
        [4, 4, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0, 4, 4],
        [4, 4, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0, 4, 4],
        [4, 4, 4, 0, 0, 2, 2, 2, 2, 2, 0, 0, 4, 4, 4],
        [4, 4, 4, 0, 0, 2, 2, 2, 2, 2, 0, 0, 4, 4, 4],
        [4, 4, 4, 4, 0, 2, 2, 2, 2, 2, 0, 4, 4, 4, 4],
        [4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4]
      ],
      npcs: [
        {
          id: "mago_esteban_npc",
          sprite: "mago_esteban",
          x: 7,
          y: 3,
          dialogue: "mago_esteban_intro",
          name: "El Mago Esteban",
          badgeText: "🧙‍♂️ Mago Esteban",
          badgeBg: "rgba(76, 29, 149, 0.94)",
          badgeBorder: "#c084fc",
          badgeColor: "#f3e8ff"
        }
      ]
    };

    // MAP 28: Patio Olmos & Bulevar de las Asambleas (Explanada de la Asamblea Eterna)
    window.MapSystem.map28 = {
      width: 15,
      height: 15,
      name: "📢 Patio Olmos & Asambleas",
      grid: [
        [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
        [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 6, 6, 6, 6, 6, 6, 6, 0, 0, 0, 5],
        [5, 0, 0, 0, 6, 0, 0, 0, 0, 0, 6, 0, 0, 0, 5],
        [2, 2, 2, 0, 6, 0, 0, 6, 0, 0, 6, 0, 0, 0, 5],
        [2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 1, 1, 0, 2, 2, 2, 2, 2, 0, 1, 1, 0, 5],
        [5, 0, 1, 1, 0, 2, 2, 2, 2, 2, 0, 1, 1, 0, 5],
        [5, 0, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0, 0, 5],
        [5, 5, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0, 5, 5],
        [5, 5, 5, 5, 5, 2, 2, 2, 2, 2, 5, 5, 5, 5, 5]
      ],
      npcs: [
        {
          id: "comandante_fotocopia",
          sprite: "asambleista",
          x: 7,
          y: 4,
          dialogue: "asamblea_comandante_intro",
          name: "Comandante Fotocopia",
          badgeText: "📢 Asamblea Eterna",
          badgeBg: "rgba(153, 27, 27, 0.94)",
          badgeBorder: "#f87171",
          badgeColor: "#fee2e2"
        },
        {
          id: "asambleista_megafono",
          sprite: "asambleista",
          x: 4,
          y: 8,
          dialogue: "asambleista_megafono_talk",
          name: "Vocal del Subcomité #14",
          badgeText: "📣 Moción de Orden",
          badgeBg: "rgba(127, 29, 29, 0.92)",
          badgeBorder: "#fca5a5",
          badgeColor: "#fef2f2"
        }
      ]
    };

    // MAP 26: Buenos Aires — Plaza de Mayo & Casa Rosada (Oeste -> Av. 9 de Julio & Obelisco)
    window.MapSystem.map26 = {
      width: 15,
      height: 15,
      name: "🏛️ Casa Rosada (Buenos Aires)",
      grid: [
        [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
        [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
        [5, 5, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 5, 5],
        [5, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 6, 0, 0, 1, 1, 1, 0, 0, 6, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 5],
        [2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 2, 2, 0, 5],
        [2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 2, 2, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 5],
        [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]
      ],
      npcs: [
        {
          id: "presidente_milei",
          sprite: "milei",
          x: 7,
          y: 3,
          dialogue: "milei_audience",
          name: "Presidente Javier Milei",
          badgeText: "🦁 Presidente Milei",
          badgeBg: "rgba(30, 58, 138, 0.95)",
          badgeBorder: "#facc15",
          badgeColor: "#fef08a"
        },
        {
          id: "elon_rosada",
          sprite: "elon_musk",
          x: 5,
          y: 7,
          dialogue: "elon_rosada_talk",
          name: "Elon Musk",
          badgeText: "🚀 Elon Musk",
          badgeBorder: "#38bdf8",
          badgeColor: "#e0f2fe"
        },
        {
          id: "cohete_rosada",
          sprite: "cohete_cucu",
          x: 11,
          y: 11,
          dialogue: "cohete_plataforma_talk",
          name: "StarCucú X-1 (Volver)",
          badgeText: "🚀 Volver Gratis",
          badgeBorder: "#34d399",
          badgeColor: "#d1fae5"
        }
      ]
    };

    // MAP 29: Anfiteatro Gigante del Uritorco (22x18 — Mago Esteban Fase 2 + Hermanos Abad)
    const grid29 = Array.from({ length: 18 }, (_, r) =>
      Array.from({ length: 22 }, (_, c) => {
        if (r === 0 || r === 17 || c === 0 || c === 21) return 4;
        if ((r === 1 || r === 16) && (c === 1 || c === 20)) return 3;
        if (r >= 6 && r <= 11 && c >= 8 && c <= 13) return 6;
        if ((r === 4 || r === 13) && (c === 4 || c === 17)) return 1;
        return 0;
      })
    );
    window.MapSystem.map29 = {
      width: 22,
      height: 18,
      name: "🏟️ Anfiteatro Gigante del Uritorco",
      grid: grid29,
      npcs: []
    };

    // MAP 30: Buenos Aires — Av. 9 de Julio & El Obelisco (E -> Casa Rosada, N -> Palermo, S -> Caminito)
    window.MapSystem.map30 = {
      width: 15,
      height: 15,
      name: "🗼 Av. 9 de Julio & El Obelisco",
      grid: [
        [5, 5, 5, 5, 5, 5, 2, 2, 2, 5, 5, 5, 5, 5, 5],
        [5, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 5],
        [5, 0, 1, 1, 0, 0, 2, 2, 2, 0, 0, 1, 1, 0, 5],
        [5, 0, 1, 1, 0, 0, 2, 2, 2, 0, 0, 1, 1, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 6, 6, 6, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 6, 5, 6, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 6, 6, 6, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        [5, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        [5, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 5],
        [5, 0, 1, 1, 0, 0, 2, 2, 2, 0, 0, 1, 1, 0, 5],
        [5, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 5],
        [5, 5, 5, 5, 5, 5, 2, 2, 2, 5, 5, 5, 5, 5, 5]
      ],
      npcs: [
        {
          id: "vip_ba_sofi",
          sprite: "chica_sexy",
          x: 11,
          y: 4,
          dialogue: "vip_ba_sofi",
          name: "Sofi (Recoleta)",
          badgeText: "💕 Sofi (Porteña)",
          badgeBg: "rgba(157, 23, 77, 0.92)",
          badgeBorder: "#f472b6",
          badgeColor: "#fdf2f8"
        },
        {
          id: "taxista_porteno",
          sprite: "taxista_ba",
          x: 4,
          y: 8,
          dialogue: "taxista_porteno_talk",
          name: "Tachero de Corrientes",
          badgeText: "🚕 Cruce 9 de Julio",
          badgeBorder: "#facc15",
          badgeColor: "#fef9c3"
        },
        {
          id: "trapito_obelisco",
          sprite: "trapito_boss",
          x: 9,
          y: 11,
          dialogue: "trapito_obelisco_talk",
          name: "Jefe Trapito del Obelisco",
          badgeText: "🦺 Pelea Obelisco",
          badgeBg: "rgba(154, 52, 18, 0.94)",
          badgeBorder: "#fb923c",
          badgeColor: "#ffedd5"
        },
        {
          id: "mozo_frasco",
          sprite: "nacho",
          x: 3,
          y: 11,
          dialogue: "mozo_frasco_talk",
          name: "Mozo de Av. Corrientes",
          badgeText: "🍕 Pizza al Corte",
          badgeBorder: "#fb923c",
          badgeColor: "#ffedd5"
        }
      ]
    };

    // MAP 31: Buenos Aires — Palermo Soho & Bosques (S -> Obelisco)
    window.MapSystem.map31 = {
      width: 15,
      height: 15,
      name: "🌿 Palermo Soho & Bosques",
      grid: [
        [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
        [4, 1, 1, 3, 3, 1, 1, 0, 1, 1, 5, 5, 5, 1, 4],
        [4, 1, 3, 3, 3, 1, 0, 0, 0, 0, 5, 5, 5, 1, 4],
        [4, 1, 1, 1, 1, 0, 0, 6, 6, 0, 0, 0, 0, 0, 4],
        [4, 0, 0, 0, 0, 0, 0, 6, 6, 0, 0, 0, 0, 0, 4],
        [4, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 4],
        [4, 0, 0, 1, 1, 0, 0, 2, 2, 0, 0, 1, 1, 0, 4],
        [4, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 4],
        [4, 5, 5, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 4],
        [4, 5, 5, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 4],
        [4, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 1, 1, 4],
        [4, 0, 1, 1, 0, 0, 2, 2, 2, 0, 0, 0, 1, 1, 4],
        [4, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 4],
        [4, 1, 1, 0, 0, 0, 2, 2, 2, 0, 0, 0, 1, 1, 4],
        [4, 4, 4, 4, 4, 4, 2, 2, 2, 4, 4, 4, 4, 4, 4]
      ],
      npcs: [
        {
          id: "barista_palermo",
          sprite: "barista_palermo",
          x: 11,
          y: 4,
          dialogue: "barista_palermo_talk",
          name: "Barista de Empanada en Frasco",
          badgeText: "🥊 Pelea Palermo",
          badgeBg: "rgba(88, 28, 135, 0.92)",
          badgeBorder: "#c084fc",
          badgeColor: "#f3e8ff"
        },
        {
          id: "influencer_palermo",
          sprite: "musico_cba",
          x: 5,
          y: 9,
          dialogue: "influencer_palermo_talk",
          name: "Crypto-Bro de Palermo",
          badgeText: "📱 Gurú de Soho",
          badgeBorder: "#38bdf8",
          badgeColor: "#e0f2fe"
        }
      ]
    };

    // MAP 32: Buenos Aires — Caminito & La Boca (N -> Obelisco)
    window.MapSystem.map32 = {
      width: 15,
      height: 15,
      name: "🎨 Caminito & La Boca",
      grid: [
        [5, 5, 5, 5, 5, 5, 2, 2, 2, 5, 5, 5, 5, 5, 5],
        [5, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 5],
        [5, 5, 5, 0, 0, 0, 2, 2, 2, 0, 0, 0, 5, 5, 5],
        [5, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5],
        [5, 0, 0, 0, 6, 6, 6, 6, 6, 6, 6, 0, 0, 0, 5],
        [5, 0, 0, 0, 6, 0, 0, 0, 0, 0, 6, 0, 0, 0, 5],
        [5, 0, 0, 0, 6, 0, 6, 6, 6, 0, 6, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5],
        [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
        [3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 3, 3, 3, 3, 3],
        [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
        [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
        [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]
      ],
      npcs: [
        {
          id: "parrillero_caminito",
          sprite: "choripanero",
          x: 10,
          y: 8,
          dialogue: "parrillero_caminito_talk",
          name: "Parrillero de La Boca",
          badgeText: "🥩 Chori Curativo",
          badgeBorder: "#22c55e",
          badgeColor: "#dcfce7"
        },
        {
          id: "guapo_caminito",
          sprite: "guapo_caminito",
          x: 3,
          y: 8,
          dialogue: "guapo_caminito_talk",
          name: "El Guapo de Caminito",
          badgeText: "🥊 Pelea Caminito",
          badgeBg: "rgba(127, 29, 29, 0.94)",
          badgeBorder: "#f87171",
          badgeColor: "#fee2e2"
        },
        {
          id: "pibe_bombonera",
          sprite: "pibe_bombonera",
          x: 11,
          y: 4,
          dialogue: "pibe_bombonera_talk",
          name: "Pibe de La Bombonera",
          badgeText: "⚽ Penales Boca",
          badgeBg: "rgba(30, 58, 138, 0.94)",
          badgeBorder: "#facc15",
          badgeColor: "#fef08a"
        },
        {
          id: "tanguera_caminito",
          sprite: "tia_pocha",
          x: 7,
          y: 5,
          dialogue: "tanguera_caminito_talk",
          name: "Doña Tango",
          badgeText: "💃 Caminito",
          badgeBorder: "#f43f5e",
          badgeColor: "#ffe4e6"
        }
      ]
    };

    // MAP 33: Salón Blanco Presidencial (Ceremonia de Medalla Honorífica con Todos los Amigos y Chicas)
    const grid33 = Array.from({ length: 15 }, (_, r) =>
      Array.from({ length: 17 }, (_, c) => {
        if (r === 0 || r === 14 || c === 0 || c === 16) return 5;
        if (r === 1) return 5;
        if (r >= 2 && r <= 4 && c >= 6 && c <= 10) return 6;
        if (c >= 7 && c <= 9 && r >= 5 && r <= 13) return 1;
        return 0;
      })
    );
    window.MapSystem.map33 = {
      width: 17,
      height: 15,
      name: "🏛️ Salón Blanco Presidencial",
      grid: grid33,
      npcs: []
    };

    // MAP 34: Arena del Juicio del Cucú (24x18 — Gran Batalla Final Explosiva vs Caballero de la Armadura)
    const grid34 = Array.from({ length: 18 }, (_, r) =>
      Array.from({ length: 24 }, (_, c) => {
        if (r === 0 || r === 17 || c === 0 || c === 23) return 5;
        if (r >= 7 && r <= 10 && c >= 9 && c <= 14) return 6;
        if ((r === 3 || r === 14) && (c === 4 || c === 19)) return 6;
        if ((r === 8 || r === 9) && (c >= 2 && c <= 21)) return 2;
        if ((c === 11 || c === 12) && (r >= 2 && r <= 15)) return 2;
        return 0;
      })
    );
    window.MapSystem.map34 = {
      width: 24,
      height: 18,
      name: "⚔️ Arena del Juicio del Cucú",
      grid: grid34,
      npcs: []
    };
  }

  // =========================================================================
  // 2. EXPANSION SYSTEM CORE
  // =========================================================================

  const ExpansionSystem = {
    getRocketParts: function () {
      if (!Array.isArray(window.rocketParts)) window.rocketParts = [];
      return window.rocketParts;
    },

    hasRocketPart: function (partId) {
      return this.getRocketParts().includes(partId);
    },

    addRocketPart: function (partId, label) {
      const parts = this.getRocketParts();
      if (!parts.includes(partId)) {
        parts.push(partId);
        if (window.AudioEngine) window.AudioEngine.play("coin");
        if (window.triggerHaptic) window.triggerHaptic([25, 35, 50]);
        if (window.showNotification) {
          window.showNotification(`🚀 ¡Pieza del Prototipo obtenida (${parts.length}/3): ${label}!`);
        }
        if (window.syncGameHUD) window.syncGameHUD();
      }
    },

    hasWonFutsalCup: function () {
      return !!(
        window.hasWonFutsalCup ||
        window.isEmmyBeaten ||
        (window.emmyTournamentState && window.emmyTournamentState.phase === "champion")
      );
    },

    checkMileiRequirements: function () {
      const hasRocket = !!window.rocketUnlocked;
      const hasSportsMerit = this.hasWonFutsalCup();
      const isPublicOfficial = !!window.isMayorOfCarlosPaz;
      const missing = [];
      if (!hasRocket) missing.push("🚀 Terminar y despegar el Prototipo Aeroespacial con Elon en Córdoba");
      if (!hasSportsMerit) missing.push("⚽ Mérito Deportivo: Ganar la Copa de Futsal con Emmy");
      if (!isPublicOfficial) missing.push("🏛️ Funcionario Público: Ganar la Batalla Royale y ser Intendente de Carlos Paz");
      return {
        canMeetMilei: hasRocket && hasSportsMerit && isPublicOfficial,
        hasRocket,
        hasSportsMerit,
        isPublicOfficial,
        missing
      };
    },

    getTravelCost: function (baseCost = 25) {
      if (window.rocketUnlocked) return 0;
      if (window.isMayorOfCarlosPaz) return Math.max(1, Math.round(baseCost * 0.6));
      return baseCost;
    },

    claimMayorDailyTax: function () {
      if (!window.isMayorOfCarlosPaz) {
        if (window.showNotification) window.showNotification("❌ Todavía no sos Intendente, fantasmita.");
        return false;
      }
      const day = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
      if ((window.lastMayorTaxDay || 0) >= day) {
        if (window.showNotification) window.showNotification("🏛️ Ya pasaste la gorra municipal hoy. Bancá a mañana que si no te hacen paro.");
        return false;
      }
      window.lastMayorTaxDay = day;
      if (window.QuestSystem) window.QuestSystem.addOrtizas(30, false);
      if (window.AudioEngine) window.AudioEngine.play("register");
      if (window.triggerHaptic) window.triggerHaptic([20, 30, 40]);
      if (window.showNotification) window.showNotification("🏛️ ¡Caja Municipal cobrada! +30 Ortizas (sin factura, obvio) 💰");
      if (window.syncGameHUD) window.syncGameHUD();
      return true;
    },

    onDayOrPhaseChanged: function () {
      const day = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
      const phase = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentPhase : "mañana";
      const danyState = window.QuestSystem ? window.QuestSystem.danyQuestState : 0;

      // Unlock Dany's WhatsApp 2+ days after night photoshoot!
      if (danyState >= 4 && (window.danyPhotoshootDay || 0) > 0 && (window.danyOutOfTownState || 0) === 0 && day >= window.danyPhotoshootDay + 2) {
        window.danyOutOfTownState = 1;
        if (window.AudioEngine) window.AudioEngine.play("coin");
        if (window.triggerHaptic) window.triggerHaptic([25, 40, 25]);
        if (window.showNotification) {
          window.showNotification("💬 ¡Te escribió DANY por WhatsApp! Mirá el celu 🔥📱");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      }

      if ((window.danyOutOfTownState === 1 || window.danyOutOfTownState === 2) && !window.danyRomanceCompleted && phase === "mañana") {
        if (window.showNotification) {
          window.showNotification("☀️ Dany anda por Firenze y lo de Gian esperando ver qué onda el auto para Córdoba 🚗");
        }
      }
    },

    ensureMap21Npcs: function (mapObj) {
      if (!mapObj || !Array.isArray(mapObj.npcs)) return;
      if (!window.elonIntroSeen) {
        mapObj.name = "🚧 Ciudad Universitaria (Terreno Baldío)";
        mapObj.npcs = mapObj.npcs.filter(
          (n) => n.id !== "elon_sede" && n.id !== "cohete_plataforma" && n.id !== "becario_unc"
        );
        if (!mapObj.npcs.some((n) => n.id === "terreno_elon_obrero")) {
          mapObj.npcs.push({
            id: "terreno_elon_obrero",
            sprite: "becario_unc",
            x: 7,
            y: 6,
            dialogue: "terreno_elon_unbuilt",
            name: "Estudiante de Obra",
            badgeText: "🚧 Terreno en Venta",
            badgeBorder: "#f59e0b",
            badgeColor: "#fef3c7"
          });
        }
      } else {
        mapObj.name = "🚀 Sede Elon (Córdoba)";
        mapObj.npcs = mapObj.npcs.filter((n) => n.id !== "terreno_elon_obrero");
        if (!mapObj.npcs.some((n) => n.id === "elon_sede")) {
          mapObj.npcs.push({
            id: "elon_sede",
            sprite: "elon_musk",
            x: 6,
            y: 6,
            dialogue: "elon_sede_cba",
            name: "Elon Musk",
            badgeText: "🚀 Elon Musk",
            badgeBorder: "#38bdf8",
            badgeColor: "#e0f2fe"
          });
        }
        if (!mapObj.npcs.some((n) => n.id === "cohete_plataforma")) {
          mapObj.npcs.push({
            id: "cohete_plataforma",
            sprite: "cohete_cucu",
            x: 7,
            y: 4,
            dialogue: "cohete_plataforma_talk",
            name: "StarCucú X-1",
            badgeText: "🚀 StarCucú X-1",
            badgeBorder: "#facc15",
            badgeColor: "#fef9c3"
          });
        }
        if (!mapObj.npcs.some((n) => n.id === "becario_unc")) {
          mapObj.npcs.push({
            id: "becario_unc",
            sprite: "becario_unc",
            x: 11,
            y: 10,
            dialogue: "becario_unc_cba",
            name: "Becario Aeronáutico UNC",
            badgeText: "🎓 Becario UNC",
            badgeBorder: "#818cf8",
            badgeColor: "#e0e7ff"
          });
        }
        const rocketNpc = mapObj.npcs.find((n) => n.id === "cohete_plataforma");
        if (rocketNpc) {
          const count = this.getRocketParts().length;
          rocketNpc.badgeText = window.rocketUnlocked
            ? "🚀 Viaje GRATIS"
            : count >= 3
              ? "🚀 ¡LISTO DESPEGUE!"
              : `🚀 Prototipo ${count}/3`;
        }
      }
    },

    maybeSpawnDuendeMiguel: function (mapId, mapObj) {
      if (!mapObj || !Array.isArray(mapObj.npcs)) return;
      // Always purge legacy static NPC copy so Duende Miguel never clones or flickers
      mapObj.npcs = mapObj.npcs.filter((n) => n.id !== "duende_miguel_npc");

      const isCordobaMap = [22, 23, 24, 25].includes(mapId);
      const isCarlosPazOutdoor = [2, 3, 4, 5, 8].includes(mapId);
      if (!isCordobaMap && !isCarlosPazOutdoor) return;

      // Once Rami has set foot in Córdoba (or is currently exploring Córdoba), Miguel can ambush in BOTH Córdoba and Carlos Paz!
      const hasSteppedInCordoba = !!window.hasVisitedCordoba || isCordobaMap;
      if (!hasSteppedInCordoba) return;
      if (isCordobaMap && !window.cordobaUnlocked && (window.danyRoadTripStage || 0) < 1) return;

      // Roll ONLY ONCE per real map transition so repeated HUD/NPC syncs never clone or flicker Miguel!
      const enterNonce = window._mapEnterNonce || 0;
      if (window._miguelCheckedNonce === enterNonce) return;
      window._miguelCheckedNonce = enterNonce;

      // Do not spawn on top of active boss fights or dialogues
      if (window.CombatSystem && window.CombatSystem.miguelChaser) return;
      if (window.CombatSystem && window.CombatSystem.zombies && window.CombatSystem.zombies.some((z) => z.id === "paco_boss" || z.id === "abuela_dragon_boss")) return;
      if (window.DialogueEngine && window.DialogueEngine.active) return;

      const now = Date.now();
      const nextAllowed = window._miguelNextSpawnAt || 0;
      if (now < nextAllowed) return;

      // Appears SOMETIMES (~26% per eligible map transition, with 75s cooldown) and actively chases Rami!
      const chance = window._miguelEncounteredOnce ? 0.24 : 0.38;
      if (Math.random() > chance) return;

      const spotsByMap = {
        2: [{ x: 2, y: 12 }, { x: 12, y: 5 }],
        3: [{ x: 11, y: 8 }, { x: 3, y: 10 }],
        4: [{ x: 10, y: 9 }, { x: 3, y: 7 }],
        5: [{ x: 12, y: 4 }, { x: 2, y: 11 }],
        8: [{ x: 11, y: 9 }, { x: 3, y: 6 }],
        22: [{ x: 10, y: 7 }, { x: 3, y: 6 }],
        23: [{ x: 10, y: 10 }, { x: 2, y: 9 }],
        24: [{ x: 11, y: 7 }, { x: 4, y: 9 }],
        25: [{ x: 3, y: 10 }, { x: 11, y: 4 }]
      };
      const spots = spotsByMap[mapId] || [{ x: 7, y: 7 }];
      const pGx = window.Player ? window.Player.gridX : 7;
      const pGy = window.Player ? window.Player.gridY : 7;
      const farSpots = spots.filter((s) => Math.hypot(s.x - pGx, s.y - pGy) >= 4);
      const pool = farSpots.length > 0 ? farSpots : spots;
      const pick = pool[Math.floor(Math.random() * pool.length)];

      window._miguelNextSpawnAt = now + 75000;
      if (window.CombatSystem && typeof window.CombatSystem.spawnMiguelChaser === "function") {
        window.CombatSystem.spawnMiguelChaser(pick.x, pick.y);
      }
    },

    syncDynamicNpcsForMap: function (mapId, mapObj) {
      if (!mapObj || !Array.isArray(mapObj.npcs)) return;

      // 1. Parada a Córdoba at Nico's house (map13) & Gian's house (map14)
      if (mapId === 13 || mapId === 14) {
        const hasStop = mapObj.npcs.some((n) => n.id === "parada_cordoba");
        if (window.cordobaUnlocked) {
          const stopBadge = window.rocketUnlocked ? "🚀 Cohete GRATIS" : `🚌 Córdoba ($${this.getTravelCost(25)})`;
          if (!hasStop) {
            mapObj.npcs.push({
              id: "parada_cordoba",
              sprite: window.rocketUnlocked ? "cohete_cucu" : "parada_bus",
              x: mapId === 13 ? 11 : 3,
              y: 6,
              dialogue: "parada_cordoba",
              name: "Parada SpaceX a Córdoba",
              badgeText: stopBadge,
              badgeBg: "rgba(12, 74, 110, 0.94)",
              badgeBorder: "#38bdf8",
              badgeColor: "#e0f2fe"
            });
          } else {
            const stopNpc = mapObj.npcs.find((n) => n.id === "parada_cordoba");
            if (stopNpc) {
              stopNpc.badgeText = stopBadge;
              stopNpc.sprite = window.rocketUnlocked ? "cohete_cucu" : "parada_bus";
            }
          }
        } else if (hasStop) {
          mapObj.npcs = mapObj.npcs.filter((n) => n.id !== "parada_cordoba");
        }
      }

      // 2. Dany waiting at Gian's house (map14) in the MORNING when out-of-town trip is active
      if (mapId === 14) {
        const phase = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentPhase : "mañana";
        const danyState = window.QuestSystem ? window.QuestSystem.danyQuestState : 0;
        const shouldShowDany =
          danyState >= 4 &&
          !window.danyRomanceCompleted &&
          (window.danyOutOfTownState === 1 || window.danyOutOfTownState === 2 || (window.danyCarQuestState || 0) >= 1) &&
          phase === "mañana";
        const hasDany = mapObj.npcs.some((n) => n.id === "dany_trip_gian");
        if (shouldShowDany && !hasDany) {
          mapObj.npcs.push({
            id: "dany_trip_gian",
            sprite: "dany_striper",
            x: 5,
            y: 5,
            dialogue: "dany_viaje_manana",
            name: "Dany (Viaje a Córdoba 🚗)",
            badgeText: (window.danyCarQuestState || 0) >= 2 ? "🚗 ¡Vamos a Córdoba!" : "🚗 Dany (Kangoo rota)",
            badgeBg: "rgba(157, 23, 77, 0.94)",
            badgeBorder: "#f472b6",
            badgeColor: "#fdf2f8"
          });
        } else if (shouldShowDany && hasDany) {
          const d = mapObj.npcs.find((n) => n.id === "dany_trip_gian");
          if (d) d.badgeText = (window.danyCarQuestState || 0) >= 2 ? "🚗 ¡Vamos a Córdoba!" : "🚗 Dany (Kangoo rota)";
        } else if (!shouldShowDany && hasDany) {
          mapObj.npcs = mapObj.npcs.filter((n) => n.id !== "dany_trip_gian");
        }
      }

      // 3. Map 21: Unbuilt construction lot BEFORE Elon vs futuristic Sede Elon AFTER Elon!
      if (mapId === 21) {
        this.ensureMap21Npcs(mapObj);
      }

      // 4. Dany Road Trip Stage 1 in Buen Pastor (Map 23) — restore if player left mid-fight!
      if (mapId === 23) {
        const isProducerFighting = !!(
          window.CombatSystem &&
          Array.isArray(window.CombatSystem.zombies) &&
          window.CombatSystem.zombies.some((z) => (z.type === "productor_chanta" || z.type === "patovica_chanta") && z.hp > 0)
        );
        mapObj.npcs = mapObj.npcs.filter((n) => n.id !== "dany_cba_bp" && n.id !== "productor_fantasma");
        if (window.danyRoadTripStage === 1 && !window.danyRomanceCompleted && !isProducerFighting) {
          mapObj.npcs.push(
            {
              id: "dany_cba_bp",
              sprite: "dany_striper",
              x: 6,
              y: 7,
              dialogue: "dany_trip_bp",
              name: "Dany (Buen Pastor)",
              badgeText: "🔥 Dany te busca",
              badgeBg: "rgba(157, 23, 77, 0.94)",
              badgeBorder: "#f472b6",
              badgeColor: "#fdf2f8"
            },
            {
              id: "productor_fantasma",
              sprite: "nacho",
              x: 8,
              y: 7,
              dialogue: "dany_trip_bp",
              name: "Productor Humo VIP",
              badgeText: "🕶️ Productor Humo",
              badgeBorder: "#eab308",
              badgeColor: "#fef9c3"
            }
          );
        }
      }

      // 5. Dany Road Trip Stage 2 in Barrio Güemes (Map 25)
      if (mapId === 25) {
        mapObj.npcs = mapObj.npcs.filter((n) => n.id !== "dany_cba_guemes");
        if (window.danyRoadTripStage === 2 && !window.danyRomanceCompleted) {
          mapObj.npcs.push({
            id: "dany_cba_guemes",
            sprite: "dany_striper",
            x: 5,
            y: 7,
            dialogue: "dany_trip_guemes",
            name: "Dany (Bar Güemes)",
            badgeText: "🍷 Dany en terraza",
            badgeBg: "rgba(157, 23, 77, 0.94)",
            badgeBorder: "#f472b6",
            badgeColor: "#fdf2f8"
          });
        }
      }

      // 6. Duende Miguel random chaser spawns (Córdoba + Carlos Paz once Córdoba is visited)
      this.maybeSpawnDuendeMiguel(mapId, mapObj);

      // 7. Mago Esteban NPC at Cima del Cerro Uritorco (map27) — ALWAYS restore if player left mid-fight!
      if (mapId === 27) {
        const isEstebanFighting = !!(
          window.CombatSystem &&
          Array.isArray(window.CombatSystem.zombies) &&
          window.CombatSystem.zombies.some((z) => (z.id === "mago_esteban_boss" || z.type === "mago_esteban") && z.hp > 0)
        );
        let magoNpc = mapObj.npcs.find((n) => n.id === "mago_esteban_npc");
        if (!isEstebanFighting && !magoNpc) {
          magoNpc = {
            id: "mago_esteban_npc",
            sprite: "mago_esteban",
            x: 7,
            y: 3,
            dialogue: window.magoEstebanDefeated ? "mago_esteban_after" : "mago_esteban_intro",
            name: "El Mago Esteban",
            badgeText: window.magoEstebanDefeated ? "🧙‍♂️ Esteban (Domado)" : "🧙‍♂️ Mago Esteban"
          };
          mapObj.npcs.push(magoNpc);
        } else if (magoNpc) {
          magoNpc.dialogue = window.magoEstebanDefeated ? "mago_esteban_after" : "mago_esteban_intro";
          magoNpc.badgeText = window.magoEstebanDefeated ? "🧙‍♂️ Esteban (Domado)" : "🧙‍♂️ Mago Esteban";
        }
      }

      // 8. Comandante Fotocopia at Patio Olmos (map28) — ALWAYS restore if player left mid-fight!
      if (mapId === 28) {
        const isAsambleaFighting = !!(
          window.CombatSystem &&
          Array.isArray(window.CombatSystem.zombies) &&
          window.CombatSystem.zombies.some((z) => (z.type === "asamblea_militante" || z.type === "asamblea_boss") && z.hp > 0)
        );
        if (!isAsambleaFighting && !this.hasRocketPart("injector_cba")) {
          this.restoreAsambleaNpcsOnDefeat();
        }
        const cmdNpc = mapObj.npcs.find((n) => n.id === "comandante_fotocopia");
        if (cmdNpc) {
          cmdNpc.badgeText = this.hasRocketPart("injector_cba") ? "✅ Asamblea Cerrada" : "📢 Asamblea Eterna";
        }
      }

      // 9. Buenos Aires Street Fights (Maps 30, 31, 32) — Restore challenger NPCs if player left mid-fight!
      if (mapId === 30 || mapId === 31 || mapId === 32) {
        const baZone = mapId === 30 ? "obelisco" : mapId === 31 ? "palermo" : "caminito";
        const isBaFighting = !!(
          window.CombatSystem &&
          Array.isArray(window.CombatSystem.zombies) &&
          window.CombatSystem.zombies.some(
            (z) =>
              (z.type === "motochorro_ba" ||
                z.type === "trapito_boss" ||
                z.type === "hipster_palermo" ||
                z.type === "barista_boss" ||
                z.type === "compadrito_ba" ||
                z.type === "guapo_boss") &&
              z.hp > 0
          )
        );
        if (!isBaFighting) {
          this.restoreBaFightNpcs(baZone);
        }
      }

      // 10. Salón Blanco Presidencial (map33) — Populate ALL friends + top charmed girls cheering!
      if (mapId === 33) {
        this.populateSalonBlancoCrowd(mapObj);
      }
    },

    populateSalonBlancoCrowd: function (mapObj) {
      if (!mapObj) return;
      const crowd = [
        { id: "sb_milei", sprite: "milei", x: 8, y: 3, dialogue: "salon_blanco_milei", name: "Presidente Milei", badgeText: "🏅 Milei", badgeBg: "rgba(30,58,138,0.95)", badgeBorder: "#facc15", badgeColor: "#fef08a" },
        { id: "sb_abuela", sprite: "abuela", x: 5, y: 6, dialogue: "salon_blanco_guest", name: "Abuela", badgeText: "👏 Abuela" },
        { id: "sb_nico", sprite: "nico", x: 4, y: 8, dialogue: "salon_blanco_guest", name: "Nico", badgeText: "👏 Nico" },
        { id: "sb_gian", sprite: "gian", x: 5, y: 10, dialogue: "salon_blanco_guest", name: "Gian", badgeText: "👏 Gian" },
        { id: "sb_ian", sprite: "ian", x: 3, y: 7, dialogue: "salon_blanco_guest", name: "Ian", badgeText: "👏 Ian" },
        { id: "sb_paco", sprite: "paco", x: 3, y: 9, dialogue: "salon_blanco_guest", name: "Paco", badgeText: "👏 Paco" },
        { id: "sb_nacho", sprite: "nacho", x: 11, y: 6, dialogue: "salon_blanco_guest", name: "Nacho", badgeText: "👏 Nacho" },
        { id: "sb_emmy", sprite: "emmy", x: 12, y: 8, dialogue: "salon_blanco_guest", name: "Emmy", badgeText: "👏 Emmy" },
        { id: "sb_elon", sprite: "elon_musk", x: 11, y: 10, dialogue: "salon_blanco_guest", name: "Elon Musk", badgeText: "🚀 Elon" },
        { id: "sb_dany", sprite: "dany_striper", x: 10, y: 4, dialogue: "salon_blanco_guest", name: "Dany", badgeText: window.danyRomanceCompleted ? "💋 Dany" : "👏 Dany", badgeBg: "rgba(157,23,77,0.92)", badgeBorder: "#f472b6", badgeColor: "#fdf2f8" }
      ];

      // Add the girls Rami charmed best cheering in the crowd!
      const charmed =
        window.QuestSystem && Array.isArray(window.QuestSystem.charmedGirls)
          ? window.QuestSystem.charmedGirls
          : Array.isArray(window.charmedGirls)
          ? window.charmedGirls
          : [];
      const girlSpots = [
        { x: 14, y: 6 }, { x: 14, y: 9 }, { x: 2, y: 11 }, { x: 14, y: 12 }, { x: 6, y: 12 }, { x: 10, y: 12 }
      ];
      const girlNames = {
        vip_sol: "Sol",
        vip_mila: "Mila",
        vip_valen: "Valen",
        vip_cata: "Cata",
        vip_agustina: "Agus",
        vip_sofi_fit: "Sofi Fit",
        vip_lola_dj: "Lola DJ",
        vip_lola: "Lola",
        vip_cami_cafe: "Cami",
        vip_martu_vip: "Martu",
        vip_martu: "Martu",
        vip_juli_art: "Juli",
        vip_clara_wine: "Clara",
        chica_sofia: "Sofía",
        chica_camila: "Camila",
        vip_cba_agus: "Agus (Cba)",
        vip_cba_cami: "Cami (Cba)",
        vip_cba_rochi: "Rochi (Cba)",
        vip_ba_sofi: "Sofi (BA)"
      };
      const topGirls = charmed.length > 0 ? charmed.slice(0, girlSpots.length) : ["vip_valen", "vip_cba_agus"];
      topGirls.forEach((gid, idx) => {
        const spot = girlSpots[idx];
        if (!spot) return;
        const gLabel = girlNames[gid] || "Fan VIP";
        crowd.push({
          id: "sb_girl_" + idx,
          sprite: idx % 2 === 0 ? "chica_sexy" : "vip_lola_dj",
          x: spot.x,
          y: spot.y,
          dialogue: "salon_blanco_guest",
          name: gLabel,
          badgeText: `💕 ${gLabel}`,
          badgeBg: "rgba(157,23,77,0.9)",
          badgeBorder: "#f472b6",
          badgeColor: "#fdf2f8"
        });
      });

      mapObj.npcs = crowd;
    },

    checkElonArrival: function (fromMapId) {
      if (!window.nicoMissionCompleted || !window.gianMissionCompleted || window.elonIntroSeen) {
        return false;
      }
      window.elonIntroSeen = true;
      window.cordobaUnlocked = true;

      const mapObj = fromMapId === 13 ? window.MapSystem.map13 : window.MapSystem.map14;
      if (mapObj && Array.isArray(mapObj.npcs)) {
        mapObj.npcs = mapObj.npcs.filter((n) => n.id !== "elon_cinematic");
        const startX = fromMapId === 13 ? 13 : 1;
        const targetX = fromMapId === 13 ? 8 : 6;
        const elon = {
          id: "elon_cinematic",
          sprite: "elon_musk",
          x: startX,
          y: 6,
          dialogue: "elon_musk_interview",
          name: "Elon Musk",
          badgeText: "🚀 Elon Musk",
          isWalkingCinematic: true
        };
        mapObj.npcs.push(elon);
        if (window.Player) window.Player.isMoving = false;
        if (window.showNotification) {
          window.showNotification("🛸 ¡Un tipo sospechosamente millonario bajó de un Starlink y viene caminando hacia vos!");
        }

        const walkTimer = setInterval(() => {
          if (Math.abs(elon.x - targetX) > 0.25) {
            elon.x += Math.sign(targetX - elon.x) * 0.22;
          } else {
            elon.x = targetX;
            elon.isWalkingCinematic = false;
            clearInterval(walkTimer);
            if (window.DialogueEngine) {
              window.DialogueEngine.start("elon_musk_interview");
            }
          }
        }, 30);
      } else if (window.DialogueEngine) {
        window.DialogueEngine.start("elon_musk_interview");
      }
      return true;
    },

    travelToCordoba: function () {
      const cost = this.getTravelCost(25);
      if (cost > 0 && window.QuestSystem && (window.QuestSystem.ortizasCollected || 0) < cost) {
        if (window.showNotification) window.showNotification(`❌ Te faltan Ortizas para el bondi ($${cost}). Andá a laburar un toque.`);
        return false;
      }
      if (cost > 0 && window.QuestSystem) {
        window.QuestSystem.spendOrtizas(cost);
      }
      if (window.TransitionSystem) {
        window.TransitionSystem.trigger(21, 7, 11, () => {
          if (window.showNotification) {
            window.showNotification(
              cost === 0
                ? "🚀 ¡Aterrizaste GRATIS con el StarCucú X-1 en Córdoba!"
                : `🚌 ¡Llegaste a Córdoba Capital! (-${cost} Ortizas)`
            );
          }
          if (window.syncGameHUD) window.syncGameHUD();
        });
      }
      return true;
    },

    travelToCarlosPaz: function (targetMapId = 2, tx = 7, ty = 8) {
      const cost = this.getTravelCost(25);
      if (cost > 0 && window.QuestSystem && (window.QuestSystem.ortizasCollected || 0) < cost) {
        if (window.showNotification) window.showNotification(`❌ Necesitás ${cost} Ortizas para pegar la vuelta a Carlos Paz.`);
        return false;
      }
      if (cost > 0 && window.QuestSystem) {
        window.QuestSystem.spendOrtizas(cost);
      }
      if (window.TransitionSystem) {
        window.TransitionSystem.trigger(targetMapId, tx, ty, () => {
          if (window.showNotification) {
            window.showNotification(
              cost === 0 ? "🚀 ¡Aterrizaste GRATIS en Villa Carlos Paz!" : `🚌 ¡De vuelta en la Villa! (-${cost} Ortizas)`
            );
          }
          if (window.syncGameHUD) window.syncGameHUD();
        });
      }
      return true;
    },

    travelViaRocket: function (targetMapId, tx, ty, zoneLabel) {
      if (!window.rocketUnlocked) {
        if (window.showNotification) window.showNotification("🚀 ¡Primero terminá y despegá el Cohete con Elon en Córdoba!");
        return false;
      }
      if (window.DialogueEngine && window.DialogueEngine.active) {
        if (window.showNotification) window.showNotification("💬 Terminá la charla antes de llamar al Cohete.");
        return false;
      }
      if (
        window.finalBossActive ||
        (window.MapSystem && (window.MapSystem.currentMapId === 33 || window.MapSystem.currentMapId === 34))
      ) {
        if (window.showNotification) window.showNotification("⚔️ ¡No podés despegar en medio de la Ceremonia o la Batalla Final!");
        return false;
      }
      if (
        targetMapId === 16 &&
        window.QuestSystem &&
        (window.QuestSystem.ortizasCollected || 0) < 500 &&
        !window.QuestSystem.completed
      ) {
        if (window.showNotification) window.showNotification("🎧 ¡Necesitás 500 Ortizas o haber entrado a Zebra para aterrizar en la Fiesta Electro!");
        return false;
      }

      // Clamp and verify landing coordinates against target map bounds, solid tiles, and NPCs
      let safeX = Number.isFinite(tx) ? Math.floor(tx) : 7;
      let safeY = Number.isFinite(ty) ? Math.floor(ty) : 7;
      const targetMap = window.MapSystem ? window.MapSystem["map" + targetMapId] : null;
      if (targetMap && targetMap.grid && targetMap.width && targetMap.height) {
        safeX = Math.max(1, Math.min(targetMap.width - 2, safeX));
        safeY = Math.max(1, Math.min(targetMap.height - 2, safeY));
        const isInterior = targetMapId === 1 || targetMapId === 6 || targetMapId === 7 || targetMapId === 16 || targetMapId === 17;
        const isTileFree = (x, y) => {
          if (x < 0 || x >= targetMap.width || y < 0 || y >= targetMap.height || !targetMap.grid[y]) return false;
          const tile = targetMap.grid[y][x];
          if (isInterior) {
            if (tile === 1 || tile === 3 || tile === 4 || tile === 6 || tile === 7 || tile === 8) return false;
          } else {
            if (tile === 3 || tile === 4 || tile === 5) return false;
          }
          if (Array.isArray(targetMap.npcs) && targetMap.npcs.some((n) => n.x === x && n.y === y)) return false;
          return true;
        };
        if (!isTileFree(safeX, safeY)) {
          let found = false;
          for (let r = 1; r <= 4 && !found; r++) {
            for (let dy = -r; dy <= r && !found; dy++) {
              for (let dx = -r; dx <= r && !found; dx++) {
                if (isTileFree(safeX + dx, safeY + dy)) {
                  safeX += dx;
                  safeY += dy;
                  found = true;
                }
              }
            }
          }
        }
      }

      if (window.AudioEngine) window.AudioEngine.play("crash");
      if (window.triggerHaptic) window.triggerHaptic([30, 40, 60]);
      if (window.TransitionSystem) {
        window.TransitionSystem.trigger(targetMapId, safeX, safeY, () => {
          if (window.showNotification) {
            window.showNotification(`🚀 ¡Aterrizaje GRATIS en ${zoneLabel}!`);
          }
          if (window.syncGameHUD) window.syncGameHUD();
        });
      }
      return true;
    },

    startDanyCordobaRoadTrip: function () {
      window.danyRoadTripStage = 1;
      window.danyOutOfTownState = Math.max(2, window.danyOutOfTownState || 0);
      if (window.AudioEngine) window.AudioEngine.play("crash");
      if (window.TransitionSystem) {
        window.TransitionSystem.trigger(23, 5, 7, () => {
          if (window.showNotification) {
            const carLabel = window.danyCarModel || "la nave prestada";
            window.showNotification(`🚗🔥 ¡Llegaron a Córdoba Capital en ${carLabel}! Hablá con Dany frente al Buen Pastor.`);
          }
          if (window.syncGameHUD) window.syncGameHUD();
        });
      }
    },

    finishDanyCordobaRoadTripReturn: function () {
      window.danyRoadTripStage = 3;
      if (window.TimeAndSpawnSystem) {
        window.TimeAndSpawnSystem.currentPhase = "noche";
        window.TimeAndSpawnSystem.updateHUD();
      }
      if (window.TransitionSystem) {
        window.TransitionSystem.trigger(2, 3, 4, () => {
          setTimeout(() => {
            if (window.DialogueEngine) {
              window.DialogueEngine.start("dany_trip_return_kiss");
            }
          }, 260);
        });
      }
    },

    // --- SHADY PRODUCER BOSS FIGHT IN BUEN PASTOR (MAP 23) ---
    startProducerBoss: function () {
      if (!window.CombatSystem || !window.MapSystem) return;
      const map23 = window.MapSystem.map23;
      if (map23) {
        map23.npcs = map23.npcs.filter((n) => n.id !== "productor_fantasma");
      }
      window.CombatSystem.unlockCombat();
      window.CombatSystem.isCombatEnabled = true;
      window.CombatSystem.zombies = window.CombatSystem.zombies.filter(
        (z) => z.type !== "productor_chanta" && z.type !== "patovica_chanta"
      );
      window.CombatSystem.hazardZones = [];
      window.CombatSystem.spawnZombie(9, 7, "productor_chanta");
      window.CombatSystem.spawnZombie(10, 5, "patovica_chanta");
      window.CombatSystem.spawnZombie(3, 8, "enfermera_pick");
      window.CombatSystem.triggerScreenShake(14, 18);
      if (window.AudioEngine) window.AudioEngine.play("ambush");
      if (window.showNotification) {
        window.showNotification("🥊 ¡EL PRODUCTOR CHANTA Y SU PATOVICA SE PLANTARON! ¡Bajales los humos a los bifes!");
      }
      if (window.syncGameHUD) window.syncGameHUD();
    },

    onProducerEnemyKilled: function () {
      if (!window.CombatSystem) return;
      const remaining = window.CombatSystem.zombies.filter(
        (z) => (z.type === "productor_chanta" || z.type === "patovica_chanta") && z.hp > 0
      ).length;
      if (remaining > 0) return;

      window.danyRoadTripStage = 2;
      if (window.QuestSystem) window.QuestSystem.addOrtizas(45, false);
      const map23 = window.MapSystem && window.MapSystem.map23;
      if (map23 && Array.isArray(map23.npcs)) {
        map23.npcs = map23.npcs.filter((n) => n.id !== "dany_cba_bp" && n.id !== "productor_fantasma");
      }
      if (window.DialogueEngine) {
        window.DialogueEngine.start("dany_trip_bp_win");
      }
      if (window.syncGameHUD) window.syncGameHUD();
    },

    // --- MAGO ESTEBAN 2-PHASE EPIC BATTLE + HEALING PICKUPS + PEQUEÑOS HERMANOS ABAD ---
    startMagoEstebanBoss: function () {
      if (!window.CombatSystem || !window.MapSystem) return;
      const map27 = window.MapSystem.map27;
      if (map27) {
        map27.npcs = map27.npcs.filter((n) => n.id !== "mago_esteban_npc");
      }
      window.estebanPhase = 1;
      window.CombatSystem.unlockCombat();
      window.CombatSystem.isCombatEnabled = true;
      window.CombatSystem.hazardZones = [];
      window.CombatSystem.zombies = window.CombatSystem.zombies.filter((z) => z.id !== "mago_esteban_boss");
      window.CombatSystem.spawnZombie(7, 3, "mago_esteban");
      // Healing pickups around the summit!
      window.CombatSystem.spawnZombie(3, 7, "enfermera_pick");
      window.CombatSystem.spawnZombie(11, 7, "enfermera_pick");
      window.CombatSystem.triggerScreenShake(12, 16);
      if (window.showNotification) {
        window.showNotification("🧙‍♂️🎵 ¡FASE 1 — MAGO ESTEBAN! Hay botiquines en la cima si necesitás curarte 💊");
      }
      if (window.syncGameHUD) window.syncGameHUD();
    },

    onMagoEstebanPhase1Defeated: function () {
      window.estebanPhase = 2;
      if (window.CombatSystem) {
        window.CombatSystem.zombies = [];
        window.CombatSystem.hazardZones = [];
        window.CombatSystem.projectiles = [];
        window.CombatSystem.triggerScreenShake(18, 26);
      }
      if (window.AudioEngine) window.AudioEngine.play("ambush");
      if (window.DialogueEngine) {
        window.DialogueEngine.start("mago_esteban_phase2_intro");
      }
    },

    startMagoEstebanPhase2: function () {
      if (!window.TransitionSystem || !window.CombatSystem) return;
      window.TransitionSystem.trigger(29, 11, 14, () => {
        window.estebanPhase = 2;
        window.CombatSystem.unlockCombat();
        window.CombatSystem.isCombatEnabled = true;
        window.CombatSystem.zombies = [];
        window.CombatSystem.hazardZones = [];
        window.CombatSystem.projectiles = [];
        // Restore a bit of Rami's HP entering Phase 2 giant arena
        if (window.CombatSystem.hp < (window.CombatSystem.maxHp || 100) * 0.75) {
          window.CombatSystem.hp = Math.min(window.CombatSystem.maxHp || 100, window.CombatSystem.hp + 45);
          if (window.CombatSystem.updateHpBar) window.CombatSystem.updateHpBar();
        }
        window.CombatSystem.spawnZombie(11, 4, "mago_esteban_p2");
        // Initial squad of Pequeños Hermanos Abad!
        window.CombatSystem.spawnZombie(6, 5, "hermano_abad_mayor");
        window.CombatSystem.spawnZombie(16, 5, "hermana_abad");
        window.CombatSystem.spawnZombie(11, 7, "hermano_abad_menor");
        // Healing pickups placed across the bigger arena
        window.CombatSystem.spawnZombie(3, 13, "enfermera_pick");
        window.CombatSystem.spawnZombie(18, 13, "enfermera_pick");
        window.CombatSystem.spawnZombie(11, 9, "enfermera_pick");
        window.CombatSystem.triggerScreenShake(18, 24);
        if (window.AudioEngine) window.AudioEngine.play("ambush");
        if (window.showNotification) {
          window.showNotification("⚡🧙‍♂️ ¡FASE 2: ANFITEATRO GIGANTE! ¡Esteban invocó a los PEQUEÑOS HERMANOS ABAD! Usá los botiquines 💊");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      });
    },

    onMagoEstebanDefeated: function () {
      window.magoEstebanDefeated = true;
      window.estebanPhase = 0;
      if (window.CombatSystem) {
        window.CombatSystem.zombies = [];
        window.CombatSystem.hazardZones = [];
        window.CombatSystem.projectiles = [];
      }
      this.addRocketPart("gyro_esteban", "🔮 Giroscopio Cuántico de Cuarteto");
      if (window.QuestSystem) window.QuestSystem.addOrtizas(95, false);
      if (window.MapSystem && window.MapSystem.map27 && !window.MapSystem.map27.npcs.some((n) => n.id === "mago_esteban_npc")) {
        window.MapSystem.map27.npcs.push({
          id: "mago_esteban_npc",
          sprite: "mago_esteban",
          x: 7,
          y: 3,
          dialogue: "mago_esteban_after",
          name: "El Mago Esteban",
          badgeText: "🧙‍♂️ Domado"
        });
      }
      if (window.TransitionSystem && window.MapSystem && window.MapSystem.currentMapId === 29) {
        window.TransitionSystem.trigger(27, 7, 8, () => {
          if (window.DialogueEngine) window.DialogueEngine.start("mago_esteban_win");
        });
      } else if (window.DialogueEngine) {
        window.DialogueEngine.start("mago_esteban_win");
      }
    },

    // --- INTERACTIVE 3-WAVE LONG & HILARIOUS PATIO OLMOS BATTLE (ASAMBLEA ETERNA) ---
    restoreAsambleaNpcsOnDefeat: function () {
      window.asambleaBattleWave = 0;
      const map28 = window.MapSystem && window.MapSystem.map28;
      if (!map28 || this.hasRocketPart("injector_cba")) return;
      if (!map28.npcs.some((n) => n.id === "comandante_fotocopia")) {
        map28.npcs.push({
          id: "comandante_fotocopia",
          sprite: "asambleista",
          x: 7,
          y: 4,
          dialogue: "asamblea_comandante_intro",
          name: "Comandante Fotocopia",
          badgeText: "📢 Asamblea Eterna",
          badgeBg: "rgba(153, 27, 27, 0.94)",
          badgeBorder: "#f87171",
          badgeColor: "#fee2e2"
        });
      }
      if (!map28.npcs.some((n) => n.id === "asambleista_megafono")) {
        map28.npcs.push({
          id: "asambleista_megafono",
          sprite: "asambleista",
          x: 4,
          y: 8,
          dialogue: "asambleista_megafono_talk",
          name: "Vocal del Subcomité #14",
          badgeText: "📣 Moción de Orden",
          badgeBg: "rgba(127, 29, 29, 0.92)",
          badgeBorder: "#fca5a5",
          badgeColor: "#fef2f2"
        });
      }
    },

    startAsambleaBattle: function () {
      if (!window.CombatSystem || !window.MapSystem) return;
      const map28 = window.MapSystem.map28;
      if (map28) {
        map28.npcs = map28.npcs.filter(
          (n) => n.id !== "comandante_fotocopia" && n.id !== "asambleista_megafono"
        );
      }
      window.asambleaBattleWave = 1;
      window.CombatSystem.unlockCombat();
      window.CombatSystem.isCombatEnabled = true;
      window.CombatSystem.zombies = window.CombatSystem.zombies.filter(
        (z) => z.type !== "asamblea_militante" && z.type !== "asamblea_boss"
      );
      window.CombatSystem.hazardZones = [];
      window.CombatSystem.spawnZombie(3, 4, "asamblea_militante");
      window.CombatSystem.spawnZombie(11, 4, "asamblea_militante");
      window.CombatSystem.spawnZombie(5, 3, "asamblea_militante");
      window.CombatSystem.spawnZombie(9, 3, "asamblea_militante");
      window.CombatSystem.triggerScreenShake(12, 16);
      if (window.AudioEngine) window.AudioEngine.play("ambush");
      if (window.showNotification) {
        window.showNotification("📢 ¡OLEADA 1/3: SUBCOMITÉ DEL PAN RELLENO! Esquivá los volantes y los megáfonos!");
      }
      if (window.syncGameHUD) window.syncGameHUD();
    },

    onAsambleaEnemyKilled: function () {
      if (!window.CombatSystem) return;
      const remaining = window.CombatSystem.zombies.filter(
        (z) => (z.type === "asamblea_militante" || z.type === "asamblea_boss") && z.hp > 0
      ).length;
      if (remaining > 0) return;

      if (window.asambleaBattleWave === 1) {
        window.asambleaBattleWave = 2;
        window.CombatSystem.spawnZombie(2, 6, "asamblea_militante");
        window.CombatSystem.spawnZombie(12, 6, "asamblea_militante");
        window.CombatSystem.spawnZombie(5, 3, "asamblea_militante");
        window.CombatSystem.spawnZombie(9, 3, "asamblea_militante");
        window.CombatSystem.spawnZombie(7, 9, "enfermera_pick");
        window.CombatSystem.triggerScreenShake(14, 18);
        if (window.AudioEngine) window.AudioEngine.play("ambush");
        if (window.showNotification) {
          window.showNotification("🥁 ¡OLEADA 2/3: BATUCADA DE FOTOCOPIAS EN ACCIÓN! Agarrá el botiquín del medio si lo necesitás 💊");
        }
      } else if (window.asambleaBattleWave === 2) {
        window.asambleaBattleWave = 3;
        window.CombatSystem.spawnZombie(7, 3, "asamblea_boss");
        window.CombatSystem.spawnZombie(3, 6, "asamblea_militante");
        window.CombatSystem.spawnZombie(11, 6, "asamblea_militante");
        window.CombatSystem.spawnZombie(7, 5, "asamblea_militante");
        window.CombatSystem.spawnZombie(7, 10, "enfermera_pick");
        window.CombatSystem.triggerScreenShake(18, 22);
        if (window.AudioEngine) window.AudioEngine.play("ambush");
        if (window.showNotification) {
          window.showNotification("🔥 ¡OLEADA FINAL 3/3: COMANDANTE FOTOCOPIA CON BOMBO Y ESCUDO DE CUARTO INTERMEDIO!");
        }
      } else if (window.asambleaBattleWave === 3) {
        window.asambleaBattleWave = 0;
        window.CombatSystem.hazardZones = [];
        this.addRocketPart("injector_cba", "⚡ Inyector de Titanio FMA");
        if (window.QuestSystem) window.QuestSystem.addOrtizas(70, false);
        const map28 = window.MapSystem && window.MapSystem.map28;
        if (map28 && !map28.npcs.some((n) => n.id === "comandante_fotocopia")) {
          map28.npcs.push({
            id: "comandante_fotocopia",
            sprite: "asambleista",
            x: 7,
            y: 4,
            dialogue: "asamblea_after",
            name: "Comandante Fotocopia",
            badgeText: "✅ Asamblea Cerrada"
          });
        }
        if (window.DialogueEngine) {
          window.DialogueEngine.start("asamblea_victoria");
        }
      }
    },

    restoreBaFightNpcs: function (zone) {
      if (!window.MapSystem) return;
      if ((!zone || zone === "obelisco") && window.MapSystem.map30) {
        const m30 = window.MapSystem.map30;
        if (!m30.npcs.some((n) => n.id === "trapito_obelisco")) {
          m30.npcs.push({
            id: "trapito_obelisco",
            sprite: "trapito_boss",
            x: 9,
            y: 11,
            dialogue: "trapito_obelisco_talk",
            name: "Jefe Trapito del Obelisco",
            badgeText: window.baObeliscoFightWon ? "✅ Trapito Domado" : "🦺 Pelea Obelisco",
            badgeBg: "rgba(154, 52, 18, 0.94)",
            badgeBorder: "#fb923c",
            badgeColor: "#ffedd5"
          });
        }
      }
      if ((!zone || zone === "palermo") && window.MapSystem.map31) {
        const m31 = window.MapSystem.map31;
        if (!m31.npcs.some((n) => n.id === "barista_palermo")) {
          m31.npcs.push({
            id: "barista_palermo",
            sprite: "barista_palermo",
            x: 11,
            y: 4,
            dialogue: "barista_palermo_talk",
            name: "Barista de Empanada en Frasco",
            badgeText: window.baPalermoFightWon ? "✅ Barista Domado" : "🥊 Pelea Palermo",
            badgeBg: "rgba(88, 28, 135, 0.92)",
            badgeBorder: "#c084fc",
            badgeColor: "#f3e8ff"
          });
        }
      }
      if ((!zone || zone === "caminito") && window.MapSystem.map32) {
        const m32 = window.MapSystem.map32;
        if (!m32.npcs.some((n) => n.id === "guapo_caminito")) {
          m32.npcs.push({
            id: "guapo_caminito",
            sprite: "guapo_caminito",
            x: 3,
            y: 8,
            dialogue: "guapo_caminito_talk",
            name: "El Guapo de Caminito",
            badgeText: window.baCaminitoFightWon ? "✅ Guapo Domado" : "🥊 Pelea Caminito",
            badgeBg: "rgba(127, 29, 29, 0.94)",
            badgeBorder: "#f87171",
            badgeColor: "#fee2e2"
          });
        }
      }
    },

    startBaStreetFight: function (zone) {
      if (!window.CombatSystem || !window.MapSystem) return;
      window.activeBaFightZone = zone;
      window.CombatSystem.unlockCombat();
      window.CombatSystem.isCombatEnabled = true;
      window.CombatSystem.hazardZones = [];
      window.CombatSystem.zombies = [];

      if (zone === "obelisco") {
        if (window.MapSystem.map30) {
          window.MapSystem.map30.npcs = window.MapSystem.map30.npcs.filter((n) => n.id !== "trapito_obelisco");
        }
        window.CombatSystem.spawnZombie(11, 10, "trapito_boss");
        window.CombatSystem.spawnZombie(4, 5, "motochorro_ba");
        window.CombatSystem.spawnZombie(11, 7, "motochorro_ba");
        window.CombatSystem.spawnZombie(7, 4, "enfermera_pick");
        if (window.showNotification) window.showNotification("🦺 ¡PELEA EN EL OBELISCO! ¡Bajá al Jefe Trapito y su banda de motos!");
      } else if (zone === "palermo") {
        if (window.MapSystem.map31) {
          window.MapSystem.map31.npcs = window.MapSystem.map31.npcs.filter((n) => n.id !== "barista_palermo");
        }
        window.CombatSystem.spawnZombie(11, 4, "barista_boss");
        window.CombatSystem.spawnZombie(5, 4, "hipster_palermo");
        window.CombatSystem.spawnZombie(9, 8, "hipster_palermo");
        window.CombatSystem.spawnZombie(3, 7, "hipster_palermo");
        window.CombatSystem.spawnZombie(7, 10, "enfermera_pick");
        if (window.showNotification) window.showNotification("☕ ¡PELEA EN PALERMO SOHO! ¡Reventá al Barista de Frascos y sus Hipsters!");
      } else if (zone === "caminito") {
        if (window.MapSystem.map32) {
          window.MapSystem.map32.npcs = window.MapSystem.map32.npcs.filter((n) => n.id !== "guapo_caminito");
        }
        window.CombatSystem.spawnZombie(3, 8, "guapo_boss");
        window.CombatSystem.spawnZombie(10, 6, "compadrito_ba");
        window.CombatSystem.spawnZombie(7, 9, "compadrito_ba");
        window.CombatSystem.spawnZombie(7, 3, "enfermera_pick");
        if (window.showNotification) window.showNotification("🎩 ¡DUELO EN CAMINITO! ¡Bancate al Guapo de La Boca y sus Compadritos!");
      }
      window.CombatSystem.triggerScreenShake(12, 16);
      if (window.AudioEngine) window.AudioEngine.play("ambush");
      if (window.syncGameHUD) window.syncGameHUD();
    },

    onBaStreetEnemyKilled: function () {
      if (!window.CombatSystem) return;
      const baTypes = ["motochorro_ba", "trapito_boss", "hipster_palermo", "barista_boss", "compadrito_ba", "guapo_boss"];
      const remaining = window.CombatSystem.zombies.filter((z) => baTypes.includes(z.type) && z.hp > 0).length;
      if (remaining > 0) return;

      const zone = window.activeBaFightZone || "obelisco";
      window.activeBaFightZone = null;
      window.CombatSystem.hazardZones = [];

      let reward = 0;
      let label = "";
      if (zone === "obelisco") {
        if (!window.baObeliscoFightWon) {
          window.baObeliscoFightWon = true;
          reward = 35;
        }
        label = "🦺 ¡Domaste al Jefe Trapito del Obelisco!";
      } else if (zone === "palermo") {
        if (!window.baPalermoFightWon) {
          window.baPalermoFightWon = true;
          reward = 35;
        }
        label = "☕ ¡Desarmaste la mafia del Café en Frasco en Palermo Soho!";
      } else {
        if (!window.baCaminitoFightWon) {
          window.baCaminitoFightWon = true;
          reward = 40;
        }
        label = "🎩 ¡Ganaste el Duelo de Caminito en La Boca!";
      }

      if (reward > 0 && window.QuestSystem) {
        window.QuestSystem.addOrtizas(reward, false);
      }
      this.restoreBaFightNpcs(zone);
      if (window.AudioEngine) window.AudioEngine.play("register");
      if (window.showNotification) {
        window.showNotification(reward > 0 ? `${label} (+${reward} Ortizas 🏆)` : `${label} (Revancha ganada 🏆)`);
      }
      if (window.syncGameHUD) window.syncGameHUD();
    },

    // --- GRAND FINALE: SALÓN BLANCO -> FLYING CUCÚ -> ARMORED RAMI 3-STAGE FINAL BOSS -> DUAL ENDING ---
    enterSalonBlancoCeremony: function () {
      if (!window.TransitionSystem) return;
      window.TransitionSystem.trigger(33, 8, 9, () => {
        if (window.MapSystem && window.MapSystem.map33) {
          this.populateSalonBlancoCrowd(window.MapSystem.map33);
        }
        setTimeout(() => {
          if (window.DialogueEngine) {
            window.DialogueEngine.start("milei_ceremony_intro");
          }
        }, 320);
      });
    },

    startArmoredRamiFinalBattle: function () {
      if (!window.TransitionSystem || !window.CombatSystem) return;
      window.TransitionSystem.trigger(34, 12, 14, () => {
        window.finalBossStage = 1;
        window.finalBossActive = true;
        window.finalBossWeaponDropped = false;
        window.CombatSystem.unlockCombat();
        window.CombatSystem.isCombatEnabled = true;
        window.CombatSystem.zombies = [];
        window.CombatSystem.hazardZones = [];
        window.CombatSystem.projectiles = [];
        window.CombatSystem.hp = window.CombatSystem.maxHp || 100;
        if (window.CombatSystem.updateHpBar) window.CombatSystem.updateHpBar();

        window.CombatSystem.spawnZombie(12, 4, "caballero_armadura");
        window.CombatSystem.spawnZombie(5, 6, "sombra_rutina");
        window.CombatSystem.spawnZombie(18, 6, "centinela_sillon");
        window.CombatSystem.spawnZombie(12, 7, "cuervo_cucu");
        // Periodic medkits placed cleanly around the giant arena
        window.CombatSystem.spawnZombie(4, 13, "enfermera_pick");
        window.CombatSystem.spawnZombie(19, 13, "enfermera_pick");

        window.CombatSystem.triggerScreenShake(22, 30);
        if (window.AudioEngine) window.AudioEngine.play("ambush");
        if (window.showNotification) {
          window.showNotification("⚔️🔥 ¡BATALLA FINAL — ETAPA 1/3: EL CABALLERO DE LA ARMADURA! ¡Mantenete en movimiento y usá los botiquines!");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      });
    },

    onFinalBossDefeated: function () {
      window.finalBossActive = false;
      window.finalBossStage = 0;
      if (window.CombatSystem) {
        window.CombatSystem.zombies = [];
        window.CombatSystem.hazardZones = [];
        window.CombatSystem.projectiles = [];
        window.CombatSystem.triggerScreenShake(20, 28);
      }
      if (window.DialogueEngine) {
        window.DialogueEngine.start("armored_rami_unmask");
      }
    },

    finishGrandFinaleCelebration: function () {
      const hasDanyEnding = !!(window.danyRomanceCompleted || (window.danyOutOfTownState || 0) >= 3);
      if (window.CombatSystem && typeof window.CombatSystem.triggerFinalBlowFlash === "function") {
        window.CombatSystem.triggerFinalBlowFlash();
      }
      setTimeout(() => {
        if (!window.TransitionSystem) return;
        window.TransitionSystem.trigger(33, 8, 6, () => {
          if (window.MapSystem && window.MapSystem.map33) {
            this.populateSalonBlancoCrowd(window.MapSystem.map33);
          }
          setTimeout(() => {
            if (window.DialogueEngine) {
              window.DialogueEngine.start(hasDanyEnding ? "finale_ending_dany" : "finale_ending_girls");
            }
          }, 300);
        });
      }, 650);
    },

    startAbuelaDragonBoss: function () {
      if (!window.TransitionSystem || !window.CombatSystem) return;
      window.TransitionSystem.trigger(2, 7, 11, () => {
        window.CombatSystem.unlockCombat();
        window.CombatSystem.isCombatEnabled = true;
        window.CombatSystem.zombies = window.CombatSystem.zombies.filter((z) => z.id !== "abuela_dragon_boss");
        window.CombatSystem.hazardZones = [];
        window.CombatSystem.spawnZombie(7, 6, "abuela_dragon");
        window.CombatSystem.triggerScreenShake(18, 25);
        if (window.AudioEngine) window.AudioEngine.play("ambush");
        if (window.showNotification) {
          window.showNotification("🐉 ¡LA NONA SE CONVIRTIÓ EN DRAGÓN! ¡Esquivá las embestidas y pegale cuando quede agitada!");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      });
    },

    onAbuelaDragonDefeated: function () {
      window.grandmaDragonDefeated = true;
      this.addRocketPart("core_abuela", "🔥 Núcleo de Combustión Draconiano");
      if (window.QuestSystem) window.QuestSystem.addOrtizas(90, false);
      if (window.DialogueEngine) {
        window.DialogueEngine.start("abuela_dragon_win");
      }
    },

    // Rich custom pixel terrain renderer for Córdoba Capital (21-28) & Casa Rosada (26)
    drawExpansionTile: function (ctx, mapId, tileType, x, y, r, c) {
      if (mapId === 21) {
        // BEFORE Elon arrives: unbuilt dusty construction lot!
        if (!window.elonIntroSeen) {
          if (tileType === 5) {
            ctx.fillStyle = "#57534e";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#ca8a04";
            ctx.fillRect(x + 2, y + 12, TILE_SIZE - 4, 5);
            ctx.fillStyle = "#1c1917";
            ctx.fillRect(x + 6, y + 12, 6, 5);
            ctx.fillRect(x + 20, y + 12, 6, 5);
          } else if (tileType === 6) {
            ctx.fillStyle = (r + c) % 2 === 0 ? "#a8a29e" : "#9ca3af";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = "#d97706";
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          } else if (tileType === 4) {
            ctx.fillStyle = "#365314";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#4d7c0f";
            ctx.fillRect(x + 5, y + 5, TILE_SIZE - 10, TILE_SIZE - 12);
          } else if (tileType === 2) {
            ctx.fillStyle = "#44403c";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          } else if (tileType === 1) {
            ctx.fillStyle = "#4d7c0f";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          } else {
            ctx.fillStyle = (r + c) % 2 === 0 ? "#d6d3d1" : "#c7c3be";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          }
          return;
        }

        // AFTER Elon arrives: Futuristic Lab + Launchpad
        if (tileType === 5) {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(x + 6, y + 8, 8, 5);
          ctx.fillRect(x + 18, y + 8, 8, 5);
        } else if (tileType === 6) {
          ctx.fillStyle = "#334155";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          if ((r + c) % 2 === 0) {
            ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
            ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          }
        } else if (tileType === 4) {
          ctx.fillStyle = "#14532d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#16a34a";
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 10);
          ctx.fillStyle = "#78350f";
          ctx.fillRect(x + 13, y + 22, 6, 8);
        } else if (tileType === 2) {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#475569";
          ctx.fillRect(x + 14, y + 4, 4, 10);
        } else if (tileType === 1) {
          ctx.fillStyle = "#15803d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = "#cbd5e1";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "rgba(15,23,42,0.12)";
          ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      if (mapId === 22) {
        if (tileType === 3) {
          ctx.fillStyle = "#0284c7";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(x + 4, y + 10 + ((Date.now() / 350 + r) % 4), 14, 2);
        } else if (tileType === 6) {
          ctx.fillStyle = "#3b0764";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#c084fc";
          ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        } else if (tileType === 4) {
          ctx.fillStyle = "#14532d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, 18);
          ctx.fillStyle = "#78350f";
          ctx.fillRect(x + 13, y + 21, 6, 9);
        } else if (tileType === 2) {
          ctx.fillStyle = "#334155";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          // Visual mystic fog gate on northern edge while Uritorco is locked
          if (r === 0 && !window.uritorcoUnlocked) {
            ctx.fillStyle = "rgba(168, 85, 247, 0.45)";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          }
        } else if (tileType === 1) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#16a34a" : "#15803d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = "#d6d3d1";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      if (mapId === 23 || mapId === 24 || mapId === 25) {
        if (tileType === 3) {
          ctx.fillStyle = "#0369a1";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(x, y, 3, TILE_SIZE);
          ctx.fillRect(x + TILE_SIZE - 3, y, 3, TILE_SIZE);
          ctx.fillStyle = "#7dd3fc";
          ctx.fillRect(x + 8, y + 12, 12, 2);
        } else if (tileType === 5) {
          ctx.fillStyle = mapId === 25 ? "#7c2d12" : "#475569";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = mapId === 25 ? "#ea580c" : "#64748b";
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(x + 6, y + 7, 7, 7);
          ctx.fillRect(x + 18, y + 7, 7, 7);
        } else if (tileType === 6) {
          ctx.fillStyle = mapId === 23 ? "#0ea5e9" : "#eab308";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.fillRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
        } else if (tileType === 2) {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if ((r + c) % 3 === 0) {
            ctx.fillStyle = "#94a3b8";
            ctx.fillRect(x + 10, y + 14, 12, 2);
          }
        } else if (tileType === 1) {
          ctx.fillStyle = "#15803d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = mapId === 24 ? "#e7e5e4" : "#d4d4d8";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "rgba(0,0,0,0.08)";
          ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      if (mapId === 26) {
        if (tileType === 5) {
          ctx.fillStyle = "#be185d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#f472b6";
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = "#fdf2f8";
          ctx.fillRect(x + 10, y + 6, 12, 16);
        } else if (tileType === 1) {
          ctx.fillStyle = "#991b1b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(x, y, 2, TILE_SIZE);
          ctx.fillRect(x + TILE_SIZE - 2, y, 2, TILE_SIZE);
        } else if (tileType === 6) {
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(x, y, TILE_SIZE, 10);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x, y + 10, TILE_SIZE, 12);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(x + 12, y + 13, 8, 6);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(x, y + 22, TILE_SIZE, 10);
        } else if (tileType === 4) {
          ctx.fillStyle = "#166534";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, 18);
        } else if (tileType === 2) {
          ctx.fillStyle = "#334155";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = "#f1f5f9";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "rgba(15,23,42,0.08)";
          ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      if (mapId === 27) {
        if (tileType === 4) {
          ctx.fillStyle = "#1e1b4b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#312e81";
          ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 8);
          ctx.fillStyle = "#4c1d95";
          ctx.fillRect(x + 6, y + 6, 10, 6);
        } else if (tileType === 3) {
          ctx.fillStyle = "#4c1d95";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#a855f7";
          ctx.fillRect(x + 4, y + 8 + ((Date.now() / 320 + c) % 4), 16, 3);
        } else if (tileType === 6) {
          ctx.fillStyle = "#2e1065";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          if ((r + c) % 2 === 0) {
            ctx.fillStyle = "rgba(192, 132, 252, 0.22)";
            ctx.fillRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
          }
        } else if (tileType === 2) {
          ctx.fillStyle = "#475569";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#64748b";
          ctx.fillRect(x + 6, y + 10, 6, 4);
          ctx.fillRect(x + 18, y + 20, 6, 4);
        } else if (tileType === 1) {
          ctx.fillStyle = "#3f6212";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#65a30d";
          ctx.fillRect(x + 8, y + 12, 4, 4);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#334155" : "#3b475a";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      if (mapId === 28) {
        if (tileType === 5) {
          ctx.fillStyle = "#92400e";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#d97706";
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = "#fef3c7";
          ctx.fillRect(x + 6, y + 6, 8, 12);
          ctx.fillRect(x + 18, y + 6, 8, 12);
        } else if (tileType === 6) {
          ctx.fillStyle = "#991b1b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(x + 10, y + 14, 12, 4);
        } else if (tileType === 2) {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if ((r + c) % 2 === 0) {
            ctx.fillStyle = "#94a3b8";
            ctx.fillRect(x + 12, y + 14, 8, 2);
          }
        } else if (tileType === 1) {
          ctx.fillStyle = "#15803d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#e7e5e4" : "#d6d3d1";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "rgba(0,0,0,0.08)";
          ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      // MAP 29: Anfiteatro Gigante del Uritorco (Mago Esteban Phase 2)
      if (mapId === 29) {
        if (tileType === 4) {
          ctx.fillStyle = "#1e1b4b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#4338ca";
          ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 8);
        } else if (tileType === 3) {
          ctx.fillStyle = "#6d28d9";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else if (tileType === 6) {
          ctx.fillStyle = "#312e81";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#c084fc";
          ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        } else if (tileType === 1) {
          ctx.fillStyle = "#4c1d95";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#1f2937" : "#273449";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      // MAPS 30, 31, 32: Buenos Aires Expanded Districts
      if (mapId === 30 || mapId === 31 || mapId === 32) {
        if (tileType === 3) {
          ctx.fillStyle = "#0369a1";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(x + 4, y + 10 + ((Date.now() / 320 + c) % 4), 14, 2);
        } else if (tileType === 5) {
          if (mapId === 30 && r === 6 && c === 7) {
            // El Obelisco!
            ctx.fillStyle = "#e2e8f0";
            ctx.fillRect(x + 6, y, TILE_SIZE - 12, TILE_SIZE);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(x + 10, y + 2, TILE_SIZE - 20, TILE_SIZE - 4);
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(x + 12, y + 12, 8, 4);
          } else if (mapId === 32) {
            // Caminito colorful conventillos!
            const caminitoColors = ["#ef4444", "#eab308", "#2563eb", "#16a34a", "#f97316", "#ec4899"];
            ctx.fillStyle = caminitoColors[(r * 3 + c) % caminitoColors.length];
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "rgba(0,0,0,0.18)";
            ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 4);
            ctx.fillStyle = "#fef9c3";
            ctx.fillRect(x + 8, y + 10, 6, 10);
            ctx.fillRect(x + 18, y + 10, 6, 10);
          } else {
            ctx.fillStyle = mapId === 31 ? "#7c2d12" : "#334155";
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = mapId === 31 ? "#b45309" : "#475569";
            ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            ctx.fillStyle = "#fef08a";
            ctx.fillRect(x + 6, y + 7, 7, 7);
            ctx.fillRect(x + 18, y + 7, 7, 7);
          }
        } else if (tileType === 4) {
          ctx.fillStyle = "#14532d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, 18);
          ctx.fillStyle = "#78350f";
          ctx.fillRect(x + 13, y + 22, 6, 8);
        } else if (tileType === 6) {
          ctx.fillStyle = mapId === 32 ? "#1d4ed8" : "#0ea5e9";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(x + 4, y + 12, TILE_SIZE - 8, 8);
        } else if (tileType === 2) {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if ((r + c) % 2 === 0) {
            ctx.fillStyle = "#cbd5e1";
            ctx.fillRect(x + 14, y + 6, 4, 10);
          }
        } else if (tileType === 1) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#16a34a" : "#15803d";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#e2e8f0" : "#cbd5e1";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      // MAP 33: Salón Blanco Presidencial
      if (mapId === 33) {
        if (tileType === 5) {
          ctx.fillStyle = "#fef3c7";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#d97706";
          ctx.fillRect(x, y + TILE_SIZE - 4, TILE_SIZE, 4);
          ctx.fillStyle = "#fde68a";
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 10);
        } else if (tileType === 1) {
          ctx.fillStyle = "#991b1b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = "#facc15";
          if (c === 7) ctx.fillRect(x, y, 3, TILE_SIZE);
          if (c === 9) ctx.fillRect(x + TILE_SIZE - 3, y, 3, TILE_SIZE);
        } else if (tileType === 6) {
          ctx.fillStyle = "#1e3a8a";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#facc15";
          ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#f8fafc" : "#e2e8f0";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        }
        return;
      }

      // MAP 34: Arena del Juicio del Cucú (Gran Batalla Final — cambia tono por Etapa!)
      if (mapId === 34) {
        const st = window.finalBossStage || 1;
        if (tileType === 5) {
          ctx.fillStyle = st >= 3 ? "#450a0a" : "#0f172a";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = st >= 3 ? "#dc2626" : st === 2 ? "#7c3aed" : "#f59e0b";
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, 4);
        } else if (tileType === 6) {
          ctx.fillStyle = st >= 3 ? "#7f1d1d" : st === 2 ? "#4c1d95" : "#1e3a8a";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#facc15";
          ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        } else if (tileType === 2) {
          ctx.fillStyle = st >= 3 ? "#2a1215" : "#1e293b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = st >= 3 ? "rgba(248,113,113,0.28)" : "rgba(250,204,21,0.22)";
          ctx.fillRect(x + 12, y + 12, 8, 8);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? (st >= 3 ? "#1c1917" : "#111827") : (st >= 3 ? "#292524" : "#1f2937");
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        }
      }
    }
  };

  // =========================================================================
  // 3. REGISTER EXPANSION DIALOGUES (HUMOR, IRREVERENCIA & ZERO MANUAL VIBES!)
  // =========================================================================

  function registerExpansionDialogues() {
    if (!window.DialogueEngine) return;
    const DE = window.DialogueEngine;

    // --- 1. MAYOR CORONATION ---
    DE.dialogues["intendente_coronacion"] = [
      { speaker: "Pueblo de Carlos Paz", text: "🏛️ ¡¡BOMBA EN EL CUCÚ!! ¡Ramiro barrió a toda la Batalla Royale y lo dejó al Comisario mirando el techo!" },
      { speaker: "Concejo Serrano", text: "Por voto unánime de los pochocleros, los cuidacoches y el reloj Cucú, quedás ungido INTENDENTE DE FACTO DE CARLOS PAZ 👑." },
      { speaker: "Rami", text: "¿Intendente de facto? Hermoso. Primer decreto: bajarle el ego a Paco y que la milanesa venga con papas sin preguntar." },
      { speaker: "Concejo Serrano", text: "Tenés la caja municipal a disposición en Firenze (+75 Ortizas por día), 40% de rebaja en toda la ciudad, más aguante y el Toque de Queda en combate. ¡Y ahora figurás como Funcionario Público, ojo que eso te abre puertas en Buenos Aires!" }
    ];

    // --- 2. PACO REMATCH WIN ---
    DE.dialogues["paco_rematch_win"] = [
      { speaker: "Paco Bichordo", text: "😵 *Tose humo azul de caño libre* ¡Naaa culiau, sos un animal! Te tiré el Modo Turbo 110, la coraza y tres embestidas y me dejaste pedaleando en el aire." },
      { speaker: "Rami", text: "Paco, te la hago corta: yo calculo trayectorias supersónicas en la facu y vos todavía no sabés carburar una Zanella. A llorar al taller." },
      { speaker: "Paco Bichordo", text: "Jajaja qué hijo de mil... tomá la apuesta, hermano. Me vuelvo a escuchar cuarteto en la vereda antes de que me vuelvas a domar." }
    ];

    // --- 3. UNBUILT ELON LOT (BEFORE ELON ARRIVAL) ---
    DE.dialogues["terreno_elon_unbuilt"] = [
      { speaker: "Estudiante de Obra", text: "🚧 ¿Qué hacés perdido por acá, loco? Esto es un terreno baldío de Ciudad Universitaria lleno de yuyos y perros durmiendo." },
      { speaker: "Rami", text: "Raro... tiene olor a que algún millonario excéntrico va a caer a plantar un cohete acá en cualquier momento." },
      { speaker: "Estudiante de Obra", text: "Jajaja dejá el fernet temprano, hermano. Por ahora lo único que despega acá es un bidón cuando sopla viento sur." }
    ];

    // --- 4. DUENDE MIGUEL ENCOUNTER ---
    DE.dialogues["duende_miguel_encounter"] = [
      { speaker: "El Duende Miguel", text: "🧝‍♂️ ¡JAJAJA PERO MIRÁ QUÉ LINDO CARLOS PACEÑO CON LOS BOLSILLOS RELLENOS DE ORTIZAS!" },
      { speaker: "Rami", text: "¿Y vos quién sos, enano verde? Sacá esa mano de mi bolsillo antes de que te use de pelota de futsal." },
      { speaker: "El Duende Miguel", text: "¡Soy el DUENDE MIGUEL, terror de las billeteras cordobesas! ¡ATRAPAME SI PODÉS, FANTASMA! 💨💰" }
    ];

    // --- 5. DANY CAR QUEST (ZERO SPOILERS!) & 3-STOP CÓRDOBA ROMANCE ADVENTURE ---
    DE.dialogues["dany_car_quest_intro"] = [
      { speaker: "Dany", text: "Rami, menos mal que viniste... tengo un quilombo nivel dios. Me salió una producción zarpada en Córdoba Capital hoy, pero mi Kangoo volvió a soplar junta y parece una cafetera." },
      { speaker: "Rami", text: "Esa Kangoo ya pide eutanasia desde el 2018, Dany. ¿Y qué hacemos, nos vamos a dedo por la autopista?" },
      { speaker: "Dany", text: "Ni loca hago dedo con tacos. Vos conocés a media Carlos Paz y siempre te la rebuscás... fijate si alguno de tus conocidos de la Villa te presta un auto. Si conseguís ruedas, nos escapamos los dos a Córdoba 😉🔥" }
    ];
    DE.choices["dany_car_quest_intro"] = [
      { text: "A) 🚗 'Quedate tranquila, ya mismo salgo a manguear nave por la Villa.'", next: "dany_car_quest_accept" },
      { text: "B) 😏 'Solo si prometés poner buena música en la ruta y no manejar vos.'", next: "dany_car_quest_accept" }
    ];
    DE.results["dany_car_quest_accept"] = [
      { speaker: "Dany", text: "JAJAJA qué atrevido que estás últimamente, Ramiro... dale, rebuscatelas por Carlos Paz para conseguir un auto y venime a buscar acá que salimos volando 💋🚗" }
    ];

    DE.dialogues["dany_car_quest_waiting"] = [
      { speaker: "Dany", text: "¿Y las llaves, campeón? La Kangoo sigue echando humo blanco como si eligieran Papa. Alguno de tus conocidos de Carlos Paz seguro tiene algo con cuatro ruedas para prestarte." }
    ];

    DE.dialogues["dany_car_quest_ready"] = [
      { speaker: "Dany", text: "😍 ¡NO TE PUEDO CREER QUE CONSEGUISTE AUTO! Mirá esa facha de piloto que trajiste... ¿y Gian?" },
      { speaker: "Rami", text: "Gian está editando un TikTok con 48 capas de efectos, no se entera ni si cae un meteorito. ¿Subís o te vas a quedar mirando la parrilla?" },
      { speaker: "Dany", text: "Arrancá antes de que me arrepienta, caradura 🔥🚗 ¡Próxima parada: Buen Pastor en Córdoba!" }
    ];

    // Stop 1: Buen Pastor (Map 23) — Sleazy Producer BOSS FIGHT!
    DE.dialogues["dany_trip_bp"] = [
      { speaker: "Productor Humo VIP", text: "🕶️ *Se acomoda los anteojos truchos* A ver, Dany, te la hago cortita: mi agencia 'Baires Glamour' te ofrece hacer las 50 fotos... ¡todo por CANJE de dos fernets y visibilidad en historias!" },
      { speaker: "Dany", text: "😒 *Se cruza de brazos* ¿Vos me hiciste manejar desde Carlos Paz para ofrecerme canje de fernet, caradura?" },
      { speaker: "Productor Humo VIP", text: "Escuchame reina, acá en Nueva Córdoba todos mueren por salir en mi perfil. Y vos, pibe de la gorrita, ¿sos el chofer o el que sostiene el aro de luz?" }
    ];
    DE.choices["dany_trip_bp"] = [
      { text: "A) 🥊 'Soy el que te va a bajar los dientes en tres cuotas sin interés si no ponés el cachet arriba de la mesa ya mismo, chanta.'", next: "dany_trip_bp_fight" },
      { text: "B) 😎 'Tenés 140 seguidores y la mitad son bots turcos, maestro. Pagale a Dany o se pudre todo acá mismo.'", next: "dany_trip_bp_fight" }
    ];
    DE.results["dany_trip_bp_fight"] = [
      { speaker: "Productor Humo VIP", text: "😡 ¡¿ASÍ QUE TE HACÉS EL PICANTE, CORDOBÉS?! ¡¡PATOVICA, BÁJALE LOS HUMOS A ESTE FANTASMA QUE HOY NO COBRA NADIE!!" }
    ];
    DE.dialogues["dany_trip_bp_win"] = [
      { speaker: "Productor Humo VIP", text: "😵 *Tirado en la fuente con los anteojos partidos al medio* ¡Basta, basta! ¡Ahí está el sobre con la plata completa (+45 Ortizas) y me borro la cuenta de Instagram!" },
      { speaker: "Dany", text: "😂🔥 ¡¡JAJAJA RAMI, LO MANDASTE A DORMIR CON PATOVICA Y TODO!! Qué hombre por favor..." },
      { speaker: "Dany", text: "*Te agarra del brazo riéndose* Ya cobramos y nos sobra la tarde. Caminemos para Barrio Güemes (al Este), que me muero por un trago tranqui con vos 😉🍷" }
    ];

    // Stop 2: Barrio Güemes (Map 25) — Sunset drinks & natural rising tension
    DE.dialogues["dany_trip_guemes"] = [
      { speaker: "Dany", text: "🍷 *En la terraza de Güemes cayendo el sol* Qué loco, ¿no? Arrancamos con un libro rojo de física y ahora estamos tomando algo acá después de correr a un chanta." },
      { speaker: "Rami", text: "Y eso que todavía no te conté lo que hago cuando me recibo de Ingeniero Aeronáutico. Te aviso que mi vida tiene menos paz que un partido de Emmy." },
      { speaker: "Dany", text: "*Te mira fijo apoyando la mano cerca de la tuya* ¿Sabés qué es lo que más me gusta de vos, Rami? Que te hacés el loco sobrador con todo el mundo... pero conmigo sos re caballero y atento." }
    ];
    DE.choices["dany_trip_guemes"] = [
      { text: "A) 😏 'No te acostumbres, que con cualquiera no manejo un auto prestado por toda la autopista.'", next: "dany_trip_guemes_spark" },
      { text: "B) 🔥 'Es que vos hacés que valga la pena bajar la guardia, Dany. Y mirá que soy difícil.'", next: "dany_trip_guemes_spark" }
    ];
    DE.results["dany_trip_guemes_spark"] = [
      { speaker: "Dany", text: "*Sonríe mordiéndose el labio, bajando la mirada un segundo* ...Mirá que ya refrescó bastante, Ramiro." },
      { speaker: "Dany", text: "¿Me llevás de vuelta a Carlos Paz antes de que nos cierre la noche? En la ruta te sigo contando... 🚗🌙" }
    ];

    // Stop 3: Back in Carlos Paz at night — The Kiss
    DE.dialogues["dany_trip_return_kiss"] = [
      { speaker: "Narrador", text: "🌙 *Estacionan frente a Sanguchería Firenze bajo las luces tranquilas de Carlos Paz. El motor se apaga y queda ese silencio eléctrico...*" },
      { speaker: "Rami", text: "Llegamos sanos, enteros y el auto volvió sin un rayón. Decime si no soy el mejor copiloto y abogado penalista que tuviste." },
      { speaker: "Dany", text: "*Se ríe bajito sin bajarse todavía y se gira hacia vos* Sos un desastre hermoso, Rami. Me hiciste pasar el mejor día que tuve en años..." },
      { speaker: "Rami", text: "Eso significa que me aprobaste el parcial entonces." },
      { speaker: "Dany", text: "Con diez... *se acerca despacio, te agarra la cara con las dos manos y te da un beso largo, real y sin apuro bajo el farol de la cuadra* 💋✨" },
      { speaker: "Dany", text: "*Se separa apenas sonriendo* Tomá tu parte del cachet (+110 Ortizas), ingeniero. No te pierdas... que esto recién empieza 🔥😉" }
    ];

    // --- 6. ELON MUSK INTERVIEW ---
    DE.dialogues["elon_musk_interview"] = [
      { speaker: "Millonario Misterioso", text: "Incredible... *se saca los lentes oscuros* Estuve espiando desde mi satélite cómo le cerraste el orto al lazo PID de Nico y a las matrices de Gian." },
      { speaker: "Rami", text: "¿Pará un segundo... vos sos ELON MUSK? ¿Qué hacés en Villa Carlos Paz, hermano, te quedaste sin señal de Starlink en el Cucú?" },
      { speaker: "Elon Musk", text: "Haha! Busco cerebros reales, no vende-humos de LinkedIn. Contame quién sos, pibe." },
      { speaker: "Rami", text: "Me falta un suspiro para recibirme de Ingeniero Aeronáutico y mientras tanto doy clases particulares desde casa para bancar la parada." },
      { speaker: "Elon Musk", text: "Aeronautical Engineer AND hustling from home?! Sold! Estoy armando un cohete secreto en Ciudad Universitaria de Córdoba: el StarCucú X-1 🚀." },
      { speaker: "Elon Musk", text: "Te dejé paradas de bondi VIP afuera de lo de Nico y de Gian. Subite ahora que te muestro el laboratorio en Córdoba... y si me ayudás a terminarlo, ese cohete queda a tu nombre." }
    ];

    // --- 7. PARADAS CARLOS PAZ <-> CÓRDOBA ---
    DE.dialogues["parada_cordoba"] = [
      { speaker: "Parada SpaceX", text: "🚌 Bondi expreso directo a Córdoba Capital. ¿Nos tomamos el palo para la Docta?" }
    ];
    DE.choices["parada_cordoba"] = [
      { text: "A) 🚌/🚀 Mandale mecha a Córdoba Capital", next: "parada_cordoba_go" },
      { text: "B) Mejor me quedo dando vueltas por la Villa", next: "parada_cancel" }
    ];
    DE.results["parada_cordoba_go"] = [
      { speaker: "Chofer SpaceX", text: "¡Subí pibe que este bondi va más rápido que Paco con escape libre! 🚀" }
    ];
    DE.results["parada_cancel"] = [
      { speaker: "Parada SpaceX", text: "Tranqui, cuando pinte viaje acá estoy." }
    ];

    DE.dialogues["parada_carlos_paz"] = [
      { speaker: "Parada a Carlos Paz", text: "🚌 ¿Pegamos la vuelta para Villa Carlos Paz?" }
    ];
    DE.choices["parada_carlos_paz"] = [
      { text: "A) 🏔️ Sí, volvamos a Carlos Paz", next: "parada_cp_go" },
      { text: "B) Me quedo un toque más en Córdoba", next: "parada_cancel" }
    ];
    DE.results["parada_cp_go"] = [
      { speaker: "Chofer SpaceX", text: "¡Autopista Córdoba-Carlos Paz a fondo! 🏔️" }
    ];

    // --- 8. CÓRDOBA NPCs, URITORCO GATE QUEST & PROGRESSIVE LORE ---
    DE.dialogues["becario_unc_cba"] = [
      { speaker: "Becario UNC", text: "¡Qué hacés colega! Bienvenido a la facu. Acá sobrevivimos a bizcochos duros, café de máquina y el ego de Elon." },
      { speaker: "Becario UNC", text: "Si salís para el norte te comés el Parque Sarmiento, y para el este bajás a Nueva Córdoba, Güemes y todo el bardo del centro. Pateá un poco la ciudad que acá siempre hay algún personaje suelto." }
    ];

    DE.dialogues["choripanero_parque_talk"] = [
      { speaker: "Choripanero del Dante", text: "🌭 ¿Qué onda papu, sale un chori con chimi que levanta muertos? Ojo si vas para el norte que desde la sierra baja un ruido horrible a melódica desafinada... espanta hasta a los perros." }
    ];

    DE.dialogues["vecino_faro_talk"] = [
      { speaker: "Senderista del Faro", text: "😰 ¡Ni se te ocurra mandarte así nomás por el sendero del Norte! Hay una neblina violeta insoportable y un loco allá arriba tocando cuarteto en melódica a todo volumen." },
      { speaker: "Senderista del Faro", text: "Si querés cruzar esa barrera acústica sin que te exploten los tímpanos, charlá con el Músico del Buen Pastor... ese chabón conoce todas las mañas del loco del cerro." }
    ];

    DE.dialogues["musico_buen_pastor"] = [
      { speaker: "Músico del Buen Pastor", text: "🎸 ¿Venís por el chisme del supuesto 'Mago' del Uritorco? Jajaja ese fantasma es Esteban, antes tocaba la melódica acá en las escalinatas." },
      { speaker: "Músico del Buen Pastor", text: "Quería levantar princesas de Nueva Córdoba tirándoles solos de melódica, lo rebotaron TODAS y se fue indignado al cerro con una capa comprada en cuotas." }
    ];

    DE.dialogues["guemes_artesano"] = [
      { speaker: "Feriante de Güemes", text: "🏺 ¡Paseo de las Artes, rey! Acá se venden mates tallados, sahumerios y cero cosas gratis... ¿qué me mirás así? Acá no regalamos Ortizas, hermano, agarrá la pala 😂." },
      { speaker: "Feriante de Güemes", text: "Igual te tiro un dato de onda: al norte en Patio Olmos está cortado todo por una asamblea eterna con megáfonos que tienen un caño brillante re raro. Y el otro día vino un tal Esteban a comprarme una túnica violeta jurando venganza mística en el Uritorco." }
    ];

    DE.dialogues["hincha_kempes_talk"] = [
      { speaker: "Mirador Kempes", text: "🏟️ Mirá qué nave el Estadio Kempes, papá. Si alguna vez levantás la Copa de Futsal de Carlos Paz, ahí sí que te van a abrir la puerta hasta en Casa Rosada." }
    ];

    // --- 9. MAGO ESTEBAN (WILDLY FUNNY & UNPREDICTABLE!) ---
    DE.dialogues["mago_esteban_intro"] = [
      { speaker: "El Mago Esteban", text: "🎵 *Toca una nota espantosa en la melódica y tose* ¡ALTO AHÍ, MORTAL! ¡¿Cómo cruzaste mi Niebla del Desamor?!" },
      { speaker: "Rami", text: "Me compré un chori, me prestaron un diapasón y subí caminando. Che Esteban, dejá de hacerte el Voldemort de feria americana y dame el Giroscopio Cuántico que cayó acá." },
      { speaker: "El Mago Esteban", text: "¡¿VOLDEMORT DE FERIA AMERICANA?! ¡A MÍ ME REBOTARON SIETE PRINCESAS EN EL BUEN PASTOR PERO NADIE ME FALTA EL RESPETO EN MI PROPIO CERRO!" },
      { speaker: "El Mago Esteban", text: "*Se pisa la capa, casi se cae y se acomoda el sombrero* ¡Ejem... eso fue un amague táctico! ¡PREPARATE PARA PROBAR LA MELÓDICA CÓSMICA Y MIS EMPANADAS CON PASAS DE UVA! ⚡🔮🥟" }
    ];
    DE.choices["mago_esteban_intro"] = [
      { text: "A) ⚔️ '¿Empanadas con pasas?! Sos un criminal de guerra, Esteban. ¡Vení que te acomodo las ideas!'", next: "mago_esteban_fight_start" },
      { text: "B) 😂 'Pará que voy a buscar agua bendita para esa melódica y vuelvo'", next: "parada_cancel" }
    ];
    DE.results["mago_esteban_fight_start"] = [
      { speaker: "El Mago Esteban", text: "¡SOLO DE MELÓDICA EN SI BEMOL MAYOR! ¡BAILÁ CUARTETO O MORÍ, CARLOS PACEÑO! 🎵🪩⚡" }
    ];
    DE.dialogues["mago_esteban_phase2_intro"] = [
      { speaker: "El Mago Esteban", text: "😤 *Se levanta sacudiéndose la capa violeta* ¡¡JA!! ¿Te pensaste que esto terminaba acá, pibe de la gorrita?!" },
      { speaker: "El Mago Esteban", text: "¡Me cansé de pelear apretado en esta piedrita! ¡Te teletransporto a mi ANFITEATRO GIGANTE del Uritorco... y esta vez NO ESTOY SOLO!" },
      { speaker: "El Mago Esteban", text: "🧙‍♂️🧙‍♂️👧👦 ¡¡VENGAN TODOS, PEQUEÑOS HERMANOS ABAD!! ¡Mis hermanos mayores, mis hermanas y los más chiquitos! ¡Atáquenlo por todos lados!" },
      { speaker: "Rami", text: "😂 ¿Trajiste a todo el grupo de WhatsApp familiar porque solo no te daba? ¡Traé a los primos también que hay para todos!" }
    ];
    DE.dialogues["mago_esteban_win"] = [
      { speaker: "El Mago Esteban", text: "😵 *Tirado en el piso con la capa hecha un nudo y todos los Hermanos Abad mareados* ¡AY MI CIÁTICO! ¡Nos barriste a toda la familia!" },
      { speaker: "Rami", text: "Esteban, tirá esa melódica al dique, comprate un desodorante y dejá de comer empanadas con pasas. Y largá el Giroscopio." },
      { speaker: "El Mago Esteban", text: "Tomá el 🔮 Giroscopio Cuántico y estas 95 Ortizas... capaz tenés razón y me paso al bajo eléctrico. ¡Chau, abusador!" }
    ];
    DE.dialogues["mago_esteban_after"] = [
      { speaker: "El Mago Esteban", text: "🧙‍♂️ Ya me anoté en clases de guitarra y doné la melódica. Los Hermanos Abad todavía te tienen pesadillas." }
    ];

    // --- 10. PATIO OLMOS & ASAMBLEA ETERNA (INTERACTIVE 3-WAVE LONG ARENA COMBAT!) ---
    DE.dialogues["asambleista_megafono_talk"] = [
      { speaker: "Vocal del Subcomité #14", text: "📣 ¡COMPAÑERE! ¡Llevamos 14 horas votando a mano alzada si el aire acondicionado de Patio Olmos es un símbolo patriarcal!" },
      { speaker: "Rami", text: "Me acaban de morir tres neuronas escuchándote. ¿Dónde está el jefe de este circo?" },
      { speaker: "Vocal del Subcomité #14", text: "¡Acá no hay jefes, solo la Comandante Fotocopia ahí en el centro, que expropió un fierro brillante espacial para atarlo al bombo!" }
    ];

    DE.dialogues["asamblea_comandante_intro"] = [
      { speaker: "Comandante Fotocopia", text: "📢 ¡ALTO AHÍ, AGENTE DEL IMPERIALISMO AERONÁUTICO! ¡Esta explanada de Patio Olmos está en Asamblea Permanente hasta que la gravedad pida disculpas!" },
      { speaker: "Rami", text: "Che, todo divino con los carteles hechos con fibrón seco, pero ese caño brillante atado a tu megáfono es mi ⚡ Inyector de Titanio. ¿Me lo das por las buenas o llamo a que te cobren el alquiler de las fotocopias?" },
      { speaker: "Comandante Fotocopia", text: "😱 ¡¿CÓMO OSÁS INVOCAR LA PROPIEDAD PRIVADA EN PLENA MOCIÓN DE ORDEN?! ¡COMPAÑERES, DECLARO AL PIBE DE LA GORRITA ENEMIGO DEL QUÓRUM! ¡ACTIVEN LAS 3 OLEADAS DE MEGÁFONOS Y PAN RELLENO!" }
    ];
    DE.choices["asamblea_comandante_intro"] = [
      { text: "A) 💥 '¿Quórum? Te voy a dejar sin quórum, sin bombo y sin pan relleno. ¡Vengan de a veinte!' (PELEA 3 OLEADAS)", next: "asamblea_battle_go" },
      { text: "B) 🏃 'Uh mirá, me acordé que dejé el agua del mate hirviendo' (Salir por ahora)", next: "parada_cancel" }
    ];
    DE.results["asamblea_battle_go"] = [
      { speaker: "Comandante Fotocopia", text: "📢 ¡¡A LA CARGA, SUBCOMITÉS 1 AL 14!! ¡¡DESCONSTRUYAN SU BARRA DE VIDA!! 📄🥁" }
    ];

    DE.dialogues["asamblea_victoria"] = [
      { speaker: "Comandante Fotocopia", text: "😵 *Sentada en una pila de fotocopias arrugadas* ¡IMPUGNO ESTA PALIZA POR FALTA DE PERSPECTIVA DE CUARTO INTERMEDIO! ¡Me dejaste el megáfono haciendo acople!" },
      { speaker: "Rami", text: "Listo, voté por unanimidad conmigo mismo y gané 100 a 0. Me llevo el ⚡ Inyector de Titanio y 80 Ortizas de la caja chica para pagar el daño psicológico." },
      { speaker: "Comandante Fotocopia", text: "😭 ¡Llevátelo todo, tirano aerodinámico! ¡Vamos a armar una subcomisión para llorar en paz!" }
    ];

    DE.dialogues["asamblea_after"] = [
      { speaker: "Comandante Fotocopia", text: "📢 Ya pasamos a cuarto intermedio indefinido hasta el 2029. Dejanos en paz con nuestras fotocopias, fascista de la física." }
    ];

    // --- 11. FAMILY SECRET CHAIN: TÍA POCHA -> DON HÉCTOR ---
    DE.dialogues["tia_pocha_cba"] = [
      { speaker: "Tía Pocha", text: "¡Ramiro! Mirá la facha que pegaste, nene. Cada vez que te veo hablar de cohetes me acuerdo del invierno del 84, cuando tu abuelo laburaba en un galpón re secreto de la Fábrica Militar de Aviones..." },
      { speaker: "Rami", text: "¿Pará, el abuelo andaba en cosas turbias de ingeniería? Decime que se robó una pieza aeroespacial porque me salvás la vida." },
      { speaker: "Tía Pocha", text: "¡Shhh bajá la voz! Una noche cayó blanco del susto con una cápsula metálica hirviendo, se encerró con tu Abuela y nunca más hablaron del tema. Desde ese día tu Nona nunca más tuvo frío en la cintura. Andá al Norte a La Cañada y preguntale a Don Héctor, que laburaba codo a codo con él." }
    ];

    DE.dialogues["don_hector_fma"] = [
      { speaker: "Don Héctor (Ex-FMA)", text: "👴 ¿El nieto de mi compadre del Proyecto FMA-84? Sentate pibe que te voy a tirar la posta más bizarra de tu árbol genealógico..." },
      { speaker: "Rami", text: "Tía Pocha me mandó para acá. Necesito ese núcleo térmico del 84 para un cohete. ¿Dónde lo encanutó el abuelo?" },
      { speaker: "Don Héctor (Ex-FMA)", text: "*Se aguanta la risa* Cuando vinieron a buscar la cápsula, tu abuelo la escondió debajo del almohadón del sillón. Esa noche tu Abuela pensó que era una bolsa de agua caliente, se sentó arriba con bronca... ¡y la cápsula se le fusionó directo en el TRASERO! 😳" },
      { speaker: "Rami", text: "😳 ¡¿ME ESTÁS JODIENDO?! ¡¿TENGO QUE IR A SACARLE UNA PIEZA AEROESPACIAL DEL CULO A MI ABUELA?!" },
      { speaker: "Don Héctor (Ex-FMA)", text: "JAJAJA sí pibe, y te aviso que desde el 84 tiene un carácter explosivo. Volvé a Carlos Paz y plantate de frente... pero ojo que cuando la Nona se calienta en serio pasan cosas raras." }
    ];

    // --- 12. ABUELA CONFRONTATION ---
    DE.dialogues["abuela_confrontacion_dragon"] = [
      { speaker: "Rami", text: "😤 ¡Basta Abuela! Hablé con la Tía Pocha y con Don Héctor... ¡Sé perfectamente que tenés el núcleo térmico del 84 metido en el trasero!" },
      { speaker: "Rami", text: "Toda la vida me mandaste a barrer y me escondiste cosas: ¡hoy me planto y me llevo esa pieza para despegar un cohete!" },
      { speaker: "Abuela", text: "😡 *Sus ojos prenden fuego vivo y tiembla el techo* ¡MOCOSO ATREVIDO! ¡¿CÓMO TE ATREVÉS A FALTARLE EL RESPETO A LA NONA?!" },
      { speaker: "Abuela", text: "🐉 *¡CRACK! ¡LA ABUELA SE TRANSFORMA EN UN DRAGÓN GIGANTE!* ¡¡ROOOOAAARRR!! ¡SALÍ AL PATIO QUE TE VOY A ENSEÑAR MODALES A FUEGO VIVO! 🔥🔥🔥" }
    ];
    DE.dialogues["abuela_dragon_win"] = [
      { speaker: "Abuela", text: "😮‍💨 *Vuelve a su forma humana agitada* ...Ay, Ramiro... qué grande y zarpado estás, mijo." },
      { speaker: "Abuela", text: "Tomá el 🔥 Núcleo de Combustión del 84 y 140 Ortizas que tenía abajo del colchón. Igual de paso me curaste la lumbalgia." },
      { speaker: "Rami", text: "Te quiero Nona, pero la próxima avisá antes de escupir fuego que me chamuscaste la gorra. ¡Me voy a despegar ese cohete! 🚀" }
    ];

    // --- 13. ROCKET LAUNCH & MILEI ---
    DE.dialogues["star_cucu_launch"] = [
      { speaker: "Elon Musk", text: "🚀 ¡NO WAY, RAMIRO! ¡Conseguiste las 3 piezas! ¡El StarCucú X-1 está listo para romper la atmósfera!" },
      { speaker: "Narrador", text: "🔥 3... 2... 1... ¡¡IGNICIÓN!! *El cohete despega dejando temblando todo Ciudad Universitaria* 🚀🇦🇷" },
      { speaker: "Elon Musk", text: "¡HISTÓRICO! Ahora el StarCucú X-1 es tuyo: podés volar GRATIS a cualquier lugar desde el Mapa de tu celular." },
      { speaker: "Elon Musk", text: "Y agarrate: el Presidente Javier Milei vio el despegue y me mandó un mensaje pidiendo conocerte en Casa Rosada. ¡Hablame cuando quieras volar a Buenos Aires!" }
    ];

    DE.dialogues["elon_rosada_talk"] = [
      { speaker: "Elon Musk", text: "🚀 ¡Llegamos a Casa Rosada! Si caminás al Oeste salís directo al Obelisco, Palermo y Caminito. ¡Y cuando estés listo, entrá con Milei!" }
    ];

    // --- 14. BUENOS AIRES EXPANDED ZONE NPCs (MINIGAMES & STREET FIGHTS) ---
    DE.dialogues["taxista_porteno_talk"] = [
      {
        speaker: "Tachero de Corrientes",
        text: "🚕 ¿De Carlos Paz sos, pibe? Mirá la 9 de Julio: 16 carriles de pura locura porteña. ¿Te animás a cruzarla esquivando taxis, el 60 y piquetes por 30 Ortizas?",
        choices: [
          { label: "🚕 ¡De una! Jugar Cruce de la 9 de Julio (+30 Ortizas)", next: "ba_start_crossing_game" },
          { label: "🗺️ Solo paseando, maestro", next: "ba_pass_chat" }
        ]
      }
    ];
    DE.dialogues["ba_start_crossing_game"] = [
      { speaker: "Tachero de Corrientes", text: "🚕 ¡Agarrate las zapatillas, cordobés! ¡Ahí se corta el semáforo!" }
    ];
    DE.dialogues["ba_pass_chat"] = [
      { speaker: "Tachero de Corrientes", text: "🚕 Cuando quieras probar reflejos porteños, chiflame nomás. Al Norte tenés Palermo y al Sur Caminito." }
    ];

    DE.dialogues["trapito_obelisco_talk"] = [
      {
        speaker: "Jefe Trapito del Obelisco",
        text: "🦺 ¡EH AMIGO! ¿Me estacionaste el cohete en doble fila frente al Obelisco? Son 40 lucas por adelantado o llamo a los pibes de las motos.",
        choices: [
          { label: "🥊 ¡No te pago un peso, vení de a uno! (Pelea Obelisco · +35 Ortizas)", next: "ba_fight_obelisco_start" },
          { label: "🙄 Paso de largo, ni me gasto", next: "ba_trapito_pass" }
        ]
      }
    ];
    DE.dialogues["ba_fight_obelisco_start"] = [
      { speaker: "Rami", text: "😂 ¿40 lucas por cuidar un cohete de Elon Musk? ¡Preparate que hoy cobrás bifes en el medio de la 9 de Julio!" }
    ];
    DE.dialogues["ba_trapito_pass"] = [
      { speaker: "Jefe Trapito del Obelisco", text: "🦺 Más te vale que el cohete no toque el cordón amarillo, pibe..." }
    ];

    DE.dialogues["mozo_frasco_talk"] = [
      { speaker: "Mozo de Av. Corrientes", text: "🍕 ¡Dos de muzza de parado y fainá, campeón! Acá la pizza se come mirando el Obelisco, nada de tenedor y cuchillo como los chetos del norte." }
    ];

    DE.dialogues["barista_palermo_talk"] = [
      {
        speaker: "Barista de Palermo",
        text: "☕ Hola rey, hoy tenemos Flat White de leche de almendra activada con cuarzo y empanada en frasco a $18.500. Si te reís de mi bigote te caen mis hipsters.",
        choices: [
          { label: "🥊 ¡Basta de empanadas en frasco! (Pelea Palermo · +35 Ortizas)", next: "ba_fight_palermo_start" },
          { label: "😂 Cerrame la puerta que entra humo", next: "ba_barista_pass" }
        ]
      }
    ];
    DE.dialogues["ba_fight_palermo_start"] = [
      { speaker: "Rami", text: "🔥 ¡En Carlos Paz servimos las empanadas en plato, fantasma! ¡A ver si tus hipsters aguantan un sifonazo!" }
    ];
    DE.dialogues["ba_barista_pass"] = [
      { speaker: "Rami", text: "Por esa plata en Carlos Paz compro dos docenas de empanadas, un fernet de litro y me sobra para el bondi." }
    ];

    DE.dialogues["influencer_palermo_talk"] = [
      { speaker: "Crypto-Bro de Palermo", text: "📱 Bro, escuchame: tengo un curso masivo de mindset cuántico para facturar en dólares desde una cafetería de Palermo..." },
      { speaker: "Rami", text: "Maestro, yo literalmente diseñé un cohete con Elon Musk y soy Intendente de facto. Vos tenés 12 cuotas sin pagar en el monotributo. Andá a laburar." },
      { speaker: "Crypto-Bro de Palermo", text: "😳 ¡E-eh pará bro, no me quemes en el vivo! Tomá 25 Ortizas por la consultoría aeronáutica y seguimos amigos!" }
    ];

    DE.dialogues["parrillero_caminito_talk"] = [
      { speaker: "Parrillero de La Boca", text: "🥩 ¡Pasá cordobés! Acá en Caminito te tiro un vacío al pan con chimichurri que te deja la vida al 100% gratis. ¡Mandale mecha!" }
    ];

    DE.dialogues["guapo_caminito_talk"] = [
      {
        speaker: "El Guapo de Caminito",
        text: "🎩 Parate ahí, forastero de las sierras. Nadie camina por Caminito haciéndose el campeón sin aguantar un mano a mano contra la barra del tango.",
        choices: [
          { label: "🥊 ¡Acepto el duelo en Caminito! (Pelea · +40 Ortizas)", next: "ba_fight_caminito_start" },
          { label: "💃 Tranqui maestro, solo vengo por el chori", next: "ba_guapo_pass" }
        ]
      }
    ];
    DE.dialogues["ba_fight_caminito_start"] = [
      { speaker: "Rami", text: "🔥 ¡Bailá todo el tango que quieras, pero agarrate que te dejo mirando el Riachuelo!" }
    ];
    DE.dialogues["ba_guapo_pass"] = [
      { speaker: "El Guapo de Caminito", text: "🎩 Cuando tengas ganas de medir guantes en La Boca, acá te espero." }
    ];

    DE.dialogues["pibe_bombonera_talk"] = [
      {
        speaker: "Pibe de La Bombonera",
        text: "💙💛 ¡Ehhh papaaa! Me contaron que la rompiste en el futsal en el Kempes. ¿Te animás a una tanda de 5 penales acá en Caminito? ¡Si metés 3 te ganás 30 Ortizas!",
        choices: [
          { label: "⚽ ¡Acomodá la pelota! Jugar Penales en Caminito (+30 Ortizas)", next: "ba_start_penalties_game" },
          { label: "👋 Después pateamos, crack", next: "ba_pibe_pass" }
        ]
      }
    ];
    DE.dialogues["ba_start_penalties_game"] = [
      { speaker: "Pibe de La Bombonera", text: "⚽ ¡DALE BOOO! ¡Ponela en el ángulo que este arquero vuela!" }
    ];
    DE.dialogues["ba_pibe_pass"] = [
      { speaker: "Pibe de La Bombonera", text: "💙💛 ¡Cuando quieras patear unos penales en La Boca, avisame hermano!" }
    ];

    DE.dialogues["tanguera_caminito_talk"] = [
      { speaker: "Doña Tango", text: "💃 Buenos Aires tiene mil luces, pibe, pero nunca te olvides de quién sos ni de la gente que te bancó desde el primer día en tu ciudad." }
    ];

    // --- 15. GRAND FINALE DIALOGUES (SALÓN BLANCO -> FLYING CUCÚ -> ARMORED RAMI -> UNMASKING -> DUAL ENDING) ---
    DE.dialogues["salon_blanco_guest"] = [
      { speaker: "Invitados del Salón Blanco", text: "👏🎉 ¡¡DALE RAMI!! ¡¡ORGULLO DE CARLOS PAZ!! ¡¡TODO EL SALÓN ESTÁ CON VOS!!" }
    ];
    DE.dialogues["salon_blanco_milei"] = [
      { speaker: "Presidente Javier Milei", text: "🏅 ¡Acá está el hombre del momento! Todo el Salón Blanco vino a aplaudirte, Ramiro." }
    ];

    DE.dialogues["milei_ceremony_intro"] = [
      { speaker: "Narrador", text: "🏛️ *Las puertas gigantes del Salón Blanco se abren de par en par. Adentro están TODOS: tu Abuela, Nico, Gian, Ian, Paco, Nacho, Emmy, Elon, Dany y hasta las chicas con las que mejor chamuyaste, aplaudiendo de pie.*" },
      { speaker: "Presidente Javier Milei", text: "🦁 Bueno Rami, te traje acá porque quiero darte una medalla honorífica por tu..." },
      { speaker: "Narrador", text: "💥🦅 *¡¡CRAAASH!! ¡LOS VENTANALES DEL SALÓN BLANCO EXPLOTAN EN MIL PEDAZOS Y ENTRA VOLANDO EL CUCÚ GIGANTE CON SUS ALAS DE MADERA EN LLAMAS!!*" },
      { speaker: "El Cucú Volador", text: "🦅⚡ ¡¡NO... RAMI!! ¡¡TÚ NO ERES DIGNO!!" },
      { speaker: "Rami", text: "😂 ¡¿QUÉ HACÉS ACÁ, PAJARITO DE RELOJ DE PARED?! ¿Te escapaste de la plaza de Carlos Paz porque te atrasabas dos minutos? ¡Bajá que te hago escabeche de madera!" },
      { speaker: "El Cucú Volador", text: "🦅🔥 ¡¡BURLATE TODO LO QUE QUIERAS, RAMIRO!! ¡¡MIRÁ QUIÉN VIENE A RECLAMAR TU DESTINO!!" },
      { speaker: "Narrador", text: "⚔️🛡️ *De arriba del ave gigante salta un CABALLERO EN ARMADURA NEGRA Y DORADA que aterriza partiendo el mármol del salón.*" },
      { speaker: "Caballero de la Armadura", text: "⚔️ No merecés esa medalla, ni esa copa, ni ese cohete. Te desafío a la GRAN BATALLA FINAL... ¡demostrá si realmente sos quien decís ser!" },
      { speaker: "Rami", text: "😎 Con que querés show delante de toda mi gente... ¡Dale lata con patas, elegí el terreno más grande que tengas que hoy te abro como lata de atún!" }
    ];

    DE.dialogues["armored_rami_unmask"] = [
      { speaker: "Narrador", text: "💥⚔️ *Con un último impacto demoledor, la armadura se agrieta y el yelmo metálico sale volando por el aire...*" },
      { speaker: "Rami", text: "😳 ...¿Qué? ¡No puede ser... SOS VOS! ¡¿SOY YO?!" },
      { speaker: "Rami con Armadura", text: "🛡️ *Se arrodilla jadeando, con tu misma cara y tu misma voz* ...Solo quería ayudarte, Rami. Quería que volvieras a ser el de antes." },
      { speaker: "Rami con Armadura", text: "🛡️ Estábamos cómodos en Carlos Paz, tranquilos en casa con la abuela, con nuestros hábitos de siempre... No necesitabas recibirte, ni copas, ni poder, ni cohetes. Solo estaba tratando de evitar que arruines tu vida intentando cosas imposibles." },
      { speaker: "Rami", text: "😤 *Respira hondo y lo mira fijo, con una firmeza que nunca había tenido antes* ¿Ayudarme? No tenés idea de lo que me costó llegar hasta acá." },
      { speaker: "Rami", text: "Me animé a enfrentarme de una vez por todas con mi abuela, a aplicar todos mis conocimientos de ingeniería como nunca antes lo había hecho, y a demostrarme a mí mismo de lo que soy capaz cuando confío en mí." },
      { speaker: "Rami", text: "El vicio y la comodidad me tenían atrapado, creyéndome que no daba para más. Esto nunca se trató solo de partidos de futsal ni de chamuyar chicas para pasar el rato..." },
      { speaker: "Rami", text: "Se trata de ACTIVAR mi vida. De dejar de escuchar esos pensamientos en mi propia cabeza que me repiten todo el tiempo que todo es demasiado difícil y que nunca voy a poder salir adelante." },
      { speaker: "Rami", text: "✨ Ser quien soy no es ser lo que soy... es hacer hasta dejar de ser lo que no quiero ser, y ser lo que aún no sé que quiero ser... pero nunca dejar de ser yo para las personas que me quieren." },
      { speaker: "Narrador", text: "... ... ..." },
      { speaker: "Narrador", text: "*Un silencio largo, absoluto y profundo cae sobre toda la arena...*" },
      { speaker: "Rami", text: "⚡ Y vos... vos no sos Rami. Vos sos uno de esos pensamientos que me atormentan." },
      { speaker: "Narrador", text: "🌟💥 *¡GOLPE FINAL! Una onda de luz dorada desintegra la armadura en mil chispas que se disipan en el cielo...*" }
    ];

    DE.dialogues["finale_ending_dany"] = [
      { speaker: "Narrador", text: "🏛️✨ *De vuelta en el Salón Blanco, la ovación hace temblar las paredes. Todos tus amigos gritan tu nombre mientras Milei se acerca con la medalla brillante.*" },
      { speaker: "Presidente Javier Milei", text: "🏅🦁 ¡¡AHORA SÍ, RAMIRO!! ¡Venciste hasta a tus propios demonios! Te entrego la MEDALLA HONORÍFICA DE LEYENDA DE CARLOS PAZ Y DIRECTOR AEROESPACIAL (+500 Ortizas). ¡¡VIVA LA LIBERTAD Y LA INGENIERÍA, CARAJO!!" },
      { speaker: "Abuela", text: "🥹 ¡Ese es mi nieto, carajo! ¡Miren qué orgullo de ingeniero!" },
      { speaker: "Dany", text: "😍 *Corre entre los aplausos, se tira a tus brazos y te abraza con fuerza antes de darte un beso apasionado delante de todo el Salón Blanco* 💋✨" },
      { speaker: "Dany", text: "🔥 Te dije que esto recién empezaba, ingeniero... Ahora sí: vos, yo, una medalla presidencial y un cohete estacionado afuera. ¿A dónde nos vamos primero? 💑🚀" }
    ];

    DE.dialogues["finale_ending_girls"] = [
      { speaker: "Narrador", text: "🏛️✨ *De vuelta en el Salón Blanco, la ovación hace temblar las paredes. Todos tus amigos gritan tu nombre mientras Milei se acerca con la medalla brillante.*" },
      { speaker: "Presidente Javier Milei", text: "🏅🦁 ¡¡AHORA SÍ, RAMIRO!! ¡Venciste hasta a tus propios demonios! Te entrego la MEDALLA HONORÍFICA DE LEYENDA DE CARLOS PAZ Y DIRECTOR AEROESPACIAL (+500 Ortizas). ¡¡VIVA LA LIBERTAD Y LA INGENIERÍA, CARAJO!!" },
      { speaker: "Abuela", text: "🥹 ¡Ese es mi nieto! ¡Y mirá el quilombo de admiradoras que te trajiste hasta Casa Rosada!" },
      { speaker: "Narrador", text: "💕📸 *Al instante, TODAS las chicas que conquistaste en Carlos Paz, Córdoba y Buenos Aires te rodean riéndose, sacándose fotos y celebrando con vos bajo una lluvia de aplausos.*" },
      { speaker: "Rami", text: "😎🚀 ¡Gracias a todos! La historia recién arranca... y ahora tengo un cohete gratis para recorrer el país entero!" }
    ];

    // =========================================================================
    // 4. DYNAMIC DIALOGUE ROUTING & CLOSE HOOKS
    // =========================================================================
    const origStart = DE.start.bind(DE);
    DE.start = function (npcId, onEndCallback) {
      // Dynamic Choripanero del Dante (Uritorco Gate Quest Step 1 -> 2)
      if (npcId === "choripanero_parque_talk") {
        if ((window.uritorcoQuestState || 0) === 1 && !window.uritorcoUnlocked) {
          DE.dialogues["choripanero_parque_talk"] = [
            { speaker: "Choripanero del Dante", text: "🌭 ¿Así que te mandó el Músico del Buen Pastor a buscar mi Chori Especial con Chimi Nuclear para bancarse al loco de la melódica?" },
            { speaker: "Choripanero del Dante", text: "Te lo hago a punto caramelo por 10 Ortizas. Con este chori el chabón te presta hasta la guitarra." }
          ];
          DE.choices["choripanero_parque_talk"] = [
            { text: "A) 🌭 'Mandale doble chimi, acá tenés las 10 Ortizas.'", next: "chori_uritorco_buy" },
            { text: "B) 'Ahora vuelvo con cambio, maestro.'", next: "parada_cancel" }
          ];
          DE.results["chori_uritorco_buy"] = [
            { speaker: "Choripanero del Dante", text: "🌭 ¡Marchando ese Chori Nuclear! Lleváselo calentito al Músico del Buen Pastor antes de que se enfríe." }
          ];
        } else {
          DE.dialogues["choripanero_parque_talk"] = [
            { speaker: "Choripanero del Dante", text: "🌭 ¿Un chori con chimi, maestro? Aprovechá antes de que vuelva a sonar esa melódica del demonio desde el Norte." }
          ];
          delete DE.choices["choripanero_parque_talk"];
        }
      }

      // Dynamic Músico del Buen Pastor (Uritorco Gate Quest 0 -> 1 -> Unlocked!)
      if (npcId === "musico_buen_pastor") {
        if (window.uritorcoUnlocked) {
          DE.dialogues["musico_buen_pastor"] = [
            { speaker: "Músico del Buen Pastor", text: "🎸 Qué manjar ese chori del Dante, hermano. Con el 🎶 Diapasón Anti-Melódica ya podés cruzar el sendero norte del Parque Sarmiento y subir al Uritorco." }
          ];
          delete DE.choices["musico_buen_pastor"];
        } else if ((window.uritorcoQuestState || 0) === 2) {
          DE.dialogues["musico_buen_pastor"] = [
            { speaker: "Rami", text: "Acá tenés el Chori Especial del Dante con doble chimi, todavía quema. Cumplí tu parte." },
            { speaker: "Músico del Buen Pastor", text: "😍 *Le pega un mordiscón épico* ¡OH GLORIA CORDOBESA! Tomá mi 🎶 Diapasón Anti-Melódica: cancela la neblina violeta del Parque Sarmiento y te abre la subida al Cerro Uritorco. ¡Andá a domarlo a Esteban!" }
          ];
          delete DE.choices["musico_buen_pastor"];
          return origStart("musico_uritorco_unlock", onEndCallback);
        } else if ((window.uritorcoQuestState || 0) === 1) {
          DE.dialogues["musico_buen_pastor"] = [
            { speaker: "Músico del Buen Pastor", text: "🎸 Me ruge la panza, loco. Traeme el Chori Especial del Choripanero del Dante (en el Parque Sarmiento) y te doy el Diapasón para subir al Uritorco." }
          ];
          delete DE.choices["musico_buen_pastor"];
        } else {
          DE.dialogues["musico_buen_pastor"] = [
            { speaker: "Músico del Buen Pastor", text: "🎸 ¿Venís por el 'Mago' del Uritorco? Es Esteban, un ex-colega mío. Quiso chamuyar princesas con una melódica, lo rebotaron todas y se fue al cerro a tirar neblina mística." },
            { speaker: "Músico del Buen Pastor", text: "Si querés cruzar su neblina en el Parque Sarmiento, tengo un 🎶 Diapasón Anti-Melódica que la anula... pero me muero de hambre. ¿Me traés un Chori Especial del Dante del Parque Sarmiento?" }
          ];
          DE.choices["musico_buen_pastor"] = [
            { text: "A) 🌭 'Hecho, voy al Parque Sarmiento a buscar tu chori y me das ese Diapasón.'", next: "musico_uritorco_accept" },
            { text: "B) 'Ahora veo, capaz después paso.'", next: "parada_cancel" }
          ];
          DE.results["musico_uritorco_accept"] = [
            { speaker: "Músico del Buen Pastor", text: "🎸 ¡Sos crack! Pedile al Choripanero del Dante el especial con chimi y volvé." }
          ];
        }
      }

      // Helper unlock dialogue for Músico
      DE.dialogues["musico_uritorco_unlock"] = [
        { speaker: "Rami", text: "Acá tenés tu Chori Especial del Dante con doble chimi. Larga ese aparatito." },
        { speaker: "Músico del Buen Pastor", text: "😍 *Muerde el chori llorando de emoción* ¡QUÉ FRUTA NOBLE! Tomá el 🎶 Diapasón Anti-Melódica. Ya podés cruzar la neblina al Norte del Parque Sarmiento y subir a la cima del Uritorco!" }
      ];

      // Dynamic Dany at Gian's house (morning) routes into Car Quest -> Road Trip!
      if (npcId === "dany_viaje_manana") {
        const carState = window.danyCarQuestState || 0;
        if (window.danyRomanceCompleted) {
          DE.dialogues["dany_viaje_manana"] = [
            { speaker: "Dany", text: "💋 Qué lindo verte, Rami. Todavía me río del productor humo de Córdoba..." }
          ];
          delete DE.choices["dany_viaje_manana"];
        } else if (carState === 0) {
          return origStart("dany_car_quest_intro", onEndCallback);
        } else if (carState === 1) {
          return origStart("dany_car_quest_waiting", onEndCallback);
        } else {
          return origStart("dany_car_quest_ready", onEndCallback);
        }
      }

      // Dynamic Elon at Sede Córdoba
      if (npcId === "elon_sede_cba") {
        const parts = ExpansionSystem.getRocketParts();
        if (window.rocketUnlocked) {
          const req = ExpansionSystem.checkMileiRequirements();
          const fIcon = req.hasSportsMerit ? "✅" : "❌";
          const mIcon = req.isPublicOfficial ? "✅" : "❌";
          DE.dialogues["elon_sede_cba"] = [
            { speaker: "Elon Musk", text: "🚀 ¡El StarCucú X-1 ya es tuyo! ¿Volamos a Buenos Aires a ver a Milei en Casa Rosada?" },
            { speaker: "Elon Musk", text: `Ojo que Protocolo pide: ${fIcon} Copa Futsal · ${mIcon} Intendente de Carlos Paz.` }
          ];
          DE.choices["elon_sede_cba"] = [
            { text: "A) 🏛️ ¡Despegar hacia Casa Rosada (Buenos Aires)!", next: "elon_fly_buenos_aires" },
            { text: "B) Sigo paseando por Córdoba", next: "parada_cancel" }
          ];
          DE.results["elon_fly_buenos_aires"] = [
            { speaker: "Elon Musk", text: "🚀 ¡Motores a fondo rumbo a Buenos Aires! 🇦🇷" }
          ];
        } else if (parts.length >= 3) {
          return origStart("star_cucu_launch", onEndCallback);
        } else {
          const p1 = parts.includes("gyro_esteban") ? "✅ Giroscopio" : "❓ Pieza #1";
          const p2 = parts.includes("injector_cba") ? "✅ Inyector" : "❓ Pieza #2";
          const p3 = parts.includes("core_abuela") ? "✅ Núcleo" : "❓ Pieza #3";
          DE.dialogues["elon_sede_cba"] = [
            { speaker: "Elon Musk", text: `🚀 StarCucú X-1: ${parts.length}/3 piezas (${p1} · ${p2} · ${p3}). Recorré Córdoba y charlá con la gente — acá cada barrio esconde algo bizarro.` }
          ];
          delete DE.choices["elon_sede_cba"];
        }
      }

      // Dynamic Rocket Launchpad
      if (npcId === "cohete_plataforma_talk") {
        if (window.rocketUnlocked) {
          DE.dialogues["cohete_plataforma_talk"] = [
            { speaker: "StarCucú X-1", text: "🚀 Combustible infinito y cero peajes. ¿A dónde volamos GRATIS?" }
          ];
          DE.choices["cohete_plataforma_talk"] = [
            { text: "A) 🏔️ Villa Carlos Paz", next: "rocket_fly_cp" },
            { text: "B) 🚀 Córdoba Capital (Sede Elon)", next: "rocket_fly_cba" },
            { text: "C) 🏛️ Buenos Aires (Casa Rosada)", next: "rocket_fly_ba" },
            { text: "D) Quedarme acá", next: "parada_cancel" }
          ];
          DE.results["rocket_fly_cp"] = [{ speaker: "StarCucú X-1", text: "🚀 ¡Rumbo a Carlos Paz!" }];
          DE.results["rocket_fly_cba"] = [{ speaker: "StarCucú X-1", text: "🚀 ¡Rumbo a Córdoba!" }];
          DE.results["rocket_fly_ba"] = [{ speaker: "StarCucú X-1", text: "🚀 ¡Rumbo a Casa Rosada!" }];
        } else {
          const count = ExpansionSystem.getRocketParts().length;
          DE.dialogues["cohete_plataforma_talk"] = [
            { speaker: "StarCucú X-1", text: `🚀 Prototipo al ${Math.round((count / 3) * 100)}% (${count}/3 piezas). Cuando tengas las tres, hablale a Elon.` }
          ];
          delete DE.choices["cohete_plataforma_talk"];
        }
      }

      // Dynamic Milei Audience with Dual-Merit Gate
      if (npcId === "milei_audience") {
        const req = ExpansionSystem.checkMileiRequirements();
        if (!req.canMeetMilei) {
          const fIcon = req.hasSportsMerit ? "✅" : "❌";
          const mIcon = req.isPublicOfficial ? "✅" : "❌";
          DE.dialogues["milei_audience"] = [
            { speaker: "Jefe de Protocolo", text: "🛑 ¡Frená ahí, flaco! El Presidente solo recibe a gente con Mérito Deportivo real y cargo de Funcionario Público." },
            { speaker: "Jefe de Protocolo", text: `Tu carpeta: ${fIcon} Copa de Futsal de Carlos Paz · ${mIcon} Intendente de Facto. Volá en tu cohete a completar lo que falta y te abrimos el despacho.` }
          ];
          delete DE.choices["milei_audience"];
        } else if (window.mileiChallengeCompleted) {
          DE.dialogues["milei_audience"] = [
            { speaker: "Presidente Javier Milei", text: "🦁 ¡Ramiro, Director Aeroespacial y Leyenda de Carlos Paz! Esta es tu casa, fenómeno." }
          ];
          delete DE.choices["milei_audience"];
        } else {
          DE.dialogues["milei_audience"] = [
            { speaker: "Presidente Javier Milei", text: "🦁 ¡PASÁ RAMIRO! Copa de Futsal, Intendente de Facto y cohete propio con Elon. ¡Eso es capital humano, carajo!" },
            { speaker: "Presidente Javier Milei", text: "Preparé el Salón Blanco lleno con TODOS tus amigos y tu gente para entregarte una medalla honorífica. ¿Entramos a la ceremonia?" }
          ];
          DE.choices["milei_audience"] = [
            { text: "A) 🏛️ 'Vamos adentro, Presidente. Que arranque la ceremonia.'", next: "milei_enter_salon" },
            { text: "B) 'Dame cinco minutos que recorro un poco Buenos Aires y vuelvo.'", next: "parada_cancel" }
          ];
          DE.results["milei_enter_salon"] = [
            { speaker: "Presidente Javier Milei", text: "🦁 ¡Acompañame al Salón Blanco, fenómeno!" }
          ];
        }
      }

      // Dynamic Paco Rematch option once beaten
      if (npcId === "paco_moto" && window.isPacoBeaten) {
        if (DE.choices["paco_reminder"] && !DE.choices["paco_reminder"].some((c) => c.next === "paco_rematch_start")) {
          DE.choices["paco_reminder"].push({
            text: "C) ⚡ 'Paco, tirame la REVANCHA en Modo Turbo si te da la nafta'",
            next: "paco_rematch_start"
          });
          DE.results["paco_rematch_start"] = [
            { speaker: "Paco Bichordo", text: "😈 ¿Me venís a apurar en mi vereda, gil? ¡Preparate para el Modo Turbo 110, Coraza y Embestida Sombra!" }
          ];
        }
      }

      // Dynamic Comandante Fotocopia post-victory shortcut
      if (npcId === "asamblea_comandante_intro" && ExpansionSystem.hasRocketPart("injector_cba")) {
        return origStart("asamblea_after", onEndCallback);
      }

      // Dynamic Abuela confrontation option once Don Héctor revealed the 1984 secret
      if (npcId === "abuela" && window.grandmaDragonClueFound && !window.grandmaDragonDefeated) {
        if (DE.choices["abuela"] && !DE.choices["abuela"].some((c) => c.next === "abuela_confrontacion_dragon")) {
          DE.choices["abuela"].push({
            text: "D) 🔥 'Abuela, hablé con Don Héctor sobre el 84... ¡entregá el núcleo!'",
            next: "abuela_confrontacion_dragon"
          });
        }
      }

      return origStart(npcId, onEndCallback);
    };

    // Hook close handlers cleanly
    const origClose = DE.close.bind(DE);
    DE.close = function () {
      const finishedId = this.currentNpcId;
      origClose();

      if (finishedId === "elon_musk_interview") {
        [window.MapSystem.map13, window.MapSystem.map14].forEach((m) => {
          if (m && m.npcs) m.npcs = m.npcs.filter((n) => n.id !== "elon_cinematic");
        });
        window.cordobaUnlocked = true;
        if (window.TransitionSystem) {
          window.TransitionSystem.trigger(21, 7, 11, () => {
            if (window.showNotification) {
              window.showNotification("🚀 ¡Bienvenido a la Sede Aeroespacial en Córdoba! Explorá la ciudad para reunir las 3 piezas.");
            }
            if (window.syncGameHUD) window.syncGameHUD();
          });
        }
      } else if (finishedId === "parada_cordoba_go") {
        ExpansionSystem.travelToCordoba();
      } else if (finishedId === "parada_cp_go") {
        ExpansionSystem.travelToCarlosPaz(2, 7, 8);
      } else if (finishedId === "mago_esteban_fight_start") {
        ExpansionSystem.startMagoEstebanBoss();
      } else if (finishedId === "mago_esteban_phase2_intro") {
        ExpansionSystem.startMagoEstebanPhase2();
      } else if (finishedId === "asamblea_battle_go") {
        ExpansionSystem.startAsambleaBattle();
      } else if (finishedId === "dany_trip_bp_fight") {
        ExpansionSystem.startProducerBoss();
      } else if (finishedId === "dany_trip_bp_win") {
        if (window.showNotification) {
          window.showNotification("🍷 ¡Productor domado a los bifes! Caminá al Este hacia Barrio Güemes para el brindis con Dany.");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      } else if (finishedId === "musico_uritorco_accept") {
        window.uritorcoQuestState = 1;
        if (window.showNotification) {
          window.showNotification("🌭 Buscá un Chori Especial del Choripanero del Dante (Parque Sarmiento) para el Músico.");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      } else if (finishedId === "chori_uritorco_buy") {
        if (window.QuestSystem && (window.QuestSystem.ortizasCollected || 0) >= 10) {
          window.QuestSystem.spendOrtizas(10);
          window.uritorcoQuestState = 2;
          if (window.AudioEngine) window.AudioEngine.play("register");
          if (window.showNotification) {
            window.showNotification("🌭 ¡Compraste el Chori Especial del Dante (-10 Ortizas)! Lleváselo al Músico del Buen Pastor.");
          }
          if (window.syncGameHUD) window.syncGameHUD();
        } else if (window.showNotification) {
          window.showNotification("❌ Te faltan 10 Ortizas para el chori, flaco.");
        }
      } else if (finishedId === "musico_uritorco_unlock") {
        window.uritorcoUnlocked = true;
        window.uritorcoQuestState = 3;
        if (window.AudioEngine) window.AudioEngine.play("coin");
        if (window.showNotification) {
          window.showNotification("🎶 ¡DIAPASÓN ANTI-MELÓDICA OBTENIDO! Ya podés subir al Cerro Uritorco por el Norte del Parque Sarmiento.");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      } else if (finishedId === "duende_miguel_encounter") {
        window._miguelEncounteredOnce = true;
        window._miguelNextSpawnAt = Date.now() + 90000;
        const activeMap = window.MapSystem && window.MapSystem.getActiveMap && window.MapSystem.getActiveMap();
        if (activeMap && Array.isArray(activeMap.npcs)) {
          activeMap.npcs = activeMap.npcs.filter((n) => n.id !== "duende_miguel_npc");
        }
        if (typeof window.startMiguelHeist === "function") {
          window.startMiguelHeist();
        }
      } else if (finishedId === "dany_car_quest_accept") {
        window.danyCarQuestState = 1;
        if (window.showNotification) {
          window.showNotification("🚗 Misión de Dany: conseguí un auto en Carlos Paz para viajar con ella a Córdoba.");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      } else if (finishedId === "dany_car_quest_ready") {
        ExpansionSystem.startDanyCordobaRoadTrip();
      } else if (finishedId === "dany_trip_guemes_spark") {
        ExpansionSystem.finishDanyCordobaRoadTripReturn();
      } else if (finishedId === "dany_trip_return_kiss") {
        if (!window.danyRomanceCompleted) {
          window.danyRomanceCompleted = true;
          window.danyOutOfTownState = 3;
          window.danyRoadTripStage = 4;
          window.danyRomanceVipBonus = 25;
          if (window.QuestSystem) window.QuestSystem.addOrtizas(70, false);
          if (window.UpgradeSystem && window.UpgradeSystem.fachaLevel < 3) {
            window.UpgradeSystem.fachaLevel++;
          }
          if (window.AudioEngine) window.AudioEngine.play("register");
          if (window.triggerHaptic) window.triggerHaptic([20, 40, 30]);
          if (window.showNotification) {
            window.showNotification("💋✨ ¡Aventura en Córdoba con Dany completada! +70 Ortizas, +25 Reputación VIP y +1 Facha 🔥");
          }
          if (window.syncGameHUD) window.syncGameHUD();
        }
      } else if (finishedId === "influencer_palermo_talk") {
        if (!window._palermoCryptoBroPaid) {
          window._palermoCryptoBroPaid = true;
          if (window.QuestSystem) window.QuestSystem.addOrtizas(25, false);
          if (window.AudioEngine) window.AudioEngine.play("coin");
          if (window.showNotification) window.showNotification("💸 ¡Domaste al Crypto-Bro de Palermo! +25 Ortizas.");
          if (window.syncGameHUD) window.syncGameHUD();
        }
      } else if (finishedId === "ba_start_crossing_game") {
        window.dispatchEvent(new CustomEvent("cp-open-ba-game", { detail: { mode: "obelisco_crossing" } }));
      } else if (finishedId === "ba_start_penalties_game") {
        window.dispatchEvent(new CustomEvent("cp-open-ba-game", { detail: { mode: "caminito_penalties" } }));
      } else if (finishedId === "ba_fight_obelisco_start") {
        ExpansionSystem.startBaStreetFight("obelisco");
      } else if (finishedId === "ba_fight_palermo_start") {
        ExpansionSystem.startBaStreetFight("palermo");
      } else if (finishedId === "ba_fight_caminito_start") {
        ExpansionSystem.startBaStreetFight("caminito");
      } else if (finishedId === "parrillero_caminito_talk") {
        if (window.CombatSystem) {
          window.CombatSystem.hp = window.CombatSystem.maxHp || 100;
          if (window.CombatSystem.updateHpBar) window.CombatSystem.updateHpBar();
          if (window.AudioEngine) window.AudioEngine.play("coin");
          if (window.showNotification) window.showNotification("🥩 ¡Chori de Caminito comido! Vida restaurada al 100% ❤️");
          if (window.syncGameHUD) window.syncGameHUD();
        }
      } else if (finishedId === "don_hector_fma") {
        window.grandmaDragonClueFound = true;
        if (window.showNotification) {
          window.showNotification("🔍 ¡Secreto del 84 descubierto! Volvé a Carlos Paz y plantate de frente con tu Abuela.");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      } else if (finishedId === "abuela_confrontacion_dragon") {
        ExpansionSystem.startAbuelaDragonBoss();
      } else if (finishedId === "star_cucu_launch") {
        window.rocketUnlocked = true;
        if (window.AudioEngine) window.AudioEngine.play("crash");
        if (window.CombatSystem && window.CombatSystem.triggerScreenShake) {
          window.CombatSystem.triggerScreenShake(18, 28);
        }
        if (window.showNotification) {
          window.showNotification("🚀 ¡STARCUCÚ X-1 DESPEGADO! Llamalo cuando quieras desde el Celular para viajar GRATIS por todo el país 🇦🇷");
        }
        if (window.syncGameHUD) window.syncGameHUD();
      } else if (finishedId === "elon_fly_buenos_aires" || finishedId === "rocket_fly_ba") {
        ExpansionSystem.travelViaRocket(26, 7, 11, "Casa Rosada (Buenos Aires)");
      } else if (finishedId === "rocket_fly_cp") {
        ExpansionSystem.travelViaRocket(2, 7, 8, "Villa Carlos Paz");
      } else if (finishedId === "rocket_fly_cba") {
        ExpansionSystem.travelViaRocket(21, 7, 11, "Sede Elon (Córdoba)");
      } else if (finishedId === "milei_enter_salon") {
        ExpansionSystem.enterSalonBlancoCeremony();
      } else if (finishedId === "milei_ceremony_intro") {
        if (window.CombatSystem && typeof window.CombatSystem.triggerCucuFlyover === "function") {
          window.CombatSystem.triggerCucuFlyover();
        }
        setTimeout(() => {
          ExpansionSystem.startArmoredRamiFinalBattle();
        }, 900);
      } else if (finishedId === "armored_rami_unmask") {
        ExpansionSystem.finishGrandFinaleCelebration();
      } else if (finishedId === "finale_ending_dany" || finishedId === "finale_ending_girls") {
        if (!window.mileiChallengeCompleted) {
          window.mileiChallengeCompleted = true;
          if (window.QuestSystem) window.QuestSystem.addOrtizas(500, false);
          if (window.AudioEngine) window.AudioEngine.play("register");
          if (window.triggerHaptic) window.triggerHaptic([30, 50, 30, 80]);
          if (window.showNotification) {
            window.showNotification("🏅🇦🇷🚀 ¡FINAL COMPLETADO! Medalla Honorífica obtenida (+500 Ortizas)!");
          }
          if (window.syncGameHUD) window.syncGameHUD();
        }
        const hasDany = !!(window.danyRomanceCompleted || (window.danyOutOfTownState || 0) >= 3);
        const charmed =
          window.QuestSystem && Array.isArray(window.QuestSystem.charmedGirls)
            ? [...window.QuestSystem.charmedGirls]
            : [];
        window.dispatchEvent(
          new CustomEvent("cp-grand-finale", {
            detail: {
              danyRomanceCompleted: hasDany,
              charmedGirls: charmed,
              ortizas: window.QuestSystem ? window.QuestSystem.ortizasCollected : 0
            }
          })
        );
      } else if (finishedId === "paco_rematch_start") {
        window.pacoFightCount = Math.max(2, (window.pacoFightCount || 1) + 1);
        if (window.MapSystem && window.MapSystem.map2 && window.CombatSystem) {
          const paco = window.MapSystem.map2.npcs.find((n) => n.id === "paco" || n.id === "paco_moto");
          const px = paco ? paco.x : 8;
          const py = paco ? paco.y : 11;
          window.MapSystem.map2.npcs = window.MapSystem.map2.npcs.filter((n) => n.id !== "paco" && n.id !== "paco_moto");
          window.CombatSystem.unlockCombat();
          window.CombatSystem.isCombatEnabled = true;
          window.CombatSystem.hazardZones = [];
          window.CombatSystem.spawnZombie(px, py, "paco_fight");
          if (window.showNotification) {
            window.showNotification("⚡ ¡PACO REVANCHA (MODO TURBO) ACTIVADO! Velocidad cambiante, coraza y embestidas!");
          }
        }
      } else if (finishedId === "paco_rematch_win") {
        window.pacoHasEscaped = false;
        window.isPacoBeaten = true;
        const curDay = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
        if (window.QuestSystem) {
          if (!window._pacoRematchFirstPaid) {
            window._pacoRematchFirstPaid = true;
            window._pacoRematchRewardDay = curDay;
            window.QuestSystem.addOrtizas(70, false);
            if (window.showNotification) window.showNotification("🏆 ¡Domaste a Paco en Modo Turbo! +70 Ortizas 💸");
          } else if ((window._pacoRematchRewardDay || 0) < curDay) {
            window._pacoRematchRewardDay = curDay;
            window.QuestSystem.addOrtizas(35, false);
            if (window.showNotification) window.showNotification("🏆 ¡Otra paliza diaria a Paco! +35 Ortizas 💸");
          } else {
            if (window.showNotification) window.showNotification("🏆 ¡Lo volviste a domar a Paco por el honor! (Ya cobraste su apuesta hoy)");
          }
        }
        if (window.MapSystem && window.MapSystem.map2) {
          window.MapSystem.map2.npcs = window.MapSystem.map2.npcs.filter((n) => n.id !== "paco" && n.id !== "paco_moto");
          window.MapSystem.map2.npcs.push({ id: "paco_moto", sprite: "paco_moto", x: 8, y: 11, dialogue: "paco_moto", name: "Paco Bichordo" });
        }
      }
    };
  }

  window.ExpansionSystem = ExpansionSystem;

  // Initialize maps and dialogues immediately when script loads
  createExpansionMaps();
  registerExpansionDialogues();
})();
