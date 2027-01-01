const {chromium}=require('playwright');
const L='#33262a';
const o=(w=7)=>`stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const R=(x,y,w,h,f,s=4,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s?o(s):''}/>`;
const P=(d,f='none',s=7)=>`<path d="${d}" fill="${f}" ${s?o(s):''}/>`;
const C=(x,y,r,f,s=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${s?o(s):''}/>`;
// original chick, unit radius 100
function chick(x,y,r,{hat,scarf,corn,feet=true}={}){
  let s=`<g transform="translate(${x} ${y}) scale(${r/100})">`;
  if(feet) s+=P('M-34 92 L-36 112 M-50 118 L-36 110 L-22 118 M34 92 L36 112 M22 118 L36 110 L50 118','none',9).replaceAll(L,'#e0912f');
  s+=C(0,0,100,'#fffefb',8);
  if(!hat) s+=P('M-4 -99 Q-22 -128 -36 -118 M-4 -99 Q-2 -138 14 -134 M-4 -99 Q14 -118 30 -114','none',7);
  s+=C(-34,-18,9,L)+C(34,-18,9,L)+C(-31,-21,3,'#fff')+C(37,-21,3,'#fff');
  s+=`<ellipse cx="-57" cy="6" rx="14" ry="8" fill="#f6b3ac"/><ellipse cx="57" cy="6" rx="14" ry="8" fill="#f6b3ac"/>`;
  s+=P('M-17 -2 Q0 -14 17 -2 L0 16 Z','#f5a930',5)+P('M-14 0 H14','none',4);
  s+=P('M-96 10 Q-124 30 -104 58 Q-84 58 -78 34','#fffefb',7)+P('M96 10 Q124 30 104 58 Q84 58 78 34','#fffefb',7);
  if(scarf){
    const d='M-85 48 Q0 82 85 48 L78 70 Q0 108 -78 70 Z';
    s+=`<clipPath id="sc"><path d="${d}"/></clipPath>`+P(d,'#d9413f',0)+`<g clip-path="url(#sc)" stroke="#fff" stroke-width="16">`+[-60,-20,20,60].map(a=>`<path d="M${a} 30 L${a-6} 110"/>`).join('')+'</g>'+P(d,'none',6);
    s+=P('M40 80 L66 74 L76 126 L48 132 Z','#d9413f',6)+P('M46 100 L70 95','none',9).replace(L,'#fff');
  }
  if(hat) s+=P('M-70 -72 Q-62 -140 0 -142 Q62 -140 70 -72 L48 -88 L30 -66 L10 -90 L-12 -68 L-30 -90 L-50 -66 Z','#f7ecd2',7)+P('M22 -128 l10 16 l-12 10','none',5);
  if(corn) s+=`<g transform="translate(108 48) rotate(22)">`+`<ellipse rx="23" ry="48" fill="#f7c93c" ${o(6)}/>`+P('M-8 -38 V30 M8 -38 V30 M-20 -18 H20 M-22 2 H22 M-20 22 H20','none',3).replace(L,'#cf9420')+P('M-24 8 Q-26 52 0 58 Q26 52 24 8 Q12 40 0 44 Q-12 40 -24 8 Z','#7fae4a',6)+'</g>';
  return s+'</g>';
}
function barn(x,y,w,h){
  let s=`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 700 900">`;
  s+=R(0,0,700,900,'#a8713f',0);
  for(let i=140;i<560;i+=42) s+=R(i,0,42,720,i%84?'#b47c48':'#a9723f',2);
  // floor
  s+=P('M0 900 L140 700 H560 L700 900 Z','#8a5a33',4);
  for(const [a,b] of [[100,230],[260,317],[350,350],[440,383],[600,470]]) s+=P(`M${a} 900 L${b} 700`,'none',3);
  // log side walls in perspective
  for(const m of [1,0]){
    let g=m?'<g transform="translate(700 0) scale(-1 1)">':'<g>';
    for(let i=0;i<12;i++){const a=i*75,b=i*(700/12);g+=P(`M0 ${a} L140 ${b} V${b+700/12} L0 ${a+75} Z`,i%2?'#8f5c33':'#9d6839',4);}
    s+=g+'</g>';
  }
  // small window
  s+=R(300,60,100,100,'#243a63',10,4)+P('M350 60 V160 M300 110 H400','none',6)+C(376,86,11,'#f8edc0')+C(320,135,3,'#fff')+C(330,80,2,'#fff');
  // beams with iron plates
  s+=R(0,190,700,36,'#6f4526',5)+[120,350,580].map(a=>R(a-16,186,32,44,'#55565c',4,3)+C(a,198,4,'#b9bbc2')+C(a,218,4,'#b9bbc2')).join('');
  // loft
  s+=R(0,420,250,28,'#6f4526',5)+R(0,342,250,14,'#7d5030',4)+[20,80,140,200,238].map(a=>R(a,356,12,64,'#7d5030',4)).join('');
  s+=R(20,282,110,62,'#e2b755',5,10)+P('M50 282 V344 M100 282 V344','none',5);
  s+=R(450,420,250,28,'#6f4526',5)+R(450,342,250,14,'#7d5030',4)+[450,505,560,620,675].map(a=>R(a,356,12,64,'#7d5030',4)).join('');
  // ladder
  s+=P('M196 422 L150 752 M244 422 L204 760','none',15)+P('M196 422 L150 752 M244 422 L204 760','none',8).replace(L,'#c08a4f');
  for(let i=0;i<7;i++) s+=P(`M${190-i*6} ${464+i*42} L${237-i*5.4} ${468+i*42}`,'none',8);
  // lamp
  s+=`<circle cx="566" cy="288" r="58" fill="#ffd66b" opacity=".28"/>`+P('M566 228 V262','none',5)+R(548,262,36,14,'#55565c',4,3)+R(552,276,28,34,'#ffd66b',4,8)+R(548,310,36,9,'#55565c',4,3);
  // feed on ground
  for(let i=0;i<150;i++){const a=(i*137)%660+20,b=808+((i*53)%82);s+=`<ellipse cx="${a}" cy="${b}" rx="6" ry="4" fill="${['#f7c93c','#e9b04a','#f3e0a6'][i%3]}" transform="rotate(${i*47%180} ${a} ${b})"/>`;}
  // hay, barrel, sacks
  const hay=(a,b)=>R(a,b,120,70,'#e2b755',5,10)+P(`M${a+32} ${b} v70 M${a+88} ${b} v70`,'none',5)+P(`M${a+48} ${b+20} l20 5 M${a+55} ${b+48} l22 -4 M${a+8} ${b+35} l16 4`,'none',3);
  s+=hay(20,740)+hay(48,670);
  s+=P('M560 650 Q540 710 560 780 H650 Q670 710 650 650 Z','#a56a38',6)+P('M551 680 H659 M551 750 H659','none',10).replace(L,'#55565c')+`<ellipse cx="605" cy="650" rx="45" ry="12" fill="#c08a4f" ${o(5)}/>`;
  s+=P('M590 850 Q575 780 610 768 L602 748 H650 L642 768 Q680 782 668 850 Z','#d8bd8a',6)+P('M607 767 H645','none',6);
  return s+'</svg>';
}
const T=(x,y,t,s=30)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-family="sans-serif" fill="${L}">${t}</text>`;
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1000"><rect width="1400" height="1000" fill="#f4efe6"/>`;
s+=barn(30,60,700,900)+chick(380,814,112)+chick(380,632,86,{scarf:1,feet:false})+chick(380,498,64,{hat:1,corn:1,feet:false})+T(380,42,'穀倉場景');
s+=T(1060,42,'小雞');
s+=chick(870,200,95)+chick(1070,240,55)+chick(1210,262,34)+T(1060,360,'大中小',24);
s+=T(1060,430,'配件');
s+=chick(860,580,75,{hat:1})+chick(1060,580,75,{scarf:1})+chick(1250,580,75,{corn:1})+T(860,710,'蛋殼帽',24)+T(1060,710,'紅白圍巾',24)+T(1250,710,'玉米',24);
s+=T(1060,775,'變身效果')+chick(1060,880,70);
for(const [a,b,r] of [[955,905,34],[985,938,28],[1135,935,32],[1165,900,30],[960,860,20],[1160,850,18]]) s+=C(a,b,r,'#fff',5);
for(const [a,b,k] of [[945,815,18],[1180,810,24],[1215,925,14],[905,925,13]]) s+=P(`M${a} ${b-k} Q${a} ${b} ${a+k} ${b} Q${a} ${b} ${a} ${b+k} Q${a} ${b} ${a-k} ${b} Q${a} ${b} ${a} ${b-k} Z`,'#f7c93c',4);
s+='</svg>';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:1000},deviceScaleFactor:2});await p.setContent('<body style="margin:0">'+s);await p.screenshot({path:'chick-draft.png'});await b.close();})();
