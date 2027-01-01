// Engraved 3D hero: every surface is shaded with ink lines that follow its form, plus a drawn outline.
import * as T from '/assets/js/vendor/three.module.min.js';

const cv = document.getElementById('gl'), hero = document.getElementById('hero'), root = document.documentElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 100); cam.position.z = 23.5;
const H = 2 * Math.tan(12 * Math.PI / 180) * 23.5;
const INK = new T.Color(), PAP = new T.Color(), CY = new T.Color('#F0382B'), DPR = { value: 1 };
INK.setStyle('#07090D', T.LinearSRGBColorSpace); PAP.setStyle('#FBFBF9', T.LinearSRGBColorSpace); CY.setStyle('#F0382B', T.LinearSRGBColorSpace);
R.outputColorSpace = T.LinearSRGBColorSpace;

// tone: 0 = white object, 1 = black object. base: its paper colour.
const mat = (tone = 0, base = PAP, map = null, dir = .7) => new T.ShaderMaterial({ side: map ? T.DoubleSide : T.FrontSide,
  uniforms: { tone: { value: tone }, base: { value: base }, ink: { value: INK }, px: DPR, map: { value: map }, use: { value: map ? 1 : 0 }, dir: { value: dir } },
  vertexShader: 'varying vec3 n;varying vec2 u;void main(){n=normalize(normalMatrix*normal);u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float tone,px,use,dir;uniform vec3 base,ink;uniform sampler2D map;varying vec3 n;varying vec2 u;
  float ln(float s,float w){float f=abs(fract(s)-.5)*2.,a=max(fwidth(s)*2.,.02);return w<=.02?0.:1.-smoothstep(w-a,w+a,f);}
  void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float l=dot(N,normalize(vec3(-.55,.75,.7)));float d=clamp(.42-l*.62+tone*.62+(1.-abs(N.z))*.16,0.,1.);
  vec2 p=gl_FragCoord.xy/px;float s=(p.x*cos(dir)+p.y*sin(dir)+N.x*17.-N.y*13.)/5.2,c=(p.x*cos(dir+1.25)+p.y*sin(dir+1.25)-N.x*12.+N.y*15.)/5.6;
  float k=max(ln(s,smoothstep(.2,1.,d)*1.12),ln(c,smoothstep(.62,1.15,d)*.9));if(tone>.9)k=max(k,smoothstep(.52,.62,d));
  vec3 b=use>.5?texture2D(map,u).rgb:base;vec3 col=mix(b*(1.-.2*smoothstep(.15,1.,d)),ink,use>.5?k*.75:k);
  float sp=pow(max(dot(N,normalize(vec3(-.42,.6,1.1))),0.),tone>.9?38.:70.),rim=pow(1.-abs(N.z),2.)*max(dot(N,normalize(vec3(.85,-.35,.25))),0.);
  if(use<.5){col=mix(col,vec3(1.),smoothstep(.42,.6,sp)*(tone>.9?.94:.75));col=mix(col,vec3(.941,.22,.169),smoothstep(.2,.34,rim)*(tone>.9?.95:tone>.2?.7:0.));}
  gl_FragColor=vec4(col,1.);}` });
const line = new T.ShaderMaterial({ side: T.BackSide, uniforms: { ink: { value: INK }, w: { value: .035 } }, vertexShader: 'uniform float w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*w;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 ink;void main(){gl_FragColor=vec4(ink,1.);}' });

// black objects swap to a pale outline in the dark theme, so they stay readable
const lineK = line.clone(); lineK.uniforms.ink = { value: new T.Color() }; lineK.uniforms.w = line.uniforms.w;
const tint = () => lineK.uniforms.ink.value.copy(root.dataset.mode === 'dark' ? PAP : INK); tint();
// outline geometry needs one shared normal per corner
const weld = g => { const p = g.attributes.position, m = new Map(), n = g.attributes.normal, out = new Float32Array(p.count * 3); const key = i => (Math.round(p.getX(i) * 1000) + 5e4) * 1e10 + (Math.round(p.getY(i) * 1000) + 5e4) * 1e5 + Math.round(p.getZ(i) * 1000) + 5e4;
  for (let i = 0; i < p.count; i++) { const k = key(i), v = m.get(k) || new T.Vector3(); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); m.set(k, v); }
  for (let i = 0; i < p.count; i++) { const v = m.get(key(i)).clone().normalize(); out.set([v.x, v.y, v.z], i * 3); } const o = g.clone(); o.setAttribute('normal', new T.BufferAttribute(out, 3)); return o; };
const add = (par, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.add(new T.Mesh(weld(g), m === K ? lineK : line)); par.add(o); return o; };
const W = mat(0), K = mat(1), G = mat(.35), C = mat(-.1, CY), PI = Math.PI;
const box = (w, h, d, r = .08) => { const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, PI / 2); s.absarc(-a, b, r, PI / 2, PI); s.absarc(-a, -b, r, PI, 1.5 * PI); s.absarc(a, -b, r, 1.5 * PI, 2 * PI); const g = new T.ExtrudeGeometry(s, { depth: Math.max(.01, d - .08), bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -(d - .08) / 2); return g; };
const lathe = (pts, n = 40) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n), cyl = (a, b, h, n = 32) => new T.CylinderGeometry(a, b, h, n), ball = (r, n = 32) => new T.SphereGeometry(r, n, n * .75);

const cap = () => { const g = new T.Group(); add(g, cyl(.46, .5, .34), K); const t = add(g, box(1.5, 1.5, .1, .04), K, 0, .22, 0, -PI / 2, 0, PI / 4); add(g, ball(.07, 12), C, 0, .32, 0); add(g, cyl(.025, .025, .78, 8), C, .4, .3, .4, 1.57, 0, -.78); add(g, cyl(.07, .1, .42, 10), C, .68, .08, .68); return g; };
const eyes = (g, y, z, r = .2) => [-1, 1].map(s => { const e = new T.Group(); e.position.set(s * r * 1.12, y, z); add(e, ball(r, 24), W); const p = new T.Mesh(ball(r * .56, 16), new T.MeshBasicMaterial({ color: INK })); p.position.z = r * .62; e.add(p); g.add(e); return e; });
const limb = (g, a, b, r, m) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = add(g, new T.CapsuleGeometry(r, A.distanceTo(B), 6, 14), m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return o; };

const make = {
  // Tick: a tall ink-black fellow in a mortarboard
  tick() { const g = new T.Group(); add(g, new T.CapsuleGeometry(.72, 1.15, 12, 36), K); g.eyes = eyes(g, .55, .62, .24); const c = cap(); c.position.set(.05, 1.42, 0); c.rotation.z = -.12; g.add(c);
    limb(g, [-.68, .1, .1], [-1.25, -.35, .35], .13, K); g.arm = limb(g, [.68, .15, .1], [1.3, .85, .25], .13, K); limb(g, [-.3, -1.1, .3], [-.36, -1.35, 1.05], .16, K); limb(g, [.3, -1.1, .3], [.36, -1.35, 1.05], .16, K); add(g, ball(.24, 18), W, -.38, -1.42, 1.22); add(g, ball(.24, 18), W, .4, -1.42, 1.22);
    const m = add(g, new T.TorusGeometry(.13, .035, 8, 20, PI), W, 0, .22, .7, 0, 0, PI); return g; },
  // Rub: an eraser who has seen every wrong answer
  rub() { const g = new T.Group(); add(g, box(1.3, 1, .8, .22), W, 0, .62, 0); add(g, box(1.4, 1.2, .9, .1), C, 0, -.35, 0); g.eyes = eyes(g, .72, .42, .17); add(g, box(.3, .05, .06, .02), K, 0, .4, .46); limb(g, [-.7, -.2, .1], [-1.1, -.65, .3], .1, W); limb(g, [.7, -.2, .1], [1.12, .15, .3], .1, W); limb(g, [-.32, -.95, 0], [-.34, -1.35, .1], .12, W); limb(g, [.32, -.95, 0], [.34, -1.35, .1], .12, W); return g; },
  pen() { const g = new T.Group(); add(g, lathe([[0, 2.5], [.2, 2.48], [.31, 2.3], [.35, .5], [.35, -.9], [.29, -1.5], [.25, -1.7], [0, -1.7]]), K); add(g, cyl(.37, .37, .16), C, 0, .45); add(g, cyl(.28, .28, .08), W, 0, -1.55); add(g, box(.1, 1.5, .09, .04), W, 0, 1.45, .4); const n = add(g, lathe([[0, 0], [.21, 0], [.25, -.25], [.12, -.8], [.015, -1.15], [0, -1.15]]), W, 0, -1.7); n.scale.z = .45; const s = new T.Mesh(box(.02, .6, .02, .005), new T.MeshBasicMaterial({ color: INK })); s.position.set(0, -2.3, .1); g.add(s); return g; },
  planet() { const g = new T.Group(); add(g, ball(1, 56), G); [[1.55, .1], [1.86, .045]].forEach(([r, t]) => { const o = add(g, new T.TorusGeometry(r, t, 10, 90), W, 0, 0, 0, PI / 2 - .62, .22); o.scale.z = .4; }); return g; },
  calc() { const g = new T.Group(); add(g, box(1.6, 2.3, .32, .2), W); add(g, box(1.25, .5, .1, .07), K, 0, .72, .17); for (let i = 0; i < 12; i++) add(g, box(.23, .24, .16, .06), i === 11 ? C : i % 4 === 3 ? K : W, -.49 + (i % 4) * .325, .15 - Math.floor(i / 4) * .42, .2); return g; },
  square() { const s = new T.Shape([[0, 0], [2.3, 0], [0, 2.3]].map(p => new T.Vector2(...p))); s.holes.push(new T.Path([[.42, .42], [.42, 1.3], [1.3, .42]].map(p => new T.Vector2(...p)))); const g = new T.Group(), e = new T.ExtrudeGeometry(s, { depth: .1, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }); e.translate(-.8, -.8, -.05); add(g, e, W); for (let i = 1; i < 11; i++) { const t = new T.Mesh(new T.BoxGeometry(.018, i % 5 ? .1 : .2, .01), new T.MeshBasicMaterial({ color: INK })); t.position.set(-.8 + i * .19, -.8 + (i % 5 ? .06 : .11), .1); g.add(t); } return g; },
  pencil() { const g = new T.Group(); add(g, cyl(.2, .2, 2.7, 6), C); add(g, cyl(.22, .22, .24, 24), W, 0, 1.45); add(g, cyl(.2, .2, .26, 24), K, 0, 1.69); add(g, new T.ConeGeometry(.2, .55, 24), W, 0, -1.62, 0, PI); add(g, new T.ConeGeometry(.075, .2, 16), K, 0, -1.8, 0, PI); return g; },
  script() { const c = document.createElement('canvas'); c.width = 620; c.height = 840; const x = c.getContext('2d'); x.fillStyle = '#FBFBF9'; x.fillRect(0, 0, 620, 840); x.fillStyle = '#07090D'; x.fillRect(44, 50, 210, 26); x.fillRect(44, 92, 130, 12); x.lineWidth = 5; x.strokeStyle = '#07090D';
    for (let i = 0; i < 13; i++) { x.beginPath(); const y = 160 + i * 46, w = [500, 470, 510, 330, 500, 480, 440, 505, 260, 495, 470, 500, 300][i]; for (let k = 44; k < w; k += 7) x.lineTo(k, y + Math.sin(k * .9 + i) * 5 + Math.sin(k * .31 + i * 3) * 5); x.stroke(); }
    x.strokeStyle = '#F0382B'; x.lineWidth = 15; x.lineCap = 'round'; x.lineJoin = 'round'; [[505, 190], [500, 420], [505, 650]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(a + 24, b + 32); x.lineTo(a + 82, b - 48); x.stroke(); }); x.beginPath(); x.ellipse(500, 82, 78, 52, -.1, 0, 7); x.stroke(); x.fillStyle = '#F0382B'; x.font = '900 62px Arial'; x.textAlign = 'center'; x.fillText('19', 500, 104);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; const g = new T.Group(), mk = (m, z, r) => { const p = new T.PlaneGeometry(2.3, 3.1, 24, 24), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 1.1 + .4) * .2 + Math.pow(Math.max(0, a.getY(i) + .3), 2) * .09); p.computeVertexNormals(); const o = new T.Mesh(p, m); o.position.z = z; o.rotation.z = r; const e = new T.BufferGeometry(), q = [], P = i => q.push(a.getX(i), a.getY(i), a.getZ(i) + .006), n = 25; for (let i = 0; i < n; i++) P(i); for (let i = 1; i < n; i++) P(i * n + n - 1); for (let i = n - 2; i >= 0; i--) P((n - 1) * n + i); for (let i = n - 2; i >= 0; i--) P(i * n); e.setAttribute('position', new T.Float32BufferAttribute(q, 3)); o.add(new T.Line(e, new T.LineBasicMaterial({ color: INK }))); g.add(o); }; const blank = document.createElement('canvas'); blank.width = blank.height = 4; const bx = blank.getContext('2d'); bx.fillStyle = '#FBFBF9'; bx.fillRect(0, 0, 4, 4); mk(mat(0, PAP, new T.CanvasTexture(blank)), -.12, .12); mk(mat(-.1, PAP, t), 0, 0); return g; }
};
// kind, desktop [x, y, size], phone [x, y, size] (fractions of the screen from its centre), rotation, drift
const SET = [
  ['tick', [0.33, 0.1, 0.118], [0.17, 0.25, 0.078], [.05, -.25, .02], .1],
  ['script', [0.175, -0.1, 0.07], [-0.31, 0.165, 0.042], [-.12, -.4, -.2], .5],
  ['planet', [0.13, 0.3, 0.06], [0.34, 0.35, 0.034], [.3, .2, -.3], .8],
  ['rub', [0.3, -0.3, 0.078], [-0.09, 0.15, 0.04], [.02, .3, -.05], .2],
  ['pen', [0.1, -0.37, 0.066], [0.38, 0.14, 0.032], [.25, .3, 1.02], .7],
  ['calc', [0.435, -0.27, 0.06], [-0.1, 0.24, 0.032], [-.35, -.4, .22], .9],
  ['square', [0.235, 0.31, 0.036], [-0.35, 0.33, 0.042], [.3, .35, .3], .6],
  ['pencil', [0.462, 0.09, 0.06], [-0.13, 0.345, 0.042], [.2, .2, -.55], 1.1]];
// a drawn shadow under everything, so the objects sit in front of the page
const shade = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ink: { value: INK }, px: DPR }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 ink;uniform float px;varying vec2 u;void main(){float r=length(u),a=1.-smoothstep(.25,1.,r);vec2 p=gl_FragCoord.xy/px;float s=(p.x*.75+p.y*.66)/5.,f=abs(fract(s)-.5)*2.,w=a*.8,e=max(fwidth(s)*2.,.05);gl_FragColor=vec4(ink,(1.-smoothstep(w-e,w+e,f))*step(.02,a)*.5);}' });
// one object at a time, so the page never freezes while they are made
const L = [], rest = () => new Promise((r) => setTimeout(r)); for (const [i, [k, d, m, r, v]] of SET.entries()) { await rest(); L.push((() => { const g = make[k](), h = new T.Group(); h.add(g); scene.add(h); const sh = new T.Mesh(new T.PlaneGeometry(2.7, 2.7), shade); sh.renderOrder = -1; scene.add(sh); return { sh, k, d, m, r, v, i, g, h, s: 0 }; })()); }

let mxd = 9, vw = 1, vh = 1; const size = () => { vw = cv.clientWidth; vh = cv.clientHeight; const dp = Math.min(devicePixelRatio || 1, vw < 760 ? 1.75 : 2, mxd); DPR.value = dp; R.setPixelRatio(dp); R.setSize(vw, vh, false); cam.aspect = vw / vh; cam.updateProjectionMatrix(); line.uniforms.w.value = 2.1 * H / vh; };
let mx = 0, my = 0, sx = 0, sy = 0, dx = 0, spin = 0, vel = 0, down = null;
hero.addEventListener('pointermove', e => { mx = e.clientX / vw * 2 - 1; my = -(e.clientY / vh * 2 - 1); if (down !== null) { vel = (e.clientX - down) * .006; down = e.clientX; dx += vel; } });
cv.addEventListener('pointerdown', e => { down = e.clientX; cv.setPointerCapture(e.pointerId); }); ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => down = null));

let t0 = 0;
function frame(now) {
  const t = (now - t0) / 1000, A = H * cam.aspect, ph = vw < 760, sc = Math.max(0, scrollY) / vh; sx += (mx - sx) * .06; sy += (my - sy) * .06; if (down === null) { dx += vel; vel *= .94; dx *= .985; }
  L.forEach(o => { const p = ph ? o.m : o.d, e = 1, u = Math.min(ph ? vh * .62 : vh, ph ? 9e9 : vw * .62) / vh, bob = RM ? 0 : Math.sin(t * .8 + o.i * 1.7) * Math.min(1, t / 1.6);
    o.h.position.set(p[0] * A + sx * o.v * .35 + p[0] * sc * o.v * 9, p[1] * H + bob * .07 * (o.v + .3) + sy * o.v * .2 + (1 - e) * -6 + sc * (1 + o.v * 5), o.v * .5);
    const S = p[2] * H * u * (.6 + .4 * e); o.sh.position.set(o.h.position.x + S * (.62 - sx * .25), o.h.position.y - S * (.72 + sy * .2) - bob * .05, -2.2); o.sh.scale.setScalar(S * (1 - bob * .05)); o.sh.visible = e > .3;
    o.h.scale.setScalar(S); const live = o.k === 'tick' || o.k === 'rub';
    o.h.rotation.set(o.r[0] - sy * .24 + sc * o.v * 1.2, o.r[1] + sx * .5 + dx * (live ? .6 : 1) + (o.k === 'planet' && !RM ? t * .1 : 0), o.r[2] + bob * .03 + sc * o.v * (o.i % 2 ? 1 : -1));
    if (o.g.eyes) { const ex = (sx * A / 2 - o.h.position.x) * .12, ey = (sy * H / 2 - o.h.position.y) * .14, bl = !RM && t > 1 && (t + o.i) % 4.3 < .13 ? .1 : 1; o.g.eyes.forEach(q => { q.rotation.set(-Math.max(-.6, Math.min(.6, ey)), Math.max(-.7, Math.min(.7, ex)), 0); q.scale.y = bl; }); }
  });
  R.render(scene, cam);
}

// a slow phone gets a smaller canvas first, then half the frames, instead of a stuttering page
let fr = 0, ft = 0, lv = 0, sk = 0; const pace = (dt) => { if (lv > 2 || dt > 400) return; ft += dt; if (++fr < 45) return; const a = ft / fr; fr = ft = 0; if (a > 24) { lv++; mxd = lv === 1 ? 1.25 : 1; size(); } };
let lastN = 0; let on = true, raf = 0; const loop = n => { raf = 0; if (lastN) pace(n - lastN); lastN = n; if (!(lv > 2 && ++sk % 2)) frame(n); if (on && !document.hidden && !RM && !window.NX_AWAY) raf = requestAnimationFrame(loop); }, kick = () => { if (!raf && t0 && !window.NX_AWAY) raf = requestAnimationFrame(loop); };
new IntersectionObserver(e => { on = e[0].isIntersecting; lastN = 0; if (on) kick(); }).observe(hero); document.addEventListener('visibilitychange', kick); addEventListener('resize', () => { size(); kick(); }); addEventListener('nx-mode', () => { tint(); kick(); }); addEventListener('scroll', () => { if (RM) kick(); }, { passive: true });
size(); L.forEach((o) => (o.sh.visible = true)); await rest(); if (R.compileAsync) await R.compileAsync(scene, cam).catch(() => {}); t0 = performance.now(); frame(t0); hero.classList.add('on'); kick();
