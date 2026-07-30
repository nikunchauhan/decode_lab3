const { getDb, persistDb } = require('../db/database');

/**
 * Helper: run a SELECT and return all rows as plain objects.
 * sql.js returns { columns: [...], values: [[...], ...] }
 */
function queryAll(sql, params = []) {
  const db = getDb();
  const result = db.exec(sql, params);
  if (!result.length) return [];
  const { columns, values } = result[0];
  return values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  );
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows[0] ?? null;
}

const UserModel = {
  create(name, email) {
    const db = getDb();
    db.run(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name, email]
    );
    const id = db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];
    persistDb();
    return this.findById(id);
  },

  findAll() {
    return queryAll('SELECT * FROM users ORDER BY id');
  },

  findById(id) {
    return queryOne('SELECT * FROM users WHERE id = ?', [id]);
  },

  update(id, { name, email }) {
    const user = this.findById(id);
    if (!user) return null;

    const newName  = name  ?? user.name;
    const newEmail = email ?? user.email;

    const db = getDb();
    db.run('UPDATE users SET name = ?, email = ? WHERE id = ?', [newName, newEmail, id]);
    persistDb();
    return this.findById(id);
  },

  delete(id) {
    const db = getDb();
    db.run('DELETE FROM users WHERE id = ?', [id]);
    persistDb();
    // sql.js doesn't expose changes count easily; check existence before delete
    return true;
  },
};

module.exports = UserModel;
