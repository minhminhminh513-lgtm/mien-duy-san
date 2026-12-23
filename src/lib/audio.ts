class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    endFreq?: number,
    delay = 0,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click(): void {
    this.tone(420, 0.055, 'triangle', 0.045, 290);
  }

  eat(): void {
    this.tone(460, 0.09, 'sine', 0.08, 690);
    this.tone(690, 0.08, 'triangle', 0.04, 880, 0.045);
  }

  bonus(): void {
    this.tone(523.25, 0.1, 'sine', 0.075, 587.33, 0);
    this.tone(659.25, 0.11, 'sine', 0.075, 783.99, 0.055);
    this.tone(987.77, 0.16, 'triangle', 0.065, 1046.5, 0.11);
  }

  slide(): void {
    this.tone(240, 0.05, 'triangle', 0.035, 180);
  }

  merge(value: number): void {
    const step = Math.min(10, Math.log2(Math.max(4, value)) - 1);
    const base = 310 * Math.pow(1.06, step);
    this.tone(base, 0.1, 'sine', 0.07, base * 1.25);
  }

  stone(isBlack: boolean): void {
    const start = isBlack ? 290 : 370;
    this.tone(start, 0.065, 'triangle', 0.08, 120);
  }

  win(): void {
    this.tone(523.25, 0.16, 'sine', 0.08, undefined, 0);
    this.tone(659.25, 0.16, 'sine', 0.08, undefined, 0.09);
    this.tone(783.99, 0.18, 'sine', 0.08, undefined, 0.18);
    this.tone(1046.5, 0.32, 'triangle', 0.075, undefined, 0.28);
  }

  gameOver(): void {
    this.tone(260, 0.18, 'sawtooth', 0.045, 150, 0);
    this.tone(185, 0.26, 'triangle', 0.06, 95, 0.14);
  }

  dice(): void {
    for (let i = 0; i < 4; i += 1) {
      this.tone(280 + Math.random() * 240, 0.045, 'triangle', 0.045, 150, i * 0.055);
    }
  }

  step(): void {
    this.tone(360, 0.05, 'sine', 0.04, 430);
  }
}

export const sound = new SoundEngine();
