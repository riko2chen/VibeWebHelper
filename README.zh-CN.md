# Vibe Web Helper

[![Release](https://img.shields.io/github/v/tag/riko2chen/VibeWebHelper?label=version)](https://github.com/riko2chen/VibeWebHelper/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/riko2chen/VibeWebHelper/release.yml?label=build)](https://github.com/riko2chen/VibeWebHelper/actions/workflows/release.yml)
[![Twitter](https://img.shields.io/badge/Twitter-%40rikolabdotcom-111111?logo=x&logoColor=white)](https://x.com/rikolabdotcom)
[![Xiaohongshu](https://img.shields.io/badge/Xiaohongshu-Riko%20Chen-FF2442?logoColor=white)](https://www.xiaohongshu.com/user/profile/67348b6a000000001d02e658)

[English](./README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja.md) | [한국어](./README.ko.md) | [ไทย](./README.th.md) | [Italiano](./README.it.md)

一个用于采集网页改动需求，并将其整理为结构化 AI 提示词的 Chrome 扩展。

![Vibe Web Helper 中文演示](./docs/assets/vibe-web-helper-demo-zh.gif)

## 功能概览

- 在当前标签页打开 Chrome Side Panel
- 按住 `Shift` 后点击页面元素进行采集
- 直接用自然语言描述改动需求
- 将页面改动草稿保存在 Chrome 本地存储
- 支持复制单条需求或整页提示词
- 支持导出当前页面草稿为 Markdown 或 JSON
- 对非本地页面按需申请站点权限

## 特性

- 以页面为单位管理采集草稿
- 提供页内采集弹窗与轻量样式编辑器
- 本地优先，无需依赖远程服务
- 内置 7 种界面语言

## 安装

### 1. 从 GitHub Releases 下载

1. 打开 Releases 页面：<https://github.com/riko2chen/VibeWebHelper/releases>
2. 下载最新版本的 ZIP 包
3. 将文件解压到本地目录
4. 打开 `chrome://extensions`
5. 开启 `Developer mode`
6. 点击 `Load unpacked`
7. 选择解压后的扩展目录

### 2. 从源码构建

1. 克隆或下载当前项目
2. 安装依赖

```bash
npm ci
```

3. 运行测试

```bash
npm test
```

4. 构建扩展

```bash
npm run build:extension
```

5. 打开 `chrome://extensions`
6. 开启 `Developer mode`
7. 点击 `Load unpacked`
8. 选择 `dist/extension`

## 使用方式

1. 点击扩展图标，打开 Side Panel
2. 为当前标签页开启选择模式
3. 按住 `Shift`，点击需要修改的页面元素
4. 输入改动说明
5. 在 Side Panel 中查看、复制或导出已保存的草稿

## 链接

- GitHub：<https://github.com/riko2chen/VibeWebHelper>
- 官网：<https://vibewebhelper.rikolab.com>
- 小红书：<https://www.xiaohongshu.com/user/profile/67348b6a000000001d02e658>
- X：<https://x.com/rikolabdotcom>
