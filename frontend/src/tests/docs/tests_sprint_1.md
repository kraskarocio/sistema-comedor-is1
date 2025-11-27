# Sprint 1 - Frontend - Test Cases

## User Registration (Student)

**User Story:**
As an unregistered student, I want to register in the system so I can access cafeteria services.

**Component/Endpoint:** Registration Form (`Register.tsx`)

### Test 1: Successful registration

- **Test Data:**
  - Name: Juan
  - Last Name: Pérez
  - Email: juan.perez@test.com
  - Photo: foto.jpg
  - Age: 22
  - Gender: Male
  - Address: Calle Falsa 123
  - Password: Password123
- **Steps:**
  1. Open registration form
  2. Fill in all fields
  3. Click “Register”
- **Expected Result:** User created, welcome message visible

### Test 2: Invalid email

- **Test Data:** email: "juanperez.com"
- **Steps:** Fill in form with invalid email
- **Expected Result:** Error message under email field

### Test 3: Invalid password

- **Test Data:** password: "123"
- **Expected Result:** Error message under password field

### Test 4: Existing email

- **Test Data:** email: "existente@test.com"
- **Expected Result:** Error message “Email already exists”

---

## User Login (Student/Staff)

**Component/Endpoint:** Login Form (`Login.tsx`)

### Test 1: Successful login

- **Test Data:** email: juan.perez@test.com, password: Password123
- **Steps:**
  1. Open login form
  2. Enter email and password
  3. Click “Login”
- **Expected Result:** Redirected to main screen, JWT generated and stored in memory/localStorage

### Test 2: Invalid email

- **Test Data:** email: "juanperez.com"
- **Expected Result:** Error message under email field

### Test 3: Empty password

- **Expected Result:** Error message under password field

### Test 4: Unregistered user

- **Test Data:** email: "noexiste@test.com"
- **Expected Result:** Error message “User not registered”

### Test 5: Incorrect password

- **Test Data:** password: "WrongPass123"
- **Expected Result:** Error message “Incorrect password”

### Test 6: Logout

- **Steps:**
  1. Click “Logout” button
- **Expected Result:** Redirected to login, JWT deleted, access to protected routes restricted

---

## View Products (Student)

**Component/UI:** `Menu.tsx`

**User Story:**
As a student, I want to view the available products so I can select a specific product.

### Test 1: Access Menu from Sidebar

- **Steps:**
  1. Open the sidebar.
  2. Click on the “Products” option.

- **Expected Result:**
  Navigation to the products screen occurs, and all available products are displayed.

### Test 2: Access Menu via Category Selection

- **Steps:**
  1. Select a category from the home page.

- **Expected Result:**
  Navigation to the products screen occurs, and products are pre-filtered by the selected category.

### Test 3: Filter by Category

- **Steps:**
  1. On the products screen, select a category from the dropdown filter.

- **Expected Result:**
  Only products from the selected category are displayed.

### Test 4: Filter by Name

- **Steps:**
  1. Enter a product name or partial name in the search input.

- **Expected Result:**
  Only products matching the input text are displayed.

### Test 5: Display Product Cards

- **Steps:**
  1. Open the products screen.

- **Expected Result:**
  Each product is shown as a card with name, description, price, and “Add to Cart” button with a counter.

### Test 6: Out-of-Stock Products

- **Steps:**
  1. Open the products screen.

- **Expected Result:**
  Out-of-stock products appear greyed out with the text “Unavailable.” “Add to Cart” buttons are disabled.

### Test 7: Counter Validation

- **Steps:**
  1. Try entering negative numbers or non-numeric characters in the product counter.

- **Expected Result:**
  Only zero or positive integers are allowed in the counter.

---
