const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const defaultPath = path.join(__dirname, 'database', 'complaints.db');

function openDatabase(dbPath = process.env.DB_PATH || defaultPath) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const isNew = !fs.existsSync(dbPath);
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  if (isNew) {
    const schema = fs.readFileSync(path.join(__dirname, 'database', 'schema.sql'), 'utf8');
    db.exec(schema);
    seedDatabase(db);
  }
  return db;
}

function seedDatabase(db) {
  const seedPath = path.join(__dirname, 'database', 'seed.sql');
  db.exec(fs.readFileSync(seedPath, 'utf8'));
}

module.exports = { openDatabase, defaultPath };
