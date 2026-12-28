// Base verificada de KJUS (kjus.com) + Tiendas Beaver Creek & Vail + Playbook de Ventas en Inglés
window.BC_HUB_DATA = {
  stores: {
    beaverCreek: {
      id: "bc",
      name: "KJUS Beaver Creek (Flagship)",
      shortName: "Beaver Creek",
      address: "46 Avondale Ln #115, Beaver Creek, CO 81620",
      phone: "+19709493378",
      phoneDisplay: "(970) 949-3378",
      hours: "Lun–Dom · 10:00 AM – 6:00 PM (Cierre ~7:00 PM)"
    },
    vail: {
      id: "vail",
      name: "KJUS Vail (Lionshead)",
      shortName: "Vail · Lionshead",
      address: "610 W Lionshead Cir, Suite B, Vail, CO 81657",
      phone: "+19704767633",
      phoneDisplay: "(970) 476-7633",
      hours: "Lun–Dom · 10:00 AM – 6:00 PM"
    }
  },

  sizes: {
    men: [
      { eu: "46", us: "XS", chestIn: "35–36\"", waistIn: "29–30\"" },
      { eu: "48", us: "S",  chestIn: "37–38\"", waistIn: "31–32\"" },
      { eu: "50", us: "M",  chestIn: "39–40\"", waistIn: "33–34\"" },
      { eu: "52", us: "L",  chestIn: "41–42\"", waistIn: "35–36\"" },
      { eu: "54", us: "XL", chestIn: "43–44\"", waistIn: "37–39\"" },
      { eu: "56", us: "XXL", chestIn: "45–47\"", waistIn: "40–42\"" },
      { eu: "58", us: "3XL", chestIn: "48–49\"", waistIn: "43–44\"" }
    ],
    women: [
      { eu: "34", us: "XS (2)",  chestIn: "31–32\"", waistIn: "24–25\"" },
      { eu: "36", us: "S (4–6)", chestIn: "33–34\"", waistIn: "26–27\"" },
      { eu: "38", us: "M (8)",   chestIn: "35–36\"", waistIn: "28–29\"" },
      { eu: "40", us: "L (10)",  chestIn: "37–38\"", waistIn: "30–31\"" },
      { eu: "42", us: "XL (12)", chestIn: "39–41\"", waistIn: "32–34\"" },
      { eu: "44", us: "XXL (14)",chestIn: "42–43\"", waistIn: "35–36\"" }
    ]
  },

  products: [
    // === LAS 5 CAMPERAS CLAVE DE HOMBRE QUE MENCIONASTE ===
    {
      id: "m-formula",
      name: "Men's Formula Jacket",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1099,
      warmth: 3,
      warmthLabel: "Media-Alta · Todo terreno",
      waterproof: "20K / 20K",
      fit: "Regular / Athletic",
      insulation: "KJUS Fast Thermo Core™ (sintético elástico)",
      liningTech: "Graphene 4-way stretch + AC-Vent™ en antebrazos",
      shellTech: "Dermizax® EV 3D 4-Way Stretch",
      keyDiffEs: "El ícono clásico de KJUS ($1,099). Más accesible que Capture/HexAir/Frozen Smoke, 100% elástica en las 4 direcciones (incluso el relleno y el forro) y con Graphene para repartir el calor parejo.",
      guestProfileEs: "Esquiador de pista que busca comodidad total, cero rigidez y una campera versátil para toda la temporada.",
      pitchEn: "The Formula is our signature icon—every single layer, from the waterproof outer shell to the insulation and Graphene lining, stretches in four directions so you feel zero restriction carving. Plus, our AC-Vent zips on the forearms let you dump excess heat in seconds."
    },
    {
      id: "m-hexair-edge",
      name: "Men's HexAir Edge Jacket",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1499,
      warmth: 3,
      warmthLabel: "Media Activa · Máxima respiración",
      waterproof: "20K / 30K+",
      fit: "Athletic",
      insulation: "Polartec® Alpha® + VaporTemp™",
      liningTech: "Graphene termorregulador + paneles HexAir resistentes a abrasión",
      shellTech: "4-Way Stretch ultraliviano con refuerzos HexAir",
      keyDiffEs: "Pensada para el que transpira o esquía fuerte ($1,499). Usa Polartec Alpha + VaporTemp: abriga en la aerosilla pero respira muchísimo más que la pluma cuando esquía moguls o bowls.",
      guestProfileEs: "Esquiador activo/deportivo que odia transpirar o sentirse pesado, y quiere durabilidad extra en hombros/brazos.",
      pitchEn: "If you ski hard and hate overheating on afternoon runs, the HexAir Edge is built for active breathability. It pairs Polartec Alpha and VaporTemp with Graphene so it keeps you warm on the chairlift, yet breathes immediately when your heart rate goes up."
    },
    {
      id: "m-capture",
      name: "Men's Capture Jacket",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1599,
      warmth: 4,
      warmthLabel: "Alta · Pluma + Stretch",
      waterproof: "20K / 20K",
      fit: "Regular",
      insulation: "700-Fill Recycled Duck Down (80/20) + padding sintético mapeado",
      liningTech: "Forro de Graphene + bolsillo térmico de Graphene para cuidar batería del iPhone",
      shellTech: "4-Way Stretch Carbon Capture Fabric (hecha capturando CO₂ del aire)",
      keyDiffEs: "La campera de PLUMA con 4-way stretch real ($1,599). Más abrigada que Formula y HexAir gracias a las cámaras de pluma 700-fill, con tela exterior creada a partir de carbono capturado.",
      guestProfileEs: "Guest friolento (ej. viene de Florida, Texas o México) que quiere el abrigo real de la pluma sin parecer rígido.",
      pitchEn: "The Capture gives you true 700-fill down warmth for freezing chairlift rides, without giving up our four-way stretch mobility. It's lined with Graphene—even inside the phone pocket so the cold doesn't kill your battery—and the shell fabric is actually made from captured carbon."
    },
    {
      id: "m-frozen-smoke",
      name: "Men's Frozen Smoke Jacket",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1699,
      warmth: 5,
      warmthLabel: "Máxima sin volumen · Orange Label",
      waterproof: "20K / 20K+",
      fit: "Regular / Ergonomic",
      insulation: "Silica Aerogel Insulation & Membrane ('Frozen Smoke')",
      liningTech: "RidgeLogic Graphene + Sunfibre™ Wearable Active Lighting integrada",
      shellTech: "Orange Label Technical 4-Way Stretch",
      keyDiffEs: "Tope tecnológico Orange Label ($1,699). Usa Aerogel de sílice (desarrollado para trajes espaciales, el sólido más liviano y aislante del mundo, apodado 'humo congelado') + luz activa Sunfibre para visibilidad.",
      guestProfileEs: "Amante de la innovación/tecnología que quiere el máximo aislamiento contra viento helado con cero bulto y exclusividad.",
      pitchEn: "This is from our pinnacle Orange Label collection—it's insulated with Silica Aerogel, nicknamed 'frozen smoke,' originally engineered for spacecraft to trap heat with virtually zero weight or bulk. It even integrates Sunfibre active lighting for low-visibility snow days."
    },
    {
      id: "m-verbier-luxe",
      name: "Men's Verbier Luxe Jacket",
      aliasNote: "Sonaba como «Bear Bear» (Verbier)",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1999,
      warmth: 5,
      warmthLabel: "Ultra-Luxury · Pluma 750 + Loro Piana",
      waterproof: "20K / 30K",
      fit: "Tailored Regular",
      insulation: "750-Fill Goose Down + 40g 3DeFX+™ en zonas de flexión",
      liningTech: "Mineral Circulation (estimula circulación) + Graphene + puños Moisture Renewal",
      shellTech: "Lana Merino italiana Loro Piana® twill con 4-Way Stretch impermeable",
      keyDiffEs: "La joya de lujo sartorial ($1,999). Exterior de lana italiana Loro Piana pero 100% técnica para esquiar (20K/30K), pluma de ganso 750-fill y forro mineral de recuperación muscular.",
      guestProfileEs: "Huésped VIP (Park Hyatt / Ritz Bachelor Gulch) que busca estética Loro Piana / Brunello Cucinelli con rendimiento real de nieve.",
      pitchEn: "The Verbier Luxe bridges fine Italian tailoring and alpine engineering—the outer shell is crafted with Loro Piana merino wool blend, yet fully waterproof at 20K/30K with 4-way stretch. Inside, you get 750-fill goose down and a mineral-infused lining that supports circulation."
    },

    // === OTRAS CAMPERAS & SHELLS HOMBRE ===
    {
      id: "m-cirque",
      name: "Men's Cirque Jacket",
      category: "men-ski",
      spotlight5: false,
      priceUsd: 1299,
      warmth: 4,
      warmthLabel: "Media-Alta · Clima reactivo",
      waterproof: "20K / 20K",
      fit: "Athletic",
      insulation: "Thermo-retention sintético + Reactive Climate Control",
      liningTech: "Mineral Circulation cuffs + AC-Vent™",
      shellTech: "Dermizax® 4-Way Stretch",
      keyDiffEs: "Escalonada justo arriba de Formula ($1,299): suma control climático reactivo y puños Mineral Circulation para días largos de montaña.",
      guestProfileEs: "Esquiador que quiere un escalón más técnico y cálido que la Formula sin irse a pluma.",
      pitchEn: "Sitting right above our Formula, the Cirque adds Reactive Climate Control and mineral-infused cuffs, balancing all-day warmth with instant forearm ventilation."
    },
    {
      id: "m-lasse-airflow",
      name: "Men's Lasse Airflow Jacket",
      category: "men-ski",
      spotlight5: false,
      priceUsd: 1399,
      warmth: 3,
      warmthLabel: "Media · Máximo flujo de aire",
      waterproof: "20K / 25K",
      fit: "Athletic",
      insulation: "Stretch sintético perforado de flujo activo",
      liningTech: "Canales internos de ventilación 3D mesh + Graphene",
      shellTech: "4-Way Stretch de alta permeabilidad al vapor",
      keyDiffEs: "Lleva el nombre del fundador Lasse Kjus (16 medallas olímpicas/mundiales). Diseñada para regular humedad en días intensos o primavera en Colorado.",
      guestProfileEs: "Esquiador experto que valora la herencia olímpica de Lasse Kjus y esquía rápido todo el día.",
      pitchEn: "Named after our founder, 16-time Olympic and World medalist Lasse Kjus, this jacket focuses on active airflow—engineered so moisture escapes before you ever feel damp on the lift."
    },
    {
      id: "m-lucas-frx",
      name: "Men's Lucas FRX Shell Jacket",
      category: "men-ski",
      spotlight5: false,
      priceUsd: 999,
      warmth: 1,
      warmthLabel: "Shell 3 Capas (sin relleno · para layering)",
      waterproof: "20K / 30K",
      fit: "Relaxed Freeride",
      insulation: "Shell pura 3L (se usa con midlayer debajo)",
      liningTech: "Costuras 100% termoselladas + ventilación amplia",
      shellTech: "3-Layer 4-Way Stretch Freeride Membrane",
      keyDiffEs: "No tiene relleno fijo: es una shell pura 3 capas elástica para usar con capas (midlayer/down) en powder days, Back Bowls de Vail o primavera.",
      guestProfileEs: "Esquiador freeride / bowls que prefiere vestirse por capas según haga -15°C o +5°C.",
      pitchEn: "If you prefer layering for powder days or Vail's Back Bowls, the Lucas FRX gives you a bombproof three-layer waterproof shell that still stretches like softshell."
    },

    // === MUJER SKI ===
    {
      id: "w-formula",
      name: "Women's Formula Jacket",
      category: "women-ski",
      spotlight5: false,
      priceUsd: 1099,
      warmth: 4,
      warmthLabel: "Media-Alta · Silueta estilizada",
      waterproof: "20K / 20K",
      fit: "Feminine Tailored Stretch",
      insulation: "KJUS Fast Thermo Core™ elástico",
      liningTech: "Graphene 4-Way Stretch (elimina puntos fríos) + AC-Vent™",
      shellTech: "Dermizax® EV 4-Way Stretch",
      keyDiffEs: "La #1 en ventas de mujer ($1,099). Abriga sin agregar volumen visual, corte súper favorecedor y elasticidad total en 4 direcciones con Graphene.",
      guestProfileEs: "Esquiadora que busca verse estilizada en pista con abrigo confiable y libertad total de movimiento.",
      pitchEn: "Our Women's Formula is famous for giving you real mountain warmth with a clean, tailored silhouette—never bulky—because the insulation and Graphene lining stretch right along with you."
    },
    {
      id: "w-arabella",
      name: "Women's Arabella Jacket",
      category: "women-ski",
      spotlight5: false,
      priceUsd: 1199,
      warmth: 4,
      warmthLabel: "Alta · Clima regulable sin peso",
      waterproof: "20K / 20K",
      fit: "Tailored",
      insulation: "Thermo-synthetic + aislamiento perforado ultraliviano",
      liningTech: "Reactive Climate Control + capucha desmontable compatible con casco",
      shellTech: "Premium 4-Way Stretch",
      keyDiffEs: "Un paso arriba de la Formula de mujer ($1,199): incorpora Reactive Climate Control y detalles de lujo refinados para cambios bruscos de clima en Beaver Creek.",
      guestProfileEs: "Esquiadora que pasa de mañanas heladas a mediodías soleados y quiere regulación térmica automática.",
      pitchEn: "The Arabella pairs a refined, flattering cut with Reactive Climate Control, so it keeps you cozy on cold morning lifts and adapts comfortably when the Colorado sun comes out."
    },

    // === PANTALONES & MIDLAYERS ===
    {
      id: "u-formula-pants",
      name: "Formula Ski Pants (Men's & Women's)",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 599,
      warmth: 3,
      warmthLabel: "Media ideal · El complemento #1",
      waterproof: "20K / 20K",
      fit: "Regular / Tailored (varios largos: Short, Regular, Long)",
      insulation: "KJUS Fast Thermo Core™ stretch",
      liningTech: "Forro suave 4-way stretch + cintura ajustable externa sin cinturón",
      shellTech: "Dermizax® EV + protección Schoeller® anticorte de cantos en tobillos",
      keyDiffEs: "El upsell más fácil de toda la tienda ($599). Viene en largos Short/Regular/Long, estira como un pantalón deportivo y tiene refuerzo contra cortes de esquí.",
      guestProfileEs: "Cualquier cliente llevando una campera — hacé que se los pruebe: cuando sienten las rodillas sin tironeo, se los llevan.",
      pitchEn: "Honestly, once people try the Formula Pants on, they never go back to stiff ski pants—they feel like athletic wear when you bend your knees, come in short, regular, and long lengths, and match every jacket color cleanly."
    },
    {
      id: "u-freelite-midlayer",
      name: "Freelite / Engineered Midlayer Half-Zip",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 249,
      warmth: 2,
      warmthLabel: "Capa media técnica · Sin costuras molestas",
      waterproof: "Breathable Wicking First/Mid Layer",
      fit: "Athletic",
      insulation: "Tejido técnico termorregulador de secado rápido",
      liningTech: "Antibacterial finish + zonas tejidas de ventilación",
      shellTech: "4-Way Ultra-Stretch Knit",
      keyDiffEs: "Si usan algodón debajo de una campera KJUS de $1,500, arruinan la respirabilidad. Este midlayer saca la humedad hacia afuera y estira a la par.",
      guestProfileEs: "Upsell perfecto en probador para completar el sistema técnico (y sirve también para après-ski o golf fresco).",
      pitchEn: "To get the full benefit of a breathable stretch jacket, you want a technical midlayer underneath rather than cotton—this moves moisture away instantly and transitions straight to lunch or après."
    },

    // === GOLF (CLAVE PARA CLIENTES DE TEXAS / FLORIDA / CALIFORNIA / ARIZONA) ===
    {
      id: "g-pro-3l",
      name: "Men's Pro 3L 3.0 Golf Rain Jacket",
      category: "golf",
      spotlight5: false,
      priceUsd: 579,
      warmth: 2,
      warmthLabel: "Impermeable 100% · Cero ruido en el swing",
      waterproof: "20K / 20K+",
      fit: "Golf Ergonomic Stretch",
      insulation: "3-Layer ultra-light stretch shell",
      liningTech: "Interior suave anti-adherencia sobre chomba/polo",
      shellTech: "Whisper-quiet 4-Way Stretch Membrane",
      keyDiffEs: "La mejor campera de lluvia del golf mundial ($579). A diferencia del Gore-Tex tradicional, NO hace ruido ('swish') ni frena los hombros en el backswing.",
      guestProfileEs: "Esquiador que juega al golf en su ciudad o viaja a Escocia/Bandon Dunes/Florida.",
      pitchEn: "Most rain jackets feel stiff and make that loud crinkle sound right in your backswing—KJUS brought our four-way ski stretch to golf, so the Pro 3L is completely silent, waterproof, and moves like a sweater."
    },
    {
      id: "g-dexter-25l",
      name: "Dexter II 2.5L Golf Half-Zip / Pants",
      category: "golf",
      spotlight5: false,
      priceUsd: 349,
      warmth: 1,
      warmthLabel: "Ultraliviana · Entra en el bolsillo de la bolsa",
      waterproof: "20K / 20K",
      fit: "Athletic",
      insulation: "2.5-Layer featherweight packable",
      liningTech: "Micro-textured dry-touch interior",
      shellTech: "Super-compact 4-Way Stretch DWR",
      keyDiffEs: "Súper liviana y compactable ($269–$379) para dejar fija todo el año en la bolsa de golf por si agarra lluvia o viento de golpe.",
      guestProfileEs: "Golfista que viaja mucho y quiere algo que no pese nada en la bolsa.",
      pitchEn: "The Dexter packs down small enough to live permanently in your golf bag, giving you full four-way stretch rain protection whenever a storm rolls in on the back nine."
    },
    {
      id: "g-retention-vest",
      name: "Retention Insulated Golf Vest / Jacket",
      category: "golf",
      spotlight5: false,
      priceUsd: 229,
      warmth: 2,
      warmthLabel: "Core cálido · Brazos libres",
      waterproof: "DWR Water-Repellent & Windproof Front",
      fit: "Regular",
      insulation: "Quilted lightweight stretch synthetic core",
      liningTech: "Paneles laterales hiper-elásticos respirables",
      shellTech: "Wind-resistant stretch micro-ripstop",
      keyDiffEs: "Pieza comodín de $189–$249: sirve como chaleco de golf en mañanas frescas, capa extra bajo la campera de ski o para viajar en avión.",
      guestProfileEs: "Compra impulsiva / regalo ideal o cliente que vive en clima templado (Dallas, Atlanta, California, Scottsdale).",
      pitchEn: "This is one of our most versatile pieces—guys wear it for chilly morning tee times back home, on flights, or even layered under a ski jacket on bitter January days."
    }
  ],

  techDictionary: [
    {
      id: "aerogel",
      name: "Silica Aerogel («Frozen Smoke»)",
      usedIn: "Frozen Smoke Jacket",
      plainEn: "Originally developed for NASA spacecraft, Aerogel is 95%+ air trapped in silica nanopores—making it the lightest solid insulator on Earth. You get extreme cold protection with almost zero thickness.",
      tipEs: "Deciles «NASA spacecraft insulation, 95% air» y hacé que sientan lo liviana que es en la mano."
    },
    {
      id: "graphene",
      name: "Graphene Heat Conduction",
      usedIn: "Formula, Capture, HexAir Edge, Frozen Smoke, Verbier",
      plainEn: "Graphene is one of the strongest, most thermally conductive materials known. Instead of trapping sweat in one hot spot, it absorbs warmth from your core and spreads it evenly across cold zones—and even keeps your phone battery alive in the Graphene pocket.",
      tipEs: "El detalle del bolsillo de Graphene que evita que se apague el iPhone en el frío vende muchísimo."
    },
    {
      id: "4way",
      name: "True All-Layer 4-Way Stretch",
      usedIn: "Toda la línea Ski & Golf KJUS",
      plainEn: "Many brands put stretch only in the outer fabric, then sew stiff insulation inside. KJUS engineers four-way stretch through the outer shell, membrane, insulation, AND lining—so nothing pulls when you reach or carve.",
      tipEs: "Pediles que crucen los brazos hacia adelante con la campera puesta («hug yourself test»): ahí sienten la diferencia."
    },
    {
      id: "loropiana",
      name: "Loro Piana® Technical Storm Wool",
      usedIn: "Verbier Luxe Jacket",
      plainEn: "Authentic Italian Loro Piana merino wool twill laminated with a 20K/30K technical stretch membrane—you get quiet European luxury aesthetics that still handle a Colorado blizzard.",
      tipEs: "Ideal para huéspedes del Park Hyatt o Ritz que buscan lujo silencioso sin logos gigantes."
    },
    {
      id: "acvent",
      name: "KJUS AC-Vent™ Forearm System",
      usedIn: "Formula, Cirque, Verbier",
      plainEn: "Instead of awkward armpit zippers that snag, our forearm vents sit right across your wrist pulse points—unzip them on a sunny afternoon and cool your blood flow down in seconds, even wearing a backpack.",
      tipEs: "Abrí el cierre del antebrazo frente al guest: es súper visual y práctico."
    },
    {
      id: "polartec-vaportemp",
      name: "Polartec® Alpha® + VaporTemp™",
      usedIn: "HexAir Edge Jacket",
      plainEn: "Developed originally for special forces who alternate between high movement and standing still—it releases excess vapor continuously so you don't get that clammy chill on the next chairlift.",
      tipEs: "Clave para quien dice «I always sweat when I ski»."
    }
  ],

  salesPlaybook: [
    // 1. OPENERS
    {
      id: "op-1",
      stage: "openers",
      stageLabel: "1. Saludo inicial (0–15s)",
      situationEs: "Entran mirando tranquilos a la mañana (evitá el típico «Can I help you?» que genera «Just looking»)",
      scriptEn: "Good morning! Welcome in—did you guys already get some runs in today, or easing into the morning?",
      followUpEn: "How's the snow holding up out there today?",
      whyEs: "En Beaver Creek es charla de montaña, no de vendedor. El 90% sonríe y te cuenta si esquió o recién desayunó."
    },
    {
      id: "op-2",
      stage: "openers",
      stageLabel: "1. Saludo inicial (0–15s)",
      situationEs: "Entran del frío intenso sacudiéndose la nieve o con café en mano",
      scriptEn: "Hey, welcome in—come warm up! It's brisk out there in the village today. Make yourselves at home.",
      followUpEn: "Are you guys staying right here in Beaver Creek Village this week?",
      whyEs: "Hospitalidad estilo hotel 5 estrellas (igual que Park Hyatt): primero los hacés sentir en casa, cero presión."
    },
    {
      id: "op-3",
      stage: "openers",
      stageLabel: "1. Saludo inicial (0–15s)",
      situationEs: "El guest está tocando una campera específica (ej. Formula, Capture o Verbier)",
      scriptEn: "You picked a great piece to touch—the stretch on that fabric always surprises people the first time they feel it.",
      followUpEn: "Are you familiar with KJUS already, or first time checking out the brand?",
      whyEs: "Validás su buen gusto y abrís la puerta más importante: saber si ya conoce KJUS o si le contás la historia de Lasse Kjus."
    },
    {
      id: "op-4",
      stage: "openers",
      stageLabel: "1. Saludo inicial (0–15s)",
      situationEs: "Te dicen automáticamente «We're just browsing / just looking»",
      scriptEn: "Of course, take your time and enjoy! Everything is organized with Ski up front and our Golf collection right over there—I'm Liam if you get curious about any of the fabrics.",
      followUpEn: "(Dejales 60–90 segundos reales de espacio y después comentá algo liviano sobre el clima o una textura).",
      whyEs: "Les sacás la guardia al instante, sembrás la semilla de que también hay Golf, y les das tu nombre."
    },

    // 2. CONNECTION & DISCOVERY
    {
      id: "co-1",
      stage: "connection",
      stageLabel: "2. Conectar (Clima & Origen)",
      situationEs: "Averiguar de dónde vienen (frío vs calor) para saber qué abrigo necesitan y si juegan golf",
      scriptEn: "Where are you guys visiting us from this week?",
      followUpEn: "Oh awesome! Moving from warm weather up to 9,000 feet definitely hits different—do you usually run pretty cold on the chairlift, or do you warm up fast once you're skiing?",
      whyEs: "Pregunta de oro: si vienen de Florida/Texas/México/California → suelen sufrir frío en aerosilla (Capture/Frozen Smoke/Verbier) Y juegan golf todo el año."
    },
    {
      id: "co-2",
      stage: "connection",
      stageLabel: "2. Conectar (Clima & Origen)",
      situationEs: "Conectar terreno de esquí en Beaver Creek / Vail para elegir modelo técnico",
      scriptEn: "What kind of terrain have you been enjoying most—cruising groomers over on McCoy Park and Larkspur, or heading into steeper bowls and trees?",
      followUpEn: "What are you skiing in right now—is your current jacket keeping up, or feeling a bit bulky or stiff?",
      whyEs: "Mencionar lugares reales de Beaver Creek (McCoy Park, Larkspur, Birds of Prey) te posiciona como un local de confianza al instante."
    },
    {
      id: "co-3",
      stage: "connection",
      stageLabel: "2. Conectar (Clima & Origen)",
      situationEs: "Detectar si juega al Golf (puente natural para duplicar ticket)",
      scriptEn: "Back home when you're off the mountain, are you a golfer as well? A lot of our guests originally discover KJUS through golf—or vice versa.",
      followUpEn: "Do you get to play year-round back home, or mostly spring through fall?",
      whyEs: "KJUS es top 1 en rainwear y chalecos de golf en country clubs de EE.UU.; muchos papás compran ski + un chaleco/campera de golf."
    },

    // 3. PIVOT TO TRY-ON
    {
      id: "pv-1",
      stage: "pivot",
      stageLabel: "3. Pasar a probarse (El Pivot)",
      situationEs: "Sacar la campera de la percha y lograr que se la ponga (el 70% de la venta pasa al probársela)",
      scriptEn: "Honestly, KJUS looks clean on the hanger, but you only understand why people love it once it's on your shoulders. Slip this size 52 on for ten seconds—just feel how light and unrestricted the arms are.",
      followUpEn: "Cross your arms forward like you're planting your poles—notice how there's zero pull across your upper back?",
      whyEs: "Decir «for ten seconds» baja toda resistencia: no siente compromiso de compra, y cuando siente el 4-way stretch ya no quiere su campera vieja."
    },
    {
      id: "pv-2",
      stage: "pivot",
      stageLabel: "3. Pasar a probarse (El Pivot)",
      situationEs: "Cuando duda entre dos modelos (ej. Formula vs Capture o Frozen Smoke)",
      scriptEn: "Let's put them head-to-head on you—try the Formula on first for that classic athletic feel, and then slip into the Capture so you can feel the 700-fill down loft side by side. Your body will tell you right away which one feels right.",
      followUpEn: "Which one feels better through the shoulders and chest?",
      whyEs: "En vez de elegir sí o no, pasa a elegir cuál de las dos le gusta más («A vs B choice»)."
    },

    // 4. EXPLAINING VALUE & DIFFERENCES
    {
      id: "va-1",
      stage: "value",
      stageLabel: "4. Diferenciar modelos rápido",
      situationEs: "Te preguntan: «What's the difference between all these men's jackets?»",
      scriptEn: "Think of it along warmth and feel: the Formula ($1,099) is our versatile all-mountain icon with full 4-way stretch. If you run hot and ski hard, HexAir Edge ($1,499) breathes the most. If you want extra warmth, Capture ($1,599) adds 700-fill down, Frozen Smoke ($1,699) uses spacecraft Aerogel for max warmth with zero bulk, and Verbier ($1,999) tops the line with Italian Loro Piana wool.",
      followUpEn: "Do you tend to get chilly sitting on windy chairlifts, or do you overheat when you ski?",
      whyEs: "En 18 segundos ordenaste toda la pared de hombre de $1,099 a $1,999 con claridad suiza."
    },
    {
      id: "va-2",
      stage: "value",
      stageLabel: "4. Diferenciar modelos rápido",
      situationEs: "Guest nunca escuchó de KJUS y quiere saber por qué es tan prestigiosa",
      scriptEn: "KJUS was founded in Switzerland by Olympic ski champion Lasse Kjus because traditional ski gear felt like wearing cardboard. We pioneered full four-way stretch across every layer, plus Graphene and Aerogel temperature control—so it moves like athletic wear while keeping you warm in harsh alpine weather.",
      followUpEn: "Have you ever worn a ski jacket that stretches inside as well as outside?",
      whyEs: "Historia corta, suiza + campeón olímpico + beneficio físico inmediato."
    },

    // 5. CROSS-SELL & OUTFIT BUILDING
    {
      id: "up-1",
      stage: "upsell",
      stageLabel: "5. Sumar Pantalón / Midlayer / Golf",
      situationEs: "Ya le gustó una campera → sumar Formula Pants ($599) o Midlayer ($249)",
      scriptEn: "Before you zip out of that, let me grab the matching Formula Pant and a technical midlayer in your size—even if you're only thinking jacket today, it's worth feeling how the knee stretch works together, and cotton underneath actually blocks a breathable jacket from working.",
      followUpEn: "Do you usually take a regular length in pants, or slightly shorter/longer?",
      whyEs: "Educás sobre por qué el algodón enfría y mostrás que KJUS tiene largos Short/Regular/Long."
    },
    {
      id: "up-2",
      stage: "upsell",
      stageLabel: "5. Sumar Pantalón / Midlayer / Golf",
      situationEs: "Ya cerró algo de ski (o vino acompañando y no necesita ski) → cruzar a Golf",
      scriptEn: "By the way, since you play golf back home—come feel this Retention Vest and our Pro 3L rain jacket real quick. Guys tell us all the time it's the first rain jacket that's completely silent during their backswing.",
      followUpEn: "You'll actually get ten months a year of wear out of this back home!",
      whyEs: "El argumento «lo usás 10 meses al año en tu casa» hace que un chaleco de $229 o Pro 3L de $579 parezca regalado frente a $1,600 de ski."
    },

    // 6. OBJECTIONS & VAIL CLOSE
    {
      id: "ob-1",
      stage: "objections",
      stageLabel: "6. Objeciones & Cierre Vail",
      situationEs: "Duda por el precio («It's definitely an investment / pricey»)",
      scriptEn: "It really is a flagship piece—and the nice thing with KJUS is the timeless Swiss cut and Dermizax membrane hold up season after season without losing waterproofing or going out of style. Most of our guests end up wearing theirs for seven or eight winters straight.",
      followUpEn: "Plus, if the weather shifts between January cold and March sun, the Graphene and forearm vents mean you don't need two separate jackets.",
      whyEs: "No pedís disculpas por el precio: reafirmás durabilidad de 7–8 temporadas y que reemplaza tener dos camperas."
    },
    {
      id: "ob-2",
      stage: "objections",
      stageLabel: "6. Objeciones & Cierre Vail",
      situationEs: "No queda su talle o color acá en Beaver Creek → salvar la venta con KJUS Vail (Lionshead)",
      scriptEn: "Let me check our sister boutique right down the valley in Vail Lionshead—I can call or text them right now while you try the fit in this color, and if they have your exact size we can put your name on it immediately so nobody grabs it.",
      followUpEn: "Are you guys planning a day over in Vail this week, or would holding it for you work best?",
      whyEs: "Nunca digas solo «We're out of 52»: le hacés probar el talle en otro color o viceversa y llamás a Vail en el acto."
    },
    {
      id: "ob-3",
      stage: "objections",
      stageLabel: "6. Objeciones & Cierre Vail",
      situationEs: "«Let me think about it / walk around the village first»",
      scriptEn: "Totally—enjoy your walk around the village! Since we only carry one or two per size on the floor during peak holiday week, want me to set this 52 aside behind the counter under your name until 5:00 PM just in case?",
      followUpEn: "What's a good first name to put on the hold tag for you?",
      whyEs: "Semana pico de fin de año en Beaver Creek (28/12–05/01): ofrecer guardársela con su nombre hasta las 5 PM es real, atento y hace que el 60% vuelva o la lleve en el momento."
    }
  ]
};
