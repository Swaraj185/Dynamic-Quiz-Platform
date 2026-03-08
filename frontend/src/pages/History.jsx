import { useState, useEffect } from 'react';
import { api } from '../api';
import { Link } from 'react-router-dom';

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/api/test/history')
      .then((data) => setHistory(data.history || []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d) => new Date(d).toLocaleString();

  if (loading) return <div className="page"><p>Loading history...</p></div>;

  return (
    <div className="page history-page">
      <h1>Test History</h1>
      {history.length === 0 ? (
        <p className="muted">No tests yet. <Link to="/">Start one</Link>.</p>
      ) : (
        <ul className="history-list">
          {history.map((s) => (
            <li key={s._id} className="history-item">
              <Link to="/result" state={{ sessionId: s._id }} className="history-link">
                <span className="history-topic">{s.topic}</span>
                <span className="history-meta">{s.difficulty} · {formatDate(s.createdAt)}</span>
                <span className={`history-score ${s.score >= 7 ? 'good' : s.score >= 4 ? 'ok' : 'low'}`}>
                  {s.score ?? '—'}/10
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
