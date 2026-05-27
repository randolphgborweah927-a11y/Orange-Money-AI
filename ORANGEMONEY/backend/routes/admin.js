const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { listUsers, suspendUser } = require('../controllers/adminController');

// admin-only endpoints - middleware should verify role
router.get('/users', auth, listUsers);
router.post('/users/:id/suspend', auth, suspendUser);

module.exports = router;
