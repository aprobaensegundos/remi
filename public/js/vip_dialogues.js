/**
 * VIP Realistic Flirting System for Carlos Paz RPG.
 *
 * Grounded in real relationship & attraction psychology:
 * - Jeffrey Hall's Flirting Styles (Sincere, Playful, Physical, Polite)
 * - John Gottman's Bids for Connection (Turning Toward vs. Turning Away/Against)
 * - Attraction Calibration (graduated escalation, reading subtext, congruence under teasing)
 *
 * No obvious joke/fail giveaways: every choice sounds plausible on the surface.
 * Outcomes depend on reading her subtext, balancing genuine rapport with calibrated tension,
 * and avoiding over-eagerness, generic pedestalizing, or try-hard arrogance.
 */

(function () {
  const VIP_PROFILES = {
    vip_valen: {
      id: "vip_valen",
      speaker: "Valentina",
      preferredStyle: "sincere",
      whatsappId: "girl_vip_valen",
      rewards: { jackpot: 26, good: 12, loss: -12 },
      reminders: {
        jackpot: [
          { speaker: "Valentina", text: "Me quedó dando vueltas la charla de recién. Cuando aflojes con tus vueltas por Carlos Paz, escribime que seguimos ese vino." }
        ],
        good: [
          { speaker: "Valentina", text: "Estuvo lindo charlar un rato, Rami. Capaz mañana nos cruzamos con más tiempo por la Costanera." }
        ],
        neutral: [
          { speaker: "Valentina", text: "Todo tranqui por acá, ya me estoy por volver con mis amigas. ¡Nos vemos!" }
        ],
        loss: [
          { speaker: "Valentina", text: "Disculpá, estoy terminando un mensaje. Mejor seguimos cada uno en la suya, ¿sí?" }
        ]
      },
      startNode: "v_t1",
      nodes: {
        v_t1: {
          lines: [
            { speaker: "Valentina", text: "*Está apoyada en la baranda mirando el reflejo del sol en el San Roque, con una copa a medio tomar. Al notar que te frenás cerca, te mira de reojo con una media sonrisa tranquila.*" },
            { speaker: "Valentina", text: "No te preocupes, no me voy a tirar al lago. Solo me escapé diez minutos de un cumpleaños que estaba insoportable." }
          ],
          choices: [
            {
              text: "Perdón que te corte el momento, pero pasé recién y me pareció imposible no decirte que te queda increíble ese vestido.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "v_t2_compliment"
            },
            {
              text: "Tenés cara de alguien que lleva media hora planeando la excusa perfecta para irse sin quedar mal con la cumpleañera.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "v_t2_read"
            },
            {
              text: "Qué casualidad, yo también estaba buscando alguien interesante para salvarme la tarde. ¿Me hacés lugar en la baranda?",
              impact: { rapportDelta: 0, tensionDelta: 1, misstepDelta: 1 },
              next: "v_t2_cocky"
            },
            {
              text: "Te entiendo perfecto, a veces el ruido agota. Igual linda tarde para despejarse acá, ¿no?",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "v_t2_safe"
            }
          ]
        },

        v_t2_read: {
          lines: [
            { speaker: "Valentina", text: "*Se ríe bajito, genuinamente sorprendida, y gira un poco el cuerpo hacia vos.*" },
            { speaker: "Valentina", text: "Me sacaste la ficha demasiado rápido. Peor todavía: era un brunch que derivó en karaoke a las cuatro de la tarde. ¿Vos qué hacés dando vueltas solo por acá? No tenés pinta de turista perdido." }
          ],
          choices: [
            {
              text: "Vivo acá hace años, pero hoy estoy resolviendo un par de quilombos del barrio. Igual por una buena charla siempre hago pausa.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "v_t3_depth"
            },
            {
              text: "Estudio Ingeniería Aeronáutica, así que mi cerebro necesitaba aire antes de explotar. Y vos parecías la única persona cuerda a tres cuadras.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "v_t3_depth"
            },
            {
              text: "Nada muy interesante la verdad, vago un poco y mato el tiempo. Vos seguro tenés una vida mucho más copada que la mía.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 1 },
              next: "v_t3_guarded"
            },
            {
              text: "Digamos que conozco cada rincón de Carlos Paz y sé exactamente dónde está la mejor vista... aunque ahora mejoró bastante.",
              impact: { rapportDelta: 0, tensionDelta: 1, misstepDelta: 1 },
              next: "v_t3_test"
            }
          ]
        },

        v_t2_compliment: {
          lines: [
            { speaker: "Valentina", text: "*Agradece con un gesto amable, aunque acostumbrado, y vuelve un segundo la vista al agua.*" },
            { speaker: "Valentina", text: "Gracias, sos muy dulce. Igual me da curiosidad: ¿siempre frenás a halagar desconocidas en la Costanera o hoy estás especialmente inspirado?" }
          ],
          choices: [
            {
              text: "La verdad no, casi nunca. Pero me llamó la atención que en medio de todo este quilombo estabas completamente en tu mundo.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "v_t3_depth"
            },
            {
              text: "Solo cuando alguien lo merece de verdad. Y vos sos por lejos la persona más linda que vi en toda la semana.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 1 },
              next: "v_t3_guarded"
            },
            {
              text: "Hoy me levanté con ganas de no dejar pasar las cosas que valen la pena. Si me decís que preferís estar sola, sigo caminando sin drama.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "v_t3_depth"
            },
            {
              text: "Un poco de las dos cosas. ¿Te molesta si te invito otro trago para averiguarlo?",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "v_t3_test"
            }
          ]
        },

        v_t2_cocky: {
          lines: [
            { speaker: "Valentina", text: "*Levanta una ceja con una sonrisa irónica, midiéndote sin apuro.*" },
            { speaker: "Valentina", text: "Qué frase tan ensayada. Decime la verdad: ¿esa te funciona seguido o recién la estás estrenando conmigo?" }
          ],
          choices: [
            {
              text: "Me descubriste: sonó mucho más canchero en mi cabeza que en voz alta. Arranco de cero: soy Ramiro, y el lago hoy está un diez.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "v_t3_depth"
            },
            {
              text: "No la ensayo nunca, simplemente digo lo que pienso. Si no te bancás la franqueza, capaz me equivoqué de persona.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "v_t3_guarded"
            },
            {
              text: "Depende de quién esté del otro lado. Con alguien con esa mirada tan filosa me parece que voy a tener que esforzarme un poco más.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "v_t3_test"
            },
            {
              text: "Perdón, no quise sonar pesado ni chamuyero. Si te incomodé me voy tranquilo.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 1 },
              next: "v_t3_guarded"
            }
          ]
        },

        v_t2_safe: {
          lines: [
            { speaker: "Valentina", text: "*Asiente despacio, cordial pero todavía distante.*" },
            { speaker: "Valentina", text: "Sí, está lindo el clima. Aunque en verano acá no se puede ni caminar tranquilo sin que alguien te quiera vender algo o sacarse veinte selfies." }
          ],
          choices: [
            {
              text: "Totalmente, en enero esto es un caos. Yo siempre trato de venir temprano o a la noche cuando baja la marea.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "v_t3_guarded"
            },
            {
              text: "O sea que sos del club anti-turista ruidoso. Me caes bien, aunque con ese look no ayudás mucho a pasar desapercibida.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "v_t3_depth"
            },
            {
              text: "Sí, la gente está re insoportable últimamente. Yo casi ni salgo por eso.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "v_t3_guarded"
            }
          ]
        },

        v_t3_depth: {
          lines: [
            { speaker: "Valentina", text: "*Se apoya de costado contra la baranda, ya mucho más suelta, girando la copa entre los dedos.*" },
            { speaker: "Valentina", text: "Me llamo Valentina. Hago fotografía de arquitectura en Córdoba y vine a respirar un poco. Contame algo posta tuyo que no le digas a cualquiera en los primeros cinco minutos." }
          ],
          choices: [
            {
              text: "Aunque me haga el relajado, me cuesta horrores frenar la cabeza. Pero hablar con alguien que escucha de verdad me baja tres cambios al toque.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Tengo la manía de mirar el diseño de los puentes y las estructuras cuando viajo... así que probablemente miraríamos la misma ciudad por razones parecidas.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Soy muy bueno para hacer reír a la gente y siempre estoy para lo que necesiten, odio que alguien la pase mal.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "No suelo contar mis cosas tan rápido, prefiero mantener el misterio. Primero contame vos cuál es tu peor defecto.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        v_t3_test: {
          lines: [
            { speaker: "Valentina", text: "*Te sostiene la mirada dos segundos de más, evaluando si detrás del juego hay alguien real.*" },
            { speaker: "Valentina", text: "Sos rápido para contestar, eso te lo reconozco. Pero decime algo sin doble sentido: si te fueras de viaje mañana sin avisarle a nadie, ¿qué lugar elegirías y por qué?" }
          ],
          choices: [
            {
              text: "Algún pueblo del sur cerca de un lago helado, sin señal, un par de días para pensar qué quiero construir en serio. ¿Vos?",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "A donde sea que haya buena música, vino rico y una compañera que no le tenga miedo a improvisar el plan.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Europa de una, a gastar sin mirar la cuenta y subir fotos que den envidia.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "La verdad no soy mucho de viajar, me cuesta salir de mi rutina acá.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        v_t3_guarded: {
          lines: [
            { speaker: "Valentina", text: "*Mira la pantalla de su celular un segundo y la bloquea sin contestar.*" },
            { speaker: "Valentina", text: "Mis amigas ya me están preguntando dónde me metí. Tengo cinco minutos más antes de volver al karaoke mortal." }
          ],
          choices: [
            {
              text: "Entonces usemos bien esos cinco minutos: olvidemos la charla de ascensor. ¿Qué es lo que más te entusiasma de este año?",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "No te preocupes, si querés te acompaño hasta la puerta así no volvés sola y después te invito algo.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Cinco minutos alcanzan de sobra para convencerte de que quedarte acá es mejor plan que escuchar a tu primo cantar cumbia.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Bueno, no te quiero demorar ni molestar. Cuando quieras charlamos otro día.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        // Turn 4 dynamically selected by mood band
        v_t4_intrigued: {
          lines: [
            { speaker: "Valentina", text: "*Se corre un mechón de pelo detrás de la oreja y baja un poco la voz, acercándose medio paso.*" },
            { speaker: "Valentina", text: "Qué raro... salí buscando silencio y terminé pasándola mejor hablando con un desconocido que en toda la fiesta. Me da curiosidad cómo sigue esto, Ramiro." }
          ],
          choices: [
            {
              text: "Fácil: dejá el karaoke para la gente valiente. Caminemos hasta el muelle de piedra, te debo una charla sin interrupciones y después te acompaño tranquila.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Me encantaría verte todos los días de acá en adelante, pasame tu WhatsApp, Instagram y decime qué hacés mañana a la mañana.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "A mí también me encantó cruzarte. No te quiero complicar con tus amigas, pero si me dejás tu número, esta semana armamos un café o un vino con calma.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Sigue con que me des un beso acá mismo antes de volver adentro.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        v_t4_warm: {
          lines: [
            { speaker: "Valentina", text: "*Sonríe con naturalidad mientras apoya la copa vacía en el muro bajo.*" },
            { speaker: "Valentina", text: "Sos buena compañía, Ramiro. De verdad me despejaste un montón la cabeza. Igual ya tendría que ir viendo qué hago con el resto de la tarde." }
          ],
          choices: [
            {
              text: "Hacemos un trato: te robé diez minutos y te los devuelvo con el mejor café de la villa cuando tengas un hueco esta semana. ¿Te va?",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Un placer haberte rescatado del karaoke, Valen. Te dejo tranquila así volvés sin apuro.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Si te vas ahora me dejás con las ganas de saber cómo termina la historia. Quedate un rato más conmigo.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "__EVALUATE__"
            }
          ]
        },

        v_t4_guarded: {
          lines: [
            { speaker: "Valentina", text: "*Agarra su cartera con calma y te mira con cortesía, lista para despedirse.*" },
            { speaker: "Valentina", text: "Bueno Ramiro, creo que ya es hora de volver con mi grupo. Gracias por la charla." }
          ],
          choices: [
            {
              text: "Un gusto, Valentina. Ojalá sobrevivas al karaoke sin daños permanentes.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "¿En serio te vas sin dejarme tu número después de que me quedé acá charlando con vos?",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Andá tranquila. Igual si te pinta cambiar el ruido por una buena charla otro día, ya sabés dónde encontrarme.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        v_t4_cold: {
          lines: [
            { speaker: "Valentina", text: "*Mira el reloj con frialdad y da un paso hacia atrás.*" },
            { speaker: "Valentina", text: "Mirá, la verdad no estoy con ganas de seguir esta charla. Me voy con mis amigas." }
          ],
          choices: [
            {
              text: "Tenés razón, arranqué mal y me desubiqué. Que tengas buena tarde, Valentina.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "No te pongas tan exigente, solo quería invitarte un trago y pasarla bien.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Valentina", text: "*Sonríe despacio, con una chispa inequívoca en los ojos, y te anota su número directo en el celular.*" },
          { speaker: "Valentina", text: "Me encantó cómo llevaste toda la charla, sin actuar ni apurar nada. Hacía mucho que no me divertía tanto hablando con alguien de verdad." },
          { speaker: "Valentina", text: "Escuchá: me sobraron unos vouchers VIP de la barra de la Costanera que no voy a usar con el grupo. Quedatelos vos, y esta noche escribime por WhatsApp que seguimos donde dejamos." }
        ],
        good: [
          { speaker: "Valentina", text: "*Te sonríe con calidez sincera mientras guarda el celular.*" },
          { speaker: "Valentina", text: "Me caíste súper bien, Ramiro. De verdad me salvaste la tarde del aburrimiento." },
          { speaker: "Valentina", text: "Tomá, te dejo el vuelto de la barra para que te pidas algo rico por el rescate. Capaz nos escribimos después." }
        ],
        neutral: [
          { speaker: "Valentina", text: "*Te dedica una sonrisa correcta pero algo distante.*" },
          { speaker: "Valentina", text: "Un gusto charlar un rato, Ramiro. Que termines bien el día por Carlos Paz." }
        ],
        loss: [
          { speaker: "Valentina", text: "*Cierra la cartera con un gesto seco y apenas niega con la cabeza.*" },
          { speaker: "Valentina", text: "Sabés qué, mejor dejalo ahí. Y el mozo justo viene a cobrar el trago que pediste para hacerte el galán... suerte con eso." }
        ]
      }
    },

    vip_cata: {
      id: "vip_cata",
      speaker: "Catalina",
      preferredStyle: "playful",
      whatsappId: "girl_vip_cata",
      rewards: { jackpot: 28, good: 13, loss: -12 },
      reminders: {
        jackpot: [
          { speaker: "Catalina", text: "Sigo riéndome de nuestra apuesta, Rami. Revisá el WhatsApp cuando puedas que te dejé un mensaje." }
        ],
        good: [
          { speaker: "Catalina", text: "Zafaste bastante bien hoy, eh. Mañana vemos si te animás a la revancha en la Peatonal." }
        ],
        neutral: [
          { speaker: "Catalina", text: "Todo tranqui por ShowBeach, nos vemos en la vuelta." }
        ],
        loss: [
          { speaker: "Catalina", text: "Mmm, hoy no era tu día para el ida y vuelta. Otro día será." }
        ]
      },
      startNode: "c_t1",
      nodes: {
        c_t1: {
          lines: [
            { speaker: "Catalina", text: "*Se baja apenas los lentes de sol para mirarte de arriba a abajo mientras revuelve un trago verde con el sorbete.*" },
            { speaker: "Catalina", text: "A ver... te vi pasar dos veces por esta vereda haciéndote el distraído. Decime: ¿estás buscando algo o simplemente te cuesta decidir cómo arrancar?" }
          ],
          choices: [
            {
              text: "Estaba evaluando si alguien con lentes de sol a la sombra es realmente misteriosa o solo tuvo una noche muy larga.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "c_t2_banter"
            },
            {
              text: "No me cuesta nada decidir, es que me quedé helado de lo diosa que sos y no quería decir una pavada.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "c_t2_flatter"
            },
            {
              text: "Pasé dos veces porque estaba buscando un lugar para comer, no te agrandes tanto.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "c_t2_defensive"
            },
            {
              text: "Un poco de las dos cosas, admito que tenés buen ojo. ¿Vos siempre atendés así a los que pasan?",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "c_t2_banter"
            }
          ]
        },

        c_t2_banter: {
          lines: [
            { speaker: "Catalina", text: "*Suelta una carcajada corta y se apoya los lentes arriba de la cabeza, dejándote ver sus ojos celestes.*" },
            { speaker: "Catalina", text: "Bien jugado. Punto para vos: anoche salí a ShowBeach hasta las seis y hoy estoy sobreviviendo a base de cafeína y actitud. Soy Catalina. ¿Y vos qué rol jugás en esta ciudad? ¿El chico bueno o el problema?" }
          ],
          choices: [
            {
              text: "Chico bueno de lunes a jueves, problema perfectamente administrado los fines de semana. Vos tenés cara de ser peor influencia que yo.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "c_t3_spark"
            },
            {
              text: "Un poco de equilibrio: te puedo armar el mejor plan de la noche y al día siguiente llevarte facturas sin desaparecer.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "c_t3_spark"
            },
            {
              text: "Soy el chico bueno total, cero problemas, re tranquilo y respetuoso siempre.",
              impact: { rapportDelta: 1, tensionDelta: -2, misstepDelta: 0 },
              next: "c_t3_mild"
            },
            {
              text: "El problema definitivo. Las chicas que se meten conmigo nunca se olvidan.",
              impact: { rapportDelta: -2, tensionDelta: 0, misstepDelta: 2 },
              next: "c_t3_challenge"
            }
          ]
        },

        c_t2_flatter: {
          lines: [
            { speaker: "Catalina", text: "*Sonríe de costado, divertida pero poco impresionada.*" },
            { speaker: "Catalina", text: "Ay, qué rápido me pusiste en un pedestal. Ojo que ahí arriba me aburro fácil... ¿tenés algo más picante que halagos de manual?" }
          ],
          choices: [
            {
              text: "Tenés razón, me salió demasiado caballero. Bajemos del pedestal: ese trago verde parece radiactivo, ¿lo elegiste por sabor o porque combinaba con el vestido?",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "c_t3_spark"
            },
            {
              text: "No es de manual si es verdad, Cata. De verdad me encantó tu energía.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 1 },
              next: "c_t3_mild"
            },
            {
              text: "Si querés picante te aguanto cualquier mano a mano de preguntas sin filtro. Arrancá vos si te animás.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "c_t3_challenge"
            }
          ]
        },

        c_t2_defensive: {
          lines: [
            { speaker: "Catalina", text: "*Arquea una ceja y deja el vaso sobre la mesa con un golpe suave.*" },
            { speaker: "Catalina", text: "Uy, qué sensible. Era una broma, campeón. Si te ponés a la defensiva en el minuto uno, no me imagino en una discusión real." }
          ],
          choices: [
            {
              text: "Mala mía, te respondí re seco cuando me estabas tirando buena onda. Te debo una ronda de desempate si me dejás arrancar bien.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "c_t3_challenge"
            },
            {
              text: "No estoy a la defensiva, solo que no me gusta que me chamuyen haciéndose las superadas.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "c_t3_mild"
            },
            {
              text: "Bueno, en una discusión real suelo ganar yo... aunque vos tenés pinta de discutir hasta las cuatro de la mañana.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "c_t3_challenge"
            }
          ]
        },

        c_t3_spark: {
          lines: [
            { speaker: "Catalina", text: "*Se inclina hacia adelante apoyando el mentón en la mano, claramente entretenida.*" },
            { speaker: "Catalina", text: "Me estás cayendo peligrosamente bien, y eso que soy difícil de convencer. Hagamos un juego rápido: tenés diez segundos para adivinar qué es lo que menos me banco en una cita." }
          ],
          choices: [
            {
              text: "Que alguien trate de impresionarte hablando de plata o de sí mismo toda la noche en vez de jugar de igual a igual.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Que te lleven a un lugar aburrido donde no pasa nada y el silencio se vuelva incómodo.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Que no te paguen la cena ni te abran la puerta del auto.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Que lleguen tarde y no te avisen, porque la puntualidad es fundamental.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        c_t3_challenge: {
          lines: [
            { speaker: "Catalina", text: "*Sonríe desafiante mientras cruza los brazos con actitud relajada.*" },
            { speaker: "Catalina", text: "A ver si te la bancás: si apostamos quién elige el próximo plan de hoy, ¿qué ponés sobre la mesa que me haga decir que sí?" }
          ],
          choices: [
            {
              text: "Nada comprado: un recorrido improvisado por los rincones que los turistas no conocen y la condición de que si te aburrís cinco minutos, pago la revancha.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Te pago la mesa VIP entera en Zebra y todo lo que quieras tomar esta noche.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Un café tranquilo en la esquina para charlar de nuestras carreras.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        c_t3_mild: {
          lines: [
            { speaker: "Catalina", text: "*Da un sorbo largo mirando pasar gente por la Peatonal.*" },
            { speaker: "Catalina", text: "Mmm... sos re buen pibe, se nota. Igual acá en la Peatonal todo el mundo anda en modo piloto automático hoy." }
          ],
          choices: [
            {
              text: "Saco el piloto automático entonces: dame cinco minutos y te demuestro que puedo sorprenderte sin hacer papelones.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Sí, está todo muy tranquilo hoy, ideal para descansar un poco.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Pasa que vos sos demasiado exigente con la gente que recién conocés.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        c_t4_intrigued: {
          lines: [
            { speaker: "Catalina", text: "*Te mira con una sonrisa cómplice y te da un toque suave en el brazo.*" },
            { speaker: "Catalina", text: "Okey, ganaste este round, Ramiro. Hacía tiempo que nadie me seguía el ritmo sin achicarse ni hacerse el sobrado. ¿Cómo cerramos esta escena?" }
          ],
          choices: [
            {
              text: "Con misterio justo: pasame tu contacto, hoy a la noche te mando una coordenada y vemos si te animás a aparecer.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Me quedo pegado a vos todo el resto del día para no perderte de vista.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Me voy antes de arruinar mi racha invicta... pero dejame tu número así arreglamos el desempate.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        c_t4_warm: {
          lines: [
            { speaker: "Catalina", text: "*Sonríe divertida mientras acomoda su bolso.*" },
            { speaker: "Catalina", text: "Me hiciste reír, Ramiro. No te fue nada mal considerando que arrancamos en frío." }
          ],
          choices: [
            {
              text: "Eso significa que me gané el derecho a un café o un trago de revancha esta semana. ¿Agendamos?",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Me alegro, Cata. Que sigas disfrutando el finde en ShowBeach.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Entonces dame un beso de premio antes de que te vayas.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        c_t4_guarded: {
          lines: [
            { speaker: "Catalina", text: "*Se vuelve a poner los lentes de sol con una sonrisa amable pero cerrada.*" },
            { speaker: "Catalina", text: "Bueno che, me voy yendo que me esperan en el parador. Todo bien igual." }
          ],
          choices: [
            {
              text: "Dale, pasala genial en el parador. Nos cruzamos por la villa.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Pará, no te vayas así, dejame invitarte algo más para compensar.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        c_t4_cold: {
          lines: [
            { speaker: "Catalina", text: "*Niega despacio con una mueca divertida de resignación.*" },
            { speaker: "Catalina", text: "Uh, qué bajón cómo derrapaste. Mejor dejémoslo acá antes de que empeore." }
          ],
          choices: [
            {
              text: "Fair play, esta la perdí por goleada. Suerte, Cata.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Qué poca onda tenés, al final era puro humo lo tuyo.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Catalina", text: "*Se ríe con ganas, te agrega en el teléfono y te guiña un ojo sin apuro.*" },
          { speaker: "Catalina", text: "Oficialmente aprobaste el casting más difícil de la Peatonal. Me encantó tu cabeza rápida." },
          { speaker: "Catalina", text: "Tomá: me sobraron fichas y consumiciones de ShowBeach VIP de ayer que valen oro. Quedatelas vos, y más tarde chateamos que te quiero ver en persona de nuevo." }
        ],
        good: [
          { speaker: "Catalina", text: "*Te sonríe con buena onda genuina antes de seguir su camino.*" },
          { speaker: "Catalina", text: "Te defendiste muy bien, Rami. Me divertí un rato largo. Tomá esto de apuesta ganada, y si nos volvemos a cruzar vemos cómo sigue." }
        ],
        neutral: [
          { speaker: "Catalina", text: "*Levanta la mano en un saludo relajado.*" },
          { speaker: "Catalina", text: "Un gusto igual, Rami. ¡Que andes bien por la Peatonal!" }
        ],
        loss: [
          { speaker: "Catalina", text: "*Se levanta con elegancia y te deja la cuenta del parador apoyada frente a vos.*" },
          { speaker: "Catalina", text: "Gracias por la charla... y por el trago. La próxima calibrá un poco mejor el timing, ¿dale?" }
        ]
      }
    },

    vip_agustina: {
      id: "vip_agustina",
      speaker: "Agustina",
      preferredStyle: "physical",
      whatsappId: "girl_vip_agustina",
      rewards: { jackpot: 30, good: 14, loss: -14 },
      reminders: {
        jackpot: [
          { speaker: "Agustina", text: "Te quedó pendiente ese brindis privado, Ramiro. Mirá tu WhatsApp cuando te liberes." }
        ],
        good: [
          { speaker: "Agustina", text: "Me gustó tu serenidad hoy. Si pasás mañana por Arístides, charlamos con más calma." }
        ],
        neutral: [
          { speaker: "Agustina", text: "Estoy cerrando cosas del bar, después hablamos. Suerte." }
        ],
        loss: [
          { speaker: "Agustina", text: "Ya nos dijimos todo lo que había que decir. Buenas noches." }
        ]
      },
      startNode: "a_t1",
      nodes: {
        a_t1: {
          lines: [
            { speaker: "Agustina", text: "*Está apoyada junto a la entrada del bar en Arístides con una copa de Malbec. Apenas te acercás, te sostiene la mirada en silencio unos segundos, sin pestañear ni sonreír por compromiso.*" },
            { speaker: "Agustina", text: "La mayoría de los pibes que se frenan acá empiezan con un chiste nervioso o me preguntan qué estoy tomando. Veamos qué hacés vos." }
          ],
          choices: [
            {
              text: "*Le sostenés la mirada con calma, sin apurarte.* No te voy a preguntar qué tomás. Pero tenés pinta de elegir el vino igual que elegís con quién hablar: sin perder el tiempo.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "a_t2_composed"
            },
            {
              text: "Jaja bueno, me sacaste mis dos mejores líneas de entrada. Entonces te pregunto directo: ¿cómo te llamás y qué hacés sola acá?",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "a_t2_honest"
            },
            {
              text: "Yo no soy como la mayoría de los pibes. Si me das dos minutos te vas a olvidar del resto del bar.",
              impact: { rapportDelta: -1, tensionDelta: 1, misstepDelta: 1 },
              next: "a_t2_brag"
            },
            {
              text: "Perdón si te molesté, solo pensé que parecías muy elegante y quería saludarte con respeto.",
              impact: { rapportDelta: 1, tensionDelta: -2, misstepDelta: 0 },
              next: "a_t2_timid"
            }
          ]
        },

        a_t2_composed: {
          lines: [
            { speaker: "Agustina", text: "*Recién ahí dibuja una sonrisa lenta, genuinamente intrigada, y baja apenas la copa.*" },
            { speaker: "Agustina", text: "Qué raro encontrar a alguien que no se apura a llenar el silencio. Soy Agustina, organizo catas y eventos acá en Arístides. Decime una cosa: ¿esa tranquilidad es real o estás actuando?" }
          ],
          choices: [
            {
              text: "Es real, aunque admito que con vos cuesta un poco más no desconcentrarse. Me gusta la gente que va de frente.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "a_t3_tension"
            },
            {
              text: "Cien por ciento real. Aprendí a no correr detrás de nada, ni siquiera de una primera impresión.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "a_t3_tension"
            },
            {
              text: "Un poco de actuación seguro, ¡no todos los días me mira fijo alguien tan imponente!",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "a_t3_recover"
            },
            {
              text: "Nunca actúo con nadie, la gente siempre termina buscando mi aprobación igual.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "a_t3_coldtest"
            }
          ]
        },

        a_t2_honest: {
          lines: [
            { speaker: "Agustina", text: "*Esboza una sonrisa breve, aprobando tu falta de humo.*" },
            { speaker: "Agustina", text: "Al menos sos honesto. Soy Agustina. Estoy haciendo un recreo de diez minutos antes de abrir el salón privado del bar. ¿Vos venías buscando algo puntual en Arístides o solo caminando?" }
          ],
          choices: [
            {
              text: "Venía caminando sin plan fijo, pero a veces los mejores encuentros aparecen justo cuando no estás mirando el reloj.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "a_t3_tension"
            },
            {
              text: "Buscaba un buen lugar para despejarme, pero si la anfitriona tiene diez minutos libres, prefiero aprovecharlos bien.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "a_t3_tension"
            },
            {
              text: "Estaba paseando nomás, viendo los negocios y los bares de la cuadra.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "a_t3_recover"
            }
          ]
        },

        a_t2_brag: {
          lines: [
            { speaker: "Agustina", text: "*Da un sorbo calmo al vino y te mira con frialdad quirúrgica.*" },
            { speaker: "Agustina", text: "Cada vez que un hombre dice 'no soy como la mayoría', suele ser exactamente igual al resto, solo que más ruidoso. Tenés una oportunidad para demostrarme lo contrario sin venderme humo." }
          ],
          choices: [
            {
              text: "Touché. Sonó a frase de película mala. La verdad es mucho más simple: me llamaste la atención de entrada y quise hablar con vos sin vueltas.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "a_t3_tension"
            },
            {
              text: "No necesito demostrarte nada, si querés comprobarlo vení conmigo y si no, te lo perdés vos.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "a_t3_coldtest"
            },
            {
              text: "Bueno, al menos logré que me mires con curiosidad. Decime qué música o qué vino te cambia el humor después de laburar.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "a_t3_recover"
            }
          ]
        },

        a_t2_timid: {
          lines: [
            { speaker: "Agustina", text: "*Suaviza un poco el gesto, aunque pierde chispa rápidamente.*" },
            { speaker: "Agustina", text: "No molestás, tranquilo. Pero no hace falta pedir permiso por existir, ¿eh? Hablame normal." }
          ],
          choices: [
            {
              text: "Tenés razón, me salió demasiado formal. Soy Ramiro. Y sí, tenés una presencia que impone, pero me gusta el desafío.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "a_t3_recover"
            },
            {
              text: "Es que siempre trato de ser muy educado y no incomodar a nadie.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 0 },
              next: "a_t3_coldtest"
            },
            {
              text: "Me convenciste: entonces te pregunto sin filtro, ¿qué te tiene tan pensativa en la puerta del bar?",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "a_t3_recover"
            }
          ]
        },

        a_t3_tension: {
          lines: [
            { speaker: "Agustina", text: "*Da medio paso hacia vos, lo justo para sentir su perfume y bajar el volumen de la charla.*" },
            { speaker: "Agustina", text: "Me gusta cómo sostenés la conversación, Ramiro. Hay algo que casi nadie sabe manejar bien: saber cuándo acercarse y cuándo esperar. ¿Vos de qué lado estás?" }
          ],
          choices: [
            {
              text: "Del lado de leer el momento. Ahora mismo, por ejemplo, sé que estás tan intrigada como yo, pero no hace falta apurar lo que ya está bueno.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Prefiero acercarme siempre y ver qué pasa, la vida es muy corta para dudar.",
              impact: { rapportDelta: 0, tensionDelta: 1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Yo espero siempre a que la otra persona dé todas las señales, para no equivocarme nunca.",
              impact: { rapportDelta: 1, tensionDelta: -2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Depende de la química. Y con vos no hace falta adivinar demasiado: se nota en cómo nos estamos mirando.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        a_t3_recover: {
          lines: [
            { speaker: "Agustina", text: "*Asiente despacio, observándote con atención renovada.*" },
            { speaker: "Agustina", text: "Mejor. Me aburre la gente predecible que repite el mismo guion. Si tuvieras que invitarme a algo esta semana, ¿qué diría algo real sobre vos?" }
          ],
          choices: [
            {
              text: "Una copa en una terraza tranquila de noche, sin música aturdidora, donde podamos hablar mirándonos a los ojos y ver hasta dónde llega la charla.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Al lugar más caro de la zona, pidiendo la mejor botella para que no falte nada.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Donde vos prefieras ir, yo me adapto a lo que te guste.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        a_t3_coldtest: {
          lines: [
            { speaker: "Agustina", text: "*Termina el último trago de su copa y apoya el vaso en la barra exterior.*" },
            { speaker: "Agustina", text: "Tengo que volver adentro a recibir a los invitados. ¿Querías decir algo más antes de que entre?" }
          ],
          choices: [
            {
              text: "Sí: que a pesar del arranque torpe, me encantó cruzarte. Te dejo trabajar tranquila, Agustina.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Que estás desperdiciando una gran noche encerrándote ahí con gente aburrida.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        a_t4_intrigued: {
          lines: [
            { speaker: "Agustina", text: "*Su mirada se vuelve cálida e intensa a la vez; roza apenas tu mano al pasarte una tarjeta negra del salón privado.*" },
            { speaker: "Agustina", text: "No suelo darle mi teléfono personal a nadie en la puerta del bar, Ramiro. Pero vos tenés algo que escasea: presencia real. ¿Qué hacemos con esto?" }
          ],
          choices: [
            {
              text: "Guardo tu tarjeta, terminás tu turno tranquila y hoy a la noche te escribo para que ese brindis sea solo para nosotros dos.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Cancelá el evento ahora mismo y vámonos juntos ya.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Me paso a saludarte al cierre con una botella digna de una sommelier. Andá preparando dos copas.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        a_t4_warm: {
          lines: [
            { speaker: "Agustina", text: "*Sonríe con elegancia mientras acomoda la solapa de su saco.*" },
            { speaker: "Agustina", text: "Me dejaste una muy buena impresión, Ramiro. Tengo que entrar ya, pero fue un buen paréntesis en la noche." }
          ],
          choices: [
            {
              text: "El gusto fue mío, Agustina. Dejame tu contacto y cuando tengas una noche libre repetimos sin reloj.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Éxitos con el evento, nos vemos por Arístides.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Qué lástima, pensé que te iba a poder convencer de escaparte conmigo ahora.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__EVALUATE__"
            }
          ]
        },

        a_t4_guarded: {
          lines: [
            { speaker: "Agustina", text: "*Asiente brevemente mirando hacia la puerta del bar.*" },
            { speaker: "Agustina", text: "Bueno Ramiro, me están haciendo seña de adentro. Que tengas buena noche." }
          ],
          choices: [
            {
              text: "Igualmente, Agustina. Un gusto.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Esperá, ¿no me vas a dejar ni tu Instagram por lo menos?",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        a_t4_cold: {
          lines: [
            { speaker: "Agustina", text: "*Te mira una última vez con absoluta indiferencia.*" },
            { speaker: "Agustina", text: "No perdamos más tiempo los dos. Buenas noches." }
          ],
          choices: [
            {
              text: "Buenas noches, Agustina.",
              impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Igual te hacías la interesante al pedo.",
              impact: { rapportDelta: -3, tensionDelta: -3, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Agustina", text: "*Te sostiene la mirada un instante más con una sonrisa cómplice y guarda tu número en su agenda privada.*" },
          { speaker: "Agustina", text: "Impecable. Seguridad sin ego, escucha real y tensión justa. No sabés lo raro que es encontrar eso." },
          { speaker: "Agustina", text: "Llevate estos pases premium de cata y caja VIP del bar: valen una fortuna en Arístides. Esta noche te escribo por WhatsApp cuando cierren las puertas." }
        ],
        good: [
          { speaker: "Agustina", text: "*Sonríe con elegancia genuina antes de volver al salón.*" },
          { speaker: "Agustina", text: "Me gustaste, Ramiro. Te dejo un voucher de cortesía del bar para cuando pases otra noche con más tiempo." }
        ],
        neutral: [
          { speaker: "Agustina", text: "*Inclina la cabeza con cortesía profesional.*" },
          { speaker: "Agustina", text: "Que disfrutes Arístides, Ramiro. Nos vemos." }
        ],
        loss: [
          { speaker: "Agustina", text: "*Se da vuelta hacia el salón sin apuro y le hace un gesto al encargado de la puerta.*" },
          { speaker: "Agustina", text: "El señor se encarga del cubierto de ingreso que quedó pendiente. Que tengas buena noche." }
        ]
      }
    },

    // =========================================================================
    // MAÑANA - COSTANERA: Sofi (Runner / Directa y energética)
    // =========================================================================
    vip_sofi_fit: {
      id: "vip_sofi_fit",
      nodePrefix: "sf_",
      speaker: "Sofi",
      preferredStyle: "playful",
      whatsappId: "girl_vip_sofi_fit",
      rewards: { jackpot: 24, good: 11, loss: -10 },
      reminders: {
        jackpot: [
          { speaker: "Sofi", text: "Me quedó alta energía después de cruzarte, Rami. Revisá el WhatsApp que te dejé la propuesta del trote." }
        ],
        good: [
          { speaker: "Sofi", text: "Buena onda charlar un rato antes de estirar. Mañana seguro nos vemos temprano por el lago." }
        ],
        neutral: [
          { speaker: "Sofi", text: "Sigo con las pasadas antes de que suba el sol. ¡Éxitos hoy!" }
        ],
        loss: [
          { speaker: "Sofi", text: "Perdón pero me pongo los auriculares de nuevo, estoy entrenando en serio." }
        ]
      },
      startNode: "sf_t1",
      nodes: {
        sf_t1: {
          lines: [
            { speaker: "Sofi", text: "*Está elongando junto a la baranda de la Costanera con top deportivo y el pelo recogido, recién salida de correr frente al San Roque. Se saca un auricular al verte frenar.*" },
            { speaker: "Sofi", text: "A esta hora acá solo hay jubilados, perros sueltos o gente volviendo de gira. Vos tenés cara de estar en un punto medio raro." }
          ],
          choices: [
            {
              text: "Dormí poco, pero al menos no me crucé ningún perro bravo todavía. ¿Vos venís a entrenar posta o a hacer quedar mal al resto de la ciudad?",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "sf_t2_banter"
            },
            {
              text: "La verdad salí temprano a caminar un poco porque me gusta la paz de la Costanera antes de que se llene de gente.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "sf_t2_calm"
            },
            {
              text: "Recién arranco el día, pero verte elongar así me despertó mejor que tres cafés dobles.",
              impact: { rapportDelta: -1, tensionDelta: 1, misstepDelta: 1 },
              next: "sf_t2_tryhard"
            },
            {
              text: "Perdón si te corté la rutina, solo pasaba por acá y quise saludar.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "sf_t2_calm"
            }
          ]
        },

        sf_t2_banter: {
          lines: [
            { speaker: "Sofi", text: "*Se ríe suelta mientras toma un sorbo de su botella térmica, mirándote con chispa.*" },
            { speaker: "Sofi", text: "Un poco de las dos cosas. Hice 8K bordeando el lago y ahora necesito un café fuerte antes de arrancar el estudio. Soy Sofi. ¿Vos te animarías a aguantarme el ritmo o te rendís en el primer kilómetro?" }
          ],
          choices: [
            {
              text: "En los primeros tres kilómetros seguro te sigo hablando; en el quinto ya te pediría tregua con dignidad. Igual en un café te doy pelea.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "sf_t3_spark"
            },
            {
              text: "Te aguanto los 8K sin transpirar, corro todos los días y entreno durísimo.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "sf_t3_test"
            },
            {
              text: "La verdad soy más de futsal que de fondo, pero por buena compañía me pongo las zapatillas mañana mismo.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "sf_t3_spark"
            },
            {
              text: "Ni loco corro 8 kilómetros, prefiero quedarme mirando el lago sentado.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "sf_t3_mild"
            }
          ]
        },

        sf_t2_calm: {
          lines: [
            { speaker: "Sofi", text: "*Asiente amable, acomodándose la colita del pelo, todavía con el reloj marcando el pulso.*" },
            { speaker: "Sofi", text: "Sí, a las ocho esto es otro Carlos Paz. Yo aprovecho antes de que el calor me derrita. ¿Vivís por acá o viniste de escapada?" }
          ],
          choices: [
            {
              text: "Vivo acá y conozco el mejor café escondido a tres cuadras, lejos de los turistas. Si te pinta una pausa post-trote, te lo presento.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "sf_t3_spark"
            },
            {
              text: "Vivo por el barrio, estudiando Ingeniería. A veces necesito salir temprano para ordenar ideas.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "sf_t3_mild"
            },
            {
              text: "Vivo acá, pero nunca me cruzo a nadie tan linda entrenando a esta hora.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 1 },
              next: "sf_t3_test"
            }
          ]
        },

        sf_t2_tryhard: {
          lines: [
            { speaker: "Sofi", text: "*Frunce apenas el ceño con una media sonrisa irónica, sin dejar de estirar.*" },
            { speaker: "Sofi", text: "Mmm, arrancaste bastante acelerado para las nueve de la mañana. ¿Siempre tirás piropos de gimnasio así de entrada?" }
          ],
          choices: [
            {
              text: "Mala mía, sonó más pesado de lo que quería. Reseteo: soy Ramiro, y posta respeto a cualquiera que corra con este sol.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "sf_t3_test"
            },
            {
              text: "Solo digo la verdad, si te molesta un halago honesto capaz sos demasiado seria.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "sf_t3_mild"
            },
            {
              text: "Me salió impulsivo, lo admito. Si me das dos minutos te muestro que también sé charlar normal.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "sf_t3_test"
            }
          ]
        },

        sf_t3_spark: {
          lines: [
            { speaker: "Sofi", text: "*Se ríe y guarda los auriculares en el bolsillo del short, claramente ya sin apuro por irse.*" },
            { speaker: "Sofi", text: "Me cae bien la gente que no se toma demasiado en serio pero tampoco se achica. Decime la posta, Ramiro: ¿qué hacés cuando no estás rescatando tu mañana en la Costanera?" }
          ],
          choices: [
            {
              text: "Entre Ingeniería Aeronáutica, futsal a la noche y sobrevivir a amigos delirantes no me aburro nunca. Aunque hoy me hiciste replantear el horario de despertarme.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Estudio bastante y ayudo en casa, trato de llevar una vida súper ordenada y tranquila.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Busco planes nuevos todos los días, y justo me faltaba una compañera con energía real para salir de la rutina.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Nada que te impresione demasiado, la verdad soy medio colgado con mis cosas.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        sf_t3_test: {
          lines: [
            { speaker: "Sofi", text: "*Te mira de costado evaluándote con una sonrisa rápida.*" },
            { speaker: "Sofi", text: "Bueno, al menos tenés reflejos para remontar. Una pregunta rápida: desayuno ideal después de entrenar, ¿qué elegís sin dudar?" }
          ],
          choices: [
            {
              text: "Café frío con hielo, tostadas con palta y alguien con quien reírse antes de que empiece el caos del día.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Batido proteico sin azúcar, avena pesada en balanza y cero grasas.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Lo que vos pidas, yo te invito lo que quieras del menú.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        sf_t3_mild: {
          lines: [
            { speaker: "Sofi", text: "*Mira el reloj deportivo y empieza a trotar suavemente en el lugar para no enfriarse.*" },
            { speaker: "Sofi", text: "Che, me voy a enfriar si me quedo quieta mucho rato. ¿Vos seguís caminando por acá?" }
          ],
          choices: [
            {
              text: "Te acompaño dos cuadras al trote suave y si no me desmayo me contás dónde hacés el mejor café frío de la villa.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Sí, sigo dando vueltas tranqui. ¡Que tengas lindo entrenamiento!",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Pará un minuto más, no te vayas justo cuando empezábamos a hablar.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        sf_t4_intrigued: {
          lines: [
            { speaker: "Sofi", text: "*Sonríe abierta, con las mejillas encendidas por el sol y la buena química, y saca el celular de la banda del brazo.*" },
            { speaker: "Sofi", text: "Mirá que no suelo frenar mi rutina por nadie, Ramiro. Pero con vos la mañana arrancó diez puntos. ¿Cómo coordinamos ese café o esa revancha?" }
          ],
          choices: [
            {
              text: "Pasame tu número: mañana te espero al final de tus 8K con un café helado, y el fin de semana te desafío a algo más divertido que elongar.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Dame tu WhatsApp ahora y hoy a la tarde ya te paso a buscar por tu casa.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Anotame tu contacto, hoy te escribo sin apuro y vemos qué día combinamos horarios.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        sf_t4_warm: {
          lines: [
            { speaker: "Sofi", text: "*Te sonríe con buena energía mientras vuelve a colocarse un auricular.*" },
            { speaker: "Sofi", text: "Me caíste muy bien, Rami. Hacía falta cruzar gente despierta a esta hora." }
          ],
          choices: [
            {
              text: "Si me dejás tu contacto, te invito ese café frío cuando termines de estudiar esta semana. Sin compromiso.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Igualmente Sofi, ¡buen resto de entrenamiento!",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Quedate cinco minutos más, seguro podés estirar después.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__EVALUATE__"
            }
          ]
        },

        sf_t4_guarded: {
          lines: [
            { speaker: "Sofi", text: "*Asiente cordial y retoma la postura para seguir corriendo.*" },
            { speaker: "Sofi", text: "Bueno che, me voy antes de perder el ritmo. ¡Nos vemos!" }
          ],
          choices: [
            {
              text: "Dale Sofi, metele que el día está buenísimo. Un gusto.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "¿En serio no me dejás ni tu Instagram después de charlar?",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        sf_t4_cold: {
          lines: [
            { speaker: "Sofi", text: "*Se pone los dos auriculares con un gesto seco y ni baja la mirada.*" },
            { speaker: "Sofi", text: "Bueno, suerte con tu día. Sigo entrenando." }
          ],
          choices: [
            {
              text: "Tenés razón, te corté el entrenamiento mal. Suerte, Sofi.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Qué mala onda, para correr tan temprano estás re tensa.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Sofi", text: "*Te agenda en el teléfono con una sonrisa luminosa y te choca el puño con complicidad.*" },
          { speaker: "Sofi", text: "Me encantó tu onda fresca, cero chamuyo barato y pura chispa. Me sobró un pase de club deportivo y vouchers del parador de jugos de la Costanera: quedatelos vos." },
          { speaker: "Sofi", text: "Más tarde mirá tu WhatsApp que te mando horario para ese café helado." }
        ],
        good: [
          { speaker: "Sofi", text: "*Te sonríe con genuina simpatía antes de retomar el trote.*" },
          { speaker: "Sofi", text: "Qué buena onda cruzarte, Rami. Tomá este voucher del parador para el desayuno, capaz nos cruzamos mañana temprano." }
        ],
        neutral: [
          { speaker: "Sofi", text: "*Levanta la mano saludando mientras retoma su paso.*" },
          { speaker: "Sofi", text: "Un gusto igual, ¡que tengas buen día por la Costanera!" }
        ],
        loss: [
          { speaker: "Sofi", text: "*Resopla con fastidio y sigue corriendo sin mirar atrás; en el apuro tirás tu botella al piso y te toca pagar una nueva en el kiosco.*" },
          { speaker: "Sofi", text: "La próxima dejá entrenar a la gente en paz, ¿dale?" }
        ]
      }
    },

    // =========================================================================
    // NOCHE - COSTANERA: Lola (DJ / Eléctrica, intuitiva y nocturna)
    // =========================================================================
    vip_lola_dj: {
      id: "vip_lola_dj",
      nodePrefix: "ld_",
      speaker: "Lola",
      preferredStyle: "physical",
      whatsappId: "girl_vip_lola_dj",
      rewards: { jackpot: 29, good: 13, loss: -13 },
      reminders: {
        jackpot: [
          { speaker: "Lola", text: "Te dejé pase de cabina en el WhatsApp, Rami. Cuando aflojes con la calle, vení a escuchar el cierre." }
        ],
        good: [
          { speaker: "Lola", text: "Buena vibra la tuya de recién. Si pasás otra noche por la Costanera, seguimos la charla." }
        ],
        neutral: [
          { speaker: "Lola", text: "Estoy probando unos tracks antes de subir a cabina, nos vemos." }
        ],
        loss: [
          { speaker: "Lola", text: "Me voy a hacer prueba de sonido, suerte por ahí." }
        ]
      },
      startNode: "ld_t1",
      nodes: {
        ld_t1: {
          lines: [
            { speaker: "Lola", text: "*Está apoyada frente a las luces violetas del lago con auriculares profesionales colgados al cuello y un top brillante. Te mira de arriba a abajo al ritmo de un bajo lejano.*" },
            { speaker: "Lola", text: "En diez minutos entro a pasar música, así que decime algo mejor que '¿qué género tocás?' porque esa pregunta ya la contesté veinte veces hoy." }
          ],
          choices: [
            {
              text: "No te voy a preguntar qué tocás. Te pregunto cuál es ese tema que ponés a las cuatro de la mañana cuando querés que nadie se quiera ir.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "ld_t2_groove"
            },
            {
              text: "Qué exigente arrancaste. Entonces no pregunto nada: me quedo mirando el lago con vos y vemos quién habla primero.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "ld_t2_groove"
            },
            {
              text: "Uy perdón, justo te iba a preguntar eso y qué onda la fiesta de hoy.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "ld_t2_flat"
            },
            {
              text: "Con esa facha de DJ seguro hacés bailar hasta a los peces del San Roque, sos una bomba.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "ld_t2_cliche"
            }
          ]
        },

        ld_t2_groove: {
          lines: [
            { speaker: "Lola", text: "*Se le ilumina la mirada y sonríe de lado, girando hacia vos con los brazos apoyados atrás.*" },
            { speaker: "Lola", text: "Me gusta. Un edit de house hipnótico que baja las luces y te hace olvidar el celular. Soy Lola. Y vos tenés pinta de conocer la noche de Carlos Paz pero no de ser el típico chamuyero de barra." }
          ],
          choices: [
            {
              text: "Soy más de elegir bien con quién comparto el momento que de gritarle a veinte personas en una pista. Y hoy tenés una energía que corta el ruido.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "ld_t3_vibe"
            },
            {
              text: "Estudio Ingeniería Aeronáutica, así que sé distinguir entre ruido y buena frecuencia. Lo tuyo claramente suena afinado.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "ld_t3_vibe"
            },
            {
              text: "Es que soy muy tímido en los boliches, prefiero quedarme afuera mirando el agua.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 0 },
              next: "ld_t3_cool"
            },
            {
              text: "La noche acá me pertenece, conozco a todos los patovicas y entro gratis a donde quiero.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "ld_t3_test"
            }
          ]
        },

        ld_t2_flat: {
          lines: [
            { speaker: "Lola", text: "*Suelta una risa corta, entre divertida y un poco distraída.*" },
            { speaker: "Lola", text: "Por lo menos sos sincero. Paso melodic house en el parador de la Costanera. ¿Vos venís a escuchar música en serio o solo a dar vueltas?" }
          ],
          choices: [
            {
              text: "Vine dando vueltas, pero si la DJ tiene buen gusto me quedo a ver si sos tan buena en cabina como intimidando en la vereda.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "ld_t3_vibe"
            },
            {
              text: "Me encanta el melodic house, escucho todo el día mientras estudio.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "ld_t3_cool"
            },
            {
              text: "La verdad vine buscando un trago barato y buena compañía.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "ld_t3_test"
            }
          ]
        },

        ld_t2_cliche: {
          lines: [
            { speaker: "Lola", text: "*Levanta una ceja con una mueca divertida de haber escuchado eso cien veces.*" },
            { speaker: "Lola", text: "Qué piropo de las tres de la mañana... y recién son las once. ¿Tenés conversación real o solo frases de catálogo?" }
          ],
          choices: [
            {
              text: "Me quemaste rápido, acepto el golpe. Te la hago simple: soy Ramiro, y me dio curiosidad alguien que se toma diez minutos sola antes de prender fuego una pista.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "ld_t3_test"
            },
            {
              text: "Si te ponés así por un halago, no me quiero imaginar cuando alguien te pide un tema.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "ld_t3_cool"
            },
            {
              text: "Tengo conversación de sobra, pero solo si me dejás elegir el próximo trago después de tu set.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "ld_t3_test"
            }
          ]
        },

        ld_t3_vibe: {
          lines: [
            { speaker: "Lola", text: "*Se acerca medio paso mientras el viento del lago le mueve el pelo; te sostiene la mirada sin apuro.*" },
            { speaker: "Lola", text: "Me gusta tu pulso, Ramiro. Cuando bajo de cabina a las tres suelo tener la cabeza a mil y cero ganas de charlas vacías. ¿Qué hacés vos cuando la ciudad ya se durmió?" }
          ],
          choices: [
            {
              text: "Caminar sin ruido por la orilla, buena música bajita y alguien que todavía tenga ganas de hablar de verdad hasta que salga el sol.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Improvisar el after: un par de tragos tranquilos lejos de la gente y ver qué pasa cuando nadie nos apura.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Me voy a dormir temprano porque al otro día tengo que estudiar.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Seguirla fuerte en cualquier boliche hasta que cierren todo.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        ld_t3_test: {
          lines: [
            { speaker: "Lola", text: "*Mira las luces de la cabina a lo lejos y vuelve a enfocarte con una media sonrisa.*" },
            { speaker: "Lola", text: "Me quedan tres minutos antes de subir. Convenceme en una frase de por qué debería dejarte un pase atrás de la consola." }
          ],
          choices: [
            {
              text: "Porque no te voy a pedir ningún tema ni sacarme fotos: solo voy a escuchar el set y cobrarte esa charla pendiente cuando bajes.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Porque soy el mejor público que vas a tener en toda la noche y te voy a hacer el aguante.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Porque si no me lo das te vas a quedar con la duda toda la noche.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        ld_t3_cool: {
          lines: [
            { speaker: "Lola", text: "*Se acomoda los auriculares sobre el hombro, ya con la mente en la consola.*" },
            { speaker: "Lola", text: "Ya me están haciendo señas desde la cabina, Rami. Fue un recreo corto pero tranqui." }
          ],
          choices: [
            {
              text: "Andá a romperla arriba. Si cuando terminás querés bajar revoluciones sin caretas alrededor, te invito algo tranquilo.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Éxitos con el set, Lola. Que suene lindo.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Esperá un segundo, dame tu contacto antes de que subas.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        ld_t4_intrigued: {
          lines: [
            { speaker: "Lola", text: "*Desliza una pulsera negra de acceso a cabina en tu muñeca rozándote la piel con intención.*" },
            { speaker: "Lola", text: "Hace meses que nadie me cambia el clima antes de tocar, Ramiro. Guardá esta pulsera... y decime cómo terminamos la madrugada." }
          ],
          choices: [
            {
              text: "Escucho el cierre desde un costado, y cuando apagues las luces nos perdemos hacia el muelle solos. Escribime cuando bajes.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Subo con vos ahora mismo a la cabina y no me despego en todo el show.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Te dejo brillar en tu set y después te espero afuera con algo frío para bajar el ritmo juntos.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        ld_t4_warm: {
          lines: [
            { speaker: "Lola", text: "*Te guiña un ojo con calma mientras camina un paso hacia la entrada del deck.*" },
            { speaker: "Lola", text: "Buena charla, Ramiro. Me gustó que no fuerces nada." }
          ],
          choices: [
            {
              text: "Lo mismo digo, Lola. Dejame tu contacto así la próxima noche nos cruzamos sin reloj.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Rompela en la consola, nos vemos por la Costanera.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Dame un beso de buena suerte antes de subir.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        ld_t4_guarded: {
          lines: [
            { speaker: "Lola", text: "*Te hace un saludo breve con la mano mientras revisa su pendrive de música.*" },
            { speaker: "Lola", text: "Me toca entrar ya. Que disfrutes la noche." }
          ],
          choices: [
            {
              text: "Éxitos arriba, Lola. Buenas noches.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "¿Ni una pulsera VIP me vas a tirar después de charlar tanto?",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        ld_t4_cold: {
          lines: [
            { speaker: "Lola", text: "*Niega apenas con una sonrisa helada y se da media vuelta hacia la puerta VIP.*" },
            { speaker: "Lola", text: "Cero sintonía hoy. Seguí de largo, ¿sí?" }
          ],
          choices: [
            {
              text: "Fair play, no era la noche. Éxitos en cabina.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Seguro ni pasás buena música igual.",
              impact: { rapportDelta: -3, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Lola", text: "*Te sonríe con intensidad magnética y te anota su WhatsApp directo mientras te pasa un sobre con pases backstage.*" },
          { speaker: "Lola", text: "Pura frecuencia limpia vos, Ramiro. Quedate con estos vouchers de barra VIP que nos da la productora, y apenas termine el set te escribo." }
        ],
        good: [
          { speaker: "Lola", text: "*Te sonríe con buena energía antes de subir al escenario.*" },
          { speaker: "Lola", text: "Buen cruce, Rami. Tomá unas consumiciones de cabina que me sobraron, capaz nos vemos más tarde." }
        ],
        neutral: [
          { speaker: "Lola", text: "*Inclina la cabeza con cortesía profesional.*" },
          { speaker: "Lola", text: "Nos vemos por la noche de Carlos Paz, Ramiro." }
        ],
        loss: [
          { speaker: "Lola", text: "*Le hace una seña al seguridad de la puerta VIP, que te cobra el ingreso que quedaste debiendo en el sector.*" },
          { speaker: "Lola", text: "El señor paga la entrada general. Buenas noches." }
        ]
      }
    },

    // =========================================================================
    // MAÑANA - PEATONAL: Camila (Barista de especialidad / Cálida y observadora)
    // =========================================================================
    vip_cami_cafe: {
      id: "vip_cami_cafe",
      nodePrefix: "cc_",
      speaker: "Camila",
      preferredStyle: "sincere",
      whatsappId: "girl_vip_cami_cafe",
      rewards: { jackpot: 25, good: 12, loss: -11 },
      reminders: {
        jackpot: [
          { speaker: "Camila", text: "Te guardé un grano especial de Colombia, Rami. Revisá tu WhatsApp cuando puedas." }
        ],
        good: [
          { speaker: "Camila", text: "Qué lindo rato el de hoy, Rami. Cuando pases temprano por la Peatonal te preparo otro flat white." }
        ],
        neutral: [
          { speaker: "Camila", text: "Se llenó el café de golpe, ¡te veo en la vuelta!" }
        ],
        loss: [
          { speaker: "Camila", text: "Disculpá, tengo pedidos esperando en la barra." }
        ]
      },
      startNode: "cc_t1",
      nodes: {
        cc_t1: {
          lines: [
            { speaker: "Camila", text: "*Está afuera de una cafetería de especialidad en la Peatonal, con delantal de lino crema y una taza humeante. Te mira con una sonrisa suave y atenta.*" },
            { speaker: "Camila", text: "Tengo la teoría de que puedo adivinar cómo viene el día de alguien solo por cómo camina por la Peatonal antes de las diez. El tuyo viene con demasiadas pestañas abiertas en la cabeza." }
          ],
          choices: [
            {
              text: "Me leíste entero en tres segundos. Y vos tenés pinta de haber tomado ya dos espressos y aun así seguir siendo la persona más tranquila de la cuadra.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "cc_t2_warm"
            },
            {
              text: "Ponele que sí, pero si me adivinás qué café suelo pedir te invito una ronda cuando salgas de tu turno.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cc_t2_warm"
            },
            {
              text: "No creas, estoy re relajado. Solo me frené porque sentí olor a café rico... y bueno, vos ayudás bastante.",
              impact: { rapportDelta: 0, tensionDelta: 1, misstepDelta: 1 },
              next: "cc_t2_tease"
            },
            {
              text: "Sí, ando con mil trámites y cosas de la facultad. Qué linda mañana igual, ¿no?",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "cc_t2_safe"
            }
          ]
        },

        cc_t2_warm: {
          lines: [
            { speaker: "Camila", text: "*Se ríe bajito, genuinamente encantada, y apoya la taza en la barra de madera.*" },
            { speaker: "Camila", text: "Voy por el segundo flat white, culpable. Soy Camila, armo la carta de café acá. A vos te pongo un cortado doble sin azúcar... aunque capaz me sorprendés con algo más raro." }
          ],
          choices: [
            {
              text: "Acertaste casi todo: negro fuerte y sin vueltas. Aunque confieso que si me recomendás algo tuyo, te dejo elegir por mí.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cc_t3_depth"
            },
            {
              text: "Soy Ramiro. Y sí, suelo ir a lo simple... salvo cuando alguien me despierta curiosidad de verdad.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cc_t3_depth"
            },
            {
              text: "En realidad tomo mate cocido con mi abuela, el café caro me parece un robo.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "cc_t3_guarded"
            },
            {
              text: "Exacto, cortado doble. Qué buena intuición tenés, Camila.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "cc_t3_safe"
            }
          ]
        },

        cc_t2_tease: {
          lines: [
            { speaker: "Camila", text: "*Ladea la cabeza con una sonrisa pícara pero tranquila.*" },
            { speaker: "Camila", text: "Miralo qué rápido para mezclar el café con el chamuyo. Igual te la dejo pasar si me decís algo que no digas en piloto automático." }
          ],
          choices: [
            {
              text: "Sin piloto automático entonces: me gusta la gente que cuida los detalles de lo que hace. Se nota que disfrutás este lugar.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "cc_t3_depth"
            },
            {
              text: "No es piloto automático, sos la barista más linda de toda Córdoba.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 1 },
              next: "cc_t3_guarded"
            },
            {
              text: "Te propongo un trato: me preparás el café que más te guste y a cambio te cuento una historia real de Ingeniería que no te va a aburrir.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "cc_t3_depth"
            }
          ]
        },

        cc_t2_safe: {
          lines: [
            { speaker: "Camila", text: "*Sonríe cordial, mirando pasar a los primeros turistas por la vereda.*" },
            { speaker: "Camila", text: "Sí, está precioso el clima antes del mediodía. ¿Qué estás estudiando?" }
          ],
          choices: [
            {
              text: "Ingeniería Aeronáutica. Vivo rodeado de números, así que encontrar alguien con conversación cálida acá fue el mejor desvío de la mañana.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cc_t3_depth"
            },
            {
              text: "Ingeniería Aeronáutica, mucho cálculo y pocas horas de sueño.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "cc_t3_safe"
            },
            {
              text: "Ingeniería, pero la verdad no quiero aburrirte con cosas aburridas mías.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 1 },
              next: "cc_t3_guarded"
            }
          ]
        },

        cc_t3_depth: {
          lines: [
            { speaker: "Camila", text: "*Se apoya en el marco de la ventana del café, mucho más cerca y relajada, mirándote a los ojos.*" },
            { speaker: "Camila", text: "Qué lindo cruzarse con alguien presente de verdad, Ramiro. Acá la gente pasa apurada sacando fotos de la taza y ni mira quién tiene enfrente. Cuando salgo del turno al mediodía siempre busco un rincón nuevo para desconectar." }
          ],
          choices: [
            {
              text: "Conozco una sombra frente al río donde no llega el ruido de la Peatonal. Si te pinta, paso cuando cierres la barra y llevamos algo rico.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Te entiendo mil. Yo también valoro mucho esos ratos sin apuro... aunque con vos me parece que el tiempo pasaría demasiado rápido.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Sí, la gente hoy vive pegada al teléfono, es un bajón total.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Bueno, cuando salgas venite directo a mi casa así desconectás del todo.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        cc_t3_safe: {
          lines: [
            { speaker: "Camila", text: "*Revisa la máquina de espresso que empieza a calentar adentro.*" },
            { speaker: "Camila", text: "Me quedan unos minutos antes de que entren las mesas de las diez. ¿Sos de venir seguido por acá?" }
          ],
          choices: [
            {
              text: "Antes pasaba de largo; ahora me parece que acabás de darme un muy buen motivo para frenar más seguido.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "De vez en cuando, cuando ando por el centro haciendo cosas.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Si me das tu número vengo todos los días a verte.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        cc_t3_guarded: {
          lines: [
            { speaker: "Camila", text: "*Recoge la taza vacía con educación pero tomando medio paso hacia adentro.*" },
            { speaker: "Camila", text: "Bueno, ya tengo que volver atrás de la máquina antes de que se junte fila." }
          ],
          choices: [
            {
              text: "Te dejo laburar tranquila, Camila. Mala mía si arranqué descalibrado; la próxima paso a probar tu café recomendado en serio.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Dale, no te quito más tiempo. ¡Buen turno!",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Pará, no te escondas adentro que todavía no me diste tu Instagram.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        cc_t4_intrigued: {
          lines: [
            { speaker: "Camila", text: "*Escribe su número en una servilleta de papel kraft con una sonrisa cálida y cómplice.*" },
            { speaker: "Camila", text: "No sé qué hiciste, Ramiro, pero me cambiaste la mañana entera. Guardá esto y decime a qué hora me rescatás de la Peatonal." }
          ],
          choices: [
            {
              text: "Apenas te saques el delantal escribime: llevo buena charla, cero celular en la mesa y ganas de seguir conociéndote sin apuro.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Ahora te escribo veinte mensajes para que no te olvides de mí durante el turno.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Lo guardo como tesoro. Hoy a la tarde coordinamos tranquilo ese paseo.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        cc_t4_warm: {
          lines: [
            { speaker: "Camila", text: "*Te sonríe con dulzura genuina desde la puerta del local.*" },
            { speaker: "Camila", text: "Qué buen rato, Ramiro. Me alegro de haber salido a tomar aire justo cuando pasabas." }
          ],
          choices: [
            {
              text: "Hagamos que no sea casualidad la próxima: dejame tu contacto y esta semana te invito a otro lugar lejos de tu trabajo.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Un placer, Camila. ¡Que tengas un turno tranquilo!",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Escapate diez minutos ahora conmigo, no va a pasar nada.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__EVALUATE__"
            }
          ]
        },

        cc_t4_guarded: {
          lines: [
            { speaker: "Camila", text: "*Asiente amable acomodando las tazas en la bandeja.*" },
            { speaker: "Camila", text: "Bueno Ramiro, entro a abrir el turno. ¡Que tengas lindo día!" }
          ],
          choices: [
            {
              text: "Igualmente Camila, éxitos con la barra.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "¿En serio no me regalás ni un café después de hablar tanto?",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        cc_t4_cold: {
          lines: [
            { speaker: "Camila", text: "*Vuelve hacia el mostrador con un gesto cortés pero completamente cerrado.*" },
            { speaker: "Camila", text: "Tengo que trabajar. Que sigas bien." }
          ],
          choices: [
            {
              text: "Disculpá la molestia, buen turno.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Qué susceptible, solo quería charlar un poco.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Camila", text: "*Te entrega un sobre con tickets de degustación de la cafetería y te sonríe con brillo en los ojos.*" },
          { speaker: "Camila", text: "Me encantó tu calma y cómo escuchás de verdad. Quedate estos vouchers de la casa, y cuando aflojes el ritmo mirá el WhatsApp que te escribo." }
        ],
        good: [
          { speaker: "Camila", text: "*Te despide con una sonrisa tibia y sincera.*" },
          { speaker: "Camila", text: "Gracias por la charla, Rami. Tomá este voucher de café de especialidad, nos vemos otro día por la Peatonal." }
        ],
        neutral: [
          { speaker: "Camila", text: "*Te saluda amablemente antes de volver atrás de la barra.*" },
          { speaker: "Camila", text: "Que tengas una linda mañana, Ramiro." }
        ],
        loss: [
          { speaker: "Camila", text: "*Señala la cuenta del café especial que pediste para hacer tiempo y vuelve al mostrador sin mirarte.*" },
          { speaker: "Camila", text: "Te dejo el ticket en la mesa. Buen día." }
        ]
      }
    },

    // =========================================================================
    // NOCHE - PEATONAL: Martina (Productora de moda / Sofisticada y exigente)
    // =========================================================================
    vip_martu_vip: {
      id: "vip_martu_vip",
      nodePrefix: "mv_",
      speaker: "Martina",
      preferredStyle: "playful",
      whatsappId: "girl_vip_martu_vip",
      rewards: { jackpot: 30, good: 14, loss: -13 },
      reminders: {
        jackpot: [
          { speaker: "Martina", text: "Me hiciste reír más que toda la mesa del desfile. Chequeá el WhatsApp cuando te liberes." }
        ],
        good: [
          { speaker: "Martina", text: "Muy buen intercambio hoy, Ramiro. Capaz nos cruzamos mañana con más calma." }
        ],
        neutral: [
          { speaker: "Martina", text: "Estoy coordinando un shooting para mañana, ¡nos vemos!" }
        ],
        loss: [
          { speaker: "Martina", text: "Estoy ocupada con la producción, buenas noches." }
        ]
      },
      startNode: "mv_t1",
      nodes: {
        mv_t1: {
          lines: [
            { speaker: "Martina", text: "*Está bajo las luces cálidas de la Peatonal nocturna con vestido azul noche y un clutch dorado, contestando un audio corto. Guarda el teléfono y te observa con elegancia afilada.*" },
            { speaker: "Martina", text: "Acabo de salir de un cóctel lleno de gente hablando de sí misma en tercera persona. Por favor decime que vos sí tenés tema propio." }
          ],
          choices: [
            {
              text: "Ramiro promete no hablar en tercera persona ni una vez. Aunque si venís escapando de egos inflados, la Peatonal a la noche es terreno peligroso.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "mv_t2_wit"
            },
            {
              text: "Qué mal la pasaste entonces. Contame qué era el evento, me intriga saber de qué escapaste.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "mv_t2_polite"
            },
            {
              text: "Por suerte llegué yo para salvarte la noche, conmigo nunca te vas a aburrir.",
              impact: { rapportDelta: -1, tensionDelta: 1, misstepDelta: 1 },
              next: "mv_t2_ego"
            },
            {
              text: "Te entiendo, a mí tampoco me gustan esos eventos caretas.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "mv_t2_polite"
            }
          ]
        },

        mv_t2_wit: {
          lines: [
            { speaker: "Martina", text: "*Suelta una sonrisa genuina y se acomoda un aro brillante, claramente entretenida.*" },
            { speaker: "Martina", text: "Ok, bien resuelto. Soy Martina, produzco desfiles y campañas de verano acá. Te hago una prueba rápida: ¿qué te llama más la atención de alguien cuando recién la conocés?" }
          ],
          choices: [
            {
              text: "Si tiene sentido del humor propio y sabe cuándo mirar a los ojos en serio. El resto es escenografía.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "mv_t3_spark"
            },
            {
              text: "Que sea alguien buena persona, sencilla y que no le importe lo superficial.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "mv_t3_safe"
            },
            {
              text: "Primero la presencia, obvio — y vos tenés de sobra — pero si no me desafía un poco en la charla pierdo el interés rápido.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "mv_t3_spark"
            },
            {
              text: "Que se arregle espectacular como vos, se nota cuando alguien cuida la imagen.",
              impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 1 },
              next: "mv_t3_test"
            }
          ]
        },

        mv_t2_polite: {
          lines: [
            { speaker: "Martina", text: "*Asiente suave, todavía con guardia elegante.*" },
            { speaker: "Martina", text: "Un lanzamiento de marca acá cerca. Mucho champagne tibio y pocas charlas reales. ¿Vos salís mucho por el centro a la noche?" }
          ],
          choices: [
            {
              text: "Solo cuando aparece un buen motivo. Y admito que frenarme a charlar con alguien con esa mirada tan filosa ya mejoró bastante el promedio.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "mv_t3_spark"
            },
            {
              text: "Cada tanto con amigos, depende si hay fútbol o algún plan tranquilo.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "mv_t3_safe"
            },
            {
              text: "No mucho, prefiero quedarme en casa tranquilo.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 0 },
              next: "mv_t3_safe"
            }
          ]
        },

        mv_t2_ego: {
          lines: [
            { speaker: "Martina", text: "*Te dedica una mirada irónica de arriba a abajo, impecable.*" },
            { speaker: "Martina", text: "Justo hablábamos de egos inflados y apareciste vos con capa de superhéroe. ¿Tenés algo real detrás de esa entrada?" }
          ],
          choices: [
            {
              text: "Touché, me regalé solo. Bajo la capa: soy Ramiro, y la posta es que me pareció mucho más interesante charlar con vos que seguir caminando.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "mv_t3_test"
            },
            {
              text: "No es ego si es verdad, dame diez minutos y lo comprobás.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "mv_t3_safe"
            },
            {
              text: "Tengo humor para bancarme el golpe, eso ya me pone arriba de la mitad del cóctel.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "mv_t3_test"
            }
          ]
        },

        mv_t3_spark: {
          lines: [
            { speaker: "Martina", text: "*Inclina la cabeza con una chispa divertida y da medio paso hacia vos.*" },
            { speaker: "Martina", text: "Qué peligroso que sos, Ramiro: parecés relajado pero tirás cada línea en el ángulo justo. Si tuvieras que cambiar mi cóctel aburrido por un plan tuyo de madrugada, ¿cuál vendés?" }
          ],
          choices: [
            {
              text: "Un bar tranquilo lejos de las cámaras, un gin bien preparado y una apuesta: el primero que mire el celular paga la ronda.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Caminata por la Costanera sin tacones — si te animás — y helado artesanal a medianoche.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Te llevo al lugar más exclusivo que elijas y pedimos la mejor mesa.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Lo que vos tengas ganas de hacer, yo te acompaño sin drama.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        mv_t3_test: {
          lines: [
            { speaker: "Martina", text: "*Te observa con curiosidad renovada, jugando con el cierre del clutch.*" },
            { speaker: "Martina", text: "Aprobaste la recuperación. Decime algo honesto: ¿qué es lo que más te aburre en una noche de salida?" }
          ],
          choices: [
            {
              text: "Las charlas donde todo el mundo actúa para la foto en vez de disfrutar con quien tiene al lado.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "La música demasiado fuerte que no deja escuchar nada.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Que la gente sea demasiado exigente para aceptar una invitación.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        mv_t3_safe: {
          lines: [
            { speaker: "Martina", text: "*Mira un mensaje en la pantalla bloqueada y suspira despacio.*" },
            { speaker: "Martina", text: "Me está esperando el auto a media cuadra, Ramiro. Igual estuvo ameno cambiar de aire un minuto." }
          ],
          choices: [
            {
              text: "Entonces te dejo ir sin escena: pero si esta semana querés una charla sin poses ni prensa, dejame tu contacto y lo armamos.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Que descanses Martina, un gusto conocerte.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Cancelá el auto y quedate un rato más conmigo.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        mv_t4_intrigued: {
          lines: [
            { speaker: "Martina", text: "*Sonríe despacio, con una seguridad seductora, y te extiende su tarjeta personal con su número escrito a mano atrás.*" },
            { speaker: "Martina", text: "Me ganaste el duelo de cintura, Ramiro. Hace rato nadie me desarmaba el guion tan bien. ¿Cómo seguimos esto?" }
          ],
          choices: [
            {
              text: "Mañana te escribo con lugar y hora para ese gin sin celulares. Prepará una buena historia, porque no acepto respuestas de revista.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Dame un beso ahora antes de que subas al auto así no te olvidás de mí.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Guardo tu tarjeta y esta noche te mando mensaje cuando ya estés tranquila lejos del evento.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        mv_t4_warm: {
          lines: [
            { speaker: "Martina", text: "*Te sonríe con estilo y calidez antes de dar un paso hacia la avenida.*" },
            { speaker: "Martina", text: "Me salvaste del aburrimiento del cóctel, Ramiro. Muy buena charla." }
          ],
          choices: [
            {
              text: "Si me pasás tu contacto, te debo una revancha con mejor bebida que champagne tibio.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Un placer Martina, éxitos con tus desfiles de temporada.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "¿No me podés conseguir entradas gratis para tus eventos?",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        mv_t4_guarded: {
          lines: [
            { speaker: "Martina", text: "*Asiente con elegancia distante mientras busca las llaves en su clutch.*" },
            { speaker: "Martina", text: "Bueno Ramiro, me retiro. Buenas noches." }
          ],
          choices: [
            {
              text: "Buenas noches, Martina. Un gusto.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Esperá, no seas tan fría y dejame tu WhatsApp.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        mv_t4_cold: {
          lines: [
            { speaker: "Martina", text: "*Levanta la mano para llamar a su chofer sin siquiera volver a mirarte.*" },
            { speaker: "Martina", text: "No estamos en la misma sintonía. Que tengas buena noche." }
          ],
          choices: [
            {
              text: "Buenas noches, Martina.",
              impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Al final eras igual de careta que los del evento.",
              impact: { rapportDelta: -3, tensionDelta: -3, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Martina", text: "*Sonríe con brillo cómplice, te pasa su contacto y te deja unos vouchers VIP de la marca.*" },
          { speaker: "Martina", text: "Impecable de principio a fin, Ramiro. Quedate estos pases de la producción que no uso, y revisá tu WhatsApp cuando te liberes." }
        ],
        good: [
          { speaker: "Martina", text: "*Te sonríe con aprobación genuina antes de irse.*" },
          { speaker: "Martina", text: "Me gustaste, Rami. Tomá este voucher del sponsor por rescatarme la noche, nos cruzamos pronto." }
        ],
        neutral: [
          { speaker: "Martina", text: "*Hace un gesto elegante de despedida.*" },
          { speaker: "Martina", text: "Un gusto, Ramiro. Buenas noches." }
        ],
        loss: [
          { speaker: "Martina", text: "*Se aleja en silencio mientras el mozo de la terraza te trae la cuenta de los tragos que pediste para hacerte el importante.*" },
          { speaker: "Martina", text: "La próxima medí un poco mejor las palabras. Chau." }
        ]
      }
    },

    // =========================================================================
    // MAÑANA - ARÍSTIDES: Juli (Artista / Creativa, irónica y curiosa)
    // =========================================================================
    vip_juli_art: {
      id: "vip_juli_art",
      nodePrefix: "ja_",
      speaker: "Juli",
      preferredStyle: "sincere",
      whatsappId: "girl_vip_juli_art",
      rewards: { jackpot: 26, good: 12, loss: -11 },
      reminders: {
        jackpot: [
          { speaker: "Juli", text: "Sigo pensando en ese boceto que me inspiraste, Rami. Mirá el WhatsApp cuando puedas." }
        ],
        good: [
          { speaker: "Juli", text: "Estuvo re linda la charla de hoy. Si pasás mañana temprano por Arístides, traé buena onda." }
        ],
        neutral: [
          { speaker: "Juli", text: "Estoy terminando un cuadro antes de que cambie la luz, ¡nos vemos!" }
        ],
        loss: [
          { speaker: "Juli", text: "Perdón, necesito silencio para dibujar ahora." }
        ]
      },
      startNode: "ja_t1",
      nodes: {
        ja_t1: {
          lines: [
            { speaker: "Juli", text: "*Está sentada en el escalón de una galería de Arístides con un cuaderno de bocetos, boina bordó y manchas de acrílico en los dedos. Levanta la mirada con curiosidad genuina.*" },
            { speaker: "Juli", text: "Quédate quieto dos segundos... tenés justo la expresión de alguien que está a punto de tomar una muy buena o muy pésima decisión. ¿Cuál de las dos es?" }
          ],
          choices: [
            {
              text: "Si me estás dibujando gratis, claramente fue una gran decisión pasar por acá. Aunque aviso que salgo mejor cuando me río que posando serio.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "ja_t2_muse"
            },
            {
              text: "Hoy viene todo bastante caótico, así que te diría cincuenta y cincuenta. ¿Qué estás dibujando con tanta concentración?",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "ja_t2_muse"
            },
            {
              text: "Depende de si la chica de la boina me deja ver ese cuaderno o me echa primero.",
              impact: { rapportDelta: 1, tensionDelta: 2, misstepDelta: 0 },
              next: "ja_t2_play"
            },
            {
              text: "Jaja no, solo venía caminando mirando los bares, no me dibujes que salgo horrible.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "ja_t2_shy"
            }
          ]
        },

        ja_t2_muse: {
          lines: [
            { speaker: "Juli", text: "*Se ríe suave y gira apenas el cuaderno para mostrarte líneas rápidas de la calle y una silueta parecida a vos.*" },
            { speaker: "Juli", text: "Soy Juli, ilustro y pinto murales. Me encanta Arístides a la mañana porque todavía tiene olor a pintura fresca y cero humo de noche. ¿Vos sos de mirar los detalles o pasás rápido por la vida?" }
          ],
          choices: [
            {
              text: "Estudio Ingeniería, así que vivo mirando cómo encajan las piezas... pero hoy me frené por algo bastante menos técnico: tu mirada cuando pintás.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "ja_t3_connect"
            },
            {
              text: "A veces voy demasiado rápido, por eso me cayó tan bien frenar acá. Tenés una mano zarpada para capturar la calle.",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "ja_t3_connect"
            },
            {
              text: "La verdad paso bastante rápido, no entiendo mucho de arte ni de pintura.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 1 },
              next: "ja_t3_guarded"
            },
            {
              text: "Solo me fijo en los detalles cuando hay alguien tan linda sosteniendo el lápiz.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "ja_t3_test"
            }
          ]
        },

        ja_t2_play: {
          lines: [
            { speaker: "Juli", text: "*Cierra apenas el cuaderno sobre el pecho con una sonrisa traviesa.*" },
            { speaker: "Juli", text: "El cuaderno no se muestra gratis, señor atrevido. Primero tenés que pagarme con una confesión honesta o una historia rara de esta ciudad." }
          ],
          choices: [
            {
              text: "Confesión honesta: arranqué la mañana perdido buscando resolver mil quilombos, y en dos minutos me diste ganas de tirar la agenda y quedarme acá.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "ja_t3_connect"
            },
            {
              text: "Te pago mejor: si me dejás espiar dos páginas, te llevo a conocer un mirador de las sierras que parece pintado a mano.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "ja_t3_connect"
            },
            {
              text: "No tengo historias raras, mi vida es bastante normal y tranquila.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 0 },
              next: "ja_t3_guarded"
            }
          ]
        },

        ja_t2_shy: {
          lines: [
            { speaker: "Juli", text: "*Sonríe tierna pero baja el lápiz despacio.*" },
            { speaker: "Juli", text: "Tranqui, no muerdo ni te voy a exponer en un museo. Igual la gente tímida a veces es la más interesante cuando se suelta." }
          ],
          choices: [
            {
              text: "Tenés razón, me achiqué al pedo. Soy Ramiro. Si me prometés no hacerme nariz gigante, te dejo terminar el boceto mientras charlamos.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "ja_t3_connect"
            },
            {
              text: "Gracias, soy bastante reservado al principio con desconocidos.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "ja_t3_guarded"
            },
            {
              text: "Es que me pone incómodo que me miren fijo sin avisar.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "ja_t3_guarded"
            }
          ]
        },

        ja_t3_connect: {
          lines: [
            { speaker: "Juli", text: "*Te mira con calidez auténtica, girando un lápiz entre los dedos manchados de violeta.*" },
            { speaker: "Juli", text: "Me gusta la mezcla tuya, Ramiro: cabeza de ingeniero pero con sensibilidad real. Si pintara un cuadro sobre una cita ideal, tendría que tener algo fuera de libreto. ¿Vos qué pondrías?" }
          ],
          choices: [
            {
              text: "Cero restaurante formal: una manta al atardecer con buena música, algo rico para tomar y tiempo para hablar sin mirar el reloj.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Tu taller lleno de música, dos copas de vino y yo intentando pintar algo horrible mientras te reís de mí.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Ir al cine y después comer una pizza en un lugar conocido.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Un hotel de lujo con todo pago para no preocuparse por nada.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        ja_t3_test: {
          lines: [
            { speaker: "Juli", text: "*Se ríe bajito negando con la cabeza, divertida pero poniéndote a prueba.*" },
            { speaker: "Juli", text: "Sos rápido con el halago, eh. Pero decime algo que de verdad te apasione, sin pensar en quedar bien conmigo." }
          ],
          choices: [
            {
              text: "Entender cómo vuela algo pesado contra toda lógica y diseñar cosas que funcionen de verdad. Cuando me meto en eso me olvido del mundo... igual que vos con el lápiz.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Pasarla bien con mis amigos y conocer chicas copadas como vos.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Me gusta el deporte y estudiar, nada demasiado loco.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        ja_t3_guarded: {
          lines: [
            { speaker: "Juli", text: "*Guarda los lápices en su cartuchera de lona mirando la luz del sol.*" },
            { speaker: "Juli", text: "Bueno, ya cambió la luz de la calle y me tengo que ir al taller." }
          ],
          choices: [
            {
              text: "Te dejo seguir con tu obra, Juli. Pero si te pinta cambiar pintura por un café al atardecer esta semana, me encantaría ver en qué termina ese boceto.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Éxitos en el taller, ¡nos vemos por Arístides!",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Qué rápida te vas, apenas hablamos dos minutos.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        ja_t4_intrigued: {
          lines: [
            { speaker: "Juli", text: "*Arranca suavemente una esquina de papel del cuaderno, dibuja una pequeña estrella junto a su número y te lo acerca con una sonrisa tímida e intensa.*" },
            { speaker: "Juli", text: "Hace mucho que nadie me inspiraba tanto en diez minutos, Ramiro. ¿Qué hacemos con este boceto sin terminar?" }
          ],
          choices: [
            {
              text: "Lo terminamos esta semana en persona: llevo el vino, vos ponés la música y vemos si me enseñás a pintar sin arruinar el lienzo.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Lo enmarco ahora y te escribo cada hora para recordarte que nos veamos.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Lo guardo bien y hoy a la tarde te escribo para coordinar ese atardecer tranquilo.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        ja_t4_warm: {
          lines: [
            { speaker: "Juli", text: "*Te sonríe con ternura creativa mientras se cuelga la mochila al hombro.*" },
            { speaker: "Juli", text: "Qué lindo cruce, Rami. Me dejaste re buena energía para pintar hoy." }
          ],
          choices: [
            {
              text: "Dejame tu contacto así te invito un café esta semana y me contás cómo quedó el mural.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Un gusto enorme Juli, que salga increíble ese cuadro.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Regalame el dibujo así me llevo un recuerdo tuyo.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__EVALUATE__"
            }
          ]
        },

        ja_t4_guarded: {
          lines: [
            { speaker: "Juli", text: "*Cierra su cuaderno y te saluda con cortesía tranquila.*" },
            { speaker: "Juli", text: "Bueno Ramiro, me voy al taller. ¡Que andes bien!" }
          ],
          choices: [
            {
              text: "Que tengas una gran mañana, Juli.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Ni el dibujo me mostraste bien, qué misteriosa.",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        ja_t4_cold: {
          lines: [
            { speaker: "Juli", text: "*Se levanta con gesto seco y abraza su cuaderno.*" },
            { speaker: "Juli", text: "Mejor seguimos cada uno en lo suyo. Chau." }
          ],
          choices: [
            {
              text: "Tenés razón, te corté la inspiración. Suerte, Juli.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Qué dramática para hacer unos garabatos.",
              impact: { rapportDelta: -3, tensionDelta: -3, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Juli", text: "*Te sonríe con una chispa dulce y cómplice, y te pasa un par de pases de la galería cultural que cotizan fuerte en Arístides.*" },
          { speaker: "Juli", text: "Me encantó hablar con alguien tan real, Ramiro. Quedate estos vouchers de la muestra y revisá tu WhatsApp más tarde." }
        ],
        good: [
          { speaker: "Juli", text: "*Te despide con una sonrisa cálida y auténtica.*" },
          { speaker: "Juli", text: "Gracias por la charla linda, Rami. Tomá este voucher de la galería por la buena onda, nos vemos pronto." }
        ],
        neutral: [
          { speaker: "Juli", text: "*Levanta la mano en un saludo tranquilo.*" },
          { speaker: "Juli", text: "Un gusto charlar un rato, ¡que tengas lindo día!" }
        ],
        loss: [
          { speaker: "Juli", text: "*Se aleja en silencio mientras sin querer pisás su paleta de pintura y te toca pagarle el pomo en la artística de al lado.*" },
          { speaker: "Juli", text: "Uff, mejor mirá por dónde pisás la próxima." }
        ]
      }
    },

    // =========================================================================
    // TARDE - ARÍSTIDES: Clara (Sommelier / Serena, sensual y selectiva)
    // =========================================================================
    vip_clara_wine: {
      id: "vip_clara_wine",
      nodePrefix: "cw_",
      speaker: "Clara",
      preferredStyle: "physical",
      whatsappId: "girl_vip_clara_wine",
      rewards: { jackpot: 28, good: 13, loss: -12 },
      reminders: {
        jackpot: [
          { speaker: "Clara", text: "Te reservé esa copa en la cava privada, Ramiro. Mirá tu WhatsApp cuando puedas." }
        ],
        good: [
          { speaker: "Clara", text: "Muy buen paladar y mejor charla hoy. Cuando pases otra tarde por Arístides, brindamos." }
        ],
        neutral: [
          { speaker: "Clara", text: "Estoy recibiendo unas cajas de Mendoza, después hablamos." }
        ],
        loss: [
          { speaker: "Clara", text: "Tengo que volver a la cava. Buenas tardes." }
        ]
      },
      startNode: "cw_t1",
      nodes: {
        cw_t1: {
          lines: [
            { speaker: "Clara", text: "*Está en la terraza de una vinoteca en Arístides, vestida en tono borgoña, haciendo girar suavemente una copa de tinto al sol de la tarde. Al verte frenar, apoya la mirada en vos con una calma magnética.*" },
            { speaker: "Clara", text: "La gente suele intimidarse con el vino porque cree que tiene que usar palabras difíciles. A mí me alcanza con saber si alguien sabe disfrutar sin apuro. ¿Vos de qué lado estás?" }
          ],
          choices: [
            {
              text: "Cero palabras difíciles: si un vino — o una conversación — te hace bajar el ritmo del resto del día, es bueno. Y acá claramente no hay apuro.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cw_t2_depth"
            },
            {
              text: "No soy experto en cepas, pero sé reconocer cuando alguien disfruta lo que hace. ¿Qué estás probando ahí?",
              impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 },
              next: "cw_t2_depth"
            },
            {
              text: "Yo sé muchísimo de vinos, solo tomo reservas caros de Mendoza.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "cw_t2_pretend"
            },
            {
              text: "Yo soy más de cerveza o Fernet, pero linda tarde para tomar algo acá.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "cw_t2_plain"
            }
          ]
        },

        cw_t2_depth: {
          lines: [
            { speaker: "Clara", text: "*Dibuja una sonrisa lenta y genuina, invitándote con un leve gesto a acercarte a la mesa.*" },
            { speaker: "Clara", text: "Exactamente esa respuesta buscaba. Es un Cabernet Franc del Valle de Uco. Soy Clara, sommelier de esta vinoteca. Decime algo: ¿qué te frena en seco cuando venís caminando a mil?" }
          ],
          choices: [
            {
              text: "Una buena canción, un atardecer limpio... y alguien que te mira sin estar pensando en la próxima notificación del teléfono.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cw_t3_allure"
            },
            {
              text: "La curiosidad. Cuando veo a alguien tan segura en su propio ritmo, me dan ganas de saber qué historia trae.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cw_t3_allure"
            },
            {
              text: "El cansancio de la facultad, a veces necesito sentarme cinco minutos.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "cw_t3_mild"
            },
            {
              text: "Ver una mujer tan elegante tomando vino sola en una terraza.",
              impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 1 },
              next: "cw_t3_test"
            }
          ]
        },

        cw_t2_pretend: {
          lines: [
            { speaker: "Clara", text: "*Da un sorbo sereno con una sonrisa apenas irónica.*" },
            { speaker: "Clara", text: "Interesante. Los que más hablan de etiquetas caras suelen ser los que menos disfrutan la copa. ¿Querés probar de nuevo sin intentar impresionarme?" }
          ],
          choices: [
            {
              text: "Me descubriste al toque. La verdad sé poco de vinos, pero me intrigaste vos y quise estar a la altura. Arranco honesto: soy Ramiro.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cw_t3_test"
            },
            {
              text: "No intento impresionar a nadie, simplemente tengo buen gusto.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "cw_t3_mild"
            },
            {
              text: "Tenés razón, bajemos el humo: recomendame una copa que te guste a vos y te escucho.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "cw_t3_test"
            }
          ]
        },

        cw_t2_plain: {
          lines: [
            { speaker: "Clara", text: "*Sonríe amable, aunque con un dejo distante.*" },
            { speaker: "Clara", text: "Un buen Fernet tiene su lugar, obvio. Pero acá nos gusta tomarnos el tiempo para los matices. ¿Sos de Carlos Paz?" }
          ],
          choices: [
            {
              text: "Sí, y aunque ame un buen Fernet con amigos, con vos me animo a descubrir esos matices si me hacés de guía.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "cw_t3_allure"
            },
            {
              text: "Sí, vivo por la zona hace años, estudiando Ingeniería.",
              impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 },
              next: "cw_t3_mild"
            },
            {
              text: "Sí, pero nunca entro a estas vinotecas porque me parecen medio caretas.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "cw_t3_mild"
            }
          ]
        },

        cw_t3_allure: {
          lines: [
            { speaker: "Clara", text: "*Baja suavemente la voz y te sostiene la mirada por encima del borde de la copa.*" },
            { speaker: "Clara", text: "Tenés una presencia muy serena, Ramiro. Casi nadie sabe sostener una pausa sin ponerse nervioso. Si abrimos una botella buena esta noche, ¿qué preferís: una mesa llena de gente o un rincón para dos?" }
          ],
          choices: [
            {
              text: "Un rincón para dos, luz baja y sin apuro. Con vos una mesa llena sería desperdiciar la mejor parte.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Para dos, obvio. Pero dejame elegir la música de fondo así ponemos a prueba tu criterio en otra cosa.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Con amigos siempre es más divertido y relajado.",
              impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Directo a tu departamento sin perder tiempo en bares.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        cw_t3_test: {
          lines: [
            { speaker: "Clara", text: "*Inclina la cabeza con una media sonrisa aprobatoria.*" },
            { speaker: "Clara", text: "La honestidad suma mucho más que fingir. Decime una cosa real: ¿qué hace que una noche sea inolvidable para vos?" }
          ],
          choices: [
            {
              text: "Esa sensación de que pasaron tres horas y parecieron diez minutos, porque la química y la charla fluyen solas.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Buena comida, buen vino y un lugar elegante.",
              impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Terminar besándonos sin decir una palabra más.",
              impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        cw_t3_mild: {
          lines: [
            { speaker: "Clara", text: "*Deja la copa sobre la mesa y mira hacia el salón interior.*" },
            { speaker: "Clara", text: "En cinco minutos llega un grupo para la degustación de las siete, Ramiro." }
          ],
          choices: [
            {
              text: "Te dejo recibirlos tranquila. Pero si después querés una degustación sin protocolo, me encantaría invitarte una copa esta semana.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Éxitos con la cata, Clara. Fue un gusto.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__MOOD_BRANCH__"
            },
            {
              text: "Dejá que los atienda otro y quedate acá conmigo.",
              impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 },
              next: "__MOOD_BRANCH__"
            }
          ]
        },

        cw_t4_intrigued: {
          lines: [
            { speaker: "Clara", text: "*Desliza una tarjeta borgoña sobre la mesa, rozando tus dedos con deliberada suavidad.*" },
            { speaker: "Clara", text: "Pocas tardes me sorprenden así, Ramiro. Cuando termine la cata de hoy me quedo libre... ¿cómo cerramos este brindis?" }
          ],
          choices: [
            {
              text: "Terminás tu turno tranquila y hoy a la noche te escribo: reservá dos copas en ese rincón tranquilo, del resto me encargo yo.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Te espero sentado en la puerta mirando el reloj hasta que salgas.",
              impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            },
            {
              text: "Guardo tu número y coordinamos esta noche sin apuro. Me quedé con ganas de seguir esa charla.",
              impact: { rapportDelta: 1, tensionDelta: 1, misstepDelta: 0 },
              next: "__EVALUATE__"
            }
          ]
        },

        cw_t4_warm: {
          lines: [
            { speaker: "Clara", text: "*Te sonríe con calidez refinada antes de levantarse.*" },
            { speaker: "Clara", text: "Fue una pausa deliciosa en la tarde, Ramiro. Gracias por la compañía." }
          ],
          choices: [
            {
              text: "El gusto fue mío, Clara. Dejame tu contacto y cuando tengas una noche libre repetimos sin reloj.",
              impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Éxitos con el grupo, nos vemos por Arístides.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Dame un beso en la mejilla antes de entrar al menos.",
              impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 },
              next: "__EVALUATE__"
            }
          ]
        },

        cw_t4_guarded: {
          lines: [
            { speaker: "Clara", text: "*Inclina la cabeza con cortesía impecable.*" },
            { speaker: "Clara", text: "Bueno Ramiro, debo volver a la cava. Buenas tardes." }
          ],
          choices: [
            {
              text: "Buenas tardes, Clara. Un placer.",
              impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "¿No me dejás ni tu WhatsApp después de todo?",
              impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        },

        cw_t4_cold: {
          lines: [
            { speaker: "Clara", text: "*Recoge su copa con frialdad serena y vuelve hacia la vinoteca.*" },
            { speaker: "Clara", text: "Mejor dejémoslo acá. Buenas tardes." }
          ],
          choices: [
            {
              text: "Buenas tardes, Clara.",
              impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 },
              next: "__EVALUATE__"
            },
            {
              text: "Mucho vino caro pero poca onda al final.",
              impact: { rapportDelta: -3, tensionDelta: -3, misstepDelta: 2 },
              next: "__EVALUATE__"
            }
          ]
        }
      },
      outcomes: {
        jackpot: [
          { speaker: "Clara", text: "*Te sonríe con complicidad elegante y te entrega un pase exclusivo de la cava junto a su contacto directo.*" },
          { speaker: "Clara", text: "Presencia, calma y timing perfecto, Ramiro. Quedate estos vouchers de degustación privada y revisá el WhatsApp cuando caiga la noche." }
        ],
        good: [
          { speaker: "Clara", text: "*Te dedica una sonrisa sincera antes de volver al salón.*" },
          { speaker: "Clara", text: "Muy linda charla, Ramiro. Te dejo este voucher de cortesía de la vinoteca para cuando vuelvas." }
        ],
        neutral: [
          { speaker: "Clara", text: "*Asiente con elegancia serena.*" },
          { speaker: "Clara", text: "Que disfrutes la tarde por Arístides, Ramiro." }
        ],
        loss: [
          { speaker: "Clara", text: "*Le hace un gesto al encargado de terraza, que se acerca con la cuenta de la copa degustada.*" },
          { speaker: "Clara", text: "El señor abona el servicio de mesa. Buenas tardes." }
        ]
      }
    },

    // =========================================================================
    // CÓRDOBA CAPITAL & BUENOS AIRES — NEW FLIRTABLE GIRLS (ANTI-A-SPAM!)
    // =========================================================================
    vip_cba_agus: {
      id: "vip_cba_agus",
      name: "Agus (Nueva Córdoba)",
      nodePrefix: "ca_",
      preferredStyle: "playful",
      whatsappId: "girl_vip_cba_agus",
      rewards: { jackpot: 24, good: 11, loss: -10 },
      reminders: {
        jackpot: [{ speaker: "Agus", text: "Che ingeniero, quedé re manija con tu charla del Buen Pastor. Revisá el WhatsApp 😉🥃" }],
        good: [{ speaker: "Agus", text: "Buena onda cruzarte por Nueva Córdoba, Rami. Si volvés por la facu chiflame." }],
        neutral: [{ speaker: "Agus", text: "Estoy cerrando una entrega de Arquitectura, nos vemos por la Yrigoyen." }],
        loss: [{ speaker: "Agus", text: "Jaja dejá, mejor seguí caminando tranquilo." }]
      },
      startNode: "ca_t1",
      nodes: {
        ca_t1: {
          lines: [
            { speaker: "Agus", text: "*Está sentada en las escalinatas del Buen Pastor con un tubo de planos y un fernet helado. Te mira de arriba a abajo con una sonrisa pícara.*" },
            { speaker: "Agus", text: "Pará... esa cara de turista con exceso de confianza no es de Nueva Córdoba. ¿Sos carlospacense perdido o venís a rendir un final?" }
          ],
          choices: [
            { text: "Soy un pobre turista perdido, por favor ayudame que sos hermosa.", impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 2 }, next: "ca_t2_cold" },
            { text: "Carlospacense en misión aeroespacial, pero frené porque alguien acá está estudiando Arquitectura con un fernet a las cinco de la tarde. Mis respetos.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "ca_t2_hot" },
            { text: "Vine a pasear un rato por Córdoba, lindo lugar el Buen Pastor.", impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 }, next: "ca_t2_mid" }
          ]
        },
        ca_t2_hot: {
          lines: [
            { speaker: "Agus", text: "*Se ríe tapándose la boca y te hace lugar en el escalón.*" },
            { speaker: "Agus", text: "Jajaja caradura total. Soy Agus. Mirá, acá pasan cincuenta chamuyeros por hora y todos tiran la misma frase de catálogo. ¿Vos qué tenés de distinto, ingeniero?" }
          ],
          choices: [
            { text: "Que no necesito frase de catálogo: me senté acá porque tenés chispa, y si me dejás probar ese fernet te digo en dos segundos si está bien tirado o es agua sucia.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Soy muy bueno, trabajador y te trataría como una princesa.", impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 1 }, next: "__MOOD_BRANCH__" },
            { text: "Que manejo un cohete y tengo plata.", impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 }, next: "__MOOD_BRANCH__" }
          ]
        },
        ca_t2_mid: {
          lines: [
            { speaker: "Agus", text: "*Asiente divertida mientras gira el vaso.*" },
            { speaker: "Agus", text: "Qué respuesta prolijita, che. Soy Agus. ¿Siempre hablás como folleto turístico o te animás a decirme qué te hizo frenar justo acá?" }
          ],
          choices: [
            { text: "Solo estaba mirando la fuente de agua, nada más.", impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "La fuente está linda, pero la arquitecta con actitud de dueña de Nueva Córdoba llamaba bastante más la atención.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__MOOD_BRANCH__" }
          ]
        },
        ca_t2_cold: {
          lines: [
            { speaker: "Agus", text: "*Arquea una ceja divertida.*" },
            { speaker: "Agus", text: "Ay no, qué verso más viejo hermano... te doy una sola chance de remontarla sin dar vergüenza ajena." }
          ],
          choices: [
            { text: "Mala mía, me salió modo abuelo. Arranquemos de cero: soy Ramiro, y ese fernet tiene mejor pinta que cualquier plano que tengas ahí.", impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Bueno perdón, solo te dije un piropo lindo.", impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 }, next: "__MOOD_BRANCH__" }
          ]
        },
        ca_t4_intrigued: {
          lines: [
            { speaker: "Agus", text: "*Te pasa el vaso mirándote fijo con brillo en los ojos.*" },
            { speaker: "Agus", text: "Aprobaste el parcial, Ramiro. Hoy a la noche salgo con mis amigas por la Yrigoyen, pero antes tengo una hora libre... ¿cerramos plan?" }
          ],
          choices: [
            { text: "Pasame tu WhatsApp ahora y nos vemos en una terraza tranqui antes de tus amigas. Cero vueltas.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__EVALUATE__" },
            { text: "Si querés te acompaño a hacer la cola del boliche con tus amigas.", impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 }, next: "__EVALUATE__" }
          ]
        },
        ca_t4_warm: {
          lines: [{ speaker: "Agus", text: "Me caíste diez puntos, Ramiro. ¿Nos pasamos el contacto para la próxima que bajes a Córdoba?" }],
          choices: [
            { text: "Obvio Agus, agendame y la próxima el fernet lo preparo yo.", impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 }, next: "__EVALUATE__" },
            { text: "Dale, si me acuerdo te escribo.", impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 }, next: "__EVALUATE__" }
          ]
        },
        ca_t4_guarded: {
          lines: [{ speaker: "Agus", text: "Bueno Rami, me tengo que ir a entregar la maqueta. Suerte por Córdoba." }],
          choices: [
            { text: "Éxitos con la entrega, Agus.", impact: { rapportDelta: 1, tensionDelta: 0, misstepDelta: 0 }, next: "__EVALUATE__" },
            { text: "Dale tirame tu número aunque sea.", impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 }, next: "__EVALUATE__" }
          ]
        },
        ca_t4_cold: {
          lines: [{ speaker: "Agus", text: "*Agarra el tubo de planos* Qué denso che, suerte encontrando el GPS." }],
          choices: [{ text: "Chau.", impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 1 }, next: "__EVALUATE__" }]
        }
      },
      outcomes: {
        jackpot: [{ speaker: "Agus", text: "🔥 ¡Qué crack saliste! Agendame que ya te escribo por WhatsApp y te paso unas Ortizas que gané en una rifa de la facu." }],
        good: [{ speaker: "Agus", text: "Linda charla Ramiro! Quedate este vuelto de la fotocopiadora de la UNC y nos vemos por Nueva Córdoba." }],
        neutral: [{ speaker: "Agus", text: "Suerte paseando por la ciudad, che." }],
        loss: [{ speaker: "Agus", text: "*Se va riéndose con sus amigas* ¡Pagale el hielo al kiosquero por hacerme perder tiempo!" }]
      }
    },

    vip_cba_cami: {
      id: "vip_cba_cami",
      name: "Cami (La Cañada)",
      nodePrefix: "cc_",
      preferredStyle: "direct",
      whatsappId: "girl_vip_cba_cami",
      rewards: { jackpot: 24, good: 11, loss: -10 },
      reminders: {
        jackpot: [{ speaker: "Cami", text: "Che piloto, quedó pendiente esa vuelta en skate por La Cañada. Mirá el WhatsApp 🛹🔥" }],
        good: [{ speaker: "Cami", text: "Qué buena onda tenés, Rami. Cuando pases por el Centro chiflame." }],
        neutral: [{ speaker: "Cami", text: "Todo tranqui bajo las tipas de La Cañada." }],
        loss: [{ speaker: "Cami", text: "Seguí tu camino campeón." }]
      },
      startNode: "cc_t1",
      nodes: {
        cc_t1: {
          lines: [
            { speaker: "Cami", text: "*Apoya el skate contra el muro de piedra de La Cañada y se saca los auriculares mirándote de reojo.*" },
            { speaker: "Cami", text: "Ojo que casi me chocás mirando para arriba, flaco. ¿Qué buscás por La Cañada, a la Pelada de la Cañada o a alguien interesante?" }
          ],
          choices: [
            { text: "Ay perdón, no te vi! ¿Te lastimé? Disculpame mil veces.", impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 1 }, next: "cc_t2_mid" },
            { text: "Iba buscando leyendas urbanas, pero una piba con skate escuchando cuarteto bajo las tipas le gana por goleada a cualquier fantasma.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "cc_t2_hot" },
            { text: "Te estaba mirando a vos porque sos la más linda de Córdoba.", impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 2 }, next: "cc_t2_cold" }
          ]
        },
        cc_t2_hot: {
          lines: [
            { speaker: "Cami", text: "*Suelta una risa franca y te choca el puño.*" },
            { speaker: "Cami", text: "Bien ahí, reflejos rápidos. Soy Cami. Me aburren los tipos que hablan media hora sin animarse a proponer nada. ¿Vos sos de hablar o de activar?" }
          ],
          choices: [
            { text: "De activar sin vueltas: te invito un café helado acá a la vuelta y me enseñás un truco en esa tabla antes de que baje el sol.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Depende del día, a veces me gusta quedarme pensando tranquilo.", impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Soy puro chamuyo, pero igual caés seguro.", impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 }, next: "__MOOD_BRANCH__" }
          ]
        },
        cc_t2_mid: {
          lines: [{ speaker: "Cami", text: "Tranqui que no me tocaste ni el cordón, jajaja. Soy Cami. Decime algo con más sangre, dale." }],
          choices: [
            { text: "Tenés razón, me salió modo semáforo. Soy Ramiro: si soltás esos auriculares cinco minutos, te prometo mejor charla que tu playlist.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "No tengo mucho para decir, pasaba de paso nomás.", impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 1 }, next: "__MOOD_BRANCH__" }
          ]
        },
        cc_t2_cold: {
          lines: [{ speaker: "Cami", text: "Bueee, qué frase de remisero romántico 😅. ¿Tenés algo real o solo frases de Instagram?" }],
          choices: [
            { text: "Me la merezco por vende-humo. Va la posta: me llamo Ramiro, me gustó tu actitud y quería saber qué venías escuchando.", impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Es la verdad, no te pongas difícil.", impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 }, next: "__MOOD_BRANCH__" }
          ]
        },
        cc_t4_intrigued: {
          lines: [{ speaker: "Cami", text: "*Te tira una sonrisa cómplice apoyando un pie en el skate* Me gustó tu onda directa, Rami. Si me escribís esta noche, salimos a dar vueltas por Córdoba sin rumbo." }],
          choices: [
            { text: "Hecho, Cami. Pasame el WhatsApp que esta noche hacemos quilombo sano por el Centro.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__EVALUATE__" },
            { text: "Bueno si tengo un huequito te aviso después.", impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 }, next: "__EVALUATE__" }
          ]
        },
        cc_t4_warm: {
          lines: [{ speaker: "Cami", text: "Me caíste muy bien, Ramiro. Guardá mi número por si volvés por La Cañada." }],
          choices: [
            { text: "De una Cami, te escribo seguro.", impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 }, next: "__EVALUATE__" },
            { text: "Nos vemos!", impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 }, next: "__EVALUATE__" }
          ]
        },
        cc_t4_guarded: {
          lines: [{ speaker: "Cami", text: "Bueno, me voy a patinar antes que anochezca. Chau." }],
          choices: [{ text: "Nos vemos Cami.", impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 }, next: "__EVALUATE__" }]
        },
        cc_t4_cold: {
          lines: [{ speaker: "Cami", text: "*Se pone los auriculares y sale patinando* Cero onda hermano." }],
          choices: [{ text: "Uh, me cabió.", impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 1 }, next: "__EVALUATE__" }]
        }
      },
      outcomes: {
        jackpot: [{ speaker: "Cami", text: "🛹🔥 ¡Sos un fenómeno, Rami! Ahí te agendé para el WhatsApp y te paso unas Ortizas que me sobraron de una apuesta en el skatepark." }],
        good: [{ speaker: "Cami", text: "Buena vibra, Ramiro. Tomá para un café por La Cañada y nos cruzamos pronto." }],
        neutral: [{ speaker: "Cami", text: "Suerte por el Centro, che." }],
        loss: [{ speaker: "Cami", text: "Me hiciste pisar un pozo por charlar al pedo, pagame el rulemán nuevo 😒" }]
      }
    },

    vip_cba_rochi: {
      id: "vip_cba_rochi",
      name: "Rochi (Barrio Güemes)",
      nodePrefix: "cr_",
      preferredStyle: "flirty",
      whatsappId: "girl_vip_cba_rochi",
      rewards: { jackpot: 26, good: 12, loss: -11 },
      reminders: {
        jackpot: [{ speaker: "Rochi", text: "Te guardé mesa en la terraza de Güemes, ingeniero. Mirá el WhatsApp 🍸✨" }],
        good: [{ speaker: "Rochi", text: "Qué bien la pasamos charlando en Güemes, Rami." }],
        neutral: [{ speaker: "Rochi", text: "Acá diseñando entre luces y tragos en el Paseo de las Artes." }],
        loss: [{ speaker: "Rochi", text: "Estoy ocupada con mi showroom, chau." }]
      },
      startNode: "cr_t1",
      nodes: {
        cr_t1: {
          lines: [
            { speaker: "Rochi", text: "*Está bajo las guirnaldas de luces de Barrio Güemes con una copa de vermut y chaqueta de cuero. Te sostiene la mirada sin parpadear.*" },
            { speaker: "Rochi", text: "Qué interesante... en Güemes todo el mundo intenta parecer cool, y vos llegás caminando como si fueras dueño de la cuadra. ¿Es pose o tenés con qué bancarla?" }
          ],
          choices: [
            { text: "Obvio que soy el dueño de todo, mirá la facha que cargo.", impact: { rapportDelta: -2, tensionDelta: -1, misstepDelta: 2 }, next: "cr_t2_cold" },
            { text: "Cero pose, solo buena lectura del ambiente: luces cálidas, música decente y la única persona de la galería que no está mirando el celular.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "cr_t2_hot" },
            { text: "No, nada que ver, solo vine a ver artesanías.", impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 }, next: "cr_t2_mid" }
          ]
        },
        cr_t2_hot: {
          lines: [
            { speaker: "Rochi", text: "*Sonríe ladeando la cabeza, claramente intrigada.*" },
            { speaker: "Rochi", text: "Me llamo Rochi, diseño ropa acá en Güemes. Me gustan los tipos que notan detalles y tienen picante sin hacerse los soberbios. ¿Cómo me convencerías de dejarte invitarme la segunda copa?" }
          ],
          choices: [
            { text: "Te compro lo que quieras en el bar si te quedás conmigo.", impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 }, next: "__MOOD_BRANCH__" },
            { text: "No te voy a convencer: te propongo un trato. La segunda copa la pago yo, pero si la charla no supera las últimas cinco citas aburridas que tuviste, te podés ir sin mirar atrás.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Solo si vos querés, no quiero molestar.", impact: { rapportDelta: 1, tensionDelta: -1, misstepDelta: 0 }, next: "__MOOD_BRANCH__" }
          ]
        },
        cr_t2_mid: {
          lines: [{ speaker: "Rochi", text: "Jaja qué modesto. Soy Rochi. ¿Te animás a soltarte un poco o venís en modo museo?" }],
          choices: [
            { text: "Suelto el modo museo: el vermut tiene pinta increíble y vos más todavía. ¿Brindamos?", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Modo museo tranqui, gracias.", impact: { rapportDelta: 0, tensionDelta: -1, misstepDelta: 0 }, next: "__MOOD_BRANCH__" }
          ]
        },
        cr_t2_cold: {
          lines: [{ speaker: "Rochi", text: "Mmm ego inflado en Güemes sobra, rey. Bajá dos cambios y hablá como persona real." }],
          choices: [
            { text: "Touché, me pasé de rosca. Soy Ramiro, y posta me dio curiosidad qué hacés por acá.", impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Si no te bancás mi confianza, problema tuyo.", impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 }, next: "__MOOD_BRANCH__" }
          ]
        },
        cr_t4_intrigued: {
          lines: [{ speaker: "Rochi", text: "*Se acerca apenas lo justo para que sientas su perfume* Acepto el trato, Ramiro... y algo me dice que no me voy a ir temprano. ¿Coordinamos por WhatsApp?" }],
          choices: [
            { text: "Trato cerrado, Rochi. Mandame mensaje y esta noche copamos la terraza.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__EVALUATE__" },
            { text: "Bueno vemos, capaz tengo sueño.", impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 }, next: "__EVALUATE__" }
          ]
        },
        cr_t4_warm: {
          lines: [{ speaker: "Rochi", text: "Muy buena charla, Ramiro. Guardá mi contacto." }],
          choices: [{ text: "Agendadísima, Rochi. Nos vemos pronto.", impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 }, next: "__EVALUATE__" }]
        },
        cr_t4_guarded: {
          lines: [{ speaker: "Rochi", text: "Tengo que volver al showroom. Suerte en Güemes." }],
          choices: [{ text: "Un gusto, Rochi.", impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 }, next: "__EVALUATE__" }]
        },
        cr_t4_cold: {
          lines: [{ speaker: "Rochi", text: "*Da media vuelta elegante* Demasiado humo para una sola noche." }],
          choices: [{ text: "Chau.", impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 1 }, next: "__EVALUATE__" }]
        }
      },
      outcomes: {
        jackpot: [{ speaker: "Rochi", text: "🍸🔥 ¡Tenés un carisma peligroso, carlospacense! Revisá tu WhatsApp y quedate este pase VIP de Güemes en Ortizas." }],
        good: [{ speaker: "Rochi", text: "Linda energía, Ramiro. Quedate este descuento convertido en Ortizas y volvemos a brindar." }],
        neutral: [{ speaker: "Rochi", text: "Que disfrutes el Paseo de las Artes." }],
        loss: [{ speaker: "Rochi", text: "El mozo dice que te toca pagar la copa que me hiciste enfriar. Chau." }]
      }
    },

    vip_ba_sofi: {
      id: "vip_ba_sofi",
      name: "Sofi (Obelisco / Palermo)",
      nodePrefix: "bs_",
      preferredStyle: "playful",
      whatsappId: "girl_vip_ba_sofi",
      rewards: { jackpot: 28, good: 13, loss: -12 },
      reminders: {
        jackpot: [{ speaker: "Sofi", text: "Me enamoró esa tonada cordobesa, Rami. Mirá el WhatsApp que te escribí desde Palermo 😉🗼" }],
        good: [{ speaker: "Sofi", text: "Qué buena onda cruzar un cordobés con estilo en la 9 de Julio!" }],
        neutral: [{ speaker: "Sofi", text: "Buenos Aires no duerme nunca, che." }],
        loss: [{ speaker: "Sofi", text: "Correte que pierdo el subte." }]
      },
      startNode: "bs_t1",
      nodes: {
        bs_t1: {
          lines: [
            { speaker: "Sofi", text: "*Está frente al Obelisco con anteojos de sol y un café helado. Al escucharte hablar, gira sonriendo.*" },
            { speaker: "Sofi", text: "Pará... ¡sos cordobés! Me muero por esa tonada. ¿Qué hace un tipo de las sierras caminando tan campante por la 9 de Julio?" }
          ],
          choices: [
            { text: "Vine en mi propio cohete y el Presidente me quiere dar una medalla.", impact: { rapportDelta: -1, tensionDelta: 0, misstepDelta: 1 }, next: "bs_t2_mid" },
            { text: "Bajé a comprobar si el tránsito porteño es peor que la costanera en enero... pero ahora me quedé más intrigado por la porteña que frena en medio de la 9 de Julio por una tonada.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "bs_t2_hot" },
            { text: "Soy muy tímido, nunca había venido a Buenos Aires.", impact: { rapportDelta: 0, tensionDelta: -2, misstepDelta: 1 }, next: "bs_t2_cold" }
          ]
        },
        bs_t2_hot: {
          lines: [
            { speaker: "Sofi", text: "*Se ríe acomodándose el pelo con el viento de la avenida.*" },
            { speaker: "Sofi", text: "Touché, cordobés. Soy Sofi. Acá en Capital todos viven corriendo y chamuyan por Tinder sin mirarse a los ojos. ¿Vos me invitás a caminar por Palermo como la gente normal o sos otro apurado?" }
          ],
          choices: [
            { text: "Cero apuro: caminamos por Palermo, nos reímos de los cafés a 18 lucas en frasco y me contás tu lugar secreto de Buenos Aires.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Mejor vamos directo a un lugar caro que yo pago todo.", impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 }, next: "__MOOD_BRANCH__" }
          ]
        },
        bs_t2_mid: {
          lines: [{ speaker: "Sofi", text: "Jajaja qué delirante, me encanta igual. Soy Sofi. ¿Tirás chamuyo espacial o invitás un café de verdad?" }],
          choices: [
            { text: "Café de verdad en Palermo, sin humo y con buena charla.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Solo el delirio espacial.", impact: { rapportDelta: -1, tensionDelta: -1, misstepDelta: 1 }, next: "__MOOD_BRANCH__" }
          ]
        },
        bs_t2_cold: {
          lines: [{ speaker: "Sofi", text: "Bueno che, soltate que en Buenos Aires si dudás te pasa por arriba el 60." }],
          choices: [
            { text: "Me desperté: soy Ramiro, y prefiero mil veces caminar por Palermo con vos que mirar el mapa.", impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 }, next: "__MOOD_BRANCH__" },
            { text: "Mejor me tomo el subte solo.", impact: { rapportDelta: -1, tensionDelta: -2, misstepDelta: 2 }, next: "__MOOD_BRANCH__" }
          ]
        },
        bs_t4_intrigued: {
          lines: [{ speaker: "Sofi", text: "*Te anota su número con una sonrisa brillante* Sos un hallazgo en medio del caos porteño, Rami. Escribime esta noche y hacemos tour por Palermo." }],
          choices: [
            { text: "Agendada, Sofi. Preparate que un cordobés en Palermo no pasa desapercibido.", impact: { rapportDelta: 2, tensionDelta: 2, misstepDelta: 0 }, next: "__EVALUATE__" },
            { text: "Dale después veo si me hago tiempo.", impact: { rapportDelta: -2, tensionDelta: -2, misstepDelta: 2 }, next: "__EVALUATE__" }
          ]
        },
        bs_t4_warm: {
          lines: [{ speaker: "Sofi", text: "Qué buena onda cruzarte, Ramiro! Guardá mi WhatsApp." }],
          choices: [{ text: "Obvio Sofi, te escribo!", impact: { rapportDelta: 2, tensionDelta: 1, misstepDelta: 0 }, next: "__EVALUATE__" }]
        },
        bs_t4_guarded: {
          lines: [{ speaker: "Sofi", text: "Bueno, suerte recorriendo Buenos Aires." }],
          choices: [{ text: "Gracias, nos vemos!", impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 }, next: "__EVALUATE__" }]
        },
        bs_t4_cold: {
          lines: [{ speaker: "Sofi", text: "Me voy para el subte, chau!" }],
          choices: [{ text: "Chau.", impact: { rapportDelta: 0, tensionDelta: 0, misstepDelta: 1 }, next: "__EVALUATE__" }]
        }
      },
      outcomes: {
        jackpot: [{ speaker: "Sofi", text: "🗼🔥 ¡Me hiciste el día, cordobés! Ya te mandé WhatsApp y te dejo este bono porteño en Ortizas para el café de Palermo." }],
        good: [{ speaker: "Sofi", text: "Un placer conocerte, Ramiro. Tomá para las medialunas porteñas!" }],
        neutral: [{ speaker: "Sofi", text: "Disfrutá el Obelisco, che." }],
        loss: [{ speaker: "Sofi", text: "Me hiciste perder el subte y encima tiraste el café, pagame otro!" }]
      }
    }
  };

  // =========================================================================
  // TIME-OF-DAY VIP ROTATION ROSTER (3 zones x 3 phases = 9 unique VIPs)
  // =========================================================================
  const VIP_TIME_ROSTER = {
    mañana: [
      { id: "vip_sofi_fit", sprite: "vip_sofi_fit", mapId: 3, x: 10, y: 3, zoneName: "La Costanera", name: "Sofi (Runner VIP)", vibe: "Energética y directa" },
      { id: "vip_cami_cafe", sprite: "vip_cami_cafe", mapId: 4, x: 9, y: 6, zoneName: "La Peatonal", name: "Camila (Barista VIP)", vibe: "Cálida y observadora" },
      { id: "vip_juli_art", sprite: "vip_juli_art", mapId: 8, x: 3, y: 8, zoneName: "Calle Arístides", name: "Juli (Artista VIP)", vibe: "Creativa y curiosa" }
    ],
    tarde: [
      { id: "vip_valen", sprite: "vip_valen", mapId: 3, x: 10, y: 3, zoneName: "La Costanera", name: "Valentina (Costanera)", vibe: "Sincera y reflexiva" },
      { id: "vip_cata", sprite: "vip_cata", mapId: 4, x: 9, y: 6, zoneName: "La Peatonal", name: "Catalina (ShowBeach VIP)", vibe: "Juguetona e irónica" },
      { id: "vip_clara_wine", sprite: "vip_clara_wine", mapId: 8, x: 3, y: 8, zoneName: "Calle Arístides", name: "Clara (Sommelier VIP)", vibe: "Serena y selectiva" }
    ],
    noche: [
      { id: "vip_lola_dj", sprite: "vip_lola_dj", mapId: 3, x: 10, y: 3, zoneName: "La Costanera", name: "Lola (DJ Costanera)", vibe: "Eléctrica y nocturna" },
      { id: "vip_martu_vip", sprite: "vip_martu_vip", mapId: 4, x: 9, y: 6, zoneName: "La Peatonal", name: "Martina (Moda VIP)", vibe: "Sofisticada y exigente" },
      { id: "vip_agustina", sprite: "vip_agustina", mapId: 8, x: 3, y: 8, zoneName: "Calle Arístides", name: "Agustina (Bar Arístides)", vibe: "Intensa y magnética" }
    ]
  };

  function getChoiceQuality(ch) {
    const imp = ch.impact || { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 };
    return (imp.rapportDelta || 0) * 1.15 + (imp.tensionDelta || 0) * 1.25 - (imp.misstepDelta || 0) * 2.4;
  }

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /**
   * Anti-A-spam ordering:
   * - Never leaves the highest-value answer in slot 0 (A) on turns 0 or 1.
   * - Never puts the best answer in the exact same slot two turns in a row.
   */
  function orderVipChoicesAntiSpam(choices, turnIndex, prevBestSlot) {
    if (!choices || choices.length <= 1) return { ordered: (choices || []).slice(), bestSlot: 0 };

    let bestRef = choices[0];
    let bestScore = getChoiceQuality(choices[0]);
    for (let i = 1; i < choices.length; i++) {
      const q = getChoiceQuality(choices[i]);
      if (q > bestScore) {
        bestScore = q;
        bestRef = choices[i];
      }
    }

    const ordered = shuffleArray(choices);
    let bestSlot = ordered.indexOf(bestRef);

    const forbidden = new Set();
    if (turnIndex < 2) forbidden.add(0);
    if (prevBestSlot !== null && prevBestSlot !== undefined && prevBestSlot >= 0) {
      forbidden.add(prevBestSlot);
    }

    if (forbidden.has(bestSlot)) {
      const candidates = [];
      for (let i = 0; i < ordered.length; i++) {
        if (!forbidden.has(i)) candidates.push(i);
      }
      const targetSlot =
        candidates.length > 0
          ? candidates[Math.floor(Math.random() * candidates.length)]
          : (bestSlot + 1) % ordered.length;
      const tmp = ordered[targetSlot];
      ordered[targetSlot] = ordered[bestSlot];
      ordered[bestSlot] = tmp;
      bestSlot = targetSlot;
    }

    return { ordered, bestSlot };
  }

  function getMoodBand(st) {
    if (st.missteps >= 2 || st.rapport + st.tension <= -2) return "cold";
    if (st.rapport >= 3 && st.tension >= 2 && st.missteps === 0) return "intrigued";
    if (st.rapport >= 1 && st.tension >= 0) return "warm";
    return "guarded";
  }

  function getFachaLevel() {
    if (window.UpgradeSystem && typeof window.UpgradeSystem.fachaLevel === "number") {
      return Math.max(0, Math.min(3, window.UpgradeSystem.fachaLevel));
    }
    return 0;
  }

  function evaluateOutcome(st, rewards) {
    const facha = getFachaLevel();
    const effectiveMissteps = Math.max(0, st.missteps - (facha >= 3 ? 1 : 0));
    const bonusMult = facha === 1 ? 1.08 : facha === 2 ? 1.16 : facha >= 3 ? 1.24 : 1.0;
    const totalScore = st.rapport * 1.15 + st.tension * 1.25 - effectiveMissteps * 2.4;

    if (effectiveMissteps >= 3 || totalScore <= -1.5 || (st.tension <= -2 && st.rapport <= 0)) {
      return { tier: "loss", ortizasDelta: -Math.abs(rewards.loss) };
    }
    if (st.rapport >= 5 && st.tension >= 4 && effectiveMissteps <= 1 && totalScore >= 11.2) {
      return { tier: "jackpot", ortizasDelta: Math.round(Math.abs(rewards.jackpot) * bonusMult) };
    }
    if (totalScore >= 5.5 && st.rapport >= 3 && st.tension >= 2 && effectiveMissteps <= 1) {
      return { tier: "good", ortizasDelta: Math.round(Math.abs(rewards.good) * bonusMult) };
    }
    return { tier: "neutral", ortizasDelta: 0 };
  }

  const MOOD_META = {
    intrigued: { label: "Interesada", emoji: "✨", color: "#34d399", bg: "rgba(16, 185, 129, 0.22)" },
    warm: { label: "Cálida", emoji: "😊", color: "#fbbf24", bg: "rgba(245, 158, 11, 0.2)" },
    guarded: { label: "Atenta", emoji: "🧐", color: "#93c5fd", bg: "rgba(59, 130, 246, 0.2)" },
    cold: { label: "Distante", emoji: "❄️", color: "#fb7185", bg: "rgba(244, 63, 94, 0.24)" }
  };

  const VipDialogueManager = {
    activeSession: null,
    VIP_TIME_ROSTER: VIP_TIME_ROSTER,

    isVipId: function (npcId) {
      return Boolean(VIP_PROFILES[npcId]);
    },

    getProfile: function (npcId) {
      return VIP_PROFILES[npcId] || null;
    },

    getActiveVipsForPhase: function (phase) {
      const key = phase === "mañana" || phase === "tarde" || phase === "noche" ? phase : "tarde";
      return (VIP_TIME_ROSTER[key] || VIP_TIME_ROSTER.tarde).map((entry) => ({ ...entry }));
    },

    getCurrentMoodInfo: function () {
      if (!this.activeSession) return null;
      const profile = VIP_PROFILES[this.activeSession.vipId];
      if (!profile) return null;
      const mood = this.activeSession.turns === 0 ? "guarded" : getMoodBand(this.activeSession);
      const meta = MOOD_META[mood] || MOOD_META.guarded;
      return {
        vipId: profile.id,
        speaker: profile.speaker,
        mood,
        turns: this.activeSession.turns,
        ...meta
      };
    },

    prepareStart: function (dialogueEngine, vipId) {
      const profile = VIP_PROFILES[vipId];
      if (!profile) return null;

      const resolvedMap = window.QuestSystem && window.QuestSystem.vipResolvedGirls;
      const existingOutcome = resolvedMap && resolvedMap[vipId];
      if (existingOutcome && profile.reminders[existingOutcome]) {
        const remKey = `${vipId}_reminder_${existingOutcome}`;
        dialogueEngine.results[remKey] = profile.reminders[existingOutcome];
        delete dialogueEngine.choices[remKey];
        this.activeSession = null;
        return remKey;
      }

      this.activeSession = {
        vipId,
        rapport: 0,
        tension: 0,
        missteps: 0,
        turns: 0,
        lastBestSlot: null,
        choiceMap: {}
      };

      return this.loadNode(dialogueEngine, profile, profile.startNode);
    },

    loadNode: function (dialogueEngine, profile, nodeId) {
      const node = profile.nodes[nodeId];
      if (!node) return null;

      const key = `vip_dyn_${profile.id}_${nodeId}_${this.activeSession.turns}`;
      dialogueEngine.results[key] = node.lines.map((l) => ({ ...l }));

      const letters = ["A", "B", "C", "D"];
      const { ordered, bestSlot } = orderVipChoicesAntiSpam(
        node.choices || [],
        this.activeSession.turns,
        this.activeSession.lastBestSlot
      );
      this.activeSession.lastBestSlot = bestSlot;

      const choiceEntries = [];
      this.activeSession.choiceMap = {};

      ordered.forEach((ch, idx) => {
        const choiceResultKey = `${key}_pick_${idx}`;
        this.activeSession.choiceMap[choiceResultKey] = ch;
        choiceEntries.push({
          text: `${letters[idx] || "•"}) ${ch.text}`,
          next: choiceResultKey
        });
      });

      dialogueEngine.choices[key] = choiceEntries;
      return key;
    },

    handleChoice: function (dialogueEngine, choiceResultKey) {
      if (!this.activeSession) return false;
      const picked = this.activeSession.choiceMap[choiceResultKey];
      if (!picked) return false;

      const profile = VIP_PROFILES[this.activeSession.vipId];
      if (!profile) return false;

      const imp = picked.impact || { rapportDelta: 0, tensionDelta: 0, misstepDelta: 0 };
      this.activeSession.rapport += imp.rapportDelta || 0;
      this.activeSession.tension += imp.tensionDelta || 0;
      this.activeSession.missteps += imp.misstepDelta || 0;
      this.activeSession.turns += 1;

      if (window.triggerHaptic) window.triggerHaptic(12);

      if (picked.next === "__EVALUATE__") {
        const result = evaluateOutcome(this.activeSession, profile.rewards);
        const endKey = `vip_finish_${profile.id}_${result.tier}`;
        dialogueEngine.results[endKey] = profile.outcomes[result.tier].map((l) => ({ ...l }));
        delete dialogueEngine.choices[endKey];
        this.activeSession.pendingResult = {
          vipId: profile.id,
          speaker: profile.speaker,
          whatsappId: profile.whatsappId,
          tier: result.tier,
          ortizasDelta: result.ortizasDelta
        };
        dialogueEngine.activeDialogue = [...dialogueEngine.results[endKey]];
        dialogueEngine.currentIndex = 0;
        dialogueEngine.currentNpcId = endKey;
        dialogueEngine.render();
        return true;
      }

      let nextNodeId = picked.next;
      if (nextNodeId === "__MOOD_BRANCH__") {
        const prefix =
          profile.nodePrefix ||
          (profile.id === "vip_valen" ? "v_" : profile.id === "vip_cata" ? "c_" : "a_");
        const mood = getMoodBand(this.activeSession);
        nextNodeId = `${prefix}t4_${mood}`;
      }

      const nextKey = this.loadNode(dialogueEngine, profile, nextNodeId);
      if (!nextKey) return false;

      dialogueEngine.activeDialogue = [...dialogueEngine.results[nextKey]];
      dialogueEngine.currentIndex = 0;
      dialogueEngine.currentNpcId = nextKey;
      dialogueEngine.render();
      return true;
    },

    finalizeOnClose: function (finishedId) {
      if (typeof finishedId !== "string" || !finishedId.startsWith("vip_finish_")) return false;
      if (!this.activeSession || !this.activeSession.pendingResult) return false;

      const res = this.activeSession.pendingResult;
      this.activeSession = null;

      if (window.QuestSystem) {
        if (!window.QuestSystem.vipResolvedGirls || typeof window.QuestSystem.vipResolvedGirls !== "object") {
          window.QuestSystem.vipResolvedGirls = {};
        }
        window.QuestSystem.vipResolvedGirls[res.vipId] = res.tier;

        if (res.tier === "jackpot" || res.tier === "good") {
          if (!window.QuestSystem.charmedGirls.includes(res.vipId)) {
            window.QuestSystem.charmedGirls.push(res.vipId);
          }
        }

        if (res.ortizasDelta > 0) {
          window.QuestSystem.addOrtizas(res.ortizasDelta, false);
          if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
            window.AudioEngine.play("coin");
          }
          if (window.triggerHaptic) window.triggerHaptic([25, 40, 45]);
          if (window.showNotification) {
            const msg =
              res.tier === "jackpot"
                ? `💋 ¡Conquista VIP con ${res.speaker}! +${res.ortizasDelta} Ortizas y contacto desbloqueado`
                : `✨ Buena conexión con ${res.speaker}: +${res.ortizasDelta} Ortizas`;
            window.showNotification(msg);
          }
        } else if (res.ortizasDelta < 0) {
          const lossAmt = Math.min(window.QuestSystem.ortizasCollected || 0, Math.abs(res.ortizasDelta));
          if (lossAmt > 0) {
            window.QuestSystem.spendOrtizas(lossAmt);
          }
          if (window.triggerHaptic) window.triggerHaptic([60, 40, 60]);
          if (window.showNotification) {
            window.showNotification(
              lossAmt > 0
                ? `💔 Descalibraste con ${res.speaker} (-${lossAmt} Ortizas en la barra)`
                : `💔 ${res.speaker} perdió el interés y cortó la charla`,
              "error"
            );
          }
        } else {
          if (window.showNotification) {
            window.showNotification(`💬 Charla cordial con ${res.speaker}, pero faltó chispa (0 Ortizas)`);
          }
        }
      }

      if (window.syncGameHUD) {
        window.syncGameHUD();
      }
      return true;
    }
  };

  window.VipDialogueManager = VipDialogueManager;
})();
