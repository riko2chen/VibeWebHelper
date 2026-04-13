# Pure Extension Architecture Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the bridge subsystem and ship an extension-only architecture with page draft export to Markdown and JSON.

**Architecture:** The extension owns all runtime behavior. Browser APIs remain at the edge, while storage, export formatting, and runtime contracts move into extension-scoped modules. The side panel becomes the primary operator surface for reviewing, copying, clearing, and exporting page drafts.

**Tech Stack:** TypeScript, Chrome Extensions Manifest V3, esbuild, Vitest, jsdom

---

### Task 1: Remove bridge build/runtime surface

**Files:**
- Delete: `src/bridge/index.ts`
- Delete: `src/bridge/server.ts`
- Delete: `src/bridge/routes.ts`
- Delete: `src/bridge/taskWriter.ts`
- Delete: `src/bridge/projectMatcher.ts`
- Delete: `src/bridge/fsPaths.ts`
- Delete: `scripts/build-bridge.mjs`
- Modify: `package.json`
- Delete: `tests/bridge/projectMatcher.test.ts`
- Delete: `tests/bridge/routes.test.ts`
- Delete: `tests/bridge/taskWriter.test.ts`

- [ ] **Step 1: Remove bridge tests and references**
- [ ] **Step 2: Remove bridge runtime/build files**
- [ ] **Step 3: Update package scripts so the package describes an extension-only project**
- [ ] **Step 4: Run test suite to catch stale imports**

### Task 2: Re-home extension-only domain modules

**Files:**
- Create: `src/extension/runtime/types.ts`
- Create: `src/extension/runtime/pageKey.ts`
- Create: `src/extension/runtime/siteAccess.ts`
- Create: `src/extension/export/formatters.ts`
- Create: `src/extension/export/download.ts`
- Modify: `src/extension/background/service-worker.ts`
- Modify: `src/extension/content/index.ts`
- Modify: `src/extension/sidepanel/main.ts`
- Modify: `src/extension/runtime/browserDraftStore.ts`
- Delete or stop using: `src/shared/browserTypes.ts`
- Delete or stop using: `src/shared/browserPrompt.ts`
- Delete or stop using: `src/shared/pageKey.ts`
- Delete or stop using: `src/shared/siteAccess.ts`

- [ ] **Step 1: Write failing tests for new export/runtime module boundaries**
- [ ] **Step 2: Move extension-only types/helpers under `src/extension`**
- [ ] **Step 3: Update imports across background, content, side panel, and tests**
- [ ] **Step 4: Re-run targeted tests**

### Task 3: Add export formatters and side panel actions

**Files:**
- Create: `tests/extension/exportFormatters.test.ts`
- Modify: `src/extension/sidepanel/main.ts`
- Modify: `src/extension/sidepanel/panel.css`
- Modify: `tests/extension/*` as needed for side panel/export behavior

- [ ] **Step 1: Write failing tests for Markdown and JSON export output**
- [ ] **Step 2: Implement formatter helpers and download helpers**
- [ ] **Step 3: Add side panel export controls and status handling**
- [ ] **Step 4: Verify export actions are available only when a draft exists**

### Task 4: Final cleanup and verification

**Files:**
- Modify: `tests/shared/*` or relocate them if they now belong to extension modules
- Modify: `docs/chrome-web-store-release.md` if it references bridge assumptions

- [ ] **Step 1: Remove dead shared modules or relocate surviving tests**
- [ ] **Step 2: Run full test suite**
- [ ] **Step 3: Run extension build**
- [ ] **Step 4: Review final tree for extension-only structure**
