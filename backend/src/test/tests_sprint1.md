# Sprint 1 - Backend - Test Cases

## User Registration (Student)

**Endpoint:** `POST /api/users/register`

### Test 1: Successful Registration

* **Payload:**

```json
{
  "firstName": "Juan",
  "lastName": "Pérez",
  "email": "juan.perez@test.com",
  "photo": "photo.jpg",
  "age": 22,
  "gender": "Male",
  "address": "Fake Street 123",
  "password": "Password123"
}
```

* **Expected:** HTTP 201, JSON containing the created user and a welcome message

### Test 2: Invalid Email

* **Payload:**

```json
{ "email": "juanperez.com" }
```

* **Expected:** HTTP 400, error message “Invalid email”

### Test 3: Invalid Password

* **Payload:**

```json
{ "password": "123" }
```

* **Expected:** HTTP 400, error message “Invalid password”

### Test 4: Existing Email

* **Payload:**

```json
{ "email": "existing@test.com" }
```

* **Expected:** HTTP 409, error message “Email already exists”

---

## User Login

**Endpoint:** `POST /api/auth/login`

### Test 1: Successful Login

* **Payload:**

```json
{ "email": "juan.perez@test.com", "password": "Password123" }
```

* **Expected:** HTTP 200, JSON with a valid JWT token and user data

### Test 2: Unregistered Email

* **Payload:**

```json
{ "email": "unregistered@test.com", "password": "Password123" }
```

* **Expected:** HTTP 404, message “User not registered”

### Test 3: Incorrect Password

* **Payload:**

```json
{ "email": "juan.perez@test.com", "password": "wrongpass" }
```

* **Expected:** HTTP 401, message “Incorrect password”

### Test 4: Invalid Email

* **Payload:**

```json
{ "email": "juanperez", "password": "Password123" }
```

* **Expected:** HTTP 400, message “Invalid email”

### Test 5: Empty Fields

* **Payload:**

```json
{ "email": "", "password": "" }
```

* **Expected:** HTTP 400, message “Required fields”
