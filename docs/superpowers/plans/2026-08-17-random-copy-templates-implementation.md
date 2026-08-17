# Random Copy Templates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为每张上传图片不重复地随机分配一组标题、UP 主名称和简介，并在作品切换与手动编辑后保持独立状态。

**Architecture:** 新建独立的 `copy-templates.js`，只负责保存 50 组文案和执行不放回抽取。`app.js` 负责把抽取结果写入图片项目、同步表单与预览；现有取色和固定数据逻辑不改。

**Tech Stack:** 原生 JavaScript、HTML、CSS、Node.js 内置测试运行器。

---

### Task 1: 50 组模板与不放回抽取器

**Files:**
- Create: `js/copy-templates.js`
- Create: `tests/copy-templates.test.cjs`
- Modify: `index.html`

- [ ] **Step 1: Write the failing tests**

测试模板数量严格等于 50、每组包含非空的 `title`、`author`、`intro`，并验证前 50 次抽取无重复、第 51 次开启新一轮且不同于第 50 次。

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/copy-templates.test.cjs`
Expected: FAIL because `js/copy-templates.js` does not exist.

- [ ] **Step 3: Implement the template module**

使用 UMD 导出：

```js
const templates = [
  { id: 'game-01', title: '独立游戏观察室', author: '像素边界', intro: '从机制、美术到叙事，拆解那些值得反复体验的独立游戏。' }
  // 模块内实际写满 50 组跨领域完整文案。
];

function createTemplateDeck(random = Math.random) {
  let pool = [];
  let lastId = '';
  return function draw() {
    if (!pool.length) {
      pool = templates.map((_, index) => index);
      if (lastId && templates[pool[0]].id === lastId && pool.length > 1) [pool[0], pool[1]] = [pool[1], pool[0]];
    }
    const position = Math.floor(random() * pool.length);
    const template = templates[pool.splice(position, 1)[0]];
    lastId = template.id;
    return { ...template };
  };
}
```

实际实现需在新一轮抽取时针对随机位置排除上一轮最后一项，而不是只交换数组第一项。

- [ ] **Step 4: Load the module before `app.js` and run tests**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add index.html js/copy-templates.js tests/copy-templates.test.cjs
git commit -m "add random copy template deck"
```

### Task 2: 每张图片保存独立文字

**Files:**
- Modify: `index.html`
- Modify: `js/app.js`
- Modify: `tests/color-core.test.cjs`

- [ ] **Step 1: Write failing integration assertions**

验证页面存在 `author-input`，`addGalleryItem` 调用抽取器并把 `templateId/title/author/intro` 写进 item，`saveActiveItem` 保存三项文字，`activateGalleryItem` 恢复表单值。

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test`
Expected: FAIL on missing author input and per-item copy state.

- [ ] **Step 3: Add author input and state synchronization**

`state` 增加 `title`、`author`、`intro`；卡片渲染从传入的 item/state 读取文字。上传成功时调用一次 `drawTemplate()`，并将返回内容写入新 item。切换作品时把 item 内容写回三个输入框；输入事件只更新当前 item。

- [ ] **Step 4: Run the complete test suite**

Run: `npm test && node --check js/app.js && node --check js/copy-templates.js && git diff --check`
Expected: all tests pass with no syntax or whitespace errors.

- [ ] **Step 5: Commit**

```bash
git add index.html js/app.js tests/color-core.test.cjs
git commit -m "persist copy templates per gallery item"
```

### Task 3: Final verification

**Files:**
- Verify only

- [ ] **Step 1: Verify requirement coverage**

检查 50 组模板、单轮不重复、第 51 张重置且不紧邻重复、固定数据不变、切换恢复和手动编辑持久化。

- [ ] **Step 2: Run fresh verification**

Run: `npm test && node --check js/app.js && node --check js/copy-templates.js && git status --short`
Expected: all tests pass；工作区只保留用户已有的 README 和本地辅助目录改动。
