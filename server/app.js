const express = require('express');
const session = require('express-session');
const path = require('node:path');
const { openDatabase } = require('./db');
const createAuthRouter = require('./routes/auth');
const { createComplaintsRouter } = require('./routes/complaints');
const createAdminRouter = require('./routes/admin');

function createApp(options = {}) {
  const db = options.db || openDatabase(options.dbPath);
  const app = express();
  app.locals.db = db;
  app.use(express.json({ limit: '20kb' }));
  app.use(session({
    name: 'campus.sid',
    secret: options.sessionSecret || process.env.SESSION_SECRET || 'local-development-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 8 * 60 * 60 * 1000 }
  }));
  app.use('/api/auth', createAuthRouter(db));
  app.use('/api', createComplaintsRouter(db));
  app.use('/api/admin', createAdminRouter(db));
  app.use('/api', (req, res) => res.status(404).json({ error: 'API endpoint not found.' }));

  const clientPath = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientPath, 'index.html'), (error) => {
      if (error) next();
    });
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
      return res.status(400).json({ error: 'Request body must be valid JSON.' });
    }
    console.error(error);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });
  return app;
}

module.exports = { createApp };
