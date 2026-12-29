(function () {
  "use strict";

  const STORAGE_KEY = "bc_alpine_hub_v3";
  const LEGACY_KEY = "bc_obhivion_hub_v2";
  const DATA = window.BC_HUB_DATA;
  let LIVE_STOCK = { updatedAt: null, items: {} };

  const DAYS = [
    { key: "sun", index: 0, name: "Domingo", short: "Dom", hyattOff: true },
    { key: "mon", index: 1, name: "Lunes", short: "Lun", hyattOff: true },
    { key: "tue", index: 2, name: "Martes", short: "Mar", hyattOff: false },
    { key: "wed", index: 3, name: "Miércoles", short: "Mié", hyattOff: false },
    { key: "thu", index: 4, name: "Jueves", short: "Jue", hyattOff: false },
    { key: "fri", index: 5, name: "Viernes", short: "Vie", hyattOff: false },
    { key: "sat", index: 6, name: "Sábado", short: "Sáb", hyattOff: false }
  ];

  const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const MONTHS_FULL_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  const JOBS = {
    hyatt: { id: "hyatt", label: "Park Hyatt · IRD", short: "Park Hyatt", cls: "job-hyatt", location: "Park Hyatt Beaver Creek · In-Room Dining" },
    kjus:  { id: "kjus",  label: "KJUS · Boutique",  short: "KJUS",       cls: "job-kjus",  location: "KJUS Beaver Creek · 46 Avondale Ln #115" },
    moose: { id: "moose", label: "Blue Moose Pizza", short: "Blue Moose", cls: "job-moose", location: "Blue Moose Pizza · Beaver Creek Village" },
    julia: { id: "julia", label: "Julia / Libre",    short: "Julia / Off",cls: "job-julia", location: "Tiempo libre / con Julia" }
  };

  const CAT_LABELS = {
    "men-ski": "Hombre Ski",
    "women-ski": "Mujer Ski",
    "midlayers-pants": "Pantalón / Capa Media",
    "golf": "Golf & Crossover"
  };

  const EU_TO_US_HINT = {
    "46": "XS/30\"",
    "48": "S/32\"",
    "50": "M/34\"",
    "52": "L/36\" Reg",
    "52S": "36\" Short",
    "52L": "36\" Long",
    "54": "XL/38\"",
    "56": "XXL/40\"",
    "58": "3XL/42\"",
    "34": "US 2-4",
    "36": "US 4-6",
    "38": "US 8",
    "40": "US 10",
    "42": "US 12",
    "44": "US 14"
  };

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
        desc: "Para semanas pico en las que querés facturar al máximo a $26/h en KJUS y igual terminar todos los días antes de las 19:30.",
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
        title: "Opción 6 (Desde 6 Ene · Semana Liviana / Esquiar más) · Hyatt + 1 tarde KJUS",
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
      activeTab: "schedule",
      activePhase: "phase1",
      schedView: "month", // month | weekgrid | options
      calMonth: "season", // season | jan-post | feb
      selectedDateIso: "2026-12-28",
      weekOffset: 0, // weeks from Sun Dec 27, 2026 (0 = Dec 27, 1 = Jan 3, 2 = Jan 10...)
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
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      const merged = {
        ...base,
        ...saved,
        ...(fromHash || {}),
        rates: { ...base.rates, ...(saved.rates || {}), ...((fromHash && fromHash.rates) || {}) },
        schedules: { ...base.schedules, ...(saved.schedules || {}), ...((fromHash && fromHash.schedules) || {}) },
        sizeStatusMap: { ...base.sizeStatusMap, ...(saved.sizeStatusMap || {}), ...((fromHash && fromHash.sizeStatusMap) || {}) },
        telegram: { ...base.telegram, ...(saved.telegram || {}) },
        gist: { ...base.gist, ...(saved.gist || {}) }
      };
      // Normalize legacy view IDs
      if (!["schedule", "catalog", "stock", "sales"].includes(merged.activeTab)) {
        merged.activeTab = "schedule";
      }
      if (merged.schedView === "calendar") merged.schedView = "month";
      if (merged.schedView === "week") merged.schedView = "weekgrid";
      if (!["month", "weekgrid", "options"].includes(merged.schedView)) merged.schedView = "month";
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
  let editingTarget = null; // { phase, dayKey, shiftId }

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
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  function formatHours(h) {
    return (Math.round(h * 100) / 100).toString().replace(/\.0+$/, "") + "h";
  }

  function toIsoDate(d) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function parseIsoDate(iso) {
    const [y, m, d] = (iso || "2026-12-28").split("-").map(Number);
    return new Date(y || 2026, (m || 12) - 1, d || 28);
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

  function allProducts() {
    return [...DATA.products, ...(state.customProducts || [])];
  }

  // ==================== CLOCK & NEXT SHIFT ====================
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
    const isoToday = `${map.year}-${map.month}-${map.day}`;
    return { dayIdx, hour, minute, totalMin: hour * 60 + minute, isoToday };
  }

  function updateClockBanner() {
    const mt = getMountainNow();
    const dayObj = DAYS.find((d) => d.index === mt.dayIdx) || DAYS[0];
    const clockEl = document.getElementById("mt-clock");
    if (clockEl) {
      clockEl.textContent = `Beaver Creek · ${dayObj.short} ${String(mt.hour).padStart(2, "0")}:${String(mt.minute).padStart(2, "0")}`;
    }

    const todayDate = parseIsoDate(mt.isoToday);
    let banner = "Sin turnos próximos cargados";

    for (let offset = 0; offset < 7; offset++) {
      const checkDate = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + offset);
      const info = shiftsForDate(checkDate);
      const workShifts = info.shifts.filter((s) => s.job !== "julia");

      for (const s of workShifts) {
        const sMin = parseMinutes(s.start);
        const eMin = parseMinutes(s.end);
        if (offset === 0 && mt.totalMin >= sMin && mt.totalMin < eMin) {
          const rem = eMin - mt.totalMin;
          banner = `En turno: ${JOBS[s.job].short} (salís en ${Math.floor(rem / 60)}h ${rem % 60}m · ${s.end})`;
          offset = 99;
          break;
        }
        if (offset > 0 || sMin > mt.totalMin) {
          const diff = offset * 1440 + sMin - mt.totalMin;
          const when = offset === 0 ? "Hoy" : offset === 1 ? "Mañana" : info.dayObj.short;
          banner = `Próximo: ${JOBS[s.job].short} · ${when} ${s.start} (en ${Math.floor(diff / 60)}h ${diff % 60}m)`;
          offset = 99;
          break;
        }
      }
    }
    const bannerEl = document.getElementById("next-shift-banner");
    if (bannerEl) bannerEl.textContent = banner;
  }

  // ==================== TABS ====================
  function switchTab(tabId) {
    state.activeTab = tabId;
    saveState();
    ["schedule", "catalog", "stock", "sales"].forEach((id) => {
      document.getElementById("view-" + id)?.classList.toggle("hidden", id !== tabId);
    });
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      if (btn.getAttribute("data-nav") === tabId) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
  }

  // ==================== TAB 1: DETAILED VISUAL CALENDAR & PAYCHECK ====================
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
      hours,
      counts,
      workHours,
      hyattTotal,
      kjusPay,
      mooseTotal,
      weeklyTotal,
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
        <div class="ledger-label">${state.activePhase === "phase1" ? "HORAS/SEM (HASTA 5 ENE)" : "HORAS/SEM (DESDE 6 ENE)"}</div>
        <div class="ledger-val">${formatHours(stats.workHours)}</div>
        <div class="ledger-sub">Hyatt ${formatHours(stats.hours.hyatt)} · KJUS ${formatHours(stats.hours.kjus)}${stats.hours.moose ? ` · Moose ${formatHours(stats.hours.moose)}` : ""}</div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">INGRESO SEMANAL EST.</div>
        <div class="ledger-val">${formatUsd(stats.weeklyTotal)}</div>
        <div class="ledger-sub">Quincena (2 sem): <strong>${formatUsd(stats.biweeklyTotal)}</strong></div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">MES (4 SEMANAS EST.)</div>
        <div class="ledger-val">${formatUsd(stats.weeklyTotal * 4)}</div>
        <div class="ledger-sub">Hyatt ${formatUsd(stats.hyattTotal)}/sem · KJUS ${formatUsd(stats.kjusPay)}/sem</div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">${state.activePhase === "phase1" ? "BLUE MOOSE (HASTA 5/1)" : "RITMO DESDE 6 ENERO"}</div>
        <div class="ledger-val">${state.activePhase === "phase1" ? `${stats.counts.moose} turnos (${formatUsd(stats.mooseTotal)})` : `${stats.counts.julia || 2} tardes libres`}</div>
        <div class="ledger-sub">${state.activePhase === "phase1" ? "Último turno Moose: Mar 5 Ene" : "Cero Moose · salís máx 19:15"}</div>
      </div>
    `;

    renderMonthCalendar();
    renderWeekTimeGrid();
    renderAllOptionsCards();
    renderQuickEditList();
    renderShiftEditor();

    // Sync inputs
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
      `Comparativa clara: Hasta el 5 de enero hacés ~${formatUsd(p1.weeklyTotal)}/sem (${formatHours(p1.workHours)}). Desde el 6 de enero (dejando Blue Moose y sumando tardes en KJUS a $26/h) hacés ~${formatUsd(p2.weeklyTotal)}/sem (${formatHours(p2.workHours)}) durmiendo mejor antes de entrar 06:30 al Hyatt.`;

    updateClockBanner();
  }

  function renderMonthCalendar() {
    const mt = getMountainNow();
    let start = new Date(2026, 11, 27); // Sun Dec 27, 2026
    let numDays = 35; // 5 weeks

    if (state.calMonth === "jan-post") {
      start = new Date(2027, 0, 3); // Sun Jan 3 -> Sat Feb 6 (5 weeks spotlighting Jan 6+)
      numDays = 35;
    } else if (state.calMonth === "feb") {
      start = new Date(2027, 0, 31); // Sun Jan 31 -> Sat Feb 27 (4 weeks)
      numDays = 28;
    }

    let periodHours = 0;
    let periodUsd = 0;
    const heads = DAYS.map((d) =>
      `<div class="month-head-cell"><span>${d.short.toUpperCase()}</span><span>${d.hyattOff ? "OFF HYATT" : "HYATT"}</span></div>`
    ).join("");

    const cells = [];
    for (let i = 0; i < numDays; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = toIsoDate(cur);
      const info = shiftsForDate(cur);

      const isDimmed = state.calMonth === "jan-post" && info.phase === "phase1";
      if (!isDimmed) {
        periodHours += info.hours;
        periodUsd += info.usd;
      }

      const isToday = iso === mt.isoToday;
      const isSelected = iso === state.selectedDateIso;
      const isJan5 = iso === "2027-01-05";
      const isJan6 = iso === "2027-01-06";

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
      else if (isJan5) badge = `<span class="tag tag-accent" style="padding:1px 6px;font-size:0.625rem;">FIN MOOSE</span>`;
      else if (isJan6) badge = `<span class="tag tag-green" style="padding:1px 6px;font-size:0.625rem;">DESDE 6/1</span>`;

      cells.push(`
        <button type="button" class="month-day-cell ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""} ${isJan5 || isJan6 ? "is-milestone" : ""} ${isDimmed ? "is-dimmed" : ""}" data-pick-date="${iso}">
          <div class="mday-top">
            <span class="mday-num">${cur.getDate()} ${MONTHS_ES[cur.getMonth()]} ${badge}</span>
            <span class="mday-earn">${formatHours(info.hours)} · ${formatUsd(info.usd)}</span>
          </div>
          ${blocksHtml || `<span style="font-size:0.75rem;color:var(--muted);margin-top:6px;">Día libre</span>`}
        </button>
      `);
    }

    const labelRange = state.calMonth === "jan-post"
      ? "Desde 6 Ene (32 días sin Moose)"
      : state.calMonth === "feb"
      ? "Febrero 2027 (28 días)"
      : "27 Dic – 30 Ene (35 días)";

    document.getElementById("month-totals-pill").textContent =
      `${labelRange}: ${formatHours(periodHours)} · ~${formatUsd(periodUsd)} est.`;

    document.getElementById("month-calendar-box").innerHTML =
      `<div class="month-cal-grid">${heads}${cells.join("")}</div>`;

    renderMonthDayInspector();
  }

  function renderMonthDayInspector() {
    const selDate = parseIsoDate(state.selectedDateIso);
    const info = shiftsForDate(selDate);
    const nextDate = new Date(selDate.getFullYear(), selDate.getMonth(), selDate.getDate() + 1);
    const nextInfo = shiftsForDate(nextDate);

    // Compute rest gap before next morning's first work shift
    const lastWork = info.shifts.filter((s) => s.job !== "julia").slice(-1)[0];
    const nextFirstWork = nextInfo.shifts.filter((s) => s.job !== "julia")[0];
    let restText = "Mañana sin madrugón temprano";
    if (lastWork && nextFirstWork) {
      const gapMins = (1440 - parseMinutes(lastWork.end)) + parseMinutes(nextFirstWork.start);
      restText = `Ventana de descanso hasta mañana (${nextFirstWork.start} ${JOBS[nextFirstWork.job].short}): ${formatHours(gapMins / 60)}`;
    }

    const phaseLabel = info.phase === "phase1" ? "Etapa Hasta 5 Ene (con Moose)" : "Etapa Desde 6 Ene (Solo Hyatt + KJUS)";
    const cards = info.shifts.length
      ? info.shifts.map((s) => {
          const j = JOBS[s.job] || JOBS.kjus;
          const h = shiftDurationHours(s);
          const pay = shiftUsd(s);
          return `
            <div class="inspector-shift-card ${j.cls}">
              <div class="mono" style="font-size:0.75rem;font-weight:600;">${s.start} – ${s.end} (${formatHours(h)})</div>
              <strong>${escapeHtml(j.label)}</strong>
              <div style="font-size:0.75rem;opacity:0.9;">${pay ? `Est. ${formatUsd(pay)}` : "Tiempo personal"} ${s.note ? `· ${escapeHtml(s.note)}` : ""}</div>
              <div style="display:flex;gap:8px;margin-top:4px;font-size:0.71875rem;">
                <button type="button" class="mono" style="border:0;background:transparent;color:inherit;text-decoration:underline;padding:0;cursor:pointer;" data-edit-phase="${info.phase}" data-edit-day="${info.dayObj.key}" data-edit-id="${s.id}">Editar</button>
                ${s.job !== "julia" ? `<a class="mono" style="color:inherit;text-decoration:underline;" href="${buildGoogleCalUrl(selDate, s)}" target="_blank" rel="noopener">+ Google Cal</a>` : ""}
              </div>
            </div>
          `;
        }).join("")
      : `<span style="font-size:0.84375rem;color:var(--muted);">Día completamente libre.</span>`;

    document.getElementById("month-day-inspector").innerHTML = `
      <div>
        <div class="mono" style="font-size:0.71875rem;color:var(--muted);">${phaseLabel.toUpperCase()}</div>
        <div style="font-size:1.125rem;font-weight:700;letter-spacing:-0.02em;margin-top:2px;">
          ${info.dayObj.name} ${selDate.getDate()} de ${MONTHS_FULL_ES[selDate.getMonth()]}
        </div>
        <div class="mono" style="font-size:0.8125rem;color:var(--accent);margin-top:3px;">
          Total día: <strong>${formatHours(info.hours)}</strong> · <strong>${formatUsd(info.usd)}</strong>
        </div>
        <div style="font-size:0.75rem;color:var(--muted);margin-top:3px;">${escapeHtml(restText)}</div>
      </div>
      <div class="inspector-timeline">${cards}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-sm" data-add-phase="${info.phase}" data-add-day="${info.dayObj.key}">+ Sumar turno este ${info.dayObj.short}</button>
        <button type="button" class="btn btn-sm" data-open-week-for="${toIsoDate(selDate)}">Ver esta semana por hora &rarr;</button>
      </div>
    `;
  }

  function renderWeekTimeGrid() {
    const mt = getMountainNow();
    const baseSunday = new Date(2026, 11, 27);
    const weekStart = new Date(baseSunday.getFullYear(), baseSunday.getMonth(), baseSunday.getDate() + state.weekOffset * 7);
    const weekEnd = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6);

    const START_HOUR = 6;  // 06:00
    const END_HOUR = 23;   // 23:00 (17 rows * 44px = 748px)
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
            <span>${info.dayObj.short} ${cur.getDate()} ${MONTHS_ES[cur.getMonth()]}</span>
            <button type="button" class="mono" style="border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);border-radius:999px;width:22px;height:22px;cursor:pointer;font-size:0.75rem;line-height:1;" title="Sumar turno" data-add-phase="${info.phase}" data-add-day="${info.dayObj.key}">+</button>
          </div>
          <div class="wtg-daymeta">
            <span>${formatHours(info.hours)} · ${formatUsd(info.usd)}</span>
            ${isToday ? `<span class="today-pill">HOY</span>` : isJan6 ? `<span class="tag tag-green" style="padding:0 5px;font-size:0.625rem;">FASE 2</span>` : `<span>${info.phase === "phase1" ? "F1" : "F2"}</span>`}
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
          <button type="button" class="wtg-event ${j.cls}" style="top:${topPx}px;height:${heightPx}px;" data-edit-phase="${info.phase}" data-edit-day="${info.dayObj.key}" data-edit-id="${s.id}" title="Tocá para editar o borrar (${escapeAttr(s.note || j.label)})">
            <span class="wtg-ev-time">${s.start}–${s.end}</span>
            <span class="wtg-ev-title">${escapeHtml(j.short)}</span>
            ${heightPx >= 64 ? `<span class="wtg-ev-sub">${formatHours(h)}${pay ? ` · ${formatUsd(pay)}` : ""}</span>` : ""}
          </button>
        `;
      }).join("");

      dayCols.push(`<div class="week-tg-daycol ${isToday ? "is-today" : ""}">${eventsHtml}</div>`);
    }

    const hourLabels = [];
    for (let h = START_HOUR; h < END_HOUR; h++) {
      hourLabels.push(`<div class="wtg-hour-label">${String(h).padStart(2, "0")}:00</div>`);
    }

    const tagNote = weekEnd <= new Date(2027, 0, 5, 23, 59)
      ? "Con Blue Moose"
      : weekStart >= new Date(2027, 0, 6)
      ? "Desde 6 Ene · Solo Hyatt + KJUS"
      : "Semana de transición (5 Ene Fin Moose -> 6 Ene Nueva Rutina)";

    document.getElementById("weekgrid-title").textContent =
      `${weekStart.getDate()} ${MONTHS_ES[weekStart.getMonth()]} – ${weekEnd.getDate()} ${MONTHS_ES[weekEnd.getMonth()]} · ${tagNote}`;
    document.getElementById("weekgrid-summary").textContent =
      `Total semana: ${formatHours(wkHours)} · ~${formatUsd(wkUsd)}`;

    document.getElementById("week-timegrid-box").innerHTML = `
      <div class="week-tg-grid">
        <div class="week-tg-corner mono" style="font-size:0.6875rem;color:var(--muted);text-align:right;">HORA</div>
        ${colHeads.join("")}
        <div class="week-tg-hours-axis">${hourLabels.join("")}</div>
        ${dayCols.join("")}
      </div>
    `;
  }

  function renderQuickEditList() {
    const mt = getMountainNow();
    const sched = state.schedules[state.activePhase];
    const refDate = state.activePhase === "phase1" ? new Date(2026, 11, 28) : new Date(2027, 0, 11);

    document.getElementById("week-matrix").innerHTML = DAYS.map((d) => {
      const isToday = d.index === mt.dayIdx;
      const diff = (d.index - refDate.getDay() + 7) % 7;
      const targetDate = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate() + diff);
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
        : `<span style="color:var(--muted);font-size:0.84375rem;">Libre todo el día</span>`;

      const firstWorkShift = dayShifts.find((s) => s.job !== "julia");
      const gcalHref = firstWorkShift ? buildGoogleCalUrl(targetDate, firstWorkShift) : "";

      return `
        <div class="day-row ${isToday ? "is-today" : ""}">
          <div>
            <div class="day-name">
              <span>${d.name}</span>
              ${isToday ? `<span class="today-pill">HOY</span>` : ""}
            </div>
            <div class="day-sub">${d.hyattOff ? "OFF HYATT" : "DÍA HYATT"}</div>
          </div>
          <div class="shifts-track">${pills}</div>
          <div class="mono" style="font-size:0.8125rem;color:var(--ink-soft);">
            <strong>${formatHours(dayH)}</strong> · ${formatUsd(dayUsd)}
          </div>
          <div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;">
            ${gcalHref ? `<a class="btn btn-sm" href="${gcalHref}" target="_blank" rel="noopener">+ GCal</a>` : ""}
            <button type="button" class="btn btn-sm" data-add-phase="${state.activePhase}" data-add-day="${d.key}">+ Turno</button>
          </div>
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
        return `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--line);font-size:0.8125rem;"><strong>${d.short}</strong><span class="mono" style="text-align:right;">${txt || "Libre"}</span></div>`;
      }).join("");

      return `
        <article class="surface surface-pad" style="display:grid;gap:10px;align-content:start;">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap;">
            <span class="tag ${o.phase === "phase1" ? "tag-accent" : "tag-green"}">${o.phase === "phase1" ? "HASTA 5 ENERO" : "DESDE 6 ENERO"}</span>
            <span class="mono" style="font-weight:600;">${formatHours(st.workHours)} · ~${formatUsd(st.weeklyTotal)}/sem</span>
          </div>
          <h3 style="font-size:1.03125rem;">${escapeHtml(o.title)}</h3>
          <p style="font-size:0.84375rem;color:var(--ink-soft);">${escapeHtml(o.desc)}</p>
          <div>${lines}</div>
          <div style="padding-top:6px;">
            <button type="button" class="btn btn-sm btn-primary" data-use-option="${o.id}">Aplicar y ver en Calendario (${o.phase === "phase1" ? "Hasta 5 Ene" : "Desde 6 Ene"})</button>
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
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;flex-wrap:wrap;">
        <strong>Editar turno · ${dayObj.name} (${targetPhase === "phase1" ? "Esquema Hasta 5 Ene" : "Esquema Desde 6 Ene"})</strong>
        <button type="button" class="btn btn-sm" id="btn-close-editor">Cerrar</button>
      </div>
      <div class="form-grid">
        <div>
          <label class="field-label" for="ed-job">Trabajo</label>
          <select class="select" id="ed-job">
            <option value="hyatt" ${shift.job === "hyatt" ? "selected" : ""}>Park Hyatt · IRD ($17 + tips)</option>
            <option value="kjus" ${shift.job === "kjus" ? "selected" : ""}>KJUS · Beaver Creek ($26/h)</option>
            <option value="moose" ${shift.job === "moose" ? "selected" : ""}>Blue Moose Pizza ($16 + tips)</option>
            <option value="julia" ${shift.job === "julia" ? "selected" : ""}>Julia / Tiempo libre</option>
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
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-primary" id="btn-save-shift">Guardar cambios</button>
        <button type="button" class="btn btn-sm" id="btn-delete-shift">Eliminar turno</button>
      </div>
    `;
  }

  // ==================== ICS (CON AVISO 1 DÍA ANTES + AVISO PREVIO) ====================
  function generateIcsFullSeason() {
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (d, hhmm) => {
      const [h, m] = hhmm.split(":").map(Number);
      return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
    };

    const start = new Date(2026, 11, 28);
    const lead = Number(state.alarmLeadMin) || 45;

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Beaver Creek Hub//Liam Winter 26-27//ES",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:Turnos Beaver Creek (Liam)",
      "X-WR-TIMEZONE:America/Denver"
    ];

    for (let i = 0; i < 62; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const info = shiftsForDate(cur);
      info.shifts.forEach((s, idx) => {
        if (s.job === "julia") return;
        const j = JOBS[s.job] || JOBS.kjus;
        lines.push(
          "BEGIN:VEVENT",
          `UID:beaver-creek-liam-${cur.getTime()}-${idx}@liamcourtot.github.io`,
          `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
          `DTSTART;TZID=America/Denver:${fmt(cur, s.start)}`,
          `DTEND;TZID=America/Denver:${fmt(cur, s.end)}`,
          `SUMMARY:${j.label} (${s.start}–${s.end})`,
          `LOCATION:${j.location}`,
          `DESCRIPTION:${(s.note || "Turno Beaver Creek").replace(/\n/g, " ")}`
        );

        if (state.alertOneDayBefore) {
          lines.push(
            "BEGIN:VALARM",
            "TRIGGER:-P1D",
            "ACTION:DISPLAY",
            `DESCRIPTION:Recordatorio (mañana): ${j.short} de ${s.start} a ${s.end}`,
            "END:VALARM"
          );
        }

        lines.push(
          "BEGIN:VALARM",
          `TRIGGER:-PT${lead}M`,
          "ACTION:DISPLAY",
          `DESCRIPTION:En ${lead} min entrás a ${j.short} (${s.start})`,
          "END:VALARM",
          "END:VEVENT"
        );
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
    showToast("Calendario descargado (Dic–Feb) con aviso 1 día antes + " + lead + "m antes");
  }

  // ==================== TAB 2: KJUS CATALOG + MULTI-CATEGORY COMPARATOR ====================
  function renderWarmthPips(n) {
    let html = `<span class="warmth-meter" title="Abrigo ${n}/5">`;
    for (let i = 1; i <= 5; i++) html += `<span class="warmth-pip ${i <= n ? "on" : ""}"></span>`;
    return html + `</span>`;
  }

  function kjusUrlFor(p) {
    const live = LIVE_STOCK.items[p.id];
    if (live && live.kjusSearchUrl) return live.kjusSearchUrl;
    const q = p.sku || p.name;
    return `https://www.kjus.com/us/en/search?q=${encodeURIComponent(q)}`;
  }

  function renderComparePresetsBar() {
    const bar = document.getElementById("compare-presets-bar");
    if (!bar) return;
    bar.innerHTML = (DATA.comparePresets || []).map((pr) => {
      const isActive = pr.ids.length === state.compareIds.length && pr.ids.every((id) => state.compareIds.includes(id));
      return `
        <button type="button" class="btn btn-sm ${isActive ? "btn-primary" : ""}" data-cmp-preset="${pr.id}" title="${escapeAttr(pr.desc)}">
          ${escapeHtml(pr.label)}
        </button>
      `;
    }).join("");
  }

  function renderCatalog() {
    renderComparePresetsBar();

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

    const box = document.getElementById("catalog-list");
    if (!list.length) {
      box.innerHTML = `<p style="padding:20px 0;color:var(--muted);">No hay prendas con ese filtro.</p>`;
    } else {
      box.innerHTML = list.map((p) => {
        const isCmp = state.compareIds.includes(p.id);
        const live = LIVE_STOCK.items[p.id];
        const colors = (live && live.colors && live.colors.length ? live.colors : p.defaultColors) || [];
        const imgSrc = p.image || "./icon.svg";

        return `
          <article class="product-row">
            <div class="prod-photo-wrap">
              <img class="prod-photo" src="${escapeAttr(imgSrc)}" alt="${escapeAttr(p.name)}" loading="lazy" />
            </div>

            <div>
              <div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:10px;">
                <h3 class="prod-title">${escapeHtml(p.name)}</h3>
                ${p.sku ? `<span class="prod-sku">SKU ${escapeHtml(p.sku)}</span>` : ""}
                <span class="tag">${escapeHtml(CAT_LABELS[p.category] || p.category)}</span>
              </div>
              ${p.aliasNote ? `<p style="font-size:0.8125rem;color:var(--accent);font-weight:600;margin-top:2px;">${escapeHtml(p.aliasNote)}</p>` : ""}
              <div class="prod-meta-line">
                <span class="prod-price">$${Number(p.priceUsd).toLocaleString("en-US")}</span>
                ${renderWarmthPips(p.warmth)}
                <span class="tag">${escapeHtml(p.warmthLabel || "")}</span>
                <span class="tag">${escapeHtml(p.waterproof || "20K/20K")}</span>
              </div>
              ${colors.length ? `<p style="font-size:0.8125rem;color:var(--muted);margin-top:8px;"><strong>Colores:</strong> ${escapeHtml(colors.join(" · "))}</p>` : ""}
              <p style="font-size:0.875rem;color:var(--ink-soft);margin-top:6px;"><strong>Tecnología:</strong> ${escapeHtml(p.insulation)} · ${escapeHtml(p.liningTech || "")}</p>
              <p style="font-size:0.875rem;margin-top:6px;"><strong>Diferencia clave:</strong> ${escapeHtml(p.keyDiffEs)}</p>
              <div class="pitch-quote">
                <strong>Pitch en inglés:</strong> "${escapeHtml(p.pitchEn)}"
              </div>
            </div>

            <div style="display:grid;gap:7px;align-content:start;">
              <button type="button" class="btn btn-sm ${isCmp ? "btn-primary" : ""}" data-toggle-compare="${p.id}">
                ${isCmp ? "En comparador (Quitar)" : "Comparar lado a lado"}
              </button>
              <button type="button" class="btn btn-sm" data-quick-inspect="${p.id}">Ver talles &amp; stock rápido</button>
              <button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(p.pitchEn)}">Escuchar audio EN</button>
              <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(p.pitchEn)}">Copiar pitch EN</button>
              <a class="btn btn-sm" href="${escapeAttr(kjusUrlFor(p))}" target="_blank" rel="noopener">Ver en kjus.com &nearr;</a>
            </div>
          </article>
        `;
      }).join("");
    }

    renderComparator();
    document.getElementById("tech-list").innerHTML = DATA.techDictionary.map((t) => `
      <div class="script-row">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;">
          <strong>${escapeHtml(t.name)}</strong>
          <span class="tag">${escapeHtml(t.usedIn)}</span>
        </div>
        <p class="script-en" style="font-size:0.96875rem;">"${escapeHtml(t.plainEn)}"</p>
        <p style="font-size:0.84375rem;color:var(--muted);"><strong>Tip en piso:</strong> ${escapeHtml(t.tipEs)}</p>
      </div>
    `).join("");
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
      .map((p) => `<option value="${p.id}">+ Sumar: ${escapeHtml(p.name)} ($${p.priceUsd})</option>`)
      .join("");

    box.innerHTML = `
      <div style="padding:14px 16px;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;background:var(--paper-2);">
        <div>
          <strong>Comparador multi-prenda (${items.length} seleccionadas)</strong>
          <span style="font-size:0.8125rem;color:var(--muted);margin-left:8px;">Podés cambiar cualquier columna a pantalón, midlayer, golf o campera</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          ${items.length < 5 ? `
            <select class="select" id="cmp-add-slot" style="height:34px;font-size:0.78125rem;width:auto;max-width:240px;">
              <option value="">+ Agregar otra prenda...</option>
              ${addSlotOptions}
            </select>
          ` : ""}
          <button type="button" class="btn btn-sm" id="btn-clear-compare">Ocultar comparador</button>
        </div>
      </div>
      <div class="compare-scroll">
        <table class="compare-table">
          <thead>
            <tr>
              <th>PRENDA</th>
              ${items.map((p, idx) => `
                <th>
                  <div style="margin-bottom:8px;">
                    <select class="select" data-cmp-slot="${idx}" style="height:32px;font-size:0.75rem;padding:0 10px;">
                      ${buildProductSelectOptions(p.id)}
                    </select>
                  </div>
                  <img class="cmp-thumb" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" />
                  <div><strong>${escapeHtml(p.name)}</strong></div>
                  <div class="mono" style="color:var(--accent);margin-top:2px;">$${Number(p.priceUsd).toLocaleString("en-US")} · ${escapeHtml(p.sku || "")}</div>
                </th>
              `).join("")}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>TIPO &amp; CALCE</td>
              ${items.map((p) => {
                const isPant = /pant|bib/i.test(p.name);
                return `<td><strong>${escapeHtml(CAT_LABELS[p.category] || p.category)}</strong><div style="margin-top:3px;color:var(--ink-soft);">Calce: ${escapeHtml(p.fit || "Regular")}${isPant ? " · Largos Short / Regular / Long" : ""}</div></td>`;
              }).join("")}
            </tr>
            <tr>
              <td>ABRIGO &amp; AGUA</td>
              ${items.map((p) => `<td>${renderWarmthPips(p.warmth)}<div style="margin-top:4px;">${escapeHtml(p.warmthLabel || "")}</div><div class="mono" style="font-size:0.75rem;color:var(--muted);margin-top:2px;">${escapeHtml(p.waterproof || "20K / 20K")}</div></td>`).join("")}
            </tr>
            <tr>
              <td>CONSTRUCCIÓN</td>
              ${items.map((p) => `<td>${escapeHtml(p.insulation)}<div style="color:var(--muted);margin-top:3px;">${escapeHtml(p.shellTech || "")} · ${escapeHtml(p.liningTech || "")}</div></td>`).join("")}
            </tr>
            <tr>
              <td>DIFERENCIA CLAVE</td>
              ${items.map((p) => `<td>${escapeHtml(p.keyDiffEs)}</td>`).join("")}
            </tr>
            <tr>
              <td>PITCH EN INGLÉS</td>
              ${items.map((p) => `
                <td>
                  "${escapeHtml(p.pitchEn)}"
                  <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(p.pitchEn)}">Audio EN</button>
                    <button type="button" class="btn btn-sm" data-quick-inspect="${p.id}">Ver talles</button>
                  </div>
                </td>
              `).join("")}
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  // ==================== COLLAPSIBLE SIZE GUIDE (AT BOTTOM OF CATALOG) ====================
  function populateSizeSelectorOptions() {
    const type = document.getElementById("sz-type").value;
    const sel = document.getElementById("sz-val");
    if (type === "men-pant") {
      sel.innerHTML = DATA.sizeGuide.menPants.map((r) =>
        `<option value="${r.eu}" ${r.eu === "52" ? "selected" : ""}>Cintura US ${r.usWaist} (${r.alpha})</option>`
      ).join("");
    } else if (type === "men-jacket") {
      sel.innerHTML = DATA.sizeGuide.menJackets.map((r) =>
        `<option value="${r.eu}" ${r.eu === "52" ? "selected" : ""}>Saco US ${r.usSuit} · ${r.weightTip} (${r.alpha})</option>`
      ).join("");
    } else {
      sel.innerHTML = DATA.sizeGuide.womenAll.map((r) =>
        `<option value="${r.eu}" ${r.eu === "36" ? "selected" : ""}>${r.usNum} (${r.alpha} · Cintura ${r.waist})</option>`
      ).join("");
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
      const tagCode = len === "short" ? `EU ${row.eu} Short (${row.eu}S)` : len === "long" ? `EU ${row.eu} Long (${row.eu}L)` : `EU ${row.eu} Regular (etiqueta «${row.eu}»)`;
      out.innerHTML = `
        <div class="mono" style="font-size:0.71875rem;opacity:0.82;">TALLE KJUS EXACTO A BUSCAR</div>
        <div class="fit-answer-big">${tagCode} · US ${row.alpha}</div>
        <div style="font-size:0.875rem;opacity:0.92;">Para cintura US <strong>${row.usWaist} ${lenWord}</strong>: cubre cintura ${row.waistRange} y tiro <strong>${inseam}</strong>. ${row.noteEs}.</div>
        <div style="font-size:0.8125rem;opacity:0.88;"><strong>En inglés:</strong> "A US ${row.usWaist.replace('"', '')} ${lenWord.toLowerCase()} maps right to our EU ${row.eu} ${lenWord}—that's a ${row.alpha} with a ${inseam.replace('"', '-inch')} inseam and built-in waist adjusters."</div>
      `;
    } else if (type === "men-jacket") {
      const row = DATA.sizeGuide.menJackets.find((r) => r.eu === eu) || DATA.sizeGuide.menJackets[3];
      out.innerHTML = `
        <div class="mono" style="font-size:0.71875rem;opacity:0.82;">CAMPERA / MIDLAYER HOMBRE KJUS</div>
        <div class="fit-answer-big">EU ${row.eu} · US ${row.alpha}</div>
        <div style="font-size:0.875rem;opacity:0.92;">Equivale a saco <strong>US ${row.usSuit}</strong> (pecho ${row.chest} · ${row.heightTip} · ${row.weightTip}).</div>
        <div style="font-size:0.8125rem;opacity:0.88;"><strong>En inglés:</strong> "In KJUS Swiss sizing, a ${row.usSuit} jacket is an EU ${row.eu} (${row.alpha})—try this over a thin midlayer and cross your arms forward."</div>
      `;
    } else {
      const row = DATA.sizeGuide.womenAll.find((r) => r.eu === eu) || DATA.sizeGuide.womenAll[1];
      const inseam = len === "short" ? row.shortIn : len === "long" ? row.longIn : row.regIn;
      out.innerHTML = `
        <div class="mono" style="font-size:0.71875rem;opacity:0.82;">MUJER CAMPERA &amp; PANTALÓN KJUS</div>
        <div class="fit-answer-big">EU ${row.eu} ${lenWord} · (${row.usNum} / ${row.alpha})</div>
        <div style="font-size:0.875rem;opacity:0.92;">Busto ${row.bust} · Cintura ${row.waist} · Tiro <strong>${inseam}</strong>.</div>
        <div style="font-size:0.8125rem;opacity:0.88;"><strong>En inglés:</strong> "${row.usNum} is right at an EU ${row.eu} (${row.alpha})—and in pants we carry ${lenWord} (${inseam.replace('"', '-inch')} inseam)."</div>
      `;
    }
  }

  function renderSizeGuideTables() {
    document.getElementById("tbl-men-pants").innerHTML = `
      <thead><tr><th>US Waist</th><th>Letra</th><th>KJUS EU</th><th>Short</th><th>Reg</th><th>Long</th></tr></thead>
      <tbody>${DATA.sizeGuide.menPants.map((r) => `
        <tr ${r.eu === "52" ? 'style="font-weight:600;background:var(--ghost);"' : ""}>
          <td>${r.usWaist}</td><td>${r.alpha}</td><td class="mono">EU ${r.eu}</td><td>${r.shortIn}</td><td>${r.regIn}</td><td>${r.longIn}</td>
        </tr>
      `).join("")}</tbody>
    `;

    document.getElementById("tbl-men-jackets").innerHTML = `
      <thead><tr><th>Saco US</th><th>Letra</th><th>KJUS EU</th><th>Pecho</th><th>Peso ref.</th></tr></thead>
      <tbody>${DATA.sizeGuide.menJackets.map((r) => `
        <tr><td>${r.usSuit}</td><td>${r.alpha}</td><td class="mono">EU ${r.eu}</td><td>${r.chest}</td><td>${r.weightTip}</td></tr>
      `).join("")}</tbody>
    `;

    document.getElementById("tbl-women-all").innerHTML = `
      <thead><tr><th>US Mujer</th><th>Letra</th><th>KJUS EU</th><th>Cintura</th><th>S / R / L</th></tr></thead>
      <tbody>${DATA.sizeGuide.womenAll.map((r) => `
        <tr><td>${r.usNum}</td><td>${r.alpha}</td><td class="mono">EU ${r.eu}</td><td>${r.waist}</td><td>${r.shortIn}/${r.regIn}/${r.longIn}</td></tr>
      `).join("")}</tbody>
    `;

    document.getElementById("inseam-rules-box").innerHTML = DATA.sizeGuide.inseamRulesEs.map((r) => `
      <div style="padding-bottom:8px;border-bottom:1px solid var(--line);font-size:0.8125rem;">
        <strong>${escapeHtml(r.label)}</strong> — Hombre: ${escapeHtml(r.menHeight)} · Mujer: ${escapeHtml(r.womenHeight)}
        <div style="color:var(--muted);margin-top:2px;">${escapeHtml(r.tagNote)}</div>
      </div>
    `).join("");
  }

  // ==================== TAB 3: QUICK STOCK/SIZE LOOKUP & VAIL QUEUE ====================
  function getEffectiveSizeStatus(p, sz) {
    const prodMap = state.sizeStatusMap[p.id] || {};
    if (prodMap[sz]) return prodMap[sz];
    const live = LIVE_STOCK.items[p.id];
    if (live && live.sizesInStock && live.sizesInStock.length) {
      return live.sizesInStock.includes(sz) ? "bc" : "out";
    }
    return "bc";
  }

  function renderQuickLookupCard() {
    const prods = allProducts();
    const sel = document.getElementById("quick-stock-select");
    const q = (state.quickSearch || "").trim().toLowerCase();

    // Populate select if needed
    sel.innerHTML = buildProductSelectOptions(state.quickProductId);

    // If user typed a search query, pick best matching product automatically
    let activeProd = prods.find((p) => p.id === state.quickProductId) || prods[0];
    if (q) {
      const match = prods.find((p) => `${p.name} ${p.sku || ""} ${p.aliasNote || ""}`.toLowerCase().includes(q));
      if (match) {
        activeProd = match;
        sel.value = match.id;
      }
    }

    if (!activeProd) return;
    const live = LIVE_STOCK.items[activeProd.id];
    const sizes = (live && live.allSizes && live.allSizes.length ? live.allSizes : activeProd.defaultSizes) || ["48", "50", "52", "54", "56"];
    const colors = (live && live.colors && live.colors.length ? live.colors : activeProd.defaultColors) || [];

    const sizeButtons = sizes.map((sz) => {
      const st = getEffectiveSizeStatus(activeProd, sz);
      const hint = EU_TO_US_HINT[sz] ? ` (${EU_TO_US_HINT[sz]})` : "";
      const stWord = st === "bc" ? "En BC" : st === "vail" ? "Pedir Vail" : "Agotado";
      return `
        <button type="button" class="sz-pill" style="height:34px;padding:0 12px;font-size:0.78125rem;" data-st="${st}" data-sz-prod="${activeProd.id}" data-sz-val="${escapeAttr(sz)}">
          EU ${escapeHtml(sz)}${escapeHtml(hint)} · ${stWord}
        </button>
      `;
    }).join("");

    document.getElementById("quick-lookup-result").innerHTML = `
      <div class="quick-lookup-card">
        <div class="prod-photo-wrap" style="max-width:110px;aspect-ratio:4/5;">
          <img class="prod-photo" src="${escapeAttr(activeProd.image || "./icon.svg")}" alt="${escapeAttr(activeProd.name)}" />
        </div>
        <div style="display:grid;gap:6px;">
          <div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:10px;">
            <strong style="font-size:1.125rem;">${escapeHtml(activeProd.name)}</strong>
            <span class="prod-sku">SKU ${escapeHtml(activeProd.sku || "KJUS")}</span>
            <span class="prod-price">$${Number(activeProd.priceUsd).toLocaleString("en-US")}</span>
          </div>
          <div style="font-size:0.8125rem;color:var(--ink-soft);">
            <strong>Colores sincronizados hoy:</strong> ${colors.length ? escapeHtml(colors.join(" · ")) : " Estándar temporada"}
          </div>
          <div class="sizes-strip" style="margin-top:4px;">${sizeButtons}</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
            <a class="btn btn-sm btn-primary" href="${escapeAttr(kjusUrlFor(activeProd))}" target="_blank" rel="noopener">Ver talles exactos en kjus.com &nearr;</a>
            <button type="button" class="btn btn-sm" data-queue-vail="${activeProd.id}">+ Cargar pedido a Vail Lionshead</button>
            <a class="btn btn-sm" href="tel:+19704767633">Llamar Vail (970) 476-7633</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderStockTab() {
    renderQuickLookupCard();

    const sel = document.getElementById("vq-prod");
    const prev = sel.value;
    sel.innerHTML = allProducts().map((p) =>
      `<option value="${p.id}">${escapeHtml(p.name)} (${p.sku || "KJUS"} · $${p.priceUsd})</option>`
    ).join("");
    if (prev && allProducts().some((p) => p.id === prev)) sel.value = prev;

    const curProd = allProducts().find((p) => p.id === sel.value) || allProducts()[0];
    const openLink = document.getElementById("btn-open-selected-kjus");
    if (openLink && curProd) openLink.href = kjusUrlFor(curProd);

    if (LIVE_STOCK.updatedAt) {
      const dt = new Date(LIVE_STOCK.updatedAt);
      document.getElementById("live-sync-stamp").textContent =
        `GitHub Sync Gratis · Activo (${dt.toLocaleDateString("es-AR")} 08:00 MT)`;
    }

    const qBox = document.getElementById("vail-queue-list");
    if (!state.vailQueue.length) {
      qBox.innerHTML = `<p style="padding:14px 0;color:var(--muted);font-size:0.875rem;">No tenés prendas pendientes para pedir a Vail. Tocá un talle arriba para pasarlo a «Pedir Vail» o agregalo con el formulario.</p>`;
    } else {
      qBox.innerHTML = state.vailQueue.map((item) => `
        <div class="day-row vail-queue-row">
          <div>
            <strong>${escapeHtml(item.prodName)}</strong> <span class="prod-sku">${escapeHtml(item.sku || "")}</span>
            <div style="font-size:0.84375rem;color:var(--ink-soft);margin-top:2px;">
              Talle: <strong class="mono">${escapeHtml(item.size)}</strong> · Color: <strong>${escapeHtml(item.color || "A confirmar")}</strong>
              ${item.guest ? ` · <em>${escapeHtml(item.guest)}</em>` : ""}
            </div>
          </div>
          <div class="vail-queue-actions">
            <button type="button" class="btn btn-sm ${item.status === "ordered" ? "btn-primary" : ""}" data-cycle-vq="${item.id}">
              ${item.status === "ordered" ? "Pedido a Vail ✓" : "Pendiente de pedir"}
            </button>
            <button type="button" class="btn btn-sm" data-del-vq="${item.id}">Quitar</button>
          </div>
        </div>
      `).join("");
    }

    const szFilter = state.quickSizeFilter || "all";
    const q = (state.quickSearch || "").trim().toLowerCase();

    const filteredMatrix = allProducts().filter((p) => {
      if (q && !`${p.name} ${p.sku || ""}`.toLowerCase().includes(q)) return false;
      if (szFilter === "all") return true;
      const live = LIVE_STOCK.items[p.id];
      const sizes = (live && live.allSizes && live.allSizes.length ? live.allSizes : p.defaultSizes) || [];
      return sizes.some((s) => s.startsWith(szFilter));
    });

    document.getElementById("stock-matrix-list").innerHTML = filteredMatrix.map((p) => {
      const live = LIVE_STOCK.items[p.id];
      const sizes = (live && live.allSizes && live.allSizes.length ? live.allSizes : p.defaultSizes) || ["48", "50", "52", "54", "56"];
      const colors = (live && live.colors && live.colors.length ? live.colors : p.defaultColors) || [];

      const pills = sizes.map((sz) => {
        const st = getEffectiveSizeStatus(p, sz);
        const highlight = szFilter !== "all" && sz.startsWith(szFilter) ? 'style="outline:2px solid var(--ink);"' : "";
        return `<button type="button" class="sz-pill" ${highlight} data-st="${st}" data-sz-prod="${p.id}" data-sz-val="${escapeAttr(sz)}" title="Tocá: En BC / Pedir a Vail / Agotado">${escapeHtml(sz)}</button>`;
      }).join("");

      return `
        <div class="product-row stock-matrix-row">
          <div class="prod-photo-wrap" style="max-width:70px;aspect-ratio:4/5;">
            <img class="prod-photo" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" loading="lazy" />
          </div>
          <div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;">
              <strong>${escapeHtml(p.name)}</strong>
              <span class="prod-sku">${escapeHtml(p.sku || "")} · $${p.priceUsd}</span>
            </div>
            ${colors.length ? `<div style="font-size:0.78125rem;color:var(--muted);margin-top:2px;">Colores web: ${escapeHtml(colors.join(" · "))}</div>` : ""}
            <div class="sizes-strip">${pills}</div>
          </div>
          <div class="stock-matrix-actions">
            <a class="btn btn-sm" href="${escapeAttr(kjusUrlFor(p))}" target="_blank" rel="noopener">kjus.com &nearr;</a>
            <button type="button" class="btn btn-sm" data-queue-vail="${p.id}">+ Pedir Vail</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function buildVailBatchMessage() {
    const pending = state.vailQueue.filter((x) => x.status !== "done");
    if (!pending.length) {
      return "Hey Vail Lionshead team! Liam here at KJUS Beaver Creek—could I check availability on a size for a guest here in BC? Thanks!";
    }
    const lines = pending.map((x, idx) =>
      `${idx + 1}) ${x.prodName} (${x.sku || "KJUS"}) — Size ${x.size}, Color: ${x.color || "Any"} ${x.guest ? `[${x.guest}]` : ""}`
    ).join("\n");
    return `Hey Vail team! Liam here at KJUS Beaver Creek. Checking if you have these on the floor or backstock to hold/transfer for BC:\n${lines}\nLet me know whenever you get a second—thank you!`;
  }

  // ==================== TAB 4: LUXURY SERVICES, 22 PRACTICE CHALLENGES & SCRIPTS ====================
  function speakEnglish(text) {
    if (!("speechSynthesis" in window)) {
      showToast("Tu navegador no soporta voz; leelo en pantalla");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.96;
    window.speechSynthesis.speak(u);
    showToast("Reproduciendo pronunciación en inglés...");
  }

  function renderLuxuryServices() {
    document.querySelectorAll("[data-srv-moment]").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-srv-moment") === state.serviceMoment));
    });

    const list = (DATA.luxuryServices || []).filter((s) =>
      state.serviceMoment === "all" || s.moment === state.serviceMoment
    );

    document.getElementById("luxury-services-list").innerHTML = list.map((s) => `
      <article class="surface surface-pad service-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;">
          <span class="tag tag-accent">${escapeHtml(s.momentLabel)}</span>
          <span class="tag ${s.checkWithManager ? "" : "tag-green"}">${s.checkWithManager ? "Consultar política manager" : "Lo hacés vos · $0"}</span>
        </div>
        <h3 style="font-size:1.0625rem;">${escapeHtml(s.titleEs)}</h3>
        <div class="mono" style="font-size:0.71875rem;color:var(--muted);">Inspirado en: ${escapeHtml(s.origin)}</div>
        <p style="font-size:0.875rem;color:var(--ink-soft);">${escapeHtml(s.howToEs)}</p>
        <p style="font-size:0.8125rem;color:var(--muted);"><strong>Efecto en la venta:</strong> ${escapeHtml(s.whyWorksEs)}</p>
        <div class="pitch-quote" style="margin-top:auto;">
          <div class="mono" style="font-size:0.6875rem;color:var(--muted);margin-bottom:3px;">CÓMO OFRECERLO EN INGLÉS:</div>
          <strong>"${escapeHtml(s.phraseEn)}"</strong>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(s.phraseEn)}">Escuchar EN</button>
            <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(s.phraseEn)}">Copiar frase</button>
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
      return `
        <button type="button" class="practice-option ${cls}" data-practice-pick="${oIdx}">
          "${escapeHtml(opt.en)}"
        </button>
      `;
    }).join("");

    let feedbackHtml = "";
    if (chosenIdx !== undefined) {
      const picked = ch.options[chosenIdx];
      const winning = ch.options.find((x) => x.correct);
      feedbackHtml = `
        <div class="pitch-quote" style="margin-top:14px;">
          <strong>${picked.correct ? "¡Respuesta nivel Luxury Advisor!" : "Mirá por qué conviene la otra opción:"}</strong>
          <p style="margin-top:4px;">${escapeHtml(picked.feedbackEs)}</p>
          ${!picked.correct ? `<p style="margin-top:6px;"><strong>Por qué gana la correcta:</strong> ${escapeHtml(winning.feedbackEs)}</p>` : ""}
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
            <button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(winning.en)}">Escuchar pronunciación EN</button>
            <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(winning.en)}">Copiar frase ganadora</button>
          </div>
        </div>
      `;
    }

    document.getElementById("practice-stage").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="tag tag-accent">DESAFÍO ${idx + 1} DE ${list.length}</span>
          <strong>${escapeHtml(ch.topic)}</strong>
        </div>
        <div class="mono" style="font-size:0.8125rem;color:var(--muted);">
          Puntaje total: <strong>${state.practiceScore}/${answeredCount}</strong>
          <button type="button" class="btn btn-sm" id="btn-reset-practice" style="margin-left:8px;">Reiniciar</button>
        </div>
      </div>

      <p style="font-size:0.84375rem;color:var(--muted);margin-bottom:6px;">Escena: ${escapeHtml(ch.contextEs)}</p>
      <div class="paper-block" style="margin-bottom:14px;">
        <div class="mono" style="font-size:0.71875rem;color:var(--muted);margin-bottom:4px;">EL GUEST EN PISO:</div>
        <p style="font-size:1.09375rem;font-weight:600;letter-spacing:-0.015em;">"${escapeHtml(ch.guestEn)}"</p>
        <button type="button" class="btn btn-sm" style="margin-top:10px;" data-speak-en="${escapeAttr(ch.guestEn)}">Escuchar al guest</button>
      </div>

      <div class="mono" style="font-size:0.71875rem;color:var(--muted);">ELEGÍ TU RESPUESTA:</div>
      <div>${optsHtml}</div>
      ${feedbackHtml}

      <div style="display:flex;justify-content:space-between;margin-top:18px;padding-top:14px;border-top:1px solid var(--line);">
        <button type="button" class="btn btn-sm" id="btn-prev-practice">&larr; Anterior</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-next-practice">Siguiente desafío &rarr;</button>
      </div>
    `;
  }

  function renderGuestMatcher() {
    const gender = document.getElementById("gm-gender").value;
    const climate = document.getElementById("gm-climate").value;
    const golf = document.getElementById("gm-golf").value;

    let picks = "";
    let phrase = "";
    let vipService = "";

    if (gender === "women") {
      if (climate === "vip-luxury") {
        picks = "1° Women's Cashmere Tech ($2,999) · 2° Women's Capture Down ($1,499) + Neila Midlayer ($249)";
        phrase = "Let me show you our crown jewel—genuine Italian cashmere laminated to a 20K waterproof membrane with goose down.";
        vipService = "Servicio VIP sugerido: Agua con gas + Prepararle el probador con el Neila Midlayer + Consultar si se hospeda en el Park Hyatt/Ritz para custodia de bolsas.";
      } else if (climate === "cold-sensitive") {
        picks = "1° Women's Capture Down ($1,499) · 2° Women's Arabella ($1,199)";
        phrase = "Coming from warmer weather, slip into the Capture—700-fill down and Graphene keep you cozy on windy lifts while still stretching four ways.";
        vipService = "Servicio VIP sugerido: Ofrecer agua apenas entra del frío + Mostrarle el bolsillo térmico de Graphene para que no se apague su iPhone.";
      } else {
        picks = "1° Women's Formula ($1,099) + Women's Formula Pant ($599 · Short/Reg/Long)";
        phrase = "Try our signature Women's Formula on for ten seconds—every layer stretches four ways for a tailored, never-bulky silhouette.";
        vipService = "Servicio VIP sugerido: Colgarle dos largos de pantalón en el probador (Short 29\" y Regular 31\") + Tarjeta con su talle EU exacto.";
      }
    } else {
      if (climate === "vip-luxury") {
        picks = "1° Men's Verbier Luxe ($1,999 · Loro Piana Wool) · 2° Men's Frozen Smoke ($1,699 · Aerogel)";
        phrase = "Let me put you in our Verbier Luxe—crafted from Italian Loro Piana merino wool with a 20K/30K stretch membrane and 750-fill goose down.";
        vipService = "Servicio VIP sugerido: Valet de abrigo y bolsas + Asiento y agua para su pareja + Entrega Omotenashi a dos manos en la puerta.";
      } else if (climate === "cold-sensitive") {
        picks = "1° Men's Capture ($1,599 · 700 Down) · 2° Men's Frozen Smoke ($1,699 · Aerogel)";
        phrase = "Since chairlifts here hit cold when you're visiting from warm weather, try the Capture—true 700-fill down warmth with full four-way stretch.";
        vipService = "Servicio VIP sugerido: Servicio «Wear-It-Out» (cortarle etiquetas y guardar su campera vieja si hoy está pasando frío) + Demo bolsillo Graphene.";
      } else if (climate === "runs-hot") {
        picks = "1° Men's HexAir Edge ($1,499 · Polartec Alpha) · 2° Men's Lasse Airflow ($1,399) + Charge Midlayer ($249)";
        phrase = "Since you ski hard and hate overheating, try the HexAir Edge—Polartec Alpha and VaporTemp release sweat vapor continuously.";
        vipService = "Servicio VIP sugerido: «Swiss Trio» en probador (hacer que se saque el buzo de algodón y la pruebe sobre el Charge Midlayer técnico).";
      } else {
        picks = "1° Men's Formula ($1,099) · 2° Men's Cirque ($1,299) + Formula Pant ($599)";
        phrase = "Slip into our flagship Formula for ten seconds—the outer shell, insulation, and Graphene lining all stretch four ways together.";
        vipService = "Servicio VIP sugerido: Test de postura de bastones + Mostrar paño limpia-antiparras oculto + Anotar su talle EU en tarjeta personal.";
      }
    }

    const extra = golf === "yes"
      ? `<p style="margin-top:8px;"><strong>Cruce a Golf (10 meses al año en su casa):</strong> Mostrale la <em>Pro 3L 3.0 Rain Jacket ($579)</em> o el <em>Golf Vest ($399)</em>: "Take five seconds to feel how silent our four-way stretch golf rain jacket is in a backswing."</p>`
      : golf === "lunch"
      ? `<p style="margin-top:8px;"><strong>Destrabe Logístico Village:</strong> Ofrecele custodia de bolsas: "We'll tag your garment bags safely in back while you enjoy lunch hands-free—just swing by before six!"</p>`
      : `<p style="margin-top:8px;"><strong>Conjunto completo en probador:</strong> Sumale <em>Formula Pant ($599 · recordá: 36 Reg = EU 52)</em> + <em>Charge Midlayer ($249)</em>.</p>`;

    document.getElementById("gm-recommendation").innerHTML = `
      <p><strong>Qué bajar de la percha:</strong> ${picks}</p>
      <p style="margin-top:6px;"><strong>Qué decirle en inglés:</strong> "${escapeHtml(phrase)}"</p>
      <p style="margin-top:6px;color:var(--accent);"><strong>${escapeHtml(vipService)}</strong></p>
      ${extra}
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(phrase)}">Escuchar frase EN</button>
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
      return `${s.stageLabel} ${s.situationEs} ${s.scriptEn} ${s.followUpEn} ${s.whyEs}`.toLowerCase().includes(q);
    });

    document.getElementById("sales-scripts-list").innerHTML = scripts.map((s) => `
      <div class="script-row">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
          <span class="tag tag-accent">${escapeHtml(s.stageLabel)}</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(s.scriptEn)}">Audio EN</button>
            <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(s.scriptEn + " " + s.followUpEn)}">Copiar</button>
          </div>
        </div>
        <p style="font-size:0.84375rem;color:var(--ink-soft);font-weight:600;">${escapeHtml(s.situationEs)}</p>
        <p class="script-en">"${escapeHtml(s.scriptEn)}"</p>
        <p style="font-size:0.875rem;color:var(--accent);">&rarr; "${escapeHtml(s.followUpEn)}"</p>
        <p style="font-size:0.8125rem;color:var(--muted);"><strong>Por qué funciona:</strong> ${escapeHtml(s.whyEs)}</p>
      </div>
    `).join("");
  }

  // ==================== CLOUD SYNC (LINK HASH + GITHUB GIST) ====================
  function buildShareSyncUrl() {
    const payload = {
      activePhase: state.activePhase,
      rates: state.rates,
      schedules: state.schedules,
      customProducts: state.customProducts,
      sizeStatusMap: state.sizeStatusMap,
      vailQueue: state.vailQueue
    };
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const base = "https://liamcourtot.github.io/beaver-creek-hub/";
    return `${base}#sync=${encodeURIComponent(b64)}`;
  }

  async function cloudPushGist() {
    const token = document.getElementById("gist-token").value.trim();
    if (!token) {
      showToast("Pegá primero un GitHub Token o usá «Copiar link con mis datos»");
      return;
    }
    state.gist.token = token;
    const existingId = document.getElementById("gist-id").value.trim();
    const body = {
      description: "Beaver Creek Hub · Datos sincronizados de Liam",
      public: false,
      files: {
        "beaver-creek-hub-state.json": {
          content: JSON.stringify({
            schedules: state.schedules,
            rates: state.rates,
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
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error("Auth error");
      const data = await res.json();
      state.gist.id = data.id;
      document.getElementById("gist-id").value = data.id;
      saveState();
      showToast("Guardado en la nube (Gist ID: " + data.id.slice(0, 8) + "...)");
    } catch (_) {
      showToast("No se pudo guardar en Gist: verificá que el token tenga permiso 'gist'");
    }
  }

  async function cloudPullGist() {
    const token = document.getElementById("gist-token").value.trim();
    const gistId = document.getElementById("gist-id").value.trim();
    if (!gistId) {
      showToast("Pegá el Gist ID para traer los datos");
      return;
    }
    try {
      const headers = { "Accept": "application/vnd.github+json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`https://api.github.com/gists/${gistId}`, { headers });
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      const raw = data.files?.["beaver-creek-hub-state.json"]?.content;
      if (!raw) throw new Error("Empty");
      const remote = JSON.parse(raw);
      state = {
        ...state,
        ...remote,
        gist: { token, id: gistId }
      };
      saveState();
      renderAll();
      showToast("Datos traídos de la nube con éxito");
    } catch (_) {
      showToast("No se pudo leer el Gist: verificá el ID y Token");
    }
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    document.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        switchTab(navBtn.getAttribute("data-nav"));
        return;
      }

      if (e.target.closest("#btn-jump-quick-stock")) {
        switchTab("stock");
        setTimeout(() => document.getElementById("quick-stock-search")?.focus(), 60);
        return;
      }

      const quickInspect = e.target.closest("[data-quick-inspect]");
      if (quickInspect) {
        state.quickProductId = quickInspect.getAttribute("data-quick-inspect");
        state.quickSearch = "";
        const inp = document.getElementById("quick-stock-search");
        if (inp) inp.value = "";
        saveState();
        switchTab("stock");
        renderStockTab();
        window.scrollTo({ top: 0, behavior: "smooth" });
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

      // Phase toggle -> syncs BOTH paycheck numbers AND visual Month/Week Calendars!
      const phaseBtn = e.target.closest("[data-phase]");
      if (phaseBtn) {
        const nextPhase = phaseBtn.getAttribute("data-phase");
        state.activePhase = nextPhase;
        if (nextPhase === "phase2") {
          state.calMonth = "jan-post";
          state.selectedDateIso = "2027-01-06";
          state.weekOffset = 2; // Sun Jan 10 - Sat Jan 16 (full post-Moose week)
        } else {
          state.calMonth = "season";
          state.selectedDateIso = "2026-12-29";
          state.weekOffset = 0; // Sun Dec 27 - Sat Jan 2 (with Moose)
        }
        editingTarget = null;
        saveState();
        renderSchedule();
        return;
      }

      const svBtn = e.target.closest("[data-sched-view]");
      if (svBtn) {
        state.schedView = svBtn.getAttribute("data-sched-view");
        saveState();
        renderSchedule();
        return;
      }

      const cmBtn = e.target.closest("[data-cal-month]");
      if (cmBtn) {
        state.calMonth = cmBtn.getAttribute("data-cal-month");
        if (state.calMonth === "jan-post") {
          state.activePhase = "phase2";
          state.selectedDateIso = "2027-01-06";
        } else if (state.calMonth === "feb") {
          state.activePhase = "phase2";
          state.selectedDateIso = "2027-02-01";
        } else {
          state.selectedDateIso = "2026-12-28";
        }
        saveState();
        renderSchedule();
        return;
      }

      const pickDate = e.target.closest("[data-pick-date]");
      if (pickDate) {
        state.selectedDateIso = pickDate.getAttribute("data-pick-date");
        const dt = parseIsoDate(state.selectedDateIso);
        state.activePhase = phaseForDate(dt);
        saveState();
        renderSchedule();
        return;
      }

      const openWk = e.target.closest("[data-open-week-for]");
      if (openWk) {
        const dt = parseIsoDate(openWk.getAttribute("data-open-week-for"));
        const baseSun = new Date(2026, 11, 27);
        const diffDays = Math.floor((dt.getTime() - baseSun.getTime()) / 86400000);
        state.weekOffset = Math.max(0, Math.floor(diffDays / 7));
        state.schedView = "weekgrid";
        saveState();
        renderSchedule();
        return;
      }

      if (e.target.closest("#btn-prev-week")) {
        state.weekOffset = Math.max(-1, state.weekOffset - 1);
        saveState();
        renderSchedule();
        return;
      }
      if (e.target.closest("#btn-next-week")) {
        state.weekOffset = Math.min(8, state.weekOffset + 1);
        saveState();
        renderSchedule();
        return;
      }
      if (e.target.closest("#btn-jump-w-p1")) {
        state.weekOffset = 0;
        state.activePhase = "phase1";
        saveState();
        renderSchedule();
        return;
      }
      if (e.target.closest("#btn-jump-w-p2")) {
        state.weekOffset = 2;
        state.activePhase = "phase2";
        saveState();
        renderSchedule();
        return;
      }

      const useOpt = e.target.closest("[data-use-option]");
      if (useOpt) {
        const opt = buildAllOptions().find((o) => o.id === useOpt.getAttribute("data-use-option"));
        if (opt) {
          state.schedules[opt.phase] = clone(opt.schedule);
          state.activePhase = opt.phase;
          state.calMonth = opt.phase === "phase2" ? "jan-post" : "season";
          state.selectedDateIso = opt.phase === "phase2" ? "2027-01-06" : "2026-12-29";
          state.weekOffset = opt.phase === "phase2" ? 2 : 0;
          state.schedView = "month";
          saveState();
          renderSchedule();
          showToast("Opción aplicada — mirá cómo quedó tu calendario");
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
        const ns = {
          id: "sh_" + Date.now(),
          job: list.some((s) => s.job === "hyatt") ? "kjus" : "hyatt",
          start: list.length ? "15:15" : "06:30",
          end: list.length ? "19:15" : "15:00",
          note: ""
        };
        list.push(ns);
        state.schedules[targetPhase][dayKey] = list;
        editingTarget = { phase: targetPhase, dayKey, shiftId: ns.id };
        saveState();
        renderSchedule();
        document.getElementById("shift-editor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      if (e.target.closest("#btn-close-editor")) {
        editingTarget = null;
        renderShiftEditor();
        return;
      }

      if (e.target.closest("#btn-save-shift") && editingTarget) {
        const ph = editingTarget.phase || state.activePhase;
        const list = state.schedules[ph][editingTarget.dayKey] || [];
        const s = list.find((x) => x.id === editingTarget.shiftId);
        if (s) {
          s.job = document.getElementById("ed-job").value;
          s.start = document.getElementById("ed-start").value || "09:00";
          s.end = document.getElementById("ed-end").value || "17:00";
          s.note = document.getElementById("ed-note").value;
        }
        editingTarget = null;
        saveState();
        renderSchedule();
        showToast("Turno actualizado en el calendario");
        return;
      }

      if (e.target.closest("#btn-delete-shift") && editingTarget) {
        const ph = editingTarget.phase || state.activePhase;
        const list = state.schedules[ph][editingTarget.dayKey] || [];
        state.schedules[ph][editingTarget.dayKey] = list.filter((x) => x.id !== editingTarget.shiftId);
        editingTarget = null;
        saveState();
        renderSchedule();
        showToast("Turno eliminado");
        return;
      }

      // Catalog & Universal Multi-Category Comparator
      const catChip = e.target.closest("[data-cat]");
      if (catChip) {
        state.catalogCategory = catChip.getAttribute("data-cat");
        saveState();
        renderCatalog();
        return;
      }

      const presetBtn = e.target.closest("[data-cmp-preset]");
      if (presetBtn) {
        const pr = (DATA.comparePresets || []).find((x) => x.id === presetBtn.getAttribute("data-cmp-preset"));
        if (pr) {
          state.compareIds = pr.ids.slice();
          saveState();
          renderCatalog();
          document.getElementById("compare-container")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        return;
      }

      if (e.target.closest("#btn-open-custom-compare")) {
        if (state.compareIds.length < 2) {
          state.compareIds = ["m-formula-pant", "m-hexair-bib", "m-charge-midlayer"];
        }
        saveState();
        renderCatalog();
        document.getElementById("compare-container")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      const cmpBtn = e.target.closest("[data-toggle-compare]");
      if (cmpBtn) {
        const id = cmpBtn.getAttribute("data-toggle-compare");
        if (state.compareIds.includes(id)) state.compareIds = state.compareIds.filter((x) => x !== id);
        else {
          if (state.compareIds.length >= 5) state.compareIds.shift();
          state.compareIds.push(id);
        }
        saveState();
        renderCatalog();
        return;
      }

      if (e.target.closest("#btn-clear-compare")) {
        state.compareIds = [];
        saveState();
        renderCatalog();
        return;
      }

      // Copy & Speak
      const cp = e.target.closest("[data-copy-text]");
      if (cp) {
        copyText(cp.getAttribute("data-copy-text"));
        return;
      }

      const spk = e.target.closest("[data-speak-en]");
      if (spk) {
        speakEnglish(spk.getAttribute("data-speak-en"));
        return;
      }

      // Stock & Vail Queue
      const qv = e.target.closest("[data-queue-vail]");
      if (qv) {
        const pid = qv.getAttribute("data-queue-vail");
        state.quickProductId = pid;
        switchTab("stock");
        renderStockTab();
        const sel = document.getElementById("vq-prod");
        if (sel) {
          sel.value = pid;
          const p = allProducts().find((x) => x.id === pid);
          const openLink = document.getElementById("btn-open-selected-kjus");
          if (openLink && p) openLink.href = kjusUrlFor(p);
        }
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
            state.vailQueue.unshift({
              id: "vq_" + Date.now(),
              prodId: pid,
              prodName: p.name,
              sku: p.sku || "",
              size: sz,
              color: (p.defaultColors && p.defaultColors[0]) || "Ver kjus.com",
              guest: "Falta en piso BC -> pedir a Vail",
              status: "pending"
            });
          }
          showToast(`Talle ${sz} sumado para pedir a Vail`);
        }
        saveState();
        renderStockTab();
        return;
      }

      const cycVq = e.target.closest("[data-cycle-vq]");
      if (cycVq) {
        const item = state.vailQueue.find((x) => x.id === cycVq.getAttribute("data-cycle-vq"));
        if (item) {
          item.status = item.status === "ordered" ? "pending" : "ordered";
          saveState();
          renderStockTab();
        }
        return;
      }

      const delVq = e.target.closest("[data-del-vq]");
      if (delVq) {
        state.vailQueue = state.vailQueue.filter((x) => x.id !== delVq.getAttribute("data-del-vq"));
        saveState();
        renderStockTab();
        return;
      }

      // Sales Mode, Luxury Services & 22 Practice Challenges
      const sm = e.target.closest("[data-sales-mode]");
      if (sm) {
        state.salesMode = sm.getAttribute("data-sales-mode");
        saveState();
        renderSalesTab();
        return;
      }

      const srvMom = e.target.closest("[data-srv-moment]");
      if (srvMom) {
        state.serviceMoment = srvMom.getAttribute("data-srv-moment");
        saveState();
        renderLuxuryServices();
        return;
      }

      const pracCat = e.target.closest("[data-prac-cat]");
      if (pracCat) {
        state.practiceCategory = pracCat.getAttribute("data-prac-cat");
        state.practiceIndex = 0;
        saveState();
        renderPracticeSimulator();
        return;
      }

      const pickOpt = e.target.closest("[data-practice-pick]");
      if (pickOpt) {
        const list = filteredChallenges();
        const idx = ((state.practiceIndex % list.length) + list.length) % list.length;
        const ch = list[idx];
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

      if (e.target.closest("#btn-next-practice")) {
        const len = filteredChallenges().length || 1;
        state.practiceIndex = (state.practiceIndex + 1) % len;
        saveState();
        renderPracticeSimulator();
        return;
      }

      if (e.target.closest("#btn-prev-practice")) {
        const len = filteredChallenges().length || 1;
        state.practiceIndex = (state.practiceIndex - 1 + len) % len;
        saveState();
        renderPracticeSimulator();
        return;
      }

      if (e.target.closest("#btn-reset-practice")) {
        state.practiceIndex = 0;
        state.practiceScore = 0;
        state.practiceAnswered = {};
        saveState();
        renderPracticeSimulator();
        showToast("Práctica reiniciada");
        return;
      }

      const stg = e.target.closest("[data-stage]");
      if (stg) {
        state.salesStage = stg.getAttribute("data-stage");
        saveState();
        renderSalesTab();
        return;
      }
    });

    // Dynamic comparator slot changes
    document.addEventListener("change", (e) => {
      const slotSel = e.target.closest("[data-cmp-slot]");
      if (slotSel) {
        const idx = Number(slotSel.getAttribute("data-cmp-slot"));
        const newId = slotSel.value;
        if (newId) {
          state.compareIds[idx] = newId;
          saveState();
          renderCatalog();
        }
        return;
      }
      if (e.target.id === "cmp-add-slot" && e.target.value) {
        state.compareIds.push(e.target.value);
        saveState();
        renderCatalog();
      }
    });

    // Direct buttons
    document.getElementById("btn-download-ics").addEventListener("click", generateIcsFullSeason);
    document.getElementById("btn-dl-ics-2").addEventListener("click", generateIcsFullSeason);

    document.getElementById("btn-copy-sync-url").addEventListener("click", () => {
      copyText(buildShareSyncUrl(), "Link con tus datos copiado: mandátelo al iPhone y abrilo en Safari");
    });

    document.getElementById("btn-cloud-push").addEventListener("click", cloudPushGist);
    document.getElementById("btn-cloud-pull").addEventListener("click", cloudPullGist);

    document.getElementById("chk-day-before").addEventListener("change", (e) => {
      state.alertOneDayBefore = e.target.checked;
      saveState();
    });

    document.getElementById("chk-hyatt-break").addEventListener("change", (e) => {
      state.deductHyattBreak = e.target.checked;
      saveState();
      renderSchedule();
    });

    [
      ["rate-hyatt", "hyatt"],
      ["tips-hyatt", "hyattTipsPerShift"],
      ["rate-kjus", "kjus"],
      ["rate-moose", "moose"],
      ["tips-moose", "mooseTipsPerShift"]
    ].forEach(([id, key]) => {
      document.getElementById(id).addEventListener("input", (e) => {
        state.rates[key] = Number(e.target.value) || 0;
        saveState();
        renderSchedule();
      });
    });

    document.getElementById("alarm-lead").addEventListener("change", (e) => {
      state.alarmLeadMin = Number(e.target.value) || 45;
      saveState();
    });

    document.getElementById("btn-quick-share").addEventListener("click", () => {
      const sched = state.schedules[state.activePhase];
      const rows = DAYS.map((d) => {
        const t = (sched[d.key] || []).map((s) => `${s.start}-${s.end} ${JOBS[s.job].short}`).join(" + ");
        return `${d.short}: ${t || "Libre"}`;
      }).join("\n");
      copyText(rows, "Resumen semanal copiado");
    });

    // Telegram tomorrow reminder
    document.getElementById("tg-token").addEventListener("change", (e) => { state.telegram.token = e.target.value.trim(); saveState(); });
    document.getElementById("tg-chat").addEventListener("change", (e) => { state.telegram.chatId = e.target.value.trim(); saveState(); });
    document.getElementById("btn-send-telegram").addEventListener("click", async () => {
      const mt = getMountainNow();
      const tmrIdx = (mt.dayIdx + 1) % 7;
      const tmrDay = DAYS.find((d) => d.index === tmrIdx);
      const list = (state.schedules[state.activePhase][tmrDay.key] || [])
        .map((s) => `• ${s.start}–${s.end}: ${JOBS[s.job].label}`)
        .join("\n");
      const msg = `Recordatorio 1 día antes — Mañana (${tmrDay.name}):\n${list || "• Día libre"}`;
      if (!state.telegram.token || !state.telegram.chatId) {
        copyText(msg, "Recordatorio de mañana copiado (agregá Token/Chat ID si querés envío directo)");
        return;
      }
      try {
        const r = await fetch(`https://api.telegram.org/bot${state.telegram.token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: state.telegram.chatId, text: msg })
        });
        if (r.ok) showToast("Aviso de mañana enviado a Telegram");
        else showToast("Revisá Token / Chat ID");
      } catch (_) {
        copyText(msg);
      }
    });

    // Add custom product
    document.getElementById("btn-toggle-new-prod").addEventListener("click", () => {
      document.getElementById("new-prod-drawer").classList.toggle("hidden");
    });
    document.getElementById("btn-cancel-new-prod").addEventListener("click", () => {
      document.getElementById("new-prod-drawer").classList.add("hidden");
    });
    document.getElementById("btn-save-new-prod").addEventListener("click", () => {
      const name = document.getElementById("np-name").value.trim();
      if (!name) { showToast("Escribí el nombre del modelo"); return; }
      state.customProducts.unshift({
        id: "custom-" + Date.now(),
        sku: document.getElementById("np-sku").value.trim() || "BC-LOCAL",
        image: document.getElementById("np-img").value.trim() || "./icon.svg",
        name,
        category: document.getElementById("np-cat").value,
        spotlight5: false,
        priceUsd: Number(document.getElementById("np-price").value) || 0,
        warmth: Number(document.getElementById("np-warmth").value) || 3,
        warmthLabel: "Cargada en tienda BC",
        waterproof: "20K / 20K",
        defaultSizes: ["48", "50", "52", "54", "56"],
        defaultColors: ["Beaver Creek Floor"],
        insulation: document.getElementById("np-ins").value.trim() || "4-Way Stretch",
        liningTech: "Graphene / Technical",
        shellTech: "4-Way Stretch",
        keyDiffEs: document.getElementById("np-diff").value.trim() || "Agregada manualmente en Beaver Creek.",
        pitchEn: document.getElementById("np-pitch").value.trim() || "Engineered in Switzerland with full four-way stretch across every layer."
      });
      state.catalogCategory = "all";
      saveState();
      document.getElementById("new-prod-drawer").classList.add("hidden");
      renderCatalog();
      renderStockTab();
      showToast("Prenda guardada");
    });

    document.getElementById("catalog-search").addEventListener("input", (e) => {
      state.catalogSearch = e.target.value;
      renderCatalog();
    });
    document.getElementById("sales-search").addEventListener("input", (e) => {
      state.salesSearch = e.target.value;
      renderSalesTab();
    });

    // Quick stock search & select
    document.getElementById("quick-stock-search").addEventListener("input", (e) => {
      state.quickSearch = e.target.value;
      renderStockTab();
    });
    document.getElementById("quick-stock-select").addEventListener("change", (e) => {
      state.quickProductId = e.target.value;
      state.quickSearch = "";
      document.getElementById("quick-stock-search").value = "";
      saveState();
      renderStockTab();
    });
    document.getElementById("quick-size-filter").addEventListener("change", (e) => {
      state.quickSizeFilter = e.target.value;
      renderStockTab();
    });

    // Size calculator events
    document.getElementById("sz-type").addEventListener("change", populateSizeSelectorOptions);
    document.getElementById("sz-val").addEventListener("change", updateSizeCalculator);
    document.getElementById("sz-len").addEventListener("change", updateSizeCalculator);

    // Vail queue form
    document.getElementById("vq-prod").addEventListener("change", (e) => {
      const p = allProducts().find((x) => x.id === e.target.value);
      const openLink = document.getElementById("btn-open-selected-kjus");
      if (openLink && p) openLink.href = kjusUrlFor(p);
    });

    document.getElementById("btn-add-vail-queue").addEventListener("click", () => {
      const pid = document.getElementById("vq-prod").value;
      const p = allProducts().find((x) => x.id === pid) || allProducts()[0];
      const size = document.getElementById("vq-size").value;
      const color = document.getElementById("vq-color").value.trim() || (p.defaultColors && p.defaultColors[0]) || "Ver web";
      const guest = document.getElementById("vq-guest").value.trim();
      state.vailQueue.unshift({
        id: "vq_" + Date.now(),
        prodId: p.id,
        prodName: p.name,
        sku: p.sku || "",
        size,
        color,
        guest,
        status: "pending"
      });
      document.getElementById("vq-guest").value = "";
      saveState();
      renderStockTab();
      showToast("Agregado a tu lista de pedidos a Vail");
    });

    document.getElementById("btn-copy-vail-batch").addEventListener("click", () => {
      copyText(buildVailBatchMessage(), "Mensaje en inglés copiado para Vail Lionshead");
    });

    ["gm-gender", "gm-climate", "gm-golf"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderGuestMatcher);
    });

    // JSON export/import
    document.getElementById("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "beaver-creek-hub-backup.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          state = loadState();
          renderAll();
          showToast("Respaldo importado");
        } catch (_) {
          showToast("Archivo inválido");
        }
      };
      reader.readAsText(file);
    });
  }

  function renderAll() {
    applyTheme();
    switchTab(state.activeTab || "schedule");
    renderSchedule();
    renderCatalog();
    populateSizeSelectorOptions();
    renderSizeGuideTables();
    renderStockTab();
    renderSalesTab();
  }

  if (location.protocol.startsWith("http")) {
    fetch("./kjus-live-stock.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.items) {
          LIVE_STOCK = d;
          renderCatalog();
          renderStockTab();
        }
      })
      .catch(() => {});
  }

  bindEvents();
  renderAll();
  setInterval(updateClockBanner, 30000);

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();
