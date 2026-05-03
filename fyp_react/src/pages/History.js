import { useEffect, useState } from 'react';
import axios from 'axios';

export default function History() {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchStats();
    fetchHistory(page);
  }, [page]);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('/api/history/stats');
      setStats(data);
    } catch {}
  };

  const fetchHistory = async currentPage => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/history?page=${currentPage}&limit=10`);
      setHistory(data.history || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async id => {
    if (!window.confirm('Delete this scan record?')) return;
    await axios.delete(`/api/history/${id}`);
    fetchHistory(page);
    fetchStats();
  };

  return (
    <main className="page-shell">
      <div className="page-container">
        <h1 style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-1.5px', marginBottom: 8 }}>Scan History</h1>
        <p style={{ color: 'var(--text2)', marginBottom: 36 }}>Review your previous URL scan results and risk levels.</p>

        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 36 }}>
            {[
              { label: 'Total Scans', value: stats.totalScans, color: 'var(--text)' },
              { label: 'Phishing Found', value: stats.phishingFound, color: 'var(--red)' },
              { label: 'Legitimate URLs', value: stats.legitimateFound, color: 'var(--green)' },
              { label: 'Safe Rate', value: `${stats.safePercentage}%`, color: 'var(--green)' }
            ].map((item, index) => (
              <div key={index} className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
                <div style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: 28, color: item.color }}>{item.value}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{item.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 44, color: 'var(--text2)' }}>Loading history...</div>
          ) : history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 64, color: 'var(--text2)' }}>
              <div style={{ fontSize: 42, marginBottom: 12 }}>📭</div>
              <p>No scan history yet. Scan a URL to create your first record.</p>
            </div>
          ) : (
            <>
              <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 130px 120px 100px 60px', gap: 16, fontSize: 12, color: 'var(--text3)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <span>URL</span><span>Result</span><span>Confidence</span><span>Date</span><span></span>
              </div>
              {history.map(item => (
                <div key={item._id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 130px 120px 100px 60px', gap: 16, alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.url}</span>
                  <span className={item.isSafe ? 'badge-safe' : 'badge-danger'}>{item.result}</span>
                  <span style={{ fontSize: 13, color: 'var(--text2)' }}>{item.confidence?.toFixed ? item.confidence.toFixed(1) : item.confidence}%</span>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>{new Date(item.scannedAt).toLocaleDateString()}</span>
                  <button onClick={() => deleteRecord(item._id)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 17 }}>🗑️</button>
                </div>
              ))}
            </>
          )}
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 24 }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNo => (
              <button key={pageNo} onClick={() => setPage(pageNo)} className={pageNo === page ? 'btn btn-primary' : 'btn btn-outline'} style={{ padding: '8px 16px', minWidth: 42 }}>{pageNo}</button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
