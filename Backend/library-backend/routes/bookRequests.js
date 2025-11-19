const express = require('express');
const { 
  getBookRequests, 
  getMyBookRequests, 
  createBookRequest, 
  approveBookRequest, 
  rejectBookRequest,
  getBookRequestById
} = require('../controllers/bookRequestController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Admin routes
router.get('/', protect, admin, getBookRequests);
router.get('/:id', protect, admin, getBookRequestById);
router.put('/:id/approve', protect, admin, approveBookRequest);
router.put('/:id/reject', protect, admin, rejectBookRequest);

// User routes
router.get('/my/requests', protect, getMyBookRequests);
router.post('/', protect, createBookRequest);

module.exports = router;