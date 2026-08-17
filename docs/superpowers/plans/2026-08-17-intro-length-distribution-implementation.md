# Intro Length Distribution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the 50 template introductions so the current preview contains exactly 16 one-line, 18 two-line, and 16 clamped-overflow examples.

**Architecture:** Keep the existing template IDs, titles, authors, draw deck, and per-gallery-item persistence unchanged. Add a small exported layout classifier beside the template data so tests use the same explicit 14px-preview capacity assumptions, then rewrite only the `intro` values until the required distribution is met.

**Tech Stack:** Browser JavaScript, CommonJS-compatible UMD module, Node.js built-in test runner, CSS line clamping.

---

### Task 1: Define and test the three layout bands

**Files:**
- Modify: `tests/copy-templates.test.cjs`
- Modify: `js/copy-templates.js`

- [ ] **Step 1: Write the failing distribution test**

Add a test that imports `classifyIntro` and counts the rendered bands:

```js
test('contains exactly sixteen one-line, eighteen two-line, and sixteen overflow introductions', () => {
  const counts = templates.reduce((result, template) => {
    result[classifyIntro(template.intro)] += 1;
    return result;
  }, { one: 0, two: 0, overflow: 0 });
  assert.deepEqual(counts, { one: 16, two: 18, overflow: 16 });
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --test tests/copy-templates.test.cjs`

Expected: FAIL because `classifyIntro` is not exported.

- [ ] **Step 3: Add the minimal preview-width classifier**

In `js/copy-templates.js`, add a deterministic display-unit calculation. Count CJK characters and full-width punctuation as one unit, whitespace as `0.5`, and ASCII characters as `0.55`. Use the current preview's approximate capacity of 25 units per line:

```js
function introDisplayUnits(value) {
  return [...value].reduce((total, character) => {
    if (/\s/.test(character)) return total + 0.5;
    if (/[\x00-\x7F]/.test(character)) return total + 0.55;
    return total + 1;
  }, 0);
}

function classifyIntro(value) {
  const units = introDisplayUnits(value);
  if (units <= 25) return 'one';
  if (units <= 50) return 'two';
  return 'overflow';
}
```

Export `classifyIntro` with the existing `templates` and `createTemplateDeck` API.

- [ ] **Step 4: Run the focused test and confirm it now fails for distribution only**

Run: `node --test tests/copy-templates.test.cjs`

Expected: FAIL with the current distribution not matching `{ one: 16, two: 18, overflow: 16 }`.

### Task 2: Rewrite the introductions and verify the project

**Files:**
- Modify: `js/copy-templates.js`
- Test: `tests/copy-templates.test.cjs`
- Test: `tests/color-core.test.cjs`

- [ ] **Step 1: Rewrite only the 50 introduction fields**

Preserve every template's `id`, `title`, and `author`. Write natural topic-specific copy so `classifyIntro` reports exactly 16 `one`, 18 `two`, and 16 `overflow` entries. Overflow entries must remain meaningful full sentences; the existing CSS is responsible for displaying only two lines and the ellipsis.

- [ ] **Step 2: Run the focused tests and verify GREEN**

Run: `node --test tests/copy-templates.test.cjs`

Expected: 4 tests pass, including the exact `16 / 18 / 16` assertion.

- [ ] **Step 3: Run the full regression suite and syntax checks**

Run: `npm test && node --check js/app.js && node --check js/copy-templates.js && git diff --check`

Expected: all tests pass, both scripts parse, and the diff has no whitespace errors.

- [ ] **Step 4: Commit the implementation**

```bash
git add js/copy-templates.js tests/copy-templates.test.cjs
git commit -m "vary random intro lengths"
```
