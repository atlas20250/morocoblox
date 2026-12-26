// Synthesized Roblox-inspired playful sound effects via Web Audio API

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delay = 0,
  slideTo?: number
): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (slideTo !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
  }
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick(muted: boolean): void {
  if (muted) return;
  playTone(520, 0.06, 'sine', 0.055, 0, 620);
}

export function playJump(muted: boolean): void {
  if (muted) return;
  playTone(260, 0.16, 'triangle', 0.075, 0, 560);
}

export function playCorrect(muted: boolean): void {
  if (muted) return;
  // Joyful bright triad + coin ding
  playTone(523.25, 0.14, 'triangle', 0.08, 0); // C5
  playTone(659.25, 0.14, 'triangle', 0.08, 0.07); // E5
  playTone(783.99, 0.22, 'triangle', 0.09, 0.14); // G5
  playTone(1046.5, 0.28, 'sine', 0.07, 0.21); // C6
}

export function playWrong(muted: boolean): void {
  if (muted) return;
  // Gentle playful bonk (never harsh!)
  playTone(240, 0.18, 'triangle', 0.08, 0, 170);
  playTone(180, 0.22, 'sine', 0.06, 0.11, 130);
}

export function playCoin(muted: boolean): void {
  if (muted) return;
  playTone(987.77, 0.09, 'sine', 0.06, 0); // B5
  playTone(1318.51, 0.18, 'sine', 0.065, 0.07); // E6
}

export function playPowerUp(muted: boolean): void {
  if (muted) return;
  playTone(440, 0.09, 'sine', 0.06, 0);
  playTone(587.33, 0.09, 'sine', 0.06, 0.06);
  playTone(880, 0.18, 'triangle', 0.075, 0.12);
}

export function playVictory(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.14, 'triangle', 0.085, 0);
  playTone(659.25, 0.14, 'triangle', 0.085, 0.11);
  playTone(783.99, 0.16, 'triangle', 0.085, 0.22);
  playTone(1046.5, 0.42, 'triangle', 0.1, 0.34);
  playTone(783.99, 0.18, 'sine', 0.06, 0.56);
  playTone(1046.5, 0.45, 'sine', 0.09, 0.68);
}
