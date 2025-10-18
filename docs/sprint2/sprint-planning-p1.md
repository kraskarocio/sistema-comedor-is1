# Sprint 2 – Planning 

## Session Info

* **Date:** 15/10/2025
* **Time:** 21:30 (3hrs)
* **Attendees / Roles:**

  * **Scrum Master:** Tom
  * **Product Owner:** Nervo
  * **Developers:** Rocío (Kraska), Alexia, Juan
  * **Tester:** Franco
* **Estimation Policy:** All stories sized at **5 story points** by team decision during planning.

## Sprint Goal

Deliver a first admin experience for **Ingredients, Products, and Combos** (secure CRUD under `/admin/**`) and a **customer-facing menu** backed by searchable/filterable endpoints, with the frontend aligned to backend models.

---

## Scope Overview (Stories, Owners, Dependencies)

| ID                 | Area        | Story (summary)                                        | Owner(s)       | Est. (SP) | Key Dependencies         |
| ------------------ | ----------- | ------------------------------------------------------ | -------------- | --------: | ------------------------ |
| S2-SEC-01          | Security    | Admin-only guard for `/admin/**`                       | Nervo          |         5 | —                        |
| S2-ING-API         | Ingredients | CRUD endpoint `/admin/ingredients` + schemas           | Juan           |         5 | S2-SEC-01                |
| S2-ING-UI-LIST     | Ingredients | List view with pagination + Edit/Delete actions        | Juan, Alexia   |         5 | S2-ING-API               |
| S2-ING-UI-DEL      | Ingredients | Delete confirmation modal                              | Tom            |         5 | S2-ING-UI-LIST           |
| S2-ING-UI-ADD      | Ingredients | Add form `/admin/ingredients/add`                      | Tom            |         5 | S2-ING-API               |
| S2-ING-UI-UPD      | Ingredients | Update form `/admin/ingredients/update`                | Tom            |         5 | S2-ING-API               |
| S2-PROD-API        | Products    | CRUD endpoint `/admin/products` + schema               | Rocío (Kraska) |         5 | S2-ING-API, S2-SEC-01    |
| S2-PROD-UI-LIST    | Products    | List view + pagination + Edit/Delete                   | Alexia, Juan   |         5 | S2-PROD-API              |
| S2-PROD-UI-ADD     | Products    | Add form `admin/products/add`                          | Alexia         |         5 | S2-PROD-API, S2-ING-API  |
| S2-PROD-UI-UPD     | Products    | Update form `admin/products/update`                    | Alexia         |         5 | S2-PROD-API              |
| S2-COMB-API        | Combos      | CRUD endpoint `/admin/combos` + schema                 | Nervo          |         5 | S2-PROD-API, S2-SEC-01   |
| S2-COMB-UI-LIST    | Combos      | List view + pagination + Edit/Delete                   | Juan, Alexia   |         5 | S2-COMB-API              |
| S2-COMB-UI-ADD     | Combos      | Add form `admin/combos/add`                            | Juan           |         5 | S2-COMB-API, S2-PROD-API |
| S2-COMB-UI-UPD     | Combos      | Update form `admin/combos/modify`                      | Juan           |         5 | S2-COMB-API              |
| S2-MENU-API-SEARCH | Menu (BE)   | Search/filter endpoints (keywords; sort by price/name) | Rocío          |         5 | S2-PROD-API, S2-COMB-API |
| S2-MENU-DESC       | Menu (FE)   | Keep description in product card & payload             | Nervo          |         5 | S2-MENU-API-SEARCH       |
| S2-FE-MODELS       | Frontend    | Align FE models to BE (ingredient/product/combo)       | Tom            |         5 | S2-ING/PROD/COMB APIs    |
| S2-PROD-DETAIL     | Product UI  | Product detail page + “Add to cart”                    | Nervo          |         5 | S2-MENU-API-SEARCH       |
| S2-COMB-DETAIL     | Combo UI    | Combo detail page (links to product details)           | Nervo          |         5 | S2-MENU-API-SEARCH       |
| S2-CLEANUP         | Frontend    | Remove categories & mocks (keep on separate branch)    | Alexia         |         5 | After S2-FE-MODELS       |
| S2-QA-EDGE         | QA          | Add edge-case tests for new endpoints/forms            | Franco (+Devs) |         5 | All above as they land   |

> **Note:** Uniform 5-SP sizing is recorded per team decision; monitor throughput closely and be ready to re-slice if flow slows.

---

## Data Models (source of truth for BE & FE)

* **Ingredient**: `{ id (pk), name (unique), description, stock:int ≥ 0 }`
* **Product**: `{ id, name, description, image_url, price:decimal ≥ 0, items:[{ ingredient_id, qty:int ≥1 }] }`

  * **Stock (computed):** `min( floor(ingredient.stock / qty) for each item )`. Not editable in UI.
* **Combo**: `{ id, name, description, image_url, price:decimal ≥ 0, items:[{ product_id, qty:int ≥1 }] }`

  * **Stock (computed):** `min( floor(product.stock / qty) for each item )`. Not editable in UI.

---

## API Surface (high-level)

### Admin (requires admin auth; under `/admin/**`)

* `GET/POST/PUT/PATCH/DELETE /admin/ingredients`
* `GET/POST/PUT/PATCH/DELETE /admin/products`
* `GET/POST/PUT/PATCH/DELETE /admin/combos`

**Common behavior**

* **Auth:** requests must be authenticated as admin (401 if not authenticated, 403 if authenticated but not admin).
* **Validation errors:** 422 with field errors.
* **Not found:** 404.
* **Success:** 200/201 with JSON payload; mutations persist in DB.

### Public Menu (no admin required)
These are examples of filtration, it could be implemented in another way as long as it is documented and satifies the acceptance criteria.

* `GET /ingredients?search=…` 
* `GET /products?search=…&sort=(price|name)&order=(asc|desc)`
* `GET /combos?search=…&sort=(price|name)&order=(asc|desc)`
* `GET /products/:id`, `GET /combos/:id`

**Search:** keyword **contains** (e.g., `piz` → “pizza”, “pizzaroni”).
**Pagination:** `page`, `page_size` (defaults; cap max).
**Sorting:** by `price` or `name` in backend.

---

## Frontend Routes / Views

* **Admin Ingredients**

  * `/admin/ingredients` (list + pagination + Edit/Delete buttons)
  * `/admin/ingredients/add` (form: name, description, stock)
  * `/admin/ingredients/update` (prefilled form: name, description, stock)
  * **Delete** opens confirmation modal.

* **Admin Products**

  * `/admin/products` (list + pagination + Edit/Delete)
  * `admin/products/add` (form: name, description, image_url, price; **dropdown with available ingredients**; on “Add ingredient” show qty counter; show list card with removable items; **all fields required**; no manual stock)
  * `admin/products/update` (prefilled; can change name, description, price, image_url, and composition via list card; add/remove ingredients; validate as above)

* **Admin Combos**

  * `/admin/combos` (list + pagination + Edit/Delete)
  * `admin/combos/add` (form: name, description, image_url, price; **dropdown with available products**; qty per product; list card, removable items; required fields; no manual stock)
  * `admin/combos/modify` (prefilled; edit like products update)

* **Customer Menu**

  * Product cards keep description snippet; click opens **Product Detail** with full description and “Add to cart”.
  * Combo cards similar; **Combo Detail** lists component products with links to their Product Detail.

---

## Acceptance Criteria 

### S2-SEC-01 – Admin guard

* **Given** an unauthenticated or non-admin user
  **When** they call any `/admin/**` endpoint
  **Then** the API returns 401/403 and no DB mutation occurs.

### S2-ING-API / S2-PROD-API / S2-COMB-API – CRUD

* **Given** valid payloads
  **When** creating/updating/deleting
  **Then** the API persists changes; 201/200 with the updated entity; invalid inputs return error with field-level messages.

### S2-ING/PROD/COMB-UI-… – Forms & Lists

* **List:** shows paginated data; Edit/Delete visible per row.
* **Delete:** modal confirmation required; cancel leaves data unchanged; confirm removes row and shows success toast.
* **Create/Update forms:**

  * All required fields enforced; string lengths within DB limits; stock/qty non-negative integers; price non-negative decimal.
  * Submitting invalid data shows inline errors and disables submit until fixed.
  * On success, navigate back to list and show success toast.

### S2-PROD-UI-ADD / S2-PROD-UI-UPD – Composition

* **Given** the ingredient dropdown
  **When** user selects ingredient and sets qty ≥ 1
  **Then** the item appears in the list card and can be removed or qty-edited; duplicates are prevented.

### S2-COMB-UI-ADD / S2-COMB-UI-UPD – Composition

* Same as products, but using **products** as components.

### S2-MENU-API-SEARCH

* **Given** `search=piz`
  **When** requesting products
  **Then** response includes “pizza” and “pizzaroni”; sorting by `price asc` returns items in ascending price order.

### S2-FE-MODELS

* FE types/interfaces exactly match BE schemas above; type-safe forms and API calls compile; no runtime mapping errors.

---

## Validation & Testing (Franco)

* **Unit tests (BE):** validators (required, max length, non-negative numbers), auth guard, stock computation, 404/422/403 flows.
* **Integration tests (BE):** CRUD happy path + edge cases; search + sort + pagination.
* **UI tests (FE):** form validation, list pagination, delete modal behavior, list-card add/remove/qty, navigation after success.
* **Edge-case checklist:** empty strings, overly long strings, negative numbers, `qty=0`, missing image_url, price precision, nonexistent ids, concurrent updates.

---

## Non-Functional / Standards

* **Security:** Middleware/guard for `/admin/**`; no admin actions exposed client-side without server checks.
* **Docs:** Update Drive “Sprint 2” folder with API spec, FE routes, and links to test evidence.

---

## Risks & Mitigations

* **Dependency chain (Combos → Products → Ingredients)** → prioritize backends in that order during week 1.

---

## Done / Ready

**Definition of Ready (DoR):** user story, **Given/When/Then** acceptance criteria, data model known, dependencies identified.

**Definition of Done (DoD):** code merged to `master`; unit + edge tests pass in CI; docs updated in Drive; PO can validate on environment.

