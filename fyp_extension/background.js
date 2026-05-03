// Background Service Worker
// Har tab update hone par automatically URL check karta hai

const NODE_API = 'http://localhost:4000';
const FLASK_API = 'http://localhost:5000';

// Cache — same URL baar baar check na karo (5 min cache)
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000;

// Tab update hone par check karo
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete') return;
  if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) return;

  const url = tab.url;

  // Cache check
  const cached = cache.get(url);
  if (cached && Date.now() - cached.time < CACHE_TTL) {
    updateIcon(tabId, cached.result);
    return;
  }

  // Auto-scan setting check
  const { autoScan } = await chrome.storage.local.get('autoScan');
  if (!autoScan) return;

  // Token check
  const { token } = await chrome.storage.local.get('token');

  try {
    let result;

    if (token) {
      // Node.js API use karo (authenticated)
      const response = await fetch(`${NODE_API}/api/detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ url })
      });
      result = await response.json();
    } else {
      // Flask API directly use karo
      const response = await fetch(`${FLASK_API}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      result = await response.json();
      result.isSafe = result.is_safe;
      result.riskLevel = result.risk_level;
      result.phishingProbability = result.phishing_probability;
    }

    // Cache mein save karo
    cache.set(url, { result, time: Date.now() });

    // Icon update karo
    updateIcon(tabId, result);

    // High risk ho toh warning inject karo
    if (!result.isSafe && result.riskLevel === 'High') {
      chrome.tabs.sendMessage(tabId, {
        type: 'SHOW_WARNING',
        data: result
      }).catch(() => {});
    }

  } catch (err) {
    console.log('Background scan error:', err.message);
  }
});

// Icon color update karo result ke basis par
function updateIcon(tabId, result) {
  if (!result) return;

  const title = result.isSafe
    ? `✅ Safe — ${result.confidence?.toFixed(1) || ''}% confidence`
    : `🚨 Phishing — ${result.phishingProbability?.toFixed(1) || ''}% risk`;

  chrome.action.setTitle({ tabId, title });
}

// Popup se message receive karo
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'MANUAL_SCAN') {
    scanURL(msg.url, msg.token).then(sendResponse);
    return true; // async response ke liye
  }
  if (msg.type === 'GET_CACHED') {
    const cached = cache.get(msg.url);
    sendResponse(cached ? cached.result : null);
  }
});

async function scanURL(url, token) {
  try {
    if (token) {
      const response = await fetch(`${NODE_API}/api/detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ url })
      });
      return await response.json();
    } else {
      const response = await fetch(`${FLASK_API}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await response.json();
      data.isSafe = data.is_safe;
      data.riskLevel = data.risk_level;
      data.phishingProbability = data.phishing_probability;
      return data;
    }
  } catch (err) {
    return { error: err.message };
  }
}
