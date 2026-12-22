/* Jonny in real 3D (2.1.0). Tim, 21 Dec 2026: "Could we animate Johnny more ... make this magical. It's Hollywood".
   An original character: the Studio's cartoon clapperboard, now lacquer, gold, white gloves and a bow tie. Everything he does is a set
   of target poses; every joint is a spring chasing its target, so he anticipates, overshoots and settles instead of sliding.
   One figure for the whole Studio: he is moved between the corner of the page and his chat, never drawn twice.
   The drawn Jonny (jonSvg in studio.js) stays for small icons, for Motion: Still, and for machines that can't draw this. */
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, DirectionalLight,
  DoubleSide, DynamicDrawUsage, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, PointLight, Points, Scene, ShaderMaterial, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3, WebGLRenderer,
} from "three";

const { sin, cos, abs, max, min, PI, hypot, random } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
const TALL = 3.55, PADX = 1.15, PADY = .7;          /* his height in the frame, and how far the picture reaches past the frame */

/* how he stands when nothing is happening. h: hands, f: feet, c: curl of the fingers (0 open, 1 fist) */
const REST = { x: 0, y: 0, rx: 0, ry: 0, rz: 0, sq: 0, clap: .1, lhx: -1.42, lhy: -.52, lhz: .3, lr: .2, lc: .35, rhx: 1.42, rhy: -.52, rhz: .3, rr: -.2, rc: .35, pt: 0,
  lfx: -.42, lfy: 0, rfx: .42, rfy: 0, bl: 0, br: 0, tl: 0, tr: 0, eye: 1, smile: 1, open: 0, wide: 1.12, gx: 0, gy: 0, lite: 0 };
/* stiffness and damping: low damping overshoots. The clapper is the loosest thing on him, so it follows through. */
const FEEL = { clap: [260, 13], sq: [340, 15], lhx: [150, 15], lhy: [150, 15], rhx: [150, 15], rhy: [150, 15], x: [120, 20], y: [260, 20], rz: [130, 13], ry: [80, 13], rx: [120, 15], eye: [600, 40],
  open: [900, 48], wide: [500, 36], smile: [180, 22], bl: [260, 17], br: [260, 17], lfy: [420, 34], rfy: [420, 34], lfx: [260, 28], rfx: [260, 28], gx: [420, 36], gy: [420, 36], lite: [16, 8] }, SOFT = [170, 20];

/* what he keeps doing: t is seconds, a the pose to change */
const MOODS = {
  idle(t, a, s) {
    const b = sin(t * 1.55); a.y = b * .022; a.sq = b * .012; a.rz = sin(t * .62) * .028; a.lhy += b * .035; a.rhy -= b * .035; a.lhx += sin(t * .8) * .03; a.rhx += sin(t * .74) * .03; a.clap = .1 + max(0, sin(t * .5)) * .05;
    a.ry = s.gx * .34; a.rx = -s.gy * .12;
  },
  listen(t, a, s) { MOODS.idle(t, a, s); a.rz = .1; a.ry = -.22; a.bl = .07; a.br = .1; a.eye = 1.08; a.lhx = -.62; a.lhy = -.62; a.lhz = .72; a.rhx = .62; a.rhy = -.66; a.rhz = .72; a.lc = a.rc = .6; a.y += bump(t % 2.6, 0, .5) * -.04; },
  think(t, a) {
    a.rz = -.07 + sin(t * .9) * .03; a.ry = -.24; a.y = sin(t * 1.8) * .02; a.gx = -.55 + sin(t * .7) * .35; a.gy = .75; a.rhx = .42; a.rhy = -.62 + sin(t * 3.4) * .03; a.rhz = .82; a.rc = .75; a.rr = 1.3; a.lhx = -.35; a.lhy = -.98; a.lhz = .72; a.lr = -1.1; a.lc = .6;
    a.bl = .02; a.br = .15; a.tr = -.18; a.smile = .1; a.wide = .62; a.clap = .1 + .13 * (1 - abs(sin(t * 1.9))); a.rfy = max(0, sin(t * 6.2)) * .07;
  },
  talk(t, a, s) {
    /* big, open, hand-over-hand showman: the hands lead on alternate phrases */
    const p = sin(t * 1.35), q = sin(t * 2.7 + .6), up = max(0, p), dn = max(0, -p); a.y = abs(sin(t * 2.7)) * .04; a.rz = p * .055; a.ry = p * .2 + s.gx * .1; a.rx = q * .03;
    a.rhx = 1.36 + up * .28; a.rhy = -.42 + up * .72 + q * .07; a.rhz = .5; a.rr = -.45 - up * .5; a.rc = .08; a.lhx = -1.36 - dn * .28; a.lhy = -.42 + dn * .72 - q * .07; a.lhz = .5; a.lr = .45 + dn * .5; a.lc = .08;
    a.bl = .05 + dn * .07; a.br = .05 + up * .07; a.clap = .1 + abs(q) * .06; a.smile = .9;
  },
  concern(t, a) { a.y = -.03; a.rz = .05; a.sq = -.02; a.rx = .06; a.tl = .42; a.tr = -.42; a.bl = .03; a.br = .03; a.smile = -.55; a.wide = .75; a.lhx = -.34; a.lhy = -.62; a.lhz = .8; a.rhx = .34; a.rhy = -.6; a.rhz = .82; a.lr = -.7; a.rr = .7; a.lc = a.rc = .6; a.clap = .03; a.gy = -.1; },
};
/* one-off bits of business: [seconds, (t, pose, stage)] laid over whatever mood he's in */
const ACTS = {
  enter: [2.5, (t, a) => {                                   /* struts in from the right, turns to face you, plants it */
    const p = ease(t / 1.45), w = t < 1.45, s = t * 11.5; a.x = mix(4.6, 0, p); a.ry = w ? -.85 : 0; a.rz = w ? sin(s) * .09 : 0; a.y = w ? abs(cos(s)) * .1 : 0;
    if (w) { a.lfx = -.42 + sin(s) * .34; a.rfx = .42 - sin(s) * .34; a.lfy = max(0, cos(s)) * .26; a.rfy = max(0, -cos(s)) * .26; a.lhx = -1.2 + sin(s) * .3; a.rhx = 1.2 + sin(s) * .3; a.lhy = -.45; a.rhy = -.45; a.gx = -.8; a.smile = 1; }
    else { a.sq = bump(t, 1.45, 1.75) * -.12; const o = bump(t, 1.6, 2.5); a.lhx = -1.62; a.rhx = 1.62; a.lhy = mix(-.5, .5, o); a.rhy = mix(-.5, .5, o); a.lc = a.rc = 0; a.smile = 1; a.open = .35 * o; }
  }],
  bow: [1.9, (t, a) => { const k = ease(t / .45) * (1 - ease((t - 1.15) / .6)); a.rx = .62 * k; a.y = -.12 * k; a.rhx = mix(1.42, .3, k); a.rhy = mix(-.52, -.72, k); a.rhz = .85; a.rr = .9 * k; a.lhx = mix(-1.42, -1.75, k); a.lhy = mix(-.52, .15, k); a.lhz = -.1; a.eye = 1 - .9 * k; a.clap = .1 + .3 * k; a.smile = 1; }],
  snap: [.95, (t, a, s) => {                                 /* lift the clapper right up, hold it, bring it down: clack */
    const up = ease(t / .3); if (t < .46) { a.clap = .1 + .85 * up; a.sq = .05 * up; a.y = .03 * up; a.bl = a.br = .14 * up; a.eye = 1.12; a.open = .3 * up; a.wide = .8; } else { a.clap = 0; a.sq = -.09 * (1 - ease((t - .46) / .3)); a.smile = 1; a.eye = t < .62 ? .1 : 1; }
    if (t >= .5 && !s.hit) { s.hit = true; s.burst(-.1, 1.02, 34, 1); s.on("clap"); }
  }],
  wave: [2.1, (t, a) => { const k = ease(t / .3) * (1 - ease((t - 1.75) / .35)); a.rhx = mix(1.42, 1.5 + sin(t * 13) * .2, k); a.rhy = mix(-.52, .86, k); a.rhz = .4; a.rr = -(.1 + sin(t * 13) * .42) * k; a.rc = 0; a.rz = .07 * k; a.br = .12 * k; a.bl = .1 * k; a.smile = 1; a.open = .3 * k; }],
  hop: [1.35, (t, a, s) => {                                 /* crouch, jump, arms up, land, settle */
    const air = bump(t, .22, .74); a.y = t < .22 ? -.16 * ease(t / .2) : .62 * air; a.sq = t < .22 ? -.13 * ease(t / .2) : t < .5 ? .11 : t > .74 && t < .92 ? -.15 : 0; a.lfy = a.rfy = air * .5; a.lfx = -.42 - air * .16; a.rfx = .42 + air * .16;
    const up = ease((t - .2) / .18) * (1 - ease((t - .95) / .35)); a.lhx = mix(-1.42, -1.42, up); a.rhx = 1.42; a.lhy = mix(-.6, 1.1, up); a.rhy = mix(-.6, 1.1, up); a.lc = a.rc = 1 - up; a.smile = 1; a.open = .6 * up; a.clap = .1 + .5 * air; a.bl = a.br = .14 * up;
    if (t > .32 && !s.hit) { s.hit = true; s.burst(-1.4, .9, 16, .7); s.burst(1.4, .9, 16, .7); }
  }],
  tie: [2, (t, a) => { const k = ease(t / .35) * (1 - ease((t - 1.6) / .35)), w = sin(t * 9) * .05; a.lhx = mix(-1.42, -.3 + w, k); a.rhx = mix(1.42, .3 + w, k); a.lhy = a.rhy = mix(-.52, -.94, k); a.lhz = a.rhz = mix(.3, .8, k); a.lc = a.rc = .7 * k + .2; a.gy = -.8 * k; a.rz = w * .7; a.bl = a.br = .06 * k; a.smile = .95; }],
  look: [2.4, (t, a) => { const d = t < 1.1 ? -1 : 1, k = ease(t / .2) * (1 - ease((t - 2.1) / .3)); a.gx = d * .9 * k; a.ry = d * .32 * k; a.br = d > 0 ? .1 * k : 0; a.bl = d < 0 ? .1 * k : 0; }],
  tap: [2.2, (t, a) => { a.rfy = t < 2 ? max(0, sin(t * 11)) * .1 : 0; a.rz = -.05; a.lhx = -.98; a.lhy = -.55; a.lhz = .28; a.lc = 1; a.y = sin(t * 11) * .012; }],
  point: [2.6, (t, a) => { const k = ease(t / .3) * (1 - ease((t - 2.2) / .35)); a.lhx = mix(-1.42, -1.72, k); a.lhy = mix(-.52, .28, k); a.lhz = .5; a.lc = 1; a.pt = k; a.lr = 1.35 * k; a.gx = -.8 * k; a.ry = -.25 * k; a.bl = .1 * k; a.smile = 1; }],
};

function stripes(light = ["#fff0bd", "#f6cf63", "#d99f30", "#a8761a"]) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#0d0815"; g.fillRect(0, 0, 1024, 128);
  const m = g.createLinearGradient(0, 0, 0, 128); light.map((v, i) => [[0, .35, .7, 1][i], v]).forEach(([k, v]) => m.addColorStop(k, v)); g.fillStyle = m;
  for (let x = -60; x < 1100; x += 172) { g.beginPath(); g.moveTo(x + 70, 0); g.lineTo(x + 156, 0); g.lineTo(x + 86, 128); g.lineTo(x, 128); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
function slab(w, h, d, r, bevel) {
  const s = new Shape(), x = w / 2 - bevel, y = h / 2 - bevel; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5);
  const g = new ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, -(d - bevel * 2) / 2); return g;
}
/* a bendy limb: a tube through three points, written into the same buffers every frame */
function hose(mat, r, rings = 18, sides = 10) {
  const g = new BufferGeometry(), pos = new Float32Array((rings + 1) * sides * 3), nor = new Float32Array(pos.length), ix = [];
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + (j + 1) % sides; ix.push(a, b, a + sides, b, b + sides, a + sides); }
  g.setIndex(ix); g.setAttribute("position", new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage)); g.setAttribute("normal", new BufferAttribute(nor, 3).setUsage(DynamicDrawUsage));
  const m = new Mesh(g, mat); m.frustumCulled = false; const T = new Vector3(), N = new Vector3(), B = new Vector3(), Z = new Vector3(0, 0, 1);
  m.bend = (a, b, c) => { for (let i = 0, k = 0; i <= rings; i++) { const t = i / rings, u = 1 - t, x = u * u * a.x + 2 * u * t * b.x + t * t * c.x, y = u * u * a.y + 2 * u * t * b.y + t * t * c.y, z = u * u * a.z + 2 * u * t * b.z + t * t * c.z;
      T.set(2 * u * (b.x - a.x) + 2 * t * (c.x - b.x), 2 * u * (b.y - a.y) + 2 * t * (c.y - b.y), 2 * u * (b.z - a.z) + 2 * t * (c.z - b.z)).normalize(); N.crossVectors(T, Z).normalize(); B.crossVectors(T, N);
      for (let j = 0; j < sides; j++, k += 3) { const q = j / sides * PI * 2, cq = cos(q), sq = sin(q), nx = N.x * cq + B.x * sq, ny = N.y * cq + B.y * sq, nz = N.z * cq + B.z * sq; nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz; pos[k] = x + nx * r; pos[k + 1] = y + ny * r; pos[k + 2] = z + nz * r; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  return m;
}
/* the mouth is redrawn every frame from three numbers: how open, how wide, and how much of a smile */
function mouth(gold) {
  const N = 26, grp = new Group(), strip = color => { const g = new BufferGeometry(), ix = []; for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); g.setAttribute("position", new BufferAttribute(new Float32Array((N + 1) * 6), 3).setUsage(DynamicDrawUsage)); const m = new Mesh(g, new MeshBasicMaterial({ color, side: DoubleSide })); m.frustumCulled = false; grp.add(m); return m; };
  const dark = strip(0x1d060c), tongue = strip(0xd0566a), teeth = strip(0xfdf8ee); tongue.position.z = .004; teeth.position.z = .008;
  const L = (N + 1) * 2, rim = new Mesh(new BufferGeometry(), gold), rp = new Float32Array((L + 1) * 6), ix = []; for (let i = 0; i < L; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  rim.geometry.setIndex(ix); rim.geometry.setAttribute("position", new BufferAttribute(rp, 3).setUsage(DynamicDrawUsage)); const rn = new Float32Array(rp.length); for (let i = 2; i < rn.length; i += 3) rn[i] = 1; rim.geometry.setAttribute("normal", new BufferAttribute(rn, 3)); rim.position.z = .014; rim.frustumCulled = false; grp.add(rim);
  const X = [], U = [], D = [];
  grp.shape = (open, wide, smile) => {
    const w = .36 * wide, o = max(0, open), set = (m, f) => { const p = m.geometry.attributes.position; for (let i = 0; i <= N; i++) { const [a, b] = f(i); p.setXYZ(i * 2, X[i], a, 0); p.setXYZ(i * 2 + 1, X[i], b, 0); } p.needsUpdate = true; };
    for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, e = Math.sqrt(max(0, 1 - u * u)), base = smile * .13 * (u * u - .5); X[i] = u * w; U[i] = base + o * .05 * e; D[i] = base - o * .36 * e; }
    set(dark, i => [U[i], D[i]]); set(teeth, i => [U[i], max(D[i], U[i] - min(.085, (U[i] - D[i]) * .42))]); set(tongue, i => { const u = i / N * 2 - 1, k = max(0, 1 - (u / .72) ** 2); return [D[i] + (U[i] - D[i]) * .4 * Math.sqrt(k), D[i]]; });
    const at = i => { i = (i + L) % L; return i <= N ? [X[i], U[i]] : [X[L - 1 - i], D[L - 1 - i]]; }, th = .024;
    for (let i = 0; i <= L; i++) { const [x, y] = at(i), [ax, ay] = at(i - 1), [bx, by] = at(i + 1); let dx = bx - ax, dy = by - ay, l = hypot(dx, dy); if (l < 1e-5) { dx = 0; dy = i < N ? 1 : -1; l = 1; } const nx = -dy / l * th, ny = dx / l * th, k = i * 6; rp[k] = x + nx; rp[k + 1] = y + ny; rp[k + 2] = 0; rp[k + 3] = x - nx; rp[k + 4] = y - ny; rp[k + 5] = 0; }
    rim.geometry.attributes.position.needsUpdate = true;
  };
  /* rounded ends for the lip line, so a closed mouth still reads as a smile */
  const dots = [0, 1].map(() => { const d = new Mesh(new CircleGeometry(.034, 16), gold); d.position.z = .015; grp.add(d); return d; }); const sh = grp.shape; grp.shape = (o, w, s) => { sh(o, w, s); dots[0].position.set(X[0], U[0], .015); dots[1].position.set(X[N], U[N], .015); };
  return grp;
}
function glove(white, gold, side) {
  const g = new Group(), palm = new Mesh(new SphereGeometry(.17, 24, 18), white); palm.scale.set(1, 1.06, .72); g.add(palm); g.fingers = [];
  const cuff = new Mesh(new TorusGeometry(.115, .042, 12, 28), gold); cuff.rotation.x = PI / 2; cuff.position.y = -.17; g.add(cuff);
  [-1, 0, 1].forEach(i => { const p = new Group(); p.position.set(i * .098, .1, 0); p.rotation.z = -i * .24; const f = new Mesh(new CapsuleGeometry(.056, .13, 6, 14), white); f.position.y = .1; p.add(f); g.add(p); g.fingers.push(p); });
  const t = new Group(); t.position.set(-side * .13, -.02, .04); t.rotation.z = side * .95; const f = new Mesh(new CapsuleGeometry(.054, .09, 6, 14), white); f.position.y = .1; t.add(f); g.add(t); g.thumb = t; return g;
}

export function createJonny({ calm = false, on = () => {} } = {}) {
  const canvas = document.createElement("canvas"); canvas.className = "jon-gl"; canvas.setAttribute("aria-hidden", "true");
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1; renderer.setClearColor(0, 0);
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, .1, 60);
  const lamps = [], room = new Scene(), panel = (c, k, w, h, p) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); room.add(m); lamps.push([m.material, c, k]); };
  room.add(new Mesh(new SphereGeometry(30, 16, 12), new MeshBasicMaterial({ color: 0x0b0910, side: BackSide }))); panel("#fff1d0", 9, 9, 5, [-7, 11, 9]); panel("#ffdf9a", 5, 3, 14, [13, 3, 8]); panel("#8a4dff", 8, 16, 8, [4, 1, -13]); panel("#a06bff", 4, 4, 12, [-14, 0, -3]); panel("#ffe9c0", 1.6, 18, 3, [0, -9, 8]);
  const relight = () => { const pm = new PMREMGenerator(renderer), old = scene.environment; scene.environment = pm.fromScene(room, .03).texture; pm.dispose(); if (old) old.dispose(); }; relight();
  scene.add(new HemisphereLight(0xfff0d8, 0x2a1748, .7)); const key = new DirectionalLight(0xfff0d2, 2.1); key.position.set(-3, 5, 7); scene.add(key); const rim = new DirectionalLight(0x9b62ff, 3.2); rim.position.set(4, 2.5, -5); scene.add(rim); const kiss = new PointLight(0xffd27a, 0, 6); kiss.position.set(0, 1.7, 1.4); scene.add(kiss);

  const gold = new MeshStandardMaterial({ color: 0xf0b942, metalness: 1, roughness: .2 }), lip = new MeshStandardMaterial({ color: 0xf6c95a, metalness: .55, roughness: .3, emissive: 0x7a5210, emissiveIntensity: .75 });
  const lacquer = new MeshPhysicalMaterial({ color: 0x1b0d33, metalness: .1, roughness: .34, clearcoat: 1, clearcoatRoughness: .08 }), white = new MeshPhysicalMaterial({ color: 0xfbf7ef, roughness: .5, sheen: .4 }), patent = new MeshPhysicalMaterial({ color: 0x0b070f, roughness: .16, clearcoat: 1, clearcoatRoughness: .04 });
  const cloth = new MeshPhysicalMaterial({ color: 0x5b27b0, roughness: .42, sheen: 1, sheenColor: new Color(0xb48cff) }), band = new MeshStandardMaterial({ map: stripes(), metalness: .35, roughness: .3 });

  const fig = new Group(), body = new Group(); scene.add(fig); fig.add(body);
  body.add(new Mesh(slab(2.06, 1.62, .4, .2, .05), gold)); const face = new Mesh(slab(1.92, 1.48, .5, .15, .045), lacquer); body.add(face);
  const Z = .252, line = new Mesh(new PlaneGeometry(1.5, .014), new MeshBasicMaterial({ color: 0x8a6a2c, transparent: true, opacity: .55 })); line.position.set(0, -.56, Z); body.add(line);
  const bar = new Mesh(slab(2.06, .25, .4, .04, .025), [band, gold]); bar.position.set(0, .93, 0); uv(bar.geometry, 2.06, .25); body.add(bar);
  const stick = new Group(), sm = new Mesh(slab(2.06, .25, .4, .04, .025), [band, gold]); uv(sm.geometry, 2.06, .25, true); sm.position.set(.98, .13, 0); stick.add(sm); stick.position.set(-.98, 1.06, 0); body.add(stick);
  const bolt = new Mesh(new CylinderGeometry(.075, .075, .5, 24), gold); bolt.rotation.x = PI / 2; bolt.position.set(-.9, 1.06, 0); body.add(bolt);
  function uv(g, w, h, flip) { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w + .5; u.setXY(i, flip ? 1 - x : x, p.getY(i) / h + .5); } }

  const irisMat = new MeshStandardMaterial({ color: 0x6b3fc0, roughness: .3 });
  const eyes = [-1, 1].map(s => { const g = new Group(); g.position.set(s * .4, .2, Z - .02); const ball = new Mesh(new SphereGeometry(1, 36, 26), new MeshPhysicalMaterial({ color: 0xffffff, roughness: .16, clearcoat: 1 })); ball.scale.set(.235, .285, .1); g.add(ball);
    const pup = new Group(), iris = new Mesh(new SphereGeometry(1, 28, 18), irisMat), black = new Mesh(new SphereGeometry(1, 28, 18), new MeshPhysicalMaterial({ color: 0x07040b, roughness: .08, clearcoat: 1 })), glint = new Mesh(new CircleGeometry(.036, 18), new MeshBasicMaterial({ color: 0xffffff })), g2 = new Mesh(new CircleGeometry(.017, 14), glint.material);
    iris.scale.set(.128, .142, .03); black.scale.set(.092, .104, .036); glint.position.set(.042, .05, .046); g2.position.set(-.034, -.042, .046); pup.add(iris, black, glint, g2); pup.position.z = .088; g.add(pup); g.pup = pup; body.add(g); return g; });
  const lids = [-1, 1].map(s => { const m = new Mesh(new TorusGeometry(.2, .024, 10, 26, PI * .8), lip); m.rotation.z = PI * 1.1; m.position.set(s * .4, .3, Z + .02); m.visible = false; body.add(m); return m; });
  const brows = [-1, 1].map(s => { const g = new Group(), m = new Mesh(new TorusGeometry(.3, .036, 12, 26, PI * .46), gold); m.rotation.z = PI * .27; m.position.y = -.26; g.add(m); [0, 1].forEach(k => { const e = new Mesh(new SphereGeometry(.036, 12, 10), gold), q = PI * (.27 + k * .46); e.position.set(cos(q) * .3, sin(q) * .3 - .26, 0); g.add(e); }); g.position.set(s * .4, .56, Z + .06); body.add(g); return g; });
  const lips = mouth(lip); lips.position.set(0, -.27, Z + .004); body.add(lips);
  const bow = new Group(); [-1, 1].forEach(s => { const w = new Mesh(new SphereGeometry(1, 20, 14), cloth); w.scale.set(.2, .135, .085); w.position.x = s * .185; w.rotation.z = s * .12; bow.add(w); const e = new Mesh(new SphereGeometry(1, 20, 14), cloth); e.scale.set(.075, .175, .08); e.position.x = s * .325; bow.add(e); }); const knot = new Mesh(new SphereGeometry(.082, 18, 14), gold); knot.position.z = .05; bow.add(knot); bow.position.set(0, -.8, Z + .06); body.add(bow);

  const arms = [hose(gold, .046), hose(gold, .046)], legs = [hose(patent, .062), hose(patent, .062)]; fig.add(...arms, ...legs);
  const hands = [glove(white, gold, -1), glove(white, gold, 1)]; fig.add(...hands);
  const feet = [-1, 1].map(s => { const g = new Group(), top = new Mesh(new SphereGeometry(1, 28, 18, 0, PI * 2, 0, PI / 2), patent), sole = new Mesh(new CylinderGeometry(1, 1, .05, 30), gold); top.scale.set(.2, .19, .33); sole.scale.set(.206, 1, .338); top.position.y = .02; g.add(top, sole); g.rotation.y = s * .42; fig.add(g); return g; });
  const FLOOR = -1.62;

  /* light and magic: a pool of light, a beam, and stardust */
  const hue = new Vector3(1, .85, .57), dustHue = new Vector3(1, .72, .25);
  const glow = (w, h, frag) => new Mesh(new PlaneGeometry(w, h), new ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: AdditiveBlending, uniforms: { k: { value: 0 }, tint: { value: hue } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec2 v; uniform float k; uniform vec3 tint; void main(){ ${frag} }` }));
  const shade = new Mesh(new PlaneGeometry(3.6, .8), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: .6 } }, vertexShader: glow(1, 1, "").material.vertexShader, fragmentShader: "varying vec2 v; uniform float k; void main(){ float d = length((v - .5) * 2.); gl_FragColor = vec4(0., 0., 0., k * smoothstep(1., 0., d)); }" })); shade.position.set(0, FLOOR - .02, -.3); scene.add(shade);
  const pool = glow(4.8, 1.1, "float d = length((v - .5) * 2.); float a = smoothstep(1., .1, d) * k * .3; gl_FragColor = vec4(tint * vec3(1., .94, .8) * a, 0.);"); pool.position.set(0, FLOOR - .03, -.35); scene.add(pool);
  const beam = glow(4.6, 6.4, "float w = mix(.95, .12, v.y); float x = abs(v.x - .5) * 2.; float a = smoothstep(w, w * .25, x) * smoothstep(0., .12, v.y) * smoothstep(1., .55, v.y) * k * .11; gl_FragColor = vec4(tint * a, 0.);"); beam.position.set(0, FLOOR + 3, -.9); scene.add(beam);
  const M = 320, dp = new Float32Array(M * 3), ds = new Float32Array(M), dust = [...Array(M)].map(() => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, s: 1, w: 0 })), dg = new BufferGeometry(); dg.setAttribute("position", new BufferAttribute(dp, 3)); dg.setAttribute("size", new BufferAttribute(ds, 1));
  const stars = new Points(dg, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { px: { value: 1 }, tint: { value: dustHue } }, vertexShader: "attribute float size; uniform float px; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = size * px; }",
    fragmentShader: "uniform vec3 tint; void main(){ vec2 p = abs(gl_PointCoord - .5) * 2.; float s = max(0., 1. - length(p)); float x = max(0., 1. - (p.x * 9. + p.y)) + max(0., 1. - (p.y * 9. + p.x)); float a = s * s * .5 + s * x; if (a < .01) discard; gl_FragColor = vec4(mix(tint, vec3(1., .97, .85), clamp(a, 0., 1.)) * a, a * .7); }" })); stars.frustumCulled = false; stars.renderOrder = 5; scene.add(stars);
  let di = 0; const spark = (x, y, vx, vy, s, l) => { const d = dust[di = (di + 1) % M]; Object.assign(d, { x: x + fig.position.x, y, z: .5 + random() * .4, vx, vy, s, life: l, max: l, w: random() * 9 }); };
  const burst = (x, y, n, k) => { for (let i = 0; i < n; i++) { const a = random() * PI * 2, v = (1 + random() * 2.6) * k; spark(x + (random() - .5) * 1.4 * k, y, cos(a) * v, sin(a) * v * .8 + 1.1, (.13 + random() * .26) * (k > 1.5 ? 1.7 : 1), .7 + random() * (k > 1.5 ? 1.7 : 1)); } };

  /* the engine: moods + acts give targets, springs give the pose */
  const pose = { ...REST }, vel = Object.fromEntries(Object.keys(REST).map(k => [k, 0])), st = { gx: 0, gy: 0, hit: false, burst, on };
  let mood = "idle", act = null, actT = 0, T = 0, moodT = 0, blink = 2, blinking = 0, biz = 7, voice = null, chatter = 0, lite = 0, host = null, raf = 0, last = 0, dead = false, seen = true, slow = 0, count = 0, ratio = 2, ptr = { x: 0, y: 0, at: 0 }, queue = [], acc = 0, lazy = false;   /* lazy: a slow machine sees him move less often, but never loses him */
  const A = new Vector3(), B = new Vector3(), C = new Vector3();
  function targets(dt) {
    const a = { ...REST, lite }; a.gx = st.gx; a.gy = st.gy; MOODS[mood](moodT, a, st);
    if (act) { const [len, f] = ACTS[act]; actT += dt; f(min(actT, len), a, st); if (actT >= len) { act = null; st.hit = false; if (queue.length) play(queue.shift()); else on("rest"); } }
    if (voice != null) { a.open = voice.open; a.wide = voice.wide; a.smile = .55; }
    else if (mood === "talk") { const s = T * 8.2, k = max(0, sin(s) * .6 + sin(s * 1.73 + 1) * .45) * (sin(T * 1.1) > -.82 ? 1 : 0); a.open = max(a.open, k * .62); a.wide = .86 + sin(s * .61) * .16; }
    return a;
  }
  function step(dt) {
    T += dt; moodT += dt;
    /* he glances at the pointer, not a stare: it wears off when the pointer rests */
    const fresh = clamp(1 - (T - ptr.at - 2.5) / 2); if (host && fresh > 0) { st.gx = ptr.x * fresh; st.gy = ptr.y * fresh; } else { st.gx *= .98; st.gy *= .98; }
    if ((biz -= dt) < 0) { biz = 7 + random() * 9; if (!act && mood === "idle") play(["tie", "look", "tap", "look", "snap"][random() * 5 | 0]); }
    if ((blink -= dt) < 0) { blinking = .13; blink = random() < .18 ? .28 : 2.2 + random() * 3.4; } blinking -= dt;
    const a = targets(dt); for (let left = dt; left > 1e-5; left -= 1 / 120) { const h = min(left, 1 / 120); for (const k in pose) { const [s, d] = FEEL[k] || SOFT; vel[k] += ((a[k] - pose[k]) * s - vel[k] * d) * h; pose[k] += vel[k] * h; } }
    if (pose.clap < 0) { pose.clap = 0; vel.clap *= -.28; } pose.lfy = max(0, pose.lfy); pose.rfy = max(0, pose.rfy);
    apply(); magic(dt);
  }
  function apply() {
    const p = pose, sy = 1 + p.sq, sx = 1 - p.sq * .55; fig.position.x = p.x; body.position.set(0, p.y - .05 + p.sq * .4, 0); body.rotation.set(p.rx, p.ry, -p.rz); body.scale.set(sx, sy, sx); stick.rotation.z = p.clap; body.updateMatrix();
    const shut = blinking > 0 ? .06 : clamp(p.eye, .06, 1.3); eyes.forEach((e, i) => { e.scale.y = shut; e.visible = shut > .16; lids[i].visible = !e.visible; e.pup.position.x = clamp(p.gx, -1, 1) * .085; e.pup.position.y = clamp(p.gy, -1, 1) * .1; });
    brows[0].position.y = .56 + p.bl; brows[1].position.y = .56 + p.br; brows[0].rotation.z = p.tl; brows[1].rotation.z = p.tr; lips.shape(p.open, p.wide, p.smile);
    [[-1, "l"], [1, "r"]].forEach(([s, k], i) => {
      A.set(s * 1.02, -.12, .06).applyMatrix4(body.matrix); C.set(p[k + "hx"], p[k + "hy"] + p.y, p[k + "hz"]); hands[i].position.copy(C); const r = p[k + "r"]; hands[i].rotation.set(-.15, s * -.25, r);
      const wrist = C.clone().add(new Vector3(sin(r), -cos(r), 0).multiplyScalar(.2)), d = A.distanceTo(wrist), sag = max(.12, 1.25 - d); B.addVectors(A, wrist).multiplyScalar(.5); const front = max(0, C.z - .3); B.x += s * (sag * .75 + front * .9); B.y -= sag * .4; B.z += .1 + front * 1.1; arms[i].bend(A, B, wrist);
      const c = clamp(p[k + "c"]); hands[i].fingers.forEach((f, j) => { const q = k === "l" && j === 1 ? c * (1 - clamp(p.pt)) : c; f.rotation.x = q * 1.75; f.position.z = q * .06; f.scale.y = 1 - q * .15; }); hands[i].thumb.rotation.x = c * .5;
      const fx = p[k + "fx"], fy = p[k + "fy"]; feet[i].position.set(fx, FLOOR + .03 + fy, .1); feet[i].rotation.x = fy * -.9; A.set(s * .4, -.76, 0).applyMatrix4(body.matrix); C.set(fx, FLOOR + .16 + fy, .04); B.addVectors(A, C).multiplyScalar(.5); B.x += s * (.05 + max(0, .75 - A.distanceTo(C)) * .5); B.z += .12 + fy * .5; legs[i].bend(A, B, C);
    });
    bow.rotation.z = -vel.rz * .05 + vel.x * .02; shade.position.x = pool.position.x = p.x; shade.scale.setScalar(1 - clamp(p.y) * .4); shade.material.uniforms.k.value = .62 - clamp(p.y) * .4; pool.material.uniforms.k.value = beam.material.uniforms.k.value = p.lite; kiss.intensity = p.lite * 5; beam.position.x = p.x * .3;
  }
  function magic(dt) {
    if (mood === "think" && random() < dt * 9) { const q = T * 2.4; spark(cos(q) * .9, 1.75 + sin(q) * .16, 0, .25, .16, .9); }        /* ideas circle over his head */
    if (pose.lite > .4 && random() < dt * 5) spark((random() - .5) * 3, FLOOR + random() * 3.6, 0, .12, .08 + random() * .08, 1.8);
    dust.forEach((d, i) => { if (d.life > 0) { d.life -= dt; d.vy -= dt * 1.7 * min(1, abs(d.vx) + .15); d.vx *= 1 - dt * 1.3; d.x += d.vx * dt; d.y += d.vy * dt; } const u = max(0, d.life / d.max); dp[i * 3] = d.x; dp[i * 3 + 1] = d.y; dp[i * 3 + 2] = d.z; ds[i] = d.life > 0 ? d.s * min(1, u * 2.2) * (.65 + .35 * sin(T * 17 + d.w)) * (1 - u ** 12) : 0; }); dg.attributes.position.needsUpdate = dg.attributes.size.needsUpdate = true;
  }
  const draw = () => renderer.render(scene, camera);
  function size() {
    if (!host) return; const w = max(2, host.clientWidth), h = max(2, host.clientHeight), big = Number(host.dataset.scale || 1), r = min((window.devicePixelRatio || 1) * big, ratio * max(1, big)), cw = w * (1 + PADX * 2), ch = h * (1 + PADY * 2);
    canvas.style.cssText = `left:${-w * PADX}px;top:${-h * PADY}px;width:${cw}px;height:${ch}px`; renderer.setPixelRatio(r); renderer.setSize(cw, ch, false);
    const tall = TALL * (1 + PADY * 2) * max(1, (TALL * .98) / (TALL * w / h)); camera.aspect = cw / ch; camera.position.set(0, .35, 13); camera.fov = Math.atan(tall / 2 / 13) * 360 / PI; camera.lookAt(0, -.02, 0); camera.updateProjectionMatrix(); stars.material.uniforms.px.value = ch * r / tall; if (!raf) draw();
  }
  function loop(n) {
    raf = 0; if (dead || !host || !seen || document.hidden) return; const gap = max(0, n - last); last = n; acc += gap;
    /* standing about, 30 pictures a second is plenty and saves the battery; performing gets every frame */
    const busy = act || mood !== "idle" || pose.lite > .3 || T - ptr.at < 1.5; if (lazy ? acc >= (busy ? 66 : 400) : busy || acc >= 30) { step(min(.12, acc / 1000)); draw(); acc = 0; }
    if (gap < 500 && ++count > 30) { slow = slow * .95 + gap * .05; if (!lazy && count > 120 && slow > 40 && !window.__sbForceGL) { count = 0; slow = 0; if (ratio > 1) { ratio = 1; size(); } else lazy = true; } }
    raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf && !dead && host && seen && !document.hidden && !calm) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const settle = () => { if (calm && host && !dead) { for (let i = 0; i < 60; i++) step(.03); draw(); } };       /* motion off: he changes pose, without moving */
  function play(name) { if (calm || !ACTS[name]) return; act = name; actT = 0; st.hit = false; on("act:" + name); if (name === "enter") { pose.x = 4.6; vel.x = 0; } wake(); }
  const ro = new ResizeObserver(size), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); });
  document.addEventListener("visibilitychange", wake);
  addEventListener("pointermove", e => { if (!host || e.pointerType === "touch") return; const b = host.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = (b.top + b.height * .45) - e.clientY, d = hypot(dx, dy) || 1, k = min(1, d / 240); ptr = { x: dx / d * k, y: dy / d * k, at: T }; }, { passive: true });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; canvas.remove(); on("gone"); });
  step(.001);

  return {
    canvas, acts: Object.keys(ACTS),
    mount(el) { if (dead) return false; if (host === el && canvas.isConnected) return true; ro.disconnect(); io.disconnect(); host = el; seen = true; el.append(canvas); ro.observe(el); io.observe(el); size(); wake(); return true; },
    resize: size, get host() { return host; },
    mood(m) { m = MOODS[m] ? m : "idle"; if (m !== mood) { mood = m; moodT = 0; settle(); wake(); } },
    play(name, ...then) { queue = then; play(name); },
    light(v) { lite = v; settle(); wake(); },
    /* t: SB_THEME.three, or null for Classic lacquer. Themes put him in satin: soft light, no hard shine. */
    theme(t) {
      const s = !!t, m = t && new Color(t.metal); gold.color.set(s ? t.metal : 0xf0b942); gold.roughness = s ? .4 : .2; lip.color.set(s ? t.metal : 0xf6c95a); if (s) { lip.color.lerp(new Color(t.warm), .3); lip.emissive.copy(m).multiplyScalar(.28); } else lip.emissive.set(0x7a5210);
      lacquer.color.set(s ? t.body : 0x1b0d33); lacquer.roughness = s ? .7 : .34; lacquer.clearcoat = s ? .14 : 1; lacquer.clearcoatRoughness = s ? .6 : .08; patent.roughness = s ? .4 : .16; patent.clearcoat = s ? .4 : 1; cloth.color.set(s ? t.cloth : 0x5b27b0);
      const v = (x, c) => x.set(c.r, c.g, c.b); if (s) { v(hue, new Color(t.warm)); v(dustHue, new Color(t.metal).lerp(new Color(t.warm), .4)); } else { hue.set(1, .85, .57); dustHue.set(1, .72, .25); } irisMat.color.set(s ? t.far : 0x6b3fc0);
      const hex = (k, c = "#ffffff") => "#" + new Color(t.metal).lerp(new Color(c), k).getHexString(), old = band.map; band.map = s ? stripes([hex(.5, t.warm), hex(.18, t.warm), hex(0), hex(.28, "#000000")]) : stripes(); old.dispose(); band.roughness = s ? .5 : .3;
      rim.color.set(s ? t.far : 0x9b62ff); key.color.set(s ? t.warm : 0xfff0d2); kiss.color.set(s ? t.warm : 0xffd27a); lamps.forEach(([p, c, k], i) => p.color.set(s ? (i === 2 || i === 3 ? t.far : t.warm) : c).multiplyScalar(k)); relight(); if (host) draw();
    },
    mouth(open, wide = 1) { voice = open == null ? null : { open, wide }; wake(); },
    burst(x = 0, y = 1, n = 40, k = 1.2) { burst(x, y, n, k); wake(); },
    /* for tests and films: stop the clock and move it by hand */
    hold() { dead = false; cancelAnimationFrame(raf); raf = -1; }, step(dt) { step(dt); draw(); },
  };
}
