// Synthesized sound effects with plain WebAudio — no audio files, no network.
// The context is created lazily on the first user gesture, so autoplay rules
// never block the game; everything is muted until then.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (muted) return;
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lowpass || 1200;
    const g = c.createGain();
    g.gain.setValueAtTime(vol || 0.15, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(c.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ac();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    gobble() {
      tone(320, 0.09, 'square', 0.08, 180);
      setTimeout(() => tone(280, 0.09, 'square', 0.08, 160), 90);
      setTimeout(() => tone(340, 0.12, 'square', 0.09, 200), 180);
    },
    jump() {
      tone(300, 0.16, 'sine', 0.1, 620);
    },
    dash() {
      noise(0.18, 0.14, 2600);
    },
    pickup() {
      tone(880, 0.08, 'sine', 0.1);
      setTimeout(() => tone(1318, 0.12, 'sine', 0.1), 70);
    },
    alarm() {
      tone(620, 0.14, 'sawtooth', 0.09, 880);
      setTimeout(() => tone(620, 0.14, 'sawtooth', 0.09, 880), 160);
    },
    hit() {
      noise(0.22, 0.2, 900);
      tone(140, 0.25, 'sawtooth', 0.12, 70);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 130));
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.11), i * 150));
    },
  };
}
