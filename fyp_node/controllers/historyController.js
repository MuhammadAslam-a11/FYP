const Detection = require('../models/Detection');

// @route  GET /api/history
// @access Private
exports.getHistory = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const total = await Detection.countDocuments({ user: req.user._id });
    const history = await Detection.find({ user: req.user._id })
      .sort({ scannedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-__v');

    res.json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      history
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  DELETE /api/history/:id
// @access Private
exports.deleteHistory = async (req, res) => {
  try {
    const detection = await Detection.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!detection) {
      return res.status(404).json({ error: 'Record nahi mila' });
    }

    res.json({ message: 'Record delete ho gaya!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  GET /api/history/stats
// @access Private
exports.getStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const total      = await Detection.countDocuments({ user: userId });
    const phishing   = await Detection.countDocuments({ user: userId, result: 'Phishing' });
    const legitimate = await Detection.countDocuments({ user: userId, result: 'Legitimate' });

    const recent = await Detection.find({ user: userId })
      .sort({ scannedAt: -1 })
      .limit(5)
      .select('url result isSafe riskLevel scannedAt');

    res.json({
      totalScans:    total,
      phishingFound: phishing,
      legitimateFound: legitimate,
      safePercentage: total > 0 ? Math.round((legitimate / total) * 100) : 0,
      recentScans: recent
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
