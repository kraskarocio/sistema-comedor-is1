# Sprint Review — Sprint 3  

**Project:** university dining room  
**Sprint:** No. 3  
**Duration:** 27/10/2025 – 05/11/2025  
**Scrum Master:** Franco  
**Product Owner:** Rocío  

---

## Sprint Goal
The main goal of this sprint was to **consolidate administrative and order management functionalities**, covering stories related to product, combo, category, and order flows. 

---

## Delivered Work 
- Integrated backend with the UI for order visualization.  
- Added unit and integration tests achieving full coverage.  
- Fixed several minor bugs detected in the previous sprint.  

---

## Pending or Incomplete Items
- Payment module.   

---

### Feedback from Stakeholder
- The **cart is stored in context** instead of localStorage or database, which may cause data loss on refresh.  
- **Controllers access repositories directly**, skipping service-layer abstraction and reducing maintainability.  
- The **employees endpoints** are considered irrelevant for the project’s current scope.  
- **Automated tests need improvement** — some are incomplete or too superficial.

---

## Next Steps
- Finalize the payment module and error validations.  
- Add CI/CD pipelines with automated tests for intermediate branches.  

---

**Document prepared by:**  
**Franco Altieri** — *Project Scrum Master*  
**Date:** 05/11/2025  
