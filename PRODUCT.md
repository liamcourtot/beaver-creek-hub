# Beaver Creek Hub · The Obhivion Studio Edition (v2)

Personal operations and retail floor companion built for Liam's winter season in **Beaver Creek, Colorado**, styled in **The Obhivion Studio** editorial design system (`Papel #F2EEE6` + `Black Emerald #172118` + `English Breakfast #411112` / `Latón #B08A50`, `DM Sans` + `DM Mono`).

1. **Multi-Job Schedule, Real Calendar, All Options & 1-Day-Ahead Reminders**
   - Coordinates three jobs across two distinct phases:
     - **Phase 1 (Until Jan 5, 2027):** Park Hyatt Beaver Creek In-Room Dining (`Tue–Sat 06:30–15:00`, `$17/hr + tips`), KJUS Beaver Creek (`Sun 09:45–19:00`, `Mon 09:45–16:00`, selected afternoons `15:15–19:00`, `$26/hr`), Blue Moose Pizza (`2–3 shifts/week 16:00–22:00`, `$16/hr + tips`, ending Jan 5), plus protected personal time with Julia.
     - **Phase 2 (From Jan 6, 2027):** Park Hyatt Beaver Creek (`Tue–Sat 06:30–15:00`) + KJUS full days (`Sun`, `Mon`) and afternoon shifts (`15:15–19:15`), zero Blue Moose, sustainable sleep before 06:30 shifts.
   - Includes **3 schedule views**: Editable Weekly View, **Real 5-Week Calendar (`Dec 27 – Jan 30`)** with automatic Jan 5/6 phase transition & `+ Google Cal` per-day links, and **All 6 Weekly Options** side-by-side.
   - Native iPhone & Google Calendar `.ics` export with **two automatic `VALARM` notifications per shift**: **1 day before (`-P1D`, 24h prior)** and **pre-shift (`-PT45M`)**.
   - iPhone PWA install modal with offline QR code, `#sync=...` URL data transfer, and optional private GitHub Gist cloud sync across Mac, store PC, and iPhone.

2. **KJUS Photographic Catalog & Side-by-Side Comparator (24 Products)**
   - Official studio photography (`images/*.jpg`), real KJUS SKUs (`K01134`, `K01313`, `K01130`, `K01126`, `K01125`, `K01163`, `K00078`, etc.), prices, warmth meters, membranes, insulations, side-by-side visual comparator, American English audio pronunciation (`speechSynthesis`), and direct `kjus.com` SKU lookup across Men's Ski, Women's Ski, Pants/Midlayers, and Golf.

3. **KJUS Size & Inseam Guide (`36 Regular → EU 52 Regular`, etc.)**
   - Instant interactive translator for US waist / suit / women's sizing into KJUS Swiss/EU sizes and Short / Regular / Long inseams, complete reference tables, physical hangtag reading guide, and ready-to-speak English fitting lines.

4. **Daily Web Sync (`08:00 MT`) & Vail Lionshead Order Queue**
   - Automated daily GitHub Action (`.github/workflows/daily-kjus-sync.yml` + `scripts/sync-kjus-stock.mjs`) updating `kjus-live-stock.json` with live KJUS colorways and EU size availability, paired with direct `kjus.com` SKU verification, interactive clickable floor size pills (`Beaver Creek` / `Pedir a Vail` / `Agotado`), and a persistent **Vail Order Queue** that generates a batch English transfer/hold message for Vail Lionshead `(970) 476-7633`.

5. **Sales Coach & 12-Scenario Interactive English Roleplay Trainer**
   - Interactive multiple-choice retail floor simulator (12 real Beaver Creek scenarios with instant coaching feedback, score tracking, and native American English audio playback), live Guest Matcher, and searchable English luxury retail scripts.
