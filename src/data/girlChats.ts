export interface GirlChatChoice {
  label: string;
  ramiText: string;
  nextNode: string;
  isHotWin?: boolean;
}

export interface GirlChatNode {
  incoming: string[];
  choices?: GirlChatChoice[];
  rewardOrtizas?: number;
  statusAfter?: string;
}

export interface GirlChatDefinition {
  id: string;
  name: string;
  avatar: string;
  status: string;
  teaser: string;
  nodes: Record<string, GirlChatNode>;
}

export interface GirlChatProgress {
  history: { sender: "her" | "rami"; text: string; time?: string }[];
  currentNode: string;
  read: boolean;
  rewarded: boolean;
  completed: boolean;
  completedAt?: number;
  completedDay?: number;
  mistakes?: number;
  failed?: boolean;
  failedDay?: number;
  failedPhase?: string;
  attempt?: number;
}

export const GIRL_CHATS: GirlChatDefinition[] = [
  {
    id: "girl_mili",
    name: "Mili 🍸",
    avatar: "🍸",
    status: "En línea · Zebra VIP",
    teaser: "Recién salgo de bañarme y no me puedo sacar tu cara de la cabeza...",
    nodes: {
      start: {
        incoming: [
          "Eu Ramiro... recién salgo de bañarme, estoy en toalla tirada en la cama y no dejo de pensar en vos 😏🔥",
          "Decime la verdad sin filtro: si caigo en 10 minutos a tu pieza cuando tu nona se duerma, ¿qué es lo primero que me hacés?"
        ],
        choices: [
          {
            label: "🔥 'Te saco la toalla de entrada y no salimos de la cama hasta el mediodía.'",
            ramiText: "Te saco la toalla de entrada y no salimos de la cama hasta mañana al mediodía, bombón 🔥",
            nextNode: "stage2_hot"
          },
          {
            label: "😏 'Te invito un Fernet bien frío y después vemos qué tan rápido volamos la ropa.'",
            ramiText: "Primero un Fernet bien cargado y después vemos cuánto aguantamos con la ropa puesta 😉",
            nextNode: "stage2_hot"
          },
          {
            label: "🥔 'Nos quedamos comiendo papitas fritas tapados mirando memes de la Muni.'",
            ramiText: "Nos quedamos comiendo papitas fritas abajo de la frazada por si vigila la Muni...",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "¿Papitas fritas estando yo casi desnuda adelante tuyo? Sos de terror culiau 😂🙈",
          "Te doy otra chance antes de irme con otro: ponete las pilas y chamuyame como hombre."
        ],
        choices: [
          {
            label: "🔥 'Tenés razón, olvidate de las papas: venite ya que te como la boca apenas entrás.'",
            ramiText: "Mala mía reina, olvidate de las papas. Venite ya que apenas cruzás la puerta te como la boca 🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Ufff así me gusta, bien directo y sin miedo 😍💦",
          "Igual ojo que soy re insaciable eh... si me calentás el oído por acá después te tenés que hacer cargo en persona. ¿Preferís que me ponga el conjuntito negro de encaje o que caiga directamente sin nada abajo del tapado?"
        ],
        choices: [
          {
            label: "😈 'Sin nada abajo del tapado. Me vuelve loco saber que estás lista solo para mí.'",
            ramiText: "Sin nada abajo del tapado, de una. Me vuelve loco saber que venís así solo para mí 😈🔥",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "💋 'Conjuntito negro de encaje para arrancártelo despacio con los dientes.'",
            ramiText: "El conjuntito negro de encaje, así me tomo el laburo de sacártelo bien despacio 💋",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "🛸 'Mientras tenga buen coeficiente aerodinámico, elegí el que quieras.'",
            ramiText: "Cualquiera que no genere turbulencia aerodinámica me sirve...",
            nextNode: "roast_stage2"
          }
        ]
      },
      roast_stage2: {
        incoming: [
          "¿Aerodinámica? Ay Ramiro, menos mal que estás bueno porque qué nerd saliste 😅",
          "Dejá la calculadora y decime algo que me haga morder el labio en serio."
        ],
        choices: [
          {
            label: "🔥 'Te dejo sin aliento esta noche, Mili. Mandá ubicación y paso volando.'",
            ramiText: "Basta de física: mandame ubicación ahora que paso en la 110 y te dejo sin aliento 🔥",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Ayyy me dejaste temblando las piernas con ese mensaje 🔥💦",
          "Agarrate cuando termines de juntar para Zebra porque hoy no te dejo dormir ni cinco minutos. Tomá 12 Ortizas por Mercado Pago para que compres hielo y lo que haga falta 😘💸"
        ],
        rewardOrtizas: 12,
        statusAfter: "🔥 Esperándote sin dormir"
      }
    }
  },
  {
    id: "girl_jenny",
    name: "Jenny ✂️",
    avatar: "✂️",
    status: "En línea · Cero filtro",
    teaser: "Cerré la pelu recién, estoy sola atrás y re manija...",
    nodes: {
      start: {
        incoming: [
          "Che bombón... acabo de bajar la persiana de la peluquería y quedé re caliente pensando en vos 🔥",
          "Tengo el sillón reclinable vacío y llave puesta por dentro. ¿Te animás a venir a hacerme perder la paciencia o sos puro humo?"
        ],
        choices: [
          {
            label: "😈 'Voy ya mismo. Recliná ese sillón que hoy te dejo muda contra el espejo.'",
            ramiText: "Voy yendo ya. Dejá ese sillón reclinado que hoy te dejo temblando frente al espejo 😈🔥",
            nextNode: "stage2_hot"
          },
          {
            label: "🔥 'Puro humo jamás, Jenny. Llego y te agarro de la cintura hasta que pidas pausa.'",
            ramiText: "De humo nada nena. En cinco estoy ahí y te agarro fuerte hasta que pidas tregua 🔥",
            nextNode: "stage2_hot"
          },
          {
            label: "💈 '¿No te da cosa que pase un inspector municipal y nos multe por ruidos?'",
            ramiText: "Mmm ¿y si pasa la Muni y escucha ruidos raros adentro del local?",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "¡Qué cagón saliste con la Muni, culiau! 😂 Si gritás mucho te tapo la boca yo misma.",
          "Dale, sacate el miedo y tirame una posta bien atrevida."
        ],
        choices: [
          {
            label: "💋 'Tenés razón, que escuche todo el barrio cómo nos damos masa esta noche.'",
            ramiText: "Fue, que escuche toda la cuadra. Abrime la puerta de atrás que te como entera 💋🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Así te quiero escuchar, bien picante y sin vueltas 😍🔥",
          "Me saqué el delantal y quedé con un top re cortito... Si te mando una foto atrevida ahora, ¿me prometés que me la devolvés en persona con ganas?"
        ],
        choices: [
          {
            label: "📸 'Mandala ya mismo. Prometo no dejarte ni un centímetro sin besar cuando llegue.'",
            ramiText: "Mandala ya esa foto 🔥 Te prometo besarte de pies a cabeza apenas te tenga adelante.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "😈 'Mejor guardate la foto: quiero sacarte ese top con mis propias manos en 5 minutos.'",
            ramiText: "Olvidate de la pantalla, quiero sacarte ese top en vivo en cinco minutos 😈",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Ufff me volaste la cabeza Ramiro 🔥💦 No sabía que eras tan atrevido.",
          "Te acabo de transferir 12 Ortizas de la caja de hoy para que cargues nafta y vengas colgado a verme 😘💸"
        ],
        rewardOrtizas: 12,
        statusAfter: "💋 Llave puesta esperándote"
      }
    }
  },
  {
    id: "girl_micaela",
    name: "Micaela 🔥",
    avatar: "🔥",
    status: "En línea · Modo diabla",
    teaser: "¿Te animás a una locura prohibida en el San Roque esta noche?",
    nodes: {
      start: {
        incoming: [
          "Eu Rami... no puedo dormir, hace un calor insoportable y estoy con unas ganas terribles de portarme mal 😈🔥",
          "¿Tenés los huevos para escaparte conmigo al muelle oscuro del San Roque sin malla ni vergüenza?"
        ],
        choices: [
          {
            label: "🌊 'Sin malla y pegados cuerpo con cuerpo en el agua. ¿A qué hora te busco?'",
            ramiText: "Sin malla y bien pegados en el agua, de una 🔥 Decime dónde y te paso a buscar.",
            nextNode: "stage2_hot"
          },
          {
            label: "🚗 'Al muelle o al asiento de atrás de un auto: con vos me animo a lo que pinte.'",
            ramiText: "En el muelle o empañando los vidrios del auto, con vos me tiro de cabeza 😈",
            nextNode: "stage2_hot"
          },
          {
            label: "🦠 '¿De noche en el San Roque? ¡Las algas verdes nos pueden mutar!'",
            ramiText: "Pará Mica, de noche el lago está lleno de algas mutantes...",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "¿En serio me hablás de algas cuando te estoy invitando a quedarnos en bolas juntos? 😂🔥",
          "No seas tibio Rami, decime qué tan picante te animás a ponerte conmigo."
        ],
        choices: [
          {
            label: "🔥 'Tenés razón, que se pudran las algas: hoy te como a besos abajo de las estrellas.'",
            ramiText: "Que se jodan las algas, hoy te como a besos bajo la luna hasta que amanezca 🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Me encanta cómo subís la apuesta, sos re peligroso 😍💦",
          "Te aviso algo: cuando me besan el cuello despacio pierdo totalmente el control y no respondo por mis manos... ¿te la bancás o te achicás?"
        ],
        choices: [
          {
            label: "😈 'No me achico ni ahí: voy directo al cuello y hacé conmigo lo que quieras.'",
            ramiText: "Yo voy directo a morderte el cuello, y después hacé conmigo lo que se te antoje 😈🔥",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "🔥 'Bancármela es poco, te voy a hacer pedir más toda la madrugada.'",
            ramiText: "No solo me la banco, te voy a dejar pidiendo más toda la noche 🔥",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Ay por favor, ya me dejaste el corazón a mil por hora 🥵🔥",
          "Guardame esa energía para cuando caigas. Te mandé 15 Ortizas por transferencia para la previa, no me falles 😘💸"
        ],
        rewardOrtizas: 15,
        statusAfter: "🥵 Esperando noche prohibida"
      }
    }
  },
  {
    id: "girl_sol",
    name: "Sol ☀️",
    avatar: "☀️",
    status: "En línea · En la cama",
    teaser: "En la Peatonal me hago la tierna pero por chat soy otra...",
    nodes: {
      start: {
        incoming: [
          "Hola lindo... todos piensan que soy una santa porque vivo comiendo alfajores, pero con vos tengo unos pensamientos re zarpados 😳🔥",
          "Confesamelo ahora: ¿me ves cara de inocente o ya te diste cuenta de las ganas que te tengo?"
        ],
        choices: [
          {
            label: "😈 'Hace rato te saqué la ficha: detrás de esa carita angelical sos puro fuego.'",
            ramiText: "Hace rato me di cuenta, hermosa: esa carita tierna esconde puro fuego 🔥😈",
            nextNode: "stage2_hot"
          },
          {
            label: "🍓 'Inocente cero, Sol. Me muero por probar si sos más dulce que ese dulce de leche.'",
            ramiText: "De inocente nada... me muero por comerte a besos y comprobar lo dulce que sos 💋",
            nextNode: "stage2_hot"
          },
          {
            label: "🥐 'Yo solo pienso en los criollos de manteca de mi abuela.'",
            ramiText: "La verdad pensé que solo querías compartir criollitos con tu abuela...",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "¡Ay Rami! Qué colgado que sos jajaja 🙈 Yo tirándote onda y vos pensando en panadería.",
          "Dale, compensame con un chamuyo bien picante ahora mismo."
        ],
        choices: [
          {
            label: "🔥 'Dejá el pan de lado, esta noche el único antojo sos vos arriba mío.'",
            ramiText: "Olvidate del pan, esta noche mi único antojo sos vos en mi cama 🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Uyyy Ramiro... me puse coloradísima pero me re calentaste 🙈💦",
          "Mis viejos se van a Córdoba todo el finde y quedo solita en casa... ¿te quedás a dormir conmigo o sos de los que se escapan después del primer round?"
        ],
        choices: [
          {
            label: "🔥 'Me quedo todo el finde sin salir de la pieza. Primer, segundo y quinto round.'",
            ramiText: "Me instalo todo el finde con vos. Ni loco me escapo después del primer round 🔥😈",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "😘 'Me quedo abrazado a vos toda la noche... aunque dudo que nos dejen dormir las ganas.'",
            ramiText: "Me quedo pegado a vos toda la noche, aunque dudo que peguemos un ojo 😘🔥",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Ayyy me morí 😍🔥 Ya estoy contando las horas para tenerte encima mío sin ropa.",
          "Te pasé 12 Ortizas para que no tengas excusa de venirte hasta mi casa, bombón 😘💸"
        ],
        rewardOrtizas: 12,
        statusAfter: "💖 Sola el finde por vos"
      }
    }
  },
  {
    id: "girl_kari",
    name: "Kari 💖",
    avatar: "💖",
    status: "En línea · Previa Zebra",
    teaser: "Juntá las 500 Ortizas porque el after lo terminamos vos y yo solos...",
    nodes: {
      start: {
        incoming: [
          "Hola Rami ❤️ Toda la banda habla de la fiesta en Zebra, pero a mí lo que más me importa es qué vamos a hacer vos y yo cuando se apaguen las luces 😉🔥",
          "Decime la posta: cuando entres con las 500 Ortizas, ¿te la pasás bailando o me agarrás de la mano y nos perdemos en el privado?"
        ],
        choices: [
          {
            label: "🔥 'Bailamos dos temas apretados y después nos perdemos a comernos vivos.'",
            ramiText: "Dos temas bien apretados en la pista y después nos perdemos solos a comernos la boca 🔥",
            nextNode: "stage2_hot"
          },
          {
            label: "😈 'Con el vestido que seguro te vas a poner, no aguanto ni diez minutos antes de besarte.'",
            ramiText: "Con lo diosa que vas a estar, no duro ni diez minutos sin robarte un beso 😈💋",
            nextNode: "stage2_hot"
          },
          {
            label: "💰 'Voy a cuidar la billetera por si Paco me cobra intereses.'",
            ramiText: "Primero cuido las Ortizas y después veo si bailo...",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "Ay Ramiro, la plata va y viene, pero yo te estoy regalando la noche entera 💕",
          "Ponete pillo y decime cómo me vas a conquistar en la pista."
        ],
        choices: [
          {
            label: "🔥 'Tenés razón Kari, por vos quemo la noche y te cumplo cada capricho.'",
            ramiText: "Tenés razón hermosa: por vos quemo todas las fichas y te cumplo cada capricho 🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Mirá que me compré un vestido súper escotado que apenas tapa nada... 😏🔥",
          "Cuando estemos bailando bien pegados y sientas mi respiración en tu oído, ¿qué me vas a susurrar?"
        ],
        choices: [
          {
            label: "💋 'Que esta noche te vas conmigo y no pienso dejarte con las ganas de nada.'",
            ramiText: "Te voy a susurrar que esta noche te secuestro conmigo y no te dejo con ganas de nada 💋🔥",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "😈 'Nada de hablar: te agarro la nuca y te beso ahí mismo adelante de todos.'",
            ramiText: "Sin palabras: te agarro de la nuca y te como la boca ahí mismo en medio de la pista 😈",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Me dejaste derretida antes de empezar la noche, Rami 💖🔥",
          "Te tiro 10 Ortizas para ayudarte a llegar a las 500 más rápido, así te tengo conmigo ya mismo 😘💸"
        ],
        rewardOrtizas: 10,
        statusAfter: "💖 Lista para Zebra y after"
      }
    }
  },
  {
    id: "girl_sofia",
    name: "Sofía 💅",
    avatar: "💅",
    status: "En línea · Modo privado",
    teaser: "O sea, delante de mis amigas me hago la fina pero con vos me descontrolo...",
    nodes: {
      start: {
        incoming: [
          "O sea Rami... tipo, delante de la gente me hago la cheta tranquila, pero en privado me re calienta tu onda atrevida 😳🔥",
          "Te quiero hacer una pregunta re directa: ¿alguna vez estuviste con una chica fina que se vuelve re salvaje cuando cierran la puerta?"
        ],
        choices: [
          {
            label: "😈 'Todavía no, pero me muero por ver cómo perdés la pose conmigo en la cama.'",
            ramiText: "Todavía no, Sofi... pero me encantaría verte perder toda esa pose fina conmigo 🔥😈",
            nextNode: "stage2_hot"
          },
          {
            label: "🍾 'Mandame ubicación de tu deck privado y probamos qué tan salvaje sos.'",
            ramiText: "Pasame la ubi de tu casa o del parador y hoy mismo comprobamos ese lado salvaje 🍾",
            nextNode: "stage2_hot"
          },
          {
            label: "📱 '¿Por qué no le pedís ayuda a Nico con el DNS de tu iPhone?'",
            ramiText: "Capaz Nico te configura mejor el router de tu casa...",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "Eu sos cero romántico a veces jaja 🙄 Yo ofreciéndome toda y vos hablando de DNS.",
          "Dale gordi, decime algo bien hot para que valga la pena."
        ],
        choices: [
          {
            label: "🔥 'Perdón hermosa, es que me volvés loco y quiero sacarte la ropa ahora.'",
            ramiText: "Colgué gordi, es que me volvés re loco y solo pienso en sacarte la ropa ahora 🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Ay callate que me pongo re húmeda solo de leerte, tipo posta 🥵💦",
          "Si me pongo la bikini más chiquita que tengo y te espero en el jacuzzi con champagne, ¿cuánto tardás en hacerme olvidar de todo?"
        ],
        choices: [
          {
            label: "🔥 'En 3 minutos estoy adentro del jacuzzi sacándote esa bikini con una mano.'",
            ramiText: "Tres minutos tardo en meterme al jacuzzi y desatarte esa bikini con una mano 🔥😈",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "O sea... sos un fuego total Ramiro 😍💦 Ya prendo las burbujas del jacuzzi.",
          "Tomá 15 Ortizas de la billetera de mi viejo para tu taxi o nafta, no tardes 😘💸"
        ],
        rewardOrtizas: 15,
        statusAfter: "🍾 Esperando en el jacuzzi"
      }
    }
  },
  {
    id: "girl_camila",
    name: "Camila 🎸",
    avatar: "🎸",
    status: "En línea · A solas",
    teaser: "Dejé la guitarra al lado del colchón y quiero sentir tu piel...",
    nodes: {
      start: {
        incoming: [
          "Hola viajero... esta noche tengo la pieza llena de velas, olor a palo santo y muchas ganas de sentir tu cuerpo desnudo contra el mío ✨🔥",
          "¿Sos de los que apuran todo o te gusta recorrer cada parte despacio hasta hacerme gemir?"
        ],
        choices: [
          {
            label: "🕯️ 'Arranco bien despacio besándote todo el cuerpo y termino haciéndote temblar.'",
            ramiText: "Arranco besándote despacio de punta a punta y después no te dejo respirar, Cami 🕯️🔥",
            nextNode: "stage2_hot"
          },
          {
            label: "😈 'Con esa vibra tuya quiero morderte los labios y quedarme enredado toda la noche.'",
            ramiText: "Me tenés re hipnotizado, quiero morderte los labios y quedar enredado entre tus piernas 😈",
            nextNode: "stage2_hot"
          },
          {
            label: "🐉 'Creo que mi abuela draconiana no me deja salir con velas.'",
            ramiText: "Mi abuela dice que las velas traen dragones...",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "Jajaja estás re loco Rami, bajá a la tierra un toque que acá el único fuego soy yo 😉🔥",
          "Decime qué querés hacer conmigo cuando apaguemos la luz."
        ],
        choices: [
          {
            label: "🔥 'Apagamos la luz y te recorro entera con mis manos sin apuro.'",
            ramiText: "Apagamos todo y te recorro entera con mis manos y la boca hasta que amanezca 🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Ufff qué electricidad me corrió por la espalda leyendo eso 🥵✨",
          "No tengo corpiño puesto, solo una remera larga... ¿me pedís que te mande una señal más atrevida o venís directo a comprobármelo?"
        ],
        choices: [
          {
            label: "🔥 'Voy directo a levantarte esa remera despacio y no soltarte más.'",
            ramiText: "Voy directo a levantarte esa remera con mis manos y perderme en vos 🔥💋",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Qué conexión tan intensa y picante tenemos Rami ✨💦",
          "Te paso 12 Ortizas para que vengas tranqui por el barrio. La puerta está sin llave 😘💸"
        ],
        rewardOrtizas: 12,
        statusAfter: "🕯️ Sin llave en la pieza"
      }
    }
  },
  {
    id: "girl_dany",
    name: "Dany 📸",
    avatar: "📸",
    status: "En línea · Edición Privada 🔥",
    teaser: "Estuve probando unos corsets nuevos y necesito tu opinión más sincera...",
    nodes: {
      start: {
        incoming: [
          "Hola lindo... Gian está durmiendo y me acabo de probar un corset de encaje rojo que me queda re ajustado 🔥😉",
          "Sé honesto conmigo Ramiro: cuando me mirás así en la sanguchería, ¿qué fantasía te pasa por la cabeza?"
        ],
        choices: [
          {
            label: "🔥 'Que sos la mujer más infernal de Carlos Paz y me muero por desabrocharte ese corset.'",
            ramiText: "Que sos la más diosa de toda la villa y me vuelvo loco pensando en desatarte ese corset 🔥😈",
            nextNode: "stage2_hot"
          },
          {
            label: "📸 'Que esa sesión de fotos privada tendría que terminar sin cámara y sin ropa.'",
            ramiText: "Que la mejor sesión privada sería guardando la cámara y sacándonos todo 📸🔥",
            nextNode: "stage2_hot"
          },
          {
            label: "📚 'Solo pienso en devolver el libro rojo de física sin atrasos.'",
            ramiText: "Nada, solo pienso en la cinemática del libro rojo...",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "Ay Ramiro, qué tierno pero no me mientas... te vi cómo me mirabas el escote el otro día 😏🔥",
          "Animate a decirme lo que de verdad querés hacer con la mamá de tu amigo."
        ],
        choices: [
          {
            label: "😈 'Quiero quedarme después del cierre y comerte a besos arriba del mostrador.'",
            ramiText: "La posta es que quiero quedarme después del cierre y comerte la boca ahí mismo 😈🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Mirá qué atrevido me saliste... me encanta cuando un pibe joven sabe exactamente lo que quiere 🥵💋",
          "Te guardo un lugar exclusivo en mi cama apenas baje las persianas una noche de estas... ¿aguantás el ritmo de una mujer con experiencia o vas a quedar temblando?"
        ],
        choices: [
          {
            label: "🔥 'Me sobra aire para vos, Dany. Te voy a demostrar por qué me elegiste de fotógrafo.'",
            ramiText: "Con vos no me canso nunca Dany. Te voy a dejar sin aliento toda la noche 🔥😈",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Ufff qué calor me diste Ramiro 🔥💦 No te hagas esperar la próxima noche en Firenze.",
          "Tomá 20 Ortizas de adelanto VIP por hacerme sentir tan deseada 😘💸"
        ],
        rewardOrtizas: 20,
        statusAfter: "🔥 Esperándote tras el cierre"
      }
    }
  },
  {
    id: "girl_enfermera",
    name: "Enfermera 🩺",
    avatar: "🩺",
    status: "Turno noche · Consultorio 2",
    teaser: "Tengo la camilla tibia y un chequeo bastante subido de tono...",
    nodes: {
      start: {
        incoming: [
          "Buenas noches paciente favorito... tengo el consultorio vacío y la camilla lista para un chequeo sin ropa 🩺🔥",
          "Decime dónde te duele más para que te aplique mis... terapias intensivas."
        ],
        choices: [
          {
            label: "🔥 'Me subió la presión pensando en vos sin el ambo. Necesito respiración boca a boca.'",
            ramiText: "Me explotó la presión pensando en vos sin el ambo. Necesito boca a boca urgente 🔥💋",
            nextNode: "stage2_hot"
          },
          {
            label: "😈 'Recostame en esa camilla y revisame todo lo que quieras sin límite de horario.'",
            ramiText: "Cierra con llave el consultorio que hoy te dejo revisarme de arriba a abajo 😈",
            nextNode: "stage2_hot"
          },
          {
            label: "💉 'Solo vine por una curita y un certificado médico para Emmy.'",
            ramiText: "Creo que solo necesito una curita rápida...",
            nextNode: "roast_start"
          }
        ]
      },
      roast_start: {
        incoming: [
          "¿Una curita? Qué desperdicio de guardia nocturna 😅 Vení con un síntoma más picante.",
          "Contame qué te acelera el pulso conmigo."
        ],
        choices: [
          {
            label: "🔥 'Tu voz, tu mirada y saber que abajo del ambo no llevás nada puesto.'",
            ramiText: "Me acelera el pulso imaginarme qué llevás abajo de ese ambo blanco 🔥",
            nextNode: "stage2_hot"
          }
        ]
      },
      stage2_hot: {
        incoming: [
          "Qué diagnóstico tan acertado, mi amor 😍💦",
          "Apago las luces del pasillo y me desabrocho el ambo despacio... ¿qué me recetás vos esta noche?"
        ],
        choices: [
          {
            label: "😈 'Una noche entera pegados piel con piel hasta dejarnos sin fuerzas.'",
            ramiText: "Te receto una noche entera conmigo en la camilla hasta quedar sin fuerzas 😈🔥",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Aprobaste la guardia con honores, campeón 🔥🩺",
          "Acá tenés 15 Ortizas de reintegro médico especial para que te cuides... aunque conmigo no vas a descansar mucho 😘💸"
        ],
        rewardOrtizas: 15,
        statusAfter: "🩺 Guardia privada abierta"
      }
    }
  },
  {
    id: "girl_vip_valen",
    name: "Valentina 🍷",
    avatar: "🍷",
    status: "En línea · Costanera VIP",
    teaser: "Me quedé pensando en la charla de recién frente al lago...",
    nodes: {
      start: {
        incoming: [
          "Volví recién del cumpleaños, al final me escapé antes del karaoke jaja.",
          "Me sorprendió lo bien que la pasé hablando con vos un rato. ¿Siempre sabés leer tan rápido a la gente o hoy tuviste suerte?"
        ],
        choices: [
          {
            label: "Un poco de intuición y un poco de que vos no fingís ni dos segundos. ¿Te quedó energía para ese vino pendiente?",
            ramiText: "Un poco de intuición y un poco de que vos no fingís ni dos segundos. ¿Te quedó energía para ese vino pendiente?",
            nextNode: "stage2_warm"
          },
          {
            label: "Con vos fue fácil, porque sos distinta a todas las chicas con las que hablo en Carlos Paz.",
            ramiText: "Con vos fue fácil, porque sos distinta a todas las chicas con las que hablo en Carlos Paz.",
            nextNode: "stage2_guarded"
          },
          {
            label: "Suerte pura, igual si me invitás una copa te cuento cómo funciona el truco.",
            ramiText: "Suerte pura, igual si me invitás una copa te cuento cómo funciona el truco.",
            nextNode: "stage2_warm"
          }
        ]
      },
      stage2_guarded: {
        incoming: [
          "Mmm cuidado con esa frase, suena un poquito a libreto armado 😅",
          "Igual te doy crédito porque en persona no pareciste chamuyero barato. ¿Qué plan real harías hoy si no tuvieras que quedar bien con nadie?"
        ],
        choices: [
          {
            label: "Mirador tranquilo lejos del centro, un buen malbec y charla sin celular arriba de la mesa.",
            ramiText: "Mirador tranquilo lejos del centro, un buen malbec y charla sin celular arriba de la mesa.",
            nextNode: "stage3_close"
          },
          {
            label: "Lo que vos elijas, yo me adapto a cualquier plan que te haga feliz.",
            ramiText: "Lo que vos elijas, yo me adapto a cualquier plan que te haga feliz.",
            nextNode: "stage3_lukewarm"
          }
        ]
      },
      stage2_warm: {
        incoming: [
          "Jaja ok, bien jugado. Me gusta cuando alguien dice lo que piensa sin dar mil vueltas.",
          "Tengo una botella de Pinot Noir enfriándose y cero ganas de salir a un boliche lleno de humo. ¿Te pinta algo más tranquilo o sos de los que se aburren sin música al palo?"
        ],
        choices: [
          {
            label: "Dame ese Pinot Noir y buena conversación mil veces antes que un VIP ruidoso. Llevo algo rico para acompañar y vemos dónde nos lleva la noche.",
            ramiText: "Dame ese Pinot Noir y buena conversación mil veces antes que un VIP ruidoso. Llevo algo rico para acompañar y vemos dónde nos lleva la noche.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Me encanta lo tranquilo, pero prometeme que si nos quedamos solos no me vas a dejar hablar solo de Ingeniería.",
            ramiText: "Me encanta lo tranquilo, pero prometeme que si nos quedamos solos no me vas a dejar hablar solo de Ingeniería.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Prefiero ir directo a tu departamento y saltarnos la parte del vino.",
            ramiText: "Prefiero ir directo a tu departamento y saltarnos la parte del vino.",
            nextNode: "stage3_lukewarm"
          }
        ]
      },
      stage3_close: {
        incoming: [
          "Ahí sí hablamos el mismo idioma ✨ Me gusta la gente que sabe proponer sin forzar nada.",
          "¿A las 22 te queda bien? Paso la ubicación por acá."
        ],
        choices: [
          {
            label: "22 en punto. Guardame esa sonrisa de la baranda.",
            ramiText: "22 en punto. Guardame esa sonrisa de la baranda.",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      stage3_lukewarm: {
        incoming: [
          "Jaja bajá un cambio, Rami. Me caíste bien pero prefiero ir a mi ritmo.",
          "Te dejo 12 Ortizas porque igual me sacaste una sonrisa hoy. Otro día coordinamos mejor."
        ],
        rewardOrtizas: 12,
        statusAfter: "🍷 En pausa, sin apuro"
      },
      climax_win: {
        incoming: [
          "Me encantó esa respuesta. No sé por qué, pero siento que esta noche se va a hacer larga de la buena manera 😉🍷",
          "Te transfiero 35 Ortizas para el remis y algo para picar — no quiero excusas de que llegaste tarde."
        ],
        rewardOrtizas: 35,
        statusAfter: "🍷 Noche de vino confirmada"
      }
    }
  },
  {
    id: "girl_vip_cata",
    name: "Catalina 🥂",
    avatar: "🥂",
    status: "En línea · ShowBeach VIP",
    teaser: "Todavía estoy evaluando si te ganaste la revancha o si fue suerte...",
    nodes: {
      start: {
        incoming: [
          "Bueno Ramiro, llegué al parador y mis amigas ya me están preguntando quién era el pibe que me hizo reír en la Peatonal.",
          "¿Les digo que sos un peligro o que solo tenés buen timing?"
        ],
        choices: [
          {
            label: "Deciles que soy inofensivo, así después cuando caigas conmigo se sorprenden el doble.",
            ramiText: "Deciles que soy inofensivo, así después cuando caigas conmigo se sorprenden el doble.",
            nextNode: "stage2_banter"
          },
          {
            label: "Deciles que soy un chico tranquilo y respetuoso que solo quería conocerte.",
            ramiText: "Deciles que soy un chico tranquilo y respetuoso que solo quería conocerte.",
            nextNode: "stage2_flat"
          },
          {
            label: "Deciles que si les contás demasiado van a querer venir ellas también.",
            ramiText: "Deciles que si les contás demasiado van a querer venir ellas también.",
            nextNode: "stage2_banter"
          }
        ]
      },
      stage2_flat: {
        incoming: [
          "Ay qué diplomático me saliste por chat 😅 En persona tenías bastante más chispa.",
          "Arreglala ahora: si nos vemos a la noche, ¿qué apostamos al que llegue primero al punto de encuentro?"
        ],
        choices: [
          {
            label: "El que pierde paga los primeros dos tragos y tiene que bancarse una pregunta sin filtro.",
            ramiText: "El que pierde paga los primeros dos tragos y tiene que bancarse una pregunta sin filtro.",
            nextNode: "stage2_banter"
          },
          {
            label: "No hace falta apostar, pago yo todo para que no te preocupes.",
            ramiText: "No hace falta apostar, pago yo todo para que no te preocupes.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_banter: {
        incoming: [
          "Jajaja sos terrible. Me gusta que no te achiques ni por mensaje.",
          "Escuchá: me libero a las 23. Pero si me hacés perder el tiempo con una cita aburrida te escracho con toda la Costanera. ¿Te la bancás?"
        ],
        choices: [
          {
            label: "Trato hecho. A las 23 te paso a buscar, pero si la pasás increíble el próximo plan lo organizás vos.",
            ramiText: "Trato hecho. A las 23 te paso a buscar, pero si la pasás increíble el próximo plan lo organizás vos.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Si te aburrís más de cinco minutos te dejo elegir mi próximo corte de pelo. Igual te aviso que no pienso perder.",
            ramiText: "Si te aburrís más de cinco minutos te dejo elegir mi próximo corte de pelo. Igual te aviso que no pienso perder.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Prometo esforzarme un montón para que te guste todo.",
            ramiText: "Prometo esforzarme un montón para que te guste todo.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: [
          "Mmm me bajó un toque la adrenalina con eso, parecés rindiendo un examen jaja.",
          "Igual te paso 12 Ortizas por el buen rato en la Peatonal. Nos vemos otro día."
        ],
        rewardOrtizas: 12,
        statusAfter: "🥂 En modo evaluación"
      },
      climax_win: {
        incoming: [
          "Listo, me convenciste del todo 🥂🔥 Hacía rato nadie me seguía el juego así.",
          "Te pasé 38 Ortizas por transferencia para la previa — llegá puntual a las 23 que odio esperar."
        ],
        rewardOrtizas: 38,
        statusAfter: "🥂 Revancha a las 23hs"
      }
    }
  },
  {
    id: "girl_vip_agustina",
    name: "Agustina 🖤",
    avatar: "🖤",
    status: "En línea · Bar Arístides",
    teaser: "Pocas personas sostienen una charla así sin ponerse nerviosas...",
    nodes: {
      start: {
        incoming: [
          "Sigo en la barra de Arístides, pero ahora el lugar me parece bastante menos interesante desde que te fuiste.",
          "Decime algo sin adornarlo: cuando te acercaste hoy, ¿estabas improvisando o sabías exactamente lo que estabas haciendo?"
        ],
        choices: [
          {
            label: "Sabía que quería hablarte; el resto lo improvisé porque con vos no sirve traer un guion.",
            ramiText: "Sabía que quería hablarte; el resto lo improvisé porque con vos no sirve traer un guion.",
            nextNode: "stage2_intense"
          },
          {
            label: "La verdad estaba re nervioso, me intimidaste un poco cuando me miraste.",
            ramiText: "La verdad estaba re nervioso, me intimidaste un poco cuando me miraste.",
            nextNode: "stage2_test"
          },
          {
            label: "Siempre sé lo que hago, nunca fallo cuando encaro.",
            ramiText: "Siempre sé lo que hago, nunca fallo cuando encaro.",
            nextNode: "stage2_test"
          }
        ]
      },
      stage2_test: {
        incoming: [
          "Mmm, interesante respuesta. No me convence ni la falsa modestia ni el ego inflado.",
          "Te pregunto distinto: si te digo que hoy quiero desconectar de todo y quedarme a solas con alguien que no hable de más, ¿qué proponés?"
        ],
        choices: [
          {
            label: "Silencio cómodo, música baja y dejarnos llevar sin apurar ni fingir nada.",
            ramiText: "Silencio cómodo, música baja y dejarnos llevar sin apurar ni fingir nada.",
            nextNode: "stage2_intense"
          },
          {
            label: "Te puedo contar toda mi semana en la facultad mientras caminamos.",
            ramiText: "Te puedo contar toda mi semana en la facultad mientras caminamos.",
            nextNode: "stage3_cool"
          }
        ]
      },
      stage2_intense: {
        incoming: [
          "Exacto. Odiaría sentir que estoy hablando con alguien que recita frases.",
          "Termino este trago en veinte minutos. Si te digo que vengas a buscarme y nos perdemos un rato lejos del ruido de Arístides, ¿venís?"
        ],
        choices: [
          {
            label: "En veinte minutos estoy en la esquina. No pidas otro trago, el siguiente lo tomamos solos.",
            ramiText: "En veinte minutos estoy en la esquina. No pidas otro trago, el siguiente lo tomamos solos.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Voy saliendo ahora. Con vos no hace falta prometer mucho para que la noche valga la pena.",
            ramiText: "Voy saliendo ahora. Con vos no hace falta prometer mucho para que la noche valga la pena.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "¿No preferís que lo dejemos para otro día más temprano?",
            ramiText: "¿No preferís que lo dejemos para otro día más temprano?",
            nextNode: "stage3_cool"
          }
        ]
      },
      stage3_cool: {
        incoming: [
          "Tranqui, el momento ya pasó. Igual buena onda haber charlado.",
          "Te dejo 14 Ortizas por la vuelta que te diste hoy. Que descanses."
        ],
        rewardOrtizas: 14,
        statusAfter: "🖤 Sin apuros"
      },
      climax_win: {
        incoming: [
          "Me gusta tu seguridad tranquila, Ramiro. Veinte minutos en la esquina 🖤🔥",
          "Te mandé 40 Ortizas por transferencia para que vengas directo sin dar vueltas."
        ],
        rewardOrtizas: 40,
        statusAfter: "🖤 Esperándote en la esquina"
      }
    }
  },
  {
    id: "girl_vip_sofi_fit",
    name: "Sofi 🏃‍♀️",
    avatar: "🏃‍♀️",
    status: "En línea · Costanera Mañana",
    teaser: "Todavía me río de tu promesa de aguantarme los primeros 3K...",
    nodes: {
      start: {
        incoming: [
          "Recién salgo de bañarme después del trote y todavía me dura el buen humor de haberte cruzado hoy temprano ☀️",
          "Decime la posta: ¿mañana te animás al café frío post-entreno o sos puro chamuyo mañanero?"
        ],
        choices: [
          {
            label: "Mañana te espero en la Costanera con dos cafés helados. Si querés trotar conmigo, prometo no hacerte perder el promedio.",
            ramiText: "Mañana te espero en la Costanera con dos cafés helados. Si querés trotar conmigo, prometo no hacerte perder el promedio.",
            nextNode: "stage2_good"
          },
          {
            label: "Mejor a la tarde porque a las 8 de la mañana ni me acuerdo mi nombre.",
            ramiText: "Mejor a la tarde porque a las 8 de la mañana ni me acuerdo mi nombre.",
            nextNode: "stage2_tease"
          },
          {
            label: "Obvio que no soy humo, voy a correr 15K con vos sin parar.",
            ramiText: "Obvio que no soy humo, voy a correr 15K con vos sin parar.",
            nextNode: "stage2_tease"
          }
        ]
      },
      stage2_tease: {
        incoming: [
          "Jaja ok, al menos sos gracioso. Igual valoro que no me vendas versos imposibles.",
          "Hagamos un punto medio: 10 de la mañana, café frío y caminata larga mirando el lago. ¿Aceptás?"
        ],
        choices: [
          {
            label: "Diez en punto, trato cerrado. Y la próxima semana me enseñás a estirar sin romperme nada.",
            ramiText: "Diez en punto, trato cerrado. Y la próxima semana me enseñás a estirar sin romperme nada.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Veo si me despierto y te aviso sobre la hora.",
            ramiText: "Veo si me despierto y te aviso sobre la hora.",
            nextNode: "stage3_lukewarm"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "Esa actitud me encanta 🔥 Me gusta la gente que cumple lo que propone sin vueltas.",
          "Nos vemos mañana a las 9:30 frente al parador de jugos. Si llegás puntual, la segunda ronda va por mi cuenta."
        ],
        choices: [
          {
            label: "9:25 estoy ahí. Guardame esa energía de hoy.",
            ramiText: "9:25 estoy ahí. Guardame esa energía de hoy.",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      stage3_lukewarm: {
        incoming: [
          "Jaja sos terrible, Rami. Te dejo 12 Ortizas por el buen cruce de hoy y vemos otro día."
        ],
        rewardOrtizas: 12,
        statusAfter: "🏃‍♀️ Esperando que te despiertes"
      },
      climax_win: {
        incoming: [
          "Listo, agendadísimo ☀️🔥 Qué lindo arrancar la semana con un plan así.",
          "Te transferí 32 Ortizas del voucher del parador para esos cafés helados. No me falles."
        ],
        rewardOrtizas: 32,
        statusAfter: "☀️ Café helado confirmado"
      }
    }
  },
  {
    id: "girl_vip_lola_dj",
    name: "Lola 🎧",
    avatar: "🎧",
    status: "En línea · Cabina Costanera",
    teaser: "Bajé recién del set y me acordé de nuestra charla frente al lago...",
    nodes: {
      start: {
        incoming: [
          "Acabo de bajar de cabina con los oídos zumbando todavía 🎧✨",
          "La pista estuvo increíble, pero me quedé pensando en ese plan tranquilo que tiraste hoy. ¿Seguís despierto o ya te rendiste?"
        ],
        choices: [
          {
            label: "Despierto y listo. Si querés bajar el ritmo lejos del parlante, en quince minutos te paso a buscar por la entrada lateral.",
            ramiText: "Despierto y listo. Si querés bajar el ritmo lejos del parlante, en quince minutos te paso a buscar por la entrada lateral.",
            nextNode: "stage2_vibe"
          },
          {
            label: "Estaba justo por acostarme, pero por vos me cambio de nuevo.",
            ramiText: "Estaba justo por acostarme, pero por vos me cambio de nuevo.",
            nextNode: "stage2_mid"
          }
        ]
      },
      stage2_mid: {
        incoming: [
          "Jaja tranqui, no hace falta forzarse. Si te pinta posta, caé relajado que no es un desfile."
        ],
        choices: [
          {
            label: "Me pinta posta. Llevo buena música bajita y cero apuro.",
            ramiText: "Me pinta posta. Llevo buena música bajita y cero apuro.",
            nextNode: "stage2_vibe"
          },
          {
            label: "Mejor lo dejamos para el finde que viene.",
            ramiText: "Mejor lo dejamos para el finde que viene.",
            nextNode: "stage3_cool"
          }
        ]
      },
      stage2_vibe: {
        incoming: [
          "Eso quería leer 🌌 Necesito silencio bueno, viento del lago y alguien que sepa mirar a los ojos sin gritar por encima del bajo.",
          "Traé algo frío para brindar por el cierre del set."
        ],
        choices: [
          {
            label: "Voy saliendo ya, Lola. Hoy la mejor frecuencia es fuera de cabina.",
            ramiText: "Voy saliendo ya, Lola. Hoy la mejor frecuencia es fuera de cabina.",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      stage3_cool: {
        incoming: [
          "Dale tranqui, descansá. Te pasé 14 Ortizas de consumición que me sobraron de la barra."
        ],
        rewardOrtizas: 14,
        statusAfter: "🎧 En modo after tranquilo"
      },
      climax_win: {
        incoming: [
          "Me encanta cómo leés el clima, Ramiro 🎧🔥 Te espero en la puerta lateral.",
          "Te mandé 38 Ortizas de la caja VIP de la productora para ese brindis."
        ],
        rewardOrtizas: 38,
        statusAfter: "🎧 After privado en la orilla"
      }
    }
  },
  {
    id: "girl_vip_cami_cafe",
    name: "Camila ☕",
    avatar: "☕",
    status: "En línea · Café Peatonal",
    teaser: "Ya cerré el turno y sigo pensando en la sombra frente al río...",
    nodes: {
      start: {
        incoming: [
          "Al fin me saqué el delantal ☕✨ Qué mañana larga, pero tu parada por la ventana me la salvó entera.",
          "¿Sigue en pie esa propuesta de desconectar lejos de la Peatonal o era solo inspiración de la mañana?"
        ],
        choices: [
          {
            label: "Más firme que nunca. Ya tengo ubicado el rincón tranquilo junto al río; solo faltás vos sin apuro.",
            ramiText: "Más firme que nunca. Ya tengo ubicado el rincón tranquilo junto al río; solo faltás vos sin apuro.",
            nextNode: "stage2_warm"
          },
          {
            label: "Obvio, pasame tu dirección y te llevo directo a merendar donde quieras.",
            ramiText: "Obvio, pasame tu dirección y te llevo directo a merendar donde quieras.",
            nextNode: "stage2_soft"
          }
        ]
      },
      stage2_soft: {
        incoming: [
          "Qué atento sos, pero hoy no quiero otro local lleno de mesas. Prefiero aire libre y charla tranquila."
        ],
        choices: [
          {
            label: "Perfecto entonces: manta, río y algo rico que preparo yo para llevar.",
            ramiText: "Perfecto entonces: manta, río y algo rico que preparo yo para llevar.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Bueno, después vemos otro día con más tiempo.",
            ramiText: "Bueno, después vemos otro día con más tiempo.",
            nextNode: "stage3_calm"
          }
        ]
      },
      stage2_warm: {
        incoming: [
          "Me sacaste una sonrisa enorme leyendo eso 😊✨ Llevo dos cold brew recién preparados de la barra.",
          "¿A las 17 en el puente peatonal te queda bien?"
        ],
        choices: [
          {
            label: "A las 17 en punto ahí estoy, Camila. Prometo buena charla y cero notificaciones.",
            ramiText: "A las 17 en punto ahí estoy, Camila. Prometo buena charla y cero notificaciones.",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      stage3_calm: {
        incoming: [
          "Tranqui Rami, otro día coordinamos. Te pasé 12 Ortizas de unos vouchers del café."
        ],
        rewardOrtizas: 12,
        statusAfter: "☕ Sin apuro"
      },
      climax_win: {
        incoming: [
          "Qué lindo plan real, Ramiro ☕💛 Nos vemos a las 17.",
          "Te transferí 34 Ortizas del fondo de degustación para que sumes algo rico a la tarde."
        ],
        rewardOrtizas: 34,
        statusAfter: "☕ Tarde junto al río"
      }
    }
  },
  {
    id: "girl_vip_martu_vip",
    name: "Martina ✨",
    avatar: "✨",
    status: "En línea · Producción Moda",
    teaser: "Al final nadie en el desfile tenía la mitad de tu cintura...",
    nodes: {
      start: {
        incoming: [
          "Llegué al hotel recién y me sigo riendo de tu promesa de no hablar en tercera persona ✨",
          "Decime la verdad: ¿ese bar tranquilo sin celulares existe de verdad o lo inventaste para ganarme el round?"
        ],
        choices: [
          {
            label: "Existe, tiene la mejor barra de gin de la villa y la apuesta sigue en pie: el primero que mire el teléfono paga.",
            ramiText: "Existe, tiene la mejor barra de gin de la villa y la apuesta sigue en pie: el primero que mire el teléfono paga.",
            nextNode: "stage2_sharp"
          },
          {
            label: "Lo puedo averiguar ahora mismo si me decís qué zona te gusta más.",
            ramiText: "Lo puedo averiguar ahora mismo si me decís qué zona te gusta más.",
            nextNode: "stage2_test"
          }
        ]
      },
      stage2_test: {
        incoming: [
          "Mmm me gusta más cuando alguien lidera el plan sin dudar, pero te doy crédito por honesto."
        ],
        choices: [
          {
            label: "Corrijo entonces: mañana a las 22 te paso a buscar y te muestro mi bar favorito en Arístides. Sin excusas.",
            ramiText: "Corrijo entonces: mañana a las 22 te paso a buscar y te muestro mi bar favorito en Arístides. Sin excusas.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Igual elegí vos el lugar que te resulte más cómodo.",
            ramiText: "Igual elegí vos el lugar que te resulte más cómodo.",
            nextNode: "stage3_cool"
          }
        ]
      },
      stage2_sharp: {
        incoming: [
          "Impecable. Me encanta cuando alguien sostiene el juego hasta el final 🥂✨",
          "Acepto la apuesta, Ramiro. Y aviso que cuando me interesa la persona enfrente, no toco el teléfono en toda la noche."
        ],
        choices: [
          {
            label: "Entonces me voy preparando para una noche larga y muy buena. Mañana a las 22 te busco.",
            ramiText: "Entonces me voy preparando para una noche larga y muy buena. Mañana a las 22 te busco.",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      stage3_cool: {
        incoming: [
          "Otro día lo vemos tranqui, Rami. Te dejé 14 Ortizas del voucher del sponsor."
        ],
        rewardOrtizas: 14,
        statusAfter: "✨ Agenda ocupada"
      },
      climax_win: {
        incoming: [
          "Aprobado con distinción, Ramiro ✨🔥 Mañana a las 22.",
          "Te mandé 38 Ortizas de la producción para el brindis inicial — no llegues tarde."
        ],
        rewardOrtizas: 38,
        statusAfter: "✨ Gin y apuesta a las 22hs"
      }
    }
  },
  {
    id: "girl_vip_juli_art",
    name: "Juli 🎨",
    avatar: "🎨",
    status: "En línea · Taller Arístides",
    teaser: "Terminé el boceto de hoy a la mañana y te quedó increíble...",
    nodes: {
      start: {
        incoming: [
          "Hola Ramiro 🎨 Estuve retocando el boceto de hoy en el taller y posta salió con una luz re linda.",
          "¿Seguís con ganas de cambiar los números de Ingeniería por una tarde de pintura y vino sin reglas?"
        ],
        choices: [
          {
            label: "De cabeza. Llevo un buen vino, vos ponés la playlist del taller y te autorizo a reírte de mis pinceladas.",
            ramiText: "De cabeza. Llevo un buen vino, vos ponés la playlist del taller y te autorizo a reírte de mis pinceladas.",
            nextNode: "stage2_warm"
          },
          {
            label: "Me encantaría, pero aviso que no sé ni dibujar un árbol derecho.",
            ramiText: "Me encantaría, pero aviso que no sé ni dibujar un árbol derecho.",
            nextNode: "stage2_warm"
          }
        ]
      },
      stage2_warm: {
        incoming: [
          "Mejor todavía, los dibujos imperfectos son los que más dicen de alguien ✨🍷",
          "Cuando baje el sol te paso la dirección del taller. Prometo no mancharte la remera... demasiado."
        ],
        choices: [
          {
            label: "Llevo remera vieja por si nos entusiasmamos. Nos vemos al atardecer, Juli.",
            ramiText: "Llevo remera vieja por si nos entusiasmamos. Nos vemos al atardecer, Juli.",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Qué ganas de verte de nuevo, Ramiro 🎨🔥",
          "Te transferí 34 Ortizas de los pases de la galería para que elijas un vino rico para el taller."
        ],
        rewardOrtizas: 34,
        statusAfter: "🎨 Tarde de taller y vino"
      }
    }
  },
  {
    id: "girl_vip_clara_wine",
    name: "Clara 🍷",
    avatar: "🍷",
    status: "En línea · Cava Arístides",
    teaser: "Elegí una botella especial pensando en nuestra charla de la terraza...",
    nodes: {
      start: {
        incoming: [
          "Terminó la degustación del grupo y al fin quedó silencio en la cava 🍷",
          "Separé un Cabernet Franc distinto al de hoy pensando en ese rincón para dos que propusiste. ¿Venís sin apuro esta noche?"
        ],
        choices: [
          {
            label: "Sin reloj y con toda la atención puesta en vos. Decime a qué hora cerrás la puerta al público.",
            ramiText: "Sin reloj y con toda la atención puesta en vos. Decime a qué hora cerrás la puerta al público.",
            nextNode: "stage2_allure"
          },
          {
            label: "Voy de una, igual prometeme que no me vas a tomar examen de sommelier.",
            ramiText: "Voy de una, igual prometeme que no me vas a tomar examen de sommelier.",
            nextNode: "stage2_allure"
          }
        ]
      },
      stage2_allure: {
        incoming: [
          "Cero exámenes, solo buen vino, luz cálida y ver hasta dónde nos lleva la charla 🍷✨",
          "A las 22:30 bajo la persiana y dejo la puerta lateral entornada para vos."
        ],
        choices: [
          {
            label: "22:30 en punto golpeo suave. Guardame esa sonrisa serena.",
            ramiText: "22:30 en punto golpeo suave. Guardame esa sonrisa serena.",
            nextNode: "climax_win",
            isHotWin: true
          }
        ]
      },
      climax_win: {
        incoming: [
          "Me encanta tu ritmo, Ramiro 🍷🔥 Te espero en la cava.",
          "Te mandé 36 Ortizas del fondo de degustaciones privadas para el viaje — venite tranquilo."
        ],
        rewardOrtizas: 36,
        statusAfter: "🍷 Cava privada a las 22:30"
      }
    }
  },
  {
    id: "girl_dany_trip",
    name: "Dany 🔥",
    avatar: "📸",
    status: "En línea · Sanguchería Firenze",
    teaser: "Rami... todavía me río de la cara que pusiste en las fotos. Che, tengo un quilombo hermoso...",
    nodes: {
      start: {
        incoming: [
          "Rami... sigo mirando las fotos de la otra noche y te juro que me hiciste quedar como tapa de revista 🔥📸",
          "Escuchame, me salió una producción picante en Córdoba Capital y pagan lindo, pero ni loca voy sola con los fantasmas de allá.",
          "Pasate por la sanguchería o por lo de Gian a la mañana cuando puedas, que hay un temita con mi Kangoo... 👀🚗"
        ],
        choices: [
          {
            label: "Si tu Kangoo volvió a explotar decime directo así no me llevo la caja de herramientas al pedo 😂",
            ramiText: "Si tu Kangoo volvió a explotar decime directo así no me llevo la caja de herramientas al pedo 😂",
            nextNode: "confirm_trip"
          },
          {
            label: "Un productor fantasma en Córdoba no me dura ni dos minutos de charla. Caigo por Firenze y armamos el escape 🔥",
            ramiText: "Un productor fantasma en Córdoba no me dura ni dos minutos de charla. Caigo por Firenze y armamos el escape 🔥",
            nextNode: "confirm_trip"
          }
        ]
      },
      confirm_trip: {
        incoming: [
          "JAJAJA sos un atrevido hermoso, Rami 😍",
          "Venite por Firenze o pasá a la mañana por casa antes de que se despierte Gian... y preparate porque te voy a pedir un favor grande 😏✨"
        ],
        rewardOrtizas: 0,
        statusAfter: "🚗 Te espera en Firenze / lo de Gian"
      }
    }
  },
  {
    id: "girl_luli_alumna",
    name: "Luli 📚",
    avatar: "📚",
    status: "En línea · Ex-alumna de Física",
    teaser: "Profe!! Aprobé Física II con 8 y te debo el festejo que prometí...",
    nodes: {
      start: {
        incoming: [
          "Rami!! Acabo de salir del parcial de Física II y me saqué un 8 😍🎉",
          "En serio me salvaste la vida con las clases particulares... ahora que ya no soy tu alumna, ¿cómo te puedo agradecer sin que suene formal?"
        ],
        choices: [
          {
            label: "El mérito es tuyo que te sentaste a practicar. Igual un café tranquilo mirando el lago esta tarde me parece un cierre justo.",
            ramiText: "El mérito es tuyo que te sentaste a practicar. Igual un café tranquilo mirando el lago esta tarde me parece un cierre justo.",
            nextNode: "stage2_good"
          },
          {
            label: "Con que me recomiendes a tus amigas de la facu ya estoy hecho, esa es la mejor paga.",
            ramiText: "Con que me recomiendes a tus amigas de la facu ya estoy hecho, esa es la mejor paga.",
            nextNode: "stage2_mid"
          },
          {
            label: "Ahora que no sos alumna podrías venir directo a casa a festejar como corresponde.",
            ramiText: "Ahora que no sos alumna podrías venir directo a casa a festejar como corresponde.",
            nextNode: "stage2_guarded"
          }
        ]
      },
      stage2_mid: {
        incoming: [
          "Jajaja qué profesional que sos, casi me dejás en la friendzone académica 😅",
          "Igual te preguntaba por vos, no por marketing. ¿Esta tarde tenés un hueco libre o estás tapado de alumnos?"
        ],
        choices: [
          {
            label: "Tenés razón, me salió el modo profe. Hoy a las 18 cierro los apuntes y nos vemos en la Costanera.",
            ramiText: "Tenés razón, me salió el modo profe. Hoy a las 18 cierro los apuntes y nos vemos en la Costanera.",
            nextNode: "stage2_good"
          },
          {
            label: "La verdad ando medio a mil toda la semana, te aviso si se libera algo.",
            ramiText: "La verdad ando medio a mil toda la semana, te aviso si se libera algo.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_guarded: {
        incoming: [
          "Epa, aceleraste de cero a cien en medio segundo Ramiro 😂 Bajá un cambio.",
          "Si querés festejar bien, empecemos por algo afuera y charlamos tranquilos."
        ],
        choices: [
          {
            label: "Mala mía, me ganó la confianza. Arranquemos bien: helado en el centro a las 19 y cero apuro.",
            ramiText: "Mala mía, me ganó la confianza. Arranquemos bien: helado en el centro a las 19 y cero apuro.",
            nextNode: "stage2_good"
          },
          {
            label: "Bueno che era un chiste nomás, tampoco te pongas tan seria.",
            ramiText: "Bueno che era un chiste nomás, tampoco te pongas tan seria.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "Me encanta ese plan 😊✨ Prometo no hacerte ninguna pregunta de integrales ni de vectores en toda la tarde.",
          "¿Paso por la panadería a buscar criollitos o te copa más algo dulce?"
        ],
        choices: [
          {
            label: "Traé lo que más te guste a vos, yo llevo el mate listo. Nos vemos a la tarde, Luli.",
            ramiText: "Traé lo que más te guste a vos, yo llevo el mate listo. Nos vemos a la tarde, Luli.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Lo que sea me da igual, elegí vos nomás.",
            ramiText: "Lo que sea me da igual, elegí vos nomás.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: [
          "Bueno dale, igual gracias por las clases! Te transferí 10 Ortizas que te debía de la última hora."
        ],
        rewardOrtizas: 10,
        statusAfter: "📚 Quedó en charla tranqui"
      },
      climax_win: {
        incoming: [
          "Listo, agendadísimo entonces 💛 Qué lindo plan para festejar el 8.",
          "Te mandé 24 Ortizas de la última clase + propina por no haberme dejado libre 😂 Nos vemos!"
        ],
        rewardOrtizas: 24,
        statusAfter: "📚 Merienda frente al lago"
      }
    }
  },
  {
    id: "girl_rocio_bici",
    name: "Rocío 🚲",
    avatar: "🚲",
    status: "En línea · Costanera Sur",
    teaser: "Ey! Vos sos el pibe que me dio paso hoy cerca del puente con una sonrisa rara?",
    nodes: {
      start: {
        incoming: [
          "Hola! Conseguí tu número por un amigo en común porque hoy me hiciste reír cuando casi te llevo puesto con la bici cerca del lago 😅🚲",
          "Decime la verdad: ¿sos siempre tan tranquilo o te quedaste congelado del susto?"
        ],
        choices: [
          {
            label: "Un 50% reflejos de ingeniero y 50% que no quería arruinarte el récord de velocidad en la Costanera.",
            ramiText: "Un 50% reflejos de ingeniero y 50% que no quería arruinarte el récord de velocidad en la Costanera.",
            nextNode: "stage2_good"
          },
          {
            label: "La verdad frené porque me llamaste la atención apenas te vi pasar, sos re linda.",
            ramiText: "La verdad frené porque me llamaste la atención apenas te vi pasar, sos re linda.",
            nextNode: "stage2_mid"
          },
          {
            label: "Igual tendrías que mirar un poco más por dónde andás con la bici eh.",
            ramiText: "Igual tendrías que mirar un poco más por dónde andás con la bici eh.",
            nextNode: "stage2_guarded"
          }
        ]
      },
      stage2_mid: {
        incoming: [
          "Jaja ok, directo al punto sin escalas. Un poco chamuyero el cumplido, pero te la dejo pasar.",
          "Si te digo de ir a caminar por el dique mañana sin bicis de por medio, ¿te sumás o sos más de sillón?"
        ],
        choices: [
          {
            label: "Me sumo de una. Pero si me hacés subir una loma corriendo, el agua fresca la pagás vos.",
            ramiText: "Me sumo de una. Pero si me hacés subir una loma corriendo, el agua fresca la pagás vos.",
            nextNode: "stage2_good"
          },
          {
            label: "Depende del clima, si hace mucho calor prefiero quedarme con el aire.",
            ramiText: "Depende del clima, si hace mucho calor prefiero quedarme con el aire.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_guarded: {
        incoming: [
          "Uh qué serio me saliste, si me vas a retar como inspector municipal paso 😂",
          "Te doy una chance más para remontarla sin sonar a multa de tránsito."
        ],
        choices: [
          {
            label: "Jaja tenés razón, me salió el inspector adentro. Te la compenso con un jugo frío en el mirador después de tu vuelta.",
            ramiText: "Jaja tenés razón, me salió el inspector adentro. Te la compenso con un jugo frío en el mirador después de tu vuelta.",
            nextNode: "stage2_good"
          },
          {
            label: "Bueno pero casi me chocás de verdad, tampoco exageres.",
            ramiText: "Bueno pero casi me chocás de verdad, tampoco exageres.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "Jajaja ahí me gustó mucho más tu onda 🚲✨ Me cae bien la gente que tiene buen humor rápido.",
          "Mañana a la tarde paso por la costanera tipo 17:30. ¿Te espero en el puente o preferís caminar hacia los miradores?"
        ],
        choices: [
          {
            label: "Arrancamos en el puente y seguimos hasta el mirador cuando baje el sol. Ahí voy a estar, Rocío.",
            ramiText: "Arrancamos en el puente y seguimos hasta el mirador cuando baje el sol. Ahí voy a estar, Rocío.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Donde a vos te quede más cómodo, a mí me da lo mismo cualquier lado.",
            ramiText: "Donde a vos te quede más cómodo, a mí me da lo mismo cualquier lado.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: [
          "Jaja tranqui Rami, otro día será. Te dejo 8 Ortizas por el susto de hoy en la bicisenda!"
        ],
        rewardOrtizas: 8,
        statusAfter: "🚲 Sigue pedaleando sola"
      },
      climax_win: {
        incoming: [
          "Me encanta la gente decidida sin ser pesada 🙌☀️ Nos vemos 17:30 en el puente!",
          "Te mandé 22 Ortizas de la apuesta que le gané a mi amiga de que me ibas a contestar bien 😂"
        ],
        rewardOrtizas: 22,
        statusAfter: "🚲 Caminata al atardecer confirmada"
      }
    }
  },
  {
    id: "girl_belu_cba",
    name: "Belu 🎨 (Nva Cba)",
    avatar: "🎨",
    status: "En línea · Nueva Córdoba",
    teaser: "Che carlospacense, me dijeron que andás dando vueltas por Nueva Córdoba...",
    nodes: {
      start: {
        incoming: [
          "Buenas! Soy Belu, nos cruzamos cerca del Buen Pastor hace un rato y una amiga en común me dijo que sos el famoso estudiante de aeronáutica de Carlos Paz 👀",
          "Decime algo honesto: ¿qué es lo que más te flashea de Córdoba Capital que no tenés en las sierras?"
        ],
        choices: [
          {
            label: "El caos lindo de Güemes a la noche y que en dos cuadras pasás de una feria vintage a una charla inesperada como esta.",
            ramiText: "El caos lindo de Güemes a la noche y que en dos cuadras pasás de una feria vintage a una charla inesperada como esta.",
            nextNode: "stage2_good"
          },
          {
            label: "Que acá estoy trabajando en un proyecto aeroespacial re groso con un millonario famoso.",
            ramiText: "Que acá estoy trabajando en un proyecto aeroespacial re groso con un millonario famoso.",
            nextNode: "stage2_guarded"
          },
          {
            label: "La verdad nada supera Carlos Paz, acá hay demasiado ruido y tráfico.",
            ramiText: "La verdad nada supera Carlos Paz, acá hay demasiado ruido y tráfico.",
            nextNode: "stage2_mid"
          }
        ]
      },
      stage2_guarded: {
        incoming: [
          "Jaja tranqui fantasma, tampoco hacía falta tirar currículum en el segundo mensaje 😅",
          "Si dejás de vender humo cinco minutos, ¿sabés elegir un buen bar en Güemes o solo mirás motores?"
        ],
        choices: [
          {
            label: "Touché, me merecía el descanso 😂 Dejo el currículum en casa y te invito un vermut tranquilo en Güemes sin hablar de trabajo.",
            ramiText: "Touché, me merecía el descanso 😂 Dejo el currículum en casa y te invito un vermut tranquilo en Güemes sin hablar de trabajo.",
            nextNode: "stage2_good"
          },
          {
            label: "No es humo, es posta lo que hago, si querés te mando fotos para que me creas.",
            ramiText: "No es humo, es posta lo que hago, si querés te mando fotos para que me creas.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_mid: {
        incoming: [
          "Uh fanático del lago a muerte jajaja. Igual algo de razón tenés con el tráfico.",
          "Si te muestro una terraza escondida en Nueva Córdoba donde no se escucha un solo colectivo, ¿cambiás de opinión?"
        ],
        choices: [
          {
            label: "Acepto el desafío. Si me convence la vista, la próxima te muestro mi rincón secreto de Carlos Paz.",
            ramiText: "Acepto el desafío. Si me convence la vista, la próxima te muestro mi rincón secreto de Carlos Paz.",
            nextNode: "stage2_good"
          },
          {
            label: "Difícil que me convenzas pero bueno, algún día probamos.",
            ramiText: "Difícil que me convenzas pero bueno, algún día probamos.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "Me gusta cómo pensás, tenés ojo detallista 🎨✨ Se nota que no sos el típico pibe que tira tres frases hechas.",
          "Esta noche salgo de la facu de diseño a las 21 por el Buen Pastor. ¿Coordinamos algo cerca de Güemes?"
        ],
        choices: [
          {
            label: "A las 21:15 te espero frente a la fuente. Elegí el primer trago vos y el segundo corre por mi cuenta.",
            ramiText: "A las 21:15 te espero frente a la fuente. Elegí el primer trago vos y el segundo corre por mi cuenta.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Capaz se me hace tarde volviendo a Carlos Paz, ¿no podés salir a las 18?",
            ramiText: "Capaz se me hace tarde volviendo a Carlos Paz, ¿no podés salir a las 18?",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: [
          "Mmm bueno tranqui, quedará para cuando estés con menos vueltas. Te dejo 10 Ortizas de un voucher de café de Nueva Córdoba!"
        ],
        rewardOrtizas: 10,
        statusAfter: "🎨 En otra sintonía"
      },
      climax_win: {
        incoming: [
          "Hecho 🍸✨ Qué buena sorpresa cruzarte por acá, carlospacense.",
          "Te pasé 28 Ortizas de un laburo de diseño que me pagaron recién así arrancamos bien la noche en Güemes!"
        ],
        rewardOrtizas: 28,
        statusAfter: "🎨 Vermut en Güemes a las 21:15"
      }
    }
  },
  {
    id: "girl_tami_fernet",
    name: "Tami 🥃",
    avatar: "🥃",
    status: "En línea · Previa del Centro",
    teaser: "Rami! Me quedaron tus lentes en la cartera desde la previa del finde...",
    nodes: {
      start: {
        incoming: [
          "Che Ramiro, acabo de encontrar unos lentes tuyos en mi cartera desde la previa del otro día 😂🕶️",
          "¿Te los devuelvo como buena samaritana o me vas a cobrar rescate?"
        ],
        choices: [
          {
            label: "En realidad los dejé a propósito para tener excusa de verte de nuevo. El rescate se paga con un fernet bien tirado.",
            ramiText: "En realidad los dejé a propósito para tener excusa de verte de nuevo. El rescate se paga con un fernet bien tirado.",
            nextNode: "stage2_good"
          },
          {
            label: "Uh menos mal que los encontraste! Decime dónde vivís y paso dos segundos a buscarlos.",
            ramiText: "Uh menos mal que los encontraste! Decime dónde vivís y paso dos segundos a buscarlos.",
            nextNode: "stage2_mid"
          },
          {
            label: "Si me los devolvés hoy te invito a salir donde quieras, prometo portarme bien.",
            ramiText: "Si me los devolvés hoy te invito a salir donde quieras, prometo portarme bien.",
            nextNode: "stage2_guarded"
          }
        ]
      },
      stage2_mid: {
        incoming: [
          "Jajaja dos segundos y chau, qué cero onda Ramiro 😅",
          "Igual tengo un rato libre esta noche antes de juntarme con mis amigas, ¿querés pasar tranqui a tomar algo o estás muy apurado?"
        ],
        choices: [
          {
            label: "Tenés razón, me salió demasiado práctico. Paso a las 20 con hielo y charlamos tranquilos antes de que salgas.",
            ramiText: "Tenés razón, me salió demasiado práctico. Paso a las 20 con hielo y charlamos tranquilos antes de que salgas.",
            nextNode: "stage2_good"
          },
          {
            label: "Solo paso rápido así no te atraso con tus amigas.",
            ramiText: "Solo paso rápido así no te atraso con tus amigas.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_guarded: {
        incoming: [
          "Jaja no hace falta prometer portarse bien ni sobornar tanto, suena medio desesperado 😂",
          "Si venís relajado y con buena charla alcanza y sobra. ¿Hacemos fernet en la terraza hoy?"
        ],
        choices: [
          {
            label: "Hecho, cero promesas raras: llevo el fernet y vos ponés la música.",
            ramiText: "Hecho, cero promesas raras: llevo el fernet y vos ponés la música.",
            nextNode: "stage2_good"
          },
          {
            label: "Bueno perdón, solo quería ser caballero con vos.",
            ramiText: "Bueno perdón, solo quería ser caballero con vos.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "Jajaja qué jugada sucia dejar los lentes a propósito, te banco mil 🥃🔥",
          "Venite tipo 20:30 que la noche está linda. Ojo que si el fernet te sale aguado no te devuelvo los lentes."
        ],
        choices: [
          {
            label: "70/30 exacto con espuma medida a ojo de ingeniero. 20:30 estoy tocando timbre.",
            ramiText: "70/30 exacto con espuma medida a ojo de ingeniero. 20:30 estoy tocando timbre.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Jaja mejor preparalo vos porque a mí a veces me sale medio fuerte.",
            ramiText: "Jaja mejor preparalo vos porque a mí a veces me sale medio fuerte.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: [
          "Bueno tranqui, después te los alcanzo por el centro! Te pasé 9 Ortizas del vaquita que sobró de la previa."
        ],
        rewardOrtizas: 9,
        statusAfter: "🥃 Te devuelve los lentes otro día"
      },
      climax_win: {
        incoming: [
          "Así sí, sin tibiezas 🥃✨ Te espero 20:30 con los lentes de rehén.",
          "De paso te transferí 26 Ortizas del fondo que sobró de la previa del finde para comprar el hielo y la coca!"
        ],
        rewardOrtizas: 26,
        statusAfter: "🥃 Previa privada a las 20:30"
      }
    }
  },
  {
    id: "girl_vip_cba_agus",
    name: "Agus (Nueva Córdoba) 📐",
    avatar: "📐",
    status: "En línea · Buen Pastor",
    teaser: "Eu ingeniero carlospacense, aprobaste el parcial del Buen Pastor...",
    nodes: {
      start: {
        incoming: [
          "Eu Ramiro, quedé re manija después de nuestra charla en el Buen Pastor 😂📐",
          "Entregué la maqueta recién y tengo el depto solo en la Yrigoyen. ¿Traés el fernet o venís a chamuyar con las manos vacías?"
        ],
        choices: [
          {
            label: "Te llevo flores, bombones y una carta que te escribí toda la tarde.",
            ramiText: "Te llevo flores, bombones y una carta que te escribí toda la tarde.",
            nextNode: "stage2_guarded"
          },
          {
            label: "Fernet 70/30, hielo y cero vueltas. En diez toco timbre y me mostrás esa maqueta famosa.",
            ramiText: "Fernet 70/30, hielo y cero vueltas. En diez toco timbre y me mostrás esa maqueta famosa.",
            nextNode: "stage2_good"
          },
          {
            label: "Qué sé yo, estoy lejos, capaz otro día paso.",
            ramiText: "Qué sé yo, estoy lejos, capaz otro día paso.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_guarded: {
        incoming: [
          "Jajaja pará Romeo, nos conocimos hace dos horas! Relajá un poco que así me asustás 😅",
          "Si venís sin tanta ceremonia y con un fernet bien frío, te perdono."
        ],
        choices: [
          {
            label: "Mala mía, bajo diez cambios. Fernet frío y buena charla, sin cartas.",
            ramiText: "Mala mía, bajo diez cambios. Fernet frío y buena charla, sin cartas.",
            nextNode: "stage2_good"
          },
          {
            label: "Bueno perdón, solo quería ser romántico.",
            ramiText: "Bueno perdón, solo quería ser romántico.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "Así me gusta, bien cordobés y sin chamuyo de película 🔥🥃",
          "Piso 4, depto B. Traé buena música porque si ponés algo aburrido te mando de vuelta a Carlos Paz en bondi."
        ],
        choices: [
          {
            label: "Pongo el playlist infalible y te gano el brindis de entrada. Ya voy subiendo.",
            ramiText: "Pongo el playlist infalible y te gano el brindis de entrada. Ya voy subiendo.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Bueno si querés elijo lo que vos digas, no me quiero mandar ninguna.",
            ramiText: "Bueno si querés elijo lo que vos digas, no me quiero mandar ninguna.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: ["Mmm medio tibio che, mejor la dejamos para otro finde! Te paso 8 Ortizas del vuelto del kiosco."],
        rewardOrtizas: 8,
        statusAfter: "📐 Quedó para otro finde"
      },
      climax_win: {
        incoming: [
          "🔥 ¡Jajaja qué personaje sos, Ramiro! Abrí bien los ojos cuando entres que ya estoy lista.",
          "Te transferí 28 Ortizas que gané vendiendo apuntes para que pagues la coca y el hielo 😘💸"
        ],
        rewardOrtizas: 28,
        statusAfter: "🥃 Piso 4B · Nueva Córdoba"
      }
    }
  },
  {
    id: "girl_vip_cba_cami",
    name: "Cami (La Cañada) 🛹",
    avatar: "🛹",
    status: "En línea · Skater cordobesa",
    teaser: "Che piloto, quedó pendiente la vuelta por La Cañada de noche...",
    nodes: {
      start: {
        incoming: [
          "Eu Rami! Acabo de salir del skatepark y las luces de La Cañada están increíbles 🛹✨",
          "¿Te animás a subirte a la tabla sin romperte la pera o preferís mirarme desde la vereda?"
        ],
        choices: [
          {
            label: "Me da un poco de miedo caerme, mejor te saco fotos desde un banco.",
            ramiText: "Me da un poco de miedo caerme, mejor te saco fotos desde un banco.",
            nextNode: "stage2_mid"
          },
          {
            label: "Si me caigo me cobrás un café; si clavo un giro me debés un beso bajo las tipas. ¿Cerramos apuesta?",
            ramiText: "Si me caigo me cobrás un café; si clavo un giro me debés un beso bajo las tipas. ¿Cerramos apuesta?",
            nextNode: "stage2_good"
          },
          {
            label: "Yo soy campeón mundial de skate, te paso el trapo seguro.",
            ramiText: "Yo soy campeón mundial de skate, te paso el trapo seguro.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_mid: {
        incoming: ["Jajaja dale no seas cagón, si te agarrás de mi mano no te caés. ¿Te la jugás?"],
        choices: [
          {
            label: "Con esa excusa para agarrarte la mano me subo hasta a un cohete. Vamos.",
            ramiText: "Con esa excusa para agarrarte la mano me subo hasta a un cohete. Vamos.",
            nextNode: "stage2_good"
          },
          {
            label: "Mejor miramos de lejos nomás.",
            ramiText: "Mejor miramos de lejos nomás.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "Ufff qué jugada peligrosa, me encanta que no te achiques 😏🔥",
          "Nos vemos en el puente de La Cañada en 15. Ojo que yo nunca pierdo una apuesta."
        ],
        choices: [
          {
            label: "Esta noche va a ser tu primera vez perdiendo, Cami. Llevo el café igual por las dudas.",
            ramiText: "Esta noche va a ser tu primera vez perdiendo, Cami. Llevo el café igual por las dudas.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Bueno si perdés no pasa nada, era en chiste.",
            ramiText: "Bueno si perdés no pasa nada, era en chiste.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: ["Jaja mucho humo che! Igual te dejo 8 Ortizas del pozo del skatepark."],
        rewardOrtizas: 8,
        statusAfter: "🛹 Patinando sola"
      },
      climax_win: {
        incoming: [
          "🔥 ¡Jajaja qué atrevido! Me gusta cómo retrucás sin miedo.",
          "Te pasé 28 Ortizas de una apuesta que gané hoy así cerramos la noche con medialunas y fernet 🛹💋"
        ],
        rewardOrtizas: 28,
        statusAfter: "🛹 Cita nocturna en La Cañada"
      }
    }
  },
  {
    id: "girl_vip_cba_rochi",
    name: "Rochi (Güemes) 🍸",
    avatar: "🍸",
    status: "En línea · Showroom Güemes",
    teaser: "Ya cerré el showroom y reservé esa mesa bajo las luces...",
    nodes: {
      start: {
        incoming: [
          "Ramiro... acabo de bajar la persiana del showroom en Güemes y me acordé de nuestro trato 🍸✨",
          "¿Seguís tan confiado como hoy a la tarde o ya te dio vértigo?"
        ],
        choices: [
          {
            label: "Si te digo la verdad estoy nervioso, sos demasiado para mí.",
            ramiText: "Si te digo la verdad estoy nervioso, sos demasiado para mí.",
            nextNode: "stage3_cold"
          },
          {
            label: "Cero vértigo, Rochi. Si ya reservaste esa mesa bajo las guirnaldas, llego en diez y te demuestro que no hablaba al pedo.",
            ramiText: "Cero vértigo, Rochi. Si ya reservaste esa mesa bajo las guirnaldas, llego en diez y te demuestro que no hablaba al pedo.",
            nextNode: "stage2_good"
          },
          {
            label: "Obvio, todas me dicen que soy irresistible.",
            ramiText: "Obvio, todas me dicen que soy irresistible.",
            nextNode: "stage2_guarded"
          }
        ]
      },
      stage2_guarded: {
        incoming: ["Jajaja bajá el ego dos pisos, ingeniero. Si venís real y sin cartel de galán, te espero."],
        choices: [
          {
            label: "Tenés razón, me pasé de agrandado. Voy real y con ganas de charlar en serio con vos.",
            ramiText: "Tenés razón, me pasé de agrandado. Voy real y con ganas de charlar en serio con vos.",
            nextNode: "stage2_good"
          },
          {
            label: "Es que soy así, tomalo o dejalo.",
            ramiText: "Es que soy así, tomalo o dejalo.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "Me encanta cuando alguien sostiene lo que promete 🍷🔥",
          "Mesa del fondo junto al patio interno. Traé tu mejor historia de Carlos Paz."
        ],
        choices: [
          {
            label: "Te cuento cómo domé a medio Carlos Paz... y después me contás qué te saca una sonrisa de verdad. Ya llego.",
            ramiText: "Te cuento cómo domé a medio Carlos Paz... y después me contás qué te saca una sonrisa de verdad. Ya llego.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Te voy a contar toda mi tesis de aeronáutica paso por paso.",
            ramiText: "Te voy a contar toda mi tesis de aeronáutica paso por paso.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: ["Uff me dormí leyendo eso, otro día será! Te paso 9 Ortizas del vale del bar."],
        rewardOrtizas: 9,
        statusAfter: "🍸 Otra noche en Güemes"
      },
      climax_win: {
        incoming: [
          "🔥 ¡Aprobado con diez, carlospacense! Me dejaste contando los minutos.",
          "Te pasé 30 Ortizas del fondo VIP del showroom para que arranquemos la noche en grande 🍸💋"
        ],
        rewardOrtizas: 30,
        statusAfter: "🍸 Brindis privado en Güemes"
      }
    }
  },
  {
    id: "girl_vip_ba_sofi",
    name: "Sofi (Palermo) 🗼",
    avatar: "🗼",
    status: "En línea · Buenos Aires",
    teaser: "Che cordobés, ya te conseguí lugar en la terraza de Palermo...",
    nodes: {
      start: {
        incoming: [
          "Eu Rami! Todavía me acuerdo de tu tonada frente al Obelisco 😂🗼",
          "Estoy en Palermo Soho esperando que me demuestres que los cordobeses tienen mejor onda que los porteños. ¿Qué hacemos?"
        ],
        choices: [
          {
            label: "Te compro un café en frasco a 25 lucas y nos sacamos 400 fotos para tu historia.",
            ramiText: "Te compro un café en frasco a 25 lucas y nos sacamos 400 fotos para tu historia.",
            nextNode: "stage2_guarded"
          },
          {
            label: "Escapamos de los cafés en frasco, nos metemos en un bar escondido de Palermo y te cuento cómo llegué a Buenos Aires en cohete.",
            ramiText: "Escapamos de los cafés en frasco, nos metemos en un bar escondido de Palermo y te cuento cómo llegué a Buenos Aires en cohete.",
            nextNode: "stage2_good"
          },
          {
            label: "No conozco nada de acá, elegí todo vos.",
            ramiText: "No conozco nada de acá, elegí todo vos.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_guarded: {
        incoming: ["Jajaja odio los cafés en frasco, me ofendés! Dame un plan con personalidad, dale."],
        choices: [
          {
            label: "Error de turista porteño. Bar tranqui con buena música y charla sin teléfonos, ¿va?",
            ramiText: "Error de turista porteño. Bar tranqui con buena música y charla sin teléfonos, ¿va?",
            nextNode: "stage2_good"
          },
          {
            label: "Bueno vamos al shopping entonces.",
            ramiText: "Bueno vamos al shopping entonces.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage2_good: {
        incoming: [
          "¡POR FIN un tipo con plan real en esta ciudad! 😍🔥",
          "Nos encontramos en Plaza Serrano a las 21. Si me hacés reír toda la noche, te ganás el título de Porteño Honorario."
        ],
        choices: [
          {
            label: "Guarda el título que yo soy cordobés hasta la médula, pero a las 21 estoy ahí para robarte la noche.",
            ramiText: "Guarda el título que yo soy cordobés hasta la médula, pero a las 21 estoy ahí para robarte la noche.",
            nextNode: "climax_win",
            isHotWin: true
          },
          {
            label: "Bueno dale, voy si no me pierdo en el subte.",
            ramiText: "Bueno dale, voy si no me pierdo en el subte.",
            nextNode: "stage3_cold"
          }
        ]
      },
      stage3_cold: {
        incoming: ["Jajaja qué verde sos para Capital! Te dejo 10 Ortizas para cargar la SUBE."],
        rewardOrtizas: 10,
        statusAfter: "🗼 Te cargó la SUBE"
      },
      climax_win: {
        incoming: [
          "🔥 ¡Jajaja me morí con esa respuesta! A las 21 puntual en Plaza Serrano.",
          "Te pasé 34 Ortizas de un bono de mi agencia así festejamos como reyes en Palermo 🗼💋"
        ],
        rewardOrtizas: 34,
        statusAfter: "🗼 Noche en Palermo Soho"
      }
    }
  }
];



