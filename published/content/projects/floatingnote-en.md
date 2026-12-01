---
title: "FloatingNote"
description: "A native macOS floating note app for capturing thoughts without leaving the current workspace."
lang: en
slug: floatingnote
translationKey: floatingnote
draft: false
reviewStatus: approved
placeholder: false
localPreview: false
started: '2026-07-12'
status: resting
featured: false
order: 7
tone: lilac
tags: ["macOS","Productivity"]
stack: [Swift, macOS]
screenshots:
  - src: /media/projects/floatingnote/floatingnote.jpg
    alt: Actual FloatingNote window floating above a browser
    width: 1440
    height: 905
    caption: FloatingNote in use
links:
  - label: GitHub
    url: https://github.com/BriannaC2006/FloatingNote
  - label: Download
    url: https://github.com/BriannaC2006/FloatingNote/releases/latest
---

## Where the story began

The idea came from playing browser-based mystery and puzzle games. I wanted to keep track of clues, passwords and deductions while playing in full screen, but switching windows or opening a separate notes app kept interrupting the experience. After searching online and on Xiaohongshu without finding a suitable tool, I decided to make one with help from Codex.

## From idea to reality

On July 12, I built the first version with Codex. Initially, notes could not be saved persistently. Later iterations added automatic saving and Apple Notes synchronization, refined the visual design, and made it possible to hide the note after writing and bring it back when needed.

FloatingNote is a native macOS app designed to stay visible across Spaces and, where possible, above full-screen applications. The note can be dragged, resized, and adjusted in opacity. Text is saved automatically, and notes can be synced to Apple Notes. A menu provides controls for showing, hiding, saving, and quitting the app.

## The work today

Version v1.0.0 is available through GitHub Releases. The app currently supports macOS only; Windows and Linux are not supported.
