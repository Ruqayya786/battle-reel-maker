// Drawing programs for the 3D battlefield. All light, shadow and haze comes from the shared part at the top.
const GLSL_COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 uEye, uSun, uSunColor, uSkyTop, uSkyLow, uBounce; uniform float uHaze, uTime; uniform mat4 uShadowM; uniform highp sampler2DShadow uShadow; uniform vec2 uShadowPx;
const vec2 TAPS[12] = vec2[](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893),vec2(.507,.064),vec2(.896,.412),vec2(-.322,-.933),vec2(-.792,-.598));
float hash12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float sunlight(vec3 p, float bias){
  vec4 s=uShadowM*vec4(p,1.); vec3 c=s.xyz*.5+.5; if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.)))) return 1.;
  float a=hash12(gl_FragCoord.xy)*6.283, sum=0.; mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
  for(int i=0;i<12;i++) sum+=textureLod(uShadow,vec3(c.xy+r*TAPS[i]*uShadowPx.x,c.z-bias),0.); vec2 e=abs(c.xy-.5); return mix(sum/12.,1.,smoothstep(.44,.5,max(e.x,e.y)));
}
vec3 skyColor(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uSkyLow,uSkyTop,1.-exp(-h*5.)); float s=max(dot(d,uSun),0.); return c+uSunColor*(.10*pow(s,8.)+.25*pow(s,64.)); }
vec3 haze(vec3 c, vec3 p){ vec3 v=p-uEye; float d=length(v), f=1.-exp(-d*uHaze*exp(-max(uEye.y,0.)*.0065)); return mix(c, skyColor(normalize(vec3(v.x,max(v.y,0.)*.2+.01*d,v.z))), clamp(f,0.,1.)); }
vec3 develop(vec3 c){ c=max(c,0.)*.84; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); float l=dot(c,vec3(.3,.59,.11)); c=pow(clamp(mix(vec3(l),c,1.08),0.,1.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.34); return c+(hash12(gl_FragCoord.xy+fract(uTime)*91.)-.5)/255.; }
`;

// ---- people, animals, machines and plants ----
const VS_FIGURE = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aPos; layout(location=1) in uvec2 aMat; layout(location=2) in vec3 aNor; layout(location=3) in float aAo; layout(location=4) in uvec2 aBone; layout(location=5) in float aW;
layout(location=6) in vec4 iPos; layout(location=7) in vec4 iAnim; layout(location=8) in uvec4 iInfo; layout(location=9) in vec4 iTint;
uniform highp sampler2D uPose; uniform mat4 uVP; uniform float uScale, uTime, uRigid; uniform vec3 uWind;
out vec3 vPos, vNor, vLocal; out float vAo, vMatF, vSide; out vec4 vSeed; out vec3 vTeam;
mat4x3 bone(uint b, int row){ int x=int(b)*3; vec4 r0=texelFetch(uPose,ivec2(x,row),0), r1=texelFetch(uPose,ivec2(x+1,row),0), r2=texelFetch(uPose,ivec2(x+2,row),0); return transpose(mat3x4(r0,r1,r2)); }
void main(){
  if(((iInfo.x>>aMat.y)&1u)==0u){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec3 p=aPos*uScale, n=aNor; vLocal=p;
  if(uRigid<.5){
    int A=int(iAnim.x); mat4x3 m=bone(aBone.x,A); if(aW<.99) m=m*aW+bone(aBone.y,A)*(1.-aW);
    if(iAnim.z>.01){ int B=int(iAnim.y); mat4x3 k=bone(aBone.x,B); if(aW<.99) k=k*aW+bone(aBone.y,B)*(1.-aW); m=m*(1.-iAnim.z)+k*iAnim.z; }
    p=m*vec4(p,1.); n=mat3(m)*n;
  }
  else if(iAnim.y!=0.){ float c=cos(iAnim.y), d=sin(iAnim.y); p=vec3(p.x*c-p.y*d,p.x*d+p.y*c,p.z); n=vec3(n.x*c-n.y*d,n.x*d+n.y*c,n.z); }
  float s=float(iInfo.y&1023u);
  if(aMat.x==14u){ float along=clamp((.27-vLocal.x)*1.1,0.,1.6); if(vLocal.x>.6) along=(1.98-vLocal.x)*1.4; p.z+=sin(uTime*7.+s-along*4.2)*.13*along; n=normalize(n+vec3(cos(uTime*7.+s-along*4.2)*.75*along,0.,0.)); }
  if(aMat.x==15u||aMat.x==18u){ float w=sin(uTime*1.7+iPos.x*.7+iPos.z*.4+vLocal.y)*.018*vLocal.y; p.x+=w; p.z+=w*.6; }
  p*=iAnim.w; float c=cos(iPos.w), d=sin(iPos.w); p=vec3(p.x*c+p.z*d,p.y,-p.x*d+p.z*c); n=vec3(n.x*c+n.z*d,n.y,-n.x*d+n.z*c);
  vPos=p+iPos.xyz; vNor=n; vAo=aAo; vMatF=float(aMat.x); vSeed=fract(vec4(s*.1031,s*.2137,s*.3719,s*.4513)); vTeam=iTint.rgb; vSide=iTint.a; gl_Position=uVP*vec4(vPos,1.);
}`;
const FS_FIGURE = GLSL_COMMON + `
in vec3 vPos, vNor, vLocal; in float vAo, vMatF, vSide; in vec4 vSeed; in vec3 vTeam; out vec4 o;
uniform float uKind, uFar;
vec3 coat(float s){ return s<.34?vec3(.215,.092,.040):s<.55?vec3(.330,.150,.060):s<.70?vec3(.120,.058,.030):s<.80?vec3(.040,.032,.030):s<.90?vec3(.52,.47,.41):vec3(.46,.30,.15); }
void main(){
  uint vMat=uint(vMatF+.5);
  vec3 n=normalize(gl_FrontFacing?vNor:-vNor), v=normalize(uEye-vPos), c=vec3(.5), L=vLocal; float gloss=.04, power=18., wrap=.12, thin=0.; vec3 team=vTeam;
  float weave=hash12(floor(L.xy*150.)+floor(L.z*150.)*7.)*.10-.05;
  if(vMat==0u){ c=coat(vSeed.x)*(.86+.28*vSeed.y); bool pale=vSeed.x>=.80&&vSeed.x<.90; float low=smoothstep(.62,.40,L.y); if(!pale) c=mix(c,c*.28,low*(vSeed.x<.34?1.:.45)); c=mix(c,c*.45,smoothstep(1.32,1.42,L.x)*.8); c*=1.+.12*smoothstep(1.0,.75,L.y)*(L.y>.6?1.:0.); if(vSeed.z<.3) c=mix(c,vec3(.62,.58,.52),smoothstep(.035,.022,abs(L.z))*step(1.05,L.x)*step(L.y,1.86)*smoothstep(1.42,1.36,L.x)*step(.0,n.y+.6)); c*=.93+.14*hash12(floor(L.xy*42.)+floor(L.z*42.)*5.); gloss=.075; power=16.; }
  else if(vMat==1u){ c=vSeed.x>=.80&&vSeed.x<.90?vec3(.46,.43,.38):vec3(.022,.017,.014); if(vSeed.x>=.90) c=vec3(.50,.40,.26); c*=.8+.5*hash12(floor(L.xy*vec2(60.,14.))); gloss=.10; }
  else if(vMat==2u) c=vec3(.050,.040,.032);
  else if(vMat==3u){ c=mix(vec3(.38,.20,.115),vec3(.24,.115,.062),vSeed.w); wrap=.25; }
  else if(vMat==4u){ float k=vSeed.y; c=team*(.72+.5*vSeed.z); if(k>.80) c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.25,1.02,.74),.62); else if(k>.62) c*=.60; c*=1.+weave; float hem=min(abs(L.y-.60),abs(L.y-1.20)); wrap=.22; }
  else if(vMat==5u){ float k=vSeed.w; c=k<.4?mix(team,vec3(.70,.58,.36),.72):k<.7?team*.42:vec3(.36,.27,.16); c*=1.+weave; wrap=.2; }
  else if(vMat==6u){ c=vec3(.33,.34,.35); gloss=1.1; power=46.; }
  else if(vMat==7u){ c=vec3(.095,.052,.028)*(.8+.5*vSeed.z); gloss=.12; }
  else if(vMat==8u){ c=vec3(.235,.130,.062)*(.75+.5*hash12(floor(vec2(L.x*5.+L.y*3.,L.z*26.)))); }
  else if(vMat==9u){ c=vec3(.62,.41,.13); gloss=1.; power=34.; }
  else if(vMat==10u&&uKind==2.){ vec2 q=vec2(L.x*2.3+.15,L.y*2.3), g=abs(fract(q)-.5); float dia=g.x+g.y; c=team*.82; if(vSeed.w<.6){ c=mix(c,team*.26,step(dia,.27)); c=mix(c,vec3(.60,.41,.14),step(abs(dia-.34),.040)); } if(L.y<1.70&&L.x<1.2) c=vec3(.60,.41,.14); if(L.y<1.63&&L.x<1.2) c=team*.30; if(abs(L.x+.15)>.88&&L.x<1.2) c=vec3(.60,.41,.14); if(L.x>1.2&&abs(L.z)>.18) c=vec3(.60,.41,.14); c*=1.+weave; wrap=.2; }
  else if(vMat==10u){ vec2 q=vec2(L.x*5.6,L.y*5.6); vec2 f=abs(fract(q)-.5); float dia=f.x+f.y, edge=0.; c=team*.80; c=mix(c,team*.30,step(dia,.30)); c=mix(c,vec3(.58,.40,.15),step(abs(dia-.36),.045)); if(vSeed.w<.45){ c=team*(vSeed.w<.2?.55:.9); vec2 e=abs(vec2(L.x+.06,L.y-1.16)); if(L.y<.975||abs(L.x+.06)>.325) c=vec3(.52,.37,.15); if(L.y<.950||abs(L.x+.06)>.347) c=team*.3; } c*=1.+weave; wrap=.2; }
  else if(vMat==11u){ float k=hash12(floor(L.xy*26.)+floor(L.z*26.)*3.), f=hash12(floor(L.xz*9.)+floor(L.y*11.)*5.); c=vec3(.118,.104,.094)*(.82+.22*k+.18*f)*(.9+.2*vSeed.y); c=mix(c,vec3(.20,.15,.125),smoothstep(1.9,2.3,L.x)*.45*k); gloss=.05; }
  else if(vMat==12u){ c=vec3(.72,.65,.50); gloss=.3; }
  else if(vMat==13u) c=vec3(.040,.027,.020)*(1.+1.6*step(.85,vSeed.y));
  else if(vMat==14u){ c=team*.80; thin=.22; if(L.y>3.0){ vec2 e=vec2((.27-L.x)/1.08,(4.08-L.y)/.95); vec2 f=min(e,1.-e); if(min(f.x*1.15,f.y)<.085) c=vec3(.50,.36,.13); else if(abs(e.y-.5)<.10&&e.x>.12) c=team*.34; } }
  else if(vMat==15u){ c=mix(vec3(.070,.090,.028),vec3(.150,.155,.052),vSeed.y)*(.62+.7*hash12(floor(L.xz*7.)+floor(L.y*7.)*3.)); c*=mix(.5,1.15,smoothstep(1.5,5.5,L.y)); thin=.35; wrap=.35; }
  else if(vMat==16u) c=vec3(.115,.078,.050);
  else if(vMat==17u){ c=mix(vec3(.29,.23,.16),vec3(.19,.155,.115),vSeed.y); }
  else if(vMat==18u){ c=mix(vec3(.40,.31,.13),vec3(.25,.24,.09),vSeed.y)*(.45+.9*clamp(L.y*2.4,0.,1.)); thin=.4; wrap=.5; }
  else if(vMat==19u){ float k=mod(floor(L.y*90.)+floor((L.x+L.z)*90.),2.); c=vec3(.215,.22,.23)*(.62+.62*k); gloss=.75; power=26.; }
  else if(vMat==20u){ float k=vSeed.w; c=k<.46?vec3(.64,.59,.49):k<.72?mix(team,vec3(.62,.52,.36),.35):vec3(.56,.40,.16); c*=1.+weave; wrap=.25; }
  else if(vMat==21u){ c=vec3(.40,.245,.085); gloss=.85; power=30.; }
  else if(vMat==22u){ c=vec3(.40,.31,.19)*(.85+.3*vSeed.y+weave); wrap=.2; }
  else if(vMat==23u){ c=vec3(.012); gloss=.5; power=60.; }
  else if(vMat==24u){ c=mix(vec3(.40,.29,.175),vec3(.47,.37,.25),vSeed.y)*(.84+.22*hash12(floor(L.xy*3.)+floor(L.z*3.)*7.)+.06*hash12(floor(L.xy*31.)+floor(L.z*31.))); c*=mix(.72,1.,smoothstep(0.,.9,L.y)); }
  float fa=uFar*vSide; if(fa>0.){ if(vMat==4u||vMat==10u) c=mix(c,team*.74,.75*fa); else if(vMat==0u||vMat==1u) c=mix(c,team*.40,.42*fa); else if(vMat==3u||vMat==5u||vMat==6u||vMat==13u||vMat==19u||vMat==20u) c=mix(c,team*.66,.62*fa); gloss*=1.-.8*fa; }
  float nl=dot(n,uSun), dif=clamp((nl+wrap)/(1.+wrap),0.,1.), sh=sunlight(vPos+n*.035,.0006), sky=.5+.5*n.y; vec3 h=normalize(uSun+v);
  vec3 amb=mix(uBounce,uSkyTop*.75+uSkyLow*.45,sky)*vAo; float back=thin*clamp(-nl,0.,1.); vec3 lit=c*(uSunColor*(dif+back)*sh*mix(.55,1.,vAo)+amb); lit+=uSunColor*gloss*pow(max(dot(n,h),0.),power)*sh*clamp(nl*4.,0.,1.)*(vMat==6u||vMat==19u?vec3(1.):sqrt(c+.02)); lit+=(uSkyLow*.5+c)*.10*pow(1.-max(dot(n,v),0.),3.)*vAo;
  if(vMat==6u||vMat==9u||vMat==21u||vMat==19u) lit+=c*skyColor(reflect(-v,n))*.55*vAo;
  o=vec4(develop(haze(lit,vPos)),1.);
}`;
const FS_DEPTH = `#version 300 es
precision mediump float; void main(){}`;

// ---- the ground: soil, dry grass, wet banks and water, out to the hills on the horizon ----
const VS_GROUND = `#version 300 es
precision highp float; layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; uniform mat4 uVP; out vec3 vPos, vNor; void main(){ vPos=aPos; vNor=aNor; gl_Position=uVP*vec4(aPos,1.); }`;
const FS_GROUND = GLSL_COMMON + `
in vec3 vPos, vNor; out vec4 o; uniform sampler2D uDetail, uRelief; uniform vec3 uSoilA, uSoilB, uSoilC, uGrass; uniform float uGreen; uniform vec4 uRiver; // x of the middle, half width, on, side
void main(){
  vec3 v=uEye-vPos; float d=length(v); v/=d; vec2 p=vPos.xz, gx=dFdx(p)*.35, gy=dFdy(p)*.35;
  vec4 a=texture(uDetail,p/3.7), b=texture(uDetail,mat2(.8,.6,-.6,.8)*p/19.), c=texture(uDetail,mat2(.6,-.8,.8,.6)*p/131.), e=texture(uDetail,p/613.+.37);
  float near=1./(1.+d*.014), k=.50+(c.g-.5)*.62+(e.g-.5)*.55+(b.g-.5)*.50+(a.r-.5)*.46*near; k=clamp(k,0.,1.);
  vec3 col=k<.5?mix(uSoilA,uSoilB,k*2.):mix(uSoilB,uSoilC,k*2.-1.);
  float turf=smoothstep(.62-uGreen*.55,.80-uGreen*.38,c.b*.62+b.g*.38+(e.g-.5)*.25); col=mix(col,uGrass*(.72+.56*a.g),turf*(.30+.6*uGreen)); col*=mix(1.,.80+.40*a.b,near); col*=1.-.42*smoothstep(.76,.84,a.a)*near; col=mix(col,uSoilC*1.22,.55*smoothstep(.80,.86,b.a)*near);
  vec2 r=(texture(uRelief,p/3.7).xy-.5)*1.5*near+(texture(uRelief,mat2(.8,.6,-.6,.8)*p/19.).xy-.5)*1.15+(texture(uRelief,mat2(.6,-.8,.8,.6)*p/131.).xy-.5)*.55; vec3 n=normalize(vNor+vec3(-r.x,0.,-r.y)*.85);
  float gloss=.0, wet=0., water=0.;
  if(uRiver.z>.5){ float m=uRiver.x+sin(p.y*.021)*9.+sin(p.y*.053+1.)*3.4, q=abs(p.x-m)+(b.g-.5)*5.+(a.g-.5)*.8; water=1.-smoothstep(uRiver.y-.5,uRiver.y,q); wet=1.-smoothstep(uRiver.y,uRiver.y+5.5,q); float lush=smoothstep(uRiver.y+3.,uRiver.y+8.,q)*(1.-smoothstep(uRiver.y+12.,uRiver.y+30.,q)); col=mix(col,vec3(.085,.105,.030)*(.7+.7*a.g),lush*.70*smoothstep(.3,.62,b.g+.2)); col=mix(col,col*.42,wet); }
  float sh=sunlight(vPos,.0005), nl=max(dot(n,uSun),0.); vec3 amb=mix(uBounce,uSkyTop*.75+uSkyLow*.45,.5+.5*n.y); vec3 lit=col*(uSunColor*nl*sh+amb);
  if(water>0.){ vec2 w=p*.35+vec2(uTime*.22,uTime*.9); vec2 g=(textureGrad(uRelief,w*.21,gx*.21,gy*.21).xy-.5)+(textureGrad(uRelief,w*.53+.3,gx*.53,gy*.53).xy-.5)*.6; vec3 m=normalize(vec3(g.x*.16,1.,g.y*.16)); float f=.04+.96*pow(1.-max(dot(m,v),0.),5.); vec3 rf=skyColor(reflect(-v,m)); lit=mix(lit,mix(vec3(.028,.050,.046)*(amb*2.+uSunColor*.25*sh),rf,clamp(f+.12,0.,1.))+uSunColor*pow(max(dot(normalize(uSun+v),m),0.),220.)*2.*sh,water); }
  o=vec4(develop(haze(lit,vPos)),1.);
}`;
const VS_SKY = `#version 300 es
precision highp float; layout(location=0) in vec2 a; uniform mat4 uInv; out vec3 vDir; void main(){ vec4 p=uInv*vec4(a,1.,1.), q=uInv*vec4(a,-1.,1.); vDir=p.xyz/p.w-q.xyz/q.w; gl_Position=vec4(a,.99999,1.); }`;
const FS_SKY = GLSL_COMMON + `in vec3 vDir; out vec4 o; uniform sampler2D uDetail; void main(){ vec3 d=normalize(vDir), c=skyColor(d); vec2 q=d.xz/(max(d.y,.01)+.12)*.16+uTime*.0006; float m=texture(uDetail,q).g*.6+texture(uDetail,q*2.7).g*.4; c=mix(c,uSkyLow*1.05+uSunColor*.05,smoothstep(.50,.78,m)*smoothstep(.01,.22,d.y)*.55); o=vec4(develop(c),1.); }`;

// ---- dust, gun smoke and muzzle flashes ----
const VS_PUFF = `#version 300 es
precision highp float; layout(location=0) in vec2 a; layout(location=1) in vec4 iPos; layout(location=2) in vec4 iLook; layout(location=3) in vec4 iCol; uniform mat4 uVP; uniform vec3 uRight, uUp; out vec2 vUv, vRot; out vec3 vPos; out vec4 vCol, vLook;
void main(){ float c=cos(iLook.x), s=sin(iLook.x); vUv=vec2(a.x*c-a.y*s,a.x*s+a.y*c)*.5+.5; vRot=a; vPos=iPos.xyz+(uRight*a.x+uUp*a.y*iLook.w)*iPos.w; vCol=iCol; vLook=iLook; gl_Position=uVP*vec4(vPos,1.); }`;
const FS_PUFF = GLSL_COMMON + `in vec2 vUv, vRot; in vec3 vPos; in vec4 vCol, vLook; out vec4 o; uniform sampler2D uPuff; uniform vec3 uRight, uUp;
void main(){ vec4 t=texture(uPuff,vUv); float r=length(vRot); if(r>1.) discard; if(vLook.y>1.5){ float k=pow(1.-r,2.2); o=vec4(vec3(1.,.72,.34)*k*vCol.a*1.6+vec3(1.)*pow(1.-r,7.)*vCol.a,0.); return; }
  float a=t.a*vCol.a*smoothstep(1.,.55,r)*smoothstep(-.02,.55,vPos.y); vec3 n=normalize(uRight*vRot.x+uUp*vRot.y+normalize(uEye-vPos)*.7+vec3(0.,.25,0.)); float l=clamp(dot(n,uSun)*.5+.5,0.,1.); vec3 c=vCol.rgb*(uSunColor*l*l*(.55+.6*t.r)+uSkyTop*.8+uSkyLow*.5+uBounce*.4); o=vec4(develop(haze(c,vPos))*a,a); }`;
