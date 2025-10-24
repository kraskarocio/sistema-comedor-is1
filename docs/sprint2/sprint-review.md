# Sprint Review – Sprint 2

## General Information

* **Date:** 22/10/2025
* **Time & Venue:** 19:00, Discord (1 hour)
* **Product Owner:** Nervo 
* **Scrum Master:** Tom 
* **Developers:** Alexia, Rocío, Juan 
* **Tester:** Franco

## Sprint Goal

**Goal:** *Support Admin actions (CRUD) for ingredients, products, and combos.* List products and combos for the client using the backend services. Provide security for admin screens on the frontend.
* **Outcome:** The goal was met.

**What slipped & why**

* A general view for the client with combos on a carrousel and products on cards. This was considered as an additional and was not a priority.

## Metrics Snapshot

* **Planned vs Completed:**  
### **Burndown/Burnup** 
![Burndown chart](https://i.imgur.com/IOlTpty.png)

## Stakeholder Feedback & Decisions
* The stakeholder mentioned that performance was a priority. The developer team recognized that there were too many calls to the database and this could be improved/refactored for better performance. Filtering on the backend should be done atomically aplicating all the filters just once.
* The stakeholder liked the idea that items on a cart are reserved once the client is on the payment screen.
* The stakeholder mentioned documentation should be in the same language as the App (English). All documentation on spanish needs to be translated to English.
* The stakeholder was satisified with the current modeling for promotions. It was suggested that the next sprint Promotions was going to be one of the key features.

## Backlog Adaptations (Post-Review)

* Create **Sprint 3** with estimated stories and clear acceptance criteria (Given/When/Then).
* Add technical tasks for **translating documentation to English** and atomize the filtering on the backend API.
* Re-slice any oversized PBIs into **1–2 day vertical slices**.

## Risks & Blockers

* There were sependencies between backend API's and frontend presentation of ingredients/products/combos. This desacelerated the progress a bit. 

## Next Release Outlook
- Next release is on the 5/11/2025 and the increment would unlock the admin interface for promotions CRUD with backend and repository support.

## Links

* **Jira Board:**: [Scrum Jira Board](https://ids1-team.atlassian.net/jira/software/projects/TPIDS/boards/1?atlOrigin=eyJpIjoiNTkzNjI3ZTk0ODk1NGY5MmJmYjhhNzY2MDYzNzEyZDgiLCJwIjoiaiJ9)
* **Drive Folder (Sprint 2):** [Sprint 2 Drive folder](https://drive.google.com/drive/folders/1VhsqMeCXDHvkwckwGpWugrPVL5lZIgvz?usp=drive_link)
* **Recording / Demo:** [Product Listing Demo](https://www.youtube.com/watch?v=15KFKDrrUAI&list=PLHAWzKWGD0V_z5cRtxU5ABsqk5-m0d20T)

