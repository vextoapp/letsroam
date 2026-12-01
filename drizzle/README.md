# Schema history

These SQL migrations built Roam's tables on Lovable Cloud (`public` schema). On
2026-12-01 the live tables (`trips`, `trip_checks`, `trip_votes`, `trip_expenses`,
`trip_notes`, `trip_ai_uses`) moved to the `roam` schema of the shared Supabase
project `vexto-apps`; the older tables (`checks`, `notes`, `expenses`,
`campsite_votes`, `item_prices`, `trip_settings`) were not carried over. Apply new
changes to the `roam` schema directly and record them here.
