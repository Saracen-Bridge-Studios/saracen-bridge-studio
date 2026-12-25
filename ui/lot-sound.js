/* Sound for the way in: the Prelude from Bach's first Cello Suite, a real recording by Philip Milman (ui/music/CREDITS.txt). It plays for everyone
   unless muted (Tim, 22 Dec 2026: "No music though"). When the gate opens it goes to its own last bars, timed so the final chord lands as the drive ends.
   2.4.9 (Tim, 25 Dec: "the sound still cuts out and only works half the time"): both pieces are fetched whole and made ready while the page loads, and the
   music is already set to play on a clock that stands still until the browser allows sound. The first touch of any kind starts the clock, so nothing has to
   be ready "in time" any more; and every later touch checks the clock is still running. */
const LEVEL = .4;
export function gateMusic({ on = true } = {}) {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  let ctx = null, out = null, bed = null, phase = "gate", want = on, noise = null; const ready = {}, at = () => ctx.currentTime;
  const piece = name => ready[name] = ready[name] || (async () => {
    for (let go = 0; ; go++) try { const r = await fetch(`/ui/music/${name}.m4a`); if (!r.ok) throw new Error(name); return await ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { if (go > 1) { ready[name] = null; throw e; } await new Promise(k => setTimeout(k, 400)); }
  })();
  const to = (g, v, s) => { const t = at(); if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(t); else { const now = g.gain.value; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(now, t); } g.gain.linearRampToValueAtTime(v, t + s); };
  const play = (buf, g, { loop = false, from = 0 } = {}) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = loop; s.connect(g); s.start(at(), from); return s; };
  const puff = (when, len, k, type, f0, f1) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(f0, when); f.frequency.exponentialRampToValueAtTime(f1, when + len); g.gain.setValueAtTime(k, when); g.gain.exponentialRampToValueAtTime(.0001, when + len); s.connect(f); f.connect(g); g.connect(out); s.start(when); s.stop(when + len + .05); };
  const set = () => {
    if (ctx) return; ctx = new AC({ latencyHint: "playback" }); out = ctx.createGain(); out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    piece("ride").catch(() => {}); piece("gate").then(b => { if (phase !== "gate" || bed) return; bed = ctx.createGain(); bed.gain.value = 0; bed.connect(out); bed.reel = play(b, bed, { loop: true }); bed.gain.linearRampToValueAtTime(LEVEL, at() + 1.6); }).catch(() => {});
  };
  const wake = () => { if (want && ctx && ctx.state !== "running") ctx.resume().catch(() => {}); };
  /* a touch on glass only counts as it lifts, a mouse as it goes down: listen for both, for as long as the page is open */
  for (const w of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) addEventListener(w, wake, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  if (want) set();
  return {
    get on() { return want; }, get running() { return !!ctx && ctx.state === "running"; },
    /* Mute turns it down and stops the clock; it goes on from the same place */
    turn(v) { want = v; if (v) { set(); wake(); to(out, 1, .25); } else if (ctx) { to(out, 0, .12); setTimeout(() => { if (!want) ctx.suspend().catch(() => {}); }, 200); } },
    /* a wrong password: the music drops back for a moment */
    no() { if (bed) { to(bed, LEVEL * .25, .15); const t = at(); bed.gain.setValueAtTime(LEVEL * .25, t + 1.3); bed.gain.linearRampToValueAtTime(LEVEL, t + 2.4); } },
    ride() {
      if (!want || phase === "ride") return; phase = "ride"; set(); wake(); const t = at(), old = bed; bed = null; if (old) { to(old, 0, .7); old.reel.stop(t + .8); }
      puff(t, .05, .35, "highpass", 2400, 1500); for (const b of [1.6, 2.4, 3.3, 4.1, 4.7, 5.2, 5.6]) puff(t + b, .9, .05, "lowpass", 220, 50);
      /* late for any reason, it joins where it should be by now, so the end still lands with the drive */
      piece("ride").then(b => { const late = at() - t; if (late > b.duration - 1) return; const g = ctx.createGain(); g.gain.value = 0; g.connect(out); play(b, g, { from: late }); g.gain.linearRampToValueAtTime(.8, at() + .2); }).catch(() => {});
    },
    fade(s = .5) { if (ctx) to(out, 0, s); },
  };
}
