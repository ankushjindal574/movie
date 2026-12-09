const express = require('express');
const router = express.Router();

const {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movie.controller');

const { protect, restrictTo } = require('../middleware/auth.middleware');

// Public routes
router.get('/', getAllMovies);
router.get('/:id', getMovieById);

// Admin-only routes
router.post('/', protect, restrictTo('admin'), createMovie);
router.put('/:id', protect, restrictTo('admin'), updateMovie);
router.delete('/:id', protect, restrictTo('admin'), deleteMovie);

module.exports = router;
