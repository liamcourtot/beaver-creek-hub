# DESIGN.md — Beaver Creek Hub v6 (Mobile-First Editorial Alpine OS)

## 1. Visual Identity & Direction
- **Identity:** Personal Beaver Creek Winter 26/27 companion with bespoke twin-peak alpine emblem (`icon.svg` — `Beaver Creek · Liam · Winter 26/27`). Zero external studio brand names in the UI.
- **Mode:** **Operate** (mobile-first live shift time-clocking, tip & screenshot evidence vault, Thursday paycheck accounting, visual monthly/weekly calendar, and KJUS Beaver Creek / Vail retail floor operations).
- **Color & Material World:** Warm archival paper (`#F2EEE6` / `#F8F6F1`) and deep Black Emerald (`#172118`) paired with burgundy (`#411112`) in light mode and aged brass (`#B08A50`) in dark mode, overlaid with subtle fractal paper grain.

## 2. Mobile-First Ergonomics & Typography
- **Self-Hosted WOFF2 Fonts:** `DM Sans` (`400–700`) + `DM Mono` (`400`, `500`) with `tabular-nums` for live timers, decimal hours, USD paychecks, SKUs, and EU/US sizing.
- **iOS Native Touch Details:**
  - `16px` input font size on `< 768px` viewports to eliminate iOS Safari auto-zoom jitter when entering times or tips.
  - Single-row horizontal swipeable `.segmented` and `.filter-bar` pill strips on mobile (`scrollbar-width: none`) so controls never stack into tall ovals.
  - Compact 7-column mobile month grid (`mobile-month-grid`) and 7-day weekly strip (`mobile-week-strip`) fitting `100%` inside `390px` width without horizontal scrolling.
  - Native 5-tab fixed bottom navigation bar (`Inicio`, `Horas`, `Calendario`, `KJUS`, `Sales VIP`) respecting `env(safe-area-inset-bottom)` and sticky top bar respecting `env(safe-area-inset-top)` below iPhone Dynamic Island.
  - Retroactive / manual Check-In & Check-Out controls (`Hace 10m / 15m / 20m / 30m / 1h` + exact `HH:MM` picker both before and during active shifts) plus 3-step iPhone Home Screen + Check-In/Check-Out `.ics` & Web Notification wizard.

## 3. Color Tokens (Verified >= 4.8:1 Contrast)
- **Light (`Papel`):** `--paper: #F2EEE6`, `--paper-2: #E9E3D7`, `--surface: #F8F6F1`, `--ink: #172118`, `--ink-soft: #2F3B31`, `--muted: #5B675C`, `--accent: #411112`.
- **Dark (`Noche`):** `--paper: #172118`, `--paper-2: #1C281D`, `--surface: #1F2C21`, `--ink: #F2EEE6`, `--ink-soft: #D5D2C8`, `--muted: #9FA89E`, `--accent: #B08A50`.
- **Semantic Job Surfaces:** Park Hyatt (`#DCE8DF` / `#173524`), KJUS (`#EFE2DF` / `#411112`), Blue Moose (`#EFE6D4` / `#593E14`), Julia/Off (`#E5E3EC` / `#302946`).
