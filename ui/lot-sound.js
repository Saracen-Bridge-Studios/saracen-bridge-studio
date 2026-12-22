/* Sound for the way in, off until someone asks for it. 2.4.2 (Tim, 22 Dec 2026: "i weanted more magical maybe something like a cello and a calssical
   piece"): Bach's Prelude in G for solo cello plays at the gate and goes round; when the gate opens the strings and harp join it and it comes home.
   The three pieces are made by scripts/build_music.py. Behind them, the slate's clap and the fireworks, far off. */
const ROUND = 38.3431;   /* the gate piece starts again here, while its last note is still ringing */
export function lotSound(ctx) {
  const out = ctx.createGain(), at = () => ctx.currentTime, kept = {}; out.gain.value = .8; out.connect(ctx.destination);
  const piece = name => kept[name] = kept[name] || fetch(`/ui/music/${name}.m4a`).then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b));
  const play = (buf, when, to) => { const s = ctx.createBufferSource(); s.buffer = buf; s.connect(to); s.start(when); return s; };
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const puff = (when, len, k, type, f0, f1) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(f0, when); f.frequency.exponentialRampToValueAtTime(f1, when + len); g.gain.setValueAtTime(k, when); g.gain.exponentialRampToValueAtTime(.0001, when + len); s.connect(f); f.connect(g); g.connect(out); s.start(when); s.stop(when + len); };
  let bed = null, timer = 0;
  return {
    /* have the ride ready before it is needed */
    async arrive() {
      if (bed) return; const g = bed = ctx.createGain(); g.gain.setValueAtTime(.0001, at()); g.connect(out);
      const buf = await piece("gate"); piece("ride").catch(() => {}); piece("ride-short").catch(() => {}); if (bed !== g) return; g.gain.setValueAtTime(.0001, at()); g.gain.exponentialRampToValueAtTime(.8, at() + .5);
      const round = when => { if (bed !== g) return; play(buf, when, g); timer = setTimeout(() => round(when + ROUND), (when + ROUND - at() - 4) * 1000); }; round(at() + .05);
    },
    /* a wrong password: the music drops back for a moment */
    no() { if (bed) { const t = at(); bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(.12, t, .06); bed.gain.setTargetAtTime(.8, t + 1.3, .5); } },
    ride(short) {
      const t = at(), g = bed; bed = null; clearTimeout(timer); if (g) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(.0001, t, .22); }
      puff(t, .05, .35, "highpass", 2400, 1500); piece(short ? "ride-short" : "ride").then(b => play(b, Math.max(at(), t + .05), out)).catch(() => {});
      for (const b of short ? [1.5, 2.1, 2.6, 3.0] : [1.6, 2.4, 3.3, 4.1, 4.7, 5.2, 5.6]) puff(t + b, .9, .10, "lowpass", 260, 50);
    },
    fade(s = .6) { const t = at(); out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(.0001, t + s); },
  };
}
