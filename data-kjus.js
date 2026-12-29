// Base verificada KJUS (24 prendas con foto oficial + SKUs) + Guía de Talles (36 Regular, etc.) + Simulador Sales Coach EN
window.BC_HUB_DATA = {
  stores: {
    beaverCreek: {
      id: "bc",
      name: "KJUS Beaver Creek (Flagship)",
      shortName: "Beaver Creek",
      address: "46 Avondale Ln #115, Beaver Creek, CO 81620",
      phone: "+19709493378",
      phoneDisplay: "(970) 949-3378",
      hours: "Lun–Dom · 10:00 AM – 6:00 PM (cierre ~19:00)"
    },
    vail: {
      id: "vail",
      name: "KJUS Vail (Lionshead Boutique)",
      shortName: "Vail · Lionshead",
      address: "610 W Lionshead Cir, Suite B, Vail, CO 81657",
      phone: "+19704767633",
      phoneDisplay: "(970) 476-7633",
      hours: "Lun–Dom · 10:00 AM – 6:00 PM"
    }
  },

  // Guía completa de talles KJUS (Hombre & Mujer, Camperas y Pantalones Short / Regular / Long)
  sizeGuide: {
    menPants: [
      { usWaist: "30\"", alpha: "XS",  eu: "46", waistRange: "30.0–31.0\"", hip: "36.5–37.5\"", shortIn: "29.5\"", regIn: "31.5\"", longIn: "33.5\"", noteEs: "Chicos delgados / teens altos" },
      { usWaist: "32\"", alpha: "S",   eu: "48", waistRange: "31.5–33.0\"", hip: "38.0–39.5\"", shortIn: "30.0\"", regIn: "32.0\"", longIn: "34.0\"", noteEs: "32 de jean americano = EU 48" },
      { usWaist: "34\"", alpha: "M",   eu: "50", waistRange: "33.5–35.0\"", hip: "40.0–41.0\"", shortIn: "30.5\"", regIn: "32.5\"", longIn: "34.0\"", noteEs: "33 o 34 de pantalón US = EU 50" },
      { usWaist: "36\"", alpha: "L",   eu: "52", waistRange: "35.5–37.5\"", hip: "41.5–43.0\"", shortIn: "31.0\"", regIn: "32.5\"", longIn: "34.5\"", noteEs: "36 Regular US = EU 52 Regular (el más pedido)" },
      { usWaist: "38\"", alpha: "XL",  eu: "54", waistRange: "38.0–39.5\"", hip: "43.5–45.0\"", shortIn: "31.0\"", regIn: "33.0\"", longIn: "34.5\"", noteEs: "38 US (o 36 que quiere calce holgado) = EU 54" },
      { usWaist: "40\"", alpha: "XXL", eu: "56", waistRange: "40.0–42.0\"", hip: "45.5–47.0\"", shortIn: "31.5\"", regIn: "33.0\"", longIn: "35.0\"", noteEs: "40 US = EU 56 (cintura con velcro regula ±1.5\")" },
      { usWaist: "42\"", alpha: "3XL", eu: "58", waistRange: "42.5–44.5\"", hip: "47.5–49.0\"", shortIn: "31.5\"", regIn: "33.5\"", longIn: "35.0\"", noteEs: "42 US = EU 58" }
    ],
    menJackets: [
      { usSuit: "36 R", alpha: "XS",  eu: "46", chest: "35–36\"", heightTip: "5'6\" – 5'8\" (168–173 cm)", weightTip: "135–150 lbs" },
      { usSuit: "38 R", alpha: "S",   eu: "48", chest: "37–38\"", heightTip: "5'7\" – 5'10\" (170–178 cm)", weightTip: "150–165 lbs" },
      { usSuit: "40 R", alpha: "M",   eu: "50", chest: "39–40\"", heightTip: "5'8\" – 6'0\" (173–183 cm)", weightTip: "165–182 lbs" },
      { usSuit: "42 R", alpha: "L",   eu: "52", chest: "41–42.5\"", heightTip: "5'10\" – 6'2\" (178–188 cm)", weightTip: "183–202 lbs" },
      { usSuit: "44 R", alpha: "XL",  eu: "54", chest: "43–44.5\"", heightTip: "5'11\" – 6'3\" (180–191 cm)", weightTip: "203–222 lbs" },
      { usSuit: "46 R", alpha: "XXL", eu: "56", chest: "45–47\"", heightTip: "6'0\" – 6'4\" (183–193 cm)", weightTip: "223–242 lbs" },
      { usSuit: "48 R", alpha: "3XL", eu: "58", chest: "48–49.5\"", heightTip: "6'0\"+ (183+ cm)", weightTip: "243–265 lbs" }
    ],
    womenAll: [
      { usNum: "US 2–4",  alpha: "XS",  eu: "34", bust: "31.5–32.5\"", waist: "25.0–26.5\"", hip: "35.0–36.0\"", shortIn: "29\"", regIn: "31\"", longIn: "33\"" },
      { usNum: "US 4–6",  alpha: "S",   eu: "36", bust: "33.0–34.0\"", waist: "27.0–28.0\"", hip: "36.5–38.0\"", shortIn: "29\"", regIn: "31\"", longIn: "33\"" },
      { usNum: "US 8",    alpha: "M",   eu: "38", bust: "34.5–36.0\"", waist: "28.5–30.0\"", hip: "38.0–39.5\"", shortIn: "29\"", regIn: "31\"", longIn: "33\"" },
      { usNum: "US 10",   alpha: "L",   eu: "40", bust: "36.5–38.0\"", waist: "30.5–32.0\"", hip: "40.0–41.5\"", shortIn: "29\"", regIn: "31\"", longIn: "33\"" },
      { usNum: "US 12",   alpha: "XL",  eu: "42", bust: "38.5–40.0\"", waist: "32.5–34.0\"", hip: "42.0–43.5\"", shortIn: "29\"", regIn: "31\"", longIn: "33\"" },
      { usNum: "US 14",   alpha: "XXL", eu: "44", bust: "40.5–42.5\"", waist: "34.5–36.5\"", hip: "44.0–45.5\"", shortIn: "29\"", regIn: "31\"", longIn: "33\"" }
    ],
    inseamRulesEs: [
      { label: "Short (S)", menHeight: "Menos de 5'8\" (< 1.73 m) o tiro 30\"", womenHeight: "Menos de 5'4\" (< 1.63 m) o tiro 29\"", tagNote: "En etiqueta KJUS figura como «52 Short» o código corto (ej. 25/26 en europea clásica)." },
      { label: "Regular (R)", menHeight: "Entre 5'9\" y 6'0\" (1.75–1.83 m) · tiro 32\"", womenHeight: "Entre 5'5\" y 5'8\" (1.65–1.73 m) · tiro 31\"", tagNote: "Es el estándar cuando la etiqueta dice solo «52» o «36» sin letra." },
      { label: "Long (L)", menHeight: "6'1\" o más (1.85+ m) · tiro 34\"", womenHeight: "5'9\" o más (1.75+ m) · tiro 33\"", tagNote: "En etiqueta figura «52 Long» (cubre bien la bota de ski al flexionar rodilla)." }
    ]
  },

  products: [
    // === LAS 5 CAMPERAS CLAVE DE HOMBRE ===
    {
      id: "m-formula",
      sku: "K01134",
      image: "./images/m-formula.jpg",
      name: "Men's Formula Jacket",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1099,
      warmth: 3,
      warmthLabel: "Media-Alta · Ícono versátil",
      waterproof: "20K / 20K",
      fit: "Regular Athletic",
      defaultSizes: ["48", "50", "52", "54", "56", "58"],
      defaultColors: ["Kjus Navy / Chili", "Black", "Atlanta Blue"],
      insulation: "KJUS Fast Thermo Core™ (60g/80g sintético elástico)",
      liningTech: "Graphene 4-way stretch + AC-Vent™ en antebrazos",
      shellTech: "Dermizax® EV 3D 4-Way Stretch",
      keyDiffEs: "El ícono clásico de KJUS ($1,099). 100% elástica en las 4 direcciones en TODAS las capas (tela, membrana, relleno y forro de Graphene). Punto de entrada ideal a la línea alta.",
      guestProfileEs: "Esquiador de pista que busca comodidad absoluta, cero rigidez y una campera para toda la temporada.",
      pitchEn: "The Formula is our signature icon—every single layer, from the Dermizax outer shell to the insulation and Graphene lining, stretches four ways so you feel zero restriction carving, with forearm AC-Vents to cool down in seconds."
    },
    {
      id: "m-hexair-edge",
      sku: "K01313",
      image: "./images/m-hexair-edge.jpg",
      name: "Men's HexAir Edge Jacket",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1499,
      warmth: 3,
      warmthLabel: "Media Activa · Máxima respiración",
      waterproof: "20K / 30K+",
      fit: "Athletic",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Kjus Orange / Navy", "Green Slate / Black"],
      insulation: "Polartec® Alpha® + VaporTemp™",
      liningTech: "Graphene termorregulador + paneles HexAir anti-abrasión",
      shellTech: "Ultralight 4-Way Stretch con arquitectura HexAir",
      keyDiffEs: "Para el que esquía fuerte y transpira ($1,499). Polartec Alpha + VaporTemp liberan el vapor al instante para que no se enfríe húmedo en la siguiente aerosilla.",
      guestProfileEs: "Esquiador deportivo (moguls, bowls, árboles) que odia transpirar o sentir peso encima.",
      pitchEn: "If you ski hard and hate overheating, the HexAir Edge pairs Polartec Alpha and VaporTemp with Graphene—keeping you warm on windy lifts while breathing immediately as soon as your heart rate climbs."
    },
    {
      id: "m-capture",
      sku: "K01130",
      image: "./images/m-capture.jpg",
      name: "Men's Capture Jacket",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1599,
      warmth: 4,
      warmthLabel: "Alta · Pluma 700 + 4-Way Stretch",
      waterproof: "20K / 20K",
      fit: "Regular",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Malt / Kjus Navy", "Black"],
      insulation: "700-Fill Recycled Duck Down (80/20) + padding sintético en zonas de flexión",
      liningTech: "Graphene interior + Graphene Phone Pocket (protege batería en frío)",
      shellTech: "4-Way Stretch Carbon Capture Fabric (hecha capturando CO₂)",
      keyDiffEs: "La campera de PLUMA con 4-way stretch real ($1,599). Mucho más cálida en aerosilla que la Formula gracias a la pluma 700-fill, con tela creada a partir de carbono capturado.",
      guestProfileEs: "Guest friolento (viene de Florida, Texas, México, California) que quiere calor de pluma sin perder elasticidad.",
      pitchEn: "The Capture gives you true 700-fill down warmth for freezing chairlifts without giving up four-way stretch. It's lined with Graphene—even inside the phone pocket to save your battery—and the shell is spun from captured carbon."
    },
    {
      id: "m-frozen-smoke",
      sku: "K01126",
      image: "./images/m-frozen-smoke.jpg",
      name: "Men's Frozen Smoke Jacket",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1699,
      warmth: 5,
      warmthLabel: "Máxima sin volumen · Orange Label",
      waterproof: "20K / 25K",
      fit: "Ergonomic Regular",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Black"],
      insulation: "Silica Aerogel Insulation & Membrane («Frozen Smoke»)",
      liningTech: "RidgeLogic Graphene + Sunfibre™ Wearable Active Lighting integrada",
      shellTech: "Orange Label Pinnacle 4-Way Stretch",
      keyDiffEs: "Tope tecnológico Orange Label ($1,699). Usa Aerogel de sílice (desarrollado para trajes espaciales, 95% aire atrapado: máximo calor con cero volumen) + luz activa Sunfibre integrada.",
      guestProfileEs: "Cliente que busca lo más avanzado del mercado: abrigo extremo sin parecer inflado.",
      pitchEn: "From our pinnacle Orange Label line, this is insulated with Silica Aerogel—nicknamed 'frozen smoke' and originally built for spacecraft—delivering extreme cold protection with virtually zero bulk, plus built-in Sunfibre active lighting."
    },
    {
      id: "m-verbier-luxe",
      sku: "K01125",
      image: "./images/m-verbier-luxe.jpg",
      name: "Men's Verbier Luxe Jacket",
      aliasNote: "La que sonaba «Bear Bear» · Loro Piana",
      category: "men-ski",
      spotlight5: true,
      priceUsd: 1999,
      warmth: 5,
      warmthLabel: "Ultra-Luxury · Loro Piana + Goose Down",
      waterproof: "20K / 30K",
      fit: "Tailored Regular",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Charcoal Melange", "Navy Wool"],
      insulation: "750-Fill Goose Down + 40g 3DeFX+™ stretch",
      liningTech: "Mineral Circulation (estimula circulación) + Graphene + Moisture Renewal cuffs",
      shellTech: "Lana Merino italiana Loro Piana® twill impermeable (20K/30K) 4-Way Stretch",
      keyDiffEs: "El tope sartorial ($1,999). Exterior de lana merino italiana Loro Piana laminada a 20K/30K, pluma de ganso 750-fill y forro mineral de recuperación.",
      guestProfileEs: "Huésped VIP (Park Hyatt / Ritz Bachelor Gulch) que ama Loro Piana o Brunello Cucinelli pero quiere esquiar de verdad.",
      pitchEn: "The Verbier Luxe marries Italian Loro Piana merino wool tailoring with full 20K/30K waterproof four-way stretch, 750-fill goose down, and a mineral-infused lining engineered to support circulation."
    },

    // === RESTO HOMBRE SKI ===
    {
      id: "m-cirque",
      sku: "K01133",
      image: "./images/m-cirque.jpg",
      name: "Men's Cirque Jacket",
      category: "men-ski",
      spotlight5: false,
      priceUsd: 1299,
      warmth: 4,
      warmthLabel: "Media-Alta · Clima reactivo",
      waterproof: "20K / 20K",
      fit: "Athletic",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Chili / Kjus Navy", "Black"],
      insulation: "Thermo-retention stretch + Reactive Climate Control",
      liningTech: "Mineral Circulation cuffs + AC-Vent™",
      shellTech: "Dermizax® EV 4-Way Stretch",
      keyDiffEs: "Escalonada justo arriba de Formula ($1,299): suma Reactive Climate Control y puños minerales para mayor confort térmico.",
      guestProfileEs: "Quien busca un plus de abrigo inteligente sobre la Formula sin pasar a pluma.",
      pitchEn: "Stepping up from the Formula, the Cirque adds Reactive Climate Control and mineral circulation cuffs to keep your hands and core balanced all day."
    },
    {
      id: "m-lasse-airflow",
      sku: "MS15-K05",
      image: "./images/m-lasse-airflow.jpg",
      name: "Men's Lasse Airflow Jacket",
      category: "men-ski",
      spotlight5: false,
      priceUsd: 1399,
      warmth: 3,
      warmthLabel: "Media · Flujo de aire olímpico",
      waterproof: "20K / 25K",
      fit: "Athletic",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Black / Asphalt", "Navy"],
      insulation: "Stretch sintético perforado de ventilación continua",
      liningTech: "Canales 3D airflow + Graphene",
      shellTech: "High-permeability 4-Way Stretch",
      keyDiffEs: "Diseñada junto al fundador Lasse Kjus (16 medallas olímpicas/mundiales) para evacuar humedad antes de enfriarse.",
      guestProfileEs: "Esquiador técnico y rápido que valora el ADN olímpico de la marca.",
      pitchEn: "Named after our founder, 16-time Olympic and World medalist Lasse Kjus, this piece channels airflow through 3D mesh zones so you stay dry skiing hard."
    },
    {
      id: "m-lucas-frx",
      sku: "K01135",
      image: "./images/m-lucas-frx.jpg",
      name: "Men's FRX Lucas Shell Jacket",
      category: "men-ski",
      spotlight5: false,
      priceUsd: 999,
      warmth: 1,
      warmthLabel: "Shell 3L pura (para usar en capas)",
      waterproof: "20K / 30K",
      fit: "Relaxed Freeride",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Malt", "Green Slate", "Black"],
      insulation: "3-Layer Shell sin relleno fijo (ideal con FRX Blackcomb debajo)",
      liningTech: "Costuras 100% selladas + cierres de ventilación largos",
      shellTech: "3L Freeride 4-Way Stretch Membrane",
      keyDiffEs: "Shell pura impermeable 3 capas pero elástica ($999). Se vende en combo perfecto con la FRX Blackcomb ($449) debajo.",
      guestProfileEs: "Esquiador de Back Bowls / polvo / primavera que prefiere regular abrigo por capas.",
      pitchEn: "For powder days or layering from January storms into April sun, the Lucas FRX gives you three-layer storm protection that still stretches like softshell."
    },
    {
      id: "m-frx-blackcomb",
      sku: "K01136",
      image: "./images/m-frx-blackcomb.jpg",
      name: "Men's FRX Blackcomb Down Hybrid",
      category: "men-ski",
      spotlight5: false,
      priceUsd: 449,
      warmth: 3,
      warmthLabel: "Insulator liviano · Ciudad + Montaña",
      waterproof: "Windproof DWR",
      fit: "Regular",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Green Slate", "Kjus Navy", "Black"],
      insulation: "600-Fill Recycled Duck Down + Fast Thermo Core™ stretch",
      liningTech: "VaporTemp™ thermoregulating lining",
      shellTech: "Ultralight Windproof DWR Ripstop",
      keyDiffEs: "Campera híbrida de pluma + stretch de $449: funciona como capa debajo de un shell o como campera urbana para cenar en Beaver Creek Village.",
      guestProfileEs: "Excelente ticket medio ($449) o segunda prenda para usar en el pueblo y viajes.",
      pitchEn: "At $449, guys wear the Blackcomb everywhere—layered under a shell on frigid days, or walking to dinner in Beaver Creek Village."
    },

    // === MUJER SKI ===
    {
      id: "w-formula",
      sku: "K01163",
      image: "./images/w-formula.jpg",
      name: "Women's Formula Jacket",
      category: "women-ski",
      spotlight5: false,
      priceUsd: 1099,
      warmth: 4,
      warmthLabel: "Media-Alta · Corte femenino estilizado",
      waterproof: "20K / 20K",
      fit: "Feminine Tailored",
      defaultSizes: ["34", "36", "38", "40", "42", "44"],
      defaultColors: ["Velvet Rouge / Black", "White", "Kjus Navy"],
      insulation: "KJUS Fast Thermo Core™ stretch",
      liningTech: "Graphene 4-Way Stretch + AC-Vent™",
      shellTech: "Dermizax® EV 4-Way Stretch",
      keyDiffEs: "La #1 de mujer ($1,099). Abriga de verdad pero entalla sin volumen gracias al relleno elástico y forro de Graphene.",
      guestProfileEs: "Esquiadora que quiere silueta elegante, suavidad total y calor parejo.",
      pitchEn: "Our Women's Formula gives you true alpine warmth in a clean, flattering silhouette—never puffy—because the insulation and Graphene lining stretch with every turn."
    },
    {
      id: "w-arabella",
      sku: "K01160",
      image: "./images/w-arabella.jpg",
      name: "Women's Arabella Jacket",
      category: "women-ski",
      spotlight5: false,
      priceUsd: 1199,
      warmth: 4,
      warmthLabel: "Alta · Clima reactivo",
      waterproof: "20K / 20K",
      fit: "Tailored",
      defaultSizes: ["34", "36", "38", "40", "42", "44"],
      defaultColors: ["White / Champ", "Black", "Espresso"],
      insulation: "Thermo-synthetic + aislamiento perforado liviano",
      liningTech: "Reactive Climate Control + capucha desmontable",
      shellTech: "Luxury 4-Way Stretch",
      keyDiffEs: "Un escalón más lujosa y cálida que la Formula de mujer ($1,199) con Reactive Climate Control.",
      guestProfileEs: "Esquiadora que busca diseño refinado para mañanas heladas y tardes de sol.",
      pitchEn: "The Arabella blends refined mountain styling with Reactive Climate Control, keeping you warm on early chairlifts and comfortable when the sun hits."
    },
    {
      id: "w-capture",
      sku: "K00936",
      image: "./images/w-capture.jpg",
      name: "Women's Capture Down Jacket",
      category: "women-ski",
      spotlight5: false,
      priceUsd: 1499,
      warmth: 5,
      warmthLabel: "Máxima · Pluma 700 + Graphene",
      waterproof: "20K / 20K",
      fit: "Regular Tailored",
      defaultSizes: ["34", "36", "38", "40", "42"],
      defaultColors: ["White", "Black", "Navy"],
      insulation: "700-Fill Recycled Down + stretch mapping",
      liningTech: "Graphene heat distribution + bolsillo térmico celular",
      shellTech: "4-Way Stretch Carbon Capture",
      keyDiffEs: "Versión mujer de la Capture: pluma real 700-fill para clientas que sufren mucho el frío en la montaña.",
      guestProfileEs: "Esquiadora friolenta que prioriza estar súper calentita todo el día.",
      pitchEn: "If getting cold on the lift ruins your ski day, the Women's Capture wraps you in 700-fill down and Graphene heat distribution while still stretching comfortably."
    },
    {
      id: "w-cashmere-tech",
      sku: "K01159",
      image: "./images/w-cashmere-tech.jpg",
      name: "Women's Cashmere Tech Jacket",
      category: "women-ski",
      spotlight5: false,
      priceUsd: 2999,
      warmth: 5,
      warmthLabel: "Pinnacle Couture · Cashmere impermeable",
      waterproof: "20K / 20K",
      fit: "Couture Tailored",
      defaultSizes: ["34", "36", "38", "40", "42"],
      defaultColors: ["Espresso / Cream", "Black"],
      insulation: "Premium Goose Down + 3DeFX+™",
      liningTech: "Graphene & Silk-touch luxury lining",
      shellTech: "Italian Cashmere-Wool blend laminado impermeable",
      keyDiffEs: "Pieza joya de $2,999: exterior con cashmere italiano auténtico pero laminado para esquiar bajo nieve.",
      guestProfileEs: "Clienta ultra-VIP de Beaver Creek que busca una pieza única de colección.",
      pitchEn: "This is our crown jewel—genuine Italian cashmere blend laminated with a waterproof technical membrane and goose down, so it feels like couture and skis the whole mountain."
    },

    // === PANTALONES & MIDLAYERS ===
    {
      id: "m-formula-pant",
      sku: "K00078",
      image: "./images/m-formula-pant.jpg",
      name: "Men's Formula Ski Pant",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 599,
      warmth: 3,
      warmthLabel: "Short / Regular / Long · El #1 en ventas",
      waterproof: "20K / 20K",
      fit: "Regular (Short 31\", Reg 32.5\", Long 34\")",
      defaultSizes: ["48", "50", "52", "52S", "52L", "54", "56"],
      defaultColors: ["Black", "Kjus Navy", "Kjus Orange", "Pewter", "Malt"],
      insulation: "60g KJUS Fast Thermo Core™ stretch",
      liningTech: "4-Way Stretch lining + cintura ajustable con velcro sin cinturón",
      shellTech: "Dermizax® EV + refuerzo Schoeller® anticorte en tobillos",
      keyDiffEs: "Un 36 Regular americano es un EU 52 Regular acá ($599). Cuando flexionan las rodillas en el probador, compran seguro.",
      guestProfileEs: "Todo hombre probándose una campera; ofrecelo siempre en su largo Short/Reg/Long.",
      pitchEn: "If you normally wear a 36 regular pant, try this EU 52 Regular—once guys bend their knees in four-way stretch with built-in waist tabs, stiff ski pants feel ancient."
    },
    {
      id: "m-formula-tech-pant",
      sku: "K01140",
      image: "./images/m-formula-tech-pant.jpg",
      name: "Men's Formula Tech Pant",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 699,
      warmth: 3,
      warmthLabel: "Edición mejorada con ventilación y Graphene",
      waterproof: "20K / 25K",
      fit: "Athletic Regular",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Kjus Navy", "Black"],
      insulation: "Fast Thermo Core™ + Graphene regulación",
      liningTech: "Cierres de ventilación lateral + Graphene",
      shellTech: "3D Dermizax® EV + Schoeller® Dynatec",
      keyDiffEs: "Por $100 más que el Formula clásico ($699), suma ventilación con cierre en muslos y regulación de Graphene.",
      guestProfileEs: "Cliente llevando Capture, HexAir, Frozen Smoke o Verbier que quiere el mejor pantalón.",
      pitchEn: "For $100 over the classic Formula Pant, the Tech version adds thigh ventilation zips and Graphene temperature lining—amazing when March sun warms up."
    },
    {
      id: "m-hexair-bib",
      sku: "K01314",
      image: "./images/m-hexair-bib.jpg",
      name: "Men's HexAir Edge Bib Pant",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 799,
      warmth: 3,
      warmthLabel: "Jardinero técnico respirable",
      waterproof: "20K / 30K",
      fit: "Athletic Bib",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Green Slate / Black", "Black"],
      insulation: "Polartec® Alpha® / VaporTemp™",
      liningTech: "Pechera elástica respirable anti-nieve honda",
      shellTech: "HexAir reinforced 4-Way Stretch",
      keyDiffEs: "Bib (jardinero) que hace juego con la HexAir Edge ($799): cero nieve en la cintura en días de polvo.",
      guestProfileEs: "Esquiador de bowls y nieve onda que prefiere bib antes que cintura tradicional.",
      pitchEn: "Paired with the HexAir jacket, this bib keeps deep powder completely out while breathing way better than heavy bibs."
    },
    {
      id: "w-formula-pant",
      sku: "LS20-E03",
      image: "./images/w-formula-pant.jpg",
      name: "Women's Formula Ski Pant",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 599,
      warmth: 3,
      warmthLabel: "Short (29\") / Regular (31\") / Long (33\")",
      waterproof: "20K / 20K",
      fit: "Feminine Stretch",
      defaultSizes: ["34", "36", "36S", "38", "40", "42"],
      defaultColors: ["Black", "White", "Kjus Navy", "Espresso"],
      insulation: "60g Fast Thermo Core™ stretch",
      liningTech: "Cintura alta suave y cálida + 4-way stretch",
      shellTech: "Dermizax® EV + protección de cantos",
      keyDiffEs: "EU 36 = US 4–6; EU 38 = US 8. Calce súper favorecedor y viene en Short, Regular y Long.",
      guestProfileEs: "Toda clienta probándose Formula, Arabella o Capture.",
      pitchEn: "They stretch like yoga pants through the knees while staying 100% waterproof and warm—and we have short, regular, and long lengths so the hem hits your boot cleanly."
    },
    {
      id: "m-charge-midlayer",
      sku: "K01147",
      image: "./images/m-charge-midlayer.jpg",
      name: "Men's Charge Hooded Midlayer",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 249,
      warmth: 2,
      warmthLabel: "Midlayer técnico de secado rápido",
      waterproof: "Moisture-Wicking Midlayer",
      fit: "Athletic",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Kjus Navy", "Black"],
      insulation: "Tejido térmico elástico respirable",
      liningTech: "Anti-odor treatment + interior cepillado suave",
      shellTech: "4-Way Stretch Technical Jersey",
      keyDiffEs: "Reemplaza el buzo de algodón que retiene sudor y enfría ($249). Muy fácil de sumar en el probador.",
      guestProfileEs: "Cualquier venta de campera: clave explicar que sin midlayer técnico la membrana no rinde igual.",
      pitchEn: "Wearing cotton under a breathable ski jacket traps sweat and chills you—this midlayer pulls moisture straight out and looks sharp at lunch too."
    },
    {
      id: "m-canyon-midlayer",
      sku: "K01145",
      image: "./images/m-canyon-midlayer.jpg",
      name: "Men's Canyon Midlayer Half-Zip",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 219,
      warmth: 2,
      warmthLabel: "Half-Zip clásico ski & golf",
      waterproof: "Wicking Stretch Layer",
      fit: "Regular",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Kjus Orange / Navy", "Black", "Navy"],
      insulation: "Lightweight thermal stretch knit",
      liningTech: "Costuras planas sin roce",
      shellTech: "4-Way Stretch",
      keyDiffEs: "Half-zip limpio de $219 que sirve tanto para esquiar como para jugar al golf en otoño/primavera.",
      guestProfileEs: "Upsell rápido de $219 o regalo fácil para llevar de Beaver Creek.",
      pitchEn: "The Canyon half-zip works under your ski jacket all week here and doubles as a great morning golf layer back home."
    },
    {
      id: "w-neila-midlayer",
      sku: "K01200",
      image: "./images/w-neila-midlayer.jpg",
      name: "Women's Neila Midlayer Half-Zip",
      category: "midlayers-pants",
      spotlight5: false,
      priceUsd: 249,
      warmth: 2,
      warmthLabel: "Suavidad extrema · Ski & Après",
      waterproof: "Breathable Wicking Stretch",
      fit: "Feminine Slim",
      defaultSizes: ["34", "36", "38", "40", "42"],
      defaultColors: ["White", "Black", "Velvet Rouge"],
      insulation: "Peached stretch thermal knit",
      liningTech: "Antibacterial & quick-dry",
      shellTech: "4-Way Ultra-Soft Stretch",
      keyDiffEs: "El midlayer de mujer que más gusta al tacto ($249): viste impecable cuando se sacan la campera en el restaurante.",
      guestProfileEs: "Complemento ideal para Women's Formula o Arabella.",
      pitchEn: "Feel how soft the Neila is—it wicks moisture while you ski and looks effortlessly polished when you unzip for lunch at Saddleridge or Beano's Cabin."
    },

    // === GOLF & CROSSOVER ===
    {
      id: "g-pro-3l",
      sku: "MG15-G06",
      image: "./images/g-pro-3l.jpg",
      name: "Men's Pro 3L 3.0 Golf Rain Jacket",
      category: "golf",
      spotlight5: false,
      priceUsd: 579,
      warmth: 2,
      warmthLabel: "100% Impermeable · Silenciosa en el swing",
      waterproof: "20K / 20K+",
      fit: "Golf Ergonomic",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Navy", "Black", "Pewter"],
      insulation: "3-Layer ultra-stretch rain shell",
      liningTech: "Interior deslizante que no frena el polo",
      shellTech: "Whisper-Quiet 4-Way Stretch Membrane",
      keyDiffEs: "El estándar de oro en lluvia de golf ($579): cero ruido plástico ('swish') y cero tironeo en el backswing.",
      guestProfileEs: "Esquiador que juega golf en su club o hace viajes de golf (Bandon, Escocia, Florida).",
      pitchEn: "Traditional rain jackets crinkle right in your backswing and grab your shoulders—our Pro 3L brings four-way ski stretch to golf so it's dead silent and waterproof."
    },
    {
      id: "g-dexter-25l",
      sku: "MG20-E03",
      image: "./images/g-dexter-25l.jpg",
      name: "Men's Dexter II 2.5L Golf Rain Pant / Top",
      category: "golf",
      spotlight5: false,
      priceUsd: 379,
      warmth: 1,
      warmthLabel: "Ultraliviano · Entra en la bolsa de palos",
      waterproof: "20K / 20K",
      fit: "Athletic",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Black", "Navy"],
      insulation: "2.5-Layer packable stretch",
      liningTech: "Dry-touch micro-print interior",
      shellTech: "Super-packable 4-Way Stretch",
      keyDiffEs: "Se guarda en su propio bolsillo sin pesar nada en la bolsa de golf ($379).",
      guestProfileEs: "Golfista práctico que quiere protección siempre lista en la bolsa.",
      pitchEn: "The Dexter folds down tiny enough to live in your golf bag year-round, ready whenever unexpected rain rolls in."
    },
    {
      id: "g-retention-vest",
      sku: "K01138",
      image: "./images/g-retention-vest.jpg",
      name: "Men's Insulated Golf & Travel Vest",
      category: "golf",
      spotlight5: false,
      priceUsd: 399,
      warmth: 2,
      warmthLabel: "Abrigo en pecho · Brazos 100% libres",
      waterproof: "Windproof DWR",
      fit: "Regular",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["Navy", "Black", "Green Slate"],
      insulation: "Down / Fast Thermo Core™ hybrid core",
      liningTech: "VaporTemp™ + paneles laterales hiper-elásticos",
      shellTech: "Lightweight Windproof Stretch",
      keyDiffEs: "Chaleco comodín ($229–$399): mañanas frescas de golf, avión o capa extra bajo la campera en enero.",
      guestProfileEs: "El cross-sell #1 para huéspedes de Texas, Florida, Georgia, Arizona y California.",
      pitchEn: "You'll wear this ten months a year back home—warmth right on your core for early tee times or travel, with total arm freedom for your swing."
    },
    {
      id: "g-savin-polo",
      sku: "MG60-K02",
      image: "./images/g-savin-polo.jpg",
      name: "Men's Savin Structure Golf Polo",
      category: "golf",
      spotlight5: false,
      priceUsd: 109,
      warmth: 1,
      warmthLabel: "UV UPF 50+ · Fresco y sin arrugas",
      waterproof: "Quick-Dry Moisture Wicking",
      fit: "Regular",
      defaultSizes: ["48", "50", "52", "54", "56"],
      defaultColors: ["White", "Vapor Blue", "Navy"],
      insulation: "Textured breathable micro-piqué",
      liningTech: "Antibacterial + UPF 50+ sun protection",
      shellTech: "4-Way Stretch Golf Knit",
      keyDiffEs: "Chomba técnica de $109 que nunca pierde el cuello ni se arruga en la valija.",
      guestProfileEs: "Regalo accesible o complemento fácil junto a un chaleco de golf.",
      pitchEn: "At $109, our structured golf polos pack out of a suitcase with zero wrinkles and keep their collar crisp all season."
    }
  ],

  techDictionary: [
    {
      id: "aerogel",
      name: "Silica Aerogel («Frozen Smoke»)",
      usedIn: "Frozen Smoke Jacket ($1,699)",
      plainEn: "Originally engineered for NASA spacecraft, Aerogel is over 95% air trapped in silica nanopores—making it the lightest solid insulator on Earth. It blocks bitter windchill with almost zero thickness.",
      tipEs: "Deciles «spacecraft insulation, 95% air» y dásela en la mano para que sientan lo liviana que es."
    },
    {
      id: "graphene",
      name: "Graphene Heat Conduction & Phone Pocket",
      usedIn: "Formula, Capture, HexAir Edge, Frozen Smoke, Verbier",
      plainEn: "Graphene conducts body heat away from hot spots and spreads it evenly to cold zones—and we even line the phone pocket with Graphene so freezing temperatures don't drain your iPhone battery.",
      tipEs: "Mostrarles el bolsillo del teléfono forrado en Graphene encanta a todos en Beaver Creek."
    },
    {
      id: "4way",
      name: "True All-Layer 4-Way Stretch",
      usedIn: "Todo KJUS Ski & Golf",
      plainEn: "Most ski brands stretch only the outer shell, then trap you inside stiff insulation and lining. KJUS builds four-way stretch into the shell, membrane, insulation, AND lining together.",
      tipEs: "Hacé el «hug test»: cuando se la pruebe, pedile que cruce los brazos adelante como clavando bastones."
    },
    {
      id: "loropiana",
      name: "Loro Piana® Waterproof Merino Wool",
      usedIn: "Verbier Luxe ($1,999) / Cashmere Tech ($2,999)",
      plainEn: "Authentic Italian Loro Piana wool laminated with our 20K/30K stretch membrane—quiet European tailoring on the outside, serious blizzard performance underneath.",
      tipEs: "Perfecto para clientes del Park Hyatt o Bachelor Gulch que buscan lujo silencioso sin colores chillones."
    },
    {
      id: "acvent",
      name: "KJUS AC-Vent™ Forearm Cooling",
      usedIn: "Formula, Cirque, Verbier",
      plainEn: "Instead of awkward underarm zips, our forearm vents open right over your wrist pulse points—cooling blood flow in seconds without taking off your gloves or pack.",
      tipEs: "Abrí el cierre de la manga en vivo: entra por los ojos en 2 segundos."
    },
    {
      id: "polartec-vaportemp",
      name: "Polartec® Alpha® + VaporTemp™",
      usedIn: "HexAir Edge ($1,499)",
      plainEn: "Created for stop-and-go alpine intensity, it breathes vapor out continuously while you ski moguls so sweat never freezes on you during the next chairlift ride.",
      tipEs: "Tu as bajo la manga apenas alguien dice «I sweat a lot when I ski»."
    }
  ],

  // 12 Desafíos interactivos de práctica (Roleplay Simulator con 3 respuestas + feedback + audio EN)
  practiceChallenges: [
    {
      id: "pr-1",
      topic: "Guía de Talles · 36 Regular",
      guestEn: "Hey man, I'm usually a 36 regular in pants back home—what are all these 50s and 52s on the rack?",
      contextEs: "Hombre americano mirando los Formula Pants sin entender los números europeos.",
      options: [
        {
          en: "Those are European sizes. Let me check the chart in the back to see what 36 means.",
          correct: false,
          feedbackEs: "Te hace parecer inseguro y perdés ritmo. En KJUS sumás +16 a la cintura US (36 + 16 = 52)."
        },
        {
          en: "A US 36 waist maps right to an EU 52—that's our Large—and '52' with no letter is the Regular 32.5-inch inseam. Let me grab a 52 Regular for you to feel how the knees stretch!",
          correct: true,
          feedbackEs: "Exacto: regla rápida (US Waist + 16 = EU Size: 34→50, 36→52, 38→54), aclarás que sin letra es Regular, y lo llevás directo a probárselo."
        },
        {
          en: "You should probably try an XL, ski pants run super small.",
          correct: false,
          feedbackEs: "Confunde letras con números EU y lo hace dudar del calce antes de probar."
        }
      ]
    },
    {
      id: "pr-2",
      topic: "Romper el hielo sin presión",
      guestEn: "(A couple walks in from the cold village plaza, brushing snow off their shoulders and glancing around quietly.)",
      contextEs: "Primeros 10 segundos. Si decís «Can I help you find something?», te responden «Just looking».",
      options: [
        {
          en: "Hi there! Can I help you guys find a specific ski jacket size today?",
          correct: false,
          feedbackEs: "Dispara el reflejo defensivo «No thanks, just browsing» el 90% de las veces."
        },
        {
          en: "Welcome in—come warm up! Did you guys get some runs in already today, or enjoying a slow morning in the village?",
          correct: true,
          feedbackEs: "Hospitalidad nivel Park Hyatt: cálido, natural, habla de su día en Beaver Creek y abre conversación real sin vender todavía."
        },
        {
          en: "(Stay silent behind the computer until they ask a question.)",
          correct: false,
          feedbackEs: "En retail de lujo de $1,500+, el silencio frío hace que den una vuelta de 30 segundos y salgan."
        }
      ]
    },
    {
      id: "pr-3",
      topic: "Diferencia entre las 5 Camperas Clave",
      guestEn: "They all look sleek, honestly—why is the Formula $1,099, Capture $1,599, and Frozen Smoke $1,699?",
      contextEs: "El guest quiere entender rápido qué gana subiendo de precio.",
      options: [
        {
          en: "It's mostly different fabrics and newer collections, they're all really warm.",
          correct: false,
          feedbackEs: "Si todas parecen iguales, nadie paga $1,699 en vez de $1,099 (o directamente no compra)."
        },
        {
          en: "Great question—it comes down to how you handle cold: Formula ($1,099) is our versatile 4-way stretch icon; Capture ($1,599) upgrades to 700-fill down for freezing chairlifts while keeping full stretch; and Frozen Smoke ($1,699) uses spacecraft Aerogel for our highest warmth with zero bulk. Do you tend to run cold on the lift?",
          correct: true,
          feedbackEs: "Impecable: escalera clara de beneficios en 15 segundos y cerrás con una pregunta que te dice cuál bajarle de la percha."
        },
        {
          en: "Frozen Smoke has silica nanopores and Dermizax 20,000mm hydrostatic head while Formula has 60g polyester.",
          correct: false,
          feedbackEs: "Demasiada jerga de laboratorio sin traducir a cómo se siente esquiando."
        }
      ]
    },
    {
      id: "pr-4",
      topic: "Falta el talle en Beaver Creek → Salvar con Vail",
      guestEn: "I really like this Capture Jacket in Malt/Navy, size 52—do you have one? I only see a 50 and a 54 here.",
      contextEs: "En tu perchero de Beaver Creek falta el 52, pero sabés que figura en kjus.com / Vail Lionshead.",
      options: [
        {
          en: "Sorry, looks like we're sold out of 52 in that color. You can check online later.",
          correct: false,
          feedbackEs: "Regalaste una venta de $1,599 que podías cerrar con Vail."
        },
        {
          en: "Slip on this 52 in Black for ten seconds just so we confirm the fit on your shoulders—while you do that, I'll check live inventory and ring our sister boutique in Vail Lionshead so we can put your name on the Malt/Navy 52 right now.",
          correct: true,
          feedbackEs: "Movimiento maestro: confirmás el talle en otro color en el acto y asegurás la prenda con Vail antes de que se vaya."
        },
        {
          en: "Just take the 54, big jackets are trendy right now.",
          correct: false,
          feedbackEs: "En lujo técnico suizo el calce preciso lo es todo; vender mal el talle termina en devolución."
        }
      ]
    },
    {
      id: "pr-5",
      topic: "Cliente de clima cálido (Texas / Florida / México)",
      guestEn: "We flew in from Houston yesterday—man, that wind on Centennial Lift froze me solid this morning!",
      contextEs: "conexión servida en bandeja: sufre el frío en aerosilla y probablemente juegue golf en Houston.",
      options: [
        {
          en: "Yeah, Colorado gets cold in December! You should wear more sweaters.",
          correct: false,
          feedbackEs: "Simpático pero no conduce hacia ninguna solución KJUS."
        },
        {
          en: "Coming from Houston up to 9,000 feet definitely shocks the system! Let me put you in our Capture or Frozen Smoke—plus a technical midlayer instead of cotton—so you stay toasty on Centennial Lift without feeling weighed down.",
          correct: true,
          feedbackEs: "Empatizás con su ciudad + nombrás Centennial Lift (local real de BC) + armás combo Campera cálida + Midlayer."
        },
        {
          en: "Try our thin Lucas 3-layer shell, it's great for spring skiing.",
          correct: false,
          feedbackEs: "Una shell sin abrigo va a hacer que pase aún más frío en diciembre."
        }
      ]
    },
    {
      id: "pr-6",
      topic: "Cliente que transpira mucho esquiando",
      guestEn: "My problem is every warm jacket makes me sweat like crazy in the bowls, and then I freeze on the ride back up.",
      contextEs: "Caso clásico para HexAir Edge ($1,499) o Lasse Airflow.",
      options: [
        {
          en: "That's exactly why we built the HexAir Edge—it uses Polartec Alpha and VaporTemp, originally made for stop-and-go mountain troops, so sweat vapor escapes while you ski and you stay dry and warm on the chairlift. Try this one on!",
          correct: true,
          feedbackEs: "Le resolviste el dolor exacto que ninguna campera común resuelve."
        },
        {
          en: "You should buy our heaviest 750-fill goose down jacket then.",
          correct: false,
          feedbackEs: "Con pluma pesada sin respiración activa va a transpirar el doble."
        },
        {
          en: "Just ski with your front zipper open.",
          correct: false,
          feedbackEs: "Cero valor técnico."
        }
      ]
    },
    {
      id: "pr-7",
      topic: "Lograr que se la pruebe (El Pivot táctil)",
      guestEn: "Yeah, it's nice... I already have a decent North Face jacket back at the hotel though.",
      contextEs: "Está mirando la Formula en la percha sin animarse a probársela.",
      options: [
        {
          en: "North Face isn't as good as KJUS, ours is Swiss.",
          correct: false,
          feedbackEs: "Nunca critiques lo que el cliente ya compró; hacelo sentir la evolución."
        },
        {
          en: "Totally makes sense—no pressure at all, just slip your arms into this for ten seconds before you head out. Most jackets only stretch on the outside, so feeling four-way stretch all the way through the lining is pretty wild.",
          correct: true,
          feedbackEs: "Cero crítica a su campera, bajás resistencia con «just for ten seconds», y dejás que el 4-way stretch hable solo."
        },
        {
          en: "Okay, let me know if you change your mind.",
          correct: false,
          feedbackEs: "Te rendiste antes de que sienta la prenda puesta."
        }
      ]
    },
    {
      id: "pr-8",
      topic: "Explicar Verbier Luxe ($1,999 · «Bear Bear»)",
      guestEn: "Wait—is this outer fabric wool on a ski jacket? Won't snow soak right through wool?",
      contextEs: "Huésped tocando la Verbier Luxe ($1,999) con lana italiana Loro Piana.",
      options: [
        {
          en: "Yeah, it's mostly just for walking around town when it's sunny.",
          correct: false,
          feedbackEs: "¡Falso! La Verbier Luxe tiene membrana 20K/30K real para tormenta."
        },
        {
          en: "That's the magic of the Verbier Luxe—it's authentic Italian Loro Piana merino wool laminated to a 20K waterproof, four-way stretch membrane over 750-fill goose down. You get quiet Italian tailoring that still handles a full Colorado snowstorm.",
          correct: true,
          feedbackEs: "Convertiste su duda en fascinación pura: Loro Piana + 20K impermeable + 750 goose down."
        },
        {
          en: "No, it has chemicals sprayed on it so it's fine.",
          correct: false,
          feedbackEs: "Rompe por completo la magia de lujo de una pieza de $1,999."
        }
      ]
    },
    {
      id: "pr-9",
      topic: "Cruzar de Ski a Golf (Duplicar ticket)",
      guestEn: "Alright, I'll take the Capture Jacket! Ring me up whenever you're ready.",
      contextEs: "Ya dijo que sí a $1,599 y te había contado que vive en Scottsdale / Dallas / Florida.",
      options: [
        {
          en: "Awesome, follow me to the register.",
          correct: false,
          feedbackEs: "Cerraste bien, pero perdiste el momento más fácil para mostrar Golf o Midlayer sin presión."
        },
        {
          en: "Love it—I'll set this right at the counter for you. By the way, since you play golf back home, take five seconds to feel our Pro 3L rain jacket and this vest on the way—guys love that it's completely silent during a backswing and you'll wear it ten months a year at home.",
          correct: true,
          feedbackEs: "La campera ya está segura en mostrador; mostrarle algo que usa 10 meses en su ciudad suma $230–$580 con naturalidad total."
        },
        {
          en: "Are you sure you don't want to buy three more ski jackets too?",
          correct: false,
          feedbackEs: "Forzado y sin sentido para su estilo de vida."
        }
      ]
    },
    {
      id: "pr-10",
      topic: "Objeción: «Let me think about it / walk around»",
      guestEn: "It fits amazing, honestly. Let me walk around the village with my wife and think about it.",
      contextEs: "Le encantó el talle 52, pero duda antes de pagar en semana pico de fiestas.",
      options: [
        {
          en: "If you leave now someone else will definitely buy it and you'll regret it.",
          correct: false,
          feedbackEs: "Suena agresivo a vendedor barato."
        },
        {
          en: "Of course—enjoy your walk through the village! Since we only carry one or two per size on the floor during holiday week, want me to tuck this 52 behind the counter with your name on it until 5:30 PM just so nobody grabs it while you're at lunch?",
          correct: true,
          feedbackEs: "Elegante, servicial y real: tomás su nombre, creás compromiso suave y muchos deciden llevarla en el acto o vuelven a las 2 horas."
        },
        {
          en: "Sounds good, I'll put it back on the rack. Bye!",
          correct: false,
          feedbackEs: "Sin hold personalizado, la probabilidad de que vuelva cae a la mitad."
        }
      ]
    },
    {
      id: "pr-11",
      topic: "Talles de Mujer (US 6 / US 8 + Largos)",
      guestEn: "Hi! I'm usually a US 6—sometimes an 8—and 5'3\", so ski pants are always way too long on me.",
      contextEs: "Clienta buscando pantalón que no arrastre en el piso.",
      options: [
        {
          en: "You're right between an EU 36 (US 6) and EU 38 (US 8)—and the best part is our Women's Formula Pant comes in a dedicated Short length (29-inch inseam), so you won't step on the hems walking through the village. Let's try both 36 Short and 38 Short!",
          correct: true,
          feedbackEs: "Precisión total: US 6 = EU 36, US 8 = EU 38, y le solucionás su frustración histórica con el largo Short (29\")."
        },
        {
          en: "You can take the regular length to a tailor to cut the bottom.",
          correct: false,
          feedbackEs: "¡Jamás se acorta un pantalón de ski abajo! Tiene trampa de nieve y refuerzo anticorte Schoeller."
        },
        {
          en: "Try size 42, European sizes are tiny.",
          correct: false,
          feedbackEs: "42 es US 12 (XL), le va a quedar gigante."
        }
      ]
    },
    {
      id: "pr-12",
      topic: "Objeción de Precio ($1,500+)",
      guestEn: "Whew, $1,599 is definitely more than I planned on spending on a ski jacket today.",
      contextEs: "Le encanta puesta frente al espejo, pero siente el número.",
      options: [
        {
          en: "Yeah, everything in Beaver Creek is super expensive.",
          correct: false,
          feedbackEs: "Le das la razón para no comprar."
        },
        {
          en: "It's definitely a flagship investment—what makes guests happy long-term is that Dermizax waterproofing and Swiss timeless styling hold up for seven or eight seasons without sagging or going out of fashion, and the Graphene regulation covers both freezing January and sunny March in one jacket.",
          correct: true,
          feedbackEs: "Validás con calma, amortizás en 7–8 inviernos y demostrás que reemplaza tener dos camperas distintas."
        },
        {
          en: "Well, we have beanies for $49 if you can't afford it.",
          correct: false,
          feedbackEs: "Ofensivo en retail de lujo; nunca subestimes la billetera de un huésped de Beaver Creek."
        }
      ]
    }
  ],

  salesPlaybook: [
    // 1. OPENERS
    {
      id: "op-1",
      stage: "openers",
      stageLabel: "1. Saludo inicial (0–15s)",
      situationEs: "Entran a la mañana mirando tranquilos (evitá «Can I help you?»)",
      scriptEn: "Good morning! Welcome in—did you guys already get some runs in today, or easing into the morning?",
      followUpEn: "How's the snow holding up on the mountain today?",
      whyEs: "Charla genuina de Beaver Creek, no de vendedor. Abre conversación el 90% de las veces."
    },
    {
      id: "op-2",
      stage: "openers",
      stageLabel: "1. Saludo inicial (0–15s)",
      situationEs: "Entran con frío desde la plaza o escaleras de Beaver Creek Village",
      scriptEn: "Hey, welcome in—come warm up! It's brisk out there in the village today. Make yourselves at home.",
      followUpEn: "Are you guys staying right here in the village this week?",
      whyEs: "Calidez de hospitalidad 5 estrellas: primero comodidad, cero presión."
    },
    {
      id: "op-3",
      stage: "openers",
      stageLabel: "1. Saludo inicial (0–15s)",
      situationEs: "Un guest toca la manga o el pecho de una campera",
      scriptEn: "You picked a great piece to touch—that four-way stretch fabric always surprises people the first time they feel it.",
      followUpEn: "Have you skied or golfed in KJUS before, or first time checking out the brand?",
      whyEs: "Validás su elección y descubrís al toque cuánto conoce de la marca."
    },
    {
      id: "op-4",
      stage: "openers",
      stageLabel: "1. Saludo inicial (0–15s)",
      situationEs: "Te dicen de entrada «Just looking / just browsing»",
      scriptEn: "Of course, take your time and enjoy! We've got Ski up front and our Golf collection right back there—I'm Liam if you get curious about any of the fabrics or sizing.",
      followUpEn: "(Dales 1 minuto real de aire y volvé con un comentario liviano sobre la prenda que miren).",
      whyEs: "Respetás su espacio, avisás que los talles son europeos (para que te pregunten!) y mencionás Golf."
    },

    // 2. CONNECTION
    {
      id: "co-1",
      stage: "connection",
      stageLabel: "2. Conectar (Origen & Estilo)",
      situationEs: "Descubrir de dónde vienen para deducir tolerancia al frío y Golf",
      scriptEn: "Where are you guys visiting us from for the holidays?",
      followUpEn: "Nice! Coming up to 9,000 feet from warmer weather definitely feels different—do you usually run chilly on the chairlift, or warm up pretty quick?",
      whyEs: "Si vienen de TX, FL, CA, AZ o México → necesitan Graphene/Down/Aerogel Y casi seguro juegan golf."
    },
    {
      id: "co-2",
      stage: "connection",
      stageLabel: "2. Conectar (Origen & Estilo)",
      situationEs: "Charlar de pistas locales de Beaver Creek & Vail como un local",
      scriptEn: "Which side of the mountain have you been skiing most—cruising groomers over at McCoy Park and Bachelor Gulch, or heading over to Vail's Back Bowls?",
      followUpEn: "How's your current jacket holding up out there—warm enough, or feeling a little stiff?",
      whyEs: "Nombrar McCoy Park, Bachelor Gulch o Centennial genera confianza instantánea."
    },
    {
      id: "co-3",
      stage: "connection",
      stageLabel: "2. Conectar (Origen & Estilo)",
      situationEs: "Conectar con familias o parejas (cuando uno compra y el otro espera)",
      scriptEn: "Are you the big skier in the family, or are both of you hitting the slopes tomorrow?",
      followUpEn: "How many more days do you guys have left on the trip?",
      whyEs: "Incluye al acompañante (que es quien aprueba el gasto o termina comprando otra campera!)."
    },

    // 3. SIZING & PIVOT
    {
      id: "pv-1",
      stage: "pivot",
      stageLabel: "3. Talles & Pasar a probarse",
      situationEs: "Explicar talles europeos sin confundir («36 Regular», «42 Suit», etc.)",
      scriptEn: "KJUS uses Swiss/European sizing so we can dial in a cleaner fit—a US 36 waist or Large is right at an EU 52, and a 34 Medium is a 50. Plus our pants come in Short, Regular, and Long.",
      followUpEn: "Do you normally wear a 32-inch regular inseam in trousers, or slightly shorter or longer?",
      whyEs: "Traducís el número europeo en 5 segundos y demostrás dominio técnico."
    },
    {
      id: "pv-2",
      stage: "pivot",
      stageLabel: "3. Talles & Pasar a probarse",
      situationEs: "Lograr que se ponga la campera («The 10-Second Rule»)",
      scriptEn: "Honestly, KJUS looks clean on the hanger, but you only get it once it's on your shoulders. Slip into this 52 for ten seconds—cross your arms forward and notice how nothing pulls across your back.",
      followUpEn: "Feel how light that is compared to traditional insulated jackets?",
      whyEs: "El 70% de las ventas de KJUS se cierran en los primeros 10 segundos con la campera puesta."
    },

    // 4. VALUE & DIFFERENCES
    {
      id: "va-1",
      stage: "value",
      stageLabel: "4. Diferencias & Storytelling",
      situationEs: "Resumir la pared de Hombre ($1,099 a $1,999) con claridad total",
      scriptEn: "Here's the easy way to look at our lineup: Formula ($1,099) is our all-mountain 4-way stretch icon. HexAir Edge ($1,499) is our most breathable for high-output skiers. Capture ($1,599) adds 700-fill down warmth with stretch. Frozen Smoke ($1,699) uses spacecraft Aerogel for max warmth with zero bulk, and Verbier ($1,999) pairs 750 goose down with Italian Loro Piana wool.",
      followUpEn: "Between maximum warmth on the lift and staying cool while skiing fast, which way do you lean?",
      whyEs: "Ordenás las 5 camperas sin trabarte y lo hacés elegir su perfil."
    },
    {
      id: "va-2",
      stage: "value",
      stageLabel: "4. Diferencias & Storytelling",
      situationEs: "Contar quién creó KJUS en 2 oraciones",
      scriptEn: "KJUS was founded by Norwegian Olympic champion Lasse Kjus and Swiss entrepreneur Didi Serena—their goal was building ski and golf gear that stretches in every layer like athletic wear instead of stiff outer shells.",
      followUpEn: "Notice how even the inner Graphene lining stretches right with your elbow?",
      whyEs: "Autoridad olímpica + ingeniería suiza."
    },

    // 5. UPSELL & GOLF
    {
      id: "up-1",
      stage: "upsell",
      stageLabel: "5. Armar conjunto & Golf",
      situationEs: "Sumar Formula Pant ($599) + Midlayer ($249) en el probador",
      scriptEn: "While you've got the jacket on, try the Formula Pant and this technical midlayer with it—cotton underneath traps moisture and makes even a great jacket feel cold, whereas this system breathes all the way out.",
      followUpEn: "Bend your knees like you're in a ski tuck—crazy comfortable, right?",
      whyEs: "Pasás de un ticket de $1,100–$1,600 a $2,000–$2,450 ayudándolo a esquiar mejor."
    },
    {
      id: "up-2",
      stage: "upsell",
      stageLabel: "5. Armar conjunto & Golf",
      situationEs: "Cruzar esquiador a Golf (Pro 3L $579 / Vest / Polo)",
      scriptEn: "Before we wrap up, do you play much golf back home? Come feel our Pro 3L rain jacket—it's the quietest waterproof stretch jacket in golf, zero crinkle in your backswing.",
      followUpEn: "A lot of our Beaver Creek guests grab a vest or polo because they'll wear it ten months a year at home.",
      whyEs: "Conecta sus vacaciones en Colorado con su vida diaria el resto del año."
    },

    // 6. OBJECTIONS & VAIL
    {
      id: "ob-1",
      stage: "objections",
      stageLabel: "6. Objeciones & Stock Vail",
      situationEs: "Falta el talle o color en Beaver Creek → Pedir / Reservar en Vail Lionshead",
      scriptEn: "Let's confirm the exact fit on you in this color first—while you try it on, I'll check live stock and message our sister store over in Vail Lionshead so we can lock down your color right away.",
      followUpEn: "Are you skiing Vail later this week, or would having us coordinate it here in Beaver Creek be easier?",
      whyEs: "Salvás ventas todos los días usando a Vail como tu segundo depósito."
    },
    {
      id: "ob-2",
      stage: "objections",
      stageLabel: "6. Objeciones & Stock Vail",
      situationEs: "Quiere caminar y pensarlo («Let me think about it»)",
      scriptEn: "Take your time and enjoy the village! Since holiday week moves fast on sizes 50 and 52, let me put a hold tag with your name on this behind the counter until 5:30 PM so it's waiting if you want it.",
      followUpEn: "What's your first name—and best cell number just in case?",
      whyEs: "Servicio VIP sin presión que asegura el regreso del cliente."
    },
    {
      id: "ob-3",
      stage: "objections",
      stageLabel: "6. Objeciones & Stock Vail",
      situationEs: "Cierre cálido en caja + dejar puerta abierta para que vuelva por vos",
      scriptEn: "You're going to love skiing in this tomorrow—if the morning starts cold, keep those forearm AC-Vents zipped, and crack them open after lunch. Ask for Liam anytime you guys swing back through the village!",
      followUpEn: "Have an awesome rest of your week on the mountain!",
      whyEs: "Te recuerdan por tu nombre, dejan reseñas increíbles y vuelven a buscarte con amigos."
    }
  ]
};
