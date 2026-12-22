/* Sound for the way in. Since 2.4.4 it plays for everyone (Tim, 22 Dec 2026: "No music though"), rising quietly from the first click or key, with
   Mute beside it. 2.4.2 (Tim, 22 Dec 2026: "maybe something like a cello and a calssical piece", then "this is
   heavily synthised and not doing it justice"): the Prelude from Bach's first Cello Suite, a real recording by Philip Milman (ui/music/CREDITS.txt).
   The whole piece plays at the gate; when the gate opens it goes to its own last bars, timed so the final chord lands as you reach the bridge. */
const LEVEL = .5;
export function lotSound(ctx) {
  const out = ctx.createGain(), at = () => ctx.currentTime, kept = {}; out.gain.value = .8; out.connect(ctx.destination);
  const piece = name => kept[name] = kept[name] || fetch(`/ui/music/${name}.m4a`).then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b));
  const play = (buf, when, to) => { const s = ctx.createBufferSource(); s.buffer = buf; s.connect(to); s.start(when); return s; };
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const puff = (when, len, k, type, f0, f1) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(f0, when); f.frequency.exponentialRampToValueAtTime(f1, when + len); g.gain.setValueAtTime(k, when); g.gain.exponentialRampToValueAtTime(.0001, when + len); s.connect(f); f.connect(g); g.connect(out); s.start(when); s.stop(when + len); };
  let bed = null, reel = null;
  return {
    /* the long piece is streamed, not loaded whole; the two endings are made ready behind it */
    async arrive() {
      if (bed) return; const g = bed = ctx.createGain(); g.gain.value = .0001; g.connect(out);
      reel = new Audio("/ui/music/gate.m4a"); reel.loop = true; ctx.createMediaElementSource(reel).connect(g); 
      try { await reel.play(); if (bed === g) g.gain.setTargetAtTime(LEVEL, at(), 1.4); } catch (e) { bed = reel = null; throw e; } piece("ride").catch(() => {});
    },
    /* a wrong password: the music drops back for a moment */
    no() { if (bed) { const t = at(); bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(.12, t, .06); bed.gain.setTargetAtTime(LEVEL, t + 1.3, .5); } },
    ride() {
      const t = at(), g = bed, r = reel; bed = reel = null; if (g) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(.0001, t, .12); setTimeout(() => r && r.pause(), 1200); }
      puff(t, .05, .35, "highpass", 2400, 1500); piece("ride").then(b => play(b, Math.max(at(), t + .1), out)).catch(() => {});
      for (const b of [1.6, 2.4, 3.3, 4.1, 4.7, 5.2, 5.6]) puff(t + b, .9, .05, "lowpass", 220, 50);
    },
    stop() { if (reel) reel.pause(); },
    fade(s = .6) { const t = at(); out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(.0001, t + s); },
  };
}
