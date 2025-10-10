# Test Cases - Current Sprint

## User Registration (Student)

**User Story:**
As an unregistered student, I want to register in the system so that I can access the dining services.

**Endpoint/UI:** Registration form

### Test Cases:

1. **Successful Registration**

   * **Data:** All fields complete and valid (first name, last name, email, photo, age, gender, address, password)
   * **Expected:** User created, welcome message visible

2. **Invalid Email**

   * **Data:** Incorrect email format
   * **Expected:** Error message displayed below the email field

3. **Invalid Password**

   * **Data:** Password shorter than 8 characters or without a number
   * **Expected:** Error message displayed below the password field

4. **Existing Email**

   * **Data:** Email of an already registered user
   * **Expected:** Error message “Email already exists”

---

## User Login (Student/Staff)

**User Story:**
As a registered student or staff member, I want to log into the system so I can place an order.

**Endpoint/UI:** Login form

### Test Cases:

1. **Successful Login**

   * **Data:** Correct email and password
   * **Expected:** Redirected to main screen, JWT generated

2. **Invalid Email**

   * **Data:** Incorrect email format
   * **Expected:** Error message displayed below the email field

3. **Empty Password**

   * **Data:** Empty password field
   * **Expected:** Error message displayed below the password field

4. **Unregistered User**

   * **Data:** Email not registered
   * **Expected:** Error message “User not registered”

5. **Incorrect Password**

   * **Data:** Incorrect password
   * **Expected:** Error message “Incorrect password”

6. **Logout**

   * **Action:** Logged-in user logs out
   * **Expected:** Token invalidated, restricted access to protected endpoints

---

## Account Recovery (Student)

**User Story:**
As a student, I want to recover my account so I can regain access to the system.

**Endpoint/UI:** “Forgot your password?” section

### Test Cases:

1. **Valid and Registered Email**

   * **Data:** Registered email
   * **Expected:** Recovery email with secure link sent

2. **Invalid Email**

   * **Data:** Incorrect email format
   * **Expected:** Error message displayed

3. **Unregistered User**

   * **Data:** Unregistered email
   * **Expected:** Message “User not registered”

4. **Password Reset**

   * **Action:** Access the recovery link and set a valid new password
   * **Expected:** Password updated, success message displayed

5. **Invalid Password**

   * **Data:** Password shorter than 8 characters or without a number
   * **Expected:** Error message displayed

---

## Employee Creation (Administrator)

**User Story:**
As an administrator, I want to create staff accounts so they can access the system.

**Endpoint/UI:** “User Management” section

### Test Cases:

1. **Successful Creation**

   * **Data:** First name, last name, email, password
   * **Expected:** User created, welcome email sent, list updated

2. **Existing Email**

   * **Data:** Already registered email
   * **Expected:** Error message “Email already exists”

---

## Create Order (Student)

**User Story:**
As a student, I want to create and confirm an order from the web application to purchase easily.

**Endpoint/UI:** Shopping cart

### Test Cases:

1. **Add Items and Combos to Cart**

   * **Data:** Product selection
   * **Expected:** Cart updated with name, quantity, unit price, and subtotal

2. **Confirm Order**

   * **Action:** Click “Confirm order”
   * **Expected:** Order created with status “pending”, visible notification

---

## View Menu (Student)

**User Story:**
As a student, I want to view the available menu to select products.

### Test Cases:

1. **Display Full Menu**

   * **Action:** Access the menu section
   * **Expected:** List of available products and combos, out-of-stock items marked as unavailable

---

## Process Payment (Student)

**User Story:**
As a student, I want to complete the payment to finalize my purchase.

### Test Cases:

1. **Approved Payment**

   * **Action:** Simulate successful payment
   * **Expected:** Order status changes to “paid”, confirmation visible

2. **Pending Payment**

   * **Action:** Simulate pending payment
   * **Expected:** Order status “pending”, corresponding notification

3. **Rejected Payment**

   * **Action:** Simulate rejected payment
   * **Expected:** Error notification, order remains unpaid
