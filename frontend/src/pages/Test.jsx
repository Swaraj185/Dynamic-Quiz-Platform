import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../api';
import Timer from '../components/Timer';

const TOTAL_SECONDS = 15 * 60; // 15 min

export default function Test() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!state?.topic) {
      navigate('/');
      return;
    }
    api('/api/test/start', {
      method: 'POST',
      body: JSON.stringify({ topic: state.topic, difficulty: state.difficulty || 'Medium' }),
    })
      .then((data) => {
        setSession(data);
        setAnswers(new Array(data.questions?.length || 0).fill(null));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [state?.topic, state?.difficulty, navigate]);

  const setAnswer = (index, value) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleSubmit = () => {
    const filled = answers.filter((a) => a != null);
    if (filled.length !== session.questions.length) {
      if (!window.confirm('Some questions are unanswered. Submit anyway?')) return;
    }
    setSubmitting(true);
    api('/api/test/submit', {
      method: 'POST',
      body: JSON.stringify({ sessionId: session.sessionId, userAnswers: answers }),
    })
      .then((data) => navigate('/result', { state: { sessionId: data.sessionId } }))
      .catch((err) => setError(err.message))
      .finally(() => setSubmitting(false));
  };

  const handleExpire = () => {
    handleSubmit();
  };

  if (loading) return <div className="page"><p>Generating questions...</p></div>;
  if (error) return <div className="page"><div className="alert alert-error">{error}</div></div>;
  if (!session?.questions?.length) return null;

  const q = session.questions[currentIndex];
  const total = session.questions.length;

  return (
    <div className="page test-page">
      <div className="test-header">
        <div>
          <span className="test-meta">{session.topic} · {session.difficulty}</span>
          <span className="test-progress">Question {currentIndex + 1} of {total}</span>
        </div>
        <Timer totalSeconds={TOTAL_SECONDS} onExpire={handleExpire} />
      </div>
      <div className="question-card">
        <h2 className="question-text">{q.question}</h2>
        <ul className="options-list">
          {q.options.map((opt, i) => (
            <li key={i}>
              <label className={`option ${answers[currentIndex] === opt ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="option"
                  value={opt}
                  checked={answers[currentIndex] === opt}
                  onChange={() => setAnswer(currentIndex, opt)}
                />
                <span>{opt}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <div className="test-nav">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
        >
          Previous
        </button>
        <div className="dots">
          {session.questions.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`dot ${i === currentIndex ? 'active' : ''} ${answers[i] != null ? 'answered' : ''}`}
              onClick={() => setCurrentIndex(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {currentIndex < total - 1 ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCurrentIndex((i) => i + 1)}
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Test'}
          </button>
        )}
      </div>
    </div>
  );
}
