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

* Lack of time from the developer team.
* No explicit WIP limit → context switching.
* Docs split across locations; Excel/Sheets not linked.

## Experiments / Working Agreements (Sprint 2)

1. **WIP limit 5** items team-wide (finish before start).
2. **Edge-case checklist** applied per story (null/empty, min/max, off-by-one, network/timeouts, auth/permissions, timezones).
3. **Story slicing rule:** each slice ≤ **1–2 days** and demoable.
4. **DoD (v2):** merged to `master`, unit+edge tests passing, docs updated, demo script/evidence attached.
5. **Single Source of Truth:** Drive with `/Sprint 2/{Planning,Dailies,Review,Retrospective}`; link the Excel/Sheets.


## Action Items

| Task                                                                           | Owner                 | Due   |
| ------------------------------------------------------------------------------ | --------------------- | ----- |
| Create **Sprint 2** with estimated stories & acceptance criteria               | Nervo (PO) + Team    | 16/09 |
| Close **Sprint 1** in Jira; move unfinished items back to backlog with reasons | Nervo                  | 17/09 |
| Create `Sprint 2` Drive subfolder structure | Tom (SM)             | 18/09 |
| Publish **Sprint 1 Retrospective** in Drive and link in Jira sidebar           | Tom                  | 18/09 |
| Add **Edge-case tests** to current modules                                    | Franco (Tester) | 24/09 |

