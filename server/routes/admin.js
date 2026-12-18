const express = require('express');
const { requireRole } = require('../middleware/auth');
const { complaintDetails, historyFor } = require('./complaints');

function createAdminRouter(db) {
  const router = express.Router();
  router.use(requireRole('admin'));

  router.get('/complaints', (req, res) => {
    const clauses = [];
    const values = [];
    if (req.query.status) { clauses.push('c.status = ?'); values.push(req.query.status); }
    if (req.query.category) { clauses.push('c.category_id = ?'); values.push(req.query.category); }
    if (req.query.priority) { clauses.push('c.priority = ?'); values.push(req.query.priority); }
    if (req.query.search) { clauses.push('c.title LIKE ?'); values.push(`%${req.query.search}%`); }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const complaints = db.prepare(`
      SELECT c.*, cat.name AS category, u.name AS student_name, u.email AS student_email
      FROM complaints c JOIN categories cat ON cat.id = c.category_id
      JOIN users u ON u.id = c.user_id
      ${where} ORDER BY c.created_at DESC, c.id DESC
    `).all(...values);
    res.json({ complaints });
  });

  router.get('/complaints/:id', (req, res) => {
    const complaint = complaintDetails(db, req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found.' });
    res.json({ complaint, history: historyFor(db, complaint.id) });
  });

  router.patch('/complaints/:id/status', (req, res) => {
    const { status, remark = '' } = req.body || {};
    const complaint = db.prepare('SELECT id, status FROM complaints WHERE id = ?').get(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found.' });
    if (!['Pending', 'In Progress', 'Resolved', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Choose a valid complaint status.' });
    }
    if (typeof remark !== 'string' || remark.length > 500) {
      return res.status(400).json({ error: 'Remark must be 500 characters or fewer.' });
    }
    const updateStatus = db.transaction(() => {
      db.prepare('UPDATE complaints SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, complaint.id);
      db.prepare(`
        INSERT INTO status_history (complaint_id, old_status, new_status, remark, changed_by)
        VALUES (?, ?, ?, ?, ?)
      `).run(complaint.id, complaint.status, status, remark.trim(), req.session.user.id);
    });
    updateStatus();
    res.json({ complaint: complaintDetails(db, complaint.id) });
  });

  router.get('/summary', (req, res) => {
    const total = db.prepare('SELECT COUNT(*) AS count FROM complaints').get().count;
    const counts = (sql) => db.prepare(sql).all().map((row) => ({ name: row.name, count: row.count }));
    const byStatus = counts('SELECT status AS name, COUNT(*) AS count FROM complaints GROUP BY status ORDER BY status');
    const byCategory = counts(`
      SELECT cat.name, COUNT(c.id) AS count FROM categories cat
      LEFT JOIN complaints c ON c.category_id = cat.id GROUP BY cat.id ORDER BY cat.id
    `);
    const byPriority = counts('SELECT priority AS name, COUNT(*) AS count FROM complaints GROUP BY priority ORDER BY priority');
    const resolved = db.prepare("SELECT COUNT(*) AS count FROM complaints WHERE status = 'Resolved'").get().count;
    res.json({
      total, byStatus, byCategory, byPriority,
      resolutionRate: total ? Math.round((resolved / total) * 100) : 0
    });
  });

  return router;
}

module.exports = createAdminRouter;
