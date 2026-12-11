/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Dialogue System for Carlos Paz RPG - Villa Carlos Paz Retro RPG
 */

const DialogueEngine = {
  active: false,
  currentNpcId: null,
  currentIndex: 0,
  activeDialogue: null,
  onCloseCallback: null,

  // Dialogue Repository
  dialogues: {
    // STARTUP INTRO DIALOGUE
    "intro_celular": [
      { speaker: "Rami", text: "¡Uh, lpm! ¿Y mi celular? Juraría que lo dejé apoyado por acá..." },
      { speaker: "Rami", text: "No me digas que me lo volví a olvidar disociando con papitas fritas..." }
    ],

    "paco_party_talk": [
      { speaker: "Paco Bichordo", text: "¡Mirá lo que es esta caravana electro, Ramiro! ¡¡Reventamos Keops y la costanera, papá!!" },
      { speaker: "Paco Bichordo", text: "Trajimos a Nico y Gian de una, ¡somos el Dream Team de Carlos Paz dándola toda!" }
    ],
    "nico_party_talk": [
      { speaker: "Nico", text: "¡Jajaja tremendo! ¡Esto calibra mejor que cualquier lazo PID de la carrera!" },
      { speaker: "Nico", text: "¡Gané tantas Ortizas que hoy me pago los Fernet calentitos al sol de por vida!" }
    ],
    "gian_party_talk": [
      { speaker: "Gian", text: "¡¡Ejeee! La corriente de autovalores de la música viaja a toda velocidad." },
      { speaker: "Gian", text: "Rami, ¡te consagraste como el jugador táctico supremo de Carlos Paz!" }
    ],
    "mili_party_talk": [
      { speaker: "Mili (La Mili)", text: "¡Ay Rami, de verdad viniste! Sos un bombón total cuando no estás disociando con papitas." }
    ],
    "sol_party_talk": [
      { speaker: "Solci", text: "¡Esta fiesta está mil veces mejor que el boliche cheto del centro! ¡Qué buen gusto!" }
    ],

    "paco_cinematic_departure": [
      { speaker: "Nico", text: "¡¡Esa Paco!! ¡¡Esa Rami!! ¡Acá aparecemos para copar la escena!" },
      { speaker: "Gian", text: "¡¡Suba, suba que ya arranca la caravana! ¡Hoy disociamos en Zebra y Molino Rojo con música electro!" },
      { speaker: "Paco Bichordo", text: "¡Siiiiii! ¡Suban los dos a la motito 110! ¡Tres en una moto es la verdadera ley de la costanera, la Muni no nos alcanza ni con binoculares!" },
      { speaker: "Rami", text: "¡¡VAAAAMOOOO!! ¡Acelerá Paco, tirale un corte en segunda y salgamos volandooo!" }
    ],

    "policia_raid": [
      { speaker: "Policía de la Muni", text: "¡ALTO AHÍ! ¡MUNICIPALIDAD DE CARLOS PAZ! ¡Están todos demorados por ruidos molestos en la vía pública!" },
      { speaker: "Policía de la Muni", text: "¡Apaguen los parlantes y esa compu alienígena! Y nadie toque las motos, que pedimos grúa." },
      { speaker: "Rami", text: "Uh la puta madre, siempre cagando la caravana... ¡Corran guachos, sálvese quien pueda!" },
      { speaker: "Paco Bichordo", text: "¡Aguanten, yo los distraigo tirando un corte al vacío re potente! ¡Huyan a los matorrales de la Aerosilla!" }
    ],

    "policia_battle_trigger": [
      { speaker: "Policía", text: "¡Te encontré, Ramiro! No podés escapar de la Ley de la Muni. ¡Vas a pagar por cada decibelio de más!" },
      { speaker: "Rami", text: "Escuchame bien, oficial... Mi amigo Fili me enseñó que la verdadera ley se escribe con la reposera en la mano." },
      { speaker: "Policía", text: "¡¿Desacato?! ¡Pedimos refuerzos! ¡OPERATIVO GIGANTE EN 2D AHORA MISMO!" },
      { speaker: "Rami", text: "Vengan todos si quieren... ¡Hoy la Peatonal es el campo de batalla!" }
    ],

    // ABUELA (NPC 4) - Cariñosa, piola y graciosa
    "abuela": [
      { speaker: "La Abuela", text: "¡Hola Ramiro querido! Te dejé mate cocido calentito y unos criollos recién salidos. ¿Salís a patear Carlos Paz?" }
    ],
    "abuela_paco_fight": [
      { speaker: "La Abuela", text: "¡Ojo mi cielo! Ese Paco se metió acá haciéndose el pesado. ¡Vos podés con él, cuando termine te preparo unas milanesas!" }
    ],

    // PACO BICHORDO (NPC 3) - Electro Party & Collect Ortizas
    "paco_mision": [
      { speaker: "Paco Bichordo", text: "¡Esa Rami, hermano de mi vida! Qué facha que clavaste." },
      { speaker: "Paco Bichordo", text: "Escuchame: hoy hay una FIESTA ELECTRO zarpada en ShowBeach frente al lago. ¡Tenemos que acoplarnos SÍ O SÍ de caravana!" },
      { speaker: "Paco Bichordo", text: "El bajón es que ando re seco y no me quedó ni un billete de diez pesos para el pasaje de interurbano." },
      { speaker: "Paco Bichordo", text: "Juntá al menos unas 500 Ortizas (que andes levantando de onda charlando, o cobrando de carreritas o liquidando giles) para pagar el viaje, ¡y nos mandamos!" }
    ],

    "paco_success": [
      { speaker: "Paco Bichordo", text: "¡NOOO, MENTIRA! ¡¿Me estás diciendo que ya tenés las 500 Ortizas, culiau?!" },
      { speaker: "Paco Bichordo", text: "¡Sos el amo indiscutido de la Peatonal de Carlos Paz! Guardá la motito en el garage antes de que la fichen..." },
      { speaker: "Paco Bichordo", text: "¡Y arranquemos ya mismo en caravana a Zebra Club, papá!" },
      { speaker: "Rami", text: "¡Siiii loco! Gracias Nona por bancar siempre, ¡hoy se baila fuerte en Zebra!" }
    ],

    // CHICA DEL BARRIO (NPC 5 - Mili) - Interactive Chamuyo
    "chica_mili": [
      { speaker: "Mili", text: "Ah, pero mirá quién apareció en la Costanera. El galán olvidadizo de Carlos Paz... ¿Te acordás de mí o ya me clavaste el visto para siempre?" }
    ],
    "mili_ruta_dos": [
      { speaker: "Mili", text: "Mmm, suena a excusa barata... pero al menos tenés poesía. ¿Y ahora, te vas a seguir haciendo el distraído?" }
    ],
    "mili_ruta_tres": [
      { speaker: "Mili", text: "Jeje, mirá cómo saltaste al toque. Okey galán, acepto la idea, pero ¿qué me vas a ofrecer?" }
    ],
    "mili_fail_dos": [
      { speaker: "Mili", text: "Ay Rami, vos no cambiás más. Cero esfuerzo, chau pibe." }
    ],

    // CHICA DEL BARRIO (NPC 6 - Sol) - Interactive Chamuyo
    "chica_sol": [
      { speaker: "Sol", text: "¡Ramiro! Estaba re aburrida en la Peatonal. Qué facha que tenés hoy... ¿Me trajiste los criollitos de manteca que me prometiste?" }
    ],

    // LA JENNY DE LAS TEJAS
    "chica_jenny": [
      { speaker: "Jenny", text: "¡Ataaaajalo al Rami! ¿Qué hacés pateando la vereda tan solo, bombón? ¿Me vas a invitar un Pritty con limón frío o te vas a hacer el exquisito?" }
    ],

    // SOFIA LA CHETA DE LOS MANANTIALES
    "chica_sofia": [
      { speaker: "Sofía", text: "O sea... gordi, ¡no lo puedo creer! ¿Ramiro? ¿Qué hacés caminando por la calle en vez de estar en el parador Zebra o en ShowBeach tomando un capuccino?" }
    ],

    // Charmed reminders
    "mili_charmed_reminder": [
      { speaker: "Mili", text: "¡Ramiro, andá a juntarte con Paco para ir al baile! Jajaja, ¡nos vemos más tarde en Keops!" }
    ],
    "sol_charmed_reminder": [
      { speaker: "Sol", text: "¡Suerte con tus aventuras, Rami! No te olvides de contarme cómo estuvo la fiesta." }
    ],
    "jenny_charmed_reminder": [
      { speaker: "Jenny", text: "¡Metele pata, galán de Carlos Paz! ¡Que el duende del Cucú no te robe las ideas!" }
    ],
    "sofia_charmed_reminder": [
      { speaker: "Sofía", text: "¡Osea, divertite mil en la fiesta electro, gordi! ¡Metele onda!" }
    ],

    "paco_reminder": [
      { speaker: "Paco Bichordo", text: "¡Metele Ramiro, hermano! La noche en la costanera de Carlos Paz se pasa volando." },
      { speaker: "Paco Bichordo", text: "Acordate: charlá y tirale tus mejores palabras a las milipili y gringuitas del barrio." },
      { speaker: "Paco Bichordo", text: "Si las lográs convencer, seguro te tiran Ortizas de onda. ¡Traete 500 en cartera!" }
    ],

    // MICAELA
    "chica_micaela": [
      { speaker: "Micaela", text: "¡Hola lindo! Qué calor insoportable que hace en la vereda. ¿De dónde saliste tan apurado? ¿Te animás a que vayamos a refrescarnos al río o le tenés miedo al agua fría?" }
    ],

    // CAMILA
    "chica_camila": [
      { speaker: "Cami", text: "Hola viajero... estaba acá tocando la guitarra y disociando con un juego de celu. ¿Vos también sentís que las aerosillas tienen una energía re mística hoy?" }
    ],

    "micaela_charmed_reminder": [
      { speaker: "Micaela", text: "¡Ay Rami, me dejaste temblando! Jajaja, ¡ojalá te vaya hermoso en los boliches de la autopista!" }
    ],

    "camila_charmed_reminder": [
      { speaker: "Cami", text: "Paz y amor, Rami. Jugá al celu cuando te pinte la locura, ¡nos vemos en las sierras!" }
    ],

    // MAMÁ DE GIAN (SANGUCHERÍA FIRENZE)
    "mama_gian": [
      { speaker: "Mamá de Gian (Firenze)", text: "¡Hola, Ramiro! Bienvenido a Firenze. Soy Dany, la mamá de Gian... ¿Así que vos sos el amigo de mi nene?" },
      { speaker: "Mamá de Gian (Firenze)", text: "Acá preparo los sánguches más ricos frente al San Roque, bien calientes y con receta propia de Carlos Paz." },
      { speaker: "Mamá de Gian (Firenze)", text: "Decime... ¿Querés comprar algunos sanguchitos para curar tus heridas o preferís que te enseñe a invertir tus Ortizas en CriptoGians?" }
    ],
    "mama_gian_shop_trigger": [
      { speaker: "Mamá de Gian (Firenze)", text: "¡Bárbaro! Acá tenés la terminal de Firenze. Comé rico o invertí bien antes de que la devaluación te coma las Ortizas." }
    ],
    "mama_gian_flirt": [
      { speaker: "Mamá de Gian (Firenze)", text: "¡Ay, qué pícaro que sos...! Jajaja, Gian me dijo que eras muy bromista, Rami." },
      { speaker: "Mamá de Gian (Firenze)", text: "Mirá que soy una mujer casada y me mantengo re joven haciendo pilates, así que no te me desboques, pibe. Si venís a comprar un rico sánguche de milanesa, contá conmigo, pero tranqui." }
    ],
    "mama_gian_bye": [
      { speaker: "Mamá de Gian (Firenze)", text: "¡Cuidate mucho en las Peatonales, Rami! Si te da hambre o querés ver lo de las criptomonedas, ¡ya sabés dónde encontrarme!" }
    ],

    "fili_capi": [
      { speaker: "Fili (El Capi)", text: "¡EEEEEH RAMÓN, CABEZA DE CONO, QUÉ SE DICE CULIAAAU! Qué paz que hay acá tirado... Pero escuchame gordi, ando destruidazo del mate." },
      { speaker: "Fili (El Capi)", text: "Vengo de una relación re tóxica con la Valee Chavess... lpm, culiá. Me metió una cautelar por Keops, me mide la nafta de la moto y me corta el 4G, toy re perseguido loco." },
      { speaker: "Fili (El Capi)", text: "Pero pará, asentá el termo: ¡se pudrió la costanera, culiau! Unos inspectores verdes de la Muni andan duros, zombificados por la radiación del lago San Roque o alguna Fanta de Khalama." },
      { speaker: "Fili (El Capi)", text: "Andan queriendo morder la yugular del que se regale. Te tengo que dar el kit de supervivencia de la costanera antes de que te dejen sin riñón." }
    ],
    "capi_combat_reminder": [
      { speaker: "Fili (El Capi)", text: "¡Meteles sifonazos Prity en la jeta, gordi! O revoleales la reposera de aluminio para desparramarlos." },
      { speaker: "Fili (El Capi)", text: "Acordate el combo táctico: tocá de una al zombie de la Muni para detonarlo, y cambiá de arma arriba a la derecha. ¡Acelerá en segunda!" }
    ],

    "terrible_ian": [
      { speaker: "El Terrible Ian", text: "¡Eeeeh culiazooo! ¡Soy el Terrible Iaaaan! ¡Tengo 12 años y hoy desayuné tres botellas de Pepsi de litro con gomitas ácidas, lpm!" },
      { speaker: "El Terrible Ian", text: "¡Mirá cómo tiemblan mis píxeles, gordi! ¡Tengo un exceso de azúcar que viaja a la velocidad de la luz!" },
      { speaker: "El Terrible Ian", text: "Te juego unas carreritas en mi moto 110 esquivando cortes de calles. ¡La inscripción sale 15 Ortizas! Si pasás los 8 puntos te ganás un fajo de 35 Ortizas." },
      { speaker: "El Terrible Ian", text: "Si chocás al toque... ¡jajajajaja, perdés las 15 Ortizas y te vas silbando bajito para tu casa, culiau!" }
    ],
    "ian_challenge_reminder": [
      { speaker: "El Terrible Ian", text: "¡Qué onda pa, le corremos de vuelta? ¡La inscripción sale 15 Ortizas de riesgo y mi azúcar sigue en 450! ¡Vas a morder el polvo!" }
    ],

    // EL NEGRO DEL CIBER
    "ciber_negro": [
      { speaker: "El Negro del Ciber", text: "¡Qué hacés Ramiro, culiau! Estás más colgado que módem de 56k." },
      { speaker: "El Negro del Ciber", text: "Si te pinta la disociación, sentate al fondo, tocá la PC con pantalla de tubo o tu propio celu, ¡y ganate unas Ortizas jugando!" }
    ],

    // NACHO - THE ECCENTRICT SEDUCER
    "nacho_cheto": [
      { speaker: "Nacho", text: "¿Pero qué tenemos acá? ¿Un ejemplar de la plebe de Carlos Paz?" },
      { speaker: "Nacho", text: "Volví de Europa de vacaciones a visitar a mi mejor amigo Gian y te encuentro mendigando cambio. Estudiar Ingeniería Química en España y laburar en el hotel me pagó este viaje, gordi." },
      { speaker: "Nacho", text: "¿Seguís mendigando clases particulares de física para terminar Aeronáutica? Qué patético. Fuimos juntos a la secundaria con Nico, pero vos y él eran más del grupo marginal de Fede y Frankito Bonobon." },
      { speaker: "Nacho", text: "Hoy me levanté con ganas de humillarte un rato antes de ver a mi novia Abril. ¿Te animás a un Duelo de Ego o te vas sollozando al Ciber?" }
    ],
    "nacho_battle_start": [
      { speaker: "Nacho", text: "¡JA! A ver si tus clases particulares te enseñaron a bancar el carisma de un trotamundos." }
    ],
    "nacho_ignorar": [
      { speaker: "Nacho", text: "Típico del grupo de Fede y Frankito, puro miedo. Rajá de mi costanera antes de que te cobre impuestos en Euros." }
    ],
    "nacho_after_duel_win": [
      { speaker: "Nacho", text: "¡NOOO! ¡¿Cómo me vas a ventilar lo de los arbustos con Gian?! ¡Eso fue culpa del Fernet barato!" },
      { speaker: "Nacho", text: "Y lo de la Costanera... ¡fue un malentendido con la patrulla municipal de Carlos Paz!" },
      { speaker: "Nacho", text: "Tomá, andá de caravana al baile, pero no le cuentes nada de esto a Abril por favor..." }
    ],
    "nacho_after_duel_loss": [
      { speaker: "Nacho", text: "Jajaja, ¡te dejé más destruido que tu carrera de Aeronáutica!" },
      { speaker: "Nacho", text: "Seguí dándole clases particulares a los nenes del secundario. ¡Me vuelvo a España con mi auto nuevo y mi billetera intacta!" }
    ],

    // CASA DE NICO
    "nico_house": [
      { speaker: "Nico", text: "¡Ehh Rami! Bienvenido a mi palacio de la sabiduría aeronáutica y... de las fiestas." },
      { speaker: "Nico", text: "Acá tengo la compu armada, la guitarra, y la pileta de fondo. ¡Es épico, man!" },
      { speaker: "Nico", text: "Además, estuve diseñando un nuevo artefacto volador... ¡un dron de carrera de fibra de carbono!" },
      { speaker: "Nico", text: "El problema es que tengo un quilombo bárbaro sintonizando el lazo de actitud. Como estás estudiando Ingeniería Aeronáutica, ¡te desafío a calibrar mi lazo cerrado PID a ver si sos tan aerodinámico o si tus apuntes están de adorno!" }
    ],

    // CASA DE GIAN
    "gian_house": [
      { speaker: "Gian", text: "¡Qué onda pa! Entraste a mi santuario. Silencio que estoy editando un video." },
      { speaker: "Gian", text: "Mi casa es la más épica de la cuadra. Mirá ese piso con luces LED RGB, ¿te gusta? Quedaste re ciego." }
    ],

    // ENFERMERA SEXY
    "enfermera": [
      { speaker: "Enfermera", text: "Hola Ramiro... te veo algo lastimado después de tantas batallas en la peatonal. ¿Necesitás una... revisión completa?" },
      { speaker: "Enfermera", text: "Tengo mi botiquín especial, pero sólo atiendo a pacientes que saben cómo cuidar... mis herramientas tácticas 😉." }
    ],
    "enfermera_flirt": [
      { speaker: "Rami", text: "Y... digamos que mi salud requiere toda tu atención intensiva, y la verdad me siento mil veces mejor nomás de mirarte los ojos." },
      { speaker: "Enfermera", text: "¡Mmm, qué tierno y atrevido! Me convenciste. Vení que te curo esas heridas, mi amor." },
      { speaker: "Enfermera", text: "(La enfermera te curó al **100%** la vida). ¡Suerte en la caravana, bombón!" }
    ],
    "enfermera_awkward": [
      { speaker: "Rami", text: "Eh... s-sí, bueno, yo me di un golpe disociando contra un árbol... mido los voltajes del PID y vuelvo, ¡chau!" },
      { speaker: "Enfermera", text: "Ay Ramiro, siempre tan nerd y asustadizo. Mejor andá a jugar a la compu nomás. Siguiente." }
    ],

    // ENTRENADOR EMMY - EL DT ESTAFADOR
    "emmy_dt": [
      { speaker: "Entrenador Emmy", text: "¡Muchachos! ¡Esa intensidad la quiero en la final! ¡Hay que meter pierna, corazón y dejar todo en el parqué seco del playón!" },
      { speaker: "Entrenador Emmy", text: "Ah, Ramiro... vos estás acá. Escuchame una cosita, un temita logístico... ¿te acordás de las camperas del equipo que les cobré hace siete meses?" },
      { speaker: "Entrenador Emmy", text: "Vos y Nico, y bueno Gian y Fili también. Se demoraron en aduana por un tema de importación textil porque están hechas con tela china antitranspirante premium." },
      { speaker: "Entrenador Emmy", text: "Pero te prometo, ¡te doy mi palabra! Que la semana que viene llegan. Eso sí... faltó un puchito de plata para destrabar el container... necesito que me prestes unas Ortizas." },
      { speaker: "Entrenador Emmy", text: "¡Dale, si vos sos el capitán sin cinta! Juguemos un mini picadito acá, un Duelo de Futsal. ¡Si me ganás, te perdono la cuota mensual! ¿Qué decís?" }
    ],
    "emmy_battle_start": [
      { speaker: "Entrenador Emmy", text: "¡Atate los cordones que se viene la masterclass del Pep Guardiola de Las Sierras!" }
    ],
    "emmy_battle_start_2": [
      { speaker: "Entrenador Emmy", text: "¡A ver si aprendés a tocar viejo! ¡A un toque y moviéndose, que el futsal lo inventamos nosotros!" }
    ],
    "emmy_battle_start_3": [
      { speaker: "Entrenador Emmy", text: "¡Se viene el CÓRDOBA CLÁSICO! ¡Quiero ver si sos capaz de leer las tácticas del DT rival!" }
    ],
    "emmy_ignorar": [
      { speaker: "Entrenador Emmy", text: "¡Falta de actitud! ¡Así nunca vamos a clasificar al torneo interbarrial de futsal! ¡Después no me llames llorando!" }
    ],
    "emmy_after_duel_win": [
      { speaker: "Entrenador Emmy", text: "¡Ayyy, me tiró el isquiotibial! ¡Esto fue un robo a mano armada! ¡Claramente el piso estaba resbaladizo!" },
      { speaker: "Entrenador Emmy", text: "Bueno, me ganaste en buena ley. Pero no te ilusiones, que sigo siendo tu DT. Ah, y de paso, las camperas... capaz tarden dos mesecitos más." },
      { speaker: "Entrenador Emmy", text: "Tomá unas Ortizas de la 'caja chica' del club por la victoria. Pero no le digas a los viudos del Futsal." }
    ],
    "emmy_after_duel_loss": [
      { speaker: "Entrenador Emmy", text: "¡Eso es jerarquía internacional! ¡Aprendan cómo se pisa la pelota, crías de pecho!" },
      { speaker: "Entrenador Emmy", text: "Mañana a las 6 AM doble turno de flexiones en el barro, por humillar la camiseta. Y dejame estas Ortizas para las camperas." }
    ]
  },

    // Interactive options pathways
    choices: {
      "mama_gian": [
        {
          text: "A) ¡Sí, por favor! Mostrame el menú y contame de las Criptos",
          next: "mama_gian_shop_trigger"
        },
        {
          text: "B) Disculpame, me distraje de solo mirarte (Chamuyar)",
          next: "mama_gian_flirt"
        },
        {
          text: "C) No, gracias, sigo de viaje",
          next: "mama_gian_bye"
        }
      ],
      "enfermera": [
        {
          text: "A) 'Mi salud requiere toda tu atención intensiva, pero con mirarte los ojos ya me siento curado...'",
          next: "enfermera_flirt"
        },
        {
          text: "B) 'Eh... yo... me di contra un pino. Mejor me voy a chequear el lazo de control PID...'",
          next: "enfermera_awkward"
        }
      ],
      "intro_celular": [
      {
        text: "A) Seguir durmiendo un ratito más (Y disociar fuerte)",
        next: "intro_dormir"
      },
      {
        text: "B) Levantarse de una patada",
        next: "intro_levantarse"
      },
      {
        text: "C) Mirar debajo de la cama (Buscar a fondo)",
        next: "intro_cama"
      }
    ],
    "abuela": [
      {
        text: "A) 'Gracias nona, sos lo más grande. Me voy a juntar las 500 Ortizas para la fiesta con Kari.'",
        next: "abuela_mimo"
      },
      {
        text: "B) '¿Lo viste a Paco por la cuadra? Anda haciéndose el vivo con mi celular.'",
        next: "abuela_paco_tip"
      },
      {
        text: "C) 'Nona, ¿me hacés un tecito de peperina para recuperar energías?'",
        next: "abuela_cura"
      }
    ],
    "paco_mision": [
      {
         text: "A) '¡De una negro! Voy a patear todas las veredas y la costanera para juntarlas ya.'",
         next: "paco_aceptar"
      },
      {
         text: "B) '¿500? Es muy difícil para mi memoria disoluta. ¿Hacemos un plan de escape táctico?'",
         next: "paco_plan_imposible"
      },
      {
         text: "C) '¿La policía provincial no andará cobrando multas secretas con las Ortizas? Me da paranoia...'",
         next: "paco_muni_paranoia"
      },
      {
         text: "D) '¿500 Ortizas, Paco? Sos tremendo vividor. Tu moto 110cc no tiene compresión y encima me robaste el celu.'",
         next: "paco_provocar"
      }
    ],
    "paco_reminder": [
      {
         text: "A) 'De una Paco, sigo juntando.'",
         next: "paco_reminder_ok"
      },
      {
         text: "B) '¡Sos re pesado con las Ortizas, culiau! Te voy a romper la visera de un bife.'",
         next: "paco_provocar"
      }
    ],
    "paco_provocar": [
      {
        text: "A) '¡Vení, tirame un corte si te da el cuero! ¡Te reviento la visera!'",
        next: "paco_duelo_ego_start"
      },
      {
        text: "B) 'Bueno, exageré che... te banco la 110cc aunque largue humo blanco.'",
        next: "paco_disculpa"
      }
    ],
    "chica_mili": [
      {
        text: "A) '¡Bloquearte jamás, reina! Es que me quedé disociando mirando el atardecer.'",
        next: "mili_ruta_dos"
      },
      {
        text: "B) '* Tirarle un chamuyo genérico sin acordarte en absoluto de quién es ella *'",
        next: "mili_chamuyo"
      },
      {
        text: "C) 'Hola hermosa... ¿Cómo me voy a olvidar? Te invito a tomar algo, ¿qué te parece?'",
        next: "mili_ruta_tres"
      }
    ],
    "mili_ruta_dos": [
      {
        text: "A) 'Ah, no, te lo prometo. Pensaba en invitarte a la gran fiesta de esta noche, si te animás.'",
        next: "mili_success"
      },
      {
        text: "B) 'Bueno es que suelo ver atardeceres seguido porque no me banco esta ciudad.'",
        next: "mili_fail_dos"
      }
    ],
    "mili_ruta_tres": [
      {
        text: "A) '¿Qué tal un buen trago y una vuelta en la moto juntos?'",
        next: "mili_success"
      },
      {
        text: "B) 'A la plaza, a comer lo que nos alcance con estas moneditas que tengo acá...'",
        next: "mili_fail_dos"
      }
    ],
    "chica_sol": [
      {
        text: "A) 'Sos más linda que un alfajor El Nazareno de dulce de leche o un Fernet helado viendo el amanecer desde la Aerosilla...'",
        next: "sol_success"
      },
      {
        text: "B) 'Me sentí perseguido por los vendedores de praliné de la costanera y me disocié comiendo papitas bajo un árbol.'",
        next: "sol_fail"
      },
      {
        text: "C) 'Se los comió mi Abuela antes de transformarse en un dragón gigante con mal aliento de chimichurri.'",
        next: "sol_abuela_drag"
      }
    ],
    "chica_jenny": [
      {
        text: "A) '* Empezás a comer papas fritas de la nada con cara de asustado * Es que... los de la grúa municipal me andan persiguiendo la moto...'",
        next: "jenny_papas"
      },
      {
        text: "B) '¡De una, Jenny! Pero mirá que soy tan colgado que capaz me olvido el Pritty y te tomo a besos a vos...'",
        next: "jenny_success"
      },
      {
        text: "C) '¿Quién sos vos? Qué mala memoria que tengo che... ¿Nos conocemos de la Peatonal?'",
        next: "jenny_fail"
      }
    ],
    "chica_sofia": [
      {
        text: "A) 'Perdí mi celular de nuevo, Sofi. ¿Vos no me prestás tu iPhone 15 Pro Max con funda de silicona?'",
        next: "sofia_papas"
      },
      {
        text: "B) 'Me dolió un poco la nuca con el fresco y me metí a comer papas fritas abajo de la cama.'",
        next: "sofia_fail"
      },
      {
        text: "C) 'Es que prefiero de verdad la peatonal para cruzarme con reinas de Córdoba Capital como Sofi...'",
        next: "sofia_success"
      }
    ],
    "chica_micaela": [
      {
        text: "A) '¿Travesuras? ¿Vas a ayudarme a robarle la visera a Paco o a pincharle las ruedas a los de la Muni?'",
        next: "micaela_funny"
      },
      {
        text: "B) '¡De una! Yo no le tengo miedo al peligro, y menos si el premio es estar con vos...'",
        next: "micaela_success"
      },
      {
        text: "C) '* Te asustás y empezás a comer papas de una bolsa frenéticamente... * No me vigilen...'",
        next: "micaela_fail"
      }
    ],
    "chica_camila": [
      {
        text: "A) 'No digas cosas místicas, hippie de Carlos Paz. Mi Abuela se volvió dragón y las papitas son la única verdad.'",
        next: "camila_fail"
      },
      {
        text: "B) 'Totalmente, Cami... El cosmos fluye, pero si nos disociamos juntos es más lindo. ¿Cantamos unos temas de Divididos?'",
        next: "camila_success"
      },
      {
        text: "C) '¿Un juego del celu? ¡Yo tengo terrible vicio! Te juego un mano a mano por ver quién es más colgado.'",
        next: "camila_gamer"
      }],
    "fili_capi": [
      {
        text: "A) '¡De una, rey de Carlos Paz! Enseñame el noble arte del cintarazo y la defensa carlospacense.'",
        next: "capi_success"
      },
      {
        text: "B) '¿Zombies en la costanera, gordi? ¿Qué le metieron a tu Fernet Vittone caliente, tiza molida?'",
        next: "capi_funny"
      },
      {
        text: "C) '* Te persigue la paranoia de que caiga la Valee Chavess con la cana y devorás papitas mirando las palmeras *'",
        next: "capi_fail"
      }
    ],
    "terrible_ian": [
      {
        text: "A) '¡De una, guachín! (Pagar 15 Ortizas de inscripción y correr)'",
        next: "ian_race_accept"
      },
      {
        text: "B) 'Pará un poco, pibe. Tomá agua o te va a dar un pico de glucemia y vas a explotar.'",
        next: "ian_race_water"
      },
      {
        text: "C) '* Te da paranoia de que sea un inspector de la Muni encubierto de 12 años * ¡No me corras, cana!'",
        next: "ian_race_fail"
      }
    ],
    "nacho_cheto": [
      {
        text: "A) 'Acepto el desafío, Nacho. Tu plata no compra mi carisma carlospacense.'",
        next: "nacho_battle_start"
      },
      {
        text: "B) 'No tengo tiempo para tus delirios de millonario, Nacho. Rajá de acá.'",
        next: "nacho_ignorar"
      }
    ],
    "emmy_dt": [
      {
        text: "A) 'Acepto el desafío de Ocupar Posiciones con el Balón.'",
        next: "emmy_battle_start"
      },
      {
        text: "B) 'Emmy, mejor pasamos a la Práctica de Sistema de Pases.'",
        next: "emmy_battle_start_2"
      },
      {
        text: "C) 'Me siento táctico hoy. ¡Jugamos la Masterclass Defensiva en el Clásico!'",
        next: "emmy_battle_start_3"
      },
      {
        text: "D) 'Emmy, me debés plata. No te juego nada y cobrate la campera.'",
        next: "emmy_ignorar"
      }
    ],
    "nico_house": [
      {
        text: "A) 'Che Nico, ¿podrás bypassear la billetera virtual de la Muni para hackearme unas Ortizas?'",
        next: "nico_hack_success"
      },
      {
        text: "B) '¡Qué zarpada la compu! ¿Me dejás jugar una partida de Counter-Strike para desestresarme del apocalipsis?'",
        next: "nico_counter"
      },
      {
        text: "C) '¡Obvio papá! Saquemos ese osciloscopio que la teoría de control y la ingeniería aeronáutica la tengo atadísima. ¡Venga ese lazo PID!'",
        next: "nico_pid_challenge_start"
      }
    ],
    "gian_house": [
      {
        text: "A) '¡Gian, armemos un escrache épico de TikTok para quemar al Entrenador Emmy con la estafa de las camperas chinas!'",
        next: "gian_tiktok"
      },
      {
        text: "B) 'Señor... estoy disociando fuertemente en esta alfombra de LEDs. Siento que soy un pibe de neón.'",
        next: "gian_disociar"
      },
      {
        text: "C) '¡Gian! Desafiame a tu reto EigenFlow de álgebra lineal y autovalores para apostar mis Ortizas.'",
        next: "gian_eigenflow_challenge_start"
      }
    ]
  },

  // Result dialogs after selections
  results: {
    "nico_pid_challenge_start": [
      { speaker: "Nico", text: "¡Esa es mi bestia aerodinámica! Ponete cómodo, abrí la consola de control y sintonizá los coeficientes Kp, Ki y Kd." },
      { speaker: "Nico", text: "Diseñé 4 fases dinámicas. El dron de fibra de carbono tiene que mantenerse estable y responder a las ráfagas con exactitud." },
      { speaker: "Nico", text: "¡Demostrame de qué estás hecho, futuro Ingeniero Aeronáutico!" }
    ],
    "nico_pid_success": [
      { speaker: "Nico", text: "¡¡NOOOO CHABÓN, SOS UN CRACK TOTAL!! ¡Sintonizaste la estabilidad de frecuencia impecable!" },
      { speaker: "Nico", text: "Mirá ese amortiguamiento... ni un solo overshoot sobrepasa la tolerancia de fase. El viento del San Roque no le hace ni cosquillas." },
      { speaker: "Rami", text: "Tantos finales de Control Automático y Aerodinámica sirvieron para algo de provecho en esta vida..." },
      { speaker: "Nico", text: "¡De una, rey de los fluidos! Tomá de premio estas 80 Ortizas y este chip de aviónica modificado. ¡Sos oficialmente el calibrador premium del grupo!" }
    ],
    "nico_hack_success": [
      { speaker: "Nico", text: "Uhhh... a ver... * teclea furiosamente en su teclado mecánico de luces ruidosas * " },
      { speaker: "Nico", text: "¡SÍ! Logré meterle un bypass DNS al portal de la Municipalidad de Carlos Paz." },
      { speaker: "Nico", text: "Ahí tenés un 'reintegro misterioso' de 30 Ortizas directo a tu cuenta. ¡¡Usa esa guita con carisma!!" }
    ],
    "nico_counter": [
      { speaker: "Nico", text: "¡De una! Ponete los auriculares. Te ganaste una partida contra los bots de Dust 2." },
      { speaker: "Rami", text: "* Rami juega de memoria tirando headshots y disocia completamente del trauma de las camperas chinas... *" },
      { speaker: "Nico", text: "¡Tremendo! Sos crack en segunda. ¡Ya tenés los reflejos bien listos para driblear a Emmy en el pica-futsal!" }
    ],
    "gian_tiktok": [
      { speaker: "Gian", text: "¡¡Uyyyy de una!! * saca un pedazo de trípode circular, micrófono corbatero y sintoniza la luz * " },
      { speaker: "Gian", text: "¡¡ESTO VA A SER VIRAL EN TODA LA PROVINCIA!! Grabamos tu cara simulando desparpajo total mientas imitamos los audios de Emmy rogando por plata." },
      { speaker: "Gian", text: "¡Es tendencia en la Costanera! En una hora conseguimos 100K streams. Emmy nos quiere clavar amparo pero ya cobramos." },
      { speaker: "Gian", text: "Tomá 30 Ortizas redondas de las ganancias del fondo de creadores de TikTok. ¡La popularidad carlospacense paga bien!" }
    ],
    "gian_disociar": [
      { speaker: "Gian", text: "Jajajaja, de una. Siento que este piso LED te deprime o te saca el astigmatismo de golpe." },
      { speaker: "Gian", text: "Quedate tirado en la alfombra silbando bajito. Yo sigo renderizando el vlog de la caravana." }
    ],
    "gian_eigenflow_challenge_start": [
      { speaker: "Gian", text: "¡Uhhhh! ¿Querés ver cómo se deforma el espacio, Rami? Metete en mi simulador de autovalores." },
      { speaker: "Gian", text: "Diseñé 5 niveles de autovalores, órbitas, atractores y espirales complejas de álgebra lineal pesada." },
      { speaker: "Gian", text: "¡Cada nivel duplicará tu apuesta si superás la corriente! Pero si abandonás, perdés todo." }
    ],
    "gian_eigenflow_success": [
      { speaker: "Gian", text: "¡¡QUE MANERA DE DEFORMAR EL ESPACIO ME CAGO EN DIEZ!!" },
      { speaker: "Gian", text: "Estiraste los autovalores como un campeón absoluto. ¡La teoría de sistemas dinámicos quedó homologada!" },
      { speaker: "Rami", text: "¡Qué viaje de neón por los autovalores! Valió la pena meterle pata." },
      { speaker: "Gian", text: "¡De una, master! Cobraste tus merecidas Ortizas de ganancias. ¡A seguir conquistando Carlos Paz!" }
    ],
    "intro_dormir": [
      { speaker: "Rami", text: "(Te tirás a la cama de nuevo de espaldas y cerrás los ojos bien fuerte...)" },
      { speaker: "Rami", text: "Zzz... zzz... El despertador de la paranoia existencial sigue sonando en mi cabeza." },
      { speaker: "Rami", text: "Uf, qué colgado soy... a ver, ¿sigo de siesta de caravana mental o me levanto?" }
    ],
    "intro_levantarse": [
      { speaker: "Rami", text: "¡De una! Me levanto con toda la furia carlospacense encima." },
      { speaker: "Rami", text: "Pero sin el celu me siento súper de desconfiado, como si la Muni me rastreara la patente mental..." },
      { speaker: "Rami", text: "* De repente, escuchás un fuerte eructo sabor a guaraná que sale de abajo de tu mesa de luz... *" },
      { speaker: "Duende Pritty", text: "¡BUUURP! ¡La energía cósmica del Cucú te saluda, oh portador del litio sagrado!" },
      { speaker: "Rami", text: "¡¡EPA!! ¡¿Y vos quién cara de chancho sos?! ¡¿Te pagó la Muni para vigilarme abajo de las sábanas?!" },
      { speaker: "Duende Pritty", text: "No, zapallo. Soy el protector del praliné de las nubes. Tu celular cayó al asfalto de la Costanera." },
      { speaker: "Duende Pritty", text: "Paco Bichordo andaba tirando cortes de motor en segunda y tu aparato salió despedido por el aire." },
      { speaker: "Rami", text: "¡¿Qué?! ¡Paco de m...! ¡Me va a rayar toda la pantalla templada!" },
      { speaker: "Rami", text: "Bueno, gracias bicho raro parlante... No me queda otra que salir volando a buscar por las calles de Carlos Paz." }
    ],
    "intro_cama": [
      { speaker: "Rami", text: "* Te asomás al borde del colchón tirándote al piso mugriento... *" },
      { speaker: "Duende Pritty", text: "¡BUUURP! ¡La energía cósmica del Cucú te saluda, oh portador del litio sagrado!" },
      { speaker: "Rami", text: "¡¡EPA!! ¡¿Y vos quién cara de chancho sos?! ¡¿Te pagó la Muni para vigilarme debajo de las sábanas?!" },
      { speaker: "Duende Pritty", text: "No, zapallo. Soy el protector del praliné de las nubes. Tu celular cayó al asfalto de la Costanera." },
      { speaker: "Duende Pritty", text: "Paco Bichordo andaba tirando cortes de motor en segunda y tu aparato salió despedido por el aire." },
      { speaker: "Rami", text: "¡¿Qué?! ¡Paco de m...! ¡Me va a rayar toda la pantalla templada!" },
      { speaker: "Rami", text: "Bueno, gracias bicho raro parlante... No me queda otra que salir volando a buscar por las calles de Carlos Paz." }
    ],
    "abuela_mimo": [
      { speaker: "La Abuela", text: "¡Ese es mi nieto querido! Divertite sano y cuidate de los inspectores de la Muni en los puentes." },
      { speaker: "La Abuela", text: "Si necesitás descansar o curarte, volvé a casa cuando quieras que la nona siempre te espera." }
    ],
    "abuela_paco_tip": [
      { speaker: "La Abuela", text: "Sí, lo vi tirando cortes en la vereda de enfrente con esa visera roja." },
      { speaker: "La Abuela", text: "Si todavía no sabés defenderte bien, pasá primero por la Plaza del Cucú a hablar con Fili y Capi. ¡Después volvé y hacete respetar!" }
    ],
    "abuela_cura": [
      { speaker: "La Abuela", text: "* Te sirve una taza humeante de té de peperina serrana con dos criollitos calentitos *" },
      { speaker: "La Abuela", text: "¡Tomá mi amor! Con esto te volvés a sentir diez puntos en un segundo. ¡Andá tranquilo!" }
    ],

    "paco_aceptar": [
      { speaker: "Paco Bichordo", text: "¡Esa es la actitud de Sportivo Carlos Paz! ¡Charlá con las minitas que anden en la costanera, la vereda y la peatonal!" },
      { speaker: "Paco Bichordo", text: "¡Apurate que el interurbano no tiene paciencia y la Muni anda con el gancho! ¡Hablales lindo y trae las 500 Ortizas!" }
    ],
    "paco_plan_imposible": [
      { speaker: "Paco Bichordo", text: "(Se le traba la visera de la gorra) ¡¿Tácticas de planeamiento?! ¡Salí de acá, culiau!" },
      { speaker: "Paco Bichordo", text: "Acá no se planifica, se acelera en segunda o se mete piña. ¡Caminá y hablale a las chicas en la vereda para juntar, vago!" }
    ],
    "paco_muni_paranoia": [
      { speaker: "Paco Bichordo", text: "¡Qué se queden con las ganas los inspectores caretas de la Muni! Caminá disociando si hace falta..." },
      { speaker: "Paco Bichordo", text: "Pero juntá las 500 Ortizas rápido chamuyando un rato. ¡Metele que la noche nos necesita en la electro!" }
    ],
    "paco_provocar": [
      { speaker: "Paco Bichordo", text: "¿¿QUÉ ME DECÍS, RAMIRO?! ¡¿Vividor yo?!" },
      { speaker: "Paco Bichordo", text: "¡Mi 110cc ruge como un Falcon en ablande y tiene una compresión que te vuela la peluca! ¡Y lo de tu celu fue un accidente de la física, culiau!" },
      { speaker: "Paco Bichordo", text: "¡Te voy a meter una paliza mano a mano acá en la vereda para enseñarte a respetar! ¡Parate de manos ya!" }
    ],
    "paco_disculpa": [
      { speaker: "Paco Bichordo", text: "Uf... más vale, culiau. Quedás perdonado, pero traeme las 500 Ortizas o no subís a la motito." }
    ],
    "paco_duelo_ego_start": [
      { speaker: "Paco Bichordo", text: "¡¡CALZATE LOS PUÑOS RAMIRO!!" }
    ],
    "paco_reminder_ok": [
      { speaker: "Paco Bichordo", text: "¡De una, rey de la costanera! Traete las 500 y descontrolamos Zebra." }
    ],
    "paco_after_fight_win": [
      { speaker: "Paco Bichordo", text: "¡Auu, ayyy! ¡Pará, pará culiau! ¡Estás re picante con la reposera invisible de tu mente!" },
      { speaker: "Paco Bichordo", text: "Me la banco, sos el macho alfa de la Costanera. Tomá, te regalo 50 Ortizas por la pelea." },
      { speaker: "Paco Bichordo", text: "¡Y disculpame lo de tu celu, acá lo tenés sano! Juntá las 500 para la nafta e interurbano y vamos de caravana!" }
    ],
    "paco_after_fight_loss": [
      { speaker: "Paco Bichordo", text: "¡JAAJAJA! ¡Te dormiste en la vereda Ramiro! Te falta calle, te falta 110cc sin escape." },
      { speaker: "Paco Bichordo", text: "¡Andá a buscar la plata mientras se nos pasa la bronca y eso!" }
    ],
    "dany_after_photoshoot_win": [
      { speaker: "Dany", text: "¡Rami, sos un genio con la cámara! Las fotos salieron re artísticas. 🔥" },
      { speaker: "Dany", text: "¡Mirá cómo suben los suscriptores y los Me Gusta! Me encanta trabajar con vos, sos re profesional. Tomá tu paga por la sesión. 📸" }
    ],
    "dany_after_photoshoot_loss": [
      { speaker: "Dany", text: "¡Uy Ramiro! Jajaja... Te temblaba la mano, salieron re movidas las fotos." },
      { speaker: "Dany", text: "Tranqui, descansá un rato y volvamos a intentar cuando estés más firme, dale?" }
    ],

    "mili_success": [
      { speaker: "Mili (La Mili)", text: "(Se sonroja tentada con tonada cordobesa) Jajaja, ¡qué chamuyero insoportable!" },
      { speaker: "Mili (La Mili)", text: "Invitame el Fernet y capaz te perdono que te hayas olvidado de mi cumpleaños el mes pasado." },
      { speaker: "Mili (La Mili)", text: "Tomá, andá con Paco que me salvaste las risas de la tarde. ¡Te regalo estas Ortizas de cambio de la lancha!" }
    ],
    "mili_papas": [
      { speaker: "Mili (La Mili)", text: "¡Me estás jodiendo! Jajaja, sos de terror Rami. Vivís en tu propio universo de papitas saladas." },
      { speaker: "Mili (La Mili)", text: "Pero de onda sos súper tierno, así que tomá estas Ortizas que encontré en la costanera para ayudarte." }
    ],
    "mili_chamuyo": [
      { speaker: "Mili (La Mili)", text: "Estás re delirante de la cabeza, Rami. Me decís cosas divinas pero tenés cara de que no sabés ni qué día es hoy." },
      { speaker: "Mili (La Mili)", text: "Andá, ponete la memoria externa de tus amigos y después buscame, galán de cartón." }
    ],

    "sol_abuela_drag": [
      { speaker: "Sol (La Gringuita)", text: "¡Jajajajaja! Qué delirio hermoso... me hacés reír muchísimo, Ramiro." },
      { speaker: "Sol (La Gringuita)", text: "Me encanta tu paranoia graciosa. Tomá de premio estas Ortizas que me dio mi vieja para el praliné. ¡Caminemos!" }
    ],
    "sol_success": [
      { speaker: "Sol (La Gringuita)", text: "¡Aww, qué tierno! Nadie me había dicho algo tan romántico y bien cordobés." },
      { speaker: "Sol (La Gringuita)", text: "Caminemos juntos por la peatonal. Tomá estas Ortizas que me sobran para tu boleto, ¡lindo!" }
    ],
    "sol_fail": [
      { speaker: "Sol (La Gringuita)", text: "¿En serio preferís una bolsa de papas fritas antes que pasar un lindo rato conmigo?" },
      { speaker: "Sol (La Gringuita)", text: "Qué tipo raro y colgado que sos por favor. ¡Me aburriste, andá a comer criollos con tu nona!" }
    ],

    "jenny_success": [
      { speaker: "Jenny (La Jenny)", text: "¡Aaah, pero sos un alfajor El Nazareno relleno de Carlos Paz, Ramiro! Jajaja." },
      { speaker: "Jenny (La Jenny)", text: "Tomá, encontré este rollo de Ortizas tirado al lado del super de la esquina." },
      { speaker: "Jenny (La Jenny)", text: "¡Usalo para viajar con Paco al baile electro o lo que quieras, bombón!" }
    ],
    "jenny_papas": [
      { speaker: "Jenny (La Jenny)", text: "¡Qué delirante que sos Ramiro! Jajaja, me hacés reír muchísimo con tus paranoias." },
      { speaker: "Jenny (La Jenny)", text: "Tomá, te regalo estas Ortizas que me quedaron de ganancia de la pelu para que te compres papitas. ¡Raro de mi vida!" }
    ],
    "jenny_fail": [
      { speaker: "Jenny (La Jenny)", text: "¡¿De Keops?! ¡Qué caradura! ¡Fui tu compañera de secundaria tres años seguidos, culiau!" },
      { speaker: "Jenny (La Jenny)", text: "Andá a disociar a otro lado, croto de la memoria. ¡Tomate el buque!" }
    ],

    "sofia_success": [
      { speaker: "Sofía la Cheta", text: "Ay callate, ¡sos un divino total, Rami! Súper sincero y re carismático aunque vivas colgadísimo." },
      { speaker: "Sofía la Cheta", text: "Tomá gordi, mi papá me dio este cambio de billetes amarillos de Ortizas para el parador." },
      { speaker: "Sofía la Cheta", text: "¡Quedatelas vos si te sirven para viajar de fiesta con Paco! Bye!" }
    ],
    "sofia_papas": [
      { speaker: "Sofía la Cheta", text: "Ay gordi, no te lo puedo creer... o sea, ¡vivís perdiendo todo! Sos un caso perdido." },
      { speaker: "Sofía la Cheta", text: "Te presto mi iPhone pero no entres a ver mis fotos, ¿eh? Tomá de paso estas Ortizas que me sobran." }
    ],
    "sofia_fail": [
      { speaker: "Sofía la Cheta", text: "Eu... ¿estás bien de la cabeza, tipo, posta? O sea... me das mega creepy comiendo papitas con cara de asustado." },
      { speaker: "Sofía la Cheta", text: "Chau gordi, me voy antes de que me contagies esa paranoia carlospacense tuya." }
    ],
    "micaela_success": [
      { speaker: "Micaela (La Atrevida)", text: "¡Ay gordi, pero qué rápido y atrevido que me saliste! Jaja, me encanta." },
      { speaker: "Micaela (La Atrevida)", text: "Tomá unas Ortizas calientes que tenía guardadas. ¡Que te sirvan para el baile!" }
    ],
    "micaela_funny": [
      { speaker: "Micaela (La Atrevida)", text: "¡Jajajajaja! Me morí... ¡sos un descocado total! Qué tierno pero qué colgado de la cabeza." },
      { speaker: "Micaela (La Atrevida)", text: "Tomá estas monedas de Ortizas de cambio de los tragos de Keops. ¡Nos vemos!" }
    ],
    "micaela_fail": [
      { speaker: "Micaela (La Atrevida)", text: "Ah no... gordi, sos un tibio o te faltan caramelos en el frasco. ¡Comé papas fritas solo en tu casa!" }
    ],
    "camila_success": [
      { speaker: "Cami (La Hippie)", text: "Qué buenas vibras que transmitís, loco. El universo conspiró para que nos crucemos hoy." },
      { speaker: "Cami (La Hippie)", text: "Llevate estas Ortizas de la abundancia que encontré limpiando mis sahumerios. ¡Paz y amor!" }
    ],
    "camila_gamer": [
      { speaker: "Cami (La Hippie)", text: "¡Esa! Aguante el vicio del celu de vez en cuando para zafar de la pesadez de la realidad de la costanera." },
      { speaker: "Cami (La Hippie)", text: "Tomá estas Ortizas que me quedaron de propina de los sahumerios. ¡Que fluyas!" }
    ],
    "camila_fail": [
      { speaker: "Cami (La Hippie)", text: "Uf, tenés la vibra re cargada y paranoica, Ramiro. Mucho humo industrial. Mejor prendo un sahumerio." }
    ],
    "capi_success": [
      { speaker: "Fili (El Capi)", text: "¡ESA ES, RATÓN CON SUSPENSIÓN NEUMÁTICA! Tomá el kit ilegal de combate que le robamos al depósito de la Muni." },
      { speaker: "Fili (El Capi)", text: "De cerca sacudiles con tus PUÑOS de boxeador amateur desnutrido. A la distancia, usás la GOMERA-DEL-CUCÚ con cascotes de cuarzo de las aerosillas." },
      { speaker: "Fili (El Capi)", text: "Si vienen en montonera, ¡meteles CHORRAZOS con el SIFÓN DE SODA de la Prity de mi vieja! ¡El gas helado los deja bizcos!" },
      { speaker: "Fili (El Capi)", text: "Y si el asunto se pone más espeso que engrudo escolar, ¡revoleales mi REPOSERA DE ALUMINIO DE KEOPS! Da un giro de 360 grados de pura tonada carlospacense y te limpia la avenida al instante." },
      { speaker: "Fili (El Capi)", text: "¡Ojo al charco gordi, ahí vienen tres bobos mutados del San Roque! ¡Sacudiles tocando la pantalla arriba de ellos, culiau!" }
    ],
    "capi_funny": [
      { speaker: "Fili (El Capi)", text: "¡Jajajaooo! ¡Cero sustancias gordi, posta! Es el olor a nafta de la 110 mezclado con agua podrida del lago, te activa el sexto sentido." },
      { speaker: "Fili (El Capi)", text: "Agarrá los Puños de lija, la Gomera de cuarzo y el Sifón cargado que andaba traficando de la parquización." },
      { speaker: "Fili (El Capi)", text: "¡Y llevate mi Reposera! Acordate: tocá de una al mutante en la pantalla para detonarlo, y cambiá de arma arriba a la derecha. ¡Hagamos patria, culiau!" }
    ],
    "capi_fail": [
      { speaker: "Fili (El Capi)", text: "¡Uf gordi... estás re llique, más paranoico que yo cuando suena una alarma de Keops y tengo la moto sin patente!" },
      { speaker: "Fili (El Capi)", text: "Agarrá el Sifón de soda, la Gomera matagatos y la Reposera rota de todos modos. ¡Que te sirva de chaleco antibalas emocional contra la paranoia de las algas del San Roque!" }
    ],
    "ian_race_accept": [
      { speaker: "El Terrible Ian", text: "¡ESA ES, RATÓN DE COSTANERA! ¡Apretá toda la m... de tu cilindrada!" },
      { speaker: "El Terrible Ian", text: "¡TOCÁ la pantalla de la consola para saltar con la 110! ¡Llegá a los 8 PUNTOS y te baño en Ortizas!" }
    ],
    "ian_race_water": [
      { speaker: "El Terrible Ian", text: "¡¿Agua mineral?! ¡Rajá de acá, viejo jubilado amargo! ¡El agua oxida el cerebro!" },
      { speaker: "El Terrible Ian", text: "¡Yo vivo a pura adrenalina y cortes de encendido! ¡Cuando te cargues de azúcar pura me avisás!" }
    ],
    "ian_race_fail": [
      { speaker: "El Terrible Ian", text: "¡Jajajaja! ¡Te dio pánico escénico contra el Terrible Ian!" },
      { speaker: "El Terrible Ian", text: "¡Mirás los conos y te tiembla la tanga gordi! ¡Andá a tomar un té de boldo con la nona!" }
    ],
    "ian_race_success_end": [
      { speaker: "El Terrible Ian", text: "¡¡Nooooo, lpm!! ¡¿Cómo vas a domar la avenida así de colgado?!" },
      { speaker: "El Terrible Ian", text: "¡Me caminaste el circuito con el motor desarmado! Sos Gardel, loco. Tomá estas 50 Ortizas que le saqué al vuelto de la Coca." },
      { speaker: "El Terrible Ian", text: "¡Sos el amo indiscutido de las carreritas de Carlos Paz!" }
    ],
    "ian_race_fail_end": [
      { speaker: "El Terrible Ian", text: "¡¡Jajajajaja!! ¡Patinaste de lo lindo contra el primer cartel de la muni, gordi!" },
      { speaker: "El Terrible Ian", text: "¡Esquivaste menos que jubilado en reposera! Te dio paranoia el silbato municipal." },
      { speaker: "El Terrible Ian", text: "¡Prendé el termo, ponete más dulce al Fernet y volvé a correr guachín!" }
    ]
  },

  generateGirlDialogue: function(girlKey) {
    const defaultMiliOutcomes = {
      success: [
        { speaker: "Mili (La Mili)", text: "(Se sonroja tentada con tonada cordobesa) Jajaja, ¡qué chamuyero insoportable!" },
        { speaker: "Mili (La Mili)", text: "Invitame el Fernet y capaz te perdono que te hayas olvidado de mi cumpleaños el mes pasado." },
        { speaker: "Mili (La Mili)", text: "Tomá, andá con Paco que me salvaste las risas de la tarde. ¡Te regalo estas Ortizas de cambio de la lancha!" }
      ],
      papas: [
        { speaker: "Mili (La Mili)", text: "¡Me estás jodiendo! Jajaja, sos de terror Rami. Vivís en tu propio universo de papitas saladas." },
        { speaker: "Mili (La Mili)", text: "Pero de onda sos súper tierno, así que tomá estas Ortizas que encontré en la costanera para ayudarte." }
      ],
      fail: [
        { speaker: "Mili", text: "Ay Rami, vos no cambiás más. Cero esfuerzo, chau pibe." }
      ]
    };

    const girlTopics = {
      "chica_mili": [
        {
          intro: [
            { speaker: "Mili", text: "Ah, pero mirá quién apareció en la Costanera. El galán olvidadizo de Carlos Paz..." },
            { speaker: "Mili", text: "A ver Rami, ¿te acordás de dónde nos cruzamos el verano pasado o ya me clavaste el visto eterno?" }
          ],
          choices: [
            { text: "A) '¡Obvio, reina! En Zebra Club, estabas re linda bailando electro y yo con un vaso de Pritty.'", next: "mili_mem_zebra" },
            { text: "B) 'Disocié fuerte abajo del Cucú mientras te caía praliné en el flequillo...'", next: "mili_mem_cucu" },
            { text: "C) 'Te vi discutiendo con los de tránsito por tu moto 110 sin patente.'", next: "mili_mem_moto" }
          ],
          routes: {
            "mili_mem_zebra": {
              dialogue: [
                { speaker: "Mili", text: "¡Casi! Era Keops frente al lago, pero el vaso de Pritty cortado es 100% real..." },
                { speaker: "Mili", text: "¿Y ahora qué boliche decís que la rompe toda para meter caravana electro?" }
              ],
              choices: [
                { text: "A) 'ShowBeach de tarde y Zebra de noche, caravana cinco estrellas.'", next: "mili_success", outcome: [
                  { speaker: "Mili", text: "¡Exacto! Tenés buen gusto. Allá nos vemos de caravana." },
                  { speaker: "Mili", text: "Tomá, encontré este rollo de Ortizas tirado al lado del súper. ¡Usalo para viajar con Paco, bombón!" }
                ]},
                { text: "B) 'La casa de mi nona comiendo criollos de manteca abajo de la cama.'", next: "mili_papas", outcome: [
                  { speaker: "Mili", text: "¡Ah no, sos de terror Ramiro! Vivís abajo de la cama con tu abuela." },
                  { speaker: "Mili", text: "Pero de onda sos súper tierno, así que tomá estas Ortizas para tus vicios." }
                ]}
              ]
            },
            "mili_mem_cucu": {
              dialogue: [
                { speaker: "Mili", text: "¡Cualquiera! Jajaja. El Cucú me da alergia de solo verlo con ese pajarito." },
                { speaker: "Mili", text: "¿Sos siempre tan delirante o es por la paranoia de las algas del San Roque?" }
              ],
              choices: [
                { text: "A) 'Solo cuando tus ojos me descalibran la aerodinámica de mi lazo cerrado PID...'", next: "mili_success", outcome: [
                  { speaker: "Mili", text: "(Se sonroja) Jajaja, ¡qué chamuyero insoportable!" },
                  { speaker: "Mili", text: "Invitame un Fernet caliente hoy y te perdono. Tomá estas Ortizas de cambio de la lancha." }
                ]},
                { text: "B) 'La Muni nos rastrea las patentes de la mente desde antenas secretas.'", next: "mili_fail_dos", outcome: [
                  { speaker: "Mili", text: "Estás re delirante de la cabeza Rami. Me decís cosas divinas pero tenés cara de asustado." },
                  { speaker: "Mili", text: "Andá, ponete una memoria externa y después buscame, galán de cartón." }
                ]}
              ]
            },
            "mili_mem_moto": {
              dialogue: [
                { speaker: "Mili", text: "¡Qué decís! ¡Yo ando en auto, seco! Pero Paco sí tiene una ruidosa..." },
                { speaker: "Mili", text: "¿Vos andás de vago por la costanera o hacés algo productivo?" }
              ],
              choices: [
                { text: "A) 'Estudio Ingeniería Aeronáutica y calibro aviones teledirigidos con Nico.'", next: "mili_success", outcome: [
                  { speaker: "Mili", text: "Epa, ¡mirá el intelectual aeronáutico! Tenés futuro al final..." },
                  { speaker: "Mili", text: "Tomá unas Ortizas calientes para que te compre un destornillador, hermoso." }
                ]},
                { text: "B) 'Como papitas tirado en el asfalto fingiendo ser parte de la decoración.'", next: "mili_papas", outcome: [
                  { speaker: "Mili", text: "Jajaja, sos de terror. Pero de onda sos súper tierno, tomá estas Ortizas que encontré." }
                ]}
              ]
            }
          }
        },
        {
          intro: [
            { speaker: "Mili", text: "Che Ramiro... ¿Es verdad que sos re tacaño y preparás el Fernet con Vittone caliente y sin hielo?" }
          ],
          choices: [
            { text: "A) '¡Jamás! Para una reina de Carlos Paz tengo guardado un Branca con Pritty y hielo.'", next: "mili_fer_branca" },
            { text: "B) 'El Vittone caliente tiene mística de bajo presupuesto serrano, nena.'", next: "mili_fer_vittone" },
            { text: "C) 'Yo tomo Pritty pura en botella cortada. El alcohol me da paranoia.'", next: "mili_fer_pritty" }
          ],
          routes: {
            "mili_fer_branca": {
              dialogue: [
                { speaker: "Mili", text: "Uhh, ¡tenés el título de catador oficial entonces! A ver, ¿dónde lo tomamos?" }
              ],
              choices: [
                { text: "A) 'En la Costanera frente al lago, con Paco tirando cortes de motor en segunda.'", next: "mili_success", outcome: [
                  { speaker: "Mili", text: "¡Jajaja, planazo bien carlospacense! Tomá estas Ortizas que me sobran para el baile." }
                ]},
                { text: "B) 'Abajo del Cucú esperando que salga el pájaro de madera.'", next: "mili_fail_dos", outcome: [
                  { speaker: "Mili", text: "Ay Rami, qué aburrido. El Cucú es re ruidoso e inútil. Chau pibe." }
                ]}
              ]
            },
            "mili_fer_vittone": {
              dialogue: [
                { speaker: "Mili", text: "¡Qué asco! Jajaja, sos re croto Rami. Pero tenés un carisma insoportable... ¿Quién te enseñó?" }
              ],
              choices: [
                { text: "A) 'Tengo un máster en la escuela de la Peatonal de Carlos Paz. ¿Querés clases?'", next: "mili_success", outcome: [
                  { speaker: "Mili", text: "Jajaja, dale galán. Invitame algo rico después, tomá estas Ortizas de cambio." }
                ]},
                { text: "B) 'Me enseñó el duende Pritty que vive en mi mesa de luz.'", next: "mili_papas", outcome: [
                  { speaker: "Mili", text: "Jajaja, ¡vivís perdiendo la cordura Rami! Tomá estas Ortizas para tus papitas." }
                ]}
              ]
            },
            "mili_fer_pritty": {
              dialogue: [
                { speaker: "Mili", text: "¡La Pritty con limón es lo más rico que hay! ¿Te animás a caravana electro esta noche?" }
              ],
              choices: [
                { text: "A) '¡De una! Paco y yo copamos la pista en Zebra.'", next: "mili_success", outcome: [
                  { speaker: "Mili", text: "¡De una, bombón! Allá nos vemos de caravana. Tomá estas Ortizas para el pasaje." }
                ]},
                { text: "B) 'Mejor me quedo a ver si mi nona se cansa del zapateo cosmico.'", next: "mili_papas", outcome: [
                  { speaker: "Mili", text: "Jajaja, qué caso perdido de la ciencia. Tomá estas Ortizas y comprate un criollo." }
                ]}
              ]
            }
          }
        }
      ],
      "chica_sol": [
        {
          intro: [
            { speaker: "Sol", text: "¡Ramiro! Estaba re aburrida en la Peatonal. Qué facha que tenés hoy..." },
            { speaker: "Sol", text: "¿Me trajiste el alfajor El Nazareno triple de dulce de leche que me prometiste?" }
          ],
          choices: [
            { text: "A) '¡Obvio, hermosa! Lo tengo guardado calentito cerca del corazón.'", next: "sol_triple_corazon" },
            { text: "B) 'Fui a comprarlo pero me dio paranoia de que los mozos eran municipales encubiertos.'", next: "sol_triple_muni" },
            { text: "C) 'Se lo comió mi abuela draconiana mientras hacía zapateo folclórico de Cosquín.'", next: "sol_abuela_drag" }
          ],
          routes: {
            "sol_triple_corazon": {
              dialogue: [
                { speaker: "Sol", text: "¡Aww, qué tierno! Pero pará, ¿no se habrá derretido todo con este calor serrano?" }
              ],
              choices: [
                { text: "A) 'El dulce de leche derretido es más lírico, como nosotros dos fluyendo en la costanera...'", next: "sol_success", outcome: [
                  { speaker: "Sol (La Gringuita)", text: "¡Aww, qué tierno! Nadie me había dicho algo tan romántico y bien cordobés." },
                  { speaker: "Sol (La Gringuita)", text: "Tomá estas Ortizas que me sobran de mi vieja. ¡Caminemos, lindo!" }
                ]},
                { text: "B) 'Se mezcló con el aceite 2T de mi motito 110...'", next: "sol_fail", outcome: [
                  { speaker: "Sol (La Gringuita)", text: "¿En serio preferís una motito ruidosa antes que pasar un lindo rato conmigo?" },
                  { speaker: "Sol (La Gringuita)", text: "Qué tipo raro y colgado por favor. ¡Me aburriste, andá a comer criollos solo!" }
                ]}
              ]
            },
            "sol_triple_muni": {
              dialogue: [
                { speaker: "Sol", text: "¡Jajaja! Posta tu paranoia con la Muni ya es de nivel psiquiátrico, Rami. ¿Qué vas a hacer?" }
              ],
              choices: [
                { text: "A) 'Curarme tomando un licuado bien helado con vos viendo el atardecer.'", next: "sol_success", outcome: [
                  { speaker: "Sol (La Gringuita)", text: "¡Jajaja, ¡de una! Me encanta tu locura linda. Tomá estas Ortizas para el parador." }
                ]},
                { text: "B) 'Comer criollos de manteca abajo de la cama por seguridad.'", next: "sol_fail", outcome: [
                  { speaker: "Sol (La Gringuita)", text: "Qué cobarde gordi, me voy con Nacho en su auto nuevo. ¡Chau!" }
                ]}
              ]
            }
          }
        },
        {
          intro: [
            { speaker: "Sol", text: "Rami gordi... mi vieja me quiere mandar a acampar a Cabalango, pero me da miedo la Luciérnaga Mutante de la que hablan..." }
          ],
          choices: [
            { text: "A) 'Es mega seguro si vas con un futuro Ingeniero que te arme una carpa aerodinámica.'", next: "sol_camps_aero" },
            { text: "B) 'Si tomás Pritty con limón de noche, la luciérnaga mutante te bendice con Ortizas mágicas.'", next: "sol_camps_duende" }
          ],
          routes: {
            "sol_camps_aero": {
              dialogue: [
                { speaker: "Sol", text: "¡Ahhh, mirá cómo presume sus planos científicos el estudiante aeronáutico! ¿Y me mostrás las constelaciones?" }
              ],
              choices: [
                { text: "A) 'Te enseño la constelación del Cucú y cómo brilla tu sonrisa frente al San Roque.'", next: "sol_success", outcome: [
                  { speaker: "Sol (La Gringuita)", text: "¡Ay, me morí de amor! Sos un divino total, Rami. Tomá estas Ortizas para la nafta." }
                ]},
                { text: "B) 'Te muestro cómo calibrar la ganancia de velocidad angular de los drones de Nico.'", next: "sol_fail", outcome: [
                  { speaker: "Sol (La Gringuita)", text: "Qué nerd insoportable, me aburriste mal con tus cables. ¡Andá a soldar con Nico!" }
                ]}
              ]
            },
            "sol_camps_duende": {
              dialogue: [
                { speaker: "Sol", text: "¡Jajaja! ¡Sos un delirante total! No se puede hablar en serio con vos... ¿Vamos de caravana hoy?" }
              ],
              choices: [
                { text: "A) '¡De una! Vamos a Zebra Club a bailar electro al palo.'", next: "sol_success", outcome: [
                  { speaker: "Sol (La Gringuita)", text: "¡Obvio, me encanta la electro! Tomá estas Ortizas de premio, vamos." }
                ]},
                { text: "B) 'Mejor me quedo vigilando que la grúa municipal no me secuestre los pensamientos.'", next: "sol_fail", outcome: [
                  { speaker: "Sol (La Gringuita)", text: "Ay Ramiro, estás para el manicomio. Me voy a tomar sol a ShowBeach, bye." }
                ]}
              ]
            }
          }
        }
      ],
      "chica_jenny": [
        {
          intro: [
            { speaker: "Jenny", text: "¡Ataaaajalo al Rami! ¿Qué hacés pateando la vereda tan solo, bombón?" },
            { speaker: "Jenny", text: "¿Me vas a invitar un Pritty con limón de un litro helado o te vas a hacer el exquisito?" }
          ],
          choices: [
            { text: "A) '¡Jamás exquisito! Te compro tres Prittys y nos vamos al mirador de la Costanera, hermosa.'", next: "jenny_pri_mirador" },
            { text: "B) 'Es que... los de la grúa municipal me andan persiguiendo la moto por ruidos molestos...'", next: "jenny_papas" },
            { text: "C) '¿Quién sos vos? Qué mala memoria que tengo che... ¿Nos conocemos de Keops?'", next: "jenny_fail" }
          ],
          routes: {
            "jenny_pri_mirador": {
              dialogue: [
                { speaker: "Jenny", text: "¡Esa es de galán de verdad! Pero mirá que soy de tomar rápido... ¿tenés billete encima?" }
              ],
              choices: [
                { text: "A) '¡Tengo carisma de sobra y unas Ortizas de cambio de los tragos de Keops!'", next: "jenny_success", outcome: [
                  { speaker: "Jenny (La Jenny)", text: "¡Aaah, pero sos un alfajor El Nazareno relleno de Carlos Paz, Ramiro! Jajaja." },
                  { speaker: "Jenny (La Jenny)", text: "Tomá, encontré este rollo de Ortizas tirado al lado del super de la esquina. ¡Usalo!" }
                ]},
                { text: "B) 'No me quedó un mango, ¿me fías por mi cara bonita?'", next: "jenny_papas", outcome: [
                  { speaker: "Jenny (La Jenny)", text: "¡Qué delirante Ramiro! No se vive del aire. Pero tomá de ganancia de la pelu para que te compres papitas. ¡Raro!" }
                ]}
              ]
            }
          }
        },
        {
          intro: [
            { speaker: "Jenny", text: "¡Hola Rami, culiau! Estuve cortando el pelo en el local. ¿Viste el corte hongo espantoso que se hizo Nacho? Se cree de España." }
          ],
          choices: [
            { text: "A) 'Nacho se hace el cheto de Europa pero con ese corte parece inspector de la Muni.'", next: "jenny_cut_nacho" },
            { text: "B) 'A mí me gusta el flequillo turro de Paco, le da aerodinámica para correr en segunda.'", next: "jenny_cut_paco" }
          ],
          routes: {
            "jenny_cut_nacho": {
              dialogue: [
                { speaker: "Jenny", text: "¡Tal cual! Jajaja. Tiene una cara de botón que no se la saca ni un alisado. ¿Nos vemos en Zebra esta noche?" }
              ],
              choices: [
                { text: "A) '¡De una! Te busco en la 110cc y descontrolamos la noche.'", next: "jenny_success", outcome: [
                  { speaker: "Jenny (La Jenny)", text: "¡Me encanta la velocidad! Tomá estas Ortizas que me quedaron de propina de hoy." }
                ]},
                { text: "B) 'La 110cc no tiene compresión... mejor caminemos disociando.'", next: "jenny_papas", outcome: [
                  { speaker: "Jenny (La Jenny)", text: "Jajaja, sos re vago Rami. Tomá estas Ortizas para el psicólogo táctico." }
                ]}
              ]
            },
            "jenny_cut_paco": {
              dialogue: [
                { speaker: "Jenny", text: "¡Paco es lo más personaje de la costanera con su visera! ¿Vos andás de vago o laburás hoy?" }
              ],
              choices: [
                { text: "A) 'Doy clases de física, ayudo a Nico con drones y estudio Ingeniería. ¡Toco la pala!'", next: "jenny_success", outcome: [
                  { speaker: "Jenny (La Jenny)", text: "¡Ah, bien ahí el aeronáutico! Tenés cerebro al final. Tomá estas Ortizas de premio." }
                ]},
                { text: "B) 'La verdad vivo de caravana mental de siesta en siesta.'", next: "jenny_fail", outcome: [
                  { speaker: "Jenny (La Jenny)", text: "Uh, qué croto... andá a dormir con tu nona entonces, culiau. ¡Chau!" }
                ]}
              ]
            }
          }
        }
      ],
      "chica_sofia": [
        {
          intro: [
            { speaker: "Sofía", text: "O sea... gordi, ¡no lo puedo creer! ¿Ramiro? ¿Qué hacés caminando bajo este sol?" },
            { speaker: "Sofía", text: "¿Por qué no estás en el parador Zebra o en ShowBeach tomando un capuccino?" }
          ],
          choices: [
            { text: "A) 'Perdí mi celular de nuevo, Sofi. ¿No me prestás tu iPhone 15 Pro Max con funda de silicona?'", next: "sofia_papas" },
            { text: "B) 'Me dio paranoia el fresco de la Costanera y me metí a comer papas fritas abajo de la cama.'", next: "sofia_fail" },
            { text: "C) 'Es que prefiero la peatonal para cruzarme con reinas de Carlos Paz como Sofi...'", next: "sofia_success" }
          ],
          routes: {
            "sofia_papas": {
              dialogue: [
                { speaker: "Sofía", text: "Ay gordi, no te lo puedo creer... o sea, ¡vivís perdiendo todo! Sos un caso perdido de la Villa..." }
              ],
              choices: [
                { text: "A) 'Es que me tildé mirando tu sonrisa. Dale Sofi, prestame para llamar a Paco.'", next: "sofia_success", outcome: [
                  { speaker: "Sofía la Cheta", text: "Ay callate, ¡sos un divino total, Rami! Súper sincero y mil carismático." },
                  { speaker: "Sofía la Cheta", text: "Tomá mi celu y estas Ortizas que me sobran del parador gordi, ¡bye!" }
                ]},
                { text: "B) 'La Muni intercepta las señales del iPhone para clonar mi identidad...'", next: "sofia_fail", outcome: [
                  { speaker: "Sofía la Cheta", text: "Eu... o sea, ¿estás bien de la cabeza, tipo, posta? Qué creepy, chau gordi." }
                ]}
              ]
            }
          }
        },
        {
          intro: [
            { speaker: "Sofía", text: "Gordi, ¡necesito mega ayuda! Se me tildó la app de Instagram en mi cel, y Nico está re colgado con la aerodinámica... ¿Vos sabés arreglarlo?" }
          ],
          choices: [
            { text: "A) '¡Obvio Sofi! Es un colapso del DNS municipal de Carlos Paz. Dejamelo que lo destrabo en un toque.'", next: "sofia_iph_hack" },
            { text: "B) 'Tiralo al lago San Roque, Sofi. El iPhone emite radiación que te vigila desde el Cucú.'", next: "sofia_iph_para" }
          ],
          routes: {
            "sofia_iph_hack": {
              dialogue: [
                { speaker: "Sofía", text: "¡Ay, sos un hacker re cool, tipo de película! ¿Y qué me cobrás por el soporte técnico gordi?" }
              ],
              choices: [
                { text: "A) 'Un beso triple en la playa o que me acompañes hoy a Keops.'", next: "sofia_success", outcome: [
                  { speaker: "Sofía la Cheta", text: "¡Ay, qué atrevido y carismático! Me encantó. Tomá estas Ortizas de recompensa, bye gordi." }
                ]},
                { text: "B) 'El valor de tres paquetes de papitas fritas de tubo.'", next: "sofia_papas", outcome: [
                  { speaker: "Sofía la Cheta", text: "O sea... literal vivís a papas fritas. Tomá gordi, comprate una caja entera. ¡Suerte!" }
                ]}
              ]
            },
            "sofia_iph_para": {
              dialogue: [
                { speaker: "Sofía", text: "Ay no, posta me das mega creepy. Chau gordi, me voy antes de que me contagies esa paranoia tuya." }
              ],
              choices: [
                { text: "A) 'Perdón gordi, es un chiste. Vamos a pasear por el centro.'", next: "sofia_success", outcome: [
                  { speaker: "Sofía la Cheta", text: "Jajaja, ah bueno, me asustaste. Caminemos un rato, tomá estas Ortizas que me dio mi papá." }
                ]},
                { text: "B) '¡Las palmeras de la peatonal tienen micrófonos espías!'", next: "sofia_fail", outcome: [
                  { speaker: "Sofía la Cheta", text: "O sea... tipo, ¡sos un psicótico! Me voy con Nacho en el auto, bye." }
                ]}
              ]
            }
          }
        }
      ],
      "chica_micaela": [
        {
          intro: [
            { speaker: "Micaela", text: "¡Hola lindo! Qué calor insoportable que hace en la vereda." },
            { speaker: "Micaela", text: "¿Te animás a que vayamos a refrescarnos al río San Roque o le tenés miedo al agua verde?" }
          ],
          choices: [
            { text: "A) '¿Miedo yo? Si querés te enseño a robarle la visera a Paco o a correr a los de la Muni de Carlos Paz.'", next: "micaela_funny" },
            { text: "B) '¡De una! Yo no le tengo miedo a nada, y menos si el premio es refrescarme con vos...'", next: "micaela_success" },
            { text: "C) '* Te asustás de solo pensar en las algas mutantes y devorás papitas como loco... *'", next: "micaela_fail" }
          ],
          routes: {
            "micaela_funny": {
              dialogue: [
                { speaker: "Micaela", text: "¡Jajajaja! Me morí... ¡sos un descocado total! ¿De verdad le robarías a Paco?" }
              ],
              choices: [
                { text: "A) '¡La visera es mi trofeo máximo de la costanera! Y después nos vamos de caravana.'", next: "micaela_success", outcome: [
                  { speaker: "Micaela (La Atrevida)", text: "¡Ay gordi, pero qué rápido y atrevido me saliste! Jaja, me encanta." },
                  { speaker: "Micaela (La Atrevida)", text: "Tomá unas Ortizas calientes que tenía guardadas de propina de Keops. ¡Al baile!" }
                ]},
                { text: "B) 'No, mentira. Paco me caga a golpes con la cadena de la moto.'", next: "micaela_fail", outcome: [
                  { speaker: "Micaela (La Atrevida)", text: "Ah no... sos un tibio de cuarta gordi. ¡Comé papas fritas solo en tu casa!" }
                ]}
              ]
            }
          }
        },
        {
          intro: [
            { speaker: "Micaela", text: "¡Epa Rami! Te andaba buscando... Los chicos del playón de fútbol dicen que sos un cagón y no te animás a tirarte de cabeza del Puente Negro..." }
          ],
          choices: [
            { text: "A) 'Me tiro de cabeza con la reposera de aluminio de Fili y caigo parado en segunda.'", next: "micaela_puente_jump" },
            { text: "B) 'No me tiro porque hay algas verdes mutantes que te licúan el cerebro.'", next: "micaela_puente_para" }
          ],
          routes: {
            "micaela_puente_jump": {
              dialogue: [
                { speaker: "Micaela", text: "¡Jajaja! ¡Espectacular! Me encanta la gente con ovarios y huevos que desafía el peligro... ¿Y si nos tiramos juntos?" }
              ],
              choices: [
                { text: "A) 'Nos agarramos fuerte y que las leyes aeronáuticas decidan nuestro destino.'", next: "micaela_success", outcome: [
                  { speaker: "Micaela (La Atrevida)", text: "¡¡Sos lo más, Rami! Qué locura hermosa. Tomá estas Ortizas para el parador." }
                ]},
                { text: "B) 'Bueno, en realidad era una metáfora, mejor comamos papitas en la arena.'", next: "micaela_funny", outcome: [
                  { speaker: "Micaela (La Atrevida)", text: "Jajaja, sos de mentira Ramiro, pero sos re tierno de cabeza. Tomá estas monedas de Keops." }
                ]}
              ]
            },
            "micaela_puente_para": {
              dialogue: [
                { speaker: "Micaela", text: "Mmm... qué paranoico de m... Aunque lo de las algas del lago es re real, está todo verde. ¿Qué vas a hacer?" }
              ],
              choices: [
                { text: "A) 'Curarme la paranoia saliendo con vos esta noche a bailar electro.'", next: "micaela_success", outcome: [
                  { speaker: "Micaela (La Atrevida)", text: "¡De una, rey de la costanera! Tomá estas Ortizas que le gané a Ian jugando al poker." }
                ]},
                { text: "B) 'Comprar dos barbijos blindados de la Muni.'", next: "micaela_fail", outcome: [
                  { speaker: "Micaela (La Atrevida)", text: "Qué tipo denso y aburrido. Andá a vigilar el Cucú solo." }
                ]}
              ]
            }
          }
        }
      ],
      "chica_camila": [
        {
          intro: [
            { speaker: "Cami", text: "Hola viajero... estaba acá tocando la guitarra y disociando con un juego de celu." },
            { speaker: "Cami", text: "¿Vos también sentís que las aerosillas de Carlos Paz tienen una energía cósmica hoy?" }
          ],
          choices: [
            { text: "A) 'No digas cosas místicas. Mi abuela se volvió dragón draconiano y las papitas son la única verdad.'", next: "camila_fail" },
            { text: "B) 'Totalmente, Cami... El cosmos fluye, pero si zapateamos folclore psicodélico es mejor.'", next: "camila_success" },
            { text: "C) '¿Un juego del celu? ¡Yo soy terrible gamer! Te juego por ver quién tiene más vicio.'", next: "camila_gamer" }
          ],
          routes: {
            "camila_fail": {
              dialogue: [
                { speaker: "Cami", text: "¡Ay, cuánta negatividad de sistema cerrado! Tenés la cabeza llena de ruidos de motor, Rami." }
              ],
              choices: [
                { text: "A) 'Perdoname Cami. Es que la paranoia de la Muni me tiene re tildado...'", next: "camila_success", outcome: [
                  { speaker: "Cami", text: "Está bien, viajero, te perdono. La mala energía del centro te contaminó. Tomá estas Ortizas y comprate un té serrano." }
                ]},
                { text: "B) '¡Las papas fritas saladas limpiarán mi espíritu!'", next: "camila_fail", outcome: [
                  { speaker: "Cami", text: "Paz y amor, Rami. Mejor andá a disociar con tus papas a otro pino. Chau." }
                ]}
              ]
            }
          }
        },
        {
          intro: [
            { speaker: "Cami", text: "Hola Rami... Estaba tocando un temita de Divididos en la criolla... ¿Te acoplás a cantar un rato o preferís el ruido de los escapes de las motos?" }
          ],
          choices: [
            { text: "A) '¡Me acoplo de una! Conozco todas las letras de la aplanadora del rock cordobesa.'", next: "camila_criolla_sing" },
            { text: "B) 'Prefiero la electro pesada al palo en Zebra Club, los parlantes ruidosos.'", next: "camila_fail" },
            { text: "C) 'Cantar fuerte atrae a los de la grúa municipal con radares de ruido.'", next: "camila_criolla_para" }
          ],
          routes: {
            "camila_criolla_sing": {
              dialogue: [
                { speaker: "Cami", text: "¡Qué buena vibra, Rami! Tenés alma de artista de las sierras... ¿Caminamos por la orilla del arroyo?" }
              ],
              choices: [
                { text: "A) 'Caminemos fluyendo como el río San Roque, linda...'", next: "camila_success", outcome: [
                  { speaker: "Cami", text: "Totalmente en sintonía... Tomá estas Ortizas que me dio mi tío hippie por curarle las plantas." }
                ]},
                { text: "B) 'Te juego una partida de Tetris retro en el celu mientras caminamos.'", next: "camila_gamer", outcome: [
                  { speaker: "Cami", text: "¡Qué gamer inquieto! Jajaja, dale, te juego. Tomá de premio estas Ortizas que encontré." }
                ]}
              ]
            },
            "camila_criolla_para": {
              dialogue: [
                { speaker: "Cami", text: "Ay viajero... estás muy cargado de la paranoia de la ciudad. Tenés que silenciar la mente." }
              ],
              choices: [
                { text: "A) 'Sintonizo mi mente al lazo cerrado de tu tranquilidad, Cami...'", next: "camila_success", outcome: [
                  { speaker: "Cami", text: "Qué dulzura de ecuación. Tomá estas Ortizas para sintonizar mejor." }
                ]},
                { text: "B) 'Es inútil, los satélites de la Muni nos apuntan la nuca.'", next: "camila_fail", outcome: [
                  { speaker: "Cami", text: "Qué denso gordi. No se puede vibrar alto con vos. Nos vemos en el baile." }
                ]}
              ]
            }
          }
        }
      ]
    };

    // If we have custom topics for this requested girlKey, populate randomly!
    if (girlTopics[girlKey]) {
      const list = girlTopics[girlKey];
      // Select a random topic!
      const topic = list[Math.floor(Math.random() * list.length)];
      
      // Override standard dialogue with this topic intro!
      this.dialogues[girlKey] = topic.intro;
      this.choices[girlKey] = topic.choices;

      // Populate routes and sub-outcomes
      for (const routeKey in topic.routes) {
        const route = topic.routes[routeKey];
        // Populate Stage 2 dialogue
        this.results[routeKey] = route.dialogue;
        // Populate Stage 2 choices
        this.choices[routeKey] = route.choices;

        // Populate Stage 3 outcomes (Success / Papas / Fails / etc.)
        route.choices.forEach(rc => {
          this.results[rc.next] = rc.outcome || defaultMiliOutcomes.success;
        });
      }
    }
  },

  generateNurseDialogue: function() {
    const adjectivesDaring = ["picante", "eléctrico", "caliente", "intenso", "provocador", "salvaje"];
    const adjectivesShy = ["asustado", "nerd", "lento", "suave", "disociativo", "aburrido"];
    const tools = ["estetoscopio", "termómetro", "inyección de adrenalina", "respirador", "masajeador cardíaco"];
    const parts = ["el ritmo cardíaco", "la temperatura", "los reflejos", "la tensión", "el pulso"];

    const rndA1 = adjectivesDaring[Math.floor(Math.random() * adjectivesDaring.length)];
    const rndT1 = tools[Math.floor(Math.random() * tools.length)];
    const rndP1 = parts[Math.floor(Math.random() * parts.length)];

    // Generar un diálogo nuevo cada vez
    this.dialogues["enfermera"] = [
      { speaker: "Enfermera", text: `Hola Ramiro... te veo algo lastimado. ¿Necesitás una... revisión completa?` },
      { speaker: "Enfermera", text: `Me gusta usar mi ${rndT1} con pacientes de trato... ${rndA1}. Quiero ver cómo sube tu ${rndP1} 😉.` }
    ];

    // Opciones dinámicas para el jugador basadas en las pistas de las palabras
    // La pista es que el jugador debe emparejar la intensidad (usar las mismas palabras o relacionarlas)
    this.choices["enfermera"] = [
      {
        text: `A) 'Mi ${rndP1} siempre está a mil cuando acercás tu ${rndT1}, bombona...'`,
        next: "enfermera_flirt"
      },
      {
        text: `B) 'Ojalá mi circuito PID controle mejor ${rndP1}... me chispoteo fácil.'`,
        next: "enfermera_awkward"
      }
    ];

    // Shuffle the options to make them unpredictable!
    if (Math.random() > 0.5) {
      const temp = this.choices["enfermera"][0];
      this.choices["enfermera"][0] = this.choices["enfermera"][1];
      this.choices["enfermera"][1] = temp;
      this.choices["enfermera"][0].text = this.choices["enfermera"][0].text.replace(/^B\) /, "A) ").replace(/^A\) /, "A) ");
      this.choices["enfermera"][1].text = this.choices["enfermera"][1].text.replace(/^A\) /, "B) ").replace(/^B\) /, "B) ");
    }
  },

  start: function(npcId, onClose) {
    if (this.active) return;

    // Realistic VIP flirting system (Valentina, Catalina, Agustina)
    if (window.VipDialogueManager && window.VipDialogueManager.isVipId(npcId)) {
      const vipStartKey = window.VipDialogueManager.prepareStart(this, npcId);
      if (vipStartKey) {
        npcId = vipStartKey;
      }
    }

    // Interactive Bed Sleep Menu in Rami's house
    if (npcId === "rami_bed") {
      const currentDay = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
      const currentPhase = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentPhase : "mañana";
      const phaseLabel = currentPhase === "noche" ? "Noche 🌙" : currentPhase === "tarde" ? "Tarde 🌇" : "Mañana ☀️";
      const nextMatchDay = window.emmyNextMatchDay || 1;
      const emmyNote =
        currentDay < nextMatchDay
          ? ` Próximo partido de Emmy habilitado a partir de la noche del Día ${nextMatchDay}.`
          : currentPhase !== "noche"
          ? " Acordate que los partidos de Emmy se juegan de NOCHE."
          : " ¡Es de noche! Ya podés ir a jugar con Emmy.";

      this.results["rami_bed"] = [
        { speaker: "Cama de Rami", text: `Día ${currentDay} · ${phaseLabel}. ¿Cómo querés descansar?${emmyNote}` }
      ];
      if (currentPhase !== "noche") {
        this.choices["rami_bed"] = [
          { text: "A) 💤 Siesta rápida (100% HP, misma hora)", next: "bed_nap" },
          { text: `B) 🌙 Dormir hasta la Noche (Día ${currentDay} · Noche — ideal para futsal y eventos nocturnos)`, next: "bed_until_night" },
          { text: `C) ☀️ Dormir hasta Mañana (Día ${currentDay + 1} · Reinicia chicas VIP y habilita nueva fecha)`, next: "bed_next_day" },
          { text: "D) Seguir despierto", next: "bed_cancel" }
        ];
      } else {
        this.choices["rami_bed"] = [
          { text: "A) 💤 Siesta rápida (100% HP, sigue siendo de noche)", next: "bed_nap" },
          { text: `B) 🌙 Dormir hasta Mañana a la Noche (Día ${currentDay + 1} · Noche — listo para el próximo choque)`, next: "bed_next_night" },
          { text: `C) ☀️ Dormir hasta Mañana temprano (Día ${currentDay + 1} · Mañana — reinicia chicas VIP)`, next: "bed_next_day" },
          { text: "D) Seguir despierto", next: "bed_cancel" }
        ];
      }
      this.results["bed_nap"] = [{ speaker: "Rami", text: "Unos veinte minutos de siesta y quedo cero kilómetro." }];
      this.results["bed_until_night"] = [{ speaker: "Rami", text: "Descanso un rato hasta que caiga el sol y prendan las luces de la cancha..." }];
      this.results["bed_next_day"] = [{ speaker: "Rami", text: "A dormir hasta mañana. Nuevo día, piernas frescas y nuevas oportunidades en la Villa." }];
      this.results["bed_next_night"] = [{ speaker: "Rami", text: "Duermo de corrido y arranco directo mañana a la noche con toda la energía para el parqué." }];
      this.results["bed_cancel"] = [{ speaker: "Rami", text: "Todavía tengo cosas que hacer por Carlos Paz." }];
    }

    // Post-match Coach Emmy reaction right after leaving a played tournament match
    if (npcId === "emmy_post_match") {
      const rep = window.emmyLastMatchReport || {};
      const nextDay = window.emmyNextMatchDay || ((window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1) + 1);
      const scoreStr = `${rep.goals ?? 0}-${rep.cpuGoals ?? 0}`;
      const oppName = rep.opponentName || "el rival";
      const nextRival = rep.nextRivalName || "el próximo rival";
      const nextRound = rep.nextRoundName || "la próxima fecha";

      if (rep.isChampion) {
        this.results["emmy_post_match"] = [
          { speaker: "Entrenador Emmy", text: `¡¡HISTÓRICO, RAMIRO!! ¡${scoreStr} en la Gran Final contra ${oppName}! ¡SOMOS CAMPEONES DE LA COPA CARLOS PAZ!` },
          { speaker: "Entrenador Emmy", text: "Hoy festejamos en la Costanera hasta que salga el sol. Si mañana a la noche querés defender la corona en una nueva temporada, acá voy a estar con la pizarra." }
        ];
      } else if (rep.phase === "eliminated") {
        this.results["emmy_post_match"] = [
          { speaker: "Entrenador Emmy", text: `Qué golpe duro ese ${scoreStr} ante ${oppName}, pibe... ${rep.elimReason || "Quedamos afuera de esta edición."}` },
          { speaker: "Entrenador Emmy", text: `Pero la mística de Carlos Paz Futsal no se rinde. Andá a descansar a tu casa y volvé MAÑANA A LA NOCHE (Día ${nextDay}) para arrancar otra Copa desde cero.` }
        ];
      } else if (rep.phase === "knockout" && rep.justQualified) {
        this.results["emmy_post_match"] = [
          { speaker: "Entrenador Emmy", text: `¡¡CLASIFICAMOS A OCTAVOS DE FINAL, RAMIRO!! Cerramos la fase de puntos ${rep.rank}° con ${rep.pts} puntos (${scoreStr} vs ${oppName}).` },
          { speaker: "Entrenador Emmy", text: `Ahora arranca lo picante: equipos de otras ciudades, países y universos bizarros. Descansá bien las piernas y vení MAÑANA A LA NOCHE (Día ${nextDay}) para ${nextRound} contra ${nextRival}.` }
        ];
      } else if (rep.result === "emmy_win") {
        this.results["emmy_post_match"] = [
          { speaker: "Entrenador Emmy", text: `¡BIEN AHÍ, CRACK! Tremendo ${scoreStr} contra ${oppName}. ¡Así se defiende el parqué de Carlos Paz!` },
          { speaker: "Entrenador Emmy", text: `Cada fecha que viene el rival va a apretar más fuerte y más rápido. Andá a recuperar piernas a tu casa y volvé MAÑANA A LA NOCHE (Día ${nextDay}) para jugar ${nextRound} vs ${nextRival}.` }
        ];
      } else if (rep.result === "emmy_draw") {
        this.results["emmy_post_match"] = [
          { speaker: "Entrenador Emmy", text: `Empate ${scoreStr} contra ${oppName}. Sumamos un puntito que puede valer oro en la tabla (${rep.rank}° con ${rep.pts} pts).` },
          { speaker: "Entrenador Emmy", text: `Aflojá las piernas hoy y venite MAÑANA A LA NOCHE (Día ${nextDay}) que se viene ${nextRound} contra ${nextRival} y la exigencia sube.` }
        ];
      } else {
        this.results["emmy_post_match"] = [
          { speaker: "Entrenador Emmy", text: `¡Nos pintaron la cara ${scoreStr} contra ${oppName}! Nos faltó picardía y leer mejor las rotaciones.` },
          { speaker: "Entrenador Emmy", text: `Igual todavía seguimos con vida en el torneo. Andá a dormir, analizá la pizarra y volvé MAÑANA A LA NOCHE (Día ${nextDay}) para la revancha en ${nextRound} vs ${nextRival}.` }
        ];
      }
      delete this.choices["emmy_post_match"];
    }

    // Dynamically define Emmy duel win/loss results on-the-fly when starting the dialogue
    if (npcId === "emmy_after_duel_win") {
       let bossId = (window.BossSystem && window.BossSystem.bossId) || "emmy_1";
       const currentDay = (window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentDay) || 1;
       
       if (bossId === "emmy_1") {
           window.emmyGame1Won = true;
           window.emmyGame1WinDay = currentDay;
           this.results["emmy_after_duel_win"] = [
               { speaker: "Entrenador Emmy", text: "¡Ayyy, me tiró el isquiotibial! ¡Esto fue un robo, el playón estaba húmedo! Mamita qué afano..." },
               { speaker: "Entrenador Emmy", text: "Bueno, me ganaste en buena ley. Pero esto fue mero precalentamiento, pichón." },
               { speaker: "Entrenador Emmy", text: "Para entrenar la pizarrra táctica y agarrar jerarquía en serio, tenés que venir MAÑANA A LA NOCHE." },
               { speaker: "Entrenador Emmy", text: "La mística verdadera del Futsal se pule de noche, cuando las luces de la cancha queman los ojos. ¡Vuelve mañana de noche para el entrenamiento real!" }
           ];
       } else if (bossId === "emmy_2") {
           window.emmyGame2Won = true;
           window.emmyGame2WinDay = currentDay;
           window.emmyMatchScheduledDay = currentDay + 1;
           window.emmySelectedOpponent = "cacp"; // Clásico por default
           this.results["emmy_after_duel_win"] = [
               { speaker: "Entrenador Emmy", text: "¡Espectacular, Rami! Esos pases fueron de primer nivel mundial de Futsal." },
               { speaker: "Entrenador Emmy", text: `Conseguí de la liga que nos programen el superclásico contra CLUB ATLÉTICO CARLOS PAZ para MAÑANA (Día ${window.emmyMatchScheduledDay}).` },
               { speaker: "Entrenador Emmy", text: "¡Concentrate a full, que Carlos Paz Futsal tiene que ganar!" }
           ];
       } else if (bossId === "emmy_3") {
           window.emmyGame3Won = true;
           this.results["emmy_after_duel_win"] = [
               { speaker: "Entrenador Emmy", text: "¡¡HISTÓRICO, RAMIRO!! ¡Rompimos la pizarra y ganamos el clásico, vieja!" },
               { speaker: "Entrenador Emmy", text: "Esos pecho fríos del clásico todavía están buscando la pelota. ¡Ya sos un jugador consagrado de Carlos Paz!" }
           ];
       }
    } else if (npcId === "emmy_after_duel_loss") {
       let bossId = (window.BossSystem && window.BossSystem.bossId) || "emmy_1";
       if (bossId === "emmy_1") {
           this.results["emmy_after_duel_loss"] = [
               { speaker: "Entrenador Emmy", text: "¡Eso es jerarquía! Aprendé a pisarla, pichón." },
               { speaker: "Entrenador Emmy", text: "La próxima poné más actitud. Dejame estas 15 Ortizas de la cuota social de las camperas chinas." }
           ];
       } else if (bossId === "emmy_2") {
           this.results["emmy_after_duel_loss"] = [
               { speaker: "Entrenador Emmy", text: "¡Qué madera sos tocando la pelota, Ramiro! Un desastre." },
               { speaker: "Entrenador Emmy", text: "Así no le ganamos ni a Patronato. Volvé a intentar el entrenamiento de pases." }
           ];
       } else if (bossId === "emmy_3") {
           this.results["emmy_after_duel_loss"] = [
               { speaker: "Entrenador Emmy", text: "¡Perdimos el partido de campeonato! ¡Tremenda calentura tengo!" },
               { speaker: "Entrenador Emmy", text: "Nos pintaron la cara en el parqué. Ajustá la velocidad en la defensa y volvé a jugar mañana." }
           ];
       }
    }
    
    if (npcId === "abuela" && window.pacoHasEscaped) {
      npcId = "abuela_paco_fight";
    }
    
    // Dynamic routing depending on quest & Mayor status
    if (npcId === "paco_moto") {
      if (window.isMayorOfCarlosPaz) {
        npcId = "paco_mayor_respect";
        this.results["paco_mayor_respect"] = [
          { speaker: "Paco Bichordo", text: "👑 ¡EEEEEH SEÑOR INTENDENTE DE FACTO RAMI! *Se baja de la 110 y hace venia militar re trucha*" },
          { speaker: "Paco Bichordo", text: "Te juro que ya le puse silenciador al caño de escape y pagué las patentes, jefe... ¡no me mandes la grúa municipal por favor!" },
          { speaker: "Rami", text: "Más te vale, Paco. Acá ahora mando yo y los refuerzos de la cana responden a mi decreto." }
        ];
        this.results["paco_mayor_bye"] = [
          { speaker: "Paco Bichordo", text: "Sí Señor Intendente, a sus órdenes. ¡Larga vida al Imperio del Cucú!" }
        ];
        this.choices["paco_mayor_respect"] = [
          { text: "A) ⚡ 'Igual si te la bancás, dame revancha en Modo Turbo'", next: "paco_rematch_start" },
          { text: "B) 'Seguí patrullando la vereda sin tirar cortes, súbdito.'", next: "paco_mayor_bye" }
        ];
        if (window.QuestSystem && window.QuestSystem.ortizasCollected >= 500) {
          this.choices["paco_mayor_respect"].splice(1, 0, {
            text: "🕺 'Igual armemos caravana oficial a Zebra Club con custodia municipal'",
            next: "paco_success"
          });
        }
      } else if (window.QuestSystem) {
        if (window.QuestSystem.completed) {
          npcId = "paco_success";
        } else if (window.QuestSystem.ortizasCollected >= 500) {
          npcId = "paco_success";
        } else if (window.QuestSystem.hasStartedQuest) {
          npcId = "paco_reminder";
        } else {
          npcId = "paco_mision";
        }
      }
      // Inject Dany Car Quest & WhatsApp Milanesa Favor into Paco's active choice list
      const pacoChoices = this.choices[npcId];
      if (Array.isArray(pacoChoices)) {
        this.choices[npcId] = pacoChoices.filter(
          c => c.next !== "dany_car_from_paco" && c.next !== "favor_paco_deliver"
        );
        if ((window.danyCarQuestState || 0) === 1) {
          this.choices[npcId].push({
            text: window.isPacoBeaten
              ? "🚗 'Paco, prestame las llaves de tu Gol Power que llevo a Dany a Córdoba (Gratis por respeto)'"
              : "🚗 'Paco, alquilame tu Gol Power planchado para llevar a Dany a Córdoba (25 Ortizas)'",
            next: "dany_car_from_paco"
          });
          this.results["dany_car_from_paco"] = window.isPacoBeaten
            ? [
                { speaker: "Paco Bichordo", text: "😳 ¿Pará, te vas a llevar a la mamá de Gian a Córdoba en mi Gol planchado? ¡Qué hdp más atrevido que sos, Rami!" },
                { speaker: "Rami", text: "Cerrá el pico y tirá las llaves, campeón, que te lo devuelvo con olor a éxito." },
                { speaker: "Paco Bichordo", text: "Jajaja tomá las llaves gratis por haberme ganado mano a mano. ¡Ojo con los lomos de burro en la autopista!" }
              ]
            : [
                { speaker: "Paco Bichordo", text: "😏 ¿Querés mi Gol planchado para chamuyarte a Dany en Córdoba? Por 25 Ortizas te presto las llaves, fenómeno." }
              ];
        }
        if (window.npcFavors && window.npcFavors.favor_paco_milanese === "accepted") {
          this.choices[npcId].push({
            text: window.hasMilanesaForPaco
              ? "🥪 'Paco, tomá tu sánguche de milanesa de Firenze para esa resaca cósmica'"
              : "🥪 'Sobre tu sánguche de Firenze... todavía no pasé a comprarlo'",
            next: "favor_paco_deliver"
          });
          this.results["favor_paco_deliver"] = window.hasMilanesaForPaco
            ? [
                { speaker: "Paco Bichordo", text: "😭🥪 ¡SOS UN ÁNGEL CON GORRA, RAMI! Mirá ese pan calentito con tomate... me devolviste el alma al cuerpo." },
                { speaker: "Paco Bichordo", text: "Tomá 45 Ortizas como prometí por WhatsApp. ¡Sos el verdadero capo de la cuadra!" }
              ]
            : [
                { speaker: "Paco Bichordo", text: "😵 Dale culiau, pasá por Sanguchería Firenze y comprá un sánguche de milanesa que me muero acá en la vereda." }
              ];
        }
      }
    } else if (npcId === "chica_mili") {
      if (window.QuestSystem && window.QuestSystem.charmedGirls.includes("chica_mili")) {
        npcId = "mili_charmed_reminder";
      } else {
        this.generateGirlDialogue("chica_mili");
      }
    } else if (npcId === "chica_sol") {
      if (window.QuestSystem && window.QuestSystem.charmedGirls.includes("chica_sol")) {
        npcId = "sol_charmed_reminder";
      } else {
        this.generateGirlDialogue("chica_sol");
      }
    } else if (npcId === "chica_jenny") {
      if (window.QuestSystem && window.QuestSystem.charmedGirls.includes("chica_jenny")) {
        npcId = "jenny_charmed_reminder";
      } else {
        this.generateGirlDialogue("chica_jenny");
      }
    } else if (npcId === "chica_sofia") {
      if (window.QuestSystem && window.QuestSystem.charmedGirls.includes("chica_sofia")) {
        npcId = "sofia_charmed_reminder";
      } else {
        this.generateGirlDialogue("chica_sofia");
      }
    } else if (npcId === "chica_micaela") {
      if (window.QuestSystem && window.QuestSystem.charmedGirls.includes("chica_micaela")) {
        npcId = "micaela_charmed_reminder";
      } else {
        this.generateGirlDialogue("chica_micaela");
      }
    } else if (npcId === "chica_camila") {
      if (window.QuestSystem && window.QuestSystem.charmedGirls.includes("chica_camila")) {
        npcId = "camila_charmed_reminder";
      } else {
        this.generateGirlDialogue("chica_camila");
      }
    } else if (npcId === "chica_dany") {
      if (window.QuestSystem && window.QuestSystem.charmedGirls.includes("chica_dany")) {
        npcId = "dany_charmed_reminder";
      } else {
        this.generateGirlDialogue("chica_dany");
      }
    } else if (npcId === "fili_capi") {
      if (window.CombatSystem && window.CombatSystem.isCombatUnlocked) {
        npcId = "capi_combat_reminder";
      }
    } else if (npcId === "terrible_ian" || npcId === "ian_challenge_reminder") {
      if (window.hasIanBeaten) {
        npcId = "ian_challenge_reminder";
      } else {
        npcId = "terrible_ian";
      }
      if (!this.choices["ian_challenge_reminder"]) {
        this.choices["ian_challenge_reminder"] = [
          { text: "A) 🏁 'Corramos otra vez (15 Ortizas)'", next: "ian_race_accept" },
          { text: "B) 'Ahora no, pibe Monster.'", next: "ian_race_water" }
        ];
      }
      const ianList = this.choices[npcId];
      if (Array.isArray(ianList)) {
        this.choices[npcId] = ianList.filter(c => c.next !== "dany_car_from_ian");
        if ((window.danyCarQuestState || 0) === 1) {
          this.choices[npcId].push({
            text: window.hasIanBeaten
              ? "🚗 'Ian, prestame el Fiat Uno Turbo de tu tío para llevar a Dany a Córdoba (Gratis)'"
              : "🚗 'Ian, alquilame el Fiat Uno Turbo de tu tío para llevar a Dany a Córdoba (30 Ortizas)'",
            next: "dany_car_from_ian"
          });
          this.results["dany_car_from_ian"] = window.hasIanBeaten
            ? [
                { speaker: "El Terrible Ian", text: "⚡ ¡¿EL UNO TURBO PARA IR A CÓRDOBA CON DANY?! ¡Sos un ídolo total, Rami! Como me ganaste la carrera te lo presto GRATIS, pero si le rayás el polarizado te mando a la AFIP." }
              ]
            : [
                { speaker: "El Terrible Ian", text: "⚡ Mmm todavía no me ganaste en la pista, así que te cobro 30 Ortizas de seguro del Fiat Uno Turbo. ¡Tratalo con cariño!" }
              ];
        }
      }
    } else if (npcId === "nacho_cheto") {
      if (window.isNachoBeaten) {
        npcId = "nacho_ignorar";
      }
    } else if (npcId === "emmy_dt") {
      // PROGRESIÓN INTERACTIVA DEL ENTRENADOR EMMY (PARTIDOS NOCTURNOS FECHA A FECHA)
      if (window.emmyGame1Won === undefined) window.emmyGame1Won = false;
      if (window.emmyGame2Won === undefined) window.emmyGame2Won = false;
      if (window.emmyGame3Won === undefined) window.emmyGame3Won = false;

      const summary = window.EmmyTournamentSync
        ? window.EmmyTournamentSync.getSummary()
        : {
            season: 1,
            phase: "league",
            leagueRound: 0,
            knockoutRound: 0,
            roundName: "Fecha 1 / 4",
            rank: 1,
            pts: 0,
            pj: 0,
            rivalName: "Patronato Futsal",
            elimReason: ""
          };

      const avail = window.getEmmyMatchAvailability
        ? window.getEmmyMatchAvailability()
        : { canPlay: true, isNight: true, currentDay: 1, nextMatchDay: 1, reason: "" };

      this.results["emmy_progression"] = [];
      this.choices["emmy_progression"] = [];

      if (summary.phase === "champion") {
        this.results["emmy_progression"] = [
          { speaker: "Entrenador Emmy", text: `¡¡CAMPEÓN DE LA COPA CARLOS PAZ (Temporada ${summary.season})!! ¡Le ganaste la Final al Jefe Secreto!` },
          {
            speaker: "Entrenador Emmy",
            text: avail.canPlay
              ? "Esta noche el parqué está libre bajo los reflectores si querés defender el título en una nueva temporada."
              : avail.reason || "Podés revisar el cuadro histórico cuando quieras; la próxima temporada arranca de noche."
          }
        ];
        this.results["emmy_battle_start_3_tourney"] = [
          { speaker: "Entrenador Emmy", text: "¡Abriendo el cuadro histórico de campeones de la Copa Carlos Paz!" }
        ];
        this.choices["emmy_progression"] = [
          { text: avail.canPlay ? "A) 🏆 Ver Cuadro / Arrancar Nueva Copa Nocturna" : "A) 📊 Ver Cuadro Campeón (Solo Consulta)", next: "emmy_battle_start_3_tourney" },
          { text: "B) 🥅 Desafío de Penales (Apuesta 10 Ortizas)", next: "emmy_battle_start" },
          { text: "C) ⚽ Práctica de Pases Tácticos (20 Ortizas)", next: "emmy_battle_start_2" },
          { text: "D) Sigo recorriendo Carlos Paz.", next: "emmy_ignorar" }
        ];
      } else if (summary.phase === "knockout") {
        const isFinal = summary.knockoutRound >= 3;
        if (avail.canPlay) {
          this.results["emmy_progression"] = [
            { speaker: "Entrenador Emmy", text: `🌙 ¡NOCHE DE COPA! Estamos en ${summary.roundName.toUpperCase()} (Temp. ${summary.season}).` },
            {
              speaker: "Entrenador Emmy",
              text: isFinal
                ? `🏟️ ¡LLEGASTE A LA GRAN FINAL EN EL ESTADIO MARIO ALBERTO KEMPES DE CÓRDOBA! 57.000 personas y se cayó la máscara: enfrentamos a ${summary.rivalName}. ¡Si empatamos, hay Gol de Oro!`
                : `Próximo cruce mano a mano: ${summary.rivalName}. Cada ronda sube el ritmo, la marca y la precisión rival — acordate que podés activar Arquero Jugador (5v4) si necesitás remontar.`
            }
          ];
          this.results["emmy_battle_start_3_tourney"] = [
            {
              speaker: "Entrenador Emmy",
              text: isFinal
                ? `🏟️ ¡Al colectivo directo al Estadio Mario Alberto Kempes en Córdoba! Gran Final contra ${summary.rivalName}.`
                : `¡A la cancha bajo los reflectores! Se juega ${summary.roundName} contra ${summary.rivalName}.`
            }
          ];
          this.choices["emmy_progression"] = [
            { text: isFinal ? `A) 🏟️👑 Jugar GRAN FINAL en el Estadio Kempes vs ${summary.rivalName}` : `A) 🌙⚽ Jugar ${summary.roundName} vs ${summary.rivalName} (Esta Noche)`, next: "emmy_battle_start_3_tourney" },
            { text: "B) 🥅 Desafío de Penales (10 Ortizas)", next: "emmy_battle_start" },
            { text: "C) ⚽ Práctica de Pases Tácticos (20 Ortizas)", next: "emmy_battle_start_2" },
            { text: "D) Sigo recorriendo Carlos Paz.", next: "emmy_ignorar" }
          ];
        } else {
          this.results["emmy_progression"] = [
            { speaker: "Entrenador Emmy", text: `Estamos en ${summary.roundName.toUpperCase()} esperando a ${summary.rivalName}, pero todavía no es hora del partido.` },
            { speaker: "Entrenador Emmy", text: avail.reason }
          ];
          this.results["emmy_battle_start_3_tourney"] = [
            { speaker: "Entrenador Emmy", text: "Te abro el cuadro para que estudies las llaves. El partido se habilita de noche." }
          ];
          this.choices["emmy_progression"] = [
            { text: "A) 📊 Ver Cuadro de Octavos (Solo Consulta)", next: "emmy_battle_start_3_tourney" },
            { text: "B) 🥅 Desafío de Penales (10 Ortizas)", next: "emmy_battle_start" },
            { text: "C) ⚽ Práctica de Pases Tácticos (20 Ortizas)", next: "emmy_battle_start_2" },
            { text: "D) Voy a descansar hasta la noche.", next: "emmy_ignorar" }
          ];
        }
      } else if (summary.phase === "eliminated") {
        this.results["emmy_progression"] = [
          { speaker: "Entrenador Emmy", text: `Quedamos eliminados en la Temporada ${summary.season} (${summary.elimReason}).` },
          {
            speaker: "Entrenador Emmy",
            text: avail.canPlay
              ? "¡Pero esta noche arranca una nueva Copa de 4 fechas! Armá el torneo en la pizarra y salimos a buscar revancha."
              : avail.reason || "Podés armar la nueva temporada en la tabla, pero el debut se juega mañana a la noche."
          }
        ];
        this.results["emmy_battle_start_3_tourney"] = [
          { speaker: "Entrenador Emmy", text: "¡Abriendo la tabla para organizar la nueva temporada!" }
        ];
        this.choices["emmy_progression"] = [
          { text: avail.canPlay ? "A) 🔄 Armar y Jugar Nuevo Torneo (Esta Noche)" : "A) 📊 Ver Tabla / Preparar Nueva Temporada", next: "emmy_battle_start_3_tourney" },
          { text: "B) 🥅 Desafío de Penales (10 Ortizas)", next: "emmy_battle_start" },
          { text: "C) ⚽ Práctica de Pases Tácticos (20 Ortizas)", next: "emmy_battle_start_2" },
          { text: "D) Ahora vengo, Emmy.", next: "emmy_ignorar" }
        ];
      } else {
        // Phase: "league" (4 fechas por puntos, Top 4 clasifican a Octavos)
        const fechaNum = (summary.leagueRound || 0) + 1;
        if (avail.canPlay) {
          this.results["emmy_progression"] = [
            { speaker: "Entrenador Emmy", text: `🌙 ¡NOCHE DE FUTSAL! Liga Temporada ${summary.season} · Fecha ${fechaNum} de 4.` },
            {
              speaker: "Entrenador Emmy",
              text: summary.pj === 0
                ? `Son 4 fechas por puntos y el Top 4 pasa a Octavos. Cada fecha sube la dificultad. Esta noche debutamos contra ${summary.rivalName}.`
                : `Vamos ${summary.rank}° con ${summary.pts} pts (${summary.pj}/4 PJ). Hoy toca ${summary.rivalName} y te aviso que aprietan más que la fecha anterior.`
            },
            { speaker: "Entrenador Emmy", text: "El arquero cuida los tres palos salvo que vos actives Arquero Jugador (5v4) para ir a buscar el partido. ¿Salimos al parqué?" }
          ];
          this.results["emmy_battle_start_3_tourney"] = [
            { speaker: "Entrenador Emmy", text: `¡Reflectores encendidos! Vamos a jugar la Fecha ${fechaNum}/4 contra ${summary.rivalName}.` }
          ];
          this.choices["emmy_progression"] = [
            { text: `A) 🌙⚽ Jugar Fecha ${fechaNum}/4 vs ${summary.rivalName} (Esta Noche)`, next: "emmy_battle_start_3_tourney" },
            { text: "B) 🥅 Desafío de Penales (10 Ortizas)", next: "emmy_battle_start" },
            { text: "C) ⚽ Práctica de Pases Tácticos (20 Ortizas)", next: "emmy_battle_start_2" },
            { text: "D) Sigo recorriendo Carlos Paz.", next: "emmy_ignorar" }
          ];
        } else {
          this.results["emmy_progression"] = [
            { speaker: "Entrenador Emmy", text: `¡Ramiro! Liga Temp. ${summary.season} · Próxima parada: Fecha ${fechaNum}/4 contra ${summary.rivalName} (vamos ${summary.rank}° con ${summary.pts} pts).` },
            { speaker: "Entrenador Emmy", text: avail.reason }
          ];
          this.results["emmy_battle_start_3_tourney"] = [
            { speaker: "Entrenador Emmy", text: "Te muestro la tabla de posiciones para ir planeando. Volvé de noche para jugar el choque oficial." }
          ];
          this.choices["emmy_progression"] = [
            { text: "A) 📊 Ver Tabla de Posiciones (Solo Consulta)", next: "emmy_battle_start_3_tourney" },
            { text: "B) 🥅 Desafío de Penales (10 Ortizas)", next: "emmy_battle_start" },
            { text: "C) ⚽ Práctica de Pases Tácticos (20 Ortizas)", next: "emmy_battle_start_2" },
            { text: "D) Voy a descansar en mi cama hasta la noche.", next: "emmy_ignorar" }
          ];
        }
      }

      npcId = "emmy_progression";
    } else if (npcId === "enfermera") {
      this.generateNurseDialogue();
    } else if (npcId === "mama_gian") {
      let state = window.QuestSystem ? window.QuestSystem.danyQuestState : 0;
      let danyChoice = null;
      if (state === 0) {
        danyChoice = { text: "D) 'Che, ¿necesitabas algo de la casa de Gian?'", next: "dany_start_quest_intro" };
        this.results["dany_start_quest_intro"] = [
          { speaker: "Dany", text: "¡Ay sí Ramiro! Decile a mi nene Gian que me mande su libro rojo de física para acomodar unos papeles." }
        ];
        this.choices["dany_start_quest_intro"] = [
          { text: "A) 'De una, yo te hago de correo y te lo traigo.'", next: "dany_start_quest_accepted" },
          { text: "B) 'Na, re pesado.'", next: "mama_gian_bye" }
        ];
        this.results["dany_start_quest_accepted"] = [
          { speaker: "Dany", text: "¡Gracias Rami, sos un sol!" }
        ];
      } else if (state === 1) {
        danyChoice = { text: "D) 'Todavía no pude pasar por la pieza de Gian.'", next: "dany_waiting" };
        this.results["dany_waiting"] = [
          { speaker: "Dany", text: "Metele que el nene es despistado y capaz lo pierde, ¡dale!" }
        ];
      } else if (state === 2) {
        danyChoice = { text: "D) '¡Dany! Traigo el libro de física de Gian.'", next: "dany_quest_success" };
        this.results["dany_quest_success"] = [
          { speaker: "Dany", text: "¡Muchísimas gracias, te pasaste!" },
          { speaker: "Dany", text: "Me parece que sos más lindo de lo que dicen. ¡Te regalo estas Ortizas de premio!" }
        ];
        this.choices["dany_quest_success"] = [
          { text: "A) 'De nada, para eso estamos los amigos de Gian.'", next: "dany_quest_done_choice" },
          { text: "B) 'Lo que necesites, cuando lo necesites, es lo que merecés.'", next: "dany_quest_done_choice" }
        ];
        this.results["dany_quest_done_choice"] = [
          { speaker: "Dany", text: "¡Ay Ramiro! *Te guiña un ojo y te da un tierno beso de agradecimiento en la mejilla de lo más cariñoso*" },
          { speaker: "Dany", text: "Escuchame... pasate por acá a la noche uno de estos días, dale? Tengo una propuesta re especial para hacerte a solas..." }
        ];
        this.choices["dany_quest_done_choice"] = [
          { text: "A) 'Seguro, Dany. Pasaré uno de estos días a la noche. 😉'", next: "dany_quest_done" }
        ];
        this.results["dany_quest_done"] = [
          { speaker: "Dany", text: "¡Dale! Cuidate y nos vemos, lindo. 😉" }
        ];
      } else if (state === 3) {
        const isNight = window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentPhase === "noche";
        const meetsDay = window.danyNextNightDay && window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentDay >= window.danyNextNightDay;
        
        if (isNight && meetsDay) {
          danyChoice = { text: "D) '¡Dany! Vine a ver eso especial en la noche que me dijiste.'", next: "dany_striper_intro" };
          this.results["dany_striper_intro"] = [
            { speaker: "Dany", text: "¡Hola Ramiro! Qué puntual, te estaba esperando... *Te guiña un ojo revelando un fantástico corset Stripper*" },
            { speaker: "Dany", text: "Mira pibe, te cuento el gran secreto: ahora que me jubilo del colegio, ¡decidí abrirme un OnlyFans para tener mi propia independencia!" },
            { speaker: "Dany", text: "Pero claro, necesito que las fotos sean de muchísima calidad y hechas por un fotógrafo de total confianza para que no se filtren a cualquiera. ¿Te animás a ser mi fotógrafo, lindo?" }
          ];
          this.choices["dany_striper_intro"] = [
            { text: "A) *Rami se pone re rojo, tiembla y tartamudea* '¡S-sí! Obvio Dany, contá conmigo...'", next: "dany_striper_game_start" },
            { text: "B) *Coloradísimo* '¡Sos una auténtica diosa, Dany! Dale, hagamos esa sesión ya mismo.'", next: "dany_striper_game_start" }
          ];
          this.results["dany_striper_game_start"] = [
            { speaker: "Dany", text: "¡Excelente! Prepará la lente, ponete cómodo y sacame las mejores fotos posibles. ¡Que empiece la sesión! 📸🔥" }
          ];
        } else {
          danyChoice = { text: "D) 'Hola Dany, ¿para cuándo era lo que me dijiste?'", next: "dany_striper_wait" };
          this.results["dany_striper_wait"] = [
            { speaker: "Dany", text: "¡Hola Ramiro! Qué lindo cruzarte. Recordá pasarte una noche a partir de mañana, así te comento un secreto re picante... 😉" }
          ];
        }
      } else {
        const isNight = window.TimeAndSpawnSystem && window.TimeAndSpawnSystem.currentPhase === "noche";
        if (!window.danyRomanceCompleted) {
          const carState = window.danyCarQuestState || 0;
          if (carState === 0) {
            danyChoice = { text: "D) 🚗 'Che Dany, ¿y ese viaje a Córdoba que quedó pendiente?'", next: "dany_car_quest_intro" };
          } else if (carState === 1) {
            danyChoice = { text: "D) 🚗 'Todavía estoy buscando auto para escaparnos a Córdoba'", next: "dany_car_quest_waiting" };
          } else {
            danyChoice = { text: "D) 🚗🔥 '¡Ya tengo las llaves del auto, Dany! ¿Nos escapamos a Córdoba ahora?'", next: "dany_car_quest_ready" };
          }
        } else if (isNight) {
          danyChoice = { text: "D) 'Dany, ¿hacemos otra sesión de fotos nocturna?'", next: "dany_striper_repeat_intro" };
          this.results["dany_striper_repeat_intro"] = [
            { speaker: "Dany", text: "¡Ay Rami, obvio! Después de esa noche en Córdoba mis suscriptores están locos pidiendo más fotos tuyas 😉📸" }
          ];
          this.choices["dany_striper_repeat_intro"] = [
            { text: "A) 'Prepará tus mejores ángulos Dany, de una.'", next: "dany_striper_game_start" }
          ];
        } else {
          danyChoice = { text: "D) 'Hola linda, ¿cómo venís después de la escapada a Córdoba?'", next: "dany_striper_repeat_wait" };
          this.results["dany_striper_repeat_wait"] = [
            { speaker: "Dany", text: "💋 ¡Todavía me acuerdo del beso frente a la cuadra, caradura! Si querés repetir sesión de fotos, pasate de noche 😉" }
          ];
        }
      }
      
      this.choices["mama_gian"] = this.choices["mama_gian"].filter(c => !c.next.startsWith("dany_"));
      if (danyChoice) {
        this.choices["mama_gian"].push(danyChoice);
      }
    } else if (npcId === "nico_house") {
      this.choices["nico_house"] = [
        {
          text: "A) 'Che Nico, ¿podrás bypassear la billetera virtual de la Muni para hackearme unas Ortizas?'",
          next: window.nicoHackGaveOrtizas ? "nico_hack_already" : "nico_hack_success"
        },
        {
          text: "B) '¡Qué zarpada la compu! ¿Me dejás jugar una partida de Counter-Strike para desestresarme del apocalipsis?'",
          next: "nico_counter"
        },
        {
          text: "C) '¡Obvio papá! Saquemos ese osciloscopio que la teoría de control y la ingeniería aeronáutica la tengo atadísima. ¡Venga ese lazo PID!'",
          next: "nico_pid_challenge_start"
        }
      ];
      this.results["nico_hack_already"] = [
        { speaker: "Nico", text: "No, Rami... ya te pasé el bypass una vez pibe." },
        { speaker: "Nico", text: "Si sigo alterando los DNS de la Municipalidad, la aduana y el cybercrimen me rastrean la IP al toque, ¡y tengo los servidores llenos de pelis piratas!" }
      ];
      if (window.npcFavors && window.npcFavors.favor_nico_plaza === "accepted") {
        const kills = (window.CombatSystem && window.CombatSystem.tutorialZombiesKilled) || 0;
        const doneKills = kills >= 3 || (window.nicoPlazaKillsProgress || 0) >= 3;
        this.choices["nico_house"].push({
          text: doneKills
            ? "D) 🧟 'Nico, ya limpié los zombies de la Plaza del Cucú como pediste por WhatsApp'"
            : `D) 🧟 'Sobre los zombies de la Plaza (${Math.min(3, Math.max(kills, window.nicoPlazaKillsProgress || 0))}/3)... ya voy'`,
          next: "favor_nico_deliver"
        });
        this.results["favor_nico_deliver"] = doneKills
          ? [
              { speaker: "Nico", text: "💻🔥 ¡GENIO TOTAL! Ya volvió la fibra óptica a 1000 Mbps y sin ping. Tomá tus 50 Ortizas prometidas por WhatsApp, crack!" }
            ]
          : [
              { speaker: "Nico", text: "💻 Todavía siguen mordiendo el poste en la Plaza del Cucú, hermano. Bajate al menos 3 zombies ahí y volvé a cobrar tus 50 Ortizas." }
            ];
      }
    } else if (npcId === "gian_house") {
      this.choices["gian_house"] = [
        {
          text: "A) '¡Gian, armemos un escrache épico de TikTok para quemar al Entrenador Emmy con la estafa de las camperas chinas!'",
          next: window.gianTikTokGaveOrtizas ? "gian_tiktok_already" : "gian_tiktok"
        },
        {
          text: "B) 'Señor... estoy disociando fuertemente en esta alfombra de LEDs. Siento que soy un pibe de neón.'",
          next: "gian_disociar"
        },
        {
          text: "C) '¡Gian! Desafiame a tu reto EigenFlow de álgebra lineal y autovalores para apostar mis Ortizas.'",
          next: "gian_eigenflow_challenge_start"
        }
      ];
      this.results["gian_tiktok_already"] = [
        { speaker: "Gian", text: "Che culiau, ese TikTok ya quedó re viejo de algoritmo." },
        { speaker: "Gian", text: "La gente en la Costanera se aburre rápido, ¡ya no monetiza nada de regalías del fondo de creadores! Busquemos otra tendencia." }
      ];

      // Inject Dany's quest dynamically
      if (window.QuestSystem && window.QuestSystem.danyQuestState === 1 && !this.choices["gian_house"].find(c => c.next === "gian_dany_book")) {
        this.choices["gian_house"].push({
          text: "D) 'Che Gian, Dany me mandó a buscar un libro rojo de apuntes de física que necesita para un parcial.'",
          next: "gian_dany_book"
        });
        this.results["gian_dany_book"] = [
          { speaker: "Gian", text: "Ah, ¡el libro rojo maldito! Pasamos como tres horas haciendo un resumen de cinemática con Dany." },
          { speaker: "Gian", text: "Acá lo tengo, tomá. Decile que le vaya de diez en ese parcial, ¡y no te disocies en el camino perdiéndolo!" }
        ];
      }
      if (window.npcFavors && window.npcFavors.favor_gian_speed === "accepted") {
        this.choices["gian_house"].push({
          text: window.hasSpeedForGian
            ? "E) ⚡ 'Gian, acá tenés el Speed helado de Firenze que me rogaste por WhatsApp'"
            : "E) ⚡ 'Ya te voy a buscar el Speed helado a Firenze, aguantá'",
          next: "favor_gian_deliver"
        });
        this.results["favor_gian_deliver"] = window.hasSpeedForGian
          ? [
              { speaker: "Gian", text: "⚡🎬 ¡GLORIA BENDITA! *Se lo toma de un saque* ¡Ahora sí renderizo el video en 4K sin dormirme! Tomá tus 45 Ortizas, hermano del alma." }
            ]
          : [
              { speaker: "Gian", text: "😵 Me estoy durmiendo arriba del teclado, Rami... comprá un Speed en Sanguchería Firenze y traémelo que te pago 45 Ortizas." }
            ];
      }
    }

    this.active = true;
    this.currentNpcId = npcId;
    this.currentIndex = 0;
    this.onCloseCallback = onClose;
    this.lastAdvanceTime = Date.now() + 150; // Throttle immediately on start to prevent accidental skip-throughs

    // Load base dialogue
    const baseDialogue = this.results[npcId] || this.dialogues[npcId] || [{ speaker: "NPC", text: "..." }];
    this.activeDialogue = [...baseDialogue];

    // Mayor of Carlos Paz dynamic world reactions across key NPCs!
    if (window.isMayorOfCarlosPaz) {
      const mayorLeadByNpc = {
        abuela: { speaker: "La Abuela", text: "👑 ¡Mirá a mi nieto, Intendente de Villa Carlos Paz! Igual ponete campera que a la noche refresca, señor funcionario." },
        fili_capi: { speaker: "Fili (El Capi)", text: "👑 ¡EEEEEH SEÑOR INTENDENTE RAMÓN! ¿Me tirás un decreto para levantar la cautelar de la Valee, jefe? ¡Igual no sueltes la reposera!" },
        capi_combat_reminder: { speaker: "Fili (El Capi)", text: "👑 ¡Jefe Supremo de la Villa! Con tus refuerzos de la cana y el sifón no te para nadie, acelerá en segunda!" },
        terrible_ian: { speaker: "El Terrible Ian", text: "👑 ¡OHHH EL INTENDENTE! ¿Me asfaltás una pista de picadas en la Costanera, jefe? Igual en la 110 no perdono ni a funcionarios!" },
        ian_challenge_reminder: { speaker: "El Terrible Ian", text: "👑 ¡Señor Intendente Rami! ¿Te animás a apostar contra el rey del azúcar o tenés miedo de perder votos?" },
        nacho_cheto: { speaker: "Nacho", text: "👑 Agh... ¿en serio te nombraron Intendente de Carlos Paz? Qué país generoso... igual mis Euros de España valen más que tu despacho." },
        nacho_ignorar: { speaker: "Nacho", text: "👑 Mucho título de Intendente, pero cuando vuelvas a Europa te sigo pasando el trapo, gordi." },
        nico_house: { speaker: "Nico", text: "👑 ¡Buenas, Señor Intendente! Ya hackeé los carteles LED de la autopista para que digan 'RAMI CONDUCCIÓN'. ¿Qué onda?" },
        gian_house: { speaker: "Gian", text: "👑 ¡EEEEEH EL INTENDENTE EN MI SANTUARIO RGB! Ya estoy editando tu cadena nacional con cuarteto de fondo, pa!" },
        mama_gian: { speaker: "Dany (Firenze)", text: "👑 ¡Hola, Señor Intendente! Qué facha de poder que pegaste... acá en Firenze tenés prioridad presidencial siempre 😉." },
        emmy_progression: { speaker: "Entrenador Emmy", text: "👑 ¡ATENCIÓN PLANTEL, LLEGÓ EL INTENDENTE! Rami, ya que firmás decretos, aprobame un subsidio urgente para las camperas chinas, dale!" }
      };
      const mayorLine = mayorLeadByNpc[npcId];
      if (mayorLine && this.activeDialogue.length > 0 && this.activeDialogue[0].text !== mayorLine.text) {
        this.activeDialogue = [mayorLine, ...this.activeDialogue];
      }
    }
    
    this.showUI();
    this.render();
  },

  showUI: function() {
    if (window.BossSystem && window.BossSystem.active) {
      this.hideUI();
      return;
    }
    const box = document.getElementById("dialogue-box");
    if (box) {
      box.style.display = "flex";
    }
    const container = document.getElementById("game-container");
    if (container) {
      container.classList.add("dialogue-active");
    }
  },

  hideUI: function() {
    const box = document.getElementById("dialogue-box");
    if (box) {
      box.style.display = "none";
    }
    const container = document.getElementById("game-container");
    if (container) {
      container.classList.remove("dialogue-active");
    }
  },

  resolveSpeakerPortrait: function(speakerName, currentNpcId) {
    const s = String(speakerName || "").toLowerCase();
    const id = String(currentNpcId || "").toLowerCase();

    const vipPortraitAssets = {
      vip_valen: "/assets/vip_valen.svg",
      vip_cata: "/assets/vip_cata.svg",
      vip_agustina: "/assets/vip_agustina.svg",
      vip_sofi_fit: "/assets/vip_sofi_fit.svg",
      vip_lola_dj: "/assets/vip_lola_dj.svg",
      vip_cami_cafe: "/assets/vip_cami_cafe.svg",
      vip_martu_vip: "/assets/vip_martu_vip.svg",
      vip_juli_art: "/assets/vip_juli_art.svg",
      vip_clara_wine: "/assets/vip_clara_wine.svg",
      vip_cba_agus: "/assets/vip_juli_art.svg",
      vip_cba_cami: "/assets/vip_cami_cafe.svg",
      vip_cba_rochi: "/assets/vip_clara_wine.svg",
      vip_ba_sofi: "/assets/chica_sexy.svg"
    };

    if (window.VipDialogueManager && window.VipDialogueManager.activeSession) {
      const vid = window.VipDialogueManager.activeSession.vipId;
      if (vid && !s.includes("rami")) {
        return { img: vipPortraitAssets[vid] || "/assets/chica_sexy.svg", emoji: "💋", accent: "#f43f5e", isVip: true };
      }
    }
    for (const vk of Object.keys(vipPortraitAssets)) {
      if (id.includes(vk) && !s.includes("rami")) {
        return { img: vipPortraitAssets[vk], emoji: "💋", accent: "#f43f5e", isVip: true };
      }
    }

    if (s.includes("elon") || s.includes("millonario")) return { img: "/assets/elon_musk.svg", emoji: "🚀", accent: "#38bdf8" };
    if (s.includes("esteban") || s.includes("mago")) return { img: "/assets/mago_esteban.svg", emoji: "🧙‍♂️", accent: "#c084fc" };
    if (s.includes("milei") || s.includes("presidente")) return { img: "/assets/milei.svg", emoji: "🦁", accent: "#facc15" };
    if (s.includes("starcuc") || s.includes("cohete")) return { img: "/assets/cohete_cucu.svg", emoji: "🚀", accent: "#38bdf8" };
    if (s.includes("parada") || s.includes("chofer")) return { img: "/assets/parada_bus.svg", emoji: "🚌", accent: "#34d399" };
    if (s.includes("abuela") && id.includes("dragon")) return { img: "/assets/abuela_dragon.svg", emoji: "🐉", accent: "#f97316" };
    if (s.includes("becario") || s.includes("unc")) return { img: "/assets/becario_unc.svg", emoji: "🧪", accent: "#38bdf8" };
    if (s.includes("choripan") || s.includes("senderista") || s.includes("vecino del faro")) return { img: "/assets/choripanero.svg", emoji: "🌭", accent: "#f97316" };
    if (s.includes("pocha")) return { img: "/assets/tia_pocha.svg", emoji: "🧶", accent: "#f472b6" };
    if (s.includes("héctor") || s.includes("hector") || s.includes("fma")) return { img: "/assets/don_hector.svg", emoji: "🔧", accent: "#fb923c" };
    if (s.includes("músico") || s.includes("musico") || s.includes("callejero")) return { img: "/assets/musico_cba.svg", emoji: "🎸", accent: "#a855f7" };
    if (s.includes("feriante") || s.includes("artesano") || s.includes("güemes")) return { img: "/assets/artesano_guemes.svg", emoji: "🏺", accent: "#d97706" };
    if (s.includes("hincha") || s.includes("kempes")) return { img: "/assets/hincha_kempes.svg", emoji: "⚽", accent: "#3b82f6" };
    if (s.includes("comandante") || s.includes("asamble") || s.includes("fotocopia") || s.includes("megáfono") || s.includes("subcomit")) return { img: "/assets/asambleista.svg", emoji: "📢", accent: "#ef4444" };
    if (s.includes("rami")) return { img: "/assets/rami.svg", emoji: "🧢", accent: "#38bdf8" };
    if (s.includes("abuela")) return { img: "/assets/abuela.svg", emoji: "👵", accent: "#fb7185" };
    if (s.includes("paco")) return { img: "/assets/paco_moto.svg", emoji: "🏍️", accent: "#f59e0b" };
    if (s.includes("enfermera")) return { img: "/assets/enfermera.svg", emoji: "🏥", accent: "#fb923c" };
    if (s.includes("polic") || s.includes("protocolo") || s.includes("concejo")) return { img: "/assets/policia.svg", emoji: "🏛️", accent: "#60a5fa" };
    if (s.includes("dany") || s.includes("firenze")) {
      const isStriper = id.includes("striper") || id.includes("photo") || id.includes("viaje");
      return { img: isStriper ? "/assets/dany_striper.svg" : "/assets/chica.svg", emoji: "📸", accent: "#f472b6" };
    }
    if (s.includes("valentina")) return { img: "/assets/vip_valen.svg", emoji: "🍷", accent: "#f43f5e", isVip: true };
    if (s.includes("catalina")) return { img: "/assets/vip_cata.svg", emoji: "🥂", accent: "#10b981", isVip: true };
    if (s.includes("agustina")) return { img: "/assets/vip_agustina.svg", emoji: "🖤", accent: "#d946ef", isVip: true };
    if (s.includes("sofi") && !s.includes("cheta")) return { img: "/assets/vip_sofi_fit.svg", emoji: "🏃‍♀️", accent: "#fb923c", isVip: true };
    if (s.includes("lola")) return { img: "/assets/vip_lola_dj.svg", emoji: "🎧", accent: "#8b5cf6", isVip: true };
    if (s.includes("camila") && !s.includes("hippie")) return { img: "/assets/vip_cami_cafe.svg", emoji: "☕", accent: "#f59e0b", isVip: true };
    if (s.includes("martina")) return { img: "/assets/vip_martu_vip.svg", emoji: "✨", accent: "#3b82f6", isVip: true };
    if (s.includes("juli")) return { img: "/assets/vip_juli_art.svg", emoji: "🎨", accent: "#ec4899", isVip: true };
    if (s.includes("clara")) return { img: "/assets/vip_clara_wine.svg", emoji: "🍷", accent: "#e11d48", isVip: true };
    if (s.includes("mili") || s.includes("sol") || s.includes("jenny") || s.includes("sofía") || s.includes("micaela") || s.includes("cami")) {
      return { img: "/assets/chica.svg", emoji: "💬", accent: "#a855f7" };
    }
    if (s.includes("emmy")) return { img: null, emoji: "⚽", accent: "#10b981" };
    if (s.includes("nico")) return { img: null, emoji: "🛰️", accent: "#06b6d4" };
    if (s.includes("gian")) return { img: null, emoji: "🎬", accent: "#ef4444" };
    if (s.includes("nacho")) return { img: null, emoji: "🕶️", accent: "#eab308" };
    if (s.includes("fili") || s.includes("capi")) return { img: null, emoji: "🧉", accent: "#38bdf8" };
    if (s.includes("ian")) return { img: null, emoji: "🏁", accent: "#ec4899" };
    if (s.includes("duende") || s.includes("miguel")) return { img: "/assets/duende_miguel.svg", emoji: "🧝", accent: "#4ade80" };
    if (s.includes("caballero") || s.includes("armadura")) return { img: null, emoji: "🛡️", accent: "#facc15" };
    if (s.includes("cucú") || s.includes("cucu")) return { img: null, emoji: "🐦", accent: "#f59e0b" };
    if (s.includes("hermano") || s.includes("hermana") || s.includes("abad")) return { img: "/assets/mago_esteban.svg", emoji: "🎵", accent: "#a855f7" };
    if (s.includes("parrillero") || s.includes("asador")) return { img: null, emoji: "🥩", accent: "#ef4444" };
    if (s.includes("tanguer")) return { img: null, emoji: "💃", accent: "#f43f5e" };
    if (s.includes("barista") || s.includes("mozo")) return { img: null, emoji: "☕", accent: "#d97706" };
    if (s.includes("taxista") || s.includes("tachero") || s.includes("kiosquero")) return { img: null, emoji: "🚕", accent: "#facc15" };
    if (s.includes("trapito")) return { img: null, emoji: "🦺", accent: "#a3e635" };
    if (s.includes("guapo") || s.includes("compadrito")) return { img: null, emoji: "🎩", accent: "#ef4444" };
    if (s.includes("pibe") || s.includes("bombonera") || s.includes("arquero") || s.includes("boca")) return { img: null, emoji: "⚽", accent: "#facc15" };
    if (s.includes("influencer") || s.includes("crypto")) return { img: null, emoji: "📱", accent: "#ec4899" };
    if (s.includes("agus") || s.includes("rochi") || s.includes("porteña") || s.includes("sofi")) {
      return { img: "/assets/chica_sexy.svg", emoji: "💋", accent: "#f472b6", isVip: true };
    }
    if (s.includes("productor")) return { img: null, emoji: "🕶️", accent: "#eab308" };
    return { img: null, emoji: "💬", accent: "#ffb703" };
  },

  render: function() {
    if (window.BossSystem && window.BossSystem.active) {
      this.hideUI();
      return;
    }
    const speakerEl = document.getElementById("dialogue-speaker");
    const textEl = document.getElementById("dialogue-text");
    const choicesEl = document.getElementById("dialogue-choices");
    const portraitWrap = document.getElementById("dialogue-portrait-wrap");
    const portraitImg = document.getElementById("dialogue-portrait-img");
    const portraitEmoji = document.getElementById("dialogue-portrait-emoji");
    const moodBadge = document.getElementById("dialogue-mood-badge");

    if (!speakerEl || !textEl || !choicesEl) return;

    // Clear previous choices
    choicesEl.innerHTML = "";

    const currentLine = this.activeDialogue[this.currentIndex];
    speakerEl.textContent = currentLine.speaker;
    textEl.textContent = currentLine.text;

    // Update speaker portrait & VIP live mood indicator
    if (portraitWrap && portraitImg && portraitEmoji) {
      const pInfo = this.resolveSpeakerPortrait(currentLine.speaker, this.currentNpcId);
      portraitWrap.style.borderColor = pInfo.accent || "#ffb703";
      if (pInfo.img) {
        portraitImg.onerror = () => {
          portraitImg.style.display = "none";
          portraitEmoji.textContent = pInfo.emoji || "💬";
          portraitEmoji.style.display = "flex";
        };
        portraitImg.src = pInfo.img;
        portraitImg.style.display = "block";
        portraitEmoji.style.display = "none";
      } else {
        portraitImg.onerror = null;
        portraitImg.style.display = "none";
        portraitEmoji.textContent = pInfo.emoji || "💬";
        portraitEmoji.style.display = "flex";
      }
    }

    if (moodBadge) {
      const moodInfo =
        window.VipDialogueManager && typeof window.VipDialogueManager.getCurrentMoodInfo === "function"
          ? window.VipDialogueManager.getCurrentMoodInfo()
          : null;
      if (moodInfo && String(this.currentNpcId || "").startsWith("vip_dyn_")) {
        moodBadge.style.display = "inline-flex";
        moodBadge.textContent = `${moodInfo.emoji} ${moodInfo.label}`;
        moodBadge.style.color = moodInfo.color;
        moodBadge.style.borderColor = moodInfo.color;
        moodBadge.style.background = moodInfo.bg;
      } else {
        moodBadge.style.display = "none";
      }
    }

    // If it's the last line of a base dialogue with choices, show choices!
    if (this.currentIndex === this.activeDialogue.length - 1 && this.choices[this.currentNpcId]) {
      // Hide the default pulsing arrow since we are blocked waiting for a choice
      const arrow = document.querySelector(".dialogue-arrow");
      if (arrow) arrow.style.display = "none";

      const npcChoices = this.choices[this.currentNpcId];
      npcChoices.forEach((choice) => {
        const btn = document.createElement("button");
        btn.className = "dialogue-choice-btn";
        btn.textContent = choice.text;
        btn.onclick = (e) => {
          e.stopPropagation();
          this.makeChoice(choice.next);
        };
        choicesEl.appendChild(btn);
      });
    } else {
      // Show default arrow
      const arrow = document.querySelector(".dialogue-arrow");
      if (arrow) arrow.style.display = "block";
    }
  },

  makeChoice: function(resultKey) {
    // Route VIP dynamic branching choices through VipDialogueManager
    if (window.VipDialogueManager && window.VipDialogueManager.handleChoice(this, resultKey)) {
      return;
    }

    // Transition dialogue tree to the choice outcome
    const target = this.results[resultKey] || this.dialogues[resultKey] || [{ speaker: "...", text: "..." }];
    this.activeDialogue = [...target];
    this.currentIndex = 0;
    
    // Clear choice from currentNpcId so it treats result lines as linear finishing lines
    this.currentNpcId = resultKey; 
    this.render();
  },

  lastAdvanceTime: 0,

  advance: function() {
    if (!this.active) return;

    // Throttle dialog line progression to block fast scroll-spamming ("al palo") on touchscreens
    const now = Date.now();
    if (now - this.lastAdvanceTime < 320) {
      return;
    }
    this.lastAdvanceTime = now;

    // If choices are present and we are on the decision line, force user to click/touch option
    if (this.currentIndex === this.activeDialogue.length - 1 && this.choices[this.currentNpcId]) {
      return; // Wait for selection
    }

    this.currentIndex++;
    if (this.currentIndex < this.activeDialogue.length) {
      this.render();
    } else {
      this.close();
    }
  },

  cancel: function() {
    if (window.VipDialogueManager) {
      window.VipDialogueManager.activeSession = null;
    }
    this.active = false;
    this.currentNpcId = null;
    this.currentIndex = 0;
    this.activeDialogue = null;
    this.hideUI();
  },

  close: function() {
    const finishedId = this.currentNpcId;

    this.active = false;
    window._lastDialogueClosedAt = Date.now();
    this.currentNpcId = null;
    this.currentIndex = 0;
    this.activeDialogue = null;
    this.hideUI();

    // Finalize VIP flirting rewards / penalties / daily locks
    if (window.VipDialogueManager) {
      window.VipDialogueManager.finalizeOnClose(finishedId);
    }

    // Handle Rami's bed sleep actions
    if (finishedId === "bed_nap" || finishedId === "bed_until_night" || finishedId === "bed_next_day" || finishedId === "bed_next_night") {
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
      if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
        window.AudioEngine.play("coin");
      }
      if (finishedId === "bed_nap") {
        if (window.showNotification) window.showNotification("💤 Siesta rápida: ¡Vida al 100% sin cambiar la hora!");
      } else if (finishedId === "bed_until_night") {
        if (window.TimeAndSpawnSystem && typeof window.TimeAndSpawnSystem.sleepUntilNight === "function") {
          window.TimeAndSpawnSystem.sleepUntilNight();
        }
      } else if (finishedId === "bed_next_day") {
        if (window.TimeAndSpawnSystem && typeof window.TimeAndSpawnSystem.sleepUntilNextDay === "function") {
          window.TimeAndSpawnSystem.sleepUntilNextDay("mañana");
        }
      } else if (finishedId === "bed_next_night") {
        if (window.TimeAndSpawnSystem && typeof window.TimeAndSpawnSystem.sleepUntilNextDay === "function") {
          window.TimeAndSpawnSystem.sleepUntilNextDay("noche");
        }
      }
    }

    // Re-trigger startup menu if user keeps choosing to sleep ("si sigue durmiendo volvele a dar las mismas opciones luego de un ratito")
    if (finishedId === "intro_dormir") {
      setTimeout(() => {
        DialogueEngine.start("intro_celular", this.onCloseCallback);
      }, 1500);
    }
    
    if (finishedId === "enfermera_flirt") {
      // Heal Combat System HP
      if (window.CombatSystem) {
        window.CombatSystem.hp = window.CombatSystem.maxHp || 100;
        if (typeof window.CombatSystem.updateHpBar === "function") {
          window.CombatSystem.updateHpBar();
        }
      }
      // Heal Boss System HP (Ego duels)
      if (window.BossSystem) {
        window.BossSystem.playerHp = window.BossSystem.playerMaxHp || 100;
        if (typeof window.BossSystem.updateUI === "function") {
          window.BossSystem.updateUI();
        }
      }
      if (window.showNotification) {
        window.showNotification("❤️ ¡La Enfermera curó al máximo tu salud! ❤️");
      }
    }

    if (finishedId === "policia_battle_trigger") {
      if (window.startPoliceBattle) {
        window.startPoliceBattle();
      }
    }

    if (finishedId === "paco_duelo_ego_start") {
      if (window.MapSystem && window.MapSystem.map2 && window.CombatSystem) {
         const paco = window.MapSystem.map2.npcs.find(n => n.id === "paco" || n.id === "paco_moto");
         if (paco) {
             window.pacoFightCount = (window.pacoFightCount || 0) + 1;
             window.MapSystem.map2.npcs = window.MapSystem.map2.npcs.filter(n => n.id !== "paco" && n.id !== "paco_moto");
             window.CombatSystem.unlockCombat();
             window.CombatSystem.hazardZones = [];
             window.CombatSystem.spawnZombie(paco.x, paco.y, "paco_fight");
             if (window.showNotification) {
               window.showNotification(
                 window.pacoFightCount >= 2
                   ? "⚡ ¡SEGUNDA PELEA CON PACO (MODO TURBO)! ¡Tiene velocidad cambiante, coraza y embestidas!"
                   : "💀 ¡PACO se bajó de la moto! ¡Cagalo a trompadas!"
               );
             }
         }
      }
    }

    if (finishedId === "ciber_negro") {
      if (window.triggerCyberMinigame) {
        window.triggerCyberMinigame();
      }
    }

    if (["paco_party_talk", "nico_party_talk", "gian_party_talk", "mili_party_talk", "sol_party_talk"].includes(finishedId)) {
      if (!window.QuestSystem) window.QuestSystem = window.QuestSystem || {};
      if (!window.QuestSystem.partyTalks) window.QuestSystem.partyTalks = new Set();
      window.QuestSystem.partyTalks.add(finishedId);
      
      if (window.QuestSystem.partyTalks.size === 5) {
         // Freeze player and spawn police!
         if (window.Player) window.Player.isMoving = false;
         
         setTimeout(() => {
            if (window.MapSystem && window.MapSystem.map16) {
               const map16_npcs = window.MapSystem.map16.npcs;
               if (!map16_npcs.some(n => n.id === "policia")) {
                  let policia = { id: "policia", sprite: "policia", x: 4, y: 9, name: "Policía", dialogue: "policia_raid", isWalkingCinematic: true };
                  map16_npcs.push(policia);
                  
                  // Animate walk up
                  let popInt = setInterval(() => {
                     if (policia.y > 6) {
                        policia.y -= 0.15;
                     } else {
                        policia.y = 6;
                        policia.isWalkingCinematic = false;
                        clearInterval(popInt);
                        DialogueEngine.start("policia_raid");
                     }
                  }, 30);
               }
            }
         }, 1000);
      }
    }

    // Trigger quest actions based on finished dialogue branch
    if (finishedId === "paco_aceptar" || finishedId === "paco_plan_imposible" || finishedId === "paco_muni_paranoia" || finishedId === "paco_mision") {
      if (window.QuestSystem) {
        window.QuestSystem.startQuest();
      }
    } else if (finishedId === "paco_success") {
      if (window.QuestSystem) {
        window.QuestSystem.completed = true;
        if (window.updateQuestHUD) window.updateQuestHUD();
        
        // CINEMATIC: Freeze player, spawn Nico and Gian below screen, trigger departure dialogue!
        if (window.Player) window.Player.isMoving = false;
        
        // Spawn Nico and Gian on Map 2 dynamically next to Paco (x:8, target y:11)
        if (window.MapSystem && window.MapSystem.map2) {
          const map2_npcs = window.MapSystem.map2.npcs;
          let nico = map2_npcs.find(n => n.id === "nico_cinematic");
          if (!nico) {
            nico = { id: "nico_cinematic", sprite: "nico", x: 7, y: 15, name: "Estudiante Nico", dialogue: "nico_party_talk", isWalkingCinematic: true };
            map2_npcs.push(nico);
          }
          let gian = map2_npcs.find(n => n.id === "gian_cinematic");
          if (!gian) {
            gian = { id: "gian_cinematic", sprite: "gian", x: 9, y: 15, name: "Editor Gian", dialogue: "gian_party_talk", isWalkingCinematic: true };
            map2_npcs.push(gian);
          }

          // Animate them walking up!
          let cinematicInterval = setInterval(() => {
            let moving = false;
            // Target is Y=11
            if (nico && nico.y > 11) { nico.y -= 0.15; moving = true; }
            if (gian && gian.y > 11) { gian.y -= 0.15; moving = true; }
            
            if (!moving) {
               clearInterval(cinematicInterval);
               // Snap to integer to be safe
               if (nico) { nico.y = Math.round(nico.y); nico.isWalkingCinematic = false; }
               if (gian) { gian.y = Math.round(gian.y); gian.isWalkingCinematic = false; }
               DialogueEngine.start("paco_cinematic_departure");
            }
          }, 30);
        }
      }
    } else if (finishedId === "paco_cinematic_departure") {
      // Transition to Map 16 (Electro Party Map)!
      if (window.TransitionSystem) {
        // Play engine power shake effects
        if (window.CombatSystem && window.CombatSystem.triggerScreenShake) {
          window.CombatSystem.triggerScreenShake(7, 10);
        }
        try {
          playRetroBeep('crash'); // roaring motor backfire noise
        } catch(e){}
        
        setTimeout(() => {
          window.TransitionSystem.trigger(16, 5, 8, () => {
            if (window.showNotification) {
              window.showNotification("🎵 ¡CARAVANA EXITOSA! Fiesta Electro en Zebra Club 🔥🔊");
            }
          });
        }, 1200);
      }
    } else if (finishedId === "policia_raid") {
      // Panicking after the cops arrive
      if (window.CombatSystem && window.CombatSystem.triggerScreenShake) {
        window.CombatSystem.triggerScreenShake(8, 12);
      }
      if (window.AudioEngine) {
        window.AudioEngine.play('crash');
      }
      
      // Alinearlos contra la pared
      if (window.MapSystem && window.MapSystem.map16) {
        window.MapSystem.map16.npcs.forEach((n, idx) => {
           if (n.id !== "policia") {
             n.x = (idx % 2 === 0) ? 2 : 7;
             n.y = 2 + (idx % 6);
           } else {
             n.dialogue = "policia_battle_trigger";
           }
        });
      }
    } else if (finishedId === "ian_race_accept" || finishedId === "ian_challenge_reminder") {
      const cost = 15;
      if (window.QuestSystem && window.QuestSystem.ortizasCollected < cost) {
        if (window.showNotification) {
          window.showNotification(`❌ ¡No tenés las ${cost} Ortizas de inscripción para correr!`);
        }
        return;
      }
      if (window.QuestSystem) {
        window.QuestSystem.spendOrtizas(cost);
        if (window.showNotification) {
          window.showNotification(`🏁 ¡Pagaste ${cost} Ortizas de riesgo para correr contra Ian!`);
        }
      }
      window.isIanRaceActive = true;
      if (window.toggleRamiPhone) {
        window.toggleRamiPhone(true);
      }
    } else if (finishedId === "paco_after_fight_win") {
      window.pacoHasEscaped = false;
      window.isPacoBeaten = true;
      window.hasCellphone = true;
      window.whatsappMessages = [];
      if (window.QuestSystem && !window._pacoFirstWinPaid) {
        window._pacoFirstWinPaid = true;
        window.QuestSystem.addOrtizas(40, false);
        if (window.showNotification) window.showNotification("📱 ¡Recuperaste tu CELULAR y ganaste 40 Ortizas! 👊💸");
      }
      if (window.MapSystem && window.MapSystem.map2) {
        window.MapSystem.map2.npcs = window.MapSystem.map2.npcs.filter(n => n.id !== "paco" && n.id !== "paco_moto");
        window.MapSystem.map2.npcs.push({ id: "paco_moto", sprite: "paco_moto", x: 8, y: 11, dialogue: "paco_moto", name: "Paco Bichordo" });
      }
    } else if (finishedId === "paco_after_fight_loss") {
      window.pacoHasEscaped = false;
      if (window.MapSystem && window.MapSystem.map2) {
        window.MapSystem.map2.npcs = window.MapSystem.map2.npcs.filter(n => n.id !== "paco" && n.id !== "paco_moto");
        window.MapSystem.map2.npcs.push({ id: "paco_moto", sprite: "paco_moto", x: 8, y: 11, dialogue: "paco_moto", name: "Paco Bichordo" });
      }
    } else if (finishedId === "dany_car_from_ian") {
      const cost = window.hasIanBeaten ? 0 : 30;
      if (cost > 0 && (!window.QuestSystem || window.QuestSystem.ortizasCollected < cost)) {
        if (window.showNotification) window.showNotification("❌ Te faltan 30 Ortizas para el seguro del Uno Turbo de Ian.");
      } else {
        if (cost > 0 && window.QuestSystem) window.QuestSystem.spendOrtizas(cost);
        window.danyCarQuestState = 2;
        window.danyCarModel = "el Fiat Uno Turbo de Ian";
        if (window.AudioEngine) window.AudioEngine.play("coin");
        if (window.showNotification) window.showNotification("🚗🔑 ¡Conseguiste el Fiat Uno Turbo! Volvé con Dany en Firenze para salir a Córdoba.");
      }
    } else if (finishedId === "dany_car_from_paco") {
      const cost = window.isPacoBeaten ? 0 : 25;
      if (cost > 0 && (!window.QuestSystem || window.QuestSystem.ortizasCollected < cost)) {
        if (window.showNotification) window.showNotification("❌ Te faltan 25 Ortizas para alquilarle el Gol a Paco.");
      } else {
        if (cost > 0 && window.QuestSystem) window.QuestSystem.spendOrtizas(cost);
        window.danyCarQuestState = 2;
        window.danyCarModel = "el Gol Power planchado de Paco";
        if (window.AudioEngine) window.AudioEngine.play("coin");
        if (window.showNotification) window.showNotification("🚗🔑 ¡Conseguiste el Gol Power! Volvé con Dany en Firenze para arrancar a Córdoba.");
      }
    } else if (finishedId === "favor_gian_deliver") {
      if (window.hasSpeedForGian && window.npcFavors && window.npcFavors.favor_gian_speed === "accepted") {
        window.hasSpeedForGian = false;
        window.npcFavors.favor_gian_speed = "completed";
        if (window.QuestSystem) window.QuestSystem.addOrtizas(30, false);
        if (window.AudioEngine) window.AudioEngine.play("coin");
        if (window.showNotification) window.showNotification("⚡ ¡Favor de Gian completado! +30 Ortizas 💸");
      }
    } else if (finishedId === "favor_nico_deliver") {
      const kills = Math.max((window.CombatSystem && window.CombatSystem.tutorialZombiesKilled) || 0, window.nicoPlazaKillsProgress || 0);
      if (kills >= 3 && window.npcFavors && window.npcFavors.favor_nico_plaza === "accepted") {
        window.npcFavors.favor_nico_plaza = "completed";
        if (window.QuestSystem) window.QuestSystem.addOrtizas(35, false);
        if (window.AudioEngine) window.AudioEngine.play("coin");
        if (window.showNotification) window.showNotification("💻 ¡Favor de Nico completado! +35 Ortizas 💸");
      }
    } else if (finishedId === "favor_paco_deliver") {
      if (window.hasMilanesaForPaco && window.npcFavors && window.npcFavors.favor_paco_milanese === "accepted") {
        window.hasMilanesaForPaco = false;
        window.npcFavors.favor_paco_milanese = "completed";
        if (window.QuestSystem) window.QuestSystem.addOrtizas(30, false);
        if (window.AudioEngine) window.AudioEngine.play("coin");
        if (window.showNotification) window.showNotification("🥪 ¡Favor de Paco completado! +30 Ortizas 💸");
      }
    } else if (finishedId === "nico_pid_challenge_start") {
      if (window.BossSystem) {
        window.BossSystem.start("nico");
      }
    } else if (finishedId === "nico_pid_success") {
      window.nicoMissionCompleted = true;
      window.isNicoBeaten = true;
      if (window.QuestSystem && !window._nicoPidRewardPaid) {
        window._nicoPidRewardPaid = true;
        window.QuestSystem.addOrtizas(60, false);
        if (window.showNotification) window.showNotification("¡Ganaste 60 Ortizas como calibrador premium! 🛠️💸");
      }
      if (window.ExpansionSystem && window.ExpansionSystem.checkElonArrival) {
        setTimeout(() => window.ExpansionSystem.checkElonArrival(13), 450);
      }
    } else if (finishedId === "emmy_battle_start") {
      if (window.QuestSystem && window.QuestSystem.ortizasCollected >= 10) {
          window.QuestSystem.spendOrtizas(10);
          if (window.BossSystem) window.BossSystem.start("emmy_1");
      } else {
          if (window.showNotification) window.showNotification("¡Necesitás 10 Ortizas para apostar a los penales!");
      }
    } else if (finishedId === "emmy_battle_start_2") {
      if (window.QuestSystem && window.QuestSystem.ortizasCollected >= 20) {
          window.QuestSystem.spendOrtizas(20);
          if (window.BossSystem) window.BossSystem.start("emmy_2");
      } else {
          if (window.showNotification) window.showNotification("¡Necesitás 20 Ortizas para la práctica de pases!");
      }
    } else if (finishedId === "emmy_battle_start_3" || finishedId === "emmy_battle_start_3_tourney") {
      if (window.BossSystem) window.BossSystem.start("emmy_3");
    } else if (finishedId === "emmy_after_duel_win") {
      if (window.QuestSystem) {
        const winsToday = window._emmyTrainingWinsToday || 0;
        if (winsToday < 2) {
          window._emmyTrainingWinsToday = winsToday + 1;
          let earned = Math.min(35, (window.currentEmmyGoals || 0) * 5);
          if (earned <= 0) earned = 15;
          window.QuestSystem.addOrtizas(earned, false);
          if (window.showNotification) window.showNotification(`¡Ganaste ${earned} Ortizas de premio! ⚽🏆 (${window._emmyTrainingWinsToday}/2 hoy)`);
        } else {
          if (window.showNotification) window.showNotification("⚽ ¡Buen entrenamiento! Emmy ya cerró la caja de apuestas por hoy.");
        }
      }
    } else if (finishedId === "emmy_after_duel_loss") {
      if (window.QuestSystem) {
        window.QuestSystem.spendOrtizas(15);
        if (window.showNotification) window.showNotification("¡Emmy te cobró la cuota de la campera! Perdiste 15 Ortizas.");
      }
    } else if (finishedId === "intro_levantarse" || finishedId === "intro_cama") {
      window.isRamiSleeping = false;
      if (window.showNotification) {
        window.showNotification("¡Rami se levantó con furia carlospacense! ☀️");
      }
    } else if (finishedId === "dany_start_quest_accepted") {
      if (window.QuestSystem) {
        window.QuestSystem.danyQuestState = 1;
        if (window.showNotification) window.showNotification("¡Dany te pidió buscar su libro de física en casa de Gian! 📖");
      }
    } else if (finishedId === "gian_dany_book") {
      if (window.QuestSystem) {
        window.QuestSystem.danyQuestState = 2;
        if (window.showNotification) window.showNotification("¡Gian te dio el Libro Rojo! Lleváselo a Dany. 🔴");
      }
    } else if (finishedId === "dany_quest_done") {
      if (window.QuestSystem) {
        window.QuestSystem.danyQuestState = 3;
        window.QuestSystem.addOrtizas(60, false);
        window.danyNextNightDay = (window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1) + 1;
        if (!window.QuestSystem.charmedGirls.includes("chica_dany")) {
          window.QuestSystem.charmedGirls.push("chica_dany");
        }
        if (window.showNotification) window.showNotification("¡Dejaste a Dany re enamorada (+60 Ortizas)! 💖✨");
      }
    } else if (finishedId === "dany_striper_game_start") {
      if (window.BossSystem) {
        window.BossSystem.start("dany_striper");
      }
    } else if (finishedId === "dany_after_photoshoot_win") {
      if (window.QuestSystem) {
        window.QuestSystem.danyQuestState = 4;
      }
      if (!window.danyPhotoshootDay) {
        window.danyPhotoshootDay = window.TimeAndSpawnSystem ? window.TimeAndSpawnSystem.currentDay : 1;
      }
    } else if (finishedId === "nico_hack_success") {
      if (window.QuestSystem && !window.nicoHackGaveOrtizas) {
        window.QuestSystem.addOrtizas(30, false);
        window.nicoHackGaveOrtizas = true;
        if (window.showNotification) window.showNotification("¡Hacker Nico te regaló 30 Ortizas! 💻💸");
      }
    } else if (finishedId === "gian_tiktok") {
      if (window.QuestSystem && !window.gianTikTokGaveOrtizas) {
        window.QuestSystem.addOrtizas(30, false);
        window.gianTikTokGaveOrtizas = true;
        if (window.showNotification) window.showNotification("¡Gian te dio 30 Ortizas de regalías de TikTok! 🎬💸");
      }
    } else if (finishedId === "mama_gian_shop_trigger") {
      if (window.FirenzeShop) {
        window.FirenzeShop.open();
      }
    } else if (finishedId === "gian_eigenflow_challenge_start") {
      if (window.BossSystem) {
        window.BossSystem.start("gian");
      }
    } else if (finishedId === "gian_eigenflow_success") {
      window.gianMissionCompleted = true;
      window.isGianBeaten = true;
      if (window.showNotification) {
        window.showNotification("¡Reto de Gian completado con éxito! 🏆");
      }
      if (window.ExpansionSystem && window.ExpansionSystem.checkElonArrival) {
        setTimeout(() => window.ExpansionSystem.checkElonArrival(14), 450);
      }
    } else if (finishedId === "abuela_cura") {
      if (window.CombatSystem) {
        window.CombatSystem.hp = window.CombatSystem.maxHp || 100;
        if (window.CombatSystem.updateHpBar) window.CombatSystem.updateHpBar();
      }
      if (window.AudioEngine && window.AudioEngine.play) {
        window.AudioEngine.play("sifon");
      }
      if (window.showNotification) {
        window.showNotification("🍵 ¡El té de peperina de la Nona te curó toda la vida!");
      }
    }

    // Handle girl charming / flirting success rewards
    const successBranches = [
      "mili_success", "mili_papas", 
      "sol_success", "sol_abuela_drag", 
      "jenny_success", "jenny_papas", 
      "sofia_success", "sofia_papas",
      "micaela_success", "micaela_funny",
      "camila_success", "camila_gamer"
    ];
    if (successBranches.includes(finishedId)) {
      if (window.QuestSystem) {
        let girlId = "";
        if (finishedId.startsWith("mili_")) girlId = "chica_mili";
        else if (finishedId.startsWith("sol_")) girlId = "chica_sol";
        else if (finishedId.startsWith("jenny_")) girlId = "chica_jenny";
        else if (finishedId.startsWith("sofia_")) girlId = "chica_sofia";
        else if (finishedId.startsWith("micaela_")) girlId = "chica_micaela";
        else if (finishedId.startsWith("camila_")) girlId = "chica_camila";

        if (girlId && !window.QuestSystem.charmedGirls.includes(girlId)) {
          window.QuestSystem.charmedGirls.push(girlId);
          const reward = Math.floor(Math.random() * 4) + 3; // range: [3, 6]
          window.QuestSystem.addOrtizas(reward, true);
          if (window.showNotification) {
            window.showNotification(`¡Ganaste ${reward} Ortizas! 💰`);
          }
        }
      }
    }

    // Handle girl rejection / fail penalties
    const failBranches = ["sol_fail", "jenny_fail", "sofia_fail", "micaela_fail", "camila_fail", "mili_chamuyo", "mili_fail_dos"];
    if (failBranches.includes(finishedId)) {
      if (window.QuestSystem && window.QuestSystem.ortizasCollected > 0) {
        const penalty = Math.floor(Math.random() * 8) + 8; // Loss of 8 to 15 Ortizas
        window.QuestSystem.spendOrtizas(penalty);
        if (window.showNotification) {
          window.showNotification(`¡Perdiste ${penalty} Ortizas por el rechazo! 💔`, "error");
        }
      }
    }

    // Handle unlock combat when finishing any branch from Fili (El Capi)
    if (finishedId === "capi_success" || finishedId === "capi_funny" || finishedId === "capi_fail") {
      if (window.CombatSystem) {
        window.CombatSystem.unlockCombat();
      }
    }

    if (finishedId === "nacho_battle_start") {
      if (window.startNachoBattle) window.startNachoBattle();
    }

    if (window.syncGameHUD) {
      window.syncGameHUD();
    }

    if (this.onCloseCallback) {
      this.onCloseCallback();
    }
  }
};

window.DialogueEngine = DialogueEngine;
