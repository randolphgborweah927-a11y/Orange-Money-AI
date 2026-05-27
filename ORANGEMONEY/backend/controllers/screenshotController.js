const fs = require('fs');
const path = require('path');
const db = require('../config/db');

async function analyzeScreenshot(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const filePath = req.file.path;

    // Placeholder OCR: in production integrate Tesseract or an OCR API
    // Here we simulate extraction and simple checks
    const simulatedText = 'Amount: 1200 LRD\nReference: TRX-12345\nDate: 2026-05-26 13:22';
    const fakeBalanceDetected = simulatedText.includes('Amount: 1200');
    const score = fakeBalanceDetected ? 78 : 12;

    // Persist screenshot check
    const insert = await db.query(
      'INSERT INTO screenshot_checks (filename, ocr_text, fake_detected, score, created_at) VALUES ($1,$2,$3,$4,NOW()) RETURNING id',
      [req.file.originalname, simulatedText, fakeBalanceDetected, score]
    );

    // remove uploaded file
    try { fs.unlinkSync(path.resolve(filePath)); } catch (e) { /* ignore */ }

    res.json({ id: insert.rows[0].id, score, fakeBalanceDetected, ocr_text: simulatedText });
  } catch (err) {
    next(err);
  }
}

module.exports = { analyzeScreenshot };
