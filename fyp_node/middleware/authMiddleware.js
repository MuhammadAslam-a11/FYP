const jwt = require('jsonwebtoken');
const User = require('../models/User');

// User authenticate karo
exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ error: 'Login karo pehle' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) return res.status(401).json({ error: 'User nahi mila' });
    if (user.isBlocked) return res.status(403).json({ error: 'Account blocked hai' });

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token invalid hai' });
  }
};

// Admin only access
exports.adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required hai' });
  }
  next();
};
