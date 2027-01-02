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
  let gl, cv, cw, ch, W, H, gw, gh, progs = {}, tex = {}, fb = {}, vbo, vao, vaoFS, OW, OH;
  const MAXQ = 14000, F = 11, data = new Float32Array(MAXQ * 4 * F);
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
  float ray(vec2 a,vec2 b,ivec2 own,int n,bool top){
    vec2 d=b-a;float s=1.;bool deep=top;
    for(int i=1;i<n;i++){vec2 p=a+d*(float(i)/float(n));ivec2 t=ivec2(floor(p/T));
      float m=texelFetch(map,t,0).r;
      if(deep){if(m>.9){s=1.-smoothstep(2.,10.,length(p-a));if(s<=0.)return 0.;continue;}deep=false;}
      if(t==own)continue;if(m>.9)return 0.;
      if(m>.3){vec2 q=p-(vec2(t)+vec2(.5,.62))*T;s=min(s,smoothstep(2.2,4.2,length(q)));}}
    return s;}
  void main(){
    vec2 c=floor(gl_FragCoord.xy)+vec2(org);vec2 p=(c+.5)*vec2(1.,${ASP})/${DEN};
    ivec2 t=ivec2(floor(p/T));vec4 m=texelFetch(map,t,0);
    float wall=step(.9,m.r),k=1.;bool top=false;
    if(wall>.5){float below=texelFetch(map,t+ivec2(0,1),0).r;
      if(below<.9){p.y=(float(t.y)+1.)*T.y+1.;k=.85;t.y+=1;}else{k=.55;top=true;}}
    vec3 L=amb*(.25+.75*texture(map,p/T/msz).g);
    float j=h2(c)*6.283;
    for(int i=0;i<nl;i++){
      vec2 q=lp[i].xy;float r=lp[i].z,d=distance(p,q);if(d>=r)continue;
      float a=pow(1.-d/r,1.2),s=0.;
      if(lp[i].w>.5){
        if(soft>0){for(int n=0;n<4;n++){float w=j+float(n)*1.571;s+=ray(p,q+vec2(cos(w),sin(w))*2.6,t,18,top);}s*=.25;}
        else s=ray(p,q,t,16,top);
      }else s=ray(p,q,t,9,top);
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

  // ---------- Estilo píxel: todo se pinta en una pantalla pequeña y luego pasa por el filtro de tubo ----------
  const PX = COMMON + `
  float bay(vec2 p){ivec2 i=ivec2(mod(p,4.));int k=i.x+i.y*4;const int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(B[k])+.5)/16.;}
  vec3 step4(vec3 L,vec2 w){float l=max(max(L.r,L.g),max(L.b,.0001)),q=max(floor(l*7.+bay(floor(w)))/7.,l*.35);return L*q/l;}`;
  const PX_WORLD = PX + `
  uniform sampler2D level;uniform int emis;uniform vec2 lvsz;
  void main(){
    vec2 w=emis==1?(floor(gl_FragCoord.xy)+.5+lorg)*cell:vec2(gl_FragCoord.x,H-gl_FragCoord.y)+cam;w=floor(w);
    if(w.x<0.||w.y<0.||w.x>=lvsz.x||w.y>=lvsz.y){o=vec4(0,0,0,1);return;}
    vec4 d=texelFetch(level,ivec2(w),0);int k=int(d.a*255.+.5);bool em=k==240;
    if(emis==1){o=vec4(em?d.rgb*(.5+.4*sin(time*1.7+w.x*.1+w.y*.17)):vec3(0),1);return;}
    vec3 a=d.rgb,L=em?vec3(.8+.3*sin(time*1.7+w.x*.1+w.y*.17)):step4(lit(w+.5),w);
    if(k==250){vec2 p=floor(w/vec2(2,1));float v=ns(vec2(p.x*.11+time*.4,p.y*.3-time*.25))+.5*ns(vec2(p.x*.24-time*.55,p.y*.6));
      a*=v>1.06?1.9:v>.9?1.35:v>.68?1.:.72;if(v>1.2)a+=.28;}
    o=vec4(tone(a*L*1.12)*bright,1);}`;
  const PX_SPR = PX + `
  in vec2 vu;in vec2 vw;in vec4 vt;flat in vec3 ve;uniform sampler2D spr,level;uniform int emis;
  void main(){
    int md=int(ve.y+.5);vec2 u=vu;
    if(md>=4){                                       // formas vivas: ve.x = radio en puntos, ve.z = avance de 0 a 1
      vec2 q=(floor(vu)+.5)*vec2(1,1.14);float R=ve.x,k=ve.z,d=length(q),e=d/R,b=bay(vw),v=0.,al=1.;if(e>1.02)discard;
      if(md==4){float w=.1+.3*(1.-k);if(e<1.-w)discard;v=(e-1.+w)/w;if(v<b*.9)discard;v=v>.82?1.:v*.7;}                    // onda
      else if(md==5){v=ns(q*vec2(.15,.11)+vec2(R,time*2.6))*.95+(1.-e)*1.15-.62;if(v<.1)discard;v=min(1.,v*1.12);al=.9;}      // charco de fuego
      else if(md==6){float a=atan(q.y,q.x)*R/7.+time*3.,o=step(R-d,1.7)*step(.38,fract(a*.16*6.283/6.283));if(o>.5)v=.75;else if(d<R*k&&mod(floor(vw.x)+floor(vw.y),2.)<1.)v=.45;else if(b<.1)v=.4;else discard;al=o>.5?1.:.55;} // aviso
      else if(md==7){float a=atan(q.y,q.x),s=sin(a*3.+d*.34+time*7.);if(e<.22){v=-1.;}else{v=s*.5+.5-e*.55;if(v<b*.55)discard;v=.25+v*.7;}al=e<.22?1.:.9-e*.6;}   // remolino
      else if(md==8){float w=.16;if(e<1.-w&&b>.16)discard;v=e>1.-w?.6+.4*step(.75,sin(atan(q.y,q.x)*2.+time*2.)):.3;al=e>1.-w?.95:.5;}  // burbuja
      else if(md==9){float n=ns(q*.17+R)*.8+ns(q*.34-R)*.35;v=n+(1.-e)*1.1-k*1.55;if(v<.12)discard;v=min(1.,v*1.15);if(k>.55&&v<.5){o=emis==1?vec4(0):vec4(vec3(.16,.14,.17)*.9,.9);return;}}          // explosión
      else {float w=.5;if(e<1.-w)discard;float n=ns(q*.2+vec2(0,time*4.));v=(1.-abs(e-.78)/.24)*1.1+n*.55-.5-k*.5;if(v<.1)discard;v=min(1.,v*1.3);}   // llamarada
      vec3 t=vt.rgb,c=v<0.?vec3(.03,.0,.06):v>.84?mix(t,vec3(1),.78):v>.56?mix(t,vec3(1.,.95,.7),.34):v>.32?t:t*vec3(.62,.42,.5);
      if(emis==1){o=vec4(c*vt.a*al*.55,0);return;}al*=vt.a;o=vec4(c*bright*al,al);return;}
    if(md==2){int k=int(texelFetch(level,ivec2(floor(vw)),0).a*255.+.5);if(k!=250)discard;u.x+=floor(sin(floor(vw.y)*.7+time*3.)*1.3+.5);}
    vec4 d=texelFetch(spr,ivec2(floor(u)),0);if(d.a<.1)discard;bool em=md==3||d.a<.9;
    if(ve.z>0.&&h2(floor(u/2.)+3.)<ve.z)discard;
    if(emis==1){if(!em)discard;o=vec4(d.rgb*vt.rgb*vt.a*(md==3?.75:.8)*(md==2?.3:1.),0);return;}
    vec3 L=em?vec3(1.05):step4(lit(vec2(vw.x,ve.x))*1.12+.035,vw);
    float a=vt.a*(md==2?.38:1.);o=vec4(tone(d.rgb*vt.rgb*L*(em?1.12:1.15))*bright*a,a);}`;
  const PX_FOG = PX + `
  uniform vec4 mv[${MAXM}];uniform int nm;uniform vec3 fcol;uniform float dens;
  void main(){vec2 w=floor(vec2(gl_FragCoord.x,H-gl_FragCoord.y)+cam),u=w/${(2 * DEN).toFixed(2)};
    float v=ns(u*.045+vec2(time*.13,time*.04))*.65+ns(u*.11-vec2(time*.2,0))*.35;
    for(int i=0;i<nm;i++)v-=mv[i].z*smoothstep(mv[i].w,0.,distance(u,mv[i].xy));
    v=smoothstep(.44,.95,v)*dens;v=floor(v*5.+bay(w))/5.;if(v<.05)discard;
    float a=v*.34;o=vec4(tone(fcol*lit(w+.5))*a*bright,a*.8);}`;
  // Tubo: curvatura, líneas de barrido, rejilla de fósforo, halo y un poco de color corrido
  const FS_CRT = HEAD + `
  uniform sampler2D src,glow;uniform vec2 out_,vres,cam,lorg,lsz,cell;uniform float crt,amt,time,bright,live;
  vec3 px(vec2 p){p-=.5;vec2 i=floor(p),f=clamp((fract(p)-.5)*out_.x/vres.x+.5,0.,1.);return texture(src,(i+f+.5)/vres).rgb;}
  vec3 halo(vec2 p){return texture(glow,((vec2(p.x,vres.y-p.y)+cam)/cell-lorg)/lsz).rgb;}
  void main(){
    vec2 uv=gl_FragCoord.xy/out_,c=uv*2.-1.;c*=1.+crt*vec2(.018,.011)*c.yx*c.yx*vec2(1.,1.2);uv=c*.5+.5;
    vec2 q=uv*vres;if(crt<.01){o=vec4(texelFetch(src,ivec2(q),0).rgb+halo(q)*amt*bright,1);return;}
    vec2 e=smoothstep(vec2(0),vec2(.006,.003),uv)*smoothstep(vec2(0),vec2(.006,.003),1.-uv);
    float ca=.45*crt*(.35+dot(c,c)*.6);vec3 a=vec3(px(q+vec2(ca,0)).r,px(q).g,px(q-vec2(ca,0)).b);
    a+=halo(q)*amt*bright*(1.+.25*crt);
    float l=dot(a,vec3(.35,.5,.15)),y=fract(q.y)-.5,bw=mix(7.5,2.2,clamp(l,0.,1.)),sl=exp(-y*y*bw);a*=mix(1.,sl*1.16,.75*crt);
    float m=mod(floor(gl_FragCoord.x),3.);vec3 g=m<1.?vec3(1.12,.94,.94):m<2.?vec3(.94,1.12,.94):vec3(.94,.94,1.12);a*=mix(vec3(1),g,crt*.8);
    a*=1.-crt*.3*pow(dot(c*.72,c*.72),1.6);a*=1.+live*crt*(.022*sin(uv.y*9.-time*2.4)+.012*sin(time*47.));
    a+=(h2(gl_FragCoord.xy+fract(time)*91.)-.5)*.022*crt*live;a*=1.+.14*crt;o=vec4(a*e.x*e.y,1);}`;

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
  function target(name, w = gw, h = gh) {
    upload(name, w, h, null, true);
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

  S.init = (canvas, pixel) => {
    cv = canvas; S.px = !!pixel;
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    prog('light', VS_FS, FS_LIGHT); prog('world', VS_FS, S.px ? PX_WORLD : FS_WORLD); prog('spr', VS_SPR, S.px ? PX_SPR : FS_SPR);
    prog('fog', VS_FS, S.px ? PX_FOG : FS_FOG); if (S.px) prog('crt', VS_FS, FS_CRT); prog('blur', VS_FS, FS_BLUR); prog('bloom', VS_FS, FS_BLOOM);
    S.fin = null; vaoFS = gl.createVertexArray(); vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    [[2, 0], [2, 2], [4, 4], [3, 8]].forEach(([n, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, F * 4, off * 4); });
    const ix = new Uint16Array(MAXQ * 6);
    for (let i = 0; i < MAXQ; i++) ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    S.resize();
    // acabado moderno: si este móvil no puede con él, se sigue con el dibujo de siempre
    if (S.px && typeof ACABADO !== 'undefined') try { S.fin = ACABADO.make(core); } catch (e) { drop(e); }
    return true;
  };
  let trial = 9; const drop = e => { S.fin = null; S.why = String(e && e.message || e); };
  S.fine = () => !!S.fin && ACABADO.on && ACABADO.level > 0;      // ¿se está usando el acabado nuevo?
  S.resize = () => {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, S.px ? S.maxDpr || 3 : 3);
    OW = W = cv.width = Math.round(w * dpr); OH = H = cv.height = Math.round(h * dpr);
    // unas 98 columnas en un móvil en vertical; en pantallas grandes, letras mayores
    const css = S.px ? Math.max(3, Math.min(w / 110, h / (130 * ASP))) : Math.max(3.6, Math.min(w / 98, h / (116 * ASP)), dpr < 1.5 ? 5 : 0);
    if (S.px) {                                     // un punto del dibujo mide media letra de ancho
      const p = css / 2; W = Math.ceil(w / p); H = Math.ceil(h / p); cw = 2; ch = 3.5; gw = Math.ceil(W / cw) + 2; gh = Math.ceil(H / ch) + 2; target('light'); target('em'); target('b1'); target('scr', W, H); S.vw = W / cw / DEN; S.vh = H / ch * ASP / DEN; if (S.fin) try { S.fin.resize(); } catch (e) { drop(e); } return;
    }
    cw = Math.max(4, Math.round(css * dpr)); ch = Math.round(cw * ASP);
    gw = Math.ceil(W / cw) + 2; gh = Math.ceil(H / ch) + 2;
    const im = S.drawGlyphs(cw, ch); upload('atlas', im.width, im.height, im);
    target('light'); target('em'); target('b1');
    S.vw = W / cw / DEN; S.vh = H / ch * ASP / DEN; S.cw = cw; S.ch = ch; S.k = dpr / cw;
  };
  S.tope = () => gl.getParameter(gl.MAX_TEXTURE_SIZE);
  S.setSprites = im => {
    upload('spr', im.width, im.height, im.data); if (!S.fin) return;
    const a = new Uint32Array(im.data.buffer, im.data.byteOffset, im.data.byteLength >> 2); let i = a.length - 1; while (i > 0 && !a[i]) i--; S.fin.sprites(0, Math.floor(i / im.width) + 1);
  };
  // actualiza solo unas filas de la lámina: lo recién dibujado
  S.patchSprites = (im, y0, y1) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.spr); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, im.width, y1 - y0, gl.RGBA, gl.UNSIGNED_BYTE, im.data.subarray(y0 * im.width * 4, y1 * im.width * 4)); if (S.fin) S.fin.sprites(y0, y1); };
  S.setLevel = (w, h, px) => { upload('level', w, h, px); S.lw = w; S.lh = h; if (S.fin) S.fin.level(); };
  S.setMap = (w, h, px) => { upload('map', w, h, px, true); S.mw = w; S.mh = h; if (S.fin) S.fin.level(); };

  S.begin = () => { nq = 0; if (S.fin) S.fin.begin(); };
  // un rectángulo en puntos de pantalla, con su trozo de lámina
  const quad = (px, py, w, h, u0, v0, u1, v1, t, a, foot, md, dis) => {
    if (nq >= MAXQ || px > W || px + w < 0 || py > H + h || py + h < -h) return; let i = nq++ * 4 * F;
    for (let k = 0; k < 4; k++) { data[i++] = px + (k & 1 ? w : 0); data[i++] = py + (k & 2 ? h : 0); data[i++] = k & 1 ? u1 : u0; data[i++] = k & 2 ? v1 : v0; data[i++] = t[0]; data[i++] = t[1]; data[i++] = t[2]; data[i++] = a; data[i++] = foot; data[i++] = md; data[i++] = dis; }
  };
  const U = 2 * DEN;                              // puntos por unidad del mundo
  function spritePx(s, x, y, o) {
    const sc = o.scale || 1, md = o.mode || 0, w = s.pw * sc, h = s.ph * sc, X = Math.round(x * U - s.fw * sc * (o.ax ?? .5) - S.cx + (s.fl ? s.fw - s.tx - s.pw : s.tx) * sc), Y = md === 2 ? Math.round(y * U - S.cy + (s.fh - s.ty - s.ph) * sc) : Math.round((y - (o.z || 0)) * U - s.fh * sc * (o.ay ?? 1) - S.cy + s.ty * sc);
    let u0 = s.u, u1 = s.u + s.pw, v0 = s.v, v1 = s.v + s.ph; if (s.fl) [u0, u1] = [u1 - .001, u0 - .001]; if (md === 2) [v0, v1] = [v1 - .001, v0 - .001]; quad(X, Y, w, h, u0, v0, u1, v1, o.tint || WHITE, o.a ?? 1, (o.fy ?? y) * U, md || (o.wax || 0) * .49, o.dis || 0);
    if (o.sh && S.fin) S.fin.cast(s, x, y, o);
  }
  // Chispas y trazos: cada signo es un motivo de uno a cinco puntos
  const DOTS = { '.': 0, ',': 0, "'": 0, '`': 0, ':': 0, '-': 1, '=': 1, '~': 1, '_': 1, '|': 2, '/': 3, '\\': 4, '*': 5, '+': 5, 'x': 5, 'X': 5 };
  function dotPx(c, x, y, t, a, em, z, k) {
    if (c === '!' && k > 1.3) return S.text('!', x, y, t, a, z, k > 5 ? 3 : k > 3 ? 2 : 1);
    const X = Math.round(x * U - S.cx), Y = Math.round((y - z) * U - S.cy), f = y * U, md = em ? 3 : 1, d = DOTS[c] ?? 6, n = k <= 1 ? (d ? 2 : 1) : Math.round(k * 1.1), q = (i, j, w, h) => quad(X + i, Y + j, w, h, 1020.2, .2, 1020.8, .8, t, a, f, md, 0);
    if (d === 0) q(0, 0, Math.max(1, n - 1), Math.max(1, n - 1)); else if (d === 1) q(-n, 0, n * 2 + 1, Math.max(1, n >> 1)); else if (d === 2) q(0, -n, Math.max(1, n >> 1), n * 2 + 1); else if (d === 3) { q(0, -n, n, n); q(-n, 0, n, n); } else if (d === 4) { q(-n, -n, n, n); q(0, 0, n, n); } else if (d === 5 && k > 1.1) { const m = Math.max(1, n >> 1); q(-m, 0, m * 3, m); q(0, -m, m, m); q(0, m, m, m); } else q(-(n >> 1), -(n >> 1), n, n);
  }
  // Forma circular animada: kind = onda 4, fuego 5, aviso 6, remolino 7, burbuja 8, explosión 9, llamarada 10
  S.disc = (kind, x, y, r, c, a = 1, k = 0, z = 0) => { const R = Math.max(2, Math.round(r * U)), X = Math.round(x * U - S.cx), Y = Math.round((y - z) * U - S.cy); quad(X - R, Y - R, R * 2, R * 2, -R, -R, R, R, c, a, R, kind, k); };
  S.box = (x, y, w, h, c, a = 1, z = 0) => quad(Math.round(x * U - S.cx - w / 2), Math.round((y - z) * U - S.cy - h / 2), w, h, 1020.2, .2, 1020.8, .8, c, a, y * U, 3, 0);
  // Letrero dentro del mundo
  S.text = (s, x, y, c, a, z = 0, k = 1) => {
    if (!S.px) { for (let i = 0; i < s.length; i++) S.glyph(s[i], x + (i + .5 - s.length / 2) * 1.7 * k, y, c, a, true, z, 2 * k); return; }
    const X = Math.round(x * U - S.cx - s.length * 3 * k), Y = Math.round((y - z) * U - S.cy - 4 * k); for (const [dx, dy, t] of [[k, 0, INK], [-k, 0, INK], [0, k, INK], [0, -k, INK], [0, 0, c]]) for (let i = 0; i < s.length; i++) { const g = s.charCodeAt(i) - 32; if (g > 0) quad(X + i * 6 * k + dx, Y + dy, 5 * k, 8 * k, g * 6, 0, g * 6 + 5, 8, t, a, y * U, 3, 0); }
  };
  const INK = [.03, .02, .05];
  // Figura: s = {u,v,w,h} en la lámina; (x,y) = centro del pie en unidades
  S.sprite = (s, x, y, o = {}) => {
    if (nq >= MAXQ || !s) return; if (S.px) return spritePx(s, x, y, o);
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
    if (S.px) return dotPx(c, x, y, tint, a ?? 1, emissive, z, scale);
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
  const core = { S, progs, tex, fb, prog, mkTex, use, DEN, MAXL, MAXM, get gl() { return gl; }, src: { VS: VS_FS, VSS: VS_SPR, HEAD, PX, LIGHT: FS_LIGHT, SPR: PX_SPR, CRT: FS_CRT },
    size: () => ({ W, H, gw, gh, OW, OH, cw, ch }), full: () => full(), quads: () => quads(), sendQuads: () => { gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, nq * 4 * F); } };
  const full = () => { gl.bindVertexArray(vaoFS); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const quads = () => { gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, nq * 6, gl.UNSIGNED_SHORT, 0); };
  S.camera = (x, y) => {                          // (x,y) = centro de la vista en unidades
    S.cx = Math.round(x * cw * DEN - W / 2); S.cy = Math.round(y * ch / ASP * DEN - H * .53);
    S.ox = Math.floor(S.cx / cw); S.oy = Math.floor(S.cy / ch);
  };
  const lpA = new Float32Array(MAXL * 4), lcA = new Float32Array(MAXL * 4), mvA = new Float32Array(MAXM * 4);
  // e: {time, bright, lights:[{x,y,r,c,shadow}], amb, fog:{c,d}, movers, bloom, soft, fx}
  S.render = e => {
    if (S.fine()) {
      if (trial > 0) for (let i = 0; i < 9 && gl.getError(); i++);      // los primeros cuadros se vigilan
      try { S.fin.render(e); if (trial > 0) { trial--; const k = gl.getError(); if (k) throw Error('GL ' + k); } return; } catch (x) { drop(x); gl.disable(gl.SCISSOR_TEST); gl.blendEquation(gl.FUNC_ADD); }
    }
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
    gl.bindFramebuffer(gl.FRAMEBUFFER, S.px ? fb.scr : null); gl.viewport(0, 0, W, H);
    ({ u } = use('world')); gl.uniform1i(u.emis, 0); gl.uniform2f(u.lvsz, S.lw, S.lh); full();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    ({ u } = use('spr')); gl.uniform1i(u.emis, 0); gl.uniform4f(u.xf, 2 / W, -2 / H, -1, 1); quads();
    if (e.fog && e.fog.d > 0) {
      ({ u } = use('fog')); const n = Math.min(MAXM, e.movers.length);
      for (let i = 0; i < n; i++) mvA.set(e.movers[i], i * 4);
      gl.uniform4fv(u.mv, mvA); gl.uniform1i(u.nm, n); gl.uniform3fv(u.fcol, e.fog.c); gl.uniform1f(u.dens, e.fog.d); full();
    }
    if (S.px) {
      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, OW, OH); const { u, T } = use('crt'); T('src', 'scr'); T('glow', 'em');
      gl.uniform2f(u.out_, OW, OH); gl.uniform2f(u.vres, W, H); gl.uniform1f(u.crt, S.crt ?? 1); gl.uniform1f(u.amt, e.bloom * .9); gl.uniform1f(u.live, S.live ?? 1); full(); return;
    }
    gl.blendFunc(gl.ONE, gl.ONE);
    const b = use('bloom'); b.T('src', 'em'); gl.uniform1f(b.u.amt, e.bloom); full();
  };
  return S;
})();
