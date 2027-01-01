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
const clamp=(v)=>Math.max(0,Math.min(1,v));
const crack=(d,k)=>k>0?`<path d="${d}" fill="none" stroke="${K}" stroke-width="1.8" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-100*k}"/>`:'';
const LINE={zig:'M-16 -17 L-12 -11 L-9 -21 L-3 -13 L1 -19 L6 -11 L11 -22 L13 -14 L16 -18',
 slant:'M-17 -10 L-10 -12 L-8 -7 L-1 -14 L2 -12 L8 -23 L11 -20 L15 -27',
 hole:'M0 -10 L-7 -15 L-9 -23 M0 -10 L9 -18 L12 -24 M0 -10 L10 -4 M0 -10 L-2 2 L-8 5 M0 -10 L-12 -6'};
const TOP={zig:'M-17 -17 L-12 -11 L-9 -21 L-3 -13 L1 -19 L6 -11 L11 -22 L13 -14 L17 -18 C15 -38 -15 -38 -17 -17 Z',
 slant:'M-17 -10 L-10 -12 L-8 -7 L-1 -14 L2 -12 L8 -23 L11 -20 L15 -27 C8 -40 -18 -37 -17 -10 Z'};
const eggs=[[-10,-17,'slant','B',0,-22,3,.92],[17,-14,'zig','A',1,27,0,.96],[-25,3,'hole','B',0,-46,4,.85],[25,5,'zig','B',1,15,2,.92],[-1,5,'slant','A',1,-9,1,1.06]];
/* a woven bird nest: a dark hollow behind the eggs, a bowl of twigs in front of them */
let seed=7; const rnd=(a,b)=>a+(seed=(seed*16807)%2147483647)/2147483647*(b-a);
const twigs=(n,top,low)=>{let m='';for(let i=0;i<n;i++){const x=rnd(-60,60), t=1-(x/68)**2, y=rnd(top(x),low(x)), len=rnd(12,26), d=rnd(-6,6);
 m+=S(`M${x-len/2} ${y-d/2} Q${x} ${y+rnd(2,7)} ${x+len/2} ${y+d/2}`,['#8a5a30','#a9733c','#c79452','#6b4423'][i%4],rnd(1.6,3));}return m;};
const back=P('M-68 -2 C-66 -24 66 -24 68 -2 C66 18 -66 18 -68 -2 Z','#4a2f1a',2)+twigs(60,(x)=>-18+(x/68)**2*14,(x)=>-8+(x/68)**2*10);
const front=P('M-68 -2 C-40 14 40 14 68 -2 C64 22 40 34 0 34 C-40 34 -64 22 -68 -2 Z','#7d5230',2.5)+twigs(150,(x)=>9-(x/68)**2*9,(x)=>30-(x/68)**2*22)
 +S('M-72 -8 q8 4 14 10 M70 -7 q-7 3 -12 10 M-50 30 l-14 6 M48 30 l15 4','#a9733c',2.4);
const skins=eggs.map(()=>'');
function one([x,y,kind,col,hat,tilt,order,size],i,t){
 const k=clamp((t-0.6-order*0.85)/2.2), shake=k>0&&k<.6?Math.sin(t*34+i)*7*Math.min(1,k*3):0;
 const line=clamp((k-.15)/.4), open=clamp((k-.58)/.22), up=clamp((k-.68)/.32);
 const pop=up<1?Math.sin(up*Math.PI)*5:0, cy=-10-9*up-pop;
 let g=`<g transform="translate(${x} ${y}) rotate(${tilt+shake}) scale(${size})">`;
 if(open===0){ g+=E(0,-14,17,22,SH,2)+skins[i]+crack(LINE[kind],line)+'</g>'; return g; }
 if(kind==='hole'){
  g+=E(0,-14,17,22,SH,2)+`<g transform="translate(0 -10) scale(${.35+.65*open}) translate(0 10)">${cup.hole(up>0?V[col]:'').replace(E(0,-9,17,21,SH,2),'').replace(P('M12 8 L20 5 L19 13 Z',SH,1.5),'')}</g>`+skins[i];
  for(const [dx,dy] of [[-1,-.4],[1,-.6],[.7,.8],[-.8,.7]]) if(open<1) g+=`<g transform="translate(${dx*30*open} ${-10+dy*24*open+18*open*open}) rotate(${open*300*dx})">`+P('M-3 -2 L4 -1 L-1 4 Z',SH,1.2)+'</g>';
  g+=`<g transform="translate(${12+8*open} ${6*open})">`+P('M0 2 L8 -1 L7 7 Z',SH,1.5)+'</g></g>'; return g;
 }
 g+=`<g transform="translate(0 ${cy})">${V[col]}</g>`+cup[kind]+skins[i];
 const fly=clamp((k-.58)/.42), side=x<0?-1:1;
 if(hat){ const ty=(1-fly)*0+fly*(cy+6);
  g+=`<g transform="translate(${fly*2} ${ty - Math.sin(fly*Math.PI)*22}) rotate(${fly*12})">`+(fly<1?P(TOP[kind],SH,2):'')+'</g>'+(fly===1?`<g transform="translate(0 ${cy})">${cap}</g>`:''); }
 else g+=`<g transform="translate(${side*26*fly} ${-16*Math.sin(fly*Math.PI)+20*fly*fly}) rotate(${side*130*fly} 0 -26)">`+P(TOP[kind],SH,2)+'</g>';
 return g+'</g>';
}
const frame=(t)=>{
 let g=back;
 for(const i of [0,1,2,3,4]) g+=one(eggs[i],i,t);
 g+=front;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440"><svg width="640" height="440" viewBox="100 380 190 130"><image href="${bg}" width="390" height="844"/></svg><rect width="640" height="440" fill="#1d140d55"/><g transform="translate(320 300) scale(4)">${g}</g></svg>`;
};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:640,height:440}});await p.setContent('<body style="margin:0">');
 for(let i=0;i<78;i++){await p.evaluate((h)=>document.body.innerHTML=h,frame(i*0.1));await p.screenshot({path:`hf/${String(i).padStart(3,'0')}.png`});}
 await b.close();})();
