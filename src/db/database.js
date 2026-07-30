const initSqlJs = require('sql.js');
const path = require('path');
const fs   = require('fs');

const DB_PATH     = path.join(__dirname, '../../data/app.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let db; // shared synchronous DB instance (sql.js runs in-process)

/**
 * Load or create the SQLite database, run the schema, then resolve.
 * Call this once at startup and await before using `getDb()`.
 */
async function initDb() {
  const SQL = await initSqlJs();

  // Ensure data directory exists
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Apply schema (idempotent — CREATE TABLE IF NOT EXISTS)
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.run(schema);

  persistDb(); // write initial file
  return db;
}

/** Save the in-memory database back to disk. Call after every write. */
function persistDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

/** Returns the live DB instance (throws if initDb hasn't resolved yet). */
function getDb() {
  if (!db) throw new Error('Database not initialised. Call initDb() first.');
  return db;
}

module.exports = { initDb, getDb, persistDb };
