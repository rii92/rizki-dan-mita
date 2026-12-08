import { WEDDING_CONFIG } from '../config/weddingConfig';

/**
 * Dual-mode wedding audio controller:
 * - If a developer hardcodes an MP3/OGG path in `WEDDING_CONFIG.music.url`
 *   (e.g. '/audio/wedding-music.mp3'), it plays that HTMLAudioElement cleanly.
 * - Otherwise (or if the audio file cannot be loaded), it seamlessly falls back
 *   to a gentle self-contained Web Audio API romantic harp arpeggio.
 */
class AmbientWeddingAudio {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private step = 0;

  private readonly notes = [
    293.66, 369.99, 440.0, 587.33, 440.0, 369.99,
    246.94, 369.99, 493.88, 587.33, 493.88, 369.99,
    196.0, 293.66, 369.99, 493.88, 369.99, 293.66,
    220.0, 329.63, 440.0, 493.88, 440.0, 329.63,
  ];

  private playSynthNote(freq: number) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.008, now);

    osc.connect(filter);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.5);
    harmonic.stop(now + 2.5);
  }

  private startFallbackSynth(): boolean {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.isPlaying = true;
      this.playSynthNote(this.notes[this.step % this.notes.length]);
      this.step += 1;

      if (this.timerId !== null) {
        window.clearInterval(this.timerId);
      }
      this.timerId = window.setInterval(() => {
        if (!this.isPlaying) return;
        this.playSynthNote(this.notes[this.step % this.notes.length]);
        this.step += 1;
      }, 950);

      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  public start(): boolean {
    if (this.isPlaying) return true;
    const rawUrl = WEDDING_CONFIG.music.url.trim();
    const base = import.meta.env.BASE_URL || '/';
    const customUrl = rawUrl
      ? /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : `${base}${rawUrl.replace(/^\/+/, '')}`
      : '';

    if (customUrl) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(customUrl);
          this.audioEl.loop = WEDDING_CONFIG.music.loop;
          this.audioEl.volume = WEDDING_CONFIG.music.volume;
        }
        this.isPlaying = true;
        this.audioEl.play().catch(() => {
          // If external/local audio file fails to load, fall back to built-in ambient harp
          if (this.isPlaying) {
            this.audioEl = null;
            this.startFallbackSynth();
          }
        });
        return true;
      } catch {
        return this.startFallbackSynth();
      }
    }

    return this.startFallbackSynth();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }
}

export const ambientAudio = new AmbientWeddingAudio();
