# Vibe Web Helper

[![Release](https://img.shields.io/github/v/tag/riko2chen/VibeWebHelper?label=version)](https://github.com/riko2chen/VibeWebHelper/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/riko2chen/VibeWebHelper/release.yml?label=build)](https://github.com/riko2chen/VibeWebHelper/actions/workflows/release.yml)
[![Twitter](https://img.shields.io/badge/Twitter-%40rikolabdotcom-111111?logo=x&logoColor=white)](https://x.com/rikolabdotcom)
[![Xiaohongshu](https://img.shields.io/badge/Xiaohongshu-Riko%20Chen-FF2442?logoColor=white)](https://www.xiaohongshu.com/user/profile/67348b6a000000001d02e658)

[English](./README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja.md) | [한국어](./README.ko.md) | [ไทย](./README.th.md) | [Italiano](./README.it.md)

Un'estensione Chrome per raccogliere richieste di modifica da una pagina web e trasformarle in prompt strutturati per l'editing assistito da AI.

![Vibe Web Helper English demo](./docs/assets/vibe-web-helper-demo-en.gif)

## Overview

- Open the Chrome side panel for the current tab
- Hold `Shift` and click any element on the page
- Describe the change in plain language
- Save requests locally in Chrome storage
- Copy a single request or the full page prompt
- Export the current page draft as Markdown or JSON
- Request site access only when needed on non-local pages

## Highlights

- Side panel workflow with per-page draft history
- In-page capture dialog and lightweight style editor
- Local-first storage with no required backend
- Seven UI languages

## Installation

### 1. Download from GitHub Releases

1. Open the Releases page: <https://github.com/riko2chen/VibeWebHelper/releases>
2. Download the latest release ZIP
3. Extract the file to a local folder
4. Open `chrome://extensions`
5. Turn on `Developer mode`
6. Click `Load unpacked`
7. Select the extracted extension folder

### 2. Build It Yourself

1. Clone or download this project
2. Install dependencies

```bash
npm ci
```

3. Run tests

```bash
npm test
```

4. Build the extension

```bash
npm run build:extension
```

5. Open `chrome://extensions`
6. Turn on `Developer mode`
7. Click `Load unpacked`
8. Select `dist/extension`

## How It Works

1. Click the extension icon to open the side panel
2. Start selection mode for the current tab
3. Hold `Shift` and click the part of the page that should change
4. Enter the requested update
5. Review, copy, or export the saved draft from the side panel

## Links

- GitHub: <https://github.com/riko2chen/VibeWebHelper>
- Website: <https://vibewebhelper.rikolab.com>
- Xiaohongshu: <https://www.xiaohongshu.com/user/profile/67348b6a000000001d02e658>
- X: <https://x.com/rikolabdotcom>
