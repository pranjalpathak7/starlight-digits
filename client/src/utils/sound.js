const MUTE_KEY = 'starlight_digits_muted';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
  }

  isMuted() {
    return this.muted;
  }

  setMuted(value) {
    this.muted = Boolean(value);
    try {
      localStorage.setItem(MUTE_KEY, String(this.muted));
    } catch {
      // Ignore storage errors
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  getContext() {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone({ freq = 440, duration = 0.08, type = 'sine', gain = 0.08, delay = 0 }) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playKey() {
    this.playTone({ freq: 520, duration: 0.055, type: 'triangle', gain: 0.06 });
  }

  playErase() {
    this.playTone({ freq: 310, duration: 0.055, type: 'sine', gain: 0.05 });
  }

  playPartnerTick() {
    this.playTone({ freq: 680, duration: 0.04, type: 'sine', gain: 0.03 });
  }

  playSubmit() {
    this.playTone({ freq: 440, duration: 0.09, type: 'triangle', gain: 0.07, delay: 0 });
    this.playTone({ freq: 660, duration: 0.12, type: 'triangle', gain: 0.07, delay: 0.06 });
  }

  playYourTurn() {
    this.playTone({ freq: 523.25, duration: 0.12, type: 'sine', gain: 0.07, delay: 0 });
    this.playTone({ freq: 659.25, duration: 0.14, type: 'sine', gain: 0.07, delay: 0.08 });
    this.playTone({ freq: 783.99, duration: 0.18, type: 'sine', gain: 0.07, delay: 0.16 });
  }

  playLowTime() {
    this.playTone({ freq: 880, duration: 0.045, type: 'sine', gain: 0.035 });
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone({ freq, duration: 0.22, type: 'triangle', gain: 0.08, delay: idx * 0.09 });
    });
  }

  playReaction() {
    this.playTone({ freq: 740, duration: 0.08, type: 'sine', gain: 0.045 });
  }
}

export const sound = new SoundEngine();
