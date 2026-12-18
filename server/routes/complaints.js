const express = require('express');
const { requireLogin, requireRole } = require('../middleware/auth');

function complaintDetails(db, id) {
  return db.prepare(`
    SELECT c.*, cat.name AS category, u.name AS student_name
    FROM complaints c
    JOIN categories cat ON cat.id = c.category_id
    JOIN users u ON u.id = c.user_id
    WHERE c.id = ?
  `).get(id);
}

function historyFor(db, id) {
  return db.prepare(`
    SELECT h.*, u.name AS changed_by_name
    FROM status_history h JOIN users u ON u.id = h.changed_by
    WHERE h.complaint_id = ? ORDER BY h.changed_at, h.id
  `).all(id);
}

function createComplaintsRouter(db) {
  const router = express.Router();

  router.get('/categories', requireLogin, (req, res) => {
    res.json({ categories: db.prepare('SELECT id, name FROM categories ORDER BY id').all() });
  });

  router.post('/complaints', requireRole('student'), (req, res) => {
    const { categoryId, title, description, location, priority = 'Medium' } = req.body || {};
    const category = Number(categoryId);
    if (!Number.isInteger(category) || !db.prepare('SELECT id FROM categories WHERE id = ?').get(category)) {
      return res.status(400).json({ error: 'Choose a valid complaint category.' });
    }
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 100 ||
        typeof description !== 'string' || !description.trim() || description.trim().length > 1000 ||
        typeof location !== 'string' || !location.trim() || location.trim().length > 100) {
      return res.status(400).json({ error: 'Title, description, and location are required and must be within their length limits.' });
    }
    if (!['Low', 'Medium', 'High'].includes(priority)) {
      return res.status(400).json({ error: 'Choose a valid priority.' });
    }
    const createComplaint = db.transaction(() => {
      const created = db.prepare(`
        INSERT INTO complaints (user_id, category_id, title, description, location, priority)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(req.session.user.id, category, title.trim(), description.trim(), location.trim(), priority);
      db.prepare(`
        INSERT INTO status_history (complaint_id, old_status, new_status, remark, changed_by)
        VALUES (?, NULL, 'Pending', 'Complaint submitted', ?)
      `).run(created.lastInsertRowid, req.session.user.id);
      return complaintDetails(db, created.lastInsertRowid);
    });
    res.status(201).json({ complaint: createComplaint() });
  });

  router.get('/complaints/mine', requireRole('student'), (req, res) => {
    const complaints = db.prepare(`
      SELECT c.*, cat.name AS category
      FROM complaints c JOIN categories cat ON cat.id = c.category_id
      WHERE c.user_id = ? ORDER BY c.created_at DESC, c.id DESC
    `).all(req.session.user.id);
    res.json({ complaints });
  });

  router.get('/complaints/:id', requireRole('student'), (req, res) => {
    const complaint = complaintDetails(db, req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found.' });
    if (complaint.user_id !== req.session.user.id) {
      return res.status(403).json({ error: 'You can only view your own complaints.' });
    }
    res.json({ complaint, history: historyFor(db, complaint.id) });
  });

  return router;
}

module.exports = { createComplaintsRouter, complaintDetails, historyFor };
