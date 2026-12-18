# Exam Constraint Checklist

| # | Limitation | How this project complies |
|---|---|---|
| 1 | Built within exactly 3 days | The work is organized into a three-day progress template in `PROGRESS_LOG.md`; actual dates and hours are left for the student to record. |
| 2 | Maximum 3 main functional modules | Exactly M1 Authentication and Access Control, M2 Complaint Management, and M3 Admin Management and Reports are implemented. |
| 3 | One database type only | All persistence uses one SQLite database through `better-sqlite3`; no other database or external service is used. |
| 4 | Maximum 2 roles | Only `student` and `admin` are accepted in the schema and application. |
| 5 | Maximum 5 tables; exactly 4 required | Schema contains only `users`, `categories`, `complaints`, and `status_history`. |
| 6 | No AI or third-party automation | No AI/LLM APIs, automation services, CI services, or process-watcher packages are used. |
| 7 | Offline, no external integrations | Client assets and styles are local; the application calls only its own `/api` endpoints and has no CDN/font/icon/analytics dependency. |
| 8 | At least 3 working functions | Registration/login, complaint submission and tracking, admin status updates, filtering, and summary reporting are implemented. |
| 9 | Simple and explainable code | The app uses small JavaScript modules, functional React components, and comments only where the implementation needs explanation. |
| 10 | At most 2 additional features | The only additions are complaint priority and the status-history timeline. |
| 11 | Progress record and evidence | A Day 1/2/3 log template and screenshot evidence checklist are provided without fabricated progress. |
| 12 | At least 3 test cases, one negative | Six built-in Node test-runner API cases are documented and automated; negative cases cover bad credentials, role access, and invalid complaints. |
