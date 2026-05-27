const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { scoreTransaction } = require('../controllers/fraudController');

router.post('/score', auth, scoreTransaction);

module.exports = router;
