const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const { analyzeScreenshot } = require('../controllers/screenshotController');

// Screenshot verification is available without login so users can quickly validate receipts.
router.post('/', upload.single('screenshot'), analyzeScreenshot);

module.exports = router;
