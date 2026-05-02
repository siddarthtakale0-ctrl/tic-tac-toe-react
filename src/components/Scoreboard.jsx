import { memo, useEffect, useRef } from 'react';

/**
 * Scoreboard — shows running totals for X, O and Draws.
 *
 * Props:
 *  - scores: { X: number, O: number, Draws: number }
 */
function Scoreboard({ scores }) {
  return (
    <div className="scoreboard" id="scoreboard">
      <ScoreCard label="Player X" value={scores.X} variant="x" />
      <ScoreCard label="Draws"    value={scores.Draws} variant="draw" />
      <ScoreCard label="Player O" value={scores.O} variant="o" />
    </div>
  );
}

/**
 * ScoreCard — individual score tile with a bump animation on value change.
 */
function ScoreCard({ label, value, variant }) {
  const valueRef = useRef(null);
  const prevValue = useRef(value);

  useEffect(() => {
    if (value !== prevValue.current) {
      prevValue.current = value;
      const el = valueRef.current;
      if (el) {
        el.classList.add('score-card__value--bump');
        const timer = setTimeout(() => el.classList.remove('score-card__value--bump'), 300);
        return () => clearTimeout(timer);
      }
    }
  }, [value]);

  return (
    <div className={`score-card score-card--${variant}`}>
      <span className="score-card__label">{label}</span>
      <span className="score-card__value" ref={valueRef}>{value}</span>
    </div>
  );
}

export default memo(Scoreboard);
