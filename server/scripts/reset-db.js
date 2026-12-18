const fs = require('node:fs');
const { defaultPath } = require('../db');

const dbPath = process.env.DB_PATH || defaultPath;
for (const suffix of ['', '-shm', '-wal']) {
  const target = `${dbPath}${suffix}`;
  if (fs.existsSync(target)) fs.unlinkSync(target);
}
require('../db').openDatabase(dbPath).close();
console.log(`Database reset at ${dbPath}`);
