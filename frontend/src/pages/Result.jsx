import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../api';
import { Link } from 'react-router-dom';

export default function Result() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (state?.sessionId) {
      api(`/api/test/session/${state.sessionId}`)
        .then(setSession)
        .catch(() => navigate('/history'))
        .finally(() => setLoading(false));
    } else {
      api('/api/test/history')
        .then((data) => {
          const latest = data.history?.[0];
          if (latest) return api(`/api/test/session/${latest._id}`);
          return null;
        })
        .then((data) => data && setSession(data))
        .catch(() => navigate('/'))
        .finally(() => setLoading(false));
    }
  }, [state?.sessionId, navigate]);

  if (loading) return <div className="page"><p>Loading result...</p></div>;
  if (!session) return <div className="page"><p>No result found.</p><Link to="/">Go home</Link></div>;

  const { score, performanceAnalysis, questions, topic, difficulty } = session;
  const total = questions?.length || 10;
  const analysis = performanceAnalysis || {};

  return (
    <div className="page result-page">
      <h1>Assessment Result</h1>
      <p className="result-meta">{topic} · {difficulty}</p>
      <div className="score-card">
        <span className="score-value">{score ?? 0}</span>
        <span className="score-total">/ {total}</span>
      </div>
      {analysis.overallAssessment && (
        <div className="analysis-section">
          <h2>Performance Analysis</h2>
          <p className="overall-assessment">{analysis.overallAssessment}</p>
          {analysis.weakAreas?.length > 0 && (
            <div className="analysis-block">
              <h3>Weak areas</h3>
              <ul>{analysis.weakAreas.map((a, i) => <li key={i}>{a}</li>)}</ul>
            </div>
          )}
          {analysis.improvementSuggestions?.length > 0 && (
            <div className="analysis-block">
              <h3>Suggestions</h3>
              <ul>{analysis.improvementSuggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}
          {analysis.recommendedTopics?.length > 0 && (
            <div className="analysis-block">
              <h3>Recommended topics</h3>
              <ul>{analysis.recommendedTopics.map((t, i) => <li key={i}>{t}</li>)}</ul>
            </div>
          )}
        </div>
      )}
      {questions?.length > 0 && (
        <div className="review-section">
          <h2>Review</h2>
          {questions.map((q, i) => (
            <div key={i} className="review-item">
              <p className="review-q">{q.question}</p>
              <p className={`review-answer ${q.userAnswer === q.correctAnswer ? 'correct' : 'wrong'}`}>
                Your answer: {q.userAnswer ?? '—'}
              </p>
              {q.userAnswer !== q.correctAnswer && (
                <p className="review-correct">Correct: {q.correctAnswer}</p>
              )}
              <p className="review-explanation">{q.explanation}</p>
            </div>
          ))}
        </div>
      )}
      <div className="result-actions">
        <Link to="/" className="btn btn-primary">Take another test</Link>
        <Link to="/history" className="btn btn-ghost">View history</Link>
      </div>
    </div>
  );
}
