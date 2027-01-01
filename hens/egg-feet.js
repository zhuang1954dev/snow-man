const {chromium}=require('playwright'),fs=require('fs');
const K='#3a2a24';
const P=(d,f,w=0)=>`<path d="${d}" fill="${f}" ${w?`stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`;
const S=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const E=(x,y,rx,ry,f,w=0,a=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${a} ${x} ${y})" ${w?`stroke="${K}" stroke-width="${w}"`:''}/>`;

const egg=(x,y,a)=>E(x,y-18,16,21,'#f7ecd2',2.5,a);
const shell=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(.85)">`+P('M-18 -16 L-11 -24 L-4 -14 L5 -25 L18 -17 L14 0 L0 7 L-14 0 Z','#f7ecd2',2.5)+'</g>';
const face=(dx=5.5,r=2.3)=>E(-dx,-3,r,r*1.15,K)+E(dx,-3,r,r*1.15,K)+E(-dx+.8,-3.9,.8,.8,'#fff')+E(dx+.8,-3.9,.8,.8,'#fff')+P('M-3.5 1 L3.5 1 L0 5.5 Z','#e8913a');
const V={
 A:E(0,0,15,15,'#fffdf8',2.5)+S('M0 -15 Q-3 -22 -8 -20 M0 -15 Q2 -23 7 -21',K,2.2)+face()+E(-9.5,2,3,1.8,'#f8c9c4')+E(9.5,2,3,1.8,'#f8c9c4'),
 B:E(0,0,15,14.5,'#ffd95e')+E(-13,3,5,7,'#f4c542',0,25)+E(13,3,5,7,'#f4c542',0,-25)+S('M-3 -14 Q-4 -20 1 -21 M1 -14 Q3 -19 7 -18','#ffd95e',3.5)+face(),
 C:P('M0 -17 C12 -17 17 -4 16 4 C15 14 -15 14 -16 4 C-17 -4 -12 -17 0 -17 Z','#fbf0d6')+S('M-2 -16 Q0 -24 6 -22','#fbf0d6',4)+face(6,3.2)+E(-10,3,3.5,2,'#f2a99c')+E(10,3,3.5,2,'#f2a99c')};
const bg='data:image/png;base64,'+fs.readFileSync('/tmp/claude-0/s/443895971270/scratchpad/barn-ground.png').toString('base64');
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1170" height="400">';
['A','B','C'].forEach((n,i)=>{const X=i*390;
 svg+=`<svg x="${X}" y="0" width="390" height="400" viewBox="130 375 130 133"><image href="${bg}" width="390" height="844"/></svg>`;
 let g=E(0,0,56,13,'#b39447');
 [[-14,-20,-20,1],[22,-15,28,0],[-36,2,-40,1],[37,3,17,1],[3,-1,-7,1],[-17,7,48,0]].forEach(([x,y,a,h])=>{
  if(!h){g+=egg(x,y+8,a);return;}
  g+=`<g transform="translate(${x} ${y-27}) rotate(${a*.2})">${V[n]}</g>`+shell(x,y,a*.4)+S(`M${x-7} ${y+4} v5 m-3 1 l3 -2 l6 2 M${x+5} ${y+4} v5 m-3 1 l3 -2 l6 2`,'#e9a93a',2.6);});
 for(let k=-4;k<=4;k++)g+=S(`M${k*12-12} ${7+(k%2)*3} L${k*12+12} ${15-(k%2)*4}`,'#d9bb6a',2.5);
 svg+=`<g transform="translate(${X+195} 290) scale(2.7)">${g}</g><rect x="${X+14}" y="14" width="56" height="48" fill="#fff"/><text x="${X+42}" y="50" font-size="34" font-family="sans-serif" text-anchor="middle" fill="${K}">${n}</text>`;
 if(i)svg+=`<rect x="${X-2}" width="4" height="400" fill="#fff"/>`;});
svg+='</svg>';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1170,height:400},deviceScaleFactor:2});await p.setContent('<body style="margin:0">'+svg);await p.screenshot({path:'eggs-feet.png'});await b.close();})();
