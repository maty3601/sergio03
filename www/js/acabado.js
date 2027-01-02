// Acabado visual del estilo píxel: sombras de figuras, relieve, brillo, niebla con haces, agua y color de cine.
// Va aparte del motor: si algo falla o se apaga, gl.js dibuja como siempre. Aquí no se toca ninguna regla del juego.
//
// Dónde se hace cada cosa (en un móvil de 1080 x 2400):
//   rejilla de luz  112 x 142   luz + dirección de la luz, niebla, resplandor      <- casi todo va aquí
//   escena          220 x 489   materiales, agua, figuras, color de cine
//   pantalla       1080 x 2402  solo el filtro de televisor
// La escena se guarda en 10 bits por color con margen hasta el doble de blanco (HDR sin extensiones).
'use strict';
const ACABADO = (() => {
  // rugosidad, brillo, relieve, humedad, metal de cada zona: [suelo], [muro]
  const MAT = [
    [[.85, .10, .9, .10, 0], [.80, .12, 1, 0, 0]],      // Cementerio
    [[.60, .30, 1, .12, 0], [.75, .15, 1, 0, 0]],       // Catacumbas
    [[.26, .75, .5, .25, 0], [.50, .30, .8, 0, 0]],     // Capilla hundida: mármol
    [[.45, .45, .9, .45, 0], [.50, .40, 1, 0, 0]],      // Osario inundado
    [[.34, .55, .8, .15, 0], [.40, .50, .9, 0, 0]],     // Corazón de cera
    [[.90, .08, .8, 0, 0], [.80, .15, 1, 0, 0]],      // Huerto
    [[.36, .50, .8, 0, 0], [.60, .25, .9, 0, 0]],     // Biblioteca: madera encerada
    [[.16, 1.0, .45, .30, 0], [.25, .80, .8, 0, 0]],    // Cripta helada: hielo
    [[.38, .60, 1, .55, 0], [.42, .50, 1, 0, 0]],       // Alcantarillas
    [[.34, .60, .8, .05, 1], [.38, .55, .9, 0, 1]],      // Las calderas: chapa
    [[.66, .22, 1, 0, 0], [.72, .18, 1, 0, 0]],         // Las obras: madera y tierra
    [[.40, .50, 1, .18, 0], [.62, .22, .8, 0, 0]],      // El barrio enterrado: adoquín gastado
    [[.70, .24, 1, .08, 0], [.62, .30, 1, 0, 0]]         // El fondo: tierra fría
  ];
  const MOON = { 0: [.62, .42, [.5, .62, .9]], 5: [-.6, .45, [.9, .7, .6]] };      // zonas al aire libre: la luna también da sombra
  const A = { on: true, level: 3, k: { sombra: 1, oclusion: 1, niebla: 1, relieve: 1, borde: 1, cera: 1, agua: 1, halo: 1, cine: 1 } };
  // los interruptores de Ajustes; con todos apagados se dibuja exactamente como en la 2.0
  A.set = (aj, level) => { A.on = false; for (const k in A.k) { A.k[k] = aj['e_' + k] === false ? 0 : 1; if (A.k[k]) A.on = true; } A.level = level; };
  const SH = 320, SF = 7;                              // figuras que dan sombra por cuadro, datos por vértice

  A.make = c => {
    const { gl } = c, R = {}; let sw = 0, shh = 0, ns = 0, dirty = true, row0 = 1e9, row1 = 0, casters = [];
    const sd = new Float32Array(SH * 4 * SF), lp = new Float32Array(c.MAXL * 4), lc = new Float32Array(c.MAXL * 4), mv = new Float32Array(c.MAXM * 4);
    const two = s => s.replace('out vec4 o;', 'layout(location=0) out vec4 o;layout(location=1) out vec4 o1;');
    const head = c.src.LIGHT.slice(0, c.src.LIGHT.indexOf('void main'));

    // ---------- Luz: la misma cantidad que siempre, más su dirección dominante ----------
    c.prog('a_luz', c.src.VS, two(head) + `
    uniform vec2 hand;
    void main(){
      vec2 c=floor(gl_FragCoord.xy)+vec2(org);vec2 p=(c+.5)*vec2(1.,1.75)/${c.DEN};
      ivec2 t=ivec2(floor(p/T));vec4 m=texelFetch(map,t,0);
      float wall=step(.9,m.r),k=1.;bool top=false;
      if(wall>.5){float below=texelFetch(map,t+ivec2(0,1),0).r;
        if(below<.9){p.y=(float(t.y)+1.)*T.y+1.;k=.85;t.y+=1;}else{k=.55;top=true;}}
      vec3 L=amb*(.25+.75*texture(map,p/T/msz).g);float j=h2(c)*6.283;
      vec3 D=vec3(0);float sum=dot(L,vec3(.4,.45,.15))*.8+.001,own=0.;
      for(int i=0;i<nl;i++){
        vec2 q=lp[i].xy;float r=lp[i].z,d=distance(p,q);if(d>=r)continue;
        float a=pow(1.-d/r,1.2),s=0.;
        if(lp[i].w>.5){
          if(soft>0){for(int n=0;n<4;n++){float w=j+float(n)*1.571;s+=ray(p,q+vec2(cos(w),sin(w))*2.6,t,18,top);}s*=.25;}
          else s=ray(p,q,t,16,top);
        }else s=ray(p,q,t,9,top);
        vec3 e=lc[i].rgb*a*s*k;L+=e;float w=dot(e,vec3(.4,.45,.15));sum+=w;if(i==0)own=w;
        D+=w*normalize(vec3((i==0?hand:q)-p,8.));}
      D/=sum;o=vec4(L*.4,1);o1=vec4(D.xy*.5+.5,own/sum,1);}`);

    // ---------- Horneado: relieve, brillo y oclusión. Se hace una vez por piso o por dibujo nuevo ----------
    c.prog('a_suelo', c.src.VS, c.src.HEAD + `
    uniform sampler2D level,map;uniform vec4 fl,wl;uniform float damp,seed;
    const vec2 P=vec2(26,28);
    float lu(ivec2 p){vec4 c=texelFetch(level,clamp(p,ivec2(0),textureSize(level,0)-1),0);return dot(c.rgb,vec3(.35,.5,.15));}
    float solid(vec2 w){return step(.9,texelFetch(map,clamp(ivec2(floor(w/P)),ivec2(0),textureSize(map,0)-1),0).r);}
    void main(){
      ivec2 p=ivec2(gl_FragCoord.xy);vec2 w=vec2(p)+.5;vec4 c=texelFetch(level,p,0);int k=int(c.a*255.+.5);
      bool wall=solid(w)>.5;vec4 m=wall?wl:fl;
      if(k==250||k==249){o=vec4(.5,.5,.9,1);return;}
      // relieve: lo claro sobresale y las juntas se hunden
      float l=lu(p+ivec2(-1,0))*2.+lu(p+ivec2(-1,-1))+lu(p+ivec2(-1,1)),r=lu(p+ivec2(1,0))*2.+lu(p+ivec2(1,-1))+lu(p+ivec2(1,1));
      float u=lu(p+ivec2(0,-1))*2.+lu(p+ivec2(-1,-1))+lu(p+ivec2(1,-1)),d=lu(p+ivec2(0,1))*2.+lu(p+ivec2(-1,1))+lu(p+ivec2(1,1));
      float me=lu(p),av=(l+r+u+d)/16.+.02;vec2 n=vec2(l-r,u-d)/(av*16.)*m.z*1.9;n/=max(1.,length(n)*1.15);
      // humedad y desgaste: ruido a dos escalas
      float q=ns(w*.045+seed)*.65+ns(w*.12-seed)*.35,wet=wall?0.:smoothstep(.72-damp*.42,.8-damp*.36,q)*step(.01,damp);
      float g=m.y*(.72+.5*ns(w*.21+seed*3.))*smoothstep(.35,.95,me/av);g=mix(g,1.,wet*.8);n*=1.-wet*.75;
      // oclusión: cuánto muro hay alrededor
      float a=0.;if(!wall){for(int i=0;i<12;i++){float t=float(i)*.5236;vec2 v=vec2(cos(t),sin(t));a+=solid(w+v*6.)*.6+solid(w+v*14.)*.4;}a=1.-.62*smoothstep(0.,7.,a);}
      else{float y=fract(w.y/P.y)*P.y;a=solid(w+vec2(0,P.y))>.5?1.:mix(1.,.62,smoothstep(20.,27.,y))*mix(.8,1.,smoothstep(0.,4.,y));}
      o=vec4(n*.5+.5,g,a*.49+step(.5,wet)*.5);}`);
    c.prog('a_figura', c.src.VS, c.src.HEAD + `
    uniform sampler2D spr;
    vec4 at(ivec2 p){ivec2 m=textureSize(spr,0);return p.x<0||p.y<0||p.x>=m.x||p.y>=m.y?vec4(0):texelFetch(spr,p,0);}
    float lu(vec4 c){return dot(c.rgb,vec3(.35,.5,.15));}
    void main(){
      ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=at(p);if(c.a<.1){o=vec4(.5,.5,0,0);return;}
      vec2 n=vec2(0);float near=8.;const vec2 D[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.7,.7),vec2(-.7,.7),vec2(.7,-.7),vec2(-.7,-.7));
      for(int i=0;i<8;i++){float d=8.;for(int s=1;s<8;s++)if(at(p+ivec2(round(D[i]*float(s)))).a<.1){d=float(s);break;}n+=D[i]*(1.-(d-1.)/7.);near=min(near,d);}
      n/=2.6;vec4 a=at(p+ivec2(-1,0)),b=at(p+ivec2(1,0)),e=at(p+ivec2(0,-1)),f=at(p+ivec2(0,1));float me=lu(c);
      if(a.a>.1&&b.a>.1)n.x+=clamp(lu(a)-lu(b),-.5,.5)*.5;if(e.a>.1&&f.a>.1)n.y+=clamp(lu(e)-lu(f),-.5,.5)*.5;n/=max(1.,length(n)*1.02);
      // qué está hecho de metal se deduce del color: oro y acero brillan, la tela y la piel no
      float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/(mx+.001),gold=smoothstep(.5,.75,sa)*smoothstep(.6,.8,c.r)*smoothstep(.45,.6,c.g)*step(c.b,c.g*.7),steel=smoothstep(.16,.06,sa)*smoothstep(.3,.5,mx);
      float g=max(gold*.9,max(steel*.75,.14));o=vec4(n*.5+.5,(near-1.)/7.,g);}`);

    // ---------- Sombras: la silueta de cada figura, tumbada en el suelo y alejándose de la luz ----------
    c.prog('a_sombra', `#version 300 es
    layout(location=0) in vec2 p;layout(location=1) in vec2 uv;layout(location=2) in vec3 k;uniform vec2 sz;out vec2 vu;out vec3 vk;
    void main(){vu=uv;vk=k;gl_Position=vec4(p/sz*2.-1.,0,1);}`, `#version 300 es
    precision highp float;in vec2 vu;in vec3 vk;uniform sampler2D spr;out vec4 o;
    void main(){int m=int(vk.y+.5);float a=vk.x;
      if(m==2){float d=dot(vu,vu);if(d>1.)discard;o=vec4(0,0,a*(1.-d),0);return;}      // contacto con el suelo
      if(texelFetch(spr,ivec2(vu),0).a<.1)discard;a*=vk.z;o=m==0?vec4(a,0,0,0):vec4(0,a,0,0);}`);
    c.prog('a_suave', c.src.VS, c.src.HEAD + `uniform sampler2D src;uniform vec2 dir;
    void main(){vec2 s=vec2(textureSize(src,0)),u=gl_FragCoord.xy/s,d=dir/s;o=texture(src,u)*.34+(texture(src,u+d)+texture(src,u-d))*.24+(texture(src,u+d*2.3)+texture(src,u-d*2.3))*.09;}`);

    // ---------- Niebla: cada punto suma la luz que hay entre él y la vela, así las columnas dejan haces ----------
    c.prog('a_niebla', c.src.VS, c.src.HEAD + `
    uniform sampler2D light;uniform vec2 org,hand;uniform vec4 mv[${c.MAXM}];uniform int nm,taps;uniform float time,dens;
    void main(){
      vec2 s=vec2(textureSize(light,0)),c=gl_FragCoord.xy,p=(c+org)*vec2(1.,1.75)/${c.DEN},h=hand*${c.DEN}/vec2(1.,1.75)-org;
      float v=ns(p*.045+vec2(time*.13,time*.04))*.6+ns(p*.11-vec2(time*.2,0))*.3+ns(p*.24+vec2(time*.1,-time*.16))*.1;
      for(int i=0;i<nm;i++)v-=mv[i].z*smoothstep(mv[i].w,0.,distance(p,mv[i].xy));
      v=smoothstep(.36,.95,v)*dens;
      vec3 L=vec3(0);float w=0.,j=h2(c+fract(time))*.9;for(int i=0;i<taps;i++){float t=(float(i)+j)/float(taps),k=1.-t*.75;L+=texture(light,(c+(h-c)*t*.42)/s).rgb*k;w+=k;}
      o=vec4(L/w,v);}`);

    // ---------- Piezas comunes de la escena ----------
    const LIT = c.src.PX + `
    uniform sampler2D dirs,mask;uniform vec4 fx0,fx1;      // fx0: sombra, oclusión, relieve, borde   fx1: cera, agua, cine, zona
    vec3 toL(vec3 c){return pow(max(c,0.),vec3(2.2));}vec3 toG(vec3 c){return pow(max(c,0.),vec3(.4545));}
    vec4 dir(vec2 w){vec4 d=texture(dirs,(w/cell-lorg)/lsz);d.xy=d.xy*2.-1.;return d;}
    // brillo GGX de un solo foco, recortado en escalones para que siga siendo pixel art
    float ggx(vec3 n,vec3 l,vec3 v,float ro){vec3 h=normalize(l+v);float a=ro*ro,nh=max(dot(n,h),0.),d=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*d*d)*max(dot(n,l),0.)*.25;}
    float fres(float c){return pow(1.-clamp(c,0.,1.),5.);}
    float cut(float s,vec2 w){return floor(s*4.+bay(w)*.9)/4.;}
    float caus(vec2 p){float a=ns(p*.17+vec2(time*.55,-time*.3)),b=ns(p*.2+vec2(-time*.45,time*.38)+7.);float r=1.-abs(a+b-1.)*2.6;return pow(max(r,0.),4.);}`;
    c.prog('a_mundo', c.src.VS, LIT + `
    uniform sampler2D level,rel,map;uniform vec2 lvsz;uniform vec4 fl,wl;uniform vec3 wcol;
    void main(){
      vec2 w=floor(vec2(gl_FragCoord.x,H-gl_FragCoord.y)+cam);
      if(w.x<0.||w.y<0.||w.x>=lvsz.x||w.y>=lvsz.y){o=vec4(0,0,0,1);return;}
      vec4 d=texelFetch(level,ivec2(w),0);int k=int(d.a*255.+.5);
      if(k==248){float s=sin(time*1.5+w.x*.05+w.y*.024)+.55*sin(time*2.6+w.x*.13);vec4 e=texelFetch(level,ivec2(w)+ivec2(int(floor(s*.8+.5)),0),0);if(int(e.a*255.+.5)==248)d=e;}      // el viento mueve las plantas
      if(k==240){o=vec4(d.rgb*(.8+.3*sin(time*1.7+w.x*.1+w.y*.17))*1.12*.5*1.15,1);return;}
      ivec2 t=ivec2(floor(w/vec2(26,28)));vec4 m=texelFetch(map,t,0),below=texelFetch(map,t+ivec2(0,1),0);bool wall=m.r>.9,top=wall&&below.r>.9;
      vec4 r=texelFetch(rel,ivec2(w),0),D=dir(w+.5),M=texture(mask,(w-cam+.5)*vec2(1,1)/vec2(textureSize(mask,0)*2));
      float wet=step(.5,r.a),ao=min(1.,(r.a-wet*.5)*2.05);
      vec3 L=lit(w+.5);
      // sombra de las figuras: cada una quita solo la luz que de verdad tapa
      float sh=top?0.:(M.r*sqrt(D.z)+M.g*(1.-D.z)*.85)*(wall?.55:1.);L*=1.-fx0.x*min(sh*1.15,.9);if(!wall)L*=1.-fx0.x*min(M.b*1.15,.6);
      if(k!=250)L*=mix(1.,ao,fx0.y*.75);
      if(k==249){float v=ns(vec2(w.x*.55,w.y*.16-time*5.))+.5*ns(vec2(w.x*1.1,w.y*.3-time*8.));o=vec4(toG(toL(d.rgb*(v>1.02?1.5:v>.8?1.14:v>.55?.88:.64)*step4(L,w)*1.12))*.5,1);return;}      // cascada
      vec3 l3=vec3(D.xy,sqrt(max(0.,1.-dot(D.xy,D.xy))));
      if(k==250){                                       // ---- agua ----
        vec2 p=floor(w/vec2(2,1));float h0=ns(vec2(p.x*.11+time*.4,p.y*.3-time*.25)),v=h0+.5*ns(vec2(p.x*.24-time*.55,p.y*.6));
        vec3 a=d.rgb*(v>1.06?1.9:v>.9?1.35:v>.68?1.:.72);if(v>1.2)a+=.28;
        vec3 q=step4(L,w),c=toL(a*q*1.12);
        if(fx1.y>.5){
          float hx=ns(vec2((p.x+1.)*.11+time*.4,p.y*.3-time*.25))-h0,hy=ns(vec2(p.x*.11+time*.4,(p.y+1.)*.3-time*.25))-h0;
          // el muro de detrás se refleja boca abajo y se pierde con la distancia
          float y0=float(t.y)*28.,dy=w.y-y0;if(texelFetch(map,t+ivec2(0,-1),0).r>.9){vec2 m2=vec2(w.x+floor(hx*22.+.5),y0-1.-dy*1.05);vec4 b=texelFetch(level,ivec2(m2),0);
            c+=toL(b.rgb*(b.a>.96?q:vec3(.9)))*.5*(1.-dy/30.);}
          c+=toL(a*1.2+.05)*caus(w)*min(1.,dot(q,vec3(.33)))*.4;
          vec3 n=normalize(vec3(-hx*3.2,-hy*2.,1)),vw_=normalize(vec3(0,.5,1));float s=ggx(n,normalize(l3+vec3(0,0,.05)),vw_,.34)*.9+fres(dot(n,vw_))*.5;c+=toL(min(q,vec3(1.2)))*cut(min(s,1.3),w)*.34;}
        o=vec4(toG(c)*.5,1);return;}
      vec3 a=d.rgb;float gl=0.;vec2 n=(r.rg*2.-1.);vec4 mt=wall?wl:fl;
      if(fx0.z>.5&&!top){
        vec3 N,l;if(wall){N=normalize(vec3(n,1.));l=normalize(vec3(l3.x,-.35,max(l3.y,0.)+.45));}else{N=normalize(vec3(n,1.));l=l3;}
        float q=max(dot(N,l),0.)/max(l.z,.25);L*=mix(1.,clamp(q,.45,1.7),.85);
        vec3 v=wall?normalize(vec3(0,-.35,1)):normalize(vec3(0,.55,1));float ro=wet>.5?.3:mt.x;gl=r.b*ggx(N,l,v,ro);gl+=r.b*fres(dot(N,v))*.35;gl*=mix(.3,1.,smoothstep(.72,.3,ro));
        if(wet>.5)a*=.74;}
      vec3 q=step4(L,w),c=toL(a*q*1.12);
      if(gl>0.)c+=toL(q)*mix(vec3(1),a*1.9,mt.w)*cut(min(gl*1.4,1.3),w)*.55;
      if(int(fx1.w+.5)==4&&fx1.x>.5&&!top)c+=c*vec3(.16,.03,.0)+toL(vec3(.4,.12,.05)*q)*.06;      // el corazón de cera: la luz entra en la piedra
      if(fx1.y>.5&&wall&&!top&&below.a>.5){float y=fract(w.y/28.);c+=toL(a*q)*caus(vec2(w.x,w.y*1.4))*y*1.6;c*=mix(1.,.8,step(.9,y));}      // ondas de luz sobre el muro
      o=vec4(toG(c)*.5,1);}`);
    const shapes = c.src.SPR.slice(c.src.SPR.indexOf('if(md>=4)'), c.src.SPR.indexOf('if(md==2)'));
    c.prog('a_sprites', c.src.VSS, LIT + `
    in vec2 vu;in vec2 vw;in vec4 vt;flat in vec3 ve;uniform sampler2D spr,sprn,level;const int emis=0;
    void main(){
      int md=int(ve.y+.5);vec2 u=vu;
      ${shapes.replace('o=vec4(c*bright*al,al);return;', 'o=vec4(c*.5*al*1.12,al);return;').replace('vec4(vec3(.16,.14,.17)*.9,.9)', 'vec4(vec3(.16,.14,.17)*.45,.9)')}
      float far=0.;if(md==2){int k=int(texelFetch(level,ivec2(floor(vw)),0).a*255.+.5);if(k!=250)discard;far=max(0.,vw.y-ve.x);u.x+=floor(sin(floor(vw.y)*.7+time*3.)*(1.1+far*.018*fx1.y)+.5);}
      vec4 d=texelFetch(spr,ivec2(floor(u)),0);if(d.a<.1)discard;bool em=md==3||d.a<.9;
      if(ve.z>0.&&h2(floor(u/2.)+3.)<ve.z)discard;
      vec3 a=d.rgb*vt.rgb;float al=vt.a*(md==2?.4+fx1.y*.22*max(0.,1.-far/40.):1.);if(md==2&&fx1.y>.5)al*=max(.35,1.-far/90.);
      if(em){o=vec4(a*1.05*1.12*.55*al,al);return;}
      vec2 at=vec2(vw.x,ve.x);vec3 L=lit(at)*1.12+.035;
      if(md!=0){o=vec4(a*step4(L,vw)*1.15*.5*al,al);return;}
      vec4 m=texelFetch(sprn,ivec2(floor(u)),0),D=dir(at);vec2 n=m.rg*2.-1.;n.x*=sign(dFdx(vu.x)+1e-6);float nz=sqrt(max(0.,1.-dot(n,n))),wax=fract(ve.y)*2.*fx1.x;
      // la figura está de pie: luz delante = de frente; luz detrás = contraluz
      vec3 N=normalize(vec3(n,nz+.25)),l=normalize(vec3(D.x,-.28,D.y*.9+.42));float amt=min(1.,length(D.xy)*1.6),extra=0.;vec3 add=vec3(0);
      if(fx0.z>.5){float q=.45+.55*max(dot(N,l),0.)/max(l.z*.8+.2,.35);L*=mix(1.,clamp(q,.72,1.16),amt*(1.-wax*.5));
        extra=m.a*ggx(N,l,normalize(vec3(0,-.3,1)),mix(.55,.28,m.a))*1.3;}
      vec3 q=step4(L,vw),c=toL(a*q*1.15);
      if(extra>.0)c+=toL(q)*mix(vec3(1),a*1.6,step(.5,m.a))*cut(min(extra,1.3),vw)*.5;
      if(fx0.w>.5){float f=pow(1.-nz,2.2),s=max(0.,dot(n,normalize(vec2(D.x,-.25)+1e-4))),back=max(0.,-D.y);add=toL(q)*f*(s*.5+back*.7)*amt;c+=cut(min(dot(add,vec3(.4)),1.),vw)*.8*(toL(a+.2)+.06)*toL(q/max(.001,max(q.r,max(q.g,q.b))));}
      if(wax>0.){float thin=1.-m.b*.75,t=wax*(.25+.75*max(0.,-dot(N,l)*.6+.5))*thin;c+=toL(a*q)*vec3(1.1,.48,.22)*t*.55+toL(vec3(1.,.5,.2)*q*a)*t*.2;}
      o=vec4(toG(c)*.5*al,al);}`);
    c.prog('a_bruma', c.src.VS, LIT + `uniform sampler2D vol;uniform vec3 fcol;
    void main(){vec2 w=floor(vec2(gl_FragCoord.x,H-gl_FragCoord.y)+cam);vec4 v=texture(vol,((w+.5)/cell-lorg)/lsz);
      float d=floor(v.a*7.+bay(w))/7.;vec3 L=v.rgb*2.5;float lu=dot(L,vec3(.35));if(d<.05&&lu<.02)discard;
      float a=d*.3;o=vec4(tone(fcol*L)*(a+.035+lu*.03)*.5,a*.8);}`);
    c.prog('a_claro', c.src.VS, c.src.HEAD + `uniform sampler2D scene;uniform vec2 cam,cell,lorg,vres;
    void main(){vec2 s=(floor(gl_FragCoord.xy)+.5+lorg)*cell-cam;s.y=vres.y-s.y;if(s.x<0.||s.y<0.||s.x>vres.x||s.y>vres.y){o=vec4(0);return;}
      vec3 c=(texture(scene,(s+vec2(-.5,-1))/vres).rgb+texture(scene,(s+vec2(.5,1))/vres).rgb);float l=max(c.r,max(c.g,c.b)),k=max(0.,l-1.1);o=vec4(c*min(1.,k*1.3)*.3,0);}`);
    // ---------- Color de cine: curva ACES, contraste y viñeta ----------
    c.prog('a_cine', c.src.VS, c.src.HEAD + `
    uniform sampler2D scene,glow;uniform vec2 cam,cell,lorg,lsz,vres;uniform float amt,bright,film,halo;
    const mat3 I=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
    vec3 aces(vec3 c){c=I*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(O*c,0.,1.);}
    void main(){
      vec2 p=gl_FragCoord.xy;vec3 c=texelFetch(scene,ivec2(p),0).rgb*2.,b=texture(glow,((vec2(p.x,vres.y-p.y)+cam)/cell-lorg)/lsz).rgb;
      c+=mix(b,b/(1.+b*.55),halo)*amt;
      vec3 g=(c*1.18)/(1.+c*.28);
      if(film>.5){
        // la curva de cine entra de los medios tonos hacia arriba; lo oscuro queda como estaba para que se vea igual de lejos
        vec3 q0=pow(max(c,0.),vec3(2.2))*1.5;float l=dot(c,vec3(.35,.5,.15)),y0=dot(q0,vec3(.3,.55,.15))+1e-4;vec3 k=q0*(aces(vec3(y0)).g/y0),f=pow(mix(aces(q0),min(k,vec3(1)),.8),vec3(.4545));g=mix(g,f,smoothstep(.06,.5,l));
        float y=dot(g,vec3(.35,.5,.15));g=mix(vec3(y),g,1.04);vec3 s=clamp(g,0.,1.);g=mix(g,s*s*(3.-2.*s),.16*smoothstep(.1,.5,y));
        vec2 q=p/vres*2.-1.;g*=1.-.17*smoothstep(.45,1.9,dot(q,q));}
      o=vec4(g*bright+(h2(p)-.5)/255.,1);}`);
    c.prog('a_tubo', c.src.VS, c.src.CRT.replace('a+=halo(q)*amt*bright*(1.+.25*crt);', '').replace('+halo(q)*amt*bright', ''));

    const vao = gl.createVertexArray(), vbo = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, sd.byteLength, gl.DYNAMIC_DRAW);
    [[2, 0], [2, 2], [3, 4]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, SF * 4, o * 4); });
    const ix = new Uint16Array(SH * 6); for (let i = 0; i < SH; i++) ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null);

    // Lienzos. RGB10_A2 se puede usar como destino en todo WebGL 2
    const target = (name, w, h, f = 'RGB10_A2', two) => {
      const names = two ? [name, two] : [name]; if (!c.fb[name]) c.fb[name] = gl.createFramebuffer();
      names.forEach((n, i) => { c.mkTex(n, f !== 'NEAR'); if (f === 'RGB10_A2' && !i) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, w, h, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, c.fb[name]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, c.tex[n], 0); });
      gl.drawBuffers(names.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('lienzo ' + name);
    };
    R.resize = () => {
      const { W, H, gw, gh } = c.size(); sw = Math.ceil(W / 2); shh = Math.ceil(H / 2);
      target('a_luz', gw, gh, 'RGB10_A2', 'a_dir'); target('a_em', gw, gh); target('a_b1', gw, gh); target('a_vol', gw, gh, 'RGBA8'); target('a_esc', W, H); target('a_som', sw, shh, 'RGBA8'); target('a_so2', sw, shh, 'RGBA8');
    };
    R.level = () => { dirty = true; };
    R.sprites = (a, b) => { row0 = Math.min(row0, a); row1 = Math.max(row1, b); };
    R.begin = () => { casters = []; };
    R.cast = (s, x, y, o) => { if (casters.length < 150) casters.push([s, x, y, o]); };

    const use = n => { const { p, u } = c.progs[n]; gl.useProgram(p); let unit = 0; const T = (k, name) => { if (!u[k]) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, c.tex[name]); gl.uniform1i(u[k], unit++); }; return { u, T, f: (k, ...v) => { if (u[k]) gl['uniform' + v.length + 'f'](u[k], ...v); }, i: (k, v) => { if (u[k]) gl.uniform1i(u[k], v); } }; };
    const into = (n, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, c.fb[n]); gl.viewport(0, 0, w, h); };
    const mat = z => MAT[z] || MAT[1];
    function bake(zone) {
      gl.disable(gl.BLEND);
      if (dirty) { dirty = false; const w = c.S.lw, h = c.S.lh; target('a_rel', w, h, 'NEAR'); gl.viewport(0, 0, w, h); const q = use('a_suelo'), [f, m] = mat(zone); q.T('level', 'level'); q.T('map', 'map'); q.f('fl', ...f.slice(0, 3), 0); q.f('wl', ...m.slice(0, 3), 0); q.f('damp', f[3]); q.f('seed', 3.7 + zone); c.full(); }
      if (row1 > row0) { const H = ART.AH; if (!c.tex.sprn) target('sprn', 2048, H, 'NEAR'); into('sprn', 2048, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, row0, 2048, row1 - row0); const q = use('a_figura'); q.T('spr', 'spr'); c.full(); gl.disable(gl.SCISSOR_TEST); row0 = 1e9; row1 = 0; }
    }

    // Convierte las figuras anotadas en cuadriláteros de sombra
    const U = 2 * c.DEN, push = (pts, uv, k) => { let i = ns++ * 4 * SF; for (let j = 0; j < 4; j++) { sd[i++] = pts[j][0] / 2; sd[i++] = pts[j][1] / 2; sd[i++] = uv[j][0]; sd[i++] = uv[j][1]; sd[i++] = k[0]; sd[i++] = k[1]; sd[i++] = j < 2 ? k[2] : 1; } };
    function shadows(e, zone) {
      ns = 0; const { S } = c, moon = MOON[zone], lights = e.lights, lum = l => l.c[0] * .4 + l.c[1] * .45 + l.c[2] * .15;
      for (const [s, x, y, o] of casters) {
        const sc = o.scale || 1, w = s.pw * sc, h = s.ph * sc, z = o.z || 0, al = (o.a ?? 1) * Math.max(0, 1 - z / 50); if (al < .1) continue; const X = x * U - S.cx, Y = y * U - S.cy - 1, fl = s.fl, u0 = fl ? s.u + s.pw - .01 : s.u, u1 = fl ? s.u : s.u + s.pw - .01, v0 = s.v, v1 = s.v + s.ph - .01;
        if (z < 6 && ns < SH) { const a = w * (o.me ? .34 : .46), b = Math.max(3.5, a * .4); push([[X - a, Y - b], [X + a, Y - b], [X - a, Y + b], [X + a, Y + b]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [al * .9, 2, 1]); }
        // k = 0 la vela, 1 la otra luz más fuerte que tenga cerca (o la luna)
        const one = (dx, dy, k, pw, len) => { if (ns >= SH) return; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const L = h * len, bw = w * .5 * (Math.abs(dy) + .42 * Math.abs(dx)) * .92, px = -dy * bw, py = dx * bw * .7, f = dy < 0 ? -1 : 1, lx = X + dx * (z * U * .5 - 4), ly = Y + dy * (z * U * .3 - 3) - 1, ex = lx + dx * L, ey = ly + dy * L * .8, m = 1.14;
          push([[ex + f * px * m, ey + f * py * m], [ex - f * px * m, ey - f * py * m], [lx + f * px, ly + f * py], [lx - f * px, ly - f * py]], [[u0, v0], [u1, v0], [u0, v1], [u1, v1]], [al * pw, k, .25]); };
        const c0 = lights[0], d0 = Math.hypot(x - c0.x, y - c0.y); if (!o.me && d0 > 3 && d0 < c0.r) one(x - c0.x, y - c0.y, 0, .95, Math.min(1.5, .55 + d0 * .016));
        if (A.level < 3) continue; let best = null, bv = .12; for (let i = 1; i < lights.length; i++) { const l = lights[i], d = Math.hypot(x - l.x, y - l.y); if (d < 5 || d >= l.r) continue; const v = (1 - d / l.r) * lum(l); if (v > bv) { bv = v; best = l; } }
        if (best) one(x - best.x, y - best.y, 1, Math.min(.9, .45 + bv), .9); else if (moon) one(moon[0], moon[1], 1, .6, .8);
      }
    }

    R.render = e => {
      const { S } = c, { W, H, gw, gh, OW, OH, cw, ch } = c.size(), K = A.k, lv = A.level, zone = S.zone ?? 1, [mf, mw] = mat(zone), on = (k, min = 1) => K[k] && lv >= min ? 1 : 0;
      S.time = e.time; S.bright = e.bright; bake(zone);
      const nl = Math.min(c.MAXL, e.lights.length); for (let i = 0; i < nl; i++) { const l = e.lights[i]; lp.set([l.x, l.y, l.r, l.shadow ? 1 : 0], i * 4); lc.set([...l.c, 0], i * 4); }
      const hand = e.hand || [e.lights[0].x, e.lights[0].y], common = q => { q.T('light', 'a_luz'); q.T('dirs', 'a_dir'); q.T('mask', 'a_som'); q.f('cell', cw, ch); q.f('cam', S.cx, S.cy); q.f('lorg', S.ox, S.oy); q.f('lsz', gw, gh); q.f('time', e.time); q.f('bright', 1); q.f('H', H); q.f('vres', W, H);
        q.f('fx0', on('sombra', 2), on('oclusion'), on('relieve'), on('borde')); q.f('fx1', on('cera'), on('agua'), on('cine'), zone); };
      const figs = on('sombra', 2); if (figs) shadows(e, zone); else ns = 0;
      gl.disable(gl.BLEND);
      // 1. luz y dirección
      into('a_luz', gw, gh); let q = use('a_luz'); q.T('map', 'map'); gl.uniform2i(q.u.org, S.ox, S.oy); q.f('msz', S.mw, S.mh); q.i('nl', nl); q.i('soft', e.soft ? 1 : 0); gl.uniform4fv(q.u.lp, lp); gl.uniform4fv(q.u.lc, lc); gl.uniform3fv(q.u.amb, e.amb); q.f('hand', hand[0], hand[1]); c.full();
      // 2. sombras de figuras, suavizadas
      into('a_som', sw, shh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (ns) {
        gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); q = use('a_sombra'); q.T('spr', 'spr'); q.f('sz', sw, shh); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sd, 0, ns * 4 * SF); gl.drawElements(gl.TRIANGLES, ns * 6, gl.UNSIGNED_SHORT, 0);
        gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); for (const [a, b, x, y] of [['a_som', 'a_so2', 1, 0], ['a_so2', 'a_som', 0, 1]]) { into(b, sw, shh); q = use('a_suave'); q.T('src', a); q.f('dir', x, y); c.full(); }
      }
      // 3. lo que brilla por sí mismo
      c.sendQuads(); into('a_em', gw, gh); let o = c.use('world'); gl.uniform1i(o.u.emis, 1); gl.uniform2f(o.u.lvsz, S.lw, S.lh); c.full();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); o = c.use('spr'); gl.uniform1i(o.u.emis, 1); gl.uniform4f(o.u.xf, 2 / (gw * cw), 2 / (gh * ch), (S.cx - S.ox * cw) * 2 / (gw * cw) - 1, (S.cy - S.oy * ch) * 2 / (gh * ch) - 1); c.quads(); gl.disable(gl.BLEND);
      // 4. escena
      into('a_esc', W, H); q = use('a_mundo'); common(q); q.T('level', 'level'); q.T('rel', 'a_rel'); q.T('map', 'map'); q.f('lvsz', S.lw, S.lh); q.f('fl', mf[0], mf[1], mf[2], mf[4]); q.f('wl', mw[0], mw[1], mw[2], mw[4]); c.full();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); q = use('a_sprites'); common(q); q.T('spr', 'spr'); q.T('sprn', 'sprn'); q.T('level', 'level'); q.f('xf', 2 / W, -2 / H, -1, 1); c.quads();
      if (e.fog && e.fog.d > 0 && lv >= 2) {
        if (K.niebla) {
          gl.disable(gl.BLEND); const n = Math.min(c.MAXM, e.movers.length); for (let i = 0; i < n; i++) mv.set(e.movers[i], i * 4); into('a_vol', gw, gh); q = use('a_niebla'); q.T('light', 'a_luz'); q.f('org', S.ox, S.oy); q.f('hand', hand[0], hand[1]); gl.uniform4fv(q.u.mv, mv); q.i('nm', n); q.i('taps', lv > 2 ? 9 : 5); q.f('time', e.time); q.f('dens', e.fog.d); c.full();
          gl.enable(gl.BLEND); into('a_esc', W, H); q = use('a_bruma'); common(q); q.T('vol', 'a_vol'); gl.uniform3fv(q.u.fcol, e.fog.c); c.full();
        }
      }
      // 5. resplandor
      if (on('halo', 3)) { gl.blendFunc(gl.ONE, gl.ONE); into('a_em', gw, gh); q = use('a_claro'); q.T('scene', 'a_esc'); q.f('cam', S.cx, S.cy); q.f('cell', cw, ch); q.f('lorg', S.ox, S.oy); q.f('vres', W, H); c.full(); }
      gl.disable(gl.BLEND); for (const [a, b, x, y] of [['a_em', 'a_b1', 1, 0], ['a_b1', 'a_em', 0, .6], ['a_em', 'a_b1', 2.2, 0], ['a_b1', 'a_em', 0, 1.3]]) { into(b, gw, gh); q = use('blur'); q.T('src', a); q.f('dir', x, y); c.full(); }
      // 6. color de cine y filtro de televisor
      gl.bindFramebuffer(gl.FRAMEBUFFER, c.fb.scr); gl.viewport(0, 0, W, H); q = use('a_cine'); q.T('scene', 'a_esc'); q.T('glow', 'a_em'); q.f('cam', S.cx, S.cy); q.f('cell', cw, ch); q.f('lorg', S.ox, S.oy); q.f('lsz', gw, gh); q.f('vres', W, H); q.f('amt', e.bloom * .95); q.f('bright', e.bright); q.f('film', on('cine')); q.f('halo', on('halo')); c.full();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, OW, OH); q = use('a_tubo'); q.T('src', 'scr'); q.f('out_', OW, OH); q.f('vres', W, H); q.f('crt', S.crt ?? 1); q.f('time', e.time); q.f('live', S.live ?? 1); c.full();
    };
    R.resize(); return R;
  };
  return A;
})();
