window.mainReady=true;
const $=s=>document.querySelector(s),root=document.documentElement,
calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// Loader
const hide=()=>setTimeout(()=>$('.loader')?.classList.add('done'),Math.max(0,2600-performance.now()));
document.readyState==='complete'?hide():addEventListener('load',hide);

// Theme
const btn=$('.mode'),meta=$('meta[name=theme-color]');
const setTheme=t=>{root.dataset.theme=t;btn?.setAttribute('aria-pressed',t==='dark');if(meta)meta.content=t==='dark'?'#0e1116':'#f6f8f9'};
setTheme(root.dataset.theme||'light');
// awww-style theme transitions: grow, wave, wipe, outer, any
const wave=p=>'polygon(-20% 0%,'+Array.from({length:41},(_,i)=>`${-8+p*116+Math.sin(i*.55+p*9)*6}% ${i*2.5}%`)+',-20% 100%)';
let last;
btn?.addEventListener('click',()=>{
const t=root.dataset.theme==='dark'?'light':'dark';
const apply=()=>{setTheme(t);try{localStorage.setItem('theme',t)}catch(e){}};
if(calm||!document.startViewTransition)return apply();
const kinds=['grow','wave','wipe','outer','any'].filter(k=>k!==last),k=last=kinds[Math.random()*kinds.length|0];
const r=btn.getBoundingClientRect(),W=innerWidth,H=innerHeight;
const [x,y]=k==='grow'?[r.x+13,r.y+13]:k==='outer'?[W/2,H/2]:[Math.random()*W,Math.random()*H];
const R=Math.hypot(Math.max(x,W-x),Math.max(y,H-y));
let f=[`circle(0px at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`];
if(k==='outer')f.reverse();
if(k==='wave')f=Array.from({length:25},(_,i)=>wave(i/24));
if(k==='wipe')f=['polygon(-60% 0,-60% 0,-100% 100%,-100% 100%)','polygon(-60% 0,160% 0,120% 100%,-100% 100%)'];
root.dataset.vt=k;
const vt=document.startViewTransition(apply);
vt.ready.then(()=>root.animate({clipPath:f},{duration:1200,easing:'cubic-bezier(.65,0,.35,1)',fill:'both',pseudoElement:`::view-transition-${k==='outer'?'old':'new'}(root)`})).catch(()=>{});
vt.finished.finally(()=>delete root.dataset.vt);
});

// Scroll: progress bar + name echo spreads
const bar=$('.progress'),echo=$('.echo');
const onScroll=()=>{const max=root.scrollHeight-innerHeight;
if(bar)bar.style.transform=`scaleX(${max>0?scrollY/max:0})`;
if(echo&&!calm)echo.style.setProperty('--s',8+Math.min(scrollY/12,40)+'px')};
addEventListener('scroll',onScroll,{passive:true});onScroll();

// Reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
document.querySelectorAll('.year').forEach(el=>el.textContent=new Date().getFullYear());

// Mopping fish: a random spot above the footer text on every visit
const mop=$('.mop');
function place(){if(!mop)return;let prev=.5,x;
try{prev=+localStorage.getItem('mopx')||.5}catch(e){}
do x=Math.random();while(Math.abs(x-prev)<.2);
try{localStorage.setItem('mopx',x)}catch(e){}
mop.style.left=x*100+'%';mop.style.translate=-x*100+'% 0';
mop.style.bottom=Math.random()*18+'px';
mop.style.scale=Math.random()<.5?'-1 1':'1 1'}
place();addEventListener('pageshow',e=>e.persisted&&place());

// Engraved scrollwork (original artwork): one mirrored motif, reused for the hero crest and the loader ring
const BLADES=['M0 -6C8 -24 40 -14 46 -36C52 -56 32 -68 20 -58C12 -50 18 -36 29 -41C22 -43 20 -50 26 -54C34 -59 44 -50 39 -37C33 -22 8 -30 0 -6Z',
'M0 -44C2 -62 24 -58 25 -74C26 -86 12 -88 11 -79C11 -74 16 -73 18 -76C17 -69 10 -70 9 -78C8 -92 30 -92 30 -76C30 -58 6 -60 0 -44Z',
'M0 -64C9 -72 7 -84 0 -100Z','M30 -19Q44 -20 52 -6Q38 -13 30 -19Z','M27 -65Q40 -72 39 -90Q34 -76 27 -65Z'],
LINES=['M4 -12C20 0 46 0 53 -16C58 -30 45 -34 43 -25C42 -20 48 -19 49 -23','M46 -36C60 -46 57 -68 42 -71C34 -72 31 -64 37 -62','M0 -70C4 -76 3 -83 0 -90','M2 -2C6 -20 2 -34 10 -46'],
BEADS=[[8,-30,2.6],[8,-38,1.8],[7,-44,1.2]];
function motif(L,next,glint){const k=L/100,sc=d=>d.replace(/-?\d+/g,v=>(v*k).toFixed(1));
const p=(d,c)=>`<path class="${c}" pathLength="1" style="--d:${next()}s" d="${sc(d)}"/>`;
const half=BLADES.map(d=>p(d,'b')).join('')+LINES.map(d=>p(d,'')).join('')+BEADS.map(([x,y,r])=>`<circle class="b" pathLength="1" style="--d:${next()}s" cx="${x*k}" cy="${y*k}" r="${r*k}"/>`).join('')+(glint?p(BLADES[0],'g'):'');
return half+`<g transform="scale(-1 1)">${half}</g>`}
const delays=(start,step,wrap)=>{let n=0;return()=>(start+(n++%wrap)*step).toFixed(2)};

// Layered line flowers set into the scrollwork
function flower(x,y,r,k,next){
const p=d=>`<path pathLength="1" style="--d:${next()}s" d="${d}"/>`;
const petal=s=>`M0 0C${-.55*s} ${-.25*s} ${-.5*s} ${-.95*s} 0 ${-s*.9}C${.1*s} ${-s} 0 ${-s} 0 ${-s}C${.5*s} ${-.95*s} ${.55*s} ${-.25*s} 0 0`;
let g='';for(let i=0;i<k;i++)g+=`<g transform="rotate(${i*360/k})">${p(petal(r))}${p(petal(r*.66))}${p(`M0 ${-r*.2}Q${r*.08} ${-r*.34} 0 ${-r*.5}`)}</g>`;
const o=v=>`<circle pathLength="1" style="--d:${next()}s" r="${v}"/>`;
return `<g transform="translate(${x} ${y})"><circle class="d" style="--d:${next()}s" r="${r*.74}"/><g class="f">${g}${o(r*.16)}${o(r*.08)}</g></g>`}

const ring=$('.loader svg');
if(ring&&!calm){const next=delays(0,.025,28);
ring.innerHTML=[64,69].map(r=>`<circle pathLength="1" style="--d:0s" r="${r}"/>`).join('')+Array.from({length:10},(_,i)=>`<g transform="rotate(${i*36}) translate(0 -72)">${motif(56,next)}</g>`).join('')+[0,1,2,3,4].map(i=>{const a=(i*72+18)*Math.PI/180;return flower(Math.sin(a)*112,-Math.cos(a)*112,14,6,next)}).join('')}

const svg=$('.bloom');
if(svg){const next=delays(2.4,.05,40);
svg.innerHTML=[[300,350,0,320],[300,350,180,300],[300,190,180,130],[300,515,0,130],[190,350,-90,140],[410,350,90,140]].map(([x,y,a,L])=>`<g transform="translate(${x} ${y}) rotate(${a})">${motif(L,next,L>200)}</g>`).join('')+[[300,350,46,8],[165,205,42,6],[435,205,42,6],[182,512,32,5],[418,512,32,5]].map(([x,y,r,k])=>flower(x,y,r,k,next)).join('');
}

// One winding branch: grows out of the hero crest and follows the scroll down to the footer
const crest=$('.bloom'),foot=$('footer');
if(crest&&foot){
document.body.insertAdjacentHTML('beforeend','<svg class="branch" aria-hidden="true"></svg>');
const br=document.body.lastElementChild;
const el=(d,c='')=>`<path class="${c}" pathLength="1" d="${d}"/>`;
const sc=(d,k)=>d.replace(/-?\d+/g,v=>(v*k).toFixed(1));
const curl=(x,y,a,s,len)=>{let d=`M${x} ${y}`;for(let i=0;i<34;i++){a+=s*(.04+i*.007);const p=len/24*(1-i/48);x+=Math.cos(a)*p;y+=Math.sin(a)*p;d+=`L${x.toFixed(1)} ${y.toFixed(1)}`}return d};
let key,H=0,lines=[],sprouts=[],ys=[];
const grow=()=>{const edge=calm||scrollY+innerHeight>=H-4?1e9:scrollY+innerHeight*Math.max(.84,1-scrollY/innerHeight*.5),i=ys.findIndex(y=>y>edge),f=i<0?1:i/ys.length;
lines.forEach(l=>l.style.strokeDashoffset=1-f);sprouts.forEach(g=>g.classList.toggle('on',+g.dataset.y<edge))};
const build=()=>{const W=root.clientWidth;H=Math.ceil(foot.getBoundingClientRect().bottom+scrollY);
if(key===W+','+H)return;key=W+','+H;
const small=W<760,pt=crest.createSVGPoint();pt.x=300;pt.y=648;
const o=pt.matrixTransform(crest.getScreenCTM()),P=[[o.x,o.y+scrollY],[o.x,o.y+scrollY+25]];
let side=1;
document.querySelectorAll('.split').forEach(sec=>{const r=sec.getBoundingClientRect(),top=r.top+scrollY,st=getComputedStyle(sec),pad=parseFloat(st.paddingLeft),v=parseFloat(st.paddingTop);
const x=side>0?r.right-pad*.5:r.left+pad*.5,amp=Math.min(24,pad*.3),px=P.at(-1)[0];
P.push([px+(x-px)*.25,top-v*.3],[px+(x-px)*.55,top+v*.38],[px+(x-px)*.82,top+v*.12],[x,top+v+30]);
for(let y=top+v+180,k=0;y<top+r.height-v-40;y+=150,k++)P.push([x+(k%2?amp:-amp),y]);
P.push([x,top+r.height-v*.8]);side=-side});
const fy=$('.floor').getBoundingClientRect().top+scrollY,lx=P.at(-1)[0];
P.push([lx+(W/2-lx)*.5,fy-10],[W/2,fy+40]);
let d=`M${P[0].join(' ')}`;
for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;
d+=`C${b[0]+(c[0]-a[0])/7} ${b[1]+(c[1]-a[1])/7} ${c[0]-(e[0]-b[0])/7} ${c[1]-(e[1]-b[1])/7} ${c[0]} ${c[1]}`}
br.setAttribute('height',H);br.innerHTML=el(d,'m');
const m=br.firstChild,L=m.getTotalLength(),at=l=>m.getPointAtLength(l),dir=l=>{const p=at(l),q=at(l+2);return[p,Math.atan2(q.y-p.y,q.x-p.x)]};
ys=[];for(let l=0;l<L;l+=8)ys.push(at(l).y);
let twine='';for(let l=0;l<L;l+=6){const[p,a]=dir(l),w=(small?4:9)*Math.sin(l/34);twine+=(l?'L':'M')+`${(p.x-Math.sin(a)*w).toFixed(1)} ${(p.y+Math.cos(a)*w).toFixed(1)}`}
let out='',n=0;const next=()=>((n++%14)*.05).toFixed(2),k=small?.24:.66;
for(let l=50,i=0;l<L-30;l+=small?75:105,i++){const[p,a]=dir(l),s=i%2?1:-1,g=`<g transform="translate(${p.x} ${p.y}) rotate(${a*180/Math.PI+90}) scale(${s} 1)">`;
const bit=i%4===3?flower(p.x,p.y,small?7:16,6,next)
:i%4===1?el(curl(p.x,p.y,a,s,small?24:66))+g+el(sc(BLADES[4],k),'b')+el(sc(BLADES[3],k),'b')+'</g>'
:g+el(sc(BLADES[0],k),'b')+el(sc(LINES[1],k))+el(sc(LINES[0],k*.8))+'</g>';
out+=`<g class="sp" data-y="${p.y}">${bit}</g>`}
const end=P.at(-1);out+=`<g class="sp" data-y="${end[1]}">${flower(end[0],end[1],small?11:20,8,next)}</g>`;
br.innerHTML+=el(twine,'t')+out;
lines=[...br.querySelectorAll('.m,.t')];sprouts=[...br.querySelectorAll('.sp')];grow()};
new ResizeObserver(build).observe($('main'));addEventListener('load',build);
addEventListener('scroll',grow,{passive:true});addEventListener('resize',grow)}

// Copy wallet addresses (falls back to selecting the text)
document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',async()=>{
const code=b.parentElement.querySelector('code');
try{await navigator.clipboard.writeText(code.textContent.trim());b.textContent='Copied'}
catch(e){getSelection().selectAllChildren(code);b.textContent='Selected'}
setTimeout(()=>b.textContent='Copy',1800)}));
