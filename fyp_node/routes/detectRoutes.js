const express = require('express');
const router = express.Router();
const { detectURL, submitFeedback } = require('../controllers/detectController');
const { protect } = require('../middleware/authMiddleware');

router.post('/',                protect, detectURL);
router.post('/feedback/:id',    protect, submitFeedback);

module.exports = router;
