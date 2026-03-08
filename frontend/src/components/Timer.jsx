import { useState, useEffect } from 'react';

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export default function Timer({ totalSeconds, onExpire }) {
  const [remaining, setRemaining] = useState(totalSeconds);

  useEffect(() => {
    if (remaining <= 0) {
      onExpire?.();
      return;
    }
    const t = setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => clearInterval(t);
  }, [remaining, onExpire]);

  const isLow = remaining <= 60;
  return (
    <div className={`timer ${isLow ? 'timer-low' : ''}`}>
      <span className="timer-label">Time</span>
      <span className="timer-value">{formatTime(remaining)}</span>
    </div>
  );
}
