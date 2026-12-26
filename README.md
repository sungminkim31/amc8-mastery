# AMC 8 Mastery

An interactive competition-math web app designed to help middle-school students master the concepts, strategies, and pacing needed for the **AMC 8** math exam.

## Features
- **12-Question Diagnostic Placement** across all 4 AMC 8 pillars with personalized topic recommendations.
- **4-Pillar AMC 8 Skill Tree** (16 topics × 3 difficulty bands: Foundation `#1–10`, Intermediate `#11–18`, Challenge `#19–25`):
  - Number Theory & Arithmetic
  - Algebra & Word Problems
  - Counting & Probability
  - Geometry & Spatial Reasoning (with dynamic SVG diagrams)
- **Deterministic Math Engine:** 48 parameterized AMC 8 problem templates with verified A–E choices, KaTeX math rendering, 2 progressive hints (*Nudge → Key Strategy*), full worked solutions, and AMC 8 tips.
- **Concept Mini-Lessons:** Bite-sized guides, key formulas, competition shortcuts, and step-by-step interactive worked examples for every topic.
- **Timed Mock Exams:** Full Mock (`25 Q / 40 min`) and Half Mock (`12 Q / 20 min`) with countdown timer, flag-for-review navigator, and post-exam pacing & accuracy breakdown by difficulty band.
- **Daily 5 Challenge & Mistake Notebook:** Streak-building daily sets plus automatic spaced review for missed problems.
- **PIN-Gated Parent Dashboard:** 16-topic mastery heatmap, practice time, weak-area focus pinning, and exam history (default PIN `1234`, configurable in-app).
- **Zero-Backend Cross-Device Sync:** Progress persists in `localStorage` and transfers between devices via a shareable Sync Link or Sync Code.

## Development
```bash
npm install
npm run dev
```

## Build & Deploy
Push to `main` to trigger automatic deployment to GitHub Pages via `.github/workflows/deploy.yml`.
