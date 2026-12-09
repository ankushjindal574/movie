const express = require('express');
const router = express.Router();

const {
  processPayment,
  getPaymentStatus,
} = require('../controllers/payment.controller');

const { protect } = require('../middleware/auth.middleware');

// All payment routes require authentication
router.post('/process', protect, processPayment);
router.get('/status/:bookingId', protect, getPaymentStatus);

module.exports = router;
