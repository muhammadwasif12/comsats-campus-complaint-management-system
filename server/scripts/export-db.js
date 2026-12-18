const fs = require('node:fs');
const path = require('node:path');
const { openDatabase, defaultPath } = require('../db');

const db = openDatabase(process.env.DB_PATH || defaultPath);
try {
  const output = db.prepare("SELECT type, name, sql FROM sqlite_master WHERE type IN ('table', 'index') AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL ORDER BY type, name").all();
  const lines = ['PRAGMA foreign_keys=OFF;', 'BEGIN TRANSACTION;'];
  for (const object of output.filter((row) => row.type === 'table')) {
    lines.push(`${object.sql};`);
    const columns = db.prepare(`PRAGMA table_info("${object.name}")`).all().map((column) => column.name);
    const rows = db.prepare(`SELECT * FROM "${object.name}"`).all();
    for (const row of rows) {
      const values = columns.map((column) => {
        const value = row[column];
        if (value === null) return 'NULL';
        if (typeof value === 'number') return String(value);
        if (Buffer.isBuffer(value)) return `X'${value.toString('hex')}'`;
        return `'${String(value).replace(/'/g, "''")}'`;
      });
      lines.push(`INSERT INTO "${object.name}" (${columns.map((column) => `"${column}"`).join(', ')}) VALUES (${values.join(', ')});`);
    }
  }
  lines.push('COMMIT;', 'PRAGMA foreign_keys=ON;', '');
  const file = path.join(__dirname, '..', 'database', 'export.sql');
  fs.writeFileSync(file, lines.join('\n'), 'utf8');
  console.log(`Database export written to ${file}`);
} finally {
  db.close();
}
