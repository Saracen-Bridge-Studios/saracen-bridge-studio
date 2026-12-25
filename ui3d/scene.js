/* The bridge in real 3D (2.0.0). Tim, 21 Dec 2026: "can we bring 3d, or book like animation to this site ... make this look like its
   from the future". Built into ui/scene3d.js by scripts/build_scene.sh (three.js, MIT, tree-shaken, no internet at run time).
   Shown on Home; the sign-in page has its own scene, the lot (lot.js). It is decoration: every word and button is ordinary page content on top of it, and
   the drawn bridge (ui/brand/span.svg) stays underneath for machines that can't or shouldn't run it. */
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry,
  DoubleSide, FogExp2, Group, HalfFloatType, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Points, PointsMaterial, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { snowfall, strand } from "./holiday.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

import { paceOf } from "./lot.js"; export { createLot } from "./lot.js"; export { createJonny } from "./jonny.js";   /* same three.js, one download */

const HALF = 32, RISE = 15.5, WATER = -4.6, RIB = 3.4;
const arch = x => RISE * (1 - (x / HALF) ** 2);
/* where the camera stands for each page; `look` is what it faces. Pointer and scroll move it a little from here. */
const SHOTS = {
  home: { pos: [-42, 2.6, 21], look: [-9, 6.4, 0], fov: 41, shift: .235 },
  phone: { pos: [-34, 2.2, 47], look: [-1, 5.4, 0], fov: 50, shift: 0 },
};

const DECK = new CatmullRomCurve3([[-74, 7.5, 21], [-58, 4.6, 9], [-42, 3.1, 1.6], [-24, 2.9, 0], [-6, 2.9, 0], [12, 3, 0], [27, 3.5, 0], [40, 5.2, 0]].map(p => new Vector3(...p)), false, "centripetal");

const waterShader = {
  name: "Water", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, wash: { value: new Vector3(.95, .85, .5) } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main(){ vUv = textureMatrix * vec4(position,1.); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform vec3 wash; varying vec4 vUv; varying vec3 vW;
    float w(vec2 p){ p *= 1.5; return sin(p.x*.9+time*.7)*.5 + sin(p.y*1.7-time*.55+p.x*.3)*.35 + sin((p.x+p.y)*3.1+time*1.1)*.15; }
    void main(){
      float d = distance(cameraPosition, vW), k = clamp(1. - d/130., 0., 1.);
      vec2 n = vec2(w(vW.xz) - w(vW.xz+vec2(.35,0.)), w(vW.xz) - w(vW.xz+vec2(0.,.35)));
      vec4 u = vUv; float far = clamp(d/60., .18, 1.); u.x += n.x*.016*u.w*far; u.y += n.y*.05*u.w*far;
      vec3 c = texture2DProj(tDiffuse, u).rgb * wash;
      float graze = pow(1. - clamp(normalize(cameraPosition - vW).y, 0., 1.), 2.2);
      vec3 deep = vec3(.004,.003,.008);
      gl_FragColor = vec4(mix(deep, c, .26 + .5*graze), clamp(1.25 - d/105., 0., 1.));
      #include <colorspace_fragment>
    }`,
};

function paperTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 332; const g = c.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 332); g.fillStyle = "#3a3026";
  let y = 34; const rows = [[24, 120], 0, [24, 200], [24, 176], 0, [98, 60], [64, 128], [64, 110], 0, [98, 44], [64, 120], 0, [24, 204], [24, 190], [24, 90], 0, [24, 130], 0, [24, 196], [24, 150], 0, [98, 56], [64, 126], [64, 92]];
  for (const r of rows) { if (r) g.fillRect(r[0], y, r[1], 3.4); y += 11.6; }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function createScene({ shot = "home", calm = false, holiday = false } = {}) {
  const canvas = document.createElement("canvas"); canvas.className = "gl"; canvas.setAttribute("aria-hidden", "true");
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.setClearColor(0x050505, 1);
  const scene = new Scene(); scene.fog = new FogExp2(0x040306, .0115);
  const camera = new PerspectiveCamera(44, 1, .1, 420);

  /* light the gold with a small painted room: purple below and behind, warm above, so the metal has something to reflect */
  const env = new Scene(), lamps3 = [];
  const panel = (color, k, w, h, p) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(k), side: DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m); lamps3.push([m.material, color, k]); };
  env.add(new Mesh(new SphereGeometry(40, 16, 12), new MeshBasicMaterial({ color: 0x07060a, side: BackSide })));
  panel("#ffe2a0", 9, 26, 5, [0, 22, 6]); panel("#ffd27a", 5, 6, 22, [-24, 4, 12]); panel("#7a3fe0", 7, 40, 9, [6, -7, -22]); panel("#8a55ff", 3, 8, 14, [26, 2, -6]);
  const relight = () => { const pm = new PMREMGenerator(renderer), old = scene.environment; scene.environment = pm.fromScene(env, .02).texture; pm.dispose(); if (old) old.dispose(); }; relight();

  const gold = new MeshStandardMaterial({ color: 0xe0a83e, metalness: 1, roughness: .27, envMapIntensity: 1.25 });
  const dark = new MeshStandardMaterial({ color: 0x1a1410, metalness: .85, roughness: .5, envMapIntensity: .8 });
  const lampMat = new MeshBasicMaterial({ color: new Color(3.2, 2.2, 1.0) }), sparkMat = new MeshBasicMaterial({ color: new Color(5, 3.6, 1.6) });
  const lit = new MeshBasicMaterial({ color: new Color(1.9, 1.25, .5) });
  const bridge = new Group(); scene.add(bridge);

  const pts = z => Array.from({ length: 49 }, (_, i) => { const x = -HALF + (2 * HALF * i) / 48; return new Vector3(x, arch(x), z); });
  const ribs = [-RIB, RIB].map(z => new CatmullRomCurve3(pts(z)));
  for (const c of ribs) {
    bridge.add(new Mesh(new TubeGeometry(c, 160, .3, 12), gold));
    const edge = new Mesh(new TubeGeometry(new CatmullRomCurve3(c.points.map(p => p.clone().setY(p.y + .36))), 160, .035, 6), lit); bridge.add(edge);
  }
  const o = new Object3D(), many = (geo, mat, list) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((f, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); f(o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); bridge.add(m); return m; };
  const hangers = [], braces = [], lamps = [], piers = [];
  for (let i = 1; i < 32; i++) { const x = -HALF + i * 2; for (const z of [-RIB, RIB]) hangers.push(q => { const h = arch(x); q.position.set(x, h / 2, z); q.scale.set(1, h, 1); });
    if (i % 2 === 0 && arch(x) > 4.6) braces.push(q => { q.position.set(x, arch(x), 0); q.rotation.x = Math.PI / 2; q.scale.set(1, RIB * 2, 1); }); }
  for (let x = -148; x <= 148; x += 4) for (const z of [-RIB - .5, RIB + .5]) lamps.push(q => q.position.set(x, .62, z));
  for (const x of [-140, -112, -84, -56, -HALF, HALF, 56, 84, 112, 140]) piers.push(q => { q.position.set(x, (WATER - 2) / 2 - .5, 0); q.scale.set(Math.abs(x) === HALF ? 2.6 : 1.5, Math.abs(WATER) + 2, RIB * 2 + 1.6); });
  many(new CylinderGeometry(.045, .045, 1, 6), gold, hangers); many(new CylinderGeometry(.13, .13, 1, 8), gold, braces);
  many(new BoxGeometry(1, 1, 1), dark, piers); many(new SphereGeometry(.085, 8, 6), lampMat, lamps);
  const deck = new Mesh(new BoxGeometry(320, .5, RIB * 2 + 1.8), dark); deck.position.y = -.1; bridge.add(deck);
  for (const z of [-RIB - .9, RIB + .9]) { const e = new Mesh(new BoxGeometry(320, .07, .07), lit); e.position.set(0, .18, z); bridge.add(e); }

  /* the idea: a script crosses the bridge. Pages drift over the deck from one bank to the other, and light runs up the arches */
  const paper = paperTexture();
  const N = calm ? 9 : 16, sheet = new PlaneGeometry(1.7, 2.2, 8, 1);
  { const p = sheet.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / 1.7 + .5) * Math.PI) * .22); sheet.computeVertexNormals(); }
  const pages = new InstancedMesh(sheet, new MeshStandardMaterial({ color: 0xf3ead8, map: paper, emissiveMap: paper, side: DoubleSide, roughness: .85, metalness: 0, emissive: 0xf3dcb2, emissiveIntensity: .5, envMapIntensity: .7 }), N);
  pages.frustumCulled = false; scene.add(pages);
  const seeds = Array.from({ length: N }, (_, i) => ({ o: i / N, z: ((i * 7919) % 100) / 100 * 4.4 - 2.2, h: 2 + ((i * 6151) % 100) / 100 * 5.2, r: ((i * 3571) % 100) / 100 * 6.28, s: .75 + ((i * 2203) % 100) / 100 * .5 }));
  const sparks = new InstancedMesh(new SphereGeometry(.16, 8, 6), sparkMat, 10); sparks.frustumCulled = false; scene.add(sparks);

  /* dust in the light, and a purple dawn behind the far bank */
  const D = 260, dp = new Float32Array(D * 3); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < D; i++) { dp[i * 3] = rnd() * 110 - 55; dp[i * 3 + 1] = rnd() * 26 - 3; dp[i * 3 + 2] = rnd() * 60 - 26; }
  const dg = new BufferGeometry(); dg.setAttribute("position", new BufferAttribute(dp, 3));
  const dust = new Points(dg, new PointsMaterial({ color: 0xffd9a0, size: .06, transparent: true, opacity: .38, blending: AdditiveBlending, depthWrite: false })); scene.add(dust);
  const sky = new Mesh(new SphereGeometry(300, 32, 20), new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false, uniforms: { ca: { value: new Vector3(.055, .012, .17) }, cb: { value: new Vector3(.42, .17, .035) } },
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `uniform vec3 ca, cb; varying vec3 d; void main(){ float h = d.y, a = pow(max(0., dot(normalize(vec3(d.x,0.,d.z)), normalize(vec3(.55,0.,-1.)))), 3.);
      vec3 c = vec3(.0016,.0014,.002); c += ca*exp(-abs(h)*9.)*a*.62; c += cb*exp(-abs(h)*46.)*a*.30; gl_FragColor = vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); scene.add(sky);

  const water = new Reflector(new PlaneGeometry(420, 260), { textureWidth: 512, textureHeight: 512, clipBias: .003, shader: waterShader, multisample: 0 });
  water.material.transparent = true; water.material.fog = false; water.rotation.x = -Math.PI / 2; water.position.y = WATER; scene.add(water);
  /* 2.4.5: snow over the water, and coloured lights along the arch, for the holidays only */
  const xmas = []; if (holiday) { const v = new Vector3(), list = []; for (const rib of ribs) for (let i = 0; i <= 64; i++) { rib.getPoint(i / 64, v); list.push([v.x, v.y - .55, v.z, .75, 0, i]); } const s = strand(list); s.material.uniforms.on.value = 1; const f = snowfall({ n: 2600, box: [70, 40, 64], floor: WATER, size: 1.5 }); scene.add(s, f); xmas.push(s.material, f.material); }

  const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(4, 4), .42, .55, .9); composer.addPass(bloom); composer.addPass(new OutputPass());

  const pos = new Vector3(), look = new Vector3(), ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let host = null, raf = 0, t0 = performance.now(), T = 0, last = 0, scroll = 0, tScroll = 0, fly = null, parked = false, now = shot, seen = true, dead = false, ratio = 1.5, slow = 0, count = 0, enter = 0, level = 0, every = 0, acc = 0;

  function place() {
    const narrow = camera.aspect < .95, a = SHOTS[narrow ? "phone" : now] || SHOTS.home, k = 1 - Math.pow(1 - Math.min(1, enter), 3);
    pos.set(...a.pos); look.set(...a.look);
    pos.x += (1 - k) * -7 + ptr.x * 2.2 + Math.sin(T * .11) * .9 + scroll * 24; pos.y += (1 - k) * 4 + ptr.y * -1.1 + Math.sin(T * .17) * .22 + scroll * 7; pos.z += (1 - k) * 9 - scroll * 5;
    look.x += ptr.x * .8 + scroll * 16; camera.fov = a.fov;
    /* the crossing (back in 2.4.4, Tim: "where did ... the bridge crossing animations go?"): in from the water, onto the deck, under the arches to the far bank */
    if (fly) { const p = Math.min(1, (performance.now() - fly.at) / fly.ms), e = p * .55 + (p * p * (3 - 2 * p)) * .45; DECK.getPoint(e, pos); DECK.getPoint(Math.min(1, e + .16), look); look.x += 9; look.y += 1.1 + 1.6 * Math.sin(e * Math.PI); camera.fov = (narrow ? 66 : 52) + 14 * Math.sin(p * Math.PI); bloom.strength = .42 - .27 * Math.min(1, Math.sin(p * Math.PI) * 1.6);   /* no surge of light as the arch goes by */
      if (p >= .86 && fly.near) { fly.near(); fly.near = null; } if (p >= 1 && fly.done) { fly.done(); fly.done = null; } }
    pos.y = Math.max(WATER + 1.4, pos.y); camera.position.copy(pos); camera.lookAt(look); if (host && !fly && a.shift) camera.setViewOffset(1000, 1000, -a.shift * 1000, 0, 1000, 1000); else camera.clearViewOffset(); camera.updateProjectionMatrix();
  }
  function step(dt) {
    T += dt; enter += dt / 2.4; ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 2.4); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 2.4); scroll += (tScroll - scroll) * Math.min(1, dt * 5);
    water.material.uniforms.time.value = T; xmas.forEach(m => { m.uniforms.time.value = T; });
    seeds.forEach((q, i) => { const u = (q.o + T * .012 * q.s) % 1, x = MathUtils.lerp(-62, 62, u), fade = Math.min(1, Math.min(u, 1 - u) * 9);
      o.position.set(x, q.h + Math.sin(T * .5 * q.s + q.r) * .5, q.z); o.rotation.set(Math.sin(T * .31 + q.r) * .5, q.r + T * .22 * q.s, Math.cos(T * .27 + q.r) * .35); o.scale.setScalar(q.s * fade); o.updateMatrix(); pages.setMatrixAt(i, o.matrix); }); pages.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 10; i++) { const u = (i / 5 + T * .055) % 1; ribs[i % 2].getPoint(u, o.position); o.position.y += .4; o.rotation.set(0, 0, 0); o.scale.setScalar(Math.sin(u * Math.PI) * .9 + .1); o.updateMatrix(); sparks.setMatrixAt(i, o.matrix); } sparks.instanceMatrix.needsUpdate = true;
    dust.position.x = Math.sin(T * .05) * 2; dust.position.y = Math.sin(T * .08) * .6; place();
  }
  const draw = () => composer.render();
  function size() {
    if (!host) return; const w = Math.max(2, host.clientWidth), h = Math.max(2, host.clientHeight), r = Math.min(window.devicePixelRatio || 1, ratio);
    xmas.forEach(m => { m.uniforms.scale.value = h * r / (2 * Math.tan(22 * Math.PI / 180)); }); renderer.setPixelRatio(r); renderer.setSize(w, h, false); composer.setPixelRatio(r); composer.setSize(w, h); bloom.setSize(w * r / 2, h * r / 2); camera.aspect = w / h; place(); if (!raf) draw();
  }
  /* a machine that can't keep up gets fewer pixels, then no glow, then fewer pictures a second with room left for the page in between.
     It never stops (2.4.4). It only steps down, and it is remembered for a day. */
  const memo = paceOf("home"), lower = l => { level = l; if (l >= 1) ratio = 1; if (l >= 2) { bloom.enabled = false; ratio = .75; } if (l >= 3) { ratio = .6; every = Math.max(100, every); } }; if (memo.was) lower(Math.min(3, memo.was));
  function loop(n) {
    raf = 0; if (parked || dead || !host || !seen || document.hidden) return;
    const gap = Math.max(0, n - last); last = n;   /* a frame's clock can start before ours */
    if (every && !fly) { acc += gap; if (acc >= every) { const t = performance.now(); step(Math.min(.12, acc / 1000)); draw(); acc = 0; every = Math.min(900, Math.max(100, every * .7 + (performance.now() - t) * 3 * .3)); } raf = requestAnimationFrame(loop); return; }
    step(Math.min(.05, gap / 1000)); draw();
    if (gap < 500 && ++count > 20) { slow = slow * .95 + gap * .05; if (count > 80 && slow > 36 && !fly && !window.__sbForceGL) { const slow0 = slow; count = 0; slow = 0; if (level === 2) every = slow0 * 3; lower(level + 1); size(); if (level > 1) memo.keep(level); } }
    raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf && !parked && !dead && host && seen && !document.hidden && !calm) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); });
  document.addEventListener("visibilitychange", wake);
  addEventListener("pointermove", e => { if (e.pointerType === "touch") return; ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; canvas.remove(); });   /* the drawn bridge is still underneath */

  return {
    canvas,
    mount(el, name) { if (dead && !canvas.isConnected && renderer.getContext().isContextLost()) return; ro.disconnect(); io.disconnect(); host = el; now = name || now; tScroll = scroll = 0; seen = true; enter = calm ? 1 : enter; el.prepend(canvas); ro.observe(el); io.observe(el); size(); if (calm) { step(3); draw(); } wake(); },
    unmount() { ro.disconnect(); io.disconnect(); host = null; canvas.remove(); if (raf) cancelAnimationFrame(raf); raf = 0; },
    /* sign-in worked: across the bridge. Settles on time whatever happens; near() is called just before the end */
    /* made ready ahead of time and drawn once, then left alone, so building it never lands in the middle of the ride */
    park(el) { parked = true; this.mount(el, "home"); step(0); draw(); },
    crossOver(ms = 4400, near = null) { return new Promise(res => { if (calm || dead || !host) return res(); parked = false; enter = 1; fly = { at: performance.now(), ms, near, done: res }; wake(); setTimeout(res, ms + 900); }); },
    scroll(v) { tScroll = Math.max(0, Math.min(1, v)); },
    /* t: SB_THEME.three, or null for Classic */
    theme(t) {
      const w = t && new Color(t.warm), tint = (m, r, g, b, k) => t ? m.color.copy(w).multiplyScalar(k) : m.color.setRGB(r, g, b);
      gold.color.set(t ? t.metal : 0xe0a83e); gold.roughness = t ? .36 : .27; tint(lit, 1.9, 1.25, .5, 1.5); tint(lampMat, 3.2, 2.2, 1, 2.6); tint(sparkMat, 5, 3.6, 1.6, 4); dust.material.color.set(t ? t.warm : 0xffd9a0);
      pages.material.color.set(t && t.paper || 0xf3ead8); pages.material.emissive.set(t && t.paper || 0xf3dcb2);
      sky.material.uniforms.ca.value.set(...(t ? t.sky : [.055, .012, .17])); sky.material.uniforms.cb.value.set(...(t ? t.glow : [.42, .17, .035]));
      const n = w && w.clone().lerp(new Color(t.metal), .35); water.material.uniforms.wash.value.set(...(t ? [n.r, n.g, n.b] : [.95, .85, .5]));
      lamps3.forEach(([m, c, k], i) => m.color.set(t ? (i < 2 ? t.warm : t.far) : c).multiplyScalar(k)); relight(); if (!raf && host) { step(0); draw(); }
    },
    still(t, n = 90) { cancelAnimationFrame(raf); raf = 0; dead = true; for (let i = 0; i < n; i++) step(t / n); size(); draw(); },
  };
}
