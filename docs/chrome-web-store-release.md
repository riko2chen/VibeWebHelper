# Chrome Web Store Release Notes

## Permission Strategy

The extension is designed to request the minimum useful install-time permissions.

Default site access is limited to local development pages:

- `http://localhost/*`
- `https://localhost/*`
- `http://127.0.0.1/*`
- `https://127.0.0.1/*`

External sites are declared as optional host permissions:

- `http://*/*`
- `https://*/*`

Users must explicitly grant access to a non-local site from the side panel before the content script is injected there.

This follows Chrome's recommended direction for optional permissions: request access at runtime, when the user understands why the extension needs it.

## User-Facing Permission Explanation

Suggested store copy:

> Vibe Web Helper works right away on localhost and 127.0.0.1. On any other site, it asks for permission first, so people can clearly choose where they want to use it.

## Current Extension Behavior

- Runs automatically on local development pages only.
- Lets people hold `Shift` and click the part of the page they want to change.
- Opens a small box to describe the change in plain language.
- Copies the captured content right away when available.
- Keeps saved changes locally in Chrome extension storage.
- Shows all saved changes for the current page in the Chrome Side Panel.
- Lets people copy one change or all changes for the page.
- Lets people download the current page changes as Markdown or JSON.

## Store Listing Checklist

- Extension name: `Vibe Web Helper`
- Short description: describe page changes, then copy or download them for AI
- Category: Developer Tools
- Screenshots:
  - Side panel with captured edits
  - In-page Shift+Click dialog
  - Options page
- Icon sizes:
  - 16x16
  - 32x32
  - 48x48
  - 128x128
- Privacy disclosure:
  - No remote server is required for browser-only mode.
  - Captured edit drafts are stored in Chrome extension local storage.
- Prompt text is copied to the user's clipboard only after user capture.
- Exported Markdown or JSON files are generated locally in the browser.
- External sites require explicit user-granted site access.

## Pre-Submission Checks

- Run `npm test`.
- Run `npm run build:extension`.
- Load `dist/extension` unpacked and verify local-page capture.
- Verify a non-local page does not get content script behavior before permission is granted.
- Verify `Allow this site` prompts for permission and injects the content script.
- Verify one captured item is copied immediately.
- Verify the side panel can copy the full page prompt.
- Verify the side panel can export Markdown and JSON for the current page draft.

## GitHub Release ZIP

The repository is configured to create a GitHub Release and upload a Chrome-loadable ZIP when a tag like `v0.1.0` is pushed.

Release flow:

- Update `package.json` version first.
- Commit the version change to `main`.
- Create and push a matching tag, for example:
  - `git tag v0.1.0`
  - `git push origin v0.1.0`

The GitHub Actions workflow will then:

- run `npm ci`
- run `npm test`
- run `npm run build:extension`
- zip `dist/extension`
- create a GitHub Release
- upload `vibe-web-helper-v0.1.0.zip`

Guardrail:

- The workflow fails if the tag version does not match `package.json`.
