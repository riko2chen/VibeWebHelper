# Browser Bridge AI Edit Flow Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a first-version Chrome extension and local bridge that capture `Shift + Click` page edits, support single-send and page-batch-send, associate local pages with projects, and write prompt artifacts for terminal-side manual AI use.

**Architecture:** The browser extension owns element targeting, capture, dialog UI, settings, and page draft state. A local Node bridge owns HTTP APIs, project matching, and prompt artifact generation. Shared TypeScript models keep the capture contract consistent across both sides.

**Tech Stack:** TypeScript, Vite, React, Chrome Extension APIs, Node.js, Vitest

---

## File Structure

- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `src/shared/types.ts`
- Create: `src/shared/pageKey.ts`
- Create: `src/shared/prompt.ts`
- Create: `src/shared/selectors.ts`
- Create: `src/extension/manifest.ts`
- Create: `src/extension/background/service-worker.ts`
- Create: `src/extension/runtime/messages.ts`
- Create: `src/extension/content/index.tsx`
- Create: `src/extension/content/overlay.ts`
- Create: `src/extension/content/inspector.ts`
- Create: `src/extension/content/dialog.tsx`
- Create: `src/extension/content/draftStore.ts`
- Create: `src/extension/options/main.tsx`
- Create: `src/extension/options/options.css`
- Create: `src/bridge/server.ts`
- Create: `src/bridge/routes.ts`
- Create: `src/bridge/projectMatcher.ts`
- Create: `src/bridge/taskWriter.ts`
- Create: `src/bridge/fsPaths.ts`
- Create: `src/bridge/index.ts`
- Create: `public/icons/.gitkeep`
- Create: `tests/shared/pageKey.test.ts`
- Create: `tests/shared/prompt.test.ts`
- Create: `tests/bridge/projectMatcher.test.ts`
- Create: `tests/bridge/taskWriter.test.ts`
- Create: `tests/extension/draftStore.test.ts`
- Create: `tests/extension/inspector.test.ts`

### Task 1: Bootstrap Project Tooling

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`

- [ ] **Step 1: Write the failing tooling smoke test**

Use `npm test` against a placeholder shared test after adding the test runner config reference.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because source files and test setup are not complete yet.

- [ ] **Step 3: Write minimal project tooling**

Add scripts for:
- `build:extension`
- `build:bridge`
- `test`
- `dev:bridge`

Configure Vite and Vitest for a mixed extension plus Node TypeScript project.

- [ ] **Step 4: Run test to verify the runner works**

Run: `npm test`
Expected: test runner starts and reports missing feature tests rather than configuration errors.

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json vite.config.ts vitest.config.ts
git commit -m "chore: bootstrap browser bridge project tooling"
```

### Task 2: Shared Models And Page Grouping

**Files:**
- Create: `src/shared/types.ts`
- Create: `src/shared/pageKey.ts`
- Test: `tests/shared/pageKey.test.ts`

- [ ] **Step 1: Write the failing test**

Test that page keys normalize URL grouping by full page URL and preserve host, port, pathname, and query string.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/shared/pageKey.test.ts`
Expected: FAIL because `pageKey` is not implemented.

- [ ] **Step 3: Write minimal implementation**

Add core shared task models and a page-key helper used by extension draft storage.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/shared/pageKey.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/shared/types.ts src/shared/pageKey.ts tests/shared/pageKey.test.ts
git commit -m "feat: add shared capture models and page grouping"
```

### Task 3: Prompt Generation

**Files:**
- Create: `src/shared/prompt.ts`
- Test: `tests/shared/prompt.test.ts`

- [ ] **Step 1: Write the failing test**

Test single-send prompt structure and page-batch prompt structure with multiple edit items.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/shared/prompt.test.ts`
Expected: FAIL because prompt generation does not exist.

- [ ] **Step 3: Write minimal implementation**

Implement deterministic prompt generation from shared task packet types.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/shared/prompt.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/shared/prompt.ts tests/shared/prompt.test.ts
git commit -m "feat: add prompt generation for edit tasks"
```

### Task 4: Draft Store For Page Batch Mode

**Files:**
- Create: `src/extension/content/draftStore.ts`
- Test: `tests/extension/draftStore.test.ts`

- [ ] **Step 1: Write the failing test**

Test add, update, remove, and clear behavior for page-scoped draft items.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/extension/draftStore.test.ts`
Expected: FAIL because draft store is not implemented.

- [ ] **Step 3: Write minimal implementation**

Implement in-memory page draft state with pure functions first.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/extension/draftStore.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/extension/content/draftStore.ts tests/extension/draftStore.test.ts
git commit -m "feat: add page draft store for batch send"
```

### Task 5: Element Inspection Core

**Files:**
- Create: `src/shared/selectors.ts`
- Create: `src/extension/content/overlay.ts`
- Create: `src/extension/content/inspector.ts`
- Test: `tests/extension/inspector.test.ts`

- [ ] **Step 1: Write the failing test**

Test that `Shift + Hover` surfaces target elements, ignores extension-owned roots, and captures a clicked element summary.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/extension/inspector.test.ts`
Expected: FAIL because inspection code is not implemented.

- [ ] **Step 3: Write minimal implementation**

Implement overlay drawing, pointer tracking, target capture, and selector candidate extraction.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/extension/inspector.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/shared/selectors.ts src/extension/content/overlay.ts src/extension/content/inspector.ts tests/extension/inspector.test.ts
git commit -m "feat: add shift-click element inspection flow"
```

### Task 6: Content Runtime And Dialog Flow

**Files:**
- Create: `src/extension/runtime/messages.ts`
- Create: `src/extension/content/dialog.tsx`
- Create: `src/extension/content/index.tsx`

- [ ] **Step 1: Write the failing test**

Extend the inspector-side tests or add content runtime tests asserting single-send and batch-save paths dispatch the right payloads.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/extension/inspector.test.ts`
Expected: FAIL because runtime orchestration is incomplete.

- [ ] **Step 3: Write minimal implementation**

Build the content runtime that:
- mounts overlay and dialog
- checks settings
- submits single items to bridge
- stores batch items locally

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/extension/inspector.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/extension/runtime/messages.ts src/extension/content/dialog.tsx src/extension/content/index.tsx tests/extension/inspector.test.ts
git commit -m "feat: add content runtime for capture and draft flow"
```

### Task 7: Extension Background And Options

**Files:**
- Create: `src/extension/manifest.ts`
- Create: `src/extension/background/service-worker.ts`
- Create: `src/extension/options/main.tsx`
- Create: `src/extension/options/options.css`
- Create: `public/icons/.gitkeep`

- [ ] **Step 1: Write the failing test**

Add focused tests for settings defaults and runtime message handling where practical.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because background and options wiring is incomplete.

- [ ] **Step 3: Write minimal implementation**

Implement:
- manifest
- service worker messaging
- options page for bridge URL, send mode, output directory, remembered mappings

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS for the current suite.

- [ ] **Step 5: Commit**

```bash
git add src/extension/manifest.ts src/extension/background/service-worker.ts src/extension/options/main.tsx src/extension/options/options.css public/icons/.gitkeep
git commit -m "feat: add extension settings and background wiring"
```

### Task 8: Bridge Project Matching

**Files:**
- Create: `src/bridge/projectMatcher.ts`
- Test: `tests/bridge/projectMatcher.test.ts`

- [ ] **Step 1: Write the failing test**

Test `matched`, `ambiguous`, and `unmatched` outcomes using static mappings and page hints.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/bridge/projectMatcher.test.ts`
Expected: FAIL because matcher is not implemented.

- [ ] **Step 3: Write minimal implementation**

Implement multi-signal matching with:
- explicit host-port mappings
- page-hint inference
- confidence and reason output

Leave process inspection as a minimal stub if needed for v1.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/bridge/projectMatcher.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/bridge/projectMatcher.ts tests/bridge/projectMatcher.test.ts
git commit -m "feat: add local project matching for captured pages"
```

### Task 9: Bridge Task Writing

**Files:**
- Create: `src/bridge/fsPaths.ts`
- Create: `src/bridge/taskWriter.ts`
- Test: `tests/bridge/taskWriter.test.ts`

- [ ] **Step 1: Write the failing test**

Test that writing a single task and batch task creates `prompt.md` and `meta.json` with expected content.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/bridge/taskWriter.test.ts`
Expected: FAIL because task writer is not implemented.

- [ ] **Step 3: Write minimal implementation**

Implement task directory naming, artifact writing, and prompt serialization.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/bridge/taskWriter.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/bridge/fsPaths.ts src/bridge/taskWriter.ts tests/bridge/taskWriter.test.ts
git commit -m "feat: write prompt artifacts for captured edit tasks"
```

### Task 10: Bridge HTTP Server

**Files:**
- Create: `src/bridge/routes.ts`
- Create: `src/bridge/server.ts`
- Create: `src/bridge/index.ts`

- [ ] **Step 1: Write the failing test**

Add bridge route tests covering:
- `GET /health`
- `POST /capture-item`
- `POST /capture-page-batch`

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because server routes are not implemented.

- [ ] **Step 3: Write minimal implementation**

Implement HTTP server endpoints using the matcher and task writer.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/bridge/routes.ts src/bridge/server.ts src/bridge/index.ts tests/bridge/taskWriter.test.ts tests/bridge/projectMatcher.test.ts tests/shared/prompt.test.ts
git commit -m "feat: expose local bridge capture APIs"
```

### Task 11: Build Verification

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Write the failing verification command**

Run both production builds.

- [ ] **Step 2: Run build to verify gaps**

Run: `npm run build:extension`
Run: `npm run build:bridge`
Expected: identify any missing build config or type issues.

- [ ] **Step 3: Write minimal fixes**

Resolve build or type issues without widening scope.

- [ ] **Step 4: Run verification**

Run:
- `npm test`
- `npm run build:extension`
- `npm run build:bridge`

Expected: all pass cleanly.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "chore: verify extension and bridge builds"
```
