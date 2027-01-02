# DESIGN.md — Beaver Creek Hub v7 (60/30/10 KJUS Alpine Palette · Mobile-First iOS OS)

## 1. Visual Identity & 60–30–10 Color Architecture
- **Identity:** Personal Beaver Creek Winter 26/27 companion with bespoke twin-peak alpine emblem (`icon.svg` — Dark Charcoal `#1C1E21`, Warm Beige `#F2EDE4`, KJUS Orange `#FF5000`). Zero external studio brand names in the UI.
- **Mode:** **Operate** (mobile-first live shift time-clocking with retroactive/manual adjustment, tip & screenshot evidence vault, Thursday paycheck accounting, visual monthly/weekly calendar, and KJUS Beaver Creek / Vail retail floor operations).
- **60–30–10 Day / Night Inversion World:**
  - **Modo Día (`light`):** **60% Warm Alpine Beige** (`#F2EDE4` / `#F8F5EE`) dominant canvas · **30% Dark Charcoal** (`#1C1E21` / `#1E2024`) structural typography & primary actions · **10% KJUS Orange** (`#FF5000` vivid / `#BF3B00` AA text) signature accent.
  - **Modo Noche (`dark`):** **60% Dark Charcoal** (`#18191C` / `#25282D`) dominant canvas · **30% Warm Alpine Beige** (`#F2EDE4`) typography & primary actions · **10% KJUS Orange** (`#FF5000` vivid / `#FF6624` AA text) signature accent.
  - **Automatic Day/Night Sync:** Follows iPhone `prefers-color-scheme` automatically (`Auto · Día` / `Auto · Noche`) with 1-tap manual override (`Día` / `Noche` / `Auto`).

## 2. Mobile-First Ergonomics & Typography
- **Self-Hosted WOFF2 Fonts:** `DM Sans` (`400–700`) + `DM Mono` (`400`, `500`) with `tabular-nums` for live timers, decimal hours, USD paychecks, SKUs, and EU/US sizing.
- **iOS Native Touch Details:**
  - `16px` input font size on `< 768px` viewports to eliminate iOS Safari auto-zoom jitter when entering times or tips.
  - Single-row horizontal swipeable `.segmented` and `.filter-bar` pill strips on mobile (`scrollbar-width: none`) so controls never stack into tall ovals.
  - Compact 7-column mobile month grid (`mobile-month-grid`) and 7-day weekly strip (`mobile-week-strip`) fitting `100%` inside `390px` width without horizontal scrolling.
  - Native 5-tab fixed bottom navigation bar (`Inicio`, `Horas`, `Calendario`, `KJUS`, `Sales VIP`) respecting `env(safe-area-inset-bottom)` and sticky top bar respecting `env(safe-area-inset-top)` below iPhone Dynamic Island.
  - Retroactive / manual Check-In & Check-Out controls (`Hace 10m / 15m / 20m / 30m / 1h` + exact `HH:MM` picker both before and during active shifts) plus 3-step iPhone Home Screen + Check-In/Check-Out `.ics` & Web Notification wizard.

## 3. Color Tokens (Verified >= 4.75:1 WCAG AA Contrast)
- **Day (`Día` — 60% Beige / 30% Charcoal / 10% KJUS Orange):** `--paper: #F2EDE4`, `--paper-2: #E6DFD2`, `--surface: #F8F5EE`, `--ink: #1C1E21`, `--ink-soft: #33363B`, `--muted: #5A5E65`, `--cta: #1E2024`, `--accent: #BF3B00`, `--accent-vivid: #FF5000`.
- **Night (`Noche` — 60% Charcoal / 30% Beige / 10% KJUS Orange):** `--paper: #18191C`, `--paper-2: #202226`, `--surface: #25282D`, `--ink: #F2EDE4`, `--ink-soft: #DDD6C8`, `--muted: #ADA699`, `--cta: #F2EDE4`, `--accent: #FF6624`, `--accent-vivid: #FF5000`.
- **Semantic Job Surfaces:** KJUS (`#FCE2D5` / `#992E00` day, `#3A2117` / `#FFB899` night), Park Hyatt (`#DDE7DF` / `#1A3A27`), Blue Moose (`#EFE5D1` / `#5A3E12`), Julia/Off (`#E5E3EB` / `#2F2A44`).
