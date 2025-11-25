# Daily Scrum Meetings — Sprint 4

**Sprint:** No. 4
**Duration:** 05/11/2025 – 19/11/2025  
**Scrum Master:** Kraska Rocío

---

## General Overview

During Sprint 4, **Three Daily Scrum meetings** were held, each lasting approximately **30 minutes**. 

**Regular Participants:**  
- **Scrum Master:** Rocío  
- **Product Owner:** Tom 
- **Developers:** Franco, Juan, Alexia  
- **Tester:** Alexia  

**Communication Channel:** Discord

---

## Daily 1 — Monday, 10/11/2025

**Topics Discussed:**
- How to incorporate the PAID state to the backend logic.
- When is it OK to cancel an order. 
- How should the Frontend deal with the 2 ways of payment.
- How to save images, what service to use.
- How should the _final price_ (price given from Promotions) is handled both in frontend
and on the data base.

**Actions:**  
- Backend team to update the order state machine to include PAID and CREATED.
- Frontend team to implement conditional UI for payment methods.

---

## Daily 2 — Sunday, 12/11/2025

**Progress:**  
- Backend implemented states.
- Frontend mock of CASH payment.
**Topics Discussed:**
- With what service should we send emails, when password is forgotten.
**Decisions:**  
- MailTrap was chosen as the service for sending emails *temporaly*.

---

## Daily 3 — Wednesday, 17/11/2025 

**Progress:**
- Backend and frontend aligned on the updated workflow for password updates.
**Blockers:** 
- Uncertainty on user permissions regarding password management.
**Topics Discussed:**
- Should the admins or employees be able to change their password.
**Final Actions:**  
- admins or employees should be able to change their password.
- Supabase was selected as the image storage service.
- Resend was selected as the email sender service.

---

## Summary of Dailies

| Date | Active Stories | Blockers Found | Resolved | Notes |
|------|----------------|----------------|-----------|--------|
| 10/11 | 7 | no |  |  |
| 12/11 | 7 | yes | partially | Password recovery flow clarified |
| 17/11 | 7 | no |  | Supabase + Resend chosen for production |

---

## Scrum Master Notes

Throughout Sprint 4, the team showed consistent progress in finalizing the order workflow and integrating promotions. Communication improved, especially regarding responsibilities between backend and frontend. The main challenge of the sprint was ensuring consistency in the payment and cancellation logic across all interfaces.

---

**Document prepared by:**  
**Kraska Rocío** — *Project Scrum Master*  
**Date:** 19/11/2025  
