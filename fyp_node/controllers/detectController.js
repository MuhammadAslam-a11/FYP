const axios = require('axios');
const Detection = require('../models/Detection');
const User = require('../models/User');

// @route  POST /api/detect
// @access Private
exports.detectURL = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL provide karo' });
    }

    // Flask ML API ko call karo
    let mlResult;
    try {
      const response = await axios.post(
        `${process.env.FLASK_API_URL}/predict`,
        { url },
        { timeout: 10000 }
      );
      mlResult = response.data;
    } catch (flaskErr) {
      console.error('Flask API error:', flaskErr.message);
      return res.status(503).json({
        error: 'ML model service unavailable. Flask API chal rahi hai?'
      });
    }

    // Result database mein save karo
    const detection = await Detection.create({
      user: req.user._id,
      url: mlResult.url,
      result: mlResult.result,
      isSafe: mlResult.is_safe,
      confidence: mlResult.confidence,
      phishingProbability: mlResult.phishing_probability,
      riskLevel: mlResult.risk_level,
      keyFeatures: {
        hasHttps: mlResult.key_features?.has_https,
        hasIpAddress: mlResult.key_features?.has_ip_address,
        brandHijack: mlResult.key_features?.brand_hijack,
        suspiciousExtension: mlResult.key_features?.suspicious_extension,
        multipleSubdomains: mlResult.key_features?.multiple_subdomains
      }
    });

    // User ka scan count update karo
    await User.findByIdAndUpdate(req.user._id, { $inc: { totalScans: 1 } });

    res.json({
      detectionId: detection._id,
      url: mlResult.url,
      result: mlResult.result,
      isSafe: mlResult.is_safe,
      confidence: mlResult.confidence,
      phishingProbability: mlResult.phishing_probability,
      legitimateProbability: mlResult.legitimate_probability,
      riskLevel: mlResult.risk_level,
      keyFeatures: mlResult.key_features,
      scannedAt: detection.scannedAt
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @route  POST /api/detect/feedback/:id
// @access Private
exports.submitFeedback = async (req, res) => {
  try {
    const { feedback } = req.body; // 'correct' ya 'incorrect'

    if (!['correct', 'incorrect'].includes(feedback)) {
      return res.status(400).json({ error: 'Feedback: correct ya incorrect hona chahiye' });
    }

    const detection = await Detection.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { userFeedback: feedback },
      { new: true }
    );

    if (!detection) {
      return res.status(404).json({ error: 'Detection record nahi mila' });
    }

    res.json({ message: 'Feedback save ho gaya!', detection });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
