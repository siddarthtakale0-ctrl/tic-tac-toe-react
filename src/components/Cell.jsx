import { memo, useCallback } from 'react';

/**
 * Cell — a single square on the board.
 *
 * Props:
 *  - index:    number (0–8)
 *  - value:    '' | 'X' | 'O'
 *  - isWin:    boolean – part of the winning combination
 *  - disabled: boolean – clicking is blocked
 *  - onClick:  (index: number) => void
 */
function Cell({ index, value, isWin, disabled, onClick }) {
  const handleClick = useCallback(() => {
    if (!disabled) onClick(index);
  }, [disabled, onClick, index]);

  let className = 'cell';
  if (value) className += ' cell--filled';
  if (isWin) className += ' cell--win';
  if (disabled) className += ' cell--disabled';

  return (
    <div
      className={className}
      data-index={index}
      onClick={handleClick}
      id={`cell-${index}`}
    >
      {value && (
        <span className={`cell__symbol cell__symbol--${value.toLowerCase()}`}>
          {value}
        </span>
      )}
    </div>
  );
}

export default memo(Cell);
