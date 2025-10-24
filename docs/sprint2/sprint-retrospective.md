# Sprint Retrospective — Sprint 2

## Context
- **Date:** 24/10/2025 — 17:00 (Discord, 1 hour)  
- **Attendees:** Alexia (Dev), Juan (Dev), Franco (Tester), Rocío (Dev), Tom (SM), Nervo (PO)

## What Went Well
- **Sprint goal met**: Admin CRUD (ingredients, products, combos) + client listings + secured admin views and endpoints.
- **Timely Sprint Review** with actionable stakeholder feedback.
- **Baseline quality**: happy-path tests running consistently; demo evidence recorded.

## What to Improve
- **Performance**: too many DB round-trips; filtering must be consolidated server-side (single query).
- **Contract-first delivery**: define API contracts early and use mocks to reduce front-/back-end coupling.
- **Documentation language**: align all docs to **English** (same as the app).
- **Scope hygiene**: keep “nice-to-have” UI (e.g., carousel view) out of core slices unless prioritized.

## Root Causes (Brief)
- **Late API definition** led to rework and blocking between teams.  
- **Incremental filtering design** produced multiple DB calls and degraded performance.  
- **Oversized PBIs** increased coordination overhead and cycle time.

## Experiments / Working Agreements (Sprint 3)
1. **WIP limit: 5 items** team-wide (finish before start).
2. **Edge-case checklist per story**: null/empty, min/max, off-by-one, network/timeouts, auth/permissions, timezones.
3. **Story slicing rule**: each slice ≤ **1–2 days**, independently demoable.
4. **DoD v2**: merged to `master`; unit + edge tests passing; docs updated (EN); demo evidence attached.
5. **Contract-first APIs**: publish OpenAPI schema + mock server before UI work.
6. **Server-side filtering**: apply all filters atomically in a single query; add endpoint perf checks.

## Action Items
| Task                                                                                      | Owner           | Due     |
|-------------------------------------------------------------------------------------------|-----------------|---------|
| Create **Sprint 3** with estimated stories & G/W/T acceptance criteria                    | PO + Team       | 25/10   |
| Close **Sprint 2** in Jira; move unfinished items to backlog with rationale               | PO              | 25/10   |
| Set up **OpenAPI contract** | SM + BE         | 26/10   |
| Implement **single-pass server-side filtering** (reduce DB calls)                          | BE              | 29/10   |
| Translate existing docs to **English**                                                    | Devs            | 29/10   |
| Prepare a **cart-reservation** design spike (scope, risks, data model)                    | Team            | 27/10   |
| Create `Sprint 3` Drive subfolder structure                                               | SM              | 25/10   |
| Publish this **Sprint 2 Retrospective** in Drive and link it in Jira sidebar              | SM              | 25/10   |


