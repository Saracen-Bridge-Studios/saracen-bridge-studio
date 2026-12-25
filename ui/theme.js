/* Motion, decided before anything is drawn. It plays for everyone unless they press "Animations off" (sign-in page, Home) or pick Still in Settings
   (2.4.3, Tim, 22 Dec 2026: "I want everyone to see the animations by default"). When the computer itself asks for less motion (Windows:
   Animation effects off), `os` is true and the page offers the stop button instead of deciding for them. */
window.SB_MOTION = (() => {
  let pref = "auto"; try { const v = localStorage.getItem("sb-motion"); if (v === "full" || v === "still") pref = v; } catch (e) { /* storage is off */ }
  const os = matchMedia("(prefers-reduced-motion: reduce)").matches, calm = pref === "still"; document.documentElement.classList.toggle("calm", calm); return { pref, os, calm };
})();
/* 2.4.5 (Tim, 25 Dec 2026: "can we have a happy holidays message on the studio"): the gate's sign and the greetings say it from
   24 December to 1 January, by the visitor's own clock, and go back to normal by themselves. */
window.SB_HOLIDAY = (d => { const m = d.getMonth(), n = d.getDate(); return (m === 11 && n >= 24) || (m === 0 && n === 1) ? "Happy holidays" : ""; })(new Date());
/* 2.3.0: the Studio's themes. Loaded in the head, before anything is drawn, so a page never flashes the wrong colours.
   The colours themselves are in studio.css (html[data-theme=...]); this keeps the list, the choice, and what the 3D bridge and Jonny wear. */
window.SB_THEME = (() => {
  const list = [
  ["white", "Matte black & fluorescent white", "#050505", "#111112", "#fafdff", "#c4ccd4"],
  ["classic", "Classic gold & purple", "#0e0e0e", "#0e0e0e", "#f2c04d", "#6b3fb4"],
  ["noir", "Matte black & champagne", "#0a0a0a", "#171615", "#dac08c", "#a998bd"],
  ["graphite", "Graphite & platinum", "#101113", "#1c1e21", "#d6d9dd", "#aeb6c4"],
  ["aubergine", "Aubergine & gold", "#0f0a14", "#1e1527", "#dfc083", "#c0a2e0"],
  ["midnight", "Midnight blue & brass", "#080c13", "#121a27", "#d8b980", "#8fabd1"],
  ["bottle", "Bottle green & old gold", "#080d0b", "#111d18", "#d3ba7d", "#94bba6"],
  ["oxblood", "Oxblood & champagne", "#0d0808", "#201213", "#dcbd92", "#c98f8b"]
  ].map(([id, name, page, panel, accent, jewel]) => ({ id, name, page, panel, accent, jewel }));
  /* metal: the bridge and his trim; warm: the lamps; far: light behind; sky and glow: over the water; body and cloth: his slate and bow tie */
  const three = {
    noir: { metal: "#cda768", warm: "#ffe6bd", far: "#6a5a86", sky: [.03, .02, .05], glow: [.3, .17, .07], body: "#17131c", cloth: "#4b3270", satin: 1 },
    white: { metal: "#dfe5ea", warm: "#f2f8ff", far: "#c9dcf2", sky: [.03, .035, .042], glow: [.34, .38, .43], body: "#0d0d0f", cloth: "#f2f5f8", paper: "#eef3f7", satin: 1 },
    graphite: { metal: "#b4bac2", warm: "#eef2f8", far: "#8794a8", sky: [.03, .036, .05], glow: [.2, .22, .26], body: "#1b1d21", cloth: "#7f8894", paper: "#e6e9ed", satin: 1 },
    aubergine: { metal: "#cfa65f", warm: "#ffe0a8", far: "#8a52dc", sky: [.06, .018, .16], glow: [.38, .16, .06], body: "#21142f", cloth: "#6f42ad", satin: 1 },
    midnight: { metal: "#c49a57", warm: "#ffe0ac", far: "#3f74c8", sky: [.01, .04, .13], glow: [.38, .19, .05], body: "#111c2e", cloth: "#2f5b99", satin: 1 },
    bottle: { metal: "#b99c57", warm: "#ffe9b4", far: "#3c9a72", sky: [.008, .06, .038], glow: [.32, .2, .05], body: "#10211a", cloth: "#2c7354", satin: 1 },
    oxblood: { metal: "#cfa677", warm: "#ffe0bd", far: "#b0444a", sky: [.1, .012, .016], glow: [.4, .15, .06], body: "#241214", cloth: "#8a2f35", satin: 1 },
  };
  const known = id => list.some(t => t.id === id);
  let now = "white";   /* Tim, 22 Dec 2026: "Make number three the default" */
  try { const v = localStorage.getItem("sb-theme"); if (known(v)) now = v; } catch (e) { /* storage is off: the default */ }
  const wear = () => { const h = document.documentElement; if (now === "classic") h.removeAttribute("data-theme"); else h.dataset.theme = now; const m = document.querySelector("meta[name=theme-color]"); if (m) m.content = list.find(t => t.id === now).page; };
  wear();
  return { list, get id() { return now; }, get three() { return three[now] || null; },
    set(id) { if (!known(id)) return; now = id; try { localStorage.setItem("sb-theme", id); } catch (e) { /* lasts until the page closes */ } wear(); dispatchEvent(new CustomEvent("sb-theme")); } };
})();
