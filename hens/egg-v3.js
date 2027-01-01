const {chromium}=require('playwright'),fs=require('fs');
const K='#3a2a24';
const P=(d,f,w=0)=>`<path d="${d}" fill="${f}" ${w?`stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`;
const S=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const E=(x,y,rx,ry,f,w=0,a=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${a} ${x} ${y})" ${w?`stroke="${K}" stroke-width="${w}"`:''}/>`;

const face=(dx=5.5,r=2.3)=>E(-dx,-3,r,r*1.15,K)+E(dx,-3,r,r*1.15,K)+E(-dx+.8,-3.9,.8,.8,'#fff')+E(dx+.8,-3.9,.8,.8,'#fff')+P('M-3.5 1 L3.5 1 L0 5.5 Z','#e8913a');
const V={
 A:E(0,0,15,15,'#fffdf8',2.5)+S('M0 -15 Q-3 -22 -8 -20 M0 -15 Q2 -23 7 -21',K,2.2)+face()+E(-9.5,2,3,1.8,'#f8c9c4')+E(9.5,2,3,1.8,'#f8c9c4'),
 B:E(0,0,15,14.5,'#ffd95e')+E(-13,3,5,7,'#f4c542',0,25)+E(13,3,5,7,'#f4c542',0,-25)+S('M-3 -14 Q-4 -20 1 -21 M1 -14 Q3 -19 7 -18','#ffd95e',3.5)+face(),
 C:P('M0 -17 C12 -17 17 -4 16 4 C15 14 -15 14 -16 4 C-17 -4 -12 -17 0 -17 Z','#fbf0d6')+S('M-2 -16 Q0 -24 6 -22','#fbf0d6',4)+face(6,3.2)+E(-10,3,3.5,2,'#f2a99c')+E(10,3,3.5,2,'#f2a99c')};

const SH='#f7ecd2', IN='#dcc9a0';
/* three ways an egg breaks; (0,0) is where it sits */
const cup={
 /* 1: jagged break round the middle */
 zig:P('M-17 -17 L-12 -11 L-9 -21 L-3 -13 L1 -19 L6 -11 L11 -22 L13 -14 L17 -18 C19 -2 10 8 0 8 C-11 8 -19 -3 -17 -17 Z',SH,2),
 /* 2: slanting crack, one side high, with a flake hanging */
 slant:P('M-17 -10 L-10 -12 L-8 -7 L-1 -14 L2 -12 L8 -23 L11 -20 L15 -27 C21 -10 14 8 0 8 C-12 8 -19 0 -17 -10 Z',SH,2)+P('M-8 -7 L-6 0 L-1 -6 Z',IN,1.5)+S('M4 -15 L6 -7 L2 -2',K,1.3),
 /* 3: a hole pecked through the front, the chick looks out */
 hole:(c)=>E(0,-9,17,21,SH,2)+P('M-11 -14 L-6 -13 L-5 -21 L1 -17 L7 -22 L8 -14 L13 -11 L8 -6 L11 1 L3 0 L-1 6 L-5 -1 L-12 0 L-8 -7 Z','#5a4630',2)+`<g transform="translate(0 -7) scale(.6)">${c}</g>`+P('M12 8 L20 5 L19 13 Z',SH,1.5)};
/* marks on a shell, picked at random and kept inside its lower half */
const marks=()=>{const k=Math.floor(Math.random()*4), r=(a,b)=>a+Math.random()*(b-a); let m='';
 if(k===1) for(let i=0;i<9;i++) m+=E(r(-12,12),r(-5,5),r(.8,1.6),r(.8,1.4),'#b98a5a');
 if(k===2) for(let i=0;i<4;i++) m+=E(-10+i*7+r(-2,2),r(-4,4),r(2,3.2),r(1.6,2.6),'#d9a77a');
 if(k===3) m+=S('M-13 0 q3 -5 6 0 t6 0 t6 0 t6 0','#c98f62',2);
 return m;};
/* a piece of shell worn as a hat */
const cap=`<g transform="translate(2 -13) rotate(12)">`+P('M-13 2 C-12 -12 12 -12 13 2 L8 -2 L4 4 L-1 -2 L-6 4 L-9 -1 Z',SH,2)+'</g>';
const feet=S('M-4 12 v4 h3 M4 12 v4 h3','#e9a93a',1.6);
const egg=(x,y,a)=>E(x,y-14,14,18,SH,2,a)+S(`M${x-5} ${y-26} l4 6 l-3 5 l5 4`,K,1.3);
const bg='data:image/png;base64,'+fs.readFileSync('/tmp/claude-0/s/443895971270/scratchpad/barn-ground.png').toString('base64');
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1170" height="640">';
svg+=`<rect width="1170" height="400" fill="#3a2a1f"/>`;
[0].forEach((i)=>{const X=390; let turn=0; const mix=()=>V['AB'[turn++%2]];
 svg+=`<svg x="${X}" y="0" width="390" height="400" viewBox="130 375 130 133"><image href="${bg}" width="390" height="844"/></svg>`;
 const out=(x,y,kind,hat,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">${feet}<g transform="translate(0 -19)">${mix()}${hat?cap:''}</g>${cup[kind]}${marks()}</g>`;
 let g=E(0,3,62,14,'#b39447')+egg(30,-14,22)+`<g transform="translate(30 -24) rotate(22)">${marks()}</g>`+out(-22,-20,'zig',1,-6)+out(16,-22,'slant',0,7)
  +`<g transform="translate(-42 -1) rotate(-14)">${cup.hole(V.B)}<g transform="translate(0 1)">${marks()}</g></g>`+out(2,0,'slant',1,-4)
  +`<g transform="translate(40 -2)">${feet}<g transform="translate(0 -3)">${mix()}${cap}</g></g>`;
 for(let k=-4;k<=4;k++)g+=S(`M${k*13-12} ${13+(k%2)*2} L${k*13+12} ${19-(k%2)*3}`,'#d9bb6a',2);
 svg+=`<g transform="translate(${X+195} 285) scale(2.7)">${g}</g>`;
 });
svg+=`<rect y="400" width="1170" height="240" fill="#5b402b"/>`;
[cup.zig+marks(),cup.slant+marks(),cup.hole(V.A)+marks(),cup.zig+marks()].forEach((g,i)=>{
 svg+=`<g transform="translate(${165+i*280} 560) scale(3.4)">${g}</g>`;});
svg+='</svg>';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1170,height:640},deviceScaleFactor:2});await p.setContent('<body style="margin:0">'+svg);await p.screenshot({path:'eggs-ab.png'});await b.close();})();
