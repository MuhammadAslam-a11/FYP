// Popup JS — SafeURL Extension

const NODE_API  = 'http://localhost:4000';
const FLASK_API = 'http://localhost:5000';

// DOM elements
const currentUrlEl    = document.getElementById('current-url');
const scanBtn         = document.getElementById('scan-btn');
const resultArea      = document.getElementById('result-area');
const customUrlInput  = document.getElementById('custom-url');
const customScanBtn   = document.getElementById('custom-scan-btn');
const autoScanToggle  = document.getElementById('auto-scan-toggle');
const authStatus      = document.getElementById('auth-status');
const loginEmail      = document.getElementById('login-email');
const loginPassword   = document.getElementById('login-password');
const loginBtn        = document.getElementById('login-btn');
const logoutBtn       = document.getElementById('logout-btn');
const loggedInInfo    = document.getElementById('logged-in-info');
const authForm        = document.getElementById('auth-form');
const userNameDisplay = document.getElementById('user-name-display');

let currentTab = null;
let userToken  = null;

// ============================================================
// Init
// ============================================================
async function init() {
  // Current tab URL get karo
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tab;

  if (tab?.url) {
    const shortUrl = tab.url.length > 50 ? tab.url.substring(0, 47) + '...' : tab.url;
    currentUrlEl.textContent = shortUrl;
    currentUrlEl.title = tab.url;
  }

  // Storage se token aur settings load karo
  const storage = await chrome.storage.local.get(['token', 'userName', 'autoScan']);
  userToken = storage.token || null;
  autoScanToggle.checked = storage.autoScan || false;

  // Auth UI update karo
  updateAuthUI(storage.userName);

  // Cached result check karo
  if (tab?.url) {
    chrome.runtime.sendMessage({ type: 'GET_CACHED', url: tab.url }, (result) => {
      if (result) showResult(result);
    });
  }
}

// ============================================================
// Scan Functions
// ============================================================
async function scanURL(url) {
  showScanning();

  try {
    let result;

    if (userToken) {
      // Node.js API — authenticated
      const res = await fetch(`${NODE_API}/api/detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify({ url })
      });
      if (!res.ok) throw new Error('Server error');
      result = await res.json();

    } else {
      // Flask API — direct
      const res = await fetch(`${FLASK_API}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      if (!res.ok) throw new Error('Flask API error');
      const data = await res.json();
      result = {
        ...data,
        isSafe: data.is_safe,
        riskLevel: data.risk_level,
        phishingProbability: data.phishing_probability,
        legitimateProbability: data.legitimate_probability,
        keyFeatures: data.key_features
      };
    }

    showResult(result);

  } catch (err) {
    showError(err.message);
  }
}

// ============================================================
// UI Functions
// ============================================================
function showScanning() {
  resultArea.innerHTML = `
    <div class="scanning-text">
      <span class="spinner"></span>
      Scanning URL...
    </div>
  `;
  scanBtn.disabled = true;
}

function showResult(result) {
  scanBtn.disabled = false;

  if (result.error) {
    showError(result.error);
    return;
  }

  const isSafe   = result.isSafe;
  const phishPct = (result.phishingProbability || 0).toFixed(1);
  const legitPct = (result.legitimateProbability || 100 - result.phishingProbability || 0).toFixed(1);
  const conf     = (result.confidence || 0).toFixed(1);

  const features = result.keyFeatures || {};
  const featureLabels = {
    hasHttps: 'HTTPS',
    hasIpAddress: 'IP in URL',
    brandHijack: 'Brand Hijack',
    suspiciousExtension: 'Susp. Ext.',
    multipleSubdomains: 'Multi Sub',
  };

  resultArea.innerHTML = `
    <div class="result-card ${isSafe ? 'safe' : 'phishing'}">
      <div class="result-icon">${isSafe ? '✅' : '🚨'}</div>
      <div class="result-label ${isSafe ? 'safe' : 'phishing'}">${result.result || (isSafe ? 'Legitimate' : 'Phishing')}</div>
      <div class="result-confidence">
        ${result.riskLevel || ''} Risk • ${conf}% confidence
      </div>

      <div class="result-bars">
        <div class="bar-row">
          <div class="bar-label">Safe</div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${legitPct}%; background:var(--green)"></div>
          </div>
          <div class="bar-value">${legitPct}%</div>
        </div>
        <div class="bar-row">
          <div class="bar-label">Phishing</div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${phishPct}%; background:var(--red)"></div>
          </div>
          <div class="bar-value">${phishPct}%</div>
        </div>
      </div>

      <div class="result-features">
        ${Object.entries(features).map(([key, val]) => `
          <div class="feature-pill">
            <span>${val ? '🔴' : '🟢'}</span>
            <span>${featureLabels[key] || key}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function showError(msg) {
  scanBtn.disabled = false;
  resultArea.innerHTML = `
    <div class="error-msg">
      ⚠️ ${msg || 'Error. Flask/Node API chal rahi hai?'}
    </div>
  `;
}

function updateAuthUI(userName) {
  if (userToken && userName) {
    authStatus.textContent = `👤 ${userName}`;
    authForm.style.display = 'none';
    loggedInInfo.style.display = 'block';
    userNameDisplay.textContent = `Logged in: ${userName}`;
  } else {
    authStatus.textContent = 'Not logged in';
    authForm.style.display = 'block';
    loggedInInfo.style.display = 'none';
  }
}

// ============================================================
// Event Listeners
// ============================================================

// Current tab scan
scanBtn.addEventListener('click', () => {
  if (currentTab?.url) scanURL(currentTab.url);
});

// Custom URL scan
customScanBtn.addEventListener('click', () => {
  const url = customUrlInput.value.trim();
  if (!url) return;
  const fullUrl = url.startsWith('http') ? url : 'http://' + url;
  scanURL(fullUrl);
});

customUrlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') customScanBtn.click();
});

// Auto scan toggle
autoScanToggle.addEventListener('change', () => {
  chrome.storage.local.set({ autoScan: autoScanToggle.checked });
});

// Login
loginBtn.addEventListener('click', async () => {
  const email    = loginEmail.value.trim();
  const password = loginPassword.value;
  if (!email || !password) return;

  loginBtn.textContent = 'Logging in...';
  loginBtn.disabled = true;

  try {
    const res = await fetch(`${NODE_API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (data.token) {
      userToken = data.token;
      await chrome.storage.local.set({
        token: data.token,
        userName: data.user?.name
      });
      updateAuthUI(data.user?.name);
      loginEmail.value = '';
      loginPassword.value = '';
    } else {
      showError(data.error || 'Login failed');
    }
  } catch (err) {
    showError('Server se connect nahi ho saka');
  } finally {
    loginBtn.textContent = 'Login';
    loginBtn.disabled = false;
  }
});

// Logout
logoutBtn.addEventListener('click', async () => {
  userToken = null;
  await chrome.storage.local.remove(['token', 'userName']);
  updateAuthUI(null);
});

// ============================================================
// Start
// ============================================================
init();
