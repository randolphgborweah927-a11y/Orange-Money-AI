const db = require('../config/db');

async function createReport(req, res, next) {
  try {
    const { title, description, reporter } = req.body;
    if (!title || !description) return res.status(400).json({ error: 'Missing fields' });
    const result = await db.query('INSERT INTO scam_reports (title, description, reporter, status, created_at) VALUES ($1,$2,$3,$4,NOW()) RETURNING id', [title, description, reporter || null, 'open']);
    res.json({ id: result.rows[0].id });
  } catch (err) { next(err); }
}

async function listReports(req, res, next) {
  try {
    const result = await db.query('SELECT id, title, description, reporter, status, created_at FROM scam_reports ORDER BY created_at DESC LIMIT 200');
    res.json({ reports: result.rows });
  } catch (err) { next(err); }
}

module.exports = { createReport, listReports };
