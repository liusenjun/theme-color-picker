# Gallery Controls and Lab Thumbnails Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Center the gallery upload action independently, move the gallery return action to the bottom-right, and expose uploaded-image navigation at the bottom of lab mode.

**Architecture:** Reuse `state.items` and `activateGalleryItem()` for both modes. Add a lab-only horizontal thumbnail section in dashboard column two, render it from the same item state, and use CSS positioning to remove the gallery back button from the centered control flow.

**Tech Stack:** Browser JavaScript, CSS Grid/Flexbox, Node.js built-in test runner.

---

### Task 1: Add failing layout and behavior tests

**Files:**
- Modify: `tests/color-core.test.cjs`

- [ ] Assert the app creates `lab-thumbnail-strip` and `lab-thumbnail-track`, renders `state.items`, and routes clicks through `activateGalleryItem()`.
- [ ] Assert the CSS places the strip in dashboard column two with `overflow-x:auto`, `flex-wrap:nowrap`, and selected styling.
- [ ] Assert `.gallery-workbench` is positioned and `.gallery-back` is absolutely positioned at the right and bottom, while `.gallery-controls` remains centered.
- [ ] Run focused tests and confirm the new assertions fail.

### Task 2: Implement the lab thumbnail strip

**Files:**
- Modify: `js/app.js`
- Modify: `overrides.css`

- [ ] Create and append the lab thumbnail section after the dashboard workspace.
- [ ] Add `renderLabThumbnails()` using `state.items`, numeric labels, active state, and `activateGalleryItem()` click handling.
- [ ] Call the renderer whenever the active gallery item changes.
- [ ] Add horizontal strip, thumbnail, active-state, and hidden-state CSS.

### Task 3: Reposition gallery controls and verify

**Files:**
- Modify: `overrides.css`
- Test: `tests/color-core.test.cjs`

- [ ] Make `.gallery-workbench` a positioned container.
- [ ] Absolutely position `.gallery-back` at the bottom-right so `.gallery-upload` remains the only in-flow centered control.
- [ ] Run focused and full tests, script syntax checks, and `git diff --check`.
- [ ] Commit implementation files with message `refine gallery controls and lab thumbnails`.
