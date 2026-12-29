(function () {
  "use strict";

  const STORAGE_KEY = "bc_obhivion_hub_v2";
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

  const JOBS = {
    hyatt: { id: "hyatt", label: "Park Hyatt · IRD", short: "Park Hyatt", cls: "job-hyatt", location: "Park Hyatt Beaver Creek · In-Room Dining" },
    kjus:  { id: "kjus",  label: "KJUS · Boutique",  short: "KJUS",       cls: "job-kjus",  location: "KJUS Beaver Creek · 46 Avondale Ln #115" },
    moose: { id: "moose", label: "Blue Moose Pizza", short: "Blue Moose", cls: "job-moose", location: "Blue Moose Pizza · Beaver Creek Village" },
    julia: { id: "julia", label: "Julia / Libre",    short: "Julia / Off",cls: "job-julia", location: "Tiempo libre / con Julia" }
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
      schedView: "week", // week | calendar | options
      salesMode: "practice", // practice | matcher | library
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
      // Mapa por prenda y talle: { "m-capture": { "52": "vail", "50": "bc" } }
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
      const raw = localStorage.getItem(STORAGE_KEY);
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

  function shiftDurationHours(shift) {
    let mins = parseMinutes(shift.end) - parseMinutes(shift.start);
    if (mins < 0) mins += 1440;
    if (shift.job === "hyatt" && state.deductHyattBreak && mins >= 360) mins -= 30;
    return Math.max(0, mins / 60);
  }

  function formatUsd(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  function formatHours(h) {
    return (Math.round(h * 100) / 100).toString().replace(/\.0+$/, "") + " h";
  }

  function allProducts() {
    return [...DATA.products, ...(state.customProducts || [])];
  }

  // ==================== CLOCK & NEXT SHIFT ====================
  function getMountainNow() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Denver",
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
    return { dayIdx, hour, minute, totalMin: hour * 60 + minute };
  }

  function updateClockBanner() {
    const mt = getMountainNow();
    const dayObj = DAYS.find((d) => d.index === mt.dayIdx) || DAYS[0];
    const clockEl = document.getElementById("mt-clock");
    if (clockEl) {
      clockEl.textContent = `Beaver Creek · ${dayObj.short} ${String(mt.hour).padStart(2, "0")}:${String(mt.minute).padStart(2, "0")}`;
    }

    const sched = state.schedules[state.activePhase];
    let banner = "Sin turnos próximos cargados";

    for (let offset = 0; offset < 7; offset++) {
      const checkIdx = (mt.dayIdx + offset) % 7;
      const d = DAYS.find((x) => x.index === checkIdx);
      const shifts = (sched[d.key] || [])
        .filter((s) => s.job !== "julia")
        .slice()
        .sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));

      for (const s of shifts) {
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
          const when = offset === 0 ? "Hoy" : offset === 1 ? "Mañana" : d.short;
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
    ["schedule", "catalog", "sizes", "stock", "sales"].forEach((id) => {
      document.getElementById("view-" + id)?.classList.toggle("hidden", id !== tabId);
    });
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      if (btn.getAttribute("data-nav") === tabId) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
  }

  // ==================== TAB 1: SCHEDULE, REAL CALENDAR & 6 OPTIONS ====================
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

    ["week", "calendar", "options"].forEach((v) => {
      document.getElementById("sched-subview-" + v)?.classList.toggle("hidden", v !== state.schedView);
    });

    const sched = state.schedules[state.activePhase];
    const stats = computeWeekStats(sched);

    document.getElementById("schedule-ledger").innerHTML = `
      <div class="ledger-item">
        <div class="ledger-label">HORAS SEMANALES</div>
        <div class="ledger-val">${formatHours(stats.workHours)}</div>
        <div class="ledger-sub">Hyatt ${formatHours(stats.hours.hyatt)} · KJUS ${formatHours(stats.hours.kjus)}${stats.hours.moose ? ` · Moose ${formatHours(stats.hours.moose)}` : ""}</div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">SEMANA ESTIMADA</div>
        <div class="ledger-val">${formatUsd(stats.weeklyTotal)}</div>
        <div class="ledger-sub">Quincena (2 sem): <strong>${formatUsd(stats.biweeklyTotal)}</strong></div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">HYATT + KJUS</div>
        <div class="ledger-val">${formatUsd(stats.hyattTotal + stats.kjusPay)}</div>
        <div class="ledger-sub">Hyatt ${formatUsd(stats.hyattTotal)} · KJUS ${formatUsd(stats.kjusPay)}</div>
      </div>
      <div class="ledger-item">
        <div class="ledger-label">${state.activePhase === "phase1" ? "BLUE MOOSE (HASTA 5/1)" : "BLOQUES CON JULIA / LIBRE"}</div>
        <div class="ledger-val">${state.activePhase === "phase1" ? `${stats.counts.moose} turnos (${formatUsd(stats.mooseTotal)})` : `${stats.counts.julia} tardes libres`}</div>
        <div class="ledger-sub">${state.activePhase === "phase1" ? "Último día: 5 de enero" : "Salís máx 19:15 · mejor descanso"}</div>
      </div>
    `;

    // Subview A: Week Matrix
    const mt = getMountainNow();
    // Compute upcoming date for each weekday starting from today for direct Google Calendar links
    const nowLocal = new Date();
    document.getElementById("week-matrix").innerHTML = DAYS.map((d) => {
      const isToday = d.index === mt.dayIdx;
      const diffDays = (d.index - nowLocal.getDay() + 7) % 7;
      const targetDate = new Date(nowLocal.getFullYear(), nowLocal.getMonth(), nowLocal.getDate() + diffDays);
      const dayShifts = (sched[d.key] || []).slice().sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));

      let dayH = 0;
      let dayUsd = 0;
      dayShifts.forEach((s) => {
        const h = shiftDurationHours(s);
        if (s.job !== "julia") dayH += h;
        if (s.job === "hyatt") dayUsd += h * state.rates.hyatt + state.rates.hyattTipsPerShift;
        if (s.job === "kjus") dayUsd += h * state.rates.kjus;
        if (s.job === "moose") dayUsd += h * state.rates.moose + state.rates.mooseTipsPerShift;
      });

      const pills = dayShifts.length
        ? dayShifts.map((s) => {
            const j = JOBS[s.job] || JOBS.kjus;
            return `
              <button type="button" class="shift-pill ${j.cls}" data-edit-day="${d.key}" data-edit-id="${s.id}" title="${escapeAttr(s.note || "Tocá para editar")}">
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
            ${gcalHref ? `<a class="btn btn-sm" href="${gcalHref}" target="_blank" rel="noopener" title="Agendar en Google Calendar">+ GCal</a>` : ""}
            <button type="button" class="btn btn-sm" data-add-day="${d.key}">+ Turno</button>
          </div>
        </div>
      `;
    }).join("");

    // Subview B: Real 5-Week Calendar (Sun Dec 27, 2026 -> Sat Jan 30, 2027)
    renderRealCalendar();

    // Subview C: All 6 Options side by side
    renderAllOptionsCards();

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
      `Comparativa: Hasta el 5/Ene sumás ~${formatUsd(p1.weeklyTotal)}/sem (${formatHours(p1.workHours)}). Desde el 6/Ene (sin Blue Moose y haciendo tardes en KJUS a $26/h) sumás ~${formatUsd(p2.weeklyTotal)}/sem (${formatHours(p2.workHours)}) terminando a las 19:15.`;

    renderShiftEditor();
    updateClockBanner();
  }

  function renderRealCalendar() {
    const start = new Date(2026, 11, 27); // Domingo 27 Dic 2026
    const cutoffJan5 = new Date(2027, 0, 5, 23, 59, 59);
    const months = ["Dic", "Ene"];
    const heads = DAYS.map((d) => `<div class="cal-head">${d.short.toUpperCase()}</div>`).join("");
    const cells = [];

    for (let i = 0; i < 35; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const isP1 = cur <= cutoffJan5;
      const sched = isP1 ? state.schedules.phase1 : state.schedules.phase2;
      const dayObj = DAYS.find((d) => d.index === cur.getDay());
      const shifts = (sched[dayObj.key] || []).slice().sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));

      const isJan5 = cur.getFullYear() === 2027 && cur.getMonth() === 0 && cur.getDate() === 5;
      const isJan6 = cur.getFullYear() === 2027 && cur.getMonth() === 0 && cur.getDate() === 6;
      const mLabel = cur.getMonth() === 11 ? months[0] : months[1];

      const shiftBadges = shifts.map((s) => {
        const j = JOBS[s.job] || JOBS.kjus;
        return `<div class="cal-mini-shift ${j.cls}"><span class="mono">${s.start}–${s.end}</span> ${j.short}</div>`;
      }).join("");

      const firstWork = shifts.find((s) => s.job !== "julia");
      const gcal = firstWork ? `<a class="cal-gcal-link" href="${buildGoogleCalUrl(cur, firstWork)}" target="_blank" rel="noopener">+ Google Cal</a>` : "";

      cells.push(`
        <div class="cal-cell ${isJan5 || isJan6 ? "is-milestone" : ""}">
          <div class="cal-date">
            <span>${cur.getDate()} ${mLabel}</span>
            ${isJan5 ? `<span class="tag tag-accent">Fin Moose</span>` : isJan6 ? `<span class="tag">Nueva Fase</span>` : ""}
          </div>
          ${shiftBadges}
          ${gcal}
        </div>
      `);
    }

    document.getElementById("real-calendar-grid").innerHTML = `<div class="cal-grid">${heads}${cells.join("")}</div>`;
  }

  function renderAllOptionsCards() {
    const opts = buildAllOptions();
    document.getElementById("all-options-cards").innerHTML = opts.map((o) => {
      const st = computeWeekStats(o.schedule);
      const lines = DAYS.map((d) => {
        const txt = (o.schedule[d.key] || []).map((s) => `${s.start}–${s.end} ${JOBS[s.job].short}`).join(" + ");
        return `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line);font-size:0.8125rem;"><strong>${d.short}</strong><span class="mono">${txt || "Libre"}</span></div>`;
      }).join("");

      return `
        <article class="surface surface-pad" style="display:grid;gap:10px;align-content:start;">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
            <span class="tag ${o.phase === "phase1" ? "tag-accent" : ""}">${o.phase === "phase1" ? "HASTA 5 ENERO" : "DESDE 6 ENERO"}</span>
            <span class="mono" style="font-weight:600;">${formatHours(st.workHours)} · ~${formatUsd(st.weeklyTotal)}/sem</span>
          </div>
          <h3 style="font-size:1.0625rem;">${escapeHtml(o.title)}</h3>
          <p style="font-size:0.84375rem;color:var(--ink-soft);">${escapeHtml(o.desc)}</p>
          <div>${lines}</div>
          <div style="padding-top:6px;">
            <button type="button" class="btn btn-sm btn-primary" data-use-option="${o.id}">Aplicar esta opción a ${o.phase === "phase1" ? "Hasta 5 Ene" : "Desde 6 Ene"}</button>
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
    const list = state.schedules[state.activePhase][editingTarget.dayKey] || [];
    const shift = list.find((s) => s.id === editingTarget.shiftId);
    const dayObj = DAYS.find((d) => d.key === editingTarget.dayKey);
    if (!shift || !dayObj) {
      editingTarget = null;
      box.classList.add("hidden");
      return;
    }

    box.classList.remove("hidden");
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong>Editar turno · ${dayObj.name}</strong>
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
      <div style="display:flex;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-sm btn-primary" id="btn-save-shift">Guardar</button>
        <button type="button" class="btn btn-sm" id="btn-delete-shift">Eliminar bloque</button>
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

    // Exporta desde el 28 Dic 2026 hasta el 2 Feb 2027 (combinando Fase 1 hasta el 5/1 y Fase 2 desde el 6/1)
    const start = new Date(2026, 11, 28);
    const cutoffJan5 = new Date(2027, 0, 5, 23, 59, 59);
    const lead = Number(state.alarmLeadMin) || 45;

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//The Obhivion Studio//Beaver Creek Hub//ES",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:Turnos Beaver Creek (Liam)",
      "X-WR-TIMEZONE:America/Denver"
    ];

    for (let i = 0; i < 37; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const sched = cur <= cutoffJan5 ? state.schedules.phase1 : state.schedules.phase2;
      const dayObj = DAYS.find((d) => d.index === cur.getDay());
      (sched[dayObj.key] || []).forEach((s, idx) => {
        if (s.job === "julia") return;
        const j = JOBS[s.job] || JOBS.kjus;
        lines.push(
          "BEGIN:VEVENT",
          `UID:obhivion-bc-${cur.getTime()}-${idx}@liamcourtot.github.io`,
          `DTSTAMP:${fmt(new Date(), "12:00")}Z`,
          `DTSTART;TZID=America/Denver:${fmt(cur, s.start)}`,
          `DTEND;TZID=America/Denver:${fmt(cur, s.end)}`,
          `SUMMARY:${j.label} (${s.start}–${s.end})`,
          `LOCATION:${j.location}`,
          `DESCRIPTION:${(s.note || "Turno Beaver Creek").replace(/\n/g, " ")}`
        );

        // AVISO 1 DÍA ANTES (-P1D = 24 horas antes)
        if (state.alertOneDayBefore) {
          lines.push(
            "BEGIN:VALARM",
            "TRIGGER:-P1D",
            "ACTION:DISPLAY",
            `DESCRIPTION:Recordatorio (mañana): ${j.short} de ${s.start} a ${s.end}`,
            "END:VALARM"
          );
        }

        // AVISO ANTES DE ENTRAR (-PT45M)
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
    a.download = "turnos-beaver-creek-avisos-1-dia-antes.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Calendario descargado con aviso 1 día antes + " + lead + "m antes");
  }

  // ==================== TAB 2: KJUS PHOTO CATALOG ====================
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

  function renderCatalog() {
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

            <div style="display:grid;gap:8px;align-content:start;">
              <button type="button" class="btn btn-sm ${isCmp ? "btn-primary" : ""}" data-toggle-compare="${p.id}">
                ${isCmp ? "En comparador (Quitar)" : "Comparar lado a lado"}
              </button>
              <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(p.pitchEn)}">Copiar pitch EN</button>
              <button type="button" class="btn btn-sm" data-speak-en="${escapeAttr(p.pitchEn)}">Escuchar audio EN</button>
              <a class="btn btn-sm" href="${escapeAttr(kjusUrlFor(p))}" target="_blank" rel="noopener">Stock en kjus.com &nearr;</a>
              <button type="button" class="btn btn-sm" data-queue-vail="${p.id}">Pedir talle a Vail</button>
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

  function renderComparator() {
    const box = document.getElementById("compare-container");
    const items = state.compareIds.map((id) => allProducts().find((p) => p.id === id)).filter(Boolean);
    if (items.length < 2) {
      box.classList.add("hidden");
      box.innerHTML = "";
      return;
    }
    box.classList.remove("hidden");
    box.innerHTML = `
      <div style="padding:14px 16px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;">
        <strong>Comparador visual (${items.length} prendas)</strong>
        <button type="button" class="btn btn-sm" id="btn-clear-compare">Cerrar comparador</button>
      </div>
      <table class="compare-table">
        <thead>
          <tr>
            <th>MODELO</th>
            ${items.map((p) => `
              <th>
                <img class="cmp-thumb" src="${escapeAttr(p.image || "./icon.svg")}" alt="${escapeAttr(p.name)}" />
                <div><strong>${escapeHtml(p.name)}</strong></div>
                <div class="mono" style="color:var(--accent);margin-top:2px;">$${Number(p.priceUsd).toLocaleString("en-US")}</div>
              </th>
            `).join("")}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ABRIGO</td>
            ${items.map((p) => `<td>${renderWarmthPips(p.warmth)}<div style="margin-top:4px;">${escapeHtml(p.warmthLabel || "")}</div></td>`).join("")}
          </tr>
          <tr>
            <td>RELLENO</td>
            ${items.map((p) => `<td>${escapeHtml(p.insulation)}</td>`).join("")}
          </tr>
          <tr>
            <td>MEMBRANA</td>
            ${items.map((p) => `<td>${escapeHtml(p.shellTech || "")} · ${escapeHtml(p.liningTech || "")}</td>`).join("")}
          </tr>
          <tr>
            <td>DIFERENCIA</td>
            ${items.map((p) => `<td>${escapeHtml(p.keyDiffEs)}</td>`).join("")}
          </tr>
          <tr>
            <td>PITCH EN</td>
            ${items.map((p) => `<td>"${escapeHtml(p.pitchEn)}"</td>`).join("")}
          </tr>
        </tbody>
      </table>
    `;
  }

  // ==================== TAB 3: GUÍA DE TALLES (36 REGULAR, ETC.) ====================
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
        <div class="mono" style="font-size:0.75rem;opacity:0.8;">TALLE KJUS EXACTO A BUSCAR EN PERCHERO</div>
        <div class="fit-answer-big">${tagCode} · US ${row.alpha}</div>
        <div style="font-size:0.90625rem;opacity:0.92;">Para cintura US <strong>${row.usWaist} ${lenWord}</strong>: cubre cintura real ${row.waistRange} (con velcro lateral regulable) y tiro de pierna <strong>${inseam}</strong>. ${row.noteEs}.</div>
        <div style="font-size:0.84375rem;opacity:0.88;margin-top:4px;"><strong>Qué decirle en inglés:</strong> "A US ${row.usWaist.replace('"', '')} ${lenWord.toLowerCase()} maps right to our EU ${row.eu} ${lenWord}—that's a ${row.alpha} with a ${inseam.replace('"', '-inch')} inseam and built-in waist adjusters."</div>
      `;
    } else if (type === "men-jacket") {
      const row = DATA.sizeGuide.menJackets.find((r) => r.eu === eu) || DATA.sizeGuide.menJackets[3];
      out.innerHTML = `
        <div class="mono" style="font-size:0.75rem;opacity:0.8;">CAMPERA / MIDLAYER HOMBRE KJUS</div>
        <div class="fit-answer-big">EU ${row.eu} · US ${row.alpha}</div>
        <div style="font-size:0.90625rem;opacity:0.92;">Equivale a saco <strong>US ${row.usSuit}</strong> (pecho ${row.chest} · ${row.heightTip} · ${row.weightTip}). Nota: HexAir y Lasse son corte más atlético; si quiere calce relajado llevá también un talle más.</div>
        <div style="font-size:0.84375rem;opacity:0.88;margin-top:4px;"><strong>Qué decirle en inglés:</strong> "In KJUS Swiss sizing, a ${row.usSuit} jacket is an EU ${row.eu} (${row.alpha})—try this on over a thin midlayer and cross your arms forward."</div>
      `;
    } else {
      const row = DATA.sizeGuide.womenAll.find((r) => r.eu === eu) || DATA.sizeGuide.womenAll[1];
      const inseam = len === "short" ? row.shortIn : len === "long" ? row.longIn : row.regIn;
      out.innerHTML = `
        <div class="mono" style="font-size:0.75rem;opacity:0.8;">MUJER CAMPERA &amp; PANTALÓN KJUS</div>
        <div class="fit-answer-big">EU ${row.eu} ${lenWord} · (${row.usNum} / ${row.alpha})</div>
        <div style="font-size:0.90625rem;opacity:0.92;">Busto ${row.bust} · Cintura ${row.waist} · Cadera ${row.hip}. En pantalón el largo <strong>${lenWord}</strong> tiene tiro de <strong>${inseam}</strong>.</div>
        <div style="font-size:0.84375rem;opacity:0.88;margin-top:4px;"><strong>Qué decirle en inglés:</strong> "${row.usNum} is right at an EU ${row.eu} (${row.alpha}) in KJUS—and in pants we carry ${lenWord} (${inseam.replace('"', '-inch')} inseam) so the hem hits your ski boot cleanly."</div>
      `;
    }
  }

  function renderSizeGuideTables() {
    document.getElementById("tbl-men-pants").innerHTML = `
      <thead><tr><th>US Waist</th><th>Letra</th><th>KJUS EU</th><th>Short</th><th>Regular</th><th>Long</th></tr></thead>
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
      <thead><tr><th>US Mujer</th><th>Letra</th><th>KJUS EU</th><th>Cintura</th><th>Short / Reg / Long</th></tr></thead>
      <tbody>${DATA.sizeGuide.womenAll.map((r) => `
        <tr><td>${r.usNum}</td><td>${r.alpha}</td><td class="mono">EU ${r.eu}</td><td>${r.waist}</td><td>${r.shortIn} / ${r.regIn} / ${r.longIn}</td></tr>
      `).join("")}</tbody>
    `;

    document.getElementById("inseam-rules-box").innerHTML = DATA.sizeGuide.inseamRulesEs.map((r) => `
      <div style="padding-bottom:10px;border-bottom:1px solid var(--line);">
        <strong>${escapeHtml(r.label)}</strong>
        <p style="font-size:0.84375rem;color:var(--ink-soft);margin-top:2px;">Hombre: ${escapeHtml(r.menHeight)} · Mujer: ${escapeHtml(r.womenHeight)}</p>
        <p style="font-size:0.8125rem;color:var(--muted);margin-top:2px;">${escapeHtml(r.tagNote)}</p>
      </div>
    `).join("");
  }

  // ==================== TAB 4: LIVE STOCK & VAIL ORDER QUEUE ====================
  function renderStockTab() {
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
        `Última sincro automática web: ${dt.toLocaleDateString("es-AR")} · 08:00 MT`;
    }

    // Queue list
    const qBox = document.getElementById("vail-queue-list");
    if (!state.vailQueue.length) {
      qBox.innerHTML = `<p style="padding:14px 0;color:var(--muted);font-size:0.875rem;">No tenés prendas pendientes para pedir a Vail. Cuando en kjus.com veas un talle/color que acá no está, agregalo arriba o tocá un talle abajo.</p>`;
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

    // Size matrix per product
    document.getElementById("stock-matrix-list").innerHTML = allProducts().map((p) => {
      const live = LIVE_STOCK.items[p.id];
      const sizes = (live && live.allSizes && live.allSizes.length ? live.allSizes : p.defaultSizes) || ["48", "50", "52", "54", "56"];
      const colors = (live && live.colors && live.colors.length ? live.colors : p.defaultColors) || [];
      const prodMap = state.sizeStatusMap[p.id] || {};

      const pills = sizes.map((sz) => {
        // Default from live web feed if not overridden locally
        let st = prodMap[sz];
        if (!st) {
          if (live && live.sizesInStock && live.sizesInStock.length) {
            st = live.sizesInStock.includes(sz) ? "bc" : "out";
          } else {
            st = "bc";
          }
        }
        return `<button type="button" class="sz-pill" data-st="${st}" data-sz-prod="${p.id}" data-sz-val="${escapeAttr(sz)}" title="Tocá para cambiar: En BC / Pedir a Vail / Agotado">${escapeHtml(sz)}</button>`;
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

  // ==================== TAB 5: SALES COACH & ROLEPLAY SIMULATOR ====================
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

  function renderPracticeSimulator() {
    const list = DATA.practiceChallenges;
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
          <strong>${picked.correct ? "¡Respuesta nivel Luxury Advisor!" : "Ojo acá — mirá por qué conviene la otra:"}</strong>
          <p style="margin-top:4px;">${escapeHtml(picked.feedbackEs)}</p>
          ${!picked.correct ? `<p style="margin-top:6px;"><strong>Por qué gana la correcta:</strong> ${escapeHtml(winning.feedbackEs)}</p>` : ""}
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
            <button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(winning.en)}">Escuchar cómo suena en inglés</button>
            <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(winning.en)}">Copiar frase ganadora</button>
          </div>
        </div>
      `;
    }

    document.getElementById("practice-stage").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="tag tag-accent">ESCENARIO ${idx + 1} DE ${list.length}</span>
          <strong>${escapeHtml(ch.topic)}</strong>
        </div>
        <div class="mono" style="font-size:0.8125rem;color:var(--muted);">
          Aciertos: <strong>${state.practiceScore}/${answeredCount}</strong>
          <button type="button" class="btn btn-sm" id="btn-reset-practice" style="margin-left:8px;">Reiniciar</button>
        </div>
      </div>

      <p style="font-size:0.84375rem;color:var(--muted);margin-bottom:6px;">Contexto: ${escapeHtml(ch.contextEs)}</p>
      <div class="paper-block" style="margin-bottom:14px;">
        <div class="mono" style="font-size:0.75rem;color:var(--muted);margin-bottom:4px;">EL GUEST TE DICE EN INGLÉS:</div>
        <p style="font-size:1.125rem;font-weight:600;letter-spacing:-0.015em;">"${escapeHtml(ch.guestEn)}"</p>
        <button type="button" class="btn btn-sm" style="margin-top:10px;" data-speak-en="${escapeAttr(ch.guestEn)}">Escuchar al guest</button>
      </div>

      <div class="mono" style="font-size:0.75rem;color:var(--muted);">ELEGÍ QUÉ LE RESPONDERÍAS VOS:</div>
      <div>${optsHtml}</div>
      ${feedbackHtml}

      <div style="display:flex;justify-content:space-between;margin-top:18px;padding-top:14px;border-top:1px solid var(--line);">
        <button type="button" class="btn btn-sm" id="btn-prev-practice">&larr; Anterior</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-next-practice">Siguiente situación &rarr;</button>
      </div>
    `;
  }

  function renderGuestMatcher() {
    const gender = document.getElementById("gm-gender").value;
    const climate = document.getElementById("gm-climate").value;
    const golf = document.getElementById("gm-golf").value;

    let picks = "";
    let phrase = "";

    if (gender === "women") {
      if (climate === "vip-luxury") {
        picks = "1° Women's Cashmere Tech ($2,999) · 2° Women's Capture Down ($1,499)";
        phrase = "Let me show you our crown jewel—genuine Italian cashmere laminated to a 20K waterproof membrane with goose down.";
      } else if (climate === "cold-sensitive") {
        picks = "1° Women's Capture Down ($1,499) · 2° Women's Arabella ($1,199)";
        phrase = "Coming from warmer weather, slip into the Capture—700-fill down and Graphene keep you cozy on windy lifts while still stretching four ways.";
      } else {
        picks = "1° Women's Formula ($1,099) + Women's Formula Pant ($599) + Neila Midlayer ($249)";
        phrase = "Try our signature Women's Formula on for ten seconds—every layer stretches four ways for a tailored, never-bulky silhouette.";
      }
    } else {
      if (climate === "vip-luxury") {
        picks = "1° Men's Verbier Luxe ($1,999 · Loro Piana Wool) · 2° Men's Frozen Smoke ($1,699 · Aerogel)";
        phrase = "Let me put you in our Verbier Luxe—crafted from Italian Loro Piana merino wool with a 20K/30K stretch membrane and 750-fill goose down.";
      } else if (climate === "cold-sensitive") {
        picks = "1° Men's Capture ($1,599 · 700 Down) · 2° Men's Frozen Smoke ($1,699 · Aerogel)";
        phrase = "Since chairlifts here hit cold when you're visiting from warm weather, try the Capture—true 700-fill down warmth with full four-way stretch and a Graphene battery-saving phone pocket.";
      } else if (climate === "runs-hot") {
        picks = "1° Men's HexAir Edge ($1,499 · Polartec Alpha) · 2° Men's Lasse Airflow ($1,399)";
        phrase = "Since you ski hard and hate overheating, try the HexAir Edge—Polartec Alpha and VaporTemp release sweat vapor continuously so you never chill on the lift.";
      } else {
        picks = "1° Men's Formula ($1,099) · 2° Men's Cirque ($1,299) + Formula Pant ($599)";
        phrase = "Slip into our flagship Formula for ten seconds—the outer shell, insulation, and Graphene lining all stretch four ways together.";
      }
    }

    const extra = golf === "yes"
      ? `<p style="margin-top:8px;"><strong>Cruce a Golf (10 meses al año en su casa):</strong> Mostrale la <em>Pro 3L 3.0 Rain Jacket ($579)</em> o el <em>Golf Vest ($399)</em>: "By the way, feel how silent our four-way stretch golf rain jacket is in a backswing."</p>`
      : `<p style="margin-top:8px;"><strong>Conjunto completo en probador:</strong> Sumale <em>Formula Pant ($599 · recordá: 36 Reg = EU 52)</em> + <em>Charge Midlayer ($249)</em>.</p>`;

    document.getElementById("gm-recommendation").innerHTML = `
      <p><strong>Qué bajar de la percha:</strong> ${picks}</p>
      <p style="margin-top:6px;"><strong>Qué decirle en inglés:</strong> "${escapeHtml(phrase)}"</p>
      ${extra}
      <div style="margin-top:10px;display:flex;gap:8px;">
        <button type="button" class="btn btn-sm btn-primary" data-speak-en="${escapeAttr(phrase)}">Escuchar frase EN</button>
        <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(phrase)}">Copiar</button>
      </div>
    `;
  }

  function renderSalesTab() {
    document.querySelectorAll("[data-sales-mode]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-sales-mode") === state.salesMode));
    });
    ["practice", "matcher", "library"].forEach((m) => {
      document.getElementById("sales-subview-" + m)?.classList.toggle("hidden", m !== state.salesMode);
    });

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

      const phaseBtn = e.target.closest("[data-phase]");
      if (phaseBtn) {
        state.activePhase = phaseBtn.getAttribute("data-phase");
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

      const useOpt = e.target.closest("[data-use-option]");
      if (useOpt) {
        const opt = buildAllOptions().find((o) => o.id === useOpt.getAttribute("data-use-option"));
        if (opt) {
          state.schedules[opt.phase] = clone(opt.schedule);
          state.activePhase = opt.phase;
          state.schedView = "week";
          saveState();
          renderSchedule();
          showToast("Opción aplicada a tu agenda");
        }
        return;
      }

      const editPill = e.target.closest("[data-edit-day]");
      if (editPill) {
        editingTarget = {
          dayKey: editPill.getAttribute("data-edit-day"),
          shiftId: editPill.getAttribute("data-edit-id")
        };
        renderShiftEditor();
        document.getElementById("shift-editor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      const addDay = e.target.closest("[data-add-day]");
      if (addDay) {
        const dayKey = addDay.getAttribute("data-add-day");
        const list = state.schedules[state.activePhase][dayKey] || [];
        const ns = {
          id: "sh_" + Date.now(),
          job: list.some((s) => s.job === "hyatt") ? "kjus" : "hyatt",
          start: list.length ? "15:15" : "06:30",
          end: list.length ? "19:15" : "15:00",
          note: ""
        };
        list.push(ns);
        state.schedules[state.activePhase][dayKey] = list;
        editingTarget = { dayKey, shiftId: ns.id };
        saveState();
        renderSchedule();
        return;
      }

      if (e.target.closest("#btn-close-editor")) {
        editingTarget = null;
        renderShiftEditor();
        return;
      }

      if (e.target.closest("#btn-save-shift") && editingTarget) {
        const list = state.schedules[state.activePhase][editingTarget.dayKey] || [];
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
        showToast("Turno guardado");
        return;
      }

      if (e.target.closest("#btn-delete-shift") && editingTarget) {
        const list = state.schedules[state.activePhase][editingTarget.dayKey] || [];
        state.schedules[state.activePhase][editingTarget.dayKey] = list.filter((x) => x.id !== editingTarget.shiftId);
        editingTarget = null;
        saveState();
        renderSchedule();
        showToast("Turno eliminado");
        return;
      }

      // Catalog
      const catChip = e.target.closest("[data-cat]");
      if (catChip) {
        state.catalogCategory = catChip.getAttribute("data-cat");
        saveState();
        renderCatalog();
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

      if (e.target.closest("#btn-compare-top5")) {
        state.compareIds = ["m-formula", "m-hexair-edge", "m-capture", "m-frozen-smoke", "m-verbier-luxe"];
        saveState();
        renderCatalog();
        document.getElementById("compare-container")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
        switchTab("stock");
        const sel = document.getElementById("vq-prod");
        if (sel) {
          sel.value = pid;
          const p = allProducts().find((x) => x.id === pid);
          const openLink = document.getElementById("btn-open-selected-kjus");
          if (openLink && p) openLink.href = kjusUrlFor(p);
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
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
          showToast(`Talle ${sz} marcado para pedir a Vail`);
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

      // Sales Mode & Practice
      const sm = e.target.closest("[data-sales-mode]");
      if (sm) {
        state.salesMode = sm.getAttribute("data-sales-mode");
        saveState();
        renderSalesTab();
        return;
      }

      const pickOpt = e.target.closest("[data-practice-pick]");
      if (pickOpt) {
        const list = DATA.practiceChallenges;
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
        state.practiceIndex = (state.practiceIndex + 1) % DATA.practiceChallenges.length;
        saveState();
        renderPracticeSimulator();
        return;
      }

      if (e.target.closest("#btn-prev-practice")) {
        state.practiceIndex = (state.practiceIndex - 1 + DATA.practiceChallenges.length) % DATA.practiceChallenges.length;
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
      a.download = "beaver-creek-obhivion-backup.json";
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

  // Load daily synced KJUS stock JSON over HTTP(S)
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
