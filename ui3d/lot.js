/* The way in (2.4.0). Tim, 22 Dec 2026: "I want the log in page to make you feel like your logging into a virtual studio ... The log in page is
   your entrance it should feel like an experience. Think Disney land". The studio lot at night, seen from the street: a gate under the arch of
   the bridge, stages down a boulevard, and the real bridge at the far end, framed by the gate, so you always see where you are going.
   Signing in turns the gate lamp green, puts your name in lights, opens the gate and drives you through to the bridge.
   Decoration only: the form is an ordinary page on top, and signing in never waits for any of this to load. */
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide,
  FogExp2, Group, HalfFloatType, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, Scene,
  ShaderMaterial, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { dressLot } from "./holiday.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

const SHORE = -188, SPAN = 66, TOP = 40, FAR = -262, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = u => (u = clamp(u), u * u * (3 - 2 * u)), out = u => 1 - Math.pow(1 - clamp(u), 3);
const STAGES = [["1", "Development"], ["2", "Production"], ["3", "Sales & Marketing"], ["4", "Finance"], ["5", "Creative"], ["6", "The Room"]];
const SERIF = '"Source Serif 4", Georgia, serif', SANS = 'Geist, "Segoe UI", sans-serif';

/* 2.4.4: what this computer could keep up with last time, for a day, so a slower one doesn't stutter its way down on every visit */
export const paceOf = name => { const key = "sb-pace-" + name; let was = 0; try { const [l, at] = (localStorage.getItem(key) || "").split("@"); if (Date.now() - Number(at) < 864e5) was = Number(l) || 0; } catch (e) { /* start at full */ }
  return { was: globalThis.__sbForceGL ? 0 : was, keep(l) { try { localStorage.setItem(key, l + "@" + Date.now()); } catch (e) { /* only for now */ } } }; };
const sheet = (w, h, paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); paint(g, w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.g = g; return t; };
const spaced = (g, px) => { try { g.letterSpacing = px + "px"; } catch (e) { /* an older browser sets it plain */ } };
/* light thrown up a wall from the ground */
const wash = (g, x, y, r, h, a) => { g.save(); g.translate(x, y); g.scale(r / 100, h / 100); const l = g.createRadialGradient(0, 0, 0, 0, 0, 100); l.addColorStop(0, `rgba(255,255,255,${a})`); l.addColorStop(.35, `rgba(255,255,255,${a * .42})`); l.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = l; g.fillRect(-100, -100, 200, 100); g.restore(); };

const roadShader = {
  name: "Road", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, tint: { value: new Vector3(1, 1, 1) } },
  vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; void main(){ vUv = textureMatrix * vec4(position,1.); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
  /* wet tarmac up to the shore, then open water */
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform vec3 tint; varying vec4 vUv; varying vec3 vW;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x), mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x), f.y); }
    void main(){
      float sea = smoothstep(${SHORE}.+4., ${SHORE}.-6., vW.z), d = distance(cameraPosition, vW), graze = pow(1. - clamp(normalize(cameraPosition - vW).y, 0., 1.), 2.4);
      float puddle = smoothstep(.36, .64, n(vW.xz*vec2(.16,.1)) * .7 + n(vW.xz*vec2(.6,.34)) * .3);
      vec2 r = vec2(sin(vW.x*1.1+time*.8)+sin(vW.z*.9-time*.7), sin(vW.z*1.3+time)+sin((vW.x+vW.z)*2.1-time*1.2)) * vec2(.0022, .007) * sea;
      vec4 u = vUv; u.xy += r * u.w; float s = mix(.05, .012, puddle) * (1.-sea) * u.w, j = h(gl_FragCoord.xy) - .5; vec3 c = vec3(0.);
      for (int i = 0; i < 7; i++) { float t = (float(i) - 3. + j) / 3.; c += texture2DProj(tDiffuse, u + vec4(0., t*s, 0., 0.)).rgb * (1. - abs(t)*.55); } c /= 4.8;
      float k = mix(mix(.05, .3, puddle) + .2*graze, .34 + .5*graze, sea);
      gl_FragColor = vec4(vec3(.0035,.0036,.0045) + min(c, vec3(2.2)) * tint * k, clamp(1.4 - d/330., 0., 1.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function createLot({ calm = false, holiday = false } = {}) {
  const canvas = document.createElement("canvas"); canvas.className = "gl"; canvas.setAttribute("aria-hidden", "true");
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1; renderer.setClearColor(0x030303, 1);
  const scene = new Scene(); scene.fog = new FogExp2(0x040405, .0034); const camera = new PerspectiveCamera(40, 1, .1, 900);
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, o = new Object3D();

  /* what the metal reflects */
  const env = new Scene(), panels = [], panel = (far, k, w, h, p) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ side: DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m); panels.push([m.material, far, k]); };
  env.add(new Mesh(new SphereGeometry(40, 16, 12), new MeshBasicMaterial({ color: 0x060607, side: BackSide })));
  panel(0, 7, 26, 4, [0, 20, 10]); panel(0, 5, 5, 20, [-24, 3, 14]); panel(0, 4, 40, 3, [0, -10, 18]); panel(1, 4, 30, 8, [8, 2, -24]);
  const relight = () => { const pm = new PMREMGenerator(renderer), old = scene.environment; scene.environment = pm.fromScene(env, .03).texture; pm.dispose(); if (old) old.dispose(); };

  const metal = new MeshStandardMaterial({ metalness: 1, roughness: .34, envMapIntensity: 1.15 }), iron = new MeshStandardMaterial({ color: 0x23252a, metalness: .9, roughness: .38, envMapIntensity: 1.3 }), dark = new MeshStandardMaterial({ color: 0x0b0b0d, metalness: .3, roughness: .8, envMapIntensity: .5 }), leaf = new MeshStandardMaterial({ color: 0x1a211c, metalness: 0, roughness: .7, side: DoubleSide, envMapIntensity: 1.2 });
  /* things that light up: each has its own place in the queue (0 the far bridge, 1 the street) */
  const lamps = [], lampOf = (at, k, map, jewel = 0, opt = {}) => { const m = new MeshBasicMaterial({ map: map || null, ...opt }); lamps.push({ m, at, k, jewel, tint: new Color(1, 1, 1) }); return m; };
  const add = (geo, mat, x = 0, y = 0, z = 0, to = scene) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); to.add(m); return m; };
  const many = (geo, mat, list, to = scene) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((f, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); f(o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.computeBoundingSphere(); to.add(m); return m; };

  /* every light bulb on the lot, in one draw: place, size, when it comes on, where it is in the chase, and which circuit it is on */
  const bulbs = [], bulb = (x, y, z, size, at, chase = 0, circuit = 0) => bulbs.push([x, y, z, size, at, chase, circuit]);

  /* ---- the gate */
  const PX = 12.6, stucco = sheet(256, 1024, (g, w, h) => {
    g.fillStyle = "#0c0c0e"; g.fillRect(0, 0, w, h); wash(g, w / 2, h, 210, h * 1.05, .95); wash(g, w / 2, h, 90, h * .8, .5);
    for (let i = 0; i < 7; i++) { const x = 34 + i * 31; g.fillStyle = "rgba(0,0,0,.42)"; g.fillRect(x - 3, 40, 3, h - 90); g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(x, 40, 2, h - 90); }
    g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(0, h - 46, w, 5); g.fillRect(0, 34, w, 5); });
  const pylon = lampOf(.8, .8, stucco), cap = lampOf(.8, .34, stucco);
  for (const s of [-1, 1]) {
    [[5.2, 13.2, 5.2, 0], [4.2, 15.2, 4.2, 0], [2.9, 16.8, 2.9, 0]].forEach(([w, h, d]) => { const m = add(new BoxGeometry(w, h, d), [pylon, pylon, dark, dark, pylon, pylon], s * PX, h / 2, 0); m.name = "pylon"; });
    add(new BoxGeometry(5.5, .34, 5.5), metal, s * PX, 13.3, 0); add(new BoxGeometry(4.5, .28, 4.5), metal, s * PX, 15.3, 0); add(new BoxGeometry(3.2, .3, 3.2), metal, s * PX, 16.9, 0); add(new BoxGeometry(5.9, 1.1, 5.9), dark, s * PX, .55, 0);
    add(new SphereGeometry(.8, 24, 16), lampOf(.86, 1.35), s * PX, 17.9, 0); add(new CylinderGeometry(.3, .5, .5, 16), metal, s * PX, 17.2, 0);
    for (let i = 0; i < 15; i++) for (const e of [-1, 1]) bulb(s * PX + e * 2.62, 1.5 + i * .8, 2.64, .34, .8 + i * .006, i / 5);
  }
  const wall = sheet(1024, 128, (g, w, h) => { g.fillStyle = "#08080a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) wash(g, 64 + i * 128, h, 74, h * 1.15, .55); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(0, 0, w, 3); });
  for (const s of [-1, 1]) { const m = lampOf(.74, .62, wall); add(new BoxGeometry(62, 5.6, 1.2), [dark, dark, dark, dark, m, m], s * (PX + 33.6), 2.8, 0); add(new BoxGeometry(62.2, .26, 1.6), metal, s * (PX + 33.6), 5.7, 0); for (let i = 0; i < 8; i++) add(new SphereGeometry(.3, 12, 8), lampOf(.7 + i * .012, 1.7), s * (PX + 5 + i * 8), 6.15, 0); }
  /* the arch over the gate is the bridge's own arch */
  const arch = u => 12.6 + 9.4 * (1 - (2 * u - 1) ** 2), W = PX - 1.2, rib = z => new CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => new Vector3(-W + 2 * W * i / 40, arch(i / 40), z)));
  for (const z of [-.8, .8]) add(new TubeGeometry(rib(z), 96, .26, 12), metal);
  many(new CylinderGeometry(.045, .045, 1, 6), metal, [].concat(...[-.8, .8].map(z => Array.from({ length: 17 }, (_, i) => { const u = (i + 1) / 18, y = arch(u); return q => { q.position.set(-W + 2 * W * u, (y + 12.7) / 2, z); q.scale.y = y - 12.7; }; }))));
  for (let i = 0; i <= 84; i++) { const u = i / 84; bulb(-W + 2 * W * u, arch(u) + .08, 1.12, .44, .8 + .1 * Math.abs(u - .5) * 2, i / 6); }
  /* the name, in bulbs */
  const face = document.createElement("canvas"); face.width = 1500; face.height = 200; const fg = face.getContext("2d", { willReadFrequently: true });
  fg.font = `800 158px ${SERIF}`; spaced(fg, 13); fg.textAlign = "center"; fg.textBaseline = "alphabetic"; fg.fillStyle = "#fff"; fg.fillText("SARACEN BRIDGE", 756, 156, 1470);
  const px = fg.getImageData(0, 0, 1500, 200).data, SW = 19.2, SH = SW * 200 / 1500, SY = 14.55, inside = (x, y) => px[((y | 0) * 1500 + (x | 0)) * 4 + 3] > 150;
  for (let r = 0, y = 6; y < 196; y += 8.2, r++) for (let x = r % 2 ? 4.6 : 0; x < 1500; x += 9.2) if (inside(x, y)) bulb((x / 1500 - .5) * SW, SY + (.5 - y / 200) * SH, .98, .2, .84 + .13 * x / 1500, x / 90, 1);
  const letters = new CanvasTexture(face); letters.colorSpace = SRGBColorSpace; letters.anisotropy = 4; const sign = add(new PlaneGeometry(SW, SH), lampOf(.9, 1.15, letters, 0, { transparent: true, depthWrite: false }), 0, SY, .86); sign.renderOrder = 1;
  add(new BoxGeometry(SW + 1.2, .26, 1.9), metal, 0, 12.75, 0);
  /* the letter board under it */
  const BW = 1200, BH = 200, board = sheet(BW, BH, () => {}); let said = "";
  function say(big, small = "") {
    if (said === big + small) return; said = big + small; const g = board.g; g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, BW, BH); g.fillStyle = "rgba(0,0,0,.16)"; for (const y of [small ? 128 : 170, 30]) g.fillRect(0, y, BW, 2);
    g.fillStyle = "#0a0a0c"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `760 ${small ? 92 : 112}px ${SANS}`; spaced(g, 7); g.fillText(big.toUpperCase(), BW / 2, small ? 76 : 104, BW - 70); if (small) { g.font = `600 42px ${SANS}`; spaced(g, 5); g.fillText(small.toUpperCase(), BW / 2, 160, BW - 90); } board.needsUpdate = true;
  }
  const MW = 14.4, MH = 2.4, MY = 10.95, boardMat = lampOf(.93, .82, board); add(new BoxGeometry(MW + .7, MH + .7, 1.5), iron, 0, MY, 0); add(new PlaneGeometry(MW, MH), boardMat, 0, MY, .8);
  { const w = MW + .46, h = MH + .46, n = 34, m = 6; for (let i = 0; i < n; i++) for (const s of [-1, 1]) bulb(s * (-w / 2 + w * i / n), MY + s * h / 2, .84, .36, .93, i / 4); for (let i = 0; i < m; i++) for (const s of [-1, 1]) bulb(s * w / 2, MY + s * (h / 2 - h * i / m), .84, .36, .93, (n + i) / 4); }
  /* two leaves of ironwork, meeting in the middle at a ring that holds the bridge */
  const GW = 9.9, GH = 8.3, leaves = [-1, 1].map(s => {
    const g = new Group(); g.position.set(s * GW, 0, 0); scene.add(g); const top = x => GH - 2.1 * (1 - x / GW) ** 2, bars = [], X = x => -s * x;
    for (let i = 0; i <= 22; i++) { const x = .14 + i * (GW - .28) / 22, y = top(x); bars.push(q => { q.position.set(X(x), y / 2 + .25, 0); q.scale.set(i % 11 ? 1 : 2.4, y - .1, i % 11 ? 1 : 2.4); }); }
    many(new CylinderGeometry(.055, .055, 1, 8), iron, bars, g); many(new CylinderGeometry(0, .13, .5, 8), metal, bars.map((_, i) => q => { const x = .14 + i * (GW - .28) / 22; q.position.set(X(x), top(x) + .4, 0); }), g);
    for (const y of [.55, 3.1, 5.4]) add(new BoxGeometry(GW - .1, .16, .16), iron, X(GW / 2), y, 0, g);
    add(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = .14 + i * (GW - .28) / 12; return new Vector3(X(x), top(x) + .1, 0); })), 40, .11, 8), metal, 0, 0, 0, g);
    const half = (r, t) => add(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => { const a = PI * i / 16; return new Vector3(X(GW - .06 - Math.sin(a) * r), 4.25 + Math.cos(a) * r, .05); })), 40, t, 8), metal, 0, 0, 0, g); half(1.75, .12); half(1.48, .05);
    add(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const d = 1.4 * i / 8; return new Vector3(X(GW - .06 - d), 3.9 + 1 * (1 - (d / 1.4) ** 2), .08); })), 24, .08, 8), metal, 0, 0, 0, g);
    for (let i = 0; i < 4; i++) { const d = .15 + i * .33; const h = 1 - (d / 1.4) ** 2; add(new CylinderGeometry(.028, .028, h, 6), metal, X(GW - .06 - d), 3.9 + h / 2, .08, g); } add(new BoxGeometry(1.45, .08, .08), metal, X(GW - .78), 3.88, .08, g);
    return { g, s }; });

  /* the gatehouse, the boom and the lamp that goes from red to green */
  const BX = -8.6, BZ = 7.2, glass = sheet(512, 128, (g, w, h) => { g.fillStyle = "#1a1a1c"; g.fillRect(0, 0, w, h); wash(g, w / 2, h * 1.25, w * .6, h * 1.4, .9); g.fillStyle = "#020202"; for (let i = 0; i <= 12; i++) g.fillRect(i * w / 12 - 3, 0, 6, h); g.fillRect(0, 0, w, 6); });
  add(new CylinderGeometry(1.5, 1.6, 1.3, 32), dark, BX, .65, BZ); add(new CylinderGeometry(1.42, 1.42, 1.7, 32, 1, true), lampOf(.95, 1.15, glass), BX, 2.15, BZ); add(new CylinderGeometry(1.85, 1.85, .22, 32), metal, BX, 3.1, BZ); add(new SphereGeometry(1.5, 32, 12, 0, PI * 2, 0, PI / 2), dark, BX, 3.2, BZ).scale.y = .55; add(new CylinderGeometry(.06, .06, .7, 8), metal, BX, 4.35, BZ);
  const beacon = new MeshBasicMaterial(), globe = add(new SphereGeometry(.34, 20, 14), beacon, BX, 4.85, BZ), halo = add(new PlaneGeometry(5, 5), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { c: { value: new Color() } }, vertexShader: "varying vec2 v; void main(){ v = uv - .5; vec4 p = modelViewMatrix * vec4(0.,0.,0.,1.); p.xy += position.xy; gl_Position = projectionMatrix * p; }", fragmentShader: "varying vec2 v; uniform vec3 c; void main(){ float d = length(v)*2.; gl_FragColor = vec4(c * pow(max(0.,1.-d), 3.), 1.); }" }), BX, 4.85, BZ);
  const booms = [-1, 1].map(s => { const g = new Group(); g.position.set(s * 6.9, 1.35, BZ); scene.add(g); return { g, s }; }); const stripe = sheet(512, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#0a0a0b" : "#ffffff"; g.fillRect(i * 64, 0, 64, h); } });
  { const m = lampOf(.95, .62, stripe); booms.forEach(({ g, s }) => { add(new BoxGeometry(6.75, .24, .12), m, s * -3.4, 0, 0, g); add(new BoxGeometry(.7, 1.5, .7), dark, s * 6.95, .75, BZ); for (let i = 0; i < 3; i++) add(new SphereGeometry(.09, 8, 6), beacon, s * -(1.6 + i * 2.2), .2, 0, g); }); }

  /* ---- the boulevard: six stages, one for each part of the Studio */
  STAGES.forEach(([n, name], i) => {
    const s = i % 2 ? 1 : -1, z = -14 - (i >> 1) * 58, L = 50, w = 26, h = 11.5, r = 5, x0 = s * 15.5, cx = s * (15.5 + w / 2), at = .62 - (i >> 1) * .17;
    const skin = (cw, ch, side) => sheet(cw, ch, (g, w, h) => { g.fillStyle = "#0b0b0d"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, 0, 3, h); }
      const k = side ? 6 : 4; for (let j = 0; j < k; j++) wash(g, w * (j + .5) / k, h, w / k * .62, h * 1.05, .5);
      g.textAlign = "center"; g.textBaseline = "middle"; const y = side ? h * .4 : h * .5, x = side ? w * .3 : w * .5; g.shadowColor = "rgba(255,255,255,.6)"; g.shadowBlur = 26; g.fillStyle = "#fff"; g.font = `800 ${side ? h * .74 : h * .46}px ${SERIF}`; g.fillText(n, x, y); g.shadowBlur = 12;
      if (side) { g.textAlign = "left"; g.font = `650 ${h * .15}px ${SANS}`; spaced(g, 6); g.fillText(name, w * .38, h * .4, w * .54); g.font = `500 ${h * .075}px ${SANS}`; g.globalAlpha = .7; g.fillText("Stage " + n, w * .38, h * .25); g.globalAlpha = 1; } });
    const side = lampOf(at, .72, skin(1024, 256, true)), end = lampOf(at + .04, .6, skin(512, 340, false)), q = add(new PlaneGeometry(L, h), side, x0, h / 2, z - L / 2); q.rotation.y = -s * PI / 2;
    const sh = new Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); for (let k = 1; k <= 20; k++) { const u = k / 20; sh.lineTo(w / 2 - w * u, h + r * (1 - (2 * u - 1) ** 2)); } sh.lineTo(-w / 2, 0);
    const eg = new ShapeGeometry(sh), ep = eg.attributes.position, eu = eg.attributes.uv; for (let k = 0; k < ep.count; k++) eu.setXY(k, ep.getX(k) / w + .5, ep.getY(k) / (h + r)); add(eg, end, cx, 0, z);
    const rail = new CatmullRomCurve3(Array.from({ length: 17 }, (_, k) => { const u = k / 16; return new Vector3(cx + w / 2 - w * u, h + r * (1 - (2 * u - 1) ** 2), z); })); add(new TubeGeometry(rail, 40, .16, 6), metal);
    for (let k = 0; k <= 26; k++) { const u = k / 26; bulb(cx + w / 2 - w * u, h + r * (1 - (2 * u - 1) ** 2) + .16, z + .2, .4, at + .05, k / 5, 2); } for (let k = 0; k < 16; k++) bulb(x0 - s * .15, h + .1, z - 1.5 - k * 3.1, .42, at - k * .008, k / 4, 2);
    add(new BoxGeometry(.3, .34, .5), lampOf(at, 2.4, null, 2), x0 - s * .2, 5.2, z - 8);      /* the red light over a stage door */
  });
  /* festoons across the road, and palms with lights wound round them */
  for (let j = 0; j < 9; j++) { const z = -18 - j * 19; for (let i = 0; i <= 30; i++) { const u = i / 30; bulb(-15.4 + 30.8 * u, 11.6 - 2.9 * (1 - (2 * u - 1) ** 2), z + Math.sin(u * PI) * 1.2, .3, .66 - j * .055 + u * .02, i / 5 + j, 2); } }
  const palms = []; for (let j = 0; j < 3; j++) for (const s of [-1, 1]) for (const d of [3.4, -51.5]) palms.push([s * (12.2 + rnd() * .5), -14 - j * 58 + d, 11.5 + rnd() * 3, rnd() * 6]); for (const s of [-1, 1]) { if (!holiday || s < 0) palms.push([s * 17, 6.5, 10.4, 1 + s]);   /* the tree stands there for the holidays */
    palms.push([s * 43, 8.5, 12.6, 3 + s]); }
  many(new CylinderGeometry(.16, .3, 1, 8), dark, palms.map(([x, z, h]) => q => { q.position.set(x, h / 2, z); q.scale.y = h; }));
  { const f = new PlaneGeometry(1, 5.4, 4, 9), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + 2.7) / 5.4, x = p.getX(i) * 1.15 * Math.sin(clamp(u * 1.04 + .06) * PI) ** .8; p.setXYZ(i, x, 1.5 * Math.sin(u * 2.1) - 2.5 * u * u - Math.abs(x) * .75, u * 4.7); } f.computeVertexNormals();
    const L = []; palms.forEach(([x, z, h, a]) => { for (let i = 0; i < 13; i++) L.push(q => { q.position.set(x, h - .05, z); q.rotation.set((i % 3) * .2 - .22, a + i * PI * 2 / 13, 0, "YXZ"); q.scale.setScalar(.82 + (i % 4) * .08); }); }); many(f, leaf, L); }
  palms.forEach(([x, z, h, a]) => { for (let i = 0; i < 34; i++) { const u = i / 34, t = a + u * 34; bulb(x + Math.cos(t) * .36, .6 + u * (h - 1.4), z + Math.sin(t) * .36, .2, clamp(.7 + z * .0032) + u * .04, u * 7, 3); } });
  /* the water tower every studio lot has */
  { const x = 31, z = -34, t = new Group(); t.position.set(x, 0, z); scene.add(t); const crest = sheet(1024, 256, (g, w, h) => { g.fillStyle = "#101012"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) wash(g, w * (i + .5) / 4, h, 150, h * 1.1, .75); g.strokeStyle = g.fillStyle = "#fff"; for (const c of [w * .25, w * .75]) { g.lineWidth = 7; g.beginPath(); for (let k = 0; k <= 24; k++) { const u = k / 24; g.lineTo(c - 88 + 176 * u, 150 - 92 * (1 - (2 * u - 1) ** 2)); } g.stroke(); g.fillRect(c - 104, 148, 208, 6); for (let k = 1; k < 12; k++) { const u = k / 12, d = 92 * (1 - (2 * u - 1) ** 2); g.fillRect(c - 88 + 176 * u, 150 - d, 2.5, d); } g.textAlign = "center"; g.font = `700 34px ${SERIF}`; g.fillText("SARACEN BRIDGE", c, 204, 220); } });
    const tank = lampOf(.68, .8, crest), k = add(new CylinderGeometry(5, 5, 6, 40, 1, true), tank, 0, 26, 0, t); k.rotation.y = -PI / 2 - .32; add(new CylinderGeometry(.2, 5.5, 2.9, 40), dark, 0, 30.4, 0, t); add(new CylinderGeometry(5, 1.4, 2, 40), dark, 0, 22, 0, t); add(new CylinderGeometry(5.7, 5.7, .16, 40), metal, 0, 23, 0, t); add(new CylinderGeometry(.5, .5, 22, 12), iron, 0, 11, 0, t);
    many(new CylinderGeometry(.16, .16, 1, 6), iron, [0, 1, 2, 3].map(i => q => { const a = PI / 4 + i * PI / 2; q.position.set(Math.cos(a) * 4.6, 11.5, Math.sin(a) * 4.6); q.scale.y = 23; }), t); for (const y of [7.5, 15]) for (let i = 0; i < 4; i++) { const b = add(new CylinderGeometry(.08, .08, 6.5, 6), iron, Math.cos(i * PI / 2) * 3.25, y, Math.sin(i * PI / 2) * 3.25, t); b.rotation.set(i % 2 ? 0 : PI / 2, 0, i % 2 ? PI / 2 : 0); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; bulb(x + Math.cos(a) * 5.7, 23.2, z + Math.sin(a) * 5.7, .34, .7, i / 4, 2); } bulb(x, 32.1, z, .8, .7, 0, 2); }

  /* ---- the bridge at the end of it all */
  const farMetal = new MeshStandardMaterial({ metalness: 1, roughness: .36, envMapIntensity: 1.5, fog: false }), far = u => TOP * (1 - (2 * u - 1) ** 2), hang = [];
  for (const z of [-5, 5]) { add(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => new Vector3(-SPAN + 2 * SPAN * i / 48, 5 + far(i / 48), FAR + z))), 120, 1, 10), farMetal); for (let i = 1; i < 34; i++) hang.push(q => { const u = i / 34, h = far(u); q.position.set(-SPAN + 2 * SPAN * u, 5 + h / 2, FAR + z); q.scale.y = h; }); for (let i = 0; i <= 90; i++) bulb(-SPAN + 2 * SPAN * i / 90, 6 + far(i / 90), FAR + z, 2, .02 + .1 * i / 90, i / 6, 4); for (let i = 0; i < 90; i++) bulb(-220 + i * 4.9, 6.4, FAR + z + 1.5 * Math.sign(z), 1.3, .06, i / 5, 4); }
  many(new CylinderGeometry(.16, .16, 1, 6), farMetal, hang); add(new BoxGeometry(460, 1.2, 14), dark, 0, 5, FAR); add(new BoxGeometry(460, .22, .2), lampOf(.05, 1.8), 0, 5.7, FAR + 7.1); many(new BoxGeometry(4, 14, 13), dark, [-SPAN, SPAN, -120, 120, -175, 175].map(x => q => q.position.set(x, -2, FAR)));
  for (let i = 0; i < 70; i++) { const a = (rnd() - .5) * 420; bulb(a, 1 + rnd() * 3, FAR - 90 - rnd() * 60, .9, .02, rnd() * 9, 3); }      /* the town over the water */

  const col = (n, f) => new BufferAttribute(new Float32Array([].concat(...bulbs.map(f))), n), bg = new BufferGeometry(); bg.setAttribute("position", col(3, b => b.slice(0, 3))); bg.setAttribute("a", col(4, b => b.slice(3)));
  const bulbMat = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { on: { value: 0 }, time: { value: 0 }, scale: { value: 900 }, party: { value: 0 }, sick: { value: 0 }, c: { value: new Color(1, 1, 1) } },
    vertexShader: `attribute vec4 a; uniform float on, time, scale, party, sick; varying float k; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p; float d = max(1., -p.z);
      float lit = clamp((on*1.1 - a.y)*26., 0., 1.), pop = lit * (1. + 1.6*exp(-max(0., on*1.1 - a.y)*34.));
      float chase = .5 + .5*sin(6.2832*(a.z - time*(a.w < .5 ? .55 : .2)*(1.+party*2.6))), run = a.w < .5 ? mix(.45, 1.5, chase*chase) : a.w < 1.5 ? 1. + party*.7*chase : a.w < 3.5 ? .72 + .28*chase + party*.7*chase : .85 + .25*chase;
      k = pop * run * (1. - sick * (a.w < 3.5 ? .5 + .5*step(.5, fract(time*7. + a.z*.37)) : 0.)); float s = a.x * scale / d; k *= min(1., s/2.4) ; gl_PointSize = clamp(s, 2.4, 90.) * (k > 0. ? 1. : 0.); }`,
    fragmentShader: "uniform vec3 c; varying float k; void main(){ float d = length(gl_PointCoord - .5)*2.; float g = smoothstep(.42, .16, d)*1.9 + pow(max(0., 1.-d), 2.6)*.55; if (g*k < .004) discard; gl_FragColor = vec4(mix(c, vec3(1.), smoothstep(.4, .0, d)*.6) * g * k, 1.); }" });
  const lights = new Points(bg, bulbMat); lights.frustumCulled = false; lights.renderOrder = 3; scene.add(lights);

  /* searchlights: one of them follows the pointer */
  const beamMat = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { c: { value: new Color() }, k: { value: 0 } },
    vertexShader: "varying float y; varying vec3 n, v; void main(){ y = uv.y; vec4 p = modelViewMatrix * vec4(position,1.); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform vec3 c; uniform float k; varying float y; varying vec3 n, v; void main(){ float e = pow(abs(dot(normalize(n), normalize(v))), 2.4); gl_FragColor = vec4(c * e * k * pow(1. - y, 1.7) * .2, 1.); }" });
  const cone = new CylinderGeometry(9, .7, 170, 40, 1, true); cone.translate(0, 85, 0);
  const beams = [[-33, -72, .5, 0], [34, -72, 2.1, 0], [-27, -14, 0, 1], [30, -16, 3.7, 0]].map(([x, z, ph, follow]) => { const m = add(cone, beamMat, x, 2, z); m.frustumCulled = false; return { m, ph, follow, a: 0, b: 0 }; });

  /* fireworks */
  const NB = 12, NP = 616, fa = new Float32Array(NB * NP * 4), fp = new Float32Array(NB * NP * 3); for (let i = 0; i < NB; i++) for (let j = 0; j < NP; j++) { const q = i * NP + j; if (j >= 16 && j % 5 !== 1) { fp.copyWithin(q * 3, q * 3 - 3, q * 3); fa.set([i, fa[q * 4 - 3], -1, fa[q * 4 - 1] + 1], q * 4); continue; } const y = rnd() * 2 - 1, t = rnd() * PI * 2, r = Math.sqrt(1 - y * y), v = j < 16 ? 0 : .8 + rnd() * .24; fp.set([Math.cos(t) * r * v, y * v, Math.sin(t) * r * v], q * 3); fa.set([i, rnd(), j < 16 ? j / 16 : -1, 0], q * 4); }
  const fgm = new BufferGeometry(); fgm.setAttribute("position", new BufferAttribute(fp, 3)); fgm.setAttribute("a", new BufferAttribute(fa, 4));
  const shots = Array.from({ length: NB }, () => new Vector4(0, 0, 0, -99)), tones = Array.from({ length: NB }, () => new Color()), sizes = new Array(NB).fill(20), shell = new Points(fgm, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { time: { value: 0 }, scale: { value: 900 }, b: { value: shots }, c: { value: tones }, z: { value: sizes } },
    vertexShader: `attribute vec4 a; uniform float time, scale; uniform vec4 b[${NB}]; uniform vec3 c[${NB}]; uniform float z[${NB}]; varying vec3 t; void main(){ int i = int(a.x + .5); vec4 q = b[i]; float s = time - q.w - max(0., a.w)*.055; vec3 p = q.xyz; float k = 0., sz = 1.05;
      if (a.z >= 0.) { float u = s/.9 + 1. - a.z*.12; if (s < .05 && u > 0. && u < 1.) { p.y -= (1.-u)*(1.-u)*34.; k = u*(1.-a.z)*1.4; sz = .55; } }
      else if (s > 0. && s < 3.2) { float r = z[i]*(1. - exp(-s*2.1)); p += position*r; p.y -= s*s*1.7; k = pow(1. - s/3.2, 1.3)*(1.5 + 3.6*exp(-s*9.)); k *= pow(.62, a.w); sz *= 1. - a.w*.13; k *= s > 1.5 ? .35 + .65*step(.45, fract(a.y*17. + s*(6.+a.y*5.))) : 1.; }
      t = mix(c[i], vec3(1.), .1 + .75*exp(-max(s,0.)*3.6)) * k; vec4 m = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * m; float g = sz*(1.+z[i]*.012)*scale/max(1.,-m.z); gl_PointSize = k > .002 ? clamp(g, 1.8, 60.) : 0.; }`,
    fragmentShader: "varying vec3 t; void main(){ float d = length(gl_PointCoord-.5)*2.; float g = smoothstep(.5,.1,d)*1.7 + pow(max(0.,1.-d),2.4)*.6; gl_FragColor = vec4(t*g, 1.); }" })); shell.frustumCulled = false; shell.renderOrder = 4; scene.add(shell);
  let nb = 0; const fire = (x, y, z, r, wait = 0, tone = null) => { const i = nb = (nb + 1) % NB; shots[i].set(x, y, z, T + .9 + wait); sizes[i] = r; tones[i].copy(tone || look3[(nb * 7) % look3.length]); };

  /* the sky: near black, with a glow behind the bridge */
  const sky = new Mesh(new SphereGeometry(600, 32, 20), new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false, uniforms: { ca: { value: new Vector3() }, cb: { value: new Vector3() }, k: { value: 0 } }, vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `uniform vec3 ca, cb; uniform float k; varying vec3 d; float h(vec3 p){ return fract(sin(dot(p, vec3(12.99,78.23,37.72)))*43758.5453); } void main(){ float a = pow(max(0., dot(normalize(vec3(d.x,0.,d.z)), vec3(0.,0.,-1.))), 2.); vec3 c = vec3(.0014,.0014,.0018);
      c += ca*exp(-abs(d.y)*6.)*(.12+a)*.4*k; c += cb*exp(-abs(d.y)*11.)*pow(a, 5.)*.5*k; vec3 g = floor(d*190.); float s = h(g); if (s > .9965 && d.y > .04) { vec3 f = fract(d*190.) - .5; c += vec3(.5)*smoothstep(.42,.0,length(f))*h(g+3.)*smoothstep(.04,.3,d.y); } gl_FragColor = vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); scene.add(sky);
  const road = new Reflector(new PlaneGeometry(520, 640), { textureWidth: 640, textureHeight: 400, clipBias: .003, shader: roadShader, multisample: 0 }); road.material.transparent = true; road.rotation.x = -PI / 2; road.position.set(0, 0, -190); scene.add(road);
  for (const s of [-1, 1]) { add(new BoxGeometry(.5, .22, 176), dark, s * 9.4, .11, -98); add(new BoxGeometry(.08, .06, 176), lampOf(.5, 1.5), s * 9.12, .22, -98); }

  /* everything that never moves and shares a finish is drawn in one go */
  for (const mat of [metal, dark, iron, farMetal]) { const set = scene.children.filter(m => m.isMesh && !m.isInstancedMesh && m.material === mat); if (set.length > 1) { const geo = mergeGeometries(set.map(m => { m.updateMatrix(); return m.geometry.applyMatrix4(m.matrix); })); set.forEach(m => scene.remove(m)); add(geo, mat); } }

  const xmas = holiday ? dressLot({ scene, PX, arch, stages: STAGES.length, shore: SHORE }) : null;

  const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 }), composer = new EffectComposer(renderer, target), bloom = new UnrealBloomPass(new Vector2(4, 4), .38, .55, .92); composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());

  /* ---- running it */
  const RED = new Color(1.05, .002, .006), GREEN = new Color(.22, 4.2, 1.1), look3 = [new Color(1, 1, 1), new Color(1, 1, 1), new Color(1, 1, 1)], eye = new Vector3(), aim = new Vector3(), v = new Vector3(), ptr = { x: 0, y: 0, tx: 0, ty: 0, at: -9 };
  let host = null, raf = 0, last = 0, T = 0, on = calm ? 1 : 0, arrive = calm ? 1 : 0, ride = null, open = 0, lift = 0, go = 0, sick = 0, dead = false, seen = true, ratio = 1.5, slow = 0, count = 0, drawn = 0, asp = 1.6, pace = 16; const gaps = Array(9).fill(16);
  const path = new CatmullRomCurve3([new Vector3(0, 2.3, 61), new Vector3(0, 2.5, 28), new Vector3(0, 3.1, 2), new Vector3(0, 3.9, -40), new Vector3(0, 5.4, -92), new Vector3(0, 9, -132), new Vector3(0, 13, -158)], false, "centripetal");
  function place() {
    const tall = asp < .95, k = out(arrive), e = ride ? ride.e : 0;
    eye.set(ptr.x * 1.5 + Math.sin(T * .13) * .35, 2.3 + ptr.y * -.35 + (1 - k) * 5.5 + Math.sin(T * .19) * .08, (tall ? 92 : clamp(84 / asp, 48, 74)) + (1 - k) * 34); aim.set(ptr.x * .5, (tall ? 9.5 : 10.2) + (1 - k) * 5, 0); camera.fov = tall ? 42 : 39;
    if (ride) { path.getPointAt(clamp(e), v); eye.lerpVectors(ride.from, v, ease(e * 5)); path.getPointAt(clamp(e + .14), aim); v.set(0, 7.6 + e * 13, FAR); const far = ease((e - .02) / .5); aim.y += 1.6; aim.lerp(v, far); aim.lerpVectors(ride.look, aim, ease(e * 4.4)); camera.fov += 13 * Math.sin(clamp(e * 1.15) * PI); }
    const s = 1 - ease(e * 4); camera.position.copy(eye); camera.lookAt(aim); if (tall) camera.setViewOffset(asp * 1000, 1000, 0, 225 * s, asp * 1000, 1000); else if (host && host.clientWidth > 900) camera.setViewOffset(asp * 1000, 1000, asp * 178 * s, 0, asp * 1000, 1000); else { camera.clearViewOffset(); camera.aspect = asp; } camera.updateProjectionMatrix();
  }
  const lay = () => { lamps.forEach(l => { const u = clamp((on * 1.1 - l.at) * 14), f = u <= 0 ? .025 : u < 1 ? u * (.55 + .45 * Math.sin(u * 40)) : 1; const c = l.jewel === 2 ? RED : l.tint; l.m.color.copy(c).multiplyScalar(l.k * f * (l.jewel === 2 ? .22 : 1) * (l.m === boardMat ? 1 - sick * .5 : 1)); });
    beacon.color.copy(RED).lerp(GREEN, go).multiplyScalar((.25 + .75 * clamp((on - .9) * 12)) * (sick > .02 ? .4 + 1.2 * (Math.sin(T * 26) > 0 ? 1 : 0) : 1)); halo.material.uniforms.c.value.copy(beacon.color).multiplyScalar(.045 + go * .05); bulbMat.uniforms.on.value = on; farMetal.emissiveIntensity = .3 * clamp(on * 6); bulbMat.uniforms.sick.value = sick; sky.material.uniforms.k.value = ease(on * 2.4); beamMat.uniforms.k.value = ease((on - .35) * 2.4); };
  function step(dt) {
    T += dt; arrive = Math.min(1, arrive + dt / 4.2); on = Math.min(1, on + dt / 3.4); sick = Math.max(0, sick - dt * 1.1); ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 2); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 2);
    if (ride) {
      on = Math.min(1, on + dt); const t = ride.t += dt / ride.s; go = ease(t / .35); lift = ease((t - .15) / 1); open = ease((t - .5) / 1.9); const p = clamp((t - .75) / 6.15); ride.e = ease(p) * .72 + p * p * .28;
      while (ride.show.length && t > ride.show[0][0]) { const [, x, y, z, r] = ride.show.shift(); fire(x, y, z, r); } bulbMat.uniforms.party.value = ease(t); if (t > 6.2 && ride.near) { ride.near(); ride.near = null; } if (t >= 6.9 && ride.done) { ride.done(); ride.done = null; }
    }
    leaves.forEach(({ g, s }) => { g.rotation.y = s * open * 1.72; }); booms.forEach(({ g, s }) => { g.rotation.z = -s * lift * 1.4; });
    beams.forEach(b => { let ax = Math.sin(T * .21 + b.ph) * .42 + Math.sin(T * .13 + b.ph * 2) * .16, az = -.26 + Math.sin(T * .17 + b.ph * 1.7) * .2; if (b.follow && T - ptr.at < 4) { ax = .22 + ptr.tx * -.9 - .15; az = -.32 + ptr.ty * -.3; } b.a += (ax - b.a) * Math.min(1, dt * 2.6); b.b += (az - b.b) * Math.min(1, dt * 2.6); b.m.rotation.set(b.b, 0, b.a); });
    road.material.uniforms.time.value = bulbMat.uniforms.time.value = shell.material.uniforms.time.value = T; if (xmas) xmas.tick(T, on, sick); lay(); place();
  }
  const draw = () => { drawn++; composer.render(); };
  function size() { if (!host) return; const w = Math.max(2, host.clientWidth), h = Math.max(2, host.clientHeight), r = Math.min(window.devicePixelRatio || 1, ratio); renderer.setPixelRatio(r); renderer.setSize(w, h, false); composer.setPixelRatio(r); composer.setSize(w, h); bloom.setSize(w * r / 2, h * r / 2); camera.aspect = asp = w / h; bulbMat.uniforms.scale.value = shell.material.uniforms.scale.value = h * r / (2 * Math.tan(20 * PI / 180)); if (xmas) xmas.size(bulbMat.uniforms.scale.value, asp); place(); if (!raf) draw(); }
  const memo = paceOf("lot"); let level = 0; const ease3 = l => { level = l; if (l >= 1) ratio = 1; if (l >= 2) { bloom.enabled = false; ratio = .8; road.getRenderTarget().setSize(320, 200); } if (l >= 3) ratio = .55; }; if (memo.was) ease3(Math.min(3, memo.was));
  function loop(n) {
    raf = 0; if (dead || !host || !seen || document.hidden) return; const gap = Math.max(0, n - last); last = n; gaps[drawn % 9] = gap; pace = [...gaps].sort((a, b) => a - b)[4];
    /* one slow moment may not make the ride jump ahead: time moves at the computer's usual step, not at the length of the hiccup (Tim, 22 Dec: "choppy for my 5090") */
    step(Math.min(ride ? Math.min(.6, Math.max(.034, pace * 1.5 / 1000)) : .05, gap / 1000)); draw();
    /* a slower machine gets fewer pixels, then no glow and a simpler road; the lot itself always stays */
    if (gap < 500 && ++count > 16) { slow = slow * .93 + gap * .07; if (count > 46 && slow > 36 && !ride && !window.__sbForceGL) { count = 0; slow = 0; if (level < 3) { ease3(level + 1); size(); if (level > 1) memo.keep(level); } } }
    raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf && !dead && host && seen && !document.hidden && !calm) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); }); document.addEventListener("visibilitychange", wake);
  addEventListener("pointermove", e => { if (e.pointerType === "touch" || ride) return; ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; ptr.at = T; }, { passive: true });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; canvas.remove(); if (ride && ride.done) ride.done(); });

  const lot = {
    canvas, say,
    mount(el) { host = el; el.prepend(canvas); ro.observe(el); io.observe(el); size(); if (calm) { step(6); draw(); } wake(); },
    /* t: SB_THEME.three, or null for Classic gold and purple */
    theme(t) {
      const q = t || { metal: "#e0a83e", warm: "#ffd68a", far: "#7a45e0", sky: [.055, .012, .17], glow: [.42, .17, .035] }, w = new Color(q.warm), f = new Color(q.far), m = new Color(q.metal);
      metal.color.copy(m); farMetal.color.copy(m); farMetal.emissive.copy(m).lerp(w, .4); lamps.forEach(l => l.tint.copy(w)); boardMat.color.set("#fff"); lamps.find(l => l.m === boardMat).tint.set("#ffffff").lerp(w, .35); bulbMat.uniforms.c.value.copy(w); beamMat.uniforms.c.value.copy(w).lerp(f, .3); look3[0].copy(w); look3[1].set(q.paper && q.warm === "#f2f8ff" ? "#ffc163" : q.metal); look3[2].set(q.warm === "#f2f8ff" ? "#5fa8ff" : q.far);   /* the white lot keeps its only colour for the fireworks */
      sky.material.uniforms.ca.value.set(...q.sky); sky.material.uniforms.cb.value.set(...q.glow); leaf.color.copy(f).lerp(new Color("#1c2a20"), .75).multiplyScalar(.5); if (holiday) leaf.color.lerp(new Color("#c9d6e4"), .4); panels.forEach(([p, far, k]) => p.color.copy(far ? f : w).multiplyScalar(k)); relight(); if (!raf && host) { step(0); draw(); }
    },
    /* the lights are on already for someone who has been here today */
    lit() { on = Math.max(on, .8); arrive = Math.max(arrive, .55); },
    deny() { if (ride) return; sick = 1; if (calm) return; wake(); },
    sparkle(x, y) { if (!ride && !calm) { v.set(x * 2 - 1, 1 - y * 2, .5).unproject(camera).sub(camera.position).normalize(); if (v.y > .03) fire(camera.position.x + v.x * 190, camera.position.y + v.y * 190, camera.position.z + v.z * 190, 16 + Math.random() * 8, -.45); } },
    /* the way in: resolves when the ride is over, or at the time limit whatever happens. near() is called just before the end */
    enter({ ms = 7000, near = null } = {}) { return new Promise(res => { if (calm || dead || !host) return res(); if (pace > 110) ms = Math.min(ms, 2600);   /* this computer is drawing it by hand: keep it short */ let over = false; const done = () => { if (!over) { over = true; res(); } };
      ride = { t: 0, e: 0, s: ms / 6900, from: camera.position.clone(), look: aim.clone(), done, near, show: [[.5, -52, 74, -250, 28], [.9, 58, 78, -270, 32], [1.5, 4, 92, -290, 40], [2.2, -78, 80, -300, 42], [2.6, 70, 86, -310, 44], [3.1, -26, 94, -320, 48], [3.6, 44, 82, -290, 42], [4.0, -84, 84, -330, 48], [4.4, 88, 88, -330, 50], [4.7, -34, 80, -300, 44], [5.0, 14, 92, -330, 58], [5.3, 66, 76, -300, 44], [5.6, -62, 80, -310, 46]] };
      ptr.tx = ptr.ty = 0; lot.skip = () => { if (ride.near) ride.near(); done(); }; wake(); setTimeout(done, ms + 2500); }); }, skip() {},
    unmount() { ro.disconnect(); io.disconnect(); host = null; canvas.remove(); if (raf) cancelAnimationFrame(raf); raf = 0; },
    /* for tests, pictures and films: stop the clock, move it by hand */
    hold() { cancelAnimationFrame(raf); raf = -1; }, step(dt, show = true) { step(dt); if (show) draw(); }, get drawn() { return drawn; }, get calls() { renderer.info.autoReset = false; renderer.info.reset(); draw(); return [renderer.info.render.calls, renderer.info.render.triangles]; },
  };
  say("Good evening"); lay(); return lot;
}
