import { useState } from 'react';
import axios from 'axios';

const getRiskBadgeClass = level => {
  if (level === 'High') return 'badge-danger';
  if (level === 'Medium') return 'badge-warn';
  return 'badge-safe';
};

const ResultMetric = ({ label, value, color }) => (
  <div className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
    <div style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: 28, color, letterSpacing: '-1px' }}>{value}</div>
    <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{label}</div>
  </div>
);

const formatFeatureName = key => key
  .replace(/_/g, ' ')
  .replace(/([A-Z])/g, ' $1')
  .replace(/^./, s => s.toUpperCase());

export default function Detect() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleScan = async e => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await axios.post('/api/detect', { url: url.trim() });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Detection failed. Please make sure the Flask ML API is running.');
    } finally {
      setLoading(false);
    }
  };

  const isPhishing = result && !result.isSafe;

  return (
    <div>
      {isPhishing && (
        <div className="warning-banner">
          <div>
            <strong>⚠️ PHISHING WARNING — SafeURL Detection</strong>
            <p>
              This URL has been flagged as potentially dangerous. Risk: <b>{result.riskLevel || 'High'}</b> | Confidence: <b>{result.phishingProbability}%</b> phishing probability
            </p>
          </div>
        </div>
      )}

      <main className="page-shell">
        <div style={{ maxWidth: 880, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 42 }} className="fade-up">
            <h1 className="section-title">URL <span className="text-gradient">Scanner</span></h1>
            <p className="section-subtitle">Paste a suspicious URL below and receive a real-time phishing risk analysis.</p>
          </div>

          <div className="card" style={{ marginBottom: 32 }}>
            <form onSubmit={handleScan}>
              <label>Enter URL to Scan</label>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <input
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  placeholder="https://example.com or paste any suspicious URL..."
                  style={{ flex: '1 1 420px', fontSize: 15 }}
                />
                <button className="btn btn-primary" type="submit" disabled={loading} style={{ minWidth: 138, padding: '14px 26px' }}>
                  {loading ? <span style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid #03100d', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> : '🔍 Scan'}
                </button>
              </div>
            </form>
            {error && <p className="error-msg" style={{ marginTop: 12 }}>⚠️ {error}</p>}
          </div>

          {result && (
            <div className="fade-up">
              <div className="card" style={{
                borderColor: result.isSafe ? 'rgba(0,200,150,0.42)' : 'rgba(255,59,101,0.42)',
                background: result.isSafe ? 'rgba(0,200,150,0.045)' : 'rgba(255,59,101,0.05)',
                textAlign: 'center', marginBottom: 20, padding: '42px 28px'
              }}>
                <div style={{ fontSize: 62, marginBottom: 14 }}>{result.isSafe ? '✅' : '🚨'}</div>
                <h2 style={{ fontSize: 42, fontWeight: 800, color: result.isSafe ? 'var(--green)' : 'var(--red)', marginBottom: 8 }}>
                  {result.result || result.prediction}
                </h2>
                <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 18, wordBreak: 'break-all' }}>{result.url}</p>
                <span className={getRiskBadgeClass(result.riskLevel)}>{result.riskLevel || 'Safe'} Risk</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 20 }}>
                <ResultMetric label="Confidence" value={`${result.confidence}%`} color="var(--text)" />
                <ResultMetric label="Phishing Probability" value={`${result.phishingProbability}%`} color={result.phishingProbability > 50 ? 'var(--red)' : 'var(--green)'} />
                <ResultMetric label="Legitimate Probability" value={`${result.legitimateProbability}%`} color={result.legitimateProbability > 50 ? 'var(--green)' : 'var(--red)'} />
              </div>

              <div className="card">
                <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 18 }}>🔎 URL Analysis Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
                  {Object.entries(result.keyFeatures || {}).map(([key, val]) => (
                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '11px 14px', borderRadius: 10, background: 'rgba(5,14,22,0.72)', border: '1px solid var(--border)' }}>
                      <span>{val ? '🔴' : '🟢'}</span>
                      <span style={{ fontSize: 13, color: 'var(--text2)' }}>{formatFeatureName(key)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
