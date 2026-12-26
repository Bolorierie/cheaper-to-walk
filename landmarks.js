/* ------------------------------------------------------------------
   LANDMARKS. Places on the walk from Computer Land to the Bichil arch,
   sculpted the same way as the figures in js/models.js.

   index.html loads this file before js/models.js, which calls Landmarks().
   Every building has its front wall at z = 0, so things in front of it
   sort in front of it.

   Shapes and colours checked against photos and Street View: Computer
   Land, the striped building beside it, Peace Mall, State Department
   Store, Gandan, Bichil arch, the blue shop, the panel blocks and the towers.
   From the player's own photo: blockwhite, blockbrick, pavilion.
   Invented: slide, kiosk, bus stop, traffic light.
   ------------------------------------------------------------------ */
function Landmarks(M,{Clay,still,hex,hash,TAU,sin,cos}){
const H=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,hex(v)]));
const C=H({snow:'#e9eff9',white:'#d9dce4',pale:'#b9bfcc',grey:'#8b93a5',dark:'#2a3040',black:'#15181f',glass:'#22304a',warm:'#ffcf86',cool:'#a9dcff',red:'#d8343f',maroon:'#74232a',wood:'#8c3b2e',brick:'#7d4038',brick2:'#8f4c41',
 green:'#2f6f5a',tile:'#4b7a66',tile2:'#3c6655',gold:'#f0b93f',blue:'#2f62c9',yellow:'#e8c341',iron:'#6e788c',amber:'#ffb13d',lampgreen:'#58e08c',
 orange:'#c0683f',orange2:'#a95734',stripe:'#74503f',cream:'#dccdb0',bronze:'#7a5a3c',goldglass:'#8f7540',greenglass:'#2f8f63',sky:'#3f74b8',sky2:'#6fa6dc',sky3:'#28497c',eave:'#4b3324',rooftile:'#e0a62c',rooftile2:'#c48a1e',ochre:'#e2a21f',panel:'#dfe0dc',mint:'#93b48a',balcony:'#a06a43',beige:'#c9b28d',aqua:'#6cc3e6'});

/* 5x5 letters for signs, one string of 25 dots each */
const F={S:'0111110000011100000111110','1':'0010001100001000010001110','2':'1111000001011101000011111','9':'0111010001011110000101110','0':'0111010001100011000101110','4':'1001010010111110001000010','Н':'1000110001111111000110001','С':'0111110000100001000001111',A:'0111010001111111000110001',C:'0111110000100001000001111',D:'1111010001100011000111110',E:'1111110000111101000011111',L:'1000010000100001000011111',M:'1000111011101011000110001',N:'1000111001101011001110001',O:'0111010001100011000101110',
 P:'1111010001111101000010000',R:'1111010001111101001010001',T:'1111100100001000010000100',U:'1000110001100011000101110',
 'И':'1000110011101011100110001','Х':'1000101010001000101010001','Д':'0111001010010101111110001','Э':'1111000001011110000111110','Л':'0111101001010010100111001','Г':'1111110000100001000010000','Ү':'1000101010001000010000100','Р':'1111010001111101000010000','Т':'1111100100001000010000100','Ц':'1001010010100101111100001'};
const sign=(s,word,x,y,z,px,c,em=.9)=>{const py=px*1.25,X=x-(word.length*6-1)*px/2+px/2;
 [...word].forEach((l,n)=>{const b=F[l];if(!b)return;for(let r=0;r<5;r++)for(let i=0;i<5;i++){if(b[r*5+i]!=='1')continue;let e=i;while(e<4&&b[r*5+e+1]==='1')e++;
  s.box(X+(n*6+(i+e)/2)*px,y+(2-r)*py,z,px*(e-i+1)/2,py/2,.8,c,{em});i=e}})};

const snow=(s,x,y,z,hx,hz,seed=1)=>{s.box(x,y+1,z,hx,1.3,hz,C.snow);for(let i=0;i<hx/9;i++)s.e(x+(hash(i,seed)-.5)*hx*1.8,y+2,z+(hash(i,seed,2)-.2)*hz,7,1.9,4,C.snow)};
/* a wall of windows; some are lit */
const windows=(s,{x0,x1,nx,y0,dy,ny,w,h,z=.4,seed=1,lit=.4,frame})=>{for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=nx>1?x0+(x1-x0)*i/(nx-1):(x0+x1)/2,y=y0+j*dy,q=hash(i,j,seed),on=q<lit;
 if(frame)s.box(x,y,z,w+.9,h+.9,.4,frame);s.box(x,y,z+.4,w,h,.5,on?(hash(i,j,seed+3)<.62?C.warm:C.cool):C.glass,{em:on?.62:0})}};
/* a long body made of shorter boxes, which keeps its picture small */
const body=(s,hx,y0,y1,depth,c,n=Math.max(1,Math.round(hx/34)),o)=>{const w=hx/n;for(let i=0;i<n;i++)s.box(-hx+w*(2*i+1),(y0+y1)/2,-depth/2,w+.05,(y1-y0)/2,depth/2,c,o)};
const post=(s,x,y0,y1,z,r,c,o)=>s.box(x,(y0+y1)/2,z,r,(y1-y0)/2,r,c,o);

/* ---------- Computer Land: orange brick, four floors, the name high on the wall ---------- */
M.computerland=still(()=>{const s=new Clay();
 for(let j=0;j<9;j++)body(s,90,j*9,j*9+9,48,j%2?C.orange2:C.orange,3);body(s,91.5,81,84,50,C.stripe);snow(s,0,84,-25,89,23,3);
 windows(s,{x0:-78,x1:78,nx:9,y0:28,dy:18,ny:2,w:5,h:5.4,seed:4,lit:.4,frame:C.white});windows(s,{x0:-78,x1:78,nx:9,y0:74,dy:9,ny:1,w:5,h:4,seed:14,lit:.3,frame:C.white});
 s.box(0,60,1,88,7.4,.8,C.sky3,{em:.35});sign(s,'COMPUTER LAND',0,60,2.4,2.2,C.snow,1);
 for(let i=0;i<9;i++)s.box(-78+i*19.5,9,.8,7.4,7.4,.7,i===2?C.warm:C.cool,{em:i===2?.85:.42});s.box(-39,18.6,4,12,1.3,5,C.dark);snow(s,-39,19.4,4,11,4,8);
 s.box(116,14,-14,25,14,14,C.dark).box(116,17,.6,22,8,.7,C.sky2,{em:.7});snow(s,116,28,-14,24,13,6);return s},1.12,[.14]);
/* the building beside it: dark brick with pale stripes and a glass corner */
M.stripebuilding=still(()=>{const s=new Clay();body(s,50,0,14,42,C.white,2);for(let j=0;j<22;j++){body(s,50,14+j*5.4,18.6+j*5.4,42,C.stripe,2);body(s,50.3,18.6+j*5.4,19.4+j*5.4,42.4,C.cream,2)}
 windows(s,{x0:-34,x1:22,nx:4,y0:25,dy:16.2,ny:7,w:4.8,h:4.4,seed:41,lit:.4,frame:C.white});for(let j=0;j<14;j++)s.e(44,14+j*9,-9,14,4.2,14,j%2?C.sky2:C.sky,{em:.12}).e(44,18.4+j*9,-9,14.4,.7,14.4,C.white);
 s.box(-14,8,.8,20,4,.8,C.sky3,{em:.3});snow(s,0,133,-21,49,20,17);return s},1.12,[.18]);

/* ---------- Peace Mall: a blue glass tower on a black stone entrance ---------- */
M.peacemall=still(()=>{const s=new Clay(),z=-10;s.box(0,95,-32,46,63,21,C.dark);
 for(let i=0;i<9;i++)for(let j=0;j<13;j++){const q=hash(i,j,21);s.box(-41+i*10.25,38+j*9.6,z-.4,4.8,4.4,.6,q<.24?C.warm:q<.5?C.sky2:q<.8?C.sky:C.sky3,{em:q<.24?.5:.16})}
 for(let j=0;j<13;j++)for(let i=0;i<4;i++)s.box(46.5,38+j*9.6,-48+i*10.4,.6,4.4,4.9,hash(i,j,23)<.5?C.sky:C.sky3,{em:.1});snow(s,0,158,-32,45,20,5);
 s.box(-35,16,-26,37,16,26,C.black).box(36,16,-26,37,16,26,C.black);snow(s,0,32,-4,72,3.4,9);for(let i=0;i<12;i++)if(i<4||i>7)s.box(-66+i*12,11,.6,5.4,9,.6,C.cool,{em:.4});
 s.box(0,12,.8,20,11.6,.8,C.warm,{em:.7}).box(0,25.6,4,24,1.6,5,C.black);s.box(0,45,2.8,66,8.6,.8,C.black);sign(s,'PEACE MALL',0,45,4.4,2.1,C.snow,1);
 s.box(-50,3.4,18,20,3.4,6,C.grey);for(const x of[-57,-44])s.cap([x-2,7,18],[x,14,18],1.2,1.4,C.bronze).cap([x+4,7,18],[x,14,18],1.2,1.4,C.bronze).cap([x,14,18],[x+1,22,18],2.1,2.3,C.bronze).cap([x+1,21,18],[x-5,28,18],1,.8,C.bronze).cap([x+1,21,18],[x+7,27,18],1,.8,C.bronze).e(x+1.5,25.6,18,2,2.3,2,C.bronze);   // the two dancers
 return s},1.12,[-.14]);

/* ---------- State Department Store: five bays of gold and green glass, a wide flat roof, a gold balustrade ---------- */
const GREEN=[['00000','10001','11011','11111','10001','00000','00000'],['00000','11111','10001','10010','10111','00000','00000']];   // the green panes, top row first
M.statestore=still(()=>{const s=new Clay();
 body(s,92,0,92,46,C.cream);for(let b=0;b<5;b++)for(let i=0;i<5;i++)for(let j=0;j<7;j++){const q=hash(b*5+i,j,33),g=GREEN[b%2][6-j][i]==='1';s.box(-72.6+b*36.3+(i-2)*6.5,38+j*7.2,.7,3,3.3,.6,g?C.greenglass:q<.3?C.warm:C.goldglass,{em:g?.2:q<.3?.5:.16})}
 for(let b=0;b<6;b++)s.box(-90.8+b*36.3,57,1.6,2.1,30,1.9,C.cream);
 body(s,78,92,101,40,C.glass);for(let i=0;i<13;i++)s.box(-72+i*12,96.5,.8,5,3.4,.5,i%4===1?C.warm:C.glass,{em:i%4===1?.45:.04});for(const k of[-1,1])s.box(k*94,96.5,-8,1.6,5,1.6,C.white);
 body(s,106,101,104.5,58,C.pale);snow(s,0,104.5,-28,104,28,7);
 for(const k of[-1,1]){s.box(k*113,37,-21,20,37,18,C.cream).box(k*113,75.4,-19,23,1.6,21,C.pale).box(k*112,48,-2.4,12,21,.8,k<0?C.red:C.sky,{em:.22}).box(k*112,50,-1.4,8,8,.6,C.snow,{em:.3});snow(s,k*113,77,-20,21,18,4)}
 for(let i=0;i<13;i++)s.box(-120+i*20,10,.8,8,8.4,.7,i===6?C.snow:C.warm,{em:.66});for(let i=0;i<14;i++)s.box(-130+i*20,10,1.4,1.7,10,1.7,C.maroon);
 body(s,134,20,22,10,C.maroon);s.box(0,28,6,133,5.6,.8,C.rooftile2,{em:.14}).box(0,34,6,133,.8,1.2,C.gold,{em:.3});for(let i=0;i<9;i++)s.e((i-4)*5,35.5+4*cos((i-4)*.36),6,3,2,1,C.gold,{em:.3});
 sign(s,'STATE',-51*1.95,28,7.4,1.95,C.red,.35);sign(s,'DEPARTMENT',0,28,7.4,1.95,C.sky3,.15);sign(s,'STORE',51*1.95,28,7.4,1.95,C.red,.35);
 for(const x of[-34,0,34])s.box(x,45,6,2.6,8,.7,x?C.red:C.sky3,{em:.3}).box(x+2.6,48,6,2.4,1.6,.7,x?C.red:C.sky3,{em:.3}).box(x-2.2,42,6,2.2,1.6,.7,x?C.red:C.sky3,{em:.3});   // the three letters above the door
 sign(s,'1924',-88,113,-2,2.2,C.red);sign(s,'2024',88,113,-2,2.2,C.red);                       // the store's own year on the left, the year of the walk on the right
 for(const x of[-40,-12,16,44])post(s,x,105,117,-4,.6,C.iron).box(x+3.4,115,-4,3,1.8,.3,x<0?C.sky:C.yellow);return s},1.12,[.08]);

/* ---------- West Crossroads ---------- */
M.tower=still(()=>{const s=new Clay();body(s,38,0,20,36,C.beige,2);s.box(0,21.4,-17,39,1.8,19,C.sky);body(s,28,23,140,30,C.white,2);for(const x of[-15,15])s.box(x,81,.5,6.5,58,.7,C.stripe);
 windows(s,{x0:-15,x1:15,nx:2,y0:31,dy:10.4,ny:11,w:4,h:3.3,z:1.4,seed:51,lit:.45});windows(s,{x0:0,x1:0,nx:1,y0:31,dy:10.4,ny:11,w:3.4,h:3.3,z:.6,seed:52,lit:.35});
 s.box(0,142,-15,32,2.2,19,C.orange2);body(s,21,144,152,26,C.cream,2);snow(s,0,152,-13,20,12,5);for(let i=0;i<4;i++)s.box(-27+i*18,9,.8,6.6,6,.7,i===1?C.warm:C.cool,{em:.5});return s},1.12,[-.10]);
M.trafficlight=still(()=>{const s=new Clay();post(s,0,0,62,0,1.3,C.iron);s.box(0,1.5,0,4,1.5,4,C.iron).cap([0,60,0],[30,64,0],1.2,1,C.iron).box(31,55,0,5,11,3.4,C.black);
 [[62,C.red,1],[55,hex('#4a3a18'),0],[48,hex('#1c4a30'),0]].forEach(([y,c,em])=>s.e(31,y,3.4,3,3,1.4,c,{em}));s.e(31,67,0,5.4,1.6,3.8,C.snow);return s.box(0,32,1.6,3.6,6,1.8,C.black).e(0,34.5,3.4,2,2,.8,C.red,{em:1})},1.1,[.1]);
M.busstop=still(()=>{const s=new Clay();for(const x of[-32,32]){post(s,x,0,34,-12,1.1,C.iron);post(s,x,0,34,4,1.1,C.iron)}
 s.box(0,19,-12,31,13,.5,C.cool,{em:.12}).box(0,35,-4,36,1.5,11,C.blue);snow(s,0,36,-4,35,10,4);s.box(0,9,-7,22,1.2,3.6,C.wood);post(s,-18,0,8,-7,1,C.iron);post(s,18,0,8,-7,1,C.iron);
 s.box(24,20,-11,6,9,.6,C.warm,{em:.75});post(s,46,0,44,2,1,C.iron);return s.box(46,42,2.4,6,6,1,C.blue,{em:.3}).box(46,42.6,3.6,3.6,2.4,.5,C.snow,{em:.5})},1.1,[.16]);

/* ---------- Gandan ---------- */
/* a gold roof with dark eaves that sweeps up at the corners; cz is the middle of the building */
const roof=(s,y,hx,hz,cz,steps=6,keep=.42)=>{s.box(0,y-1.6,cz,hx-2,1.4,hz-2,C.eave);for(let i=0;i<steps;i++){const f=i/(steps-1),k=1-(1-keep)*Math.pow(f,.72);s.box(0,y+i*2.1,cz,hx*k,1.25,hz*k,i%2?C.rooftile:C.rooftile2,{em:.24})}
 for(const a of[-1,1])for(const b of[-1,1])s.cap([a*hx*.93,y+.4,cz+b*hz*.93],[a*(hx+6),y+6,cz+b*(hz+5)],1.8,.8,C.rooftile,{em:.24}).e(a*(hx+6.6),y+7,cz+b*(hz+5),1.2,1.2,1.2,C.gold,{em:.35});
 for(let i=0;i<5;i++)s.e((hash(i,y)-.5)*hx*1.5,y+2+hash(i,y,2)*3,cz+hz*(.9-hash(i,y,2)*.3),5.5,1.2,2.6,C.snow)};
const rail=(s,y,hx,z,c=C.eave)=>{s.box(0,y,z,hx,.6,.6,C.gold,{em:.15}).box(0,y-2.4,z,hx,1.8,.4,c);for(let i=0;i<9;i++)post(s,-hx+i*hx/4,y-4,y+.6,z,.7,C.maroon)};
M.gandan=still(()=>{const s=new Clay(),z=-44;for(let i=0;i<9;i++)s.box(0,4+i*7.4,z,64-i*.75,3.8,44-i*.6,C.snow);                         // the big white block
 const W=(x,y)=>s.box(x,y,-1-y*.05,3.6,4.8,1,C.black).box(x,y-.3,-.3-y*.05,2.3,3.4,.9,C.maroon,{em:.06}).box(x,y+5.4,-y*.05,4.6,.9,1.4,C.wood);
 for(const x of[-44,-15,0,15,44])W(x,54);for(const x of[-46,46]){W(x,34);W(x,14)}
 s.box(0,14,.4,25,14,1.6,C.eave);for(let i=0;i<6;i++)s.box(-19+i*7.6,12.5,2,3.2,11.5,.6,C.warm,{em:i===2||i===3?.75:.4});for(let i=0;i<7;i++)post(s,-24+i*8,0,27,5,1.1,C.maroon);                       // glass porch
 s.box(0,28,4,28,1.3,7,C.eave);rail(s,35,28,10,C.wood);for(const x of[-27,-9,9,27])s.e(x,37,10,1.7,2.6,1.7,C.gold,{em:.35});s.box(0,1.4,12,30,1.4,8,C.pale);
 s.box(0,68.5,z,62,2,46,C.eave).box(0,71,z,66,1,49,C.rooftile2,{em:.2});rail(s,77,60,z+45);for(const x of[-59,59])s.cap([x,72,z+44],[x,80,z+44],2.6,2.6,C.gold,{em:.3});
 s.box(0,80,z,46,9,30,C.wood);for(let i=0;i<10;i++)post(s,-50+i*11.1,72,89,z+36,1.1,C.red);windows(s,{x0:-36,x1:36,nx:7,y0:80,dy:9,ny:1,w:3.4,h:5,z:z+30.4,seed:5,lit:.75});roof(s,91,58,41,z,4,.72);
 rail(s,103,43,z+30);s.box(0,107,z,37,8,24,C.wood);for(let i=0;i<8;i++)post(s,-38+i*10.9,99,115,z+28,1,C.red);windows(s,{x0:-30,x1:30,nx:7,y0:107,dy:9,ny:1,w:3,h:4.6,z:z+24.4,seed:8,lit:.75});for(const x of[-42,42])s.cap([x,98,z+30],[x,105,z+30],2.2,2.2,C.gold,{em:.3});
 roof(s,117,46,33,z,8,.38);s.cap([-17,133,z],[17,133,z],1.8,1.8,C.gold,{em:.25});for(const x of[-17,17])s.e(x,135.5,z,1.6,2.6,1.6,C.gold,{em:.35});
 return s.e(0,137,z,3.8,3.2,3.8,C.gold,{em:.5}).e(0,141.6,z,2.4,2.8,2.4,C.gold,{em:.5}).cap([0,143,z],[0,149,z],1.1,.5,C.gold,{em:.5})},1.12,[.10]);
/* the yellow temple next to it */
M.gandanyellow=still(()=>{const s=new Clay(),z=-34;body(s,70,0,38,68,C.ochre,2,{em:.16});body(s,71.5,38,41,70,C.white);snow(s,0,41,z,69,32,12);s.box(0,14,2,22,14,3,C.dark).box(0,11,5.4,8,11,.6,C.maroon).box(0,29,4,26,1.5,7,C.eave);windows(s,{x0:-56,x1:56,nx:6,y0:20,dy:9,ny:1,w:5,h:6,seed:77,lit:.5,frame:C.maroon});
 s.box(0,48,z,30,7,20,C.ochre,{em:.16});windows(s,{x0:-22,x1:22,nx:5,y0:48,dy:9,ny:1,w:3,h:4,z:z+20.4,seed:78,lit:.8,frame:C.maroon});roof(s,56,38,27,z,4,.6);s.box(0,69,z,17,6,12,C.ochre,{em:.16});windows(s,{x0:-10,x1:10,nx:3,y0:69,dy:9,ny:1,w:2.6,h:3.4,z:z+12.4,seed:79,lit:.8,frame:C.maroon});roof(s,76,24,18,z,7,.3);
 return s.e(0,93,z,2.6,3.4,2.6,C.gold,{em:.5})},1.12,[-.14]);
M.stupa=still(()=>{const s=new Clay();s.box(0,5,0,17,5,15,C.snow).box(0,12,0,13,2.4,11.5,C.white).box(0,16,0,10.5,2,9.4,C.snow).box(0,19.4,0,8.4,1.6,7.6,C.white).e(0,26,0,8.2,7,8,C.snow).box(0,26,7.6,2.6,3.6,.8,C.gold,{em:.3}).box(0,33.6,0,3.6,1.8,3.6,C.snow);
 for(let i=0;i<7;i++)s.e(0,36.4+i*2,0,3.5-i*.4,1.2,3.5-i*.4,C.gold,{em:.3});return s.e(0,51.5,0,2.6,1,2.6,C.gold,{em:.4}).e(0,54,0,1.2,1.8,1.2,C.gold,{em:.5})},1.08,[.2]);
M.prayerwheels=still(()=>{const s=new Clay();s.box(0,2,0,42,2,6,C.pale);for(let i=0;i<6;i++)post(s,-40+i*16,4,31,0,1.3,C.red);
 for(let i=0;i<5;i++){const x=-32+i*16;s.cap([x,11,0],[x,23,0],4.8,4.8,C.gold,{em:.22});for(const y of[9,17,25])s.e(x,y,0,5.3,.9,5.3,C.maroon)}
 s.box(0,32,0,45,1.4,9,C.tile).box(0,34.6,0,38,1.3,6,C.tile2);snow(s,0,35.6,0,36,4.5,6);return s},1.1,[.12]);

/* ---------- the khoroolols: nine-storey panel blocks, green and white, brown balconies ---------- */
/* one vertical strip of a panel block, centred on x; b = balconies, y0 = where it starts */
const strip=(s,x,hx,c,{b=0,y0=0,floors=9,seed=1,nx=2,d=32}={})=>{const top=floors*12+2;s.box(x,(y0+top)/2,-d/2,hx+.05,(top-y0)/2,d/2,c);
 for(let j=0;j<floors;j++){const y=8+j*12;if(y-5<y0)continue;s.box(x,y+6.2,.2,hx,.35,.4,C.grey);for(let i=0;i<nx;i++){const X=nx>1?x-hx*.52+i*hx*1.04/(nx-1):x,q=hash(i+x,j,seed),on=q<.42;
  s.box(X,y,.3,4.4,4,.4,C.white).box(X,y,.8,3.5,3.2,.5,on?(q<.27?C.warm:C.cool):C.glass,{em:on?.62:0});if(b&&(i+j)%4!==3)s.box(X,y-3.6,3,5.4,2.3,2.4,hash(i,j,seed+9)<.8?C.balcony:C.panel)}}
 s.box(x,top+1.2,-d/2,hx+.6,1.4,d/2+1,C.snow)};
M.block9=still(()=>{const s=new Clay();[[-62,1],[-35,0],[0,1],[35,0],[62,1]].forEach(([x,w],i)=>strip(s,x,w?(i===2?22:14):13,w?C.panel:C.mint,{b:w,nx:w&&i===2?3:2,seed:31+i}));
 for(const x of[-35,35])s.box(x,6,1.4,5,6,.8,C.dark).box(x,13,4,7,1,5,C.pale).e(x,11.2,5,1.6,1,1.2,C.warm,{em:1});return s},1.12,[.13]);
/* the small light blue shop with red letters on its roof */
M.shopblue=still(()=>{const s=new Clay();s.box(0,14,-14,46,14,14,C.aqua).box(8,15.5,3,20,12.5,4,C.aqua).box(0,28.6,-13,48,1,16,C.sky);snow(s,0,29.4,-15,45,12,3);windows(s,{x0:-30,x1:36,nx:2,y0:15,dy:9,ny:1,w:8,h:5.6,seed:3,lit:1,frame:C.white});
 s.box(4,11,7.4,4.6,10,.6,C.balcony).box(12,11,7.4,3.4,10,.6,C.warm,{em:.6});sign(s,'ХҮНС',0,38,-3,2.8,C.red);return s},1.1,[.12]);
M.blockwhite=still(()=>{const s=new Clay();body(s,82,0,56,34,C.white);body(s,85,56,60,37,C.snow);snow(s,0,60,-17,83,16,12);s.box(0,43.5,.6,82,.7,.7,C.pale);
 windows(s,{x0:-72,x1:72,nx:10,y0:10,dy:13,ny:4,w:4.4,h:4.2,seed:52,lit:.46,frame:C.pale});return s},1.12,[-.10]);
/* the dark red brick block in the player's photo */
M.blockbrick=still(()=>{const s=new Clay();for(let j=0;j<14;j++)body(s,54,j*5,j*5+5,36,j%3?C.brick:C.brick2,2);body(s,56,70,73,38,C.dark);snow(s,0,73,-18,54,16,14);
 windows(s,{x0:-44,x1:44,nx:7,y0:12,dy:13,ny:5,w:3.8,h:4.6,seed:63,lit:.36,frame:C.white});s.box(0,6,1,6,6,1,C.warm,{em:.4});return s},1.12,[.22]);
M.pavilion=still(()=>{const s=new Clay();for(const[x,z]of[[-17,-10],[17,-10],[-17,10],[17,10]])post(s,x,0,27,z,1.4,C.green);for(let i=0;i<6;i++)s.box(0,28+i*2.4,0,26-i*4.4,1.4,17-i*2.9,i%2?C.green:C.tile2);
 for(let i=0;i<7;i++)s.e((hash(i,71)-.5)*36,31+hash(i,72)*3,9-hash(i,73)*3,5,1.4,3,C.snow);s.e(0,43,0,2,2.6,2,C.snow).box(0,9,-8,14,1.2,3,C.wood).box(0,16,-10,16,1,1,C.green);return s},1.1,[.2]);
M.slide=still(()=>{const s=new Clay();for(const z of[-4,4]){post(s,-14,0,30,z,1,C.red);for(let i=0;i<5;i++)s.box(-14,5+i*5,0,.9,.6,4,C.yellow)}s.box(-9,23,0,6,1,5,C.blue);s.cap([-3,23,0],[22,3,0],3.6,3.6,C.yellow);return s.cap([-2,26,0],[20,7,0],2.4,2.4,C.snow)},1.05,[.3]);

/* ---------- Bichil arch: a wide flat passage through a nine-storey block ---------- */
M.arch=still(()=>{const s=new Clay(),d=32,R=27,top=28;
 for(let i=0;i<18;i++){const x=-R+(i+.5)*R/9,y=top-Math.max(0,Math.abs(x)-18)*.9;s.box(x,(y+44)/2,-d/2,R/18+.05,(44-y)/2,d/2,C.panel).box(x,y+.8,.6,R/18+.05,1.3,.8,C.beige)}        // white lintel with cut corners
 for(const k of[-1,1])s.box(k*(R+3),22,-d/2,3,22,d/2,C.mint).box(k*(R-.2),10,-d/2,.4,10,d/2,C.beige);
 strip(s,0,30,C.mint,{y0:44,nx:3,seed:61});s.box(-6,71,.7,23,5.4,.4,C.panel);for(const x of[-18,0])s.box(x,68,1.2,4.4,4,.4,C.white).box(x,68,1.6,3.5,3.2,.5,x?C.warm:C.glass,{em:x?.62:0});
 for(const k of[-1,1]){strip(s,k*48,18,C.panel,{b:1,seed:64+k,nx:2});strip(s,k*76,10,C.mint,{nx:1,seed:70+k});strip(s,k*100,14,C.panel,{b:1,nx:2,seed:73+k});
  s.box(k*72,11,9,30,11,9,C.orange).box(k*72,2,18.4,30,2,.6,C.white).box(k*72,22.8,9,31,1,10,C.dark);snow(s,k*72,23.6,9,29,8,20+k);s.box(k*58,16.6,18.8,12,3.6,.6,k<0?C.yellow:C.snow,{em:.4}).box(k*86,16.6,18.8,12,3.6,.6,k<0?C.lampgreen:C.sky,{em:.4}).box(k*58,7.4,18.6,5,5.4,.5,C.warm,{em:.7}).box(k*84,8,18.6,7,3.8,.5,C.cool,{em:.35})}
 return s.box(0,top-1,-5,9,.7,2.4,C.warm,{em:1})},1.12,[0]);
/* the white barrier down the middle of the road; it runs towards the viewer, so put one behind another */
M.barrier=still(()=>{const s=new Clay();for(let i=0;i<4;i++){const z=-14+i*9;post(s,0,0,13,z,.6,C.white);for(let a=0;a<=6;a++){const q=Math.PI*a/6;s.e(0,12+sin(q)*3.4,z+4.5-cos(q)*4.5,.8,.8,.9,C.white)}}s.box(0,4,1,.5,.5,18,C.white).box(0,1,-15,5,1,2,C.dark).box(0,8,-15,1.4,3.4,.8,C.amber,{em:.4});return s},1.05,[0]);

/* ---------- street things ---------- */
M.kiosk=still(()=>{const s=new Clay();s.box(0,15,-10,20,15,10,C.blue).box(0,17,.6,15,7,.7,C.warm,{em:.8}).box(0,9,2.4,16,.9,2.6,C.pale);for(let i=0;i<7;i++)s.box(-12+i*4,12.4,1.6,1.4,1.8,.6,[C.red,C.yellow,C.lampgreen][i%3],{em:.2});
 s.box(0,30.5,-9,22,1.4,12,C.pale);snow(s,0,31.5,-9,21,10,3);s.box(0,38,1,17,6.4,1,C.dark);sign(s,'ТҮЦ',0,38,2.4,1.9,C.amber);return s},1.1,[.18]);
/* x is the way the car faces */
const car=(paint,{on=0,taxi=0,snowy=0}={})=>()=>{const s=new Clay();
 s.box(0,9,0,27,4.4,11,paint).e(25,9.4,0,6,4.4,10.6,paint).e(-26,9.6,0,5,4.8,10.6,paint).box(-2,17,0,14,4,9,C.glass).e(12,14.5,0,7,3.6,8.8,C.glass).e(-16,15.5,0,6,4,8.8,C.glass).box(-2,21.4,0,13,.9,8.6,paint);
 for(const x of[-17,17])for(const z of[-10,10])s.e(x,4.6,z,5,5,2.2,C.black).e(x,4.6,z*1.16,2.2,2.2,.8,C.iron);
 for(const z of[-7,7])s.e(30,10,z,1.5,1.8,2.6,on?C.warm:C.pale,{em:on?1:.06}).e(-30.6,11,z,1,1.6,2.4,C.red,{em:on?.9:.15});
 if(taxi)s.box(-2,24.4,0,3,2,6,C.yellow,{em:.9});if(snowy)s.e(-2,22.6,0,14,2.4,8.6,C.snow).e(21,13.6,0,8,1.6,9,C.snow);return s};
M.car1=still(car(C.blue,{snowy:1}),1.05,[-1.1]);M.car2=still(car(C.white,{snowy:1}),1.05,[-1.1]);
M.taxi={yaws:[.35,-.35],n:1,scale:1.05,make:car(C.pale,{on:1,taxi:1})};
M.bus={yaws:[.3,-.3],n:1,scale:1.15,make(){const s=new Clay();for(let i=0;i<4;i++)s.box(-42+i*28,28,0,14.1,8,13,C.panel).box(-42+i*28,13,0,14.1,7,13.1,C.sky);s.box(0,37,0,55,1.4,12.4,C.snow).box(0,10,0,56.4,2.2,13.3,C.white);
 for(const k of[-1,1])for(let i=0;i<8;i++)s.box(-46+i*12.4,26,k*13.2,5,5.6,.6,C.warm,{em:.72});for(const x of[-14,36])s.box(x,18,13.6,4.6,13,.5,C.cool,{em:.5});
 s.box(56.4,26,0,.6,7,10.8,C.warm,{em:.6}).box(56.6,35.4,0,.6,1.6,8,C.amber,{em:1});for(const z of[-9,9])s.e(57,11,z,1.6,2.6,2.8,C.snow,{em:1});
 for(const x of[-34,34])for(const z of[-12,12])s.e(x,6,z,6.6,6.6,2.6,C.black).e(x,6,z*1.2,2.6,2.6,.8,C.iron);return s}};
}
