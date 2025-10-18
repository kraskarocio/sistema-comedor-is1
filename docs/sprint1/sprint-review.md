# Sprint Review – Sprint 1

## General Information

* **Date:** 15/10/2025
* **Time & Venue:** 20:30, Discord (25 minutes)
* **Product Owner:** Alexia Aora
* **Scrum Master:** Juan Juarez
* **Developers:** Franco, Rocío Kraska, Tom Pinargote
* **Tester:** Nervo Olalla

## Sprint Goal

* **Goal:** List products, allow Registration and Log In.
* **Outcome:** Partially met. Some stories weren't developed and a big part of the backend is lacking work.

**What slipped & why**

* 2/3 of the original stories weren't completed. This was due to the lack of team from the developer team.

## Metrics Snapshot

* **Planned vs Completed:** 13 SP/36 SP
* **Burndown/Burnup:** [Burndown chart](https://i.imgur.com/IOlTpty.png)

## Stakeholder Feedback & Decisions

* **“Jira muy bien.”** Board clarity appreciated → *Keep current hygiene (daily updates, assignees, due dates).*
* **“Documentación bien, pero sean más organizados… Falta la retrospectiva.”** → Create a single Drive space; link the Excel; publish Sprint 1 retrospective.
* **“Bien los tests, falta testeo de más casos borde.”** → Add edge-case coverage (null/empty, boundaries, timeouts, errors).
* **“Poco código terminado.”** → Slice smaller; enforce DoD; prioritize finishing over starting.

## Backlog Adaptations (Post-Review)

* Create **Sprint 2** with estimated stories and clear acceptance criteria (Given/When/Then).
* Add technical tasks for **edge-case tests** and for **Drive re-organization** (single source of truth).
* Re-slice any oversized PBIs into **1–2 day vertical slices**.

## Risks & Blockers

* Short time available from the team during the sprint. Some had to study for exams from other subjects and this subject during the week. Sprint time was also cut down from the original two weeks.

## Next Release Outlook
- Next release is on the 24/10/2025 and the increment unlocks the admin interface for adding ingredients, products and combos with backend and repository support.

## Links

* **Jira Board:**: [Scrum Jira Board](https://ids1-team.atlassian.net/jira/software/projects/TPIDS/boards/1?atlOrigin=eyJpIjoiNTkzNjI3ZTk0ODk1NGY5MmJmYjhhNzY2MDYzNzEyZDgiLCJwIjoiaiJ9)
* **Drive Folder (Sprint 1):** [Sprint 1 Drive folder](https://drive.google.com/drive/folders/13HMkxR6ne0PMz-HlF_drkCi4dUA8tgcM?usp=drive_link)
* **Recording / Demo:** [Product Listing Demo](https://www.youtube.com/watch?v=15KFKDrrUAI&list=PLHAWzKWGD0V_z5cRtxU5ABsqk5-m0d20T)

---

# Sprint Retrospective – Sprint 1

## Context

* **Date:** 15/10/2025 — 21:00 on Discord (30 min)
* **Attendees:** Alexia, Juan, Franco, Rocío, Tom, Nervo

## What Went Well

* Jira board hygiene and status updates were clear to the corrector.
* Happy-path tests exist and run consistently.
* Review held on time with actionable external feedback.

## What To Improve

* Documentation scattered; no single source of truth; retrospective missing.
* Edge-case testing (boundaries, nulls, failures, time/timezone) insufficient.
* Stories too large; too much WIP; fewer “done & demoable” increments.

## Root Causes (Brief)

* Lack of time from development team.
* No explicit WIP limit → context switching.
* Docs split across locations; Excel/Sheets not linked.

## Experiments / Working Agreements (Sprint 2)

1. **WIP limit 5** items team-wide (finish before start).
3. **Story slicing rule:** each slice ≤ **1–2 days** and demoable.
5. **Single Source of Truth:** Drive with `/Sprint 2/{Planning,Dailies,Review,Retrospective}`; link the Excel/Sheets.

## Action Items

| Task                                                                           | Owner                 | Due   |
| ------------------------------------------------------------------------------ | --------------------- | ----- |
| Rotate roles and record (see table)                                            | Team                  | 14/10 |
| Close **Sprint 1** in Jira; move unfinished items back to backlog with reasons | Nervo                  | 15/10 |
| Create **Sprint 2** with estimated stories & acceptance criteria               | Nervo (PO) + Team    | 16/10 |
| Create `Sprint 2` Drive subfolder structure| Tom (SM)             | 18/10 |
| Publish **Sprint 1 Retrospective** in Drive | Tom                  | 18/10 |
| Add **Edge-case tests** to current modules                                    | Juan (Tester) | 24/10 |

## Role Rotation 
- [Roles per Sprint](https://docs.google.com/spreadsheets/d/17nslka9FcsI6wHdLaf3yHBJu6R-MBj_AVZ_misFX3IE/edit?usp=sharing)

