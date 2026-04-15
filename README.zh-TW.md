# Vibe Web Helper

[![Release](https://img.shields.io/github/v/tag/riko2chen/VibeWebHelper?label=version)](https://github.com/riko2chen/VibeWebHelper/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/riko2chen/VibeWebHelper/release.yml?label=build)](https://github.com/riko2chen/VibeWebHelper/actions/workflows/release.yml)
[![Twitter](https://img.shields.io/badge/Twitter-%40rikolabdotcom-111111?logo=x&logoColor=white)](https://x.com/rikolabdotcom)
[![Xiaohongshu](https://img.shields.io/badge/Xiaohongshu-Riko%20Chen-FF2442?logoColor=white)](https://www.xiaohongshu.com/user/profile/67348b6a000000001d02e658)

[English](./README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja.md) | [한국어](./README.ko.md) | [ไทย](./README.th.md) | [Italiano](./README.it.md)

一個用於擷取網頁修改需求，並整理成結構化 AI 提示詞的 Chrome 擴充功能。

![Vibe Web Helper 中文演示](./docs/assets/vibe-web-helper-demo-zh.gif)

## 功能概覽

- 在目前分頁開啟 Chrome Side Panel
- 按住 `Shift` 後點擊頁面元素進行擷取
- 直接以自然語言描述修改需求
- 將頁面草稿儲存在 Chrome 本機儲存空間
- 支援複製單筆需求或整頁提示詞
- 支援匯出目前頁面草稿為 Markdown 或 JSON
- 對非本機頁面按需要求網站權限

## 特性

- 以頁面為單位管理擷取草稿
- 提供頁內擷取彈窗與輕量樣式編輯器
- 本機優先，不依賴遠端服務
- 內建 7 種介面語言

## 安裝

### 1. 從 GitHub Releases 下載

1. 開啟 Releases 頁面：<https://github.com/riko2chen/VibeWebHelper/releases>
2. 下載最新版本 ZIP
3. 將檔案解壓到本機目錄
4. 開啟 `chrome://extensions`
5. 啟用 `Developer mode`
6. 點擊 `Load unpacked`
7. 選擇解壓後的擴充功能目錄

### 2. 從原始碼建置

1. 複製或下載目前專案
2. 安裝依賴

```bash
npm ci
```

3. 執行測試

```bash
npm test
```

4. 建置擴充功能

```bash
npm run build:extension
```

5. 開啟 `chrome://extensions`
6. 啟用 `Developer mode`
7. 點擊 `Load unpacked`
8. 選擇 `dist/extension`

## 使用方式

1. 點擊擴充功能圖示，開啟 Side Panel
2. 為目前分頁啟用選取模式
3. 按住 `Shift`，點擊需要修改的頁面元素
4. 輸入修改說明
5. 在 Side Panel 中查看、複製或匯出已儲存的草稿

## 連結

- GitHub：<https://github.com/riko2chen/VibeWebHelper>
- 官網：<https://vibewebhelper.rikolab.com>
- 小紅書：<https://www.xiaohongshu.com/user/profile/67348b6a000000001d02e658>
- X：<https://x.com/rikolabdotcom>
