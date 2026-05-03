const User = require('../models/User');
const Detection = require('../models/Detection');
const Feedback = require('../models/Feedback');

// @route  GET /api/admin/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers     = await User.countDocuments({ role: 'user' });
    const blockedUsers   = await User.countDocuments({ isBlocked: true });
    const totalScans     = await Detection.countDocuments();
    const phishingFound  = await Detection.countDocuments({ result: 'Phishing' });
    const unreadFeedback = await Feedback.countDocuments({ isRead: false });

    const recentUsers = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email totalScans createdAt isBlocked');

    res.json({
      totalUsers,
      blockedUsers,
      totalScans,
      phishingFound,
      legitimateFound: totalScans - phishingFound,
      unreadFeedback,
      detectionRate: totalScans > 0
        ? Math.round((phishingFound / totalScans) * 100) : 0,
      recentUsers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .select('-password');
    res.json({ total: users.length, users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  PUT /api/admin/users/:id/block
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User nahi mila' });
    if (user.role === 'admin') return res.status(400).json({ error: 'Admin ko block nahi kar sakte' });

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({
      message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} ho gaya!`,
      isBlocked: user.isBlocked
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User nahi mila' });
    if (user.role === 'admin') return res.status(400).json({ error: 'Admin ko delete nahi kar sakte' });

    await Detection.deleteMany({ user: req.params.id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User aur uski history delete ho gayi!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  GET /api/admin/feedback
exports.getAllFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json({ total: feedbacks.length, feedbacks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  PUT /api/admin/feedback/:id/read
exports.markFeedbackRead = async (req, res) => {
  try {
    await Feedback.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ message: 'Feedback read mark ho gaya!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
