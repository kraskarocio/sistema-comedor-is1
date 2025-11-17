# Sprint 2 – Planning 

## Session Info

* **Date:** 09/11/2025
* **Time:** 11:00 (1hr)
* **Attendees / Roles:**

  * **Scrum Master:** Rocío
  * **Product Owner:** Tom
  * **Developers:** Nervo, Franco, Juan
  * **Tester:** Alexia

## Sprint Goal

- Finish 'make order'. Get final price with promotions, using endpoint GET `/promotions/final-price`.
- Pay the order. Front end will show the options by `TRANSFER` or `CASH` and depending witch is selected, somethig different will be shown to the employee.
- Change the order's state. Add "paid".
- Backup of images in a service, so that clients can upload any image that they have.
- Recover account if password is forgotten

---

# Stories Overview 

| Story ID        | Persona       | Story (title)                      | Lead Owner(s)                    | Est. (SP) | Key Dependencies                                                  |
| --------------- | ------------- | ---------------------------------- | -------------------------------- | --------: | ----------------------------------------------------------------- |
| **S4-STU-REC-ACT** | Estudiante    | **Recuperar cuenta** | Rocío (BE), Juan (FE) |         8 |  |
| **S4-STU-PAY**  | Estudiante | **Sistema de pagos**        | Rocío (BE), Alexia (FE)              |         8 | **S4-STU-PROM-PAY**                     |
| **S4-STU-PROM-PAY** | Estudiante | **Precio final con promocione**           | Tom (BE)         |         5 |                                   |
| **S4-ADM-STU-IMG** | Administrador, Estudiante | **Carga de imágenes**              | Franco (BE)           |         5 |                                        |

> QA: **Alexia** across all stories (unit, integration, UI/UX validations).

---

# Task Breakdown

| Task ID             | Linked Story        | Area     | Task (summary)                                                             | Owner(s)       | Key Dependencies                     |
| ------------------- | ------------------- | -------- | -------------------------------------------------------------------------- | -------------- | ------------------------------------ |
| **S4-REC-BE**       | S4-STU-REC-ACT      | Backend  | Endpoint para generar token de recuperación y enviar email                 | Rocío          | Mail service                         |
| **S4-REC-FE**       | S4-STU-REC-ACT      | Frontend | UI para ingresar email, recibir token y cambiar contraseña                 | Juan           | S4-REC-BE                            |
| **S4-PROM-PAY-API** | S4-STU-PROM-PAY     | Backend  | Endpoint GET `/promotions/final-price` para calcular precio final          | Tom            | —                                    |
| **S4-PAY-FE**       | S4-STU-PAY          | Frontend | Mostrar opciones de pago (TRANSFER / CASH) y actualizar UI según selección | Alexia         | S4-PROM-PAY-API                      |
| **S4-ORD-STATE-BE** | S4-STU-PAY          | Backend  | Cambiar estado de la orden a "paid"                                        | Rocío          | S4-PAY-BE                            |
| **S4-IMG-BE**       | S4-ADM-STU-IMG      | Backend  | Servicio para guardar imágenes subidas                                     | Franco         | Storage setup                        |
| **S4-QA-EDGE**      | Todas las historias | QA       | Pruebas de edge-case, validación de flujos, manejo de errores              | Alexia (+Devs) | Conforme se implementan las features |

--- 

## Data Models (source of truth for BE & FE)

* **Ingredient**: `{ id (pk), name (unique), description, stock:int ≥ 0 }`
* **Product**: `{ id, name, description, image_url, price:decimal ≥ 0, items:[{ ingredient_id, qty:int ≥1 }] }`

  * **Stock (computed):** `min( floor(ingredient.stock / qty) for each item )`. Not editable in UI.
* **Combo**: `{ id, name, description, image_url, price:decimal ≥ 0, items:[{ product_id, qty:int ≥1 }] }`

  * **Stock (computed):** `min( floor(product.stock / qty) for each item )`. Not editable in UI.

---

## API Surface (high-level)

**1) `GET order/:id`**
```json
{ 
    "id": , 
    "items" : 
        [
            { item_id, qty, type }
        ], 
    "urlPayment": str,
    "total_price": float,
    "payment_method": enum 
}
```
Only for employees.

**2) `GET /promotios/total_price`**: 

*request*
```json
[
    { item_id, qty, type }
]
```
*response*
```json
{ "total_price": float }
```

**3) `POST /reset_password/`** 

*Request*
```json
{ email }
```
An email is sent to that email with the *password change token*
**4) `POST /reset_password/requets`**
*Request*
```json
{ password_change_tkn, newPassword }
```
Only for Studients


---

## Frontend Routes / Views

- Change password: form for email → token → new password
- Pay order: options TRANSFER / CASH with different UI
---

## Validation & Testing (Alexia)

* **Unit tests (BE):** auth guard, expired tokens
* **Integration tests (BE):** CRUD happy path + edge cases
* **UI tests (FE):** form validation, navigation after success

---

## Non-Functional / Standards

* **Security:** invalid tokens, valid payments.

## Done / Ready

**Definition of Ready (DoR):** user story, **Given/When/Then** acceptance criteria, data model known, dependencies identified.

**Definition of Done (DoD):** code merged to `master`; unit + edge tests pass in CI; docs updated in Drive; PO can validate on environment.

