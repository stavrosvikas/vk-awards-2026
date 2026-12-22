// 3D shapes που επιπλέουν. Κάθε <i class="blob" data-shape data-tone data-layer="back|front"> στη σελίδα
// είναι μια θέση: το shape ζωγραφίζεται εκεί, σε καμβά πίσω ή μπροστά από το περιεχόμενο.
// Υλικό: σατινέ, με το χρώμα να γυρίζει μέσα στο gradient του ΒΙΝΤΕΟ ΚΛΑΜΠ ανάλογα με τη γωνία.
import { Energy, REACH, simmer } from './energy.js';
import { beats, BAND } from './pulse.js';
// διαδρομή του ρεύματος μέσα σε κάθε σχήμα, από 0 (μπαίνει) ως 1 (βγαίνει). Στα «καλώδια» ακολουθεί τον σωλήνα:
// στα τρία κύματα το ένα μετά το άλλο, στο ελατήριο στροφή στροφή, στη μπομπίνα γύρω γύρω
const KIND = { flame: 0, bolt: 1, wave3: 2, coil: 3, reel: 4, pill: 5, star: 6 };
const PATH = `uniform float W;${BAND}
float along(vec3 p){
if(W<.5)return p.y*.5+.5;
if(W<1.5)return .5-p.y*.5;
if(W<2.5){vec3 q=p*1.3347;float row=floor((q.y-.2*sin(q.x*2.7+.3))*2.+.5);return p.x*.5+.5+row*.13;}
if(W<3.5){vec3 q=p*1.1583;float a=atan(q.z,q.x),y=(q.y+1.)*7.854;return (a+6.2832*floor((y-a)/6.2832+.5))/15.708;}
if(W<4.5)return atan(p.y,p.x)/6.2832+.5;
if(W<5.5)return (atan(p.x*1.1868,(p.y*1.1868+.35)/.75)+1.1)/2.2;
return p.x*.5+.5;}
// στο δαχτυλίδι η αρχή και το τέλος είναι το ίδιο σημείο: ο χτύπος μετριέται κυκλικά (περνάει τη ραφή συνεχόμενα)
// και ανάβει και σβήνει σταδιακά, αλλιώς φαίνεται κόψιμο εκεί που κλείνει ο κύκλος
float b2(float f,float w){return (b1(f-w,14.)+b1(f-w-1.,14.)+b1(f-w+1.,14.))*smoothstep(-.1,.3,f)*(1.-smoothstep(.75,1.3,f));}
float pulse(vec3 p){float w=along(p);if(W>3.5&&W<4.5)return clamp(b2(F.x,w)*H.x+b2(F.y,w)*H.y+b2(F.z,w)*H.z+b2(F.w,w)*H.w,0.,1.);return band(w,W>1.5?14.:12.);}`;
const VS = `attribute vec3 p;attribute vec3 n;uniform mat3 R;uniform vec4 S;uniform vec4 T;uniform float A;uniform float E;uniform float J;varying vec3 N;varying vec3 P;${PATH}
void main(){float f=2.1;vec3 q=p;vec3 ph=vec3(T.x,T.x*.83+1.7,T.x*1.13+4.);
q+=A*vec3(sin(f*p.y+ph.x),sin(f*p.z+ph.y),sin(f*p.x+ph.z));
vec3 m=n-A*f*vec3(cos(f*p.x+ph.z)*n.z,cos(f*p.y+ph.x)*n.x,cos(f*p.z+ph.y)*n.y);
float up=smoothstep(-.7,1.,p.y);q.x+=E*up*up*sin(p.y*3.4-T.x*3.4);q.z+=E*up*up*.6*sin(p.y*2.6-T.x*2.7+1.);
float e=pulse(p);q+=n*e*(W>1.5?.055:.025);
q+=n*(J+.016*e)*(sin(p.x*21.+T.x*47.)*sin(p.y*17.-T.x*39.)+.6*sin(p.y*33.+p.z*27.+T.x*61.));
q=R*q;N=R*m;P=p;float w=1.-q.z*.16;gl_Position=vec4(S.xy*w+q.xy*S.zw,-q.z*.4*w,w);}`;
export const MATERIAL = `
vec3 satin(vec3 n,vec3 P,float t,vec3 M,vec3 L,vec3 K,vec3 X,vec3 Y,float G){
float z=clamp(n.z,0.,1.);float fr=1.-z;
float u=.5+.5*dot(n,normalize(vec3(-.4,.8,.45)));
float film=dot(n,vec3(.5,-.42,.0))*.62+fr*.55+dot(P,vec3(.42,.3,.4))*.5+t*.1;
float a=.5+.5*sin(film*6.2832);
float b=.5+.5*sin(film*6.2832*.6+2.1+P.y*1.3);
vec3 c=mix(K,M,smoothstep(.02,.46,a));
c=mix(c,mix(M,L,.7),smoothstep(.55,1.,a)*.85);
c=mix(c,Y,smoothstep(.5,1.,b)*.55*(.35+.65*a));
c=mix(c,X,smoothstep(.45,0.,b)*.5*a);
c*=.5+.5*smoothstep(.02,.6,u*.75+z*.35);
c+=mix(L,Y,.5)*pow(fr,3.)*(.12+.38*u);
float h=max(dot(n,normalize(vec3(-.35,.6,.85))),0.);
c+=L*(pow(h,10.)*.12+pow(h,70.)*.45*G);
return c;}`;
const FS = `precision highp float;varying vec3 N;varying vec3 P;uniform vec3 M,L,K,X,Y;uniform vec4 T;uniform float G;uniform float Q;${PATH}${MATERIAL}
void main(){float e=pulse(P);if(Q>=0.){gl_FragColor=vec4(clamp(Q+e,0.,1.));return;}vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 c=satin(n,P,T.y,M,L,K,X,Y,G);
float core=.4+.6*clamp(n.z,0.,1.);c+=(mix(Y,L,e)*e*.7+L*pow(e,4.)*.45)*core;
gl_FragColor=vec4(min(c,1.),1.);}`;
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
// κύριο, φωτεινό, σκοτεινό, και δύο χρώματα του gradient που περνούν μέσα από τον ιριδισμό
// Από το brand manual: μπλε #0544BD, gradient #0544BD -> #7E2BC5 -> #BC38B1 -> #F34AA2
export const TONE = {
  pink: ['#F34AA2', '#FFD3EA', '#2B0526', '#BC38B1', '#FF9DCB'],
  blue: ['#0544BD', '#CFE1FF', '#01081F', '#7E2BC5', '#3D8BFF'],
  violet: ['#7E2BC5', '#ECDDFF', '#12042A', '#F34AA2', '#0544BD'],
  magenta: ['#BC38B1', '#FFD6F6', '#24041F', '#0544BD', '#F34AA2'],
};
for (const k in TONE) TONE[k] = TONE[k].map(hex);
// τα τρία φώτα κάθε πεδίου: μαζί κάνουν σχεδόν λευκό, χωριστά δίνουν το φάσμα στις άκρες
const WARM = [[1, .16, .34], [.95, .5, .08], [.42, .22, 1]], COLD = [[.12, .42, 1], [.1, .75, .8], [.85, .2, .75]], MIXED = [[1, .2, .55], [.45, .35, .8], [.15, .5, 1]];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const files = {};
const load = s => files[s] ||= fetch(new URL(`../models/${s}.bin`, import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); });

class Layer {
  constructor(canvas) {
    this.c = canvas; this.mesh = {};
    const gl = this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.dead = false; this.mesh = {}; this.init(); });
    if (gl) this.init();
  }
  init() {
    const gl = this.gl, pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
    gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'n'); gl.linkProgram(pr); gl.useProgram(pr); this.pr = pr; this.en = null;
    this.u = Object.fromEntries(['R', 'S', 'T', 'A', 'M', 'L', 'K', 'X', 'Y', 'G', 'E', 'J', 'Q', 'W', 'F', 'H'].map(k => [k, gl.getUniformLocation(pr, k)]));
    gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.clearColor(0, 0, 0, 0);
  }
  get(s) {
    const m = this.mesh[s]; if (m) return m.n ? m : null;
    this.mesh[s] = {};
    load(s).then(b => {
      const gl = this.gl, h = new DataView(b), nv = h.getUint32(0, true), ni = h.getUint32(4, true); let o = 12 + nv * 6; o += (4 - (nv * 6) % 4) % 4;
      const mk = (t, d) => { const x = gl.createBuffer(); gl.bindBuffer(t, x); gl.bufferData(t, d, gl.STATIC_DRAW); return x; };
      this.mesh[s] = { p: mk(gl.ARRAY_BUFFER, new Int16Array(b, 12, nv * 3)), q: mk(gl.ARRAY_BUFFER, new Int8Array(b, o, nv * 4)), i: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b, o + nv * 4, ni)), n: ni };
    }).catch(e => console.warn('shape', s, e));
    return null;
  }
  size() {
    const d = Math.min(devicePixelRatio || 1, 2), w = this.c.clientWidth, h = this.c.clientHeight;
    if (this.w !== w || this.h !== h || this.d !== d) { this.w = w; this.h = h; this.d = d; this.c.width = w * d; this.c.height = h * d; this.gl.viewport(0, 0, w * d, h * d); }
  }
  draw(items, t, now) {
    const gl = this.gl; if (!gl || this.dead) return; this.size(); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const b of items) {
      const m = this.get(b.shape); if (!m) continue;
      const hot = b.shape === 'flame' || b.shape === 'bolt', kind = KIND[b.shape], bt = beats(now, b.x / this.w), live = b.size > 70 && kind !== undefined && !still && (hot || bt.on), r = b.size * (live ? REACH / 2 : .7), { x, y, size } = b; if (x + r < 0 || x - r > this.w || y + r < 0 || y - r > this.h) continue;
      // data-clip: το σχήμα κόβεται στην κάτω πλευρά του πλαισίου του (πάνω και στα πλάγια μπορεί να βγαίνει)
      if (b.cb != null) { const d = this.d, cb = Math.max(0, Math.min(this.h, b.cb)); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.round((this.h - cb) * d), this.w * d, Math.round(cb * d)); }
      // data-mask: το σχήμα φαίνεται μόνο μέσα στο κουτί του (κόβεται απ' όλες τις πλευρές)
      else if (b.mr) { const d = this.d, q = b.mr; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(q.left * d), Math.round((this.h - q.bottom) * d), Math.max(0, Math.round(q.width * d)), Math.max(0, Math.round(q.height * d))); }
      else gl.disable(gl.SCISSOR_TEST);
      const sc = gl.isEnabled(gl.SCISSOR_TEST);
      if (live) (this.en ||= new Energy(gl)).begin(size * this.d); else gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.q); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
      const s = b.seed, spin = !b.face && (b.shape === 'ball' || b.shape === 'star'), fire = b.shape === 'flame', bolt = b.shape === 'bolt', calm = fire ? .45 : bolt ? .3 : b.face ? .5 : 1; // το σχήμα δεν γυρίζει ποτέ τόσο που να μη διαβάζεται
      const rx = spin ? t * .25 + s : calm * (.45 * Math.sin(t * .41 + s) + b.ty), ry = spin ? t * .33 + s * 2 : (fire || b.face ? .7 : bolt ? .4 : 1) * (.7 * Math.sin(t * .32 + s * 1.7) + b.tx), rz = b.rot + calm * (.2 * Math.sin(t * .25 + s) + b.spin * calm);
      gl.uniform1f(this.u.E, fire && !still ? .07 : 0); gl.uniform1f(this.u.W, kind ?? 6); gl.uniform4fv(this.u.F, bt.F); if (live) gl.uniform4fv(this.u.H, bt.H); else gl.uniform4f(this.u.H, 0, 0, 0, 0);
      const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
      gl.uniformMatrix3fv(this.u.R, false, [cz * cy, sz * cy, -sy, cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx, cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx]);
      live ? gl.uniform4f(this.u.S, 0, 0, 1 / REACH, 1 / REACH) : gl.uniform4f(this.u.S, x / this.w * 2 - 1, 1 - y / this.h * 2, size / this.w, size / this.h);
      const base = live ? simmer(b.shape, t, s) : 0; gl.uniform1f(this.u.J, base * .02); gl.uniform1f(this.u.Q, -1);
      gl.uniform4f(this.u.T, t * .8 + s * 3, t * .5 + s * 2, 0, 0); gl.uniform1f(this.u.A, b.shape === 'ball' ? .03 : bolt ? .02 : fire ? .035 : .06); gl.uniform1f(this.u.G, b.shape === 'ball' ? 1 : .4);
      const [M, L, K, X, Y] = TONE[b.tone] || TONE.violet; gl.uniform3fv(this.u.Y, Y); gl.uniform3fv(this.u.M, M); gl.uniform3fv(this.u.L, L); gl.uniform3fv(this.u.K, K); gl.uniform3fv(this.u.X, X);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
      if (live) {
        // το ίδιο σχήμα άλλη μια φορά, μικρό: πού έχει ρεύμα αυτή τη στιγμή και πόσο
        this.en.mask(); gl.uniform1f(this.u.Q, base); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); if (sc) gl.enable(gl.SCISSOR_TEST);
        this.en.end(this.c.width, this.c.height, [x / this.w * 2 - 1, 1 - y / this.h * 2, size * REACH / this.w, size * REACH / this.h], t, bolt ? 1 : fire ? 0 : .5, s, b.tone === 'pink' ? WARM : b.tone === 'blue' ? COLD : MIXED);
      }
    }
  }
}
let back, front, els = [], parts = [], ptr = [0, 0], cur = [0, 0], last = 0, clock = 0, lastY = 0, speed = 0, root = document;
export function scan() {
  els = [...root.querySelectorAll('.blob')].map((e, i) => ({ e, shape: e.dataset.shape, tone: e.dataset.tone, layer: e.dataset.layer || 'back', face: 'face' in e.dataset, /* data-face: μένει στραμμένο προς εμάς, δεν γυρνάει γύρω γύρω */ rot: (+e.dataset.rot || 0) * Math.PI / 180, clip: e.dataset.clip ? e.closest(e.dataset.clip) : null, mask: e.dataset.mask ? e.closest(e.dataset.mask) : null, seed: i * 1.37 + 1, born: performance.now() + i * 70 }));
}
// έκρηξη από σφαίρες και αστεράκια τη στιγμή της ψήφου
export function burst(x, y, tone, size = 44, spark = 'flame') { // spark: φλογίτσες, ή αστεράκια όταν δεν υπάρχει χορηγός
  if (still) return;
  for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 420 + Math.random() * 640; parts.push({ shape: i % 4 ? 'ball' : i % 8 ? spark : 'bolt', tone: i % 3 ? tone : ['pink', 'blue', 'violet', 'magenta'][i % 4], x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: size * (.35 + Math.random() * .9), seed: Math.random() * 9, rot: 0, spin: 0, tx: 0, ty: 0 }); }
}
const ease = k => { k = Math.min(1, Math.max(0, k)); const q = k - 1; return 1 + 2.2 * q * q * q + 1.2 * q * q; };
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  const sy = scrollY, v = Math.min(2600, Math.abs(sy - lastY) / dt); lastY = sy; speed += (v - speed) * (v > speed ? .25 : .05);
  if (!still) clock += dt * (1 + speed / 700);
  cur[0] += (ptr[0] - cur[0]) * .05; cur[1] += (ptr[1] - cur[1]) * .05;
  const vh = innerHeight, A = [], B = [];
  for (const b of els) {
    const r = b.e.getBoundingClientRect(); if (!r.width || r.bottom < -300 || r.top > vh + 300) continue;
    const turn = still ? 0 : (r.top + r.height / 2 - vh / 2) / vh, g = still ? 1 : ease((now - b.born) / 900), depth = b.layer === 'front' ? 1 : .45;
    (b.layer === 'front' ? B : A).push({ ...b, cb: b.clip ? b.clip.getBoundingClientRect().bottom - 2 : null, mr: b.mask ? b.mask.getBoundingClientRect() : null, size: r.width * g, x: r.left + r.width / 2 + cur[0] * 24 * depth, y: r.top + r.height / 2 + cur[1] * 18 * depth + Math.sin(clock * .7 + b.seed) * r.width * .04, tx: cur[0] * .5 + turn * .9, ty: cur[1] * .4 + turn * .35, spin: turn * .7 });
  }
  for (const p of parts) { p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; B.push(p); }
  parts = parts.filter(p => p.y < vh + 200);
  back.draw(A, clock, now / 1000); front.draw(B, clock, now / 1000);
}
export function start(b, f, scope) {
  if (scope) root = scope;
  back = new Layer(b); front = new Layer(f);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ptr = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  requestAnimationFrame(frame);
}
