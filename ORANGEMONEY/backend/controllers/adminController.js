const db = require('../config/db');

async function listUsers(req, res, next) {
  try {
    // verify admin role
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const result = await db.query('SELECT id, name, email, role, suspended, created_at FROM users ORDER BY created_at DESC LIMIT 500');
    res.json({ users: result.rows });
  } catch (err) { next(err); }
}

async function suspendUser(req, res, next) {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const id = req.params.id;
    await db.query('UPDATE users SET suspended = true WHERE id = $1', [id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
}

module.exports = { listUsers, suspendUser };
