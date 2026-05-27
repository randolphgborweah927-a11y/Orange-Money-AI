const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/transactionsController');

router.get('/', auth, controller.listTransactions);
router.post('/', auth, controller.createTransaction);

module.exports = router;
