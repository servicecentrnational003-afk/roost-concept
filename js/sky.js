// Draws a place at night: photo, light on the ground, reflection in the water, drones on the grass, lights in the air.
const VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;

const SCENE = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D dark, other, lit, mask, near, wide;
uniform vec2 res; uniform vec4 fr; uniform float hor, turn, time, foot; uniform float bins[8]; uniform vec3 col; uniform float cut, fold, k, up, snow, phase, day; uniform vec2 band; uniform vec3 top, low; uniform vec4 moon;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float shore(float x){ float t=clamp(x,0.,.999)*7.; int i=int(t); return mix(bins[i],bins[min(i+1,7)],smoothstep(0.,1.,fract(t))); }
vec3 photo(vec2 p){ return mix(texture(dark,p).rgb,texture(other,p).rgb,k); }
vec3 high(vec2 p){ return mix(textureLod(dark,p,6.).rgb,textureLod(other,p,6.).rgb,k); }
void main(){
  vec2 s=vec2(v.x,1.-v.y)*res;
  vec2 p=(s-fr.xy)/fr.zw;
  float y0=band.x, y1=band.y;                                   // the water between these is squeezed by cut
  p.y=p.y<y0?p.y:p.y<y1-cut?mix(y0,y1,(p.y-y0)/(y1-cut-y0)):p.y+cut;
  float below=max(0.,p.y-hor);
  p.x+=turn*(.006+.045*below);
  vec4 m=texture(mask,p);
  // small moving wavelets, tighter towards the far shore
  float d=1./(below+.018);
  vec2 q=vec2((p.x-.5)*d*3.2, d*2.4);
  float w1=n(q*vec2(1.3,5.)+vec2(time*.25,time*.9))-.5, w2=n(q*vec2(3.1,11.)-vec2(time*.4,time*1.3))-.5;
  float rough=.0015+below*.030;
  vec2 rip=vec2(w1*.45+w2*.3, w1+w2*.8)*rough;
  vec2 pp=p+rip*m.r*vec2(.25,.35);
  vec3 dk=photo(pp), lt=texture(lit,pp).rgb;
  float over=smoothstep(.03,-.01,p.y);                       // above the photo the sky goes on
  if(over>0.){ vec3 e=high(vec2(clamp(p.x,.05,.95),.02))*mix(1.,.72,clamp(-p.y*1.6,0.,1.)); dk=mix(dk,e,over); lt=mix(lt,dk,over); }
  float L=shore((s.x/res.x));
  vec3 grade=mix(vec3(.70,.76,.80),vec3(1.06,1.02,.97),day), c=dk*grade;
  c+=max(lt-dk,0.)*L*2.1*mix(vec3(1.),col,.62);
  c+=dk*L*.34*col*(1.-smoothstep(.0,.05,hor-p.y));
  if(m.r>.01){
    float hy=fr.y+hor*fr.w, ym=hy-(s.y-hy)*fold;
    vec3 r=vec3(0.); float sum=0., jit=h(s+fract(time*.7)*37.)-.5;
    for(int i=0;i<11;i++){
      float k=(float(i)-5.+jit)/5., g=exp(-k*k*1.6);
      vec2 u=vec2(s.x+(rip.x+k*rip.y*.18)*fr.w*1.5, ym+(rip.y*1.5+k*(.004+below*.06))*fr.w*fold)/res;
      r+=(texture(near,vec2(u.x,1.-u.y)).rgb*1.15+texture(wide,vec2(u.x,1.-u.y)).rgb*.22)*g; sum+=g;
    }
    float glint=.62+.9*smoothstep(-.18,.42,w1+w2*.6);
    c+=r/sum*m.r*glint*1.25;
  }
  vec3 sky=mix(top,low,smoothstep(0.,1.,s.y/res.y))*grade;
  c=mix(c,sky,smoothstep(.5,.96,up));
  { vec2 g=s/res.y*46.; vec2 i=floor(g); float a=h(i+7.); vec2 o=vec2(h(i+1.3),h(i+4.7))*.8+.1; float b=smoothstep(.075,.0,length(g-i-o));   // stars where the photo has none
    c+=b*step(.955,a)*(.25+.2*sin(time*1.7+a*90.))*max(over,smoothstep(.6,1.,up))*(1.-smoothstep(.1,.35,top.b)); }
  if(moon.w>.002){ vec2 q=(s-moon.xy)/moon.z; float d=length(q);
    if(d<1.02){ vec3 nn=vec3(q.x,-q.y,sqrt(max(0.,1.-d*d))); float li=smoothstep(-.03,.16,dot(nn,vec3(sin(phase),0.,-cos(phase))));
      float sea=n(q*2.3+9.)*.5+n(q*5.+3.)*.25; vec3 mc=vec3(.93,.9,.8)*(1.02-sea*.62)*li+vec3(.03,.04,.045); c=mix(c,c*.5+mc,smoothstep(1.02,.96,d)*moon.w); }
    c+=vec3(.36,.38,.33)*exp(-max(d-1.,0.)*1.1)*step(1.,d)*.32*moon.w*(.5-.5*cos(phase)); }
  if(snow>0.) for(int i=0;i<3;i++){ float z=float(i), sc=38.-z*11.; vec2 g=s/res.y*sc+vec2(sin(time*.35+z*2.)*.7,-time*(1.5+z*.35)); vec2 id=floor(g); float a=h(id+z*17.);
    vec2 o=vec2(h(id+2.1),h(id+5.9))*.7+.15; c+=smoothstep(.085,.0,length(g-id-o))*step(.58,a)*snow*(.10+L*.62*col)*(.55+.45*z*.5); }
  c*=1.-day*.46*smoothstep(.34,.0,s.y/res.y);
  c*=1.-.28*smoothstep(.45,.95,length((v-.5)*vec2(1.05,.9)));
  c+=(h(s+fract(time)*61.)-.5)*.022;
  float f=smoothstep(res.y-foot*1.9,res.y-foot*.55,s.y);
  c=mix(c,vec3(.031,.043,.035),max(f,smoothstep(.90,.995,p.y)));
  o=vec4(c,1.);
}`;

const LIGHT = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D sharp, wide, mask; uniform vec2 res; uniform vec4 fr; uniform float turn, foot;
void main(){ vec2 s=vec2(v.x,1.-v.y)*res; vec2 p=(s-fr.xy)/fr.zw; p.x+=turn*.006;
  float tree=texture(mask,p).g*step(0.,p.x);
  vec3 c=texture(sharp,v).rgb+texture(wide,v).rgb*.34; c*=1.-tree*.94;
  c*=1.-smoothstep(res.y-foot*1.4,res.y-foot*.7,s.y);
  o=vec4(1.-exp(-c*1.25),1.); }`;

const DOT_V = `#version 300 es
in vec4 a; in vec4 b; uniform vec2 res; out vec3 c; out float hard;
void main(){ gl_Position=vec4(a.x/res.x*2.-1.,1.-a.y/res.y*2.,0.,1.); gl_PointSize=a.z*7.; c=b.rgb*a.w; hard=b.a; }`;
const DOT_F = `#version 300 es
precision highp float; in vec3 c; in float hard; out vec4 o;
void main(){ float r=length(gl_PointCoord-.5)*7.; if(r>3.5) discard; float core=smoothstep(1.15,.55,r), halo=exp(-r*r*.9)*.35;
  float peak=max(c.r,max(c.g,c.b)); o=vec4(mix(c,vec3(peak),core*.38)*core*1.5+c*halo*1.35,1.); }`;

const BODY_V = `#version 300 es
in vec4 a; in vec4 b; uniform vec2 res; out vec4 k;
void main(){ gl_Position=vec4(a.x/res.x*2.-1.,1.-a.y/res.y*2.,0.,1.); gl_PointSize=a.z; k=vec4(a.w,b.rgb); }`;
const BODY_F = `#version 300 es
precision highp float; in vec4 k; out vec4 o; uniform sampler2D drone; uniform float day;
void main(){ vec4 t=texture(drone,gl_PointCoord,-.6); vec3 c=t.rgb*(.42+day*vec3(.62,.52,.40)+k.gba*1.1)+t.a*vec3(.008,.012,.012);
  float led=exp(-dot(gl_PointCoord-vec2(.5,.6),gl_PointCoord-vec2(.5,.6))*130.);
  float sh=exp(-pow(length((gl_PointCoord-vec2(.5,.74))*vec2(2.1,9.)),2.))*.55;
  float al=max(t.a,sh*(1.-t.a)); o=vec4(c+led*vec3(.62,.56,.42)*(1.-day),al)*k.x; }`;

const DOWN = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D t; uniform vec2 px;
void main(){ vec3 c=texture(t,v).rgb*4.; c+=texture(t,v+px).rgb+texture(t,v-px).rgb+texture(t,v+vec2(px.x,-px.y)).rgb+texture(t,v+vec2(-px.x,px.y)).rgb; o=vec4(c/8.,1.); }`;
const UP = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D t, base; uniform vec2 px;
void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=float((2-abs(x))*(2-abs(y))); c+=texture(t,v+vec2(x,y)*px).rgb*w; } o=vec4(c/16.*1.25+texture(base,v).rgb,1.); }`;

export async function makeSky(canvas, small) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');

  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x));
      gl.attachShader(p, x);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p);
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  };
  const P = { scene: prog(VS, SCENE), light: prog(VS, LIGHT), dot: prog(DOT_V, DOT_F), body: prog(BODY_V, BODY_F), down: prog(VS, DOWN), up: prog(VS, UP) };

  const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
  const tex = (img, mip) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const px = small ? 1440 : 2560, shelf = new Map(), tone = new Map();
  const none = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, none);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  const eye = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); eye.canvas.width = 1; eye.canvas.height = 16;
  /** Photos by name: 'lake-dark', 'lake-lit', 'lake-mask'. Each is fetched once. */
  const load1 = name => {
    if (!shelf.has(name)) shelf.set(name, load(name.endsWith('mask') || name === 'drone' ? `img/${name}.png` : `img/${name}-${px}.webp`).then(i => {
      eye.drawImage(i, i.width * .3, 0, i.width * .4, i.height, 0, 0, 1, 16);
      const q = y => [...eye.getImageData(0, y, 1, 1).data].slice(0, 3).map(v => v / 255);
      tone.set(name, [q(0), q(5)]);
      const t = tex(i, true); ready.set(name, t); return t;
    }));
    return shelf.get(name);
  };
  const ready = new Map(), get = name => ready.get(name) || none;
  const need = names => Promise.all(names.map(load1));
  const has = names => names.every(n => ready.has(n));
  await need(['drone']);

  const quad = gl.createVertexArray(); gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const cloud = () => {
    const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
    return { vao, buf };
  };
  const dots = cloud(), bodies = cloud();

  let targets = [], W = 0, H = 0;
  function resize(w, h) {
    if (w === W && h === H) return; W = canvas.width = w; H = canvas.height = h;
    targets.forEach(t => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); targets = [];
    const add = (w, h) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      targets.push({ t, f, w, h });
    };
    add(w, h);
    let a = w, b = h; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); add(a, b); }   // 1..6 going down
    for (let i = 5; i >= 1; i--) add(targets[i].w, targets[i].h);                                                  // 7..11 going up
  }
  const use = p => { gl.useProgram(p.p); return p.u; };
  const bind = (u, t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  const to = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : W, t ? t.h : H); };
  const full = () => { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const points = (c, data, n) => { gl.bindVertexArray(c.vao); gl.bindBuffer(gl.ARRAY_BUFFER, c.buf); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 8), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, n); };

  function draw(s) {
    let u;
    gl.disable(gl.BLEND);
    to(targets[0]); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    u = use(P.dot); gl.uniform2f(u.res, W, H); if (s.nDots) points(dots, s.dots, s.nDots);
    gl.disable(gl.BLEND);
    u = use(P.down);
    for (let i = 1; i <= 6; i++) { to(targets[i]); bind(u.t, targets[i - 1].t, 0); gl.uniform2f(u.px, 1 / targets[i - 1].w, 1 / targets[i - 1].h); full(); }
    u = use(P.up);
    let last = targets[6];
    for (let i = 7; i <= 11; i++) { const base = targets[12 - i]; to(targets[i]); bind(u.t, last.t, 0); bind(u.base, base.t, 1); gl.uniform2f(u.px, 1 / last.w, 1 / last.h); full(); last = targets[i]; }

    to(null);
    u = use(P.scene);
    bind(u.dark, get(s.dark), 0); bind(u.lit, get(s.lit), 1); bind(u.mask, get(s.mask), 2); bind(u.other, get(s.other), 5);
    gl.uniform1f(u.k, s.k); gl.uniform1f(u.up, s.up); gl.uniform1f(u.snow, s.snow); gl.uniform1f(u.day, s.day); gl.uniform2f(u.band, ...s.band); gl.uniform3f(u.top, ...s.top); gl.uniform3f(u.low, ...s.low); gl.uniform4f(u.moon, ...s.moon); gl.uniform1f(u.phase, s.phase); bind(u.near, targets[1].t, 3); bind(u.wide, targets[11].t, 4);
    gl.uniform2f(u.res, W, H); gl.uniform4f(u.fr, ...s.frame); gl.uniform1f(u.hor, s.hor); gl.uniform1f(u.cut, s.cut); gl.uniform1f(u.fold, s.fold); gl.uniform1f(u.turn, s.turn); gl.uniform1f(u.time, s.time % 600);
    gl.uniform1f(u.foot, s.foot); gl.uniform1fv(u.bins, s.bins); gl.uniform3f(u.col, ...s.color); full();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    u = use(P.body); gl.uniform2f(u.res, W, H); bind(u.drone, get('drone'), 0); gl.uniform1f(u.day, s.day); if (s.nBodies) points(bodies, s.bodies, s.nBodies);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    u = use(P.light); bind(u.sharp, targets[0].t, 0); bind(u.wide, targets[11].t, 1); bind(u.mask, get(s.mask), 2);
    gl.uniform2f(u.res, W, H); gl.uniform4f(u.fr, ...s.frame); gl.uniform1f(u.turn, s.turn); gl.uniform1f(u.foot, s.foot); full();
  }
  return { resize, draw, need, has, tone, get size() { return [W, H]; } };
}
