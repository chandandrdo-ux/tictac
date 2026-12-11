import { useState } from 'react';
import { BotDifficulty, GameMode } from '../utils/gameLogic';
import { playClickSound } from '../utils/sound';

const MASCOT_HERO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDKS9ylWbUjy7qWQ2MvW51kOG3NtG1CLE3Uwsjf5Luet5PxKMaOUZ4TjQIXkQqxG2TsikfeyPb9GI0XPic8ZnyyucTP33T4NQp_JK4tiB63fld_exOwO_aAeu2u14Qx2xkX2-PV77ZZ832b0KvucnuYKl_g9cZcUYBVaSsC7hEe3jQKcTe1tmFIYudzhEtbfilxAPfY3nCaaHNTzPbGTkC3gu5Oca931MMk7tN34A1yu7fLzwM';

interface HomeScreenProps {
  wins: number;
  soundOn: boolean;
  difficulty: BotDifficulty;
  onToggleSound: () => void;
  onSelectDifficulty: (diff: BotDifficulty) => void;
  onStartGame: (mode: GameMode, diff: BotDifficulty) => void;
  onResetWins: () => void;
}

export function HomeScreen({
  wins,
  soundOn,
  difficulty,
  onToggleSound,
  onSelectDifficulty,
  onStartGame,
  onResetWins,
}: HomeScreenProps) {
  const [imgError, setImgError] = useState(false);
  const [showWinsPanel, setShowWinsPanel] = useState(false);

  return (
    <div className="min-h-screen max-w-md mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
      {/* Top Header */}
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <div className="arcade-block-sm w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="font-display text-headline-md">X</span>
          </div>
          <h1 className="font-display text-display-lg-mobile text-light-on-surface whitespace-nowrap">
            Tic-Tac-Fun!
          </h1>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundOn);
              setShowWinsPanel((prev) => !prev);
            }}
            aria-expanded={showWinsPanel}
            aria-label="View win streak details"
            className="arcade-block-sm arcade-press inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-sunny-amber text-on-sunny-amber font-label text-label-sm transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              className="material-symbols-outlined text-body-md"
              aria-hidden="true"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              star
            </span>
            <span>
              {wins} {wins === 1 ? 'Win' : 'Wins'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundOn ? 'Mute sound effects' : 'Unmute sound effects'}
            className="arcade-block-sm arcade-press inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface transition-transform duration-state-change ease-state-change cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {soundOn ? 'volume_up' : 'volume_off'}
            </span>
          </button>
        </div>
      </header>

      {/* Expandable Win Streak Summary */}
      {showWinsPanel && (
        <section
          aria-label="Win streak summary"
          className="arcade-block-sm bg-light-surface-container-lowest rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm"
        >
          <div className="flex flex-col">
            <span className="font-title text-title-md text-light-on-surface">
              Dino Win Streak: {wins}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              Win rounds as Dino (X) to grow your score.
            </span>
          </div>
          {wins > 0 && (
            <button
              type="button"
              onClick={() => {
                playClickSound(soundOn);
                onResetWins();
                setShowWinsPanel(false);
              }}
              className="arcade-block-sm arcade-press px-gutter-md py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm shrink-0 cursor-pointer whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </section>
      )}

      {/* Mascot Hero Banner */}
      <main className="flex flex-col gap-gutter-lg flex-1">
        <article className="arcade-block bg-light-surface-container-lowest rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          {!imgError ? (
            <img
              src={MASCOT_HERO_URL}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              alt="Cute red dinosaur holding X and blue unicorn holding O beside a colourful tic-tac-toe board"
              className="w-full h-44 object-cover rounded-md border-2 border-ink-border"
            />
          ) : (
            <div
              role="img"
              aria-label="Dino holding X and Unicorn holding O beside a tic-tac-toe board"
              className="w-full h-44 rounded-md border-2 border-ink-border bg-light-surface-container flex items-center justify-around px-gutter-lg"
            >
              <div className="flex flex-col items-center gap-gutter-xs">
                <div className="arcade-block-sm w-14 h-14 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center">
                  <span className="font-display text-display-lg">X</span>
                </div>
                <span className="font-label text-label-sm text-light-primary">Dino</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-2 rounded-md bg-light-surface-container-lowest border-2 border-ink-border">
                {['X', 'O', 'X', '', 'X', 'O', 'O', '', 'X'].map((mark, i) => (
                  <span
                    key={i}
                    className={`w-6 h-6 rounded-sm flex items-center justify-center font-display text-title-md bg-light-surface-container-low ${
                      mark === 'X' ? 'text-light-primary' : 'text-light-secondary'
                    }`}
                  >
                    {mark}
                  </span>
                ))}
              </div>
              <div className="flex flex-col items-center gap-gutter-xs">
                <div className="arcade-block-sm w-14 h-14 rounded-lg bg-light-secondary text-light-on-secondary flex items-center justify-center">
                  <span className="font-display text-display-lg">O</span>
                </div>
                <span className="font-label text-label-sm text-light-secondary">Unicorn</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-gutter-sm px-gutter-xs">
            <div className="flex flex-col">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Dino vs Unicorn
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Race to get 3 in a row and win the crown!
              </p>
            </div>
            <span className="arcade-block-sm px-gutter-md py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm shrink-0 whitespace-nowrap">
              Best of 3
            </span>
          </div>
        </article>

        {/* Game Mode Selection */}
        <section className="flex flex-col gap-gutter-md" aria-label="Choose game mode">
          <h2 className="font-title text-title-lg text-light-on-surface">
            Pick How to Play
          </h2>

          {/* Mode 1: Beat the Bot */}
          <button
            type="button"
            onClick={() => {
              playClickSound(soundOn);
              onStartGame('bot', difficulty);
            }}
            className="arcade-block arcade-press block w-full text-left bg-light-primary text-light-on-primary rounded-lg p-gutter-lg transition-transform duration-state-change ease-state-change cursor-pointer"
          >
            <div className="flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="arcade-block-sm w-12 h-12 rounded-md bg-sunny-amber text-on-sunny-amber flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    smart_toy
                  </span>
                </div>
                <div className="flex flex-col">
                  <h3 className="font-headline text-headline-md text-light-on-primary">
                    Beat the Bot
                  </h3>
                  <p className="font-body text-body-md text-light-on-primary">
                    1 Player vs Robo-Buddy
                  </p>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-headline-md text-light-on-primary shrink-0"
                aria-hidden="true"
              >
                play_arrow
              </span>
            </div>
          </button>

          {/* Mode 2: 2 Players */}
          <button
            type="button"
            onClick={() => {
              playClickSound(soundOn);
              onStartGame('2p', difficulty);
            }}
            className="arcade-block arcade-press block w-full text-left bg-light-secondary text-light-on-secondary rounded-lg p-gutter-lg transition-transform duration-state-change ease-state-change cursor-pointer"
          >
            <div className="flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="arcade-block-sm w-12 h-12 rounded-md bg-light-surface-container-lowest text-light-on-surface flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    group
                  </span>
                </div>
                <div className="flex flex-col">
                  <h3 className="font-headline text-headline-md text-light-on-secondary">
                    Play Together
                  </h3>
                  <p className="font-body text-body-md text-light-on-secondary">
                    2 Players Pass &amp; Play
                  </p>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-headline-md text-light-on-secondary shrink-0"
                aria-hidden="true"
              >
                play_arrow
              </span>
            </div>
          </button>
        </section>

        {/* Bot Difficulty Picker */}
        <section
          className="arcade-block bg-light-surface-container-low rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
          aria-label="Game options"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Bot Level
            </span>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundOn);
                  onSelectDifficulty('easy');
                }}
                aria-pressed={difficulty === 'easy'}
                className={`arcade-block-sm arcade-press px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap ${
                  difficulty === 'easy'
                    ? 'bg-sunny-amber text-on-sunny-amber'
                    : 'bg-light-surface-container-lowest text-light-on-surface'
                }`}
              >
                Easy
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundOn);
                  onSelectDifficulty('smart');
                }}
                aria-pressed={difficulty === 'smart'}
                className={`arcade-block-sm arcade-press px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap ${
                  difficulty === 'smart'
                    ? 'bg-sunny-amber text-on-sunny-amber'
                    : 'bg-light-surface-container-lowest text-light-on-surface'
                }`}
              >
                Smart
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Primary Quick Play CTA */}
      <footer className="pt-gutter-xs">
        <button
          type="button"
          onClick={() => {
            playClickSound(soundOn);
            onStartGame('bot', difficulty);
          }}
          className="arcade-block arcade-press w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-sunny-amber text-on-sunny-amber font-body text-label-lg transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            sports_esports
          </span>
          <span>Start Quick Match</span>
        </button>
      </footer>
    </div>
  );
}
