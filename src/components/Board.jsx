import { memo } from 'react';
import Cell from './Cell';

/**
 * Board — renders the 3×3 grid and the animated winning line overlay.
 *
 * Props:
 *  - board:        string[9]
 *  - winInfo:      { winner, line, lineIndex } | null
 *  - draw:         boolean
 *  - onCellClick:  (index: number) => void
 *  - winLineClass: string | null   – CSS class for the strike-through line
 */
function Board({ board, winInfo, draw, onCellClick, winLineClass }) {
  const gameOver = !!winInfo || draw;

  return (
    <div className="board-wrapper">
      <div className="board" id="board">
        {board.map((value, index) => (
          <Cell
            key={index}
            index={index}
            value={value}
            isWin={winInfo?.line?.includes(index) ?? false}
            disabled={gameOver || value !== ''}
            onClick={onCellClick}
          />
        ))}
      </div>
      {/* Animated winning line */}
      {winLineClass && <div className={`win-line ${winLineClass}`} />}
    </div>
  );
}

export default memo(Board);
