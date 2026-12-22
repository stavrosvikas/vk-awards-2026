// Δοκιμές για το AWARDS 2026 σε μία γραμμή: το κείμενο είναι καθαρό και από πάνω του περνάει «γυαλί».
// mode 'reeded': γυαλί με κάθετες νευρώσεις που γλιστράει δεξιά-αριστερά.
// mode 'lens':   στρογγυλή σταγόνα υγρού γυαλιού που περιπλανιέται και μεγεθύνει.
// mode 'vhs':    το κείμενο κάθε τόσο λιώνει οριζόντια σαν ταινία VHS και ξαναμαζεύεται.
// Μέσα στο γυαλί το λευκό παίρνει το gradient του brand (#0544BD → #7E2BC5 → #BC38B1 → #F34AA2).
import { AWARDS } from './awards-path.js';
import { GLYPHS } from './title-glyphs.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 res;uniform float t,mode;
float A(vec2 u){return texture2D(T,vec2(u.x,1.-u.y)).a;}
vec3 grad(float x){x=clamp(x,0.,1.);vec3 a=vec3(.02,.27,.74),b=vec3(.49,.17,.77),c=vec3(.74,.22,.69),d=vec3(.95,.29,.64);
 return x<.33?mix(a,b,x/.33):x<.66?mix(b,c,(x-.33)/.33):mix(c,d,(x-.66)/.34);}
float blur(vec2 u,vec2 r){float s=A(u)*.2;s+=(A(u+vec2(r.x,0.))+A(u-vec2(r.x,0.))+A(u+vec2(0.,r.y))+A(u-vec2(0.,r.y)))*.12;
 s+=(A(u+r*.7)+A(u-r*.7)+A(u+vec2(r.x,-r.y)*.7)+A(u-vec2(r.x,-r.y)*.7))*.08;return s;}
float hash(float x){return fract(sin(x*91.7)*4375.5);}
void main(){vec2 u=v;float asp=res.x/res.y;vec3 col=vec3(0.);float a=0.;
 if(mode<.5){
  // γυαλί με νευρώσεις: μια ζώνη που γλιστράει, μέσα της κάθε νεύρωση μετατοπίζει και θολώνει
  float cx=.5+.36*sin(t*.32)+.06*sin(t*.71),w=.30,edge=.05;
  float m=smoothstep(cx-w-edge,cx-w,u.x)*(1.-smoothstep(cx+w,cx+w+edge,u.x));
  float N=34.,f=fract((u.x-cx)*N)-.5;
  float off=-f*(.55/N)*m;vec2 r=vec2(.006,.012)*m;
  float ca=.006*m;
  float R=blur(u+vec2(off+ca,0.),r),G=blur(u+vec2(off,0.),r),B=blur(u+vec2(off-ca,0.),r);
  float sharp=A(u);
  vec3 g=grad(u.x+.15*sin(t*.4));
  float T=max(R,max(G,B)),body=0.,hl=m*.35*pow(1.-abs(f+.3),24.)*T;
  vec3 txt=vec3(R,G,B)*mix(vec3(1.),g*1.2+.15,.8);
  vec3 inside=txt*T+g*body*(1.-T)+vec3(hl);
  float ai=clamp(T+body+hl,0.,1.);
  col=mix(vec3(sharp),inside/max(ai,.001),m);a=mix(sharp,ai,m);
 } else if(mode<1.5){
  // σταγόνα γυαλιού: φακός που κινείται, με κυματιστό χείλος
  vec2 c=vec2(.5+.38*sin(t*.37),.5+.18*sin(t*.53+1.));vec2 d=(u-c)*vec2(asp,1.);
  float ang=atan(d.y,d.x),rad=.42+.04*sin(ang*3.+t*1.3)+.03*sin(ang*5.-t*.9);
  float L=length(d)/rad,m=1.-smoothstep(.92,1.,L);
  float k=sqrt(max(0.,1.-L*L));vec2 q=c+(u-c)*mix(1.,.55+.25*(1.-k),m);
  float ca=.012*m*L*L;vec2 dir=normalize(d+1e-4)*vec2(1./asp,1.);
  vec2 r=vec2(.0025,.008)*m*L;
  float R=blur(q+dir*ca,r),G=blur(q,r),B=blur(q-dir*ca,r);
  vec3 g=grad(u.x+.2*sin(t*.5));
  float sharp=A(u);
  float T=max(R,max(G,B)),body=m*(.08+.22*smoothstep(.55,1.,L)),hl=m*.6*smoothstep(.85,.97,L)*pow(.5+.5*sin(ang-.8),6.);
  vec3 txt=vec3(R,G,B)*mix(vec3(1.),g*1.2+.15,.75);
  vec3 inside=txt*T+g*body*(1.-T)+vec3(hl);
  float ai=clamp(T+body+hl,0.,1.);
  col=mix(vec3(sharp),inside/max(ai,.001),m);a=mix(sharp,ai,m);
 } else {
  // λιώσιμο VHS: κάθε λίγα δευτερόλεπτα το κείμενο τραβιέται οριζόντια σε κύματα και ξαναμαζεύεται
  float cyc=mod(t,5.5),p=smoothstep(0.,.9,cyc)*(1.-smoothstep(1.8,3.2,cyc));
  float band=sin(u.y*18.+t*3.)*.5+.5,seed=floor(t/5.5);
  float dx=(sin(u.y*7.+t*2.1+seed)*.05+sin(u.y*31.-t*4.)*.012)*p+(band-.5)*.03*p;
  float R=0.,G=0.,B=0.;for(int i=0;i<8;i++){float s=float(i)/7.;float o=dx*s;
   R+=A(u+vec2(o+.008*p,0.));G+=A(u+vec2(o,0.));B+=A(u+vec2(o-.008*p,0.));}
  R/=8.;G/=8.;B/=8.;vec3 g=grad(u.x+dx*4.);
  float sharp=A(u);
  vec3 smear=vec3(R,G,B)*mix(vec3(1.),g*1.2+.15,.8);
  col=mix(vec3(sharp),smear,p);a=mix(sharp,max(R,max(G,B)),p);
  col*=1.-.12*p*step(.5,fract(u.y*res.y/3.));
 }
 a=clamp(a,0.,1.);gl_FragColor=vec4(col,a);}`;

// το κείμενο σε μία γραμμή από τα περιγράμματα της γραμματοσειράς (Heading Now, wdth 520 / wght 900)
function textCanvas(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const [a, b] = AWARDS.lines, cap = AWARDS.cap, gap = cap * .38, total = a.w + gap + b.w, s = W * .84 / total;
  const y0 = H / 2 + cap * s / 2, x0 = (W - total * s) / 2;
  x.fillStyle = '#fff';
  for (const [line, ox] of [[a, 0], [b, a.w + gap]]) for (const l of line.letters) { if (l.ch === ' ') continue; x.setTransform(s, 0, 0, s, x0 + (ox + l.x) * s, y0); x.fill(new Path2D(l.d)); }
  return c;
}

// «ανάσα» των γραμμάτων: όπου περνάει το γυαλί το γράμμα φουσκώνει στη φαρδιά/χοντρή εκδοχή,
// όσο πιο μακριά από το γυαλί τόσο πιο στενό. Τα σημεία ανακατεύονται ανάμεσα σε στενή και φαρδιά εκδοχή.
const glassX = t => .5 + .36 * Math.sin(t * .32) + .06 * Math.sin(t * .71);   // ίδιο με το κέντρο του γυαλιού στο shader
const TRK = .055, ARGS = { M: 2, L: 2, Q: 4, C: 6, Z: 0 };
const lerp = (a, b, k) => a + (b - a) * k, sstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function glyphPath(L, k) {
  const p = new Path2D(); let i = 0; const v = () => { const r = lerp(L.n[i], L.w[i], k); i++; return r; };
  for (const c of L.cmd) {
    if (c === 'M') p.moveTo(v(), v()); else if (c === 'L') p.lineTo(v(), v());
    else if (c === 'Q') p.quadraticCurveTo(v(), v(), v(), v()); else if (c === 'C') p.bezierCurveTo(v(), v(), v(), v(), v(), v()); else p.closePath();
  }
  return p;
}
function morphText(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const G = GLYPHS.letters, em = GLYPHS.em, cap = GLYPHS.cap, n = G.length;
  const inf = new Float32Array(n), ctr = new Float32Array(n).fill(.5);
  const widthAt = ks => G.reduce((w, L, i) => w + lerp(L.adv[0], L.adv[1], ks[i]) + (i < n - 1 ? TRK * em : 0), 0);
  const target = (cx, i) => 1 - sstep(.1, .5, Math.abs(ctr[i] - cx));
  // σταθερή κλίμακα: χωράει και τη φαρδύτερη στιγμή, για να μην «αναπνέει» όλη η λέξη
  let s = 1, maxW = 0;
  for (let j = 0; j <= 40; j++) {
    const cx = .5 + .42 * Math.sin(j / 40 * Math.PI * 2 - Math.PI / 2);
    let pos = 0; const tot0 = widthAt(G.map(() => .5));
    G.forEach((L, i) => { const a = lerp(L.adv[0], L.adv[1], .5); ctr[i] = .5 + ((pos + a / 2) - tot0 / 2) / (tot0 * 1.6); pos += a + TRK * em; });
    maxW = Math.max(maxW, widthAt(G.map((_, i) => target(cx, i))));
  }
  s = Math.min(W * .94 / maxW, H * .62 / cap);
  ctr.fill(.5);
  const y0 = H / 2 + cap * s / 2;
  return {
    canvas: c,
    draw(t, dt) {
      const cx = glassX(t), ease = Math.min(1, dt * 5);
      for (let i = 0; i < n; i++) inf[i] = lerp(inf[i], target(cx, i), ease);
      const tot = widthAt(inf), x0 = (W - tot * s) / 2;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = '#fff';
      let pos = 0;
      G.forEach((L, i) => {
        const a = lerp(L.adv[0], L.adv[1], inf[i]);
        ctr[i] = (x0 + (pos + a / 2) * s) / W;
        if (L.cmd) { x.setTransform(s, 0, 0, s, x0 + pos * s, y0); x.fill(glyphPath(L, inf[i])); }
        pos += a + TRK * em;
      });
      return c;
    },
  };
}

export function glassTitle(canvas, mode = 'reeded') {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false }); if (!gl) return;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k), tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.uniform1f(U('mode'), { reeded: 0, lens: 1, vhs: 2 }[mode]);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  let W = 0, M = null, prev = 0;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d); if (!w || w === W) return; W = w;
    const H = Math.round(w * .2); canvas.width = W; canvas.height = H; canvas.style.height = H / d + 'px'; gl.viewport(0, 0, W, H);
    M = mode === 'reeded' ? morphText(W, H) : null;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, M ? M.draw(still ? 0 : performance.now() / 1000, 1) : textCanvas(W, H)); gl.uniform2f(U('res'), W, H);
  };
  new ResizeObserver(fit).observe(canvas); fit();
  const draw = now => {
    const t = now / 1000, dt = prev ? Math.min(.1, t - prev) : 1; prev = t;
    if (M) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, M.draw(t, dt));
    gl.uniform1f(U('t'), t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (!still) requestAnimationFrame(draw); };
  requestAnimationFrame(draw);
}
