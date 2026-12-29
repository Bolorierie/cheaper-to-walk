/* ------------------------------------------------------------------
   LANDMARKS. Places on the walk from Computer Land to the Bichil arch,
   sculpted the same way as the figures in js/models.js.

   index.html loads this file before js/models.js, which calls Landmarks().
   Every building has its front wall at z = 0, so things in front of it
   sort in front of it.

   Shapes and colours checked against photos and Street View: Computer
   Land, the striped building beside it, Peace Mall, State Department
   Store, Gandan, Bichil arch, the blue shop, the panel blocks and the towers.
   From photos of the real places: the Government Palace, Sukhbaatar, the Opera,
   Central Tower, Blue Sky, Choijin Lama, the Post Office, the Stock Exchange,
   Gandan's gate, Enebish, the Beatles. The maternity centre is really there; how it looks is invented.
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
 'И':'1000110011101011100110001','Х':'1000101010001000101010001','Д':'0111001010010101111110001','Э':'1111000001011110000111110','Л':'0111101001010010100111001','Г':'1111110000100001000010000','Ү':'1000101010001000010000100','Р':'1111010001111101000010000','Т':'1111100100001000010000100','Ц':'1001010010100101111100001',
 W:'1000110001101011101110001','М':'1000111011101011000110001','О':'0111010001100011000101110','А':'0111010001111111000110001','Ө':'0111010001111111000101110','Ш':'1010110101101011010111111','У':'1000101010001000100010000','Й':'0010010011101011100110001','Б':'1111110000111101000111110','Ж':'1010101110001000111010101',B:'1111010001111101000111110',
 'К':'1000110010111001001010001','П':'1111110001100011000110001','Ю':'1011110101111011010110111','Е':'1111110000111101000011111'};
const sign=(s,word,x,y,z,px,c,em=.9)=>{const py=px*1.25,X=x-(word.length*6-1)*px/2+px/2;
 [...word].forEach((l,n)=>{const b=F[l];if(!b)return;for(let r=0;r<5;r++)for(let i=0;i<5;i++){if(b[r*5+i]!=='1')continue;let e=i;while(e<4&&b[r*5+e+1]==='1')e++;
  s.box(X+(n*6+(i+e)/2)*px,y+(2-r)*py,z,px*(e-i+1)/2,py/2,.8,c,{em,paint:1});i=e}})};
Landmarks.sign=sign;   // street.js writes with the same letters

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

/* ---------- the square on New Year's Eve, and what stands around it ---------- */
const Q=H({stone:'#d8d2c2',stone2:'#bdb6a6',step:'#a7a9b2',slate:'#434a5c',slate2:'#566078',curtain:'#2f5f9e',curtain2:'#4d8ccc',bronze:'#5f6a5c',bronze2:'#77836f',brown:'#7d6448',brown2:'#98795a',rock:'#b99f86',rock2:'#a58a72',rock3:'#cdb59b',
 coral:'#c95f43',coral2:'#b5523a',post:'#e0c27e',post2:'#cfae69',rose:'#b8505a',tower:'#39435a',band:'#aeb7c8',sail:'#2f78c2',sail2:'#57a6e6',brickgrey:'#8d919c',jade:'#4f9a72',jade2:'#3b7f5e',fir:'#1f6a4a',fir2:'#2c8058',apple:'#b5433a',apple2:'#a03a33',hosp:'#e9e4d6'});
/* a column with a foot and a head */
const column=(s,x,y0,y1,z,r,c,o)=>s.box(x,(y0+y1)/2,z,r,(y1-y0)/2,r,c,o).box(x,y0+1.2,z,r+1,1.2,r+1,c,o).box(x,y1-1.2,z,r+1.1,1.2,r+1.1,c,o);
/* a low dark roof in steps, with snow lying on it */
const cap3=(s,x,y,z,hx,hz,n,c=Q.slate,c2=Q.slate2)=>{for(let i=0;i<n;i++){const k=1-i/n*.62;s.box(x,y+i*3.1,z,hx*k,1.7,hz*k,i%2?c2:c)}for(let i=0;i<5;i++)s.e(x+(hash(i,hx,41)-.5)*hx*1.3,y+2+hash(i,hx,42)*n*1.6,z+hz*(.75-hash(i,hx,42)*.5),6,1.3,3,C.snow)};
/* the Government Palace, in three pieces: the middle with Chinggis under the great porch, and two wings */
M.palacemid=still(()=>{const s=new Clay(),L={em:.10};
 for(let i=0;i<4;i++)s.box(-60+i*40,5,-20,20.1,5,20,Q.stone2);for(let i=0;i<6;i++)s.box(0,8.6-i*1.7,3+i*4,30+i*1.6,.9,2.4,i%2?Q.step:C.pale);                      // the great steps
 for(let i=0;i<4;i++)s.box(-60+i*40,38,-30,20.1,30,8,i===0||i===3?Q.curtain:C.dark);for(let i=0;i<9;i++)for(let j=0;j<5;j++){const x=-74+i*18.5;if(Math.abs(x)>32)s.box(x,17+j*10.6,-21.6,8,4.4,.5,hash(i,j,91)<.4?C.warm:Q.curtain2,{em:hash(i,j,91)<.4?.6:.22})}
 for(let i=0;i<4;i++)s.box(-60+i*40,71,-18,20.1,5,20,Q.stone,L);s.box(0,79,-14,46,5,22,Q.stone,L).box(0,85,-14,49,1.4,24,Q.stone2,L);
 for(const x of[-76,-63,-50,-37,37,50,63,76])column(s,x,10,67,-1,2.5,Q.stone,{em:.16});for(const x of[-31,31])column(s,x,10,76,4,3.2,Q.stone,{em:.2});
 cap3(s,0,87.6,-14,44,20,6);s.box(0,108,-14,12,3,8,Q.slate2).cap([0,111,-14],[0,130,-14],.7,.5,C.iron);for(const[k,c]of[[0,C.red],[1,C.blue],[2,C.red]])s.box(3.4+k*4.4,126,-14,2.3,3,.5,c,{em:.3});
 snow(s,-56,76,-18,22,17,31);snow(s,56,76,-18,22,17,33);
 /* Chinggis Khaan, sitting */
 const b={em:.2};s.box(0,15,-5,20,5,11,Q.stone2).box(0,31,-15,16,14,2,C.maroon,{em:.08}).box(0,46,-15,17.4,1.5,2.6,C.gold,{em:.3});for(const k of[-1,1])s.box(k*14.6,25,-4,2.4,6.4,9,C.maroon,{em:.08}).box(k*14.6,32,-4,3,1.1,9.6,C.gold,{em:.25});
 s.e(0,23.6,-1,11,6,9,Q.brown2,b);for(const k of[-1,1])s.cap([k*4.6,24.6,4],[k*6,20.6,10],4.2,3.8,Q.brown2,b).cap([k*6,20,10],[k*6.2,12.4,12],3.4,3,Q.brown,b).e(k*6.4,11.6,14,3.6,1.8,4.4,Q.brown,b).cap([k*9,37,-5],[k*13,33,2],3.4,2.9,Q.brown2,b);
 return s.e(0,33,-4,9.6,9.4,6.6,Q.brown2,b).box(0,27.4,2.4,8.4,1.3,1.2,C.gold,{em:.35}).e(0,45,-3,4.9,5.4,5,hex('#c9a985'),b).e(0,41,1.4,2.4,3.4,1.4,Q.brown,b).e(0,49.4,-3.4,6.4,2.2,6.4,Q.brown,b).e(0,52,-3.4,3.8,2.8,3.8,Q.brown2,b).box(0,71,3,24,.9,.8,C.warm,{em:.95})},1);
const palaceWing=k=>still(()=>{const s=new Clay(),X=x=>k*x,L={em:.10};                       // k: which side; the glass is next to the middle
 for(const x of[-62,-22,22,62])s.box(X(x),5,-20,x===-22||x===22?20:20.1,5,20,Q.stone2);
 for(const x of[0,17,35,53,70])s.box(X(x),36,-16,9.4,26,8,Q.curtain);for(let i=-3;i<8;i++)for(let j=0;j<5;j++){const q=hash(i+3,j,93+k);s.box(X(20+i*8.2),15+j*10.4,-7.6,3.5,4.6,.5,q<.3?C.warm:q<.7?Q.curtain2:Q.curtain,{em:q<.3?.55:.26})}
 for(const x of[14,48,68])s.box(X(x),65,-17,17.2,4,18,Q.stone,L);snow(s,X(44),69,-18,37,16,35);
 for(const x of[-62,-28])s.box(X(x),38,-24,17.1,29,8,C.dark);for(let i=0;i<5;i++)for(let j=0;j<4;j++)s.box(X(-72+i*13.6),18+j*13,-15.6,4.4,4.8,.5,hash(i,j,95+k)<.5?C.warm:Q.curtain2,{em:hash(i,j,95+k)<.5?.6:.2});
 for(let i=0;i<6;i++)column(s,X(-79+i*13.4),10,67,2,2.6,Q.stone,{em:.17});s.box(X(-62),71,-16,18.6,5,21,Q.stone,L).box(X(-27),71,-16,18,5,21,Q.stone,L).box(X(-45),77,-16,38,1.4,23,Q.stone2,L);
 cap3(s,X(-45),79.6,-16,34,19,5);return s},1);
M.palacewest=palaceWing(1);M.palaceeast=palaceWing(-1);
/* Damdin Sukhbaatar on his horse, on the big rock */
M.sukhbaatar=still(()=>{const s=new Clay(),b={em:.07};for(const[y,h,w]of[[2,2,50],[6,2,42],[10,2,35]])s.box(-w/2,y,0,w/2+.1,h,w*.62,y===6?Q.stone2:Q.step).box(w/2,y,0,w/2+.1,h,w*.62,y===6?Q.stone2:Q.step);
 [[0,20,0,27,9,17,Q.rock],[-7,30,-1,19,8,14,Q.rock2],[9,31,0,17,8.6,14,Q.rock],[0,41,-1,21,7,13,Q.rock3],[-10,45,-1,11,5,10,Q.rock],[11,46,-1,11,5,10,Q.rock3]].forEach(([x,y,z,a,h,c,k])=>s.box(x,y,z,a,h,c,k));
 for(let i=0;i<7;i++)s.e(-24+i*8,14+hash(i,51)*3,14,6,3.4,5,i%2?Q.rock:Q.rock2);s.box(0,30,14.6,12.4,7,.8,C.dark);for(let i=0;i<4;i++)s.box(0,34-i*2.7,15.6,9.4-(i===3?3:0),.55,.3,C.gold,{em:.3});snow(s,0,49.4,3,17,6,52);
 /* the horse goes up on its back legs */
 const h=hex('#56604f'),h2=hex('#6b7762'),m=hex('#a8a488'),m2=hex('#8d8b72'),g={em:.13};
 s.e(-8,66,0,10.4,9,7,h,g).e(2,71.6,0,11.6,7.8,6.6,h2,{...g,rz:.5}).e(11,78.4,0,8.6,8.4,6.4,h2,{...g,rz:.7});
 s.cap([14,83,0],[22,98,0],5.6,3.9,h2,g).e(27.4,99.6,0,7.2,3.3,3,h2,{...g,rz:-.5}).e(32.4,96.4,0,2.6,2.2,2.2,h,g).e(20.6,103.4,-1.8,1,2.6,1,h,g).e(20.6,103.4,1.8,1,2.6,1,h,g);for(let i=0;i<7;i++)s.e(9+i*1.9,84.6+i*2.9,0,2.2,3.2,1.5,h,g);
 for(const k of[-1,1])s.cap([15,76,k*4],[28,80+k*3,k*4.6],3.2,2.4,h,g).cap([28,80+k*3,k*4.6],[29,69+k*3,k*4.6],2.1,1.7,h,g).e(29.6,67+k*3,k*4.6,2.2,1.5,1.9,C.black).cap([-11,62,k*4.6],[-3,56,k*5],4,2.8,h,g).cap([-3,56,k*5],[-9,49.6,k*5],2.5,2,h,g).e(-8,49.6,k*5,2.6,1.5,2,C.black);
 for(let i=0;i<9;i++)s.e(-17-i*2.1,70-i*2.2-i*i*.12,0,2.7,2.7,2,h,g);
 s.e(-3,78.6,0,6.4,3,7.6,C.maroon,{em:.06});for(const k of[-1,1])s.cap([-1,80,k*7.4],[5,72,k*8.6],3.2,2.6,m,g).cap([5,72,k*8.6],[2,64,k*8.8],2.5,2.1,m2,g).e(4,62.6,k*8.8,3.4,1.6,1.9,C.black);
 s.e(-3,87.6,0,5.4,9.4,6.2,m,g).box(-3,82,0,5.6,1.1,6.4,C.gold,{em:.3}).cap([-1,92,6],[8,86,5],2.6,2.2,m,g).cap([-3,93,-5.6],[4,103,-7],2.8,2.4,m,g).cap([4,103,-7],[11,114,-7],2.4,1.9,m,g).e(12,116.4,-7,2.1,2.4,2,hex('#cbb898'),g);
 s.e(-2,101.4,0,4.4,5,4.4,hex('#cbb898'),g).e(-2.4,105.6,0,6,2.1,6,m2,g).e(-2.4,108.4,0,3.6,3,3.6,m2,g).e(-2.4,112,0,1.4,2.4,1.4,C.red,{em:.3});
 for(const x of[-46,-26,26,46])s.box(x,7,29,2.6,7,2.6,Q.stone2).e(x,17,29,3.6,4,3.4,Q.rock3).e(x,20.6,30.4,2.4,2.4,2.4,Q.rock3);for(const[a,e]of[[-46,-26],[26,46]])for(let i=1;i<6;i++)s.e(a+(e-a)*i/6,12-Math.sin(i/6*Math.PI)*3,29,1.3,.9,.9,C.iron);return s},1);
/* the New Year tree; the game makes the lamps on it blink */
M.newyeartree=still(()=>{const s=new Clay(),col=[C.red,C.gold,C.cool,hex('#ff7ad1'),C.lampgreen];s.cap([0,0,0],[0,12,0],5,4.6,C.wood);s.box(0,3,17,40,3,1,C.white).box(0,6.8,17,40,.8,1.6,C.red,{em:.3});
 for(let j=0;j<15;j++){const f=j/14,r=37*(1-f*.94),y=13+f*112;for(let i=0;i<4;i++)s.e(sin(i*1.57+j*.7)*r*.3,y+i%2,cos(i*1.57+j*.7)*r*.3,r*.80,5.4,r*.80,(i+j)%2?Q.fir:Q.fir2);
  const n=Math.max(3,Math.round(r*.62));for(let i=0;i<n;i++){const a=-1.45+2.9*(i+.5*(j%2)+.25)/n;s.e(sin(a)*r*1.06,y-1,cos(a)*r*1.06,1.7,1.7,1.7,col[(i*2+j*3)%5],{em:.95})}
  if(j%3===1)for(let i=0;i<n*2;i++){const a=-1.5+3*i/(n*2-1);s.e(sin(a)*r*1.05,y+3-Math.cos(a*3)*1.4,cos(a)*r*1.05,2,.8,.8,C.gold,{em:.55})}
  if(j%2)s.e((hash(j,61)-.5)*r,y+3.6,r*.7,r*.34,1.4,3.4,C.snow)}
 for(let i=0;i<5;i++){const a=i/5*TAU+Math.PI/2;s.cap([0,133,0],[cos(a)*8.4,133+sin(a)*8.4,0],2.3,.9,C.red,{em:1})}s.e(0,133,1.4,3,3,1.6,C.warm,{em:1});
 for(let i=0;i<6;i++){const x=-30+i*12;s.box(x,9,22,4.4,3.6,3.6,[C.red,C.blue,C.gold,C.green][i%4]).box(x,9,25.8,.8,3.7,.3,C.white).box(x,13,22,4.5,.5,.9,C.white)}return s},1);
/* the Opera: coral walls, white columns, a round arch under the gable */
M.opera=still(()=>{const s=new Clay();for(let i=0;i<4;i++)s.box(-94.5+i*63,2.4-i%2*.01,-4,31.6,2.4,26,Q.step);for(let i=0;i<4;i++)s.box(-90+i*60,38,-34,30.1,33,20,i%2?Q.coral:Q.coral2);
 for(let i=0;i<9;i++){const x=-96+i*24;if(i>2&&i<6)continue;s.box(x,30,-13.4,6,12,.5,C.white).box(x,30,-12.8,4.6,10.6,.5,hash(i,97)<.6?C.warm:C.glass,{em:hash(i,97)<.6?.6:0}).box(x,55,-13.4,5,5,.5,C.white).box(x,55,-12.8,3.8,3.8,.5,C.warm,{em:.4})}
 for(const x of[-20,0,20]){s.box(x,16,-13.2,6.4,11.4,.6,C.white).box(x,15.4,-12.6,5,10.4,.6,C.maroon,{em:.1}).box(x,46,-13.2,6.6,14,.6,C.white);for(let j=0;j<3;j++)s.box(x,38+j*8,-12.6,5.2,3.4,.5,C.warm,{em:.62});s.e(x,60,-13,6.4,5,.8,C.white).e(x,59.6,-12.4,5,4,.8,C.warm,{em:.5})}
 for(const x of[-112,-100,-76,-64,-42,-32,32,42,64,76,100,112])column(s,x,4.8,68,8,3,C.snow,{em:.12});
 for(let i=0;i<4;i++)s.box(-90+i*60,72,-12,30.1,4,24,C.white,{em:.06});
 for(let i=0;i<11;i++){const y=77+i*2.9,h=119*(1-(i+1)/12.2);for(const k of[-1,1])if(h>33||i>7)s.box(k*(h/2+(i>7?0:16)),y,-12,(i>7?h/2:h/2-16)+.2,1.5,22,Q.coral);for(const k of[-1,1])s.box(k*(h+4),y,-10,8,1.6,24,C.white,{em:.05})}
 for(let i=0;i<=16;i++){const a=Math.PI*i/16;s.e(cos(a)*32,72+sin(a)*27,8,3,3,4,C.snow,{em:.1})}for(let i=0;i<6;i++){const y=74+i*4,w=31*Math.sqrt(Math.max(0,1-(i*4/27)**2));s.box(0,y,-8,w,2.1,3,Q.rose,{em:.1})}
 s.e(0,83,-3,5,4.6,2,C.gold,{em:.45});for(let i=0;i<9;i++)s.e(-104+i*26,80+(1-Math.abs(i-4)/4.4)*32,-4,13,1.8,8,C.snow);return s.e(0,113,6,4,3.4,3,C.white,{em:.1})},1);
/* Central Tower: dark glass with pale bands, a lower part on its left */
M.centraltower=still(()=>{const s=new Clay(),bands=(x,hx,y0,n,z,d,seed)=>{for(let j=0;j<n;j++){const y=y0+j*9.4;s.box(x-hx/2,y,z-d/2,hx/2+.1,4.8,d/2,Q.tower).box(x+hx/2,y,z-d/2,hx/2+.1,4.8,d/2,Q.tower).box(x,y+4,z+.3,hx+.5,.9,.6,Q.band);
   const m=Math.round(hx/4);for(let i=0;i<m;i++){const q=hash(i,j,seed);if(q<.42)s.box(x-hx+hx*2*(i+.5)/m,y-.6,z+.3,hx/m-.5,2.9,.5,q<.22?C.warm:C.cool,{em:.6})}}};
 bands(14,31,22,18,0,34,101);bands(-34,19,22,11,4,30,103);s.box(-34,11,-12,22,11,18,Q.tower).box(16,11,-14,34,11,18,Q.tower);for(let i=0;i<9;i++)s.box(-48+i*12,10,6.2,5,8,.6,i%3===1?C.warm:C.cool,{em:.6});s.box(0,20.4,8,55,1.6,4,Q.band);
 s.box(14,188.6,-17,32,1.6,18,Q.band).box(14,193,-18,20,4,12,Q.tower);snow(s,14,196.4,-18,19,11,71);snow(s,-34,124.4,-11,18,14,72);s.cap([24,196,-18],[24,214,-18],.8,.5,C.iron).e(24,215,-18,1.3,1.3,1.3,C.red,{em:1});
 sign(s,'CENTRAL TOWER',14,178,2,.74,C.snow,1);return s},1);
/* the Blue Sky Tower: a blue sail, straight on one side and curved on the other */
M.bluesky=still(()=>{const s=new Clay(),T0=196;for(let i=0;i<3;i++)s.box(-34+i*30,9,-13,15.1,9,17,C.white).box(-34+i*30,8,4.4,13,6.4,.6,i===1?C.warm:C.cool,{em:.6});s.box(-4,19,-13,47,1.5,18.6,C.pale);snow(s,-32,20.4,-10,18,14,75);
 for(let j=0;j<27;j++){const f=(j+.5)/27,y=20+f*(T0-20),w=74*Math.sqrt(1-Math.pow(f*.985,2.3)),x1=36,x0=x1-w,z=-2-5*f*f,d=26*(1-f*.45);s.box((x0*3+x1)/4,y,z-d/2,w/4+.1,3.4,d/2,j%2?Q.sail:Q.sail2,{em:.10}).box((x0+x1*3)/4,y,z-d/2,w/4+.1,3.4,d/2,j%2?Q.sail:Q.sail2,{em:.10}).box((x0+x1)/2,y+3,z+.2,w/2,.42,.5,C.cool,{em:.12});
  const n=Math.floor(w/8);for(let i=0;i<n;i++){const q=hash(i,j,107);if(q<.27)s.box(x1-5-i*8,y,z+.4,3.2,2.3,.5,q<.15?C.warm:C.cool,{em:.66})}s.e(x0,y,z,1.5,3.6,2,C.snow,{em:.3})}
 for(const x of[36.6])for(let i=0;i<9;i++)s.box(x,30+i*20,-7,1,10.2,5,C.snow,{em:.18});s.e(34,T0+3,-8,2,2,2,C.red,{em:1});return s},1);
/* Choijin Lama Temple: grey brick below, a small upper floor, green roofs that turn up at the corners */
const pagoda=(s,y,hx,hz,cz,n=6)=>{s.box(0,y-1.8,cz,hx-3,1.5,hz-3,C.red).box(0,y-4.4,cz,hx-6,1.4,hz-6,C.gold,{em:.16});for(let i=0;i<n;i++){const k=1-.56*Math.pow(i/(n-1),.62);s.box(0,y+i*2.3,cz,hx*k,1.35,hz*k,i%2?Q.jade:Q.jade2,{em:.06})}
 for(const a of[-1,1])for(const b of[-1,1])s.cap([a*hx*.9,y+.4,cz+b*hz*.9],[a*(hx+7),y+8,cz+b*(hz+6)],2,.9,Q.jade,{em:.08}).e(a*(hx+7.4),y+9,cz+b*(hz+6),1.2,1.4,1.2,C.gold,{em:.3});
 s.box(0,y+n*2.3+.6,cz,hx*.42,1.6,1.8,Q.jade2);for(const a of[-1,1])s.e(a*hx*.42,y+n*2.3+3,cz,2,2.8,1.6,Q.jade2);for(let i=0;i<5;i++)s.e((hash(i,y,3)-.5)*hx*1.5,y+2+hash(i,y,2)*4,cz+hz*(.9-hash(i,y,2)*.3),6,1.2,2.8,C.snow)};
M.choijin=still(()=>{const s=new Clay(),z=-24;s.box(-22,3,z,24,3,29,Q.step).box(22,3,z,24,3,29,Q.step);for(let j=0;j<7;j++)s.box(-19,9+j*4.6,z,19.1,2.4,21,j%2?Q.brickgrey:C.grey).box(19,9+j*4.6,z,19.1,2.4,21,j%2?Q.brickgrey:C.grey);
 s.box(0,17,-2,9,13,1.4,C.red).box(0,15,-.4,6.4,11,.8,C.maroon).box(0,15,.6,.6,11,.4,C.gold,{em:.4});for(const k of[-1,1]){s.box(k*24,20,-2.6,6.4,6.4,.8,C.red).box(k*24,20,-1.8,5,5,.6,C.warm,{em:.6}).box(k*24,20,-1.1,.6,5,.3,C.red).box(k*24,20,-1.1,5,.6,.3,C.red);post(s,k*13,6,39,3,1.5,C.red);post(s,k*36,6,39,2,1.5,C.red)}
 s.box(0,32,3,14,2.2,1.4,C.blue,{em:.12}).box(0,32,4.6,9,1.2,.3,C.gold,{em:.5});pagoda(s,43,50,33,z);
 s.box(0,62,z,20,8,13,C.ochre,{em:.12});for(const x of[-12,0,12])s.box(x,62,z+13.4,3.4,4.6,.6,C.warm,{em:.6}).box(x,62,z+13.9,.5,4.6,.3,C.red);for(const k of[-1,1])post(s,k*19,54,70,z+14,1.2,C.red);pagoda(s,73,31,23,z,6);
 s.e(0,92,z,2.6,3.2,2.6,C.gold,{em:.5});for(const k of[-1,1])s.box(k*46,6,8,4,6,4,Q.brickgrey).e(k*46,15,8,4,4.4,4,C.pale).e(k*46,20,9.4,2.8,2.8,2.8,C.pale);return s},1);
/* the Central Post Office: long and yellow, red letters on the roof, the clock tower on its corner */
M.postoffice=still(()=>{const s=new Clay();for(let i=0;i<6;i++)s.box(-137+i*46,27,-24,23.1,27,24,i%2?Q.post:Q.post2);for(let i=0;i<6;i++)s.box(-137+i*46,5,-23.4,23.1,5,24,C.grey).box(-137+i*46,55,-23,23.6,1.6,25,C.white);snow(s,-24,56.6,-26,134,18,81);
 windows(s,{x0:-150,x1:102,nx:19,y0:19,dy:12.6,ny:3,w:4,h:4.4,seed:83,lit:.36,frame:C.white});for(let i=0;i<19;i++)if(i%4!==2)s.box(-150+i*14,6,.9,4.6,4.4,.5,C.cool,{em:.45});else s.box(-150+i*14,6.6,1,5.6,6.2,.6,C.warm,{em:.7});
 s.box(-24,60,-6,100,.7,.7,C.iron);sign(s,'МОНГОЛ ШУУДАН',-24,66.5,-4,2.5,C.red,.95);
 s.box(136,45,-19,22,45,20,Q.post).box(136,91,-19,24,1.8,22,C.white).box(136,99,-19,17,7,15,Q.post2).box(136,107,-19,19,1.6,17,C.white);for(let j=0;j<4;j++)s.box(136,18+j*12.6,1.6,4.4,4.4,.5,C.white).box(136,18+j*12.6,2.2,3.4,3.4,.5,hash(j,85)<.6?C.warm:C.glass,{em:hash(j,85)<.6?.6:0});
 s.e(136,77,1.6,9,9,1.4,C.white).e(136,77,2.6,7.4,7.4,1.2,C.snow,{em:.5}).box(136,80,4,.7,3.6,.3,C.black).box(134.6,78.4,4,2,.7,.3,C.black,{rz:.6});snow(s,136,108.4,-19,17,14,86);
 for(const[x,z]of[[-7,-6],[7,-6],[-7,6],[7,6]])s.cap([136+x,108,-19+z],[136+x*.2,138,-19+z*.2],.9,.6,C.iron);for(const y of[114,121,128])s.box(136,y,-19,7-(y-108)*.17,.5,6-(y-108)*.14,C.iron);return s.cap([136,136,-19],[136,146,-19],.6,.4,C.iron).e(136,147,-19,1.4,1.4,1.4,C.red,{em:1})},1);
/* the Stock Exchange: rose walls, a white porch, red letters on top */
M.exchange=still(()=>{const s=new Clay();for(const k of[-1,1])s.box(k*36,33,-24,36.1,33,22,Q.rose).box(k*36,3,-20,38,3,24,Q.step).box(k*36,69,-22,38,3,25,C.white,{em:.06});
 for(const x of[-58,58])for(let j=0;j<2;j++)s.box(x,22+j*25,-1.6,7,8.4,.6,C.white).box(x,22+j*25,-1,5.4,7,.6,hash(x|0,j,87)<.7?C.warm:C.glass,{em:hash(x|0,j,87)<.7?.6:0});for(const x of[-71,-44,44,71])s.box(x,36,-.6,3,30,1.6,C.white,{em:.08});
 s.box(0,34,-1.6,34,29,.8,C.dark);for(const x of[-22,0,22])s.box(x,19,-.6,6.4,12,.6,x?C.warm:C.maroon,{em:x?.55:.1}).box(x,48,-.6,6,9,.6,C.warm,{em:.5});for(const x of[-33,-11,11,33])column(s,x,6,65,4,3.2,C.snow,{em:.12});
 snow(s,0,72,-24,70,20,88);sign(s,'ХӨРӨНГИЙН БИРЖ',0,80,-2,1.62,C.red,.95);return s},1);
/* the gate at the bottom of Gandan's street: you walk through the middle */
M.gandangate=still(()=>{const s=new Clay();for(const x of[-25,25])post(s,x,0,62,0,3,C.red).box(x,3,0,5,3,5,C.pale).cap([x,0,12],[x,40,1],1.8,1.6,C.red);for(const x of[-62,62])post(s,x,0,44,0,2.6,C.red).box(x,3,0,4.4,3,4.4,C.pale).cap([x,0,10],[x,28,1],1.6,1.4,C.red);
 const deck=(x,y,hx)=>{s.box(x,y,0,hx,4.6,4.4,C.maroon);for(let i=0;i<Math.round(hx/5);i++)s.box(x-hx+5+i*10,y,4.8,3.9,3.2,.5,i%2?C.blue:C.lampgreen,{em:.12}).box(x-hx+5+i*10,y,5.4,1.6,1.4,.4,C.gold,{em:.35});s.box(x,y+5.4,0,hx+1,1,5.4,C.gold,{em:.2}).box(x,y-5.4,0,hx+1,1,5,C.gold,{em:.2})};
 const tile=(x,y,hx)=>{for(let i=0;i<5;i++){const k=1-.34*i/4;s.box(x,y+i*2.4,0,hx*k,1.4,15*(1-i*.17),i%2?Q.jade:Q.jade2,{em:.08})}for(const a of[-1,1])for(const b of[-1,1])s.cap([x+a*hx*.92,y,b*13],[x+a*(hx+6),y+7,b*16],1.9,.9,Q.jade,{em:.1});for(let i=0;i<4;i++)s.e(x+(hash(i,x,y)-.5)*hx*1.5,y+3+i%2*3,9-i,6,1.3,3,C.snow);s.box(x,y+12.4,0,hx*.5,1.3,1.5,Q.jade2)};
 for(const x of[-44,44]){deck(x,45,22);tile(x,53,27)}deck(0,64,30);s.box(0,54,1,20,4,1.4,C.gold,{em:.3}).box(0,54,2.6,17,2.6,.3,C.maroon);tile(0,73,39);for(let i=0;i<5;i++)s.e(-20+i*10,87,0,1.8,2.2,1.4,i===2?C.gold:Q.jade2,{em:i===2?.4:0});
 for(const k of[-1,1])s.box(k*84,14,-1,20,14,3.4,C.white).box(k*84,29.4,-1,21,1.6,5,Q.jade2).e(k*80,31.6,1,11,1.4,3.4,C.snow);return s},1);
/* Enebish, who stands beside the road between Gandan and the fourth khoroolol */
M.enebish=still(()=>{const s=new Clay(),b={em:.05};for(let i=0;i<3;i++)s.e(0,1.6+i*2.6,0,34-i*8,1.8,22-i*5,i%2?Q.stone2:Q.step);s.box(0,30,0,10,23,9,hex('#7d6a68')).box(0,53.6,0,11.6,1.6,10.6,Q.stone2);for(let i=0;i<6;i++)s.box(0,43-i*3.4,9.6,1.2-(i%2)*.4,1.1,.3,C.gold,{em:.5});
 for(let i=0;i<7;i++)s.e(0,60+i*3.6,0,8.6-i*.45,3,6.6-i*.3,i%2?Q.bronze:Q.bronze2,b);s.box(0,74,0,8,1.3,6.4,C.dark).e(0,84,0,8.4,6.4,6,Q.bronze2,b);for(const k of[-1,1])s.cap([k*8,87,0],[k*12.4,79,2],2.9,2.5,Q.bronze2,b).cap([k*12.4,79,2],[k*7,74.4,5.6],2.4,2,Q.bronze,b);
 s.e(0,95.6,0,4.2,5,4.2,Q.bronze2,b).e(0,99.8,0,7,1.3,7,Q.bronze,b).e(0,101.6,0,4,2.6,4,Q.bronze,b).e(0,103.6,0,3.4,1.2,3.4,C.snow);for(const x of[-30,30])s.box(x,12,8,3,12,3,hex('#a08a80')).box(x,25,8,4,1.4,4,Q.stone2).e(x,29,8,3,2.6,3,C.warm,{em:.9});return s},1);
/* the maternity centre: the real place, my own drawing of it */
M.maternity=still(()=>{const s=new Clay();for(const k of[-1,1])s.box(k*36,32,-24,36.1,32,24,Q.hosp).box(k*36,65,-23,37,1.6,25,C.pale);snow(s,0,66.4,-24,70,20,111);windows(s,{x0:-62,x1:62,nx:9,y0:23,dy:14,ny:3,w:4.6,h:4.8,seed:113,lit:.62,frame:hex('#e7a9b8')});
 s.box(0,7,1,14,7,1.4,C.warm,{em:.75}).box(0,16,7,20,1.5,8,hex('#e7a9b8')).box(-17,8,13,1,8,1,C.white).box(17,8,13,1,8,1,C.white);snow(s,0,17.4,7,18,7,115);for(const x of[-54,-38,38,54])s.box(x,8,.8,5,4.6,.5,C.cool,{em:.4});
 sign(s,'ТӨРӨХ',12,75,-2,2.5,C.red,.95);s.box(-36,75,-2,7.4,2.3,1,C.red,{em:.95,paint:1}).box(-36,75,-2,2.3,7.4,1,C.red,{em:.95,paint:1});return s},1);
/* the Beatles in front of their brick apple */
M.beatles=still(()=>{const s=new Clay();for(let i=0;i<3;i++)s.e(0,1.6+i*2.4,2,54-i*6,1.7,20-i*3,i%2?C.pale:Q.step);for(let j=0;j<13;j++){const y=8+j*4.1,f=j/12,w=(38+10*Math.sin(Math.min(1,f*1.5)*1.9))*(f>.72?Math.sqrt(Math.max(.05,1-((f-.72)/.32)**2)):1);
  if(f>.8)for(const k of[-1,1])s.box(k*(w/2+3),y,-6,w/2-2,2.1,5,j%2?Q.apple:Q.apple2,{em:.05});else for(const k of[-1,1])s.box(k*w/2,y,-6,w/2+.1,2.1,5,j%2?Q.apple:Q.apple2,{em:.05})}
 s.cap([1,56,-6],[5,66,-6],2.2,1.4,Q.apple2).e(9,64,-6,5,2.4,1.6,Q.apple,{rz:.5});for(const[x,d]of[[-24,0],[-2,.12],[9,-.1],[21,.16]]){const h=x<-20?0:3;for(const k of[-1,1])s.cap([x+k*(1.4+h*.7),8,2],[x+k*1.2,24,2],1.7,1.9,Q.brown);s.e(x+d*8,31,2,4,8,3,Q.brown2,{rz:-d}).e(x+d*14,42,2.4,2.7,3.3,2.8,Q.brown2).e(x+d*14,44,2,3.3,2.4,3.2,C.dark);for(const k of[-1,1])s.cap([x+d*10+k*3.6,36,2],[x+d*4+k*(4.6+h*.6),26,3],1.4,1.2,Q.brown)}
 sign(s,'BEATLES',-13,54,.4,.95,C.pale,.5);snow(s,0,5.6,14,34,3,117);return s},1);
/* people on the square: a round of them, arms up, a sparkler or a telephone in one hand */
const reveller=(c,c2,hat,hold)=>({yaws:[0],n:4,scale:1.12,make(t){const s=new Clay(),q=sin(t*TAU),y=Math.max(0,q)*2.4;for(const k of[-1,1])s.cap([k*2.8,1.8,0],[k*2.6,13+y,0],2.1,2.5,C.dark).e(k*3,1.8,1,2.6,1.8,3.4,C.black);
 for(let i=0;i<7;i++)s.e(0,12+y+i*3.3,0,7.2-Math.abs(i-1.4)*.5,2.7,5.6-Math.abs(i-2)*.35,i%2?c:c2);s.box(0,20.6+y,0,6.8,1,5.4,C.gold,{em:.1}).e(0,37.4+y,0,4.2,4.8,4.1,hex('#d9b596')).e(-1.4,37.8+y,4,.6,.7,.5,C.black).e(1.4,37.8+y,4,.6,.7,.5,C.black);
 hat(s,40.6+y);s.cap([-6,31+y,0],[-10,40+y+q*2,1],2.3,2,c).cap([-10,40+y+q*2,1],[-9,49+y+q*3,2],1.9,1.6,c2).e(-9,51+y+q*3,2,1.7,1.7,1.7,hex('#d9b596'));s.cap([6,31+y,0],[10,37+y-q*2,2],2.3,2,c).cap([10,37+y-q*2,2],[9,46+y-q*3,4],1.9,1.6,c2).e(9,47.6+y-q*3,4,1.7,1.7,1.7,hex('#d9b596'));
 hold(s,9,50+y-q*3,4,t);return s}});
const fur=c=>(s,y)=>s.e(0,y,0,5.6,2.8,5.4,c).e(0,y+3,0,3.8,2.4,3.8,C.red).e(0,y+5.6,0,1.1,1.3,1.1,C.gold),paper=(a,b)=>(s,y)=>{for(let i=0;i<6;i++)s.e(0,y+i*2.1,0,4.3-i*.66,1.3,4.3-i*.66,i%2?a:b,{em:.25});s.e(0,y+13,0,1.6,1.6,1.6,C.snow,{em:.5})},knit=c=>(s,y)=>s.e(0,y,0,4.7,3.4,4.6,c).e(0,y+3.8,0,1.6,1.6,1.6,C.snow);
const spark=(s,x,y,z,t)=>{s.cap([x,y,z],[x+1.6,y+8,z],.5,.4,C.iron);for(let i=0;i<9;i++){const a=i/9*TAU+t*2.4,r=2+(i%3)*1.7;s.e(x+1.8+cos(a)*r,y+9+sin(a)*r,z,.9,.9,.9,i%2?C.warm:C.snow,{em:1})}},telephone=(s,x,y,z)=>s.box(x,y+2.4,z,2.3,3.9,.7,C.black).box(x,y+2.4,z+.8,1.9,3.2,.3,C.cool,{em:.9}),nothing=()=>{};
M.crowd1=reveller(hex('#3b5da8'),hex('#314e8f'),fur(hex('#6d5342')),spark);M.crowd2=reveller(hex('#a8354a'),hex('#8f2c3f'),paper(C.gold,C.blue),telephone);M.crowd3=reveller(hex('#3f7d63'),hex('#346a54'),knit(C.gold),spark);M.crowd4=reveller(hex('#8b7aa8'),hex('#76678f'),paper(C.red,C.snow),nothing);

/* ---------- street things ---------- */
M.kiosk=still(()=>{const s=new Clay();s.box(0,15,-10,20,15,10,C.blue).box(0,17,.6,15,7,.7,C.warm,{em:.8}).box(0,9,2.4,16,.9,2.6,C.pale);for(let i=0;i<7;i++)s.box(-12+i*4,12.4,1.6,1.4,1.8,.6,[C.red,C.yellow,C.lampgreen][i%3],{em:.2});
 s.box(0,30.5,-9,22,1.4,12,C.pale);snow(s,0,31.5,-9,21,10,3);s.box(0,38,1,17,6.4,1,C.dark);sign(s,'ТҮЦ',0,38,2.4,1.9,C.amber);return s},1.1,[.18]);
/* The hungry kiosk. It stands there like the real one; kioskwink is the same with its eyes shut for a moment. Awake it has teeth, a tongue
   and six legs. open: how far its mouth is open */
M.kioskwink=still(()=>{const s=new Clay();s.box(0,15,-10,20,15,10,C.blue).box(0,17,.6,15,7,.7,C.dark).box(0,17,1.4,14,.7,.4,C.warm,{em:.8}).box(0,9,2.4,16,.9,2.6,C.pale);for(let i=0;i<7;i++)s.box(-12+i*4,12.4,1.6,1.4,1.8,.6,[C.red,C.yellow,C.lampgreen][i%3],{em:.05});
 s.box(0,30.5,-9,22,1.4,12,C.pale);snow(s,0,31.5,-9,21,10,3);s.box(0,38,1,17,6.4,1,C.dark);sign(s,'ТҮЦ',0,38,2.4,1.9,C.amber);return s},1.1,[.18]);
const hungry=(t,open)=>{const s=new Clay(),a=t*TAU,b=Math.abs(sin(a))*1.6,h=8+b,o=open*13,red=H({r:'#e0303f',d:'#3a0b14',g:'#ff8f96',t:'#f6f3e6',e:'#ffd23f',w:'#7a5a3c'});
 for(const k of[-1,0,1])for(const z of[-3,-16]){const q=sin(a+k*2+(z<-9?Math.PI:0)),l=Math.max(0,cos(a+k*2+(z<-9?Math.PI:0)))*3.4,x=k*14;s.cap([x,h+2,z],[x+k*4+(k?0:3)+q*2,h*.62+l,z+2],2.2,1.8,red.w).cap([x+k*4+(k?0:3)+q*2,h*.62+l,z+2],[x+k*5+q*3.4,1+l,z+3],1.8,1.3,red.w)}
 s.box(0,7+h,-10,20,7,10,C.blue).box(0,14.6+h,2,20.4,1,2.8,C.pale).box(0,15+h+o*.5,-15.4,18.6,9+o*.5,2,red.d).box(0,14.8+h,-6,18.4,.9,8.6,red.d);                       // the lower jaw is the counter
 s.box(0,27.4+h+o,-10.6,20,4.2,10,C.blue,{rx:-open*.22}).box(0,32.6+h+o,-10,22,1.4,12,C.pale,{rx:-open*.22});snow(s,0,33.6+h+o,-11,21,9,3);
 for(let i=0;i<8;i++){const x=-16.4+i*4.7,l=5.4+(i%3)*1.5;s.cap([x,15.4+h,3],[x+.3,15.4+h+Math.min(l,3.4+o*.7),3.4],1.95,.35,red.t,{em:.35});if(i<7)s.cap([x+2.35,24+h+o,.6],[x+2.35,24+h+o-Math.min(l+.6,3.4+o*.7),1.2],1.95,.35,red.t,{em:.35})}
 for(let i=0;i<9;i++){const f=i/8,y=16.4+h-Math.max(0,f-.35)*(17+open*5),z=-7+Math.min(f,.4)*30+(f>.4?(f-.4)*5:0);s.e(-3+sin(a+f*3)*2.6*f,y,z,5.4-f*1.5,1.7,2.4,i%4===3?red.g:red.r,{em:.25})}                                    // the tongue hangs over it
 for(const k of[-1,1])s.e(k*9.4,28+h+o,.6,4,3.7,2,red.e,{em:1}).e(k*9.4+sin(a)*.9,27.4+h+o,2.5,1.45,2.1,.8,C.black);
 s.box(sin(a)*1.2,40+h+o,-1+b*.2,17,6.4,1,C.dark);sign(s,'ТҮЦ',sin(a)*1.2,40+h+o,.6,1.9,C.amber);return s};
M.mimic={yaws:[.18],n:8,scale:1.1,make:t=>hungry(t,.42+.3*sin(t*TAU*2))};
M.mimicbite={yaws:[.18],n:2,scale:1.1,make:t=>hungry(t+.1,1.25)};
/* The full microbus. Its side door is on the side you see, and it slides back. open: how far, 0 to 1. x is the way it faces */
const minivan=open=>{const s=new Clay(),w=hex('#e3e8f1'),b=hex('#2f74cf'),g=hex('#1f2c46'),skin=['#d9b596','#c98f6b','#e3bfa0'].map(hex),hats=['#c2303a','#3a4056','#4f9a6b','#d9a441','#7d5bb5','#8a6a50'].map(hex),fog={em:.55};
 s.box(-26,20,0,14,13,12.6,w).box(23,20,0,11,13,12.6,w).box(0,20,-11,12.4,13,1.6,w).box(0,8,0,12.4,1.4,12.6,C.dark).box(-3,33.4,0,37.4,1.5,12.8,w).e(-39.4,20,0,2.6,12.6,12.2,w);                       // the back, the front, and between them the way in
 s.e(34,14.4,0,8,7.6,12.2,w).box(35.4,25.4,0,1.6,7.6,11.4,g,{rz:.36}).box(41.6,9.4,0,1,2.6,11,C.dark);
 s.box(0,20.6,-8.8,12,11.6,.6,hex('#5a2c1c'),{em:.35}).box(0,31.6,0,11.6,.5,10,C.warm,{em:.9});
 [[-7,13,2],[1,12.4,5],[8,13.6,1],[-4,20.6,0],[5,21,3],[-8,26.6,-1],[2,27.4,1]].forEach(([x,y,z],i)=>{s.e(x,y,z,4.4,4.6,4,skin[i%3],{em:.12}).e(x,y+3.2,z-.4,4.7,2.6,4.3,hats[i%6],{em:.1});for(const k of[-1,1])s.e(x+k*1.6,y+.2,z+3.8,.8,.9,.5,C.black)});      // how they all fit nobody knows
 for(let i=0;i<3;i++)s.cap([-6+i*6,16+i*5,6],[-7+i*7.4,17+i*5+(i%2)*3,14.6],1.6,1.4,hats[(i+2)%6]);
 for(const[x,h,c,o]of[[-26,10.4,C.warm,fog],[24.6,6.6,g,{}]])s.box(x,25.4,12.7,h,4.6,.5,c,o);for(let i=0;i<4;i++)s.e(-33+i*5,24.4+(i%2)*1.6,13.2,1.9,2.2,.5,skin[i%3],{em:.2});                                                     // faces against the glass
 s.box(-26,12.6,12.8,14,2.5,.5,b).box(23,12.6,12.8,11,2.5,.5,b);
 const x=-24.6*open,z=open?14.8:13.2;s.box(x,20,z,12.2,12.4,.8,w).box(x,25.4,z+.8,8.6,4.6,.4,C.warm,fog).box(x,12.6,z+.8,12.2,2.5,.4,b).box(x+9.4,18.6,z+1,1.6,.6,.5,C.black);if(!open)s.e(x-3,25,z+1.2,1.9,2.2,.4,skin[0],{em:.2}).e(x+4,24.4,z+1.2,1.9,2.2,.4,skin[1],{em:.2});
 for(const X of[-25,25])for(const Z of[-11,11])s.e(X,6,Z,6.2,6.2,2.4,C.black).e(X,6,Z*1.2,2.7,2.7,.8,C.iron);
 for(const Z of[-8.6,8.6])s.e(41.6,14.6,Z,1.7,2.4,2.8,C.warm,{em:1}).e(-41.6,16,Z*1.15,1.1,3.4,1.7,C.red,{em:.95});
 s.box(-16,36,0,20,.8,10,C.iron).box(-26,39.6,1,7,3.6,7,hex('#c2303a')).box(-26,39.6,1,7.2,.7,7.2,hex('#f4f0e6')).box(-26,39.6,1,.8,3.8,7.2,hex('#f4f0e6')).box(-11,39,-1,6.4,3,6,hex('#4f79c9')).box(-11,39,-1,6.6,.6,6.2,hex('#f4f0e6'));                    // checked bags from the market on its roof
 snow(s,-11,41.4,-1,6,5,2);snow(s,16,34.6,0,14,9,5);s.box(17,39,9,17.6,4.4,.9,C.dark);sign(s,'САППОРО',17,39,10,.82,C.amber);return s};
M.micro={yaws:[.2],n:4,scale:1.2,make:t=>minivan([0,.4,.76,1][Math.floor(t*4+.01)%4])};
M.k_micro=still(()=>{const s=new Clay(),c=hex('#c79a62');s.box(0,12,0,21,8.4,.8,c,{em:.12}).box(-14,12,.9,.4,8,.2,hex('#a87c48')).box(9,12,.9,.4,8,.2,hex('#a87c48'));sign(s,'САППОРО',0,12,1.1,.94,hex('#241a12'),.05);return s.cap([-16,19.6,0],[0,27,0],.5,.5,C.pale).cap([0,27,0],[16,19.6,0],.5,.5,C.pale)},1.4,[.2]);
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
