const { getDb, persistDb } = require('../db/database');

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
  return queryAll(sql, params)[0] ?? null;
}

const PostModel = {
  create(userId, title, body) {
    const db = getDb();
    db.run(
      'INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)',
      [userId, title, body]
    );
    const id = db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];
    persistDb();
    return this.findById(id);
  },

  findAll() {
    return queryAll(
      `SELECT p.*, u.name AS author
       FROM posts p
       JOIN users u ON u.id = p.user_id
       ORDER BY p.id`
    );
  },

  findById(id) {
    return queryOne(
      `SELECT p.*, u.name AS author
       FROM posts p
       JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`,
      [id]
    );
  },

  findByUser(userId) {
    return queryAll('SELECT * FROM posts WHERE user_id = ? ORDER BY id', [userId]);
  },

  update(id, { title, body }) {
    const post = this.findById(id);
    if (!post) return null;

    const newTitle = title ?? post.title;
    const newBody  = body  ?? post.body;

    const db = getDb();
    db.run('UPDATE posts SET title = ?, body = ? WHERE id = ?', [newTitle, newBody, id]);
    persistDb();
    return this.findById(id);
  },

  delete(id) {
    const db = getDb();
    db.run('DELETE FROM posts WHERE id = ?', [id]);
    persistDb();
    return true;
  },
};

module.exports = PostModel;
