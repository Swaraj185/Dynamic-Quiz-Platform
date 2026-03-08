import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const TOPICS = ['DSA', 'DBMS', 'Operating Systems', 'Computer Networks', 'Backend', 'React'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export default function TopicSelect() {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const navigate = useNavigate();

  const handleStart = () => {
    if (!topic) return;
    navigate('/test', { state: { topic, difficulty } });
  };

  return (
    <div className="page topic-page">
      <h1>Start an Assessment</h1>
      <p className="muted">Choose a topic and difficulty. We'll generate 10 random MCQs using AI.</p>
      <div className="topic-form">
        <div className="field">
          <label>Topic</label>
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="">Select topic</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Difficulty</label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={handleStart}
          disabled={!topic}
        >
          Start Test
        </button>
      </div>
    </div>
  );
}
