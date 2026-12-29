let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.06,
  delay = 0
) {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.02);
}

export function playSound(
  effect: 'markNo' | 'markYes' | 'erase' | 'clue' | 'pop' | 'wrong' | 'solved',
  enabled: boolean
) {
  if (!enabled) return;
  try {
    switch (effect) {
      case 'markNo':
        playTone(290, 0.06, 'triangle', 0.035);
        break;
      case 'markYes':
        playTone(523.25, 0.08, 'sine', 0.05);
        playTone(659.25, 0.13, 'sine', 0.045, 0.05);
        break;
      case 'erase':
        playTone(230, 0.05, 'sine', 0.025);
        break;
      case 'clue':
        playTone(460, 0.065, 'sine', 0.03);
        break;
      case 'pop':
        playTone(520, 0.06, 'sine', 0.045);
        playTone(784, 0.09, 'sine', 0.035, 0.04);
        break;
      case 'wrong':
        playTone(207, 0.15, 'triangle', 0.055);
        playTone(174.61, 0.22, 'triangle', 0.045, 0.08);
        break;
      case 'solved':
        // Cheerful celebratory fanfare chime + sparkly top chord
        playTone(523.25, 0.16, 'triangle', 0.07, 0);      // C5
        playTone(659.25, 0.16, 'triangle', 0.07, 0.09);   // E5
        playTone(783.99, 0.18, 'triangle', 0.075, 0.18);  // G5
        playTone(1046.5, 0.48, 'sine', 0.085, 0.28);      // C6
        // Warm harmony sparkle
        playTone(261.63, 0.42, 'sine', 0.05, 0.28);       // C4 bass
        playTone(659.25, 0.45, 'sine', 0.05, 0.31);       // E5
        playTone(783.99, 0.45, 'sine', 0.05, 0.34);       // G5
        // Little celebratory confetti twinkles
        playTone(1318.5, 0.22, 'sine', 0.035, 0.48);      // E6
        playTone(1568.0, 0.28, 'sine', 0.03, 0.56);       // G6
        break;
    }
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}
