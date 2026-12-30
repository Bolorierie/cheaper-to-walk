/* ------------------------------------------------------------------
   RENDERER. Draws the whole night with characters on the graphics card:
   1. a small light map (shadows, glows)   2. ground: smooth snow with a few tufts, 0Q8 roads, ice
   3. reflections   4. figures and trees   5. glyph effects   6. snowfall
   ------------------------------------------------------------------ */
/* A browser can say no, some of them only to the fast graphics card. So there is a second try, on a new canvas, with whatever it picks by itself.
   If that fails as well, there is no Render: the page says so, and the reason goes where crashes go (js/online.js) */
const Render=(make=>{
'use strict';
for(const how of[{powerPreference:'high-performance'},{}]){
 try{const r=make(how);if(r)return r}catch(e){
  if(e instanceof ReferenceError)throw e;      // one of the files before this one did not arrive: that is not the browser's fault, see js/load.js and the end of index.html
  console.error(e);document.body.classList.add('nodraw');if(typeof Crash==='object')Crash.report(e);
  const w=document.getElementById('why');if(w)w.textContent=String(e&&e.message||e).replace(/[\0-\x1f]+/g,' ').slice(0,160)}
 const c=document.getElementById('view');c.replaceWith(c.cloneNode())}
document.body.classList.add('nogl');return null
})(how=>{
'use strict';
const cv=document.getElementById('view');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,...how});
if(!gl)return null;
const FONT='"JetBrains Mono",Consolas,Menlo,monospace';

/* How busy the ground is. Turn these down for a calmer picture, up for a busier one.
   tufts: how much of the snow has strokes on it, 0 to 1. ink: how bright the strokes are. road: how bright the road's characters are.
   sparkle: glints and landing flakes, 1 is a lot. flakes: how many snowflakes are in the air. */
const LOOK={edge:1.7,tufts:.5,ink:.36,road:.45,sparkle:.25,flakes:450},f1=n=>n.toFixed(3);

/* ---------- shaders ---------- */
const COMMON=`#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes,uView,uCam;uniform float uT,uFlash,uDawn,uK,uRain,uDim,uSmoke,uDay,uPower,uCalm;uniform vec3 uLamp;uniform float uGlow;uniform vec2 uMan;uniform vec3 uTone;uniform vec4 uBus;uniform vec3 uRoom;uniform vec3 uMelt[8];      /* the floor of the trolleybus while you are in it: middle, half length, half depth */
uniform sampler2D uGlyph,uMap,uNoise,uRand,uPicA,uPicN,uStreet;
vec4 rnd(vec2 c){return texelFetch(uRand,ivec2(c)&255,0);}
/* character lookup: f runs 0..1 inside the cell, px is the cell height on screen */
vec2 glyph(int code,vec2 f,float px){
 if(f.x<0.||f.x>1.||f.y<0.||f.y>1.)return vec2(0.);
 int i=code-32;vec2 c=vec2(float(i%16),float(i/16));
 return textureLod(uGlyph,(c+vec2(.1,.06)+f*vec2(.8,.88))/vec2(16.,6.),max(0.,log2(56./px)-.35)).rg;}
vec3 lit(vec2 p,out float sh){                       /* all light arriving at a ground point */
 vec4 m=texture(uMap,(p-uCam)/uView*vec2(1.,-1.)+.5);sh=1.-min(m.a,1.)*.92;
 vec3 e=m.rgb*(2.4-1.5*uDay);return e/(1.+max(max(e.r,e.g),e.b)*.55);}
float lampAt(vec2 p){float d=length((p-uLamp.xy)*vec2(1.,1.22))/uLamp.z;return uGlow/(1.+pow(d*1.55,3.2));}
const vec3 LAMP=vec3(1.05,.80,.56);
/* uTone: every part of town has light of its own at night. It colours what is lit; the shadows stay blue */
vec3 tone(){return mix(vec3(1.),uTone,(1.-uDay)*(1.-uDawn));}
/* uDay: 1 is a clear winter afternoon. By day uDawn says how low the sun is */
/* uPower: 1 as always, 0 in a power cut. Then nothing of the town lights up the sky any more, and only what burns, shines or drives gives light */
vec3 ambient(){return mix(.20,1.,uPower)*mix(vec3(1.),tone(),.12)*mix(mix(vec3(.082,.102,.165),vec3(.62,.44,.42),uDawn),mix(vec3(.36,.47,.66),vec3(.42,.36,.50),uDawn),uDay);}
vec3 moon(){return mix(.06,1.,uPower)*tone()*mix(mix(vec3(.68,.83,.93),vec3(1.25,.84,.58),uDawn),mix(vec3(1.04,.95,.79),vec3(1.32,.74,.36),uDawn),uDay);}
vec3 FL=vec3(.95,.97,1.12);
/* distance to the nearest north-south street (x) and avenue (y); game.js uses the same spacing */
float roadAt(vec2 w){return(texture(uStreet,(w-vec2(${UB.X0}.,${UB.Y0}.))/vec2(${UB.W}.,${UB.H}.)).r*255.-128.)*.5;}
float dirtAt(vec2 w){vec4 a=texture(uNoise,w/1500.),b=texture(uNoise,w/430.+.37);
 float e=(b.r-.5)*14.;float road=1.-smoothstep(-3.5,3.5,roadAt(w)+e);if(uBus.z>0.)road=max(road,1.-smoothstep(96.,112.,abs(w.y-uBus.y)+e));return max(road,smoothstep(.68,.80,a.r*.5+b.g*.5)*.85);}
float pool(vec2 w){float a=0.;for(int i=0;i<8;i++){float r=uMelt[i].z;if(r>0.)a=max(a,1.-smoothstep(r*.74,r,length((w-uMelt[i].xy)*vec2(1.,1.08))));}return a;}      /* where hot tea melted it */
float wetAt(vec2 w,float dirt){vec4 b=texture(uNoise,w/210.+.71);return smoothstep(.60,.65,b.a)*smoothstep(.55,.9,dirt)*(1.-pool(w));}
vec3 fin(vec3 c,vec2 fc){vec2 v=fc/uRes-.5;float g=1.-smoothstep(.30,.86,length(v*vec2(1.,.92)))*.72*(1.-uDawn*.7)*(1.-uDay*.8);
 if(uSmoke>0.){vec2 h=(fc-uRes*.5)/uRes.y;float bank=sin(h.x*5.1+uT*.32+1.7*sin(h.y*4.3-uT*.21))*sin(h.y*6.7-uT*.27+1.3*sin(h.x*3.9+uT*.17));
  c=mix(c,mix(vec3(.150,.118,.096),vec3(.40,.35,.30),uDay)+vec3(.62,.52,.44)*(1.-.45*uDay)*dot(c,vec3(.3,.5,.2)),uSmoke*clamp(.30+.50*smoothstep(.10,.62,length(h*vec2(.8,1.)))+.17*bank,0.,.84));}c*=g;c=c/(1.+max(max(c.r,c.g),c.b)*.16);return pow(c,vec3(.93))*uDim;}
`;
const VQUAD=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;

const GROUND=COMMON+`out vec4 o;
const int DIRT[16]=int[16](48,81,56,48,79,66,38,48,56,81,68,100,99,97,48,111);
const int CRACK[8]=int[8](47,92,95,120,45,47,92,44);
void main(){
 vec2 w=uCam+(gl_FragCoord.xy/uRes-.5)*uView*vec2(1.,-1.);
 /* at the karaoke: tiles that light up on the beat, and nothing round it. uRoom: whether you are in there, how fresh the beat is, which beat */
 if(uRoom.x>0.){vec2 l=w-uBus.xy;float sb;vec3 eb=lit(w,sb);sb=mix(1.,sb,.45);vec2 cb=vec2(5.6,8.4),qb=w/cb,ib=floor(qb),fb=qb-ib;vec3 cc=vec3(.010,.008,.016);
  if(abs(l.x)<uBus.z&&abs(l.y)<uBus.w){vec2 T=l/vec2(28.,23.),c=floor(T),g=T-c;vec4 h=rnd(c+vec2(floor(uRoom.z*.5)*3.,7.)),h2=rnd(ib+vec2(9.,55.));float edge=smoothstep(.0,.06,min(min(g.x,1.-g.x),min(g.y,1.-g.y))),on=step(.70,h.x);
   vec3 tint=h.y<.34?vec3(1.,.25,.64):h.y<.67?vec3(.21,.84,1.):vec3(.54,.36,1.),Lb=vec3(.10,.08,.15)+eb*1.15*sb+LAMP*lampAt(w)*.20;
   cc=mix(vec3(.050,.038,.075),vec3(.120,.095,.165),edge)*(.35+Lb*1.5);cc+=vec3(.30,.24,.40)*glyph(mod(c.x+c.y,2.)<.5?46:58,fb,cb.y*uK).r*Lb*(.35+.5*h2.w);cc+=tint*on*edge*(.05+.30*uRoom.y)*(.55+.45*glyph(35,fb,cb.y*uK).r);cc*=smoothstep(0.,7.,uBus.w-abs(l.y)+3.);}
  else cc+=eb*.05;o=vec4(fin(cc,gl_FragCoord.xy),1.);return;}
 /* on the trolleybus: ribbed rubber down the middle, studs along the seats, and the snow everybody brought in */
 if(uBus.z>0.){vec2 l=w-uBus.xy;if(abs(l.x)<uBus.z&&abs(l.y)<uBus.w){
  float sb;vec3 eb=lit(w,sb);sb=mix(1.,sb,.45);vec2 cb=vec2(5.6,8.4),qb=l/cb,ib=floor(qb),fb=qb-ib;vec4 hb=rnd(ib+vec2(9.,55.));float mid1=1.-smoothstep(14.,16.,abs(l.y-6.)),pb=cb.y*uK;
  vec3 Lb=ambient()*.8+eb*1.25*sb+FL*uFlash*.7+LAMP*lampAt(w)*.22;vec3 base=mix(vec3(.150,.158,.205),vec3(.098,.106,.150),mid1);
  vec3 cc=base*(.10+Lb);int kb=mid1>.5?61:(mod(ib.x+ib.y,2.)<.5?46:58);cc+=mix(vec3(.20,.22,.29),vec3(.26,.29,.38),mid1)*glyph(kb,fb,pb).r*Lb*(.55+.6*hb.w);
  float melt=texture(uNoise,l/190.+.2).r;if(melt>.62&&hb.x<.5)cc+=vec3(.50,.60,.74)*glyph(hb.y<.5?39:44,fb,pb).r*Lb*.7;
  cc*=smoothstep(0.,7.,uBus.w-abs(l.y)+3.);o=vec4(fin(cc,gl_FragCoord.xy),1.);return;}}
 vec4 n1=texture(uNoise,w/1500.),n2=texture(uNoise,w/430.+.37),n3=texture(uNoise,w/150.+.13);
 float sh;vec3 ex=lit(w,sh);float lp=lampAt(w);
 vec3 L=ambient()+moon()*sh*(.72+.5*n2.a)+LAMP*lp*(.55+.45*sh)+ex+FL*uFlash*1.5*sh;
 float dirt=dirtAt(w),wet=wetAt(w,dirt),aa=.8/uK;

 /* snow: a smooth surface with long soft drifts, so whoever stands on it is easy to see */
 vec2 dw=vec2(dot(w,vec2(.94,.34)),dot(w,vec2(-.34,.94)))+(n1.rg-.5)*170.;
 float drift=smoothstep(.22,.80,texture(uNoise,dw*vec2(1./1500.,1./300.)+.19).r*.65+n2.a*.35);
 vec3 bed=mix(vec3(.126,.166,.252)*mix(vec3(1.),2.-tone(),.28),vec3(.266,.318,.418)*mix(vec3(1.),tone(),.8),drift);
 bed=mix(bed,mix(vec3(.43,.50,.61),vec3(.62,.655,.70),drift),uDay);
 vec3 lamps=max(ex,vec3(0.))*(1.-uDay);   /* snow only looks blue because the sky is: under a lamp it is white */
 vec3 col=mix(bed*(mix(.06,.26,uPower)+L*.92)+lamps*.92*(vec3(.33,.32,.31)*mix(.72,1.,drift)-bed),mix(vec3(.036,.038,.054),vec3(.135,.140,.160),uDay)*(mix(.2,.6,uPower)+L*.9),dirt);

 /* tufts: strokes combed by the wind, only here and there */
 float tuft=smoothstep(.50,.74,n2.g*.55+n3.r*.45)*${f1(LOOK.tufts)}*(1.-.35*uCalm)+${f1(LOOK.tufts*.07)};
 vec2 gs=vec2(4.7,6.2),gc=w/gs,ic=floor(gc);
 float gust=texture(uNoise,w/620.+vec2(uT*.028,uT*.011)).r;
 float ang=1.30+(texture(uNoise,w/1150.+.53).r-.5)*3.2+(n1.a-.5)*1.0+sin(w.x*.013+w.y*.008+uT*1.7)*.10*uRain+(gust-.5)*1.5*(.4+.6*uRain);
 vec2 away=w-uMan;float near=exp(-dot(away,away)/700.);
 vec2 d0=normalize(vec2(cos(ang),-abs(sin(ang))-.18)+away*.09*near);
 float best=0.;vec4 bh=vec4(0.);float tip=0.;
 if(dirt<.95)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec2 c=ic+vec2(float(i),float(j));vec4 h=rnd(c);
  if(dirt*1.12>h.w+.06||fract(h.x*7.13+h.y*3.71)>tuft)continue;
  float q=(h.x-.5)*1.05;vec2 d=vec2(d0.x*cos(q)-d0.y*sin(q),d0.x*sin(q)+d0.y*cos(q));
  vec2 p=w-(c+.5+(h.yz-.5)*.95)*gs;float l=2.3+h.w*2.7,t=clamp(dot(p,d),-l,l),u=t/l*.5+.5;
  float wd=.56*(1.-.45*u),m=smoothstep(wd+aa,max(0.,wd-aa*.6),length(p-d*t));
  float v=m*(.30+.85*h.y)*(.55+.60*u);
  if(v>best){best=v;bh=h;tip=u;}
 }
 vec3 g=mix(vec3(.300,.370,.480),vec3(.560,.640,.770),bh.y);
 g=mix(g,vec3(.700,.715,.800),smoothstep(.44,.66,n2.g+(bh.z-.5)*.40)*.88);
 g=mix(g,vec3(.290,.440,.690),smoothstep(.56,.74,n1.g*.6+n3.b*.4+(bh.x-.5)*.30)*.75);
 g=mix(g,vec3(dot(g,vec3(.35,.4,.25)))*vec3(1.35,1.36,1.5),min(1.,uFlash*.85+near*.0));
 col=mix(col+g*best*L*${f1(LOOK.ink)}*(1.-.4*uCalm),col*mix(vec3(1.),vec3(.70,.77,.88),min(1.,best*1.25)*(1.-.4*uCalm)),uDay);   /* pale strokes at night, blue ones on bright snow */

 /* dirt: rows of 0 Q 8 B */
 vec2 cs=vec2(5.6,8.4),cc=w/cs,id=floor(cc),f=cc-id;vec4 h=rnd(id+vec2(77.,31.));vec2 mid=(id+.5)*cs;
 float dm=dirtAt(mid),stone=texture(uNoise,mid/210.).g;float px=cs.y*uK;
 float show=step(h.x,dm*smoothstep(.30,.62,stone+(h.y-.5)*.25)*1.05);
 if(show>0.&&wet<.5){float a=glyph(DIRT[int(h.z*15.99)],f,px).r;col+=vec3(.50,.49,.60)*(.30+.62*h.w)*a*L*(1.-best*.7)*${f1(LOOK.road)};}

 /* road paint: a dashed middle line, and crossings at the corners */
 /* ice: it mirrors whoever stands on it, and it has cracks */
 if(wet>.02){
  vec3 sky=mix(vec3(.085,.125,.195),vec3(.27,.38,.52),uDay)*(mix(.12,.8,uPower)+moon()*.9*sh)+FL*uFlash*.42+LAMP*lp*.16+ex*.30;col=mix(col,sky,wet*.86);
  col+=vec3(.50,.72,.88)*wet*(1.-wet)*4.*(mix(.02,.10,uPower)+L*.26);                /* a pale rim, so you see the ice before you step on it */
  vec4 r=rnd(id+vec2(41.,9.));float vein=smoothstep(.035,.0,abs(texture(uNoise,w/120.+.2).b-.5));
  float a=glyph(CRACK[int(r.x*7.99)],f,px).r*max(step(.93,r.y),vein);col+=vec3(.46,.60,.76)*a*wet*(mix(.05,.30,uPower)+L*.55);
 }
 {float m=pool(w);if(m>.01){col=mix(col,col*vec3(.50,.58,.70)+vec3(.012,.026,.045),m*.8);col+=vec3(.34,.50,.62)*m*(1.-m)*2.2*(.05+L*.3);}}      /* water: dark, with a wet rim */
 /* snow crystals that catch the light */
 vec4 fh=rnd(floor(w/8.)+vec2(19.,140.));vec2 ff=w-(floor(w/8.)+.5+(fh.xy-.5)*.6)*8.;
 float fz=smoothstep(.60,.70,n3.r*.5+n1.g*.5)*(1.-dirt);
 if(uCalm<.5&&fh.z<${f1(.26*LOOK.sparkle)}*fz){float b=smoothstep(1.7,.2,length(ff))*(.45+.55*sin(uT*1.6+fh.w*40.));col+=mix(vec3(.60,.72,1.),vec3(1.),fh.w)*max(b,0.)*(L*.7+uFlash*1.4);}
 /* wet shine that lights up under lightning and the lantern */
 vec4 sg=rnd(floor(w/13.)+vec2(63.,4.));vec2 sf=w-(floor(w/13.)+.5+(sg.xy-.5)*.46)*13.;
 if(sg.z<.40*dirt){float k=max(0.,1.-length(sf*vec2(.85,1.15))/(2.4+2.0*sg.w));col+=FL*k*k*(3.-2.*k)*(uFlash*.95*sh+lp*.10+.03*sh)*uRain;}
 /* snowflakes landing: a symbol appears for a moment */
 vec4 q=rnd(id+vec2(131.,17.));float s=uT*(.5+q.y*.4)+q.z*9.,sf2=fract(s);vec4 z=rnd(id+vec2(floor(s)*17.,floor(s)*5.));
 if(uCalm<.5&&z.x<${f1(.03*LOOK.sparkle)}*uRain&&sf2<.42){int k=sf2<.09?46:sf2<.26?42:sf2<.35?43:46;col+=vec3(.80,.86,.98)*glyph(k,f,px).r*(1.-sf2*1.7)*(mix(.05,.22,uPower)+L*.75);}
 o=vec4(fin(col,gl_FragCoord.xy),1.);
}`;

/* one figure = one rectangle of the baked picture, redrawn as characters */
const VSPR=COMMON+`
layout(location=0) in vec4 aPos;    /* feet x,y, lift, scale */
layout(location=1) in vec4 aRect;   /* picture x,y,w,h in texels */
layout(location=2) in vec4 aFoot;   /* foot x,y in units, flip, kind */
layout(location=3) in vec4 aLook;   /* hit flash, alpha, seed, edge */
layout(location=4) in vec4 aTint;
layout(location=5) in vec4 aFall;   /* how far it has tipped over, width, height, how far it has crumbled */
uniform int uMode;                  /* 0 figure, 1 shadow, 2 reflection */
out vec2 vLoc,vWorld;flat out vec4 vRect,vMisc,vLook,vTint,vFoot;flat out vec3 vFall;
void main(){
 vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));vec2 size=aRect.zw/float(${Models.TPU});vec2 l=c*size;
 float sc=aPos.w;vec2 p=l-aFoot.xy;if(aFoot.z>.5)p.x=-p.x;vec2 w;float ts=sin(aFall.x),tc=cos(aFall.x);p*=aFall.yz;p=vec2(p.x*tc-p.y*ts,p.x*ts+p.y*tc);vFall=vec3(ts,tc,aFall.w);
 if(uMode==1){vec2 dir=mix(mix(vec2(.90,.36),vec2(1.15,.10),uDawn),mix(vec2(1.02,-.42),vec2(1.85,-.36),uDawn),uDay);vec2 side=mix(vec2(.62,-.30),vec2(.60,.32),uDay);if(aFoot.w>2.5){side=vec2(1.,0.);dir*=vec2(.42,.55);}w=aPos.xy+(side*p.x+dir*(-p.y)*.95)*sc+dir*aPos.z;}
 else if(uMode==2)w=aPos.xy+vec2(p.x,-p.y*.80)*sc+vec2(0.,aPos.z);
 else w=aPos.xy+p*sc-vec2(0.,aPos.z);
 if(aFoot.w>.5&&aFoot.w<1.5&&uMode!=1){float hgt=max(0.,-p.y)/170.;w.x+=sin(uT*1.1+aLook.z*9.)*hgt*hgt*5.*(.35+uRain);}
 vLoc=l;vWorld=w;vRect=aRect;vMisc=vec4(aPos.w,aFoot.z,aFoot.w,size.y);vLook=aLook;vTint=aTint;vFoot=vec4(aPos.xy,aFoot.xy);
 vec2 q=(w-uCam)/uView*2.;gl_Position=vec4(q.x,-q.y,0.,1.);
}`;
const SPR=COMMON+`
in vec2 vLoc,vWorld;flat in vec4 vRect,vMisc,vLook,vTint,vFoot;flat in vec3 vFall;uniform int uMode;out vec4 o;
const int RAMP[18]=int[18](46,58,59,126,43,61,42,120,99,111,97,79,81,48,56,38,35,64);
const int BARK[10]=int[10](58,109,124,120,79,98,107,56,38,64);
const int CURL[12]=int[12](123,125,115,83,51,36,123,125,122,40,41,53);
const int MIST[8]=int[8](46,58,126,39,45,59,126,46);
vec4 pic(vec2 l){vec2 t=vRect.xy+clamp(l*float(${Models.TPU}),vec2(.5),vRect.zw-.5);return texture(uPicA,t/vec2(${Models.SIZE}.,${Models.TALL}.));}
vec4 nor(vec2 l){vec2 t=vRect.xy+clamp(l*float(${Models.TPU}),vec2(.5),vRect.zw-.5);return texture(uPicN,t/vec2(${Models.SIZE}.,${Models.TALL}.));}
void main(){
 vec2 l=vLoc;float sc=vMisc.x,kind=vMisc.z;
 if(uMode==1){vec4 a=pic(l);if(a.a<.4)discard;float h=clamp((vFoot.w-l.y)/vMisc.w,0.,1.);o=vec4(0.,0.,0.,vLook.y*(.92-.42*h)*(1.-vFall.z));return;}
 if(uMode==2)l.x+=sin(l.y*.55+uT*3.)*1.1;
 if(kind>1.5&&kind<2.5)l.x+=sin(l.y*.22+uT*4.+vLook.z*7.)*1.4;
 bool leaf=kind>.5&&kind<1.5,mist=kind>1.5&&kind<2.5,big=kind>2.5;
 vec4 A=pic(l);
 vec2 cs=(leaf?vec2(4.1,5.7):big?vec2(3.1,4.5):vec2(2.75,3.95))/sc,cc=l/cs;if(leaf)cc.x+=.5*mod(floor(cc.y),2.);
 vec2 id=floor(cc),f=cc-id;vec2 mid=(id+.5)*cs;if(leaf)mid.x-=.5*mod(id.y,2.)*cs.x;
 vec4 M=pic(mid);
 if(leaf&&M.g>M.r*1.12){if(M.a<.3&&A.a<.5)discard;}else if(A.a<.5)discard;
 vec4 h=rnd(id+vec2(vLook.z*200.,vLook.z*77.));
 if((leaf||big)&&vFoot.y>uMan.y+4.&&uDim>.99){float d=length((vWorld-uMan+vec2(0.,18.))*vec2(1.,.8));if(h.w>smoothstep(46.,104.,d)*.92+.10)discard;}   /* see through trees */

 /* light the surface */
 vec4 nn=nor(l),nm=nor(mid);vec3 n=normalize(nn.xyz*2.-1.),nc=normalize(nm.xyz*2.-1.);if(vMisc.y>.5){n.x=-n.x;nc.x=-nc.x;}
 if(vFall.x!=0.){n.xy=vec2(n.x*vFall.y+n.y*vFall.x,n.y*vFall.y-n.x*vFall.x);nc.xy=vec2(nc.x*vFall.y+nc.y*vFall.x,nc.y*vFall.y-nc.x*vFall.x);}
 float up=max(0.,vFoot.w-l.y)*sc;float sh;vec3 ex=lit(big?vec2(vWorld.x,vFoot.y+9.):vFoot.xy+vec2(0.,1.),sh);if(big){sh=mix(sh,1.,.75);ex*=mix(1.,.35,clamp(up/90.,0.,1.));}if(leaf)sh=mix(sh,1.,clamp(up/70.,.25,1.));
 vec3 ML=normalize(mix(mix(vec3(-.62,.55,.42),vec3(-.85,.35,.40),uDawn),mix(vec3(-.52,.55,.65),vec3(-.80,.24,.55),uDawn),uDay));
 vec3 P=vec3(vFoot.x+(l.x-vFoot.z)*(vMisc.y>.5?-sc:sc),up,vFoot.y),D=vec3(uLamp.x+9.,26.,uLamp.y+7.)-P;float ld=lampAt(P.xz);vec3 DL=normalize(D);
 #define SHADE(N) (ambient()*(1.9+.5*N.y)+moon()*(1.45*max(dot(N,ML),0.)+(leaf?.0:.9)*pow(1.-clamp(N.y*.61+N.z*.79,0.,1.),2.5))*mix(.55,1.,sh)+LAMP*1.5*ld*(.28+.9*max(dot(N,DL),0.))+ex*(.65+.3*N.z)+FL*uFlash*(.45+1.5*max(dot(N,ML),0.)))
 vec3 S=SHADE(n)*(1.-.22*uDay),C=SHADE(nc)*(1.-.22*uDay);float em=nn.a*(1.-uDay*(big?.95:.6))*(big?uPower:1.),sign=big?uDay*(1.-smoothstep(.42,.66,length(nn.xyz*2.-1.))):0.;   /* sign: letters and boards, see Clay.box in models.js */
 vec3 alb=A.rgb/max(A.a,.01);if(big)alb=mix(alb,vec3(.13,.18,.26),nn.a*uDay*.85*(1.-sign));   /* by day a lit window is dark glass */
 float lum=dot(M.rgb/max(M.a,.01)*C,vec3(.34,.45,.21))+nm.a*.7*(1.-uDay*.8);
 float ao=mix(.62,1.,smoothstep(0.,14.,up));float px=cs.y*sc*uK;vec3 col;float al=vLook.y;
 if(leaf&&M.g>M.r*1.12){
  float lit1=dot(C,vec3(.33));vec2 q=f-.5;float a=(h.x-.5)*1.1;q=vec2(q.x*cos(a)*1.0-q.y*sin(a)*1.35,q.x*sin(a)*.72+q.y*cos(a))*.80+.5;
  float g=glyph(CURL[int(h.y*11.99)],q,px*1.25).r;vec2 cb=cc+vec2(.5,.47);vec2 ib=floor(cb);vec4 hb=rnd(ib+vec2(vLook.z*90.,51.));g=max(g,glyph(CURL[int(hb.y*11.99)],(cb-ib-.5)*.86+.5,px*1.2).r*(.35+.6*hb.z));
  vec3 tone=mix(vec3(.12,.27,.26),vec3(.24,.52,.42),h.z*.6+.4*clamp(lit1,0.,1.));tone=mix(tone,vec3(.55,.60,.66),step(.90,h.w)*.8);
  tone=mix(tone,vec3(dot(tone,vec3(.35)))*vec3(1.3,1.32,1.45),min(1.,uFlash*.8));
  col=vec3(.016,.030,.040)*(.5+C)+tone*(C*C*.60+C*.42)*g*(.8+.75*h.z);
 }else{
  float lv=clamp(lum*1.25+(h.x-.5)*.16,0.,.999);int code=leaf?BARK[int(lv*9.99)]:mist?MIST[int(fract(h.x+floor(uT*3.+h.y*4.)*.13)*7.99)]:RAMP[int(lv*17.99)];
  float g=glyph(code,f,px).r;vec3 base=alb*S*ao;
  float body=mist?.62:leaf?.16:mix(.50,mix(.62,.98,smoothstep(.25,.6,nn.a)),sign);col=base*(body+g*(leaf?1.25:mix(1.05,.18,sign)))+alb*em*(.95+.5*g);
  if(leaf)col+=vec3(.02,.02,.04);
  if(mist)al*=mix(.30,.88,smoothstep(0.,16.,up));
  if(vFall.z>0.){float k=clamp(vFall.z*2.3-h.z*1.3,0.,1.);col+=alb*g*k*.55;al*=mix(1.,g,min(1.,k*2.))*(1.-max(0.,k*2.-1.));}   /* first the body goes, then the letters it was made of */
 }
 /* rain lands on everything */
 vec4 q2=rnd(id+vec2(31.+vLook.z*50.,117.));float s2=uT*(1.3+q2.y)+q2.z*9.;vec4 z2=rnd(id+vec2(floor(s2)*11.,floor(s2)*3.));
 if(z2.x<.018*uRain&&fract(s2)<.3)col+=vec3(.75,.82,.95)*glyph(fract(s2)<.12?46:111,f,px).r*(.25+C*.6);
 col=mix(col,vec3(1.15,1.1,1.05),vLook.x*.78);col=mix(col,vTint.rgb*(.4+lum),vTint.a);
 /* a thin edge, so that people and pickups stand out from the street without their colour too: dark by day, at night a soft rim in its own colour, brighter where the light falls. Below 0: by day only */
 if(uMode==0&&vLook.w!=0.){float r=mix(1.4,${f1(LOOK.edge)},uDay)/sc,m=min(min(pic(l+vec2(r,0.)).a,pic(l-vec2(r,0.)).a),min(pic(l+vec2(0.,r)).a,pic(l-vec2(0.,r)).a));
  m=max(m,min(1.,vFall.z*4.));if(m<.5){col=mix(col,vec3(.020,.026,.050),abs(vLook.w)*uDay*.85);float lit=smoothstep(-.45,.75,dot(n.xy,vec2(-.75,.66))),k=max(0.,vLook.w)*(1.-uDay)*mix(min(1.,.20+1.5*dot(ex+LAMP*ld,vec3(.34))),1.,uPower);col=mix(col,(alb*vec3(.55,.60,.70)+vec3(.32,.38,.51))*(.75+.5*nn.y),k*mix(.40,.74,lit));}}
 if(uMode==2){float dirt=dirtAt(vWorld),wet=uBus.z>0.&&abs(vWorld.x-uBus.x)<uBus.z&&abs(vWorld.y-uBus.y)<uBus.w?.30+.12*uRoom.x:uRoom.x>0.?0.:wetAt(vWorld,dirt);al*=wet*.52;if(al<.02)discard;col*=vec3(.75,.85,1.05);}
 col=fin(col,gl_FragCoord.xy);o=vec4(col*al,al);
}`;

const VGLY=COMMON+`
layout(location=0) in vec4 aPos;  /* x,y,size,rotation */
layout(location=1) in vec4 aCol;  /* rgb, alpha */
layout(location=2) in vec4 aKind; /* code, glow(additive), outline, stretch */
out vec2 vF;flat out vec4 vC,vK;flat out float vPx;
void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));vF=c;vC=aCol;vK=aKind;vPx=aPos.z*uK*1.0;
 vec2 p=(c-.5)*vec2(aKind.x<1.?1.:.66*aKind.w,1.)*aPos.z;float s=sin(aPos.w),k=cos(aPos.w);p=vec2(p.x*k-p.y*s,p.x*s+p.y*k);
 vec2 q=(aPos.xy+p-uCam)/uView*2.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
const GLY=COMMON+`in vec2 vF;flat in vec4 vC,vK;flat in float vPx;out vec4 o;
void main(){if(vK.x<1.){float d=length(vF-.5)*2.,a=max(0.,1.-d);a*=a*vC.a;o=vec4(vC.rgb*a,a*.8*uDay);return;}
 vec2 g=glyph(int(vK.x+.5),vF,vPx);float z=vK.z<0.?0.:max(vK.z,uDay*.8),al=max(g.r,g.g*z)*vC.a;if(al<.01)discard;   /* on bright snow every character gets a dark edge */
 vec3 c=mix(vec3(.02,.02,.05),vC.rgb,z>0.?g.r:1.);o=vec4(c*al*uDim,al*(1.-vK.y*(1.-uDay)));}`;

const VLIT=COMMON+`layout(location=0) in vec4 aPos;layout(location=1) in vec4 aCol;out vec2 vF;flat out vec4 vC;
void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;vF=c;vC=aCol;vec2 q=(aPos.xy+c*vec2(aPos.z,aPos.w)-uCam)/uView*2.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
const LIT=`#version 300 es
precision highp float;in vec2 vF;flat in vec4 vC;out vec4 o;void main(){float a=max(0.,1.-dot(vF,vF));o=vC*a*a;}`;

const VRAIN=COMMON+`out float vA;
void main(){int n=gl_VertexID/6,k=gl_VertexID%6;vec4 h=rnd(vec2(float(n%256),float(n/256)));vec4 h2=rnd(vec2(float(n%256),40.+float(n/256)));
 float layer=.6+h.w*.8,sp=(44.+h.z*54.)*layer;vec2 span=uView+vec2(120.,120.);vec2 dir=vec2(-.75-.45*h2.x,1.);
 vec2 p=h.xy*span+dir*uT*sp+vec2(sin(uT*(.7+h2.y)+h.z*30.)*8.,0.)-uCam*layer;p=mod(p,span)-span*.5;
 vec2 c=k==0?vec2(-1.,-1.):k==1||k==3?vec2(1.,-1.):k==2||k==5?vec2(-1.,1.):vec2(1.,1.);
 vec2 q=p+c*(.45+.80*h2.y)*layer;vA=(.28+.55*h2.z)*uRain*(1.-uSmoke*.4)*(1.+uFlash*.8);
 gl_Position=vec4(q/uView*2.*vec2(1.,-1.),0.,1.);}`;
const RAIN=`#version 300 es
precision highp float;in float vA;out vec4 o;void main(){o=vec4(vec3(.70,.78,.92)*vA,vA*.3);}`;

/* ---------- set-up ---------- */
const refused=(what,log)=>Error(what+': '+(String(log||'').trim()||'no reason, '+(gl.isContextLost()?'the graphics card went away':'error '+gl.getError())));
const compile=(name,v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw refused(name+(t===gl.VERTEX_SHADER?' corners':' colours'),gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw refused(name+' together',gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
const PR={ground:compile('ground',VQUAD,GROUND),spr:compile('figures',VSPR,SPR),gly:compile('letters',VGLY,GLY),lit:compile('light',VLIT,LIT),rain:compile('snow',VRAIN,RAIN)};
const tex=(unit,w,h,data,o={})=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
 const f=o.near?gl.NEAREST:gl.LINEAR,r=o.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);return t};
/* units: 0 characters, 1 light map, 2 smooth noise, 3 random, 4 colour pictures, 5 surface pictures */
const pictures=[tex(4,Models.SIZE,Models.TALL,Models.A),tex(5,Models.SIZE,Models.TALL,Models.N)];
{const r=new Uint8Array(256*256*4);let s=12345;for(let i=0;i<r.length;i++){s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;let z=Math.imul(s^s>>>13,3266489917);r[i]=(z^z>>>16)&255}tex(3,256,256,r,{near:1,repeat:1})}
/* the soft noise behind the ground; the rules read it too, so the ice you see is the ice you slip on */
const NOISE=(()=>{const n=256,d=new Uint8Array(n*n*4),h=Models.hash;
 for(let c=0;c<4;c++){const v=new Float32Array(n*n);let lo=9,hi=-9;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,w=1;for(let o=2;o<=5;o++){const p=1<<o,X=x/n*p,Y=y/n*p,i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j,u=f*f*(3-2*f),t=g*g*(3-2*g),q=(a,b)=>h(a%p,b%p,o*7+c*31);
    a+=w*((q(i,j)*(1-u)+q(i+1,j)*u)*(1-t)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*t);w*=.52}v[y*n+x]=a;lo=Math.min(lo,a);hi=Math.max(hi,a)}
  for(let i=0;i<n*n;i++)d[i*4+c]=(v[i]-lo)/(hi-lo)*255}
 return d})();
/* how icy the ground is at a point, 0 to 1. Same sums as roadAt, dirtAt and wetAt above. */
const ice=(()=>{
 const at=(u,v,c)=>{u=u*256-.5;v=v*256-.5;const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,p=(a,b)=>NOISE[(((b&255)<<8|a&255)<<2)+c];
  return((p(i,j)*(1-f)+p(i+1,j)*f)*(1-g)+(p(i,j+1)*(1-f)+p(i+1,j+1)*f)*g)/255};
 const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 return(x,y)=>{const wet=sm(.60,.65,at(x/210+.71,y/210+.71,3));if(!wet)return 0;
  const e=(at(x/430+.37,y/430+.37,0)-.5)*14;let d=1-sm(-3.5,3.5,UB.road(x,y)+e);
  if(d<1)d=Math.max(d,sm(.68,.80,at(x/1500,y/1500,0)*.5+at(x/430+.37,y/430+.37,1)*.5)*.85);
  return wet*sm(.55,.9,d)}})();
tex(2,256,256,NOISE,{repeat:1});
{const s=UB.street,d=new Uint8Array(s.w*s.h*4);for(let i=0;i<s.data.length;i++)d[i*4]=s.data[i];tex(6,s.w,s.h,d)}
const glyphs=tex(0,1,1,new Uint8Array(4));
function letters(){                                          // red = the character, green = the character with an outline
 const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,512);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 const cw=64,ch=512/6;g.font=`700 ${ch*.80}px ${FONT}`;
 for(let i=1;i<95;i++){const s=String.fromCharCode(32+i),x=(i%16+.5)*cw,y=(Math.floor(i/16)+.5)*ch+2;g.strokeStyle='#0f0';g.lineWidth=13;g.save();g.beginPath();g.rect(x-cw/2+1,y-ch/2,cw-2,ch-2);g.clip();g.strokeText(s,x,y);g.fillStyle='#ff0';g.fillText(s,x,y);g.restore()}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,glyphs);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
}
let lightTex=tex(1,4,4,null);const fbo=gl.createFramebuffer();let lw=4,lh=4;
const empty=gl.createVertexArray();
class Batch{constructor(vecs,max){this.f=vecs*4;this.d=new Float32Array(this.f*max);this.max=max;this.n=0;this.b=gl.createBuffer();this.v=gl.createVertexArray();gl.bindVertexArray(this.v);gl.bindBuffer(gl.ARRAY_BUFFER,this.b);gl.bufferData(gl.ARRAY_BUFFER,this.d.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<vecs;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,this.f*4,i*16);gl.vertexAttribDivisor(i,1)}}
 up(){gl.bindBuffer(gl.ARRAY_BUFFER,this.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.d.subarray(0,this.n*this.f))}
 draw(){if(this.n){gl.bindVertexArray(this.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.n)}}}
const spr=new Batch(6,1800),low=new Batch(3,1400),gly=new Batch(3,9000),lit=new Batch(2,1400);

let K=1,vw=940,vh=600,K0=1,w0=940,h0=600;
const zoom=f=>{K=K0*f;vw=w0/f;vh=h0/f};                 // f above 1 moves the camera closer
function resize(w,h,dpr,scale){
 cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);K=K0=scale*dpr;vw=w0=w/scale;vh=h0=h/scale;
 lw=Math.max(8,Math.round(cv.width/4));lh=Math.max(8,Math.round(cv.height/4));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lightTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,lw,lh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,lightTex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}

/* ---------- what the game calls each frame ---------- */
const queue=[],UPRIGHT=[0,1,1,0];
/* yaw: direction the figure faces, 0 = right, PI/2 = towards the viewer. crown: it wears the crown (Models.brow), which leans and breathes with it */
function figure(name,x,y,o={}){
 const m=Models.sheet[name];let yaw=o.yaw||0,flip=false;
 if(Math.cos(yaw)<-1e-6){flip=true;yaw=Math.PI-yaw}
 yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));let b=0,bd=9;m.yaws.forEach((v,i)=>{const d=Math.abs(v-yaw);if(d<bd){bd=d;b=i}});
 const step=((Math.floor((o.t||0)*m.n)%m.n)+m.n)%m.n,f=m.frames[b][step];
 queue.push({f,x,y,flip,k:o.kind||0,s:o.scale||1,z:o.z||0,hit:o.hit||0,a:o.alpha??1,seed:o.seed||0,tint:o.tint,edge:o.edge||0,fall:o.fall||UPRIGHT,sort:y+(o.sort||0),flat:o.noShadow});
 const top=o.crown&&Models.brow(name,b,step);if(!top)return;
 const s=o.scale||1,g=o.fall||UPRIGHT,X=(flip?-1:1)*top[0]*s*g[1],Z=top[1]*s*g[2],c=Math.cos(g[0]),n=Math.sin(g[0]),me=queue[queue.length-1],behind=/dog/.test(name)&&yaw<-.3;      // the box on the dog's back is in front of its head then
 queue.push({...me,f:Models.sheet.crown.frames[0][0],flip:false,x:x+X*c+Z*n,z:me.z+Z*c-X*n,s:s*top[2],sort:me.sort+(behind?-.01:.01),flat:1});
}
let shine=1;
const char=(c,x,y,size,rot,col,a=1,o=0)=>{if(gly.n>=gly.max)return;if(shine<1&&o&1)a*=.6;const d=gly.d,i=gly.n++*12;d[i]=x;d[i+1]=y;d[i+2]=size;d[i+3]=rot;d[i+4]=col[0];d[i+5]=col[1];d[i+6]=col[2];d[i+7]=a;d[i+8]=c;d[i+9]=o&1?1:0;d[i+10]=o&2?.85:o&4?-1:0;d[i+11]=1};
const mark=(c,x,y,size,rot,col,a=1,glow=0,wide=1)=>{if(low.n>=low.max)return;const d=low.d,i=low.n++*12;d[i]=x;d[i+1]=y;d[i+2]=size;d[i+3]=rot;d[i+4]=col[0];d[i+5]=col[1];d[i+6]=col[2];d[i+7]=a;d[i+8]=c;d[i+9]=glow;d[i+10]=-1;d[i+11]=wide};   // lies on the ground, under everybody
const text=(s,x,y,size,col,a=1)=>{for(let i=0;i<s.length;i++)if(s[i]!==' ')char(s.charCodeAt(i),x+(i-(s.length-1)/2)*size*.56,y,size,0,col,a,2)};
const soft=k=>{shine=k};                         // soft: how bright the glows and lights are that are drawn from here on, until the next picture
const halo=(x,y,r,col,a=1)=>char(0,x,y,r*2,0,col,a*shine);  // soft glow drawn over everything
const light=(x,y,r,col,a=1,shade=0)=>{if(lit.n>=lit.max)return;a*=shine;const d=lit.d,i=lit.n++*8;d[i]=x;d[i+1]=y;d[i+2]=r;d[i+3]=r*.8;d[i+4]=col[0]*a;d[i+5]=col[1]*a;d[i+6]=col[2]*a;d[i+7]=shade};
const begin=()=>{shine=1;queue.length=0;gly.n=low.n=0;lit.n=0};
const WHITE=[1,1,1],NOBUS=[0,0,0,0],pools=new Float32Array(24);
function use(pr,e){gl.useProgram(pr.p);const u=pr.u;gl.uniform2f(u.uRes,cv.width,cv.height);gl.uniform2f(u.uView,vw,vh);gl.uniform2f(u.uCam,e.x,e.y);gl.uniform1f(u.uT,e.t);gl.uniform1f(u.uFlash,e.flash);gl.uniform1f(u.uDawn,e.dawn);gl.uniform1f(u.uK,K);gl.uniform1f(u.uRain,e.rain);gl.uniform1f(u.uDim,e.dim??1);gl.uniform1f(u.uSmoke,e.smoke||0);gl.uniform1f(u.uDay,e.day||0);gl.uniform1f(u.uPower,e.power??1);gl.uniform1f(u.uCalm,e.calm||0);
 gl.uniform3f(u.uLamp,e.lx,e.ly,e.lr);gl.uniform1f(u.uGlow,e.glow);{const n=e.tone||WHITE;gl.uniform3f(u.uTone,n[0],n[1],n[2])}gl.uniform2f(u.uMan,e.lx,e.ly);if(u.uBus){const b=e.bus||NOBUS;gl.uniform4f(u.uBus,b[0],b[1],b[2],b[3])}if(u.uRoom){const b=e.room||NOBUS;gl.uniform3f(u.uRoom,b[0],b[1],b[2])}if(u['uMelt[0]']){pools.fill(0);(e.melt||[]).slice(-8).forEach((m,i)=>{pools[i*3]=m.x;pools[i*3+1]=m.y;pools[i*3+2]=m.r*Math.min(1,m.l*.7)});gl.uniform3fv(u['uMelt[0]'],pools)}['uGlyph','uMap','uNoise','uRand','uPicA','uPicN','uStreet'].forEach((n,i)=>{if(u[n])gl.uniform1i(u[n],i)})}
function end(e){
 queue.sort((a,b)=>a.sort-b.sort);spr.n=Math.min(queue.length,spr.max);const d=spr.d;
 for(let i=0;i<spr.n;i++){const q=queue[i],f=q.f,j=i*24,t=q.tint,g=q.fall;
  d[j]=q.x;d[j+1]=q.y;d[j+2]=q.z;d[j+3]=q.s;d[j+4]=f.x;d[j+5]=f.y;d[j+6]=Math.floor(f.w*Models.TPU);d[j+7]=Math.floor(f.h*Models.TPU);d[j+8]=f.ax;d[j+9]=f.ay;d[j+10]=q.flip?1:0;d[j+11]=q.k;
  d[j+12]=q.hit;d[j+13]=q.a;d[j+14]=q.seed;d[j+15]=q.edge;d[j+16]=t?t[0]:0;d[j+17]=t?t[1]:0;d[j+18]=t?t[2]:0;d[j+19]=t?t[3]:0;d[j+20]=g[0];d[j+21]=g[1];d[j+22]=g[2];d[j+23]=g[3]}
 spr.up();low.up();gly.up();lit.up();
 gl.enable(gl.BLEND);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);                              // light map
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,lw,lh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendFunc(gl.ONE,gl.ONE);
 use(PR.spr,e);gl.uniform1i(PR.spr.u.uMode,1);spr.draw();use(PR.lit,e);lit.draw();
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lightTex);
 gl.disable(gl.BLEND);use(PR.ground,e);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 if(low.n){use(PR.gly,e);low.draw()}
 use(PR.spr,e);gl.uniform1i(PR.spr.u.uMode,2);spr.draw();gl.uniform1i(PR.spr.u.uMode,0);spr.draw();
 if(e.rain>.02){use(PR.rain,e);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,6*Math.round(LOOK.flakes*e.rain))}
 use(PR.gly,e);gly.draw();
}
/* some pictures on the sheet were made again (Models.restick): send only those. list: [x, y, w, h] each */
function repaint(list){
 [Models.A,Models.N].forEach((d,i)=>{gl.activeTexture(gl.TEXTURE4+i);gl.bindTexture(gl.TEXTURE_2D,pictures[i]);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,Models.SIZE);
  for(const[x,y,w,h]of list){gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,x);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d)}});
 for(const k of[gl.UNPACK_ROW_LENGTH,gl.UNPACK_SKIP_PIXELS,gl.UNPACK_SKIP_ROWS])gl.pixelStorei(k,0);
}
letters();
return{repaint,ice,resize,zoom,begin,end,figure,char,mark,text,halo,light,soft,letters,FONT,cv,gl,get vw(){return vw},get vh(){return vh},get K(){return K}};
});
