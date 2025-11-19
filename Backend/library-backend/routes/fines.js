const express = require('express');
const { addFineToUser, getFines, getMyFines, payFine } = require('../controllers/fineController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router.post('/add', protect, admin, addFineToUser);
router.get('/', protect, admin, getFines);
router.get('/my-fines', protect, getMyFines);
router.put('/:id/pay', protect, payFine);

module.exports = router;