// WebAudio sound effects + Raka's male cartoon voice synthesizer

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private speakingCallback: ((speaking: boolean) => void) | null = null;

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) {
      this.stopSpeech();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public onSpeakingChange(cb: ((speaking: boolean) => void) | null) {
    this.speakingCallback = cb;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal: number = 0.14,
    delay: number = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(480, 0.06, 'sine', 0.08);
  }

  public playShoot() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playHitBack() {
    this.playTone(195, 0.12, 'sawtooth', 0.1, 0);
    this.playTone(135, 0.22, 'sawtooth', 0.1, 0.09);
  }

  public playCorrect(streak: number = 1) {
    const boost = Math.min(streak - 1, 4) * 35;
    this.playTone(523.25 + boost, 0.14, 'triangle', 0.15, 0);
    this.playTone(659.25 + boost, 0.14, 'triangle', 0.15, 0.08);
    this.playTone(783.99 + boost, 0.22, 'triangle', 0.16, 0.16);
  }

  public playWrong() {
    this.playTone(310, 0.16, 'sine', 0.12, 0);
    this.playTone(245, 0.24, 'sine', 0.12, 0.11);
  }

  public playBadge() {
    this.playTone(587.33, 0.14, 'triangle', 0.14, 0);
    this.playTone(739.99, 0.14, 'triangle', 0.14, 0.09);
    this.playTone(880, 0.16, 'triangle', 0.15, 0.18);
    this.playTone(1174.66, 0.34, 'sine', 0.16, 0.27);
  }

  public playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.15, idx * 0.1);
    });
  }

  public playRakaChirp() {
    // Playful cartoon male orangutan "ooh-aah" chime before voice line
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public stopSpeech() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speech synthesis errors in unsupported environments
    }
    this.speakingCallback?.(false);
  }

  /**
   * Speaks text as Raka the Male Cartoon Orangutan guide.
   * Uses a cheerful energetic male cartoon pitch/rate and selects a male voice when available.
   */
  public speakAsRaka(text: string, lang: 'id-ID' | 'en-US' = 'id-ID') {
    if (this.muted || !text.trim()) return;
    this.playRakaChirp();

    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;

      // Male cartoon voice tuning: energetic pitch and clear articulation
      utter.pitch = lang === 'en-US' ? 1.15 : 1.18;
      utter.rate = lang === 'en-US' ? 0.92 : 1.03;
      utter.volume = 1;

      const voices = synth.getVoices();
      if (voices.length > 0) {
        const langPrefix = lang.slice(0, 2).toLowerCase();
        const maleHints = [
          'male',
          'david',
          'mark',
          'daniel',
          'alex',
          'ardi',
          'andika',
          'guy',
          'ryan',
          'james',
          'george',
          'thomas',
          'google uk english male',
        ];
        const matchingLang = voices.filter((v) =>
          v.lang.toLowerCase().startsWith(langPrefix)
        );
        const preferredMale =
          matchingLang.find((v) =>
            maleHints.some((hint) => v.name.toLowerCase().includes(hint))
          ) ||
          matchingLang[0] ||
          voices.find((v) =>
            maleHints.some((hint) => v.name.toLowerCase().includes(hint))
          );

        if (preferredMale) {
          utter.voice = preferredMale;
        }
      }

      utter.onstart = () => this.speakingCallback?.(true);
      utter.onend = () => this.speakingCallback?.(false);
      utter.onerror = () => this.speakingCallback?.(false);

      // Slight delay so the cartoon chirp finishes cleanly
      setTimeout(() => {
        try {
          synth.speak(utter);
        } catch {
          this.speakingCallback?.(false);
        }
      }, 150);
    } catch {
      this.speakingCallback?.(false);
    }
  }
}

export const soundEngine = new SoundEngine();
