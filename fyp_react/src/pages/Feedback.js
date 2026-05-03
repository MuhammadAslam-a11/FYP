import { useState } from 'react';
import axios from 'axios';

export default function Feedback() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await axios.post('/api/feedback', form);
      setSuccess('Thank you. Your message has been received.');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 560 }} className="fade-up">
        <div style={{ textAlign: 'center', marginBottom: 38 }}>
          <h1 className="section-title">Contact <span className="text-gradient">Us</span></h1>
          <p className="section-subtitle">Have a question or need assistance? We are here to help.</p>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 20 }}>
              <label>Name</label>
              <input placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label>Email</label>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label>Message</label>
              <textarea placeholder="Write your message here..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required style={{ minHeight: 130, resize: 'vertical' }} />
            </div>
            {error && <p className="error-msg" style={{ marginBottom: 16 }}>⚠️ {error}</p>}
            {success && <p className="success-msg" style={{ marginBottom: 16 }}>✅ {success}</p>}
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', fontSize: 15, padding: 14 }}>
              {loading ? 'Sending...' : 'Send Message →'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
