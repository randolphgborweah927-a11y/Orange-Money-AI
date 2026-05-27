const db = require('../config/db');

async function listTransactions(req, res, next) {
  try {
    const result = await db.query('SELECT id, sender, receiver, amount, currency, status, risk_score, created_at FROM transactions ORDER BY created_at DESC LIMIT 200');
    res.json({ transactions: result.rows });
  } catch (err) {
    next(err);
  }
}

function computeRisk(transaction) {
  // Simple heuristic risk scoring
  let score = 0;
  const reasons = [];
  if (transaction.amount >= 1000) {
    score += 40;
    reasons.push('High amount');
  }
  if (transaction.isRapidSequence) {
    score += 35;
    reasons.push('Rapid transactions');
  }
  if (transaction.failedLogins >= 3) {
    score += 25;
    reasons.push('Multiple failed logins');
  }
  if (transaction.amount < 50) {
    score += 5; // small transfer still can be suspicious
  }
  if (score > 100) score = 100;
  return { score, reasons };
}

async function createTransaction(req, res, next) {
  try {
    const { sender, receiver, amount, currency } = req.body;
    if (!sender || !receiver || !amount) return res.status(400).json({ error: 'Missing fields' });

    // For demo, detect rapid sequence by counting recent tx from sender in last 2 minutes
    const recent = await db.query('SELECT COUNT(*) FROM transactions WHERE sender = $1 AND created_at > NOW() - interval \"2 minutes\"', [sender]);
    const recentCount = parseInt(recent.rows[0].count, 10);
    const isRapidSequence = recentCount >= 3;

    // fake failed logins look-up
    const failedLogins = 0; // integrate with login_activity table later

    const { score, reasons } = computeRisk({ amount, isRapidSequence, failedLogins });

    const insert = await db.query(
      'INSERT INTO transactions (sender, receiver, amount, currency, status, risk_score, risk_reasons, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,NOW()) RETURNING id',
      [sender, receiver, amount, currency || 'LRD', 'pending', score, JSON.stringify(reasons)]
    );

    // If high risk, create a fraud_alert record
    if (score >= 70) {
      await db.query('INSERT INTO fraud_alerts (transaction_id, score, reasons, created_at) VALUES ($1,$2,$3,NOW())', [insert.rows[0].id, score, JSON.stringify(reasons)]);
    }

    res.json({ id: insert.rows[0].id, score, reasons });
  } catch (err) {
    next(err);
  }
}

module.exports = { listTransactions, createTransaction };
