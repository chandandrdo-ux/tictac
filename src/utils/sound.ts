let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.12,
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  } catch {
    // Ignore audio playback errors if blocked by browser policy
  }
}

export function playClickSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(540, 0.06, 'sine', 0.08);
}

export function playMarkSound(player: 'X' | 'O', enabled: boolean): void {
  if (!enabled) return;
  if (player === 'X') {
    playTone(523.25, 0.09, 'triangle', 0.12, 0);
    playTone(659.25, 0.11, 'triangle', 0.12, 0.045);
  } else {
    playTone(440, 0.09, 'sine', 0.12, 0);
    playTone(392, 0.11, 'sine', 0.11, 0.045);
  }
}

export function playWinSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.12, 'triangle', 0.13, 0);
  playTone(659.25, 0.12, 'triangle', 0.13, 0.09);
  playTone(783.99, 0.12, 'triangle', 0.14, 0.18);
  playTone(1046.5, 0.28, 'triangle', 0.15, 0.27);
}

export function playDrawSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(392, 0.12, 'sine', 0.1, 0);
  playTone(349.23, 0.18, 'sine', 0.1, 0.11);
}
