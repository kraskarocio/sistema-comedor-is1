# Sprint Review — Sprint 2

## General Information
- **Date:** 22/10/2025  
- **Time & Venue:** 19:00, Discord (1 hour)  
- **Product Owner:** Nervo  
- **Scrum Master:** Tom  
- **Developers:** Alexia, Rocío, Juan  
- **Tester:** Franco

## Sprint Goal
**Goal:** *Support Admin actions (CRUD) for ingredients, products, and combos; list products and combos for the client using backend services; secure admin screens on the frontend.*

**Outcome:** ✅ **Goal met.**

## Increment Overview
- Admin CRUD implemented for **ingredients**, **products**, and **combos**.
- Client-facing listing of **products** and **combos** integrated with backend.
- **Access control/security** applied to Admin screens.

### Scope Changes
- A client “general view” (combos in a **carousel** and products as cards) was treated as a **nice-to-have** and **deferred** as it was not part of the core goal.

## Metrics Snapshot
- **Planned vs Completed:** **18 / 20 SP** (**90%**)
- **Burndown/Burnup:**  
  ![Burndown chart](https://i.imgur.com/IOlTpty.png)

## Stakeholder Feedback & Decisions
- **Performance:** Priority. Too many database round-trips were identified. **Decision:** move filtering to the backend and **apply all filters in a single query** to improve performance.
- **Cart reservation:** Positive reception to reserving items once the client reaches the payment screen. **Decision:** explore and design the reservation flow for a future sprint.
- **Documentation language:** All documentation should match the app (**English**). **Decision:** translate existing Spanish docs.
- **Promotions modeling:** Stakeholder is satisfied with the approach. **Decision:** make **Promotions** a key focus for the next sprint.

## Backlog Adaptations (Post-Review)
- Create **Sprint 3** with sized stories and clear **acceptance criteria** (Given/When/Then).
- Add technical tasks to:
  - Translate documentation to **English**.
  - **Consolidate filtering** server-side to minimize DB calls.
- Re-slice oversized PBIs into **1–2 day vertical slices**.

## Risks & Blockers
- **Backend–Frontend dependencies** around ingredients/products/combos introduced coordination overhead and **slowed progress** slightly.  
  *Mitigation:* agree on API contracts earlier; add schema mocks and contract tests to decouple work.

## Next Release Outlook
- **Target date:** **05/11/2025**  
- **Scope:** Enable **Promotions CRUD** (admin UI + backend + repository layer).

## Action Items
1. Implement single-pass backend filtering to reduce DB calls.
2. Prepare design/tech notes for the **cart reservation** flow.
3. Translate current documentation to **English**.
4. Define Sprint 3 PBIs with clear acceptance criteria and right-sized slices.
5. Introduce API contract testing to reduce cross-team blocking.

## Links
- **Jira Board:** [Scrum Jira Board](https://ids1-team.atlassian.net/jira/software/projects/TPIDS/boards/1?atlOrigin=eyJpIjoiNTkzNjI3ZTk0ODk1NGY5MmJmYjhhNzY2MDYzNzEyZDgiLCJwIjoiaiJ9)
- **Drive Folder (Sprint 2):** [Sprint 2 Drive Folder](https://drive.google.com/drive/folders/1VhsqMeCXDHvkwckwGpWugrPVL5lZIgvz?usp=drive_link)
- **Recording / Demo:** [Product Listing Demo](https://www.youtube.com/watch?v=15KFKDrrUAI&list=PLHAWzKWGD0V_z5cRtxU5ABsqk5-m0d20T)

