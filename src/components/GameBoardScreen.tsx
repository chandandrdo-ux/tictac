import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BotDifficulty,
  CellValue,
  checkWin,
  chooseBotMove,
  GameMode,
  Player,
  RoundOutcome,
} from '../utils/gameLogic';
import {
  playClickSound,
  playDrawSound,
  playMarkSound,
  playWinSound,
} from '../utils/sound';

interface GameBoardScreenProps {
  initialMode: GameMode;
  difficulty: BotDifficulty;
  soundOn: boolean;
  onModeChange: (mode: GameMode) => void;
  onRecordXWin: () => void;
  onBackHome: () => void;
}

const EMPTY_BOARD: CellValue[] = ['', '', '', '', '', '', '', '', ''];

export function GameBoardScreen({
  initialMode,
  difficulty,
  soundOn,
  onModeChange,
  onRecordXWin,
  onBackHome,
}: GameBoardScreenProps) {
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [board, setBoard] = useState<CellValue[]>(EMPTY_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [winningLine, setWinningLine] = useState<[number, number, number] | null>(null);
  const [winner, setWinner] = useState<Player | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [scoreX, setScoreX] = useState(0);
  const [scoreO, setScoreO] = useState(0);
  const [round, setRound] = useState(1);
  const [roundResults, setRoundResults] = useState<(RoundOutcome | undefined)[]>([]);

  const botTimerRef = useRef<number | null>(null);

  const gameOver = winner !== null || isDraw;

  const clearBotTimer = useCallback(() => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearBotTimer();
  }, [clearBotTimer]);

  const applyMove = useCallback(
    (idx: number, player: Player, currentBoard: CellValue[]) => {
      if (currentBoard[idx] !== '') return;

      const nextBoard = [...currentBoard];
      nextBoard[idx] = player;
      setBoard(nextBoard);
      playMarkSound(player, soundOn);

      const winResult = checkWin(nextBoard);
      if (winResult) {
        setWinningLine(winResult.line);
        setWinner(winResult.winner);
        setRoundResults((prev) => {
          const updated = [...prev];
          updated[round - 1] = winResult.winner;
          return updated;
        });
        if (winResult.winner === 'X') {
          setScoreX((s) => s + 1);
          onRecordXWin();
        } else {
          setScoreO((s) => s + 1);
        }
        playWinSound(soundOn);
        return;
      }

      if (!nextBoard.includes('')) {
        setIsDraw(true);
        setRoundResults((prev) => {
          const updated = [...prev];
          updated[round - 1] = 'draw';
          return updated;
        });
        playDrawSound(soundOn);
        return;
      }

      setCurrentPlayer(player === 'X' ? 'O' : 'X');
    },
    [onRecordXWin, round, soundOn],
  );

  // Bot turn automation
  useEffect(() => {
    if (mode !== 'bot' || currentPlayer !== 'O' || gameOver) return;

    botTimerRef.current = window.setTimeout(() => {
      const move = chooseBotMove(board, difficulty);
      if (move !== null) {
        applyMove(move, 'O', board);
      }
    }, 380);

    return () => clearBotTimer();
  }, [applyMove, board, clearBotTimer, currentPlayer, difficulty, gameOver, mode]);

  const resetBoard = useCallback(
    (newSeries: boolean) => {
      clearBotTimer();
      setBoard(EMPTY_BOARD);
      setCurrentPlayer('X');
      setWinningLine(null);
      setWinner(null);
      setIsDraw(false);

      if (newSeries || round >= 3) {
        setScoreX(0);
        setScoreO(0);
        setRound(1);
        setRoundResults([]);
      } else {
        setRound((r) => r + 1);
      }
    },
    [clearBotTimer, round],
  );

  const handleCellClick = (idx: number) => {
    if (gameOver) return;
    if (mode === 'bot' && currentPlayer === 'O') return;
    if (board[idx] !== '') return;
    applyMove(idx, currentPlayer, board);
  };

  const handleToggleMode = () => {
    playClickSound(soundOn);
    const nextMode: GameMode = mode === 'bot' ? '2p' : 'bot';
    setMode(nextMode);
    onModeChange(nextMode);
    resetBoard(true);
  };

  // Determine Turn / Status Banner presentation
  let bannerClasses = 'bg-light-primary text-light-on-primary';
  let bannerIcon = 'bolt';
  let bannerText = "Dino's Turn (X)";

  if (winner) {
    bannerClasses = 'bg-mint-win text-on-mint-win';
    bannerIcon = 'emoji_events';
    const winnerName =
      winner === 'X' ? 'Dino (X)' : mode === 'bot' ? 'Robo (O)' : 'Unicorn (O)';
    bannerText = `${winnerName} Wins!`;
  } else if (isDraw) {
    bannerClasses = 'bg-sunny-amber text-on-sunny-amber';
    bannerIcon = 'handshake';
    bannerText = "It's a Tie! Try Again!";
  } else if (currentPlayer === 'O') {
    bannerClasses = 'bg-light-secondary text-light-on-secondary';
    bannerIcon = mode === 'bot' ? 'smart_toy' : 'auto_awesome';
    bannerText = mode === 'bot' ? 'Robo is thinking...' : "Unicorn's Turn (O)";
  }

  const nextRoundLabel = !gameOver
    ? 'New Round'
    : round < 3
      ? 'Next Round'
      : 'Play Again';

  return (
    <div className="min-h-screen max-w-md mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
      {/* Top Navigation Bar */}
      <header className="flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => {
            clearBotTimer();
            playClickSound(soundOn);
            onBackHome();
          }}
          aria-label="Back to Home"
          className="arcade-block-sm arcade-press inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface transition-transform duration-state-change ease-state-change cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <button
          type="button"
          onClick={handleToggleMode}
          aria-label={`Switch mode (currently ${mode === 'bot' ? 'Beat the Bot' : '2 Players'})`}
          className="arcade-block-sm arcade-press inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-xs rounded-full bg-sunny-amber text-on-sunny-amber font-label text-label-lg transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {mode === 'bot' ? 'smart_toy' : 'group'}
          </span>
          <span>{mode === 'bot' ? 'Beat the Bot' : '2 Players'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound(soundOn);
            resetBoard(true);
          }}
          aria-label="Restart match"
          className="arcade-block-sm arcade-press inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface transition-transform duration-state-change ease-state-change cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            refresh
          </span>
        </button>
      </header>

      {/* 3-Round Scoreboard */}
      <section
        aria-label="Match scoreboard"
        className="arcade-block bg-light-surface-container-lowest rounded-lg p-gutter-md grid grid-cols-3 items-center gap-gutter-sm"
      >
        {/* Player X */}
        <div className="flex flex-col items-center gap-gutter-xs p-gutter-sm rounded-md bg-light-surface-container-low border-2 border-ink-border">
          <span className="font-label text-label-sm text-light-primary whitespace-nowrap">
            Dino (X)
          </span>
          <span className="font-mono text-mono-score text-light-on-surface tabular-nums">
            {scoreX}
          </span>
        </div>

        {/* Round Tracker */}
        <div className="flex flex-col items-center gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
            Round {round} / 3
          </span>
          <div className="flex items-center gap-gutter-xs" aria-label="Round history">
            {[0, 1, 2].map((i) => {
              const outcome = roundResults[i];
              let dotBg = 'bg-light-surface-container-highest';
              if (outcome === 'X') dotBg = 'bg-light-primary';
              else if (outcome === 'O') dotBg = 'bg-light-secondary';
              else if (outcome === 'draw') dotBg = 'bg-sunny-amber';
              return (
                <span
                  key={i}
                  aria-label={
                    outcome
                      ? `Round ${i + 1}: ${outcome === 'draw' ? 'Tie' : `${outcome} won`}`
                      : `Round ${i + 1}: Not played`
                  }
                  className={`w-3 h-3 rounded-full border border-ink-border ${dotBg}`}
                />
              );
            })}
          </div>
        </div>

        {/* Player O */}
        <div className="flex flex-col items-center gap-gutter-xs p-gutter-sm rounded-md bg-light-surface-container-low border-2 border-ink-border">
          <span className="font-label text-label-sm text-light-secondary whitespace-nowrap">
            {mode === 'bot' ? 'Robo (O)' : 'Unicorn (O)'}
          </span>
          <span className="font-mono text-mono-score text-light-on-surface tabular-nums">
            {scoreO}
          </span>
        </div>
      </section>

      {/* Turn / Status Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`arcade-block-sm rounded-full px-gutter-lg py-gutter-sm flex items-center justify-center gap-gutter-sm transition-colors duration-state-change ${bannerClasses}`}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          {bannerIcon}
        </span>
        <span className="font-title text-title-md whitespace-nowrap">{bannerText}</span>
      </div>

      {/* 3x3 Interactive Tic-Tac-Toe Board */}
      <main className="flex flex-col gap-gutter-lg flex-1 justify-center">
        <div
          role="grid"
          aria-label="Tic-Tac-Toe board"
          className="arcade-block bg-light-surface-container-lowest rounded-xl p-gutter-lg grid grid-cols-3 gap-gutter-md"
        >
          {board.map((cell, idx) => {
            const rowNum = Math.floor(idx / 3) + 1;
            const colNum = (idx % 3) + 1;
            const isWinCell = winningLine?.includes(idx) ?? false;
            const isDisabled =
              gameOver ||
              cell !== '' ||
              (mode === 'bot' && currentPlayer === 'O');

            return (
              <button
                key={idx}
                type="button"
                disabled={isDisabled}
                onClick={() => handleCellClick(idx)}
                aria-label={`Row ${rowNum} Column ${colNum}${cell ? `, ${cell}` : ''}`}
                className={`arcade-block-sm arcade-press aspect-square rounded-md flex items-center justify-center transition-transform duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isWinCell
                    ? 'bg-mint-win'
                    : 'bg-light-surface-container-low enabled:hover:bg-light-surface-container enabled:cursor-pointer'
                }`}
              >
                {cell !== '' && (
                  <span
                    className={`font-display text-display-lg mark-animate ${
                      isWinCell
                        ? 'text-on-mint-win'
                        : cell === 'X'
                          ? 'text-light-primary'
                          : 'text-light-secondary'
                    }`}
                  >
                    {cell}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </main>

      {/* Bottom Action Controls */}
      <footer className="grid grid-cols-2 gap-gutter-md">
        <button
          type="button"
          onClick={() => {
            playClickSound(soundOn);
            resetBoard(false);
          }}
          className="arcade-block arcade-press inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-sunny-amber text-on-sunny-amber font-body text-label-lg transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            refresh
          </span>
          <span>{nextRoundLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            clearBotTimer();
            playClickSound(soundOn);
            onBackHome();
          }}
          className="arcade-block arcade-press inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-secondary text-light-on-secondary font-body text-label-lg transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            home
          </span>
          <span>Home</span>
        </button>
      </footer>
    </div>
  );
}
