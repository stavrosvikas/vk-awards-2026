// Λογότυπο: το ΒΙΝΤΕΟ ΚΛΑΜΠ κυματίζει συνεχώς (όπως το Wave Warp του After Effects)
// και το AWARDS 2026 είναι φουσκωτά γράμματα στο ίδιο υλικό με τα 3D shapes.
import { MATERIAL, TONE } from './shapes.js';
import { AWARDS } from './awards-path.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loops = new Set();
let run = false;
function tick(now) { for (const f of loops) f(now / 1000); requestAnimationFrame(tick); }
const loop = f => { loops.add(f); if (!run) { run = true; requestAnimationFrame(tick); } };

// ---------- κυματιστό λογότυπο ----------
// Όπως στο After Effects (vk-anim/VK_logo_VHS_wave.aep): το λογότυπο ισιώνεται πρώτα (logo_straight_white.svg)
// και μετά περνά από Wave Warp, Height 6.8, Width 171, Speed 0.32, Direction 180, με το λογότυπο ~550px φαρδύ και ~640px ψηλό.
// Κάθε οριζόντια λωρίδα μετακινείται δεξιά-αριστερά με ημίτονο που κατεβαίνει προς τα κάτω.
// Οι τιμές σε μονάδες του SVG (το στοιβαγμένο λογότυπο είναι 507 x 592): 550px στο AE = 507 μονάδες.
// ΠΡΟΣΩΡΙΝΟ: όταν βγει το loop του After Effects σε JSON, μπαίνει αυτό στη θέση του.
const AMP = 6.8 * 507 / 550, LEN = 171 * 592 / 640, SPEED = .32;
const FILES = { stack: '../../img/logo_straight_white.svg', line: '../../img/logo_straight_line_white.svg' }, imgs = {};
const img = k => imgs[k] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(FILES[k], import.meta.url).href; });
// stack: ΒΙΝΤΕΟ πάνω από ΚΛΑΜΠ. line: σε μία γραμμή, όπως στο header του site
export async function waveLogo(canvas, kind = 'stack') {
  const im = await img(kind), ctx = canvas.getContext('2d'), src = document.createElement('canvas');
  let W = 0, H = 0, d = 1, amp = 0, len = 0;
  const fit = () => {
    const w = canvas.clientWidth; d = Math.min(devicePixelRatio || 1, 2);
    if (!w || w === W) return; W = w;
    const k = W * d / (im.width + AMP * 2); amp = AMP * k; len = LEN * k;
    const lw = Math.round(im.width * k), lh = Math.round(im.height * k); H = lh;
    canvas.width = Math.round(W * d); canvas.height = H; canvas.style.height = H / d + 'px';
    src.width = lw; src.height = lh; const c = src.getContext('2d'); c.clearRect(0, 0, lw, lh); c.drawImage(im, 0, 0, lw, lh);
  };
  new ResizeObserver(fit).observe(canvas); fit();
  const draw = t => {
    if (!W) return; ctx.clearRect(0, 0, canvas.width, canvas.height);
    const band = Math.max(1, Math.round(d));
    for (let y = 0; y < H; y += band) ctx.drawImage(src, 0, y, src.width, band, amp + Math.sin((y / len - t * SPEED) * Math.PI * 2) * amp, y, src.width, band);
  };
  if (still) { draw(0); new ResizeObserver(() => draw(0)).observe(canvas); } else loop(draw);
}

// ---------- γράμματα-μαξιλάρια ----------
// Κάθε γράμμα είναι ελεύθερο φουσκωμένο μπαλόνι στο δικό του σχήμα, κολλητά στο διπλανό του (και στη σειρά από κάτω).
// Δεν λιώνουν μαζί: εκεί που ακουμπάνε σχηματίζεται ραφή.
// Όταν ένα γράμμα φουσκώνει, η ραφή μετακινείται προς το διπλανό: το σπρώχνει. Κινούνται μόνα τους, χωρίς ποντίκι.
const CELL = 256;            // μέγεθος κάθε γράμματος στην υφή, σε pixels
const DM = 56;               // πόση απόσταση από την άκρη κρατάμε (pixels υφής)
const ROUND = .12, FAT = .02; // στρογγύλεμα γωνιών και πάχος του γράμματος, ως ποσοστό του ύψους κεφαλαίου
const INF = .11, RISE = .3, GAP = .2; // φούσκωμα και καμπυλότητα (ως ποσοστό του ύψους κεφαλαίου), κενό ανάμεσα στις σειρές
const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D A;uniform vec4 G[10];uniform vec4 C[10];uniform float n,cells,t,Rp,Inf;uniform vec2 res,m;
uniform vec3 M1,L1,K1,X1,Y1,M2,L2,K2,X2,Y2;${MATERIAL}
float field(vec2 px){float a1=-1e3,a2=-1e3;
 for(int i=0;i<10;i++){if(float(i)>=n)break;vec4 g=G[i],c=C[i];vec2 hs=c.xy*g.z,p=px-g.xy;
  vec2 q=.5+p/(hs*.84)*c.zw;float k=sqrt((hs.x*.84)/(c.z*${CELL}.)*(hs.y*.84)/(c.w*${CELL}.));
  float gd=-${DM}.*k;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)gd=(texture2D(A,vec2((g.w+q.x)/cells,q.y)).r-.5)*2.*${DM}.*k;
  float o=gd+Inf*g.z;
  if(o>a1){a2=a1;a1=o;}else if(o>a2)a2=o;}
 return min(a1,(a1-a2)*.5);}
float hgt(float e){float x=clamp(e/Rp,0.,1.);return sqrt(1.-(1.-x)*(1.-x));}
void main(){vec2 px=v*res;float f=field(px);if(f<-1.)discard;
 float e=1.5,h=hgt(f);
 float hx=hgt(field(px+vec2(e,0.)))-hgt(field(px-vec2(e,0.))),hy=hgt(field(px+vec2(0.,e)))-hgt(field(px-vec2(0.,e)));
 vec3 nn=normalize(vec3(-hx*Rp/(2.*e)*.8,hy*Rp/(2.*e)*.8,1.));
 vec3 P=vec3((v.x-.5)*res.x/res.y*1.2,(.5-v.y)*1.2,h);
 vec3 a=satin(nn,P,t*.5,M1,L1,K1,X1,Y1,.7),b=satin(nn,P+1.3,t*.5+1.,M2,L2,K2,X2,Y2,.7);
 vec3 c=mix(a,b,smoothstep(.1,.9,v.x+.12*sin(t*.35+v.y*3.)));
 c*=mix(.35,1.,smoothstep(0.,Rp*.35,f));
 float al=clamp(f/1.2+.3,0.,1.);gl_FragColor=vec4(c*al,al);}`;

// ακριβής απόσταση από την άκρη (Felzenszwalb): για κάθε pixel μέσα στο mask, πόσο απέχει από το πιο κοντινό έξω
function edt1(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = ((f[q] + q * q) - (f[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; }
}
function chamfer(mask, w, h) {
  const I = 1e10, D = new Float64Array(w * h), f = new Float64Array(Math.max(w, h)), d = new Float64Array(f.length), v = new Int32Array(f.length), z = new Float64Array(f.length + 1);
  for (let i = 0; i < w * h; i++) D[i] = mask[i] ? I : 0;
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = D[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) D[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = D[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) D[y * w + x] = Math.sqrt(d[x]); }
  return D;
}
const signedDist = (inside, n) => { const a = chamfer(inside, n, n), out = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) out[i] = !inside[i]; const b = chamfer(out, n, n), S = new Float32Array(n * n); for (let i = 0; i < n * n; i++) S[i] = inside[i] ? a[i] - .5 : .5 - b[i]; return S; };
function smooth(A, n, r) {
  const T = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -r; k <= r; k++) s += A[y * n + Math.min(n - 1, Math.max(0, x + k))]; T[y * n + x] = s / (2 * r + 1); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -r; k <= r; k++) s += T[Math.min(n - 1, Math.max(0, y + k)) * n + x]; A[y * n + x] = s / (2 * r + 1); }
}
// υφή με όλα τα γράμματα δίπλα-δίπλα: απόσταση από την άκρη, με στρογγυλεμένες γωνίες
function atlas(letters, cap) {
  const half = [], N = letters.length, S = CELL * .6 / cap, data = new Uint8Array(CELL * N * CELL * 4), c = document.createElement('canvas'); c.width = c.height = CELL; const x = c.getContext('2d', { willReadFrequently: true });
  const r = ROUND * cap * S, fat = FAT * cap * S;
  letters.forEach((l, k) => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CELL, CELL); x.fillStyle = '#fff';
    const [x0, y0, x1, y1] = l.b; half.push([(x1 - x0) / 2 * S / CELL, (y1 - y0) / 2 * S / CELL]); x.setTransform(S, 0, 0, S, CELL / 2 - (x0 + x1) / 2 * S, CELL / 2 - (y0 + y1) / 2 * S); x.fill(new Path2D(l.d));
    const px = x.getImageData(0, 0, CELL, CELL).data, m = new Uint8Array(CELL * CELL); for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3] > 127;
    // στρογγύλεμα: μίκρυνε κατά r, ξαναμεγάλωσε κατά r + πάχος, και ομάλυνε
    let D = signedDist(m, CELL); for (let i = 0; i < m.length; i++) m[i] = D[i] > r;
    D = signedDist(m, CELL); for (let i = 0; i < m.length; i++) D[i] += r + fat;
    smooth(D, CELL, 2); smooth(D, CELL, 2);
    for (let y = 0; y < CELL; y++) for (let xx = 0; xx < CELL; xx++) { const o = (y * CELL * N + k * CELL + xx) * 4, v = Math.round(127.5 + Math.max(-DM, Math.min(DM, D[y * CELL + xx])) / DM * 127.5); data[o] = data[o + 1] = data[o + 2] = v; data[o + 3] = 255; }
  });
  return { data, w: CELL * N, h: CELL, scale: S, half };
}
export async function inflate(canvas, tones = ['pink', 'blue']) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k);
  ['M', 'L', 'K', 'X', 'Y'].forEach((k, i) => { gl.uniform3fv(U(k + '1'), TONE[tones[0]][i]); gl.uniform3fv(U(k + '2'), TONE[tones[1]][i]); });
  const letters = AWARDS.lines.flatMap((l, row) => l.letters.map(x => ({ ...x, row, lw: l.w }))).filter(l => l.ch !== ' ');
  const A = atlas(letters, AWARDS.cap), tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, A.w, A.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, A.data);
  gl.uniform1f(U('n'), letters.length); gl.uniform1f(U('cells'), letters.length);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  // θέσεις από τη στοιχειοθεσία της γραμματοσειράς, κάθε γράμμα με τις δικές του αναλογίες
  const st = letters.map((l, i) => ({ s: 1, vs: 0, x: 0, vx: 0, cx: 0, cy: 0, hw: 0, hh: 0, i }));
  const cap = AWARDS.cap, wide = Math.max(...AWARDS.lines.map(l => l.w));
  let W = 0, H = 0, d = 1;
  const fit = () => {
    d = Math.min(devicePixelRatio || 1, 2); const w = Math.round(canvas.clientWidth * d); if (!w || w === W) return;
    const s = w / (wide + cap * .5), lh = cap * s, pad = cap * .28 * s;
    W = w; H = Math.round(lh * 2 + lh * GAP + pad * 2); canvas.width = W; canvas.height = H; canvas.style.height = H / d + 'px'; gl.viewport(0, 0, W, H);
    letters.forEach((l, i) => { const [x0, y0, x1, y1] = l.b;
      st[i].cx = (W - l.lw * s) / 2 + (l.x + (x0 + x1) / 2) * s; st[i].cy = pad + l.row * lh * (1 + GAP) + (cap + (y0 + y1) / 2) * s;
      st[i].hw = (x1 - x0) / 2 * s / .84; st[i].hh = (y1 - y0) / 2 * s / .84; });
    gl.uniform2f(U('res'), W, H); gl.uniform1f(U('Rp'), RISE * lh); gl.uniform1f(U('Inf'), INF * lh);
  };
  new ResizeObserver(fit).observe(canvas); fit();
  const G = new Float32Array(40), C = new Float32Array(40), same = (i, j) => st[j] && letters[j].row === letters[i].row;
  let last = 0, next = 1;
  const draw = t => {
    const dt = Math.min(.04, t - last || .016); last = t;
    // κάθε τόσο ένα γράμμα φουσκώνει λίγο παραπάνω· τα διπλανά πιέζονται, ξεφουσκώνουν λίγο και παραμερίζουν
    if (t > next) { const k = Math.floor(Math.random() * st.length); st[k].vs += .55 + Math.random() * .35; next = t + .8 + Math.random() * 1.4; }
    st.forEach((q, i) => {
      let push = 0, press = 0;
      for (const j of [i - 1, i + 1]) if (same(i, j)) { const o = st[j], dir = Math.sign(q.cx - o.cx), over = (o.s - 1) * o.hw - (q.s - 1) * q.hw * .5 + (o.x - q.x) * dir; if (over > 0) { push += dir * over; press += over; } }
      const breathe = .015 * Math.sin(t * 1.05 + i * 1.7);
      q.vs += ((1 + breathe - q.s) * 55 - q.vs * 5.5 - press / q.hw * 30) * dt; q.s += q.vs * dt;
      q.vx += (push * 40 - q.x * 60 - q.vx * 7) * dt; q.x += q.vx * dt;
      G.set([q.cx + q.x, q.cy, q.s, i], i * 4); C.set([q.hw, q.hh, A.half[i][0], A.half[i][1]], i * 4);
    });
    gl.uniform4fv(U('G'), G); gl.uniform4fv(U('C'), C); gl.uniform1f(U('t'), t); gl.uniform2f(U('m'), 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  if (still) { draw(2); new ResizeObserver(() => draw(2)).observe(canvas); } else loop(draw);
}
