# API Test Cases

Run the cases with `npm test`. Automated tests use a separate temporary SQLite file, never the default demonstration database.

| ID | Module | Description | Input | Expected result | Actual result | Status |
|---|---|---|---|---|---|---|
| TC-01 | M1 Authentication | Valid student login succeeds | `student1@cui.edu.pk` / `Student@123` | HTTP 200; authenticated student session | HTTP 200; student session returned | PASS |
| TC-02 | M2 Complaints | Student submits a valid complaint | Valid category, title, description, location, and priority | HTTP 201; complaint is saved with `Pending` status | HTTP 201; complaint returned with `Pending` status | PASS |
| TC-03 | M3 Admin | Admin updates status | Admin session; valid complaint ID and new status | HTTP 200; `status_history` row records old/new status and remark | HTTP 200; status updated and history row verified | PASS |
| TC-04 | M1 Authentication | **Negative:** wrong password rejected | Valid student email and incorrect password | HTTP 401; no session is granted | HTTP 401; login rejected | PASS |
| TC-05 | M3 Admin | **Negative:** student requests admin summary | Authenticated student session | HTTP 403 | HTTP 403; admin summary denied | PASS |
| TC-06 | M2 Complaints | **Negative:** empty title and description rejected | Authenticated student; blank title/description | HTTP 400; no complaint is saved | HTTP 400; validation error returned | PASS |
