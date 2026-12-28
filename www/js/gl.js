// Motor gráfico: todo lo que se ve es una rejilla de caracteres.
// Pasadas: 1) luz con sombras (1 píxel por carácter)  2) mundo  3) figuras
//          4) niebla  5) resplandor de lo emisivo.
// Unidades del mundo: en cada una caben DEN caracteres a lo ancho. Un carácter mide 1 x 1.75.
'use strict';
const ASP = 1.75, DEN = 1.3, TC = 13, TR = 8;           // baldosa: 13 columnas x 8 filas
const TW = TC / DEN, TH = TR * ASP / DEN;               // y su tamaño en unidades
const GLYPHS = 95, MAXL = 12, MAXM = 8;
// Códigos especiales de la capa del mundo (los demás son glifo + 1)
const C_FLOOR = 97, C_WATER = 98, C_TOP = 99, EMIT = 128;

const GFX = (() => {
  const S = {};
  let gl, cv, cw, ch, W, H, gw, gh, progs = {}, tex = {}, fb = {}, vbo, vao, vaoFS;
  const MAXQ = 6000, F = 11, data = new Float32Array(MAXQ * 4 * F);
  let nq = 0;

  const VS_FS = `#version 300 es
  void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
  const HEAD = `#version 300 es
  precision highp float;precision highp int;precision highp sampler2D;out vec4 o;
  float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  `;
  // Luz: una muestra por carácter, con sombras suaves para la vela
  const FS_LIGHT = HEAD + `
  uniform sampler2D map;uniform ivec2 org;uniform vec2 msz;uniform int nl,soft;
  uniform vec4 lp[${MAXL}];uniform vec4 lc[${MAXL}];uniform vec3 amb;uniform float time;
  const vec2 T=vec2(${TW.toFixed(5)},${TH.toFixed(5)});
  float ray(vec2 a,vec2 b,ivec2 own,int n){
    vec2 d=b-a;float s=1.;
    for(int i=1;i<n;i++){vec2 p=a+d*(float(i)/float(n));ivec2 t=ivec2(floor(p/T));
      if(t==own)continue;float m=texelFetch(map,t,0).r;
      if(m>.9)return 0.;
      if(m>.3){vec2 q=p-(vec2(t)+vec2(.5,.62))*T;s=min(s,smoothstep(2.2,4.2,length(q)));}}
    return s;}
  void main(){
    vec2 c=floor(gl_FragCoord.xy)+vec2(org);vec2 p=(c+.5)*vec2(1.,${ASP})/${DEN};
    ivec2 t=ivec2(floor(p/T));vec4 m=texelFetch(map,t,0);
    float wall=step(.9,m.r),k=1.;
    if(wall>.5){float below=texelFetch(map,t+ivec2(0,1),0).r;
      if(below<.9){p.y=(float(t.y)+1.)*T.y+1.;k=.85;t.y+=1;}else k=.5;}
    vec3 L=amb*(.25+.75*texture(map,p/T/msz).g);
    float j=h2(c)*6.283;
    for(int i=0;i<nl;i++){
      vec2 q=lp[i].xy;float r=lp[i].z,d=distance(p,q);if(d>=r)continue;
      float a=pow(1.-d/r,1.2),s=0.;
      if(lp[i].w>.5){
        if(soft>0){for(int n=0;n<4;n++){float w=j+float(n)*1.571;s+=ray(p,q+vec2(cos(w),sin(w))*2.6,t,18);}s*=.25;}
        else s=ray(p,q,t,16);
      }else s=ray(p,q,t,9);
      L+=lc[i].rgb*a*s*k;}
    o=vec4(L*.4,1);}`;
  const COMMON = HEAD + `
  uniform sampler2D atlas,light;uniform vec2 cell,cam,lorg,lsz;uniform float time,bright,H;
  float gly(int g,vec2 f){return texelFetch(atlas,ivec2((vec2(g%16,g/16)+clamp(f,0.,.999))*cell),0).r;}
  vec3 lit(vec2 w){return texture(light,(w/cell-lorg)/lsz).rgb*2.5;}
  vec3 tone(vec3 c){return (c*1.18)/(1.+c*.28);}`;
  const FS_WORLD = COMMON + `
  uniform sampler2D level;uniform int emis;uniform vec2 lvsz;uniform vec3 wcol;
  const int R[8]=int[8](0,14,14,12,26,27,13,29);
  void main(){
    vec2 w=(emis==1?(floor(gl_FragCoord.xy)+.5+lorg)*cell:vec2(gl_FragCoord.x,H-gl_FragCoord.y)+cam);
    vec2 c=floor(w/cell),f=fract(w/cell);
    if(c.x<0.||c.y<0.||c.x>=lvsz.x||c.y>=lvsz.y){o=vec4(0,0,0,1);return;}
    vec4 d=texelFetch(level,ivec2(c),0);int k=int(d.a*255.+.5);bool em=k>=128;k&=127;
    if(emis==1){o=vec4(em?d.rgb*(.55+.45*sin(time*1.7+c.x*.3+c.y*.5)):vec3(0),1);return;}
    vec3 L=em?vec3(.75+.35*sin(time*1.7+c.x*.3+c.y*.5)):lit(w);float lum=dot(L,vec3(.4,.45,.15));
    int g=k-1;float bg=.13;vec3 a=d.rgb;float n=h2(c);
    if(k==${C_FLOOR}){g=R[int(clamp(lum*3.6+n*3.4-1.8,0.,7.))];bg=.2;}
    else if(k==${C_WATER}){
      float v=ns(vec2(c.x*.13+time*.35,c.y*.42-time*.22))+.5*ns(vec2(c.x*.3-time*.5,c.y*.8));
      g=v>1.02?94:v>.86?13:v>.7?14:0;bg=.34;
      a+=smoothstep(.92,1.15,v)*vec3(.5,.55,.6);}
    else if(k==${C_TOP}){g=n>.86?3:n>.7?26:n>.45?14:0;bg=.1;}
    float v=g<0?0.:gly(g,f);
    o=vec4(tone(a*L*(v*1.05+bg))*bright,1);}`;
  const VS_SPR = `#version 300 es
  layout(location=0) in vec2 p;layout(location=1) in vec2 uv;layout(location=2) in vec4 tint;layout(location=3) in vec3 ex;
  uniform vec4 xf;out vec2 vu;out vec2 vw;out vec4 vt;flat out vec3 ve;uniform vec2 cam;
  void main(){vu=uv;vt=tint;ve=ex;vw=p+cam;gl_Position=vec4(p*xf.xy+xf.zw,0,1);}`;
  // ex: x = y del pie (px del mundo), y = modo (0 figura, 1 letra, 2 reflejo, 3 letra emisiva), z = deshacerse
  const FS_SPR = COMMON + `
  in vec2 vu;in vec2 vw;in vec4 vt;flat in vec3 ve;uniform sampler2D spr,level;uniform int emis;
  void main(){
    int md=int(ve.y+.5);vec2 u=vu;
    if(md==2){ivec2 lc=ivec2(floor(vw/cell));int k=int(texelFetch(level,lc,0).a*255.+.5);
      if(k!=${C_WATER})discard;u.x+=sin(floor(vw.y/cell.y)*1.3+time*3.)*.8;}
    ivec2 c=ivec2(floor(u));vec4 d=texelFetch(spr,c,0);int k=int(d.a*255.+.5);if(k==0)discard;
    bool em=k>=128||md==3;int g=(k&127)-1;
    if(ve.z>0.&&h2(vec2(c)+3.)<ve.z)discard;
    if(emis==1){if(!em)discard;o=vec4(d.rgb*vt.rgb*vt.a*(md==3?.5:.8)*(md==2?.3:1.),0);return;}
    float v=gly(g,fract(u));vec3 L=em?vec3(1.05):lit(vec2(vw.x,ve.x));
    vec3 col=tone(d.rgb*vt.rgb*L*(md==0||md==2?(em?v*.95+.4:v*1.2+.13):1.15))*bright;
    float a=vt.a*(md==1||md==3?v:md==2?.42:1.);o=vec4(col*a,a);}`;
  const FS_FOG = COMMON + `
  uniform vec4 mv[${MAXM}];uniform int nm;uniform vec3 fcol;uniform float dens;
  void main(){vec2 w=vec2(gl_FragCoord.x,H-gl_FragCoord.y)+cam,c=floor(w/cell),f=fract(w/cell);
    vec2 u=(c+.5)*vec2(1.,${ASP})/${DEN};
    float v=ns(u*.045+vec2(time*.13,time*.04))*.65+ns(u*.11-vec2(time*.2,0))*.35;
    for(int i=0;i<nm;i++)v-=mv[i].z*smoothstep(mv[i].w,0.,distance(u,mv[i].xy));
    v=smoothstep(.46,.85,v)*dens;if(v<.02)discard;
    int g=v>.62?6+90-2:v>.4?94:v>.2?13:14;
    vec3 L=lit(w);float a=v*(.16+.6*gly(g,f));o=vec4(tone(fcol*L)*a*bright,a*.8);}`;
  const FS_BLUR = HEAD + `uniform sampler2D src;uniform vec2 dir;
  void main(){vec2 s=vec2(textureSize(src,0)),u=gl_FragCoord.xy/s;vec3 c=texture(src,u).rgb*.2;
    for(int i=1;i<6;i++){float w=exp(-float(i*i)*.09)*.17;vec2 d=dir*float(i)/s;c+=(texture(src,u+d).rgb+texture(src,u-d).rgb)*w;}o=vec4(c,1);}`;
  const FS_BLOOM = COMMON + `uniform sampler2D src;uniform vec2 res;uniform float amt;
  void main(){vec2 s=vec2(gl_FragCoord.x,H-gl_FragCoord.y);vec3 c=texture(src,((s+cam)/cell-lorg)/lsz).rgb;
    o=vec4(c*amt*bright,0);}`;

  function prog(name, vs, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(name + ': ' + gl.getShaderInfoLog(x));
      gl.attachShader(p, x);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(name + ': ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); }
    progs[name] = { p, u };
  }
  function mkTex(name, lin) {
    if (!tex[name]) tex[name] = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex[name]);
    const f = lin ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function upload(name, w, h, px, lin) {
    mkTex(name, lin); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  }
  function target(name) {
    upload(name, gw, gh, null, true);
    if (!fb[name]) fb[name] = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[name]);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex[name], 0);
  }
  const FONT = 'ui-monospace,Menlo,Consolas,"DejaVu Sans Mono","Droid Sans Mono",monospace';
  S.drawGlyphs = (w, h) => {                      // lámina de 16 x 6 letras
    const c = document.createElement('canvas'); c.width = w * 16; c.height = h * 6;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff';
    x.font = `700 100px ${FONT}`; const fs = w / (x.measureText('M').width / 100);
    x.font = `700 ${fs}px ${FONT}`; x.textBaseline = 'alphabetic';
    for (let i = 0; i < GLYPHS; i++) {
      const gx = i % 16 * w, gy = (i >> 4) * h;
      x.save(); x.beginPath(); x.rect(gx, gy, w, h); x.clip();
      x.fillText(String.fromCharCode(32 + i), gx, gy + h * .77); x.restore();
    }
    return x.getImageData(0, 0, c.width, c.height);
  };

  S.init = canvas => {
    cv = canvas;
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    prog('light', VS_FS, FS_LIGHT); prog('world', VS_FS, FS_WORLD); prog('spr', VS_SPR, FS_SPR);
    prog('fog', VS_FS, FS_FOG); prog('blur', VS_FS, FS_BLUR); prog('bloom', VS_FS, FS_BLOOM);
    vaoFS = gl.createVertexArray(); vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    [[2, 0], [2, 2], [4, 4], [3, 8]].forEach(([n, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, F * 4, off * 4); });
    const ix = new Uint16Array(MAXQ * 6);
    for (let i = 0; i < MAXQ; i++) ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    S.resize(); return true;
  };
  S.resize = () => {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 3);
    W = cv.width = Math.round(w * dpr); H = cv.height = Math.round(h * dpr);
    // unas 98 columnas en un móvil en vertical; en pantallas grandes, letras mayores
    const css = Math.max(3.6, Math.min(w / 98, h / (116 * ASP)), dpr < 1.5 ? 5 : 0);
    cw = Math.max(4, Math.round(css * dpr)); ch = Math.round(cw * ASP);
    gw = Math.ceil(W / cw) + 2; gh = Math.ceil(H / ch) + 2;
    const im = S.drawGlyphs(cw, ch); upload('atlas', im.width, im.height, im);
    target('light'); target('em'); target('b1');
    S.vw = W / cw / DEN; S.vh = H / ch * ASP / DEN; S.cw = cw; S.ch = ch; S.k = dpr / cw;
  };
  S.setSprites = im => upload('spr', im.width, im.height, im.data);
  S.setLevel = (w, h, px) => { upload('level', w, h, px); S.lw = w; S.lh = h; };
  S.setMap = (w, h, px) => { upload('map', w, h, px, true); S.mw = w; S.mh = h; };

  S.begin = () => { nq = 0; };
  // Figura: s = {u,v,w,h} en la lámina; (x,y) = centro del pie en unidades
  S.sprite = (s, x, y, o = {}) => {
    if (nq >= MAXQ || !s) return;
    const sc = o.scale || 1, wpx = s.w * cw * sc, hpx = s.h * ch * sc, kY = ch / ASP * DEN;
    let px = Math.round(x * cw * DEN - wpx * (o.ax ?? .5) - S.cx), py = Math.round((y - (o.z || 0)) * kY - hpx * (o.ay ?? 1) - S.cy);
    if (px > W || px + wpx < 0 || py > H + hpx || py + hpx < -hpx) return;
    const t = o.tint || WHITE, a = o.a ?? 1, foot = (o.fy ?? y) * kY, md = o.mode || 0, dis = o.dis || 0;
    let v0 = s.v, v1 = s.v + s.h;
    if (md === 2) { py = Math.round(y * kY - S.cy); v0 = v1 - .001; v1 = s.v; }
    const u0 = s.u, u1 = s.u + s.w; let i = nq++ * 4 * F;
    for (let k = 0; k < 4; k++) {
      data[i++] = px + (k & 1 ? wpx : 0); data[i++] = py + (k & 2 ? hpx : 0);
      data[i++] = k & 1 ? u1 : u0; data[i++] = k & 2 ? v1 : v0;
      data[i++] = t[0]; data[i++] = t[1]; data[i++] = t[2]; data[i++] = a;
      data[i++] = foot; data[i++] = md; data[i++] = dis;
    }
  };
  const WHITE = [1, 1, 1], G1 = { u: 0, v: 0, w: 1, h: 1 };
  S.glyph = (c, x, y, tint, a, emissive, z = 0, scale = 1) => {
    G1.u = c.charCodeAt(0) - 32;
    S.sprite(G1, x, y, { tint, a, mode: emissive ? 3 : 1, z, ay: .5, scale });
  };
  function use(n) {
    const { p, u } = progs[n]; gl.useProgram(p); let unit = 0;
    const T = (k, name) => { if (!u[k]) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.uniform1i(u[k], unit++); };
    if (n !== 'light' && n !== 'blur') {
      T('atlas', 'atlas'); T('light', 'light'); T('level', 'level'); T('spr', 'spr');
      gl.uniform2f(u.cell, cw, ch); gl.uniform2f(u.cam, S.cx, S.cy); gl.uniform2f(u.lorg, S.ox, S.oy); gl.uniform2f(u.lsz, gw, gh);
      gl.uniform1f(u.time, S.time); gl.uniform1f(u.bright, S.bright); gl.uniform1f(u.H, H);
    }
    return { u, T };
  }
  const full = () => { gl.bindVertexArray(vaoFS); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const quads = () => { gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, nq * 6, gl.UNSIGNED_SHORT, 0); };
  S.camera = (x, y) => {                          // (x,y) = centro de la vista en unidades
    S.cx = Math.round(x * cw * DEN - W / 2); S.cy = Math.round(y * ch / ASP * DEN - H * .53);
    S.ox = Math.floor(S.cx / cw); S.oy = Math.floor(S.cy / ch);
  };
  const lpA = new Float32Array(MAXL * 4), lcA = new Float32Array(MAXL * 4), mvA = new Float32Array(MAXM * 4);
  // e: {time, bright, lights:[{x,y,r,c,shadow}], amb, fog:{c,d}, movers, bloom, soft, fx}
  S.render = e => {
    S.time = e.time; S.bright = e.bright;
    const nl = Math.min(MAXL, e.lights.length);
    for (let i = 0; i < nl; i++) { const l = e.lights[i]; lpA.set([l.x, l.y, l.r, l.shadow ? 1 : 0], i * 4); lcA.set([...l.c, 0], i * 4); }
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, nq * 4 * F);
    gl.disable(gl.BLEND); gl.viewport(0, 0, gw, gh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.light);
    let { u, T } = use('light'); T('map', 'map'); gl.uniform2i(u.org, S.ox, S.oy); gl.uniform2f(u.msz, S.mw, S.mh);
    gl.uniform1i(u.nl, nl); gl.uniform1i(u.soft, e.soft ? 1 : 0); gl.uniform4fv(u.lp, lpA); gl.uniform4fv(u.lc, lcA); gl.uniform3fv(u.amb, e.amb);
    full();
    // emisivos + desenfoque
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.em);
    ({ u } = use('world')); gl.uniform1i(u.emis, 1); gl.uniform2f(u.lvsz, S.lw, S.lh); full();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    ({ u } = use('spr')); gl.uniform1i(u.emis, 1);
    gl.uniform4f(u.xf, 2 / (gw * cw), 2 / (gh * ch), (S.cx - S.ox * cw) * 2 / (gw * cw) - 1, (S.cy - S.oy * ch) * 2 / (gh * ch) - 1);
    quads(); gl.disable(gl.BLEND);
    for (const [src, dst, dx, dy] of [['em', 'b1', 1, 0], ['b1', 'em', 0, .6], ['em', 'b1', 2.2, 0], ['b1', 'em', 0, 1.3]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb[dst]); const b = use('blur'); b.T('src', src); gl.uniform2f(b.u.dir, dx, dy); full();
    }
    // pantalla
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    ({ u } = use('world')); gl.uniform1i(u.emis, 0); gl.uniform2f(u.lvsz, S.lw, S.lh); full();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    ({ u } = use('spr')); gl.uniform1i(u.emis, 0); gl.uniform4f(u.xf, 2 / W, -2 / H, -1, 1); quads();
    if (e.fog && e.fog.d > 0) {
      ({ u } = use('fog')); const n = Math.min(MAXM, e.movers.length);
      for (let i = 0; i < n; i++) mvA.set(e.movers[i], i * 4);
      gl.uniform4fv(u.mv, mvA); gl.uniform1i(u.nm, n); gl.uniform3fv(u.fcol, e.fog.c); gl.uniform1f(u.dens, e.fog.d); full();
    }
    gl.blendFunc(gl.ONE, gl.ONE);
    const b = use('bloom'); b.T('src', 'em'); gl.uniform1f(b.u.amt, e.bloom); full();
  };
  return S;
})();
