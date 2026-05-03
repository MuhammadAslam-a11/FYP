import { useEffect, useState } from 'react';
import axios from 'axios';

const sampleBlogs = [
  {
    _id: '1',
    title: 'How to Protect Yourself from Phishing Attacks',
    category: 'Phishing Awareness',
    createdAt: new Date(),
    content: 'Learn how attackers use fake emails, cloned websites, and deceptive messages — and the steps you can take to stay protected.'
  },
  {
    _id: '2',
    title: 'What Does HTTPS Really Mean?',
    category: 'Cyber Safety',
    createdAt: new Date(),
    content: 'Understand what HTTPS does, what it does not guarantee, and why it should be only one part of your safety check.'
  },
  {
    _id: '3',
    title: 'What Should You Check in a URL?',
    category: 'Tips & Tricks',
    createdAt: new Date(),
    content: 'Before you click, review the domain name, spelling, structure, and other signs that can reveal suspicious links.'
  }
];

export default function Blogs() {
  const [blogs, setBlogs] = useState(sampleBlogs);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axios.get('/api/blogs').then(res => {
      if (res.data.blogs?.length) setBlogs(res.data.blogs);
    }).catch(() => {});
  }, []);

  const catColor = {
    'Phishing Awareness': 'var(--red)',
    'Cyber Safety': 'var(--green)',
    'Tips & Tricks': 'var(--yellow)',
    News: '#7B9FE0'
  };

  if (selected) {
    return (
      <main className="page-shell">
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <button onClick={() => setSelected(null)} className="btn btn-outline" style={{ marginBottom: 32, padding: '9px 20px' }}>← Back to Blogs</button>
          <span style={{ fontSize: 12, color: catColor[selected.category] || 'var(--green)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>{selected.category}</span>
          <h1 style={{ fontSize: 42, fontWeight: 800, letterSpacing: '-1.5px', margin: '12px 0 20px', lineHeight: 1.15 }}>{selected.title}</h1>
          <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 36 }}>{new Date(selected.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <div className="card" style={{ color: 'var(--text2)', lineHeight: 1.85, fontSize: 16 }}>{selected.content}</div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="page-container">
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <h1 className="section-title">Cybersecurity <span className="text-gradient">Insights</span></h1>
          <p className="section-subtitle">Stay informed with practical guidance on phishing threats, safe browsing, and digital security.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 24 }}>
          {blogs.map(blog => (
            <div key={blog._id} className="card" style={{ cursor: 'pointer', transition: 'all 0.25s ease' }} onClick={() => setSelected(blog)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <span style={{ fontSize: 11, color: catColor[blog.category] || 'var(--green)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', background: 'rgba(0,200,150,0.08)', padding: '5px 11px', borderRadius: 999 }}>{blog.category}</span>
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>{new Date(blog.createdAt).toLocaleDateString('en-GB')}</span>
              </div>
              <h3 style={{ fontSize: 23, lineHeight: 1.3, fontWeight: 800, marginBottom: 14 }}>{blog.title}</h3>
              <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7 }}>{blog.content?.substring(0, 150)}...</p>
              <p style={{ color: 'var(--green)', fontSize: 14, marginTop: 18, fontWeight: 800 }}>Read More →</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
