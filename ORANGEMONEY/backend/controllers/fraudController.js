const db = require('../config/db');

function heuristicScore(tx) {
  let score = 0;
  const reasons = [];
  if (tx.amount > 2000) { score += 45; reasons.push('Very large amount'); }
  else if (tx.amount > 500) { score += 25; reasons.push('Large amount'); }
  if (tx.velocity && tx.velocity > 3) { score += 30; reasons.push('High velocity'); }
  if (tx.failedLogins && tx.failedLogins > 2) { score += 25; reasons.push('Failed logins'); }
  if (tx.newAccount) { score += 20; reasons.push('New recipient account'); }
  if (score > 100) score = 100;
  return { score, reasons };
}

async function scoreTransaction(req, res, next) {
  try {
    const tx = req.body;
    if (!tx || typeof tx.amount === 'undefined') return res.status(400).json({ error: 'Transaction payload required' });
    const result = heuristicScore(tx);

    // Optionally persist into fraud_alerts for tracking
    await db.query('INSERT INTO fraud_alerts (transaction_id, score, reasons, created_at) VALUES ($1,$2,$3,NOW())', [tx.id || null, result.score, JSON.stringify(result.reasons)]);

    res.json({ score: result.score, reasons: result.reasons });
  } catch (err) {
    next(err);
  }
}

module.exports = { scoreTransaction };
