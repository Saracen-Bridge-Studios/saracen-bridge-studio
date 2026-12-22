/* The Lounge (2.5.0). Tim, 22 Dec 2026: "maybe we should have a lounge feature where music like that plays softly in the background while you work with a
   volume and mute toggle". One quiet player for the whole Studio: it lives outside the pages, so it plays on as you move between them, and it remembers
   the volume, mute and whether it was playing in this browser. The volume goes through Web Audio because an iPad ignores a player's own volume.
   To add music: put the file in ui/music, a line in LIST, and its credit in ui/music/CREDITS.txt. */
(() => {
  const LIST = [
    { file: "gate", title: "Cello Suite No. 1, Prelude", by: "Bach", credit: "Philip Milman, CC BY 3.0" },
  ];
  const KEY = "sb-lounge", REST = 5000, AC = window.AudioContext || window.webkitAudioContext; let kept = {}; try { kept = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* first time */ }
  let on = false, vol = Number.isFinite(kept.vol) ? Math.max(0, Math.min(1, kept.vol)) : .5, mute = !!kept.mute, i = LIST.findIndex(t => t.file === kept.track), low = false, ctx = null, gain = null, reel = null, rest = 0, trouble = "";
  if (i < 0) i = 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ on, vol, mute, track: LIST[i].file })); } catch (e) { /* only for now */ } }, tell = () => dispatchEvent(new Event("sb-lounge"));
  /* soft by design: full on the slider is still background music; squared, so each step sounds like the same step */
  const level = (s = .25) => { if (gain) gain.gain.setTargetAtTime(mute || !on ? 0 : vol * vol * .7 * (low ? .25 : 1), ctx.currentTime, s); };
  const chan = "BroadcastChannel" in window ? new BroadcastChannel(KEY) : null, me = Math.random();
  const load = () => { reel.src = `/ui/music/${LIST[i].file}.m4a`; };
  const make = () => {
    if (ctx) return; ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); reel = new Audio(); reel.preload = "auto"; ctx.createMediaElementSource(reel).connect(gain); load();
    reel.addEventListener("ended", () => { clearTimeout(rest); rest = setTimeout(() => { if (on) L.next(); }, REST); });      // a breath between pieces
    reel.addEventListener("error", () => { if (!on) return; on = false; trouble = "The music couldn't load. Check the connection and press Play."; tell(); });
  };
  const L = window.SB_LOUNGE = {
    get on() { return on; }, get vol() { return vol; }, get mute() { return mute; }, get track() { return LIST[i]; }, get many() { return LIST.length > 1; }, get trouble() { return trouble; }, can: !!AC,
    async play() {
      if (!AC) return; trouble = ""; clearTimeout(rest); on = true; make(); if (reel.error) load();
      try { if (ctx.state !== "running") ctx.resume().catch(() => {}); await reel.play(); if (!on) return; level(1.2); if (chan) chan.postMessage(me); if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: LIST[i].title, artist: LIST[i].by, album: "The Lounge" }); }
      catch (e) { if (e.name === "AbortError") return; on = false; if (e.name !== "NotAllowedError") trouble = "The music couldn't start. Press Play to try again."; }
      save(); tell();
    },
    pause(quiet) { on = false; clearTimeout(rest); if (ctx) { level(.12); setTimeout(() => { if (!on) reel.pause(); }, 450); } if (!quiet) save(); tell(); },
    toggle() { return on ? L.pause() : L.play(); },
    next() { i = (i + 1) % LIST.length; if (reel) { reel.pause(); load(); } save(); return L.play(); },
    volume(v) { vol = Math.max(0, Math.min(1, v)); if (vol > 0) mute = false; level(.05); save(); tell(); },
    hush() { mute = !mute; level(.08); save(); tell(); },
  };
  if (!AC) return;
  if (chan) chan.onmessage = e => { if (e.data !== me && on) L.pause(true); };                                                   // one Studio tab plays at a time
  /* anything else making sound in the Studio comes first */
  const sync = () => { low = [...document.querySelectorAll("video, audio")].some(m => !m.paused && !m.muted && !m.ended); level(.3); };
  for (const w of ["play", "pause", "ended", "volumechange"]) document.addEventListener(w, sync, true); addEventListener("hashchange", () => setTimeout(sync, 400));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && on && ctx && ctx.state !== "running") ctx.resume().catch(() => {}); });
  if ("mediaSession" in navigator) for (const [k, f] of [["play", () => L.play()], ["pause", () => L.pause()], ["nexttrack", () => L.next()]]) try { navigator.mediaSession.setActionHandler(k, f); } catch (e) { /* not on this browser */ }
  /* left playing last time: a browser allows sound only after a touch, so it comes back with the first click or key */
  if (kept.on) { const go = ev => { for (const w of ["pointerup", "keydown"]) removeEventListener(w, go, true); if (!on && !(ev.target.closest && ev.target.closest(".lounge-btn, .lounge-pop"))) L.play(); }; for (const w of ["pointerup", "keydown"]) addEventListener(w, go, true); }
})();
