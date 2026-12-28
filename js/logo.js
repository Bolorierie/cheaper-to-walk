/* ------------------------------------------------------------------
   THE TITLE. Shop-sign letters on a 5x5 grid, drawn as solid blocks with
   characters on them, with snow on top and icicles below. They drop in
   one by one, and then the line that says WALK walks.
   ------------------------------------------------------------------ */
const Logo=(()=>{
 const F={C:'0111110000100001000001111',H:'1000110001111111000110001',E:'1111110000111101000011111',A:'0111010001111111000110001',P:'1111010001111101000010000',R:'1111010001111101001010001',T:'1111100100001000010000100',O:'0111010001100011000101110',W:'1000110001101011101110001',L:'1000010000100001000011111',K:'1000110010111001001010001',
  А:'0111010001111111000110001',Л:'0011101001010010100110001',Х:'1000101010001000101010001',С:'0111110000100001000001111',Н:'1000110001111111000110001',Ь:'1000010000111101000111110',Я:'0111110001011110100110001',М:'1000111011101011000110001',Д:'0011001010010101111110001'};
 const LINES={en:['CHEAPER','TO WALK'],mn:['АЛХСАН','НЬ ХЯМД']},WALKS={en:1,mn:0};
 const FACE=['#fff0b8','#ffdc7a','#ffc24a','#ffa02e','#f57a2a'],SIDE=['#a02a3c','#4a1236'],INK='#0a0716',SNOW='#f5f9ff',SHADE='#a9c1ee',ICE='#bfe2ff';
 const drip='2013001200310012003010210030120013020100310201300210',chars='@#%#&#@%##';
 const TOP=1.7,SIDEX=1.2,DEPTH=1,PITCH=7.5,WIDE=41+SIDEX*2,HIGH=TOP+PITCH+5+DEPTH+1.9;
 const cv=document.getElementById('logo'),g=cv.getContext('2d');let list=[],u=10,t=0,lang='en',lift=0;   // lift: room above, so letters fall in from the edge of the screen
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k))})`};
 function letter(c,n){
  const s=document.createElement('canvas'),x=s.getContext('2d'),on=(i,j)=>i>=0&&i<5&&j>=0&&j<5&&F[c][j*5+i]==='1',each=f=>{for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(on(i,j))f(i*u,j*u,i,j)};
  s.width=Math.ceil((5+SIDEX*2)*u);s.height=Math.ceil((TOP+5+DEPTH+1.9)*u);x.translate(SIDEX*u,TOP*u);
  const d=Math.round(DEPTH*u),o=u*.26;
  x.fillStyle=INK;each((a,b)=>x.fillRect(a-o,b-o,u+o*2,u+d+o*2));
  each((a,b,i,j)=>{if(j===4||!on(i,j+1)){const k=+drip[(n*5+i)%drip.length]*(j===4?1:.4);if(k>.5){x.fillStyle=ICE;x.beginPath();x.moveTo(a+u*.28,b+u+d-1);x.lineTo(a+u*.74,b+u+d-1);x.lineTo(a+u*.5,b+u+d+k*u*.52);x.fill()}}});
  for(let k=d;k>0;k--){x.fillStyle=mix(SIDE[0],SIDE[1],k/d);each((a,b)=>x.fillRect(a,b+k,u+.6,u))}
  each((a,b,i,j)=>{x.fillStyle=FACE[j];x.fillRect(a,b,u+.6,u+.6)});
  x.font=`700 ${u*.92}px "JetBrains Mono",Consolas,monospace`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(120,30,30,.42)';
  each((a,b,i,j)=>{for(const k of[0,1])x.fillText(chars[(i*2+k+j*3+n)%chars.length],a+u*(.27+k*.48),b+u*.55)});
  /* snow lies only where nothing above it is in the way */
  for(const[col,dy]of[[SHADE,.17],[SNOW,0]]){x.fillStyle=col;each((a,b,i,j)=>{for(let k=0;k<j;k++)if(on(i,k))return;const r=u*(j?.32:.36+.16*((i*7+n*3)%3)/2);x.beginPath();x.ellipse(a+u*.5,b+u*(.06+dy),u*.62,r,0,0,7);x.fill()})}
  return s;
 }
 function size(){
  const r=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight,k=h<=520?Math.min(w*.42/WIDE,h*.27/HIGH):w<900?Math.min(w*.9/WIDE,h*.21/HIGH,16):440/WIDE*Math.max(.7,Math.min(1.7,h/749,w/900));u=Math.max(4,Math.round(k*r));
  cv.width=Math.ceil(WIDE*u);lift=Math.round(Math.max(8,h*.022)*r);cv.height=Math.ceil(HIGH*u)+lift;cv.style.width=cv.width/r+'px';cv.style.height=cv.height/r+'px';
  list=[];let n=0;LINES[lang].forEach((w,row)=>{const x0=(41-(w.length*6-1))/2;[...w].forEach((c,i)=>{if(c!==' ')list.push({s:letter(c,n++),x:(x0+i*6)*u,y:row*PITCH*u,i,row})})});
 }
 const draw=(dt,still)=>{
  t+=dt;g.clearRect(0,0,cv.width,cv.height);
  list.forEach((l,n)=>{let y=0;
   if(!still){const a=(t-.15-n*.06)/.30,b=a-1;if(a<=0)return;y=a<1?-(1-a*a)*(l.y+8*u):b<.7?-Math.sin(b/.7*Math.PI)*.45*u:0;
    if(l.row===WALKS[lang]&&t>2)y-=Math.max(0,Math.sin(t*4.15-l.i*.9))*.42*u*Math.min(1,t-2)}
   g.drawImage(l.s,Math.round(l.x),Math.round(l.y+y)+lift)});
 };
 /* the whole title standing still, w pixels wide, for the share picture. One letter unit is a whole number of pixels, so it may come out a little narrower */
 function poster(l,w){
  const was=u;u=Math.max(4,Math.floor(w/WIDE));const c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.ceil(WIDE*u);c.height=Math.ceil(HIGH*u);let n=0;
  LINES[l==='mn'?'mn':'en'].forEach((s,row)=>{const x0=(41-(s.length*6-1))/2;[...s].forEach((q,i)=>{if(q!==' ')x.drawImage(letter(q,n++),Math.round((x0+i*6)*u),Math.round(row*PITCH*u))})});
  u=was;return c}
 const make=l=>{lang=l==='mn'?'mn':'en';size()};
 return Object.assign(make,{size,draw,poster,enter(){t=0}});
})();
