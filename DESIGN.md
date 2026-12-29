# DESIGN.md — Beaver Creek Hub · The Obhivion Studio Edition

## Visual World & Identity
- **Studio Identity:** Authentic **The Obhivion Studio** system inherited directly from `liamcourtot.github.io/assets/site.css`.
- **Mode:** Operate + Read (editorial clarity, zero SaaS/AI card clutter).
- **Physical Scene:** Checked at 05:50 AM on an iPhone in Beaver Creek (in Black Emerald dark mode or warm Papel) and used all day on the counter monitor / iPhone at **KJUS Beaver Creek** (`46 Avondale Ln #115`).

## Palette Tokens
- **Light Mode (Papel + Black Emerald + English Breakfast):**
  - `--paper`: `#F2EEE6`
  - `--paper-2`: `#E9E3D7`
  - `--surface`: `#F8F6F1`
  - `--ink`: `#172118` (Black Emerald)
  - `--ink-soft`: `#2F3B31`
  - `--muted`: `#5B675C`
  - `--line`: `rgba(23, 33, 24, 0.14)`
  - `--accent`: `#411112` (English Breakfast)
- **Dark Mode (Black Emerald + Papel + Latón):**
  - `--paper`: `#172118`
  - `--paper-2`: `#1C281D`
  - `--surface`: `#1F2C21`
  - `--ink`: `#F2EEE6`
  - `--ink-soft`: `#DCD6CA`
  - `--muted`: `#B5AE9F`
  - `--line`: `rgba(242, 238, 230, 0.14)`
  - `--accent`: `#B08A50` (Latón)
- **Texture:** Fixed `fractalNoise` paper grain overlay (`opacity: 0.045`, `mix-blend-mode: multiply` on paper / `soft-light` on Black Emerald).

## Typography & Geometry
- **Fonts:** Self-hosted `DM Sans` (`400–700`, `letter-spacing: -0.03em` on headings) + `DM Mono` (`400, 500` for times, dates, SKUs, USD amounts, and EU/US size measurements) with `font-variant-numeric: tabular-nums`.
- **Shape Rule:** Surfaces use `14px` radius (`--r: 14px`); every interactive button, chip, and tab is a full pill (`999px`); lists use full-bleed `1px solid var(--line)` editorial hairlines rather than boxed card grids.
