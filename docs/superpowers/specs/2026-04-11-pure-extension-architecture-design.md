# Pure Extension Architecture Design

**Date:** 2026-04-11

## Goal

Remove the local bridge subsystem entirely and reshape the project as a single browser extension codebase. The extension should capture UI edit requests, persist them in browser storage, and let the user copy prompts or export the current page draft as Markdown or JSON.

## Scope

- Delete all bridge runtime code, build steps, and tests.
- Keep the existing extension surfaces: content script, background service worker, side panel, and options page.
- Reorganize extension-specific logic so the codebase reads like a browser extension project instead of a mixed extension/server project.
- Add browser-native export flows for the current page draft.

## Architecture

The project becomes extension-only. `src/extension` is the primary application boundary and owns browser APIs, storage, exports, and UI composition. Shared helpers stay shared only when they are genuinely UI-surface-agnostic; extension-only data models and logic move under `src/extension`.

The browser runtime remains event-driven:

- The content script captures page elements and sends normalized draft items.
- The background worker owns storage initialization, content script injection, permission checks, and message handling.
- The side panel becomes the operational UI for reviewing draft items, copying prompts, clearing a page, and exporting Markdown or JSON files.
- The options page stays focused on extension behavior flags.

## Proposed File Structure

`src/extension/background`
Service worker entry and message orchestration.

`src/extension/content`
Capture overlay, inspector, dialog, and page interaction code.

`src/extension/sidepanel`
Review and export UI for the current page draft.

`src/extension/options`
Settings UI.

`src/extension/storage`
Draft and settings storage helpers.

`src/extension/export`
Draft-to-Markdown / JSON formatting and browser download helpers.

`src/extension/runtime`
Runtime message types and extension-wide constants.

## Data Flow

1. Content script captures an element and emits a runtime message with page context and the edit item.
2. Background worker validates the message, loads current drafts from storage, appends the item, persists the result, and optionally opens the side panel.
3. Side panel loads the active tab draft from storage, renders items, and offers copy/export actions.
4. Export actions transform the current page draft into a serializable artifact and trigger a browser download from extension code.

## Export Behavior

Exports are page-scoped. Each exported file represents the current active page draft only.

- Markdown export is human-readable and optimized for sharing with coding agents.
- JSON export preserves structured page and item data for tooling or archival use.
- File names should be deterministic enough to identify the page and export type.

## Error Handling

- When the current page has no draft, export controls should be disabled or absent.
- Export failures should surface an inline status message in the side panel.
- Permission-denied site flows remain in the side panel and stay separate from export failures.
- Storage defaults should remain resilient when no data exists yet.

## Testing Strategy

- Remove all bridge tests.
- Add or update unit tests for storage helpers, export formatters, and extension message behavior impacted by the restructure.
- Keep side panel behavior covered where practical, especially around export availability and formatting boundaries.

## Non-Goals

- No local server.
- No writing task artifacts into local project folders.
- No project matching or host-to-project mapping.
- No expansion into multi-page export management in this pass.
