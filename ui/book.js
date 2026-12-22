"use strict";
/* The screenplay on Home (2.0.0). Tim, 21 Dec 2026: "can we bring 3d, or book like animation to this site". The Suite is a script lying
   open on the desk: a spread for each department, real links on the pages, and sheets that bend as they turn. Turn with the
   arrows, the coloured tabs (a script's revision colours), the arrow keys, or by dragging a page.
   A turning sheet is a chain of narrow strips, each hinged on the one before, showing copies of the page; the pages at rest are
   ordinary, sharp, clickable HTML. */
const BOOK_SAYS = {
  Development: "A script lands on the desk. Read it, judge the deck, and decide who could play it.",
  Production: "Days, crew and places. What it takes to shoot, and what comes back for shooting there.",
  "Sales & Marketing": "Who will buy it, in which country, for how much, and which brands belong in it.",
  Finance: "The money that's in, the money that's missing, and whether it can close.",
  Creative: "Pictures and cuts. What the film looks like, and how it plays.",
};
const BOOK_TINT = ["#f4ecda", "#8fb4d8", "#e3a3b4", "#e8cf6a", "#93c08f"];          /* white, blue, pink, yellow, green */
let BOOK_AT = 0;                                                                    /* the spread you left it on, for this visit */

function screenplay(recent) {
  const groups = CAT.groups.map(g => ({ g, tools: CAT.tools.filter(t => t.menu !== false && t.group === g) })).filter(x => x.tools.length);
  let scene = 0;
  const spreads = groups.map(({ g, tools }, i) => {
    const last = (recent || []).filter(r => tools.some(t => t.id === r.tool)).slice(0, 2);
    const left = el("div", { class: "bkpg bkpg-l" }, el("span", { class: "no" }, i * 2 + 1), el("div", { class: "slug" }, `INT. ${g.toUpperCase()} - DAY`), el("p", { class: "act" }, BOOK_SAYS[g] || ""),
      last.length ? [el("p", { class: "act" }, "On the desk, still open:"), last.map(r => el("p", { class: "dlg" }, el("a", { href: `#/run/${r.tool}/${r.id}` }, r.title), el("small", {}, ago(r.created))))] : null);
    const right = el("div", { class: "bkpg bkpg-r" }, el("span", { class: "no" }, i * 2 + 2), tools.map(t => { const [c, label] = status(t);
      return el("a", { class: "sc", href: `#/tool/${t.id}` }, el("b", {}, el("i", {}, ++scene), t.name.toUpperCase()), el("span", {}, t.tagline), el("small", { class: c }, `(${label[0].toLowerCase()}${label.slice(1)})`)); }),
      i === groups.length - 1 ? el("div", { class: "fin" }, "FADE OUT.") : el("div", { class: "fin" }, "CUT TO:"));
    return { g, left, right };
  });
  const cover = el("div", { class: "bkpg bkpg-r cover" }, el("img", { src: "/ui/logo.png", alt: "" }), el("b", {}, "The Suite"), el("span", {}, "Open the script"));
  const inside = el("div", { class: "bkpg bkpg-l lining" });
  const L = el("div", { class: "side-l" }), R = el("div", { class: "side-r" }), leaf = el("div", { class: "leaf", "aria-hidden": "true" });
  const desk = el("div", { class: "book-in" }, el("div", { class: "book-shadow" }), el("div", { class: "bkpile bkpile-l" }), el("div", { class: "bkpile bkpile-r" }), L, R, leaf, el("div", { class: "gutter" }));
  const say = el("span", { class: "sr", role: "status" });
  const tabs = el("div", { class: "rev", role: "group", "aria-label": "Departments" }, spreads.map((s, i) => el("button", { type: "button", style: `--c:${BOOK_TINT[i % 5]}`, onclick: () => go(i) }, s.g)));
  const prev = el("button", { type: "button", class: "turn", "aria-label": "Previous department", onclick: () => go(at - 1) }, icon("arrow")), next = el("button", { type: "button", class: "turn", "aria-label": "Next department", onclick: () => go(at + 1) }, icon("arrow"));
  prev.firstChild.style.transform = "scaleX(-1)";
  const box = el("section", { class: "book", tabindex: "-1", "aria-label": "The Suite" }, el("div", { class: "book-view" }, desk), el("div", { class: "book-nav" }, prev, tabs, next), say);

  let at = -1, busy = false, raf = 0;                                               /* -1: closed */
  const N = 12, pageL = i => i < 0 ? null : spreads[i].left, pageR = i => i < 0 ? cover : i < spreads.length ? spreads[i].right : null;
  const rest = () => { put(L, pageL(at)); put(R, pageR(at)); leaf.replaceChildren(); leaf.style.display = "none"; L.style.visibility = at < 0 ? "hidden" : "";
    desk.style.setProperty("--open", at < 0 ? 0 : 1); desk.style.setProperty("--l", at < 0 ? 0 : (at + 1) / spreads.length); desk.style.setProperty("--r", at < 0 ? 1 : 1 - at / spreads.length); box.classList.toggle("closed", at < 0);
    [...tabs.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === at))); prev.disabled = at <= 0; next.disabled = at >= spreads.length - 1; };

  /* build the turning sheet: `front` faces you before the turn (it lies on the right), `back` after it (on the left) */
  /* `.full-page` is a full page wide: a page's margins are percentages of what holds it, so laid straight in a strip its text jumps to the corner */
  function sheet(front, back) {
    const hard = front === cover, n = hard ? 1 : N, lap = hard ? 0 : 1.6, W = R.clientWidth, w = W / n, strips = [];   /* the cover is one stiff board; `lap` hides the seams */
    const slice = (page, x, cls) => { const f = el("div", { class: "face " + cls }), c = page.cloneNode(true); c.querySelectorAll("a").forEach(a => a.removeAttribute("href"));
      f.append(el("div", { class: "full-page", style: `left:${-x}px;width:${W}px` }, c), el("i", { class: "shade" })); return f; };
    let host = leaf; leaf.replaceChildren();
    for (let k = 0; k < n; k++) { const s = el("div", { class: "strip", style: `width:${w + lap}px;left:${k ? w : 0}px` }); s.append(slice(front, k * w, "ff"), slice(back, W - (k + 1) * w - lap, "fb")); host.append(s); strips.push(s); host = s; }
    leaf.style.display = "";
    return t => { const lift = Math.sin(Math.PI * t), bend = hard ? 0 : lift * 62, base = -180 * t + (hard ? 0 : bend * .5 * (1 - t) - bend * .5 * t); let a = base;
      strips.forEach((s, k) => { const d = k ? (bend * (t < .5 ? 1 : -1) * Math.abs(1 - 2 * t) ** .4 * -1) / N : 0, ang = k ? d : base; a = k ? a + d : base; s.style.transform = `rotateY(${ang}deg)`;
        const lit = Math.cos((a + 90) * Math.PI / 180); s.children[0].lastChild.style.opacity = Math.max(0, Math.min(.62, .06 + (1 - Math.abs(Math.cos(a * Math.PI / 180))) * .5)); s.children[1].lastChild.style.opacity = Math.max(0, Math.min(.6, (1 - Math.abs(Math.cos(a * Math.PI / 180))) * .46 + (lit < 0 ? .05 : 0))); });
      desk.style.setProperty("--lift", lift); };
  }
  /* one turn from spread a to spread b, as a function of t (0 to 1); the pages underneath are put in place first */
  function turn(a, b) {
    const fwd = b > a, front = pageR(fwd ? a : b), back = pageL(fwd ? b : a) || inside, set = sheet(front, back);
    put(L, pageL(fwd ? a : b)); put(R, pageR(fwd ? b : a)); L.style.visibility = (fwd ? a : b) < 0 ? "hidden" : ""; leaf.style.display = "";
    const f = t => { set(fwd ? t : 1 - t); if (a < 0 || b < 0) desk.style.setProperty("--open", a < 0 ? t : 1 - t); }; f(0); return f;
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function run(f, from, to, ms) { return new Promise(res => { const t0 = performance.now(); const tick = n => { const p = Math.min(1, (n - t0) / ms); f(from + (to - from) * ease(p)); if (p < 1) raf = requestAnimationFrame(tick); else res(); }; raf = requestAnimationFrame(tick); }); }
  async function go(i, quick) {
    if (busy || i === at || i < 0 || i >= spreads.length) return;
    if (calmNow() || !box.isConnected) { at = i; BOOK_AT = i; rest(); return; }
    busy = true; const dir = i > at ? 1 : -1, steps = Math.abs(i - at);
    while (at !== i) { await run(turn(at, at + dir), 0, 1, quick || steps > 1 ? 520 : at < 0 ? 1300 : 900); at += dir; rest(); }
    BOOK_AT = i; busy = false; say.textContent = `${spreads[i].g}: ${groups[i].tools.map(t => t.name).join(", ")}`;
  }
  /* drag a page across; letting go finishes it or lets it fall back */
  desk.addEventListener("pointerdown", e => {
    if (busy || calmNow() || e.button || e.pointerType === "touch") return; const r = desk.getBoundingClientRect(), right = e.clientX > r.left + r.width / 2, to = at < 0 ? 0 : at + (right ? 1 : -1);
    if (at < 0) { go(BOOK_AT); return; } if (to < 0 || to >= spreads.length) return;
    let f = null, t = 0; const x0 = e.clientX, span = r.width * .86;
    const move = m => { const dx = (m.clientX - x0) * (right ? -1 : 1); if (!f) { if (dx < 8) return; f = turn(at, to); busy = true; box.classList.add("held"); getSelection().removeAllRanges(); } t = Math.max(0, Math.min(1, dx / span)); f(t); };
    const up = async () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (!f) return; const on = t > .28; await run(f, t, on ? 1 : 0, 480);
      if (on) { at = to; BOOK_AT = at; } rest(); busy = false; setTimeout(() => box.classList.remove("held"), 30); };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });
  desk.addEventListener("dragstart", e => e.preventDefault());
  desk.addEventListener("click", e => { if (box.classList.contains("held")) { e.preventDefault(); e.stopPropagation(); } }, true);
  box.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); } });
  box.addEventListener("pointermove", e => { if (calmNow() || e.pointerType === "touch") return; const r = box.getBoundingClientRect(); desk.style.setProperty("--ty", `${((e.clientX - r.left) / r.width - .5) * 5}deg`); desk.style.setProperty("--tx", `${((e.clientY - r.top) / r.height - .5) * -4}deg`); });
  rest(); if (calmNow()) { at = BOOK_AT; rest(); }
  else { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); setTimeout(() => { if (at < 0 && box.isConnected) go(BOOK_AT, BOOK_AT > 0); }, 350); } }, { threshold: .45 }); io.observe(box); }
  return box;
}
