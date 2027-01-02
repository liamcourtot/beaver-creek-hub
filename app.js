(function () {
  "use strict";

  const STORAGE_KEY = "bc_alpine_hub_v11";
  const LEGACY_KEYS = ["bc_alpine_hub_v10", "bc_alpine_hub_v8", "bc_alpine_hub_v7", "bc_alpine_hub_v6", "bc_alpine_hub_v5", "bc_alpine_hub_v4", "bc_alpine_hub_v3", "bc_obhivion_hub_v2"];
  const MEDIA_DB_NAME = "bc_hub_media_db";
  const MEDIA_STORE = "photos";
  const APP_PUBLIC_URL = "https://liamcourtot.github.io/beaver-creek-hub/";

  const DATA = window.BC_HUB_DATA;
  let LIVE_STOCK = { updatedAt: null, items: {} };
  const PHOTO_CACHE = new Map();
  let pendingFormPhotos = [];
  let editingLogId = null;
  let activeLightboxPhotoId = null;
  let userPickedPunchJob = false;
  let lockscreenCardActive = false;
  let silentWavBlobUrl = null;
  let lockscreenArtworkPng = null;
  let lastLockscreenTitle = "";
  let showManualCheckoutPanel = false;
  let dashInlineEditTarget = null; // { iso, shiftId | null, scope: "date" | "template" }
  const firedReminders = new Set();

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
    hyatt: { id: "hyatt", label: "Park Hyatt · IRD", short: "Park Hyatt", code: "HY", cls: "job-hyatt", location: "Park Hyatt Beaver Creek · In-Room Dining" },
    kjus:  { id: "kjus",  label: "KJUS",             short: "KJUS",       code: "KJ", cls: "job-kjus",  location: "KJUS Beaver Creek · 46 Avondale Ln #115" },
    moose: { id: "moose", label: "Blue Moose Pizza", short: "Blue Moose", code: "BM", cls: "job-moose", location: "Blue Moose Pizza · Beaver Creek Village" },
    julia: { id: "julia", label: "Julia / Libre",    short: "Julia / Off",code: "JU", cls: "job-julia", location: "Tiempo libre / con Julia" }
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

  const TASK_CAT_LABELS = {
    hyatt: "Park Hyatt / HR",
    kjus: "KJUS",
    bank: "Banco / Trámite",
    personal: "Personal"
  };

  // ==================== INDEXED-DB PHOTO VAULT ====================
  function openMediaDb() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) { resolve(null); return; }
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
            if (w >= h) { h = Math.round((h * MAX_DIM) / w); w = MAX_DIM; }
            else { w = Math.round((w * MAX_DIM) / h); h = MAX_DIM; }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve({
            id: "ph_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
            name: file.name || "foto-tips.jpg",
            dataUrl: canvas.toDataURL("image/jpeg", 0.82),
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
        desc: "2 noches en Blue Moose (Mar y Jue), 2 tardes de $26/h en KJUS y Lunes/Sábado tarde con Julia.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Día completo KJUS" }],
          mon: [
            { id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "Salís 16:00 con Julia" },
            { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Tarde con Julia" }
          ],
          tue: [
            { id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "tu2", job: "moose", start: "16:00", end: "21:30", note: "Blue Moose" }
          ],
          wed: [
            { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "w2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde KJUS" }
          ],
          thu: [
            { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "th2", job: "moose", start: "16:00", end: "21:30", note: "Blue Moose" }
          ],
          fri: [
            { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
            { id: "f2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde KJUS" }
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
        title: "Opción 2 (Hasta 5 Ene) · 3 turnos Blue Moose",
        desc: "Tres turnos en Blue Moose (Lun, Mié y Sáb) hasta cerrar el 5 de enero.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Día completo KJUS" }],
          mon: [{ id: "m1", job: "kjus", start: "09:45", end: "15:45", note: "Mañana KJUS" }, { id: "m2", job: "moose", start: "16:00", end: "21:30", note: "Blue Moose" }],
          tue: [{ id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "tu2", job: "julia", start: "15:30", end: "21:00", note: "Julia" }],
          wed: [{ id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "w2", job: "moose", start: "16:00", end: "21:30", note: "Blue Moose" }],
          thu: [{ id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "th2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde KJUS" }],
          fri: [{ id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "f2", job: "julia", start: "15:30", end: "21:30", note: "Julia" }],
          sat: [{ id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "sa2", job: "moose", start: "16:00", end: "21:30", note: "Blue Moose" }]
        }
      },
      {
        id: "p1_tue11",
        phase: "phase1",
        title: "Opción 3 (Hasta 5 Ene) · Martes 11:00–20:00 en Hyatt",
        desc: "Por si un martes mantenés el turno de 11 a 20 en Hyatt.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "KJUS" }],
          mon: [{ id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "KJUS" }, { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Julia" }],
          tue: [{ id: "tu1", job: "hyatt", start: "11:00", end: "20:00", note: "Martes 11–20" }],
          wed: [{ id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "w2", job: "kjus", start: "15:15", end: "19:00", note: "KJUS" }],
          thu: [{ id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "th2", job: "moose", start: "16:00", end: "21:30", note: "Moose" }],
          fri: [{ id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "f2", job: "julia", start: "15:30", end: "21:30", note: "Julia" }],
          sat: [{ id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "sa2", job: "moose", start: "16:00", end: "21:30", note: "Moose" }]
        }
      },
      {
        id: "p2_balanced",
        phase: "phase2",
        title: "Opción 4 (Desde 6 Ene · Recomendada) · Hyatt + 3 tardes KJUS + Julia",
        desc: "Cero Blue Moose. 5 mañanas Hyatt + Dom/Lun KJUS + 3 tardes KJUS ($26/h) saliendo 19:15.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Full day KJUS" }],
          mon: [{ id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "KJUS" }, { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Julia" }],
          tue: [{ id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "tu2", job: "julia", start: "15:30", end: "21:00", note: "Libre" }],
          wed: [{ id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "w2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde KJUS" }],
          thu: [{ id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "th2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde KJUS" }],
          fri: [{ id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "f2", job: "julia", start: "15:30", end: "21:30", note: "Julia" }],
          sat: [{ id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "sa2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde KJUS" }]
        }
      },
      {
        id: "p2_max",
        phase: "phase2",
        title: "Opción 5 (Desde 6 Ene · Máximo Ingreso) · Hyatt + 4 tardes KJUS",
        desc: "Máxima facturación a $26/h en KJUS terminando siempre antes de las 19:30.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Full day KJUS" }],
          mon: [{ id: "m1", job: "kjus", start: "09:45", end: "18:30", note: "Full day KJUS" }],
          tue: [{ id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "tu2", job: "kjus", start: "15:15", end: "19:15", note: "KJUS" }],
          wed: [{ id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "w2", job: "kjus", start: "15:15", end: "19:15", note: "KJUS" }],
          thu: [{ id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "th2", job: "julia", start: "15:30", end: "21:30", note: "Julia" }],
          fri: [{ id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "f2", job: "kjus", start: "15:15", end: "19:30", note: "KJUS" }],
          sat: [{ id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "sa2", job: "kjus", start: "15:15", end: "19:30", note: "KJUS" }]
        }
      },
      {
        id: "p2_light",
        phase: "phase2",
        title: "Opción 6 (Desde 6 Ene · Liviana) · Hyatt + 1 tarde KJUS",
        desc: "4 tardes libres a las 15:00 para descansar o esquiar más.",
        schedule: {
          sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "KJUS" }],
          mon: [{ id: "m1", job: "kjus", start: "09:45", end: "16:30", note: "KJUS" }, { id: "m2", job: "julia", start: "16:45", end: "21:30", note: "Julia" }],
          tue: [{ id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "Libre 15:00" }],
          wed: [{ id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "Libre 15:00" }],
          thu: [{ id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "IRD" }, { id: "th2", job: "kjus", start: "15:15", end: "19:15", note: "KJUS" }],
          fri: [{ id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "Libre 15:00" }],
          sat: [{ id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "Libre 15:00" }]
        }
      }
    ];
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function defaultState() {
    const opts = buildAllOptions();
    const mt = getMountainNow();
    const todayPhase = phaseForDate(parseIsoDate(mt.isoToday));
    return {
      theme: "light",
      themeMode: "auto", // auto (follows iPhone Day/Night) | light (60% Beige / 30% Charcoal) | dark (60% Charcoal / 30% Beige)
      activeTab: "dashboard",
      activePhase: todayPhase,
      focusOverride: "auto", // auto | off | kjus | hyatt | moose
      dashWeekOffset: 0,
      dashSelectedIso: mt.isoToday,
      logFilter: "all",
      payCycleMode: "mon-sun",
      taxEstPct: 0,
      icsAlert1d: true,
      icsAlertPre: true,
      icsAlertCheckin: true,
      icsAlertCheckout: true,
      icsRangeDays: 7,
      icsSequence: 1,
      icsPendingSync: false,
      icsSyncedEvents: {},
      dateOverrides: {},
      autoIosStopwatch: false,
      iosShortcutConfigured: false,
      livePunch: {
        active: false,
        onBreak: false,
        job: "kjus",
        dateIso: mt.isoToday,
        checkInEpoch: null,
        checkInHhmm: "",
        currentBreakStartEpoch: null,
        currentBreakStartHhmm: "",
        breaks: [],
        systemOffline: true
      },
      timeLogs: [],
      tasks: [
        {
          id: "tk_sample_1",
          title: "Revisar horas cargadas en KJUS para el pago del jueves",
          cat: "kjus",
          dateIso: mt.isoToday,
          timeHhmm: "15:15",
          leadMin: 1440,
          note: "Verificar días anteriores mientras arreglan el sistema",
          done: false
        }
      ],
      schedView: "month",
      calMonth: todayPhase === "phase2" ? "jan-post" : "season",
      selectedDateIso: mt.isoToday,
      weekOffset: 0,
      kjusMode: "stock",
      salesMode: "services",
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
      focusKjusQuery: "",
      sizeStatusMap: {
        "m-formula": { "48": "bc", "50": "bc", "52": "bc", "54": "bc", "56": "vail" },
        "m-hexair-edge": { "48": "bc", "50": "bc", "52": "vail", "54": "bc", "56": "bc" },
        "m-capture": { "48": "bc", "50": "bc", "52": "vail", "54": "bc", "56": "vail" },
        "m-frozen-smoke": { "48": "vail", "50": "bc", "52": "bc", "54": "vail", "56": "out" },
        "m-verbier-luxe": { "48": "vail", "50": "bc", "52": "vail", "54": "bc", "56": "vail" },
        "m-formula-pant": { "48": "bc", "50": "bc", "52": "bc", "52S": "vail", "52L": "bc", "54": "bc" }
      },
      vailQueue: [
        { id: "vq1", prodId: "m-capture", prodName: "Men's Capture Jacket", sku: "K01130", size: "52 Reg (L · 36 Reg)", color: "Malt / Kjus Navy", guest: "Consultar stock Vail", status: "pending" }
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
        livePunch: { ...base.livePunch, ...(saved.livePunch || {}), ...((fromHash && fromHash.livePunch) || {}) },
        timeLogs: Array.isArray((fromHash && fromHash.timeLogs) || saved.timeLogs)
          ? ((fromHash && fromHash.timeLogs) || saved.timeLogs)
          : [],
        tasks: Array.isArray((fromHash && fromHash.tasks) || saved.tasks)
          ? ((fromHash && fromHash.tasks) || saved.tasks)
          : base.tasks,
        rates: { ...base.rates, ...(saved.rates || {}), ...((fromHash && fromHash.rates) || {}) },
        schedules: { ...base.schedules, ...(saved.schedules || {}), ...((fromHash && fromHash.schedules) || {}) },
        dateOverrides: { ...(saved.dateOverrides || {}), ...((fromHash && fromHash.dateOverrides) || {}) },
        icsSyncedEvents: { ...(saved.icsSyncedEvents || {}) },
        sizeStatusMap: { ...base.sizeStatusMap, ...(saved.sizeStatusMap || {}), ...((fromHash && fromHash.sizeStatusMap) || {}) },
        telegram: { ...base.telegram, ...(saved.telegram || {}) },
        gist: { ...base.gist, ...(saved.gist || {}) }
      };

      if (!["auto", "light", "dark"].includes(merged.themeMode)) {
        merged.themeMode = "auto";
      }
      if (!["dashboard", "tracker", "schedule", "kjus", "sales"].includes(merged.activeTab)) {
        merged.activeTab = "dashboard";
      }
      if (!["month", "weekgrid", "options"].includes(merged.schedView)) merged.schedView = "month";
      if (!["services", "practice", "matcher", "library"].includes(merged.salesMode)) merged.salesMode = "services";

      if (fromHash) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        setTimeout(() => showToast("Datos sincronizados con éxito"), 400);
      }
      return merged;
    } catch (_) {
      return base;
    }
  }

  let state = loadState();
  let editingTarget = null;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function resolveEffectiveTheme() {
    if (state.themeMode === "light") return "light";
    if (state.themeMode === "dark") return "dark";
    const sysDark = typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return sysDark ? "dark" : "light";
  }

  function applyTheme() {
    const eff = resolveEffectiveTheme();
    state.theme = eff;
    document.documentElement.setAttribute("data-theme", eff);
    const metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) metaTheme.setAttribute("content", eff === "dark" ? "#18191C" : "#F2EDE4");
    const lbl = document.getElementById("theme-label");
    if (lbl) {
      lbl.textContent = state.themeMode === "auto"
        ? `Auto · ${eff === "dark" ? "Noche" : "Día"}`
        : eff === "dark"
        ? "Noche"
        : "Día";
    }
  }

  function cycleThemeMode() {
    const curEff = resolveEffectiveTheme();
    if (state.themeMode === "auto") {
      state.themeMode = curEff === "dark" ? "light" : "dark";
    } else if (state.themeMode === "dark") {
      state.themeMode = "light";
    } else {
      state.themeMode = "auto";
    }
    saveState();
    applyTheme();
    if (state.themeMode === "auto") {
      showToast("Modo Automático · Sigue Día/Noche de tu iPhone");
    } else if (state.themeMode === "dark") {
      showToast("Modo Noche · 60% Charcoal · 30% Beige · 10% Naranja KJUS");
    } else {
      showToast("Modo Día · 60% Beige · 30% Charcoal · 10% Naranja KJUS");
    }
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
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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

  function minutesToHhmm(mins) {
    const norm = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(norm / 60);
    const m = norm % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function epochFromMountainHhmm(targetHhmm) {
    const mt = getMountainNow();
    const targetSec = parseMinutes(targetHhmm) * 60;
    let diffSec = mt.totalSec - targetSec;
    if (diffSec < -43200) diffSec += 86400;
    if (diffSec < 0) diffSec = 0;
    return Date.now() - diffSec * 1000;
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
    return dateObj <= new Date(2027, 0, 5, 23, 59, 59) ? "phase1" : "phase2";
  }

  function shiftsForDate(dateObj) {
    const iso = toIsoDate(dateObj);
    const ph = phaseForDate(dateObj);
    const dayObj = DAYS.find((d) => d.index === dateObj.getDay()) || DAYS[0];
    const hasOverride = Boolean(state.dateOverrides && Array.isArray(state.dateOverrides[iso]));
    const rawList = hasOverride ? state.dateOverrides[iso] : (state.schedules[ph][dayObj.key] || []);
    const list = rawList.slice().sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));
    let hours = 0, usd = 0;
    list.forEach((s) => {
      if (s.job !== "julia") hours += shiftDurationHours(s);
      usd += shiftUsd(s);
    });
    return { iso, phase: ph, dayObj, shifts: list, hours, usd, hasOverride };
  }

  function markScheduleModified(toastMsg) {
    state.icsPendingSync = true;
    firedReminders.clear();
    saveState();
    renderAll();
    if (toastMsg) showToast(toastMsg);
  }

  function ensureDateOverrideList(iso) {
    state.dateOverrides = state.dateOverrides || {};
    if (!Array.isArray(state.dateOverrides[iso])) {
      const d = parseIsoDate(iso);
      const ph = phaseForDate(d);
      const dayObj = DAYS.find((x) => x.index === d.getDay()) || DAYS[0];
      state.dateOverrides[iso] = clone(state.schedules[ph][dayObj.key] || []);
    }
    return state.dateOverrides[iso];
  }

  function removeShiftOnDate(iso, shiftId) {
    const list = ensureDateOverrideList(iso);
    state.dateOverrides[iso] = list.filter((s) => s.id !== shiftId);
    if (dashInlineEditTarget && dashInlineEditTarget.iso === iso && dashInlineEditTarget.shiftId === shiftId) {
      dashInlineEditTarget = null;
    }
    markScheduleModified(`Turno quitado el ${formatShortDateEs(iso)} · Avisos actualizados`);
  }

  function resetDateOverride(iso) {
    if (state.dateOverrides && state.dateOverrides[iso]) {
      delete state.dateOverrides[iso];
      dashInlineEditTarget = null;
      markScheduleModified(`${formatShortDateEs(iso)} volvió al horario habitual`);
    }
  }

  function logsForDate(iso) {
    return (state.timeLogs || []).filter((l) => l.dateIso === iso);
  }

  function allProducts() {
    return [...DATA.products, ...(state.customProducts || [])];
  }

  // ==================== MOUNTAIN TIME & SMART SHIFT DETECTION ====================
  function getMountainNow() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Denver",
      year: "numeric", month: "2-digit", day: "2-digit",
      weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
    }).formatToParts(now);
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    const wkMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dayIdx = wkMap[map.weekday] ?? now.getDay();
    const hour = Number(map.hour === "24" ? 0 : map.hour);
    const minute = Number(map.minute);
    const second = Number(map.second) || 0;
    const hhmm = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    const isoToday = `${map.year}-${map.month}-${map.day}`;
    const totalMin = hour * 60 + minute;
    return { dayIdx, hour, minute, second, hhmm, totalMin, totalSec: totalMin * 60 + second, isoToday };
  }

  function detectOverdueCheckoutShift() {
    if (!state.livePunch.active) return null;
    const mt = getMountainNow();
    const todayInfo = shiftsForDate(parseIsoDate(mt.isoToday));
    const jobShifts = todayInfo.shifts.filter((s) => s.job === state.livePunch.job);
    for (const s of jobShifts) {
      const eMin = parseMinutes(s.end);
      if (mt.totalMin >= eMin + 5 && parseMinutes(state.livePunch.checkInHhmm || mt.hhmm) < eMin) {
        return s;
      }
    }
    return null;
  }

  function syncNotificationUi() {
    const btn = document.getElementById("btn-enable-web-notif");
    if (!btn) return;
    if ("Notification" in window && Notification.permission === "granted") {
      btn.textContent = "Notificaciones de App activas ✓";
      btn.classList.add("btn-green");
    } else {
      btn.textContent = "Permitir notificaciones de la App";
      btn.classList.remove("btn-green");
    }
    const c1 = document.getElementById("chk-ics-1d");
    const cPre = document.getElementById("chk-ics-pre");
    const cIn = document.getElementById("chk-ics-checkin");
    const cOut = document.getElementById("chk-ics-checkout");
    const rng = document.getElementById("ics-range-days");
    if (c1) c1.checked = state.icsAlert1d !== false;
    if (cPre) cPre.checked = state.icsAlertPre !== false;
    if (cIn) cIn.checked = state.icsAlertCheckin !== false;
    if (cOut) cOut.checked = state.icsAlertCheckout !== false;
    if (rng) rng.value = String(state.icsRangeDays || 7);
  }

  async function requestWebNotifications() {
    if (!("Notification" in window)) {
      showToast("En iPhone: primero agregala a Inicio (Paso 1) o activá las alarmas .ics de al lado");
      return;
    }
    try {
      const perm = Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();
      syncNotificationUi();
      if (perm === "granted") {
        new Notification("Avisos de Check-In activos · Beaver Creek", {
          body: "Te vamos a avisar para hacer Check-In y Check-Out en tus turnos.",
          icon: "./icon.svg"
        });
        showToast("Notificaciones activadas en este dispositivo");
      } else {
        showToast("Usá el botón «Activar estas alarmas en mi iPhone (.ics)» para avisos garantizados");
      }
    } catch (_) {
      showToast("Activá las alarmas .ics al lado para que suenen en el Calendario del iPhone");
    }
  }

  function checkLiveShiftNotifications() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const mt = getMountainNow();
    const todayInfo = shiftsForDate(parseIsoDate(mt.isoToday));
    const todayLogs = logsForDate(mt.isoToday);

    if (!state.livePunch.active) {
      for (const s of todayInfo.shifts) {
        if (s.job === "julia") continue;
        const sMin = parseMinutes(s.start);
        const alreadyLogged = todayLogs.some((l) => l.job === s.job && Math.abs(parseMinutes(l.checkIn || "00:00") - sMin) < 180);
        const key = `in_${mt.isoToday}_${s.id}`;
        if (!alreadyLogged && !firedReminders.has(key) && mt.totalMin >= sMin - 5 && mt.totalMin <= sMin + 25) {
          firedReminders.add(key);
          try {
            new Notification(`⏱ Hora de hacer CHECK-IN · ${JOBS[s.job].short}`, {
              body: `Turno ${s.start}–${s.end}. Abrí Beaver Creek Hub para fichar (o ajustar tu hora real).`,
              icon: "./icon.svg"
            });
          } catch (_) {}
        }
      }
    } else {
      const over = detectOverdueCheckoutShift();
      if (over) {
        const key = `out_${mt.isoToday}_${over.id}`;
        if (!firedReminders.has(key)) {
          firedReminders.add(key);
          try {
            new Notification(`⏱ Hacer CHECK-OUT · ${JOBS[over.job].short}`, {
              body: `Terminó el horario (${over.end}). Cerrá tu turno${over.job === "hyatt" ? " y guardá foto de tus tips." : "."}`,
              icon: "./icon.svg"
            });
          } catch (_) {}
        }
      }
    }
  }

  function detectUpcomingShift() {
    const mt = getMountainNow();
    const todayDate = parseIsoDate(mt.isoToday);
    for (let offset = 0; offset < 7; offset++) {
      const checkDate = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + offset);
      const info = shiftsForDate(checkDate);
      const workShifts = info.shifts.filter((s) => s.job !== "julia");
      for (const s of workShifts) {
        const sMin = parseMinutes(s.start);
        const eMin = parseMinutes(s.end);
        if (offset === 0 && mt.totalMin >= sMin - 45 && mt.totalMin < eMin) {
          const rem = eMin - mt.totalMin;
          return {
            job: s.job,
            shift: s,
            isNow: mt.totalMin >= sMin,
            alertText: mt.totalMin >= sMin
              ? `Turno de hoy en curso: ${JOBS[s.job].short} (${s.start}–${s.end})`
              : `Entrás pronto hoy: ${JOBS[s.job].short} a las ${s.start} (${s.start}–${s.end})`,
            shortTopText: `${JOBS[s.job].short} ${s.start}–${s.end} (${Math.floor(rem / 60)}h ${rem % 60}m)`
          };
        }
        if (offset > 0 || sMin > mt.totalMin) {
          const diff = offset * 1440 + sMin - mt.totalMin;
          const when = offset === 0 ? "Hoy" : offset === 1 ? "Mañana" : info.dayObj.name;
          return {
            job: s.job,
            shift: s,
            isNow: false,
            alertText: `Próximo turno (${when} ${s.start}): ${JOBS[s.job].label} (${s.start}–${s.end})`,
            shortTopText: `${when} ${s.start} · ${JOBS[s.job].short} (en ${Math.floor(diff / 60)}h)`
          };
        }
      }
    }
    return { job: "kjus", shift: null, isNow: false, alertText: "Elegí tu trabajo abajo para hacer Check-In", shortTopText: "Sin turnos próximos" };
  }

  // ==================== iOS NOTIFICATION CENTER / LOCK SCREEN CARD & NATIVE LIVE ACTIVITY ====================
  function getSilentWavBlobUrl() {
    if (silentWavBlobUrl) return silentWavBlobUrl;
    const sampleRate = 8000;
    const seconds = 4;
    const numSamples = sampleRate * seconds;
    const dataBytes = numSamples * 2;
    const buf = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, dataBytes, true);
    // -90 dBFS (±1 LSB) inaudible dither so iOS AVAudioSession never suppresses MPNowPlayingInfoCenter
    for (let i = 0; i < numSamples; i++) {
      view.setInt16(44 + i * 2, (i & 1) ? 1 : -1, true);
    }
    silentWavBlobUrl = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
    return silentWavBlobUrl;
  }

  function getLockscreenArtworkPng() {
    if (lockscreenArtworkPng) return lockscreenArtworkPng;
    try {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#18191C";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#FF5000";
      ctx.fillRect(0, 0, 256, 14);
      ctx.strokeStyle = "#F2EDE4";
      ctx.lineWidth = 13;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(46, 182);
      ctx.lineTo(106, 82);
      ctx.lineTo(142, 140);
      ctx.lineTo(170, 96);
      ctx.lineTo(212, 182);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeStyle = "#FF5000";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(58, 206);
      ctx.lineTo(198, 206);
      ctx.stroke();
      lockscreenArtworkPng = c.toDataURL("image/png");
    } catch (_) {
      lockscreenArtworkPng = "./icon.svg";
    }
    return lockscreenArtworkPng;
  }

  function getPlannedShiftDurationSec() {
    const mt = getMountainNow();
    const todayInfo = shiftsForDate(parseIsoDate(mt.isoToday));
    const match = todayInfo.shifts.find((s) => s.job === state.livePunch.job);
    if (match) {
      return Math.max(3600, Math.round(shiftDurationHours(match) * 3600));
    }
    return 8 * 3600;
  }

  function updateLockscreenMediaSession(forceMetadata) {
    if (!lockscreenCardActive || !state.livePunch.active || !("mediaSession" in navigator)) return;
    const snap = computeLivePunchSnapshot();
    const job = JOBS[state.livePunch.job] || JOBS.kjus;
    const hhmmElapsed = formatStopwatch(snap.netSec).slice(0, 5); // HH:MM
    const titleStr = `${job.short} · ${hhmmElapsed}h · ${formatUsdExact(snap.livePay)}`;

    try {
      if (forceMetadata || titleStr !== lastLockscreenTitle) {
        lastLockscreenTitle = titleStr;
        navigator.mediaSession.metadata = new MediaMetadata({
          title: titleStr,
          artist: snap.onBreak
            ? `EN BREAK · Entrada ${state.livePunch.checkInHhmm || "--:--"}`
            : `En turno desde ${state.livePunch.checkInHhmm || "--:--"} ($${rateForJob(state.livePunch.job)}/h)`,
          album: "Beaver Creek Hub",
          artwork: [{ src: getLockscreenArtworkPng(), sizes: "256x256", type: "image/png" }]
        });
      }
      navigator.mediaSession.playbackState = snap.onBreak ? "paused" : "playing";
      if (typeof navigator.mediaSession.setPositionState === "function") {
        const dur = Math.max(snap.netSec + 300, getPlannedShiftDurationSec());
        navigator.mediaSession.setPositionState({
          duration: dur,
          playbackRate: snap.onBreak ? 0 : 1,
          position: Math.min(dur, Math.max(0, snap.netSec))
        });
      }
    } catch (_) {}
  }

  function bindMediaSessionHandlersOnce() {
    if (!("mediaSession" in navigator) || bindMediaSessionHandlersOnce._done) return;
    bindMediaSessionHandlersOnce._done = true;
    try {
      navigator.mediaSession.setActionHandler("pause", () => {
        if (state.livePunch.active && !state.livePunch.onBreak) startLiveBreakIn();
        // Keep silent audio alive so card remains visible on Lock Screen during break!
        const aud = document.getElementById("lockscreen-silent-audio");
        if (aud && lockscreenCardActive) aud.play().catch(() => {});
      });
      navigator.mediaSession.setActionHandler("play", () => {
        if (state.livePunch.active && state.livePunch.onBreak) endLiveBreakOut();
        const aud = document.getElementById("lockscreen-silent-audio");
        if (aud && lockscreenCardActive) aud.play().catch(() => {});
      });
    } catch (_) {}
  }

  function startLockscreenNotificationCard() {
    if (!state.livePunch.active) {
      showToast("Primero hacé Check-In para mostrar el turno en tus notificaciones");
      return;
    }
    const aud = document.getElementById("lockscreen-silent-audio");
    if (!aud) return;
    aud.muted = false;
    aud.volume = 0.05;
    if (!aud.src) aud.src = getSilentWavBlobUrl();
    bindMediaSessionHandlersOnce();
    lockscreenCardActive = true;
    const p = aud.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        updateLockscreenMediaSession(true);
        syncLiveActivityModalUi();
        renderCheckinHeroes();
        showToast("Listo: bloqueá el iPhone o bajá Notificaciones para ver tu recuadro en vivo");
      }).catch(() => {
        showToast("Tocá de nuevo para habilitar la tarjeta en Pantalla Bloqueada");
      });
    } else {
      updateLockscreenMediaSession(true);
      syncLiveActivityModalUi();
      renderCheckinHeroes();
    }
  }

  function stopLockscreenNotificationCard() {
    lockscreenCardActive = false;
    lastLockscreenTitle = "";
    const aud = document.getElementById("lockscreen-silent-audio");
    if (aud) {
      try { aud.pause(); } catch (_) {}
    }
    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.playbackState = "none";
        navigator.mediaSession.metadata = null;
      } catch (_) {}
    }
    syncLiveActivityModalUi();
    renderCheckinHeroes();
  }

  function triggerIosNativeStopwatchShortcut() {
    state.iosShortcutConfigured = true;
    saveState();
    location.href = "shortcuts://run-shortcut?name=Cronometro%20Turno";
  }

  function syncLiveActivityModalUi() {
    const btn = document.getElementById("btn-toggle-lockscreen-card");
    if (btn) {
      btn.textContent = lockscreenCardActive
        ? "Desactivar Tarjeta de Pantalla Bloqueada"
        : "Activar Tarjeta en Notificaciones ahora";
      btn.classList.toggle("btn-accent", !lockscreenCardActive);
    }
    const chk = document.getElementById("chk-auto-ios-stopwatch");
    if (chk) chk.checked = Boolean(state.autoIosStopwatch);
  }

  function openLiveActivityModal() {
    syncLiveActivityModalUi();
    document.getElementById("live-activity-modal")?.classList.remove("hidden");
  }

  // ==================== LIVE TIME CLOCK ENGINE ====================
  function computeLivePunchSnapshot() {
    const lp = state.livePunch;
    if (!lp || !lp.active || !lp.checkInEpoch) {
      return { active: false, onBreak: false, netSec: 0, breakSec: 0, activeBreakSec: 0, livePay: 0 };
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
    return {
      active: true,
      onBreak: Boolean(lp.onBreak),
      grossSec,
      breakSec: totalBreakSec,
      activeBreakSec,
      netSec,
      rate,
      livePay: (netSec / 3600) * rate
    };
  }

  function startLiveCheckIn(optionalJob, customStartHhmm) {
    const mt = getMountainNow();
    const job = optionalJob || state.livePunch.job || detectUpcomingShift().job || "kjus";
    const cleanCustom = (customStartHhmm || "").trim();
    const hasCustom = /^\d{2}:\d{2}$/.test(cleanCustom);
    const startHhmm = hasCustom ? cleanCustom : mt.hhmm;
    const startEpoch = hasCustom ? epochFromMountainHhmm(startHhmm) : Date.now();
    showManualCheckoutPanel = false;
    state.livePunch = {
      active: true,
      onBreak: false,
      job,
      dateIso: mt.isoToday,
      checkInEpoch: startEpoch,
      checkInHhmm: startHhmm,
      currentBreakStartEpoch: null,
      currentBreakStartHhmm: "",
      breaks: [],
      systemOffline: true
    };
    state.focusOverride = "auto";
    saveState();
    renderAll();
    if (state.autoIosStopwatch) {
      setTimeout(() => { location.href = "shortcuts://run-shortcut?name=Cronometro%20Turno"; }, 250);
    }
    showToast(
      hasCustom && startHhmm !== mt.hhmm
        ? `CHECK IN en ${JOBS[job].short} configurado desde las ${startHhmm}`
        : `CHECK IN activo en ${JOBS[job].short} · Modo ${JOBS[job].short} activado`
    );
  }

  function startLiveBreakIn() {
    if (!state.livePunch.active || state.livePunch.onBreak) return;
    const mt = getMountainNow();
    state.livePunch.onBreak = true;
    state.livePunch.currentBreakStartEpoch = Date.now();
    state.livePunch.currentBreakStartHhmm = mt.hhmm;
    saveState();
    updateLockscreenMediaSession(true);
    renderCheckinHeroes();
    updateClockBanner();
    showToast(`Break iniciado (${mt.hhmm})`);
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
    updateLockscreenMediaSession(true);
    renderCheckinHeroes();
    updateClockBanner();
    showToast(`Fin de break (${mins} min)`);
  }

  function adjustLiveCheckInTime(newHhmm) {
    const clean = (newHhmm || "").trim();
    if (!state.livePunch.active || !/^\d{2}:\d{2}$/.test(clean)) return;
    state.livePunch.checkInHhmm = clean;
    state.livePunch.checkInEpoch = epochFromMountainHhmm(clean);
    saveState();
    updateLockscreenMediaSession(true);
    renderCheckinHeroes();
    updateClockBanner();
    showToast(`Hora real de entrada actualizada a ${clean}`);
  }

  function shiftLiveCheckInByMinutes(deltaMinutes) {
    if (!state.livePunch.active) return;
    const mt = getMountainNow();
    const curMin = parseMinutes(state.livePunch.checkInHhmm || mt.hhmm);
    let nextMin = curMin + Number(deltaMinutes || 0);
    if (nextMin > mt.totalMin && curMin <= mt.totalMin) nextMin = mt.totalMin;
    adjustLiveCheckInTime(minutesToHhmm(nextMin));
  }

  function finishLiveCheckOut(customOutHhmm, customBreakMins) {
    if (!state.livePunch.active) return;
    if (state.livePunch.onBreak) endLiveBreakOut();

    const mt = getMountainNow();
    const snap = computeLivePunchSnapshot();
    const lp = state.livePunch;
    const inHhmm = lp.checkInHhmm || mt.hhmm;
    const cleanOut = (customOutHhmm || "").trim();
    const hasCustomOut = /^\d{2}:\d{2}$/.test(cleanOut);
    const outHhmm = hasCustomOut ? cleanOut : mt.hhmm;
    const hasCustomBreak = customBreakMins !== undefined && customBreakMins !== null && customBreakMins !== "";
    const breakMins = hasCustomBreak
      ? Math.max(0, Number(customBreakMins) || 0)
      : Math.round(snap.breakSec / 60);

    let netHours = 0;
    if (hasCustomOut || hasCustomBreak) {
      let diffMins = parseMinutes(outHhmm) - parseMinutes(inHhmm);
      if (diffMins < 0) diffMins += 1440;
      netHours = Math.max(0.05, Math.round((Math.max(3, diffMins - breakMins) / 60) * 100) / 100);
    } else {
      netHours = Math.max(0.05, Math.round((snap.netSec / 3600) * 100) / 100);
    }
    const rate = rateForJob(lp.job);
    const basePay = Math.round(netHours * rate * 100) / 100;
    showManualCheckoutPanel = false;
    stopLockscreenNotificationCard();

    const newLog = {
      id: "log_" + Date.now(),
      dateIso: lp.dateIso || mt.isoToday,
      job: lp.job,
      checkIn: inHhmm,
      checkOut: outHhmm,
      breaks: clone(lp.breaks || []),
      breakMins,
      netHours,
      hourlyRate: rate,
      basePay,
      tipsReceived: 0,
      systemStatus: "pending_system",
      note: "",
      photoIds: [],
      createdAt: new Date().toISOString()
    };

    state.timeLogs.unshift(newLog);
    const finishedJob = lp.job;
    state.livePunch = { ...defaultState().livePunch, job: finishedJob };
    document.title = "Beaver Creek Hub · Liam";
    saveState();
    renderAll();

    // If Park Hyatt or Blue Moose, open the clean modal so he can snap a photo of today's tips if he wants!
    if (finishedJob === "hyatt" || finishedJob === "moose") {
      openShiftModalForEdit(newLog.id);
      showToast(`Turno guardado (${formatHours(netHours)}) — podés subir la foto de tus tips acá`);
    } else {
      showToast(`Check-Out KJUS guardado: ${inHhmm}–${outHhmm} · ${formatHours(netHours)} (${formatUsdExact(basePay)})`);
    }
  }

  function buildCheckinHeroHtml() {
    const mt = getMountainNow();
    const upcoming = detectUpcomingShift();
    if (!state.livePunch.active && !userPickedPunchJob && upcoming.job) {
      state.livePunch.job = upcoming.job;
    }
    const lp = state.livePunch;
    const snap = computeLivePunchSnapshot();
    const j = JOBS[lp.job] || JOBS.kjus;

    if (!snap.active) {
      const defaultManualInHhmm = upcoming.isNow && upcoming.shift && upcoming.job === lp.job
        ? upcoming.shift.start
        : minutesToHhmm(mt.totalMin - 20);

      return `
        <div class="checkin-card">
          <div class="shift-alert-strip ${upcoming.isNow ? "is-due-now" : ""}">
            <div>
              <strong style="color:var(--accent);">${upcoming.isNow ? "● Deberías fichar:" : "Aviso de turno:"}</strong>
              <span style="margin-left:4px;">${escapeHtml(upcoming.alertText)}</span>
            </div>
            <button type="button" class="mini-pill" data-open-iphone-setup>Configurar avisos iPhone</button>
          </div>

          <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;">
            ${["kjus", "hyatt", "moose"].map((jid) => `
              <button type="button" class="chip" data-set-punch-job="${jid}" aria-pressed="${lp.job === jid}">
                ${JOBS[jid].short} ($${rateForJob(jid)}/h)
              </button>
            `).join("")}
          </div>

          <button type="button" class="btn btn-giant btn-primary" data-action-checkin>
            <span class="checkin-orange-spark" aria-hidden="true"></span>
            <span>CHECK IN · Entrar a ${escapeHtml(j.short)} (${mt.hhmm})</span>
          </button>

          <div class="manual-punch-box">
            <div class="manual-punch-title">
              <strong>¿Entraste antes y te acordaste recién?</strong>
              <span>Tocá hace cuánto entraste o poné la hora exacta (ej. 15:20):</span>
            </div>
            <div class="manual-quick-row">
              <button type="button" class="mini-pill" data-checkin-ago="10">Hace 10m</button>
              <button type="button" class="mini-pill" data-checkin-ago="15">Hace 15m</button>
              <button type="button" class="mini-pill" data-checkin-ago="20">Hace 20m</button>
              <button type="button" class="mini-pill" data-checkin-ago="30">Hace 30m</button>
              <button type="button" class="mini-pill" data-checkin-ago="60">Hace 1h</button>
            </div>
            <div class="manual-custom-row">
              <input type="time" class="mono manual-time-input" data-custom-checkin-input value="${escapeAttr(defaultManualInHhmm)}" aria-label="Hora real de entrada" />
              <button type="button" class="btn btn-sm btn-primary manual-apply-btn" data-action-checkin-custom>
                Fichar desde esa hora
              </button>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.8125rem;">
            <span style="color:var(--muted);">¿Turno ya terminado o de otro día?</span>
            <button type="button" class="mini-pill" data-open-shift-modal="${lp.job}">+ Cargar turno completo</button>
          </div>
        </div>
      `;
    }

    const breaksTxt = (lp.breaks || []).length
      ? `${lp.breaks.reduce((a, b) => a + (b.mins || 0), 0)} min de break`
      : "Sin breaks aún";
    const overdueShift = detectOverdueCheckoutShift();

    return `
      <div class="checkin-card ${snap.onBreak ? "is-paused" : "is-working"}">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="tag ${snap.onBreak ? "tag-warn" : "tag-green"}">${snap.onBreak ? "EN BREAK" : "EN TRABAJO ACTIVO"}</span>
            <strong>${escapeHtml(j.label)}</strong>
          </div>
          <span class="mono" style="font-size:0.8125rem;font-weight:600;">Entrada: ${escapeHtml(lp.checkInHhmm)}</span>
        </div>

        ${overdueShift ? `
          <div class="nudge-callout">
            ⏱ Ya pasó tu horario de salida (${overdueShift.end}). Si saliste antes, usá «Elegir hora de salida» abajo.
          </div>
        ` : ""}

        <div class="timer-big-row">
          <div class="timer-digits" data-live-timer>${formatStopwatch(snap.netSec)}</div>
          <div style="text-align:right;">
            <div class="timer-money" data-live-pay>${formatUsdExact(snap.livePay)}</div>
            <div class="mono" style="font-size:0.75rem;color:var(--muted);" data-live-break-info>
              ${snap.onBreak ? `Break: ${formatStopwatch(snap.activeBreakSec)}` : breaksTxt}
            </div>
          </div>
        </div>

        <div class="manual-punch-box">
          <div class="manual-punch-title">
            <strong>¿Entraste antes? Corregir hora real de entrada:</strong>
          </div>
          <div class="manual-quick-row">
            <button type="button" class="mini-pill" data-shift-checkin="-10">-10m</button>
            <button type="button" class="mini-pill" data-shift-checkin="-15">-15m</button>
            <button type="button" class="mini-pill" data-shift-checkin="-20">-20m</button>
            <button type="button" class="mini-pill" data-shift-checkin="-30">-30m</button>
            <button type="button" class="mini-pill" data-shift-checkin="10">+10m</button>
          </div>
          <div class="manual-custom-row">
            <input type="time" class="mono manual-time-input" value="${escapeAttr(lp.checkInHhmm)}" data-adjust-live-in aria-label="Corregir hora de entrada" />
            <button type="button" class="btn btn-sm manual-apply-btn" data-apply-live-in>
              Guardar hora entrada
            </button>
          </div>
        </div>

        <div class="live-btn-pair">
          ${snap.onBreak
            ? `<button type="button" class="btn btn-giant btn-green" data-action-breakout>BREAK OUT · Volver</button>`
            : `<button type="button" class="btn btn-giant btn-warn" data-action-breakin>BREAK IN · Descanso</button>`
          }
          <button type="button" class="btn btn-giant btn-primary" data-action-checkout>
            CHECK OUT · Salir ahora
          </button>
        </div>

        ${showManualCheckoutPanel ? `
          <div class="manual-punch-box">
            <div class="manual-punch-title">
              <strong>¿Saliste antes o tuviste break sin fichar?</strong>
              <span>Elegí a qué hora saliste realmente para guardar el cálculo exacto:</span>
            </div>
            <div class="manual-custom-row">
              <input type="time" class="mono manual-time-input" data-custom-checkout-input value="${escapeAttr(overdueShift ? overdueShift.end : mt.hhmm)}" aria-label="Hora manual de salida" />
              <input type="number" class="mono manual-time-input" data-custom-break-mins value="${Math.round(snap.breakSec / 60)}" min="0" step="5" style="width:76px;" title="Minutos de break" aria-label="Minutos de break" />
              <button type="button" class="btn btn-sm btn-primary manual-apply-btn" data-action-checkout-custom>
                Cerrar a esa hora
              </button>
            </div>
          </div>
        ` : ""}

        ${lockscreenCardActive ? `
          <div class="lockscreen-active-strip">
            <div style="display:flex;align-items:center;gap:7px;">
              <span class="checkin-orange-spark" style="width:7px;height:7px;" aria-hidden="true"></span>
              <span><strong>Visible en Pantalla Bloqueada / Notificaciones</strong> ($ + tiempo en vivo)</span>
            </div>
            <button type="button" class="mini-pill" style="min-height:28px;padding:0 9px;font-size:0.71875rem;" data-stop-lockscreen-card>Quitar</button>
          </div>
        ` : ""}

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-top:2px;">
          <button type="button" class="btn btn-sm btn-accent" data-open-lockscreen-options>
            ⏱ Ver en Notificaciones iPhone
          </button>
          <button type="button" class="btn btn-sm" data-toggle-manual-out>
            ${showManualCheckoutPanel ? "Ocultar salida manual" : "Elegir hora de salida"}
          </button>
          <button type="button" class="btn btn-sm" data-action-cancel-punch>Cancelar</button>
        </div>
      </div>
    `;
  }

  function renderCheckinHeroes() {
    const d = document.getElementById("dash-checkin-hero");
    const t = document.getElementById("tracker-checkin-hero");
    const html = buildCheckinHeroHtml();
    if (d) d.innerHTML = html;
    if (t) t.innerHTML = html;
  }

  // ==================== DYNAMIC WORK FOCUS MODE (LIKE iOS FOCUS) ====================
  function getActiveFocusMode() {
    if (state.focusOverride && state.focusOverride !== "auto") {
      return state.focusOverride === "off" ? null : state.focusOverride;
    }
    if (state.livePunch.active) return state.livePunch.job;
    return null;
  }

  function renderWorkFocusPanel() {
    const box = document.getElementById("dash-work-focus-panel");
    if (!box) return;
    const activeFocus = getActiveFocusMode();

    const switcherBar = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <span class="mono" style="font-size:0.75rem;color:var(--muted);">MODO ENFOQUE DE TRABAJO (SE ACTIVA AL HACER CHECK-IN):</span>
        <div class="filter-bar" style="margin-bottom:0;">
          <button type="button" class="chip" style="min-height:32px;padding:0 11px;font-size:0.75rem;" data-set-focus="auto" aria-pressed="${state.focusOverride === "auto"}">Automático</button>
          <button type="button" class="chip" style="min-height:32px;padding:0 11px;font-size:0.75rem;" data-set-focus="kjus" aria-pressed="${activeFocus === "kjus" && state.focusOverride === "kjus"}">Modo KJUS</button>
          <button type="button" class="chip" style="min-height:32px;padding:0 11px;font-size:0.75rem;" data-set-focus="hyatt" aria-pressed="${activeFocus === "hyatt" && state.focusOverride === "hyatt"}">Modo Hyatt</button>
          <button type="button" class="chip" style="min-height:32px;padding:0 11px;font-size:0.75rem;" data-set-focus="moose" aria-pressed="${activeFocus === "moose" && state.focusOverride === "moose"}">Modo Moose</button>
        </div>
      </div>
    `;

    if (!activeFocus) {
      box.innerHTML = switcherBar;
      return;
    }

    if (activeFocus === "kjus") {
      const q = (state.focusKjusQuery || "").trim().toLowerCase();
      const prod = q
        ? (allProducts().find((p) => `${p.name} ${p.sku || ""}`.toLowerCase().includes(q)) || allProducts()[2])
        : (allProducts().find((p) => p.id === "m-capture") || allProducts()[0]);
      const sizes = (LIVE_STOCK.items[prod.id]?.allSizes || prod.defaultSizes || ["48", "50", "52", "54", "56"]);
      const szBadges = sizes.map((sz) => {
        const st = getEffectiveSizeStatus(prod, sz);
        return `<button type="button" class="sz-pill" data-st="${st}" data-sz-prod="${prod.id}" data-sz-val="${escapeAttr(sz)}">EU ${escapeHtml(sz)} · ${st === "bc" ? "BC" : st === "vail" ? "Vail" : "Out"}</button>`;
      }).join("");

      box.innerHTML = `
        ${switcherBar}
        <div class="focus-mode-panel focus-kjus">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>Modo Trabajo Activo · KJUS</strong>
            <a class="btn btn-sm" href="tel:+19704767633">Llamar Vail · (970) 476-7633</a>
          </div>
          <div class="mono" style="font-size:0.78125rem;">
            Talles rápidos: <strong>32"=EU 48 (S)</strong> · <strong>34"=EU 50 (M)</strong> · <strong>36" Reg=EU 52 (L)</strong> · <strong>38"=EU 54 (XL)</strong> · <strong>US 6 Mujer=EU 36</strong>
          </div>
          <div>
            <input class="input" id="focus-kjus-input" type="search" value="${escapeAttr(state.focusKjusQuery || "")}" placeholder="Buscar prenda/talle rápido en piso (ej: Capture, Formula Pant, Verbier)..." />
          </div>
          <div class="paper-block" style="display:grid;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <strong>${escapeHtml(prod.name)} ($${prod.priceUsd} · ${escapeHtml(prod.sku || "")})</strong>
              <a class="btn btn-sm" href="${escapeAttr(kjusUrlFor(prod))}" target="_blank" rel="noopener">kjus.com &nearr;</a>
            </div>
            <div class="sizes-strip" style="margin-top:2px;">${szBadges}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-sm btn-primary" data-speak-en="Welcome in—come warm up! Can I grab you a cold water—still or sparkling?">Audio saludo + agua (EN)</button>
            <button type="button" class="btn btn-sm" data-nav="kjus">Abrir catálogo completo &rarr;</button>
          </div>
        </div>
      `;
      return;
    }

    if (activeFocus === "hyatt") {
      const hyattTasks = (state.tasks || []).filter((t) => !t.done && t.cat === "hyatt");
      const tasksMini = hyattTasks.length
        ? hyattTasks.map((t) => `<div style="font-size:0.84375rem;">• <strong>${escapeHtml(t.title)}</strong> (${formatShortDateEs(t.dateIso)} ${t.timeHhmm})</div>`).join("")
        : `<div style="font-size:0.8125rem;color:var(--muted);">Sin trámites pendientes en HR hoy.</div>`;

      box.innerHTML = `
        ${switcherBar}
        <div class="focus-mode-panel focus-hyatt">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>Modo Trabajo Activo · Park Hyatt (In-Room Dining)</strong>
            <span class="tag tag-green">$17/h + Tips</span>
          </div>
          <p style="font-size:0.84375rem;">Al terminar o durante el turno podés guardar directo la foto de tus tips o comprobante por si no anda el sistema:</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-primary" data-open-shift-modal="hyatt">Subir foto de tips / cierre Hyatt</button>
            <button type="button" class="btn" data-open-hr-task>+ Anotar pendiente para HR</button>
          </div>
          <div class="paper-block">
            <div class="mono" style="font-size:0.71875rem;color:var(--muted);margin-bottom:4px;">RECORDATORIOS PARK HYATT / HR:</div>
            ${tasksMini}
          </div>
        </div>
      `;
      return;
    }

    // Blue Moose Focus
    const mt = getMountainNow();
    const daysLeft = Math.max(0, Math.ceil((new Date(2027, 0, 5, 23, 59).getTime() - parseIsoDate(mt.isoToday).getTime()) / 86400000));
    box.innerHTML = `
      ${switcherBar}
      <div class="focus-mode-panel focus-moose">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong>Modo Trabajo Activo · Blue Moose Pizza</strong>
          <span class="tag tag-warn">Quedan ${daysLeft} días hasta el 5 de enero</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-primary" data-open-shift-modal="moose">Guardar foto / tips de la noche</button>
        </div>
      </div>
    `;
  }

  function tickLivePunchDigits() {
    if (!state.livePunch.active) return;
    const snap = computeLivePunchSnapshot();
    const sw = formatStopwatch(snap.netSec);
    document.querySelectorAll("[data-live-timer]").forEach((el) => { el.textContent = sw; });
    document.querySelectorAll("[data-live-pay]").forEach((el) => { el.textContent = formatUsdExact(snap.livePay); });
    if (snap.onBreak) {
      document.querySelectorAll("[data-live-break-info]").forEach((el) => {
        el.textContent = `Break: ${formatStopwatch(snap.activeBreakSec)}`;
      });
    }
    const j = JOBS[state.livePunch.job] || JOBS.kjus;
    document.title = `${sw.slice(0, 5)} · ${j.short} (${formatUsdExact(snap.livePay)})`;
    if (lockscreenCardActive) updateLockscreenMediaSession(false);
    updateClockBanner();
  }

  function updateClockBanner() {
    const mt = getMountainNow();
    const dayObj = DAYS.find((d) => d.index === mt.dayIdx) || DAYS[0];
    const clockEl = document.getElementById("mt-clock");
    if (clockEl) clockEl.textContent = `${dayObj.short} ${mt.hhmm}`;

    checkLiveShiftNotifications();

    const dotEl = document.getElementById("top-live-dot");
    const bannerEl = document.getElementById("next-shift-banner");
    if (!bannerEl) return;

    if (state.livePunch.active) {
      const snap = computeLivePunchSnapshot();
      const j = JOBS[state.livePunch.job] || JOBS.kjus;
      dotEl?.classList.add("is-pulsing");
      bannerEl.classList.add("is-live-punch");
      bannerEl.textContent = `${snap.onBreak ? "BREAK" : j.short} · ${formatStopwatch(snap.netSec)}`;
      return;
    }

    dotEl?.classList.remove("is-pulsing");
    bannerEl.classList.remove("is-live-punch");
    bannerEl.textContent = detectUpcomingShift().shortTopText;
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
    if (resetScroll) window.scrollTo(0, 0);
  }

  // ==================== PAY-WEEK HELPERS ====================
  function getPayWeekRangeForDate(dateObj, mode) {
    const dow = dateObj.getDay();
    let startOffset = 0;
    if (mode === "mon-sun") startOffset = dow === 0 ? -6 : 1 - dow;
    else if (mode === "thu-wed") startOffset = dow >= 4 ? 4 - dow : -(dow + 3);
    else startOffset = -dow;

    const start = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + startOffset);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    const endDow = end.getDay();
    const daysToThu = (4 - endDow + 7) % 7 || (mode === "thu-wed" ? 1 : 4);
    const paydayThu = new Date(end.getFullYear(), end.getMonth(), end.getDate() + (endDow === 3 ? 1 : daysToThu));
    return { start, end, startIso: toIsoDate(start), endIso: toIsoDate(end), paydayIso: toIsoDate(paydayThu) };
  }

  function summarizeTimeLogs(logs) {
    let kjusH = 0, kjusUsd = 0, kjusUnpaidH = 0, kjusUnpaidUsd = 0;
    let hyattH = 0, hyattBase = 0, hyattTips = 0;
    let mooseH = 0, mooseUsd = 0;

    logs.forEach((l) => {
      const h = Number(l.netHours) || 0;
      const base = Number(l.basePay) || h * (Number(l.hourlyRate) || rateForJob(l.job));
      const tips = Number(l.tipsReceived) || 0;
      if (l.job === "kjus") {
        kjusH += h;
        kjusUsd += base;
        if (l.systemStatus !== "paid") { kjusUnpaidH += h; kjusUnpaidUsd += base; }
      } else if (l.job === "hyatt") {
        hyattH += h;
        hyattBase += base;
        hyattTips += tips;
      } else if (l.job === "moose") {
        mooseH += h;
        mooseUsd += base + tips;
      }
    });

    return {
      kjusH, kjusUsd, kjusUnpaidH, kjusUnpaidUsd,
      hyattH, hyattBase, hyattTips,
      mooseH, mooseUsd,
      totalH: kjusH + hyattH + mooseH,
      totalUsd: kjusUsd + hyattBase + hyattTips + mooseUsd
    };
  }

  // ==================== TAB 1: DASHBOARD PRINCIPAL ====================
  function renderDashboard() {
    renderCheckinHeroes();
    renderWorkFocusPanel();

    const mt = getMountainNow();
    const todayObj = parseIsoDate(mt.isoToday);
    const currentWeekSun = new Date(todayObj.getFullYear(), todayObj.getMonth(), todayObj.getDate() - todayObj.getDay());
    const wkStart = new Date(currentWeekSun.getFullYear(), currentWeekSun.getMonth(), currentWeekSun.getDate() + state.dashWeekOffset * 7);
    const wkEnd = new Date(wkStart.getFullYear(), wkStart.getMonth(), wkStart.getDate() + 6);
    const wkStartIso = toIsoDate(wkStart);
    const wkEndIso = toIsoDate(wkEnd);

    document.getElementById("dash-week-label").textContent =
      `${wkStart.getDate()} ${MONTHS_ES[wkStart.getMonth()]} – ${wkEnd.getDate()} ${MONTHS_ES[wkEnd.getMonth()]}`;

    let plannedH = 0, plannedUsd = 0, plannedKjusH = 0;
    const weekDays = [];

    for (let i = 0; i < 7; i++) {
      const cur = new Date(wkStart.getFullYear(), wkStart.getMonth(), wkStart.getDate() + i);
      const iso = toIsoDate(cur);
      const plan = shiftsForDate(cur);
      const dayLogs = logsForDate(iso);
      plannedH += plan.hours;
      plannedUsd += plan.usd;
      plan.shifts.forEach((s) => { if (s.job === "kjus") plannedKjusH += shiftDurationHours(s); });
      weekDays.push({ cur, iso, plan, dayLogs });
    }

    if (!weekDays.some((d) => d.iso === state.dashSelectedIso)) {
      const todayInWk = weekDays.find((d) => d.iso === mt.isoToday);
      state.dashSelectedIso = todayInWk ? todayInWk.iso : weekDays[0].iso;
    }

    const wkLogs = (state.timeLogs || []).filter((l) => l.dateIso >= wkStartIso && l.dateIso <= wkEndIso);
    const wkSum = summarizeTimeLogs(wkLogs);
    const allSum = summarizeTimeLogs(state.timeLogs || []);
    const pct = plannedH > 0 ? Math.min(100, Math.round((wkSum.totalH / plannedH) * 100)) : 0;

    document.getElementById("dash-kpi-grid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Horas esta semana</div>
        <div class="kpi-val">${formatHours(wkSum.totalH)} <span style="font-size:0.9rem;font-weight:500;color:var(--muted);">/ ${formatHours(plannedH)}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
        <div class="kpi-sub">${wkLogs.length} turnos fichados · Meta ~${formatUsd(plannedUsd)}</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">Pago Jueves · KJUS ($26/h)</div>
        <div class="kpi-val">${formatUsdExact(allSum.kjusUnpaidUsd)}</div>
        <div class="kpi-sub">
          ${allSum.kjusUnpaidH > 0
            ? `<strong>${formatHours(allSum.kjusUnpaidH)}</strong> pendientes de cobro`
            : `Agenda KJUS sem: ${formatHours(plannedKjusH)} (~${formatUsd(plannedKjusH * state.rates.kjus)})`
          }
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">Park Hyatt + Tips</div>
        <div class="kpi-val">${formatUsdExact(wkSum.hyattBase + wkSum.hyattTips)}</div>
        <div class="kpi-sub">${formatHours(wkSum.hyattH)} fichadas · Tips $${Math.round(wkSum.hyattTips)}</div>
      </div>
    `;

    // Mini Visual Weekly Scheduler (7 compact columns fitting 100% inside iPhone!)
    document.getElementById("dash-mini-scheduler").innerHTML = weekDays.map(({ cur, iso, plan, dayLogs }) => {
      const isToday = iso === mt.isoToday;
      const isSel = iso === state.dashSelectedIso;
      const blocks = plan.shifts.filter((s) => s.job !== "julia").map((s) => {
        const j = JOBS[s.job] || JOBS.kjus;
        return `<span class="ms-pill ${j.cls}">${j.code} ${s.start.slice(0, 2)}</span>`;
      }).join("");
      const hasLog = dayLogs.length > 0;

      return `
        <button type="button" class="ms-col ${isToday ? "is-today" : ""} ${isSel ? "is-selected" : ""}" data-dash-pick-day="${iso}">
          <span class="ms-dow">${plan.dayObj.short.slice(0, 2)}</span>
          <span class="ms-date">${cur.getDate()}</span>
          <div class="ms-blocks">${blocks || `<span style="font-size:0.625rem;color:var(--muted);">Off</span>`}</div>
          ${hasLog ? `<span class="mono" style="font-size:0.625rem;color:var(--hyatt-ink);font-weight:700;margin-top:auto;">✓</span>` : ""}
        </button>
      `;
    }).join("");

    // Sync notice bar when schedule was modified
    const syncBarEl = document.getElementById("dash-schedule-sync-bar");
    if (syncBarEl) {
      syncBarEl.innerHTML = state.icsPendingSync
        ? `<div class="sync-change-bar">
             <span><strong>Horario modificado:</strong> actualizá los avisos en tu iPhone para borrar el turno viejo y agendar el nuevo.</span>
             <button type="button" class="btn btn-sm btn-primary" data-sync-ics-now>Actualizar avisos iPhone</button>
           </div>`
        : "";
    }

    // Selected day detail strip inside the Mini-Scheduler (with 1-tap remove/edit/add shift!)
    const selObj = weekDays.find((d) => d.iso === state.dashSelectedIso) || weekDays[0];
    const firstWork = selObj.plan.shifts.find((s) => s.job !== "julia");
    const loggedTxt = selObj.dayLogs.length
      ? `✓ Ya fichado: ${selObj.dayLogs.map((l) => `${JOBS[l.job].short} ${formatHours(l.netHours)}`).join(", ")}`
      : "";

    const dayShiftRows = selObj.plan.shifts.length
      ? `<div class="mini-shift-list">${selObj.plan.shifts.map((s) => {
          const j = JOBS[s.job] || JOBS.kjus;
          return `
            <div class="mini-shift-row">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="tag ${j.cls}">${escapeHtml(j.short)}</span>
                <span class="mono" style="font-weight:600;">${s.start}–${s.end}</span>
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button type="button" class="mini-pill" style="min-height:30px;padding:0 9px;font-size:0.75rem;" data-dash-edit-shift="${selObj.iso}|${s.id}">Editar</button>
                <button type="button" class="mini-pill" style="min-height:30px;padding:0 9px;font-size:0.75rem;" data-dash-remove-shift="${selObj.iso}|${s.id}" title="Quitar este turno de este día">Quitar &times;</button>
              </div>
            </div>
          `;
        }).join("")}</div>`
      : `<div style="font-size:0.8125rem;color:var(--muted);margin-top:4px;">Día libre (sin turnos asignados este día).</div>`;

    document.getElementById("dash-mini-day-detail").innerHTML = `
      <div style="width:100%;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong>${selObj.plan.dayObj.name} ${selObj.cur.getDate()} ${MONTHS_ES[selObj.cur.getMonth()]}</strong>
            ${selObj.plan.hasOverride ? `<span class="tag tag-accent" style="margin-left:6px;">Modificado este día</span>` : ""}
            ${loggedTxt ? `<div style="font-size:0.78125rem;color:var(--hyatt-ink);font-weight:600;margin-top:2px;">${escapeHtml(loggedTxt)}</div>` : ""}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" data-dash-add-shift="${selObj.iso}">+ Turno este día</button>
            ${selObj.plan.hasOverride ? `<button type="button" class="btn btn-sm" data-dash-reset-day="${selObj.iso}">Restaurar</button>` : ""}
            ${firstWork && !selObj.dayLogs.length
              ? `<button type="button" class="btn btn-sm btn-primary" data-quick-log-shift="${selObj.iso}|${firstWork.job}|${firstWork.start}|${firstWork.end}">Fichar horas</button>`
              : `<button type="button" class="btn btn-sm" data-open-shift-date="${selObj.iso}">+ Cargar fichada</button>`
            }
          </div>
        </div>
        ${dayShiftRows}
      </div>
    `;

    renderDashInlineDayEditor();

    renderTasksList();
  }

  function renderDashInlineDayEditor() {
    const box = document.getElementById("dash-inline-day-editor");
    if (!box) return;
    if (!dashInlineEditTarget) {
      box.classList.add("hidden");
      box.innerHTML = "";
      return;
    }
    const { iso, shiftId } = dashInlineEditTarget;
    const dObj = parseIsoDate(iso);
    const info = shiftsForDate(dObj);
    const existing = shiftId ? info.shifts.find((s) => s.id === shiftId) : null;
    const defJob = existing ? existing.job : (info.shifts.some((s) => s.job === "hyatt") ? "kjus" : "kjus");
    const defStart = existing ? existing.start : (info.shifts.some((s) => s.job === "hyatt") ? "15:15" : "09:45");
    const defEnd = existing ? existing.end : (info.shifts.some((s) => s.job === "hyatt") ? "19:15" : "19:00");
    const scope = dashInlineEditTarget.scope || "date";

    box.classList.remove("hidden");
    box.innerHTML = `
      <div style="display:grid;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong>${existing ? "Modificar turno" : "Agregar turno"} · ${formatShortDateEs(iso)}</strong>
          <button type="button" class="mini-pill" data-dash-cancel-inline>Cerrar</button>
        </div>
        <div class="form-grid">
          <div>
            <label class="field-label" for="die-job">Trabajo</label>
            <select class="select" id="die-job">
              <option value="kjus" ${defJob === "kjus" ? "selected" : ""}>KJUS ($26/h)</option>
              <option value="hyatt" ${defJob === "hyatt" ? "selected" : ""}>Park Hyatt ($17/h + tips)</option>
              <option value="moose" ${defJob === "moose" ? "selected" : ""}>Blue Moose</option>
              <option value="julia" ${defJob === "julia" ? "selected" : ""}>Julia / Libre</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="die-start">Entrada</label>
            <input class="input mono" id="die-start" type="time" value="${defStart}" />
          </div>
          <div>
            <label class="field-label" for="die-end">Salida</label>
            <input class="input mono" id="die-end" type="time" value="${defEnd}" />
          </div>
          <div>
            <label class="field-label" for="die-scope">Aplicar a</label>
            <select class="select" id="die-scope">
              <option value="date" ${scope === "date" ? "selected" : ""}>Solo este ${formatShortDateEs(iso)}</option>
              <option value="template" ${scope === "template" ? "selected" : ""}>Todos los ${info.dayObj.name}</option>
            </select>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-primary" id="btn-die-save">Guardar cambio de horario</button>
          ${existing ? `<button type="button" class="btn btn-sm" data-dash-remove-shift="${iso}|${existing.id}">Quitar este turno</button>` : ""}
        </div>
      </div>
    `;
  }

  // ==================== TASKS, NOTES & SYNCED REMINDERS (HR, BANK, ETC.) ====================
  function buildTaskIcsBlobUrl(task) {
    const pad = (n) => String(n).padStart(2, "0");
    const d = parseIsoDate(task.dateIso);
    const [h, m] = (task.timeHhmm || "15:15").split(":").map(Number);
    const dtStart = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h || 15)}${pad(m || 0)}00`;
    const endH = Math.min(23, (h || 15) + 1);
    const dtEnd = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(endH)}${pad(m || 0)}00`;
    const lead = Number(task.leadMin) || 1440;

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Beaver Creek Hub//Aviso Liam//ES",
      "BEGIN:VEVENT",
      `UID:${task.id}@liamcourtot.github.io`,
      `DTSTAMP:${dtStart}Z`,
      `DTSTART;TZID=America/Denver:${dtStart}`,
      `DTEND;TZID=America/Denver:${dtEnd}`,
      `SUMMARY:${TASK_CAT_LABELS[task.cat] || "Aviso"}: ${task.title}`,
      `DESCRIPTION:${(task.note || "Recordatorio configurado en Beaver Creek Hub").replace(/\n/g, " ")}`
    ];

    if (lead >= 1440) {
      lines.push("BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:Mañana: ${task.title}`, "END:VALARM");
      lines.push("BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", `DESCRIPTION:En 30 min: ${task.title}`, "END:VALARM");
    } else {
      lines.push("BEGIN:VALARM", `TRIGGER:-PT${lead}M`, "ACTION:DISPLAY", `DESCRIPTION:Recordatorio: ${task.title}`, "END:VALARM");
    }
    lines.push("END:VEVENT", "END:VCALENDAR");

    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    return URL.createObjectURL(blob);
  }

  function triggerTaskIphoneAlarm(task) {
    const url = buildTaskIcsBlobUrl(task);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aviso-${task.dateIso}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    showToast("Alarma lista — aceptala en la ventana del Calendario de tu iPhone");
  }

  function buildTaskGcalUrl(task) {
    const pad = (n) => String(n).padStart(2, "0");
    const d = parseIsoDate(task.dateIso);
    const [h, m] = (task.timeHhmm || "15:15").split(":").map(Number);
    const s = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
    const e = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(Math.min(23, h + 1))}${pad(m)}00`;
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: `${TASK_CAT_LABELS[task.cat] || "Aviso"}: ${task.title}`,
      dates: `${s}/${e}`,
      ctz: "America/Denver",
      details: task.note || ""
    });
    return `https://calendar.google.com/calendar/render?${p.toString()}`;
  }

  function renderTasksList() {
    const box = document.getElementById("dash-tasks-list");
    if (!box) return;
    const list = (state.tasks || []).slice().sort((a, b) => Number(a.done) - Number(b.done) || (a.dateIso + a.timeHhmm).localeCompare(b.dateIso + b.timeHhmm));

    if (!list.length) {
      box.innerHTML = `<p style="font-size:0.84375rem;color:var(--muted);padding:6px 0;">No tenés trámites ni avisos anotados. Tocá <strong>+ Nuevo aviso</strong> para agendar ir a HR, al banco o cualquier recordatorio.</p>`;
      return;
    }

    box.innerHTML = list.map((t) => `
      <div class="task-row">
        <div style="display:flex;gap:11px;align-items:flex-start;min-width:0;">
          <button type="button" class="task-check ${t.done ? "is-done" : ""}" data-toggle-task="${t.id}" aria-label="Completar">
            ${t.done ? "✓" : ""}
          </button>
          <div style="min-width:0;">
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
              <span class="tag ${t.cat === "hyatt" ? "tag-green" : t.cat === "kjus" ? "tag-accent" : "tag-warn"}">${escapeHtml(TASK_CAT_LABELS[t.cat] || "Aviso")}</span>
              <span class="mono" style="font-size:0.75rem;color:var(--muted);">${formatShortDateEs(t.dateIso)} · ${escapeHtml(t.timeHhmm || "15:15")}</span>
            </div>
            <div class="task-title ${t.done ? "is-done" : ""}" style="font-weight:600;margin-top:3px;">${escapeHtml(t.title)}</div>
            ${t.note ? `<div style="font-size:0.8125rem;color:var(--ink-soft);margin-top:2px;">${escapeHtml(t.note)}</div>` : ""}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;flex-shrink:0;">
          <button type="button" class="btn btn-sm" data-alarm-task="${t.id}">Alarma iPhone</button>
          <a class="btn btn-sm" href="${buildTaskGcalUrl(t)}" target="_blank" rel="noopener">+ GCal</a>
          <button type="button" class="btn btn-sm" data-del-task="${t.id}">&times;</button>
        </div>
      </div>
    `).join("");
  }

  function openTaskModal(presetCat, presetTitle) {
    const mt = getMountainNow();
    document.getElementById("tk-title").value = presetTitle || "";
    document.getElementById("tk-cat").value = presetCat || "hyatt";
    document.getElementById("tk-date").value = mt.isoToday;
    document.getElementById("tk-time").value = "15:15";
    document.getElementById("tk-note").value = "";
    document.getElementById("task-modal").classList.remove("hidden");
    setTimeout(() => document.getElementById("tk-title").focus(), 60);
  }

  function saveTaskFromModal(triggerAlarmNow) {
    const title = document.getElementById("tk-title").value.trim();
    if (!title) {
      showToast("Escribí qué tenés que recordar (ej. Ir a HR o Ir al banco)");
      return;
    }
    const task = {
      id: "tk_" + Date.now(),
      title,
      cat: document.getElementById("tk-cat").value,
      dateIso: document.getElementById("tk-date").value || getMountainNow().isoToday,
      timeHhmm: document.getElementById("tk-time").value || "15:15",
      leadMin: Number(document.getElementById("tk-lead").value) || 1440,
      note: document.getElementById("tk-note").value.trim(),
      done: false
    };
    state.tasks.unshift(task);
    saveState();
    document.getElementById("task-modal").classList.add("hidden");
    renderAll();
    if (triggerAlarmNow) triggerTaskIphoneAlarm(task);
    else showToast("Aviso guardado en tu lista sincronizada");
  }

  // ==================== MODAL 1: SHIFT BACKFILL / EDIT / HYATT PHOTO ====================
  function computeBackfillPreview() {
    const job = document.getElementById("bf-job").value;
    const cin = document.getElementById("bf-in").value;
    const cout = document.getElementById("bf-out").value;
    const bMins = Number(document.getElementById("bf-break-mins").value) || 0;
    const directStr = document.getElementById("bf-direct-hours").value.trim();

    let netHours = 0;
    if (directStr !== "" && !Number.isNaN(Number(directStr))) {
      netHours = Math.max(0, Number(directStr));
    } else if (cin && cout) {
      let diff = parseMinutes(cout) - parseMinutes(cin);
      if (diff < 0) diff += 1440;
      netHours = Math.max(0, Math.round(((diff - bMins) / 60) * 100) / 100);
    }

    const rate = rateForJob(job);
    document.getElementById("bf-rate").value = String(rate);
    const basePay = Math.round(netHours * rate * 100) / 100;
    const tipsRec = Number(document.getElementById("bf-tips-rec").value) || 0;

    const prevEl = document.getElementById("bf-live-preview");
    if (prevEl) {
      prevEl.textContent = `${formatHours(netHours)} × $${rate} = ${formatUsdExact(basePay)}${tipsRec > 0 ? ` + $${tipsRec} tips` : ""}`;
    }
    return { job, cin, cout, bMins, netHours, rate, basePay, tipsRec };
  }

  function renderPendingFormPhotos() {
    const box = document.getElementById("bf-pending-thumbs");
    if (!box) return;
    box.innerHTML = pendingFormPhotos.map((ph) => `
      <div style="position:relative;">
        <button type="button" class="proof-thumb-btn" data-open-photo="${ph.id}">
          <img src="${ph.dataUrl}" alt="Foto" />
        </button>
        <button type="button" data-remove-pending-photo="${ph.id}" style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:1px solid var(--line-strong);background:var(--cta);color:var(--cta-ink);font-size:12px;cursor:pointer;">&times;</button>
      </div>
    `).join("");
  }

  function openShiftModalNew(presetJob, presetDateIso, presetIn, presetOut) {
    editingLogId = null;
    pendingFormPhotos = [];
    const mt = getMountainNow();
    const job = presetJob || "kjus";
    document.getElementById("bf-form-title").textContent = "Cargar horas / día anterior";
    document.getElementById("bf-job").value = job;
    document.getElementById("bf-date").value = presetDateIso || mt.isoToday;
    document.getElementById("bf-sys-status").value = "pending_system";
    document.getElementById("bf-in").value = presetIn || (job === "hyatt" ? "06:30" : job === "moose" ? "16:00" : "09:45");
    document.getElementById("bf-out").value = presetOut || (job === "hyatt" ? "15:00" : job === "moose" ? "21:30" : "19:00");
    document.getElementById("bf-break-mins").value = job === "hyatt" && state.deductHyattBreak ? "30" : "0";
    document.getElementById("bf-direct-hours").value = "";
    document.getElementById("bf-tips-rec").value = "0";
    document.getElementById("bf-note").value = "";
    document.getElementById("bf-photos").value = "";
    renderPendingFormPhotos();
    computeBackfillPreview();
    document.getElementById("shift-modal").classList.remove("hidden");
  }

  function openShiftModalForEdit(logId) {
    const log = (state.timeLogs || []).find((l) => l.id === logId);
    if (!log) return;
    editingLogId = log.id;
    pendingFormPhotos = (log.photoIds || []).map((pid) => PHOTO_CACHE.get(pid)).filter(Boolean);

    document.getElementById("bf-form-title").textContent = `${JOBS[log.job]?.short || log.job} · ${formatShortDateEs(log.dateIso)}`;
    document.getElementById("bf-job").value = log.job;
    document.getElementById("bf-date").value = log.dateIso;
    document.getElementById("bf-sys-status").value = log.systemStatus || "pending_system";
    document.getElementById("bf-in").value = log.checkIn || "09:45";
    document.getElementById("bf-out").value = log.checkOut || "19:00";
    document.getElementById("bf-break-mins").value = String(log.breakMins || 0);
    document.getElementById("bf-direct-hours").value = String(log.netHours || "");
    document.getElementById("bf-tips-rec").value = String(log.tipsReceived || 0);
    document.getElementById("bf-note").value = log.note || "";
    renderPendingFormPhotos();
    computeBackfillPreview();
    document.getElementById("shift-modal").classList.remove("hidden");
  }

  async function saveShiftFromModal(stepBackOneDay) {
    const calc = computeBackfillPreview();
    const dateIso = document.getElementById("bf-date").value || getMountainNow().isoToday;
    if (calc.netHours <= 0 && calc.tipsRec <= 0) {
      showToast("Revisá la hora de entrada y salida");
      return;
    }

    for (const ph of pendingFormPhotos) {
      await savePhotoRecord(ph);
    }

    const record = {
      id: editingLogId || ("log_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5)),
      dateIso,
      job: calc.job,
      checkIn: calc.cin || "",
      checkOut: calc.cout || "",
      breaks: [],
      breakMins: calc.bMins,
      netHours: calc.netHours,
      hourlyRate: calc.rate,
      basePay: calc.basePay,
      tipsReceived: calc.tipsRec,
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
    state.timeLogs.sort((a, b) => (b.dateIso + (b.checkIn || "")).localeCompare(a.dateIso + (a.checkIn || "")));
    saveState();

    if (stepBackOneDay) {
      const d = parseIsoDate(dateIso);
      const prevIso = toIsoDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
      openShiftModalNew(calc.job, prevIso, calc.cin, calc.cout);
      renderAll();
      showToast(`Guardado ${formatShortDateEs(dateIso)} — listo para ${formatShortDateEs(prevIso)}`);
    } else {
      document.getElementById("shift-modal").classList.add("hidden");
      renderAll();
      showToast(`Turno guardado: ${formatShortDateEs(dateIso)} · ${formatHours(calc.netHours)}`);
    }
  }

  // ==================== TAB 2: CLEAN HOURS & THURSDAY PAYDAY ====================
  function renderPhotoThumbsForLog(log) {
    const ids = log.photoIds || [];
    if (!ids.length) return "";
    const btns = ids.map((pid) => {
      const ph = PHOTO_CACHE.get(pid);
      if (!ph) return "";
      return `<button type="button" class="proof-thumb-btn" data-open-photo="${ph.id}"><img src="${ph.dataUrl}" alt="Foto tips" /></button>`;
    }).join("");
    return btns ? `<div class="proof-strip">${btns}</div>` : "";
  }

  function renderTrackerTab() {
    renderCheckinHeroes();
    document.getElementById("pay-cycle-mode").value = state.payCycleMode;
    document.getElementById("tax-est-pct").value = String(state.taxEstPct);

    const mt = getMountainNow();
    const taxMult = 1 - ((Number(state.taxEstPct) || 0) / 100);
    const taxNote = Number(state.taxEstPct) > 0 ? `Neto est. (-${state.taxEstPct}%)` : "Bruto exacto (Recibo)";

    const kjusLogs = (state.timeLogs || []).filter((l) => l.job === "kjus");
    const hyattLogs = (state.timeLogs || []).filter((l) => l.job === "hyatt");
    const kjusAll = summarizeTimeLogs(kjusLogs);
    const hyattAll = summarizeTimeLogs(hyattLogs);

    const kjusWeeksMap = new Map();
    kjusLogs.forEach((l) => {
      const rng = getPayWeekRangeForDate(parseIsoDate(l.dateIso), state.payCycleMode);
      if (!kjusWeeksMap.has(rng.startIso)) kjusWeeksMap.set(rng.startIso, { ...rng, logs: [] });
      kjusWeeksMap.get(rng.startIso).logs.push(l);
    });
    const curCycle = getPayWeekRangeForDate(parseIsoDate(mt.isoToday), state.payCycleMode);
    if (!kjusWeeksMap.has(curCycle.startIso)) kjusWeeksMap.set(curCycle.startIso, { ...curCycle, logs: [] });

    const kjusWeeks = Array.from(kjusWeeksMap.values()).sort((a, b) => b.startIso.localeCompare(a.startIso));

    const kjusWeeksHtml = kjusWeeks.map((wk) => {
      const s = summarizeTimeLogs(wk.logs);
      const otH = Math.max(0, s.kjusH - 40);
      const displayPay = (s.kjusUsd + otH * state.rates.kjus * 0.5) * taxMult;
      const allPaid = wk.logs.length > 0 && wk.logs.every((l) => l.systemStatus === "paid");

      return `
        <div class="day-row" style="grid-template-columns:minmax(0,1fr);">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <strong>${formatShortDateEs(wk.startIso)} &rarr; ${formatShortDateEs(wk.endIso)}</strong>
              <span class="tag ${allPaid ? "tag-green" : "tag-accent"}" style="margin-left:6px;">Cobro: ${formatShortDateEs(wk.paydayIso)}</span>
              <div style="font-size:0.8125rem;color:var(--ink-soft);margin-top:3px;">
                ${wk.logs.length} turnos · <strong>${formatHours(s.kjusH)}</strong>
              </div>
            </div>
            <div style="text-align:right;">
              <div class="mono" style="font-size:1.3rem;font-weight:700;">${formatUsdExact(displayPay)}</div>
              <div class="mono" style="font-size:0.71875rem;color:var(--muted);">${taxNote}</div>
            </div>
          </div>
          ${wk.logs.length ? `
            <div>
              <button type="button" class="btn btn-sm ${allPaid ? "" : "btn-green"}" data-mark-week-paid="${wk.startIso}|${wk.endIso}">
                ${allPaid ? "Jueves Cobrado ✓" : "Marcar Jueves como Cobrado ✓"}
              </button>
            </div>
          ` : `<span style="font-size:0.8125rem;color:var(--muted);">Sin turnos cargados en esta semana aún.</span>`}
        </div>
      `;
    }).join("");

    const hyattPhotosCount = hyattLogs.reduce((acc, l) => acc + ((l.photoIds || []).length), 0);

    document.getElementById("payday-summary-panels").innerHTML = `
      <div class="kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-label">KJUS · Total sin cobrar</div>
          <div class="kpi-val">${formatUsdExact(kjusAll.kjusUnpaidUsd * taxMult)}</div>
          <div class="kpi-sub">${formatHours(kjusAll.kjusUnpaidH)} acumuladas a $26/h</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">KJUS · Total Histórico</div>
          <div class="kpi-val">${formatHours(kjusAll.kjusH)}</div>
          <div class="kpi-sub">${formatUsdExact(kjusAll.kjusUsd)} en ${kjusLogs.length} turnos</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Park Hyatt · Horas + Fotos Tips</div>
          <div class="kpi-val">${formatUsdExact((hyattAll.hyattBase * taxMult) + hyattAll.hyattTips)}</div>
          <div class="kpi-sub">${formatHours(hyattAll.hyattH)} + Tips $${Math.round(hyattAll.hyattTips)} · ${hyattPhotosCount} foto(s)</div>
        </div>
      </div>

      <div class="surface surface-pad">
        <h2 class="section-title" style="margin-top:0;">KJUS · Liquidación Semanal de los Jueves</h2>
        <div class="hairline-list">${kjusWeeksHtml}</div>
      </div>
    `;

    document.querySelectorAll("[data-log-filter]").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-log-filter") === state.logFilter));
    });

    const filtered = (state.timeLogs || []).filter((l) => {
      if (state.logFilter === "kjus") return l.job === "kjus";
      if (state.logFilter === "hyatt") return l.job === "hyatt";
      if (state.logFilter === "pending_system") return l.systemStatus === "pending_system";
      if (state.logFilter === "with_photo") return (l.photoIds || []).length > 0;
      return true;
    });

    const histBox = document.getElementById("full-history-list");
    if (!filtered.length) {
      histBox.innerHTML = `<p style="padding:14px 0;color:var(--muted);font-size:0.875rem;">Todavía no hay turnos en este filtro. Tocá <strong>+ Cargar día anterior / manual</strong> arriba para anotar tus horas pasadas.</p>`;
    } else {
      histBox.innerHTML = `<div class="hairline-list">${filtered.map((l) => {
        const j = JOBS[l.job] || JOBS.kjus;
        const sysBadge = l.systemStatus === "paid"
          ? `<span class="tag tag-green">Cobrado ✓</span>`
          : l.systemStatus === "in_system"
          ? `<span class="tag">En sistema</span>`
          : `<span class="tag tag-warn">Sin sistema</span>`;

        return `
          <div class="log-card">
            <div>
              <strong>${formatShortDateEs(l.dateIso)}</strong>
              <div style="margin-top:4px;"><span class="tag ${j.cls}">${escapeHtml(j.short)}</span></div>
            </div>
            <div>
              <div class="mono" style="font-size:0.875rem;">
                ${l.checkIn || "--"} &rarr; ${l.checkOut || "--"} ${l.breakMins ? `(-${l.breakMins}m break)` : ""}
              </div>
              ${Number(l.tipsReceived) > 0 ? `<div style="font-size:0.8125rem;color:var(--accent);font-weight:600;margin-top:2px;">+ Tips del día: $${l.tipsReceived}</div>` : ""}
              ${l.note ? `<div style="font-size:0.8125rem;color:var(--muted);margin-top:2px;">${escapeHtml(l.note)}</div>` : ""}
              ${renderPhotoThumbsForLog(l)}
            </div>
            <div>
              <div class="mono" style="font-size:1.0625rem;font-weight:700;">${formatHours(l.netHours)} · ${formatUsdExact(l.basePay)}</div>
              <div style="margin-top:4px;">${sysBadge}</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;">
              <button type="button" class="btn btn-sm" data-edit-log="${l.id}">Editar / Foto</button>
              <button type="button" class="btn btn-sm" data-del-log="${l.id}">Borrar</button>
            </div>
          </div>
        `;
      }).join("")}</div>`;
    }
  }

  function buildFormalPayrollReport(targetJob) {
    const logs = (state.timeLogs || [])
      .filter((l) => l.job === targetJob && (targetJob === "hyatt" || l.systemStatus !== "paid"))
      .slice()
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso));
    const jName = targetJob === "kjus" ? "KJUS Beaver Creek" : "Park Hyatt Beaver Creek (IRD)";
    if (!logs.length) return `Hi! No pending shifts logged for ${jName}.`;

    let totalH = 0, totalBase = 0, totalTips = 0;
    const rows = logs.map((l) => {
      totalH += Number(l.netHours) || 0;
      totalBase += Number(l.basePay) || 0;
      totalTips += Number(l.tipsReceived) || 0;
      const br = l.breakMins ? ` (Break: ${l.breakMins}m)` : "";
      const tp = l.tipsReceived ? ` | Tips: $${l.tipsReceived}` : "";
      const ph = (l.photoIds || []).length ? ` [${l.photoIds.length} photo attached]` : "";
      return `• ${l.dateIso}: In ${l.checkIn || "--"} -> Out ${l.checkOut || "--"}${br} = ${l.netHours} hrs ($${Number(l.basePay).toFixed(2)})${tp}${ph}`;
    }).join("\n");

    return `Hi! Here are my logged shifts for ${jName} (Liam Courtot):\n\n${rows}\n\nTotal Net Hours: ${totalH.toFixed(2)} hrs\nExpected Gross Pay: $${totalBase.toFixed(2)}${totalTips ? `\nLogged Tips: $${totalTips.toFixed(2)}` : ""}\n\nThank you!`;
  }

  // ==================== TAB 3: FULL SCHEDULE CALENDAR + ICS (WITH TASKS!) ====================
  function computeWeekStats(sched) {
    const hours = { hyatt: 0, kjus: 0, moose: 0, julia: 0 };
    const counts = { hyatt: 0, kjus: 0, moose: 0, julia: 0 };
    DAYS.forEach((d) => {
      (sched[d.key] || []).forEach((s) => {
        hours[s.job] = (hours[s.job] || 0) + shiftDurationHours(s);
        counts[s.job] = (counts[s.job] || 0) + 1;
      });
    });
    const hyattTotal = hours.hyatt * state.rates.hyatt + counts.hyatt * state.rates.hyattTipsPerShift;
    const kjusPay = hours.kjus * state.rates.kjus;
    const mooseTotal = hours.moose * state.rates.moose + counts.moose * state.rates.mooseTipsPerShift;
    const workHours = hours.hyatt + hours.kjus + hours.moose;
    const weeklyTotal = hyattTotal + kjusPay + mooseTotal;
    return { hours, counts, workHours, hyattTotal, kjusPay, mooseTotal, weeklyTotal, biweeklyTotal: weeklyTotal * 2 };
  }

  function buildGoogleCalUrl(dateObj, shift) {
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (hhmm) => {
      const [h, m] = hhmm.split(":").map(Number);
      return `${dateObj.getFullYear()}${pad(dateObj.getMonth() + 1)}${pad(dateObj.getDate())}T${pad(h)}${pad(m)}00`;
    };
    const job = JOBS[shift.job] || JOBS.kjus;
    const p = new URLSearchParams({
      action: "TEMPLATE", text: `${job.label} (${shift.start}–${shift.end})`,
      dates: `${fmt(shift.start)}/${fmt(shift.end)}`, ctz: "America/Denver", location: job.location
    });
    return `https://calendar.google.com/calendar/render?${p.toString()}`;
  }

  function renderSchedule() {
    document.querySelectorAll("[data-phase]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-phase") === state.activePhase)));
    document.querySelectorAll("[data-sched-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-sched-view") === state.schedView)));
    document.querySelectorAll("[data-cal-month]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-cal-month") === state.calMonth)));
    ["month", "weekgrid", "options"].forEach((v) => document.getElementById("sched-subview-" + v)?.classList.toggle("hidden", v !== state.schedView));

    const stats = computeWeekStats(state.schedules[state.activePhase]);
    document.getElementById("schedule-ledger").innerHTML = `
      <div class="ledger-item"><div class="ledger-label">${state.activePhase === "phase1" ? "HORAS/SEM (HASTA 5/1)" : "HORAS/SEM (DESDE 6/1)"}</div><div class="ledger-val">${formatHours(stats.workHours)}</div><div class="ledger-sub">Hyatt ${formatHours(stats.hours.hyatt)} · KJUS ${formatHours(stats.hours.kjus)}</div></div>
      <div class="ledger-item"><div class="ledger-label">SEMANA PLANIFICADA</div><div class="ledger-val">${formatUsd(stats.weeklyTotal)}</div><div class="ledger-sub">Quincena: <strong>${formatUsd(stats.biweeklyTotal)}</strong></div></div>
      <div class="ledger-item"><div class="ledger-label">MES (4 SEMANAS)</div><div class="ledger-val">${formatUsd(stats.weeklyTotal * 4)}</div><div class="ledger-sub">KJUS ${formatUsd(stats.kjusPay)}/sem</div></div>
      <div class="ledger-item"><div class="ledger-label">${state.activePhase === "phase1" ? "BLUE MOOSE" : "RITMO DESDE 6/1"}</div><div class="ledger-val">${state.activePhase === "phase1" ? `${stats.counts.moose} turnos` : `${stats.counts.julia || 2} tardes libres`}</div><div class="ledger-sub">${state.activePhase === "phase1" ? "Termina 5 Ene" : "Sin Moose · máx 19:15"}</div></div>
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
  }

  function renderMonthCalendar() {
    const mt = getMountainNow();
    let start = new Date(2026, 11, 27), numDays = 35;
    if (state.calMonth === "jan-post") { start = new Date(2027, 0, 3); numDays = 35; }
    else if (state.calMonth === "feb") { start = new Date(2027, 0, 31); numDays = 28; }

    let periodHours = 0, periodUsd = 0;
    const desktopHeads = DAYS.map((d) => `<div class="month-head-cell"><span>${d.short.toUpperCase()}</span><span>${d.hyattOff ? "OFF" : "HYATT"}</span></div>`).join("");
    const mobileHeads = DAYS.map((d) => `<div class="mm-head">${d.letter}</div>`).join("");
    const desktopCells = [], mobileCells = [];

    for (let i = 0; i < numDays; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = toIsoDate(cur);
      const info = shiftsForDate(cur);
      const isDimmed = state.calMonth === "jan-post" && info.phase === "phase1";
      if (!isDimmed) { periodHours += info.hours; periodUsd += info.usd; }

      const isToday = iso === mt.isoToday, isSelected = iso === state.selectedDateIso;
      const isJan5 = iso === "2027-01-05", isJan6 = iso === "2027-01-06";

      const mBars = info.shifts.slice(0, 2).map((s) => `<span class="mm-bar ${(JOBS[s.job] || JOBS.kjus).cls}">${(JOBS[s.job] || JOBS.kjus).code} ${s.start.slice(0, 2)}</span>`).join("");
      mobileCells.push(`<button type="button" class="mm-cell ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""} ${isDimmed ? "is-dimmed" : ""}" data-pick-date="${iso}"><span class="mm-date">${cur.getDate()}</span><div class="mm-bars">${mBars}</div></button>`);

      const blocksHtml = info.shifts.map((s) => `<div class="mday-block ${(JOBS[s.job] || JOBS.kjus).cls}"><div class="mday-block-time">${s.start}–${s.end}</div><div class="mday-block-title">${escapeHtml((JOBS[s.job] || JOBS.kjus).short)}</div></div>`).join("");
      let badge = isToday ? `<span class="today-pill">HOY</span>` : isJan5 ? `<span class="tag tag-accent">FIN MOOSE</span>` : isJan6 ? `<span class="tag tag-green">6 ENE</span>` : "";

      desktopCells.push(`<button type="button" class="month-day-cell ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""} ${isJan5 || isJan6 ? "is-milestone" : ""} ${isDimmed ? "is-dimmed" : ""}" data-pick-date="${iso}"><div class="mday-top"><span class="mday-num">${cur.getDate()} ${MONTHS_ES[cur.getMonth()]} ${badge}</span><span class="mday-earn">${formatHours(info.hours)}</span></div>${blocksHtml}</button>`);
    }

    document.getElementById("month-totals-pill").textContent = `${formatHours(periodHours)} · ~${formatUsd(periodUsd)}`;
    document.getElementById("mobile-month-box").innerHTML = mobileHeads + mobileCells.join("");
    document.getElementById("month-calendar-box").innerHTML = `<div class="month-cal-grid">${desktopHeads}${desktopCells.join("")}</div>`;
    renderMonthDayInspector();
  }

  function renderMonthDayInspector() {
    const selDate = parseIsoDate(state.selectedDateIso);
    const iso = toIsoDate(selDate);
    const info = shiftsForDate(selDate);
    const cards = info.shifts.map((s) => {
      const j = JOBS[s.job] || JOBS.kjus;
      return `
        <div class="inspector-shift-card ${j.cls}">
          <div class="mono" style="font-size:0.75rem;font-weight:600;">${s.start} – ${s.end}</div>
          <strong>${escapeHtml(j.label)}</strong>
          <div style="display:flex;gap:10px;margin-top:4px;font-size:0.75rem;flex-wrap:wrap;">
            <button type="button" class="mono" style="border:0;background:transparent;color:inherit;text-decoration:underline;padding:0;cursor:pointer;" data-edit-iso="${iso}" data-edit-phase="${info.phase}" data-edit-day="${info.dayObj.key}" data-edit-id="${s.id}">Editar</button>
            <button type="button" class="mono" style="border:0;background:transparent;color:inherit;text-decoration:underline;padding:0;cursor:pointer;" data-dash-remove-shift="${iso}|${s.id}">Quitar hoy &times;</button>
            ${s.job !== "julia" ? `<button type="button" class="mono" style="border:0;background:transparent;color:inherit;text-decoration:underline;padding:0;cursor:pointer;" data-quick-log-shift="${iso}|${s.job}|${s.start}|${s.end}">Fichar</button>` : ""}
          </div>
        </div>
      `;
    }).join("");

    document.getElementById("month-day-inspector").innerHTML = `
      <div>
        <div style="font-size:1.0625rem;font-weight:700;">
          ${info.dayObj.name} ${selDate.getDate()} de ${MONTHS_FULL_ES[selDate.getMonth()]}
          ${info.hasOverride ? `<span class="tag tag-accent" style="margin-left:6px;">Modificado</span>` : ""}
        </div>
        <div class="mono" style="font-size:0.8125rem;color:var(--accent);margin-top:2px;">${formatHours(info.hours)} · ~${formatUsd(info.usd)}</div>
      </div>
      <div class="inspector-timeline">${cards || "Libre"}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-primary" data-add-date-shift="${iso}">+ Turno este día</button>
        ${info.hasOverride ? `<button type="button" class="btn btn-sm" data-dash-reset-day="${iso}">Restaurar día</button>` : ""}
        ${state.icsPendingSync ? `<button type="button" class="btn btn-sm btn-accent" data-sync-ics-now>Actualizar avisos iPhone</button>` : ""}
      </div>
    `;
  }

  function renderWeekTimeGrid() {
    const baseSunday = new Date(2026, 11, 27);
    const weekStart = new Date(baseSunday.getFullYear(), baseSunday.getMonth(), baseSunday.getDate() + state.weekOffset * 7);
    const weekEnd = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6);
    const START_HOUR = 6, END_HOUR = 23, PX_PER_HR = 44;
    let wkHours = 0, wkUsd = 0;
    const colHeads = [], dayCols = [];

    for (let i = 0; i < 7; i++) {
      const cur = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i);
      const info = shiftsForDate(cur);
      wkHours += info.hours; wkUsd += info.usd;
      colHeads.push(`<div class="week-tg-colhead"><div class="wtg-dayname"><span>${info.dayObj.short} ${cur.getDate()}</span></div><div class="wtg-daymeta">${formatHours(info.hours)}</div></div>`);
      const eventsHtml = info.shifts.map((s) => {
        const j = JOBS[s.job] || JOBS.kjus;
        const sMin = Math.max(START_HOUR * 60, parseMinutes(s.start));
        const eMin = Math.min(END_HOUR * 60, Math.max(sMin + 45, parseMinutes(s.end)));
        const topPx = Math.round(((sMin - START_HOUR * 60) / 60) * PX_PER_HR);
        const heightPx = Math.max(36, Math.round(((eMin - sMin) / 60) * PX_PER_HR) - 2);
        return `<button type="button" class="wtg-event ${j.cls}" style="top:${topPx}px;height:${heightPx}px;" data-edit-phase="${info.phase}" data-edit-day="${info.dayObj.key}" data-edit-id="${s.id}"><span class="wtg-ev-time">${s.start}–${s.end}</span><span class="wtg-ev-title">${escapeHtml(j.short)}</span></button>`;
      }).join("");
      dayCols.push(`<div class="week-tg-daycol">${eventsHtml}</div>`);
    }

    const hourLabels = [];
    for (let h = START_HOUR; h < END_HOUR; h++) hourLabels.push(`<div class="wtg-hour-label">${String(h).padStart(2, "0")}:00</div>`);
    document.getElementById("weekgrid-title").textContent = `${weekStart.getDate()} ${MONTHS_ES[weekStart.getMonth()]} – ${weekEnd.getDate()} ${MONTHS_ES[weekEnd.getMonth()]}`;
    document.getElementById("weekgrid-summary").textContent = `${formatHours(wkHours)} · ~${formatUsd(wkUsd)}`;
    document.getElementById("week-timegrid-box").innerHTML = `<div class="week-tg-grid"><div class="week-tg-corner mono" style="font-size:0.65625rem;">HORA</div>${colHeads.join("")}<div class="week-tg-hours-axis">${hourLabels.join("")}</div>${dayCols.join("")}</div>`;
  }

  function renderQuickEditList() {
    const sched = state.schedules[state.activePhase];
    document.getElementById("week-matrix").innerHTML = DAYS.map((d) => {
      const dayShifts = (sched[d.key] || []).slice().sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));
      const pills = dayShifts.map((s) => `<button type="button" class="shift-pill ${(JOBS[s.job] || JOBS.kjus).cls}" data-edit-phase="${state.activePhase}" data-edit-day="${d.key}" data-edit-id="${s.id}"><span class="shift-dot"></span><span class="mono">${s.start}–${s.end}</span><span>${JOBS[s.job].short}</span></button>`).join("");
      return `<div class="day-row"><div><strong>${d.name}</strong></div><div class="shifts-track">${pills || "Libre"}</div><div><button type="button" class="btn btn-sm" data-add-phase="${state.activePhase}" data-add-day="${d.key}">+ Turno</button></div></div>`;
    }).join("");
  }

  function renderAllOptionsCards() {
    document.getElementById("all-options-cards").innerHTML = buildAllOptions().map((o) => {
      const st = computeWeekStats(o.schedule);
      const lines = DAYS.map((d) => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid var(--line);font-size:0.8125rem;"><strong>${d.short}</strong><span class="mono">${(o.schedule[d.key] || []).map((s) => `${s.start}–${s.end} ${JOBS[s.job].short}`).join(" + ") || "Libre"}</span></div>`).join("");
      return `<article class="surface surface-pad" style="display:grid;gap:9px;"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span class="tag ${o.phase === "phase1" ? "tag-accent" : "tag-green"}">${o.phase === "phase1" ? "HASTA 5 ENERO" : "DESDE 6 ENERO"}</span><span class="mono" style="font-weight:600;">${formatHours(st.workHours)} · ~${formatUsd(st.weeklyTotal)}/sem</span></div><h3 style="font-size:1rem;">${escapeHtml(o.title)}</h3><p style="font-size:0.8125rem;color:var(--ink-soft);">${escapeHtml(o.desc)}</p><div>${lines}</div><div><button type="button" class="btn btn-sm btn-primary" data-use-option="${o.id}">Aplicar</button></div></article>`;
    }).join("");
  }

  function renderShiftEditor() {
    const box = document.getElementById("shift-editor");
    if (!editingTarget) { box.classList.add("hidden"); box.innerHTML = ""; return; }
    const targetPhase = editingTarget.phase || state.activePhase;
    const dayObj = DAYS.find((d) => d.key === editingTarget.dayKey);
    const sourceList = editingTarget.iso && state.dateOverrides && Array.isArray(state.dateOverrides[editingTarget.iso])
      ? state.dateOverrides[editingTarget.iso]
      : (state.schedules[targetPhase][editingTarget.dayKey] || []);
    const shift = sourceList.find((s) => s.id === editingTarget.shiftId);
    if (!shift || !dayObj) { editingTarget = null; box.classList.add("hidden"); return; }
    box.classList.remove("hidden");
    const defaultScope = editingTarget.iso ? "date" : "template";
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
        <strong>Editar agenda · ${editingTarget.iso ? formatShortDateEs(editingTarget.iso) : dayObj.name}</strong>
        <button type="button" class="btn btn-sm" id="btn-close-editor">Cerrar</button>
      </div>
      <div class="form-grid">
        <div><label class="field-label" for="ed-job">Trabajo</label><select class="select" id="ed-job"><option value="hyatt" ${shift.job === "hyatt" ? "selected" : ""}>Park Hyatt</option><option value="kjus" ${shift.job === "kjus" ? "selected" : ""}>KJUS</option><option value="moose" ${shift.job === "moose" ? "selected" : ""}>Blue Moose</option><option value="julia" ${shift.job === "julia" ? "selected" : ""}>Julia / Libre</option></select></div>
        <div><label class="field-label" for="ed-start">Entrada</label><input class="input mono" id="ed-start" type="time" value="${shift.start}" /></div>
        <div><label class="field-label" for="ed-end">Salida</label><input class="input mono" id="ed-end" type="time" value="${shift.end}" /></div>
        ${editingTarget.iso ? `
          <div>
            <label class="field-label" for="ed-scope">Aplicar a</label>
            <select class="select" id="ed-scope">
              <option value="date" ${defaultScope === "date" ? "selected" : ""}>Solo este ${formatShortDateEs(editingTarget.iso)}</option>
              <option value="template" ${defaultScope === "template" ? "selected" : ""}>Todos los ${dayObj.name}</option>
            </select>
          </div>
        ` : `<div><label class="field-label" for="ed-note">Nota</label><input class="input" id="ed-note" type="text" value="${escapeAttr(shift.note || "")}" /></div>`}
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-primary" id="btn-save-shift">Guardar cambio</button>
        <button type="button" class="btn btn-sm" id="btn-delete-shift">Eliminar turno</button>
      </div>
    `;
  }

  function generateIcsFullSeason() {
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (d, hhmm) => {
      const [h, m] = (hhmm || "12:00").split(":").map(Number);
      return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
    };
    const mt = getMountainNow();
    const start = parseIsoDate(mt.isoToday);
    const rangeDays = Math.max(1, Math.min(21, Number(state.icsRangeDays) || 7));
    const lead = Number(state.alarmLeadMin) || 45;
    const use1d = state.icsAlert1d !== false;
    const usePre = state.icsAlertPre !== false;
    const useCheckin = state.icsAlertCheckin !== false;
    const useCheckout = state.icsAlertCheckout !== false;

    state.icsSequence = (Number(state.icsSequence) || 1) + 1;
    const seq = state.icsSequence;
    const prevSynced = state.icsSyncedEvents || {};
    const nextSynced = {};

    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Beaver Creek Hub//Liam v8//ES",
      "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Beaver Creek (Liam)", "X-WR-TIMEZONE:America/Denver"
    ];

    for (let i = 0; i < rangeDays; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = toIsoDate(cur);
      const info = shiftsForDate(cur);
      info.shifts.forEach((s) => {
        if (s.job === "julia") return;
        const j = JOBS[s.job] || JOBS.kjus;
        const uidIn = `bc-v8-${iso}-${s.id}@liamcourtot.github.io`;
        const dtS = fmt(cur, s.start);
        const dtE = fmt(cur, s.end);
        const summaryIn = `${j.label} (${s.start}–${s.end})`;
        nextSynced[uidIn] = { dtS, dtE, summary: summaryIn };

        lines.push(
          "BEGIN:VEVENT",
          `UID:${uidIn}`,
          `SEQUENCE:${seq}`,
          "STATUS:CONFIRMED",
          `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
          `DTSTART;TZID=America/Denver:${dtS}`,
          `DTEND;TZID=America/Denver:${dtE}`,
          `SUMMARY:${summaryIn}`,
          `LOCATION:${j.location}`,
          `URL:${APP_PUBLIC_URL}`,
          `DESCRIPTION:Abrí Beaver Creek Hub para hacer Check-In o ajustar tu hora real: ${APP_PUBLIC_URL}`
        );
        if (use1d) {
          lines.push("BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:Mañana trabajás: ${j.short} (${s.start}–${s.end})`, "END:VALARM");
        }
        if (usePre) {
          lines.push("BEGIN:VALARM", `TRIGGER:-PT${lead}M`, "ACTION:DISPLAY", `DESCRIPTION:En ${lead}m entrás a ${j.short} (${s.start})`, "END:VALARM");
        }
        if (useCheckin) {
          lines.push("BEGIN:VALARM", "TRIGGER:-PT5M", "ACTION:DISPLAY", `DESCRIPTION:⏱ HACÉ CHECK-IN EN ${j.short} (${s.start}) — Abrí tu app para fichar`, "END:VALARM");
        }
        lines.push("END:VEVENT");

        if (useCheckout) {
          const outPlus5 = minutesToHhmm(Math.min(1439, parseMinutes(s.end) + 5));
          const tipsHint = s.job === "hyatt" ? " y guardá foto de tus tips" : "";
          const uidOut = `bc-v8-out-${iso}-${s.id}@liamcourtot.github.io`;
          const dtOutS = fmt(cur, s.end);
          const dtOutE = fmt(cur, outPlus5);
          const summaryOut = `⏱ Hacer CHECK-OUT · ${j.short}`;
          nextSynced[uidOut] = { dtS: dtOutS, dtE: dtOutE, summary: summaryOut };

          lines.push(
            "BEGIN:VEVENT",
            `UID:${uidOut}`,
            `SEQUENCE:${seq}`,
            "STATUS:CONFIRMED",
            `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
            `DTSTART;TZID=America/Denver:${dtOutS}`,
            `DTEND;TZID=America/Denver:${dtOutE}`,
            `SUMMARY:${summaryOut}`,
            `LOCATION:${j.location}`,
            `URL:${APP_PUBLIC_URL}`,
            `DESCRIPTION:Cerrá tu turno en Beaver Creek Hub${tipsHint}: ${APP_PUBLIC_URL}`,
            "BEGIN:VALARM",
            "TRIGGER:PT0M",
            "ACTION:DISPLAY",
            `DESCRIPTION:⏱ Hacé CHECK-OUT en ${j.short} ahora${tipsHint}`,
            "END:VALARM",
            "END:VEVENT"
          );
        }
      });
    }

    // Emit STATUS:CANCELLED for any previously synced event that was deleted or moved!
    let cancelledCount = 0;
    Object.entries(prevSynced).forEach(([oldUid, meta]) => {
      if (!nextSynced[oldUid] && meta && meta.dtS && meta.dtE) {
        cancelledCount += 1;
        lines.push(
          "BEGIN:VEVENT",
          `UID:${oldUid}`,
          `SEQUENCE:${seq + 1}`,
          "STATUS:CANCELLED",
          `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
          `DTSTART;TZID=America/Denver:${meta.dtS}`,
          `DTEND;TZID=America/Denver:${meta.dtE}`,
          `SUMMARY:CANCELADO · ${meta.summary || "Turno modificado"}`,
          "END:VEVENT"
        );
      }
    });

    // Also include uncompleted personal tasks within the near window
    (state.tasks || []).filter((t) => !t.done).forEach((t) => {
      const d = parseIsoDate(t.dateIso);
      const [h, m] = (t.timeHhmm || "15:15").split(":").map(Number);
      lines.push(
        "BEGIN:VEVENT",
        `UID:${t.id}@liamcourtot.github.io`,
        `SEQUENCE:${seq}`,
        `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
        `DTSTART;TZID=America/Denver:${fmt(d, t.timeHhmm)}`,
        `DTEND;TZID=America/Denver:${fmt(d, `${String(Math.min(23, h + 1)).padStart(2, "0")}:${String(m).padStart(2, "0")}`)}`,
        `SUMMARY:${TASK_CAT_LABELS[t.cat] || "Aviso"}: ${t.title}`,
        `URL:${APP_PUBLIC_URL}`,
        `DESCRIPTION:${(t.note || "").replace(/\n/g, " ")}`,
        "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:Mañana: ${t.title}`, "END:VALARM",
        "BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", `DESCRIPTION:En 30m: ${t.title}`, "END:VALARM",
        "END:VEVENT"
      );
    });

    state.icsSyncedEvents = nextSynced;
    state.icsPendingSync = false;
    saveState();
    renderDashboard();
    renderSchedule();

    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `avisos-beaver-creek-${rangeDays}dias.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(
      cancelledCount > 0
        ? `Avisos actualizados (${rangeDays} días · ${cancelledCount} turno(s) viejo(s) cancelado(s))`
        : `Avisos de los próximos ${rangeDays} días listos para tu iPhone`
    );
  }

  function purgeLegacy75DayIcs() {
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (d, hhmm) => {
      const [h, m] = (hhmm || "12:00").split(":").map(Number);
      return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
    };
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Beaver Creek Hub//Cleanup v8//ES",
      "CALSCALE:GREGORIAN", "METHOD:CANCEL", "X-WR-CALNAME:Beaver Creek (Liam)", "X-WR-TIMEZONE:America/Denver"
    ];
    const start = new Date(2026, 11, 27);
    for (let i = 0; i < 85; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const ts = cur.getTime();
      for (let idx = 0; idx < 3; idx++) {
        lines.push(
          "BEGIN:VEVENT",
          `UID:bc-sh-${ts}-${idx}@liamcourtot.github.io`,
          "SEQUENCE:99",
          "STATUS:CANCELLED",
          `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
          `DTSTART;TZID=America/Denver:${fmt(cur, "09:00")}`,
          `DTEND;TZID=America/Denver:${fmt(cur, "10:00")}`,
          "SUMMARY:CANCELADO",
          "END:VEVENT",
          "BEGIN:VEVENT",
          `UID:bc-out-${ts}-${idx}@liamcourtot.github.io`,
          "SEQUENCE:99",
          "STATUS:CANCELLED",
          `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
          `DTSTART;TZID=America/Denver:${fmt(cur, "15:00")}`,
          `DTEND;TZID=America/Denver:${fmt(cur, "15:05")}`,
          "SUMMARY:CANCELADO",
          "END:VEVENT"
        );
      }
    }
    Object.entries(state.icsSyncedEvents || {}).forEach(([uid, meta]) => {
      lines.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        "SEQUENCE:99",
        "STATUS:CANCELLED",
        `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
        `DTSTART;TZID=America/Denver:${meta.dtS || "20270101T090000"}`,
        `DTEND;TZID=America/Denver:${meta.dtE || "20270101T100000"}`,
        "SUMMARY:CANCELADO",
        "END:VEVENT"
      );
    });
    state.icsSyncedEvents = {};
    saveState();
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "limpiar-eventos-viejos-beaver-creek.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Archivo de limpieza generado — aceptalo o borrá el calendario «Beaver Creek» en iOS");
  }

  // ==================== TAB 4: KJUS & VAIL STOCK ====================
  function renderWarmthPips(n) {
    let html = `<span class="warmth-meter">`;
    for (let i = 1; i <= 5; i++) html += `<span class="warmth-pip ${i <= n ? "on" : ""}"></span>`;
    return html + `</span>`;
  }

  function kjusUrlFor(p) {
    return LIVE_STOCK.items[p.id]?.kjusSearchUrl || `https://www.kjus.com/us/en/search?q=${encodeURIComponent(p.sku || p.name)}`;
  }

  function buildProductSelectOptions(selectedId) {
    const groups = [["men-ski", "Camperas Hombre"], ["midlayers-pants", "Pantalones & Capas"], ["women-ski", "Mujer"], ["golf", "Golf"]];
    const prods = allProducts();
    return groups.map(([cat, label]) => {
      const opts = prods.filter((p) => p.category === cat).map((p) => `<option value="${p.id}" ${p.id === selectedId ? "selected" : ""}>${escapeHtml(p.name)} ($${p.priceUsd})</option>`).join("");
      return opts ? `<optgroup label="${label}">${opts}</optgroup>` : "";
    }).join("");
  }

  function getEffectiveSizeStatus(p, sz) {
    const prodMap = state.sizeStatusMap[p.id] || {};
    if (prodMap[sz]) return prodMap[sz];
    const live = LIVE_STOCK.items[p.id];
    if (live && live.sizesInStock && live.sizesInStock.length) return live.sizesInStock.includes(sz) ? "bc" : "out";
    return "bc";
  }

  function renderKjusTab() {
    document.querySelectorAll("[data-kjus-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-kjus-mode") === state.kjusMode)));
    ["stock", "catalog"].forEach((m) => document.getElementById("kjus-subview-" + m)?.classList.toggle("hidden", m !== state.kjusMode));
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
      const match = prods.find((p) => `${p.name} ${p.sku || ""}`.toLowerCase().includes(q));
      if (match) { activeProd = match; sel.value = match.id; }
    }

    if (activeProd) {
      const live = LIVE_STOCK.items[activeProd.id];
      const sizes = (live?.allSizes?.length ? live.allSizes : activeProd.defaultSizes) || ["48", "50", "52", "54", "56"];
      const colors = (live?.colors?.length ? live.colors : activeProd.defaultColors) || [];
      const sizeButtons = sizes.map((sz) => {
        const st = getEffectiveSizeStatus(activeProd, sz);
        const hint = EU_TO_US_HINT[sz] ? ` (${EU_TO_US_HINT[sz]})` : "";
        return `<button type="button" class="sz-pill" data-st="${st}" data-sz-prod="${activeProd.id}" data-sz-val="${escapeAttr(sz)}">EU ${escapeHtml(sz)}${escapeHtml(hint)} · ${st === "bc" ? "BC" : st === "vail" ? "Vail" : "Out"}</button>`;
      }).join("");

      document.getElementById("quick-lookup-result").innerHTML = `
        <div class="quick-lookup-card">
          <div class="prod-photo-wrap" style="max-width:105px;"><img class="prod-photo" src="${escapeAttr(activeProd.image || "./icon.svg")}" alt="${escapeAttr(activeProd.name)}" /></div>
          <div style="display:grid;gap:6px;">
            <div><strong>${escapeHtml(activeProd.name)}</strong> <span class="prod-sku">${escapeHtml(activeProd.sku || "")}</span> <span class="prod-price">$${activeProd.priceUsd}</span></div>
            <div style="font-size:0.8125rem;color:var(--ink-soft);"><strong>Colores:</strong> ${escapeHtml(colors.join(" · ") || "Temporada")}</div>
            <div class="sizes-strip">${sizeButtons}</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
              <a class="btn btn-sm btn-primary" href="${escapeAttr(kjusUrlFor(activeProd))}" target="_blank" rel="noopener">Ver en kjus.com &nearr;</a>
              <button type="button" class="btn btn-sm" data-queue-vail="${activeProd.id}">+ Pedir Vail</button>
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
    if (curVq) document.getElementById("btn-open-selected-kjus").href = kjusUrlFor(curVq);

    const qBox = document.getElementById("vail-queue-list");
    qBox.innerHTML = !state.vailQueue.length
      ? `<p style="padding:10px 0;color:var(--muted);font-size:0.84375rem;">Sin pedidos pendientes a Vail.</p>`
      : state.vailQueue.map((item) => `
          <div class="day-row vail-queue-row">
            <div><strong>${escapeHtml(item.prodName)}</strong> · <span class="mono">${escapeHtml(item.size)}</span> (${escapeHtml(item.color)})</div>
            <div class="vail-queue-actions">
              <button type="button" class="btn btn-sm ${item.status === "ordered" ? "btn-primary" : ""}" data-cycle-vq="${item.id}">${item.status === "ordered" ? "Pedido ✓" : "Pendiente"}</button>
              <button type="button" class="btn btn-sm" data-del-vq="${item.id}">Quitar</button>
            </div>
          </div>
        `).join("");

    const szFilter = state.quickSizeFilter || "all";
    const filteredMatrix = prods.filter((p) => {
      if (q && !`${p.name} ${p.sku || ""}`.toLowerCase().includes(q)) return false;
      if (szFilter === "all") return true;
      return ((LIVE_STOCK.items[p.id]?.allSizes) || p.defaultSizes || []).some((s) => s.startsWith(szFilter));
    });

    document.getElementById("stock-matrix-list").innerHTML = filteredMatrix.map((p) => {
      const sizes = (LIVE_STOCK.items[p.id]?.allSizes?.length ? LIVE_STOCK.items[p.id].allSizes : p.defaultSizes) || ["48", "50", "52", "54", "56"];
      const pills = sizes.map((sz) => `<button type="button" class="sz-pill" data-st="${getEffectiveSizeStatus(p, sz)}" data-sz-prod="${p.id}" data-sz-val="${escapeAttr(sz)}">${escapeHtml(sz)}</button>`).join("");
      return `<div class="product-row stock-matrix-row"><div class="prod-photo-wrap" style="max-width:64px;"><img class="prod-photo" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" loading="lazy" /></div><div><strong>${escapeHtml(p.name)}</strong> <span class="prod-sku">$${p.priceUsd}</span><div class="sizes-strip">${pills}</div></div><div class="stock-matrix-actions"><a class="btn btn-sm" href="${escapeAttr(kjusUrlFor(p))}" target="_blank" rel="noopener">kjus.com</a><button type="button" class="btn btn-sm" data-queue-vail="${p.id}">+ Vail</button></div></div>`;
    }).join("");
  }

  function renderCatalogSubview() {
    document.getElementById("compare-presets-bar").innerHTML = (DATA.comparePresets || []).map((pr) => {
      const isActive = pr.ids.length === state.compareIds.length && pr.ids.every((id) => state.compareIds.includes(id));
      return `<button type="button" class="chip" data-cmp-preset="${pr.id}" aria-pressed="${isActive}">${escapeHtml(pr.label)}</button>`;
    }).join("");

    document.querySelectorAll("[data-cat]").forEach((c) => c.setAttribute("aria-pressed", String(c.getAttribute("data-cat") === state.catalogCategory)));
    const q = (state.catalogSearch || "").trim().toLowerCase();
    const list = allProducts().filter((p) => {
      if (state.catalogCategory === "spotlight5" && !p.spotlight5) return false;
      if (state.catalogCategory !== "all" && state.catalogCategory !== "spotlight5" && p.category !== state.catalogCategory) return false;
      if (!q) return true;
      return `${p.name} ${p.sku || ""} ${p.insulation} ${p.keyDiffEs}`.toLowerCase().includes(q);
    });

    document.getElementById("catalog-list").innerHTML = list.map((p) => {
      const isCmp = state.compareIds.includes(p.id);
      return `<article class="product-row"><div class="prod-photo-wrap"><img class="prod-photo" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" loading="lazy" /></div><div><h3 class="prod-title">${escapeHtml(p.name)}</h3><div class="prod-meta-line"><span class="prod-price">$${p.priceUsd}</span>${renderWarmthPips(p.warmth)}<span class="tag">${escapeHtml(p.warmthLabel || "")}</span></div><p style="font-size:0.84375rem;margin-top:6px;">${escapeHtml(p.keyDiffEs)}</p><div class="pitch-quote">"${escapeHtml(p.pitchEn)}"</div></div><div style="display:grid;gap:7px;align-content:start;"><button type="button" class="btn btn-sm ${isCmp ? "btn-primary" : ""}" data-toggle-compare="${p.id}">${isCmp ? "Quitar" : "Comparar"}</button><button type="button" class="btn btn-sm" data-quick-inspect="${p.id}">Ver talles</button><button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(p.pitchEn)}">Audio EN</button></div></article>`;
    }).join("");

    renderComparator();
    document.getElementById("tech-list").innerHTML = DATA.techDictionary.map((t) => `<div class="script-row"><strong>${escapeHtml(t.name)}</strong><p class="script-en">"${escapeHtml(t.plainEn)}"</p><p style="font-size:0.8125rem;color:var(--muted);">${escapeHtml(t.tipEs)}</p></div>`).join("");
  }

  function renderComparator() {
    const box = document.getElementById("compare-container");
    const items = state.compareIds.map((id) => allProducts().find((p) => p.id === id)).filter(Boolean);
    if (items.length < 2) { box.classList.add("hidden"); box.innerHTML = ""; return; }
    box.classList.remove("hidden");
    const addOpts = allProducts().filter((p) => !state.compareIds.includes(p.id)).map((p) => `<option value="${p.id}">+ ${escapeHtml(p.name)}</option>`).join("");
    box.innerHTML = `
      <div style="padding:12px 14px;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;background:var(--paper-2);">
        <strong>Comparador (${items.length})</strong>
        <div style="display:flex;gap:8px;align-items:center;">
          ${items.length < 5 ? `<select class="select" id="cmp-add-slot" style="height:36px;width:auto;max-width:190px;"><option value="">+ Sumar...</option>${addOpts}</select>` : ""}
          <button type="button" class="btn btn-sm" id="btn-clear-compare">Cerrar</button>
        </div>
      </div>
      <div class="compare-scroll">
        <table class="compare-table">
          <thead><tr><th>PRENDA</th>${items.map((p, idx) => `<th><select class="select" data-cmp-slot="${idx}" style="height:34px;font-size:0.75rem;margin-bottom:6px;">${buildProductSelectOptions(p.id)}</select><img class="cmp-thumb" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" /><div><strong>${escapeHtml(p.name)}</strong></div><div class="mono" style="color:var(--accent);">$${p.priceUsd}</div></th>`).join("")}</tr></thead>
          <tbody>
            <tr><td>TIPO</td>${items.map((p) => `<td>${escapeHtml(CAT_LABELS[p.category] || p.category)} · ${escapeHtml(p.fit || "Regular")}</td>`).join("")}</tr>
            <tr><td>ABRIGO</td>${items.map((p) => `<td>${renderWarmthPips(p.warmth)}<div>${escapeHtml(p.warmthLabel || "")}</div></td>`).join("")}</tr>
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
    if (type === "men-pant") sel.innerHTML = DATA.sizeGuide.menPants.map((r) => `<option value="${r.eu}" ${r.eu === "52" ? "selected" : ""}>US ${r.usWaist} (${r.alpha})</option>`).join("");
    else if (type === "men-jacket") sel.innerHTML = DATA.sizeGuide.menJackets.map((r) => `<option value="${r.eu}" ${r.eu === "52" ? "selected" : ""}>Saco ${r.usSuit} (${r.alpha})</option>`).join("");
    else sel.innerHTML = DATA.sizeGuide.womenAll.map((r) => `<option value="${r.eu}" ${r.eu === "36" ? "selected" : ""}>${r.usNum} (${r.alpha})</option>`).join("");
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
      out.innerHTML = `<div class="fit-answer-big">EU ${row.eu} ${lenWord} · US ${row.alpha}</div><div style="font-size:0.84375rem;">Cintura ${row.waistRange} · Tiro ${inseam}</div>`;
    } else if (type === "men-jacket") {
      const row = DATA.sizeGuide.menJackets.find((r) => r.eu === eu) || DATA.sizeGuide.menJackets[3];
      out.innerHTML = `<div class="fit-answer-big">EU ${row.eu} · US ${row.alpha}</div><div style="font-size:0.84375rem;">Saco ${row.usSuit} · Pecho ${row.chest}</div>`;
    } else {
      const row = DATA.sizeGuide.womenAll.find((r) => r.eu === eu) || DATA.sizeGuide.womenAll[1];
      out.innerHTML = `<div class="fit-answer-big">EU ${row.eu} ${lenWord} (${row.usNum})</div><div style="font-size:0.84375rem;">Cintura ${row.waist}</div>`;
    }
  }

  function renderSizeGuideTables() {
    document.getElementById("tbl-men-pants").innerHTML = `<thead><tr><th>US</th><th>EU</th><th>S/R/L</th></tr></thead><tbody>${DATA.sizeGuide.menPants.map((r) => `<tr><td>${r.usWaist}</td><td class="mono">EU ${r.eu}</td><td>${r.shortIn}/${r.regIn}/${r.longIn}</td></tr>`).join("")}</tbody>`;
    document.getElementById("tbl-men-jackets").innerHTML = `<thead><tr><th>Saco</th><th>EU</th><th>Pecho</th></tr></thead><tbody>${DATA.sizeGuide.menJackets.map((r) => `<tr><td>${r.usSuit}</td><td class="mono">EU ${r.eu}</td><td>${r.chest}</td></tr>`).join("")}</tbody>`;
    document.getElementById("tbl-women-all").innerHTML = `<thead><tr><th>US</th><th>EU</th><th>Cintura</th></tr></thead><tbody>${DATA.sizeGuide.womenAll.map((r) => `<tr><td>${r.usNum}</td><td class="mono">EU ${r.eu}</td><td>${r.waist}</td></tr>`).join("")}</tbody>`;
    document.getElementById("inseam-rules-box").innerHTML = DATA.sizeGuide.inseamRulesEs.map((r) => `<div style="font-size:0.78125rem;"><strong>${escapeHtml(r.label)}:</strong> ${escapeHtml(r.tagNote)}</div>`).join("");
  }

  function buildVailBatchMessage() {
    const pending = state.vailQueue.filter((x) => x.status !== "done");
    if (!pending.length) return "Hey Vail Lionshead team! Liam here at KJUS Beaver Creek—could I check availability on a size? Thanks!";
    return `Hey Vail team! Liam here at KJUS Beaver Creek. Checking if you have these to hold/transfer:\n${pending.map((x, idx) => `${idx + 1}) ${x.prodName} — Size ${x.size}, Color: ${x.color}`).join("\n")}\nThank you!`;
  }

  // ==================== TAB 5: SALES & VIP SERVICES ====================
  function speakEnglish(text) {
    if (!("speechSynthesis" in window)) { showToast("Navegador sin audio"); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; u.rate = 0.96;
    window.speechSynthesis.speak(u);
    showToast("Reproduciendo en inglés...");
  }

  function renderLuxuryServices() {
    document.querySelectorAll("[data-srv-moment]").forEach((c) => c.setAttribute("aria-pressed", String(c.getAttribute("data-srv-moment") === state.serviceMoment)));
    const list = (DATA.luxuryServices || []).filter((s) => state.serviceMoment === "all" || s.moment === state.serviceMoment);
    document.getElementById("luxury-services-list").innerHTML = list.map((s) => `
      <article class="surface surface-pad service-card">
        <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <span class="tag tag-accent">${escapeHtml(s.momentLabel)}</span>
          <span class="tag ${s.checkWithManager ? "" : "tag-green"}">${s.checkWithManager ? "Consultar manager" : "Lo hacés vos · $0"}</span>
        </div>
        <h3 style="font-size:1.03125rem;">${escapeHtml(s.titleEs)}</h3>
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
    return state.practiceCategory === "all" ? all : all.filter((ch) => categoryOfChallenge(ch) === state.practiceCategory);
  }

  function renderPracticeSimulator() {
    document.querySelectorAll("[data-prac-cat]").forEach((c) => c.setAttribute("aria-pressed", String(c.getAttribute("data-prac-cat") === state.practiceCategory)));
    const list = filteredChallenges();
    if (!list.length) return;
    const idx = ((state.practiceIndex % list.length) + list.length) % list.length;
    const ch = list[idx];
    const chosenIdx = state.practiceAnswered[ch.id];
    const optsHtml = ch.options.map((opt, oIdx) => {
      let cls = "";
      if (chosenIdx !== undefined) { if (opt.correct) cls = "is-correct"; else if (chosenIdx === oIdx) cls = "is-wrong"; }
      return `<button type="button" class="practice-option ${cls}" data-practice-pick="${oIdx}">"${escapeHtml(opt.en)}"</button>`;
    }).join("");

    let feedbackHtml = "";
    if (chosenIdx !== undefined) {
      const picked = ch.options[chosenIdx], winning = ch.options.find((x) => x.correct);
      feedbackHtml = `<div class="pitch-quote" style="margin-top:12px;"><strong>${picked.correct ? "¡Excelente!" : "Conviene esta otra:"}</strong><p style="margin-top:4px;">${escapeHtml(picked.feedbackEs)}</p><div style="display:flex;gap:8px;margin-top:10px;"><button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(winning.en)}">Audio EN</button><button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(winning.en)}">Copiar</button></div></div>`;
    }

    document.getElementById("practice-stage").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
        <div><span class="tag tag-accent">${idx + 1}/${list.length}</span> <strong>${escapeHtml(ch.topic)}</strong></div>
        <button type="button" class="btn btn-sm" id="btn-reset-practice">Reiniciar</button>
      </div>
      <div class="paper-block" style="margin-bottom:12px;"><p style="font-weight:600;">"${escapeHtml(ch.guestEn)}"</p><button type="button" class="btn btn-sm" style="margin-top:8px;" data-speak-en="${escapeAttr(ch.guestEn)}">Escuchar</button></div>
      <div>${optsHtml}</div>
      ${feedbackHtml}
      <div style="display:flex;justify-content:space-between;margin-top:14px;padding-top:12px;border-top:1px solid var(--line);">
        <button type="button" class="btn btn-sm" id="btn-prev-practice">&larr; Ant.</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-next-practice">Siguiente &rarr;</button>
      </div>
    `;
  }

  function renderGuestMatcher() {
    const gender = document.getElementById("gm-gender").value;
    const climate = document.getElementById("gm-climate").value;
    let picks = "Men's Formula ($1,099) + Formula Pant ($599)";
    let phrase = "Slip into our flagship Formula for ten seconds—every layer stretches four ways together.";
    if (gender === "women") {
      picks = climate === "vip-luxury" ? "Women's Cashmere Tech ($2,999)" : "Women's Capture Down ($1,499) + Formula Pant";
      phrase = "Try our Women's collection—four-way stretch with zero bulk and tailored Short/Regular/Long lengths.";
    } else if (climate === "vip-luxury") {
      picks = "Men's Verbier Luxe ($1,999 · Loro Piana) · Frozen Smoke ($1,699)";
      phrase = "Crafted from Italian Loro Piana wool laminated to a 20K waterproof membrane over goose down.";
    } else if (climate === "cold-sensitive") {
      picks = "Men's Capture ($1,599 · 700 Down) · Frozen Smoke ($1,699)";
      phrase = "True 700-fill down warmth with full four-way stretch and a Graphene battery-saving phone pocket.";
    } else if (climate === "runs-hot") {
      picks = "Men's HexAir Edge ($1,499 · Polartec Alpha) + Charge Midlayer";
      phrase = "Polartec Alpha releases sweat vapor continuously so you never chill on the lift.";
    }
    document.getElementById("gm-recommendation").innerHTML = `<p><strong>Prendas:</strong> ${picks}</p><p style="margin-top:6px;">"${escapeHtml(phrase)}"</p><div style="margin-top:10px;display:flex;gap:8px;"><button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(phrase)}">Audio EN</button><button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(phrase)}">Copiar</button></div>`;
  }

  function renderSalesTab() {
    document.querySelectorAll("[data-sales-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-sales-mode") === state.salesMode)));
    ["services", "practice", "matcher", "library"].forEach((m) => document.getElementById("sales-subview-" + m)?.classList.toggle("hidden", m !== state.salesMode));
    renderLuxuryServices();
    renderPracticeSimulator();
    renderGuestMatcher();
    document.querySelectorAll("[data-stage]").forEach((c) => c.setAttribute("aria-pressed", String(c.getAttribute("data-stage") === state.salesStage)));
    const q = (state.salesSearch || "").trim().toLowerCase();
    const scripts = DATA.salesPlaybook.filter((s) => (state.salesStage === "all" || s.stage === state.salesStage) && (!q || `${s.situationEs} ${s.scriptEn}`.toLowerCase().includes(q)));
    document.getElementById("sales-scripts-list").innerHTML = scripts.map((s) => `<div class="script-row"><div style="display:flex;justify-content:space-between;gap:8px;"><span class="tag tag-accent">${escapeHtml(s.stageLabel)}</span><button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(s.scriptEn)}">Audio EN</button></div><p style="font-size:0.84375rem;font-weight:600;">${escapeHtml(s.situationEs)}</p><p class="script-en">"${escapeHtml(s.scriptEn)}"</p></div>`).join("");
  }

  // ==================== SYNC & BACKUP ====================
  function buildShareSyncUrl() {
    const payload = {
      activePhase: state.activePhase, rates: state.rates, schedules: state.schedules,
      dateOverrides: state.dateOverrides, livePunch: state.livePunch,
      tasks: state.tasks, timeLogs: (state.timeLogs || []).map((l) => ({ ...l, photoIds: [] })),
      customProducts: state.customProducts, sizeStatusMap: state.sizeStatusMap, vailQueue: state.vailQueue
    };
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return `https://liamcourtot.github.io/beaver-creek-hub/#sync=${encodeURIComponent(b64)}`;
  }

  async function exportFullJsonBackup() {
    const photosObj = {};
    PHOTO_CACHE.forEach((val, key) => { photosObj[key] = val; });
    const blob = new Blob([JSON.stringify({ ...state, _embeddedPhotos: photosObj }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "beaver-creek-respaldo-completo.json"; a.click();
    URL.revokeObjectURL(url);
    showToast("Respaldo descargado (incluye horas, notas y fotos)");
  }

  async function importFullJsonBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed._embeddedPhotos) {
          for (const ph of Object.values(parsed._embeddedPhotos)) await savePhotoRecord(ph);
          delete parsed._embeddedPhotos;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        state = loadState();
        renderAll();
        showToast("Respaldo restaurado");
      } catch (_) { showToast("Archivo inválido"); }
    };
    reader.readAsText(file);
  }

  async function cloudPushGist() {
    const token = document.getElementById("gist-token").value.trim();
    if (!token) { showToast("Pegá tu GitHub Token primero"); return; }
    state.gist.token = token;
    const existingId = document.getElementById("gist-id").value.trim();
    const body = {
      description: "Beaver Creek Hub · Liam Sync",
      public: false,
      files: {
        "beaver-creek-hub-state.json": {
          content: JSON.stringify({
            schedules: state.schedules, rates: state.rates, timeLogs: state.timeLogs,
            tasks: state.tasks, customProducts: state.customProducts,
            sizeStatusMap: state.sizeStatusMap, vailQueue: state.vailQueue,
            updatedAt: new Date().toISOString()
          }, null, 2)
        }
      }
    };
    try {
      const res = await fetch(existingId ? `https://api.github.com/gists/${existingId}` : "https://api.github.com/gists", {
        method: existingId ? "PATCH" : "POST",
        headers: { "Authorization": `Bearer ${token}`, "Accept": "application/vnd.github+json", "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error("Auth");
      const data = await res.json();
      state.gist.id = data.id;
      document.getElementById("gist-id").value = data.id;
      saveState();
      showToast("Sincronizado en la nube");
    } catch (_) { showToast("Revisá el token (permiso gist)"); }
  }

  async function cloudPullGist() {
    const token = document.getElementById("gist-token").value.trim();
    const gistId = document.getElementById("gist-id").value.trim();
    if (!gistId) { showToast("Pegá el Gist ID"); return; }
    try {
      const headers = { "Accept": "application/vnd.github+json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`https://api.github.com/gists/${gistId}`, { headers });
      const data = await res.json();
      const remote = JSON.parse(data.files["beaver-creek-hub-state.json"].content);
      state = { ...state, ...remote, gist: { token, id: gistId } };
      saveState();
      renderAll();
      showToast("Traído de la nube");
    } catch (_) { showToast("No se pudo leer el Gist"); }
  }

  function openPhotoLightbox(photoId) {
    const ph = PHOTO_CACHE.get(photoId);
    if (!ph) return;
    activeLightboxPhotoId = photoId;
    document.getElementById("lb-img").src = ph.dataUrl;
    document.getElementById("lb-caption").textContent = ph.name || "Foto comprobante";
    document.getElementById("btn-lb-download").href = ph.dataUrl;
    document.getElementById("photo-lightbox").classList.remove("hidden");
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    document.addEventListener("click", async (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) { switchTab(navBtn.getAttribute("data-nav"), true); return; }

      if (e.target.closest("#next-shift-banner")) { switchTab("dashboard", true); return; }

      // Live Check-In / Break / Out / PiP
      const setPJob = e.target.closest("[data-set-punch-job]");
      if (setPJob && !state.livePunch.active) {
        userPickedPunchJob = true;
        state.livePunch.job = setPJob.getAttribute("data-set-punch-job");
        saveState();
        renderCheckinHeroes();
        return;
      }
      if (e.target.closest("[data-action-checkin]")) { startLiveCheckIn(); return; }
      const agoBtn = e.target.closest("[data-checkin-ago]");
      if (agoBtn) {
        const minsAgo = Number(agoBtn.getAttribute("data-checkin-ago")) || 0;
        const mt = getMountainNow();
        startLiveCheckIn(undefined, minutesToHhmm(mt.totalMin - minsAgo));
        return;
      }
      const customInBtn = e.target.closest("[data-action-checkin-custom]");
      if (customInBtn) {
        const card = customInBtn.closest(".checkin-card");
        const inp = card?.querySelector("[data-custom-checkin-input]");
        startLiveCheckIn(undefined, inp?.value || "");
        return;
      }
      const shiftInBtn = e.target.closest("[data-shift-checkin]");
      if (shiftInBtn) {
        shiftLiveCheckInByMinutes(Number(shiftInBtn.getAttribute("data-shift-checkin")) || 0);
        return;
      }
      const applyLiveInBtn = e.target.closest("[data-apply-live-in]");
      if (applyLiveInBtn) {
        const card = applyLiveInBtn.closest(".checkin-card");
        const inp = card?.querySelector("[data-adjust-live-in]");
        if (inp?.value) adjustLiveCheckInTime(inp.value);
        return;
      }
      if (e.target.closest("[data-action-breakin]")) { startLiveBreakIn(); return; }
      if (e.target.closest("[data-action-breakout]")) { endLiveBreakOut(); return; }
      if (e.target.closest("[data-action-checkout]")) { finishLiveCheckOut(); return; }
      if (e.target.closest("[data-toggle-manual-out]")) {
        showManualCheckoutPanel = !showManualCheckoutPanel;
        renderCheckinHeroes();
        return;
      }
      const customOutBtn = e.target.closest("[data-action-checkout-custom]");
      if (customOutBtn) {
        const card = customOutBtn.closest(".checkin-card");
        const outInp = card?.querySelector("[data-custom-checkout-input]");
        const brkInp = card?.querySelector("[data-custom-break-mins]");
        finishLiveCheckOut(outInp?.value || "", brkInp?.value ?? "");
        return;
      }
      if (e.target.closest("[data-open-lockscreen-options]")) {
        openLiveActivityModal();
        return;
      }
      if (e.target.closest("#btn-close-la-modal") || e.target.id === "live-activity-modal") {
        document.getElementById("live-activity-modal")?.classList.add("hidden");
        return;
      }
      if (e.target.closest("#btn-toggle-lockscreen-card")) {
        if (lockscreenCardActive) stopLockscreenNotificationCard();
        else {
          startLockscreenNotificationCard();
          document.getElementById("live-activity-modal")?.classList.add("hidden");
        }
        return;
      }
      if (e.target.closest("[data-stop-lockscreen-card]")) {
        stopLockscreenNotificationCard();
        showToast("Tarjeta de Pantalla Bloqueada desactivada");
        return;
      }
      if (e.target.closest("#btn-run-ios-stopwatch-now")) {
        document.getElementById("live-activity-modal")?.classList.add("hidden");
        triggerIosNativeStopwatchShortcut();
        return;
      }
      if (e.target.closest("[data-sync-ics-now]")) {
        generateIcsFullSeason();
        return;
      }
      if (e.target.closest("[data-open-iphone-setup]")) {
        document.getElementById("iphone-sync-drawer")?.classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (e.target.closest("[data-action-cancel-punch]")) {
        state.livePunch.active = false; state.livePunch.onBreak = false;
        showManualCheckoutPanel = false;
        stopLockscreenNotificationCard();
        document.title = "Beaver Creek Hub · Liam";
        saveState(); renderAll(); showToast("Fichada cancelada");
        return;
      }

      // Focus Mode switcher
      const setFoc = e.target.closest("[data-set-focus]");
      if (setFoc) {
        const val = setFoc.getAttribute("data-set-focus");
        state.focusOverride = state.focusOverride === val && val !== "auto" ? "auto" : val;
        saveState();
        renderWorkFocusPanel();
        return;
      }

      // Shift Modal triggers
      const openSm = e.target.closest("[data-open-shift-modal]");
      if (openSm) { openShiftModalNew(openSm.getAttribute("data-open-shift-modal")); return; }

      const openSmDate = e.target.closest("[data-open-shift-date]");
      if (openSmDate) { openShiftModalNew("kjus", openSmDate.getAttribute("data-open-shift-date")); return; }

      const qLog = e.target.closest("[data-quick-log-shift]");
      if (qLog) {
        const [iso, job, sStart, sEnd] = qLog.getAttribute("data-quick-log-shift").split("|");
        openShiftModalNew(job, iso, sStart, sEnd);
        return;
      }

      if (e.target.closest("#btn-close-shift-modal") || e.target.id === "shift-modal") {
        document.getElementById("shift-modal").classList.add("hidden");
        return;
      }

      // Task / Reminder Modal triggers
      if (e.target.closest("#btn-open-task-modal")) { openTaskModal("hyatt", ""); return; }
      if (e.target.closest("[data-open-hr-task]")) { openTaskModal("hyatt", "Pasar por Recursos Humanos (HR)"); return; }
      if (e.target.closest("#btn-close-task-modal") || e.target.id === "task-modal") {
        document.getElementById("task-modal").classList.add("hidden");
        return;
      }

      const taskPr = e.target.closest("[data-task-preset]");
      if (taskPr) {
        const [, defTitle, defCat] = taskPr.getAttribute("data-task-preset").split("|");
        document.getElementById("tk-cat").value = defCat === "personal" && taskPr.textContent.includes("Banco") ? "bank" : defCat;
        if (!document.getElementById("tk-title").value.trim()) document.getElementById("tk-title").value = defTitle;
        return;
      }

      const togTk = e.target.closest("[data-toggle-task]");
      if (togTk) {
        const t = state.tasks.find((x) => x.id === togTk.getAttribute("data-toggle-task"));
        if (t) { t.done = !t.done; saveState(); renderAll(); }
        return;
      }
      const almTk = e.target.closest("[data-alarm-task]");
      if (almTk) {
        const t = state.tasks.find((x) => x.id === almTk.getAttribute("data-alarm-task"));
        if (t) triggerTaskIphoneAlarm(t);
        return;
      }
      const delTk = e.target.closest("[data-del-task]");
      if (delTk) {
        state.tasks = state.tasks.filter((x) => x.id !== delTk.getAttribute("data-del-task"));
        saveState(); renderAll();
        return;
      }

      // Mini-scheduler day pick & per-date quick edit/remove/add
      const dashPick = e.target.closest("[data-dash-pick-day]");
      if (dashPick) {
        state.dashSelectedIso = dashPick.getAttribute("data-dash-pick-day");
        dashInlineEditTarget = null;
        saveState();
        renderDashboard();
        return;
      }
      const dashRmShift = e.target.closest("[data-dash-remove-shift]");
      if (dashRmShift) {
        const [iso, sid] = dashRmShift.getAttribute("data-dash-remove-shift").split("|");
        removeShiftOnDate(iso, sid);
        return;
      }
      const dashAddShift = e.target.closest("[data-dash-add-shift]");
      if (dashAddShift) {
        dashInlineEditTarget = { iso: dashAddShift.getAttribute("data-dash-add-shift"), shiftId: null, scope: "date" };
        renderDashInlineDayEditor();
        return;
      }
      const dashEdShift = e.target.closest("[data-dash-edit-shift]");
      if (dashEdShift) {
        const [iso, sid] = dashEdShift.getAttribute("data-dash-edit-shift").split("|");
        dashInlineEditTarget = { iso, shiftId: sid, scope: "date" };
        renderDashInlineDayEditor();
        return;
      }
      if (e.target.closest("[data-dash-cancel-inline]")) {
        dashInlineEditTarget = null;
        renderDashInlineDayEditor();
        return;
      }
      const dashResetDay = e.target.closest("[data-dash-reset-day]");
      if (dashResetDay) {
        resetDateOverride(dashResetDay.getAttribute("data-dash-reset-day"));
        return;
      }
      if (e.target.closest("#btn-die-save") && dashInlineEditTarget) {
        const { iso, shiftId } = dashInlineEditTarget;
        const job = document.getElementById("die-job").value;
        const start = document.getElementById("die-start").value;
        const end = document.getElementById("die-end").value;
        const scope = document.getElementById("die-scope").value;
        const dObj = parseIsoDate(iso);
        const ph = phaseForDate(dObj);
        const dayKey = (DAYS.find((x) => x.index === dObj.getDay()) || DAYS[0]).key;

        if (scope === "template") {
          const list = state.schedules[ph][dayKey] || [];
          if (shiftId) {
            const found = list.find((s) => s.id === shiftId);
            if (found) { found.job = job; found.start = start; found.end = end; }
            else list.push({ id: "sh_" + Date.now(), job, start, end, note: "" });
          } else {
            list.push({ id: "sh_" + Date.now(), job, start, end, note: "" });
          }
          state.schedules[ph][dayKey] = list;
          if (state.dateOverrides && state.dateOverrides[iso]) delete state.dateOverrides[iso];
        } else {
          const list = ensureDateOverrideList(iso);
          if (shiftId) {
            const found = list.find((s) => s.id === shiftId);
            if (found) { found.job = job; found.start = start; found.end = end; }
          } else {
            list.push({ id: "sh_" + Date.now(), job, start, end, note: "" });
          }
        }
        dashInlineEditTarget = null;
        markScheduleModified(`Horario actualizado (${formatShortDateEs(iso)})`);
        return;
      }

      // Logs actions
      const logF = e.target.closest("[data-log-filter]");
      if (logF) { state.logFilter = logF.getAttribute("data-log-filter"); saveState(); renderTrackerTab(); return; }

      const edLog = e.target.closest("[data-edit-log]");
      if (edLog) { openShiftModalForEdit(edLog.getAttribute("data-edit-log")); return; }

      const delLog = e.target.closest("[data-del-log]");
      if (delLog) {
        state.timeLogs = state.timeLogs.filter((l) => l.id !== delLog.getAttribute("data-del-log"));
        saveState(); renderAll(); showToast("Turno borrado");
        return;
      }

      const markPaid = e.target.closest("[data-mark-week-paid]");
      if (markPaid) {
        const [sIso, eIso] = markPaid.getAttribute("data-mark-week-paid").split("|");
        state.timeLogs.forEach((l) => { if (l.job === "kjus" && l.dateIso >= sIso && l.dateIso <= eIso) l.systemStatus = "paid"; });
        saveState(); renderAll(); showToast("Jueves marcado cobrado ✓");
        return;
      }

      // Photos
      const rmPend = e.target.closest("[data-remove-pending-photo]");
      if (rmPend) { pendingFormPhotos = pendingFormPhotos.filter((p) => p.id !== rmPend.getAttribute("data-remove-pending-photo")); renderPendingFormPhotos(); return; }
      const openPh = e.target.closest("[data-open-photo]");
      if (openPh) { openPhotoLightbox(openPh.getAttribute("data-open-photo")); return; }
      if (e.target.closest("#btn-lb-close") || e.target.id === "photo-lightbox") { document.getElementById("photo-lightbox").classList.add("hidden"); return; }
      if (e.target.closest("#btn-lb-delete") && activeLightboxPhotoId) {
        const pid = activeLightboxPhotoId;
        await deletePhotoRecord(pid);
        pendingFormPhotos = pendingFormPhotos.filter((p) => p.id !== pid);
        state.timeLogs.forEach((l) => { if (l.photoIds) l.photoIds = l.photoIds.filter((x) => x !== pid); });
        saveState();
        document.getElementById("photo-lightbox").classList.add("hidden");
        renderPendingFormPhotos();
        renderAll();
        return;
      }

      // Theme & Sync drawer
      if (e.target.closest("#btn-theme-toggle")) { cycleThemeMode(); return; }
      if (e.target.closest("#btn-toggle-iphone-sync") || e.target.closest("#btn-open-sync-rail")) {
        document.getElementById("iphone-sync-drawer").classList.toggle("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (e.target.closest("#btn-close-sync")) { document.getElementById("iphone-sync-drawer").classList.add("hidden"); return; }

      // KJUS & Quick stock
      if (e.target.closest("#btn-dash-quick-size")) {
        state.kjusMode = "stock"; switchTab("kjus", true); renderKjusTab();
        setTimeout(() => document.getElementById("quick-stock-search")?.focus(), 60);
        return;
      }
      const quickInspect = e.target.closest("[data-quick-inspect]");
      if (quickInspect) { state.quickProductId = quickInspect.getAttribute("data-quick-inspect"); state.kjusMode = "stock"; saveState(); switchTab("kjus", true); renderKjusTab(); return; }
      const kjMode = e.target.closest("[data-kjus-mode]");
      if (kjMode) { state.kjusMode = kjMode.getAttribute("data-kjus-mode"); saveState(); renderKjusTab(); return; }

      // Schedule calendar controls
      const phaseBtn = e.target.closest("[data-phase]");
      if (phaseBtn) {
        state.activePhase = phaseBtn.getAttribute("data-phase");
        state.calMonth = state.activePhase === "phase2" ? "jan-post" : "season";
        state.selectedDateIso = state.activePhase === "phase2" ? "2027-01-06" : "2026-12-29";
        state.weekOffset = state.activePhase === "phase2" ? 2 : 0;
        editingTarget = null; saveState(); renderSchedule();
        return;
      }
      const svBtn = e.target.closest("[data-sched-view]");
      if (svBtn) { state.schedView = svBtn.getAttribute("data-sched-view"); saveState(); renderSchedule(); return; }
      const cmBtn = e.target.closest("[data-cal-month]");
      if (cmBtn) { state.calMonth = cmBtn.getAttribute("data-cal-month"); saveState(); renderSchedule(); return; }
      const pickDate = e.target.closest("[data-pick-date]");
      if (pickDate) { state.selectedDateIso = pickDate.getAttribute("data-pick-date"); state.activePhase = phaseForDate(parseIsoDate(state.selectedDateIso)); saveState(); renderSchedule(); return; }

      if (e.target.closest("#btn-prev-week")) { state.weekOffset = Math.max(-2, state.weekOffset - 1); saveState(); renderSchedule(); return; }
      if (e.target.closest("#btn-next-week")) { state.weekOffset = Math.min(8, state.weekOffset + 1); saveState(); renderSchedule(); return; }
      if (e.target.closest("#btn-jump-w-p1")) { state.weekOffset = 0; state.activePhase = "phase1"; saveState(); renderSchedule(); return; }
      if (e.target.closest("#btn-jump-w-p2")) { state.weekOffset = 2; state.activePhase = "phase2"; saveState(); renderSchedule(); return; }

      const useOpt = e.target.closest("[data-use-option]");
      if (useOpt) {
        const opt = buildAllOptions().find((o) => o.id === useOpt.getAttribute("data-use-option"));
        if (opt) { state.schedules[opt.phase] = clone(opt.schedule); state.activePhase = opt.phase; state.schedView = "month"; markScheduleModified("Opción aplicada · Avisos actualizados"); }
        return;
      }

      const addDateShift = e.target.closest("[data-add-date-shift]");
      if (addDateShift) {
        const iso = addDateShift.getAttribute("data-add-date-shift");
        const dObj = parseIsoDate(iso);
        const ph = phaseForDate(dObj);
        const dk = (DAYS.find((x) => x.index === dObj.getDay()) || DAYS[0]).key;
        const list = ensureDateOverrideList(iso);
        const ns = { id: "sh_" + Date.now(), job: list.some((s) => s.job === "hyatt") ? "kjus" : "hyatt", start: list.length ? "15:15" : "06:30", end: list.length ? "19:15" : "15:00", note: "" };
        list.push(ns);
        editingTarget = { iso, phase: ph, dayKey: dk, shiftId: ns.id };
        markScheduleModified(`Turno agregado al ${formatShortDateEs(iso)}`);
        setTimeout(() => document.getElementById("shift-editor")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 40);
        return;
      }

      const editPill = e.target.closest("[data-edit-day]");
      if (editPill) {
        editingTarget = {
          iso: editPill.getAttribute("data-edit-iso") || null,
          phase: editPill.getAttribute("data-edit-phase") || state.activePhase,
          dayKey: editPill.getAttribute("data-edit-day"),
          shiftId: editPill.getAttribute("data-edit-id")
        };
        renderShiftEditor();
        setTimeout(() => document.getElementById("shift-editor")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 40);
        return;
      }
      const addDay = e.target.closest("[data-add-day]");
      if (addDay) {
        const ph = addDay.getAttribute("data-add-phase") || state.activePhase, dk = addDay.getAttribute("data-add-day");
        const list = state.schedules[ph][dk] || [];
        const ns = { id: "sh_" + Date.now(), job: list.some((s) => s.job === "hyatt") ? "kjus" : "hyatt", start: list.length ? "15:15" : "06:30", end: list.length ? "19:15" : "15:00", note: "" };
        list.push(ns); state.schedules[ph][dk] = list; editingTarget = { iso: null, phase: ph, dayKey: dk, shiftId: ns.id };
        markScheduleModified("Turno agregado");
        return;
      }
      if (e.target.closest("#btn-close-editor")) { editingTarget = null; renderShiftEditor(); return; }
      if (e.target.closest("#btn-save-shift") && editingTarget) {
        const ph = editingTarget.phase || state.activePhase;
        const scopeEl = document.getElementById("ed-scope");
        const useDateScope = editingTarget.iso && (!scopeEl || scopeEl.value === "date");
        const newJob = document.getElementById("ed-job").value;
        const newStart = document.getElementById("ed-start").value;
        const newEnd = document.getElementById("ed-end").value;
        const newNote = document.getElementById("ed-note")?.value || "";

        if (useDateScope) {
          const list = ensureDateOverrideList(editingTarget.iso);
          const s = list.find((x) => x.id === editingTarget.shiftId);
          if (s) { s.job = newJob; s.start = newStart; s.end = newEnd; s.note = newNote; }
        } else {
          const s = (state.schedules[ph][editingTarget.dayKey] || []).find((x) => x.id === editingTarget.shiftId);
          if (s) { s.job = newJob; s.start = newStart; s.end = newEnd; s.note = newNote; }
          if (editingTarget.iso && state.dateOverrides && state.dateOverrides[editingTarget.iso]) {
            delete state.dateOverrides[editingTarget.iso];
          }
        }
        editingTarget = null;
        markScheduleModified("Horario modificado · Avisos actualizados");
        return;
      }
      if (e.target.closest("#btn-delete-shift") && editingTarget) {
        const ph = editingTarget.phase || state.activePhase;
        const scopeEl = document.getElementById("ed-scope");
        const useDateScope = editingTarget.iso && (!scopeEl || scopeEl.value === "date");
        if (useDateScope) {
          const list = ensureDateOverrideList(editingTarget.iso);
          state.dateOverrides[editingTarget.iso] = list.filter((x) => x.id !== editingTarget.shiftId);
        } else {
          state.schedules[ph][editingTarget.dayKey] = (state.schedules[ph][editingTarget.dayKey] || []).filter((x) => x.id !== editingTarget.shiftId);
        }
        editingTarget = null;
        markScheduleModified("Turno eliminado · Avisos actualizados");
        return;
      }

      // Catalog & Sales
      const catChip = e.target.closest("[data-cat]");
      if (catChip) { state.catalogCategory = catChip.getAttribute("data-cat"); saveState(); renderCatalogSubview(); return; }
      const presetBtn = e.target.closest("[data-cmp-preset]");
      if (presetBtn) {
        const pr = (DATA.comparePresets || []).find((x) => x.id === presetBtn.getAttribute("data-cmp-preset"));
        if (pr) { state.compareIds = pr.ids.slice(); saveState(); renderCatalogSubview(); }
        return;
      }
      if (e.target.closest("#btn-open-custom-compare")) { if (state.compareIds.length < 2) state.compareIds = ["m-formula-pant", "m-hexair-bib"]; saveState(); renderCatalogSubview(); return; }
      const cmpBtn = e.target.closest("[data-toggle-compare]");
      if (cmpBtn) {
        const id = cmpBtn.getAttribute("data-toggle-compare");
        if (state.compareIds.includes(id)) state.compareIds = state.compareIds.filter((x) => x !== id);
        else { if (state.compareIds.length >= 5) state.compareIds.shift(); state.compareIds.push(id); }
        saveState(); renderCatalogSubview();
        return;
      }
      if (e.target.closest("#btn-clear-compare")) { state.compareIds = []; saveState(); renderCatalogSubview(); return; }

      const cp = e.target.closest("[data-copy-text]");
      if (cp) { copyText(cp.getAttribute("data-copy-text")); return; }
      const spk = e.target.closest("[data-speak-en]");
      if (spk) { speakEnglish(spk.getAttribute("data-speak-en")); return; }

      const qv = e.target.closest("[data-queue-vail]");
      if (qv) { state.quickProductId = qv.getAttribute("data-queue-vail"); state.kjusMode = "stock"; switchTab("kjus", true); renderKjusTab(); document.getElementById("vq-prod").value = state.quickProductId; return; }
      const szPill = e.target.closest("[data-sz-prod]");
      if (szPill) {
        const pid = szPill.getAttribute("data-sz-prod"), sz = szPill.getAttribute("data-sz-val");
        const cur = szPill.getAttribute("data-st") || "bc";
        const next = cur === "bc" ? "vail" : cur === "vail" ? "out" : "bc";
        state.sizeStatusMap[pid] = state.sizeStatusMap[pid] || {};
        state.sizeStatusMap[pid][sz] = next;
        if (next === "vail") {
          const p = allProducts().find((x) => x.id === pid);
          if (p && !state.vailQueue.some((q) => q.prodId === pid && q.size === sz)) {
            state.vailQueue.unshift({ id: "vq_" + Date.now(), prodId: pid, prodName: p.name, sku: p.sku || "", size: sz, color: "Ver web", guest: "", status: "pending" });
          }
          showToast(`Talle ${sz} marcado para pedir a Vail`);
        }
        saveState(); renderWorkFocusPanel(); renderStockSubview();
        return;
      }
      const cycVq = e.target.closest("[data-cycle-vq]");
      if (cycVq) { const it = state.vailQueue.find((x) => x.id === cycVq.getAttribute("data-cycle-vq")); if (it) { it.status = it.status === "ordered" ? "pending" : "ordered"; saveState(); renderStockSubview(); } return; }
      const delVq = e.target.closest("[data-del-vq]");
      if (delVq) { state.vailQueue = state.vailQueue.filter((x) => x.id !== delVq.getAttribute("data-del-vq")); saveState(); renderStockSubview(); return; }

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
        if (state.practiceAnswered[ch.id] === undefined && ch.options[oIdx]?.correct) state.practiceScore += 1;
        state.practiceAnswered[ch.id] = oIdx;
        saveState(); renderPracticeSimulator();
        return;
      }
      if (e.target.closest("#btn-next-practice")) { state.practiceIndex = (state.practiceIndex + 1) % (filteredChallenges().length || 1); saveState(); renderPracticeSimulator(); return; }
      if (e.target.closest("#btn-prev-practice")) { const l = filteredChallenges().length || 1; state.practiceIndex = (state.practiceIndex - 1 + l) % l; saveState(); renderPracticeSimulator(); return; }
      if (e.target.closest("#btn-reset-practice")) { state.practiceIndex = 0; state.practiceScore = 0; state.practiceAnswered = {}; saveState(); renderPracticeSimulator(); return; }
      const stg = e.target.closest("[data-stage]");
      if (stg) { state.salesStage = stg.getAttribute("data-stage"); saveState(); renderSalesTab(); }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "focus-kjus-input") {
        state.focusKjusQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderWorkFocusPanel();
        const inp = document.getElementById("focus-kjus-input");
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.matches("[data-adjust-live-in]")) { adjustLiveCheckInTime(e.target.value); return; }
      const slotSel = e.target.closest("[data-cmp-slot]");
      if (slotSel && slotSel.value) { state.compareIds[Number(slotSel.getAttribute("data-cmp-slot"))] = slotSel.value; saveState(); renderCatalogSubview(); return; }
      if (e.target.id === "cmp-add-slot" && e.target.value) { state.compareIds.push(e.target.value); saveState(); renderCatalogSubview(); }
    });

    // Dashboard controls
    document.getElementById("btn-dash-prev-wk").addEventListener("click", () => { state.dashWeekOffset -= 1; saveState(); renderDashboard(); });
    document.getElementById("btn-dash-next-wk").addEventListener("click", () => { state.dashWeekOffset += 1; saveState(); renderDashboard(); });
    document.getElementById("btn-dash-today-wk").addEventListener("click", () => { state.dashWeekOffset = 0; state.dashSelectedIso = getMountainNow().isoToday; saveState(); renderDashboard(); });
    document.getElementById("btn-dash-go-jan6").addEventListener("click", () => {
      const mtNow = getMountainNow();
      const tObj = parseIsoDate(mtNow.isoToday);
      const curSun = new Date(tObj.getFullYear(), tObj.getMonth(), tObj.getDate() - tObj.getDay());
      const jan6Sun = new Date(2027, 0, 3);
      state.dashWeekOffset = Math.round((jan6Sun.getTime() - curSun.getTime()) / (7 * 86400000));
      state.dashSelectedIso = "2027-01-06";
      saveState();
      renderDashboard();
      showToast("Mostrando semana desde el 6 de enero (sin Moose)");
    });
    document.getElementById("btn-dash-payroll-export").addEventListener("click", () => copyText(buildFormalPayrollReport("kjus"), "Horas KJUS copiadas en inglés"));
    document.getElementById("btn-dash-dl-ics").addEventListener("click", generateIcsFullSeason);

    // Shift modal
    document.getElementById("bf-job").addEventListener("change", (e) => {
      const j = e.target.value;
      if (!editingLogId) {
        document.getElementById("bf-in").value = j === "hyatt" ? "06:30" : j === "moose" ? "16:00" : "09:45";
        document.getElementById("bf-out").value = j === "hyatt" ? "15:00" : j === "moose" ? "21:30" : "19:00";
      }
      computeBackfillPreview();
    });
    ["bf-in", "bf-out", "bf-break-mins", "bf-direct-hours", "bf-tips-rec"].forEach((id) => document.getElementById(id).addEventListener("input", computeBackfillPreview));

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
      showToast(`${files.length} foto(s) adjuntada(s)`);
    });
    document.getElementById("btn-save-timelog").addEventListener("click", () => saveShiftFromModal(false));
    document.getElementById("btn-save-and-prevday").addEventListener("click", () => saveShiftFromModal(true));

    // Task modal
    document.getElementById("btn-save-task-with-alarm").addEventListener("click", () => saveTaskFromModal(true));
    document.getElementById("btn-save-task-only").addEventListener("click", () => saveTaskFromModal(false));

    // Payday & Exports
    document.getElementById("pay-cycle-mode").addEventListener("change", (e) => { state.payCycleMode = e.target.value; saveState(); renderAll(); });
    document.getElementById("tax-est-pct").addEventListener("change", (e) => { state.taxEstPct = Number(e.target.value) || 0; saveState(); renderTrackerTab(); });
    document.getElementById("btn-copy-kjus-payroll").addEventListener("click", () => copyText(buildFormalPayrollReport("kjus"), "Planilla KJUS copiada en inglés"));
    document.getElementById("btn-copy-hyatt-payroll").addEventListener("click", () => copyText(buildFormalPayrollReport("hyatt"), "Planilla Hyatt copiada en inglés"));

    document.getElementById("btn-download-ics").addEventListener("click", generateIcsFullSeason);
    document.getElementById("btn-dl-ics-2").addEventListener("click", generateIcsFullSeason);
    document.getElementById("btn-purge-legacy-ics")?.addEventListener("click", purgeLegacy75DayIcs);
    document.getElementById("ics-range-days")?.addEventListener("change", (e) => {
      state.icsRangeDays = Number(e.target.value) || 7;
      saveState();
    });
    document.getElementById("btn-enable-web-notif")?.addEventListener("click", requestWebNotifications);
    document.getElementById("chk-auto-ios-stopwatch")?.addEventListener("change", (e) => {
      state.autoIosStopwatch = e.target.checked;
      saveState();
      showToast(state.autoIosStopwatch ? "Se abrirá el Cronómetro de iOS al hacer Check-In" : "Apertura automática desactivada");
    });
    [["chk-ics-1d", "icsAlert1d"], ["chk-ics-pre", "icsAlertPre"], ["chk-ics-checkin", "icsAlertCheckin"], ["chk-ics-checkout", "icsAlertCheckout"]].forEach(([id, key]) => {
      document.getElementById(id)?.addEventListener("change", (e) => {
        state[key] = e.target.checked;
        if (key === "icsAlert1d") state.alertOneDayBefore = e.target.checked;
        saveState();
        renderSchedule();
      });
    });
    document.getElementById("btn-copy-sync-url").addEventListener("click", () => copyText(buildShareSyncUrl(), "Link copiado para tu iPhone"));
    document.getElementById("btn-cloud-push").addEventListener("click", cloudPushGist);
    document.getElementById("btn-cloud-pull").addEventListener("click", cloudPullGist);
    document.getElementById("btn-export-json").addEventListener("click", exportFullJsonBackup);
    document.getElementById("btn-export-json-mobile").addEventListener("click", exportFullJsonBackup);
    document.getElementById("input-import-json").addEventListener("change", (e) => importFullJsonBackup(e.target.files?.[0]));
    document.getElementById("input-import-json-mobile").addEventListener("change", (e) => importFullJsonBackup(e.target.files?.[0]));

    document.getElementById("chk-day-before").addEventListener("change", (e) => {
      state.alertOneDayBefore = e.target.checked;
      state.icsAlert1d = e.target.checked;
      saveState();
      syncNotificationUi();
    });
    document.getElementById("chk-hyatt-break").addEventListener("change", (e) => { state.deductHyattBreak = e.target.checked; saveState(); renderSchedule(); });
    [["rate-hyatt", "hyatt"], ["tips-hyatt", "hyattTipsPerShift"], ["rate-kjus", "kjus"], ["rate-moose", "moose"], ["tips-moose", "mooseTipsPerShift"]].forEach(([id, key]) => {
      document.getElementById(id).addEventListener("input", (e) => { state.rates[key] = Number(e.target.value) || 0; saveState(); renderAll(); });
    });
    document.getElementById("alarm-lead").addEventListener("change", (e) => { state.alarmLeadMin = Number(e.target.value) || 45; saveState(); });
    document.getElementById("btn-quick-share").addEventListener("click", () => {
      const sched = state.schedules[state.activePhase];
      copyText(DAYS.map((d) => `${d.short}: ${(sched[d.key] || []).map((s) => `${s.start}-${s.end} ${JOBS[s.job].short}`).join(" + ") || "Libre"}`).join("\n"), "Semana copiada");
    });

    document.getElementById("tg-token").addEventListener("change", (e) => { state.telegram.token = e.target.value.trim(); saveState(); });
    document.getElementById("tg-chat").addEventListener("change", (e) => { state.telegram.chatId = e.target.value.trim(); saveState(); });
    document.getElementById("btn-send-telegram").addEventListener("click", async () => {
      const mt = getMountainNow();
      const tmrDay = DAYS.find((d) => d.index === (mt.dayIdx + 1) % 7);
      const msg = `Mañana (${tmrDay.name}):\n${(state.schedules[state.activePhase][tmrDay.key] || []).map((s) => `• ${s.start}–${s.end}: ${JOBS[s.job].label}`).join("\n") || "• Libre"}`;
      if (!state.telegram.token || !state.telegram.chatId) { copyText(msg, "Recordatorio copiado"); return; }
      try {
        const r = await fetch(`https://api.telegram.org/bot${state.telegram.token}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: state.telegram.chatId, text: msg }) });
        showToast(r.ok ? "Enviado a Telegram" : "Revisá Token");
      } catch (_) { copyText(msg); }
    });

    document.getElementById("btn-toggle-new-prod").addEventListener("click", () => document.getElementById("new-prod-drawer").classList.toggle("hidden"));
    document.getElementById("btn-cancel-new-prod").addEventListener("click", () => document.getElementById("new-prod-drawer").classList.add("hidden"));
    document.getElementById("btn-save-new-prod").addEventListener("click", () => {
      const name = document.getElementById("np-name").value.trim();
      if (!name) return;
      state.customProducts.unshift({
        id: "custom-" + Date.now(), sku: document.getElementById("np-sku").value.trim() || "BC",
        image: document.getElementById("np-img").value.trim() || "./icon.svg", name,
        category: document.getElementById("np-cat").value, spotlight5: false,
        priceUsd: Number(document.getElementById("np-price").value) || 0, warmth: Number(document.getElementById("np-warmth").value) || 3,
        warmthLabel: "BC", waterproof: "20K/20K", defaultSizes: ["48", "50", "52", "54", "56"],
        defaultColors: ["BC"], insulation: document.getElementById("np-ins").value.trim() || "4-Way Stretch",
        keyDiffEs: document.getElementById("np-diff").value.trim() || "BC", pitchEn: document.getElementById("np-pitch").value.trim() || "Swiss 4-way stretch."
      });
      saveState(); document.getElementById("new-prod-drawer").classList.add("hidden"); renderKjusTab();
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
      if (p) document.getElementById("btn-open-selected-kjus").href = kjusUrlFor(p);
    });
    document.getElementById("btn-add-vail-queue").addEventListener("click", () => {
      const p = allProducts().find((x) => x.id === document.getElementById("vq-prod").value) || allProducts()[0];
      state.vailQueue.unshift({ id: "vq_" + Date.now(), prodId: p.id, prodName: p.name, sku: p.sku || "", size: document.getElementById("vq-size").value, color: document.getElementById("vq-color").value.trim() || "Ver web", guest: document.getElementById("vq-guest").value.trim(), status: "pending" });
      saveState(); renderStockSubview(); showToast("Sumado a pedidos Vail");
    });
    document.getElementById("btn-copy-vail-batch").addEventListener("click", () => copyText(buildVailBatchMessage(), "Pedido copiado en inglés"));
    ["gm-gender", "gm-climate", "gm-golf"].forEach((id) => document.getElementById(id).addEventListener("change", renderGuestMatcher));
  }

  function renderAll() {
    applyTheme();
    syncNotificationUi();
    syncLiveActivityModalUi();
    switchTab(state.activeTab || "dashboard", false);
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
      .then((d) => { if (d && d.items) { LIVE_STOCK = d; renderWorkFocusPanel(); renderKjusTab(); } })
      .catch(() => {});
  }

  if (typeof window.matchMedia === "function") {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) {
      mq.addEventListener("change", () => { if (state.themeMode === "auto") applyTheme(); });
    }
  }

  bindEvents();
  loadAllPhotosToCache().then(() => renderAll());
  setInterval(tickLivePunchDigits, 1000);
  setInterval(updateClockBanner, 20000);

  // Auto-update Service Worker so installed iPhone Home Screen PWA immediately refreshes to v5!
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").then((reg) => reg.update()).catch(() => {});
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  }
})();
