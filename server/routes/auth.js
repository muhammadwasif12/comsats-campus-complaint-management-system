const express = require('express');
const bcrypt = require('bcryptjs');

function createAuthRouter(db) {
  const router = express.Router();

  router.post('/register', (req, res) => {
    const { name, email, password, regNo } = req.body || {};
    if (!name || !email || !password ||
        typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
        typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== 'string' || password.length < 6 ||
        (regNo != null && (typeof regNo !== 'string' || regNo.length > 30))) {
      return res.status(400).json({ error: 'Enter a name, valid email, and password of at least 6 characters.' });
    }
    try {
      const result = db.prepare(
        'INSERT INTO users (name, email, password_hash, role, reg_no) VALUES (?, ?, ?, ?, ?)'
      ).run(name.trim(), email.trim().toLowerCase(), bcrypt.hashSync(password, 10), 'student', regNo && regNo.trim() ? regNo.trim() : null);
      req.session.user = { id: Number(result.lastInsertRowid), name: name.trim(), email: email.trim().toLowerCase(), role: 'student' };
      return res.status(201).json({ user: req.session.user });
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(400).json({ error: 'An account with this email already exists.' });
      }
      throw error;
    }
  });

  router.post('/login', (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Enter a valid email and a password of at least 6 characters.' });
    }
    const user = db.prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ?')
      .get(email.trim().toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    return res.json({ user: req.session.user });
  });

  router.post('/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('campus.sid');
      res.json({ message: 'You have been logged out.' });
    });
  });

  router.get('/me', (req, res) => {
    res.json({ user: req.session.user || null });
  });

  return router;
}

module.exports = createAuthRouter;
