// Simple synthesizer to avoid external assets
class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;

  constructor() {
    // Initialize on first interaction to respect browser autoplay policies
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.ctx.createGain();
      this.gainNode.connect(this.ctx.destination);
      this.gainNode.gain.value = 0.3;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playNote(lane: number) {
    if (!this.ctx || !this.gainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Different tones for different lanes
    const freqs = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    const types: OscillatorType[] = ['sawtooth', 'square', 'square', 'sawtooth'];

    osc.type = types[lane] || 'sine';
    osc.frequency.setValueAtTime(freqs[lane] || 440, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.gainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  playMiss() {
    if (!this.ctx || !this.gainNode) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(50, this.ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.gainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  playBgMusic(bpm: number) {
    // Placeholder for actual BG music - typically we'd play a loop
    // For this simple demo, we rely on the hit sounds
  }
}

export const audioSynth = new AudioSynthesizer();
