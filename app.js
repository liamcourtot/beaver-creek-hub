(function () {
  "use strict";

  const STORAGE_KEY = "bc_hub_liam_v1";
  const DATA = window.BC_HUB_DATA;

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

  function buildPresets() {
    return {
      // Fase 1: Hasta 5 Ene (2 turnos Blue Moose + tardes KJUS + tiempo con Julia)
      p1_2moose: {
        sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Día completo KJUS (Off Hyatt)" }],
        mon: [
          { id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "Salís a las 4 PM para estar con Julia" },
          { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Tarde y cena con Julia" }
        ],
        tue: [
          { id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "Horario cambiado con compañera (antes 11–20)" },
          { id: "tu2", job: "moose", start: "16:00", end: "21:30", note: "Turno 1 Blue Moose (podés salir un poco antes)" }
        ],
        wed: [
          { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "w2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde en KJUS ($26/h y dormís temprano)" }
        ],
        thu: [
          { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "th2", job: "moose", start: "16:00", end: "21:30", note: "Turno 2 Blue Moose (último paycheck hasta 5/1)" }
        ],
        fri: [
          { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "f2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde en KJUS + noche libre con Julia" }
        ],
        sat: [
          { id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "sa2", job: "julia", start: "15:30", end: "21:00", note: "Descanso / Julia (o sumá 3er turno si querés)" }
        ]
      },
      // Fase 1 alternativa: 3 turnos Blue Moose
      p1_3moose: {
        sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Día completo KJUS" }],
        mon: [
          { id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "KJUS hasta las 4 PM" },
          { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Tarde libre con Julia" }
        ],
        tue: [
          { id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "tu2", job: "moose", start: "16:00", end: "21:30", note: "Turno 1 Blue Moose" }
        ],
        wed: [
          { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "w2", job: "kjus", start: "15:15", end: "19:00", note: "Tarde KJUS" }
        ],
        thu: [
          { id: "th1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "th2", job: "moose", start: "16:00", end: "21:30", note: "Turno 2 Blue Moose" }
        ],
        fri: [
          { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "f2", job: "julia", start: "15:30", end: "21:00", note: "Tarde/noche con Julia para recuperar sueño" }
        ],
        sat: [
          { id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "sa2", job: "moose", start: "16:00", end: "21:30", note: "Turno 3 Blue Moose (última semana)" }
        ]
      },
      // Fase 2: Desde 6 Ene (Solo Park Hyatt + KJUS, equilibrado con Julia)
      p2_balanced: {
        sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Full day KJUS" }],
        mon: [
          { id: "m1", job: "kjus", start: "09:45", end: "16:00", note: "KJUS hasta las 4 PM" },
          { id: "m2", job: "julia", start: "16:15", end: "21:30", note: "Tarde/noche fija con Julia" }
        ],
        tue: [
          { id: "tu1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "tu2", job: "julia", start: "15:30", end: "20:30", note: "Tarde libre / descanso temprano" }
        ],
        wed: [
          { id: "w1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "w2", job: "kjus", start: "15:15", end: "19:15", note: "Tarde cierre KJUS (4h a $26/h)" }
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
          { id: "sa2", job: "kjus", start: "15:15", end: "19:15", note: "Sábado tarde pico en KJUS" }
        ]
      },
      // Fase 2 alternativa: Máximo ingreso KJUS + Hyatt (4 tardes KJUS + Lunes completo)
      p2_max: {
        sun: [{ id: "s1", job: "kjus", start: "09:45", end: "19:00", note: "Full day KJUS" }],
        mon: [{ id: "m1", job: "kjus", start: "09:45", end: "18:30", note: "Lunes largo en KJUS + cena con Julia" }],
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
          { id: "th2", job: "julia", start: "15:30", end: "21:00", note: "Tarde libre con Julia / recuperar sueño" }
        ],
        fri: [
          { id: "f1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "f2", job: "kjus", start: "15:15", end: "19:30", note: "Viernes tarde en KJUS" }
        ],
        sat: [
          { id: "sa1", job: "hyatt", start: "06:30", end: "15:00", note: "In-Room Dining" },
          { id: "sa2", job: "kjus", start: "15:15", end: "19:30", note: "Sábado tarde en KJUS" }
        ]
      }
    };
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function defaultState() {
    const presets = buildPresets();
    return {
      activeTab: "schedule",
      activePhase: "phase1",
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
        phase1: clone(presets.p1_2moose),
        phase2: clone(presets.p2_balanced)
      },
      customProducts: [],
      compareIds: ["m-formula", "m-capture", "m-frozen-smoke"],
      catalogCategory: "spotlight5",
      catalogSearch: "",
      salesStage: "all",
      salesSearch: "",
      stockNotes: {
        "m-formula": { status: "bc-ok", note: "Talles 50–54 en piso BC" },
        "m-hexair-edge": { status: "bc-ok", note: "Chequear 52 en backstock" },
        "m-capture": { status: "bc-low", note: "Muy pedida por pluma 700 + stretch" },
        "m-frozen-smoke": { status: "bc-low", note: "Orange Label · pocas unidades por talle" },
        "m-verbier-luxe": { status: "vail", note: "Si falta talle en BC, consultar Vail Lionshead" }
      },
      telegram: {
        token: "",
        chatId: ""
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        rates: { ...base.rates, ...(parsed.rates || {}) },
        schedules: { ...base.schedules, ...(parsed.schedules || {}) },
        stockNotes: { ...base.stockNotes, ...(parsed.stockNotes || {}) },
        telegram: { ...base.telegram, ...(parsed.telegram || {}) }
      };
    } catch (_) {
      return defaultState();
    }
  }

  let state = loadState();
  let editingTarget = null; // { dayKey, shiftId }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("visible"), 2400);
  }

  function parseMinutes(hhmm) {
    const [h, m] = (hhmm || "00:00").split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  function shiftDurationHours(shift) {
    let mins = parseMinutes(shift.end) - parseMinutes(shift.start);
    if (mins < 0) mins += 24 * 60;
    if (shift.job === "hyatt" && state.deductHyattBreak && mins >= 360) {
      mins -= 30;
    }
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

  // ==================== MOUNTAIN TIME CLOCK & NEXT SHIFT ====================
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
    const hh = String(mt.hour).padStart(2, "0");
    const mm = String(mt.minute).padStart(2, "0");
    const dayObj = DAYS.find((d) => d.index === mt.dayIdx) || DAYS[0];
    const clockEl = document.getElementById("mt-clock");
    if (clockEl) clockEl.textContent = `Beaver Creek · ${dayObj.short} ${hh}:${mm}`;

    const sched = state.schedules[state.activePhase];
    let banner = "Sin turnos laborales próximos";

    // Check current or upcoming shift within next 7 days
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
          const rh = Math.floor(rem / 60);
          const rm = rem % 60;
          banner = `En turno: ${JOBS[s.job].short} (salís en ${rh}h ${rm}m · ${s.end})`;
          offset = 99;
          break;
        }
        if (offset > 0 || sMin > mt.totalMin) {
          const diff = offset * 1440 + sMin - mt.totalMin;
          const dh = Math.floor(diff / 60);
          const dm = diff % 60;
          const whenLabel = offset === 0 ? "Hoy" : offset === 1 ? "Mañana" : d.short;
          banner = `Próximo: ${JOBS[s.job].short} · ${whenLabel} ${s.start} (en ${dh}h ${dm}m)`;
          offset = 99;
          break;
        }
      }
    }
    const bannerEl = document.getElementById("next-shift-banner");
    if (bannerEl) bannerEl.textContent = banner;
  }

  // ==================== NAVIGATION ====================
  function switchTab(tabId) {
    state.activeTab = tabId;
    saveState();
    ["schedule", "catalog", "stock", "sales"].forEach((id) => {
      const sec = document.getElementById("view-" + id);
      if (sec) sec.classList.toggle("hidden", id !== tabId);
    });
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      if (btn.getAttribute("data-nav") === tabId) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  // ==================== TAB 1: SCHEDULE RENDERING ====================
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

    const hyattBase = hours.hyatt * state.rates.hyatt;
    const hyattTips = counts.hyatt * state.rates.hyattTipsPerShift;
    const kjusPay = hours.kjus * state.rates.kjus;
    const mooseBase = hours.moose * state.rates.moose;
    const mooseTips = counts.moose * state.rates.mooseTipsPerShift;

    const workHours = hours.hyatt + hours.kjus + hours.moose;
    const weeklyTotal = hyattBase + hyattTips + kjusPay + mooseBase + mooseTips;
    return {
      hours,
      counts,
      workHours,
      hyattTotal: hyattBase + hyattTips,
      kjusPay,
      mooseTotal: mooseBase + mooseTips,
      weeklyTotal,
      biweeklyTotal: weeklyTotal * 2
    };
  }

  function renderSchedule() {
    document.querySelectorAll("[data-phase]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-phase") === state.activePhase));
    });

    const sched = state.schedules[state.activePhase];
    const stats = computeWeekStats(sched);

    // Ledger bar
    const ledger = document.getElementById("schedule-ledger");
    ledger.innerHTML = `
      <div class="ledger-cell">
        <div class="ledger-label">Horas de trabajo / sem</div>
        <div class="ledger-val">${formatHours(stats.workHours)}</div>
        <div class="ledger-sub">Hyatt ${formatHours(stats.hours.hyatt)} · KJUS ${formatHours(stats.hours.kjus)}${stats.hours.moose > 0 ? ` · Moose ${formatHours(stats.hours.moose)}` : ""}</div>
      </div>
      <div class="ledger-cell">
        <div class="ledger-label">Estimado semanal (bruto + tips)</div>
        <div class="ledger-val">${formatUsd(stats.weeklyTotal)}</div>
        <div class="ledger-sub">Paycheck 2 semanas: <strong>${formatUsd(stats.biweeklyTotal)}</strong></div>
      </div>
      <div class="ledger-cell">
        <div class="ledger-label">Park Hyatt + KJUS</div>
        <div class="ledger-val">${formatUsd(stats.hyattTotal + stats.kjusPay)}</div>
        <div class="ledger-sub">Hyatt ${formatUsd(stats.hyattTotal)} · KJUS ${formatUsd(stats.kjusPay)}</div>
      </div>
      <div class="ledger-cell">
        <div class="ledger-label">${state.activePhase === "phase1" ? "Blue Moose (hasta 5/Ene)" : "Tardes libres / Julia"}</div>
        <div class="ledger-val">${state.activePhase === "phase1" ? `${stats.counts.moose} turnos (${formatUsd(stats.mooseTotal)})` : `${stats.counts.julia} bloques libres`}</div>
        <div class="ledger-sub">${state.activePhase === "phase1" ? "Terminás el 5 de enero" : "Salís a las 19:15 máx · dormís bien"}</div>
      </div>
    `;

    // Presets bar
    const presetWrap = document.getElementById("preset-buttons");
    if (state.activePhase === "phase1") {
      presetWrap.innerHTML = `
        <button type="button" class="btn btn-sm" data-apply-preset="p1_2moose">Plantilla: 2 turnos Moose + Julia (Ideal)</button>
        <button type="button" class="btn btn-sm" data-apply-preset="p1_3moose">Plantilla: 3 turnos Moose</button>
        <button type="button" class="btn btn-sm" id="btn-tue-swap">Alternar Martes Hyatt (06:30–15 vs 11–20)</button>
      `;
    } else {
      presetWrap.innerHTML = `
        <button type="button" class="btn btn-sm" data-apply-preset="p2_balanced">Plantilla: Hyatt + 3 tardes KJUS + Julia</button>
        <button type="button" class="btn btn-sm" data-apply-preset="p2_max">Plantilla: Hyatt + 4 tardes KJUS ($ Máximo)</button>
      `;
    }

    // Matrix
    const mt = getMountainNow();
    const matrix = document.getElementById("week-matrix");
    matrix.innerHTML = DAYS.map((d) => {
      const isToday = d.index === mt.dayIdx;
      const dayShifts = (sched[d.key] || []).slice().sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));
      let dayWorkH = 0;
      let dayUsd = 0;
      dayShifts.forEach((s) => {
        const h = shiftDurationHours(s);
        if (s.job !== "julia") dayWorkH += h;
        if (s.job === "hyatt") dayUsd += h * state.rates.hyatt + state.rates.hyattTipsPerShift;
        if (s.job === "kjus") dayUsd += h * state.rates.kjus;
        if (s.job === "moose") dayUsd += h * state.rates.moose + state.rates.mooseTipsPerShift;
      });

      const pillsHtml = dayShifts.length
        ? dayShifts.map((s) => {
            const j = JOBS[s.job] || JOBS.kjus;
            return `
              <button type="button" class="shift-pill ${j.cls}" data-edit-day="${d.key}" data-edit-id="${s.id}" title="${escapeHtml(s.note || "")}">
                <span class="shift-dot"></span>
                <span class="tabular">${s.start}–${s.end}</span>
                <span>${j.short}</span>
              </button>
            `;
          }).join("")
        : `<span style="font-size:0.8125rem;color:var(--ink-muted);">Día sin bloques asignados</span>`;

      return `
        <div class="day-row ${isToday ? "is-today" : ""}">
          <div>
            <div class="day-name">
              <span>${d.name}</span>
              ${isToday ? `<span class="today-badge">HOY</span>` : ""}
            </div>
            <div class="day-sub">${d.hyattOff ? "Off Park Hyatt" : "Día Hyatt"}</div>
          </div>
          <div class="shifts-track">${pillsHtml}</div>
          <div class="day-metrics tabular">
            <strong>${formatHours(dayWorkH)}</strong> · ~${formatUsd(dayUsd)}
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-sm" data-add-day="${d.key}">+ Bloque</button>
          </div>
        </div>
      `;
    }).join("");

    // Rates inputs sync
    document.getElementById("chk-hyatt-break").checked = Boolean(state.deductHyattBreak);
    document.getElementById("rate-hyatt").value = state.rates.hyatt;
    document.getElementById("tips-hyatt").value = state.rates.hyattTipsPerShift;
    document.getElementById("rate-kjus").value = state.rates.kjus;
    document.getElementById("rate-moose").value = state.rates.moose;
    document.getElementById("tips-moose").value = state.rates.mooseTipsPerShift;
    document.getElementById("alarm-lead").value = String(state.alarmLeadMin);
    document.getElementById("tg-token").value = state.telegram.token || "";
    document.getElementById("tg-chat").value = state.telegram.chatId || "";

    // Insight note comparing Phase 1 vs Phase 2
    const p1Stats = computeWeekStats(state.schedules.phase1);
    const p2Stats = computeWeekStats(state.schedules.phase2);
    const noteEl = document.getElementById("phase-insight-note");
    noteEl.textContent = `Comparativa real: Hasta el 5/Ene hacés ~${formatUsd(p1Stats.weeklyTotal)}/sem (${formatHours(p1Stats.workHours)}). Desde el 6/Ene sin Blue Moose y sumando tardes en KJUS ($26/h) hacés ~${formatUsd(p2Stats.weeklyTotal)}/sem (${formatHours(p2Stats.workHours)}) saliendo a las 19:15 en vez de las 22:00.`;

    renderShiftEditor();
    updateClockBanner();
  }

  function renderShiftEditor() {
    const box = document.getElementById("shift-editor");
    if (!editingTarget) {
      box.classList.add("hidden");
      box.innerHTML = "";
      return;
    }
    const sched = state.schedules[state.activePhase];
    const list = sched[editingTarget.dayKey] || [];
    const shift = list.find((s) => s.id === editingTarget.shiftId);
    const dayObj = DAYS.find((d) => d.key === editingTarget.dayKey);
    if (!shift || !dayObj) {
      editingTarget = null;
      box.classList.add("hidden");
      return;
    }

    box.classList.remove("hidden");
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
        <strong style="font-size:0.875rem;">Editar bloque · ${dayObj.name}</strong>
        <button type="button" class="btn btn-sm" id="btn-close-editor">Cerrar</button>
      </div>
      <div class="form-grid">
        <div>
          <label class="field-label" for="ed-job">Trabajo / Actividad</label>
          <select class="select" id="ed-job">
            <option value="hyatt" ${shift.job === "hyatt" ? "selected" : ""}>Park Hyatt · IRD ($17 + tips)</option>
            <option value="kjus" ${shift.job === "kjus" ? "selected" : ""}>KJUS · Beaver Creek ($26/h)</option>
            <option value="moose" ${shift.job === "moose" ? "selected" : ""}>Blue Moose Pizza ($16 + tips)</option>
            <option value="julia" ${shift.job === "julia" ? "selected" : ""}>Tiempo con Julia / Libre</option>
          </select>
        </div>
        <div>
          <label class="field-label" for="ed-start">Entrada</label>
          <input class="input tabular" id="ed-start" type="time" value="${shift.start}" />
        </div>
        <div>
          <label class="field-label" for="ed-end">Salida</label>
          <input class="input tabular" id="ed-end" type="time" value="${shift.end}" />
        </div>
        <div>
          <label class="field-label" for="ed-note">Nota rápida</label>
          <input class="input" id="ed-note" type="text" value="${escapeHtml(shift.note || "")}" placeholder="Ej: Salir 4 PM con Julia" />
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-sm btn-primary" id="btn-save-shift">Guardar cambios</button>
        <button type="button" class="btn btn-sm" id="btn-delete-shift" style="color:var(--accent);">Eliminar bloque</button>
      </div>
    `;
  }

  // ==================== ICS CALENDAR ALARMS GENERATOR ====================
  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatIcsLocal(dateObj, hhmm) {
    const [hh, mm] = hhmm.split(":").map(Number);
    const y = dateObj.getFullYear();
    const m = pad2(dateObj.getMonth() + 1);
    const d = pad2(dateObj.getDate());
    return `${y}${m}${d}T${pad2(hh)}${pad2(mm)}00`;
  }

  function generateIcs() {
    const isP1 = state.activePhase === "phase1";
    // Phase 1: Dec 28, 2026 -> Jan 5, 2027. Phase 2: Jan 6, 2027 -> Feb 2, 2027 (4 weeks)
    const startDate = isP1 ? new Date(2026, 11, 28) : new Date(2027, 0, 6);
    const totalDays = isP1 ? 9 : 28;
    const sched = state.schedules[state.activePhase];
    const lead = Number(state.alarmLeadMin) || 45;

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Beaver Creek Hub//Liam Schedule//ES",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:Turnos Beaver Creek",
      "X-WR-TIMEZONE:America/Denver"
    ];

    for (let i = 0; i < totalDays; i++) {
      const cur = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      const dayObj = DAYS.find((d) => d.index === cur.getDay());
      const shifts = sched[dayObj.key] || [];
      shifts.forEach((s, idx) => {
        if (s.job === "julia") return; // No despertar con alarma los bloques libres
        const jobInfo = JOBS[s.job] || JOBS.kjus;
        const dtStart = formatIcsLocal(cur, s.start);
        const dtEnd = formatIcsLocal(cur, s.end);
        const uid = `bchub-${state.activePhase}-${cur.getTime()}-${idx}@beavercreek.local`;
        lines.push(
          "BEGIN:VEVENT",
          `UID:${uid}`,
          `DTSTAMP:${formatIcsLocal(new Date(), "12:00")}Z`,
          `DTSTART;TZID=America/Denver:${dtStart}`,
          `DTEND;TZID=America/Denver:${dtEnd}`,
          `SUMMARY:${jobInfo.label} (${s.start}–${s.end})`,
          `LOCATION:${jobInfo.location}`,
          `DESCRIPTION:${(s.note || "Turno Beaver Creek").replace(/\n/g, " ")}`,
          "BEGIN:VALARM",
          `TRIGGER:-PT${lead}M`,
          "ACTION:DISPLAY",
          `DESCRIPTION:En ${lead} min entrás a ${jobInfo.short} (${s.start})`,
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
    a.download = isP1 ? "turnos-beaver-creek-hasta-5-ene.ics" : "turnos-beaver-creek-desde-6-ene.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Archivo .ics listo: abrilo para activar las alarmas en tu iPhone");
  }

  function buildScheduleSummaryText() {
    const stats = computeWeekStats(state.schedules[state.activePhase]);
    const title = state.activePhase === "phase1"
      ? "Turnos Beaver Creek (Hasta 5 Ene)"
      : "Turnos Beaver Creek (Desde 6 Ene · Hyatt + KJUS)";
    const rows = DAYS.map((d) => {
      const list = (state.schedules[state.activePhase][d.key] || [])
        .slice()
        .sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start))
        .map((s) => `${s.start}-${s.end} ${JOBS[s.job].short}`)
        .join(" + ");
      return `${d.short}: ${list || "Libre"}`;
    });
    return `${title}\n${rows.join("\n")}\nTotal: ${formatHours(stats.workHours)} · ~${formatUsd(stats.weeklyTotal)}/sem`;
  }

  // ==================== TAB 2: KJUS CATALOG & COMPARATOR ====================
  function renderWarmthPips(n) {
    let out = `<span class="warmth-meter" title="Nivel de abrigo ${n}/5">`;
    for (let i = 1; i <= 5; i++) {
      out += `<span class="warmth-pip ${i <= n ? "on" : ""}"></span>`;
    }
    out += `</span>`;
    return out;
  }

  function renderCatalog() {
    document.querySelectorAll("[data-cat]").forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.getAttribute("data-cat") === state.catalogCategory));
    });

    const q = (state.catalogSearch || "").trim().toLowerCase();
    const list = allProducts().filter((p) => {
      if (state.catalogCategory === "spotlight5" && !p.spotlight5) return false;
      if (state.catalogCategory !== "all" && state.catalogCategory !== "spotlight5" && p.category !== state.catalogCategory) {
        return false;
      }
      if (!q) return true;
      const hay = `${p.name} ${p.aliasNote || ""} ${p.insulation} ${p.liningTech || ""} ${p.shellTech || ""} ${p.keyDiffEs} ${p.pitchEn}`.toLowerCase();
      return hay.includes(q);
    });

    const container = document.getElementById("catalog-list");
    if (!list.length) {
      container.innerHTML = `<div class="sheet-pad" style="color:var(--ink-muted);">No hay prendas para ese filtro. Probá con «Todas» o limpiá el buscador.</div>`;
    } else {
      container.innerHTML = list.map((p) => {
        const isCompared = state.compareIds.includes(p.id);
        const sn = state.stockNotes[p.id] || { status: "bc-ok", note: "" };
        const stockLabel = sn.status === "bc-low" ? "Pocas en BC" : sn.status === "vail" ? "Consultar Vail" : "En piso BC";
        const stockCls = sn.status === "bc-low" ? "stock-bc-low" : sn.status === "vail" ? "stock-vail" : "stock-bc-ok";

        return `
          <article class="product-item">
            <div>
              <h3 class="prod-title">${escapeHtml(p.name)}</h3>
              ${p.aliasNote ? `<div style="font-size:0.75rem;color:var(--accent);font-weight:600;margin-top:2px;">${escapeHtml(p.aliasNote)}</div>` : ""}
              <div class="prod-price tabular">$${Number(p.priceUsd).toLocaleString("en-US")}</div>
              ${renderWarmthPips(p.warmth)}
              <div style="font-size:0.75rem;color:var(--ink-muted);margin-top:3px;">${escapeHtml(p.warmthLabel || "")}</div>
              <div class="badge-row">
                ${p.spotlight5 ? `<span class="tag tag-spotlight">Top 5 Clave</span>` : ""}
                <span class="tag tabular">${escapeHtml(p.waterproof || "20K/20K")}</span>
                <span class="tag ${stockCls}">${stockLabel}</span>
              </div>
            </div>

            <div>
              <div style="font-size:0.8125rem;color:var(--ink-secondary);">
                <strong>Relleno / Tech:</strong> ${escapeHtml(p.insulation)} · ${escapeHtml(p.liningTech || "")}
              </div>
              <div style="font-size:0.8125rem;color:var(--ink-primary);margin-top:6px;">
                <strong>Diferencia clave:</strong> ${escapeHtml(p.keyDiffEs)}
              </div>
              <div style="font-size:0.8125rem;color:var(--ink-muted);margin-top:4px;">
                <strong>Cliente ideal:</strong> ${escapeHtml(p.guestProfileEs || "")}
              </div>
              <div class="pitch-box">
                <strong>Qué decirle en inglés:</strong> "${escapeHtml(p.pitchEn)}"
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;justify-content:flex-start;">
              <button type="button" class="btn btn-sm ${isCompared ? "btn-primary" : ""}" data-toggle-compare="${p.id}">
                ${isCompared ? "En comparador (Quitar)" : "Comparar lado a lado"}
              </button>
              <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(p.pitchEn)}">
                Copiar pitch EN
              </button>
              <button type="button" class="btn btn-sm" data-ask-vail="${p.id}">
                Pedir talle a Vail
              </button>
            </div>
          </article>
        `;
      }).join("");
    }

    renderComparator();
    renderTechDictionary();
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
      <div style="padding:12px 14px;border-bottom:1px solid var(--border-hairline);display:flex;align-items:center;justify-content:space-between;">
        <strong style="font-size:0.875rem;">Comparador rápido en mostrador (${items.length} prendas)</strong>
        <button type="button" class="btn btn-sm" id="btn-clear-compare">Ocultar comparador</button>
      </div>
      <table class="compare-table">
        <thead>
          <tr>
            <th>Atributo</th>
            ${items.map((p) => `<th><strong>${escapeHtml(p.name)}</strong><div class="tabular" style="color:var(--accent);margin-top:2px;">$${Number(p.priceUsd).toLocaleString("en-US")}</div></th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Abrigo</td>
            ${items.map((p) => `<td>${renderWarmthPips(p.warmth)}<div>${escapeHtml(p.warmthLabel || "")}</div></td>`).join("")}
          </tr>
          <tr>
            <td>Aislamiento</td>
            ${items.map((p) => `<td>${escapeHtml(p.insulation)}</td>`).join("")}
          </tr>
          <tr>
            <td>Exterior / Forro</td>
            ${items.map((p) => `<td>${escapeHtml(p.shellTech || "")} · ${escapeHtml(p.liningTech || "")}</td>`).join("")}
          </tr>
          <tr>
            <td>Diferencia clave</td>
            ${items.map((p) => `<td>${escapeHtml(p.keyDiffEs)}</td>`).join("")}
          </tr>
          <tr>
            <td>Frase rápida (EN)</td>
            ${items.map((p) => `<td>"${escapeHtml(p.pitchEn)}"</td>`).join("")}
          </tr>
        </tbody>
      </table>
    `;
  }

  function renderTechDictionary() {
    const el = document.getElementById("tech-list");
    el.innerHTML = DATA.techDictionary.map((t) => `
      <div class="script-item">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;">
          <strong style="font-size:0.9375rem;">${escapeHtml(t.name)}</strong>
          <span class="tag">${escapeHtml(t.usedIn)}</span>
        </div>
        <p class="script-en" style="margin-top:6px;font-size:0.9375rem;">"${escapeHtml(t.plainEn)}"</p>
        <p class="script-why"><strong>Tip de piso:</strong> ${escapeHtml(t.tipEs)}</p>
      </div>
    `).join("");
  }

  // ==================== TAB 3: BC <-> VAIL STOCK DESK ====================
  function updateVailMessagePreview() {
    const prodSel = document.getElementById("vail-prod");
    if (!prodSel) return;
    const prod = allProducts().find((p) => p.id === prodSel.value) || allProducts()[0];
    const size = document.getElementById("vail-size").value;
    const color = document.getElementById("vail-color").value || "any dark color";
    const action = document.getElementById("vail-action").value;

    let closing = "Could you check if you have one on the floor or in backstock?";
    if (action === "hold") {
      closing = "If you have it, could we put it on hold for a guest heading over from Beaver Creek today?";
    } else if (action === "transfer") {
      closing = "If you have one available, could we arrange a transfer over to Beaver Creek?";
    }

    const msg = `Hey Vail team! Liam here at KJUS Beaver Creek. I have a guest with me looking for the ${prod.name} in size ${size} (${color}). ${closing} Thanks!`;
    document.getElementById("vail-msg-preview").value = msg;
    const smsLink = document.getElementById("link-sms-vail");
    if (smsLink) {
      smsLink.href = `sms:+19704767633?&body=${encodeURIComponent(msg)}`;
    }
  }

  function renderStockDesk() {
    const sel = document.getElementById("vail-prod");
    const prev = sel.value;
    sel.innerHTML = allProducts().map((p) => `<option value="${p.id}">${escapeHtml(p.name)} ($${Number(p.priceUsd).toLocaleString("en-US")})</option>`).join("");
    if (prev && allProducts().some((p) => p.id === prev)) sel.value = prev;
    updateVailMessagePreview();

    // Size tables
    document.getElementById("table-sizes-men").innerHTML = `
      <thead><tr><th>EU</th><th>US</th><th>Pecho</th></tr></thead>
      <tbody>${DATA.sizes.men.map((s) => `<tr><td><strong>${s.eu}</strong></td><td>${s.us}</td><td>${s.chestIn}</td></tr>`).join("")}</tbody>
    `;
    document.getElementById("table-sizes-women").innerHTML = `
      <thead><tr><th>EU</th><th>US</th><th>Pecho</th></tr></thead>
      <tbody>${DATA.sizes.women.map((s) => `<tr><td><strong>${s.eu}</strong></td><td>${s.us}</td><td>${s.chestIn}</td></tr>`).join("")}</tbody>
    `;

    // Personal floor stock list
    const listEl = document.getElementById("stock-notes-list");
    listEl.innerHTML = allProducts().map((p) => {
      const sn = state.stockNotes[p.id] || { status: "bc-ok", note: "" };
      return `
        <div class="day-row stock-row">
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            <div class="day-sub tabular">$${Number(p.priceUsd).toLocaleString("en-US")}</div>
          </div>
          <div>
            <select class="select" data-stock-status="${p.id}" style="height:32px;font-size:0.8125rem;">
              <option value="bc-ok" ${sn.status === "bc-ok" ? "selected" : ""}>En piso BC</option>
              <option value="bc-low" ${sn.status === "bc-low" ? "selected" : ""}>Pocas tallas en BC</option>
              <option value="vail" ${sn.status === "vail" ? "selected" : ""}>Pedir a Vail</option>
            </select>
          </div>
          <div>
            <input class="input" type="text" data-stock-note="${p.id}" value="${escapeAttr(sn.note || "")}" placeholder="Anote tuyo: ej. falta 52 Navy en BC, hay 2 en Vail..." style="height:32px;font-size:0.8125rem;" />
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-sm" data-ask-vail="${p.id}">Mensaje Vail</button>
          </div>
        </div>
      `;
    }).join("");
  }

  // ==================== TAB 4: SALES COACH EN ====================
  function renderGuestMatcher() {
    const gender = document.getElementById("gm-gender").value;
    const climate = document.getElementById("gm-climate").value;
    const golf = document.getElementById("gm-golf").value;

    let picks = "";
    let phrase = "";

    if (gender === "women") {
      if (climate === "cold-sensitive" || climate === "vip-luxury") {
        picks = "1° Women's Arabella ($1,199) · 2° Women's Formula ($1,099) + Formula Pants ($599)";
        phrase = `"Since chairlifts here can feel brisk when you're visiting from warmer weather, slip on the Arabella—its Reactive Climate Control and tailored stretch keep you warm without any heavy bulk."`;
      } else {
        picks = "1° Women's Formula ($1,099) + Freelite Midlayer ($249) + Formula Pants ($599)";
        phrase = `"Try our signature Women's Formula on for ten seconds—every layer stretches four ways with Graphene heat distribution, so it moves effortlessly on groomers."`;
      }
    } else {
      if (climate === "cold-sensitive") {
        picks = "1° Men's Capture ($1,599 · 700-fill Down + Stretch) · 2° Men's Frozen Smoke ($1,699 · Aerogel)";
        phrase = `"Coming from warmer weather, you'll love the Capture—it gives you real 700-fill down warmth for windy lifts, full four-way stretch, and a Graphene phone pocket so your battery doesn't die in the cold."`;
      } else if (climate === "runs-hot") {
        picks = "1° Men's HexAir Edge ($1,499 · Polartec Alpha) · 2° Men's Lasse Airflow ($1,399)";
        phrase = `"Since you ski hard and hate overheating, try the HexAir Edge—Polartec Alpha and VaporTemp release moisture continuously while you ski so you never freeze on the next chairlift."`;
      } else if (climate === "vip-luxury") {
        picks = "1° Men's Verbier Luxe ($1,999 · Loro Piana Wool + 750 Goose Down) · 2° Frozen Smoke ($1,699)";
        phrase = `"Let me show you our pinnacle piece, the Verbier Luxe—crafted with Italian Loro Piana merino wool laminated to a 20K/30K stretch membrane with 750-fill goose down."`;
      } else {
        picks = "1° Men's Formula ($1,099) · 2° Men's Cirque ($1,299) + Formula Pants ($599)";
        phrase = `"Start by slipping into our flagship Formula—the shell, insulation, and Graphene lining all stretch four ways, and the forearm AC-Vents dump heat in seconds."`;
      }
    }

    const golfAddon = golf === "yes"
      ? `<div style="margin-top:6px;color:var(--hyatt-ink);"><strong>Cross-sell Golf (10 meses de uso en su casa):</strong> Sumale el <em>Retention Vest ($229)</em> o la <em>Pro 3L 3.0 Rain Jacket ($579)</em>: "By the way, since you golf back home, feel how silent this 4-way stretch rain jacket is in a backswing."</div>`
      : `<div style="margin-top:6px;color:var(--hyatt-ink);"><strong>Upsell en probador:</strong> Sumale <em>Formula Pants ($599)</em> + <em>Freelite Midlayer ($249)</em> ("avoid cotton underneath so the membrane breathes").</div>`;

    document.getElementById("gm-recommendation").innerHTML = `
      <div><strong>Qué bajar de la percha ya:</strong> ${picks}</div>
      <div style="margin-top:6px;"><strong>Qué decirle mientras se la alcanzás:</strong> ${phrase}</div>
      ${golfAddon}
    `;
  }

  function renderSalesPlaybook() {
    document.querySelectorAll("[data-stage]").forEach((c) => {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-stage") === state.salesStage));
    });

    const q = (state.salesSearch || "").trim().toLowerCase();
    const items = DATA.salesPlaybook.filter((s) => {
      if (state.salesStage !== "all" && s.stage !== state.salesStage) return false;
      if (!q) return true;
      return `${s.stageLabel} ${s.situationEs} ${s.scriptEn} ${s.followUpEn} ${s.whyEs}`.toLowerCase().includes(q);
    });

    const box = document.getElementById("sales-scripts-list");
    box.innerHTML = items.map((s) => `
      <div class="script-item">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
          <span class="tag tag-spotlight">${escapeHtml(s.stageLabel)}</span>
          <button type="button" class="btn btn-sm" data-copy-text="${escapeAttr(s.scriptEn + " " + s.followUpEn)}">Copiar inglés</button>
        </div>
        <p class="script-sit">${escapeHtml(s.situationEs)}</p>
        <p class="script-en">"${escapeHtml(s.scriptEn)}"</p>
        <p class="script-follow">&rarr; Follow-up: "${escapeHtml(s.followUpEn)}"</p>
        <p class="script-why"><strong>Por qué funciona:</strong> ${escapeHtml(s.whyEs)}</p>
      </div>
    `).join("");

    renderGuestMatcher();
  }

  // ==================== HELPERS & EVENTS ====================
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

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast("Copiado al portapapeles"));
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Copiado al portapapeles");
    }
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        switchTab(navBtn.getAttribute("data-nav"));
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

      const presetBtn = e.target.closest("[data-apply-preset]");
      if (presetBtn) {
        const key = presetBtn.getAttribute("data-apply-preset");
        const presets = buildPresets();
        if (presets[key]) {
          state.schedules[state.activePhase] = clone(presets[key]);
          editingTarget = null;
          saveState();
          renderSchedule();
          showToast("Plantilla aplicada");
        }
        return;
      }

      if (e.target.closest("#btn-tue-swap")) {
        const tue = state.schedules.phase1.tue || [];
        const hy = tue.find((s) => s.job === "hyatt");
        if (hy) {
          if (hy.start === "06:30") {
            hy.start = "11:00";
            hy.end = "20:00";
            hy.note = "Martes horario anterior (11 AM – 8 PM)";
            state.schedules.phase1.tue = [hy];
            showToast("Martes pasado a 11:00–20:00");
          } else {
            hy.start = "06:30";
            hy.end = "15:00";
            hy.note = "Horario cambiado con compañera (06:30–15:00)";
            showToast("Martes pasado a 06:30–15:00");
          }
          saveState();
          renderSchedule();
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

      const addDayBtn = e.target.closest("[data-add-day]");
      if (addDayBtn) {
        const dayKey = addDayBtn.getAttribute("data-add-day");
        const list = state.schedules[state.activePhase][dayKey] || [];
        const newShift = {
          id: "sh_" + Date.now(),
          job: list.some((s) => s.job === "hyatt") ? "kjus" : "hyatt",
          start: list.length ? "15:15" : "06:30",
          end: list.length ? "19:15" : "15:00",
          note: ""
        };
        list.push(newShift);
        state.schedules[state.activePhase][dayKey] = list;
        editingTarget = { dayKey, shiftId: newShift.id };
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
        showToast("Turno actualizado");
        return;
      }

      if (e.target.closest("#btn-delete-shift") && editingTarget) {
        const list = state.schedules[state.activePhase][editingTarget.dayKey] || [];
        state.schedules[state.activePhase][editingTarget.dayKey] = list.filter((x) => x.id !== editingTarget.shiftId);
        editingTarget = null;
        saveState();
        renderSchedule();
        showToast("Bloque eliminado");
        return;
      }

      // Catalog filters & compare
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
        if (state.compareIds.includes(id)) {
          state.compareIds = state.compareIds.filter((x) => x !== id);
        } else {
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

      const copyBtn = e.target.closest("[data-copy-text]");
      if (copyBtn) {
        copyText(copyBtn.getAttribute("data-copy-text"));
        return;
      }

      const askVailBtn = e.target.closest("[data-ask-vail]");
      if (askVailBtn) {
        const pid = askVailBtn.getAttribute("data-ask-vail");
        switchTab("stock");
        const sel = document.getElementById("vail-prod");
        if (sel) {
          sel.value = pid;
          updateVailMessagePreview();
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const stageChip = e.target.closest("[data-stage]");
      if (stageChip) {
        state.salesStage = stageChip.getAttribute("data-stage");
        saveState();
        renderSalesPlaybook();
        return;
      }
    });

    // Top buttons
    document.getElementById("btn-download-ics").addEventListener("click", generateIcs);
    document.getElementById("btn-quick-share").addEventListener("click", () => {
      const txt = buildScheduleSummaryText();
      if (navigator.share) {
        navigator.share({ title: "Mis Turnos Beaver Creek", text: txt }).catch(() => copyText(txt));
      } else {
        copyText(txt);
      }
    });

    // Rates & toggles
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
    ].forEach(([elId, key]) => {
      document.getElementById(elId).addEventListener("input", (e) => {
        state.rates[key] = Number(e.target.value) || 0;
        saveState();
        renderSchedule();
      });
    });

    document.getElementById("alarm-lead").addEventListener("change", (e) => {
      state.alarmLeadMin = Number(e.target.value) || 45;
      saveState();
    });

    // Telegram optional local integration
    document.getElementById("tg-token").addEventListener("change", (e) => {
      state.telegram.token = e.target.value.trim();
      saveState();
    });
    document.getElementById("tg-chat").addEventListener("change", (e) => {
      state.telegram.chatId = e.target.value.trim();
      saveState();
    });

    document.getElementById("btn-send-telegram").addEventListener("click", async () => {
      const txt = buildScheduleSummaryText();
      if (!state.telegram.token || !state.telegram.chatId) {
        copyText(txt);
        showToast("Resumen copiado (cargá Bot Token y Chat ID si querés envío directo)");
        return;
      }
      try {
        const res = await fetch(`https://api.telegram.org/bot${state.telegram.token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: state.telegram.chatId, text: txt })
        });
        if (res.ok) showToast("Agenda enviada a tu Telegram");
        else showToast("Revisá el Token o Chat ID de Telegram");
      } catch (_) {
        showToast("No se pudo conectar a Telegram; resumen copiado");
        copyText(txt);
      }
    });

    document.getElementById("btn-browser-notif").addEventListener("click", async () => {
      if (!("Notification" in window)) {
        showToast("En iPhone usá el botón Alarmas iPhone (.ics) arriba");
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        new Notification("Beaver Creek Hub activo", { body: document.getElementById("next-shift-banner").textContent });
      } else {
        showToast("Permiso denegado; usá Alarmas iPhone (.ics)");
      }
    });

    // New product drawer
    document.getElementById("btn-toggle-new-prod").addEventListener("click", () => {
      document.getElementById("new-prod-drawer").classList.toggle("hidden");
    });
    document.getElementById("btn-cancel-new-prod").addEventListener("click", () => {
      document.getElementById("new-prod-drawer").classList.add("hidden");
    });
    document.getElementById("btn-save-new-prod").addEventListener("click", () => {
      const name = document.getElementById("np-name").value.trim();
      if (!name) {
        showToast("Escribí el nombre de la prenda");
        return;
      }
      const item = {
        id: "custom-" + Date.now(),
        name,
        category: document.getElementById("np-cat").value,
        spotlight5: false,
        priceUsd: Number(document.getElementById("np-price").value) || 0,
        warmth: Number(document.getElementById("np-warmth").value) || 3,
        warmthLabel: "Agregada en tienda",
        waterproof: "20K / 20K",
        insulation: document.getElementById("np-ins").value.trim() || "4-Way Stretch Technical",
        liningTech: "KJUS Technical Lining",
        shellTech: "4-Way Stretch",
        keyDiffEs: document.getElementById("np-diff").value.trim() || "Prenda personalizada agregada en Beaver Creek.",
        guestProfileEs: "Stock local Beaver Creek",
        pitchEn: document.getElementById("np-pitch").value.trim() || "Engineered in Switzerland with full four-way stretch for effortless mobility."
      };
      state.customProducts.unshift(item);
      state.catalogCategory = "all";
      saveState();
      document.getElementById("new-prod-drawer").classList.add("hidden");
      document.getElementById("np-name").value = "";
      renderCatalog();
      renderStockDesk();
      showToast("Prenda agregada a tu base");
    });

    // Search inputs
    document.getElementById("catalog-search").addEventListener("input", (e) => {
      state.catalogSearch = e.target.value;
      renderCatalog();
    });
    document.getElementById("sales-search").addEventListener("input", (e) => {
      state.salesSearch = e.target.value;
      renderSalesPlaybook();
    });

    // Vail message builder
    ["vail-prod", "vail-size", "vail-color", "vail-action"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateVailMessagePreview);
      document.getElementById(id).addEventListener("change", updateVailMessagePreview);
    });
    document.getElementById("btn-copy-vail-msg").addEventListener("click", () => {
      copyText(document.getElementById("vail-msg-preview").value);
    });

    // Stock notes inline save
    document.getElementById("stock-notes-list").addEventListener("change", (e) => {
      const stId = e.target.getAttribute("data-stock-status");
      if (stId) {
        state.stockNotes[stId] = state.stockNotes[stId] || { status: "bc-ok", note: "" };
        state.stockNotes[stId].status = e.target.value;
        saveState();
        renderCatalog();
        showToast("Estado de stock guardado");
      }
    });
    document.getElementById("stock-notes-list").addEventListener("input", (e) => {
      const ntId = e.target.getAttribute("data-stock-note");
      if (ntId) {
        state.stockNotes[ntId] = state.stockNotes[ntId] || { status: "bc-ok", note: "" };
        state.stockNotes[ntId].note = e.target.value;
        saveState();
      }
    });

    // Guest matcher
    ["gm-gender", "gm-climate", "gm-golf"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderGuestMatcher);
    });

    // JSON Backup Export / Import
    document.getElementById("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "beaver-creek-hub-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Respaldo descargado");
    });

    document.getElementById("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          localStorage.setItem(STORAGE_KEY, JSON.stringify(imported));
          state = loadState();
          renderAll();
          showToast("Respaldo cargado con éxito");
        } catch (_) {
          showToast("Archivo inválido");
        }
      };
      reader.readAsText(file);
    });
  }

  function renderAll() {
    switchTab(state.activeTab || "schedule");
    renderSchedule();
    renderCatalog();
    renderStockDesk();
    renderSalesPlaybook();
  }

  bindEvents();
  renderAll();
  setInterval(updateClockBanner, 30000);

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();
