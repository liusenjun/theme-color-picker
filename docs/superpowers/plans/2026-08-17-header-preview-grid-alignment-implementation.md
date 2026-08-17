# Header Preview Grid Alignment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align the candidate-theme header region with the left edge of the right-side preview workspace.

**Architecture:** Reuse the dashboard's `190px minmax(0,1fr)` grid and `20px` gap on `.header-top`. Keep the existing DOM structure and responsive behavior, changing only layout CSS and its regression test.

**Tech Stack:** CSS, Node.js built-in test runner.

---

### Task 1: Add the alignment regression test

**Files:**
- Modify: `tests/color-core.test.cjs`

- [ ] Add a test requiring `.header-top` to use `display:grid`, `grid-template-columns:190px minmax(0,1fr)`, and `gap:20px`, matching `.dashboard`.
- [ ] Run `node --test tests/color-core.test.cjs` and confirm the test fails against the current flex layout.

### Task 2: Apply the shared grid and verify

**Files:**
- Modify: `overrides.css`
- Test: `tests/color-core.test.cjs`

- [ ] Replace `.header-top` flex layout with the shared two-column grid.
- [ ] Remove `.header-top .palette-panel` flex sizing and automatic left margin; set `min-width:0` so candidate cards can shrink safely.
- [ ] Update the existing `max-width:1080px` rule so `.header-top` becomes one column and the palette panel occupies the next row.
- [ ] Run focused tests, then `npm test && node --check js/app.js && git diff --check`.
- [ ] Commit `overrides.css` and `tests/color-core.test.cjs` with message `align header palette with preview`.
