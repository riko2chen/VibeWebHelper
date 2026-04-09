# Browser Extension + Local Bridge AI Edit Flow Design

## Summary

This document defines the first version of a workflow that lets a user select elements directly on a web page, describe desired changes in natural language, and generate a structured prompt for an AI coding agent without manually copying XPath, selectors, or DOM snippets.

The system is composed of:

- A Chrome extension for element selection and in-page interaction
- A local bridge service that receives structured edit requests
- A prompt generation layer that writes task artifacts to disk for terminal-side manual use

The first version does not automatically edit code and does not inject text into an existing terminal session. Its purpose is to make element targeting, context capture, project association, and prompt generation reliable.

## Goals

- Allow `Shift + Click` on any page element to open an edit dialog
- Capture enough structured context that the user does not need to manually copy XPath or selectors
- Support two send modes:
  - single-send
  - page-batch-send
- Associate a local page such as `127.0.0.1:3000` or `localhost:5173` with a likely local project
- Generate a high-quality prompt file and metadata file for later manual use in the terminal
- Keep the design extensible toward future automatic execution

## Non-Goals

- No automatic code modification in v1
- No direct terminal session control in v1
- No cross-page batch session in v1
- No screenshot-heavy vision workflow in v1
- No precise DOM-to-source mapping guarantee in v1
- No support for remote production sites beyond context capture and prompt generation

## User Experience

### Element Capture

1. The user holds `Shift`
2. The extension highlights the element currently under the pointer
3. The user clicks while holding `Shift`
4. The clicked element becomes the selected target
5. The extension opens a lightweight in-page dialog
6. The user writes the requested change
7. The extension either sends immediately or stores the item in the current page draft, depending on settings

### Send Modes

#### Single Send

Each submitted edit request is sent immediately to the local bridge and becomes its own task packet.

#### Page Batch Send

Each submitted edit request becomes an `edit item` in the current page draft. The extension shows a lightweight page-level draft entry point with:

- current item count
- item list
- item removal
- item description editing
- send-all-for-this-page action

Batch grouping is page-based. The design does not attempt to merge edits across different pages. If multiple pages use the same component, the coding agent is expected to infer that during code changes.

## High-Level Architecture

### Components

#### 1. Chrome Extension

Responsibilities:

- detect `Shift + Hover`
- detect `Shift + Click`
- highlight target elements
- collect page and element context
- show the edit dialog
- manage page draft state for batch mode
- send tasks to the local bridge
- present bridge response and task output locations

Relevant inspiration from `xpath_tools`:

- hover inspection pattern
- page overlay/highlight
- content/background messaging structure

The extension should reuse the general shape of these ideas but should produce AI task packets rather than XPath-sidepanel output.

#### 2. Local Bridge

Responsibilities:

- expose a small local HTTP API
- receive structured capture data from the extension
- identify the likely local project
- generate prompt artifacts
- write task files to disk
- return task IDs, prompt paths, and project match results

The bridge is the integration boundary between browser interaction and terminal-side manual AI usage.

#### 3. Prompt Artifact Writer

Responsibilities:

- normalize raw element capture into a stable task model
- merge multiple page items into one batch prompt when required
- write task directory contents:
  - `prompt.md`
  - `meta.json`
  - optional `items.json`

## Extension Design

### Runtime Model

The extension should have:

- content runtime injected into eligible pages
- background service worker for tab-level coordination and settings
- options page for user settings

The content runtime should be the primary owner of:

- current hovered element
- current selected element
- page draft state for the current page
- local dialog UI

### Interaction Details

#### Hover Behavior

- Hover only activates while `Shift` is held
- Highlight overlay should ignore extension-owned UI
- Releasing `Shift` clears transient hover state if no dialog is active

#### Click Behavior

- `Shift + Click` captures the current element
- Default click behavior should be prevented when practical to avoid accidental navigation
- If the target is inside extension UI, ignore it

#### Dialog Fields

The in-page dialog should initially include:

- free-text instruction
- readonly page URL
- readonly target summary
- current send mode
- submit button
- cancel button

Optional future fields:

- importance
- design intent tags
- component hint

### Draft Behavior in Batch Mode

The page draft key should be based on the current page URL.

Each draft item should contain:

- stable item ID
- element summary
- selector and XPath candidates
- user instruction
- capture timestamp

The extension should surface a minimal draft manager for the current page only.

## Local Bridge API

The first version should expose these endpoints:

### `GET /health`

Used by the extension to check whether the bridge is available.

Response:

```json
{
  "ok": true
}
```

### `POST /capture-item`

Used by single-send mode.

Input:

```json
{
  "page": {},
  "item": {}
}
```

Output:

```json
{
  "task_id": "task_20260410_023000_001",
  "mode": "single",
  "project_match": {},
  "prompt_path": "/Users/mads/.vibe-web-helper/tasks/.../prompt.md",
  "meta_path": "/Users/mads/.vibe-web-helper/tasks/.../meta.json"
}
```

### `POST /capture-page-batch`

Used by page-batch-send mode.

Input:

```json
{
  "page": {},
  "items": []
}
```

Output shape matches `POST /capture-item` but `mode` is `page_batch`.

### `GET /projects/match?url=...`

Optional preflight endpoint for project match preview.

## Data Model

### Edit Item

An `edit item` represents one user request against one selected element.

Suggested shape:

```json
{
  "item_id": "item_001",
  "page_url": "http://127.0.0.1:3000/settings/profile",
  "page_title": "Profile Settings",
  "selector_candidates": [
    "[data-testid='save-button']",
    "button[type='submit']"
  ],
  "xpath_candidates": [
    "//button[@type='submit']"
  ],
  "element_text": "Save",
  "html_snippet": "<button type='submit'>Save</button>",
  "context_text": "Profile changes are not saved until you click Save.",
  "rect": {
    "x": 120,
    "y": 80,
    "width": 88,
    "height": 32
  },
  "instruction": "Make this a clearer primary CTA and reduce border radius.",
  "captured_at": "2026-04-10T02:30:00+08:00"
}
```

### Page Draft

A page draft is a collection of `edit item`s grouped by page URL.

Suggested shape:

```json
{
  "page_url": "http://127.0.0.1:3000/settings/profile",
  "page_title": "Profile Settings",
  "items": []
}
```

### Task Packet

A task packet is the final artifact bundle produced by the bridge.

Suggested shape:

```json
{
  "task_id": "task_20260410_023000_001",
  "mode": "page_batch",
  "page_url": "http://127.0.0.1:3000/settings/profile",
  "project_match": {
    "status": "matched",
    "project_root": "/Users/mads/Project/foo",
    "confidence": 0.86,
    "reason": "matched localhost:3000 to running Vite project"
  },
  "items": [],
  "prompt_path": "/Users/mads/.vibe-web-helper/tasks/task_20260410_023000_001/prompt.md",
  "meta_path": "/Users/mads/.vibe-web-helper/tasks/task_20260410_023000_001/meta.json"
}
```

## Element Context Capture

XPath should not be treated as the only output. It is one of several locator signals.

Each capture should include:

- selector candidates
- XPath candidates
- visible text
- trimmed HTML snippet
- nearby context text
- bounding rect
- page URL
- page title
- timestamp

The extension should prefer resilient selector strategies first, then include XPath as an additional locator channel.

## Project Recognition Strategy

Project association should use multi-signal scoring rather than a single rule.

### Signal Order

#### 1. Static Port Mapping

User-configured or cached mapping from host and port to project root.

This is the highest-confidence and simplest signal for v1.

#### 2. Running Process Clues

Infer a project root from active local dev processes:

- `vite`
- `next dev`
- `webpack dev server`
- `npm run dev`
- `pnpm dev`
- similar local dev commands

The bridge should inspect process metadata when possible and connect port to working directory.

#### 3. Page Feature Hints

Infer framework or project identity using page signals:

- script URLs
- framework-specific asset patterns
- page title
- meta tags
- dev-specific resource endpoints

Examples:

- `/_next/static/`
- `/@vite/client`
- dev bundle naming conventions

#### 4. Manual Confirmation Cache

When matching is ambiguous, allow manual project selection and cache the result for future requests.

### Match States

The bridge should return one of:

- `matched`
- `ambiguous`
- `unmatched`

Project recognition must never block prompt generation.

## Failure and Fallback Behavior

If project recognition fails:

- the bridge still generates the task artifacts
- the prompt explicitly states that project association is uncertain
- the task still includes page URL, port, framework hints, and element context

If the bridge is offline:

- the extension should show a clear error
- optionally allow local draft retention so the user can retry later

If selector quality is weak:

- the task should still be generated
- the prompt should say that locator confidence is low

## Prompt Generation

### Prompt Goals

The generated prompt should:

- summarize the user intent
- preserve source facts from the page capture
- help the coding agent find the likely source files
- encourage shared-component reasoning where appropriate
- produce a stable manual handoff artifact

### Single-Send Prompt Shape

Recommended sections:

1. Task
2. Page Context
3. Project Match
4. Target Element
5. Requested Change
6. Instructions For The Coding Agent

### Page-Batch Prompt Shape

Recommended sections:

1. Task
2. Page Context
3. Project Match
4. Edit Requests
5. Instructions For The Coding Agent
6. Output Expectations

Batch prompts should explicitly tell the coding agent to detect whether multiple captured requests belong to the same component abstraction or style system.

### Example Prompt Skeleton

```md
# Task

Update the current page based on the following UI edit requests collected from the browser.

## Page Context
- URL: http://127.0.0.1:3000/settings/profile
- Title: Profile Settings
- Project match: /Users/mads/Project/foo
- Match confidence: 0.86
- Framework hints: Vite, React

## Edit Requests

### Item 1
- Element text: Save
- Selector candidates:
  - [data-testid="save-button"]
  - button[type="submit"]
- XPath candidates:
  - //button[@type='submit']
- HTML snippet:
  - <button type="submit">Save</button>
- Nearby context:
  - Profile changes are not saved until you click Save.
- Requested change:
  - Make this a clearer primary CTA and reduce border radius.

## Instructions For The Coding Agent
- Find the most likely source files for the targeted UI.
- Prefer component-level fixes when multiple edits point to the same shared component.
- Preserve existing design system conventions unless the requested change clearly requires deviation.
- If project mapping is uncertain, say so explicitly before editing.
- Summarize the files changed and why.
```

## Settings

The extension options page should support:

- bridge URL
- send mode
- project root mappings for host and port
- whether manual project confirmations should be remembered
- prompt output directory
- whether batch-send should show a preview before final submission

## Internal Boundaries

### Extension Owns

- browser interaction
- element capture
- page draft state
- settings UI
- bridge request submission

### Bridge Owns

- task IDs
- project recognition
- task artifact writing
- prompt generation

### Terminal Workflow Owns

- opening and using `prompt.md`
- choosing the coding agent
- deciding whether to execute changes

## Testing Strategy

### Extension-Level

- hover state works only with `Shift`
- extension UI is ignored during targeting
- `Shift + Click` captures target correctly
- dialog submit works in both modes
- page draft item management works
- bridge error states are visible

### Bridge-Level

- `POST /capture-item` writes expected artifacts
- `POST /capture-page-batch` merges items correctly
- project match scoring returns expected status
- unmatched projects still generate prompts
- malformed payloads return useful errors

### End-to-End

- local page on `localhost` or `127.0.0.1`
- select element
- submit request
- receive task ID and prompt path
- open prompt artifact and verify content quality

## Risks

### Risk: Weak Project Association

Mitigation:

- support manual mapping
- support confidence scores
- do not block artifact generation

### Risk: Fragile DOM Locators

Mitigation:

- include multiple locator strategies
- include HTML and nearby context
- encourage agent-side interpretation rather than relying on one XPath

### Risk: Extension UI Interferes With Page Interaction

Mitigation:

- isolate overlay and dialog carefully
- ignore extension-owned DOM during hover and click targeting

### Risk: First Version Scope Creep

Mitigation:

- keep terminal integration manual
- do not attempt auto-edit or cross-page sessions in v1

## Recommended Implementation Path

### Phase 1

- scaffold extension
- implement `Shift + Hover + Click`
- show lightweight input dialog
- support single-send mode

### Phase 2

- add page draft state
- add batch-send mode
- add batch preview and send

### Phase 3

- implement local bridge
- write task artifacts
- add project recognition and manual mapping

### Phase 4

- refine prompt quality
- improve project confidence reporting
- add retries and better bridge diagnostics

## Decision Log

- Use Chrome extension instead of a dev-server-only integration because page-level interaction must feel native
- Use a local bridge instead of direct terminal control because terminal text injection is not a stable protocol boundary
- Use prompt file output in v1 rather than auto-execution to keep the first version reliable
- Group batch items by page rather than by manual multi-page session
- Treat XPath as supporting context, not the primary product

## Open Questions For Later Versions

- Should the bridge expose WebSocket or SSE status updates back to the extension?
- Should the extension support optional screenshots?
- Should future versions integrate with a specific coding agent protocol?
- Should page drafts persist across browser restarts?

## Execution Handoff

This document is intended to be the source of truth for implementation planning. Any later plan should preserve these core constraints:

- v1 remains manual on the terminal side
- single-send and page-batch-send are both required
- batch grouping remains page-based
- project recognition enhances but never blocks task generation
- prompt artifacts remain the primary output of the bridge
