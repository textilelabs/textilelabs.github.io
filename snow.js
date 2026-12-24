/* Textile Labs winter: snow falls on the home hero and settles on the big painted word.
   Brush it off with the pointer. Runs 1 December to 6 January only (add ?snow=1 to force it). */
(function(){
  const now=new Date(), mo=now.getMonth(), winter=mo===11||(mo===0&&now.getDate()<=6);
  const hero=document.getElementById('hero'), word=document.getElementById('word');
  if(!hero||!word||!(winter||/[?&]snow=1/.test(location.search))) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv=document.createElement('canvas'); cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
  hero.appendChild(cv);
  const g=cv.getContext('2d'), C=3;
  let W=0,H=0,flakes=[],cols=[],runs=[],seen=true,raf=0,last=0,built=false;
  const rand=(a,b)=>a+Math.random()*(b-a);
  function flake(anywhere){ const z=Math.random(); return {x:rand(-20,W+20), y:anywhere?rand(-H,0):rand(-40,-4), r:1+z*z*2.8, v:22+z*44, ph:rand(0,6.3), sw:rand(6,22), lands:Math.random()<0.75}; }
  // the word's top edges, found from the same letters the painter uses, so every paint style shares them
  function build(){
    const hb=hero.getBoundingClientRect(), wb=word.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio||1,2); W=hb.width; H=hb.height; cv.width=W*dpr; cv.height=H*dpr; g.setTransform(dpr,0,0,dpr,0,0);
    const ww=Math.floor(wb.width), wh=Math.round(wb.height), ox=wb.left-hb.left, oy=wb.top-hb.top;
    const m=document.createElement('canvas'); m.width=ww; m.height=wh; const mg=m.getContext('2d',{willReadFrequently:true});
    mg.font='900 100px Fraunces'; mg.font='900 '+(100*ww*0.99/mg.measureText('Loom').width)+'px Fraunces'; mg.fillText('Loom',0,wh*0.96);
    const a=mg.getImageData(0,0,ww,wh).data, deep=Math.max(9,wh*0.085), at=(x,y)=>a[(y*ww+x)*4+3]>110;
    cols=Array.from({length:Math.ceil(W/C)+1},()=>[]);
    for(let i=0;i<cols.length;i++){ const x=Math.floor(i*C-ox); if(x>=0&&x<ww){ for(let y=1;y<wh;y++) if(at(x,y)&&!at(x,y-1)) cols[i].push({i,x:i*C,y:oy+y,d:0,max:deep}); }
      cols[i].push({i,x:i*C,y:H+1,d:0,max:deep*0.8,floor:true}); }
    runs=[]; const open=new Map();
    cols.forEach((col,i)=>col.forEach(s=>{ const l=i&&cols[i-1].find(p=>!p.next&&p.floor===s.floor&&Math.abs(p.y-s.y)<=7); if(l){ l.next=s; s.prev=l; open.get(l).push(s); open.set(s,open.get(l)); } else { const r=[s]; runs.push(r); open.set(s,r); } }));
    runs.forEach(r=>r.forEach((s,k)=>{ const p=r[Math.max(0,k-2)], n=r[Math.min(r.length-1,k+2)], slope=Math.abs(n.y-p.y)/Math.max(C,n.x-p.x);
      const end=s.floor?1:Math.min(1,(Math.min(k,r.length-1-k)+1)/5); s.max*=Math.max(0.12,1-slope/2.2)*end*(0.8+0.2*Math.sin(s.x*0.045)+0.12*Math.sin(s.x*0.13)); }));
    if(still) runs.forEach(r=>r.forEach(s=>s.d=s.floor?0:s.max*0.6));
    built=true;
  }
  function settle(s,v){ s.d=Math.min(s.max,s.d+v); [s.prev,s.next].forEach(n=>{ if(n&&s.d-n.d>1.4){ const m=(s.d-n.d-1.4)/2; s.d-=m; n.d=Math.min(n.max,n.d+m); } }); }
  function step(dt,t){
    if(flakes.length<Math.min(260,W/5.5)) flakes.push(flake(false));
    for(const f of flakes){
      const py=f.y; f.y+=f.v*dt; f.x+=Math.sin(t*0.0009+f.ph)*f.sw*dt+(f.vx||0)*dt; if(f.vx) f.vx*=0.95;
      const col=f.lands&&cols[Math.round(f.x/C)];
      if(col){ for(const s of col){ const top=s.y-s.d; if(py<top&&f.y>=top&&s.d<s.max){ settle(s,f.r*0.9); for(let k=1,l=s.prev,n=s.next;k<3;k++){ if(l){ settle(l,f.r*0.5/k); l=l.prev; } if(n){ settle(n,f.r*0.5/k); n=n.next; } } Object.assign(f,flake(false)); break; } } }
      if(f.y>H+8) Object.assign(f,flake(false));
    }
  }
  function drift(part){ // one unbroken stretch of settled snow
    if(part.length<2) return;
    g.beginPath(); g.moveTo(part[0].x,part[0].y+1.5);
    part.forEach(s=>g.lineTo(s.x,s.y-s.d)); for(let k=part.length-1;k>=0;k--) g.lineTo(part[k].x,part[k].y+1.5);
    g.closePath(); g.fillStyle='#FFFDF9'; g.fill(); g.lineJoin='round'; g.lineWidth=1.2; g.strokeStyle='rgba(88,108,156,.42)'; g.stroke();
  }
  function draw(){
    g.clearRect(0,0,W,H);
    for(const r of runs){ let part=[]; for(const s of r){ if(s.d>0.7) part.push(s); else { drift(part); part=[]; } } drift(part); }
    g.fillStyle='#FFFDF9'; g.strokeStyle='rgba(88,108,156,.4)'; g.lineWidth=0.8;
    for(const f of flakes){ g.beginPath(); g.arc(f.x,f.y,f.r,0,6.3); g.fill(); g.stroke(); }
  }
  function tick(t){ raf=0; const dt=Math.min(0.05,(t-last)/1000||0); last=t; step(dt,t); draw(); run(); }
  function run(){ if(!raf&&seen&&!still&&built) raf=requestAnimationFrame(tick); }
  hero.addEventListener('pointermove',e=>{
    if(!built) return; const b=hero.getBoundingClientRect(), x=e.clientX-b.left, y=e.clientY-b.top, R=34;
    for(let i=Math.max(0,Math.floor((x-R)/C));i<=Math.min(cols.length-1,Math.ceil((x+R)/C));i++) for(const s of cols[i]){
      if(s.d>1&&Math.hypot(s.x-x,s.y-s.d/2-y)<R){ if(!still&&flakes.length<420&&Math.random()<0.25) flakes.push({x:s.x,y:s.y-s.d,r:rand(1,2.6),v:rand(60,130),ph:rand(0,6.3),sw:10,vx:(s.x-x)*3,lands:false}); s.d*=0.35; } }
    if(still) draw();
  });
  new IntersectionObserver(es=>{ seen=es[0].isIntersecting; run(); }).observe(hero);
  let rt; addEventListener('resize',()=>{ clearTimeout(rt); rt=setTimeout(()=>{ const b=hero.getBoundingClientRect(); if(built&&(Math.abs(b.width-W)>2||Math.abs(b.height-H)>120)){ build(); draw(); run(); } },450); });   // a phone's address bar must not wipe the snow
  window.TLSnow={start(){ if(built) return; build(); for(let i=0;i<60&&!still;i++){ const f=flake(false); f.y=rand(0,H); f.lands=false; flakes.push(f); } draw(); run(); }};
})();
