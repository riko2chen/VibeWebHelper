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

> Vibe Web Helper runs automatically on localhost and 127.0.0.1 so developers can capture UI edit requests from local development pages. For any other website, the extension asks for site-specific permission before it runs.

## Current Extension Behavior

- Runs automatically on local development pages only.
- Captures `Shift + Click` interactions on page elements.
- Opens a small in-page request dialog.
- Copies the single captured prompt immediately, when enabled.
- Stores captured items locally in Chrome extension storage.
- Shows all captured edits for the current page in the Chrome Side Panel.
- Allows copying one item or the full page prompt.

## Store Listing Checklist

- Extension name: `Vibe Web Helper`
- Short description: capture page UI edit requests and copy AI-ready prompts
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
  - External sites require explicit user-granted site access.

## Pre-Submission Checks

- Run `npm test`.
- Run `npm run build:extension`.
- Load `dist/extension` unpacked and verify local-page capture.
- Verify a non-local page does not get content script behavior before permission is granted.
- Verify `Enable on this site` prompts for permission and injects the content script.
- Verify one captured item is copied immediately.
- Verify the side panel can copy the full page prompt.
