---
title: "FloatingNote · 悬浮笔记"
description: "一个原生 macOS 悬浮便签工具，让随手记录不必打断当前的工作。"
lang: zh
slug: floatingnote
translationKey: floatingnote
draft: false
reviewStatus: approved
placeholder: false
localPreview: false
started: '2026-07-12'
status: growing
featured: false
order: 7
tone: lilac
tags: ["macOS","个人效率"]
stack: [Swift, macOS]
milestones:
  - id: first-release
    title: FloatingNote v1.0.0 发布
    date: '2026-07-12'
    kind: milestone
    summary: 首个版本通过 GitHub Releases 提供下载。
screenshots:
  - src: /media/projects/floatingnote/floatingnote.jpg
    alt: FloatingNote 悬浮在浏览器窗口上的实际截图
    width: 1440
    height: 905
    caption: FloatingNote 实际使用界面
links:
  - label: GitHub
    url: https://github.com/BriannaC2006/FloatingNote
  - label: 下载应用
    url: https://github.com/BriannaC2006/FloatingNote/releases/latest
---

## 故事的起点

这个想法其实来自我玩网页推理和解谜游戏的经历。全屏玩游戏时，经常需要随手记下密码、线索和推理过程，但切换窗口或者打开备忘录都很麻烦。我在网上和小红书找了一圈，没有找到合适的工具，于是决定借助 Codex 自己做一个。

## 从想法到现实

FloatingNote 是一个原生 macOS 应用，可以在不同 Space 中显示，并尽量保持在其他软件的全屏窗口之上。便签支持拖拽、缩放、透明度调整和自动保存，也可以同步到 Apple Notes。菜单提供显示、隐藏、保存和退出功能。

## 现在的样子

目前已在 GitHub Releases 提供 v1.0.0 版本，仅支持 macOS，暂不支持 Windows 或 Linux。
