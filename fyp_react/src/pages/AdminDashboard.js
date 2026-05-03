import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminDashboard() {
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, feedbackRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/users'),
        axios.get('/api/admin/feedback')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
      setFeedbacks(feedbackRes.data.feedbacks || []);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const toggleBlock = async id => {
    await axios.put(`/api/admin/users/${id}/block`);
    fetchAll();
  };

  const deleteUser = async id => {
    if (!window.confirm('Delete this user?')) return;
    await axios.delete(`/api/admin/users/${id}`);
    fetchAll();
  };

  const tabs = [
    { id: 'stats', label: '📊 Dashboard' },
    { id: 'users', label: '👥 Users' },
    { id: 'feedback', label: '💬 Feedback' }
  ];

  return (
    <main className="page-shell">
      <div className="page-container">
        <h1 style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-1.5px', marginBottom: 28 }}>
          Admin <span className="text-gradient">Panel</span>
        </h1>

        <div style={{ display: 'flex', gap: 8, marginBottom: 32, borderBottom: '1px solid var(--border)', paddingBottom: 16, flexWrap: 'wrap' }}>
          {tabs.map(item => (
            <button key={item.id} onClick={() => setTab(item.id)} className={tab === item.id ? 'btn btn-primary' : 'btn btn-outline'} style={{ padding: '9px 20px', fontSize: 14 }}>{item.label}</button>
          ))}
        </div>

        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }}>Loading admin data...</div>
        ) : (
          <>
            {tab === 'stats' && stats && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, marginBottom: 32 }}>
                  {[
                    { label: 'Total Users', value: stats.totalUsers, color: 'var(--text)' },
                    { label: 'Total Scans', value: stats.totalScans, color: 'var(--green)' },
                    { label: 'Phishing Found', value: stats.phishingFound, color: 'var(--red)' },
                    { label: 'Detection Rate', value: `${stats.detectionRate}%`, color: 'var(--yellow)' },
                    { label: 'Blocked Users', value: stats.blockedUsers, color: 'var(--red)' },
                    { label: 'Unread Feedback', value: stats.unreadFeedback, color: 'var(--yellow)' }
                  ].map((item, index) => (
                    <div key={index} className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
                      <div style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: 30, color: item.color }}>{item.value}</div>
                      <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'users' && (
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 220px 80px 160px', gap: 16, fontSize: 12, color: 'var(--text3)', fontWeight: 800, textTransform: 'uppercase' }}>
                  <span>User</span><span>Email</span><span>Scans</span><span>Actions</span>
                </div>
                {users.map(user => (
                  <div key={user._id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 220px 80px 160px', gap: 16, alignItems: 'center' }}>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: 14 }}>{user.name}</p>
                      <p style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date(user.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</span>
                    <span style={{ fontSize: 13, color: 'var(--green)' }}>{user.totalScans}</span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => toggleBlock(user._id)} className="btn btn-outline" style={{ padding: '7px 12px', fontSize: 12 }}>{user.isBlocked ? 'Unblock' : 'Block'}</button>
                      <button onClick={() => deleteUser(user._id)} className="btn btn-danger" style={{ padding: '7px 12px', fontSize: 12 }}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'feedback' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {feedbacks.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }}>No feedback has been submitted yet.</div>
                ) : feedbacks.map(item => (
                  <div key={item._id} className="card" style={{ borderColor: item.isRead ? 'var(--border)' : 'rgba(0,200,150,0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 12 }}>
                      <div>
                        <span style={{ fontWeight: 800, marginRight: 12 }}>{item.name}</span>
                        <span style={{ fontSize: 13, color: 'var(--text2)' }}>{item.email}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {!item.isRead && <span className="badge-safe">New</span>}
                        <span style={{ fontSize: 12, color: 'var(--text3)' }}>{new Date(item.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7 }}>{item.message}</p>
                    {!item.isRead && (
                      <button onClick={async () => { await axios.put(`/api/admin/feedback/${item._id}/read`); fetchAll(); }} className="btn btn-outline" style={{ marginTop: 14, padding: '8px 16px', fontSize: 13 }}>
                        Mark as Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
