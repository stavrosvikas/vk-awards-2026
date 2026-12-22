// Ο παλμός πάνω στο περίγραμμα μιας κάρτας. Μπαίνει από τη μέση της αριστερής πλευράς, μοιράζεται πάνω και κάτω
// σαν ρεύμα σε δύο καλώδια και ξανασμίγει δεξιά. Εκεί που περνάει το ίδιο το περίγραμμα τινάζεται, τρέμει και σπάει σε χρώματα.
// Όσο δεν περνάει τίποτα, το περίγραμμα είναι σκέτο CSS και εδώ δεν ζωγραφίζεται τίποτα.
import { beats, BAND } from './pulse.js';
export const POWER = 3.5; // ένταση στα περιγράμματα, 0 έως 10: τίναγμα, διάχυση χρωμάτων και λάμψη μαζί
export const SMALL = .7; // στο κινητό (έως 600px πλάτος) η ένταση πέφτει σε αυτό το ποσοστό
const M = 30; // px γύρω από την κάρτα, για να χωράει το τίναγμα
const VS = `attribute vec2 p;uniform vec4 B;uniform vec2 R;varying vec2 v;void main(){vec2 h=B.zw+${M}.;v=p*h;vec2 q=(B.xy+v)/R*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
const FS = `precision highp float;uniform float PW,G;varying vec2 v;uniform vec4 B;uniform float r,bw,t,px;uniform vec3 C0,L0;uniform vec2 K;${BAND}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.6+vn(p*2.3+3.7)*.4;}
float sd(vec2 p){vec2 q=abs(p)-B.zw+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float line(float d){return 1.-smoothstep(-.5*px,.5*px,abs(d+bw*.5)-bw*.5);}
float k1(float x){return exp(-x*x*5200.)-.55*exp(-(x-.028)*(x-.028)*4200.);}
// G: το εξωτερικό πλαίσιο του widget. Χρώμα από το gradient του, και κινείται μόνο προς τα μέσα γιατί έξω κόβεται από το iframe
vec3 gr(float x){vec3 a=vec3(.953,.29,.635),b=vec3(.737,.22,.694),c=vec3(.494,.169,.773),d=vec3(.02,.267,.741);return x<.28?mix(a,b,x/.28):x<.55?mix(b,c,(x-.28)/.27):mix(c,d,(x-.55)/.45);}
void main(){vec3 C=C0,L=L0;if(G>.5){C=gr(clamp(v.x/B.z*.5+.5,0.,1.));L=mix(C,vec3(1.),.3);}
float d=sd(v),d0=d,wl=K.x,hi=mix(1.,.55,(wl-1.)/1.8);if(abs(d+bw*.5)>${M}.)discard;
vec2 a=B.zw-abs(v);float side=step(a.x,a.y),y=abs(v.y),Lp=2.*(B.z+B.w);
float s=mix(B.w+v.x+B.z,v.x<0.?y:2.*B.w+2.*B.z-y,side)/Lp;
float e=band(s,17./sqrt(wl));
float z=PW*hi*clamp((B.z+B.w)/300.,.5,1.); // σε μικρή κάρτα μικρότερο τίναγμα
float jk=11.*z*(k1((F.x-s)/wl)*H.x+k1((F.y-s)/wl)*H.y+k1((F.z-s)/wl)*H.z+k1((F.w-s)/wl)*H.w);
float jn=e*z*((fb(v*.055/wl+t*vec2(2.1,-1.7))-.5)*13.+(vn(v*.22/wl+t*vec2(-19.,23.)/wl)-.5)*5./wl);
if(G>.5)d+=abs(jk)+abs(jn);else d+=jn-jk;
vec3 S=vec3(0.),w=vec3(0.);for(int i=0;i<7;i++){float x=float(i)/6.;vec3 k=vec3(max(0.,1.-x*1.7),max(0.,1.-abs(x-.5)*2.6),max(0.,1.-(1.-x)*1.7));S+=k*line(d+(x-.5)*7.*PW*e);w+=k;}S/=w;
float c0=line(d),k=min(1.,e*1.25)*mix(.5,1.,PW);vec3 c=mix(C*c0,mix(L,vec3(1.),.35)*S,k);float al=mix(c0,max(S.r,max(S.g,S.b)),k);
float ridge=pow(1.-abs(2.*fb(v*.05+t*vec2(1.3,.9))-1.),5.);
vec3 g=mix(C,L,.25)*exp(-abs(d+bw*.5)/(5.+4.*PW))*e*PW*(.22+.8*ridge)*smoothstep(${M}.,${M - 12}.,abs(d));
// γέμισμα: ό,τι ανοίγει ανάμεσα στο περίγραμμα που κουνιέται και στο εσωτερικό παίρνει το χρώμα του εσωτερικού, αλλιώς φαίνεται μαύρο
if(K.y<900.){vec3 q=C*mix(.34,.12,clamp(length(vec2(v.x/(B.z*2.4),(v.y+B.w)/(B.w*2.8))),0.,1.));q=mix(q,C,step(K.y,v.y));
float f=smoothstep(-bw-1.,-bw,d0)*(1.-smoothstep(-.5*px,.5*px,d+bw*.5));c+=q*f*(1.-al);al+=f*(1.-al);}
gl_FragColor=vec4(c+g*(1.-al),al);}`;
const rgb = c => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c.trim(); x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255); };
// band: το χρωματιστό κομμάτι κάτω μέσα στο πλαίσιο (μόνο στη μπάρα των κατηγοριών), για το γέμισμα
// Σε μακριά πλαίσια το κύμα απλώνει και χαμηλώνει: από 400px πλάτος και πάνω, έως 2.8 φορές πιο μακρύ και περίπου στο μισό ύψος
// host: μέσα του μπαίνει ο καμβάς. items: τα στοιχεία με το περίγραμμα. pseudo: αν το περίγραμμα είναι σε ::after
// frame: true για το πλαίσιο του widget (δες G)
export function strokes(host, items, pseudo, band, frame) {
  const cv = Object.assign(document.createElement('canvas'), { className: 'spark' }); cv.setAttribute('aria-hidden', 'true'); host.append(cv);
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true }); if (!gl) { cv.remove(); return; }
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['B', 'R', 'r', 'bw', 't', 'px', 'F', 'H', 'K', 'PW', 'G', 'C0', 'L0'].map(k => [k, gl.getUniformLocation(pr, k)]));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const look = items.map(e => { const s = getComputedStyle(e); return { C: rgb(s.getPropertyValue('--acc')), L: rgb(s.getPropertyValue('--acc-hi') || '#fff') }; });
  let on = false, dead = false; cv.addEventListener('webglcontextlost', () => { dead = true; host.classList.remove('sparking'); });
  const draw = now => {
    if (dead) return;
    if (!cv.isConnected) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return; }
    requestAnimationFrame(draw);
    const t = now / 1000, o = cv.getBoundingClientRect(), seen = o.bottom > 0 && o.top < innerHeight; let any = false;
    const todo = seen ? items.map((e, i) => { const q = e.getBoundingClientRect(), b = beats(t, (q.left + q.width / 2) / innerWidth); any ||= b.on; return b.on && { q, i, F: b.F.slice(), H: b.H.slice() }; }) : [];
    if (any !== on) { on = any; host.classList.toggle('sparking', on); if (!on) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
    if (!on) return;
    const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(o.width * d), Hh = Math.round(o.height * d); if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; gl.viewport(0, 0, W, Hh); }
    gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.R, o.width, o.height); gl.uniform1f(u.t, t); gl.uniform1f(u.px, 1 / d); gl.uniform1f(u.PW, POWER / 6.5 * (innerWidth <= 600 ? SMALL : 1)); gl.uniform1f(u.G, frame ? 1 : 0);
    items.forEach((e, i) => {
      const s = getComputedStyle(e, pseudo || null), q = e.getBoundingClientRect(), b = todo[i];
      gl.uniform4f(u.B, q.left - o.left + q.width / 2, q.top - o.top + q.height / 2, q.width / 2, q.height / 2);
      gl.uniform2f(u.K, Math.min(2.8, Math.max(1, q.width / 400)), band ? band.getBoundingClientRect().top - q.top - q.height / 2 : 999);
      gl.uniform1f(u.r, parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0); gl.uniform1f(u.bw, frame ? 4 : parseFloat(s.borderTopWidth) || 3);
      gl.uniform3fv(u.C0, look[i].C); gl.uniform3fv(u.L0, look[i].L);
      if (b) { gl.uniform4fv(u.F, b.F); gl.uniform4fv(u.H, b.H); } else { gl.uniform4f(u.F, -9, -9, -9, -9); gl.uniform4f(u.H, 0, 0, 0, 0); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
  };
  requestAnimationFrame(draw);
}
