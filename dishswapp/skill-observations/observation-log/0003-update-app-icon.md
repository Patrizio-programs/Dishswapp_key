---
id: 0003
title: "Update app icon to use DishSwapp symbol SVG"
status: open
type: internal
skill: []
proposes_skill: []
target_file: ["android/", "ios/"]
siblings_checked: "none"
area: "mobile assets"
date: 2026-12-05
session_context: "User requested to set public/img/dishswapp-symbol.svg as the app icon."
parked_until: "Waiting for manual execution due to transient environment tool timeout"
resolved: 
resolution: ""
reference: ""
commands_verified: "NOT RUN — npm registry unreachable in this environment; --assets and --input flags rejected by @capacitor/assets@4.0.0 CLI"
use_evidence: ""
escalated: ""
---

**Issue:** The project icon needs to be updated to use the `public/img/dishswapp-symbol.svg` vector asset.

**Suggested improvement:** Run the Capacitor assets generation tool using the SVG as the source input.

**Principle:** Standardizing on vector assets for app icons ensures crisp scaling across all device densities.
