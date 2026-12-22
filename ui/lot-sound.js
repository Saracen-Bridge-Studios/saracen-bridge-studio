/* Sound for the way in (2.4.0): off until someone asks for it. Everything is played by the browser itself, note by note, from this file:
   an original eight-bar arrival, the gate's motor, and the fireworks. Nothing is downloaded and no recording is used. */
export function lotSound(ctx) {
  const out = ctx.createGain(), room = ctx.createConvolver(), wet = ctx.createGain(), hold = ctx.createDynamicsCompressor(); out.gain.value = .55; wet.gain.value = .5; hold.threshold.value = -12; out.connect(hold); hold.connect(ctx.destination); room.connect(wet); wet.connect(out);
  const n = ctx.sampleRate * 2.6 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); } room.buffer = ir;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), env = (at, up, peak, len, down) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + up); g.gain.setValueAtTime(peak, at + Math.max(up, len)); g.gain.exponentialRampToValueAtTime(.0001, at + Math.max(up, len) + down); g.connect(out); g.connect(room); return g; };
  const tone = (m, at, len, k, type = "sawtooth", up = .08, down = .5, cut = 1800) => { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(cut * .35, at); f.frequency.linearRampToValueAtTime(cut, at + Math.min(len, .7)); f.connect(env(at, up, k, len, down)); for (const d of type === "sine" ? [0] : [-7, 6]) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = d; o.connect(f); o.start(at); o.stop(at + len + down + .1); } };
  const hiss = (at, len, k, type, f0, f1, up = .01) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + len); s.connect(f); f.connect(env(at, up, k, up, len)); s.start(at, Math.random()); s.stop(at + len + .2); };
  const drum = (at, k, m = 36) => { const o = ctx.createOscillator(); o.frequency.setValueAtTime(hz(m + 7), at); o.frequency.exponentialRampToValueAtTime(hz(m), at + .09); o.connect(env(at, .004, k, .02, .7)); o.start(at); o.stop(at + 1); hiss(at, .12, k * .3, "lowpass", 900, 200); };
  const bell = (m, at, k) => { tone(m, at, .02, k, "sine", .004, 1.3, 9000); tone(m + 12, at, .02, k * .35, "sine", .004, .7, 9000); };
  return {
    /* the marquee coming on: soft clicks and one warm chord */
    arrive() { const t = ctx.currentTime + .05; [48, 55, 64, 71].forEach((m, i) => tone(m, t + i * .12, 1.6, .045, "triangle", .5, 1.8, 1400)); [76, 79, 83, 88].forEach((m, i) => bell(m, t + .5 + i * .13, .035)); },
    no() { const t = ctx.currentTime; tone(45, t, .16, .1, "square", .005, .08, 500); tone(44, t + .22, .24, .1, "square", .005, .12, 500); },
    /* s: how much shorter than the full ride */
    ride(s = 1) {
      const t = ctx.currentTime + .02, at = b => t + b * s; hiss(t, .06, .5, "highpass", 2600, 1800); drum(t, .3, 44);                               /* the clapper */
      hiss(at(.35), 1.7 * s, .05, "bandpass", 180, 320, .2); for (let i = 0; i < 14; i++) drum(at(.4 + i * .085), .05 + i * .016, 33);                       /* the gate, over a drum roll */
      const bars = [[1.6, 1.15, [36, 48, 55, 60, 64]], [2.8, 1.1, [41, 48, 57, 60, 65]], [3.95, 1.0, [43, 50, 55, 62, 67]], [5.0, 2.2, [36, 48, 55, 64, 72]]]; for (const [b, len, ch] of bars) { ch.forEach((m, i) => tone(m, at(b), len * s, i ? .05 : .11, "sawtooth", .07, i ? .5 : .7, 1500 + b * 380)); drum(at(b), .5, 36); }
      [[1.6, 67, .5], [2.15, 72, .3], [2.5, 74, .28], [2.8, 76, .6], [3.45, 77, .45], [3.95, 79, .5], [4.5, 83, .42], [5.0, 84, 2.1]].forEach(([b, m, len]) => { tone(m, at(b), len * s, .075, "sawtooth", .03, .35, 3400); tone(m - 12, at(b), len * s, .05, "sawtooth", .03, .35, 2400); });       /* the tune, on brass */
      for (let i = 0; i < 16; i++) bell([84, 88, 91, 96, 95, 91, 88, 91][i % 8], at(5.05 + i * .1), .03); for (const b of [1.4, 1.8, 2.4, 3.1, 3.5, 4.0, 4.5, 4.9, 5.3, 5.6, 5.9]) { const q = at(b); hiss(q, 1.1, .1, "lowpass", 420, 60, .004); for (let i = 0; i < 9; i++) hiss(q + .35 + Math.random() * .8, .03, .035, "highpass", 3800, 2600, .002); }
      out.gain.setValueAtTime(.55, at(6.3)); out.gain.exponentialRampToValueAtTime(.001, at(6.9) + .5);
    },
  };
}
