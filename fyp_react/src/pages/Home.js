import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const stats = [
  { icon: '🎯', value: '91.97%', label: 'Model Accuracy' },
  { icon: '🛡️', value: '1.87M+', label: 'URLs Trained On' },
  { icon: '🧠', value: '2', label: 'ML Algorithms' },
  { icon: '🔎', value: '77', label: 'URL-Based Features' }
];

const features = [
  { icon: '🔍', title: 'Instant URL Scanning', desc: 'Paste any URL and receive a clear safety result within seconds.' },
  { icon: '🤖', title: 'Hybrid ML Engine', desc: 'Combines Random Forest and XGBoost through soft-voting prediction.' },
  { icon: '📊', title: 'Detailed Risk Scores', desc: 'View phishing probability, confidence level, and key URL indicators.' },
  { icon: '🧾', title: 'Scan History', desc: 'Keep a record of previous scans for review and reporting.' },
  { icon: '📰', title: 'Cybersecurity Insights', desc: 'Read practical awareness content about phishing and secure browsing.' },
  { icon: '🔌', title: 'Browser Extension Ready', desc: 'Designed to support real-time URL checks through a Chrome extension.' }
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      <section style={{ minHeight: 'calc(100vh - 68px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '90px 24px 70px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 35%, rgba(0,200,150,0.1), transparent 38%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', maxWidth: 980, animation: 'fadeUp 0.45s ease forwards' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: 'rgba(0,200,150,0.08)', border: '1px solid var(--border2)', borderRadius: 999, padding: '8px 20px', color: 'var(--green)', fontWeight: 700, marginBottom: 28 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }} />
            Hybrid ML Model — 91.97% Accuracy
          </div>

          <h1 className="hero-title" style={{ marginBottom: 24 }}>
            AI-Powered Phishing<br />
            <span className="text-gradient">URL Detection</span>
          </h1>

          <p style={{ fontSize: 20, color: 'var(--text2)', lineHeight: 1.7, maxWidth: 720, margin: '0 auto 44px' }}>
            Scan suspicious links in real time using a hybrid machine learning model trained on large-scale URL data.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={user ? '/detect' : '/register'}>
              <button className="btn btn-primary" style={{ fontSize: 16, padding: '15px 38px' }}>{user ? 'Scan a URL →' : 'Get Started →'}</button>
            </Link>
            <Link to="/blogs">
              <button className="btn btn-outline" style={{ fontSize: 16, padding: '15px 38px' }}>Learn More</button>
            </Link>
          </div>
        </div>
      </section>

      <section style={{ padding: '48px 24px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'rgba(10,21,32,0.72)' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
          {stats.map((item, index) => (
            <div key={index} className="card" style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '22px 24px' }}>
              <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'rgba(0,200,150,0.12)', border: '1px solid var(--border2)', display: 'grid', placeItems: 'center', fontSize: 24 }}>{item.icon}</div>
              <div>
                <div style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: 30, color: 'var(--green)', letterSpacing: '-1px' }}>{item.value}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>{item.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="page-shell">
        <div className="page-container">
          <h2 className="section-title">Complete Phishing Protection</h2>
          <p className="section-subtitle">SafeURL provides URL scanning, risk analysis, awareness content, and extension-ready detection for FYP-2 demonstration.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, marginTop: 54 }}>
            {features.map((feature, index) => (
              <div key={index} className="card" style={{ transition: 'all 0.25s ease' }}>
                <div style={{ fontSize: 34, marginBottom: 18 }}>{feature.icon}</div>
                <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 10 }}>{feature.title}</h3>
                <p style={{ color: 'var(--text2)', lineHeight: 1.65, fontSize: 14 }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer style={{ padding: '34px 24px', textAlign: 'center', borderTop: '1px solid var(--border)', color: 'var(--text3)', fontSize: 13 }}>
        SafeURL — Hybrid ML Phishing URL Detection | FYP-2
      </footer>
    </div>
  );
}
