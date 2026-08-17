# Theme Color Picker Header Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rename the tool to “主题色取色器” and place the experiment/gallery switch directly below the top-left title.

**Architecture:** Keep the existing runtime-created header structure and view-switch behavior. Change the static document titles, make `.title-row` a vertical identity block, and remove the toggle's old horizontal offset while leaving the right palette panel top-aligned.

**Tech Stack:** HTML, browser JavaScript, CSS, Node.js built-in test runner.

---

### Task 1: Lock the new header contract with a failing test

**Files:**
- Modify: `tests/color-core.test.cjs`

- [ ] Add a test that checks `index.html` contains `<title>主题色取色器</title>` and `<h1>主题色取色器</h1>`, `js/app.js` appends `viewToggle` to `titleRow`, and `overrides.css` makes `.title-row` a column with approximately 12px gap and `.view-toggle` has no left margin.
- [ ] Run `node --test tests/color-core.test.cjs` and confirm the new test fails because the old title and horizontal layout are still present.

### Task 2: Implement and verify the header

**Files:**
- Modify: `index.html`
- Modify: `overrides.css`
- Test: `tests/color-core.test.cjs`

- [ ] Replace both occurrences of “系列封面取色实验” in `index.html` with “主题色取色器”.
- [ ] Change `.title-row` to `display:flex; flex-direction:column; align-items:flex-start; gap:12px; white-space:nowrap;`.
- [ ] Change `.view-toggle` to use `margin-left:0` while preserving its buttons, selected state, and behavior.
- [ ] Run `node --test tests/color-core.test.cjs` and confirm all focused tests pass.
- [ ] Run `npm test && node --check js/app.js && git diff --check` and confirm the full suite passes.
- [ ] Commit `index.html`, `overrides.css`, and `tests/color-core.test.cjs` with message `refine theme color picker header`.
