// Ενέργεια γύρω από ένα σχήμα, μόνο εκεί που περνάει ο παλμός (pulse.js). Η λογική του «CSS energy ball»: τρία αντίγραφα του σχήματος γυρίζουν
// σε διαφορετικές τροχιές και το φως τους προστίθεται. Εκεί που πέφτουν μαζί ασπρίζει, στις άκρες χωρίζει σε χρώματα.
// Πάνω σε αυτό ένα πεδίο θορύβου μετακινεί την εικόνα σε μικρά σημεία: το σχήμα τρέμει και ο αέρας γύρω του κουνιέται.
export const REACH = 2.1; // πόσες φορές μεγαλύτερο από το σχήμα είναι το πεδίο γύρω του
const VQ = `attribute vec2 p;uniform vec4 S;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(S.xy+p*S.zw,0.,1.);}`;
const BLUR = `precision mediump float;varying vec2 v;uniform sampler2D B;uniform vec2 D;
void main(){float s=0.,w=0.;for(int i=-6;i<=6;i++){float f=float(i),g=exp(-f*f*.07);s+=texture2D(B,v+D*f).a*g;w+=g;}gl_FragColor=vec4(s/w);}`;
const FIELD = `precision highp float;varying vec2 v;uniform sampler2D B,H;uniform vec4 Z;uniform vec3 C1,C2,C3;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+3.7)*.3+vn(p*4.3+9.1)*.15;}
void main(){
float t=Z.x,bolt=smoothstep(.5,1.,Z.z);float s=clamp(texture2D(H,v).a*1.25,0.,1.);vec2 p=v-.5,fl=mix(vec2(0.,-t*2.6),vec2(t*.5,t*.35),min(1.,Z.z*2.))+Z.w;
vec2 big=vec2(fb(p*9.+fl),fb(p*9.+fl+31.))-.5;
vec2 fine=vec2(vn(p*52.+t*vec2(13.,-17.)),vn(p*52.+t*vec2(-15.,11.)+50.))-.5;
vec2 d=big*.085*s+fine*.02*s;
float a=t*1.7+Z.w;vec2 o1=vec2(cos(a),sin(a)),o2=vec2(cos(2.1-a*1.3),sin(2.1-a*1.3)),o3=vec2(cos(a*.8+4.2),sin(a*.8+4.2));
float r=.013*s;
// διασπορά σαν πρίσμα: εννιά δείγματα από το κόκκινο ως το μπλε, όχι τρία ξεχωριστά αντίγραφα, για να λιώνει το ένα χρώμα στο άλλο
vec3 body=vec3(0.),wt=vec3(0.);float al=0.;vec2 dir=o1*r+big*r*1.6;
for(int i=0;i<9;i++){float x=float(i)/8.;vec3 w=vec3(max(0.,1.-abs(x-.12)*2.4),max(0.,1.-abs(x-.5)*2.6),max(0.,1.-abs(x-.88)*2.4));
vec4 q4=texture2D(B,v+d*.42+dir*(x*2.-1.));body+=q4.rgb*w;wt+=w;al+=q4.a;}
body/=wt;al/=9.;
vec2 e=big*.1+fine*.014;float R=.018;
vec3 g=vec3(texture2D(H,v+e+o1*R).a,texture2D(H,v+e*1.15+o2*R).a,texture2D(H,v+e*.85+o3*R).a);
float edge=smoothstep(.5,.36,max(abs(p.x),abs(p.y)));
float ridge=1.-abs(2.*fb(p*13.+big*2.5+fl*1.3)-1.);ridge=pow(ridge,7.);
vec3 k=pow(min(g*1.3,vec3(1.)),vec3(1.35))*(.3+1.05*ridge);
vec3 halo=C1*k.x+C2*k.y+C3*k.z;
vec2 c=p*46.+fl*2.2+big*3.,id=floor(c);float rnd=h2(id);vec2 q=fract(c)-.5-(vec2(h2(id+7.),h2(id+13.))-.5)*.7;
float ion=step(.8,rnd)*smoothstep(.11,.0,length(q))*(.5+.5*sin(t*9.+rnd*40.));
halo+=mix(C1,vec3(1.),.6)*ion*smoothstep(.08,.35,g.y);
float hot=smoothstep(.45,.95,g.y)*s*.7;
halo*=1.-.35*bolt;
body+=(halo*(.3+.35*s)+hot*.35*(1.-.6*bolt))*al+bolt*al*C1*(.18+.6*s)+bolt*al*al*s*vec3(.22,.3,.3); // ο κεραυνός ανάβει ολόκληρος, για να ξεχωρίζει το ζιγκ-ζαγκ του από τον αέρα
gl_FragColor=vec4(body+halo*(1.-al)*edge,al);}`;
const mix = (gl, vs, fs) => { const pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); } gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); return pr; };
// η φλόγα και ο κεραυνός σιγοβράζουν λίγο και ανάμεσα στους παλμούς, τα υπόλοιπα σχήματα ηρεμούν τελείως
export const simmer = (kind, t, seed) => kind === 'flame' ? .27 + .07 * Math.sin(t * 1.3 + seed) + .04 * Math.sin(t * 3.1 + seed * 2) : kind === 'bolt' ? .2 + .04 * Math.sin(t * 2.3 + seed) : 0;
export class Energy {
  constructor(gl) {
    this.gl = gl; this.blur = mix(gl, VQ, BLUR); this.field = mix(gl, VQ, FIELD);
    const u = (p, ...n) => Object.fromEntries(n.map(k => [k, gl.getUniformLocation(p, k)]));
    this.ub = u(this.blur, 'S', 'B', 'D'); this.uf = u(this.field, 'S', 'B', 'H', 'Z', 'C1', 'C2', 'C3');
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.b = this.target(16, true); this.m = this.target(128, true); this.h = [this.target(128), this.target(128)];
  }
  target(n, depth) {
    const gl = this.gl, t = { n: 0, tex: gl.createTexture(), fb: gl.createFramebuffer(), rb: depth ? gl.createRenderbuffer() : null };
    this.resize(t, n); return t;
  }
  resize(t, n) {
    if (t.n === n) return; const gl = this.gl; t.n = n;
    gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    if (t.rb) { gl.bindRenderbuffer(gl.RENDERBUFFER, t.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, n, n); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.rb); }
  }
  // το σχήμα ζωγραφίζεται πρώτα εδώ μέσα, σε δική του εικόνα
  begin(px) {
    const gl = this.gl; this.resize(this.b, Math.min(1024, Math.max(128, Math.ceil(px * REACH * 2 / 64) * 64)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.b.fb); gl.viewport(0, 0, this.b.n, this.b.n); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  mask() {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.m.fb); gl.viewport(0, 0, 128, 128); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  // και μετά μπαίνει στη σελίδα μαζί με το πεδίο του. S: θέση και μέγεθος, col: τα τρία χρώματα που προστίθενται
  end(w, h, S, t, kind, seed, col) {
    const gl = this.gl, draw = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.DEPTH_TEST); gl.disableVertexAttribArray(1); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.useProgram(this.blur); gl.uniform4f(this.ub.S, 0, 0, 1, 1); gl.uniform1i(this.ub.B, 0); gl.viewport(0, 0, 128, 128);
    let src = this.m; [[.007, 0], [0, .007], [.011, 0], [0, .011]].forEach((d, i) => { const to = this.h[i % 2]; gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.bindTexture(gl.TEXTURE_2D, src.tex); gl.uniform2f(this.ub.D, ...d); draw(); src = to; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.field);
    gl.bindTexture(gl.TEXTURE_2D, this.b.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, src.tex); gl.uniform1i(this.uf.B, 0); gl.uniform1i(this.uf.H, 1);
    gl.uniform4f(this.uf.S, ...S); gl.uniform4f(this.uf.Z, t, 0, kind, seed); ['C1', 'C2', 'C3'].forEach((k, i) => gl.uniform3fv(this.uf[k], col[i])); draw();
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(1); gl.activeTexture(gl.TEXTURE0);
  }
}
