// The Last Light of Gull Rock — synthesized sounds only.
// Every sound is built with WebAudio oscillators and filtered noise.
// No audio files, no network requests.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (e) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, delay, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, filterFreq, gain, delay, type) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    filter.Q.value = 0.8;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain || 0.15, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(ac.destination);
    src.start(t0);
    src.stop(t0 + dur);
  }

  return {
    ensure,
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },

    // Short UI tick.
    tick() { tone(880, 0.06, 'square', 0.05); },

    // Chest unlock: low clunk, then a metallic click.
    unlock() {
      tone(140, 0.18, 'triangle', 0.22, 0, 70);
      noiseBurst(0.08, 900, 0.18, 0.02);
      tone(1180, 0.07, 'square', 0.07, 0.16);
      tone(1560, 0.09, 'square', 0.06, 0.24);
    },

    // Pouring oil: filtered noise falling in pitch.
    pour() {
      noiseBurst(0.9, 700, 0.12, 0, 'lowpass');
      tone(320, 0.9, 'sine', 0.03, 0, 170);
    },

    // Match strike: a rasp, then a bright flare.
    strike() {
      noiseBurst(0.16, 2600, 0.2, 0, 'highpass');
      tone(1900, 0.12, 'sine', 0.08, 0.1, 2600);
    },

    // A match dying on a soaked wick: a short wet hiss.
    sizzle() {
      noiseBurst(0.5, 1800, 0.16, 0, 'highpass');
      tone(320, 0.4, 'sine', 0.04, 0.05, 140);
    },

    // Steam curling off a drying wick: soft low breath.
    dry() {
      noiseBurst(0.8, 900, 0.1, 0, 'lowpass');
      tone(520, 0.7, 'sine', 0.03, 0.1, 780);
    },

    // Win arpeggio: the lamp's chord, low to high.
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => tone(f, 0.55, 'triangle', 0.11, i * 0.13));
      tone(261.63, 1.1, 'sine', 0.08, 0);
    },

    // The tide-bell: one chime at the note's pitch. Low is deep bronze,
    // mid is brass, high is struck glass.
    bell(note) {
      const freqs = [164.81, 196.0, 246.94];
      const f = freqs[note] || freqs[1];
      tone(f, 0.9, 'sine', 0.14, 0, f * 1.5);
      tone(f * 2, 0.5, 'triangle', 0.05, 0.02);
    },

    // The bell-song opening the iron door: the four notes in order, low
    // to high to mid to high, then the door's groan.
    bellopen() {
      const seq = [164.81, 246.94, 196.0, 246.94];
      seq.forEach((f, i) => tone(f, 0.5, 'sine', 0.13, i * 0.3, f * 1.5));
      noiseBurst(0.6, 300, 0.12, 1.2, 'lowpass');
      tone(98, 0.8, 'triangle', 0.1, 1.2, 65);
    },

    // A wrong bell note: the sea answers with a surge — a low swell
    // under a crack of thunder.
    surge() {
      tone(110, 1.0, 'sine', 0.14, 0, 55);
      noiseBurst(1.4, 130, 0.16, 0.1, 'lowpass');
      noiseBurst(0.5, 2400, 0.12, 0, 'highpass');
    },

    // The igniter wheel: a spark, a rising whoosh, and the lens catching.
    ignite() {
      noiseBurst(0.2, 3000, 0.18, 0, 'highpass');
      tone(220, 1.4, 'sine', 0.1, 0.15, 880);
      noiseBurst(1.2, 500, 0.08, 0.2, 'lowpass');
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => tone(f, 0.6, 'triangle', 0.09, 0.9 + i * 0.12));
    },

    // A prism turning: a glassy click, high and bright.
    prism() {
      noiseBurst(0.05, 3200, 0.12, 0, 'highpass');
      tone(2400, 0.14, 'sine', 0.07, 0.02, 3100);
    },

    // A shard pocketed: a bright two-note chime.
    shard() {
      tone(1568, 0.16, 'sine', 0.09, 0);
      tone(2093, 0.22, 'sine', 0.08, 0.09);
    },

    // The beam gathering true: a rising chord, low to high.
    focus() {
      const notes = [392, 523.25, 659.25, 783.99];
      notes.forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, i * 0.11));
      tone(196, 0.9, 'sine', 0.07, 0);
    },

    // Distant thunder: a long low rumble.
    thunder() {
      noiseBurst(1.8, 110, 0.16, 0, 'lowpass');
      noiseBurst(1.2, 70, 0.12, 0.25, 'lowpass');
    },
  };
}
