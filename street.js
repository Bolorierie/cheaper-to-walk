/* ------------------------------------------------------------------
   THE REAL STREET. How the ordinary buildings beside the walk look:
   floors, colours and shop fronts, drawn after what Street View shows
   (2023; the ger streets and the last corner 2014) and OpenStreetMap's
   floor counts. Not seen clearly, so guessed from their neighbours: 13,
   137, 226, 252, 256, 257, 1040, 1098, 1361, 2747, 3058, 3123, 3158,
   3555. The words on the shops are mine, except the store at 276. The
   rest of the city keeps the stock designs in ubmap.js.

   index.html loads this file before ubmap.js. ubmap.js asks Street.real
   how to draw a building; js/models.js calls Street.pieces() through
   UB.pieces(). Where a building stands and where its walls are never
   changes here.

   The number in front is the building's row in DATA.b of ubmap.js.
   ------------------------------------------------------------------ */
const Street=(()=>{
'use strict';
/* designs made of pieces 44 wide. f: the pieces, in turn; mid: the piece in the middle; g: the narrow end of a long block; h: height */
const LOOK={
 cream:{f:['cream1','cream2','cream3'],h:54},greybrick:{f:['greybrick'],h:50},orangebrick:{f:['orangebrick'],h:50},
 panel12:{f:['panel12'],mid:'panel12b',h:146},bank:{f:['bank'],h:50},ochre6:{f:['ochre6'],h:74},ochre9:{f:['ochre9'],h:110},
 glass10:{f:['glass10'],h:122},glass6:{f:['glass6'],h:74},stone6:{f:['stone6'],h:74},white4:{f:['white4'],h:50},student:{f:['white4'],mid:'student',h:50},
 redshop:{f:['redshop'],mid:'redshopb',h:44},bilig:{f:['bilig'],mid:'biligb',h:62},extra:{f:['extra'],h:50},kinder:{f:['kinder'],h:26},school:{f:['school'],h:38},
 white9:{f:['white9'],h:110},pattern9:{f:['white9'],g:'pattern9',h:110},mint9:{f:['mint9'],h:110},green5:{f:['green5'],h:62},tile6:{f:['tile6'],mid:'tile6b',h:74},
 frame6:{f:['frame6'],h:74},dormer:{f:['dormer'],h:38},stall:{f:['stall'],h:17},market:{f:['market'],h:28},computers:{f:['computers'],h:17},tower:{f:['hia'],h:170}};
/* single models: how wide half of one is, to fit it to the building */
const ONE={redtemple:44,orangetall:30,brickhouse:33};
/* washes of colour laid over a design */
const pale=[.93,.93,.95,.38],beige=[.86,.76,.60,.34],blue=[.58,.76,.96,.36],teal=[.16,.60,.54,.42],dark=[.50,.26,.20,.38],green=[.20,.58,.40,.46],amber=[.95,.62,.25,.34],lemon=[.96,.80,.32,.36],rose=[.86,.68,.66,.30],grey=[.62,.66,.72,.34];
const real={
 /* Computer Land and Choimbol street: cream four-storey blocks, shops along the bottom */
 82:['cream'],41:['cream'],144:['cream'],145:['cream'],146:['cream'],12:['cream'],11:['cream'],647:['cream'],648:['cream'],249:['orangebrick'],252:['white4',beige],226:['greybrick',beige],
 1361:['computers'],1364:['computers'],151:['greybrick'],13:['greybrick'],137:['greybrick',beige],264:['orangebrick'],
 /* Peace Avenue */
 15:['cream',pale],268:['cream'],218:['cream'],216:['cream'],1244:['tower',green],3250:['tower',[.95,.88,.74,.30]],9:['bank'],8:['ochre6'],
 /* round the West Crossroads */
 1043:['glass10'],835:['ochre6',rose],842:['redshop'],259:['white4'],260:['white4'],3543:['white4'],256:['greybrick',beige],257:['greybrick',beige],1040:['greybrick',beige],3058:['greybrick',beige],
 /* Zanabazar street, up to Gandan */
 970:['brickhouse'],1216:['ochre6',lemon],1231:['student'],1232:['white4'],1242:['redtemple'],3138:['white4'],3123:['white4',grey],3236:['white4',beige],3237:['white4',beige],3238:['stone6'],4704:['glass6'],4703:['stone6'],
 1248:['redtemple'],1217:['market',pale],1219:['redtemple'],1223:['redtemple'],1221:['ochre6',lemon],1249:['redtemple'],3154:['redtemple'],3157:['market',amber],3158:['market',amber],1236:['orangetall'],
 /* behind the monastery: brick houses beside the gers */
 2483:['orangebrick',dark],3555:['orangebrick',dark],2451:['brickhouse'],1557:['brickhouse'],2420:['brickhouse',[.30,.62,.42,.42]],
 /* down to the crossroads: orange nine-storey blocks, a red shop with a glass front */
 1073:['redshop'],588:['ochre9'],597:['ochre9'],606:['ochre6',amber],4326:['white4'],1374:['white4'],305:['redshop'],753:['stall'],1275:['tower',[.93,.86,.76,.34]],1288:['tower',[.90,.80,.68,.34]],
 /* the maternity centre's street */
 276:['bilig'],4749:['frame6'],1286:['extra'],1278:['market',teal],1277:['dormer'],2373:['stall'],1344:['stall',teal],
 /* the twelve-storey towers, blue ones first, and the kindergartens between them */
 4731:['panel12',blue],4732:['panel12',blue],4733:['panel12',blue],4734:['panel12'],4735:['panel12'],346:['panel12'],347:['panel12'],345:['panel12',rose],
 1727:['kinder'],1728:['kinder'],1729:['kinder'],1730:['kinder'],1731:['kinder'],309:['kinder'],310:['kinder'],311:['kinder'],312:['kinder'],313:['kinder'],314:['kinder'],1098:['school'],
 /* the long panel blocks and the school yard */
 2762:['white9'],2763:['white9'],4359:['white9'],4358:['pattern9'],1188:['school'],2749:['school'],2748:['school',pale],2747:['white4'],
 /* the last corner before the arch */
 2750:['glass6',teal],1936:['tile6',beige],1131:['tile6'],1187:['market'],1190:['market'],1116:['stall'],1114:['stall'],1115:['stall'],2773:['stall'],2751:['stall'],1937:['tile6',beige],
 352:['green5'],350:['green5'],1983:['mint9'],1984:['mint9'],1985:['mint9'],1986:['mint9'],1987:['mint9']};
/* which way the pieces of each design are really turned, so only those pictures are made */
const turns={},turn=(n,a)=>{const l=turns[n]=turns[n]||[];if(!l.some(v=>Math.abs(v-a)<.07))l.push(a)};

function pieces(M,{Clay,still,hex}){
 const C={};for(const[k,v]of Object.entries({snow:'#dfe6f2',white:'#e4e6e6',cream:'#d8c594',cream2:'#efe6cd',frieze:'#b9ad94',grey:'#8d93a0',rail:'#454956',dark:'#2c2f3c',glass:'#25304a',warm:'#ffd894',cool:'#b9e4ff',brick:'#c17640',brick2:'#9a4a34',line:'#e2c7a2',
  whitebrick:'#b7b4aa',panel:'#d3d9de',panel2:'#eef1f3',ochre:'#d99a4a',orange:'#dc8c3c',base:'#9b4630',sky:'#3f74b8',sky2:'#6fa6dc',sky3:'#9cc6e6',stone:'#c9b496',metal:'#dfe3e8',mirror:'#3f9a88',mirror2:'#6cc0ac',granite:'#86594b',granite2:'#74493e',maroon:'#74232a',red:'#c8323c',yellow:'#dcb548',
  leaf:'#3f8f5c',tan:'#c8ac84',plaster:'#ddd0ae',pattern:'#a8453a',mint:'#a8c09a',loggia:'#8a5b3c',teal:'#5c9f8d',tile:'#b5a6a1',concrete:'#9b9a97',shade:'#4a4b50',door:'#a83232',blue:'#2458b8',roof:'#8c4a3a',tiles:'#3c6655',wall:'#b04a38',gold:'#e0a62c',violet:'#6a3fa0'}))C[k]=hex(v);
 const D=90,W=22.05,hash=(x,y=0,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296};
 const sign=(s,word,y,c,back,o={})=>{const px=o.px||Math.min(1.35,41/(word.length*6-1)),x=o.x||0,hw=word.length*3*px+1;if(back)s.box(x,y,(o.z||1.6)-.2,o.w||hw,px*3.7,.6,back,{em:.22,paint:1});Landmarks.sign(s,word,x,y,(o.z||1.6)+.7,px,c||C.snow,.8)};
 const shell=(H,c,d=D)=>new Clay().box(0,H/2,-d/2,W,H/2,d/2,c);
 const win=(s,x,y,seed,{w=4.4,h=4,f=C.white,g=C.glass,lit=.38,z=.3}={})=>{const q=hash(x*7|0,y|0,seed),on=q<lit;s.box(x,y,z,w,h,.4,f).box(x,y,z+.5,w-.9,h-.8,.5,on?(q<lit*.65?C.warm:C.cool):g,{em:on?.62:.04})};
 const top=(s,H,d=D)=>{s.box(0,H+1.2,-d/2,W,1.4,d/2+.6,C.snow);for(let i=0;i<4;i++)s.e((hash(i,H,2)-.5)*33,H+2.4,-d*hash(i,H,3),7,1.6,5,C.snow);return s};
 const shopfront=(s,c,x,hw,o={})=>s.box(x,6.6,.5,hw,6.6,.8,c).box(x,5.8,1.2,hw-2,4.4,.6,o.g||C.warm,{em:o.em??.62}).box(x+(o.door??hw*.5),5,1.7,2.6,5,.5,C.dark);
 const make=(n,fn)=>{if(turns[n])M[n]=still(fn,1,turns[n])};

 /* the cream blocks: three floors over a row of shops, a carved band and a wide cornice */
 const cream=(v)=>()=>{const s=shell(54,C.cream),b=[[-1,0],[1,2],[0,1]][v];
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){const y=21.5+j*11;win(s,i*14.4,y,31+v*7,{lit:.34});if(j&&(i===b[0]||(i===1&&v===1&&j===b[1])))s.box(i*14.4,y-3.4,2.8,6,2.4,2.6,C.rail).box(i*14.4,y-2.4,5.5,6,.4,.3,C.white).box(i*14.4,y-4.4,5.5,6,.4,.3,C.white)}
  s.box(0,50.6,.4,W,2.4,.5,C.cream2);for(let i=0;i<9;i++)s.box(-20+i*5,50.6,.9,1.1,1.3,.3,C.frieze);s.box(0,54,1.4,W,1.1,3.6,C.panel2);
  const[w,c,back]=[['ЭМИЙН',C.snow,C.leaf],['БӨС',C.snow,C.violet],['ПАБ',C.snow,C.brick2]][v];
  if(v===0){shopfront(s,C.white,-8,14);shopfront(s,C.base,15,7,{g:C.cool,door:-3})}else if(v===1){shopfront(s,C.sky3,5,17,{g:C.cool,em:.5});shopfront(s,C.maroon,-17,5,{door:0})}else{s.box(0,7,.6,21.4,7,.9,C.brick);for(const x of[-13,4])s.box(x,6.4,1.4,5.2,4,.5,C.warm,{em:.7});s.box(15,5.4,1.5,3,5.4,.5,C.dark)}
  sign(s,w,14,c,back,{x:[2,4,-2][v],w:[19,16,20][v],px:v?1.35:1.18});return top(s,55)};
 for(let v=0;v<3;v++)make('cream'+(v+1),cream(v));
 /* offices of pale brick, tall wooden windows, a small blue sign */
 make('greybrick',()=>{const s=shell(50,C.whitebrick);for(let j=0;j<11;j++)s.box(0,3+j*4.4,.1,W,.25,.3,C.grey);s.box(0,3,.3,W,3,.5,C.grey);for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){win(s,i*14.4,10+j*11.4,57,{w:5,h:4.6,f:j?C.white:C.line,lit:.3});s.box(i*14.4,10+j*11.4,1.2,.4,4.2,.3,C.white)}s.box(7,16,1.4,10,1.7,.6,C.blue,{em:.4});return top(s,50)});
 make('orangebrick',()=>{const s=shell(50,C.brick);for(let j=0;j<5;j++)s.box(0,3+j*11.6,.3,W,.7,.5,C.line);for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)win(s,i*14.4,9.4+j*11.6,63,{w:4.6,h:4.4,lit:.36});return top(s,50)});
 /* the towers of twelve floors: windows at the sides, white balconies up the middle */
 make('panel12',()=>{const s=shell(146,C.panel);for(let j=0;j<12;j++){s.box(0,14.2+j*12,.2,W,.35,.4,C.grey);for(const x of[-11,10])win(s,x,8+j*12,71,{w:x<0?5.4:4.2,h:4.2})}s.box(0,73,.2,.35,73,.4,C.grey);return top(s,146)});
 make('panel12b',()=>{const s=shell(146,C.panel);for(let j=0;j<12;j++){const y=8+j*12;if(j){s.box(0,y-2.8,3.4,17,3.1,3.2,C.panel2);for(let i=0;i<5;i++){const q=hash(i,j,73);s.box(-13.4+i*6.7,y+2.8,3.2,3,2.7,3,q<.24?C.warm:q<.34?C.cool:C.glass,{em:q<.34?.5:.05})}s.box(0,y+5.9,3.4,17.4,.6,3.4,C.white)}}
  s.box(0,6,1.4,8,6,1,C.sky).box(0,5,2.6,3.4,5,.6,C.dark).box(0,12.6,5,9.4,.9,5.4,C.red).e(0,10.8,6,1.6,1,1.2,C.warm,{em:1});return top(s,146)});
 /* the bank at the crossroads: white with dark bands */
 make('bank',()=>{const s=shell(50,C.metal);for(let j=0;j<4;j++){s.box(0,9+j*11.4,.4,W,3.2,.6,C.dark);for(let i=0;i<5;i++){const q=hash(i,j,77);s.box(-17.6+i*8.8,9+j*11.4,1,3.6,2.5,.4,q<.3?C.cool:q<.4?C.warm:C.glass,{em:q<.4?.5:.05})}}sign(s,'БАНК',46.4,C.snow,C.leaf,{w:20,px:1.1});return top(s,50)});
 /* ochre plaster: six floors, a dark red ground floor */
 make('ochre6',()=>{const s=shell(74,C.ochre);s.box(0,6,.4,W,6,.6,C.base);for(let i=-1;i<=1;i++)s.box(i*14.4,6,1.1,5.4,4,.5,i?C.cool:C.warm,{em:.5});for(let j=1;j<6;j++)for(let i=-1;i<=1;i++)win(s,i*14.4,8+j*12,83,{w:4.4,h:4.4});s.box(0,13,.6,W,.8,1.2,C.cream2).box(0,73.4,.8,W,1,1.6,C.cream2);return top(s,74)});
 make('ochre9',()=>{const s=shell(110,C.orange);for(let j=0;j<9;j++){const y=8+j*12;if(!j)continue;for(const x of[-15.4,15.4])win(s,x,y,87,{w:3.8});s.box(0,y-2.8,2.8,8.6,3,2.6,C.panel2).box(0,y+2.8,2.4,8,2.6,2.4,hash(j,3,87)<.4?C.warm:C.glass,{em:hash(j,3,87)<.4?.5:.05})}
  shopfront(s,C.white,0,21,{g:C.cool,em:.5});s.box(0,13.4,1.6,21.4,1.8,.8,C.red,{em:.45});s.box(-21,60,.6,.9,50,.6,C.cream2);return top(s,110)});
 /* glass: a grid of panes, some of them holding the sky */
 const panes=(s,y0,y1,ny,cs,seed,hw=20.6)=>{const dy=(y1-y0)/ny;for(let j=0;j<ny;j++)for(let i=0;i<5;i++){const q=hash(i,j,seed),on=q<.16;s.box((i-2)*hw/2.5,y0+(j+.5)*dy,.8,hw/5-.45,dy/2-.45,.6,on?C.warm:cs[Math.floor(hash(j,i,seed+1)*cs.length)],{em:on?.5:.13})}};
 make('glass10',()=>{const s=shell(122,C.panel2);shopfront(s,C.grey,0,21.6,{g:C.cool,em:.5});panes(s,14,114,10,[C.sky,C.sky2,C.sky3,C.glass],91);for(const x of[-21.4,21.4])s.box(x,64,1.2,.9,56,1,C.panel2);s.box(0,118,1.2,18,2.2,.6,C.blue,{em:.4});return top(s,122)});
 make('glass6',()=>{const s=shell(74,C.stone);s.box(0,6.4,.6,20.4,5,.7,C.cool,{em:.42}).box(0,12.8,1.4,21.4,1.5,1.4,C.dark);panes(s,15,71,6,[C.sky,C.sky2,C.sky3,C.sky2],97);return top(s,74)});
 /* pale stone with tall narrow windows, no two rows in line */
 make('stone6',()=>{const s=shell(74,C.stone);for(let j=1;j<6;j++){s.box(0,2+j*12,.2,W,.3,.4,C.frieze);for(let i=0;i<4;i++){const q=hash(i,j,101),x=-16.5+i*11+(j%2?2:-2);s.box(x,8+j*12,.5,1.9,4.9,.6,q<.3?C.warm:C.glass,{em:q<.3?.55:.05})}}s.box(0,6.4,.6,21,6,.8,C.warm,{em:.55});for(const x of[-14,-5,5,14])s.box(x,6.4,1.4,.6,6,.5,C.dark);s.box(0,13.4,1.6,21.4,1.6,1.4,C.red,{em:.35});return top(s,74)});
 /* white metal sheets, wide windows; one of them says "student" */
 const white=(word)=>()=>{const s=shell(50,C.metal);for(let i=0;i<5;i++)s.box(-17.6+i*8.8,25,.1,.25,25,.3,C.grey);for(let j=0;j<4;j++){s.box(0,14+j*12,.1,W,.25,.3,C.grey);if(word&&j===2){sign(s,word,8+j*12,C.blue,0,{px:1.12});continue}for(const x of[-11,11])win(s,x,8+j*12,103,{w:6.6,h:4,f:C.white,lit:.3})}if(!word)s.box(0,14.2,1.2,13,1.5,.6,C.sky,{em:.4});return top(s,50)};
 make('white4',white());make('student',white('ОЮУТАН'));
 /* red-brown walls over a white row of shop windows; the middle is a round glass front */
 make('redshop',()=>{const s=shell(44,C.brick2);for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)win(s,i*14.4,22+j*12,107,{w:4.6,h:4});shopfront(s,C.white,0,21.8,{g:C.cool,em:.55});s.box(0,14,3,21.8,1.4,3.4,C.red,{em:.35});return top(s,44)});
 make('redshopb',()=>{const s=shell(44,C.brick2);for(let j=0;j<5;j++){s.e(0,19+j*5,-3,19,2.7,8,[C.sky,C.glass,C.sky2,C.glass,C.sky][j],{em:.14}).e(0,21.6+j*5,-3,19.2,.5,8.2,C.dark)}shopfront(s,C.white,0,21.8,{g:C.warm});sign(s,'ДЭЛГҮҮР',14.2,C.snow,C.red,{x:1.2,w:20.4,z:5,px:.95});return top(s,44)});
 /* the big store by the maternity centre: brown stone, green mirrors, steps under a dark roof */
 const store=b=>()=>{const s=shell(62,C.granite);for(let j=0;j<8;j++)s.box(0,16+j*6,.1,W,.3,.3,C.granite2);for(let i=-1;i<=1;i+=2)s.box(i*8,38,.1,.3,24,.3,C.granite2);
  if(b){for(let j=0;j<7;j++)for(let i=0;i<3;i++)s.box(-11+i*11,20+j*5.6,.7,5,2.5,.6,hash(i,j,111)<.2?C.warm:hash(j,i,112)<.5?C.mirror:C.mirror2,{em:hash(i,j,111)<.2?.5:.14})}else for(let j=0;j<4;j++)s.box(0,21+j*10.6,.7,8,3.6,.6,j===2?C.warm:C.mirror,{em:j===2?.5:.14});
  s.box(0,6,.6,21.4,5.6,.7,C.cool,{em:.4});for(const x of[-15,-5,5,15])s.box(x,6,1.2,.6,5.6,.5,C.dark);if(b){s.box(0,14.4,7,W,2.2,7,C.maroon);for(const x of[-18,18])s.box(x,6.4,12,1.3,6.4,1.3,C.dark);s.box(0,1.4,10,20,1.4,10,C.grey)}else s.box(0,13.6,1.2,W,1.6,1,C.maroon);return top(s,62)};
 make('bilig',store(0));make('biligb',store(1));
 /* its name in gold, standing on the edge of the roof */
 if(turns.bilig)M.biligsign=still(()=>{const s=new Clay();s.box(0,13,-3,47,11.6,.7,C.maroon,{em:.2,paint:1});for(const x of[-40,-14,14,40])s.box(x,1,-3,.8,2,.8,C.dark);Landmarks.sign(s,'БИЛИГ',0,13,-2,3,C.warm,.8);return s},1);
 make('extra',()=>{const s=shell(50,C.yellow);for(const x of[-19.4,-6.4])s.box(x,25,.4,2.4,25,.6,C.leaf);for(let j=0;j<4;j++)for(const x of[-13,0])win(s,x,8+j*12,113,{w:3.8});s.box(13,29,1,8,18,.6,C.panel2,{em:.1}).box(13,38,1.7,6.4,5,.4,C.red,{em:.25}).box(13,24,1.7,6.4,2,.4,C.leaf,{em:.2}).box(13,17,1.7,6.4,2,.4,C.red,{em:.2});s.box(13,6,.8,6,6,.7,C.cool,{em:.5});return top(s,50)});
 make('kinder',()=>{const s=shell(26,C.tan);for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)win(s,i*14.4,8+j*11,127,{w:5.4,h:3.8,lit:.2,g:C.sky});s.box(0,2,.3,W,2,.5,C.grey);return top(s,26)});
 make('school',()=>{const s=shell(38,C.plaster);for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)win(s,i*14.4,8+j*11.4,131,{w:5.6,h:4.2,lit:.24});s.box(0,2,.3,W,2,.5,C.base).box(0,36.6,.6,W,1.4,1,C.brick2);return top(s,38)});
 /* the long panel blocks: pale, balconies in white rows */
 make('white9',()=>{const s=shell(110,C.panel);for(let j=0;j<9;j++){const y=8+j*12;s.box(0,y+6.2,.2,W,.35,.4,C.grey);win(s,15.4,y,137,{w:4});if(j){s.box(-6,y-3,2.6,14.4,2.5,2.4,hash(j,1,139)<.7?C.white:C.grey);for(let i=0;i<4;i++){const q=hash(i,j,141);s.box(-16.6+i*7,y+2.4,1.8,3,2.8,1.8,q<.28?C.warm:q<.42?C.cool:C.glass,{em:q<.42?.5:.05})}}else win(s,-13,y,137)}s.box(1,5.4,1.2,4.4,5.4,.8,C.dark).box(1,12,4,6.6,.9,4.6,C.grey).e(1,10.2,5,1.5,1,1.2,C.warm,{em:1});return top(s,110)});
 make('pattern9',()=>{const s=new Clay();s.box(0,55,-D/2,32,55,D/2,C.panel);for(let j=0;j<9;j++){const y=8+j*12;s.box(0,y+6.2,.2,32,.35,.4,C.grey);for(const x of[-23,23])if(j)win(s,x,y,149,{w:4.4});if(j)s.box(0,y+3.4,.7,8,.9,.4,C.pattern).box(0,y-3.4,.7,8,.9,.4,C.pattern).box(j%2?-7.2:7.2,y,.7,.9,4,.4,C.pattern).box(j%2?3:-3,y,.7,4.4,.9,.4,C.pattern).box(j%2?6.6:-6.6,y-1.6,.7,.9,1.8,.4,C.pattern)}
  for(let j=0;j<4;j++)s.box(0,1.6+j*3,6,22,1.35,6,j%2?C.whitebrick:C.brick2);s.box(-6,7,12.4,5,3.4,.5,C.warm,{em:.6}).box(8,5.4,12.4,2.8,5.4,.5,C.door).box(0,13.2,6,22.6,1,6.6,C.snow);s.box(0,111.2,-D/2,32.05,1.4,D/2+.6,C.snow);return s});
 make('mint9',()=>{const s=shell(110,C.mint);s.box(-1,58,.3,12.6,50,.4,C.cream2);for(let j=0;j<9;j++){const y=8+j*12;if(!j)continue;win(s,17,y,151,{w:3.6});s.box(-6.4,y-2.6,2.8,6.6,2.6,2.6,C.loggia).box(-6.4,y+2.8,2.6,6,2.8,2.4,hash(j,5,153)<.36?C.warm:C.glass,{em:hash(j,5,153)<.36?.5:.05}).box(-6.4,y+6,2.8,6.8,.5,2.6,C.white);win(s,6,y,157,{w:3.4})}
  shopfront(s,C.whitebrick,0,21.8,{g:C.cool,em:.45});s.box(-6,13.6,1.6,14,1.7,.8,C.sky,{em:.4});return top(s,110)});
 make('green5',()=>{const s=shell(62,C.panel);for(const x of[-20.4,0,20.4])s.box(x,31,.4,1.7,31,.5,C.teal);for(let j=0;j<5;j++){const y=8+j*12;if(!j)continue;win(s,-12.6,y,163,{w:4});s.box(10.4,y-2.8,2.8,7.4,2.6,2.6,j%2?C.panel2:C.teal).box(10.4,y+2.6,2.4,6.8,2.6,2.2,hash(j,2,167)<.4?C.warm:C.glass,{em:hash(j,2,167)<.4?.5:.05})}
  s.box(-9,6.4,3,10,6.4,3,C.yellow).box(-9,6,6.3,7.6,3.6,.5,C.warm,{em:.6}).box(-9,13.4,3,10.6,1,3.6,C.snow);sign(s,'ХҮНС',11.8,C.snow,C.red,{x:-9,px:.8,z:6.2});s.box(12,5,1.2,4,5,.8,C.dark);return top(s,62)});
 /* tiled walls, dark red window frames; the middle has a strip of blue glass over the door */
 const tile=b=>()=>{const s=shell(74,C.tile);for(let j=0;j<12;j++)s.box(0,4+j*6,.1,W,.25,.3,C.grey);for(let j=0;j<6;j++)for(const x of b?[-15.6,15.6]:[-11,11])if(j||!b)win(s,x,8+j*12,173,{w:b?4:5.2,h:4.2,f:C.door,lit:.3});
  if(b){for(let j=0;j<10;j++)s.box(0,18+j*5.4,1,6.4,2.4,.7,hash(j,1,179)<.2?C.warm:j%3?C.sky:C.sky2,{em:hash(j,1,179)<.2?.5:.14});s.box(0,5.4,1.2,7,5.4,.8,C.cool,{em:.5});sign(s,'КАРАОКЕ',14,C.snow,C.red,{x:1.6,w:20,z:3,px:.92})}else s.box(0,2.6,.4,W,2.6,.6,C.granite);return top(s,74)};
 make('tile6',tile(0));make('tile6b',tile(1));
 /* a house still being built: floors, posts and nothing between them */
 make('frame6',()=>{const s=new Clay(),d=60;s.box(0,36,-d/2-4,W-1,36,d/2-4,C.shade);for(let j=0;j<=6;j++)s.box(0,j*12+1,-d/2,W,1.2,d/2,C.concrete);for(let j=0;j<6;j++){for(const x of[-20,0,20])s.box(x,j*12+7,-1.6,1.5,6,1.5,C.concrete);if(hash(j,7)<.5)s.box(10,j*12+6,-2,8.4,4.4,.6,C.brick)}for(const x of[-14,6,17])s.box(x,79,-6,.35,4,.35,C.brick2);s.box(0,74.6,-d/2,W,1,d/2,C.snow);for(let j=2;j<5;j++)s.box(-10,j*12+7,1.4,9,5.4,.3,C.leaf);return s});
 make('dormer',()=>{const s=shell(38,C.panel2);for(let j=0;j<3;j++)for(const x of j?[-13,0,13]:[-13,13])win(s,x,8+j*11,181,{w:4,lit:.36});s.box(0,5,1,4,5,.7,C.dark);for(const x of[-19.8,19.8])s.box(x,26,1.2,2,9,.5,C.blue,{em:.25});top(s,38);s.box(0,43,-8,9,5,8,C.white).box(0,43,.3,5.4,3,.5,C.warm,{em:.5}).box(0,48.8,-8,10.4,1.2,9,C.snow);return s});
 /* one floor of grey stone, red doors */
 make('stall',()=>{const s=shell(17,C.whitebrick,52);for(const x of[-15,3])s.box(x,6,.6,4.4,6,.6,C.door);for(const x of[-6,13])s.box(x,8,.6,3.4,3.2,.6,C.cool,{em:.5});s.box(0,15.4,1.6,21.6,1.6,1.6,C.grey);sign(s,'ХҮНС',14.6,C.snow,C.blue,{x:-7,px:.95,z:3.2});s.box(12,14.6,3.2,7,2.6,.6,C.red,{em:.35});return top(s,17,52)});
 /* two floors: a band of windows over a red sign */
 make('market',()=>{const s=shell(28,C.panel2);s.box(0,21.6,.5,20.6,3.4,.6,C.glass);for(let i=0;i<5;i++){const q=hash(i,1,191);if(q<.5)s.box(-16.4+i*8.2,21.6,1.1,3.6,2.8,.4,q<.3?C.warm:C.cool,{em:.55})}shopfront(s,C.white,0,21.6,{g:C.warm,door:-14});sign(s,'ДЭЛГҮҮР',14.2,C.snow,C.red,{x:2.2,w:19.6,px:.9});return top(s,28)});
 make('computers',()=>{const s=shell(17,C.blue,52);for(let i=0;i<4;i++)s.box(-16.5+i*11,10,.1,.25,7,.3,C.sky2);for(const x of[-14.6,-.6])s.box(x,5.6,.7,6,3.8,.6,C.cool,{em:.45});s.box(14.6,5.2,.8,4.4,5.2,.6,C.dark).box(14.6,5.2,1.4,3.2,4.2,.4,C.warm,{em:.6});sign(s,'COMPUTER',13.2,C.snow,0,{px:.88,z:1});return top(s,17,52)});
 /* temple schools: red walls, white windows, a dark roof with its corners turned up */
 const eaves=(s,hw,y,d,c)=>{s.box(0,y,-d/2,hw+3,1.2,d/2+3,c);for(let i=0;i<5;i++)s.box(0,y+1.8+i*1.7,-d/2,hw+1-i*3.4,1,d/2+1-i*(d*.09),i>1?C.snow:c);for(const x of[-1,1])s.e(x*(hw+3),y+1.8,2.4,3.4,2,3.4,c).e(x*(hw+5.4),y+3.8,3.2,1.8,1.7,1.8,C.gold);s.box(0,y-.6,3.4,hw+2,.5,.5,C.gold,{em:.12})};
 make('redtemple',()=>{const s=new Clay(),d=50;s.box(0,14,-d/2,40,14,d/2,C.wall).box(0,1.6,-d/2,41,1.6,d/2+1,C.grey).box(0,25,.3,40,1.6,.6,C.maroon);for(let i=0;i<6;i++)win(s,-32.5+i*13,13.4,197,{w:4,h:4.8,lit:.4});s.box(0,8,1.2,5,8,.8,C.maroon).box(0,8,2,3.4,6.6,.5,C.gold,{em:.14});eaves(s,40,29,d,C.tiles);s.box(0,42,-d/2,14,4,8,C.wall);s.box(0,46.6,-d/2,17,1,11,C.tiles).box(0,48.4,-d/2,12,1,8,C.snow).e(0,51,-d/2,2,2.6,2,C.gold,{em:.2});return s});
 /* the tall orange shop below Gandan */
 make('orangetall',()=>{const s=new Clay(),d=46;s.box(0,31,-d/2,29,31,d/2,C.orange);for(let j=1;j<5;j++){s.box(0,2+j*12,.4,29,.8,.8,C.white);for(let i=0;i<4;i++)win(s,-20.4+i*13.6,8+j*12,199,{w:4.6,h:3.8})}s.box(0,6,.6,27,5.6,.7,C.warm,{em:.55});for(const x of[-14,0,14])s.box(x,6,1.4,.7,5.6,.5,C.dark);sign(s,'ДЭЛГҮҮР',13.4,C.snow,C.blue,{px:1.2});eaves(s,29,62,d,C.tiles);return s});
 make('brickhouse',()=>{const s=new Clay();s.box(0,12,-20,30,12,20,C.brick2).box(0,2,-20,30.6,2,20.6,C.grey);for(const x of[-19,0,19])win(s,x,15,211,{w:5,h:4.4,lit:.7});for(let i=0;i<9;i++)s.box(0,25+i*1.8,-20,33-i*.5,1.1,23.4-i*2.5,i>6||i%4===3?C.snow:C.roof);for(let i=0;i<4;i++)s.e(-22+i*15,28+i%2*3,-5,8,1.6,6,C.snow);return s.cap([18,28,-28],[18,46,-28],2.2,2.2,C.brick).e(18,46.8,-28,2.6,1.2,2.6,C.snow)});
}
return{LOOK,ONE,real,turn,pieces}})();
