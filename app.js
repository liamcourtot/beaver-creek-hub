(function () {
  "use strict";

  const STORAGE_KEY = "bc_alpine_hub_v4";
  const LEGACY_KEYS = ["bc_alpine_hub_v3", "bc_obhivion_hub_v2"];
  const MEDIA_DB_NAME = "bc_hub_media_db";
  const MEDIA_STORE = "photos";

  const DATA = window.BC_HUB_DATA;
  let LIVE_STOCK = { updatedAt: null, items: {} };
  const PHOTO_CACHE = new Map(); // photoId -> { id, dataUrl, name, createdAt }
  let pendingFormPhotos = [];    // [{ id, dataUrl, name, createdAt }]
  let editingLogId = null;
  let activeLightboxPhotoId = null;

  const DAYS = [
    { key: "sun", index: 0, name: "Domingo", short: "Dom", letter: "D", hyattOff: true },
    { key: "mon", index: 1, name: "Lunes", short: "Lun", letter: "L", hyattOff: true },
    { key: "tue", index: 2, name: "Martes", short: "Mar", letter: "M", hyattOff: false },
    { key: "wed", index: 3, name: "Miércoles", short: "Mié", letter: "X", hyattOff: false },
    { key: "thu", index: 4, name: "Jueves", short: "Jue", letter: "J", hyattOff: false },
    { key: "fri", index: 5, name: "Viernes", short: "Vie", letter: "V", hyattOff: false },
    { key: "sat", index: 6, name: "Sábado", short: "Sáb", letter: "S", hyattOff: false }
  ];

  const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const MONTHS_FULL_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  const JOBS = {
    hyatt: { id: "hyatt", label: "Park Hyatt · IRD", short: "Park Hyatt", cls: "job-hyatt", dotColor: "#173524", location: "Park Hyatt Beaver Creek · In-Room Dining" },
    kjus:  { id: "kjus",  label: "KJUS · Boutique",  short: "KJUS",       cls: "job-kjus",  dotColor: "#411112", location: "KJUS Beaver Creek · 46 Avondale Ln #115" },
    moose: { id: "moose", label: "Blue Moose Pizza", short: "Blue Moose", cls: "job-moose", dotColor: "#593E14", location: "Blue Moose Pizza · Beaver Creek Village" },
    julia: { id: "julia", label: "Julia / Libre",    short: "Julia / Off",cls: "job-julia", dotColor: "#302946", location: "Tiempo libre / con Julia" }
  };

  const CAT_LABELS = {
    "men-ski": "Hombre Ski",
    "women-ski": "Mujer Ski",
    "midlayers-pants": "Pantalón / Capa Media",
    "golf": "Golf & Crossover"
  };

  const EU_TO_US_HINT = {
    "46": "XS/30\"", "48": "S/32\"", "50": "M/34\"", "52": "L/36\" Reg",
    "52S": "36\" Short", "52L": "36\" Long", "54": "XL/38\"", "56": "XXL/40\"",
    "58": "3XL/42\"", "34": "US 2-4", "36": "US 4-6", "38": "US 8", "40": "US 10",
    "42": "US 12", "44": "US 14"
  };

  // ==================== INDEXED-DB PHOTO VAULT ====================
  function openMediaDb() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        resolve(null);
        return;
      }
      const req = indexedDB.open(MEDIA_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(MEDIA_STORE)) {
          db.createObjectStore(MEDIA_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadAllPhotosToCache() {
    try {
      const db = await openMediaDb();
      if (!db) return;
      await new Promise((resolve) => {
        const tx = db.transaction(MEDIA_STORE, "readonly");
        const req = tx.objectStore(MEDIA_STORE).getAll();
        req.onsuccess = () => {
          (req.result || []).forEach((item) => PHOTO_CACHE.set(item.id, item));
          resolve();
        };
        req.onerror = () => resolve();
      });
    } catch (_) {}
  }

  async function savePhotoRecord(photoObj) {
    PHOTO_CACHE.set(photoObj.id, photoObj);
    try {
      const db = await openMediaDb();
      if (!db) return;
      await new Promise((resolve) => {
        const tx = db.transaction(MEDIA_STORE, "readwrite");
        tx.objectStore(MEDIA_STORE).put(photoObj);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  async function deletePhotoRecord(photoId) {
    PHOTO_CACHE.delete(photoId);
    try {
      const db = await openMediaDb();
      if (!db) return;
      await new Promise((resolve) => {
        const tx = db.transaction(MEDIA_STORE, "readwrite");
        tx.objectStore(MEDIA_STORE).delete(photoId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Read failed"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Decode failed"));
        img.onload = () => {
          const MAX_DIM = 1360;
          let w = img.width;
          let h = img.height;
          if (w > MAX_DIM || h > MAX_DIM) {
            if (w >= h) {
              h = Math.round((h * MAX_DIM) / w);
              w = MAX_DIM;
            } else {
              w = Math.round((w * MAX_DIM) / h);
              h = MAX_DIM;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          resolve({
            id: "ph_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
            name: file.name || "captura.jpg",
            dataUrl,
            createdAt: new Date().toISOString()
          });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  // ==================== SCHEDULE OPTIONS ====================
  function buildAllOptions() {
    return [
      {
        id: "p1_2moose",
        phase: "phase1",
        title: "Opción 1 (Hasta 5 Ene) · 2 turnos Blue Moose + Tardes KJUS + Julia",
        desc: "Cumplís el último paycheck con solo 2 noches en Blue Moose (Mar y Jue), sumás 2 tardes de $26/h en KJUS y tenés Lunes y Sábado a la tarde con Julia.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Día completo KJUS (Off Hyatt)" }],
          mon: [
            { id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "Salís 16:00 para estar con Julia" },
            { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Tarde y cena con Julia" }
          ],
          tue: [
            { id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "Cambio con compañera (06:30–15:00)" },
            { id: "tu2", job: "moose", start: "16:00", end: "21:30", note: "Turno 1 Blue Moose" }
          ],
          wed: [
            { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "w2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde KJUS ($26/h)" }
          ],
          thu: [
            { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "th2", job: "moose", start: "16:00", end: "21:30", note: "Turno 2 Blue Moose" }
          ],
          fri: [
            { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "f2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde KJUS + noche con Julia" }
          ],
          sat: [
            { id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "sa2", job: "julia", start: "15:30", end: "21:30", note: "Sábado libre con Julia" }
          ]
        }
      },
      {
        id: "p1_3moose",
        phase: "phase1",
        title: "Opción 2 (Hasta 5 Ene) · 3 turnos Blue Moose (Cierre Paycheck)",
        desc: "Tres turnos en Blue Moose (Lunes tarde, Miércoles y Sábado) si te piden 3 shifts antes de dejarlo el 5 de enero.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Día completo KJUS" }],
          mon: [
            { id: "m1", job: "kjus", start: "09:45", end: "15:45", note: "Mañana en KJUS" },
            { id: "m2", job: "moose", start: "16:00", end: "21:30", note: "Turno 1 Blue Moose" }
          ],
          tue: [
            { id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "tu2", job: "julia", start: "15:30", end: "21:00", note: "Tarde libre con Julia" }
          ],
          wed: [
            { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "w2", job: "moose", start: "16:00", end: "21:30", note: "Turno 2 Blue Moose" }
          ],
          thu: [
            { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "th2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde KJUS" }
          ],
          fri: [
            { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "f2", job: "julia", start: "15:30", end: "21:30", note: "Viernes con Julia" }
          ],
          sat: [
            { id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "sa2", job: "moose", start: "16:00", end: "21:30", note: "Turno 3 Blue Moose" }
          ]
        }
      },
      {
        id: "p1_tue11",
        phase: "phase1",
        title: "Opción 3 (Hasta 5 Ene) · Si este martes todavía entrás 11:00 a 20:00 en Hyatt",
        desc: "Mantiene el martes de 11 AM a 8 PM en Park Hyatt y acomoda los 2 turnos de Blue Moose en Jueves y Sábado.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Día completo KJUS" }],
          mon: [
            { id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "KJUS hasta las 16:00" },
            { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Tarde con Julia" }
          ],
          tue: [{ id: "tu1", job: "hyatt", start: "11:00", end: "20:00", note: "Martes horario anterior 11–20" }],
          wed: [
            { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "w2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde KJUS" }
          ],
          thu: [
            { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "th2", job: "moose", start: "16:00", end: "21:30", note: "Turno 1 Blue Moose" }
          ],
          fri: [
            { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "f2", job: "julia", start: "15:30", end: "21:30", note: "Viernes con Julia" }
          ],
          sat: [
            { id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "sa2", job: "moose", start: "16:00", end: "21:30", note: "Turno 2 Blue Moose" }
          ]
        }
      },
      {
        id: "p2_balanced",
        phase: "phase2",
        title: "Opción 4 (Desde 6 Ene · Recomendada) · Hyatt + 3 tardes KJUS + Julia",
        desc: "Cero Blue Moose. Hacés tus 5 mañanas Hyatt, Dom y Lun en KJUS (saliendo 16:00 el lunes con Julia) + 3 tardes en KJUS (15:15–19:15) y 2 tardes libres a las 15:00.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Full day KJUS" }],
          mon: [
            { id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "KJUS hasta 16:00" },
            { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Lunes tarde/noche con Julia" }
          ],
          tue: [
            { id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "tu2", job: "julia", start: "15:30", end: "21:00", note: "Tarde libre / descanso" }
          ],
          wed: [
            { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "w2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde cierre KJUS ($26/h)" }
          ],
          thu: [
            { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "th2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde cierre KJUS" }
          ],
          fri: [
            { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "f2", job: "julia", start: "15:30", end: "21:30", note: "Viernes tarde/noche con Julia" }
          ],
          sat: [
            { id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "sa2", job: "kjus", start: "15:15", end: "19:15", note: "Sábado tarde fuerte en KJUS" }
          ]
        }
      },
      {
        id: "p2_max",
        phase: "phase2",
        title: "Opción 5 (Desde 6 Ene · Máximo Ingreso) · Hyatt + Dom/Lun full + 4 tardes KJUS",
        desc: "Para semanas pico en las que querés facturar al máximo a $26/h en KJUS y terminar todos los días antes de las 19:30.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Full day KJUS" }],
          mon: [{ id: "m1", job: "kjus", start: "09:45", end: "18:30", note: "Lunes completo KJUS + cena con Julia" }],
          tue: [
            { id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "tu2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde KJUS" }
          ],
          wed: [
            { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "w2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde KJUS" }
          ],
          thu: [
            { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "th2", job: "julia", start: "15:30", end: "21:30", note: "Tarde libre con Julia" }
          ],
          fri: [
            { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "f2", job: "kjus", start: "15:15", end: "19:30", note: "Viernes tarde KJUS" }
          ],
          sat: [
            { id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "sa2", job: "kjus", start: "15:15", end: "19:30", note: "Sábado tarde KJUS" }
          ]
        }
      },
      {
        id: "p2_light",
        phase: "phase2",
        title: "Opción 6 (Desde 6 Ene · Semana Liviana) · Hyatt + 1 tarde KJUS",
        desc: "Para semanas tranquilas de enero/febrero: KJUS completo en tus días off + 1 sola tarde, quedando 4 tardes libres a las 15:00.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Full day KJUS" }],
          mon: [
            { id: "m1", job: "kjus", start: "09:45", end: "16:30", note: "KJUS hasta 16:30" },
            { id: "m2", job: "julia", start: "16:45", end: "21:30", note: "Tarde con Julia" }
          ],
          tue: [{ id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "Tarde libre desde las 15:00" }],
          wed: [{ id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "Tarde libre desde las 15:00" }],
          thu: [
            { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "th2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde KJUS" }
          ],
          fri: [{ id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "Viernes tarde libre con Julia" }],
          sat: [{ id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "Sábado tarde libre" }]
        }
      }
    ];
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function defaultState() {
    const opts = buildAllOptions();
    return {
      theme: "light",
      activeTab: "dashboard", // dashboard | tracker | schedule | kjus | sales
      activePhase: "phase1",
      dashWeekOffset: 0, // weeks from Sun Dec 27, 2026
      dashSelectedIso: "2026-12-28",
      trackerView: "clock", // clock | payday | history
      logFilter: "all",
      payCycleMode: "mon-sun", // mon-sun | sun-sat | thu-wed
      taxEstPct: 0,
      livePunch: {
        active: false,
        onBreak: false,
        job: "kjus",
        dateIso: "2026-12-28",
        checkInEpoch: null,
        checkInHhmm: "",
        currentBreakStartEpoch: null,
        currentBreakStartHhmm: "",
        breaks: [],
        systemOffline: true,
        note: ""
      },
      timeLogs: [],
      schedView: "month", // month | weekgrid | options
      calMonth: "season", // season | jan-post | feb
      selectedDateIso: "2026-12-28",
      weekOffset: 0,
      kjusMode: "stock", // stock | catalog
      salesMode: "services", // services | practice | matcher | library
      serviceMoment: "all",
      practiceCategory: "all",
      alertOneDayBefore: true,
      deductHyattBreak: false,
      alarmLeadMin: 45,
      rates: {
        hyatt: 17,
        hyattTipsPerShift: 75,
        kjus: 26,
        moose: 16,
        mooseTipsPerShift: 30
      },
      schedules: {
        phase1: clone(opts[0].schedule),
        phase2: clone(opts[3].schedule)
      },
      customProducts: [],
      compareIds: ["m-formula", "m-capture", "m-frozen-smoke"],
      catalogCategory: "spotlight5",
      catalogSearch: "",
      quickProductId: "m-capture",
      quickSearch: "",
      quickSizeFilter: "all",
      sizeStatusMap: {
        "m-formula": { "48": "bc", "50": "bc", "52": "bc", "54": "bc", "56": "vail" },
        "m-hexair-edge": { "48": "bc", "50": "bc", "52": "vail", "54": "bc", "56": "bc" },
        "m-capture": { "48": "bc", "50": "bc", "52": "vail", "54": "bc", "56": "vail" },
        "m-frozen-smoke": { "48": "vail", "50": "bc", "52": "bc", "54": "vail", "56": "out" },
        "m-verbier-luxe": { "48": "vail", "50": "bc", "52": "vail", "54": "bc", "56": "vail" },
        "m-formula-pant": { "48": "bc", "50": "bc", "52": "bc", "52S": "vail", "52L": "bc", "54": "bc" }
      },
      vailQueue: [
        { id: "vq1", prodId: "m-capture", prodName: "Men's Capture Jacket", sku: "K01130", size: "52 Reg (L · 36 Reg)", color: "Malt / Kjus Navy", guest: "Ejemplo: Hold / Consultar stock Vail", status: "pending" }
      ],
      practiceIndex: 0,
      practiceScore: 0,
      practiceAnswered: {},
      salesStage: "all",
      salesSearch: "",
      telegram: { token: "", chatId: "" },
      gist: { token: "", id: "" }
    };
  }

  function importHashSyncIfPresent() {
    if (!location.hash || !location.hash.startsWith("#sync=")) return null;
    try {
      const b64 = decodeURIComponent(location.hash.slice(6));
      const jsonStr = decodeURIComponent(escape(atob(b64)));
      const parsed = JSON.parse(jsonStr);
      history.replaceState(null, "", location.pathname + location.search);
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function loadState() {
    const base = defaultState();
    const fromHash = importHashSyncIfPresent();
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const k of LEGACY_KEYS) {
          raw = localStorage.getItem(k);
          if (raw) break;
        }
      }
      const saved = raw ? JSON.parse(raw) : {};
      const merged = {
        ...base,
        ...saved,
        ...(fromHash || {}),
        livePunch: { ...base.livePunch, ...(saved.livePunch || {}) },
        timeLogs: Array.isArray((fromHash && fromHash.timeLogs) || saved.timeLogs)
          ? ((fromHash && fromHash.timeLogs) || saved.timeLogs)
          : [],
        rates: { ...base.rates, ...(saved.rates || {}), ...((fromHash && fromHash.rates) || {}) },
        schedules: { ...base.schedules, ...(saved.schedules || {}), ...((fromHash && fromHash.schedules) || {}) },
        sizeStatusMap: { ...base.sizeStatusMap, ...(saved.sizeStatusMap || {}), ...((fromHash && fromHash.sizeStatusMap) || {}) },
        telegram: { ...base.telegram, ...(saved.telegram || {}) },
        gist: { ...base.gist, ...(saved.gist || {}) }
      };

      if (merged.activeTab === "catalog" || merged.activeTab === "stock") {
        merged.kjusMode = merged.activeTab === "catalog" ? "catalog" : "stock";
        merged.activeTab = "kjus";
      }
      if (!["dashboard", "tracker", "schedule", "kjus", "sales"].includes(merged.activeTab)) {
        merged.activeTab = "dashboard";
      }
      if (!["month", "weekgrid", "options"].includes(merged.schedView)) merged.schedView = "month";
      if (!["clock", "payday", "history"].includes(merged.trackerView)) merged.trackerView = "clock";
      if (!["services", "practice", "matcher", "library"].includes(merged.salesMode)) merged.salesMode = "services";

      if (fromHash) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        setTimeout(() => showToast("Datos sincronizados desde tu link"), 400);
      }
      return merged;
    } catch (_) {
      return base;
    }
  }

  let state = loadState();
  let editingTarget = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "dark" : "light");
    const lbl = document.getElementById("theme-label");
    if (lbl) lbl.textContent = state.theme === "dark" ? "Papel" : "Noche";
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("visible"), 2600);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  function copyText(txt, customToast) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast(customToast || "Copiado al portapapeles"));
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(customToast || "Copiado al portapapeles");
    }
  }

  function parseMinutes(hhmm) {
    const [h, m] = (hhmm || "00:00").split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  function minutesToHhmm(totalMins) {
    const norm = ((Math.round(totalMins) % 1440) + 1440) % 1440;
    const h = Math.floor(norm / 60);
    const m = norm % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function formatStopwatch(sec) {
    const s = Math.max(0, Math.floor(sec));
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  }

  function rateForJob(jobId) {
    if (jobId === "hyatt") return Number(state.rates.hyatt) || 17;
    if (jobId === "moose") return Number(state.rates.moose) || 16;
    return Number(state.rates.kjus) || 26;
  }

  function shiftDurationHours(shift) {
    let mins = parseMinutes(shift.end) - parseMinutes(shift.start);
    if (mins < 0) mins += 1440;
    if (shift.job === "hyatt" && state.deductHyattBreak && mins >= 360) mins -= 30;
    return Math.max(0, mins / 60);
  }

  function shiftUsd(shift) {
    const h = shiftDurationHours(shift);
    if (shift.job === "hyatt") return h * state.rates.hyatt + state.rates.hyattTipsPerShift;
    if (shift.job === "kjus") return h * state.rates.kjus;
    if (shift.job === "moose") return h * state.rates.moose + state.rates.mooseTipsPerShift;
    return 0;
  }

  function formatUsd(n) {
    return "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  }

  function formatUsdExact(n) {
    return "$" + (Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatHours(h) {
    return (Math.round((Number(h) || 0) * 100) / 100).toString().replace(/\.0+$/, "") + "h";
  }

  function toIsoDate(d) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function parseIsoDate(iso) {
    const [y, m, d] = (iso || "2026-12-28").split("-").map(Number);
    return new Date(y || 2026, (m || 12) - 1, d || 28);
  }

  function formatShortDateEs(iso) {
    const d = parseIsoDate(iso);
    const dayObj = DAYS.find((x) => x.index === d.getDay()) || DAYS[0];
    return `${dayObj.short} ${d.getDate()} ${MONTHS_ES[d.getMonth()]}`;
  }

  function phaseForDate(dateObj) {
    const cutoff = new Date(2027, 0, 5, 23, 59, 59);
    return dateObj <= cutoff ? "phase1" : "phase2";
  }

  function shiftsForDate(dateObj) {
    const ph = phaseForDate(dateObj);
    const dayObj = DAYS.find((d) => d.index === dateObj.getDay()) || DAYS[0];
    const list = (state.schedules[ph][dayObj.key] || []).slice().sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));
    let hours = 0;
    let usd = 0;
    list.forEach((s) => {
      if (s.job !== "julia") hours += shiftDurationHours(s);
      usd += shiftUsd(s);
    });
    return { phase: ph, dayObj, shifts: list, hours, usd };
  }

  function logsForDate(iso) {
    return (state.timeLogs || []).filter((l) => l.dateIso === iso);
  }

  function allProducts() {
    return [...DATA.products, ...(state.customProducts || [])];
  }

  // ==================== MOUNTAIN TIME CLOCK ====================
  function getMountainNow() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Denver",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(now);
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    const wkMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dayIdx = wkMap[map.weekday] ?? now.getDay();
    const hour = Number(map.hour === "24" ? 0 : map.hour);
    const minute = Number(map.minute);
    const hhmm = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    const isoToday = `${map.year}-${map.month}-${map.day}`;
    return { dayIdx, hour, minute, hhmm, totalMin: hour * 60 + minute, isoToday };
  }

  // ==================== LIVE TIME CLOCK ENGINE ====================
  function computeLivePunchSnapshot() {
    const lp = state.livePunch;
    if (!lp || !lp.active || !lp.checkInEpoch) {
      return { active: false, netSec: 0, breakSec: 0, activeBreakSec: 0, livePay: 0 };
    }
    const now = Date.now();
    const grossSec = Math.max(0, Math.floor((now - lp.checkInEpoch) / 1000));
    const closedBreakSec = (lp.breaks || []).reduce((acc, b) => acc + (Number(b.sec) || (Number(b.mins) || 0) * 60), 0);
    const activeBreakSec = lp.onBreak && lp.currentBreakStartEpoch
      ? Math.max(0, Math.floor((now - lp.currentBreakStartEpoch) / 1000))
      : 0;
    const totalBreakSec = closedBreakSec + activeBreakSec;
    const netSec = Math.max(0, grossSec - totalBreakSec);
    const rate = rateForJob(lp.job);
    const livePay = (netSec / 3600) * rate;
    return {
      active: true,
      onBreak: Boolean(lp.onBreak),
      grossSec,
      breakSec: totalBreakSec,
      activeBreakSec,
      netSec,
      rate,
      livePay
    };
  }

  function startLiveCheckIn() {
    const mt = getMountainNow();
    const job = state.livePunch.job || "kjus";
    state.livePunch = {
      active: true,
      onBreak: false,
      job,
      dateIso: mt.isoToday,
      checkInEpoch: Date.now(),
      checkInHhmm: mt.hhmm,
      currentBreakStartEpoch: null,
      currentBreakStartHhmm: "",
      breaks: [],
      systemOffline: state.livePunch.systemOffline !== false,
      note: ""
    };
    saveState();
    renderLivePunchBoxes();
    updateClockBanner();
    showToast(`Check-In registrado en ${JOBS[job].short} (${mt.hhmm})`);
  }

  function startLiveBreakIn() {
    if (!state.livePunch.active || state.livePunch.onBreak) return;
    const mt = getMountainNow();
    state.livePunch.onBreak = true;
    state.livePunch.currentBreakStartEpoch = Date.now();
    state.livePunch.currentBreakStartHhmm = mt.hhmm;
    saveState();
    renderLivePunchBoxes();
    updateClockBanner();
    showToast(`Break-In iniciado (${mt.hhmm})`);
  }

  function endLiveBreakOut() {
    if (!state.livePunch.active || !state.livePunch.onBreak) return;
    const mt = getMountainNow();
    const sec = Math.max(0, Math.floor((Date.now() - (state.livePunch.currentBreakStartEpoch || Date.now())) / 1000));
    const mins = Math.max(1, Math.round(sec / 60));
    state.livePunch.breaks.push({
      inHhmm: state.livePunch.currentBreakStartHhmm || mt.hhmm,
      outHhmm: mt.hhmm,
      mins,
      sec
    });
    state.livePunch.onBreak = false;
    state.livePunch.currentBreakStartEpoch = null;
    state.livePunch.currentBreakStartHhmm = "";
    saveState();
    renderLivePunchBoxes();
    updateClockBanner();
    showToast(`Break-Out registrado (${mins} min)`);
  }

  function adjustLiveCheckInTime(newHhmm) {
    if (!state.livePunch.active || !newHhmm) return;
    const mt = getMountainNow();
    const oldMin = parseMinutes(state.livePunch.checkInHhmm || mt.hhmm);
    const newMin = parseMinutes(newHhmm);
    const deltaMs = (oldMin - newMin) * 60 * 1000;
    state.livePunch.checkInHhmm = newHhmm;
    state.livePunch.checkInEpoch = (state.livePunch.checkInEpoch || Date.now()) - deltaMs;
    saveState();
    renderLivePunchBoxes();
    updateClockBanner();
    showToast(`Hora de entrada ajustada a ${newHhmm}`);
  }

  function finishLiveCheckOut() {
    if (!state.livePunch.active) return;
    if (state.livePunch.onBreak) {
      endLiveBreakOut();
    }
    const mt = getMountainNow();
    const snap = computeLivePunchSnapshot();
    const lp = state.livePunch;
    const breakMins = Math.round(snap.breakSec / 60);
    const netHours = Math.max(0.05, Math.round((snap.netSec / 3600) * 100) / 100);
    const rate = rateForJob(lp.job);
    const basePay = Math.round(netHours * rate * 100) / 100;

    const newLog = {
      id: "log_" + Date.now(),
      dateIso: lp.dateIso || mt.isoToday,
      job: lp.job,
      checkIn: lp.checkInHhmm || mt.hhmm,
      checkOut: mt.hhmm,
      breaks: clone(lp.breaks || []),
      breakMins,
      netHours,
      hourlyRate: rate,
      basePay,
      tipsExpected: 0,
      tipsReceived: 0,
      tipsOwed: 0,
      coworkerName: "",
      tipsSettled: true,
      systemStatus: lp.systemOffline ? "pending_system" : "in_system",
      note: lp.note || (lp.systemOffline ? "Fichado en contador casero (sistema offline)" : ""),
      photoIds: [],
      createdAt: new Date().toISOString()
    };

    state.timeLogs.unshift(newLog);
    state.livePunch = {
      ...defaultState().livePunch,
      job: lp.job,
      systemOffline: lp.systemOffline
    };
    saveState();

    // Open in tracker so user can attach screenshot or tips if desired
    switchTab("tracker");
    state.trackerView = "clock";
    loadLogIntoBackfillForm(newLog.id);
    renderAll();
    showToast(`Check-Out guardado: ${formatHours(netHours)} (${formatUsdExact(basePay)}) — podés sumar tips o captura abajo`);
  }

  function buildLivePunchHtml(prefix) {
    const lp = state.livePunch;
    const snap = computeLivePunchSnapshot();
    const j = JOBS[lp.job] || JOBS.kjus;

    if (!snap.active) {
      return `
        <div class="punch-hero">
          <div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px;">
              <span class="tag tag-accent">FICHADOR CASERO EN VIVO</span>
              <span class="mono" style="font-size:0.75rem;color:var(--muted);">Guarda hora exacta aunque cierres Safari</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
              ${["kjus", "hyatt", "moose"].map((jid) => `
                <button type="button" class="chip" data-set-punch-job="${jid}" aria-pressed="${lp.job === jid}">
                  ${JOBS[jid].short} ($${rateForJob(jid)}/h)
                </button>
              `).join("")}
            </div>
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.8125rem;color:var(--ink-soft);cursor:pointer;">
              <input type="checkbox" data-toggle-punch-offline ${lp.systemOffline !== false ? "checked" : ""} />
              <span>Marcar como «Falta en sistema oficial / Sistema caído»</span>
            </label>
          </div>
          <div style="display:grid;gap:8px;">
            <button type="button" class="btn btn-lg btn-primary" data-action-checkin>
              CHECK IN · Entrar a ${escapeHtml(j.short)} ahora
            </button>
            <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;">
              <button type="button" class="btn btn-sm" data-open-backfill="${lp.job}">+ Cargar días anteriores (${escapeHtml(j.short)})</button>
              <button type="button" class="btn btn-sm" data-jump-payday>Ver pago del Jueves &rarr;</button>
            </div>
          </div>
        </div>
      `;
    }

    const breaksSummary = (lp.breaks || []).length
      ? lp.breaks.map((b) => `${b.inHhmm}–${b.outHhmm} (${b.mins}m)`).join(" · ")
      : "Sin breaks cerrados aún";

    return `
      <div class="punch-hero ${snap.onBreak ? "is-paused" : "is-working"}">
        <div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:6px;">
            <span class="tag ${snap.onBreak ? "tag-warn" : "tag-green"}">${snap.onBreak ? "EN BREAK (PAUSADO)" : "TRABAJANDO EN TURNO"}</span>
            <strong>${escapeHtml(j.label)}</strong>
            <span class="mono" style="font-size:0.78125rem;color:var(--muted);">(${formatShortDateEs(lp.dateIso)})</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:14px;margin:6px 0;">
            <div class="timer-display" data-live-timer>${formatStopwatch(snap.netSec)}</div>
            <div class="mono" style="font-size:1.15rem;font-weight:600;color:var(--accent);" data-live-pay>${formatUsdExact(snap.livePay)}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:0.78125rem;color:var(--ink-soft);">
            <label style="display:inline-flex;align-items:center;gap:5px;">
              <span>Entrada:</span>
              <input type="time" class="mono" value="${escapeAttr(lp.checkInHhmm)}" data-adjust-live-in style="border:1px solid var(--line-strong);border-radius:999px;padding:2px 8px;background:var(--surface);color:var(--ink);font-size:14px;" />
            </label>
            <span data-live-break-info>${snap.onBreak ? `Break actual: ${formatStopwatch(snap.activeBreakSec)}` : `Breaks: ${breaksSummary}`}</span>
          </div>
        </div>

        <div class="punch-actions-grid">
          ${snap.onBreak
            ? `<button type="button" class="btn btn-lg btn-green btn-full-mobile" data-action-breakout>BREAK OUT · Volver al turno</button>`
            : `<button type="button" class="btn btn-lg btn-warn" data-action-breakin>BREAK IN · Iniciar Break</button>`
          }
          <button type="button" class="btn btn-lg btn-primary ${snap.onBreak ? "btn-full-mobile" : ""}" data-action-checkout>
            CHECK OUT · Salir y Guardar
          </button>
          <button type="button" class="btn btn-sm" data-action-cancel-punch>Cancelar fichada</button>
        </div>
      </div>
    `;
  }

  function renderLivePunchBoxes() {
    const dBox = document.getElementById("dash-live-punch-box");
    const tBox = document.getElementById("tracker-live-punch-box");
    if (dBox) dBox.innerHTML = buildLivePunchHtml("dash");
    if (tBox) tBox.innerHTML = buildLivePunchHtml("trk");
  }

  function tickLivePunchDigits() {
    if (!state.livePunch.active) return;
    const snap = computeLivePunchSnapshot();
    document.querySelectorAll("[data-live-timer]").forEach((el) => {
      el.textContent = formatStopwatch(snap.netSec);
    });
    document.querySelectorAll("[data-live-pay]").forEach((el) => {
      el.textContent = formatUsdExact(snap.livePay);
    });
    if (snap.onBreak) {
      document.querySelectorAll("[data-live-break-info]").forEach((el) => {
        el.textContent = `Break actual: ${formatStopwatch(snap.activeBreakSec)}`;
      });
    }
    updateClockBanner();
  }

  function updateClockBanner() {
    const mt = getMountainNow();
    const dayObj = DAYS.find((d) => d.index === mt.dayIdx) || DAYS[0];
    const clockEl = document.getElementById("mt-clock");
    if (clockEl) {
      clockEl.textContent = `${dayObj.short} ${mt.hhmm}`;
    }

    const dotEl = document.getElementById("top-live-dot");
    const bannerEl = document.getElementById("next-shift-banner");
    if (!bannerEl) return;

    if (state.livePunch.active) {
      const snap = computeLivePunchSnapshot();
      const j = JOBS[state.livePunch.job] || JOBS.kjus;
      dotEl?.classList.add("is-pulsing");
      bannerEl.classList.add("is-live-punch");
      bannerEl.textContent = `${snap.onBreak ? "BREAK" : "EN TURNO"} ${j.short} · ${formatStopwatch(snap.netSec)} (${formatUsdExact(snap.livePay)})`;
      return;
    }

    dotEl?.classList.remove("is-pulsing");
    bannerEl.classList.remove("is-live-punch");

    const todayDate = parseIsoDate(mt.isoToday);
    let banner = "Sin turnos próximos";

    for (let offset = 0; offset < 7; offset++) {
      const checkDate = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + offset);
      const info = shiftsForDate(checkDate);
      const workShifts = info.shifts.filter((s) => s.job !== "julia");

      for (const s of workShifts) {
        const sMin = parseMinutes(s.start);
        const eMin = parseMinutes(s.end);
        if (offset === 0 && mt.totalMin >= sMin && mt.totalMin < eMin) {
          const rem = eMin - mt.totalMin;
          banner = `Agenda: ${JOBS[s.job].short} (${Math.floor(rem / 60)}h ${rem % 60}m rest.)`;
          offset = 99;
          break;
        }
        if (offset > 0 || sMin > mt.totalMin) {
          const diff = offset * 1440 + sMin - mt.totalMin;
          const when = offset === 0 ? "Hoy" : offset === 1 ? "Mañana" : info.dayObj.short;
          banner = `Próx: ${JOBS[s.job].short} · ${when} ${s.start} (${Math.floor(diff / 60)}h ${diff % 60}m)`;
          offset = 99;
          break;
        }
      }
    }
    bannerEl.textContent = banner;
  }

  // ==================== TABS ====================
  function switchTab(tabId, resetScroll) {
    state.activeTab = tabId;
    saveState();
    ["dashboard", "tracker", "schedule", "kjus", "sales"].forEach((id) => {
      document.getElementById("view-" + id)?.classList.toggle("hidden", id !== tabId);
    });
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      if (btn.getAttribute("data-nav") === tabId) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    if (resetScroll) {
      window.scrollTo(0, 0);
    }
  }

  // ==================== PAY-WEEK CYCLE HELPERS (THURSDAY PAYDAY) ====================
  function getPayWeekRangeForDate(dateObj, mode) {
    const dow = dateObj.getDay(); // 0 Sun .. 6 Sat
    let startOffset = 0;
    if (mode === "mon-sun") {
      startOffset = dow === 0 ? -6 : 1 - dow;
    } else if (mode === "thu-wed") {
      startOffset = dow >= 4 ? 4 - dow : -(dow + 3);
    } else {
      // sun-sat
      startOffset = -dow;
    }
    const start = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + startOffset);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);

    // Next Thursday payday on or after week end
    const endDow = end.getDay();
    const daysToThu = (4 - endDow + 7) % 7 || (mode === "thu-wed" ? 1 : 4);
    const paydayThu = new Date(end.getFullYear(), end.getMonth(), end.getDate() + (endDow === 3 ? 1 : daysToThu));
    return { start, end, startIso: toIsoDate(start), endIso: toIsoDate(end), paydayIso: toIsoDate(paydayThu) };
  }

  function summarizeTimeLogs(logs) {
    let kjusH = 0, kjusUsd = 0, kjusUnpaidH = 0, kjusUnpaidUsd = 0;
    let hyattH = 0, hyattBase = 0, hyattTipsRec = 0, hyattTipsOwed = 0;
    let mooseH = 0, mooseUsd = 0;
    let pendingSystemCount = 0;

    logs.forEach((l) => {
      const h = Number(l.netHours) || 0;
      const base = Number(l.basePay) || h * (Number(l.hourlyRate) || rateForJob(l.job));
      const tRec = Number(l.tipsReceived) || 0;
      const tOwed = l.tipsSettled ? 0 : Math.max(0, (Number(l.tipsExpected) || 0) - tRec);

      if (l.systemStatus === "pending_system") pendingSystemCount += 1;

      if (l.job === "kjus") {
        kjusH += h;
        kjusUsd += base;
        if (l.systemStatus !== "paid") {
          kjusUnpaidH += h;
          kjusUnpaidUsd += base;
        }
      } else if (l.job === "hyatt") {
        hyattH += h;
        hyattBase += base;
        hyattTipsRec += tRec;
        hyattTipsOwed += tOwed;
      } else if (l.job === "moose") {
        mooseH += h;
        mooseUsd += base + tRec;
      }
    });

    return {
      kjusH, kjusUsd, kjusUnpaidH, kjusUnpaidUsd,
      hyattH, hyattBase, hyattTipsRec, hyattTipsOwed,
      mooseH, mooseUsd,
      totalH: kjusH + hyattH + mooseH,
      totalUsd: kjusUsd + hyattBase + hyattTipsRec + mooseUsd,
      pendingSystemCount
    };
  }

  // ==================== TAB 1: GENERAL WEEKLY DASHBOARD ====================
  function renderDashboard() {
    renderLivePunchBoxes();

    const mt = getMountainNow();
    const baseSun = new Date(2026, 11, 27);
    const wkStart = new Date(baseSun.getFullYear(), baseSun.getMonth(), baseSun.getDate() + state.dashWeekOffset * 7);
    const wkEnd = new Date(wkStart.getFullYear(), wkStart.getMonth(), wkStart.getDate() + 6);
    const wkStartIso = toIsoDate(wkStart);
    const wkEndIso = toIsoDate(wkEnd);

    document.getElementById("dash-week-label").textContent =
      `${wkStart.getDate()} ${MONTHS_ES[wkStart.getMonth()]} – ${wkEnd.getDate()} ${MONTHS_ES[wkEnd.getMonth()]}`;

    // Compute planned hours/pay vs actual logged hours/pay for this displayed week
    let plannedH = 0, plannedUsd = 0, plannedKjusH = 0, plannedKjusUsd = 0;
    const weekDaysData = [];

    for (let i = 0; i < 7; i++) {
      const cur = new Date(wkStart.getFullYear(), wkStart.getMonth(), wkStart.getDate() + i);
      const iso = toIsoDate(cur);
      const plan = shiftsForDate(cur);
      const dayLogs = logsForDate(iso);

      plannedH += plan.hours;
      plannedUsd += plan.usd;
      plan.shifts.forEach((s) => {
        if (s.job === "kjus") {
          const h = shiftDurationHours(s);
          plannedKjusH += h;
          plannedKjusUsd += h * state.rates.kjus;
        }
      });

      weekDaysData.push({ cur, iso, plan, dayLogs });
    }

    const wkLogs = (state.timeLogs || []).filter((l) => l.dateIso >= wkStartIso && l.dateIso <= wkEndIso);
    const wkSum = summarizeTimeLogs(wkLogs);
    const allSum = summarizeTimeLogs(state.timeLogs || []);

    // Current Thursday pay cycle for KJUS
    const payCycle = getPayWeekRangeForDate(parseIsoDate(mt.isoToday), state.payCycleMode);
    const cycleKjusLogs = (state.timeLogs || []).filter(
      (l) => l.job === "kjus" && l.dateIso >= payCycle.startIso && l.dateIso <= payCycle.endIso
    );
    const cycleKjusSum = summarizeTimeLogs(cycleKjusLogs);

    const pct = plannedH > 0 ? Math.min(100, Math.round((wkSum.totalH / plannedH) * 100)) : 0;

    document.getElementById("dash-kpi-grid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Horas Semana (Real vs Plan)</div>
        <div class="kpi-val">${formatHours(wkSum.totalH)} <span style="font-size:0.9rem;font-weight:500;color:var(--muted);">/ ${formatHours(plannedH)}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
        <div class="kpi-sub">${wkLogs.length} turnos fichados · ${pct}% de la agenda</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">KJUS · Pago Jueves ($26/h)</div>
        <div class="kpi-val">${formatUsdExact(allSum.kjusUnpaidUsd || cycleKjusSum.kjusUsd)}</div>
        <div class="kpi-sub">
          ${allSum.kjusUnpaidH > 0
            ? `<strong>${formatHours(allSum.kjusUnpaidH)}</strong> sin cobrar (Ciclo actual: ${formatHours(cycleKjusSum.kjusH)})`
            : `Agenda KJUS esta sem: ${formatHours(plannedKjusH)} (~${formatUsd(plannedKjusUsd)})`
          }
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">Park Hyatt + Tips IRD</div>
        <div class="kpi-val">${formatUsd(wkSum.hyattBase + wkSum.hyattTipsRec)}</div>
        <div class="kpi-sub">
          ${allSum.hyattTipsOwed > 0
            ? `<strong style="color:var(--accent);">Compañeros te deben: ${formatUsdExact(allSum.hyattTipsOwed)}</strong>`
            : `${formatHours(wkSum.hyattH)} fichadas · Tips al día ✓`
          }
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">Balance Semana Total</div>
        <div class="kpi-val">${wkSum.totalUsd > 0 ? formatUsd(wkSum.totalUsd) : formatUsd(plannedUsd)}</div>
        <div class="kpi-sub">
          ${wkSum.totalUsd > 0
            ? `Fichado real ( Meta agenda: ~${formatUsd(plannedUsd)} )`
            : `Proyectado agenda (${allSum.pendingSystemCount} turnos sin sistema)`
          }
        </div>
      </div>
    `;

    // Mobile 7-day strip
    document.getElementById("dash-week-strip").innerHTML = weekDaysData.map(({ cur, iso, plan, dayLogs }) => {
      const isToday = iso === mt.isoToday;
      const isSel = iso === state.dashSelectedIso;
      const isThu = cur.getDay() === 4;
      const dots = plan.shifts.filter((s) => s.job !== "julia").slice(0, 3).map((s) =>
        `<span class="mw-dot" style="background:${(JOBS[s.job] || JOBS.kjus).dotColor};"></span>`
      ).join("");

      return `
        <button type="button" class="mw-day-btn ${isToday ? "is-today" : ""} ${isSel ? "is-selected" : ""}" data-dash-pick-day="${iso}">
          <span class="mw-dow">${plan.dayObj.letter}${isThu ? "$" : ""}</span>
          <span class="mw-num">${cur.getDate()}</span>
          <span class="mw-dots">${dots}</span>
          <span class="mono" style="font-size:0.625rem;opacity:0.85;">${dayLogs.length ? formatHours(dayLogs.reduce((a, b) => a + (Number(b.netHours) || 0), 0)) : formatHours(plan.hours)}</span>
        </button>
      `;
    }).join("");

    // Day-by-day cards combining Planned Agenda + Actual TimeLogs + 1-tap "Registrar este turno"
    document.getElementById("dash-week-cards").innerHTML = weekDaysData.map(({ cur, iso, plan, dayLogs }) => {
      const isToday = iso === mt.isoToday;
      const isThu = cur.getDay() === 4;
      const isJan5 = iso === "2027-01-05";
      const isJan6 = iso === "2027-01-06";

      const planPills = plan.shifts.length
        ? plan.shifts.map((s) => {
            const j = JOBS[s.job] || JOBS.kjus;
            const alreadyLogged = dayLogs.some((l) => l.job === s.job);
            return `
              <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="tag ${j.cls}" style="font-weight:600;">${s.start}–${s.end} ${escapeHtml(j.short)}</span>
                ${s.job !== "julia" && !alreadyLogged
                  ? `<button type="button" class="btn btn-sm" style="min-height:28px;padding:0 10px;font-size:0.71875rem;" data-quick-log-shift="${iso}|${s.job}|${s.start}|${s.end}">✓ Registrar horas</button>`
                  : ""
                }
              </div>
            `;
          }).join("")
        : `<span style="font-size:0.8125rem;color:var(--muted);">Sin turnos agendados</span>`;

      const actualHtml = dayLogs.length
        ? dayLogs.map((l) => {
            const j = JOBS[l.job] || JOBS.kjus;
            const tOwed = l.tipsSettled ? 0 : Math.max(0, (Number(l.tipsExpected) || 0) - (Number(l.tipsReceived) || 0));
            const photosCount = (l.photoIds || []).length;
            return `
              <div style="font-size:0.8125rem;display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:3px;">
                <span class="tag tag-green">✓ Fichado ${escapeHtml(j.short)}: ${formatHours(l.netHours)} (${formatUsdExact(l.basePay)})</span>
                ${Number(l.tipsReceived) > 0 ? `<span class="tag">+Tips $${l.tipsReceived}</span>` : ""}
                ${tOwed > 0 ? `<span class="tag tag-warn">Deben $${tOwed}</span>` : ""}
                ${photosCount > 0 ? `<span class="tag">${photosCount} foto${photosCount > 1 ? "s" : ""}</span>` : ""}
                <button type="button" class="mono" style="border:0;background:transparent;color:var(--accent);text-decoration:underline;cursor:pointer;font-size:0.75rem;" data-edit-log="${l.id}">Editar</button>
              </div>
            `;
          }).join("")
        : `<span style="font-size:0.78125rem;color:var(--muted);">Aún sin horas fichadas este día</span>`;

      return `
        <article class="dash-day-card ${isToday ? "is-today" : ""}" id="dash-card-${iso}">
          <div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong>${plan.dayObj.name} ${cur.getDate()} ${MONTHS_ES[cur.getMonth()]}</strong>
              ${isToday ? `<span class="today-pill">HOY</span>` : ""}
              ${isThu ? `<span class="tag tag-green">JUEVES PAGO</span>` : ""}
              ${isJan5 ? `<span class="tag tag-accent">FIN MOOSE</span>` : ""}
              ${isJan6 ? `<span class="tag tag-green">NUEVA FASE</span>` : ""}
            </div>
            <div class="mono" style="font-size:0.75rem;color:var(--muted);margin-top:2px;">
              Agenda: ${formatHours(plan.hours)} (~${formatUsd(plan.usd)})
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:6px;">${planPills}</div>

          <div>${actualHtml}</div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
            <button type="button" class="btn btn-sm" data-open-backfill-date="${iso}">+ Cargar manual</button>
          </div>
        </article>
      `;
    }).join("");
  }

  // ==================== TAB 2: TRACKER, PAST-DAYS BACKFILL, HYATT TIPS & THURSDAY PAYDAY ====================
  function computeBackfillPreview() {
    const job = document.getElementById("bf-job").value;
    const cin = document.getElementById("bf-in").value;
    const cout = document.getElementById("bf-out").value;
    const bin = document.getElementById("bf-break-in").value;
    const bout = document.getElementById("bf-break-out").value;
    let bMins = Number(document.getElementById("bf-break-mins").value) || 0;

    if (bin && bout) {
      let diffB = parseMinutes(bout) - parseMinutes(bin);
      if (diffB < 0) diffB += 1440;
      bMins = diffB;
      document.getElementById("bf-break-mins").value = String(bMins);
    }

    const directStr = document.getElementById("bf-direct-hours").value.trim();
    let netHours = 0;
    if (directStr !== "" && !Number.isNaN(Number(directStr))) {
      netHours = Math.max(0, Number(directStr));
    } else if (cin && cout) {
      let diff = parseMinutes(cout) - parseMinutes(cin);
      if (diff < 0) diff += 1440;
      netHours = Math.max(0, Math.round(((diff - bMins) / 60) * 100) / 100);
    }

    const rate = Number(document.getElementById("bf-rate").value) || rateForJob(job);
    const basePay = Math.round(netHours * rate * 100) / 100;
    const tExp = Number(document.getElementById("bf-tips-exp").value) || 0;
    const tRec = Number(document.getElementById("bf-tips-rec").value) || 0;
    const tOwed = Math.max(0, Math.round((tExp - tRec) * 100) / 100);

    const prevEl = document.getElementById("bf-live-preview");
    if (prevEl) {
      prevEl.textContent = `${formatHours(netHours)} × $${rate} = ${formatUsdExact(basePay)}${tExp || tRec ? ` · Tips: $${tRec}${tOwed > 0 ? ` (Me deben $${tOwed})` : ""}` : ""}`;
    }

    return { job, cin, cout, bin, bout, bMins, netHours, rate, basePay, tExp, tRec, tOwed };
  }

  function renderPendingFormPhotos() {
    const box = document.getElementById("bf-pending-thumbs");
    if (!box) return;
    if (!pendingFormPhotos.length) {
      box.innerHTML = "";
      return;
    }
    box.innerHTML = pendingFormPhotos.map((ph) => `
      <div style="position:relative;">
        <button type="button" class="proof-thumb-btn" data-open-photo="${ph.id}" title="${escapeAttr(ph.name)}">
          <img src="${ph.dataUrl}" alt="Captura" />
        </button>
        <button type="button" data-remove-pending-photo="${ph.id}" style="position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;border:1px solid var(--line-strong);background:var(--cta);color:var(--cta-ink);font-size:11px;cursor:pointer;line-height:1;">&times;</button>
      </div>
    `).join("");
  }

  function resetBackfillForm(presetJob, presetDateIso, presetIn, presetOut) {
    editingLogId = null;
    pendingFormPhotos = [];
    const mt = getMountainNow();
    const job = presetJob || "kjus";
    document.getElementById("bf-form-title").textContent = "Cargar horas (día anterior o turno manual)";
    document.getElementById("btn-bf-cancel-edit").classList.add("hidden");
    document.getElementById("bf-job").value = job;
    document.getElementById("bf-date").value = presetDateIso || mt.isoToday;
    document.getElementById("bf-sys-status").value = "pending_system";
    document.getElementById("bf-in").value = presetIn || (job === "hyatt" ? "06:30" : job === "moose" ? "16:00" : "09:45");
    document.getElementById("bf-out").value = presetOut || (job === "hyatt" ? "15:00" : job === "moose" ? "21:30" : "19:00");
    document.getElementById("bf-break-in").value = "";
    document.getElementById("bf-break-out").value = "";
    document.getElementById("bf-break-mins").value = job === "hyatt" && state.deductHyattBreak ? "30" : "0";
    document.getElementById("bf-direct-hours").value = "";
    document.getElementById("bf-rate").value = String(rateForJob(job));
    document.getElementById("bf-tips-exp").value = "0";
    document.getElementById("bf-tips-rec").value = "0";
    document.getElementById("bf-coworker").value = "";
    document.getElementById("bf-note").value = "";
    document.getElementById("bf-photos").value = "";
    renderPendingFormPhotos();
    computeBackfillPreview();
  }

  function loadLogIntoBackfillForm(logId) {
    const log = (state.timeLogs || []).find((l) => l.id === logId);
    if (!log) return;
    editingLogId = log.id;
    pendingFormPhotos = (log.photoIds || []).map((pid) => PHOTO_CACHE.get(pid)).filter(Boolean);

    document.getElementById("bf-form-title").textContent = `Editando turno · ${formatShortDateEs(log.dateIso)} (${JOBS[log.job]?.short || log.job})`;
    document.getElementById("btn-bf-cancel-edit").classList.remove("hidden");
    document.getElementById("bf-job").value = log.job;
    document.getElementById("bf-date").value = log.dateIso;
    document.getElementById("bf-sys-status").value = log.systemStatus || "pending_system";
    document.getElementById("bf-in").value = log.checkIn || "09:45";
    document.getElementById("bf-out").value = log.checkOut || "19:00";
    const firstBr = (log.breaks || [])[0];
    document.getElementById("bf-break-in").value = firstBr ? firstBr.inHhmm : "";
    document.getElementById("bf-break-out").value = firstBr ? firstBr.outHhmm : "";
    document.getElementById("bf-break-mins").value = String(log.breakMins || 0);
    document.getElementById("bf-direct-hours").value = String(log.netHours || "");
    document.getElementById("bf-rate").value = String(log.hourlyRate || rateForJob(log.job));
    document.getElementById("bf-tips-exp").value = String(log.tipsExpected || 0);
    document.getElementById("bf-tips-rec").value = String(log.tipsReceived || 0);
    document.getElementById("bf-coworker").value = log.coworkerName || "";
    document.getElementById("bf-note").value = log.note || "";
    renderPendingFormPhotos();
    computeBackfillPreview();
    document.getElementById("backfill-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function saveBackfillForm(stepBackOneDay) {
    const calc = computeBackfillPreview();
    const dateIso = document.getElementById("bf-date").value || getMountainNow().isoToday;
    if (calc.netHours <= 0 && calc.tExp <= 0 && calc.tRec <= 0) {
      showToast("Revisá la hora de entrada/salida o ingresá las horas trabajadas");
      return;
    }

    for (const ph of pendingFormPhotos) {
      await savePhotoRecord(ph);
    }

    const breaksArr = calc.bin && calc.bout
      ? [{ inHhmm: calc.bin, outHhmm: calc.bout, mins: calc.bMins }]
      : [];

    const record = {
      id: editingLogId || ("log_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5)),
      dateIso,
      job: calc.job,
      checkIn: calc.cin || "",
      checkOut: calc.cout || "",
      breaks: breaksArr,
      breakMins: calc.bMins,
      netHours: calc.netHours,
      hourlyRate: calc.rate,
      basePay: calc.basePay,
      tipsExpected: calc.tExp,
      tipsReceived: calc.tRec,
      tipsOwed: calc.tOwed,
      coworkerName: document.getElementById("bf-coworker").value.trim(),
      tipsSettled: calc.tOwed <= 0,
      systemStatus: document.getElementById("bf-sys-status").value,
      note: document.getElementById("bf-note").value.trim(),
      photoIds: pendingFormPhotos.map((p) => p.id),
      createdAt: new Date().toISOString()
    };

    if (editingLogId) {
      state.timeLogs = state.timeLogs.map((l) => (l.id === editingLogId ? record : l));
    } else {
      state.timeLogs.unshift(record);
    }

    // Sort logs newest date first
    state.timeLogs.sort((a, b) => (b.dateIso + (b.checkIn || "")).localeCompare(a.dateIso + (a.checkIn || "")));
    saveState();

    let nextDate = dateIso;
    if (stepBackOneDay) {
      const d = parseIsoDate(dateIso);
      const prev = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
      nextDate = toIsoDate(prev);
    }

    resetBackfillForm(calc.job, nextDate, calc.cin, calc.cout);
    renderAll();
    showToast(stepBackOneDay
      ? `Guardado (${formatShortDateEs(dateIso)}) — fecha lista en ${formatShortDateEs(nextDate)}`
      : `Registro guardado: ${formatShortDateEs(dateIso)} · ${formatHours(calc.netHours)} (${formatUsdExact(calc.basePay)})`
    );
  }

  function renderTipSplitCalculator() {
    const pool = Number(document.getElementById("tc-pool").value) || 0;
    const people = Math.max(0.5, Number(document.getElementById("tc-people").value) || 1);
    const pct = Number(document.getElementById("tc-my-pct").value) || 100;
    const already = Number(document.getElementById("tc-already").value) || 0;

    const myShare = Math.round(((pool / people) * (pct / 100)) * 100) / 100;
    const owed = Math.max(0, Math.round((myShare - already) * 100) / 100);

    document.getElementById("tc-output").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;">
        <span>Tu parte exacta de tips: <strong class="mono">${formatUsdExact(myShare)}</strong></span>
        <span>Ya recibiste: <strong class="mono">${formatUsdExact(already)}</strong></span>
      </div>
      <div style="margin-top:6px;font-size:1rem;color:var(--accent);">
        <strong>Tus compañeros te deben pasar: <span class="mono">${formatUsdExact(owed)}</span></strong>
      </div>
    `;
    return { myShare, already, owed };
  }

  function renderPhotoThumbsForLog(log) {
    const ids = log.photoIds || [];
    if (!ids.length) return "";
    const btns = ids.map((pid) => {
      const ph = PHOTO_CACHE.get(pid);
      if (!ph) return "";
      return `
        <button type="button" class="proof-thumb-btn" data-open-photo="${ph.id}" data-photo-log="${log.id}" title="Ver captura pantalla completa">
          <img src="${ph.dataUrl}" alt="Comprobante" />
        </button>
      `;
    }).join("");
    return btns ? `<div class="proof-strip">${btns}</div>` : "";
  }

  function renderPaydayPanels() {
    const mt = getMountainNow();
    const taxMult = 1 - ((Number(state.taxEstPct) || 0) / 100);
    const taxNote = Number(state.taxEstPct) > 0 ? `Neto est. (-${state.taxEstPct}%)` : "Bruto exacto (Paystub)";

    const kjusLogs = (state.timeLogs || []).filter((l) => l.job === "kjus");
    const hyattLogs = (state.timeLogs || []).filter((l) => l.job === "hyatt");

    // Group KJUS logs by Thursday pay cycle weeks
    const kjusWeeksMap = new Map();
    kjusLogs.forEach((l) => {
      const rng = getPayWeekRangeForDate(parseIsoDate(l.dateIso), state.payCycleMode);
      const key = rng.startIso;
      if (!kjusWeeksMap.has(key)) {
        kjusWeeksMap.set(key, { ...rng, logs: [] });
      }
      kjusWeeksMap.get(key).logs.push(l);
    });

    const curCycle = getPayWeekRangeForDate(parseIsoDate(mt.isoToday), state.payCycleMode);
    if (!kjusWeeksMap.has(curCycle.startIso)) {
      kjusWeeksMap.set(curCycle.startIso, { ...curCycle, logs: [] });
    }

    const kjusWeeks = Array.from(kjusWeeksMap.values()).sort((a, b) => b.startIso.localeCompare(a.startIso));
    const kjusAll = summarizeTimeLogs(kjusLogs);
    const hyattAll = summarizeTimeLogs(hyattLogs);

    const kjusWeeksHtml = kjusWeeks.map((wk) => {
      const s = summarizeTimeLogs(wk.logs);
      const regH = Math.min(40, s.kjusH);
      const otH = Math.max(0, s.kjusH - 40);
      const otBonus = otH * (state.rates.kjus * 0.5);
      const grossWithOt = s.kjusUsd + otBonus;
      const displayPay = grossWithOt * taxMult;
      const allPaid = wk.logs.length > 0 && wk.logs.every((l) => l.systemStatus === "paid");

      return `
        <div class="day-row" style="grid-template-columns:minmax(0, 1fr);">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <strong>Semana ${formatShortDateEs(wk.startIso)} &rarr; ${formatShortDateEs(wk.endIso)}</strong>
              <span class="tag ${allPaid ? "tag-green" : "tag-accent"}" style="margin-left:6px;">
                Cobro: ${formatShortDateEs(wk.paydayIso)}
              </span>
              <div style="font-size:0.8125rem;color:var(--ink-soft);margin-top:3px;">
                ${wk.logs.length} turnos fichados · <strong>${formatHours(s.kjusH)}</strong> (${otH > 0 ? `${formatHours(regH)} reg + ${formatHours(otH)} overtime 1.5x` : "horas regulares"})
              </div>
            </div>
            <div style="text-align:right;">
              <div class="mono" style="font-size:1.25rem;font-weight:700;">${formatUsdExact(displayPay)}</div>
              <div class="mono" style="font-size:0.71875rem;color:var(--muted);">${taxNote}</div>
            </div>
          </div>
          ${wk.logs.length ? `
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button type="button" class="btn btn-sm ${allPaid ? "" : "btn-green"}" data-mark-week-paid="${wk.startIso}|${wk.endIso}">
                ${allPaid ? "Semana ya marcada Cobrada ✓" : "Marcar este Jueves como Cobrado ✓"}
              </button>
            </div>
          ` : `<span style="font-size:0.8125rem;color:var(--muted);">Sin turnos cargados todavía en este corte — usá «Fichar & Cargar Días» para sumar días trabajados.</span>`}
        </div>
      `;
    }).join("");

    const owedTipsLogs = (state.timeLogs || []).filter((l) => !l.tipsSettled && ((Number(l.tipsExpected) || 0) - (Number(l.tipsReceived) || 0)) > 0);
    const owedListHtml = owedTipsLogs.length
      ? owedTipsLogs.map((l) => {
          const debt = Math.max(0, (Number(l.tipsExpected) || 0) - (Number(l.tipsReceived) || 0));
          return `
            <div class="day-row" style="grid-template-columns:minmax(0,1fr) auto;">
              <div>
                <strong>${formatShortDateEs(l.dateIso)} · ${escapeHtml(JOBS[l.job]?.short || l.job)}</strong>
                <div style="font-size:0.84375rem;color:var(--ink-soft);">
                  Deben pasarte: <strong class="mono" style="color:var(--accent);">${formatUsdExact(debt)}</strong>
                  (Esperado $${l.tipsExpected} · Recibido $${l.tipsReceived})
                  ${l.coworkerName ? ` · Compañero/a: <strong>${escapeHtml(l.coworkerName)}</strong>` : ""}
                </div>
                ${renderPhotoThumbsForLog(l)}
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-green" data-settle-tip="${l.id}">Ya me pagaron ✓</button>
                <button type="button" class="btn btn-sm" data-edit-log="${l.id}">Editar</button>
              </div>
            </div>
          `;
        }).join("")
      : `<p style="font-size:0.84375rem;color:var(--muted);padding:10px 0;">No tenés tips pendientes de compañeros en este momento.</p>`;

    document.getElementById("payday-summary-panels").innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">KJUS · Total sin cobrar aún</div>
          <div class="kpi-val">${formatUsdExact(kjusAll.kjusUnpaidUsd * taxMult)}</div>
          <div class="kpi-sub">${formatHours(kjusAll.kjusUnpaidH)} acumuladas a $26/h (${taxNote})</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">KJUS · Histórico Total Fichado</div>
          <div class="kpi-val">${formatHours(kjusAll.kjusH)}</div>
          <div class="kpi-sub">Bruto total: ${formatUsdExact(kjusAll.kjusUsd)} en ${kjusLogs.length} turnos</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Park Hyatt · Horas + Tips Recibidas</div>
          <div class="kpi-val">${formatUsdExact((hyattAll.hyattBase * taxMult) + hyattAll.hyattTipsRec)}</div>
          <div class="kpi-sub">${formatHours(hyattAll.hyattH)} base (${formatUsdExact(hyattAll.hyattBase)}) + Tips $${Math.round(hyattAll.hyattTipsRec)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Tips que me deben compañeros</div>
          <div class="kpi-val" style="color:var(--accent);">${formatUsdExact(hyattAll.hyattTipsOwed)}</div>
          <div class="kpi-sub">${owedTipsLogs.length} turno(s) con reparto pendiente</div>
        </div>
      </div>

      <div class="split-grid" style="margin-top:0;">
        <div class="surface surface-pad">
          <h2 class="section-title" style="margin-top:0;">KJUS · Liquidación Semanal de los Jueves</h2>
          <div class="hairline-list">${kjusWeeksHtml}</div>
        </div>

        <div class="surface surface-pad">
          <h2 class="section-title" style="margin-top:0;">Park Hyatt · Control de Tips Pendientes &amp; Respaldo</h2>
          <div class="hairline-list">${owedListHtml}</div>
        </div>
      </div>
    `;
  }

  function buildFormalPayrollReport(targetJob) {
    const logs = (state.timeLogs || [])
      .filter((l) => l.job === targetJob && (targetJob === "hyatt" || l.systemStatus !== "paid"))
      .slice()
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso));

    const jName = targetJob === "kjus" ? "KJUS Beaver Creek" : "Park Hyatt Beaver Creek (IRD)";
    if (!logs.length) {
      return `Hi! Here is my shift log for ${jName}—no pending unpaid shifts currently logged.`;
    }

    let totalH = 0;
    let totalBase = 0;
    let totalOwedTips = 0;
    const rows = logs.map((l) => {
      totalH += Number(l.netHours) || 0;
      totalBase += Number(l.basePay) || 0;
      const debt = l.tipsSettled ? 0 : Math.max(0, (Number(l.tipsExpected) || 0) - (Number(l.tipsReceived) || 0));
      totalOwedTips += debt;
      const brTxt = l.breakMins ? ` (Break: ${l.breakMins}m)` : "";
      const tipTxt = targetJob === "hyatt" && (l.tipsExpected || l.tipsReceived)
        ? ` | Tips rec: $${l.tipsReceived || 0}${debt ? ` (Owed: $${debt} - ${l.coworkerName || "pool"})` : ""}`
        : "";
      const phTxt = (l.photoIds || []).length ? ` [${l.photoIds.length} photo proof saved]` : "";
      return `• ${l.dateIso}: In ${l.checkIn || "--"} -> Out ${l.checkOut || "--"}${brTxt} = ${l.netHours} hrs ($${Number(l.basePay).toFixed(2)})${tipTxt}${l.note ? ` — ${l.note}` : ""}${phTxt}`;
    }).join("\n");

    return `Hi! Here is my exact Check-In / Break / Check-Out log for ${jName} (Liam Courtot):\n\n${rows}\n\nTotal Net Hours: ${totalH.toFixed(2)} hrs\nExpected Gross Base Pay: $${totalBase.toFixed(2)}${totalOwedTips > 0 ? `\nPending Coworker Tips: $${totalOwedTips.toFixed(2)}` : ""}\n\nThank you!`;
  }

  function renderTrackerTab() {
    document.querySelectorAll("[data-trk-view]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-trk-view") === state.trackerView));
    });
    ["clock", "payday", "history"].forEach((v) => {
      document.getElementById("trk-subview-" + v)?.classList.toggle("hidden", v !== state.trackerView);
    });

    renderLivePunchBoxes();
    computeBackfillPreview();
    renderTipSplitCalculator();

    document.getElementById("pay-cycle-mode").value = state.payCycleMode;
    document.getElementById("tax-est-pct").value = String(state.taxEstPct);

    // Recent 5 logs mini list
    const recent = (state.timeLogs || []).slice(0, 5);
    const miniBox = document.getElementById("recent-logs-mini");
    if (!recent.length) {
      miniBox.innerHTML = `<p style="font-size:0.84375rem;color:var(--muted);">Todavía no cargaste días trabajados. Usá el formulario de la izquierda para anotar tus horas anteriores de KJUS o Hyatt.</p>`;
    } else {
      miniBox.innerHTML = `<div class="hairline-list">${recent.map((l) => {
        const j = JOBS[l.job] || JOBS.kjus;
        const debt = l.tipsSettled ? 0 : Math.max(0, (Number(l.tipsExpected) || 0) - (Number(l.tipsReceived) || 0));
        return `
          <div style="padding:10px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <strong>${formatShortDateEs(l.dateIso)} · ${escapeHtml(j.short)}</strong>
              <div class="mono" style="font-size:0.75rem;color:var(--ink-soft);">
                ${l.checkIn || "--"}–${l.checkOut || "--"}${l.breakMins ? ` (-${l.breakMins}m break)` : ""} · <strong>${formatHours(l.netHours)}</strong> · ${formatUsdExact(l.basePay)}
                ${debt > 0 ? ` · <span style="color:var(--accent);">Deben tip $${debt}</span>` : ""}
              </div>
              ${renderPhotoThumbsForLog(l)}
            </div>
            <button type="button" class="btn btn-sm" data-edit-log="${l.id}">Editar</button>
          </div>
        `;
      }).join("")}</div>`;
    }

    renderPaydayPanels();

    // Full filtered history database
    document.querySelectorAll("[data-log-filter]").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-log-filter") === state.logFilter));
    });

    const filtered = (state.timeLogs || []).filter((l) => {
      if (state.logFilter === "kjus") return l.job === "kjus";
      if (state.logFilter === "hyatt") return l.job === "hyatt";
      if (state.logFilter === "pending_system") return l.systemStatus === "pending_system";
      if (state.logFilter === "tips_owed") return !l.tipsSettled && ((Number(l.tipsExpected) || 0) - (Number(l.tipsReceived) || 0)) > 0;
      if (state.logFilter === "with_photo") return (l.photoIds || []).length > 0;
      return true;
    });

    const histBox = document.getElementById("full-history-list");
    if (!filtered.length) {
      histBox.innerHTML = `<p style="padding:18px 0;color:var(--muted);font-size:0.875rem;">No hay registros en este filtro todavía.</p>`;
    } else {
      histBox.innerHTML = `<div class="hairline-list">${filtered.map((l) => {
        const j = JOBS[l.job] || JOBS.kjus;
        const debt = l.tipsSettled ? 0 : Math.max(0, (Number(l.tipsExpected) || 0) - (Number(l.tipsReceived) || 0));
        const sysBadge = l.systemStatus === "paid"
          ? `<span class="tag tag-green">Cobrado ✓</span>`
          : l.systemStatus === "in_system"
          ? `<span class="tag">En sistema</span>`
          : `<span class="tag tag-warn">Falta en sistema</span>`;

        return `
          <div class="log-card">
            <div>
              <strong>${formatShortDateEs(l.dateIso)}</strong>
              <div style="margin-top:4px;"><span class="tag ${j.cls}">${escapeHtml(j.short)}</span></div>
            </div>
            <div>
              <div class="mono" style="font-size:0.84375rem;">
                In <strong>${l.checkIn || "--"}</strong> &rarr; Out <strong>${l.checkOut || "--"}</strong>
                ${l.breakMins ? ` · Break ${l.breakMins}m` : ""}
              </div>
              ${(l.tipsExpected || l.tipsReceived) ? `
                <div style="font-size:0.8125rem;margin-top:3px;">
                  Tips recibidas: <strong>$${l.tipsReceived || 0}</strong> / Esperadas: $${l.tipsExpected || 0}
                  ${debt > 0 ? ` · <strong style="color:var(--accent);">Deben $${debt} (${escapeHtml(l.coworkerName || "compañeros")})</strong>` : " · Saldado ✓"}
                </div>
              ` : ""}
              ${l.note ? `<div style="font-size:0.78125rem;color:var(--muted);margin-top:3px;">${escapeHtml(l.note)}</div>` : ""}
              ${renderPhotoThumbsForLog(l)}
            </div>
            <div>
              <div class="mono" style="font-size:1.0625rem;font-weight:700;">${formatHours(l.netHours)} · ${formatUsdExact(l.basePay)}</div>
              <div style="margin-top:4px;">${sysBadge}</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;">
              <button type="button" class="btn btn-sm" data-cycle-log-sys="${l.id}">Estado</button>
              <button type="button" class="btn btn-sm" data-edit-log="${l.id}">Editar</button>
              <button type="button" class="btn btn-sm" data-del-log="${l.id}">Borrar</button>
            </div>
          </div>
        `;
      }).join("")}</div>`;
    }
  }

  // ==================== TAB 3: MOBILE-ADAPTED + DESKTOP SCHEDULE CALENDAR ====================
  function computeWeekStats(sched) {
    const hours = { hyatt: 0, kjus: 0, moose: 0, julia: 0 };
    const counts = { hyatt: 0, kjus: 0, moose: 0, julia: 0 };
    DAYS.forEach((d) => {
      (sched[d.key] || []).forEach((s) => {
        const h = shiftDurationHours(s);
        hours[s.job] = (hours[s.job] || 0) + h;
        counts[s.job] = (counts[s.job] || 0) + 1;
      });
    });

    const hyattTotal = hours.hyatt * state.rates.hyatt + counts.hyatt * state.rates.hyattTipsPerShift;
    const kjusPay = hours.kjus * state.rates.kjus;
    const mooseTotal = hours.moose * state.rates.moose + counts.moose * state.rates.mooseTipsPerShift;
    const workHours = hours.hyatt + hours.kjus + hours.moose;
    const weeklyTotal = hyattTotal + kjusPay + mooseTotal;

    return {
      hours, counts, workHours, hyattTotal, kjusPay, mooseTotal, weeklyTotal,
      biweeklyTotal: weeklyTotal * 2
    };
  }

  function buildGoogleCalUrl(dateObj, shift) {
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (hhmm) => {
      const [h, m] = hhmm.split(":").map(Number);
      return `${dateObj.getFullYear()}${pad(dateObj.getMonth() + 1)}${pad(dateObj.getDate())}T${pad(h)}${pad(m)}00`;
    };
    const job = JOBS[shift.job] || JOBS.kjus;
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${job.label} (${shift.start}–${shift.end})`,
      dates: `${fmt(shift.start)}/${fmt(shift.end)}`,
      ctz: "America/Denver",
      location: job.location,
      details: `${shift.note || "Turno Beaver Creek"} · Recordatorio 1 día antes`
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function renderSchedule() {
    document.querySelectorAll("[data-phase]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-phase") === state.activePhase));
    });
    document.querySelectorAll("[data-sched-view]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-sched-view") === state.schedView));
    });
    document.querySelectorAll("[data-cal-month]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-cal-month") === state.calMonth));
    });

    ["month", "weekgrid", "options"].forEach((v) => {
      document.getElementById("sched-subview-" + v)?.classList.toggle("hidden", v !== state.schedView);
    });

    const sched = state.schedules[state.activePhase];
    const stats = computeWeekStats(sched);

    document.getElementById("schedule-ledger").innerHTML = `
      <div class="ledger-item">
        <div class="ledger-label">${state.activePhase === "phase1" ? "HORAS/SEM (HASTA 5/1)" : "HORAS/SEM (DESDE 6/1)"}</div>
        <div class="ledger-val">${formatHours(stats.workHours)}</div>
        <div class="ledger-sub">Hyatt ${formatHours(stats.hours.hyatt)} · KJUS ${formatHours(stats.hours.kjus)}${stats.hours.moose ? ` · Moose ${formatHours(stats.hours.moose)}` : ""}</div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">SEMANA PLANIFICADA</div>
        <div class="ledger-val">${formatUsd(stats.weeklyTotal)}</div>
        <div class="ledger-sub">Quincena: <strong>${formatUsd(stats.biweeklyTotal)}</strong></div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">MES (4 SEMANAS)</div>
        <div class="ledger-val">${formatUsd(stats.weeklyTotal * 4)}</div>
        <div class="ledger-sub">Hyatt ${formatUsd(stats.hyattTotal)} · KJUS ${formatUsd(stats.kjusPay)}</div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">${state.activePhase === "phase1" ? "BLUE MOOSE (HASTA 5/1)" : "DESDE 6 ENERO"}</div>
        <div class="ledger-val">${state.activePhase === "phase1" ? `${stats.counts.moose} turnos (${formatUsd(stats.mooseTotal)})` : `${stats.counts.julia || 2} tardes libres`}</div>
        <div class="ledger-sub">${state.activePhase === "phase1" ? "Cierra Mar 5 Ene" : "Cero Moose · máx 19:15"}</div>
      </div>
    `;

    renderMonthCalendar();
    renderWeekTimeGrid();
    renderAllOptionsCards();
    renderQuickEditList();
    renderShiftEditor();

    document.getElementById("chk-day-before").checked = Boolean(state.alertOneDayBefore);
    document.getElementById("chk-hyatt-break").checked = Boolean(state.deductHyattBreak);
    document.getElementById("rate-hyatt").value = state.rates.hyatt;
    document.getElementById("tips-hyatt").value = state.rates.hyattTipsPerShift;
    document.getElementById("rate-kjus").value = state.rates.kjus;
    document.getElementById("rate-moose").value = state.rates.moose;
    document.getElementById("tips-moose").value = state.rates.mooseTipsPerShift;
    document.getElementById("alarm-lead").value = String(state.alarmLeadMin);
    document.getElementById("tg-token").value = state.telegram.token || "";
    document.getElementById("tg-chat").value = state.telegram.chatId || "";
    document.getElementById("gist-token").value = state.gist.token || "";
    document.getElementById("gist-id").value = state.gist.id || "";

    const p1 = computeWeekStats(state.schedules.phase1);
    const p2 = computeWeekStats(state.schedules.phase2);
    document.getElementById("phase-insight-note").textContent =
      `Comparativa: Hasta el 5/Ene proyectás ~${formatUsd(p1.weeklyTotal)}/sem (${formatHours(p1.workHours)}). Desde el 6/Ene (sin Blue Moose y con tardes KJUS a $26/h) proyectás ~${formatUsd(p2.weeklyTotal)}/sem (${formatHours(p2.workHours)}).`;
  }

  function renderMonthCalendar() {
    const mt = getMountainNow();
    let start = new Date(2026, 11, 27);
    let numDays = 35;

    if (state.calMonth === "jan-post") {
      start = new Date(2027, 0, 3);
      numDays = 35;
    } else if (state.calMonth === "feb") {
      start = new Date(2027, 0, 31);
      numDays = 28;
    }

    let periodHours = 0;
    let periodUsd = 0;

    const desktopHeads = DAYS.map((d) =>
      `<div class="month-head-cell"><span>${d.short.toUpperCase()}</span><span>${d.hyattOff ? "OFF HYATT" : "HYATT"}</span></div>`
    ).join("");
    const mobileHeads = DAYS.map((d) => `<div class="mm-head">${d.letter}</div>`).join("");

    const desktopCells = [];
    const mobileCells = [];

    for (let i = 0; i < numDays; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = toIsoDate(cur);
      const info = shiftsForDate(cur);
      const dayLogs = logsForDate(iso);

      const isDimmed = state.calMonth === "jan-post" && info.phase === "phase1";
      if (!isDimmed) {
        periodHours += info.hours;
        periodUsd += info.usd;
      }

      const isToday = iso === mt.isoToday;
      const isSelected = iso === state.selectedDateIso;
      const isJan5 = iso === "2027-01-05";
      const isJan6 = iso === "2027-01-06";

      // Mobile compact bars (7 cols fit inside 390px!)
      const mBars = info.shifts.slice(0, 2).map((s) => {
        const j = JOBS[s.job] || JOBS.kjus;
        const shortCode = s.job === "hyatt" ? "HY" : s.job === "kjus" ? "KJ" : s.job === "moose" ? "BM" : "JU";
        return `<span class="mm-bar ${j.cls}">${shortCode} ${s.start.slice(0, 2)}</span>`;
      }).join("");

      mobileCells.push(`
        <button type="button" class="mm-cell ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""} ${isDimmed ? "is-dimmed" : ""}" data-pick-date="${iso}">
          <span class="mm-date">${cur.getDate()}${cur.getDate() === 1 || i === 0 ? ` ${MONTHS_ES[cur.getMonth()].slice(0, 1)}` : ""}</span>
          <div class="mm-bars">${mBars}</div>
        </button>
      `);

      // Desktop detailed cards
      const blocksHtml = info.shifts.map((s) => {
        const j = JOBS[s.job] || JOBS.kjus;
        const pay = shiftUsd(s);
        return `
          <div class="mday-block ${j.cls}">
            <div class="mday-block-time">${s.start}–${s.end} ${pay ? `· ${formatUsd(pay)}` : ""}</div>
            <div class="mday-block-title">${escapeHtml(j.short)}</div>
          </div>
        `;
      }).join("");

      let badge = "";
      if (isToday) badge = `<span class="today-pill">HOY</span>`;
      else if (isJan5) badge = `<span class="tag tag-accent" style="padding:1px 5px;font-size:0.625rem;">FIN MOOSE</span>`;
      else if (isJan6) badge = `<span class="tag tag-green" style="padding:1px 5px;font-size:0.625rem;">DESDE 6/1</span>`;
      else if (dayLogs.length) badge = `<span class="tag tag-green" style="padding:1px 5px;font-size:0.625rem;">✓</span>`;

      desktopCells.push(`
        <button type="button" class="month-day-cell ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""} ${isJan5 || isJan6 ? "is-milestone" : ""} ${isDimmed ? "is-dimmed" : ""}" data-pick-date="${iso}">
          <div class="mday-top">
            <span class="mday-num">${cur.getDate()} ${MONTHS_ES[cur.getMonth()]} ${badge}</span>
            <span class="mday-earn">${formatHours(info.hours)} · ${formatUsd(info.usd)}</span>
          </div>
          ${blocksHtml || `<span style="font-size:0.75rem;color:var(--muted);margin-top:6px;">Día libre</span>`}
        </button>
      `);
    }

    document.getElementById("month-totals-pill").textContent =
      `Total período: ${formatHours(periodHours)} · ~${formatUsd(periodUsd)}`;

    document.getElementById("mobile-month-box").innerHTML = mobileHeads + mobileCells.join("");
    document.getElementById("month-calendar-box").innerHTML =
      `<div class="month-cal-grid">${desktopHeads}${desktopCells.join("")}</div>`;

    renderMonthDayInspector();
  }

  function renderMonthDayInspector() {
    const selDate = parseIsoDate(state.selectedDateIso);
    const iso = toIsoDate(selDate);
    const info = shiftsForDate(selDate);
    const dayLogs = logsForDate(iso);
    const nextDate = new Date(selDate.getFullYear(), selDate.getMonth(), selDate.getDate() + 1);
    const nextInfo = shiftsForDate(nextDate);

    const lastWork = info.shifts.filter((s) => s.job !== "julia").slice(-1)[0];
    const nextFirstWork = nextInfo.shifts.filter((s) => s.job !== "julia")[0];
    let restText = "Mañana sin madrugón";
    if (lastWork && nextFirstWork) {
      const gapMins = (1440 - parseMinutes(lastWork.end)) + parseMinutes(nextFirstWork.start);
      restText = `Descanso hasta mañana (${nextFirstWork.start} ${JOBS[nextFirstWork.job].short}): ${formatHours(gapMins / 60)}`;
    }

    const phaseLabel = info.phase === "phase1" ? "Hasta 5 Ene (con Moose)" : "Desde 6 Ene (Solo Hyatt + KJUS)";
    const cards = info.shifts.length
      ? info.shifts.map((s) => {
          const j = JOBS[s.job] || JOBS.kjus;
          const h = shiftDurationHours(s);
          const pay = shiftUsd(s);
          return `
            <div class="inspector-shift-card ${j.cls}">
              <div class="mono" style="font-size:0.75rem;font-weight:600;">${s.start} – ${s.end} (${formatHours(h)})</div>
              <strong>${escapeHtml(j.label)}</strong>
              <div style="font-size:0.75rem;opacity:0.9;">${pay ? `Est. ${formatUsd(pay)}` : "Tiempo personal"}</div>
              <div style="display:flex;gap:8px;margin-top:4px;font-size:0.71875rem;flex-wrap:wrap;">
                <button type="button" class="mono" style="border:0;background:transparent;color:inherit;text-decoration:underline;padding:0;cursor:pointer;" data-edit-phase="${info.phase}" data-edit-day="${info.dayObj.key}" data-edit-id="${s.id}">Editar</button>
                ${s.job !== "julia" ? `<button type="button" class="mono" style="border:0;background:transparent;color:inherit;text-decoration:underline;padding:0;cursor:pointer;" data-quick-log-shift="${iso}|${s.job}|${s.start}|${s.end}">Fichar estas horas</button>` : ""}
                ${s.job !== "julia" ? `<a class="mono" style="color:inherit;text-decoration:underline;" href="${buildGoogleCalUrl(selDate, s)}" target="_blank" rel="noopener">+ GCal</a>` : ""}
              </div>
            </div>
          `;
        }).join("")
      : `<span style="font-size:0.84375rem;color:var(--muted);">Día libre.</span>`;

    document.getElementById("month-day-inspector").innerHTML = `
      <div>
        <div class="mono" style="font-size:0.6875rem;color:var(--muted);">${phaseLabel.toUpperCase()}</div>
        <div style="font-size:1.0625rem;font-weight:700;margin-top:2px;">
          ${info.dayObj.name} ${selDate.getDate()} de ${MONTHS_FULL_ES[selDate.getMonth()]}
        </div>
        <div class="mono" style="font-size:0.8125rem;color:var(--accent);margin-top:2px;">
          Plan: <strong>${formatHours(info.hours)}</strong> · <strong>${formatUsd(info.usd)}</strong>
          ${dayLogs.length ? ` · <span style="color:var(--hyatt-ink);">✓ Fichado (${dayLogs.length})</span>` : ""}
        </div>
        <div style="font-size:0.75rem;color:var(--muted);margin-top:2px;">${escapeHtml(restText)}</div>
      </div>
      <div class="inspector-timeline">${cards}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <button type="button" class="btn btn-sm" data-add-phase="${info.phase}" data-add-day="${info.dayObj.key}">+ Turno</button>
        <button type="button" class="btn btn-sm" data-open-week-for="${iso}">Grilla por hora &rarr;</button>
      </div>
    `;
  }

  function renderWeekTimeGrid() {
    const mt = getMountainNow();
    const baseSunday = new Date(2026, 11, 27);
    const weekStart = new Date(baseSunday.getFullYear(), baseSunday.getMonth(), baseSunday.getDate() + state.weekOffset * 7);
    const weekEnd = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6);

    const START_HOUR = 6;
    const END_HOUR = 23;
    const PX_PER_HR = 44;

    let wkHours = 0;
    let wkUsd = 0;
    const colHeads = [];
    const dayCols = [];

    for (let i = 0; i < 7; i++) {
      const cur = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i);
      const iso = toIsoDate(cur);
      const info = shiftsForDate(cur);
      wkHours += info.hours;
      wkUsd += info.usd;

      const isToday = iso === mt.isoToday;
      const isJan6 = iso === "2027-01-06";

      colHeads.push(`
        <div class="week-tg-colhead ${isToday ? "is-today" : ""} ${isJan6 ? "is-jan6" : ""}">
          <div class="wtg-dayname">
            <span>${info.dayObj.short} ${cur.getDate()}</span>
            <button type="button" class="mono" style="border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);border-radius:999px;width:22px;height:22px;cursor:pointer;font-size:0.75rem;" data-add-phase="${info.phase}" data-add-day="${info.dayObj.key}">+</button>
          </div>
          <div class="wtg-daymeta">
            <span>${formatHours(info.hours)} · ${formatUsd(info.usd)}</span>
          </div>
        </div>
      `);

      const eventsHtml = info.shifts.map((s) => {
        const j = JOBS[s.job] || JOBS.kjus;
        const sMin = Math.max(START_HOUR * 60, parseMinutes(s.start));
        const eMin = Math.min(END_HOUR * 60, Math.max(sMin + 45, parseMinutes(s.end)));
        const topPx = Math.round(((sMin - START_HOUR * 60) / 60) * PX_PER_HR);
        const heightPx = Math.max(36, Math.round(((eMin - sMin) / 60) * PX_PER_HR) - 2);
        const pay = shiftUsd(s);
        const h = shiftDurationHours(s);

        return `
          <button type="button" class="wtg-event ${j.cls}" style="top:${topPx}px;height:${heightPx}px;" data-edit-phase="${info.phase}" data-edit-day="${info.dayObj.key}" data-edit-id="${s.id}">
            <span class="wtg-ev-time">${s.start}–${s.end}</span>
            <span class="wtg-ev-title">${escapeHtml(j.short)}</span>
            ${heightPx >= 64 ? `<span class="wtg-ev-sub">${formatHours(h)}${pay ? ` · ${formatUsd(pay)}` : ""}</span>` : ""}
          </button>
        `;
      }).join("");

      dayCols.push(`<div class="week-tg-daycol">${eventsHtml}</div>`);
    }

    const hourLabels = [];
    for (let h = START_HOUR; h < END_HOUR; h++) {
      hourLabels.push(`<div class="wtg-hour-label">${String(h).padStart(2, "0")}:00</div>`);
    }

    document.getElementById("weekgrid-title").textContent =
      `${weekStart.getDate()} ${MONTHS_ES[weekStart.getMonth()]} – ${weekEnd.getDate()} ${MONTHS_ES[weekEnd.getMonth()]}`;
    document.getElementById("weekgrid-summary").textContent =
      `${formatHours(wkHours)} · ~${formatUsd(wkUsd)}`;

    document.getElementById("week-timegrid-box").innerHTML = `
      <div class="week-tg-grid">
        <div class="week-tg-corner mono" style="font-size:0.65625rem;color:var(--muted);text-align:right;">HORA</div>
        ${colHeads.join("")}
        <div class="week-tg-hours-axis">${hourLabels.join("")}</div>
        ${dayCols.join("")}
      </div>
    `;
  }

  function renderQuickEditList() {
    const sched = state.schedules[state.activePhase];
    document.getElementById("week-matrix").innerHTML = DAYS.map((d) => {
      const dayShifts = (sched[d.key] || []).slice().sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));
      let dayH = 0;
      let dayUsd = 0;
      dayShifts.forEach((s) => {
        if (s.job !== "julia") dayH += shiftDurationHours(s);
        dayUsd += shiftUsd(s);
      });

      const pills = dayShifts.length
        ? dayShifts.map((s) => {
            const j = JOBS[s.job] || JOBS.kjus;
            return `
              <button type="button" class="shift-pill ${j.cls}" data-edit-phase="${state.activePhase}" data-edit-day="${d.key}" data-edit-id="${s.id}">
                <span class="shift-dot"></span>
                <span class="mono">${s.start}–${s.end}</span>
                <span>${j.short}</span>
              </button>
            `;
          }).join("")
        : `<span style="color:var(--muted);font-size:0.84375rem;">Libre</span>`;

      return `
        <div class="day-row">
          <div><strong>${d.name}</strong></div>
          <div class="shifts-track">${pills}</div>
          <div class="mono" style="font-size:0.8125rem;"><strong>${formatHours(dayH)}</strong> · ${formatUsd(dayUsd)}</div>
          <div><button type="button" class="btn btn-sm" data-add-phase="${state.activePhase}" data-add-day="${d.key}">+ Turno</button></div>
        </div>
      `;
    }).join("");
  }

  function renderAllOptionsCards() {
    const opts = buildAllOptions();
    document.getElementById("all-options-cards").innerHTML = opts.map((o) => {
      const st = computeWeekStats(o.schedule);
      const lines = DAYS.map((d) => {
        const txt = (o.schedule[d.key] || []).map((s) => `${s.start}–${s.end} ${JOBS[s.job].short}`).join(" + ");
        return `<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid var(--line);font-size:0.8125rem;"><strong>${d.short}</strong><span class="mono" style="text-align:right;">${txt || "Libre"}</span></div>`;
      }).join("");

      return `
        <article class="surface surface-pad" style="display:grid;gap:9px;align-content:start;">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="tag ${o.phase === "phase1" ? "tag-accent" : "tag-green"}">${o.phase === "phase1" ? "HASTA 5 ENERO" : "DESDE 6 ENERO"}</span>
            <span class="mono" style="font-weight:600;">${formatHours(st.workHours)} · ~${formatUsd(st.weeklyTotal)}/sem</span>
          </div>
          <h3 style="font-size:1rem;">${escapeHtml(o.title)}</h3>
          <p style="font-size:0.8125rem;color:var(--ink-soft);">${escapeHtml(o.desc)}</p>
          <div>${lines}</div>
          <div>
            <button type="button" class="btn btn-sm btn-primary" data-use-option="${o.id}">Aplicar al Calendario</button>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderShiftEditor() {
    const box = document.getElementById("shift-editor");
    if (!editingTarget) {
      box.classList.add("hidden");
      box.innerHTML = "";
      return;
    }
    const targetPhase = editingTarget.phase || state.activePhase;
    const list = state.schedules[targetPhase][editingTarget.dayKey] || [];
    const shift = list.find((s) => s.id === editingTarget.shiftId);
    const dayObj = DAYS.find((d) => d.key === editingTarget.dayKey);
    if (!shift || !dayObj) {
      editingTarget = null;
      box.classList.add("hidden");
      return;
    }

    box.classList.remove("hidden");
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
        <strong>Editar agenda · ${dayObj.name} (${targetPhase === "phase1" ? "Hasta 5 Ene" : "Desde 6 Ene"})</strong>
        <button type="button" class="btn btn-sm" id="btn-close-editor">Cerrar</button>
      </div>
      <div class="form-grid">
        <div>
          <label class="field-label" for="ed-job">Trabajo</label>
          <select class="select" id="ed-job">
            <option value="hyatt" ${shift.job === "hyatt" ? "selected" : ""}>Park Hyatt · IRD</option>
            <option value="kjus" ${shift.job === "kjus" ? "selected" : ""}>KJUS · Boutique</option>
            <option value="moose" ${shift.job === "moose" ? "selected" : ""}>Blue Moose Pizza</option>
            <option value="julia" ${shift.job === "julia" ? "selected" : ""}>Julia / Libre</option>
          </select>
        </div>
        <div>
          <label class="field-label" for="ed-start">Entrada</label>
          <input class="input mono" id="ed-start" type="time" value="${shift.start}" />
        </div>
        <div>
          <label class="field-label" for="ed-end">Salida</label>
          <input class="input mono" id="ed-end" type="time" value="${shift.end}" />
        </div>
        <div>
          <label class="field-label" for="ed-note">Nota</label>
          <input class="input" id="ed-note" type="text" value="${escapeAttr(shift.note || "")}" />
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-sm btn-primary" id="btn-save-shift">Guardar</button>
        <button type="button" class="btn btn-sm" id="btn-delete-shift">Eliminar</button>
      </div>
    `;
  }

  function generateIcsFullSeason() {
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (d, hhmm) => {
      const [h, m] = hhmm.split(":").map(Number);
      return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
    };
    const start = new Date(2026, 11, 28);
    const lead = Number(state.alarmLeadMin) || 45;
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Beaver Creek Hub//Liam Winter 26-27//ES",
      "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Turnos Beaver Creek (Liam)", "X-WR-TIMEZONE:America/Denver"
    ];

    for (let i = 0; i < 62; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const info = shiftsForDate(cur);
      info.shifts.forEach((s, idx) => {
        if (s.job === "julia") return;
        const j = JOBS[s.job] || JOBS.kjus;
        lines.push(
          "BEGIN:VEVENT",
          `UID:bc-liam-${cur.getTime()}-${idx}@liamcourtot.github.io`,
          `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
          `DTSTART;TZID=America/Denver:${fmt(cur, s.start)}`,
          `DTEND;TZID=America/Denver:${fmt(cur, s.end)}`,
          `SUMMARY:${j.label} (${s.start}–${s.end})`,
          `LOCATION:${j.location}`,
          `DESCRIPTION:${(s.note || "Turno Beaver Creek").replace(/\n/g, " ")}`
        );
        if (state.alertOneDayBefore) {
          lines.push("BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:Recordatorio mañana: ${j.short} ${s.start}–${s.end}`, "END:VALARM");
        }
        lines.push("BEGIN:VALARM", `TRIGGER:-PT${lead}M`, "ACTION:DISPLAY", `DESCRIPTION:En ${lead}m entrás a ${j.short} (${s.start})`, "END:VALARM", "END:VEVENT");
      });
    }
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "calendario-beaver-creek-avisos-1-dia-antes.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Calendario .ics descargado (Aviso -1 día + " + lead + "m antes)");
  }

  // ==================== TAB 4: UNIFIED KJUS (STOCK VAIL + CATALOG + SIZE GUIDE) ====================
  function renderWarmthPips(n) {
    let html = `<span class="warmth-meter">`;
    for (let i = 1; i <= 5; i++) html += `<span class="warmth-pip ${i <= n ? "on" : ""}"></span>`;
    return html + `</span>`;
  }

  function kjusUrlFor(p) {
    const live = LIVE_STOCK.items[p.id];
    if (live && live.kjusSearchUrl) return live.kjusSearchUrl;
    return `https://www.kjus.com/us/en/search?q=${encodeURIComponent(p.sku || p.name)}`;
  }

  function buildProductSelectOptions(selectedId) {
    const groups = [
      ["men-ski", "Camperas Hombre Ski"],
      ["midlayers-pants", "Pantalones, Bibs & Midlayers"],
      ["women-ski", "Camperas Mujer Ski"],
      ["golf", "Golf & Crossover"]
    ];
    const prods = allProducts();
    return groups.map(([cat, label]) => {
      const opts = prods.filter((p) => p.category === cat).map((p) =>
        `<option value="${p.id}" ${p.id === selectedId ? "selected" : ""}>${escapeHtml(p.name)} ($${p.priceUsd})</option>`
      ).join("");
      return opts ? `<optgroup label="${label}">${opts}</optgroup>` : "";
    }).join("");
  }

  function getEffectiveSizeStatus(p, sz) {
    const prodMap = state.sizeStatusMap[p.id] || {};
    if (prodMap[sz]) return prodMap[sz];
    const live = LIVE_STOCK.items[p.id];
    if (live && live.sizesInStock && live.sizesInStock.length) {
      return live.sizesInStock.includes(sz) ? "bc" : "out";
    }
    return "bc";
  }

  function renderKjusTab() {
    document.querySelectorAll("[data-kjus-mode]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-kjus-mode") === state.kjusMode));
    });
    ["stock", "catalog"].forEach((m) => {
      document.getElementById("kjus-subview-" + m)?.classList.toggle("hidden", m !== state.kjusMode);
    });

    renderStockSubview();
    renderCatalogSubview();
  }

  function renderStockSubview() {
    const prods = allProducts();
    const sel = document.getElementById("quick-stock-select");
    const q = (state.quickSearch || "").trim().toLowerCase();
    sel.innerHTML = buildProductSelectOptions(state.quickProductId);

    let activeProd = prods.find((p) => p.id === state.quickProductId) || prods[0];
    if (q) {
      const match = prods.find((p) => `${p.name} ${p.sku || ""} ${p.aliasNote || ""}`.toLowerCase().includes(q));
      if (match) {
        activeProd = match;
        sel.value = match.id;
      }
    }

    if (activeProd) {
      const live = LIVE_STOCK.items[activeProd.id];
      const sizes = (live && live.allSizes && live.allSizes.length ? live.allSizes : activeProd.defaultSizes) || ["48", "50", "52", "54", "56"];
      const colors = (live && live.colors && live.colors.length ? live.colors : activeProd.defaultColors) || [];

      const sizeButtons = sizes.map((sz) => {
        const st = getEffectiveSizeStatus(activeProd, sz);
        const hint = EU_TO_US_HINT[sz] ? ` (${EU_TO_US_HINT[sz]})` : "";
        const stWord = st === "bc" ? "En BC" : st === "vail" ? "Pedir Vail" : "Agotado";
        return `
          <button type="button" class="sz-pill" style="height:34px;padding:0 11px;" data-st="${st}" data-sz-prod="${activeProd.id}" data-sz-val="${escapeAttr(sz)}">
            EU ${escapeHtml(sz)}${escapeHtml(hint)} · ${stWord}
          </button>
        `;
      }).join("");

      document.getElementById("quick-lookup-result").innerHTML = `
        <div class="quick-lookup-card">
          <div class="prod-photo-wrap" style="max-width:105px;">
            <img class="prod-photo" src="${escapeAttr(activeProd.image || "./icon.svg")}" alt="${escapeAttr(activeProd.name)}" />
          </div>
          <div style="display:grid;gap:6px;">
            <div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;">
              <strong style="font-size:1.0625rem;">${escapeHtml(activeProd.name)}</strong>
              <span class="prod-sku">SKU ${escapeHtml(activeProd.sku || "KJUS")}</span>
              <span class="prod-price">$${Number(activeProd.priceUsd).toLocaleString("en-US")}</span>
            </div>
            <div style="font-size:0.8125rem;color:var(--ink-soft);">
              <strong>Colores:</strong> ${colors.length ? escapeHtml(colors.join(" · ")) : "Temporada"}
            </div>
            <div class="sizes-strip" style="margin-top:2px;">${sizeButtons}</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
              <a class="btn btn-sm btn-primary" href="${escapeAttr(kjusUrlFor(activeProd))}" target="_blank" rel="noopener">Ver en kjus.com &nearr;</a>
              <button type="button" class="btn btn-sm" data-queue-vail="${activeProd.id}">+ Pedir a Vail</button>
              <a class="btn btn-sm" href="tel:+19704767633">Llamar Vail</a>
            </div>
          </div>
        </div>
      `;
    }

    const vqSel = document.getElementById("vq-prod");
    const prev = vqSel.value;
    vqSel.innerHTML = prods.map((p) => `<option value="${p.id}">${escapeHtml(p.name)} (${p.sku || "KJUS"})</option>`).join("");
    if (prev && prods.some((p) => p.id === prev)) vqSel.value = prev;
    const curVq = prods.find((p) => p.id === vqSel.value) || prods[0];
    const openLink = document.getElementById("btn-open-selected-kjus");
    if (openLink && curVq) openLink.href = kjusUrlFor(curVq);

    if (LIVE_STOCK.updatedAt) {
      const dt = new Date(LIVE_STOCK.updatedAt);
      document.getElementById("live-sync-stamp").textContent = `GitHub Sync Gratis (${dt.toLocaleDateString("es-AR")})`;
    }

    const qBox = document.getElementById("vail-queue-list");
    qBox.innerHTML = !state.vailQueue.length
      ? `<p style="padding:12px 0;color:var(--muted);font-size:0.84375rem;">Sin pedidos pendientes a Vail.</p>`
      : state.vailQueue.map((item) => `
          <div class="day-row vail-queue-row">
            <div>
              <strong>${escapeHtml(item.prodName)}</strong> <span class="prod-sku">${escapeHtml(item.sku || "")}</span>
              <div style="font-size:0.8125rem;color:var(--ink-soft);">
                Talle: <strong class="mono">${escapeHtml(item.size)}</strong> · Color: <strong>${escapeHtml(item.color || "Ver web")}</strong>
                ${item.guest ? ` · <em>${escapeHtml(item.guest)}</em>` : ""}
              </div>
            </div>
            <div class="vail-queue-actions">
              <button type="button" class="btn btn-sm ${item.status === "ordered" ? "btn-primary" : ""}" data-cycle-vq="${item.id}">
                ${item.status === "ordered" ? "Pedido ✓" : "Pendiente"}
              </button>
              <button type="button" class="btn btn-sm" data-del-vq="${item.id}">Quitar</button>
            </div>
          </div>
        `).join("");

    const szFilter = state.quickSizeFilter || "all";
    const filteredMatrix = prods.filter((p) => {
      if (q && !`${p.name} ${p.sku || ""}`.toLowerCase().includes(q)) return false;
      if (szFilter === "all") return true;
      const live = LIVE_STOCK.items[p.id];
      const sizes = (live && live.allSizes && live.allSizes.length ? live.allSizes : p.defaultSizes) || [];
      return sizes.some((s) => s.startsWith(szFilter));
    });

    document.getElementById("stock-matrix-list").innerHTML = filteredMatrix.map((p) => {
      const live = LIVE_STOCK.items[p.id];
      const sizes = (live && live.allSizes && live.allSizes.length ? live.allSizes : p.defaultSizes) || ["48", "50", "52", "54", "56"];
      const pills = sizes.map((sz) => {
        const st = getEffectiveSizeStatus(p, sz);
        return `<button type="button" class="sz-pill" data-st="${st}" data-sz-prod="${p.id}" data-sz-val="${escapeAttr(sz)}">${escapeHtml(sz)}</button>`;
      }).join("");

      return `
        <div class="product-row stock-matrix-row">
          <div class="prod-photo-wrap" style="max-width:66px;">
            <img class="prod-photo" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" loading="lazy" />
          </div>
          <div>
            <strong>${escapeHtml(p.name)}</strong> <span class="prod-sku">${escapeHtml(p.sku || "")} · $${p.priceUsd}</span>
            <div class="sizes-strip">${pills}</div>
          </div>
          <div class="stock-matrix-actions">
            <a class="btn btn-sm" href="${escapeAttr(kjusUrlFor(p))}" target="_blank" rel="noopener">kjus.com &nearr;</a>
            <button type="button" class="btn btn-sm" data-queue-vail="${p.id}">+ Vail</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderCatalogSubview() {
    const bar = document.getElementById("compare-presets-bar");
    bar.innerHTML = (DATA.comparePresets || []).map((pr) => {
      const isActive = pr.ids.length === state.compareIds.length && pr.ids.every((id) => state.compareIds.includes(id));
      return `<button type="button" class="chip" data-cmp-preset="${pr.id}" aria-pressed="${isActive}">${escapeHtml(pr.label)}</button>`;
    }).join("");

    document.querySelectorAll("[data-cat]").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-cat") === state.catalogCategory));
    });

    const q = (state.catalogSearch || "").trim().toLowerCase();
    const list = allProducts().filter((p) => {
      if (state.catalogCategory === "spotlight5" && !p.spotlight5) return false;
      if (state.catalogCategory !== "all" && state.catalogCategory !== "spotlight5" && p.category !== state.catalogCategory) return false;
      if (!q) return true;
      return `${p.name} ${p.sku || ""} ${p.aliasNote || ""} ${p.insulation} ${p.keyDiffEs} ${p.pitchEn}`.toLowerCase().includes(q);
    });

    document.getElementById("catalog-list").innerHTML = !list.length
      ? `<p style="padding:18px 0;color:var(--muted);">No hay prendas con ese filtro.</p>`
      : list.map((p) => {
          const isCmp = state.compareIds.includes(p.id);
          return `
            <article class="product-row">
              <div class="prod-photo-wrap">
                <img class="prod-photo" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" loading="lazy" />
              </div>
              <div>
                <div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;">
                  <h3 class="prod-title">${escapeHtml(p.name)}</h3>
                  ${p.sku ? `<span class="prod-sku">SKU ${escapeHtml(p.sku)}</span>` : ""}
                </div>
                ${p.aliasNote ? `<p style="font-size:0.8125rem;color:var(--accent);font-weight:600;">${escapeHtml(p.aliasNote)}</p>` : ""}
                <div class="prod-meta-line">
                  <span class="prod-price">$${Number(p.priceUsd).toLocaleString("en-US")}</span>
                  ${renderWarmthPips(p.warmth)}
                  <span class="tag">${escapeHtml(p.warmthLabel || "")}</span>
                </div>
                <p style="font-size:0.84375rem;color:var(--ink-soft);margin-top:6px;"><strong>Tecnología:</strong> ${escapeHtml(p.insulation)}</p>
                <p style="font-size:0.84375rem;margin-top:4px;"><strong>Diferencia:</strong> ${escapeHtml(p.keyDiffEs)}</p>
                <div class="pitch-quote"><strong>EN:</strong> "${escapeHtml(p.pitchEn)}"</div>
              </div>
              <div style="display:grid;gap:7px;align-content:start;">
                <button type="button" class="btn btn-sm ${isCmp ? "btn-primary" : ""}" data-toggle-compare="${p.id}">
                  ${isCmp ? "Quitar comparador" : "Comparar"}
                </button>
                <button type="button" class="btn btn-sm" data-quick-inspect="${p.id}">Ver talles &amp; Vail</button>
                <button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(p.pitchEn)}">Audio EN</button>
                <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(p.pitchEn)}">Copiar pitch</button>
              </div>
            </article>
          `;
        }).join("");

    renderComparator();
    document.getElementById("tech-list").innerHTML = DATA.techDictionary.map((t) => `
      <div class="script-row">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;">
          <strong>${escapeHtml(t.name)}</strong>
          <span class="tag">${escapeHtml(t.usedIn)}</span>
        </div>
        <p class="script-en" style="font-size:0.9375rem;">"${escapeHtml(t.plainEn)}"</p>
        <p style="font-size:0.8125rem;color:var(--muted);"><strong>Tip:</strong> ${escapeHtml(t.tipEs)}</p>
      </div>
    `).join("");
  }

  function renderComparator() {
    const box = document.getElementById("compare-container");
    const items = state.compareIds.map((id) => allProducts().find((p) => p.id === id)).filter(Boolean);
    if (items.length < 2) {
      box.classList.add("hidden");
      box.innerHTML = "";
      return;
    }
    box.classList.remove("hidden");
    const addSlotOptions = allProducts()
      .filter((p) => !state.compareIds.includes(p.id))
      .map((p) => `<option value="${p.id}">+ Sumar: ${escapeHtml(p.name)}</option>`)
      .join("");

    box.innerHTML = `
      <div style="padding:12px 14px;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;background:var(--paper-2);">
        <strong>Comparador (${items.length} prendas)</strong>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          ${items.length < 5 ? `<select class="select" id="cmp-add-slot" style="height:34px;font-size:0.78125rem;width:auto;max-width:210px;"><option value="">+ Agregar prenda...</option>${addSlotOptions}</select>` : ""}
          <button type="button" class="btn btn-sm" id="btn-clear-compare">Ocultar</button>
        </div>
      </div>
      <div class="compare-scroll">
        <table class="compare-table">
          <thead>
            <tr>
              <th>PRENDA</th>
              ${items.map((p, idx) => `
                <th>
                  <select class="select" data-cmp-slot="${idx}" style="height:32px;font-size:0.75rem;padding:0 8px;margin-bottom:6px;">
                    ${buildProductSelectOptions(p.id)}
                  </select>
                  <img class="cmp-thumb" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" />
                  <div><strong>${escapeHtml(p.name)}</strong></div>
                  <div class="mono" style="color:var(--accent);">$${Number(p.priceUsd).toLocaleString("en-US")}</div>
                </th>
              `).join("")}
            </tr>
          </thead>
          <tbody>
            <tr><td>TIPO &amp; CALCE</td>${items.map((p) => `<td><strong>${escapeHtml(CAT_LABELS[p.category] || p.category)}</strong><div>${escapeHtml(p.fit || "Regular")}</div></td>`).join("")}</tr>
            <tr><td>ABRIGO</td>${items.map((p) => `<td>${renderWarmthPips(p.warmth)}<div>${escapeHtml(p.warmthLabel || "")}</div></td>`).join("")}</tr>
            <tr><td>TECNOLOGÍA</td>${items.map((p) => `<td>${escapeHtml(p.insulation)}</td>`).join("")}</tr>
            <tr><td>DIFERENCIA</td>${items.map((p) => `<td>${escapeHtml(p.keyDiffEs)}</td>`).join("")}</tr>
            <tr><td>PITCH EN</td>${items.map((p) => `<td>"${escapeHtml(p.pitchEn)}"<div style="margin-top:6px;"><button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(p.pitchEn)}">Audio EN</button></div></td>`).join("")}</tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function populateSizeSelectorOptions() {
    const type = document.getElementById("sz-type").value;
    const sel = document.getElementById("sz-val");
    if (type === "men-pant") {
      sel.innerHTML = DATA.sizeGuide.menPants.map((r) => `<option value="${r.eu}" ${r.eu === "52" ? "selected" : ""}>Cintura US ${r.usWaist} (${r.alpha})</option>`).join("");
    } else if (type === "men-jacket") {
      sel.innerHTML = DATA.sizeGuide.menJackets.map((r) => `<option value="${r.eu}" ${r.eu === "52" ? "selected" : ""}>Saco US ${r.usSuit} (${r.alpha})</option>`).join("");
    } else {
      sel.innerHTML = DATA.sizeGuide.womenAll.map((r) => `<option value="${r.eu}" ${r.eu === "36" ? "selected" : ""}>${r.usNum} (${r.alpha})</option>`).join("");
    }
    updateSizeCalculator();
  }

  function updateSizeCalculator() {
    const type = document.getElementById("sz-type").value;
    const eu = document.getElementById("sz-val").value;
    const len = document.getElementById("sz-len").value;
    const lenWord = len === "short" ? "Short" : len === "long" ? "Long" : "Regular";
    const out = document.getElementById("sz-calculator-output");

    if (type === "men-pant") {
      const row = DATA.sizeGuide.menPants.find((r) => r.eu === eu) || DATA.sizeGuide.menPants[3];
      const inseam = len === "short" ? row.shortIn : len === "long" ? row.longIn : row.regIn;
      const tagCode = len === "short" ? `EU ${row.eu} Short (${row.eu}S)` : len === "long" ? `EU ${row.eu} Long (${row.eu}L)` : `EU ${row.eu} Regular («${row.eu}»)`;
      out.innerHTML = `
        <div class="fit-answer-big">${tagCode} · US ${row.alpha}</div>
        <div style="font-size:0.84375rem;">Cintura ${row.waistRange} · Tiro <strong>${inseam}</strong> · "A US ${row.usWaist.replace('"', '')} ${lenWord.toLowerCase()} maps right to EU ${row.eu} ${lenWord}."</div>
      `;
    } else if (type === "men-jacket") {
      const row = DATA.sizeGuide.menJackets.find((r) => r.eu === eu) || DATA.sizeGuide.menJackets[3];
      out.innerHTML = `<div class="fit-answer-big">EU ${row.eu} · US ${row.alpha}</div><div style="font-size:0.84375rem;">Saco US ${row.usSuit} · Pecho ${row.chest} · ${row.weightTip}</div>`;
    } else {
      const row = DATA.sizeGuide.womenAll.find((r) => r.eu === eu) || DATA.sizeGuide.womenAll[1];
      const inseam = len === "short" ? row.shortIn : len === "long" ? row.longIn : row.regIn;
      out.innerHTML = `<div class="fit-answer-big">EU ${row.eu} ${lenWord} (${row.usNum} / ${row.alpha})</div><div style="font-size:0.84375rem;">Cintura ${row.waist} · Tiro ${inseam}</div>`;
    }
  }

  function renderSizeGuideTables() {
    document.getElementById("tbl-men-pants").innerHTML = `<thead><tr><th>US</th><th>EU</th><th>S / R / L</th></tr></thead><tbody>${DATA.sizeGuide.menPants.map((r) => `<tr><td>${r.usWaist} (${r.alpha})</td><td class="mono">EU ${r.eu}</td><td>${r.shortIn}/${r.regIn}/${r.longIn}</td></tr>`).join("")}</tbody>`;
    document.getElementById("tbl-men-jackets").innerHTML = `<thead><tr><th>Saco</th><th>EU</th><th>Pecho</th></tr></thead><tbody>${DATA.sizeGuide.menJackets.map((r) => `<tr><td>${r.usSuit} (${r.alpha})</td><td class="mono">EU ${r.eu}</td><td>${r.chest}</td></tr>`).join("")}</tbody>`;
    document.getElementById("tbl-women-all").innerHTML = `<thead><tr><th>US</th><th>EU</th><th>Cintura</th></tr></thead><tbody>${DATA.sizeGuide.womenAll.map((r) => `<tr><td>${r.usNum} (${r.alpha})</td><td class="mono">EU ${r.eu}</td><td>${r.waist}</td></tr>`).join("")}</tbody>`;
    document.getElementById("inseam-rules-box").innerHTML = DATA.sizeGuide.inseamRulesEs.map((r) => `<div style="font-size:0.78125rem;"><strong>${escapeHtml(r.label)}:</strong> ${escapeHtml(r.tagNote)}</div>`).join("");
  }

  function buildVailBatchMessage() {
    const pending = state.vailQueue.filter((x) => x.status !== "done");
    if (!pending.length) return "Hey Vail Lionshead team! Liam here at KJUS Beaver Creek—could I check availability on a size for a guest? Thanks!";
    const lines = pending.map((x, idx) => `${idx + 1}) ${x.prodName} (${x.sku || "KJUS"}) — Size ${x.size}, Color: ${x.color || "Any"}`).join("\n");
    return `Hey Vail team! Liam here at KJUS Beaver Creek. Checking if you have these to hold/transfer for BC:\n${lines}\nThank you!`;
  }

  // ==================== TAB 5: SALES & VIP SERVICES ====================
  function speakEnglish(text) {
    if (!("speechSynthesis" in window)) {
      showToast("Navegador sin síntesis de voz");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.96;
    window.speechSynthesis.speak(u);
    showToast("Reproduciendo audio en inglés...");
  }

  function renderLuxuryServices() {
    document.querySelectorAll("[data-srv-moment]").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-srv-moment") === state.serviceMoment));
    });
    const list = (DATA.luxuryServices || []).filter((s) => state.serviceMoment === "all" || s.moment === state.serviceMoment);
    document.getElementById("luxury-services-list").innerHTML = list.map((s) => `
      <article class="surface surface-pad service-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;">
          <span class="tag tag-accent">${escapeHtml(s.momentLabel)}</span>
          <span class="tag ${s.checkWithManager ? "" : "tag-green"}">${s.checkWithManager ? "Consultar manager" : "Lo hacés vos · $0"}</span>
        </div>
        <h3 style="font-size:1.03125rem;">${escapeHtml(s.titleEs)}</h3>
        <div class="mono" style="font-size:0.71875rem;color:var(--muted);">${escapeHtml(s.origin)}</div>
        <p style="font-size:0.84375rem;color:var(--ink-soft);">${escapeHtml(s.howToEs)}</p>
        <div class="pitch-quote" style="margin-top:auto;">
          <strong>"${escapeHtml(s.phraseEn)}"</strong>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(s.phraseEn)}">Audio EN</button>
            <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(s.phraseEn)}">Copiar</button>
          </div>
        </div>
      </article>
    `).join("");
  }

  function categoryOfChallenge(ch) {
    if (ch.category) return ch.category;
    if (["pr-2"].includes(ch.id)) return "hospitality";
    if (["pr-4", "pr-9", "pr-10", "pr-12"].includes(ch.id)) return "closing-vip";
    return "sizing-tech";
  }

  function filteredChallenges() {
    const all = DATA.practiceChallenges || [];
    if (state.practiceCategory === "all") return all;
    return all.filter((ch) => categoryOfChallenge(ch) === state.practiceCategory);
  }

  function renderPracticeSimulator() {
    document.querySelectorAll("[data-prac-cat]").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-prac-cat") === state.practiceCategory));
    });
    const list = filteredChallenges();
    if (!list.length) return;
    const idx = ((state.practiceIndex % list.length) + list.length) % list.length;
    const ch = list[idx];
    const chosenIdx = state.practiceAnswered[ch.id];
    const answeredCount = Object.keys(state.practiceAnswered).length;

    const optsHtml = ch.options.map((opt, oIdx) => {
      let cls = "";
      if (chosenIdx !== undefined) {
        if (opt.correct) cls = "is-correct";
        else if (chosenIdx === oIdx) cls = "is-wrong";
      }
      return `<button type="button" class="practice-option ${cls}" data-practice-pick="${oIdx}">"${escapeHtml(opt.en)}"</button>`;
    }).join("");

    let feedbackHtml = "";
    if (chosenIdx !== undefined) {
      const picked = ch.options[chosenIdx];
      const winning = ch.options.find((x) => x.correct);
      feedbackHtml = `
        <div class="pitch-quote" style="margin-top:12px;">
          <strong>${picked.correct ? "¡Excelente respuesta!" : "Mirá por qué gana la otra opción:"}</strong>
          <p style="margin-top:4px;">${escapeHtml(picked.feedbackEs)}</p>
          ${!picked.correct ? `<p style="margin-top:6px;"><strong>Clave:</strong> ${escapeHtml(winning.feedbackEs)}</p>` : ""}
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
            <button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(winning.en)}">Escuchar EN</button>
            <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(winning.en)}">Copiar</button>
          </div>
        </div>
      `;
    }

    document.getElementById("practice-stage").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
        <div><span class="tag tag-accent">${idx + 1} / ${list.length}</span> <strong style="margin-left:6px;">${escapeHtml(ch.topic)}</strong></div>
        <div class="mono" style="font-size:0.78125rem;">Aciertos: <strong>${state.practiceScore}/${answeredCount}</strong> <button type="button" class="btn btn-sm" id="btn-reset-practice">Reiniciar</button></div>
      </div>
      <p style="font-size:0.8125rem;color:var(--muted);margin-bottom:6px;">${escapeHtml(ch.contextEs)}</p>
      <div class="paper-block" style="margin-bottom:12px;">
        <p style="font-size:1.03125rem;font-weight:600;">"${escapeHtml(ch.guestEn)}"</p>
        <button type="button" class="btn btn-sm" style="margin-top:8px;" data-speak-en="${escapeAttr(ch.guestEn)}">Escuchar al guest</button>
      </div>
      <div>${optsHtml}</div>
      ${feedbackHtml}
      <div style="display:flex;justify-content:space-between;margin-top:16px;padding-top:12px;border-top:1px solid var(--line);">
        <button type="button" class="btn btn-sm" id="btn-prev-practice">&larr; Anterior</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-next-practice">Siguiente &rarr;</button>
      </div>
    `;
  }

  function renderGuestMatcher() {
    const gender = document.getElementById("gm-gender").value;
    const climate = document.getElementById("gm-climate").value;
    const golf = document.getElementById("gm-golf").value;
    let picks = "", phrase = "", vipService = "";

    if (gender === "women") {
      if (climate === "vip-luxury") {
        picks = "Women's Cashmere Tech ($2,999) · Women's Capture ($1,499) + Neila Midlayer";
        phrase = "Let me show you our crown jewel—genuine Italian cashmere laminated to a 20K waterproof membrane with goose down.";
        vipService = "Servicio VIP: Agua con gas + Preparar probador con Neila Midlayer + Custodia de bolsas.";
      } else if (climate === "cold-sensitive") {
        picks = "Women's Capture Down ($1,499) · Women's Arabella ($1,199)";
        phrase = "Coming from warmer weather, slip into the Capture—700-fill down and Graphene keep you cozy on windy lifts.";
        vipService = "Servicio VIP: Agua al entrar + Mostrar bolsillo Graphene para cuidar batería del iPhone.";
      } else {
        picks = "Women's Formula ($1,099) + Formula Pant ($599 · Short/Reg/Long)";
        phrase = "Try our signature Women's Formula on for ten seconds—every layer stretches four ways.";
        vipService = "Servicio VIP: Colgar largos Short y Regular en probador + Tarjeta con su talle EU.";
      }
    } else {
      if (climate === "vip-luxury") {
        picks = "Men's Verbier Luxe ($1,999 · Loro Piana) · Men's Frozen Smoke ($1,699 · Aerogel)";
        phrase = "Let me put you in our Verbier Luxe—crafted from Italian Loro Piana merino wool with 750-fill goose down.";
        vipService = "Servicio VIP: Valet de abrigo/bolsas + Asiento y agua al acompañante + Entrega Omotenashi.";
      } else if (climate === "cold-sensitive") {
        picks = "Men's Capture ($1,599 · 700 Down) · Men's Frozen Smoke ($1,699)";
        phrase = "Try the Capture—true 700-fill down warmth with full four-way stretch.";
        vipService = "Servicio VIP: «Wear-It-Out» (cortar etiquetas si tiene frío hoy) + Demo bolsillo Graphene.";
      } else if (climate === "runs-hot") {
        picks = "Men's HexAir Edge ($1,499 · Polartec Alpha) + Charge Midlayer ($249)";
        phrase = "Since you ski hard, try the HexAir Edge—Polartec Alpha releases sweat vapor continuously.";
        vipService = "Servicio VIP: «Swiss Trio» en probador (probar sobre Charge Midlayer técnico en vez de algodón).";
      } else {
        picks = "Men's Formula ($1,099) + Formula Pant ($599 · 36 Reg = EU 52)";
        phrase = "Slip into our flagship Formula for ten seconds—shell, insulation, and Graphene lining all stretch four ways.";
        vipService = "Servicio VIP: Mostrar paño limpia-antiparras oculto + Tarjeta Swiss Fit.";
      }
    }

    const extra = golf === "yes"
      ? `<p style="margin-top:6px;"><strong>Golf:</strong> Mostrale <em>Pro 3L 3.0 ($579)</em> o <em>Golf Vest ($399)</em>.</p>`
      : golf === "lunch"
      ? `<p style="margin-top:6px;"><strong>Bag-Hold Village:</strong> "We'll tag your bags safely in back while you enjoy lunch hands-free!"</p>`
      : "";

    document.getElementById("gm-recommendation").innerHTML = `
      <p><strong>Prendas:</strong> ${picks}</p>
      <p style="margin-top:5px;"><strong>EN:</strong> "${escapeHtml(phrase)}"</p>
      <p style="margin-top:5px;color:var(--accent);"><strong>${escapeHtml(vipService)}</strong></p>
      ${extra}
      <div style="margin-top:10px;display:flex;gap:8px;">
        <button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(phrase)}">Audio EN</button>
        <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(phrase)}">Copiar</button>
      </div>
    `;
  }

  function renderSalesTab() {
    document.querySelectorAll("[data-sales-mode]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-sales-mode") === state.salesMode));
    });
    ["services", "practice", "matcher", "library"].forEach((m) => {
      document.getElementById("sales-subview-" + m)?.classList.toggle("hidden", m !== state.salesMode);
    });

    renderLuxuryServices();
    renderPracticeSimulator();
    renderGuestMatcher();

    document.querySelectorAll("[data-stage]").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-stage") === state.salesStage));
    });
    const q = (state.salesSearch || "").trim().toLowerCase();
    const scripts = DATA.salesPlaybook.filter((s) => {
      if (state.salesStage !== "all" && s.stage !== state.salesStage) return false;
      if (!q) return true;
      return `${s.stageLabel} ${s.situationEs} ${s.scriptEn} ${s.followUpEn}`.toLowerCase().includes(q);
    });

    document.getElementById("sales-scripts-list").innerHTML = scripts.map((s) => `
      <div class="script-row">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="tag tag-accent">${escapeHtml(s.stageLabel)}</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(s.scriptEn)}">Audio EN</button>
            <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(s.scriptEn)}">Copiar</button>
          </div>
        </div>
        <p style="font-size:0.84375rem;font-weight:600;color:var(--ink-soft);">${escapeHtml(s.situationEs)}</p>
        <p class="script-en">"${escapeHtml(s.scriptEn)}"</p>
        <p style="font-size:0.84375rem;color:var(--accent);">&rarr; "${escapeHtml(s.followUpEn)}"</p>
      </div>
    `).join("");
  }

  // ==================== CLOUD SYNC & FULL BACKUP (INCLUDING PHOTOS!) ====================
  function buildShareSyncUrl() {
    const payload = {
      activePhase: state.activePhase,
      rates: state.rates,
      schedules: state.schedules,
      timeLogs: (state.timeLogs || []).map((l) => ({ ...l, photoIds: [] })), // URL stays compact
      customProducts: state.customProducts,
      sizeStatusMap: state.sizeStatusMap,
      vailQueue: state.vailQueue
    };
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return `https://liamcourtot.github.io/beaver-creek-hub/#sync=${encodeURIComponent(b64)}`;
  }

  async function exportFullJsonBackup() {
    const photosObj = {};
    PHOTO_CACHE.forEach((val, key) => { photosObj[key] = val; });
    const bundle = { ...state, _embeddedPhotos: photosObj, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "beaver-creek-respaldo-horas-y-capturas.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Respaldo completo descargado (incluye tus horas y capturas)");
  }

  async function importFullJsonBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed._embeddedPhotos) {
          for (const ph of Object.values(parsed._embeddedPhotos)) {
            await savePhotoRecord(ph);
          }
          delete parsed._embeddedPhotos;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        state = loadState();
        renderAll();
        showToast("Respaldo de horas y capturas restaurado");
      } catch (_) {
        showToast("Archivo de respaldo inválido");
      }
    };
    reader.readAsText(file);
  }

  async function cloudPushGist() {
    const token = document.getElementById("gist-token").value.trim();
    if (!token) { showToast("Pegá tu GitHub Token primero"); return; }
    state.gist.token = token;
    const existingId = document.getElementById("gist-id").value.trim();
    const body = {
      description: "Beaver Creek Hub · Horas, Tips y Agenda de Liam",
      public: false,
      files: {
        "beaver-creek-hub-state.json": {
          content: JSON.stringify({
            schedules: state.schedules,
            rates: state.rates,
            timeLogs: state.timeLogs,
            customProducts: state.customProducts,
            sizeStatusMap: state.sizeStatusMap,
            vailQueue: state.vailQueue,
            updatedAt: new Date().toISOString()
          }, null, 2)
        }
      }
    };
    try {
      const url = existingId ? `https://api.github.com/gists/${existingId}` : "https://api.github.com/gists";
      const res = await fetch(url, {
        method: existingId ? "PATCH" : "POST",
        headers: { "Authorization": `Bearer ${token}`, "Accept": "application/vnd.github+json", "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error("Auth");
      const data = await res.json();
      state.gist.id = data.id;
      document.getElementById("gist-id").value = data.id;
      saveState();
      showToast("Subido a la nube (Gist " + data.id.slice(0, 8) + ")");
    } catch (_) {
      showToast("Revisá que el token tenga permiso 'gist'");
    }
  }

  async function cloudPullGist() {
    const token = document.getElementById("gist-token").value.trim();
    const gistId = document.getElementById("gist-id").value.trim();
    if (!gistId) { showToast("Pegá el Gist ID"); return; }
    try {
      const headers = { "Accept": "application/vnd.github+json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`https://api.github.com/gists/${gistId}`, { headers });
      if (!res.ok) throw new Error("404");
      const data = await res.json();
      const raw = data.files?.["beaver-creek-hub-state.json"]?.content;
      const remote = JSON.parse(raw);
      state = { ...state, ...remote, gist: { token, id: gistId } };
      saveState();
      renderAll();
      showToast("Datos traídos de la nube");
    } catch (_) {
      showToast("No se pudo leer el Gist");
    }
  }

  // ==================== LIGHTBOX ====================
  function openPhotoLightbox(photoId) {
    const ph = PHOTO_CACHE.get(photoId);
    if (!ph) return;
    activeLightboxPhotoId = photoId;
    document.getElementById("lb-img").src = ph.dataUrl;
    document.getElementById("lb-caption").textContent = ph.name || "Comprobante guardado";
    document.getElementById("btn-lb-download").href = ph.dataUrl;
    document.getElementById("photo-lightbox").classList.remove("hidden");
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    document.addEventListener("click", async (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        switchTab(navBtn.getAttribute("data-nav"), true);
        return;
      }

      if (e.target.closest("#next-shift-banner")) {
        switchTab(state.livePunch.active ? "tracker" : "dashboard");
        return;
      }

      // Live Punch controls
      const setPJob = e.target.closest("[data-set-punch-job]");
      if (setPJob && !state.livePunch.active) {
        state.livePunch.job = setPJob.getAttribute("data-set-punch-job");
        saveState();
        renderLivePunchBoxes();
        return;
      }
      if (e.target.closest("[data-action-checkin]")) { startLiveCheckIn(); return; }
      if (e.target.closest("[data-action-breakin]")) { startLiveBreakIn(); return; }
      if (e.target.closest("[data-action-breakout]")) { endLiveBreakOut(); return; }
      if (e.target.closest("[data-action-checkout]")) { finishLiveCheckOut(); return; }
      if (e.target.closest("[data-action-cancel-punch]")) {
        state.livePunch.active = false;
        state.livePunch.onBreak = false;
        saveState();
        renderLivePunchBoxes();
        updateClockBanner();
        showToast("Fichada en curso cancelada");
        return;
      }

      if (e.target.closest("[data-jump-payday]")) {
        state.trackerView = "payday";
        switchTab("tracker");
        renderTrackerTab();
        return;
      }

      // Quick open backfill
      const openBf = e.target.closest("[data-open-backfill]");
      if (openBf) {
        const job = openBf.getAttribute("data-open-backfill");
        state.trackerView = "clock";
        switchTab("tracker");
        resetBackfillForm(job);
        renderTrackerTab();
        document.getElementById("backfill-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      const openBfDate = e.target.closest("[data-open-backfill-date]");
      if (openBfDate) {
        const iso = openBfDate.getAttribute("data-open-backfill-date");
        state.trackerView = "clock";
        switchTab("tracker");
        resetBackfillForm("kjus", iso);
        renderTrackerTab();
        document.getElementById("backfill-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      // 1-tap pre-fill from scheduled shift card on Dashboard or Calendar!
      const qLog = e.target.closest("[data-quick-log-shift]");
      if (qLog) {
        const [iso, job, sStart, sEnd] = qLog.getAttribute("data-quick-log-shift").split("|");
        state.trackerView = "clock";
        switchTab("tracker");
        resetBackfillForm(job, iso, sStart, sEnd);
        renderTrackerTab();
        document.getElementById("backfill-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Datos pre-cargados (${formatShortDateEs(iso)} · ${JOBS[job].short}) — tocá Guardar`);
        return;
      }

      // Dashboard week navigation
      const dashPick = e.target.closest("[data-dash-pick-day]");
      if (dashPick) {
        const iso = dashPick.getAttribute("data-dash-pick-day");
        state.dashSelectedIso = iso;
        saveState();
        renderDashboard();
        document.getElementById("dash-card-" + iso)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      // Tracker subviews & actions
      const trkV = e.target.closest("[data-trk-view]");
      if (trkV) {
        state.trackerView = trkV.getAttribute("data-trk-view");
        saveState();
        renderTrackerTab();
        return;
      }

      const logF = e.target.closest("[data-log-filter]");
      if (logF) {
        state.logFilter = logF.getAttribute("data-log-filter");
        saveState();
        renderTrackerTab();
        return;
      }

      const edLog = e.target.closest("[data-edit-log]");
      if (edLog) {
        state.trackerView = "clock";
        switchTab("tracker");
        renderTrackerTab();
        loadLogIntoBackfillForm(edLog.getAttribute("data-edit-log"));
        return;
      }

      const delLog = e.target.closest("[data-del-log]");
      if (delLog) {
        const id = delLog.getAttribute("data-del-log");
        state.timeLogs = state.timeLogs.filter((l) => l.id !== id);
        saveState();
        renderAll();
        showToast("Registro eliminado");
        return;
      }

      const cycSys = e.target.closest("[data-cycle-log-sys]");
      if (cycSys) {
        const l = state.timeLogs.find((x) => x.id === cycSys.getAttribute("data-cycle-log-sys"));
        if (l) {
          l.systemStatus = l.systemStatus === "pending_system" ? "in_system" : l.systemStatus === "in_system" ? "paid" : "pending_system";
          saveState();
          renderAll();
        }
        return;
      }

      const settleTip = e.target.closest("[data-settle-tip]");
      if (settleTip) {
        const l = state.timeLogs.find((x) => x.id === settleTip.getAttribute("data-settle-tip"));
        if (l) {
          l.tipsReceived = Math.max(Number(l.tipsReceived) || 0, Number(l.tipsExpected) || 0);
          l.tipsOwed = 0;
          l.tipsSettled = true;
          saveState();
          renderAll();
          showToast("Tip marcada como recibida ✓");
        }
        return;
      }

      const markPaid = e.target.closest("[data-mark-week-paid]");
      if (markPaid) {
        const [sIso, eIso] = markPaid.getAttribute("data-mark-week-paid").split("|");
        state.timeLogs.forEach((l) => {
          if (l.job === "kjus" && l.dateIso >= sIso && l.dateIso <= eIso) {
            l.systemStatus = "paid";
          }
        });
        saveState();
        renderAll();
        showToast("Semana KJUS marcada como cobrada ✓");
        return;
      }

      // Photos & Lightbox
      const rmPend = e.target.closest("[data-remove-pending-photo]");
      if (rmPend) {
        const pid = rmPend.getAttribute("data-remove-pending-photo");
        pendingFormPhotos = pendingFormPhotos.filter((p) => p.id !== pid);
        renderPendingFormPhotos();
        return;
      }

      const openPh = e.target.closest("[data-open-photo]");
      if (openPh) {
        openPhotoLightbox(openPh.getAttribute("data-open-photo"));
        return;
      }

      if (e.target.closest("#btn-lb-close") || e.target.id === "photo-lightbox") {
        document.getElementById("photo-lightbox").classList.add("hidden");
        return;
      }

      if (e.target.closest("#btn-lb-delete") && activeLightboxPhotoId) {
        const pid = activeLightboxPhotoId;
        await deletePhotoRecord(pid);
        pendingFormPhotos = pendingFormPhotos.filter((p) => p.id !== pid);
        state.timeLogs.forEach((l) => {
          if (l.photoIds) l.photoIds = l.photoIds.filter((x) => x !== pid);
        });
        saveState();
        document.getElementById("photo-lightbox").classList.add("hidden");
        renderPendingFormPhotos();
        renderAll();
        showToast("Captura eliminada");
        return;
      }

      // Quick jump stock
      if (e.target.closest("#btn-jump-quick-stock") || e.target.closest("#btn-dash-quick-size")) {
        state.kjusMode = "stock";
        switchTab("kjus");
        renderKjusTab();
        setTimeout(() => document.getElementById("quick-stock-search")?.focus(), 60);
        return;
      }

      const quickInspect = e.target.closest("[data-quick-inspect]");
      if (quickInspect) {
        state.quickProductId = quickInspect.getAttribute("data-quick-inspect");
        state.quickSearch = "";
        state.kjusMode = "stock";
        saveState();
        switchTab("kjus");
        renderKjusTab();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const kjMode = e.target.closest("[data-kjus-mode]");
      if (kjMode) {
        state.kjusMode = kjMode.getAttribute("data-kjus-mode");
        saveState();
        renderKjusTab();
        return;
      }

      if (e.target.closest("#btn-theme-toggle")) {
        state.theme = state.theme === "dark" ? "light" : "dark";
        saveState();
        applyTheme();
        return;
      }

      if (e.target.closest("#btn-toggle-iphone-sync") || e.target.closest("#btn-open-sync-rail")) {
        document.getElementById("iphone-sync-drawer").classList.toggle("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (e.target.closest("#btn-close-sync")) {
        document.getElementById("iphone-sync-drawer").classList.add("hidden");
        return;
      }

      // Schedule & Calendar events
      const phaseBtn = e.target.closest("[data-phase]");
      if (phaseBtn) {
        const nextPhase = phaseBtn.getAttribute("data-phase");
        state.activePhase = nextPhase;
        if (nextPhase === "phase2") {
          state.calMonth = "jan-post";
          state.selectedDateIso = "2027-01-06";
          state.weekOffset = 2;
        } else {
          state.calMonth = "season";
          state.selectedDateIso = "2026-12-29";
          state.weekOffset = 0;
        }
        editingTarget = null;
        saveState();
        renderSchedule();
        return;
      }

      const svBtn = e.target.closest("[data-sched-view]");
      if (svBtn) { state.schedView = svBtn.getAttribute("data-sched-view"); saveState(); renderSchedule(); return; }

      const cmBtn = e.target.closest("[data-cal-month]");
      if (cmBtn) {
        state.calMonth = cmBtn.getAttribute("data-cal-month");
        if (state.calMonth === "jan-post") { state.activePhase = "phase2"; state.selectedDateIso = "2027-01-06"; }
        else if (state.calMonth === "feb") { state.activePhase = "phase2"; state.selectedDateIso = "2027-02-01"; }
        else { state.selectedDateIso = "2026-12-28"; }
        saveState();
        renderSchedule();
        return;
      }

      const pickDate = e.target.closest("[data-pick-date]");
      if (pickDate) {
        state.selectedDateIso = pickDate.getAttribute("data-pick-date");
        state.activePhase = phaseForDate(parseIsoDate(state.selectedDateIso));
        saveState();
        renderSchedule();
        return;
      }

      const openWk = e.target.closest("[data-open-week-for]");
      if (openWk) {
        const dt = parseIsoDate(openWk.getAttribute("data-open-week-for"));
        const diffDays = Math.floor((dt.getTime() - new Date(2026, 11, 27).getTime()) / 86400000);
        state.weekOffset = Math.max(0, Math.floor(diffDays / 7));
        state.schedView = "weekgrid";
        saveState();
        renderSchedule();
        return;
      }

      if (e.target.closest("#btn-prev-week")) { state.weekOffset = Math.max(-2, state.weekOffset - 1); saveState(); renderSchedule(); return; }
      if (e.target.closest("#btn-next-week")) { state.weekOffset = Math.min(8, state.weekOffset + 1); saveState(); renderSchedule(); return; }
      if (e.target.closest("#btn-jump-w-p1")) { state.weekOffset = 0; state.activePhase = "phase1"; saveState(); renderSchedule(); return; }
      if (e.target.closest("#btn-jump-w-p2")) { state.weekOffset = 2; state.activePhase = "phase2"; saveState(); renderSchedule(); return; }

      const useOpt = e.target.closest("[data-use-option]");
      if (useOpt) {
        const opt = buildAllOptions().find((o) => o.id === useOpt.getAttribute("data-use-option"));
        if (opt) {
          state.schedules[opt.phase] = clone(opt.schedule);
          state.activePhase = opt.phase;
          state.calMonth = opt.phase === "phase2" ? "jan-post" : "season";
          state.selectedDateIso = opt.phase === "phase2" ? "2027-01-06" : "2026-12-29";
          state.schedView = "month";
          saveState();
          renderAll();
          showToast("Opción aplicada al calendario");
        }
        return;
      }

      const editPill = e.target.closest("[data-edit-day]");
      if (editPill) {
        editingTarget = {
          phase: editPill.getAttribute("data-edit-phase") || state.activePhase,
          dayKey: editPill.getAttribute("data-edit-day"),
          shiftId: editPill.getAttribute("data-edit-id")
        };
        renderShiftEditor();
        document.getElementById("shift-editor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      const addDay = e.target.closest("[data-add-day]");
      if (addDay) {
        const targetPhase = addDay.getAttribute("data-add-phase") || state.activePhase;
        const dayKey = addDay.getAttribute("data-add-day");
        const list = state.schedules[targetPhase][dayKey] || [];
        const ns = { id: "sh_" + Date.now(), job: list.some((s) => s.job === "hyatt") ? "kjus" : "hyatt", start: list.length ? "15:15" : "06:30", end: list.length ? "19:15" : "15:00", note: "" };
        list.push(ns);
        state.schedules[targetPhase][dayKey] = list;
        editingTarget = { phase: targetPhase, dayKey, shiftId: ns.id };
        saveState();
        renderSchedule();
        return;
      }

      if (e.target.closest("#btn-close-editor")) { editingTarget = null; renderShiftEditor(); return; }
      if (e.target.closest("#btn-save-shift") && editingTarget) {
        const ph = editingTarget.phase || state.activePhase;
        const s = (state.schedules[ph][editingTarget.dayKey] || []).find((x) => x.id === editingTarget.shiftId);
        if (s) {
          s.job = document.getElementById("ed-job").value;
          s.start = document.getElementById("ed-start").value || "09:00";
          s.end = document.getElementById("ed-end").value || "17:00";
          s.note = document.getElementById("ed-note").value;
        }
        editingTarget = null;
        saveState();
        renderAll();
        showToast("Agenda actualizada");
        return;
      }
      if (e.target.closest("#btn-delete-shift") && editingTarget) {
        const ph = editingTarget.phase || state.activePhase;
        state.schedules[ph][editingTarget.dayKey] = (state.schedules[ph][editingTarget.dayKey] || []).filter((x) => x.id !== editingTarget.shiftId);
        editingTarget = null;
        saveState();
        renderAll();
        showToast("Turno borrado de agenda");
        return;
      }

      // Catalog & Comparator
      const catChip = e.target.closest("[data-cat]");
      if (catChip) { state.catalogCategory = catChip.getAttribute("data-cat"); saveState(); renderCatalogSubview(); return; }

      const presetBtn = e.target.closest("[data-cmp-preset]");
      if (presetBtn) {
        const pr = (DATA.comparePresets || []).find((x) => x.id === presetBtn.getAttribute("data-cmp-preset"));
        if (pr) { state.compareIds = pr.ids.slice(); saveState(); renderCatalogSubview(); document.getElementById("compare-container")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
        return;
      }
      if (e.target.closest("#btn-open-custom-compare")) {
        if (state.compareIds.length < 2) state.compareIds = ["m-formula-pant", "m-hexair-bib", "m-charge-midlayer"];
        saveState();
        renderCatalogSubview();
        return;
      }
      const cmpBtn = e.target.closest("[data-toggle-compare]");
      if (cmpBtn) {
        const id = cmpBtn.getAttribute("data-toggle-compare");
        if (state.compareIds.includes(id)) state.compareIds = state.compareIds.filter((x) => x !== id);
        else { if (state.compareIds.length >= 5) state.compareIds.shift(); state.compareIds.push(id); }
        saveState();
        renderCatalogSubview();
        return;
      }
      if (e.target.closest("#btn-clear-compare")) { state.compareIds = []; saveState(); renderCatalogSubview(); return; }

      // Copy & Speak
      const cp = e.target.closest("[data-copy-text]");
      if (cp) { copyText(cp.getAttribute("data-copy-text")); return; }
      const spk = e.target.closest("[data-speak-en]");
      if (spk) { speakEnglish(spk.getAttribute("data-speak-en")); return; }

      // Vail Queue
      const qv = e.target.closest("[data-queue-vail]");
      if (qv) {
        const pid = qv.getAttribute("data-queue-vail");
        state.quickProductId = pid;
        state.kjusMode = "stock";
        switchTab("kjus");
        renderKjusTab();
        const sel = document.getElementById("vq-prod");
        if (sel) sel.value = pid;
        document.getElementById("vq-prod")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      const szPill = e.target.closest("[data-sz-prod]");
      if (szPill) {
        const pid = szPill.getAttribute("data-sz-prod");
        const sz = szPill.getAttribute("data-sz-val");
        const cur = szPill.getAttribute("data-st") || "bc";
        const next = cur === "bc" ? "vail" : cur === "vail" ? "out" : "bc";
        state.sizeStatusMap[pid] = state.sizeStatusMap[pid] || {};
        state.sizeStatusMap[pid][sz] = next;
        if (next === "vail") {
          const p = allProducts().find((x) => x.id === pid);
          if (p && !state.vailQueue.some((q) => q.prodId === pid && q.size === sz)) {
            state.vailQueue.unshift({ id: "vq_" + Date.now(), prodId: pid, prodName: p.name, sku: p.sku || "", size: sz, color: (p.defaultColors && p.defaultColors[0]) || "Ver web", guest: "Falta en BC", status: "pending" });
          }
          showToast(`Talle ${sz} marcado para pedir a Vail`);
        }
        saveState();
        renderStockSubview();
        return;
      }

      const cycVq = e.target.closest("[data-cycle-vq]");
      if (cycVq) {
        const item = state.vailQueue.find((x) => x.id === cycVq.getAttribute("data-cycle-vq"));
        if (item) { item.status = item.status === "ordered" ? "pending" : "ordered"; saveState(); renderStockSubview(); }
        return;
      }
      const delVq = e.target.closest("[data-del-vq]");
      if (delVq) { state.vailQueue = state.vailQueue.filter((x) => x.id !== delVq.getAttribute("data-del-vq")); saveState(); renderStockSubview(); return; }

      // Sales & Practice
      const sm = e.target.closest("[data-sales-mode]");
      if (sm) { state.salesMode = sm.getAttribute("data-sales-mode"); saveState(); renderSalesTab(); return; }
      const srvMom = e.target.closest("[data-srv-moment]");
      if (srvMom) { state.serviceMoment = srvMom.getAttribute("data-srv-moment"); saveState(); renderLuxuryServices(); return; }
      const pracCat = e.target.closest("[data-prac-cat]");
      if (pracCat) { state.practiceCategory = pracCat.getAttribute("data-prac-cat"); state.practiceIndex = 0; saveState(); renderPracticeSimulator(); return; }

      const pickOpt = e.target.closest("[data-practice-pick]");
      if (pickOpt) {
        const list = filteredChallenges();
        const ch = list[((state.practiceIndex % list.length) + list.length) % list.length];
        const oIdx = Number(pickOpt.getAttribute("data-practice-pick"));
        if (state.practiceAnswered[ch.id] === undefined) {
          state.practiceAnswered[ch.id] = oIdx;
          if (ch.options[oIdx]?.correct) state.practiceScore += 1;
          saveState();
        } else {
          state.practiceAnswered[ch.id] = oIdx;
        }
        renderPracticeSimulator();
        return;
      }
      if (e.target.closest("#btn-next-practice")) { state.practiceIndex = (state.practiceIndex + 1) % (filteredChallenges().length || 1); saveState(); renderPracticeSimulator(); return; }
      if (e.target.closest("#btn-prev-practice")) { const l = filteredChallenges().length || 1; state.practiceIndex = (state.practiceIndex - 1 + l) % l; saveState(); renderPracticeSimulator(); return; }
      if (e.target.closest("#btn-reset-practice")) { state.practiceIndex = 0; state.practiceScore = 0; state.practiceAnswered = {}; saveState(); renderPracticeSimulator(); return; }
      const stg = e.target.closest("[data-stage]");
      if (stg) { state.salesStage = stg.getAttribute("data-stage"); saveState(); renderSalesTab(); }
    });

    // Change listeners
    document.addEventListener("change", (e) => {
      if (e.target.matches("[data-toggle-punch-offline]")) {
        state.livePunch.systemOffline = e.target.checked;
        saveState();
        return;
      }
      if (e.target.matches("[data-adjust-live-in]")) {
        adjustLiveCheckInTime(e.target.value);
        return;
      }
      const slotSel = e.target.closest("[data-cmp-slot]");
      if (slotSel && slotSel.value) {
        state.compareIds[Number(slotSel.getAttribute("data-cmp-slot"))] = slotSel.value;
        saveState();
        renderCatalogSubview();
        return;
      }
      if (e.target.id === "cmp-add-slot" && e.target.value) {
        state.compareIds.push(e.target.value);
        saveState();
        renderCatalogSubview();
      }
    });

    // Dashboard buttons
    document.getElementById("btn-dash-prev-wk").addEventListener("click", () => { state.dashWeekOffset -= 1; saveState(); renderDashboard(); });
    document.getElementById("btn-dash-next-wk").addEventListener("click", () => { state.dashWeekOffset += 1; saveState(); renderDashboard(); });
    document.getElementById("btn-dash-today-wk").addEventListener("click", () => { state.dashWeekOffset = 0; state.dashSelectedIso = getMountainNow().isoToday; saveState(); renderDashboard(); });
    document.getElementById("btn-dash-go-jan6").addEventListener("click", () => {
      state.activePhase = "phase2";
      state.calMonth = "jan-post";
      state.selectedDateIso = "2027-01-06";
      state.schedView = "month";
      saveState();
      switchTab("schedule");
      renderSchedule();
    });
    document.getElementById("btn-dash-payroll-export").addEventListener("click", () => {
      copyText(buildFormalPayrollReport("kjus"), "Planilla KJUS en inglés copiada para Payroll");
    });
    document.getElementById("btn-dash-dl-ics").addEventListener("click", generateIcsFullSeason);

    // Backfill form listeners
    document.getElementById("bf-job").addEventListener("change", (e) => {
      const j = e.target.value;
      document.getElementById("bf-rate").value = String(rateForJob(j));
      if (!editingLogId) {
        document.getElementById("bf-in").value = j === "hyatt" ? "06:30" : j === "moose" ? "16:00" : "09:45";
        document.getElementById("bf-out").value = j === "hyatt" ? "15:00" : j === "moose" ? "21:30" : "19:00";
      }
      computeBackfillPreview();
    });
    ["bf-in", "bf-out", "bf-break-in", "bf-break-out", "bf-break-mins", "bf-direct-hours", "bf-rate", "bf-tips-exp", "bf-tips-rec"].forEach((id) => {
      document.getElementById(id).addEventListener("input", computeBackfillPreview);
    });

    document.getElementById("bf-photos").addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      for (const f of files) {
        try {
          const compressed = await compressImageFile(f);
          PHOTO_CACHE.set(compressed.id, compressed);
          pendingFormPhotos.push(compressed);
        } catch (_) {}
      }
      e.target.value = "";
      renderPendingFormPhotos();
      showToast(`${files.length} captura(s) lista(s) para guardar`);
    });

    document.getElementById("btn-save-timelog").addEventListener("click", () => saveBackfillForm(false));
    document.getElementById("btn-save-and-prevday").addEventListener("click", () => saveBackfillForm(true));
    document.getElementById("btn-bf-cancel-edit").addEventListener("click", () => resetBackfillForm("kjus"));

    // Hyatt Tip Split Calculator
    ["tc-pool", "tc-people", "tc-my-pct", "tc-already"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderTipSplitCalculator);
    });
    document.getElementById("btn-apply-tip-calc").addEventListener("click", () => {
      const res = renderTipSplitCalculator();
      document.getElementById("bf-job").value = "hyatt";
      document.getElementById("bf-rate").value = String(rateForJob("hyatt"));
      document.getElementById("bf-tips-exp").value = String(res.myShare);
      document.getElementById("bf-tips-rec").value = String(res.already);
      computeBackfillPreview();
      document.getElementById("bf-coworker").focus();
      showToast("Tips pasadas al formulario del turno Hyatt");
    });

    // Payday settings & exports
    document.getElementById("pay-cycle-mode").addEventListener("change", (e) => { state.payCycleMode = e.target.value; saveState(); renderAll(); });
    document.getElementById("tax-est-pct").addEventListener("change", (e) => { state.taxEstPct = Number(e.target.value) || 0; saveState(); renderPaydayPanels(); });
    document.getElementById("btn-copy-kjus-payroll").addEventListener("click", () => copyText(buildFormalPayrollReport("kjus"), "Reporte formal KJUS en inglés copiado"));
    document.getElementById("btn-copy-hyatt-payroll").addEventListener("click", () => copyText(buildFormalPayrollReport("hyatt"), "Reporte Park Hyatt + Tips copiado"));

    // Direct buttons
    document.getElementById("btn-download-ics").addEventListener("click", generateIcsFullSeason);
    document.getElementById("btn-dl-ics-2").addEventListener("click", generateIcsFullSeason);
    document.getElementById("btn-copy-sync-url").addEventListener("click", () => copyText(buildShareSyncUrl(), "Link copiado — abrilo en Safari de tu iPhone"));
    document.getElementById("btn-cloud-push").addEventListener("click", cloudPushGist);
    document.getElementById("btn-cloud-pull").addEventListener("click", cloudPullGist);

    document.getElementById("btn-export-json").addEventListener("click", exportFullJsonBackup);
    document.getElementById("btn-export-json-mobile").addEventListener("click", exportFullJsonBackup);
    document.getElementById("input-import-json").addEventListener("change", (e) => importFullJsonBackup(e.target.files?.[0]));
    document.getElementById("input-import-json-mobile").addEventListener("change", (e) => importFullJsonBackup(e.target.files?.[0]));

    document.getElementById("chk-day-before").addEventListener("change", (e) => { state.alertOneDayBefore = e.target.checked; saveState(); });
    document.getElementById("chk-hyatt-break").addEventListener("change", (e) => { state.deductHyattBreak = e.target.checked; saveState(); renderSchedule(); });

    [["rate-hyatt", "hyatt"], ["tips-hyatt", "hyattTipsPerShift"], ["rate-kjus", "kjus"], ["rate-moose", "moose"], ["tips-moose", "mooseTipsPerShift"]].forEach(([id, key]) => {
      document.getElementById(id).addEventListener("input", (e) => { state.rates[key] = Number(e.target.value) || 0; saveState(); renderAll(); });
    });

    document.getElementById("alarm-lead").addEventListener("change", (e) => { state.alarmLeadMin = Number(e.target.value) || 45; saveState(); });
    document.getElementById("btn-quick-share").addEventListener("click", () => {
      const sched = state.schedules[state.activePhase];
      const rows = DAYS.map((d) => `${d.short}: ${(sched[d.key] || []).map((s) => `${s.start}-${s.end} ${JOBS[s.job].short}`).join(" + ") || "Libre"}`).join("\n");
      copyText(rows, "Semana copiada");
    });

    // Telegram
    document.getElementById("tg-token").addEventListener("change", (e) => { state.telegram.token = e.target.value.trim(); saveState(); });
    document.getElementById("tg-chat").addEventListener("change", (e) => { state.telegram.chatId = e.target.value.trim(); saveState(); });
    document.getElementById("btn-send-telegram").addEventListener("click", async () => {
      const mt = getMountainNow();
      const tmrDay = DAYS.find((d) => d.index === (mt.dayIdx + 1) % 7);
      const list = (state.schedules[state.activePhase][tmrDay.key] || []).map((s) => `• ${s.start}–${s.end}: ${JOBS[s.job].label}`).join("\n");
      const msg = `Recordatorio mañana (${tmrDay.name}):\n${list || "• Libre"}`;
      if (!state.telegram.token || !state.telegram.chatId) { copyText(msg, "Recordatorio copiado"); return; }
      try {
        const r = await fetch(`https://api.telegram.org/bot${state.telegram.token}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: state.telegram.chatId, text: msg }) });
        showToast(r.ok ? "Enviado a Telegram" : "Revisá Token/Chat ID");
      } catch (_) { copyText(msg); }
    });

    // Custom KJUS product
    document.getElementById("btn-toggle-new-prod").addEventListener("click", () => document.getElementById("new-prod-drawer").classList.toggle("hidden"));
    document.getElementById("btn-cancel-new-prod").addEventListener("click", () => document.getElementById("new-prod-drawer").classList.add("hidden"));
    document.getElementById("btn-save-new-prod").addEventListener("click", () => {
      const name = document.getElementById("np-name").value.trim();
      if (!name) { showToast("Escribí el nombre"); return; }
      state.customProducts.unshift({
        id: "custom-" + Date.now(), sku: document.getElementById("np-sku").value.trim() || "BC-LOCAL",
        image: document.getElementById("np-img").value.trim() || "./icon.svg", name,
        category: document.getElementById("np-cat").value, spotlight5: false,
        priceUsd: Number(document.getElementById("np-price").value) || 0, warmth: Number(document.getElementById("np-warmth").value) || 3,
        warmthLabel: "Tienda BC", waterproof: "20K / 20K", defaultSizes: ["48", "50", "52", "54", "56"],
        defaultColors: ["Beaver Creek Floor"], insulation: document.getElementById("np-ins").value.trim() || "4-Way Stretch",
        liningTech: "Graphene", shellTech: "4-Way Stretch",
        keyDiffEs: document.getElementById("np-diff").value.trim() || "Cargada en BC.",
        pitchEn: document.getElementById("np-pitch").value.trim() || "Swiss four-way stretch across every layer."
      });
      state.catalogCategory = "all";
      saveState();
      document.getElementById("new-prod-drawer").classList.add("hidden");
      renderKjusTab();
      showToast("Prenda agregada");
    });

    document.getElementById("catalog-search").addEventListener("input", (e) => { state.catalogSearch = e.target.value; renderCatalogSubview(); });
    document.getElementById("sales-search").addEventListener("input", (e) => { state.salesSearch = e.target.value; renderSalesTab(); });
    document.getElementById("quick-stock-search").addEventListener("input", (e) => { state.quickSearch = e.target.value; renderStockSubview(); });
    document.getElementById("quick-stock-select").addEventListener("change", (e) => { state.quickProductId = e.target.value; state.quickSearch = ""; document.getElementById("quick-stock-search").value = ""; saveState(); renderStockSubview(); });
    document.getElementById("quick-size-filter").addEventListener("change", (e) => { state.quickSizeFilter = e.target.value; renderStockSubview(); });

    document.getElementById("sz-type").addEventListener("change", populateSizeSelectorOptions);
    document.getElementById("sz-val").addEventListener("change", updateSizeCalculator);
    document.getElementById("sz-len").addEventListener("change", updateSizeCalculator);

    document.getElementById("vq-prod").addEventListener("change", (e) => {
      const p = allProducts().find((x) => x.id === e.target.value);
      const openLink = document.getElementById("btn-open-selected-kjus");
      if (openLink && p) openLink.href = kjusUrlFor(p);
    });
    document.getElementById("btn-add-vail-queue").addEventListener("click", () => {
      const p = allProducts().find((x) => x.id === document.getElementById("vq-prod").value) || allProducts()[0];
      state.vailQueue.unshift({
        id: "vq_" + Date.now(), prodId: p.id, prodName: p.name, sku: p.sku || "",
        size: document.getElementById("vq-size").value,
        color: document.getElementById("vq-color").value.trim() || (p.defaultColors && p.defaultColors[0]) || "Ver web",
        guest: document.getElementById("vq-guest").value.trim(), status: "pending"
      });
      document.getElementById("vq-guest").value = "";
      saveState();
      renderStockSubview();
      showToast("Sumado a cola de Vail");
    });
    document.getElementById("btn-copy-vail-batch").addEventListener("click", () => copyText(buildVailBatchMessage(), "Pedido copiado en inglés para Vail"));
    ["gm-gender", "gm-climate", "gm-golf"].forEach((id) => document.getElementById(id).addEventListener("change", renderGuestMatcher));
  }

  function renderAll() {
    applyTheme();
    switchTab(state.activeTab || "dashboard");
    renderDashboard();
    renderTrackerTab();
    renderSchedule();
    populateSizeSelectorOptions();
    renderSizeGuideTables();
    renderKjusTab();
    renderSalesTab();
    updateClockBanner();
  }

  if (location.protocol.startsWith("http")) {
    fetch("./kjus-live-stock.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.items) {
          LIVE_STOCK = d;
          renderKjusTab();
        }
      })
      .catch(() => {});
  }

  resetBackfillForm("kjus");
  bindEvents();
  loadAllPhotosToCache().then(() => renderAll());
  setInterval(tickLivePunchDigits, 1000);
  setInterval(updateClockBanner, 20000);

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();
