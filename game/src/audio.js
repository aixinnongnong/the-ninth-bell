// audio.js — fully synthesised WebAudio sound for THE NINTH BELL.
// No assets: every effect and the storm ambience are built from
// oscillators, filtered noise and envelopes. The context is created
// lazily on the first play() call (a user gesture), and every entry
// point is wrapped so audio can never break the game.

export function createAudio() {
  let ctx = null;          // AudioContext, created on first use
  let master = null;       // master gain -> destination
  let noiseBuffer = null;  // shared 2s white-noise buffer
  let ambience = null;     // nodes for the rain/wind/sea loop
  let thunderTimer = null;

  const api = {
    muted: false,
    play,
    startAmbience,
    toggleMute,
  };
  return api;

  // ------------------------------------------------------------ plumbing
  function ensure() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = api.muted ? 0 : 0.9;
        // Gentle limiter-ish compression so stacked sounds stay civil.
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.ratio.value = 6;
        master.connect(comp);
        comp.connect(ctx.destination);
        noiseBuffer = makeNoiseBuffer(2);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  }

  function makeNoiseBuffer(seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // Slightly pinkened white noise: less hiss, more weather.
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * 2.4;
    }
    return buf;
  }

  function now() { return ctx.currentTime; }

  // One oscillator note with an exponential decay envelope.
  function tone(freq, { type = 'sine', dur = 0.2, gain = 0.2, at = 0,
                        slideTo = null, attack = 0.005 } = {}) {
    const t0 = now() + at;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
    return osc;
  }

  // One filtered-noise burst (rain patter, whooshes, clunks' breath).
  function noise({ dur = 0.2, gain = 0.2, at = 0, type = 'lowpass',
                   freq = 800, freqTo = null, q = 0.8, attack = 0.01 } = {}) {
    const t0 = now() + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t0);
    if (freqTo) filter.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + dur);
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start(t0, Math.random() * 1.5);
    src.stop(t0 + dur + 0.05);
    return src;
  }

  // ------------------------------------------------------------ effects
  const sounds = {
    click() {
      tone(1400, { type: 'triangle', dur: 0.05, gain: 0.08, slideTo: 900 });
      noise({ dur: 0.03, gain: 0.05, type: 'highpass', freq: 2500 });
    },

    pickup() {
      tone(620, { type: 'sine', dur: 0.12, gain: 0.16 });
      tone(930, { type: 'sine', dur: 0.18, gain: 0.14, at: 0.07 });
      noise({ dur: 0.08, gain: 0.04, freq: 1800, type: 'bandpass', q: 1.4 });
    },

    unlock() { // heavy clunk, then the latch click
      tone(95, { type: 'sine', dur: 0.28, gain: 0.5, slideTo: 55 });
      noise({ dur: 0.16, gain: 0.3, freq: 420, freqTo: 160 });
      tone(2100, { type: 'square', dur: 0.04, gain: 0.05, at: 0.13 });
      tone(1500, { type: 'triangle', dur: 0.09, gain: 0.12, at: 0.16, slideTo: 1100 });
      tone(440, { type: 'sine', dur: 0.35, gain: 0.07, at: 0.18 }); // relieved ring
    },

    creak() { // door / wardrobe hinge, pitch wandering like old wood
      const t0 = now();
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, t0);
      osc.frequency.linearRampToValueAtTime(210, t0 + 0.25);
      osc.frequency.linearRampToValueAtTime(120, t0 + 0.55);
      osc.frequency.linearRampToValueAtTime(170, t0 + 0.8);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = 650; filter.Q.value = 6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.15);
      g.gain.setValueAtTime(0.11, t0 + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
      osc.connect(filter); filter.connect(g); g.connect(master);
      osc.start(t0); osc.stop(t0 + 0.95);
      noise({ dur: 0.7, gain: 0.03, freq: 900, type: 'bandpass', q: 2, attack: 0.2 });
    },

    power() { // generator catches: hum swells up to mains pitch
      tone(50, { type: 'sawtooth', dur: 1.6, gain: 0.10, slideTo: 100, attack: 0.5 });
      tone(100, { type: 'sine', dur: 1.6, gain: 0.16, slideTo: 200, attack: 0.5 });
      tone(300, { type: 'sine', dur: 1.4, gain: 0.05, slideTo: 600, attack: 0.6, at: 0.15 });
      noise({ dur: 0.5, gain: 0.08, freq: 300, freqTo: 900, attack: 0.25 });
      tone(880, { type: 'sine', dur: 0.4, gain: 0.06, at: 1.15 }); // lights settle
    },

    valve() { // squeaky wheel, three turns
      for (let i = 0; i < 3; i++) {
        tone(900 + i * 120, {
          type: 'sine', dur: 0.28, gain: 0.07, at: i * 0.32,
          slideTo: 1400 + i * 120, attack: 0.06,
        });
        noise({ dur: 0.25, gain: 0.035, at: i * 0.32, freq: 2400, type: 'bandpass', q: 8 });
      }
      noise({ dur: 0.9, gain: 0.07, at: 0.9, freq: 500, freqTo: 1600, attack: 0.3 }); // water
    },

    keypadBeep() {
      tone(1180, { type: 'square', dur: 0.09, gain: 0.045 });
      tone(2360, { type: 'sine', dur: 0.07, gain: 0.03 });
    },

    dialClick() {
      noise({ dur: 0.045, gain: 0.16, type: 'bandpass', freq: 1900, q: 3 });
      tone(320, { type: 'triangle', dur: 0.06, gain: 0.1, slideTo: 210 });
    },

    error() { // low double buzz
      tone(150, { type: 'square', dur: 0.16, gain: 0.09 });
      tone(142, { type: 'square', dur: 0.22, gain: 0.09, at: 0.2 });
      tone(75, { type: 'sine', dur: 0.4, gain: 0.12, at: 0.02 });
    },

    bell() { // the great bell: inharmonic partials, long decay
      const base = 174; // F3-ish, solemn
      const partials = [
        [0.5, 0.30, 5.5], [1.0, 0.42, 5.0], [1.19, 0.20, 3.6],
        [1.5, 0.16, 3.0], [2.0, 0.26, 2.6], [2.74, 0.13, 1.7],
        [3.36, 0.09, 1.2], [4.07, 0.06, 0.8], [5.43, 0.035, 0.5],
      ];
      for (const [ratio, gain, dur] of partials) {
        tone(base * ratio, { type: 'sine', dur, gain, attack: 0.004 });
      }
      noise({ dur: 0.08, gain: 0.14, type: 'bandpass', freq: 2600, q: 1.2 }); // clapper
      tone(62, { type: 'sine', dur: 1.2, gain: 0.22, slideTo: 48 }); // chest thump
    },

    lamp() { // match whoosh into a steady mantle hiss-hum
      noise({ dur: 0.55, gain: 0.22, freq: 500, freqTo: 2600, type: 'bandpass', q: 1.1, attack: 0.12 });
      tone(196, { type: 'sine', dur: 1.5, gain: 0.05, attack: 0.45 });
      tone(392, { type: 'sine', dur: 1.5, gain: 0.025, attack: 0.5 });
      noise({ dur: 1.4, gain: 0.035, freq: 5200, type: 'highpass', attack: 0.5 });
    },

    thunder() { // distant rumble: slow attack, rolling tail
      noise({ dur: 3.6, gain: 0.5, freq: 160, freqTo: 55, attack: 0.55 });
      noise({ dur: 2.4, gain: 0.28, freq: 420, freqTo: 110, attack: 0.25, at: 0.18 });
      tone(46, { type: 'sine', dur: 3.2, gain: 0.3, slideTo: 34, attack: 0.5 });
      // A second, farther roll.
      noise({ dur: 2.8, gain: 0.2, freq: 120, freqTo: 50, attack: 0.8, at: 1.7 });
    },

    splash() { // bonus: bucket / bilge water
      noise({ dur: 0.5, gain: 0.16, freq: 1400, freqTo: 500, type: 'bandpass', q: 0.9, attack: 0.05 });
      tone(300, { type: 'sine', dur: 0.25, gain: 0.06, slideTo: 140, at: 0.05 });
    },

    success() { // small warm arpeggio for a solved chain
      [523, 659, 784].forEach((f, i) =>
        tone(f, { type: 'triangle', dur: 0.5, gain: 0.1, at: i * 0.11 }));
    },
  };

  function play(name) {
    try {
      if (!ensure()) return;
      const fn = sounds[name];
      if (fn) fn();
    } catch (e) { /* audio must never break the game */ }
  }

  // ------------------------------------------------------------ ambience
  // Looping storm: rain hiss + wandering wind + slow sea swell,
  // with a distant thunderclap every half-minute or so.
  function startAmbience() {
    try {
      if (!ensure() || ambience) return;
      const nodes = [];

      function loop({ type, freq, q = 0.7, gain, lfoRate, lfoDepth, freqLfo = null }) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;
        src.playbackRate.value = 0.85 + Math.random() * 0.3;
        const filter = ctx.createBiquadFilter();
        filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
        const g = ctx.createGain();
        g.gain.value = 0;
        g.gain.linearRampToValueAtTime(gain, now() + 2.5); // fade in gently
        // Slow breathing on the gain.
        const lfo = ctx.createOscillator();
        lfo.frequency.value = lfoRate;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = lfoDepth;
        lfo.connect(lfoGain); lfoGain.connect(g.gain);
        if (freqLfo) { // and on the filter, for wind gusts
          const fLfo = ctx.createOscillator();
          fLfo.frequency.value = freqLfo.rate;
          const fGain = ctx.createGain();
          fGain.gain.value = freqLfo.depth;
          fLfo.connect(fGain); fGain.connect(filter.frequency);
          fLfo.start();
          nodes.push(fLfo);
        }
        src.connect(filter); filter.connect(g); g.connect(master);
        src.start(Math.random() * 1.5);
        lfo.start();
        nodes.push(src, lfo);
        return g;
      }

      loop({ type: 'highpass', freq: 2400, gain: 0.028, lfoRate: 0.13, lfoDepth: 0.010 }); // rain
      loop({ type: 'bandpass', freq: 520, q: 0.6, gain: 0.05, lfoRate: 0.07, lfoDepth: 0.028,
             freqLfo: { rate: 0.05, depth: 260 } });                                        // wind
      loop({ type: 'lowpass', freq: 320, gain: 0.085, lfoRate: 0.09, lfoDepth: 0.05 });      // sea

      ambience = { nodes };
      const scheduleThunder = () => {
        thunderTimer = setTimeout(() => {
          if (!ambience) return;
          play('thunder');
          scheduleThunder();
        }, 24000 + Math.random() * 26000);
      };
      scheduleThunder();
    } catch (e) { /* ambience is optional */ }
  }

  function toggleMute() {
    try {
      api.muted = !api.muted;
      if (ensure() && master) {
        master.gain.cancelScheduledValues(now());
        master.gain.linearRampToValueAtTime(api.muted ? 0 : 0.9, now() + 0.12);
      }
    } catch (e) { /* ignore */ }
    return api.muted;
  }
}
