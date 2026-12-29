# DESIGN.md — Beaver Creek Hub (Warm Editorial Alpine System)

## 1. Visual Identity & Direction
- **Identity:** Personal Beaver Creek Winter 26/27 companion with a bespoke twin-peak alpine emblem (`icon.svg` — `Beaver Creek · Winter 26/27`). No external studio brand names appear anywhere in the product UI.
- **Mode:** **Operate** (fast daily shift calendar management + retail floor lookup & clienteling at KJUS Beaver Creek).
- **Color & Material World:** Warm archival paper (`#F2EEE6` / `#F8F6F1`) and deep Black Emerald (`#172118`) paired with burgundy (`#411112`) in light mode and aged brass (`#B08A50`) in dark mode, overlaid with subtle fixed fractal paper grain.

## 2. Typography (Self-Hosted WOFF2)
- **Primary Sans (`--sans`):** `DM Sans` (`./fonts/dm-sans-400-700-latin.woff2`), weights `400`, `500`, `600`, `700`. Tight editorial headline tracking (`-0.03em`) and clean UI legibility.
- **Data & Time Mono (`--mono`):** `DM Mono` (`./fonts/dm-mono-400-latin.woff2`, `./fonts/dm-mono-500-latin.woff2`) with `font-variant-numeric: tabular-nums` for shift clocks, hourly calendar axes, USD earnings, SKUs, and EU/US size numbers.

## 3. Color Tokens
### Light Mode (`Papel` — Default)
- `--paper`: `#F2EEE6`
- `--paper-2`: `#E9E3D7`
- `--surface`: `#F8F6F1`
- `--ink`: `#172118` (`14.1:1` contrast on `--surface`)
- `--ink-soft`: `#2F3B31` (`9.6:1` contrast)
- `--muted`: `#5B675C` (`5.1:1` contrast)
- `--accent`: `#411112`
- `--line`: `rgba(23, 33, 24, 0.14)`
- `--line-strong`: `rgba(23, 33, 24, 0.28)`

### Dark Mode (`Noche`)
- `--paper`: `#172118`
- `--paper-2`: `#1C281D`
- `--surface`: `#1F2C21`
- `--ink`: `#F2EEE6` (`13.8:1` contrast)
- `--ink-soft`: `#D5D2C8`
- `--muted`: `#9FA89E`
- `--accent`: `#B08A50`
- `--line`: `rgba(242, 238, 230, 0.14)`

### Semantic Shift Job Tokens (≥4.8:1 Contrast Verified)
- **Park Hyatt IRD:** `#DCE8DF` / `#173524` (dark: `#21392A` / `#CFE6D6`)
- **KJUS Beaver Creek:** `#EFE2DF` / `#411112` (dark: `#3D1D1E` / `#F2D6D4`)
- **Blue Moose (until Jan 5):** `#EFE6D4` / `#593E14` (dark: `#3A2F1C` / `#EAD7B3`)
- **Julia / Personal Off:** `#E5E3EC` / `#302946` (dark: `#2B283A` / `#DCD7EE`)

## 4. Layout & Key Surfaces
- **4-Destination Navigation:** Desktop left rail (`252px`) and iPhone 4-tab bottom bar (`Calendario`, `Catálogo`, `Stock Vail`, `Sales VIP`).
- **Editorial Calendar Engine:**
  - **Month Calendar (`Mes Completo`):** Spacious 7-column editorial calendar across Dec 2026, Jan 2027, and Feb 2027 with daily hour/USD totals, milestone badges (`5 Ene Fin Moose`, `6 Ene Nueva Rutina`), styled shift cards inside every day, and an interactive **Day Inspector** showing the selected day's full timeline, rest window, earnings breakdown, and Google Calendar links.
  - **Week Time-Grid (`Semana por Hora`):** True proportional `06:00–22:30` 7-column hourly schedule grid showing exact visual blocks before Jan 5 vs from Jan 6 onward, clickable to edit shifts directly.
- **Universal KJUS Multi-Category Comparator & Collapsible Size Guide:** Compare any 2–5 garments across Men's Jackets, Women's Jackets, Pants/Bibs, Midlayers, and Golf; size guide tucked cleanly at the bottom of the catalog inside an expandable `<details>` panel.
- **Quick Garment & Size Stock Lookup:** Instant search + clickable EU/US size status badges + free daily GitHub Actions sync status + Vail Lionshead order queue.
- **Luxury Hospitality & Roleplay Coach:** 18 world-class boutique services, 22 interactive roleplay scenarios with audio, live guest matcher, and 26 English floor scripts.
