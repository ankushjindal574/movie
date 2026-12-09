const express = require('express');
const router = express.Router();

const {
  getProfile,
  updateProfile,
  getAllUsers,
  deactivateUser,
} = require('../controllers/user.controller');

const { protect, restrictTo } = require('../middleware/auth.middleware');

// All user routes require authentication
router.use(protect);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);

// Admin only
router.get('/', restrictTo('admin'), getAllUsers);
router.patch('/:id/deactivate', restrictTo('admin'), deactivateUser);

module.exports = router;
