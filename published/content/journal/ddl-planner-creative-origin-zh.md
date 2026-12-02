---
title: "从截止日期清单到学习工作量规划"
description: "最初的需求、首页设计与任务优先顺序。"
lang: zh
slug: ddl-planner-creative-origin
translationKey: ddl-planner-creative-origin
date: '2026-12-02'
occurred: '2026-09-08'
format: devlog
category: building
draft: false
reviewStatus: approved
placeholder: false
localPreview: false
relatedProjects: [ddl-planner-zh]
---

## 故事的起点

2026 年 9 月 8 日，我开始构思 DDL Planner。学生同时面对多门课程时，作业、项目、阅读和实验报告各有不同的截止日期。最初的需求很具体：能够按学科分类作业、记录截止日期、在日历中查看安排，并标注优先级。

但比起单纯记录截止日期，我更想知道现在应该先做什么。一份按日期排列的清单并不一定能回答这个问题：临近截止的短作业与需要提前几天开始的大项目，不能只凭截止日期比较。于是构思逐渐从 Deadline Tracker 转向 Student Workload Planner，希望打开网站后几秒内就能找到下一项值得投入时间的任务。

## 从想法到现实

第一版选择做成网站，借助 Codex 实现可用的 MVP。核心结构包括 Dashboard、Calendar、Agenda、Assignments、Courses 和 Settings。课程是组织任务的基础，作业则记录截止时间、优先级、预计用时与进度。

首页不只是展示任务数量，而是突出下一项作业，并呈现每周剩余工作量。日历提供时间上的整体视角，Agenda 适合按顺序查看近期任务，课程页面则让不同学科的作业各自归位。预计用时与进度帮助判断一项任务还需要投入多少精力。

## 一路上的选择

最初还讨论了紧迫度评分、智能提醒、工作量预测和子任务。它们都是围绕同一个问题展开：如何把记录下来的信息转化为行动建议，而不是增加更多需要维护的字段。这些属于早期功能构想，不代表每项都已实现。
