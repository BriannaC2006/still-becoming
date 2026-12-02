---
title: "循环作业与中英文切换"
description: "九月九日的功能构思，以及当前实现与限制。"
lang: zh
slug: ddl-planner-creative-evolution
translationKey: ddl-planner-creative-evolution
date: '2026-12-02'
occurred: '2026-09-09'
format: devlog
category: building
draft: false
reviewStatus: approved
placeholder: false
localPreview: false
relatedProjects: [ddl-planner-zh]
---

### 2026 年 9 月 9 日 · 循环作业与双语体验

每周重复出现的习题、阅读和实验任务不应该每次重新输入。循环作业的设计构想包括每日、每周、隔周及自定义周期，选择星期，设置结束日期或重复次数；每次出现的任务应有独立进度。编辑或删除时，可以考虑仅修改本次、未来任务或整个系列，也讨论过复制到下周的快捷方式。

另一个决定是提供完整的中英文界面切换，并记住语言偏好。用户输入的课程名与作业内容不自动翻译；内部状态与优先级使用稳定的枚举值，而不是将显示语言写进数据结构。这些是当时提出的设计要求，具体实现范围以实际网站为准。

## 现在的样子

网站提供课程、任务、日历、进度、循环作业与中英文切换。首页截图展示下一项作业和每周工作量。数据仅保存在同一设备的同一浏览器中，目前不支持跨设备同步。

## 故事还在继续

这个项目最重要的目标仍然是减少面对大量作业时的混乱，让规划服务于实际学习，而不是让规划本身成为额外负担。未来可以继续探索更合理的任务推荐和工作量预测，但不必为了功能数量而增加复杂度。
