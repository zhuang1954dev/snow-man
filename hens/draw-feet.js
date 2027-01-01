const {chromium}=require('playwright'),fs=require('fs');
const K='#3a2a24';
const P=(d,f,w=0)=>`<path d="${d}" fill="${f}" ${w?`stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`;
const S=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const E=(x,y,rx,ry,f,w=0,a=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${a} ${x} ${y})" ${w?`stroke="${K}" stroke-width="${w}"`:''}/>`;
/* side view chick without legs, sitting on y=0, facing right */
const chick=(x,y)=>`<g transform="translate(${x} ${y-16})">`+S('M-4 9 V15 M-7 16 L-4 14 L2 16 M4 9 V15 M1 16 L4 14 L10 16','#e9a93a',2.4)+S('M-1 -11 Q-4 -17 -8 -15 M-1 -11 Q1 -18 5 -16',K,2)+E(0,0,11.5,11,'#fffdf8',2.2)
 +P('M10.5 -3 L16 -0.5 L10.5 2 Z','#d98a3a',1.3)+E(5,-3.5,1.8,2.1,K)+E(5.6,-4.2,.6,.6,'#fff')+E(5,2,2.6,1.6,'#f8c9c4')+S('M-7 0 Q-4 7 3 4',K,2)+'</g>';
const legs=(a,b,top)=>[a,b].map(x=>S(`M${x} ${top} V-2 M${x-5} 0 L${x} -3 L${x+8} 0`,'#e9a93a',3.5)).join('');
/* A: plump and round */
const A=legs(-9,11,-14)+P('M-26 -34 C-46 -54 -50 -36 -40 -34 C-52 -32 -46 -18 -28 -20 Z','#e7c58f')
 +P('M-34 -30 C-34 -58 -8 -54 2 -56 C2 -78 36 -82 38 -58 C40 -44 38 -14 4 -11 C-24 -9 -34 -16 -34 -30 Z','#f6dfae')
 +P('M16 -74 C14 -84 22 -84 23 -78 C25 -87 33 -84 30 -76 C37 -79 38 -71 31 -70 Z','#d6423a')+P('M36 -60 L49 -55 L36 -50 Z','#eaa23a')+E(36,-46,3.5,5,'#d6423a')
 +E(27,-62,3,3.4,K)+E(28,-63.2,1,1,'#fff')+E(25,-52,5,3,'#f2a99c')+P('M-22 -36 C-8 -46 16 -40 10 -26 C0 -16 -18 -20 -22 -36 Z','#e7c58f');
/* B: speckled brown farm hen with a fan tail */
let sp='';[[-18,-22],[-6,-18],[8,-20],[20,-26],[-22,-34],[22,-38],[2,-14],[14,-14]].forEach(([x,y])=>sp+=E(x,y,2,1.4,'#f1d9b0'));
const B=legs(-6,12,-18)+P('M-22 -30 C-48 -74 -34 -76 -24 -52 C-28 -84 -10 -74 -12 -44 Z','#6e4128')+P('M-24 -30 C-56 -60 -58 -40 -34 -30 Z','#8a5534')
 +P('M-32 -34 C-26 -52 -8 -44 6 -46 C14 -54 12 -72 26 -74 C40 -74 40 -60 38 -50 C44 -28 30 -12 4 -11 C-20 -11 -34 -20 -32 -34 Z','#a9693d')
 +sp+P('M18 -72 C18 -80 24 -80 26 -75 C29 -82 36 -78 33 -72 Z','#d6423a')+P('M37 -64 L49 -60 L37 -55 Z','#eaa23a')+P('M34 -55 C32 -46 41 -44 40 -53 Z','#d6423a')
 +E(30,-64,3.2,3.2,'#fff')+E(30.8,-64,2,2,K)+P('M-20 -34 C-4 -46 20 -36 8 -24 C-4 -16 -18 -22 -20 -34 Z','#8a5534')+S('M-12 -28 q10 6 20 0','#6e4128',2);
/* C: same look as the player's chicks, mother sized */
const C=legs(-9,11,-10)+P('M-24 -30 L-44 -46 L-38 -32 L-48 -26 L-26 -18 Z','#fffdf8',3.5)+E(-2,-30,30,25,'#fffdf8',3.5)+E(16,-50,22,22,'#fffdf8',3.5)+E(-2,-30,28,23,'#fffdf8')+E(16,-50,20,20,'#fffdf8')
 +P('M8 -71 C5 -82 14 -82 15 -75 C17 -85 27 -81 22 -72 C30 -76 31 -67 24 -69 Z','#f0777a',3)+P('M36 -55 L49 -49 L36 -44 Z','#d98a3a',3)+E(27,-55,3.3,3.8,K)+E(26,-44,6,3.6,'#f8c9c4')
 +P('M-18 -34 C-4 -44 16 -34 6 -22 C-4 -14 -18 -20 -18 -34 Z','#f3ead8',3);
const bg='data:image/png;base64,'+fs.readFileSync('/tmp/claude-0/s/443895971270/scratchpad/barn-ground.png').toString('base64');
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1170" height="870">';
[['A',A],['B',B],['C',C]].forEach(([n,h],i)=>{const y=i*290;
 
 svg+=`<svg x="0" y="${y}" width="1170" height="290" viewBox="0 355 390 96.67" preserveAspectRatio="none"><image href="${bg}" width="390" height="844"/></svg>`;
 const base=y+(437-355)*3;
 svg+=`<g transform="translate(0 ${base}) scale(3)">`+[60,90,120,150,180].map(x=>chick(x,0)).join('')+`<g transform="translate(250 0)">${h}</g></g>`;
 svg+=`<rect x="14" y="${y+14}" width="56" height="48" fill="#fff"/><text x="42" y="${y+50}" font-size="34" font-family="sans-serif" text-anchor="middle" fill="${K}">${n}</text>`;
 if(i)svg+=`<rect x="0" y="${y-2}" width="1170" height="4" fill="#fff"/>`;});
svg+='</svg>';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1170,height:870},deviceScaleFactor:2});await p.setContent('<body style="margin:0">'+svg);await p.screenshot({path:'hens-feet.png'});await b.close();})();
