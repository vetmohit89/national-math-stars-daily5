# National Math Stars · Daily 5 (Grade 3)

A structured daily math problem-solving web app designed for **Grade 3 National Math Stars** preparation, featuring **5 categorized reasoning problems per day**, **interactive 3D step-by-step explanations**, **multi-student accounts**, and a **PIN-protected Parent Progress Report**.

## Features

- **Strictly Categorized Daily Curriculum (Never Random):** Cycles cleanly through **8 National Math Stars reasoning tracks**, each with 5 progressive difficulty tiers (`★` Warm-Up → `★★★★★` Star Problem):
  1. **Algebraic Reasoning** (`scale3d`) — Balance scales, substitution, cancellation, multi-scale chains
  2. **3D Spatial Reasoning** (`cubes3d`) — Cube pyramids, painted prisms, missing-corner invariance, 3D cross-tunnels (with live **Explode** slider)
  3. **Logic & Deduction** (`logic3d`) — Elimination, two-case branching, vertical towers, neighbor chains
  4. **Number Sense** (`digits3d`) — Cryptarithms, place-value bounds, carry orbits, cyclic column sums
  5. **Working Backwards** (`flow3d`) — Rewinding operation gates, net change, boundary jumps, two-person swaps
  6. **Geometry & Folding** (`geom3d`) — L-shape perimeter pushes, origami hole punches, folding 3D cube nets (with live **Fold** slider), borders & domino tiling
  7. **Combinatorics & Paths** (`combo3d`) — Multiplication showcases, Pascal shortest paths, handshakes, color towers, obstacle grid paths
  8. **Patterns & Sequences** (`pattern3d`) — Linear skylines, repeating cycles, Gauss twin-staircase proof, odd L-shells, star crosses
- **Deterministic Parametric Daily Generator:** Every calendar date (`YYYY-MM-DD`) generates a fresh, mathematically verified 5-question set with exact 3D proofs. Browse any date or jump to any topic track.
- **Interactive 3D Explanation Studio:** Pure-TypeScript 3D engine (zero heavy WebGL dependencies) supporting 360° pointer drag, zoom, step-by-step playback, and light/dark theme sync.
- **Student Accounts & Parent Portal:** Switch between multiple children, track 28-day activity heatmaps, per-topic mastery bars, first-try accuracy, recommended focus categories, printable reports, CSV exports, and JSON backup/restore (default Parent PIN: `1234`).

## Local Development

```bash
npm install
npm run dev
```

## Testing & Build

```bash
npm test      # Verifies 1,280 generated questions across 32 dates + all 8 3D engines
npm run build # TypeScript type-check + production Vite build into dist/
```

## Deployment

- **GitHub Pages:** Included `.github/workflows/deploy-pages.yml` builds and publishes `dist/` automatically on push to `main` once GitHub Pages (Source: GitHub Actions) is enabled in repo Settings.
- **Vercel / Netlify:** Import this repository and deploy with default Vite settings (`npm run build`, output directory `dist`).
