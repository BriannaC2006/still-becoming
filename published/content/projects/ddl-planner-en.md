---
title: "DDL Planner"
description: "A student planner for assignments, deadlines and priorities."
lang: en
slug: ddl-planner
translationKey: ddl-planner
draft: false
reviewStatus: approved
placeholder: false
localPreview: false
started: '2026-09-08'
status: resting
tone: sage
tags: ["Learning"]
screenshots:
  - src: /media/projects/ddl-planner/screenshot.png
    alt: "DDL Planner home screen with course navigation, the next assignment, deadlines, task progress and a weekly workload chart."
    width: 2048
    height: 1117
    caption: "DDL Planner home screen: the next assignment and weekly workload."
links:
  - label: GitHub
    url: https://github.com/BriannaC2006/ddl-planner
  - label: Website
    url: https://briannac2006.github.io/ddl-planner/
---

## Where the story began

On September 8, 2026, I began planning DDL Planner. Students juggling multiple courses face assignments, projects, readings and lab reports with different deadlines. The initial requirements were concrete: organize assignments by course, record deadlines, show them on a calendar and mark priorities.

But I wanted more than a list of deadlines: I wanted to know what to work on next. A short assignment due soon and a large project that needs several days of preparation cannot be compared by due date alone. The idea evolved from a deadline tracker into a student workload planner, intended to help identify a worthwhile next task within seconds of opening the site.

## From idea to reality

The first version was a web-based MVP built with help from Codex. Its structure includes Dashboard, Calendar, Agenda, Assignments, Courses and Settings. Courses organize assignments, while tasks record deadlines, priorities, estimated duration and progress.

The dashboard highlights the next assignment and remaining weekly workload. The calendar offers a broader view of time, the agenda presents upcoming tasks in sequence, and course pages keep subjects organized. Estimated duration and progress help communicate how much effort remains.

## Decisions along the way

Early concepts also included urgency scores, smart reminders, workload forecasting and subtasks. They all addressed the same question: how can recorded information guide action rather than create more fields to maintain? These were design concepts, not claims that every feature shipped.

### September 9, 2026 · Recurring assignments and bilingual design

Repeated weekly readings, problem sets and labs should not require manual re-entry. Proposed recurrence rules included daily, weekly, alternating-week and custom schedules, weekday selection, end dates or occurrence counts, and independent progress for each occurrence. Editing or deletion could apply to one occurrence, future occurrences or the entire series. A copy-to-next-week shortcut was also discussed.

Another decision was complete Chinese and English interface switching with a remembered language preference. User-entered course and assignment names would not be automatically translated; internal status and priority values would remain language-independent. These were design requirements, with actual implementation scope determined by the live website.

## The work today

The planner includes courses, tasks, a calendar, progress, recurring assignments and bilingual controls. The dashboard screenshot shows the next assignment and weekly workload. Data remains in the same browser on the same device; cross-device synchronization is not supported.

## The story continues

The central goal remains reducing confusion when assignments pile up, so planning supports studying rather than becoming another burden. Better task recommendations and workload forecasts remain possible directions, without adding complexity merely for the sake of more features.
