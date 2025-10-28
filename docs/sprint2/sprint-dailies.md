# Sprint Daily Log

## Daily #1 — Sprint 2

**Date:** 19/10/2025
**Time & Venue:** 20:30 (25′), Discord
**Facilitator:** Tom (Scrum Master)
**Participants:** Nervo (Product Owner), Rocío (Dev), Juan (Dev), Alexia (Dev), Franco (Tester)
**Stakeholder Present:** Mr. Santiago Beroch
**Sprint Goal (restated):** *Support Admin actions (CRUD) for ingredients, products, and combos.*

---

## Highlights & Updates

* **Goal alignment:** Nervo confirmed the sprint goal and noted tasks are assigned across FE/BE (including SM and PO support where appropriate).
* **Demo:** Alexia showed the **Admin Product CRUD UI** (frontend only); backend integration pending.
* **Stock modeling discussion:**

  * Priority remains **derived stock**:

    * **Combos:** stock derives from component **products**.
    * **Products:** stock derives from component **ingredients**.
  * A proposed **cap stock** field for products/combos was considered valuable but **deferred** beyond current sprint scope per stakeholder guidance.
* **Relation tables:** Rocío confirmed that **Combo–Product** and **Product–Ingredient** junction tables will **include quantities**. Team agreed.
* **Promotions:** The team raised how to model **dynamic promotions**. Stakeholder emphasized strong flexibility (admin-defined). The **Interpreter Pattern** was identified as a promising approach to explore.
* **Process docs:** Tom presented Sprint 1 **Retrospective** and **Review** documents; stakeholder approved format and content.

---

## Decisions & Agreements

1. **Keep sprint focus** on CRUD + derived stock logic for products and combos.
2. **Junction tables** (**combo_products**, **product_ingredients**) will **store quantities**.
3. **Cap stock** for products/combos is **out of current scope**; capture as a **future backlog item**.
4. **Promotions** to be investigated via an **Interpreter Pattern** approach.

---

## Action Items

| ID | Action                                                                                         | Owner           | Due          |
| -- | ---------------------------------------------------------------------------------------------- | --------------- | ------------ |
| A1 | Integrate **Product CRUD UI** with backend and prepare a short demo                            | Alexia          | Next Daily   |
| A2 | Draft schema & migrations for **combo_products** and **product_ingredients** (with quantities) | Juan, Rocío, Nervo     | Next Daily   |
| A3 | Outline acceptance criteria for **dynamic promotions** (admin-authored rules)                  | Nervo           | Next Daily   |
| A5 | Test plan for **stock derivation** and **CRUD endpoints** (unit + integration)                 | Franco          | In 2 dailies |

---

## Risks & Blockers

* **Promotions complexity** may expand scope.
* **Stock derivation** requires tight FE/BE coordination; integration risk until schema stabilizes.
* **Demo readiness** depends on API availability and seed data.

**Mitigations:** narrow promotions spike to a time-box; finalize schemas before broad FE wiring; prepare minimal seed dataset.

---

## Parking Lot (not for this sprint unless capacity allows)

* Evaluate **cap stock** semantics and UX; define rules for conflicts with derived stock.
* Select/define the **promotion DSL** (syntax, validation, safe execution).

---

## Next Steps (before the next Daily)

* Finalize and merge DB **schemas/migrations** for quantities in junctions.
* Wire **Product CRUD** to live endpoints and prepare a **short demo** flow.

---

## Conclusions

The team is aligned on the sprint goal and has clarified key data-model decisions (quantities in junctions, derived stock priority). Scope stretch items (cap stock, full promotion engine) are recorded and deferred. Immediate focus is backend integration of Product CRUD, finalization of schemas for derived stock, and a time-boxed investigation to model the promotions approach. Overall, we remain on track provided we keep the promotions exploration lean and protect the CRUD + stock commitments.

