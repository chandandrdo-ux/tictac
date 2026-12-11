import { useCallback, useEffect, useState } from 'react';
import { GameBoardScreen } from './components/GameBoardScreen';
import { HomeScreen } from './components/HomeScreen';
import { BotDifficulty, GameMode } from './utils/gameLogic';
import { playClickSound } from './utils/sound';

type Screen = 'home' | 'board';

function readStorageNumber(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = parseInt(raw, 10);
    return Number.isNaN(parsed) || parsed < 0 ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function readStorageDiff(): BotDifficulty {
  try {
    return localStorage.getItem('ttf_diff') === 'smart' ? 'smart' : 'easy';
  } catch {
    return 'easy';
  }
}

function readStorageSound(): boolean {
  try {
    return localStorage.getItem('ttf_sound') !== 'off';
  } catch {
    return true;
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [mode, setMode] = useState<GameMode>('bot');
  const [difficulty, setDifficulty] = useState<BotDifficulty>(() => readStorageDiff());
  const [wins, setWins] = useState<number>(() => readStorageNumber('ttf_wins', 0));
  const [soundOn, setSoundOn] = useState<boolean>(() => readStorageSound());

  useEffect(() => {
    document.title =
      screen === 'home'
        ? 'Tic-Tac-Fun! — Home'
        : 'Tic-Tac-Fun! — Game Board';
  }, [screen]);

  const handleToggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('ttf_sound', next ? 'on' : 'off');
      } catch {
        // Ignore storage errors
      }
      if (next) {
        playClickSound(true);
      }
      return next;
    });
  }, []);

  const handleSelectDifficulty = useCallback((diff: BotDifficulty) => {
    setDifficulty(diff);
    try {
      localStorage.setItem('ttf_diff', diff);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleStartGame = useCallback(
    (selectedMode: GameMode, selectedDiff: BotDifficulty) => {
      setMode(selectedMode);
      setDifficulty(selectedDiff);
      setScreen('board');
    },
    [],
  );

  const handleRecordXWin = useCallback(() => {
    setWins((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem('ttf_wins', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleResetWins = useCallback(() => {
    setWins(0);
    try {
      localStorage.setItem('ttf_wins', '0');
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (screen === 'board') {
    return (
      <GameBoardScreen
        initialMode={mode}
        difficulty={difficulty}
        soundOn={soundOn}
        onModeChange={setMode}
        onRecordXWin={handleRecordXWin}
        onBackHome={() => setScreen('home')}
      />
    );
  }

  return (
    <HomeScreen
      wins={wins}
      soundOn={soundOn}
      difficulty={difficulty}
      onToggleSound={handleToggleSound}
      onSelectDifficulty={handleSelectDifficulty}
      onStartGame={handleStartGame}
      onResetWins={handleResetWins}
    />
  );
}
