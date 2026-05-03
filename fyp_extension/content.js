// Content Script — Phishing warning inject karta hai page par

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'SHOW_WARNING') {
    showPhishingWarning(msg.data);
  }
});

function showPhishingWarning(result) {
  // Already warning hai toh duplicate mat banao
  if (document.getElementById('safeurl-warning')) return;

  const overlay = document.createElement('div');
  overlay.id = 'safeurl-warning';
  overlay.style.cssText = `
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 2147483647;
    background: linear-gradient(135deg, #1a0008, #2d0010);
    border-bottom: 3px solid #FF3B5C;
    padding: 16px 24px;
    font-family: 'Segoe UI', sans-serif;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    box-shadow: 0 4px 24px rgba(255,59,92,0.4);
    animation: slideDown 0.3s ease forwards;
  `;

  overlay.innerHTML = `
    <style>
      @keyframes slideDown {
        from { transform: translateY(-100%); opacity: 0; }
        to   { transform: translateY(0); opacity: 1; }
      }
    </style>

    <div style="display:flex; align-items:center; gap:14px; flex:1">
      <div style="font-size:28px; flex-shrink:0">🚨</div>
      <div>
        <div style="font-size:15px; font-weight:700; color:#FF6B85; margin-bottom:3px;">
          ⚠️ PHISHING WARNING — SafeURL Detection
        </div>
        <div style="font-size:12px; color:rgba(255,107,133,0.7);">
          This URL has been flagged as potentially dangerous.
          Risk: <strong style="color:#FF3B5C">${result.riskLevel}</strong> |
          Confidence: <strong style="color:#FF3B5C">${result.phishingProbability?.toFixed(1) || '?'}%</strong> phishing probability
        </div>
      </div>
    </div>

    <div style="display:flex; align-items:center; gap:10px; flex-shrink:0">
      <button id="safeurl-back" style="
        background: #FF3B5C; color: white;
        border: none; padding: 8px 18px; border-radius: 6px;
        font-size: 13px; font-weight: 600; cursor: pointer;
      ">← Go Back</button>
      <button id="safeurl-dismiss" style="
        background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.6);
        border: 1px solid rgba(255,255,255,0.15);
        padding: 8px 18px; border-radius: 6px;
        font-size: 13px; cursor: pointer;
      ">Ignore Risk</button>
    </div>
  `;

  document.body.insertBefore(overlay, document.body.firstChild);

  // Go Back button
  document.getElementById('safeurl-back').onclick = () => {
    window.history.back();
  };

  // Dismiss button
  document.getElementById('safeurl-dismiss').onclick = () => {
    overlay.style.animation = 'none';
    overlay.style.opacity = '0';
    overlay.style.transform = 'translateY(-100%)';
    overlay.style.transition = 'all 0.3s ease';
    setTimeout(() => overlay.remove(), 300);
  };
}
