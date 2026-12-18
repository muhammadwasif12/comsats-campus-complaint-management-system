PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);
INSERT INTO "categories" ("id", "name") VALUES (1, 'Classroom');
INSERT INTO "categories" ("id", "name") VALUES (2, 'Laboratory');
INSERT INTO "categories" ("id", "name") VALUES (3, 'Furniture');
INSERT INTO "categories" ("id", "name") VALUES (4, 'Electricity');
INSERT INTO "categories" ("id", "name") VALUES (5, 'Internet Connectivity');
CREATE TABLE complaints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  category_id INTEGER NOT NULL REFERENCES categories(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Resolved', 'Rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (1, 2, 1, 'Projector is not working', 'The projector does not turn on during lectures.', 'Block A, Room 12', 'High', 'In Progress', '2026-09-10 09:00:00', '2026-09-11 10:00:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (2, 2, 3, 'Broken classroom chair', 'One chair has a loose back support.', 'Block A, Room 12', 'Low', 'Pending', '2026-09-12 11:30:00', '2026-09-12 11:30:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (3, 2, 5, 'Wi-Fi signal is weak', 'Connection drops frequently in the study area.', 'Library, First Floor', 'Medium', 'Resolved', '2026-09-01 08:15:00', '2026-09-04 13:15:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (4, 2, 4, 'Lights are flickering', 'Two lights flicker throughout the day.', 'Block B, Room 5', 'Medium', 'Pending', '2026-09-15 14:00:00', '2026-09-15 14:00:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (5, 2, 2, 'Lab computer will not start', 'Computer number 8 shows no display.', 'Computer Lab 2', 'High', 'Rejected', '2026-09-05 10:00:00', '2026-09-06 09:00:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (6, 3, 2, 'Lab keyboard missing keys', 'Several keys are missing from the keyboard.', 'Computer Lab 1', 'Low', 'Resolved', '2026-09-02 12:00:00', '2026-09-03 15:00:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (7, 3, 1, 'Classroom door handle loose', 'The handle is loose and difficult to use.', 'Block C, Room 9', 'Medium', 'In Progress', '2026-09-13 09:45:00', '2026-09-14 08:00:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (8, 3, 4, 'Power socket not working', 'The wall socket near the instructor desk has no power.', 'Block B, Room 11', 'High', 'Pending', '2026-09-16 10:20:00', '2026-09-16 10:20:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (9, 3, 5, 'No internet in seminar room', 'Campus Wi-Fi is not available in the seminar room.', 'Seminar Room', 'High', 'Resolved', '2026-09-07 14:30:00', '2026-09-08 16:00:00');
INSERT INTO "complaints" ("id", "user_id", "category_id", "title", "description", "location", "priority", "status", "created_at", "updated_at") VALUES (10, 3, 3, 'Desk needs repair', 'The desk surface is unstable.', 'Block C, Room 3', 'Low', 'Pending', '2026-09-17 13:10:00', '2026-09-17 13:10:00');
CREATE TABLE status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  complaint_id INTEGER NOT NULL REFERENCES complaints(id),
  old_status TEXT,
  new_status TEXT NOT NULL,
  remark TEXT NOT NULL DEFAULT '',
  changed_by INTEGER NOT NULL REFERENCES users(id),
  changed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (1, 1, NULL, 'Pending', 'Complaint submitted', 2, '2026-09-10 09:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (2, 1, 'Pending', 'In Progress', 'Technician assigned', 1, '2026-09-11 10:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (3, 2, NULL, 'Pending', 'Complaint submitted', 2, '2026-09-12 11:30:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (4, 3, NULL, 'Pending', 'Complaint submitted', 2, '2026-09-01 08:15:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (5, 3, 'Pending', 'In Progress', 'Network team notified', 1, '2026-09-02 09:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (6, 3, 'In Progress', 'Resolved', 'Access point restarted', 1, '2026-09-04 13:15:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (7, 4, NULL, 'Pending', 'Complaint submitted', 2, '2026-09-15 14:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (8, 5, NULL, 'Pending', 'Complaint submitted', 2, '2026-09-05 10:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (9, 5, 'Pending', 'Rejected', 'Duplicate equipment request', 1, '2026-09-06 09:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (10, 6, NULL, 'Pending', 'Complaint submitted', 3, '2026-09-02 12:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (11, 6, 'Pending', 'In Progress', 'Replacement requested', 1, '2026-09-03 10:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (12, 6, 'In Progress', 'Resolved', 'Keyboard replaced', 1, '2026-09-03 15:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (13, 7, NULL, 'Pending', 'Complaint submitted', 3, '2026-09-13 09:45:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (14, 7, 'Pending', 'In Progress', 'Maintenance team notified', 1, '2026-09-14 08:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (15, 8, NULL, 'Pending', 'Complaint submitted', 3, '2026-09-16 10:20:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (16, 9, NULL, 'Pending', 'Complaint submitted', 3, '2026-09-07 14:30:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (17, 9, 'Pending', 'In Progress', 'Network team assigned', 1, '2026-09-08 09:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (18, 9, 'In Progress', 'Resolved', 'Router configuration fixed', 1, '2026-09-08 16:00:00');
INSERT INTO "status_history" ("id", "complaint_id", "old_status", "new_status", "remark", "changed_by", "changed_at") VALUES (19, 10, NULL, 'Pending', 'Complaint submitted', 3, '2026-09-17 13:10:00');
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'admin')),
  reg_no TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "users" ("id", "name", "email", "password_hash", "role", "reg_no", "created_at") VALUES (1, 'Campus Administrator', 'admin@cui.edu.pk', '$2a$10$Ju7M5sWmw/Yno7rBaiFUpefrvhI3nVSiI0s3nFQr7PLpfWxGXPIxS', 'admin', NULL, '2026-12-12 18:23:08');
INSERT INTO "users" ("id", "name", "email", "password_hash", "role", "reg_no", "created_at") VALUES (2, 'Ayesha Student', 'student1@cui.edu.pk', '$2a$10$I5JbRJJuVvoyCHNX0DdGEujKZ6qrYFDU5DRbImpYFI.eBdDVsATbm', 'student', 'SP21-BSE-001', '2026-12-12 18:23:08');
INSERT INTO "users" ("id", "name", "email", "password_hash", "role", "reg_no", "created_at") VALUES (3, 'Hamza Student', 'student2@cui.edu.pk', '$2a$10$I5JbRJJuVvoyCHNX0DdGEujKZ6qrYFDU5DRbImpYFI.eBdDVsATbm', 'student', 'SP21-BSE-002', '2026-12-12 18:23:08');
COMMIT;
PRAGMA foreign_keys=ON;
