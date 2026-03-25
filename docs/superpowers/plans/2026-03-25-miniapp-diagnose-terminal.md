# Mini Program Diagnose Terminal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a WeChat Mini Program "environment self-check troubleshooting terminal" that lets users paste logs, runs rule-based diagnosis for common AI tooling setup issues, and shows structured repair guidance.

**Architecture:** Add a new `pages/diagnose/` page that handles input, analysis state, and results in one page. Keep diagnosis logic out of the page by storing rule data in `mock/diagnose-rules.js` and pure matching/summary helpers in `utils/diagnose.js`, then wire the homepage to navigate into the new flow.

**Tech Stack:** Native WeChat Mini Program (JS / WXML / WXSS), local mock data modules, existing reusable `copy-button` component, manual verification in WeChat DevTools.

---

## File Structure

### Create
- `docs/superpowers/plans/2026-03-25-miniapp-diagnose-terminal.md` — implementation plan document
- `mock/diagnose-rules.js` — shared diagnosis rule definitions and sample text snippets used by the page
- `utils/diagnose.js` — pure helpers for text normalization, rule matching, status prioritization, and summary generation
- `pages/diagnose/diagnose.json` — page component registration
- `pages/diagnose/diagnose.js` — page state, submit handling, expand/collapse logic, and copy aggregation
- `pages/diagnose/diagnose.wxml` — input state, analyzing state, empty state, and structured results list
- `pages/diagnose/diagnose.wxss` — styling for the diagnosis flow, severity badges, text area, and result cards

### Modify
- `app.json` — register the new diagnose page in `pages`
- `pages/index/index.js` — add navigation handler for the diagnose entry card/button
- `pages/index/index.wxml` — render a visible diagnose entry ahead of the existing tool list
- `pages/index/index.wxss` — style the diagnose entry so it matches the existing dark theme
- `components/copy-button/copy-button.js` — keep as-is unless a concrete reuse issue appears during implementation; prefer using it unchanged from the diagnose page

### Verify / Read During Implementation
- `app.wxss` — reuse global theme tokens instead of redefining colors
- `pages/detail/detail.*` — mirror existing panel spacing, fixed action bar, and content card patterns
- `pages/index/index.json` — keep current component usage untouched unless a new component becomes necessary

## Implementation Notes

- Keep MVP to a **single diagnose page** with three UI states: input, analyzing, results.
- Do **not** introduce backend requests, storage, or model calls.
- Rules should be intentionally simple and explicit: keyword and regex matching over pasted text.
- Results should support both beginner-friendly summaries and expandable technical evidence.
- When multiple rules in the same category match, collapse to the highest-severity result for that category to avoid duplicate/conflicting cards.
- Use the existing `copy-button` component for copying full guidance text where possible instead of building a second clipboard component.
- Manual verification is acceptable because this project currently has no test runner or automated Mini Program test harness.

---

### Task 1: Add diagnose page route and homepage entry

**Files:**
- Modify: `app.json`
- Modify: `pages/index/index.js`
- Modify: `pages/index/index.wxml`
- Modify: `pages/index/index.wxss`

- [ ] **Step 1: Update routing to include the diagnose page**

Edit `app.json` so the `pages` array becomes:

```json
{
  "pages": [
    "pages/index/index",
    "pages/diagnose/diagnose",
    "pages/detail/detail"
  ]
}
```

- [ ] **Step 2: Add a homepage navigation handler**

Extend `pages/index/index.js` with a dedicated method:

```js
goToDiagnose() {
  wx.navigateTo({
    url: '/pages/diagnose/diagnose'
  });
}
```

Keep the existing `goToDetail` logic unchanged.

- [ ] **Step 3: Render a dedicated diagnose entry block on the homepage**

Insert a button-like card near the top of `pages/index/index.wxml`, above the existing tool list:

```xml
<view class="diagnose-entry" bindtap="goToDiagnose">
  <view class="diagnose-entry__badge">MVP</view>
  <text class="diagnose-entry__title">环境自检排错终端</text>
  <text class="diagnose-entry__desc">粘贴终端输出或报错日志，快速识别常见环境问题并获取修复建议。</text>
</view>
```

- [ ] **Step 4: Style the diagnose entry to match the existing homepage**

Add styles in `pages/index/index.wxss` using existing theme variables:

```css
.diagnose-entry {
  margin-top: 28rpx;
  padding: 28rpx;
  border: 1rpx solid rgba(77, 163, 255, 0.28);
  border-radius: 28rpx;
  background: linear-gradient(135deg, rgba(77, 163, 255, 0.18), rgba(13, 19, 36, 0.96));
  box-shadow: var(--shadow-panel);
}

.diagnose-entry__badge {
  display: inline-flex;
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(56, 211, 159, 0.16);
  color: var(--color-success);
  font-size: 20rpx;
}
```

Also add title / desc styles that match the project’s existing typography.

- [ ] **Step 5: Verify homepage navigation manually in WeChat DevTools**

Manual check:
1. Open the project in WeChat DevTools
2. Confirm homepage renders the new diagnose entry above the tool cards
3. Tap the diagnose entry
4. Expected: navigation reaches `pages/diagnose/diagnose`

- [ ] **Step 6: Commit the route and homepage entry work**

```bash
git add app.json pages/index/index.js pages/index/index.wxml pages/index/index.wxss
git commit -m "feat: add diagnose entry to homepage"
```

---

### Task 2: Create diagnosis rule data and pure matching helpers

**Files:**
- Create: `mock/diagnose-rules.js`
- Create: `utils/diagnose.js`

- [ ] **Step 1: Write the shared rule definitions**

Create `mock/diagnose-rules.js` exporting:

```js
const DIAGNOSE_RULES = [
  {
    id: 'node-missing',
    title: 'Node.js 环境',
    category: 'node',
    status: 'fail',
    priority: 90,
    patterns: [/node is not recognized/i, /node: command not found/i, /找不到.*node/i],
    summary: '未检测到可用的 Node.js 命令。',
    reason: '日志显示当前环境无法识别 node，通常说明 Node.js 未安装，或环境变量未生效。',
    suggestion: '先确认 Node.js 已安装，再重新打开终端检查版本号。',
    commands: ['node -v']
  }
];

const DIAGNOSE_SAMPLES = [
  'node -v\nnpm -v\nqclaw doctor',
  'node is not recognized as an internal or external command',
  'Error: connect ETIMEDOUT registry.npmjs.org'
];

module.exports = {
  DIAGNOSE_RULES,
  DIAGNOSE_SAMPLES
};
```

Include at least one rule for each spec category: `node`, `package-manager`, `git`, `network`, `cli`, `auth`.

- [ ] **Step 2: Add a failing manual-check matrix as comments in the helper file**

At the top of `utils/diagnose.js`, add a temporary implementation note block that lists the exact sample inputs the implementer must verify manually later:

```js
/*
Manual verification cases:
1. node is not recognized -> Node.js 环境 fail
2. npm ERR! code ECONNRESET -> 网络 / 代理 warning or fail
3. unauthorized / invalid api key -> 账号 / API Key fail
4. random text -> no matches fallback
*/
```

This is the closest practical substitute for a failing automated test in the current toolchain.

- [ ] **Step 3: Implement minimal text normalization and rule matching helpers**

Create `utils/diagnose.js` with pure functions shaped like:

```js
function normalizeInput(text = '') {
  return String(text || '').replace(/\r\n/g, '\n').trim();
}

function extractMatchedText(source = '', pattern) {
  if (!(pattern instanceof RegExp)) {
    return '';
  }

  const match = source.match(pattern);
  return match ? match[0] : '';
}

function getSeverityWeight(status = 'unknown') {
  const weights = { fail: 3, warning: 2, pass: 1, unknown: 0 };
  return weights[status] || 0;
}
```

- [ ] **Step 4: Implement category deduplication and result generation**

Continue `utils/diagnose.js` with a `diagnoseText` function that:
- normalizes the input
- scans all rules against the normalized text
- records the first matching snippet
- keeps only the highest-severity / highest-priority rule per category
- sorts final results by severity, then priority descending
- returns summary counts plus result cards

Target result shape:

```js
{
  input: normalizedText,
  isEmpty: false,
  summary: '发现 2 个明确问题，建议优先修复 CLI 安装和网络配置。',
  counts: {
    pass: 0,
    warning: 1,
    fail: 2,
    unknown: 0
  },
  results: [
    {
      id: 'cli-missing',
      title: 'CLI 安装状态',
      category: 'cli',
      status: 'fail',
      summary: '未识别到可用的 CLI 命令。',
      reason: '...',
      suggestion: '...',
      commands: ['qclaw --version'],
      matchedText: 'command not found',
      priority: 80
    }
  ]
}
```

- [ ] **Step 5: Add explicit fallback handling for no-match input**

When nothing matches, return a result object with:

```js
summary: '暂未识别出明确环境问题，请补充更完整的报错或版本输出。'
```

and an empty `results` array rather than a fake success card.

- [ ] **Step 6: Run manual verification with sample inputs in a scratch REPL or console**

Manual check examples:
- `node is not recognized as an internal or external command`
- `npm ERR! code ECONNRESET`
- `invalid api key`
- `hello world`

Expected:
- first three produce categorized matches
- last one produces the no-match fallback

- [ ] **Step 7: Commit the rule and helper layer**

```bash
git add mock/diagnose-rules.js utils/diagnose.js
git commit -m "feat: add diagnose rule engine"
```

---

### Task 3: Build the diagnose page input and analyzing states

**Files:**
- Create: `pages/diagnose/diagnose.json`
- Create: `pages/diagnose/diagnose.js`
- Create: `pages/diagnose/diagnose.wxml`
- Create: `pages/diagnose/diagnose.wxss`
- Read: `app.wxss`
- Read: `pages/detail/detail.wxss`

- [ ] **Step 1: Register page-local components**

Create `pages/diagnose/diagnose.json`:

```json
{
  "navigationBarTitleText": "环境自检排错终端",
  "usingComponents": {
    "copy-button": "/components/copy-button/copy-button"
  }
}
```

- [ ] **Step 2: Add the diagnose page state model**

Create `pages/diagnose/diagnose.js` with initial data shaped like:

```js
const { DIAGNOSE_SAMPLES } = require('../../mock/diagnose-rules');
const { diagnoseText } = require('../../utils/diagnose');

Page({
  data: {
    inputValue: '',
    isAnalyzing: false,
    hasResult: false,
    summary: '',
    counts: {
      pass: 0,
      warning: 0,
      fail: 0,
      unknown: 0
    },
    results: [],
    sampleVisible: false,
    expandedResultIds: [],
    copiedAdvice: ''
  }
});
```

- [ ] **Step 3: Implement input, example, and empty-submit handlers**

Add methods:
- `handleInput`
- `toggleSample`
- `fillSample`
- `handleSubmit`

`handleSubmit` must:
- trim the input
- toast on empty input
- enter `isAnalyzing: true`
- delay briefly with `setTimeout(..., 250)` before setting results, so the analyzing UI can actually render

- [ ] **Step 4: Render the input-state UI**

Create `pages/diagnose/diagnose.wxml` input section including:

```xml
<view class="panel hero-panel" wx:if="{{!hasResult}}">
  <text class="section-title">环境自检排错终端</text>
  <text class="section-desc">粘贴终端输出或报错日志，自动识别常见环境问题并生成修复建议。</text>

  <textarea
    class="diagnose-textarea"
    maxlength="-1"
    placeholder="例如：node -v\nnpm -v\n报错全文..."
    value="{{inputValue}}"
    bindinput="handleInput"
  />

  <view class="action-row">
    <button class="primary-button" bindtap="handleSubmit">开始诊断</button>
    <button class="ghost-button" bindtap="toggleSample">查看示例</button>
  </view>
</view>
```

- [ ] **Step 5: Add the sample-display block and analyzing state block**

Still in `pages/diagnose/diagnose.wxml`, render:
- a sample panel shown when `sampleVisible` is true
- an analyzing panel shown when `isAnalyzing` is true

Example analyzing copy:

```xml
<view class="panel status-panel" wx:if="{{isAnalyzing}}">
  <text class="status-title">正在诊断环境问题</text>
  <text class="status-line">正在识别环境关键词</text>
  <text class="status-line">正在匹配常见错误模式</text>
  <text class="status-line">正在生成修复建议</text>
</view>
```

- [ ] **Step 6: Style the input and analyzing states**

Create `pages/diagnose/diagnose.wxss` using the detail page’s card patterns. Include at minimum:
- panel/card styles
- textarea styles
- primary/ghost buttons
- sample chip styles
- status line styles

Keep all colors tied to existing global theme variables.

- [ ] **Step 7: Verify the input and analyzing states manually**

Manual check:
1. Page title shows correctly
2. Empty submit shows a toast and does not enter result state
3. Sample block toggles open/closed
4. Clicking a sample fills the textarea
5. Valid submit briefly shows the analyzing state before results render

- [ ] **Step 8: Commit the diagnose page shell**

```bash
git add pages/diagnose/diagnose.json pages/diagnose/diagnose.js pages/diagnose/diagnose.wxml pages/diagnose/diagnose.wxss
git commit -m "feat: add diagnose page shell"
```

---

### Task 4: Render diagnosis results, copy actions, and fallback states

**Files:**
- Modify: `pages/diagnose/diagnose.js`
- Modify: `pages/diagnose/diagnose.wxml`
- Modify: `pages/diagnose/diagnose.wxss`
- Read: `components/copy-button/copy-button.js`

- [ ] **Step 1: Expand submit handling to persist diagnosis output**

In `pages/diagnose/diagnose.js`, make `handleSubmit` call `diagnoseText` and map the result into page state:

```js
const diagnosis = diagnoseText(this.data.inputValue);

this.setData({
  isAnalyzing: false,
  hasResult: true,
  summary: diagnosis.summary,
  counts: diagnosis.counts,
  results: diagnosis.results,
  expandedResultIds: [],
  copiedAdvice: buildAdviceText(diagnosis.results)
});
```

Add a pure helper `buildAdviceText(results)` that concatenates each card’s title, suggestion, and commands into a copy-friendly string.

- [ ] **Step 2: Add result-card expansion and reset handlers**

Implement:
- `toggleResultDetail`
- `resetDiagnosis`

`toggleResultDetail` should add/remove result ids from `expandedResultIds`.
`resetDiagnosis` should return the page to input mode while preserving the existing input text unless the implementer has a strong reason not to.

- [ ] **Step 3: Render the summary and counts block**

Add result-state markup to `pages/diagnose/diagnose.wxml`:

```xml
<view class="panel summary-panel" wx:if="{{hasResult && !isAnalyzing}}">
  <text class="summary-title">诊断结果</text>
  <text class="summary-desc">{{summary}}</text>

  <view class="summary-counts">
    <view class="count-chip fail">失败 {{counts.fail}}</view>
    <view class="count-chip warning">警告 {{counts.warning}}</view>
    <view class="count-chip pass">通过 {{counts.pass}}</view>
  </view>
</view>
```

- [ ] **Step 4: Render the no-match fallback state**

When `hasResult` is true and `results.length === 0`, show a dedicated fallback card:

```xml
<view class="panel empty-result-panel" wx:if="{{hasResult && !isAnalyzing && !results.length}}">
  <text class="empty-result-title">暂未识别出明确问题</text>
  <text class="section-desc">请补充更完整的报错全文，或粘贴 node / npm / git / CLI 相关版本输出。</text>
</view>
```

- [ ] **Step 5: Render structured result cards with expandable evidence**

For each result card, show:
- title
- severity badge
- summary
- reason
- suggestion
- expandable technical details (`matchedText`, command list)

Suggested WXML structure:

```xml
<view class="result-card" wx:for="{{results}}" wx:key="id">
  <view class="result-card__header" data-id="{{item.id}}" bindtap="toggleResultDetail">
    <text class="result-card__title">{{item.title}}</text>
    <text class="result-card__badge {{item.status}}">{{item.status}}</text>
  </view>
  <text class="result-card__summary">{{item.summary}}</text>
  <text class="result-card__reason">{{item.reason}}</text>
  <text class="result-card__suggestion">{{item.suggestion}}</text>

  <view wx:if="{{expandedResultIds.includes(item.id)}}">
    <text class="result-card__evidence">命中依据：{{item.matchedText}}</text>
    <text class="result-card__command" wx:for="{{item.commands}}" wx:key="*this">{{item}}</text>
  </view>
</view>
```

If `includes` causes Mini Program template compatibility issues, precompute `expanded` on each result inside JS instead of calling `includes` from WXML.

- [ ] **Step 6: Add bottom actions for copying advice and restarting diagnosis**

At the bottom of the result state, render:

```xml
<view class="floating-actions" wx:if="{{hasResult && !isAnalyzing}}">
  <copy-button
    content="{{copiedAdvice}}"
    text="复制全部建议"
    successText="修复建议已复制"
  />
  <button class="ghost-button" bindtap="resetDiagnosis">重新诊断</button>
</view>
```

- [ ] **Step 7: Style severity states and floating actions**

Extend `pages/diagnose/diagnose.wxss` for:
- `fail`, `warning`, `pass` badges
- result cards
- expanded evidence block
- fixed bottom action bar similar to `pages/detail/detail.wxss`

- [ ] **Step 8: Verify diagnosis outputs manually with all four sample cases**

Manual checks:
1. `node is not recognized ...` => fail card for Node.js
2. `npm ERR! code ECONNRESET` => network-related card
3. `invalid api key` => auth-related card
4. `hello world` => no-match fallback card
5. Copy-all button copies the rendered guidance text
6. Re-diagnose returns to input mode without breaking state

- [ ] **Step 9: Commit result rendering and interactions**

```bash
git add pages/diagnose/diagnose.js pages/diagnose/diagnose.wxml pages/diagnose/diagnose.wxss
git commit -m "feat: show diagnose results and repair guidance"
```

---

### Task 5: Polish content, verify end-to-end flow, and document manual QA

**Files:**
- Modify: `mock/diagnose-rules.js`
- Modify: `pages/diagnose/diagnose.js`
- Modify: `pages/diagnose/diagnose.wxml`
- Modify: `pages/diagnose/diagnose.wxss`
- Optional Notes Update: `docs/superpowers/specs/2026-03-25-miniapp-diagnose-terminal-design.md` only if the implemented behavior materially changes from spec

- [ ] **Step 1: Review all user-facing copy for mixed audience clarity**

Check and tighten wording so default result text is understandable to beginners while still precise enough for developers. Prefer copy such as:
- `未检测到可用的 Node.js 命令。`
- `日志显示当前网络请求超时，可能与代理或网络连通性有关。`

Avoid raw English-only error text in the summary unless it is shown as supporting evidence.

- [ ] **Step 2: Ensure result ordering and category deduplication behave correctly**

Re-check helper behavior so:
- fail sorts ahead of warning, warning ahead of pass
- duplicate category matches collapse to one card
- the highest-severity card survives ties

- [ ] **Step 3: Run full manual end-to-end verification in WeChat DevTools**

End-to-end checklist:
1. Launch app from homepage
2. Open diagnose page from the new homepage entry
3. Toggle sample input panel
4. Fill sample input
5. Run diagnosis
6. Expand a result card
7. Copy all advice
8. Restart diagnosis
9. Paste a no-match string and verify fallback guidance

Expected: the whole flow works without navigation errors, empty screens, or stale state.

- [ ] **Step 4: Record manual QA notes in the final commit message body or PR description**

Capture the exact sample inputs used during manual verification so reviewers know what was exercised:
- node missing text
- network timeout text
- invalid api key text
- no-match text

- [ ] **Step 5: Commit the final polish**

```bash
git add mock/diagnose-rules.js pages/diagnose/diagnose.js pages/diagnose/diagnose.wxml pages/diagnose/diagnose.wxss
git commit -m "refactor: polish diagnose terminal UX"
```

---

## Final Verification Commands

Run these before claiming the work is done:

```bash
git status --short
```

Expected: clean working tree.

Then manually verify in WeChat DevTools:
- homepage diagnose entry is visible and tappable
- diagnose page handles empty input, samples, analyzing state, results, fallback, copy, and reset
- existing homepage tool navigation still works
- existing detail page still loads and copy button still works

## Handoff Notes

- Do not add backend integration, cloud functions, or AI calls during implementation.
- If Mini Program template expressions make `expandedResultIds.includes(item.id)` unreliable, move that logic into JS immediately; do not fight the template system.
- If the existing `copy-button` component cannot support the diagnose result copy use case without awkward hacks, make the smallest targeted improvement to that component and update this plan before continuing.
