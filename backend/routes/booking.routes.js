const express = require('express');
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
} = require('../controllers/booking.controller');

const { protect, restrictTo } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createBookingSchema } = require('../validators/booking.validator');

// All booking routes require authentication
router.use(protect);

router.post('/', validate(createBookingSchema), createBooking);
router.get('/my-bookings', getMyBookings);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);

// Admin only
router.get('/', restrictTo('admin'), getAllBookings);

module.exports = router;
