// Procedural WebAudio synthesizer for SUNSPLIT: chimes, streaks, hints, and error feedback.
// Zero external audio assets; safely handles muted or headless contexts.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, startOffset, duration, type = 'triangle', peakGain = 0.14, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFind(streak = 1) {
    const shift = Math.min(2, Math.max(0, streak - 1));
    const base = [523.25, 587.33, 659.25][shift]; // C5, D5, E5
    this.tone(base, 0, 0.22, 'triangle', 0.16);
    this.tone(base * 1.25, 0.055, 0.26, 'sine', 0.14);
    this.tone(base * 1.5, 0.11, 0.34, 'triangle', 0.13);
    if (streak >= 3) {
      this.tone(base * 2, 0.16, 0.42, 'sine', 0.12);
    }
  }

  playWrong() {
    this.tone(170, 0, 0.2, 'sawtooth', 0.11, 115);
    this.tone(132, 0.05, 0.22, 'triangle', 0.1, 92);
  }

  playHint() {
    const notes = [659.25, 783.99, 987.77, 1318.5];
    notes.forEach((n, i) => this.tone(n, i * 0.06, 0.35, 'sine', 0.1));
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, i * 0.09, 0.42, 'triangle', 0.14));
  }

  playTimeUp() {
    this.tone(330, 0, 0.25, 'triangle', 0.12, 260);
    this.tone(246, 0.22, 0.38, 'triangle', 0.12, 185);
  }
}
