const db = require('../config/db');  // promise-based pool

const User = {
  getAll: () =>
    db.execute('SELECT id_user, nama, email, role, id_ukm, foto_profil FROM users'),

  getById: (id) =>
    db.execute(
      'SELECT id_user, nama, email, role, id_ukm, foto_profil FROM users WHERE id_user = ?',
      [id]
    ),

  create: (data) =>
    db.execute('INSERT INTO users SET ?', [data]),

  update: (id, data) =>
    db.execute('UPDATE users SET ? WHERE id_user = ?', [data, id]),

  delete: (id) =>
    db.execute('DELETE FROM users WHERE id_user = ?', [id]),
};

module.exports = User;