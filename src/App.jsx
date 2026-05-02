import { useState, useCallback, useEffect, useRef } from 'react';
import Cell from './components/Cell';
import Board from './components/Board';
import Scoreboard from './components/Scoreboard';
import './App.css';

// ── Constants ────────────────────────────────────────────────────────────────
const WINNING_CONDITIONS = [
  [0, 1, 2], // row 0
  [3, 4, 5], // row 1
  [6, 7, 8], // row 2
  [0, 3, 6], // col 0
  [1, 4, 7], // col 1
  [2, 5, 8], // col 2
  [0, 4, 8], // diagonal main
  [2, 4, 6], // diagonal anti
];

/**
 * Map a winning-condition index (0–7) to the CSS class
 * used by the animated strike-through line.
 */
const WIN_LINE_CLASS_MAP = {
  0: 'win-line--row-0',
  1: 'win-line--row-1',
  2: 'win-line--row-2',
  3: 'win-line--col-0',
  4: 'win-line--col-1',
  5: 'win-line--col-2',
  6: 'win-line--diag-main',
  7: 'win-line--diag-anti',
};

// ── Helpers ──────────────────────────────────────────────────────────────────
function checkWinner(board) {
  for (let i = 0; i < WINNING_CONDITIONS.length; i++) {
    const [a, b, c] = WINNING_CONDITIONS[i];
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return { winner: board[a], line: WINNING_CONDITIONS[i], lineIndex: i };
    }
  }
  return null;
}

function isDraw(board) {
  return board.every((cell) => cell !== '');
}

// ── App Component ────────────────────────────────────────────────────────────
export default function App() {
  const [board, setBoard] = useState(Array(9).fill(''));
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [winInfo, setWinInfo] = useState(null);       // { winner, line, lineIndex }
  const [draw, setDraw] = useState(false);
  const [scores, setScores] = useState({ X: 0, O: 0, Draws: 0 });
  const [vsComputer, setVsComputer] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const computerTimerRef = useRef(null);

  // ── Theme ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    document.body.classList.toggle('light', !darkMode);
    return () => document.body.classList.remove('light');
  }, [darkMode]);

  // ── Computer move ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (vsComputer && currentPlayer === 'O' && !winInfo && !draw) {
      computerTimerRef.current = setTimeout(() => {
        setBoard((prev) => {
          const empty = prev.reduce((acc, v, i) => (v === '' ? [...acc, i] : acc), []);
          if (empty.length === 0) return prev;
          const pick = empty[Math.floor(Math.random() * empty.length)];
          const next = [...prev];
          next[pick] = 'O';

          // Check result after computer move
          const result = checkWinner(next);
          if (result) {
            setWinInfo(result);
            setScores((s) => ({ ...s, O: s.O + 1 }));
          } else if (isDraw(next)) {
            setDraw(true);
            setScores((s) => ({ ...s, Draws: s.Draws + 1 }));
          } else {
            setCurrentPlayer('X');
          }
          return next;
        });
      }, 450);
    }
    return () => clearTimeout(computerTimerRef.current);
  }, [vsComputer, currentPlayer, winInfo, draw]);

  // ── Cell click ─────────────────────────────────────────────────────────────
  const handleCellClick = useCallback(
    (index) => {
      if (board[index] !== '' || winInfo || draw) return;
      if (vsComputer && currentPlayer === 'O') return; // computer's turn

      const next = [...board];
      next[index] = currentPlayer;
      setBoard(next);

      const result = checkWinner(next);
      if (result) {
        setWinInfo(result);
        setScores((s) => ({ ...s, [currentPlayer]: s[currentPlayer] + 1 }));
      } else if (isDraw(next)) {
        setDraw(true);
        setScores((s) => ({ ...s, Draws: s.Draws + 1 }));
      } else {
        setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
      }
    },
    [board, currentPlayer, winInfo, draw, vsComputer]
  );

  // ── Reset ──────────────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    clearTimeout(computerTimerRef.current);
    setBoard(Array(9).fill(''));
    setCurrentPlayer('X');
    setWinInfo(null);
    setDraw(false);
  }, []);

  // ── Toggle AI ──────────────────────────────────────────────────────────────
  const handleToggleAI = useCallback(() => {
    setVsComputer((v) => !v);
    handleReset();
  }, [handleReset]);

  // ── Status text ────────────────────────────────────────────────────────────
  let statusText = '';
  let statusClass = 'status';
  if (winInfo) {
    statusText = `Player ${winInfo.winner} Wins 🎉`;
    statusClass += ' status--win';
  } else if (draw) {
    statusText = "It's a Draw!";
    statusClass += ' status--draw';
  } else {
    statusText = `Player ${currentPlayer}'s turn`;
    statusClass += currentPlayer === 'X' ? ' status--x' : ' status--o';
  }

  // ── Winning line CSS class ─────────────────────────────────────────────────
  const winLineClass = winInfo ? WIN_LINE_CLASS_MAP[winInfo.lineIndex] : null;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="app-container">
      <h1 className="app-title">Tic Tac Toe</h1>

      <Scoreboard scores={scores} />

      {/* Controls Row */}
      <div className="controls-row">
        <label className="toggle" id="ai-toggle">
          <input type="checkbox" checked={vsComputer} onChange={handleToggleAI} />
          <span className="toggle__track" />
          <span className="toggle__label">Play vs Computer</span>
        </label>
        <button
          className="theme-btn"
          onClick={() => setDarkMode((d) => !d)}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          id="theme-toggle"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      <div className={statusClass} id="status-display">{statusText}</div>

      <Board
        board={board}
        winInfo={winInfo}
        draw={draw}
        onCellClick={handleCellClick}
        winLineClass={winLineClass}
      />

      <button className="reset-btn" onClick={handleReset} id="reset-button">
        Restart Game
      </button>
    </div>
  );
}
