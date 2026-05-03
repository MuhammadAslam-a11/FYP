const express = require('express');
const router = express.Router();
const { getHistory, deleteHistory, getStats } = require('../controllers/historyController');
const { protect } = require('../middleware/authMiddleware');

router.get('/',         protect, getHistory);
router.get('/stats',    protect, getStats);
router.delete('/:id',   protect, deleteHistory);

module.exports = router;
