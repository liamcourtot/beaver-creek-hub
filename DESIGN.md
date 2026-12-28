# DESIGN.md — Beaver Creek Hub

## Visual World & Physical Scene
- **Mode:** Operate (with embedded Read playbooks).
- **Scene:** Used at 05:50 AM on an iPhone in Beaver Creek before walking to Park Hyatt In-Room Dining, and all afternoon on the bright, white-and-slate sales floor / counter monitor of the **KJUS Beaver Creek** boutique.
- **Direction:** Swiss Alpine Technical Operations — crisp glacier light surfaces (`#F4F6F8` ground, `#FFFFFF` active sheets), high-contrast deep slate ink (`#0F172A`), 1px structural borders (`#DDE3EA`), and one decisive Swiss precision accent (`#D9381E` Alpine Vermilion) paired with semantic job identifiers. Looks completely native and professional on a luxury ski boutique counter screen.

## Color Tokens
- `--bg-ground`: `#F4F6F8` (cool glacier neutral)
- `--bg-surface`: `#FFFFFF` (primary work sheet)
- `--bg-subtle`: `#EDF1F5` (secondary toolbar & table headers)
- `--ink-primary`: `#0F172A` (≥15:1 on white)
- `--ink-secondary`: `#334155` (≥8.5:1 on white)
- `--ink-muted`: `#526071` (≥5.5:1 on white)
- `--border-hairline`: `#DCE2E9` (1px structural dividers)
- `--accent`: `#C9331A` (Alpine Vermilion — primary action & active indicator)
- **Job Semantic Tokens:**
  - Park Hyatt IRD: `#1B3B5F` ink / `#EBF2FA` tint
  - KJUS Boutique: `#B82E16` ink / `#FDF0ED` tint
  - Blue Moose Pizza: `#92400E` ink / `#FEF3C7` tint
  - Julia / Libre: `#166534` ink / `#DCFCE7` tint

## Typography & Numerals
- Single workhorse UI sans stack (`Inter`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, sans-serif) with fixed `rem` steps (`0.75rem`, `0.8125rem`, `0.875rem`, `1rem`, `1.125rem`, `1.375rem`) and `font-variant-numeric: tabular-nums` across all shift times, hourly rates, paycheck totals, prices, and waterproof/size tables.

## Structural & Craft Rules
- No kickers/eyebrows above headings; headings carry their own hierarchy.
- No emoji-as-icons; uniform 1.75px stroke inline SVGs throughout.
- Desktop (`≥1024px`): fixed left navigation rail + dense two-column operational workspace.
- Mobile (`<1024px`): sticky Mountain Time status header + fixed bottom 4-tab bar respecting `env(safe-area-inset-bottom)`.
