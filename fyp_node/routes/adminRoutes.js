const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, toggleBlockUser,
  deleteUser, getAllFeedback, markFeedbackRead
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly); // Sab routes admin only

router.get('/stats',                getDashboardStats);
router.get('/users',                getAllUsers);
router.put('/users/:id/block',      toggleBlockUser);
router.delete('/users/:id',         deleteUser);
router.get('/feedback',             getAllFeedback);
router.put('/feedback/:id/read',    markFeedbackRead);

module.exports = router;
