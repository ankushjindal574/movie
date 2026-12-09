const express = require('express');
const router = express.Router();

const {
  getShowtimesByMovie,
  getShowtimeById,
  createShowtime,
  updateShowtime,
  deleteShowtime,
} = require('../controllers/showtime.controller');

const { protect, restrictTo } = require('../middleware/auth.middleware');

// Public routes
router.get('/movie/:movieId', getShowtimesByMovie);
router.get('/:id', getShowtimeById);

// Admin-only routes
router.post('/', protect, restrictTo('admin'), createShowtime);
router.put('/:id', protect, restrictTo('admin'), updateShowtime);
router.delete('/:id', protect, restrictTo('admin'), deleteShowtime);

module.exports = router;
