const Feedback = require('../models/Feedback');

// @route  POST /api/feedback
exports.submitFeedback = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Sab fields fill karo' });
    }
    const feedback = await Feedback.create({ name, email, message });
    res.status(201).json({ message: 'Feedback submit ho gaya! Shukriya 😊', feedback });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
