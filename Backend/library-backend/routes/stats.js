const express = require('express');
const { getStats } = require('../controllers/statsController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, admin, getStats);

module.exports = router;