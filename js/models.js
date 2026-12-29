/* ------------------------------------------------------------------
   MODELS. Every figure is a small 3D sculpture made of ellipsoids and
   boxes. At start-up each pose is turned into a picture of colour and
   surface direction; render.js then draws it with characters, lit live.

   Axes: x = the way the figure faces, y = up, z = towards the viewer.
   ------------------------------------------------------------------ */
const Models=(()=>{
'use strict';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const TPU=1.65;                         // picture detail: texels per world unit
const PITCH=.66,SP=sin(PITCH),CP=cos(PITCH);   // camera looks down at about 38 degrees
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const hash=(x,y=0,s=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
const mul=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[c+3]+a[r*3+2]*b[c+6]);return o};
const RX=a=>[1,0,0,0,cos(a),-sin(a),0,sin(a),cos(a)],RY=a=>[cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)],RZ=a=>[cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1];
const ID=[1,0,0,0,1,0,0,0,1],app=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];

class Clay{
 constructor(){this.p=[]}
 /* ellipsoid: centre, radii, colour, {rz: tilt forward/back, rx: tilt sideways, ry: turn, em: glow} */
 e(x,y,z,rx,ry,rz,c,o={}){this.p.push({box:0,c:[x,y,z],r:[rx,ry,rz],m:rot(o),k:c,em:o.em||0});return this}
 /* paint: a sign. Its surface direction is kept short on the sheet, which tells render.js to leave its colours alone by day */
 box(x,y,z,hx,hy,hz,c,o={}){this.p.push({box:1,c:[x,y,z],r:[hx,hy,hz],m:rot(o),k:c,em:o.em||0,paint:o.paint});return this}
 /* limb from a to b */
 cap(a,b,ra,rb,c,o={}){const d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.ceil(d/(Math.min(ra,rb)*.7)));
  for(let i=0;i<=n;i++){const t=i/n,r=ra+(rb-ra)*t;this.e(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r,r,r,c,o)}return this}
}
const rot=o=>o.rz||o.rx||o.ry?mul(RY(o.ry||0),mul(RZ(o.rz||0),RX(o.rx||0))):ID;

/* ---------- the picture atlas ---------- */
const SIZE=3072,TALL=3712,A=new Uint8Array(SIZE*TALL*4),N=new Uint8Array(SIZE*TALL*4);
/* where the next picture goes: the highest free place on the sheet it fits in. sky: how far down each 4-pixel column is taken */
const sky=new Uint16Array(SIZE>>2);
function place(w,h){
 const n=Math.ceil((w+3)/4);let b=1e9,at=0;for(let x=0;x+n<=sky.length;x++){let m=0;for(let i=0;i<n&&m<b;i++)if(sky[x+i]>m)m=sky[x+i];if(m<b){b=m;at=x}}
 if(b+h+3>TALL)throw Error('atlas full');sky.fill(b+h+3,at,at+n);return[at*4+2,b+2];
}
/* into: a place on the sheet it already has, to draw it there again. What is marked ghost only keeps room: it is not drawn */
function bake(clay,yaw,scale=1,into=null){
 const Y=mul(RY(yaw),[scale,0,0,0,scale,0,0,0,scale]),ry=RY(yaw);
 const P=clay.p.map(p=>{const c=app(Y,p.c),m=mul(ry,p.m),r=p.r.map(v=>v*scale);
  const R=p.box?Math.hypot(...r):Math.max(...r);return{...p,c,m,r,R,sx:c[0],sy:c[1]*CP-c[2]*SP}});
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 for(const p of P){const q=i=>p.box?Math.abs(p.m[i])*p.r[0]+Math.abs(p.m[i+1])*p.r[1]+Math.abs(p.m[i+2])*p.r[2]:p.R,X=q(0),Y=p.box?q(3)*CP+q(6)*SP:p.R;p.X=p.box?X:Math.hypot(p.m[0]*p.r[0],p.m[1]*p.r[1],p.m[2]*p.r[2])+.01;p.Y=p.box?Y:Math.hypot(...[0,1,2].map(i=>(p.m[3+i]*CP-p.m[6+i]*SP)*p.r[i]))+.01;x0=Math.min(x0,p.sx-X);x1=Math.max(x1,p.sx+X);y0=Math.min(y0,p.sy-Y);y1=Math.max(y1,p.sy+Y)}
 x0-=1;y0-=1;x1+=1;y1+=1;
 const w=Math.ceil((x1-x0)*TPU),h=Math.ceil((y1-y0)*TPU);
 const depth=new Float32Array(w*h).fill(1e9),[X0,Y0]=into||place(w,h);
 if(into)for(let y=0;y<h;y++){const j=((Y0+y)*SIZE+X0)*4;A.fill(0,j,j+w*4);N.fill(0,j,j+w*4)}
 for(const p of P){
  if(p.ghost)continue;
  const m=p.m,r=p.r,loc=v=>[(m[0]*v[0]+m[3]*v[1]+m[6]*v[2])/r[0],(m[1]*v[0]+m[4]*v[1]+m[7]*v[2])/r[1],(m[2]*v[0]+m[5]*v[1]+m[8]*v[2])/r[2]];
  const o=[0,0,0],d=loc([0,-SP,-CP]),dd=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];
  const tx0=Math.max(0,Math.floor((p.sx-p.X-x0)*TPU)),tx1=Math.min(w-1,Math.ceil((p.sx+p.X-x0)*TPU)),ty0=Math.max(0,Math.floor((y1-p.sy-p.Y)*TPU)),ty1=Math.min(h-1,Math.ceil((y1-p.sy+p.Y)*TPU));
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){
   const u=x0+(tx+.5)/TPU,v=y1-(ty+.5)/TPU;               // point on the picture plane
   const vx=u-p.c[0],vy=v*CP+400*SP-p.c[1],vz=-v*SP+400*CP-p.c[2];o[0]=(m[0]*vx+m[3]*vy+m[6]*vz)/r[0];o[1]=(m[1]*vx+m[4]*vy+m[7]*vz)/r[1];o[2]=(m[2]*vx+m[5]*vy+m[8]*vz)/r[2];
   let t,n;
   if(p.box){
    let a=-1e9,b=1e9,ax2=0,ok=true;
    for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-9){if(Math.abs(o[i])>1){ok=false;break}continue}
     let q=(-1-o[i])/d[i],s=(1-o[i])/d[i];if(q>s){const e=q;q=s;s=e}if(q>a){a=q;ax2=i}if(s<b)b=s}
    if(!ok||a>b)continue;t=a;const s=d[ax2]>0?-1:1;n=[m[ax2]*s,m[3+ax2]*s,m[6+ax2]*s];
   }else{
    const b=o[0]*d[0]+o[1]*d[1]+o[2]*d[2],c=o[0]*o[0]+o[1]*o[1]+o[2]*o[2]-1,q=b*b-dd*c;if(q<0)continue;
    t=(-b-Math.sqrt(q))/dd;const l=[(o[0]+d[0]*t)/r[0],(o[1]+d[1]*t)/r[1],(o[2]+d[2]*t)/r[2]];n=app(m,l);const z=Math.hypot(...n)||1;n=n.map(v=>v/z);
   }
   const i=ty*w+tx;if(t>=depth[i])continue;depth[i]=t;
   const j=((Y0+ty)*SIZE+X0+tx)*4,g=.84+.32*hash(tx,ty,7);
   for(let k=0;k<3;k++){A[j+k]=Math.min(255,p.k[k]*255*(p.em?1:g));N[j+k]=n[k]*(p.paint?40:127)+128}
   A[j+3]=255;N[j+3]=p.em*255;
  }
 }
 return{x:X0,y:Y0,w:w/TPU,h:h/TPU,ax:-x0,ay:y1};           // sizes in world units; (ax, ay) = where the feet are
}

/* ---------- people ---------- */
const K={bone:hex('#e9e2d2'),skin:hex('#d9b596'),dark:hex('#2b2c38'),black:hex('#17171f'),steel:hex('#aeb9c6'),iron:hex('#77819a'),red:hex('#c2303a'),blood:hex('#8e1c28'),
 rot:hex('#8ba36b'),rot2:hex('#6c8457'),rag:hex('#4d4f5c'),wood:hex('#7a5c44'),pale:hex('#dfe6ea'),ghost:hex('#bfe0ee'),lamp:hex('#ffd58a'),eye:hex('#ff4a3c'),amber:hex('#ffb13d'),teal:hex('#5fe0cc'),
 stone:hex('#b4b9c8'),stone2:hex('#8a90a2'),moss:hex('#4f7a62'),leaf:hex('#3f8f78'),leaf2:hex('#2f6f68'),trunk:hex('#8a8494'),pump:hex('#e0772a'),fur:hex('#5f5566'),gold:hex('#e8b84a')};

/* A walking body. t runs 0 to 1 through one step cycle. */
function body(o,t){
 const s=new Clay(),a=t*TAU,bob=Math.abs(cos(a))*1.3,lean=o.lean||0,H=o.h||0;
 for(const k of[-1,1]){
  const q=sin(a)*k*(o.stride??.55),lift=Math.max(0,cos(a)*k)*3.2,hip=[0,20+bob,k*3.3],knee=[sin(q)*9+1.4,11+lift*.5,k*3.5],foot=[sin(q)*17,2.4+lift,k*3.5],w=o.thin?.45:1;
  s.cap(hip,knee,3.1*w,2.6*w,o.leg).cap(knee,foot,2.5*w,2*w,o.leg).e(foot[0]+1.6,foot[1]-.4,foot[2],3.7*Math.max(w,.7),1.9,2.3*Math.max(w,.7),o.boot||o.leg);
 }
 const cx=lean*8,cy=29+bob+H,hx=lean*17+1,hy=41.5+bob+H-Math.abs(lean)*3;
 if(!o.noTorso)s.e(cx*.6,cy,0,4.9,9.2,6.4,o.body,{rz:-lean*.7});
 if(o.skirt)for(let i=0;i<7;i++){const f=i/6;s.e(-f*2.2-sin(a)*f*1.2,25+bob-f*o.skirt,0,5+f*2.4,2.2,6.2+f*2.2,o.coat||o.body)}
 if(!o.noHead)s.e(hx,hy,0,4.4,5,4.2,o.skin);
 return Object.assign(s,{a,bob,cx,cy,hx,hy,o});
}
/* arm: shoulder to hand, with an elbow */
const arm=(s,k,hand,c,h=c,r=2.1)=>{const S=[s.cx,s.cy+5.5,k*6.4],e=[(S[0]+hand[0])/2-1.6,(S[1]+hand[1])/2-2.4,(S[2]+hand[2])/2+k*1.6];s.cap(S,e,r+.4,r,c).cap(e,hand,r,r*.8,c).e(...hand,r,r,r,h);return s};
const eyes=(s,c,x=4,y=.6,g=1.75,r=.95)=>{for(const k of[-1,1])s.e(s.hx+x,s.hy+y,k*g,r,r,r,c,{em:1});return s};
/* cloak hanging from the shoulders and swinging behind */
const cloak=(s,c,len,w=1,out=1)=>{for(let i=0;i<9;i++){const f=i/8;s.e(s.cx-3.2-f*(4.5+sin(s.a*2)*1.3)*out,s.cy+7-f*len,sin(s.a+f*3)*1.1*f,2.1,3.1,(5.8+f*4.2)*w,c,{rz:-.28})}return s};

const M={},ring=(s,n,r,f)=>{for(let i=0;i<n;i++){const q=i/n*TAU;f(cos(q)*r,sin(q)*r,i,q)}return s};
/* a carton with black stripes on the side that faces forward */
const carton=(s,x,y,hx,hy,hz,c)=>{s.box(x,y,0,hx,hy,hz,c).box(x,y+hy+.1,0,hx,.25,hz*.13,hex('#e4c796'));for(let i=0;i<4;i++)s.box(x+hx+.1,y+hy*.58,-hz*.72+i*hz*.36,.25,hy*.30,hz*.09,K.black,{rx:.55});
 for(let i=0;i<3;i++)s.box(x+hx+.1,y-hy*(.05+i*.24),hz*.12,.25,hy*.05,hz*.62,hex('#6b4a28'));return s};
/* The stickers you have earned, on the front of your box and the newest three on its edges. Those you do not have yet still take up their
   room in the picture, so it stays the same size when you get one. */
const STICKER={gandan:'#ffcf5a',square:'#58a8ff',granny:'#ff9fb0',third:'#79f0dc',home:'#ff4a55',eve:'#7fe08a',clean:'#f4f6ff',upright:'#ff8a3c',three:'#b98cff',ten:'#ffe36a',night:'#5566d8',fragile:'#ff6bd0'};
const stuck=()=>{try{return JSON.parse(localStorage.getItem('walk-stickers'))||{}}catch{return{}}};
const stickers=(s,x,y,hx,hy,hz)=>{
 const got=stuck(),put=(on,...a)=>{s.box(...a);if(!on)s.p[s.p.length-1].ghost=1};
 Object.entries(STICKER).forEach(([k,c],i)=>{const on=!!got[k],z=(-.69+(i%4)*.46+(hash(i,3)-.5)*.10)*hz,v=y+(.70-(i>>2)*.66+(hash(i,5)-.5)*.10)*hy,o={rx:(hash(i,7)-.5)*.8};put(on,x+hx+.35,v,z,.2,hy*.21,hz*.185,hex('#ffffff'),{...o,em:.12});put(on,x+hx+.6,v,z,.2,hy*.155,hz*.135,hex(c),{...o,em:.32})});
 const l=Object.keys(got).filter(k=>STICKER[k]).sort((a,b)=>got[b]-got[a]);for(const e of[-1,1])for(let i=0;i<3;i++){const c=STICKER[l[i]],v=y+(.62-i*.6)*hy;put(!!c,x,v,e*(hz+.3),hx*.72,hy*.19,.2,hex('#ffffff'),{em:.12});put(!!c,x,v,e*(hz+.55),hx*.5,hy*.135,.2,hex(c||'#ffffff'),{em:.32})}
 return s};

const puffer=(s,c,c2)=>{for(let i=0;i<4;i++)s.e(s.cx-.4,s.cy-6+i*4.2,0,5.9,2.6,7.3,i%2?c:c2);return s};
/* Jackets. Whoever you play carries the case; the friends wear what is left. head: what is on it */
const WEAR={
 hood:{j:hex('#337a60'),j2:hex('#28614d'),leg:hex('#3a4056'),boot:hex('#6a5340'),pack:hex('#6d7486'),skin:K.skin,
  head:s=>s.e(s.hx-1.2,s.hy+.6,0,5.7,6.3,5.7,hex('#efe8d8')).e(s.hx+3.1,s.hy-.4,0,2.3,3.4,3.1,K.skin).e(s.hx+2.2,s.hy+3.1,0,3.6,2.1,3.7,hex('#8d8a88'))},
 hat:{j:hex('#4568ae'),j2:hex('#38558f'),leg:hex('#33384a'),boot:K.black,pack:hex('#8a93a8'),skin:K.skin,
  head:s=>s.e(s.hx-.4,s.hy+3,0,4.9,3.4,4.8,K.red).e(s.hx-.4,s.hy+7,0,1.6,1.6,1.6,K.bone)},
 coat:{j:hex('#c9932f'),j2:hex('#a87a26'),leg:hex('#3c3a44'),boot:hex('#5a4636'),pack:hex('#4a5370'),skin:K.skin,
  head:s=>s.e(s.hx-.5,s.hy+2.6,0,5,3.6,4.9,hex('#3a4258'))},
 four:{j:hex('#4b5578'),j2:hex('#3b4463'),leg:hex('#2a3044'),boot:hex('#6a5340'),pack:hex('#59627a'),skin:K.pale,
  head:s=>s.e(s.hx-1.2,s.hy+.6,0,5.7,6.3,5.7,hex('#6a769c')).e(s.hx+3.3,s.hy,0,2.4,4.2,3.5,K.pale,{em:.6}).e(s.cx+1.4,s.cy+8.4,0,5.4,2,6.2,K.amber,{em:.35}).e(s.cx+5.6,s.cy+3.6,3.4,1.2,4.6,1.7,K.amber,{em:.35})},
};
const ROUND=[TAU/4,.62,0,-.62,-TAU/4];
/* You, with the case in a box as wide as a door, or with empty hands */
const you=(w,held)=>({yaws:ROUND,n:held?8:6,scale:1.12,make(t){
 const s=puffer(body({leg:w.leg,boot:w.boot,body:w.j,skin:w.skin,stride:.5},t),w.j,w.j2);w.head(s);s.e(s.cx-6.6,s.cy+1,0,3.5,7,5.2,w.pack);
 for(const k of[-1,1])arm(s,k,held?[s.cx+11,s.cy-4,k*11]:[s.cx+3+sin(t*TAU)*k*7,s.cy-8,k*10],w.j,w.skin,2.3);
 return held?stickers(carton(s,s.cx+12,s.cy-3.4,3.7,10.6,11.6,hex('#cfa066')),s.cx+12,s.cy-3.4,3.7,10.6,11.6).e(s.cx+15.8,s.cy+8.4,8,1.6,1.6,1.6,K.lamp,{em:1}):s}});
/* a small dog, with the same box tied to its back */
const pup=held=>({yaws:ROUND,n:held?8:6,scale:1.62,make(t){const s=dog(t,5.4,8,4,hex('#d8a86c'),hex('#7d5c3c'),K.lamp);s.e(5.6,12.6,0,1.6,3.2,3.6,K.red);
 return held?stickers(carton(s,-1.6,20.6,4.6,6.6,7.6,hex('#cfa066')),-1.6,20.6,4.6,6.6,7.6).box(-1.6,13.6,0,.8,5.4,4.7,K.red).box(-1.6,20.6,0,.8,6.9,7.9,K.red).e(3.4,26.4,5,1.1,1.1,1.1,K.lamp,{em:1}):s}});
/* with the box, and after it was knocked out of your hands */
M.man=you(WEAR.hood,1);M.manfree=you(WEAR.hood,0);for(const k of['hat','coat','four']){M['man_'+k]=you(WEAR[k],1);M['manfree_'+k]=you(WEAR[k],0)}M.man_dog=pup(1);M.manfree_dog=pup(0);
/* Monitor and Keyboard, who walk behind you */
const screen=w=>({yaws:[1.1,0,-1.1],n:6,scale:1.08,make(t){const s=puffer(body({leg:w.leg,boot:w.boot,body:w.j,skin:K.skin,stride:.5},t),w.j,w.j2);w.head(s);for(const k of[-1,1])arm(s,k,[s.cx+9,s.cy-3,k*11],w.j,K.skin,2.2);
 return s.box(s.cx+10.4,s.cy-2,0,2.3,8,13.4,hex('#dfe3ec')).box(s.cx+12.9,s.cy-1.4,0,.3,5.6,10.4,hex('#3b4d7c'),{em:.12})}});
const bags=w=>({yaws:[1.1,0,-1.1],n:6,scale:1.06,make(t){const s=puffer(body({leg:w.leg,boot:w.boot,body:w.j,skin:K.skin,stride:.5},t),w.j,w.j2);w.head(s);
 for(const k of[-1,1]){const h=[s.cx+2+sin(s.a)*k*2,s.cy-8,k*9.4];arm(s,k,h,w.j,K.skin,2.1);s.e(h[0],h[1]-7,h[2],4.6,6.2,3,k>0?hex('#e6e9f0'):hex('#c6d4ea')).box(h[0],h[1]-6,h[2]+k*3,2.4,1.6,.3,K.red)}
 return s.box(s.cx-6.6,s.cy+3,0,1.3,3.4,10.5,hex('#4a5370'),{rx:.35})}});
M.pal1=screen(WEAR.hat);M.pal2=bags(WEAR.coat);M.pal1_hood=screen(WEAR.hood);M.pal2_hood=bags(WEAR.hood);

/* the drunk guys: long men who lean further than anybody can */
M.zombie={yaws:[.5,-.5],n:8,scale:1.2,make(t){const c=hex('#8a6a50'),q=sin(t*TAU);
 const s=body({leg:hex('#4a4a58'),boot:hex('#3a2f2a'),body:c,coat:hex('#7a5c46'),skin:hex('#e0a88a'),lean:.56+.22*q,stride:.34,skirt:10,h:4},t);
 s.cap([s.cx*.4,24+s.bob,0],[s.cx,s.cy,0],5,5.2,c);
 s.e(s.hx-.8,s.hy+3.4,0,5.4,3.6,5.4,hex('#5b4436'));for(const k of[-1,1])s.e(s.hx-.6,s.hy-.6,k*4.8,2.2,4.2,1.5,hex('#6d5342'));                  // fur hat
 s.e(s.hx+4.5,s.hy-.4,0,1.5,1.3,1.3,hex('#e8453c'),{em:.25});
 arm(s,1,[s.cx+17,s.cy-1+q*3,6],c,hex('#e0a88a'),1.9);arm(s,-1,[s.cx+15,s.cy+3-q*3,-7],c,hex('#e0a88a'),1.9);
 return s.cap([s.cx+18,s.cy+1+q*3,6.4],[s.cx+18.6,s.cy+7+q*3,6.4],1.8,1.7,hex('#4fa86a'),{em:.18}).cap([s.cx+18.6,s.cy+8+q*3,6.4],[s.cx+18.9,s.cy+11+q*3,6.4],.8,.7,hex('#8fd0a0'),{em:.18})}};
/* the ice chopper: a street cleaner's orange suit with nobody in it, breaking the ice off the pavement with an iron bar */
M.skeleton={yaws:[.5,-.5],n:8,scale:1.16,make(t){const c=hex('#ff7a1f'),c2=hex('#e0600f'),st=hex('#eef6ff'),r={em:.35},a=t*TAU,hit=Math.max(0,sin(a*2))*5;
 const s=puffer(body({leg:c2,boot:hex('#3a3440'),body:c,skin:K.black,noHead:1,stride:.4,lean:.12},t),c,c2);
 for(const y of[-3.6,3.2])s.e(s.cx+.2,s.cy+y,0,6.9,.95,8.1,st,r);for(const k of[-1,1])s.box(s.cx+5.4,s.cy+1,k*3.6,.9,6.6,1,st,r);                                  // the stripes that shine
 s.e(s.hx-1.4,s.hy-.4,0,6,6.6,6.2,c).e(s.hx+2.7,s.hy-1,0,3.4,4.5,4.4,K.black).e(s.hx-1.6,s.hy+5.4,0,4.2,1.6,4.4,SNOW);                                             // a hood, and nothing in the hood
 const h=[s.cx+11.5,s.cy+1-hit];arm(s,1,[h[0],h[1]+3,3.4],c,hex('#4a5476'),2.4);arm(s,-1,[h[0],h[1]-4,-2.6],c,hex('#4a5476'),2.4);
 s.cap([h[0]+.6,h[1]+15,1],[h[0]+2.8,h[1]-24,0],1.25,1.25,hex('#8f9db8')).box(h[0]+3,h[1]-26,0,2.4,3,1.1,hex('#d5deee'),{rz:.06});
 for(let i=0;i<5;i++){const q=i*2.3,l=hit*(.5+i*.16);s.box(h[0]+4+cos(q)*4,1+l,sin(q)*5,1.6,1.2,1.5,hex('#bfe4fb'),{ry:q,rz:q,em:.15})}return s}};
/* the stray cow, with somebody's carton in its mouth */
M.hand={yaws:[.42,-.42],n:6,scale:1.12,make(t){const s=new Clay(),a=t*TAU,b=sin(a*2)*.5,c=hex('#8a5432'),d=hex('#5e3822'),w=hex('#efe6d6'),n=hex('#e2b8a4'),chew=sin(a*2)*.8;
 s.cap([-10,17+b,0],[8,17.6+b,0],8,8.2,c).e(-1,13+b,0,10,5.4,6.8,d).e(-2.6,20+b,5,6,4.4,3.4,w).e(-3.6,20.6+b,-5,5,4,3.4,w).e(8.6,21.6+b,0,4.8,5,5.4,c);                      // brown with white patches
 s.e(-3,25.2+b,0,9.5,1.4,4.6,SNOW).cap([10,21+b,0],[16.4,22+b,0],5.2,4.3,c);
 s.e(19.6,22+b,0,4.7,4.9,4.5,c).e(23.4,19.4+b,0,3.6,3.2,3.2,w).e(22,23.4+b,0,2.6,3.6,1.7,w).e(25.8,18.8+b,0,1.7,2.2,2.6,n).e(22.6,16.8+b+chew*.5,0,3.2,1.6,2.5,w);
 for(const k of[-1,1]){s.cap([18.4,26+b,k*3],[18.2,29+b,k*7],1.3,1.1,K.bone).cap([18.2,29+b,k*7],[20,33+b,k*7.4],1.1,.6,hex('#cfc3a8')).e(17,24+b,k*7,1.4,1.7,3.1,d,{rx:k*.3}).e(22.2,23.4+b,k*3.3,1,1.1,.9,K.black).e(26.8,19.6+b,k*1.2,.6,.6,.6,K.black);
  for(const[x,p]of[[8,0],[-10.4,Math.PI]]){const q=sin(a+p+k*.7)*.5,l=Math.max(0,cos(a+p+k*.7))*2;s.cap([x,13+b,k*4.4],[x+sin(q)*8,2+l,k*4.6],3,1.9,x>0?c:d).e(x+sin(q)*8+.8,1.4+l,k*4.6,2.5,1.5,2.1,K.black)}}
 for(let i=0;i<7;i++)s.e(-17.6-i*.35,21-i*2+b,sin(a+i*.3)*(i*.35),.9,1.3,.9,i>4?K.black:d);s.e(-18.4,6.6+b,sin(a+2)*2,1.5,2.6,1.5,K.black);
 s.box(28.6,16.6+b+chew,1.2,4,.6,6.2,hex('#cfa066'),{rz:-.35+chew*.12,ry:.2});for(let i=0;i<3;i++)s.box(28.2+i*1.5,17.6+b+chew-i*.5,-1.4+i*2.6,.5,.35,1.7,K.black,{rz:-.35,ry:.5});return s}};
/* the smoke, with a gap where its face should be */
const SM=[hex('#a4978a'),hex('#8c8076'),hex('#b9ada0')];
M.ghost={yaws:[.45,-.45],n:6,scale:1.2,make(t){const s=new Clay(),a=t*TAU;
 for(let i=0;i<17;i++){const f=i/16;s.e(-(1-f)*7+sin(a+f*5)*(1.4-f)*2.6,5+f*33,cos(a+f*6)*(1.3-f)*2,6.6-f*1.2+sin(f*9+a)*1.2,2.9,7.6-f*2+sin(f*7)*1.4,SM[i%3],{em:.10})}
 s.e(1.5,42,0,5.6,6.4,5.8,SM[2],{em:.12}).e(5.8,42,0,3.2,4.4,3.7,K.black);
 for(const k of[-1,1])s.cap([1,31,k*6.4],[11,28+sin(a+k)*3,k*8],2.6,1.4,SM[0],{em:.1});return s}};
/* wires that came down to look for something to plug into */
M.spider={yaws:[.45,-.45],n:6,scale:1.1,make(t){const s=new Clay(),a=t*TAU,cs=['#7f8bb0','#c9564a','#5f6a8c','#d8b04a'].map(hex);
 for(let i=0;i<26;i++){const q=i/26*TAU*2;s.e(cos(q)*(7-i*.12),9+sin(q*1.5+a)*2.4+i*.14,sin(q)*(6-i*.1),2,1.9,2,cs[i%4])}
 for(let i=0;i<9;i++){const q=i/9*TAU+.2,l=sin(a+i*2.1),m=[cos(q)*13,15+l*4,sin(q)*11],e=[cos(q)*(21+l*2),2+Math.max(0,l)*7,sin(q)*(17+l*2)];
  s.cap([cos(q)*5,10,sin(q)*4],m,1.3,1.1,cs[i%4]).cap(m,e,1.1,1,cs[i%4]).box(e[0],e[1],e[2],2,1.7,2,K.bone);if(i%3===0)s.e(e[0]*1.1,e[1]+.6,e[2]*1.1,1.6,1.6,1.6,hex('#bfe6ff'),{em:1})}return s}};
/* the man facing the wrong way: his bag is in front and so is the back of his head */
M.pumpkin={yaws:[.5,-.5],n:8,scale:1.2,make(t){const c=hex('#c4b08e'),hair=hex('#3a2c28');
 const s=body({leg:hex('#4b5068'),boot:K.black,body:c,coat:hex('#b39f7f'),skin:K.skin,stride:.42,skirt:12},t);
 s.e(s.cx+6.4,s.cy+1.4,0,4.2,7.8,5.6,hex('#e0762e')).e(s.cx+9.8,s.cy-1.4,0,1.8,3.8,4,hex('#c05f22'));for(const k of[-1,1])s.cap([s.cx+4,s.cy+8,k*4],[s.cx-2,s.cy+8.6,k*4.4],1.1,1.1,hex('#a34d1a'));
 s.e(s.hx+.4,s.hy+.9,0,5.1,5.7,4.9,hair).e(s.hx+3,s.hy-4,0,2,1.6,2.8,K.skin);for(const k of[-1,1]){s.e(s.hx,s.hy-.2,k*4.9,1.1,1.6,.7,K.skin);arm(s,k,[s.cx-3-sin(s.a)*k*5,s.cy-10,k*8.6],c,K.skin,2);s.e(s.hx-4.6,s.hy+1,k*1.8,1,1.2,1,K.lamp,{em:1})}return s}};
/* the fourth one, who counts along. Same boots as yours */
M.vampire={yaws:[.5,-.5],n:8,scale:1.2,make(t){const J=hex('#39415c'),s=puffer(body({leg:hex('#2a3044'),boot:hex('#6a5340'),body:J,skin:K.pale,stride:.5},t),J,hex('#2e354d'));
 s.e(s.hx-1.2,s.hy+.6,0,5.7,6.3,5.7,hex('#525c7c')).e(s.hx+3.3,s.hy,0,2.4,4.2,3.5,K.pale,{em:.55});for(const k of[-1,1])arm(s,k,[s.cx+11,s.cy-4,k*11],J,K.pale,2.3);
 return carton(s,s.cx+12,s.cy-3.4,3.7,10.6,11.6,hex('#5c6484'))}};

/* ---------- dogs, bags, birds ---------- */
/* L half length, H leg height, R thickness */
const dog=(t,L,H,R,c,c2,eye)=>{const s=new Clay(),a=t*TAU,b=sin(a*2)*.6;
 s.cap([-L,H+b,0],[L,H+b,0],R*.84,R,c).cap([L,H+R*.5+b,0],[L+R*1.2,H+R*1.6+b,0],R*.66,R*.6,c).e(L+R*1.7,H+R*1.8+b,0,R*.88,R*.74,R*.72,c).e(L+R*2.5,H+R*1.5+b,0,R*.78,R*.44,R*.44,c2).e(L+R*3.25,H+R*1.65+b,0,.9,.8,.8,K.black);
 for(const k of[-1,1]){s.e(L+R*1.4,H+R*2.65+b,k*R*.44,R*.26,R*.55,R*.2,c2).e(L+R*2.25,H+R*2.05+b,k*R*.42,.95,.95,.9,eye,{em:1});
  for(const[x,p]of[[L*.92,0],[-L*.92,Math.PI]]){const q=sin(a+p+k*.6)*.62,l=Math.max(0,cos(a+p+k*.6))*H*.16;s.cap([x,H-R*.3+b,k*R*.6],[x+sin(q)*H,1+l,k*R*.62],R*.36,R*.22,c).e(x+sin(q)*H+.8,.9+l,k*R*.62,R*.34,.8,R*.26,c2)}}
 for(let i=0;i<8;i++)s.e(-L-R*.7-sin(i*.42)*R*.9,H+R*.4+i*R*.30+b,sin(a+i*.4)*R*.3,R*.27,R*.27,R*.27,c);return s};
M.rat={yaws:[.45,-.45],n:6,scale:1.05,make:t=>dog(t,4.6,7,3.7,hex('#c39a68'),hex('#7d5c3c'),K.lamp)};
M.ghoul={yaws:[.36,-.36],n:8,scale:1.02,make:t=>dog(t,23,14,5.3,hex('#97846c'),hex('#5a4c3f'),K.eye)};
M.bat={yaws:[.5,-.5],n:6,scale:1.05,make(t){const s=new Clay(),f=sin(t*TAU),g=cos(t*TAU),c=hex('#454b66'),d=hex('#6a7396'),y=19+f*2;
 s.e(0,y,0,7+f,7.6-f,6.2,c).e(-2.6-f,y-4,1.2,5,4.4,5.2,c).e(2.8,y-3.6+g,-1.4,4.4,4.2,4.4,hex('#3a4058'));for(let i=0;i<5;i++)s.cap([-5+i*2.6,y+5-Math.abs(i-2),4.6],[-6+i*2.8+f,y-5,5.4],.7,.5,d);
 for(const k of[-1,1])for(let i=0;i<=7;i++){const q=Math.PI*i/7;s.e(k*3.2+cos(q)*2.4+g*.8,y+6.6+sin(q)*5.4,k*1.6,.95,.95,.95,d)}return s}};
M.crow={yaws:[0],n:6,scale:1.1,make(t){const s=new Clay(),f=sin(t*TAU),c=hex('#a3abc2'),y=20;
 s.e(0,y,0,5.6,2.9,2.8,c).e(4,y+1.4,0,2.4,2.2,2.2,hex('#4f9a86')).e(5.8,y+2.6,0,2.2,2,2,hex('#7d87a3')).e(8.3,y+2.2,0,1.3,.6,.6,K.bone).e(-6.4,y,0,3.6,.8,2.4,hex('#6d7690')).e(6.8,y+3,1.4,.6,.6,.6,K.amber,{em:1}).e(6.8,y+3,-1.4,.6,.6,.6,K.amber,{em:1});
 for(const k of[-1,1])for(let i=0;i<6;i++)s.e(-i*.5,y+1+f*i*1.4,k*(2+i*2),3.4-i*.3,.7,1.6,i===3?hex('#5a6280'):hex('#c6cde0'),{rx:-k*f*.5});return s}};

/* ---------- the three in the way ---------- */
M.widow={yaws:[.45,-.45],n:6,scale:1.75,make(t){const s=new Clay(),a=t*TAU,e={em:.10};                    // the Chimney
 for(let i=0;i<18;i++){const f=i/17;s.e(-(1-f)*6+sin(a+f*4)*(1.3-f)*2,3+f*33,sin(a+f*5)*(1.2-f)*1.8,13.5-f*6+sin(f*8+a),2.7,15-f*6.4+cos(f*7+a),SM[i%3],e)}
 s.e(0,37,0,7,4,11,SM[1],e);for(let i=0;i<6;i++)s.box(0,41+i*2.6,0,4.5,1.25,4.5,i%2?hex('#a3503f'):hex('#8a4034'));s.box(0,57,0,5.6,1.2,5.6,hex('#6e3a30')).e(0,58.6,0,4,1.4,4,K.amber,{em:1});
 for(let i=0;i<7;i++){const f=i/6;s.e(-2-f*10+sin(a+f*3)*1.6,62+f*15,sin(a+f*4)*2,3.6+f*4,3.2+f*2,3.6+f*3.6,SM[(i+1)%3],e)}
 for(let i=0;i<9;i++){const q=i/9*TAU+a/9;s.e(cos(q)*12,59+sin(q*2+a)*3,sin(q)*12,1.1,1.1,1.1,K.amber,{em:1})}
 for(const k of[-1,1])s.cap([1,35,k*9],[10,29+sin(a+k)*2,k*13],3.2,2.4,SM[0],e).cap([10,29+sin(a+k)*2,k*13],[19,33+sin(a+k)*3,k*11],2.4,1.4,SM[2],e);return s}};
M.count={yaws:[.5,-.5],n:8,scale:1.95,make(t){const c=hex('#c29a68'),c2=hex('#a98455');                     // the man at the arch
 const s=body({leg:hex('#34313c'),boot:K.black,body:c,coat:c2,skin:hex('#e6cdb8'),stride:.3,skirt:17},t);
 for(const k of[-1,1]){s.e(s.cx,s.cy+6.6,k*6,4.4,3,3.8,c);arm(s,k,[s.cx+14,s.cy+1+sin(s.a)*.8,k*7.4],c,hex('#f0d9c4'),2.4);for(let j=0;j<4;j++)s.cap([s.cx+14,s.cy+1.4+sin(s.a)*.8,k*7.4+(j-1.5)*1.1],[s.cx+18.4,s.cy+2.2+sin(s.a)*.8,k*7.4+(j-1.5)*1.5],.7,.5,hex('#f0d9c4'))}
 for(let i=0;i<7;i++)s.e(s.cx+1+cos(i/7*TAU)*4.6,s.cy+8.8,sin(i/7*TAU)*5.6,2.4,2.2,2.4,hex('#5c4638'));for(let i=0;i<4;i++)s.e(s.cx+5.2,s.cy+4-i*4.4,0,.7,.9,.9,K.black);
 s.e(s.cx+4.6,s.cy+6,0,1.6,3.4,2.4,hex('#a32a3a')).e(s.hx,s.hy+3.8,0,8,1.1,8,hex('#3d3742')).e(s.hx-.2,s.hy+6.4,0,5,3.6,5,hex('#4a4350')).e(s.hx-.1,s.hy+4.8,0,5.2,.9,5.2,hex('#a32a3a'));
 return eyes(s,K.lamp,3.9,.2,1.7,.75)}};

/* on the trolleybus: a man in a tracksuit who never bought a ticket. They call that a hare, and by now the hat has noticed */
M.hare={yaws:[.5,-.5],n:8,scale:1.16,make(t){const c=hex('#2f6f86'),c2=hex('#275c70'),w=hex('#eef3fa'),fur=hex('#b59a7c'),q=sin(t*TAU);
 const s=puffer(body({leg:hex('#2b5f73'),boot:hex('#e9edf5'),body:c,skin:hex('#dcae90'),lean:.16,stride:.5,h:1},t),c,c2);
 for(const k of[-1,1]){s.box(s.cx+.4,s.cy+1,k*7.2,1,7.4,.5,w,{em:.12});arm(s,k,[s.cx+10,s.cy+3+q*k*2.4,k*5],c,hex('#dcae90'),2.2)}
 s.e(s.hx-.5,s.hy+3.2,0,5.4,3.5,5.3,fur).e(s.hx+3.6,s.hy+3.4,0,1.7,2.5,4.2,hex('#d9c4a4'));
 for(const k of[-1,1])s.cap([s.hx-1,s.hy+5,k*3],[s.hx-3.2-q*k*.8,s.hy+15.4,k*4.8],2.1,1.5,fur).cap([s.hx+.4,s.hy+6.4,k*3.1],[s.hx-1.6-q*k*.8,s.hy+14,k*4.7],1,.8,hex('#f0c9c0'));      // the ear flaps stand up
 return eyes(s,K.black,4.2,.2,1.7,.7)}};
/* the conductor: cap, long coat, a bag of tickets and the punch */
M.conductor={yaws:[.5,-.5],n:8,scale:1.62,make(t){const c=hex('#2d3f74'),c2=hex('#24335f'),q=sin(t*TAU);
 const s=body({leg:hex('#262b40'),boot:K.black,body:c,coat:c2,skin:hex('#d8c0b0'),stride:.32,skirt:15,h:1},t);
 for(const k of[-1,1])s.e(s.cx,s.cy+6.4,k*5.6,4,2.8,3.6,c);for(let i=0;i<4;i++)s.e(s.cx+4.9,s.cy+4-i*4.2,1.4,.7,.8,.8,K.gold,{em:.35});
 s.cap([s.cx+1.6,s.cy+8,-5],[s.cx+5.6,s.cy-5,4.6],1.1,1.1,hex('#7a4a2c')).box(s.cx+6,s.cy-8.4,5,3,4,4.4,hex('#8f5a34')).box(s.cx+9.1,s.cy-8,5,.4,3.4,3.8,hex('#a96d42'));
 ['#ff6b8a','#ffcf5a','#79f0dc'].forEach((h,i)=>s.e(s.cx+6,s.cy-3.6,2.2+i*2.8,1.7,1.9,1.2,hex(h),{em:.4}));
 arm(s,1,[s.cx+14,s.cy+4+q*1.6,7],c,hex('#d8c0b0'),2.3);arm(s,-1,[s.cx+9,s.cy-3-q*1.4,-7],c,hex('#d8c0b0'),2.3);
 s.cap([s.cx+15,s.cy+5+q*1.6,7],[s.cx+20,s.cy+8+q*1.6,7],1.2,1,K.steel,{em:.3}).cap([s.cx+15,s.cy+4+q*1.6,7],[s.cx+20.4,s.cy+3.6+q*1.6,7],1.2,1,K.steel,{em:.3});      // the punch
 s.e(s.hx-1.6,s.hy-.6,0,4,5,5,hex('#5a4a52')).e(s.hx-.2,s.hy+4.4,0,5.4,1.5,5.4,hex('#c2303a'),{em:.1}).e(s.hx-.5,s.hy+6.6,0,6.6,1.9,6.6,c).e(s.hx+4.6,s.hy+3.6,0,2.7,.8,4.2,K.black).e(s.hx+4.9,s.hy+5,0,.8,1.1,1.2,K.gold,{em:.6});
 return eyes(s,K.lamp,4,.2,1.7,.8)}};

/* the oldest brother at the karaoke: a big man in a leather jacket, his tie round his head, and the microphone */
M.singer={yaws:[.5,-.5],n:8,scale:1.72,make(t){const c=hex('#3d2a30'),c2=hex('#523640'),w=hex('#f0e9ee'),skin=hex('#e2ab8c'),q=sin(t*TAU);
 const s=body({leg:hex('#2a2f45'),boot:hex('#5a3420'),body:w,coat:c,skin,stride:.3,skirt:5,h:1},t);
 s.e(s.cx+2.6,s.cy-3.4,0,6.6,6.6,7.4,w).e(s.cx+.4,s.cy+4,0,5.6,5.4,7.4,w);                                                    // the shirt does not quite close
 for(const k of[-1,1]){s.e(s.cx-.6,s.cy+1,k*5.6,5.8,9.6,3.4,c).e(s.cx+1.2,s.cy-6,k*6.4,5.2,4.4,2.8,c2).e(s.cx+3.6,s.cy+7,k*3.6,2.2,3.4,1.7,c2)}s.e(s.cx-3.6,s.cy,0,4.4,9.8,6.6,c);
 s.box(s.cx+6.6,s.cy-9.2,0,2,1.1,5.6,K.black).box(s.cx+8.6,s.cy-9.2,0,.6,1.3,1.4,K.gold,{em:.5});for(let i=0;i<7;i++){const a=(i/6-.5)*2.2;s.e(s.cx+5.6+cos(a)*1.4,s.cy+4.6-cos(a)*3.4,sin(a)*4.4,.8,.8,.8,K.gold,{em:.55})}                 // a belt, a chain
 s.e(s.hx-1,s.hy+3.6,0,4.8,3,4.8,hex('#2b211f')).e(s.hx+3.8,s.hy-1.6,0,1.5,1.3,1.4,hex('#e0705c')).box(s.hx+3.4,s.hy-3.4,0,1.2,.7,2.2,hex('#7a2f2f'));
 s.e(s.hx,s.hy+2.4,0,5.3,1.3,5.2,K.red,{em:.15}).box(s.hx-4.6,s.hy-1.8,3.2,1,4.4,1.1,K.red,{rx:.3,em:.15}).box(s.hx-5,s.hy-1,1.2,1,3.4,1,hex('#e0525c'),{rx:-.2});      // the tie
 const h=[s.cx+10.5,s.cy+8.4+q*.9,3.4];arm(s,1,h,c,skin,2.6);arm(s,-1,[s.cx+9+q*2,s.cy+3-q*3,-12],c,skin,2.6);
 s.cap([h[0]+.4,h[1]-2.6,h[2]],[h[0]-1.4,h[1]+3.4,h[2]-1.6],1,1.2,K.black).e(h[0]-2,h[1]+5.2,h[2]-2.2,2.3,2.3,2.3,K.steel,{em:.35});
 return s}};
/* the photographer from the square: an old camera on three wooden legs that walks by itself, with somebody under the cloth */
M.snap={yaws:[.5,-.5],n:6,scale:1.62,make(t){const s=new Clay(),a=t*TAU,b=Math.abs(cos(a))*1.2,w=hex('#a8743c'),w2=hex('#7a5028'),c=hex('#4a2f52'),c2=hex('#5e3d68'),y=40+b;
 for(let i=0;i<3;i++){const q=[.2,2.5,-2.1][i],l=sin(a+i*2.1),x=cos(q)*11+l*3.4,z=sin(q)*9,u=Math.max(0,cos(a+i*2.1))*2.6;s.cap([cos(q)*2.4+3,y-7,sin(q)*2.2],[x+3,1.2+u,z],1.25,.9,w).e(x+3,1.2+u,z,1.6,1.2,1.6,K.black).e((cos(q)*2.4+x)/2+3,(y-7)/2,(sin(q)*2.2+z)/2,1.9,1.3,1.9,hex('#d9b04a'),{em:.2})}
 for(const k of[-1,1]){const q=sin(a)*k*.45;s.cap([-8,17+b,k*3.4],[-8+sin(q)*13,2.2+Math.max(0,cos(a)*k)*2.4,k*3.6],2.6,2,hex('#2f3040')).e(-6+sin(q)*13,1.6,k*3.6,3.8,1.7,2.3,K.black)}
 for(let i=0;i<9;i++){const f=i/8;s.e(-9+f*4+sin(a+f*4)*.5,15+f*29+b,0,8.4-Math.abs(f-.45)*4.4,3.1,8.2-Math.abs(f-.5)*3.4,i%2?c:c2)}
 s.cap([-8,42+b,0],[4,y+7,0],7.6,7,c).e(-2,y+8,0,8,4.4,7.6,c2);
 s.box(7,y+1,0,5.6,6.6,6.4,w2).box(12.2,y+1,0,.6,7,6.8,hex('#d9b04a'),{em:.12}).cap([13,y+1,0],[19,y+1,0],3.9,3.5,hex('#30303c')).e(19.6,y+1,0,1.4,3.5,3.5,hex('#d9b04a'),{em:.2}).e(20.6,y+1,0,1.1,2.6,2.6,hex('#dff2ff'),{em:1});
 arm(Object.assign(s,{cx:-6,cy:32+b,hx:0,hy:0}),1,[9,y+10+sin(a)*1.2,12],c2,hex('#e6cdb8'),2);s.cap([9,y+10+sin(a)*1.2,12],[9,y+17,12],.9,.9,K.iron).box(9,y+20,12,1.2,2.6,5.4,hex('#c5cede')).e(9.6,y+20.4,12,1.4,1.8,4.2,hex('#fff6d8'),{em:.9});return s}};
/* ---------- things on the ground ---------- */
const still=(make,scale=1,yaws=[0])=>({yaws,n:1,scale,make});
const SNOW=hex('#eef3fc'),SNOW2=hex('#c9d4ea');
M.urn=still(()=>{const s=new Clay();for(let i=0;i<22;i++){const q=hash(i,3)*TAU,d=hash(i,4);s.e(cos(q)*d*11,(1-d)*10+1,sin(q)*d*8,5.2-d*2,4-d*1.6,4.6-d*1.8,i%3?SNOW:SNOW2)}return s.cap([4,8,2],[11,24,3],.8,.7,K.wood).e(12,26,3,3,1,3.4,hex('#5a86c9'))},1);
/* a friend who got knocked over: the same figure, flat on its back in the snow */
const lay=s=>{const R=RZ(TAU/4*.96);for(const p of s.p){p.c=app(R,p.c);p.c[0]+=22;p.c[1]+=6.5;p.m=mul(R,p.m)}return s.e(0,.6,0,30,1.6,13,SNOW2)};
for(const k of['pal1','pal2','pal1_hood','pal2_hood'])M[k+'down']=still(()=>lay(M[k].make(0)),1.08,[.32]);
M.pcbox=still(()=>stickers(carton(new Clay(),0,10.8,3.9,10.6,11.6,hex('#cfa066')),0,10.8,3.9,10.6,11.6),1.12,[.75]);
/* The crown, for whoever bought the three of them a khuushuur. It is a picture of its own that goes on top of the head, so nobody has to be made
   again. Its far side starts higher up, behind the head. BROW: where it sits on everybody you can be: how far forward, how high, how large */
M.crown=still(()=>{const s=new Clay(),g=hex('#f4c23e'),g2=hex('#c98f22');
 for(let i=0;i<20;i++){const a=i/20*TAU,z=sin(a);if(z>-.3)s.e(cos(a)*4.9,.9,z*4.9,1.15,1.3,1.15,g2,{em:.25}).e(cos(a)*5,2.5,z*5,1.05,1.1,1.05,g,{em:.35})}
 for(let i=0;i<6;i++){const a=TAU/4+i/6*TAU,x=cos(a),z=sin(a),low=z<-.3?3.6:2.4;s.cap([x*5,low,z*5],[x*5.7,6.3,z*5.7],1.5,.6,g,{em:.35}).e(x*5.8,7.2,z*5.8,1.15,1.15,1.15,hex(['#ff4a55','#fff3c4','#79f0dc'][i%3]),{em:.8})}
 return s},1.12);
const BROW={man:[-.2,46.6,1],man_hat:[.6,46.4,1],man_coat:[.5,46,1],man_four:[-.2,46.6,1],man_dog:[12,18.6,.84],sit0:[1.4,49.4,1.05],sit1:[2.4,49.6,1],sit2:[2.2,49.4,1],sit_four:[1.4,49.4,1.05],sit_dog:[2.6,41,.95]};
/* from the feet of a picture (yaw b, step i) to its crown: right, up, how large. Heads nod while they walk */
function brow(name,b,i){
 const k=name.replace('manfree','man'),q=BROW[k],m=M[name];if(!q)return null;
 const a=i/m.n*TAU,up=m.n<2?0:k==='man_dog'?sin(a*2)*.6:Math.abs(cos(a))*1.3,c=app(RY(m.yaws[b]),[q[0]*m.scale,(q[1]+up)*m.scale,0]);
 return[c[0],c[1]*CP-c[2]*SP,q[2]]}
M.chest=still(()=>{const s=new Clay().box(0,6.5,0,11,6.5,8,hex('#cfa066')).box(0,12.4,0,9.6,.6,6.6,K.lamp,{em:1});for(const k of[-1,1])s.box(0,15,k*10,11,.5,3.4,hex('#e0b880'),{rx:-k*.7}).box(k*13.4,15,0,3.4,.5,8,hex('#e0b880'),{rz:k*.7});return s.box(0,6.5,8.1,1.6,6.4,.2,hex('#ecd5a8')).box(-6,8,8.1,2.6,1.4,.2,K.black)},1.25,[.35]);
M.soup=still(()=>{const s=new Clay().e(0,2.4,0,11.5,2,9.5,hex('#dfe6f2'));for(const[x,z,r]of[[-4,1,.3],[4.4,-1.6,-.4]]){s.e(x,6,z,6.8,2.7,4.3,hex('#dd9a3c'),{ry:r,em:.14});for(let i=0;i<6;i++){const q=-1.2+i*.48;s.e(x+sin(q)*6.6,5.4,z+cos(q)*4.2,1.3,1.3,1.1,hex('#f0bd62'),{em:.18})}}return s},1.05);
M.magnet=still(()=>{const s=new Clay().box(0,12,0,5.6,10.5,1.2,hex('#39415c')).box(0,12.4,1.3,4.7,8.8,.3,hex('#79c8ff'),{em:.9});for(let i=0;i<4;i++)s.box(-3+i*2,9+i*1,1.8,.7,1.6+i*1.1,.3,K.bone,{em:1});return s},1.1);
M.flare=still(()=>{const s=new Clay().cap([-6,3,0],[4,12,0],2.4,2.4,K.red).cap([-9,0,0],[-6,3,0],.6,.6,K.wood).e(6,14,0,3.4,3.4,3.4,K.lamp,{em:1}),c=['#ffb13d','#ff6b8a','#79c8ff','#8ff0b0'].map(hex);for(let i=0;i<10;i++){const q=i/10*TAU;s.cap([6,14,0],[6+cos(q)*10,14+sin(q)*10,0],1,.5,c[i%4],{em:1})}return s},1.05);
/* the case fan, with its lights on */
M.wreath={yaws:[0],n:6,scale:1.05,make(t){const s=new Clay(),c=['#ff4d6d','#ffb13d','#58e08c','#5ab8ff','#b07cff'].map(hex);
 for(const k of[-1,1])s.box(0,13,k*15,16,1.9,1.6,hex('#4a5270')).box(k*15,13,0,1.6,1.9,16,hex('#4a5270'));
 for(let i=0;i<30;i++){const q=i/30*TAU;s.e(cos(q)*13,14,sin(q)*13,1.9,1.4,1.9,c[Math.floor(i/6+t*5)%5],{em:.95})}
 for(let i=0;i<7;i++){const q=(i+t)/7*TAU;for(let j=0;j<4;j++)s.e(cos(q+j*.13)*(4+j*2.2),13,sin(q+j*.13)*(4+j*2.2),2.3,.7,1.7,hex('#c6d2ee'),{ry:-q,em:.25})}return s.e(0,14,0,3.4,1.8,3.4,hex('#6d7694'))}};

/* ---------- the street ---------- */
M.lamp=still(()=>new Clay().box(0,1.4,0,3.4,1.4,3.4,hex('#8b93a5')).cap([0,2,0],[0,78,0],1.7,1.2,hex('#8b93a5')).cap([0,78,0],[13,82,0],1.1,.9,hex('#8b93a5')).e(16,81,0,5.6,1.7,2.8,K.amber,{em:1}).e(15,83.4,0,6,1.4,3,SNOW).e(0,1.8,2,6,2,4,SNOW),1.1);
M.fence=still(()=>{const s=new Clay(),g=hex('#3a8267');for(let i=0;i<5;i++)s.box(-44+i*22,14,0,1.2,14,1.2,g).e(-44+i*22,28.6,0,1.8,1,1.8,SNOW);for(let i=0;i<21;i++)s.box(-44+i*4.4,14,0,.32,12,.3,g);for(let i=0;i<4;i++)s.box(0,4+i*7,0,44,.36,.36,g);return s.e(-20,1,2,20,2,4,SNOW).e(22,1,2,18,2.4,4,SNOW)},1);
function dead(seed){return()=>{const s=new Clay(),c=hex('#8f8590');let n=0;
 const grow=(p,a,b,l,r)=>{const q=[p[0]+sin(a)*l,p[1]+cos(a)*l*.92,p[2]+sin(b)*l*.55];s.cap(p,q,r,r*.68,c);if(r>1.3)s.e((p[0]+q[0])/2,(p[1]+q[1])/2+r*.8,(p[2]+q[2])/2,r*1.3,r*.6,r*.9,SNOW);
  if(r<1||l<7){if(hash(n,seed,8)<.75)s.e(q[0],q[1],q[2],2.1,1.6,1.8,hash(n,seed,9)<.6?hex('#b08a58'):SNOW);return}
  const m=r>3?3:2;for(let i=0;i<m;i++){n++;grow(q,a+(hash(n,seed)-.5)*1.7+(i-(m-1)/2)*.75,b+(hash(n,seed,3)-.5)*2,l*(.6+hash(n,seed,5)*.25),r*.64)}};
 grow([0,0,0],.08,0,34,6.2);return s.e(0,1.4,1,13,2.6,9,SNOW)}}
M.dead1=still(dead(4),1.1);M.dead2=still(dead(11),1.1);
/* spruce with snow on it; render.js draws the needles with curly characters */
function spruce(seed,H,W){return()=>{const s=new Clay();s.cap([0,0,0],[0,16,0],3.6,3.2,K.trunk).e(0,1.2,1,14,2.4,9,SNOW);
 for(let i=0;i<190;i++){const f=i/190,r=W*Math.pow(1-f,.8)*(.80+.28*(1-(f*7)%1))+1.2,q=hash(i,seed)*TAU,d=r*(.5+.5*hash(i,seed,2)),z=2.6+r*.20,w=hash(i,seed,4);s.e(cos(q)*d,11+f*H,sin(q)*d,z*1.1,z*1.3,z*1.1,w<.17?SNOW:w<.6?K.leaf:K.leaf2)}return s}}
M.tree1=still(spruce(1,112,24),1.1);M.tree2=still(spruce(5,134,27),1.1);M.tree3=still(spruce(9,88,20),1.1);

/* ---------- places: landmarks.js ---------- */
if(typeof Landmarks==='function')Landmarks(M,{Clay,still,hex,hash,TAU,sin,cos});
M.hound={...M.bus,yaws:[.3,-.3,1.25,-1.25],scale:1};M.knight={...M.taxi,yaws:[.35,-.35,1.2,-1.2],scale:.66};delete M.bus;delete M.taxi;

/* ---------- things that slide when you walk into them ---------- */
M.kbin=still(()=>{const s=new Clay(),c=hex('#3f8f6e'),d=hex('#2f7057');for(let i=0;i<9;i++)s.e(0,2+i*2.3,0,7+i*.22,1.7,7+i*.22,i%4===3?hex('#e9edf5'):i%2?c:d);ring(s,14,8.8,(x,z)=>s.e(x,22,z,1.6,1.2,1.6,hex('#9fd8bd')));return s.e(0,21.4,0,7,.8,7,K.black).e(-2,22.6,1,3.2,1.6,2.8,SNOW).box(3,23.4,-1,2.4,2,1.2,hex('#e8a13c'),{rz:.5})},1.1);
/* a tyre from a yard, painted. It rolls */
M.ktyre={yaws:[0],n:6,scale:1.12,make(t){const s=new Clay(),r=9.6;ring(s,26,r,(x,y,i,q)=>{const a=q+t*TAU/2,k=Math.floor(((a/TAU%1+1)%1)*4);s.e(x,r+3.2+y,0,3.3,3.3,4.2,[hex('#e8e6df'),hex('#e24b54'),hex('#e8e6df'),hex('#3f7fd0')][k])});return s}};
/* somebody cut it out of the river for a statue */
M.kice=still(()=>{const s=new Clay(),c=hex('#8ec9f2');s.box(0,9,0,12,9,7.4,c,{em:.22}).box(-3,10,7.6,1,6.4,.3,hex('#d9f1ff'),{em:.6,rz:.5}).box(4,8,7.6,.7,4.4,.3,hex('#d9f1ff'),{em:.6,rz:.5});for(const x of[-11,11])s.box(x,9,7.2,.9,8.6,.6,hex('#c8e9ff'),{em:.45});return s.box(0,17.6,0,12.4,.8,7.8,hex('#dff2ff'),{em:.35}).e(-3,18.6,0,7,1.6,5.4,SNOW)},1.1);

/* ---------- the trolleybus. trolley: standing in the street. tb_: the inside, in pieces 64 wide, with the roof and the near side left out ---------- */
{const blue=hex('#2f78b8'),blue2=hex('#25649c'),cream=hex('#e6e1d2'),rail=hex('#ffcf4a'),rub=hex('#23283a'),glass=hex('#9fd4ff'),seat=hex('#8c3b46'),seat2=hex('#a54b55'),iron=hex('#77819a'),neon=hex('#dffcff');
M.trolley={yaws:[0,.3,-.3,1.25,-1.25],n:1,scale:1.2,make(){const s=new Clay();for(let i=0;i<4;i++)s.box(-42+i*28,28,0,14.1,8,13,cream).box(-42+i*28,13,0,14.1,7,13.1,blue);s.box(0,37,0,55,1.4,12.4,SNOW).box(0,19.4,0,56.3,1,13.3,hex('#ffffff')).box(0,8,0,56.2,1.6,13.3,blue2);
 for(const k of[-1,1])for(let i=0;i<8;i++)s.box(-46+i*12.4,27.4,k*13.2,5,5.4,.6,hex('#ffe2a4'),{em:.8});for(const x of[-16,34])s.box(x,18.6,13.7,6,13,.5,hex('#ffe2a4'),{em:.7}).box(x,18.6,14.1,.6,13,.3,blue2).box(x,33,14.4,6.4,1.2,.4,rail,{em:.6});
 s.box(56.4,27,0,.6,7,10.8,hex('#ffe2a4'),{em:.7}).box(56.6,35.6,0,.6,1.7,8,hex('#ff8a2c'),{em:1});for(const z of[-9,9])s.e(57,12,z,1.6,2.6,2.8,hex('#ffffff'),{em:1});
 for(const z of[-5,5])s.cap([-6,39,z],[-58,64,z],.8,.7,iron).e(-59,65,z,1.8,1.2,1.2,hex('#bfe9ff'),{em:.9});s.box(-8,40,0,9,2,7,iron);      // the two poles up to the wires
 for(const x of[-34,34])for(const z of[-12,12])s.e(x,6,z,6.6,6.6,2.6,K.black).e(x,6,z*1.2,2.6,2.6,.8,iron);return s}};
const wall=broken=>()=>{const s=new Clay();s.box(0,10,-2,32,10,1.6,cream).box(0,20.4,-.4,32,1,1,iron).box(0,56,-2,32,3.4,1.6,cream).box(0,52.4,.4,29,.9,.8,neon,{em:1}).cap([-32,46,7],[32,46,7],1.1,1.1,rail,{em:.18});
 for(const x of[-31,31])s.box(x,36,-1,1.6,18,1.6,cream);
 if(broken)for(let i=0;i<9;i++){const u=-27+i*6.8,h=3+hash(i,4)*7;s.box(u,21+h*.5,0,1.5,h*.6,.3,glass,{em:.6,rz:(hash(i,6)-.5)}).box(u+3,50-h*.4,0,1.2,h*.5,.3,glass,{em:.6,rz:(hash(i,8)-.5)})}
 else for(const[x,h]of[[-16,9],[-11,6],[14,10],[19,6]])s.box(x,36,0,.5,h,.2,glass,{em:.35,rz:-.55});
 for(const x of[-15,15]){s.box(x,8,8,12.4,2.6,7,seat).box(x,18,2.4,12.4,8,1.6,seat2).box(x,3,8,1.4,3,1.4,iron).box(x,26.6,2.4,11.6,.8,1.8,rail)}return s};
M.tb_wall=still(wall(0),1);M.tb_hole=still(wall(1),1);
/* the doors fold to the sides */
const door=open=>()=>{const s=new Clay();s.box(0,56,-2,32,3.4,1.6,cream).box(0,52.4,.4,29,.9,.8,open?hex('#7dff9a'):hex('#ffb13d'),{em:1});for(const k of[-1,1]){s.box(k*31,28,-1,1.6,28,1.6,cream);for(let i=0;i<2;i++){const x=open?k*(27-i*4):k*(23.5-i*14);s.box(x,26,open?2+i*3:-1,open?1.4:6.8,25,.9,blue).box(x,34,open?2+i*3:0,open?1:4.6,13,.6,glass,{em:.3})}s.cap([k*28,4,6],[k*28,50,6],1.1,1.1,rail,{em:.18})}return s};
M.tb_door=still(door(0),1);M.tb_open=still(door(1),1);
/* the near side, cut off at the knees, with a wheel under some of it */
const side=wheel=>t=>{const s=new Clay();s.box(0,-12,0,32.05,15,1.4,blue).box(0,2.6,0,32.05,1,1.8,rail,{em:.14}).box(0,-9,1.6,32.05,1.1,.3,hex('#ffffff'),{em:.1}).box(0,-25,.4,32.05,2,1.6,blue2);
 if(wheel){s.e(0,-25,1.6,14,14,1.6,K.black).e(0,-27,3,11.4,11.4,1.8,rub).e(0,-27,4.4,4.6,4.6,1,iron);for(let i=0;i<5;i++){const a=(i+t)/5*TAU;s.e(cos(a)*7,-27+sin(a)*7,4.8,1.5,1.5,.6,hex('#c5cede'),{em:.2})}}return s};
M.tb_side=still(()=>side(0)(0),1);M.tb_wheel={yaws:[0],n:4,scale:1,make:side(1)};
/* the back of the bus, and the driver, who has never looked round */
M.tb_back=still(()=>{const s=new Clay();s.box(0,10,-36,1.6,10,70,cream).box(0,56,-36,1.8,3,70,cream).box(0,36,-104,1.8,18,1.8,cream).box(0,20.6,-36,1.4,.9,70,iron);for(let i=0;i<3;i++)s.box(1.4,36,-20-i*28,.3,9,.5,glass,{em:.35,rx:.55});return s.box(0,30,33,1.8,30,1.8,cream)},1);
M.tb_front=still(()=>{const s=new Clay(),c=hex('#4a5475');s.box(0,14,-36,1.6,14,70,cream).box(0,29,-36,1.8,1,70,rail,{em:.14}).box(0,56,-36,1.8,3,70,cream).box(0,30,33,1.8,30,1.8,cream);
 s.box(-24,8,-60,9,8,11,rub).box(-15,20,-60,2,12,11,rub).e(-23,28,-60,6,11,8,c).e(-24,44,-60,5.4,5.8,5.4,hex('#d9b596')).e(-24,49,-60,6.2,2.6,6.2,hex('#3a4258')).e(-29,47,-60,2.6,.9,4.6,hex('#3a4258'));ring(s,16,9,(y,z)=>s.e(-37+y*.3,25+y,-60+z,1.2,1.2,1.2,K.black));
 s.cap([-22,32,-53],[-35,29,-54],2.2,1.8,c).box(-46,11,-36,3,11,70,blue).box(-46,23,-36,3.4,1,70,iron);for(let i=0;i<4;i++)s.e(-42,24,-90+i*9,1.2,1.2,1.2,[hex('#58ff8e'),hex('#ffcf5a'),hex('#ff5a5a')][i%3],{em:1});return s},1);
M.tb_pole=still(()=>new Clay().cap([0,0,0],[0,58,0],1.3,1.3,rail,{em:.22}).e(0,.6,0,3,1,3,iron),1)}

/* ---------- the karaoke. kr_: the room, in pieces 64 wide like the trolleybus ---------- */
{const plum=hex('#4a2a5e'),plum2=hex('#5c3674'),dark=hex('#2a1838'),pink=hex('#ff4fae'),cyan=hex('#46dcff'),gold=hex('#ffcf4a'),hide=hex('#b03a58'),hide2=hex('#cc4c6a'),iron=hex('#77819a');
const pad=(s,x0,x1,y0,y1)=>{for(let y=y0,j=0;y<=y1;y+=9,j++)for(let x=x0+(j%2?5.5:0);x<=x1;x+=11)s.e(x,y,-1,5.6,5,1.8,j%2?plum:plum2)};
const base=s=>s.box(0,29,-3,32.1,29,1.2,plum).box(0,57.6,-.6,32.1,1,1.4,gold,{em:.25}).box(0,2,-1.6,32.1,2,1,dark);
const sofa=(neon,k)=>still(()=>{const s=base(new Clay());pad(s,-27,27,31,50);s.box(0,54.4,.6,30,.9,.7,neon,{em:1}).box(0,26,.4,30,.6,.6,neon,{em:.8});
 for(const x of[-16,16])s.box(x,8,9,15.2,3.4,8,hide).box(x,17,2.8,15.2,7.4,2.4,hide2).e(x,17.6,5,1.1,1.1,.6,gold);s.box(0,3,9,31,2,7,dark);
 if(k)s.box(-4,13,14,1.5,1.5,1.5,hex('#4fa86a')).cap([-4,14,14],[-4,20,14],1.8,1.6,hex('#4fa86a'),{em:.2}).cap([-4,20,14],[-4,23.6,14],.8,.7,hex('#9fe0b0'),{em:.2});
 else s.e(6,13,13,6,.9,4,hex('#f3efe4')).e(4,14.4,13,2.6,1.6,1.8,hex('#e6a24c')).e(8,14.4,12.6,2.6,1.6,1.8,hex('#d58f3c'));return s},1);
M.kr_sofa=sofa(pink,0);M.kr_sofa2=sofa(cyan,1);
M.kr_tv=still(()=>{const s=new Clay();s.box(0,29,-3,64.1,29,1.2,plum).box(0,57.6,-.6,64.1,1,1.4,gold,{em:.25}).box(0,2,-1.6,64.1,2,1,dark).box(0,39.6,-.4,59,17,1.4,K.black).box(0,39.6,1.2,56.4,14.8,.3,hex('#151a4a'),{em:.5});
 for(const k of[-1,1])s.box(k*60.6,39.6,.8,.8,17,.8,pink,{em:1});s.box(0,8,5,46,8,6,dark).box(0,16.6,5,47,.9,6.6,iron);for(let i=0;i<9;i++)s.box(-34+i*8.4,10,11.4,2.8,1.1,.3,[pink,cyan,gold][i%3],{em:1});
 for(const x of[-14,6])s.cap([x,18.4,6],[x+9,19.6,8],1,1.1,K.black).e(x+11,20,8.4,2,2,2,K.steel,{em:.3});return s},1);
const door=open=>still(()=>{const s=base(new Clay());for(const k of[-1,1])s.box(k*25,28,-.4,1.8,28,2,gold,{em:.12});s.box(0,54,-.2,26,1.6,2.2,hex('#58ff8e'),{em:open?1:.25});
 if(open)s.box(0,26.5,-1,23,26,.4,hex('#ffdca0'),{em:.9}).box(-20,26.5,9,1.2,26,11,hide,{ry:-.3});
 else{s.box(0,26.5,-.6,23,26,1.2,hide);for(let y=0;y<4;y++)for(let x=0;x<4;x++)s.e(-15.6+x*10.4,8+y*12,.8,4.9,5.6,1.2,(x+y)%2?hide:hide2).e(-10.4+x*10.4,14+y*12,1.8,.8,.8,.6,gold);s.e(18.6,26,2.6,1.6,1.6,1.4,gold,{em:.3})}return s},1);
M.kr_door=door(0);M.kr_open=door(1);
M.kr_side=still(()=>new Clay().box(0,-9,0,32.05,12,1.4,plum).box(0,3.4,0,32.05,1,1.8,pink,{em:.75}).box(0,-20.6,.6,32.05,1,1.4,dark),1);
M.kr_end=still(()=>{const s=new Clay();s.box(0,12,-34,1.6,12,72,plum).box(0,24.6,-34,1.9,.9,72,pink,{em:.8}).box(0,56,-34,1.8,2.2,72,plum2).box(0,30,38,1.8,28,1.8,plum2).box(0,59,38,2.2,1.4,2.2,gold,{em:.4});return s},1);
M.kr_box=still(()=>{const s=new Clay();s.box(0,21,0,10,21,8,K.black).box(0,21,8.2,9,20,.4,hex('#262138'));for(const[y,r]of[[12,7.4],[29,5.6],[38,2.6]])s.e(0,y,8.6,r,r,.9,iron).e(0,y,9.4,r*.8,r*.8,.9,hex('#15121f')).e(0,y,10,r*.3,r*.3,.9,pink,{em:.5});return s},1)}

/* ---------- super items (s_) and what/* ---------- super items (s_) and what the enemies leave behind (k_) ---------- */
/* A car like half of the cars in town: something between an Aqua and a Prius. Low nose, one line up over the windscreen, the roof highest over
   the driver and then slowly down to a tail that is cut off straight, with tall lights. x is the way it faces, k: how big, o: how much it glows */
const hatch=(s,k=1,paint=hex('#eef1f6'),o)=>{
 const B=(x,y,z,a,b,c,col,q)=>s.box(x*k,y*k,z*k,a*k,b*k,c*k,col,q||o),O=(x,y,z,a,b,c,col,q)=>s.e(x*k,y*k,z*k,a*k,b*k,c*k,col,q||o),glass=hex('#1f2c46'),black=hex('#181c28'),shade=hex('#c3cad8');
 B(-1,8.4,0,24.5,3.4,10.6,paint);B(-1,5,0,22,.9,10.7,black);O(21.5,8.6,0,7,3.8,10.3,paint);O(-23.5,11.6,0,4,6.2,10.3,paint);
 for(let i=0;i<7;i++)B(23-i*2.2,11.2+i*.42,0,1.4,1.1,9.7-i*.08,paint);
 const top=x=>x>-2?23.6-Math.pow((x+2)/13.5,1.7)*9.6:23.6-Math.pow((-2-x)/22,1.6)*5.2;
 for(let x=11;x>=-23;x-=2){const y=top(x),h=(y-13)/2,w=9.4-(y-13)*.13;if(h<.5)continue;B(x,13+h,0,1.15,h,w-.5,x<-20.5?paint:glass);B(x,y+.3,0,1.2,.8,w-1.1,paint);if(x===-9||x===-19)for(const z of[-1,1])B(x,13+h,z*(w-.4),.7,h,.35,paint)}
 B(-1,13.2,0,22.5,.55,10.1,paint);for(const z of[-1,1]){B(-2,10.2,z*10.7,.35,2.8,.15,shade);B(-5,12,z*10.8,1.6,.4,.2,shade);O(8.4,15.6,z*10.6,1.7,1.4,1.2,paint)}
 for(const x of[-16,16.5])for(const z of[-1,1]){O(x,4.8,z*9.9,5.1,5.1,2.1,black);O(x,4.8,z*11.6,2.9,2.9,.7,hex('#b9c2d2'))}
 for(const z of[-1,1]){B(25,10.8,z*7.1,2,1,2.7,hex('#fff4d2'),{em:1});B(-26.4,14.4,z*9,1.2,4,1.1,K.red,{em:.95})}
 B(27.6,6.6,0,.6,1.5,6.2,black);B(28.2,8.9,0,.3,.7,1.2,hex('#5aa9f0'),{em:.6});B(-22.8,17.6,0,1.4,2.2,7.2,glass);B(-27.2,9.4,0,.4,1.3,3.6,hex('#f6f2e4'),{em:.3});return s};
M.ride={yaws:[.35,-.35,1.2,-1.2],n:1,scale:.98,make:()=>hatch(new Clay())};
/* somebody's speaker, with a strap and its lights on */
/* ---- The lid thief, what he carries off and what he leaves open ---- */
const IRON=hex('#7b86a0'),IRON2=hex('#4e5872');
/* a manhole lid. up: standing on its edge, turned by q */
const cover=(s,x,y,z,r,q=0,up=0)=>{const at=(a,d)=>up?[x+cos(a)*d,y+sin(a)*d,z]:[x+cos(a)*d,y,z+sin(a)*d];if(up)s.e(x,y,z,r,r,1.5,IRON2,{em:.1});else s.e(x,y,z,r,1.3,r,IRON2,{em:.1});
 for(let i=0;i<22;i++){const a=i/22*TAU+q,[X,Y,Z]=at(a,r*.93);s.e(X,Y,Z,1.5,1.5,1.7,IRON,{em:.2})}
 for(let i=0;i<6;i++){const a=i/6*TAU+q,[X,Y,Z]=at(a,r*.5);if(up)s.e(X,Y,Z+1.4,1.7,1.7,.6,hex('#aab6d0'),{em:.3});else s.e(X,Y+1.1,Z,1.7,.6,1.7,hex('#aab6d0'),{em:.3})}return s};
M.lid={yaws:[.5,-.5],n:8,scale:1.16,make(t){const w=hex('#e8ecf6'),k=hex('#2b3146'),v=hex('#5a6b3f');
 const s=body({leg:hex('#3a4056'),boot:hex('#2a2622'),body:k,skin:k,stride:.72,lean:.22},t);
 for(let i=0;i<5;i++)s.e(s.cx-.2,s.cy-6.4+i*3.3,0,5.5,1.75,6.9,i%2?k:w,{em:i%2?0:.12});s.e(s.cx-3.6,s.cy+1,0,3.4,8,6.4,v);                                              // a striped jumper and a vest
 s.e(s.hx-.4,s.hy+.6,0,5.2,5.8,5.1,k).e(s.hx+3.4,s.hy+1,0,1.9,1.5,3.9,K.skin).e(s.hx-1,s.hy+6,0,1.9,1.7,1.9,w);eyes(s,K.lamp,5,1.1,1.7,.95);                            // a woollen mask, and only the eyes
 const q=sin(t*TAU)*3;arm(s,1,[s.cx+9,s.cy-3+q,7.4],k,hex('#c98a5a'),2.1);arm(s,-1,[s.cx+7,s.cy-3-q,-7.4],k,hex('#c98a5a'),2.1);
 return s.cap([s.cx+9.6,s.cy-9+q,7.6],[s.cx+10.4,s.cy+10+q,7.6],1.05,1.05,hex('#aeb9d2'),{em:.2}).cap([s.cx+10.4,s.cy+10+q,7.6],[s.cx+14.6,s.cy+11.4+q,7.6],1.05,.8,hex('#aeb9d2'),{em:.2}).cap([s.cx+14.6,s.cy+11.4+q,7.6],[s.cx+14.8,s.cy+8+q,7.6],.9,.5,hex('#aeb9d2'),{em:.2})}};
/* the tout of the microbus: a cap, a leather jacket, one hand up and the fares in the other */
M.tout={yaws:[.45,-.45],n:6,scale:1.18,make(t){const j=hex('#4a3226'),u=sin(t*TAU),s=body({leg:hex('#2b3a66'),boot:hex('#e8ecf6'),body:j,skin:K.skin,stride:.12,lean:.1},t);
 for(let i=0;i<4;i++)s.e(s.cx-.3,s.cy-6+i*4.2,0,5.9,2.5,7.2,i%2?j:hex('#5d4030'));s.e(s.cx+4.6,s.cy+4,0,1.6,4.6,2,hex('#e94b5b'),{em:.1});for(const z of[-2.6,2.6])s.box(-.6,11,z*1.75,.7,8,.4,hex('#f4f6ff'),{em:.15});                         // a red scarf, and stripes down his trousers
 s.e(s.hx-.4,s.hy+3.6,0,5.6,2.7,5.5,hex('#20232e')).e(s.hx+4.4,s.hy+2.8,0,3.2,.9,4,hex('#20232e')).e(s.hx+4.2,s.hy-2.4,0,1.5,1.5+u*.5,1.9,K.black);eyes(s,K.black,4.6,.4,1.8,.8);
 arm(s,1,[s.cx+5+u*2.4,s.cy+23+u*1.6,9+u*2],j,K.skin,2.2);arm(s,-1,[s.cx+9,s.cy-1,-6.4],j,K.skin,2.2);for(let i=0;i<4;i++)s.box(s.cx+11,s.cy+1.6+i*1.2,-6.4+i*.5,3.4,.45,1.9,i%2?hex('#7fbf8a'):hex('#d98f6a'),{em:.25});return s}};
M.klid={yaws:[0],n:6,scale:1.12,make:t=>cover(new Clay(),0,12.6,0,11.4,t*TAU/6,1)};
M.lidflat=still(()=>cover(new Clay(),0,1.6,0,12.4),1.05);
/* the open well: a dark hole with a stone rim, and the snow round it has melted */
M.well=still(()=>{const s=new Clay();for(let i=0;i<30;i++){const a=i/30*TAU;s.e(cos(a)*18.4,.3,sin(a)*17,2.7,.9,2.5,i%5?hex('#59627a'):hex('#8b95ad'))}s.e(0,.5,0,16.6,.5,15.2,hex('#07080d'));for(let i=0;i<9;i++){const a=.5+i*.26;s.e(cos(a)*13.6,1,-sin(a)*12.4,2,.5,1.5,hex('#c9692c'),{em:.75})}return s},1.1);
M.speaker=still(()=>{const s=new Clay(),c=hex('#2f9e97'),d=hex('#1f6f74');s.cap([-9.5,8,0],[9.5,8,0],6.6,6.6,c,{em:.12});for(let i=0;i<8;i++)for(let j=0;j<5;j++){const q=.35+j*.5;s.e(-8.4+i*2.4,8+cos(q)*6.7,sin(q)*6.7,.75,.75,.75,(i+j)%2?d:hex('#54c9c0'))}
 for(const k of[-1,1]){s.e(k*13.4,8,0,2.6,5.4,5.4,hex('#2a3145')).e(k*15.4,8,0,1.2,3.4,3.4,K.red,{em:1});ring(s,14,5.8,(a,b)=>s.e(k*12.4,8+a,b,.9,.9,.9,hex('#ff8a3c'),{em:.8}))}
 s.box(0,8.6,6.8,3.6,1.5,.4,hex('#f4f6fb'),{em:.55});for(let i=0;i<9;i++){const q=i/8*Math.PI;s.e(-9+cos(q)*4.4,14.4+sin(q)*3.4,0,1,1,1.4,hex('#ffb13d'))}for(const x of[-6,6])s.box(x,1.6,2,1.4,1,2.6,K.black);return s},1.15,[.35]);
const find=make=>still(()=>make(new Clay()),1.5,[.35]);
M.s_taxi=still(()=>hatch(new Clay(),.72,hex('#46b4f0'),{em:.28}),1.2,[.5]);
M.s_mum=find(s=>{s.box(0,13,0,7,13,1.8,hex('#e9ecf5')).box(0,15,2,5.6,9,.3,hex('#2fb872'),{em:.85});for(const k of[-1,1])s.e(k*1.9,18.4,2.6,2.3,2.2,.8,hex('#ff5a78'),{em:1});return s.e(0,16,2.6,2.6,2.8,.8,hex('#ff5a78'),{em:1}).e(-2.8,9,2.6,1.7,1.7,.6,K.red,{em:1}).e(2.8,9,2.6,1.7,1.7,.6,K.bone,{em:1})});
M.s_card=find(s=>{s.box(0,9,0,19,7,2.4,hex('#39415c')).box(0,16.2,0,19,.8,2.6,hex('#9aa6c4')).box(-19.6,8,0,.7,9,4,hex('#c5cede')).box(3,1.4,0,9,1.2,.7,K.gold);['#ff4d6d','#58e08c','#5ab8ff'].map(hex).forEach((c,i)=>{const x=-12+i*12;ring(s,16,4.9,(a,b)=>s.e(x+a,9+b,2.8,1.2,1.2,.7,c,{em:1}));ring(s,5,2.4,(a,b,j,q)=>s.e(x+a,9+b,2.7,1.9,.8,.5,hex('#c6d2ee'),{rz:q+.6}))});return s});
M.s_salute=find(s=>{s.box(0,6.5,0,11,6.5,9,hex('#d0303c')).box(0,7,9.2,8,3.4,.3,hex('#ffcf5a'),{em:.5});for(let i=0;i<4;i++)for(let j=0;j<3;j++)s.cap([-7.8+i*5.2,12,-5.6+j*5.6],[-7.8+i*5.2,15.4,-5.6+j*5.6],1.9,1.9,hex('#f3e3c0')).e(-7.8+i*5.2,16.4,-5.6+j*5.6,1.2,1,1.2,K.black);
 const c=['#ffcf5a','#ff6b8a','#79c8ff','#8ff0b0'].map(hex);for(let i=0;i<9;i++){const q=-1.2+i*.3;s.e(sin(q)*10,19+cos(q)*7+(i%2)*2,0,1.3,1.3,1.3,c[i%4],{em:1})}return s});
M.s_silk=find(s=>{for(const k of[-1,1])for(let i=0;i<20;i++){const f=i/19;s.e(k*(2+f*13+sin(f*7)*1.4),21-f*f*19+sin(f*9)*1.6,k*2+cos(f*8)*2,2.6,1.9,3.6,i%4===1?hex('#a9dcff'):hex('#3f97ff'),{em:.4,rz:-k*f*1.1})}return s.e(0,21.4,0,4.4,2.2,3.8,hex('#8accff'),{em:.45})});

M.k_rat=find(s=>{s.e(0,8,0,8,8,8,hex('#c8e04a'));for(let i=0;i<22;i++){const q=i/22*TAU;s.e(cos(q)*7.2,8+sin(q)*4.4+cos(q*2)*2.4,4.4+Math.abs(sin(q))*1.6,1,1,1,K.bone)}return s.e(4.8,12.6,4.2,2.2,2,2,hex('#54601c')).e(1.6,14.4,3.6,1.7,1.5,1.6,hex('#54601c')).e(-5,4,4.6,1.6,1.4,1.4,hex('#54601c'))});
/* ---------- the parts you can buy for the computer (c_) ---------- */
M.c_book=find(s=>{const r=hex('#a32c3b'),g=hex('#e8b85a'),o={em:.3};s.box(0,12,0,9.6,12,.8,r,{em:.15}).box(.7,12,-2.4,8.8,11.2,1.8,hex('#efe4cb'),{em:.25}).box(0,12,-4.8,9.6,12,.7,hex('#7d2531')).box(-9.4,12,-2.4,.8,12,2.8,hex('#7d2531'));for(const k of[-1,1])s.box(0,12+k*9.6,1,7.6,.5,.3,g,o).box(k*7.4,12,1,.5,9.8,.3,g,o);return s.box(0,15.4,1.1,4.6,.7,.3,g,o).box(0,12.6,1.1,3,.6,.3,g,o).box(5.4,-.6,-2,.9,2.4,.3,hex('#79f0dc'),{em:.6})});
M.c_cpu=find(s=>{s.box(0,11,0,12,11,1,hex('#1f8a57')).box(0,11,1.6,8.4,7.8,.9,hex('#c9d3e6'),{em:.2}).box(0,12.6,2.7,5,.7,.3,hex('#5d6a88')).box(0,9.6,2.7,3.4,.7,.3,hex('#5d6a88'));for(let i=0;i<7;i++)for(const k of[-1,1])s.box(-9.6+i*3.2,11+k*9.6,1.3,.8,.7,.4,K.gold,{em:.5});return s});
M.c_cool=find(s=>{for(let i=0;i<7;i++)s.box(0,2+i*3.2,-3,10.5,.7,3.4,hex('#aab6d0'));for(const k of[-1,1])s.cap([k*5,0,-3],[k*5,23,-3],.9,.9,hex('#d98a4a'));s.box(0,11.4,1.4,10.6,10.6,.8,hex('#1b2036'));ring(s,22,9,(x,y)=>s.e(x,11.4+y,2.6,1.4,1.4,.8,hex('#4fd8ff'),{em:.9}));ring(s,7,4.6,(x,y,i,q)=>s.e(x,11.4+y,2.7,3.6,1.3,.6,hex('#dfe8fa'),{rz:q+.6}));return s.e(0,11.4,3.2,2.1,2.1,.8,hex('#4fd8ff'),{em:.6})});
M.c_psu=find(s=>{s.box(2,10,0,11.6,9.6,6,hex('#39415c')).box(2,19.8,0,11.6,.6,6.2,hex('#7683a8'));ring(s,22,7.6,(x,y)=>s.e(2+x,10+y,6.4,1,1,.6,hex('#aab6d0')));ring(s,12,4,(x,y)=>s.e(2+x,10+y,6.4,.9,.9,.6,hex('#aab6d0')));s.e(2,10,6.6,1.8,1.8,.7,hex('#ffcf5a'),{em:.7});['#ffd23f','#ff4a3c','#11131c','#ffd23f'].forEach((c,i)=>s.cap([-9,6+i*2.2,1],[-15,3+i*3.4,2],1,1,hex(c),{em:.25}));return s});
M.c_paste=find(s=>{const o={em:.25};s.cap([-3,15.6,0],[6.4,6.2,0],3.4,3.4,hex('#e6ecf8'),o).cap([-2.4,15,2.4],[4.4,8.2,2.4],1.6,1.6,hex('#8e9ab6')).cap([7.4,5.2,0],[10.4,2.2,0],1.3,.9,hex('#5ab8ff'),{em:.5}).cap([-4.6,17.2,0],[-9.4,22,0],1.5,1.5,hex('#5ab8ff'),{em:.4}).box(-10,22.6,0,4,1,2.4,hex('#5ab8ff'),{rz:.78,em:.4});return s.e(12.6,1.2,0,3.4,1.2,2.4,hex('#aeb9d2'),o)});
M.c_tower=find(s=>{s.box(0,12.4,-2,9,12,7,hex('#2a3048')).box(0,24.4,-2,9.2,.5,7.2,hex('#7683a8')).box(0,.4,-2,9.2,.5,7.2,hex('#7683a8')).box(-.4,12.4,5.2,7.4,10,.3,hex('#0d1322'));for(const y of[6.6,14.6]){ring(s,14,3.1,(a,b)=>s.e(-3+a,y+b,5.8,.8,.8,.5,hex('#ff5ad0'),{em:1}))}return s.box(3.6,17,5.7,2.2,1,.3,hex('#58e08c'),{em:1}).box(3.6,13.6,5.7,2.2,1,.3,hex('#5ab8ff'),{em:1}).box(3.6,10.2,5.7,2.2,1,.3,hex('#ffcf5a'),{em:1}).box(8.2,12.4,5.4,.5,10.6,.4,hex('#4fd8ff'),{em:1})});
M.c_ssd=find(s=>{s.box(0,10.6,0,13,9,1.6,hex('#5d6a88')).box(0,10.6,1.8,11.6,7.8,.3,hex('#1b2036')).box(-2.6,13.4,2.2,7,3,.3,hex('#ff4d6d'),{em:.6}).box(-4,7.8,2.2,5.6,.8,.3,hex('#c9d3e6')).box(-5.4,5.4,2.2,4.2,.8,.3,hex('#c9d3e6')).box(8,1,0,4,.9,1,K.gold,{em:.5});for(const k of[-1,1])for(const j of[-1,1])s.e(k*11.2,10.6+j*7.4,2.2,.9,.9,.5,K.bone);return s});
M.c_wifi=find(s=>{s.box(0,2.6,0,9,2.4,5,hex('#2a3048')).box(0,2.6,5.2,1.4,.8,.3,hex('#58e08c'),{em:1});for(const k of[-1,1])s.cap([k*6,5,0],[k*9.6,20,0],1.3,1.1,hex('#8794b8')).e(k*9.7,20.8,0,1.5,1.5,1.5,hex('#c9d3e6'));for(let j=1;j<4;j++)for(let i=0;i<=j*3;i++){const q=.75+i/(j*3)*1.64;s.e(Math.cos(q)*j*3.4,9+Math.sin(q)*j*3.6,0,1.1,1.1,.8,hex('#4fd8ff'),{em:1})}return s.e(0,9,0,1.5,1.5,1.2,hex('#4fd8ff'),{em:1})});
M.c_ram=find(s=>{for(const z of[-4,2]){const y=z<0?14:8;s.box(z<0?2:-1,y,z,14,5.4,.8,hex('#1f8a57'));for(let i=0;i<5;i++)s.box((z<0?2:-1)-10.4+i*5.2,y+.6,z+1,1.9,2.8,.4,hex('#151a2c'));for(let i=0;i<9;i++)s.box((z<0?2:-1)-12+i*3,y-4.7,z+.9,1,.8,.3,K.gold,{em:.5});['#ff4d6d','#ffcf5a','#58e08c','#5ab8ff'].map(hex).forEach((c,i)=>s.box((z<0?2:-1)-10.4+i*7,y+6,z,3.4,.9,1,c,{em:1}))}return s});
M.k_zombie=find(s=>{ring(s,18,9.4,(x,y)=>s.e(x,10+y,-.4,1.5,1.5,1.9,hex('#d9b04a')));s.e(0,10,0,9.4,9.4,1.9,hex('#e8c45c')).e(0,10,1.4,7,7,1.2,hex('#b3262f'));return s.cap([-2.6,7,2.6],[-2.6,13,2.6],.9,.9,K.bone).cap([2.6,7,2.6],[2.6,13,2.6],.9,.9,K.bone).cap([-2.6,10,2.6],[2.6,10,2.6],.9,.9,K.bone)});
M.k_bat=find(s=>{const c=hex('#4a5170'),d=hex('#7c86ab');for(let i=0;i<=16;i++){const q=Math.PI*i/16;s.e(cos(q)*8,9+sin(q)*10,0,1.9,1.9,1.9,i%4?c:d)}for(const k of[-1,1])for(let i=0;i<4;i++)s.e(k*(8+i*.7),8-i*1.9,0,2.6+i*.4,1.7,1.7,i%2?d:c,{rz:k*.4});return s});
M.k_skeleton=find(s=>{const c=hex('#ff7a1f'),d=hex('#e0600f'),st=hex('#eef6ff'),o={em:.4};s.box(0,8.6,0,8.4,8.6,2.2,c);for(const k of[-1,1])s.box(k*5.8,19.6,0,2.6,3.4,2.2,d,{rz:k*.18}).box(k*4.6,8.6,2.4,1.1,8.4,.3,st,o);
 return s.box(0,17.4,2.1,2.6,2.4,.5,K.black).box(0,4.4,2.5,8.2,1.2,.3,st,o).box(0,10.4,2.5,8.2,1.2,.3,st,o).box(0,8.6,2.6,.35,8.4,.3,d)});
M.k_hand=find(s=>{const y=hex('#ffd23f'),o={em:.25};s.box(0,8.4,0,8.6,8.2,1.1,y,o).box(0,18.4,0,4.4,3.4,1.1,y,o).e(0,19.4,1.2,2,2,.9,hex('#c98f1a')).e(0,19.4,2,1,1,.6,K.black);
 return s.cap([1.6,13.6,1.6],[-3.6,7.6,1.6],.95,.95,K.black).cap([-3.6,7.4,1.6],[4.4,7.4,1.6],.95,.95,K.black).cap([2,10.6,1.6],[2,3,1.6],.95,.95,K.black)});
M.k_ghost=find(s=>{const g=[hex('#a4978a'),hex('#7f746b'),hex('#d2c7b8')];for(let i=0;i<15;i++)s.e(sin(i*1.9)*2.4,2.6+i*1,cos(i*2.3)*2.4,6,2.2,5.6,g[i%3],{em:.12});s.box(0,19.4,0,6.6,1.9,6.2,hex('#b9c3d6')).box(0,21.6,0,5.4,.6,5,hex('#8a94aa'));for(const k of[-1,1])s.e(k*2.4,10.4,6.9,1.2,1.7,.8,K.black);return s.e(-5.4,12,4.4,.9,5,.7,K.bone,{em:.5})});
M.k_spider=find(s=>{s.box(0,12,0,6.4,6.4,3.6,K.bone).box(0,12,3.8,4.6,4.6,.4,hex('#c8cfdf'));for(const k of[-1,1])s.cap([k*3,18,0],[k*3,24,0],1.3,1.2,K.gold);for(let i=0;i<20;i++){const f=i/19;s.e(sin(f*8)*8*f,6-f*5,cos(f*8)*5*f,1.4,1.4,1.4,hex('#c9564a'))}return s.e(-1.8,12.6,4.4,.9,1.2,.5,K.black).e(1.8,12.6,4.4,.9,1.2,.5,K.black)});
M.k_pumpkin=find(s=>{s.box(0,3,-.6,4,4.4,1,hex('#6b4329')).box(0,23,-.6,4,4.4,1,hex('#6b4329')).e(0,13,0,9.6,9.6,1.8,K.gold).e(0,13,1.1,7.9,7.9,1.3,hex('#f6f2e6'),{em:.15});ring(s,12,6.2,(x,y,i)=>s.e(x,13+y,2.2,i%3?.7:1.1,i%3?.7:1.1,.5,K.black));return s.e(0,13,2.6,1,1,.5,K.red).e(10.2,13,0,1.2,1.7,1.2,K.gold)});
M.k_ghoul=find(s=>{for(let i=0;i<64;i++){const f=i/63,q=f*TAU*3.2,r=11-f*5.6;s.e(cos(q)*r,1.6+f*8,sin(q)*r*.75,1.5,1.4,1.5,i%5?hex('#d8433f'):hex('#ffd58a'))}return s.cap([5,10,0],[11,17,2],1.4,1.2,hex('#d8433f')).e(12,18.6,2,2.2,2.6,1.1,K.steel)});
M.k_knight=find(s=>{s.box(0,8.6,0,13,8,4,hex('#30364c')).box(0,17.2,0,13,.7,4.2,hex('#7683a8')).box(0,9.6,4.2,10.6,5,.3,K.black);const o={em:1},c=hex('#ff4a3c');s.box(4.6,13.4,4.7,2.4,.6,.3,c,o).box(4.6,5.8,4.7,2.4,.6,.3,c,o);for(const k of[-1,1])s.box(4.6+k*2.6,9.6,4.7,.6,3.2,.3,c,o);return s.box(-4.4,5.8,4.7,3,.45,.3,hex('#8e2b26'),{em:.7}).box(-8.8,2.6,4.6,1.2,.7,.3,hex('#58e08c'),o)});
M.k_vampire=find(s=>{for(let i=0;i<11;i++)s.e(0,1.4+i*1.35,0,1.4+Math.min(i,3)*.5+(i%2?0:.9),.9,1.4+Math.min(i,3)*.5+(i%2?0:.9),i%2?hex('#77819a'):hex('#cfd8e6'));return s.e(0,18.6,0,7.4,3.2,6.4,hex('#dfe6f0')).box(0,21.4,0,4.6,.7,.9,K.black).box(0,21.4,0,.9,.7,4,K.black)});
M.k_hound=find(s=>{s.box(0,11.6,0,8,11.2,.7,hex('#f1e7c8'),{rz:-.16});for(let i=0;i<4;i++)s.box(.9-i*.55+(i%2)*.8,16-i*3.6,.9,5-(i%3),.6,.25,hex('#7a6a4c'),{rz:-.16});return s.e(-1.8,3.4,.9,1.8,1.8,.4,K.black).box(2.2,20.4,.9,6.4,1.4,.3,hex('#2f6fc0'),{rz:-.16})});
M.k_snap=find(s=>{const r={rz:-.1};s.box(0,11,0,10.4,11,.7,hex('#f3ead2'),{em:.12,...r}).box(.4,12.8,.9,8.6,7.6,.3,hex('#6f86a8'),{em:.2,...r}).box(.1,8,1.2,8.6,2.6,.3,hex('#dfe6f0'),{em:.15,...r});for(let i=0;i<4;i++){const c=['#337a60','#4568ae','#c9932f','#aebbdc'].map(hex)[i];s.e(-5.6+i*3.8,11-i*.36,1.8,1.4,2.8,.6,c,{em:i>2?.75:.15}).e(-5.6+i*3.8,14.4-i*.36,1.8,1.2,1.3,.6,i>2?K.pale:K.skin,{em:i>2?.75:.1})}return s.box(6.4,17,1.4,1.5,2,.3,hex('#4a4f66'),r)});
M.k_widow=find(s=>{s.box(0,6,0,12.5,6,6.6,hex('#b2543f'));for(let i=0;i<3;i++)s.e(-7.4+i*7.4,6,6.5,2.3,2.6,.7,hex('#ffb13d'),{em:.95});for(let i=0;i<7;i++)s.e(-9+i*3,12.2+(i%2),-1+(i%3),2.4,1.1,2.4,i%3?hex('#3b3230'):hex('#ff8a3c'),i%3?{}:{em:.8});return s.e(-9,17,0,1,1.8,1,hex('#b9ada0')).e(4,18.4,0,1,2,1,hex('#b9ada0'))});
M.k_meter=find(s=>{s.box(0,2.2,0,12.4,2.2,6.4,hex('#2c3042')).box(0,10,0,11.4,5.8,4.4,hex('#ffe08a'),{em:.8}).box(0,16.4,0,9.6,.9,3.6,hex('#c99a2e'));for(let i=0;i<4;i++)s.box(-6.6+i*4.4,10,4.6,1.5,3.4,.3,hex('#2a2f45'));return s.cap([-8,2,5],[-14,1,8],.9,.8,K.iron).cap([-14,1,8],[-17,3,9],.8,.7,K.iron).e(-17.6,3.6,9.2,1.3,1.3,1.3,hex('#d9b04a'))});
M.k_hare=find(s=>{const f=hex('#b59a7c'),d=hex('#8f7558');s.e(0,7,0,10.4,6.4,8,f).e(0,5,6,8.6,3.6,3.4,hex('#d9c4a4')).e(0,2.4,1,9.4,2,7.4,d);for(const k of[-1,1])s.cap([k*5,11,0],[k*8.4,25,0],3,2.1,f).cap([k*5.2,13,1.8],[k*8,23.4,1.6],1.4,1,hex('#f0c9c0'));return s});
M.k_lid=find(s=>{const c=hex('#aeb9d2'),o={em:.3};s.cap([-9,3,0],[4,17,0],1.7,1.7,c,o);for(let i=0;i<9;i++){const a=2.3-i*.42;s.e(8+cos(a)*4.8,18+sin(a)*4.8,0,1.7,1.7,1.7,c,o)}return s.cap([-13,3.4,0],[-6,2.4,0],1.9,1.9,hex('#8a5a34')).e(-9.4,2.4,0,2.4,2.4,2.4,hex('#a8703f'))});
M.k_mimic=find(s=>{const r={rz:-.16,em:.3};s.box(1,11,0,11.4,7.6,.8,hex('#ffcf5a'),r).e(-7.6,14.4,1,1.7,1.7,.5,K.black);for(let i=0;i<3;i++)s.box(2.4,14.6-i*3,1.1,6.4-i,.8,.3,hex('#8a3a2c'),{rz:-.16});for(let i=0;i<5;i++)s.cap([-4+i*3.4,3.6-i*.5,.6],[-3.6+i*3.4,1-i*.5,.6],1.2,.3,hex('#f4f6ff'),{em:.3});let q=[-7.6,14.4,1.4];for(let i=1;i<6;i++){const n=[-7.6-i*1.2,14.4+i*1.9+sin(i)*.8,1.4];s.cap(q,n,.6,.6,hex('#e94b5b'));q=n}return s});
M.k_singer=find(s=>s.cap([-9,4,0],[5,12.4,0],2,2.9,K.black).cap([-3,7.6,0],[-1,8.8,0],2.9,2.9,K.gold,{em:.3}).e(8,14.4,0,5,5,5,K.steel,{em:.35}).cap([5.6,12.8,0],[6.4,13.2,0],5,5,K.iron));
M.k_conductor=find(s=>{const c=K.steel,o={em:.2};s.cap([-9,4,0],[5,9.6,0],1.8,1.8,c,o).cap([-9,17,0],[5,11.6,0],1.8,1.8,c,o).e(5,10.6,0,3.2,3.2,2.2,K.iron).e(5,10.6,2,1.2,1.2,.8,K.gold,{em:.5}).box(11,13.4,0,5.4,1.6,2.2,c,{...o,rz:.12}).box(11,7.8,0,5.4,1.6,2.2,c,{...o,rz:-.12});return s.box(12.6,10.6,0,4.6,.5,5.4,hex('#ff8fa6'),{em:.35}).e(12,11.4,2.4,.9,.5,.9,K.black)});
M.k_count=find(s=>{const c=hex('#7a4a33'),d=hex('#96603f');s.box(0,3,0,5.6,3,3.4,hex('#5c4638')).e(0,10,0,6.2,6,3.2,c);for(let i=0;i<4;i++){const x=-4.4+i*2.95,h=20.6-Math.abs(i-1.4)*1.5;s.cap([x,12,0],[x*1.3,h,.4],1.7,1.4,i%2?c:d)}return s.cap([5,8,.6],[10.6,13.4,1.4],1.8,1.5,d).e(0,9.4,3,2.2,2.2,.5,d)});

/* ---------- what you can hold: a_ for the choice screen, then what flies ---------- */
const HUE=['#ff4d6d','#ffb13d','#e8f04a','#58e08c','#5ab8ff','#b07cff'].map(hex),SILVER=hex('#d5deee');
M.a_shovel=find(s=>{s.box(0,3,0,20,2.2,9,hex('#4a5476'));for(let r=0;r<4;r++)for(let i=0;i<12;i++)if(r<3||i<2||i>9)s.box(-17+i*3.1,6.1,-6+r*3.9,1.25,1,1.5,hash(i,r,3)<.16?HUE[(i+r)%6]:hex('#dfe5f2'),hash(i,r,3)<.16?{em:.8}:{});return s.box(-1.4,6.1,5.7,9.6,1,1.5,hex('#dfe5f2')).cap([0,4,-9],[4,7,-16],.9,.9,hex('#8a93ad'))});
M.a_whip=find(s=>{for(let i=0;i<34;i++){const f=i/33;s.e(-17+f*20+sin(f*9)*3.4,2+f*17*sin(f*3.1),-6+cos(f*9)*6,1.15,1.15,1.15,hex('#9aa6c4'))}return s.e(9,6,3,9.4,5.4,6.4,hex('#e4e9f4')).e(12.4,9.6,3,4.6,2.4,.5,hex('#6d7694')).e(14.6,9.7,3,1.7,1.7,1,K.red,{em:.9}).e(3,6.5,3,4,3.6,5.4,hex('#c4cde0'))});
/* an ankle bone of a sheep: a waist, two shoulders, and a hollow on one side */
const shagai=(s,x,y,z,c,o={})=>{const q=o.rz||0,R=RZ(q),at=(a,b,d,...r)=>{const v=app(R,[a,b,d]);s.e(x+v[0],y+v[1],z+v[2],...r)};at(0,0,0,5.6,3.5,3.4,c,o);for(const k of[-1,1]){at(k*4.6,1.7,1.7,2.5,2.3,2,c,o);at(k*4.6,1.7,-1.7,2.5,2.3,2,c,o);at(k*4.8,-1.7,0,2.3,2,2.9,c,o)}at(0,2.6,2.3,2.5,1.3,1.1,hex('#a88f6c'),o);return s};
const IVORY=hex('#f3e7cc');
M.a_bones=find(s=>{shagai(s,-8,4.6,3,IVORY);shagai(s,8,4.8,4,hex('#d8433f'),{rz:.25});shagai(s,1,14,-1,IVORY,{rz:-.35});return s});
M.a_candle=find(s=>{for(let i=0;i<9;i++)s.e(-13+i*2,1+i*1.9,0,3.1,3.1,3.1,i%3?K.red:K.gold);s.e(4.6,18.4,0,2.7,2.7,2.7,K.black).e(6.4,20,0,1.9,1.9,1.9,K.lamp,{em:1});[[11,23,3.3],[17,25.4,2.7],[20,31,2.2]].forEach(([x,y,r],i)=>{s.e(x,y,0,r,r,r,HUE[[0,3,4][i]],{em:1});for(let k=0;k<4;k++)s.e(x-2.2-k*1.4,y-2-k*1.1,0,.7,.7,.7,K.lamp,{em:1})});return s});
M.a_laser=find(s=>s.cap([-14,2,2],[-4,12.4,1],3.8,3.8,hex('#6a76a0'),{em:.1}).e(-8.4,10.4,3.6,1.9,1.4,1.6,K.red,{em:.8}).cap([-4,12.4,1],[-2,14.4,1],4,2.8,SILVER,{em:.1}).cap([-1,15.6,1],[11.6,28,0],1.4,1.4,hex('#7dff5e'),{em:1}).e(12.6,29,0,4,4,3,hex('#c9ffb8'),{em:1}));
const cd=(s,y,tilt,t=0,r=12)=>{for(let j=0;j<4;j++){const q=3.6+j*(r-3.6)/3.4;for(let i=0;i<34;i++){const a=i/34*TAU,g=Math.floor(((a/TAU*2+t+j*.04)%1)*12),c=g<6?HUE[g]:SILVER;s.e(cos(a)*q,y+sin(a)*q*sin(tilt),sin(a)*q*cos(tilt),1.8,.8+sin(tilt),1.8,c,{em:g<6?.5:.12})}}return s};
M.a_disc=find(s=>cd(cd(s,4,.1,.3),16,1.15,0,11.4));
M.bones={yaws:[0],n:6,scale:1.3,make:t=>shagai(new Clay(),0,6,0,IVORY,{rz:t*TAU,em:.18})};
M.disc={yaws:[0],n:6,scale:1,make:t=>cd(new Clay(),5,.16,t)};
M.mouse=still(()=>new Clay().e(0,5,0,8,4.4,5.4,hex('#eef2fa'),{em:.2}).e(3.4,8.4,0,3,1.6,.5,hex('#6d7694')).e(5,8.2,0,1.5,1.5,.9,K.red,{em:1}),1,[TAU/4,.62,0,-.62,-TAU/4,TAU/2]);

/* ---------- New Year's Eve, open doors, and home ---------- */
/* the drunk guys, dressed for the night: a paper hat and a sparkler */
M.party={...M.zombie,make(t){const s=M.zombie.make(t),c=['#ff4d6d','#ffcf5a','#58c8ff'].map(hex),q=sin(t*TAU),x=s.cx+15,y=s.cy+3-q*3;
 for(let i=0;i<8;i++)s.e(s.hx-.8-i*.5,s.hy+6+i*2,0,5-i*.58,1.4,5-i*.58,c[i%3],{em:.32});s.e(s.hx-5,s.hy+22,0,2,2,2,K.bone,{em:.7}).cap([x,y,-7],[x+1.5,y+10,-7],.5,.5,K.iron);
 for(let i=0;i<9;i++){const a=i/9*TAU+t*TAU;s.e(x+1.5+cos(a)*(2+i%3*1.5),y+11+sin(a)*(2+i%3*1.5),-7,.9,.9,.9,i%2?K.lamp:K.bone,{em:1})}return s}};
/* the way into an apartment block, unlocked and locked */
const entry=open=>still(()=>{const s=new Clay(),w=hex('#c3c6d0'),d=hex('#6b4a38');s.box(0,29,-8,18,29,8,w).box(0,59.4,-7,20.5,1.8,11,hex('#7f879c')).box(0,62,-7,20,1.4,10.5,SNOW).e(-7,64,-5,9,2,7,SNOW);
 if(open)s.box(0,23,.6,11.6,23,.5,hex('#ffdca0'),{em:.95}).box(-3,8,1.2,5,.7,.4,hex('#c98f4a'),{em:.5}).box(-2,14,1.2,6,.7,.4,hex('#c98f4a'),{em:.5}).box(17,23,8,.9,22.6,8.6,d,{ry:.35});
 else s.box(0,23,.6,11.6,23,.7,d).box(0,30,1.4,8.4,.6,.3,hex('#4f3629')).box(0,16,1.4,8.4,.6,.3,hex('#4f3629')).e(8,23,1.8,1.2,1.2,1.2,K.gold);
 return s.box(0,51,1.2,5.4,2.6,.6,hex('#3f74b8'),{em:.2}).e(0,55,3.4,2.8,1.7,2,open?K.lamp:K.iron,{em:open?1:0})},1.12);
M.entry=entry(1);M.entryshut=entry(0);
/* the way into the karaoke, with tubes round the door, and after closing time */
const den=on=>still(()=>{const s=new Clay(),w=hex('#5a3f6e'),pink=hex('#ff4fae'),cyan=hex('#46dcff'),o=k=>({em:on?k:0});s.box(0,33,-8,24,33,8,w).box(0,67,-7,26,1.8,11,hex('#7f879c')).box(0,69.6,-7,25.6,1.3,10.5,SNOW).e(9,71.4,-5,10,2,7,SNOW);
 s.box(0,59,1,22.6,6.4,1.6,hex('#1c1430')).box(0,52,1.4,22.6,.8,.8,pink,o(1));for(const k of[-1,1])s.box(k*13.8,24,1.2,.9,24,.9,cyan,o(1)).box(k*16.4,25.5,1.2,.7,25.5,.7,pink,o(1)).box(k*7,24,.8,6.2,23.4,.8,hex(on?'#a83256':'#4c2f42'),{em:on?.25:0});
 for(let i=0;i<4;i++)for(const k of[-1,1])s.e(k*7,8+i*11,1.8,3.8,4.4,.9,hex(on?'#c44a6c':'#5a3a4c'),{em:on?.2:0});return s.box(0,1,9,13,.7,8,hex('#8e1c34')).e(1.6,24,2.4,1,1.6,1,K.gold)},1.12);
M.entrysong=den(1);M.entrydark=den(0);
/* the last picture: three chairs seen from behind, and the computer */
const chair=s=>{const w=hex('#8a5f3c'),w2=hex('#a97a4e');for(const z of[-1,1]){s.cap([-8,0,z*8.4],[-8,34,z*8.4],1.5,1.4,w).cap([8,0,z*8.4],[8,15,z*8.4],1.5,1.4,w)}s.box(0,15.6,0,9.4,1.5,9.8,w2);for(let i=0;i<3;i++)s.box(-8.6,22+i*5,0,1,1.6,9,w2);return s};
const sat=(c,c2,head)=>still(()=>{const s=new Clay();for(let i=0;i<5;i++)s.e(1.4,19+i*4.3,0,6.4,2.8,8.4-Math.max(0,i-3)*1.6,i%2?c:c2);for(const k of[-1,1])s.cap([1.4,35,k*7],[6,25,k*10.4],3,2.6,c).cap([6,25,k*10.4],[13,25,k*7],2.5,2.2,c2);s.e(2.6,46,0,4.6,5.2,4.6,K.skin);head(s);return chair(s)},1.15,[-TAU/4]);
M.sit0=sat(hex('#337a60'),hex('#28614d'),s=>s.e(1.4,46.4,0,6,6.6,6,hex('#efe8d8')));
M.sit1=sat(hex('#4568ae'),hex('#38558f'),s=>s.e(2.4,49,0,5.1,3.6,5,K.red).e(2.4,53,0,1.7,1.7,1.7,K.bone));
M.sit2=sat(hex('#c9932f'),hex('#a87a26'),s=>s.e(2.2,48.8,0,5.3,3.9,5.2,hex('#3a4258')));
M.sit_four=sat(hex('#4b5578'),hex('#3b4463'),s=>s.e(1.4,46.4,0,6,6.6,6,hex('#6a769c')).e(1.6,38.6,0,5.6,2.2,6.4,K.amber,{em:.3}));
M.sit_dog=still(()=>{const s=new Clay(),c=hex('#d8a86c'),d=hex('#7d5c3c');s.e(1,24,0,6,9,6.4,c).e(2,32.4,0,4.4,2,4.8,K.red).e(2.6,38,0,5,5,5.2,c);for(const k of[-1,1])s.e(2.4,43.4,k*3.4,1.5,3.4,1.5,d).e(3,18,k*4,5,2.4,2.4,c);return chair(s.cap([-5,19,2],[-9,28,5],1.5,1.1,d))},1.15,[-TAU/4]);
M.chair=still(()=>chair(new Clay()),1.15,[-TAU/4]);

/* the ovoo on Tasgan Hill: stones people brought one at a time, a branch, and blue scarves */
M.ovoo=still(()=>{const s=new Clay(),st=['#9aa3b8','#7f889e','#b7bfd0','#6d758a'].map(hex),bl=hex('#3f8fe8'),bl2=hex('#7fbcff');
 for(let i=0;i<150;i++){const f=Math.pow(i/150,.8),r=(1-f)*33+1.5,q=hash(i,2,5)*TAU,d=r*Math.sqrt(hash(i,4,5)),k=4.8-f*2+hash(i,6,5)*1.8;s.e(cos(q)*d,2+f*30+hash(i,7,5)*2,sin(q)*d*.86,k,k*.72,k*.86,i%9===0?SNOW:st[i%4],{ry:q,rz:(hash(i,8,5)-.5)*.6})}
 s.cap([0,28,0],[1,74,0],1.9,1.2,K.wood);for(const[a,b,l,r]of[[46,1,16,.7],[54,-1,15,.9],[62,1,11,.8],[38,-1,18,.5]])s.cap([.6,a,0],[b*l,a+l*r,b*2],1.1,.6,K.wood);
 for(let k=0;k<9;k++){const y=34+k*4.6,q=k*2.2;s.e(.5,y,0,2.7,1.5,2.7,k%2?bl:bl2,{em:.3});for(let i=0;i<8;i++)s.e(1+cos(q)*(2+i*2.1),y-i*1.5+sin(i*.9+k)*1.3,sin(q)*(2+i*1.7),2,1.15,.9,i%3?bl:bl2,{em:.3})}
 for(const[a,b,l,r]of[[46,1,16,.7],[54,-1,15,.9],[38,-1,18,.5]])for(let i=0;i<7;i++)s.e(b*l*.9-b*i*.3,a+l*r-2-i*2.2,b*2+sin(i)*.8,1.3,1.5,.8,i%2?bl:bl2,{em:.35});
 return s.e(0,.8,6,38,1.8,14,SNOW)},1.3);
UB.pieces(M,{Clay,still,hex});

/* The decoy and its evolved form, and what else lies in the snow piles */
const snowman=head=>()=>{const s=new Clay();s.e(0,9,0,11,9.6,10.4,SNOW).e(0,23,0,8,7.4,7.6,SNOW2);if(head)s.e(0,34.6,0,6.2,6,6,SNOW);
 for(const k of[-1,1]){if(head)s.e(4.6,36.2,k*2.4,1.2,1.4,1.2,K.black);s.cap([0,25,k*7],[3,31,k*15],.8,.6,K.wood).cap([2.2,29.6,k*13],[6,31.6,k*15],.6,.5,K.wood)}
 for(let i=0;i<3;i++)s.e(7.6,20+i*3.6,0,1,1,1,K.black);
 if(head)s.cap([5.6,34.4,0],[11.6,33.8,0],1.4,.4,hex('#ff8a3c'),{em:.3});s.e(0,29.4,0,6.8,1.9,6.8,K.red).cap([4,28.6,3],[6.4,20.6,4.4],1.7,1.5,K.red);
 return head?s.box(0,41.6,0,4.6,3.2,4.6,hex('#5a86c9')).box(0,44.9,0,5.2,.6,5.2,hex('#9cc0f0')):s};
const winterman=head=>()=>{const s=new Clay(),c=hex('#2f62c4'),w=hex('#f2f6ff');s.cap([0,4,0],[0,30,0],12.4,7.4,c,{em:.12}).e(0,2.6,0,13.2,2.6,12.6,w).e(0,17,0,10.6,1.7,10.2,K.gold,{em:.3});
 for(let i=0;i<6;i++)s.e(10.4-i*.75,5.4+i*4,0,1.7,2.3,1.9,w);
 for(const k of[-1,1])s.cap([0,29,k*7],[7,21,k*12],3.4,2.9,c,{em:.12}).e(7.6,20.2,k*12.4,3.1,2.6,3.1,w);
 if(head){s.e(0,39,0,6.2,6.2,6,K.skin).e(4.2,31.6,0,4.6,8.4,5.2,w).e(5.6,37.4,0,1.8,1.6,3.8,w);for(const k of[-1,1])s.e(5.4,40.8,k*2.3,.9,1,.9,K.black);
  s.e(0,44,0,7.2,2.1,7,w).e(-.6,48,0,5.8,4.4,5.6,c,{em:.12}).e(-1,52.4,0,2.1,2.1,2.1,w)}
 return s.cap([9,0,13],[9,50,13],1,1,hex('#c9dcff')).e(9,52.6,13,3.4,3.4,3.4,hex('#8fe3ff'),{em:1})};
M.snowman=still(snowman(1),1.15,[.62]);M.snowman0=still(snowman(0),1.15,[.62]);M.winterman=still(winterman(1),1.2,[.62]);M.winterman0=still(winterman(0),1.2,[.62]);
M.wallet=still(()=>{const s=new Clay().box(0,6.4,0,10.4,6.4,2.2,hex('#7a4a2c')).box(0,6.4,2.3,9.2,5.2,.3,hex('#94603a')).box(7.4,6.6,2.8,3,1.9,.5,hex('#5c3720')).e(6.6,6.6,3.5,.9,.9,.5,K.gold,{em:.5});['#7fd39a','#8db6ff','#ff9fb0'].map(hex).forEach((c,i)=>s.box(-3+i*3,13.6+i*1.5,-.8+i*.6,7,3,.3,c,{em:.3,rz:.1-i*.12}));return s},1.15);
M.cone=still(()=>{const s=new Clay().cap([0,0,0],[0,13,0],.9,5.4,hex('#d9a050'));for(let i=0;i<9;i++){const q=i*2.4,y=3+i*1.2;s.e(cos(q)*(y*.36+1),y,sin(q)*(y*.36+1),.8,.8,.8,hex('#a8742f'))}
 for(let i=0;i<26;i++){const f=i/25,q=f*TAU*2.6,r=5.2*(1-f*.86);s.e(cos(q)*r,14.6+f*10.6,sin(q)*r,2.9-f*1.2,2.1,2.9-f*1.2,i%7===3?hex('#ff9fb8'):hex('#fff4e2'),{em:.22})}return s},1.15);
M.bucket=still(()=>{const s=new Clay(),c=hex('#c9d3e2');for(let j=0;j<6;j++)for(let i=0;i<20;i++){const q=i/20*TAU,r=6+j*.62;s.e(cos(q)*r,1.4+j*2.3,sin(q)*r,1.5,1.6,1.5,j===4?hex('#4f8fe0'):c)}s.e(0,13,0,8.2,1.3,8.2,hex('#9fe0ff'),{em:.6});
 for(let i=0;i<9;i++){const q=i*2.1;s.e(cos(q)*(3+i*.5),16+i*1.5,sin(q)*(3+i*.3),1.7-i*.1,1.9-i*.1,1.7-i*.1,i%2?hex('#e8f7ff'):hex('#a9dcff'),{em:.6})}return s},1.1);
/* what the kiosk sells */
const good=make=>still(()=>make(new Clay()),1.15,[.35]);
M.g_tea=good(s=>{for(let j=0;j<6;j++)ring(s,20,4.6+j*1.15,(x,z,i)=>s.e(x,2.4+j*1.7,z,1.7,1.5,1.7,j===3&&i%2||j===4&&i%4===0?hex('#3f7fd6'):hex('#f1f5ff'),{em:.1}));
 s.e(0,1,0,5,1.2,5,hex('#dfe6f4')).e(0,10.4,0,9.4,1.2,9.4,hex('#d9a878'),{em:.35}).e(-2,11,2.4,3.4,.5,2,hex('#f0cda4'),{em:.45});
 for(const k of[-4,1,5])for(let i=0;i<5;i++)s.e(k+sin(i*1.5+k)*1.5,14+i*2.4,0,1.3-i*.12,1.5,1,hex('#dbe9ff'),{em:.55});return s});
M.g_news=good(s=>{s.box(0,12,-1.6,12.4,10.4,.9,hex('#cfc8b4'),{rz:.09}).box(0,12,0,12.4,10.4,.9,hex('#f4efe0'),{em:.18,rz:-.05}).box(.8,19,1.1,10.4,2.2,.3,hex('#d23c48'),{em:.35,rz:-.05}).box(-5,11.4,1.1,4.6,4.2,.3,hex('#6d7da6'),{rz:-.05}).e(-5.6,10.8,1.5,1.8,2.6,.3,hex('#2b3350'));
 for(let i=0;i<4;i++)s.box(5.2,15-i*2.4,1.1,4.6-(i%2),.55,.3,hex('#4a4f66'),{rz:-.05});for(let i=0;i<2;i++)s.box(-.6,5-i*2.2,1.1,10-i*2,.55,.3,hex('#4a4f66'),{rz:-.05});return s});
M.g_sausage=good(s=>{const c=hex('#c4513a'),h=hex('#ee9172');for(const[y,z]of[[14.6,-3],[7,2.6]]){let q=null;for(let i=0;i<=8;i++){const f=i/8*2-1,p=[f*11,y+f*f*3.6,z];if(q)s.cap(q,p,3.7,3.7,c,{em:.12});q=p}
  for(let i=0;i<6;i++){const f=i/5*1.5-.75;s.e(f*11,y+f*f*3.6+1.7,z+3,1.3,.6,.5,h,{em:.3})}for(const k of[-1,1])s.cap([k*13.6,y+4.6,z],[k*16.4,y+6.6,z],1.1,1.7,hex('#e9d9b8'))}return s});
M.g_ticket=good(s=>{const r={rz:.12};s.box(0,11,0,15,8.6,.8,hex('#ffcf5a'),{em:.25,...r}).box(0,11,.9,13.4,7,.25,hex('#fff3cf'),{em:.25,...r}).box(-.8,16.2,1.3,13.2,1.7,.25,hex('#e0424f'),{em:.45,...r});
 ['#ff4d6d','#2fae6e','#3f7fd6'].map(hex).forEach((c,i)=>s.e(-8+i*8,9+i*.95,1.4,3.1,3.1,.7,c,{em:.55}).e(-8.8+i*8,9.9+i*.95,2,1,1,.4,K.bone,{em:.8}));
 for(let i=0;i<7;i++)for(const k of[-1,1])s.e(k*15,4+i*2.3+k*1.8,.4,.9,.9,1,hex('#2a2f45'));return s});
M.g_units=good(s=>{const r={rz:-.12};s.box(0,11,0,14.4,9.2,.8,hex('#2f6fe0'),{em:.3,...r}).box(0,17.6,.9,14.2,1.9,.25,hex('#79c8ff'),{em:.5,...r}).box(-7.4,12,1.1,3.6,3,.5,K.gold,{em:.4,...r}).box(-7.4,12,1.7,.4,3,.2,hex('#a8742f'),r).box(-7.4,12,1.7,3.6,.4,.2,hex('#a8742f'),r);
 for(let i=0;i<4;i++)s.box(1.6+i*3.2,8.2+i*1.1-i*.38,1.2,1.1,1.6+i*1.5,.4,hex('#7dffb0'),{em:.9});return s.box(-1,4.4,1,9.4,1.1,.25,hex('#dfe6f4'),{em:.3,...r})});
M.g_fizz=good(s=>{const c=hex('#1f7a4a');s.cap([0,3.4,0],[0,13,0],5,5,c,{em:.12}).cap([0,13,0],[0,22,0],4.6,2,c,{em:.12}).cap([0,21,0],[0,26,0],2.3,2.1,K.gold,{em:.4}).box(0,8.6,4.6,4.2,3.4,.6,hex('#f6ecd2'),{em:.25}).e(0,8.8,5.4,1.7,1.7,.4,K.red,{em:.5});
 s.cap([7,32,0],[9.4,34.6,0],1.7,2.1,hex('#d9a878'));for(let i=0;i<12;i++){const f=i/11;s.e(sin(i*2.3)*(1.2+f*5),27+f*8,cos(i*1.7)*2,1.7-f*.5,1.6-f*.4,1.4,i%3?hex('#fff8e6'):hex('#ffe9a8'),{em:.6})}return s});
/* pictures for the level-up cards. a_: what fights (the ones you can hold are further up), p_: what helps, x_: the small extras */
const GREY=hex('#8e9ab8'),INKY=hex('#2a3048'),PALE=hex('#eef3ff'),GLOW={em:1};
M.a_salt=good(s=>{const c=hex('#e6efff'),d=hex('#b4c9f2');for(const[x,y,z,r]of[[-8,6.6,2,7],[8,6.6,1,7],[0,6.4,-6,6.6],[0,17.4,0,7]]){s.e(x,y,z,r,r,r,c,{em:.12});for(let i=0;i<5;i++)s.e(x+cos(i*2.1)*r*.62,y+sin(i*1.7)*r*.55,z+r*.72,1.3,1,.8,d,{em:.2})}return s});
M.a_lantern=good(s=>{for(let i=0;i<7;i++)s.e(2+i*2.1,17+i*1.1,-1,2+i*.5,2.6+i*1.5,1.5,i<3?hex('#fff6d0'):hex('#ffd97a'),GLOW);s.box(-7,12.6,1,6.8,13,1.7,hex('#3d6fe0'),{em:.25}).box(-7,12,2.8,5.6,10.6,.3,hex('#7fb0ff'),{em:.35});for(let i=0;i<3;i++)for(let j=0;j<3;j++)s.box(-10.6+i*3.6,6+j*3.8,3.2,1.1,1.1,.2,[HUE[1],HUE[3],PALE][(i+j)%3],{em:.6});return s.e(-1.4,22,2.8,2.9,2.9,1.2,hex('#fffbe8'),GLOW)});
M.a_crows=good(s=>{const b=hex('#aebbdc'),w=hex('#66749e');s.cap([-9,8.6,0],[-15,3.6,0],3.2,2.2,w).e(-2,11.4,0,9.4,7,5.4,b,{rz:.5}).cap([4,15,0],[6.4,22,0],5,4,hex('#2fbf8c'),{em:.3}).e(7,25.4,0,4.7,4.5,4,hex('#8f9cc4')).cap([11,25,0],[15,23.4,0],1.7,1,hex('#ffb13d'),{em:.6}).e(8.4,26.6,3.6,1.4,1.4,.8,hex('#ff5a3c'),GLOW);
 s.e(-4.4,11.6,4.4,7.4,4.4,1.8,w,{rz:.5});for(const k of[0,1])s.cap([-9+k*4,8+k*1.6,6],[-3+k*4,12.6+k*1.8,6],1,1,hex('#dbe4f8'),{em:.15});for(const x of[-2.4,3])s.cap([x,6,1],[x+.6,1,1],1.1,1.1,hex('#ff8f6b'),{em:.3}).cap([x+.6,1,1],[x+3.4,.8,1],.9,.7,hex('#ff8f6b'),{em:.3});return s});
M.a_bell=good(s=>{const c=hex('#e23b4b');s.box(0,7,0,13.4,4,6,c,{em:.12}).box(0,13,0,7.6,3.2,5.4,hex('#b52a3a')).box(0,13,5.5,6.2,2.2,.3,hex('#9fd4ff'),{em:.5});for(const k of[-1,1])s.e(k*7.6,3,5.6,3.3,3.3,1.4,K.black).e(k*7.6,3,6.8,1.5,1.5,.6,SILVER).e(k*12,8,6,1.7,1.5,.7,hex('#fff0a8'),GLOW);
 for(const k of[-1,1])for(const r of[9,14])for(let i=-3;i<=3;i++){const q=i*.24;s.e(k*(7+cos(q)*r*1),19+sin(q)*r*.9+1,0,1.25,1.25,1,hex('#ffcf5a'),GLOW)}return s.e(0,18,0,2.6,1.7,2.4,hex('#ffcf5a'),GLOW)});
M.a_rod=good(s=>{const r={rz:.22};s.box(-1,8,0,14.4,4.8,2.4,hex('#e9eefb'),{em:.1,...r});for(let i=0;i<3;i++){const x=-9.4+i*8.6,y=6+i*1.95;s.e(x,y,2.6,3.2,3.2,.7,hex('#8c99ba')).e(x-1.1,y,3.4,.8,.8,.5,K.black).e(x+1.1,y+.2,3.4,.8,.8,.5,K.black)}s.e(12.4,11.4,2.6,1.2,1.5,.7,hex('#ff4d3d'),GLOW);let q=[-15,4.6,0];for(let i=1;i<7;i++){const n=[-15-i*.7-sin(i)*1.4,4.6-i*.6+(i>4?i-4:0),-i*1.2];s.cap(q,n,1.1,1.1,GREY);q=n}
 for(const[x,y]of[[-5,17],[6,20]]){s.cap([x,y+9,2],[x-2.6,y+4,2],1,1,hex('#7df0ff'),GLOW).cap([x-2.6,y+4,2],[x+1.8,y+4.4,2],1,1,hex('#7df0ff'),GLOW).cap([x+1.8,y+4.4,2],[x-1,y-1.4,2],1,.6,hex('#c8fbff'),GLOW)}return s});
M.a_oil=good(s=>{const c=hex('#d23c48');s.cap([-3,4.6,0],[-3,17,0],5.8,5.8,c,{em:.1}).cap([-3,8,0],[-3,9.4,0],6.1,6.1,hex('#ffcf5a'),{em:.3}).cap([-3,21,0],[-3,24,0],3.8,3.5,SILVER).cap([3,8,1],[7,11,1],1.3,1.3,INKY).cap([7,11,1],[3,16,1],1.3,1.3,INKY);
 s.cap([11,2.6,3],[11,6.2,3],3.9,4.4,PALE).e(11,8.8,3,4,1.1,4,hex('#d98a3c'),{em:.6});for(const k of[0,1])for(let i=0;i<4;i++)s.e(9.6+k*3+sin(i*1.6+k)*1.2,12.6+i*2.7,3,1.1,1.5,.8,hex('#ffd9a0'),{em:.7});return s});
M.a_wreath=good(s=>{const c=hex('#39415c');for(const k of[-1,1])s.box(0,13+k*12.4,0,13.6,1.5,2.4,c,{em:.15}).box(k*12.4,13,0,1.5,13.6,2.4,c,{em:.15}).e(k*11.6,13+11.6*k,2.6,1.2,1.2,.6,SILVER).e(k*11.6,13-11.6*k,2.6,1.2,1.2,.6,SILVER);
 for(let i=0;i<6;i++){const a=i/6*TAU;for(let j=0;j<5;j++){const r=4+j*1.75,q=a+j*.13;s.e(cos(q)*r,13+sin(q)*r,1,2.1+j*.28,2.1+j*.28,1,HUE[i],{em:.75})}}return s.e(0,13,1.8,3.4,3.4,1.4,PALE,{em:.4})});
M.a_led=good(s=>{for(let i=0;i<54;i++){const f=i/53,a=f*TAU*2.35,r=4+f*8.6;s.e(cos(a)*r,13+sin(a)*r,0,1.9,1.9,1.7,INKY);if(i%2===0)s.e(cos(a)*r,13+sin(a)*r,1.5,1.55,1.55,1,HUE[(i>>1)%6],GLOW)}for(let i=0;i<6;i++)s.e(13+i*1.6,8.6-i*1.7,0,1.9,1.7,1.5,INKY).e(13+i*1.6,8.6-i*1.7,1.5,1.4,1.4,1,HUE[i%6],GLOW);return s});
M.a_wrap=good(s=>{s.box(-1,12.6,-1,12,12,.8,hex('#5f8fd8'),{em:.25});for(let j=0;j<5;j++)for(let i=0;i<5;i++)s.e(-10.4+i*4.75,3.2+j*4.75,.4,2.1,2.1,1.6,hex('#bfe0ff'),{em:.35}).e(-11+i*4.75,3.9+j*4.75,1.9,.8,.8,.5,hex('#ffffff'),GLOW);return s.cap([13,1.6,0],[13,24,0],3,3,hex('#9cc4f5'),{em:.3})});
M.a_cab=still(()=>hatch(new Clay(),.6,hex('#eef1f6'),{em:.12}),1.12,[.5]);
M.a_smog=good(s=>{for(let j=0;j<5;j++)for(let i=0;i<2;i++)s.box(-4+(i-.5)*5.6+(j%2?.8:-.8),1.8+j*3.2,0,2.6,1.4,3.6,(i+j)%2?hex('#d9654a'):hex('#a8452f'),{em:.1});s.box(-4,17.6,0,7.6,1.5,4.4,PALE,{em:.1});
 [[-3.4,21.6,3.4],[.6,25.4,4.4],[5.6,29,5.2],[-1,31,4.6],[10.8,33,5],[4,35.4,4.6],[14.4,29.4,3.6]].forEach(([x,y,r],i)=>s.e(x,y,1-i%2*2,r,r*.86,r*.8,[hex('#a39c8e'),hex('#d8d1c2'),hex('#857f76')][i%3],{em:.12}));return s});
M.a_ice=good(s=>{s.box(0,24,0,15.4,2,4,hex('#8f5140')).box(0,26.6,.4,15.8,1.3,4.6,PALE,{em:.2});[[-12,8],[-6.6,15],[-.6,21],[5.4,12],[11,17]].forEach(([x,l],i)=>s.cap([x,21.6,2],[x,22-l,2],2.7,.5,i%2?hex('#8fd0ff'):hex('#c4eaff'),{em:.4}));return s});
M.a_print=good(s=>{s.box(0,8.6,0,13.4,5.4,6,hex('#8794b4')).box(0,14.4,-1,12,.9,5,INKY).box(0,20.4,-3,8.4,6.4,.6,PALE,{em:.3,rx:-.15}).box(0,7.4,6.2,9.4,1,.4,K.black);s.box(0,3,8.4,8,3.4,.5,hex('#ffffff'),{em:.4,rx:.5});for(let i=0;i<3;i++)s.box(-1+i%2,22.6-i*2.2,-2,5.6-i%2,.5,.3,hex('#7a86a6'));for(let i=0;i<2;i++)s.box(0,4-i*2,9.6,5.4,.45,.3,hex('#7a86a6'));return s.e(10.4,11.4,6.2,1.2,1.2,.6,hex('#58ff8e'),GLOW).e(7,11.4,6.2,1.2,1.2,.6,hex('#ffb13d'),GLOW)});
/* what helps */
M.p_stone=good(s=>{const c=hex('#c3cde0'),d=hex('#8d99b6');ring(s,40,9.4,(x,y,i)=>s.e(x,13+y,0,3,3,4.2,i%5===0?PALE:c)).p;ring(s,30,6.2,(x,y)=>s.e(x,13+y,1.4,1.1,1.1,3.4,hex('#c98f4e')));return s.box(10,3,1,7,1.1,3.6,d,{rz:-.1}).box(16.6,2.3,1,1.4,1.1,3.6,PALE)});
M.p_pockets=good(s=>{const c=hex('#3f6bc4'),t={em:.7},g=hex('#ffcf5a');s.box(0,11,0,12,8,1.6,c,{em:.12}).e(0,4,0,11.6,4.4,1.6,c,{em:.12}).box(0,18.4,1,12.8,1.7,1.4,hex('#6b95ea'),{em:.2});for(const k of[-1,1])for(let i=0;i<5;i++)s.box(k*9.8,15-i*2.8,1.8,.5,.9,.3,g,t);for(let i=-3;i<=3;i++)s.box(i*3,2.2+Math.abs(i)*.65,1.8,1,.5,.3,g,t);
 s.box(-4,22.6,-1.2,5,5.4,.4,hex('#5fd08c'),{em:.35,rz:.14}).e(-4,24.6,-.6,1.6,1.6,.3,PALE,{em:.5}).box(5.4,21.6,-1,3.2,4.6,.4,hex('#ff9fb0'),{em:.35,rz:-.2});return s});
M.p_gloves=good(s=>{const c=hex('#5b68a0'),t=hex('#58f0dc');s.box(0,9,0,7.4,6,2.6,c).e(0,14,0,7.6,3,2.8,c);[[-5.8,21.6],[-1.9,24.4],[2,24],[5.8,21]].forEach(([x,y])=>s.cap([x,14,0],[x*1.1,y,0],1.95,1.85,c).e(x*1.1,y+.6,.5,2.1,1.9,1.9,t,{em:.8}));s.cap([-7,9,0],[-12.4,14.6,0],2.3,2,c).e(-12.8,15.2,.5,2.2,2,1.9,t,{em:.8});return s.box(0,2,0,8,2.2,3,hex('#e94b5b'),{em:.2}).box(0,2,3.1,8,.6,.2,PALE,{em:.5})});
M.p_lunch=good(s=>{for(let i=0;i<10;i++){const a=i/10*TAU+.3;for(let j=0;j<4;j++)s.e(cos(a)*(7+j*2.1),16+sin(a)*(7+j*2.1),0,2.7-j*.45,2.7-j*.45,1.1,j>1?hex('#ffe873'):hex('#ffb92e'),{em:.6})}s.e(0,16,1,6,6,2,hex('#5a321a'));for(let i=0;i<12;i++){const a=i*2.4,r=1.5*Math.sqrt(i);s.e(cos(a)*r,16+sin(a)*r,2.9,.8,.8,.4,hex('#c98a44'),{em:.3})}return s});
M.p_coffee=good(s=>{const c=hex('#e23b4b');s.cap([3,5,0],[3,12.6,0],7,7.4,c,{em:.1}).e(3,17.6,0,6.8,1.6,6.6,hex('#7a4522')).e(1.6,18.4,1.4,2.6,.6,1.8,hex('#c98f5a'),{em:.3});for(let i=0;i<8;i++){const a=-1.3+i*.37;s.e(10.4+cos(a)*4.4,10+sin(a)*4.4,0,1.4,1.4,1.4,c)}for(const k of[0,5])for(let i=0;i<4;i++)s.e(.6+k+sin(i*1.6+k)*1.3,21.4+i*2.2,0,1.1,1.4,.8,PALE,{em:.55});
 return s.box(-11,10,3,2.9,9,.7,hex('#ffcf5a'),{em:.25,rz:.12}).box(-11,10,3.9,2.2,3,.3,hex('#8b4a2b'),{rz:.12}).box(-12.2,19.4,3,2.9,.9,.8,c,{em:.3,rz:.12})});
M.p_keys=good(s=>{s.cap([-9,3.6,0],[-3,12.4,0],4.8,4.4,hex('#e94b5b'),{em:.15});for(let i=0;i<4;i++)s.e(-9.2+i*1.9,5.4+i*2.6,4,2,.8,.8,hex('#ffcf5a'),{em:.6,rz:.97});s.cap([-2,14,0],[7,26.4,0],1.8,1.8,PALE,{em:.25}).cap([7,26.4,0],[8.8,29,0],2,1,PALE,{em:.35});
 for(const[x,y]of[[13,25],[5.4,31.4],[13,32]])s.e(x,y,1,2.5,2.5,1,hex('#ffcf5a'),{em:.7}).box(x,y,2,1.5,.4,.2,INKY);return s});
M.p_coat=good(s=>{const c=hex('#ffa347'),d=hex('#e07a22');for(let i=0;i<5;i++)s.box(0,3+i*4.3,0,7.6,1.75,3.6,i%2?c:hex('#ffb766'),{em:.12}).box(0,5.1+i*4.3,0,7.2,.45,3,hex('#8a4412'));for(const k of[-1,1]){for(let i=0;i<5;i++)s.e(k*(10.8+i*1.25),21-i*3.7,0,3,2,3,i%2?c:hex('#ffb766'),{em:.12});s.e(k*16.6,3,0,2.6,2.4,2.4,INKY)}
 return s.box(0,11.4,3.9,.9,10.2,.4,PALE,{em:.6}).box(0,24.4,0,5.6,2,3.2,d,{em:.1}).box(0,25,3.3,3.4,1.5,.3,INKY)});
M.p_boots=good(s=>{const c=hex('#c07a42');s.cap([-5,8,0],[-5.6,19,0],6,6.4,c,{em:.1}).cap([-4,6,0],[8,5.4,0],5,4.6,c,{em:.1}).box(2,1.4,0,13.6,1.7,5,INKY,{em:.1}).box(-8,2,0,3.6,2.2,5,INKY,{em:.1});for(let i=0;i<9;i++){const a=i/9*TAU;s.e(-5.6+cos(a)*5.6,24,sin(a)*5,3.1,2.9,2.9,PALE,{em:.2})}for(let i=0;i<4;i++)s.box(-1.4+(i<1?2.4:0),8.8+i*3.2,5.6,3.2,.75,.8,hex('#ffe08a'),{em:.6});return s});
M.p_scarf=good(s=>{const r=hex('#e23b4b'),w=PALE;for(let j=0;j<3;j++)ring(s,24,9.4-j*.5,(x,z,i)=>s.e(x,16+j*3+sin(i*.6+j)*.5,z*.62,2.8,2.1,2.5,(i+j)%5===0?w:r,{em:.1}));for(let i=0;i<8;i++){const x=4.4+sin(i*.6)*.9;s.box(x,14.4-i*1.75,6,3.2,1,1.2,i%3===2?w:r,{em:.12})}for(let i=0;i<4;i++)s.cap([2+i*1.7,.8,6],[1.8+i*1.8,-2,6],.6,.5,w);for(let i=0;i<4;i++)s.box(-3.6,14-i*1.8,6.4,3,1,1.1,i%3===2?w:hex('#b52a3a'),{rz:.12});return s});
M.p_bank=good(s=>{s.box(-2,12,0,8.4,12,2.6,hex('#46527c'),{em:.12}).box(-2,12,2.7,7.2,10.8,.3,hex('#5f6da0'),{em:.12});for(let i=0;i<4;i++)s.box(-6.4+i*2.95,4.4,3.2,1.05,1.05,.3,i<3?hex('#58ff8e'):hex('#3a4363'),i<3?GLOW:{});s.cap([-.4,20.4,3.2],[-4.4,14,3.2],1.1,1.1,hex('#ffcf5a'),GLOW).cap([-4.4,14,3.2],[.6,14.6,3.2],1.1,1.1,hex('#ffcf5a'),GLOW).cap([.6,14.6,3.2],[-3.4,8.4,3.2],1.1,.7,hex('#ffcf5a'),GLOW);
 let q=[3,24,0];for(let i=1;i<9;i++){const a=i/8*2.9,n=[3+(1-cos(a))*5,24+sin(a)*3.4-i*1.3,0];s.cap(q,n,1,1,PALE);q=n}return s.box(q[0],q[1]-2,0,1.9,2.2,1,SILVER)});
M.p_strap=good(s=>{const o=hex('#ff8a2c');s.box(0,9.2,0,12.4,8.8,7,hex('#5d6f9e'),{em:.12}).box(0,9.2,7.2,4,3,.3,hex('#8ea2d6'),{em:.2});for(const x of[-7.6,7.6])s.box(x,9.2,.6,2,9.2,7.6,o,{em:.6});for(let i=0;i<=14;i++){const a=i/14*Math.PI;s.e(-cos(a)*7.6,18.6+sin(a)*8.6,0,2,2,1.7,o,{em:.6})}for(const x of[-7.6,7.6])s.box(x,13.4,8.4,2.4,1.5,.4,PALE,{em:.6});return s});
/* the small extras */
M.x_hit=good(s=>{s.cap([-7,13,0],[7,13,0],2.4,2.4,PALE,{em:.25});for(const k of[-1,1]){s.box(k*8.6,13,0,2.3,11.6,5,hex('#ff5a5a'),{em:.2}).box(k*13,13,0,1.8,8,4,hex('#c8303e'),{em:.2}).box(k*16,13,0,1.2,2.6,2.4,PALE,{em:.25})}return s});
M.x_warm=good(s=>{for(const[r,h,c,z]of[[8.6,25,hex('#ff5a2c'),0],[6,18,hex('#ff9b3d'),2.6],[3.4,11,hex('#ffe58a'),4.6]])for(let i=0;i<9;i++){const f=i/8;s.e(sin(f*4)*1.7*f,2+f*h*.92,z,r*Math.sin(Math.PI*(.24+f*.74))+.4,2.1,2,c,GLOW)}return s});
M.x_stride=good(s=>{const c=hex('#79f0dc');for(const[x,y,q]of[[-6.4,3,.12],[5.6,14,-.08]]){s.e(x+q*20*.4,y+9,0,3.9,5,1.1,c,{em:.6}).e(x,y+1,0,2.9,2.9,1.1,c,{em:.6});for(let i=0;i<3;i++)s.box(x+q*20*.4,y+6.4+i*2.6,1.3,2.6,.45,.3,hex('#1e5f5c'))}return s});
/* bought once */
M.c_macro=find(s=>{s.box(0,3,0,14,2.6,9,hex('#39415c'));for(let i=0;i<3;i++)for(let j=0;j<2;j++)s.box(-8.6+i*8.6,7.4,-3.8+j*7.8,3.5,2.4,3.1,i===1&&j===1?hex('#ff4d6d'):hex('#dfe5f2'),i===1&&j===1?{em:.9}:{em:.15});return s});
M.c_pass=find(s=>{const r={rz:.14};s.box(0,11,0,14,9,.8,hex('#e23b8c'),{em:.25,...r}).box(-1.2,15.6,1,13.4,1.6,.3,hex('#2a3048'),r);for(let i=0;i<5;i++)s.e(-8.6+i*4.2,8.2+i*.6,1.4,1.5,1.5,.6,i<4?hex('#ffcf5a'):hex('#fff3d0'),{em:i<4?.9:.4});return s});
M.c_screen=find(s=>{for(const[x,z,c]of[[-6,-3,'#3d6fe0'],[5,2,'#58e08c']]){s.box(x,14.6,z,9.6,7.2,.9,hex('#2a3048')).box(x,14.6,z+1,8.4,6,.3,hex(c),{em:.7}).box(x,5.4,z,1.2,2.4,1,hex('#8794b8')).box(x,2.2,z,4.4,.8,2.4,hex('#8794b8'));for(let i=0;i<3;i++)s.box(x-2.4+i*1.2,17.4-i*2.4,z+1.5,4.2-i,.6,.2,hex('#ffffff'),{em:.8})}return s});
M.c_charm=find(s=>{s.box(0,12,-1,8.6,12,6.4,hex('#39415c')).box(0,12,5.6,7.2,10.4,.3,hex('#1b2036'));for(let i=0;i<22;i++){const f=i/21;s.e(-9.6+f*19.2,18-sin(f*3.14)*5.4,6.6,2.1,2.3,1.1,hex(i%3?'#4f9dff':'#a9d2ff'),{em:.7})}for(const k of[-1,1])for(let i=0;i<6;i++)s.e(k*(9.6+sin(i*.9)*.9),17-i*2.4,5.6,1.9,1.9,1,hex(i%3?'#4f9dff':'#a9d2ff'),{em:.7});return s});
M.c_fibre=find(s=>{for(let k=0;k<3;k++)ring(s,30,8.6-k*2,(x,y)=>s.e(-2+x,9.6+y,k*1.6,1.35,1.35,1.2,hex(k%2?'#ffc07a':'#ff8f2c'),{em:.25}));s.cap([5,14,3],[8.6,19,3],1.5,1.5,hex('#ff8f2c'),{em:.25}).cap([8.6,19,3],[10,21,3],2.4,2.2,hex('#dfe5f2'));for(let i=0;i<5;i++){const a=.35+i*.4;s.cap([10,22,3],[10+cos(a)*6.4,22+sin(a)*7,3],1,.8,hex('#7df0ff'),{em:1}).e(10+cos(a)*6.8,22+sin(a)*7.4,3,1.5,1.5,1,hex('#eaffff'),{em:1})}return s});
M.c_hub=find(s=>{s.box(0,8,0,14,3.4,5,hex('#4a5476'));for(let i=0;i<4;i++)s.box(-10.2+i*6.8,8,5.2,2.3,1.3,.4,hex('#0d1322')).e(-10.2+i*6.8,12,3,1,.6,.8,hex('#58e08c'),{em:1}).cap([-10.2+i*6.8,12,-2],[-13+i*8.6,21+(i%2)*3,-2],1.2,1.2,HUE[[0,1,4,5][i]],{em:.5}).box(-13+i*8.6,23+(i%2)*3,-2,1.9,2.4,1.2,hex('#dfe5f2'));return s});
M.x_bless=good(s=>{s.box(0,2,0,8.4,1.4,6,hex('#8f5140')).cap([0,4,0],[0,28,0],1.3,1.3,SILVER).e(0,28.4,0,2.6,2,2.2,hex('#ffcf5a'),{em:.6});for(let j=0;j<8;j++)s.box(0,6+j*2.4,0,8.6,1.25,7,[hex('#ffcf5a'),hex('#e23b4b'),hex('#ffcf5a'),hex('#ffcf5a')][j%4],{em:.35});for(let i=0;i<3;i++)s.box(-4.6+i*4.6,15,7.2,1.3,3.2,.3,hex('#7a2a1c'));return s});
/* Bake everything. Returns name -> {n, yaws, frames:[yaw][frame]} */
const out={},todo=[];
for(const k in M){const m=M[k],o=out[k]={n:m.n,yaws:m.yaws,scale:m.scale,frames:m.yaws.map(()=>[])};m.yaws.forEach((y,a)=>{for(let i=0;i<m.n;i++)todo.push(()=>{o.frames[a][i]=bake(m.make(i/m.n),y,m.scale)})})}
if(typeof window!=='undefined'&&window.Load)Load.bake(todo);else for(const f of todo)f();      // with a loading screen: a few at a time, while it keeps moving
out.meter=out.knight;                            // the big taxi is the empty taxi, seen larger
/* a new sticker: every picture with your box in it is made again, where it already is. Returns the places that changed, for render.js */
function restick(){
 const list=[];for(const k in M)if(/^man(_|$)|^pcbox$/.test(k)){const m=M[k];m.yaws.forEach((y,a)=>{for(let i=0;i<m.n;i++){const f=out[k].frames[a][i];bake(m.make(i/m.n),y,m.scale,[f.x,f.y]);list.push([f.x,f.y,Math.round(f.w*TPU),Math.round(f.h*TPU)])}})}
 return list}
return{SIZE,TALL,A,N,TPU,sheet:out,hash,brow,STICKER,stuck,restick,used:()=>Math.max(...sky)};
})();
