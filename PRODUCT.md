# Beaver Creek Hub v4 · Liam (Winter 26/27)

Complete mobile-first personal work, payroll, calendar, and retail floor system for **Beaver Creek, Colorado**:

1. **General Weekly Dashboard (`Panorama Semanal`)**
   - Pocket live punch bar (`Check-In`, `Break-In`, `Break-Out`, `Check-Out`), 4 weekly KPI cards (Logged vs Planned Hours, Thursday KJUS Payday Counter, Park Hyatt + Coworker Owed Tips, Total Weekly Earnings), mobile 7-day selector strip, and combined daily Planned vs Actual Logged cards with 1-tap shift registration.

2. **Homemade Time Clock, Past-Days Backfill, Hyatt Tip Split & Photo Proof Vault (`Fichador, Horas & Tips`)**
   - Persistent Mountain Time (`America/Denver`) stopwatch surviving browser close / iPhone lock, supporting multiple breaks and live start-time adjustment.
   - Fast **Past-Days Loader** (with `-1 día` rapid stepping) to backfill previous KJUS and Park Hyatt shifts while official systems are offline.
   - **Park Hyatt Coworker Tip Calculator & Debt Tracker** (`Tips expected`, `Tips received`, `Owed by coworker`, 1-tap settled toggle) + **IndexedDB Screenshot/Photo Evidence Database** with compression, full-screen lightbox, and JSON+photo backup export.
   - **KJUS Weekly & Thursday Payday Counter** (`Lun–Dom`, `Dom–Sáb`, or `Jue–Mié` cycles, gross vs estimated net toggle, unpaid backlog accumulator, and 1-tap formal English Payroll Sheet export).

3. **Mobile-Adapted Monthly & Hourly Weekly Calendar (`Calendario & Turnos`)**
   - Native compact 7-column mobile month calendar (zero horizontal overflow on iPhone) + spacious desktop month grid + proportional `06:00–22:00` weekly time-grid, synced live with the `Hasta 5 Ene` / `Desde 6 Ene` switch and `.ics` 1-day-ahead (`-P1D`) reminders.

4. **Unified KJUS Floor Desk (`KJUS · Stock & Catálogo`)**
   - Instant garment/SKU size & color lookup, free daily `08:00 MT` GitHub Actions sync, Vail Lionshead order queue, 24 photographed KJUS garments, universal multi-category comparator (jackets, pants/bibs, midlayers, women's, golf), and bottom collapsible EU ↔ US size guide (`36 Regular → EU 52`).

5. **Sales Coach & 18 World-Class Luxury Boutique Services (`Sales & Servicios VIP`)**
   - 18 global luxury hospitality & clienteling services, 22 interactive roleplay scenarios with American English audio, live Guest Matcher, and 26 floor scripts.
