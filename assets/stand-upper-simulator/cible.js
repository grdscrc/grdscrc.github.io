/* Stand-upper Simulator : mini-jeu de la cible (🗑️ Trash)
   Le micro 🎤 part du bas de l'écran, rebondit sur les murs : toucher la cible 🎯 réussit, toucher une bombe 💣 échoue tout de suite.
   Normal : la cible seule. Difficile : la cible et trois bombes. */

// placement de la cible et des bombes, en fractions de la zone de jeu, sans chevauchement ni trop près du micro
function placeItems(lvl,rng=Math.random){
  const items=[{kind:"target",x:.15+rng()*.7,y:.12+rng()*.2}], nb=lvl>=2?3:0;
  for(let k=0;k<nb;k++){ let p,tries=0;
    do{ p={kind:"bomb",x:.1+rng()*.8,y:.2+rng()*.45}; tries++; }
    while(tries<200&&items.some(o=>Math.hypot(o.x-p.x,(o.y-p.y)*1.25)<.2));
    items.push(p); }
  return items;
}
// résultat d'un tir : premier objet touché (« target », « bomb » ou rien) et décalage par rapport au centre de la cible (0 = plein centre)
function targetOutcome(hit,off=1){
  if(hit==="bomb") return {note:0,detail:"Boum : tu as touché une bombe",success:false};
  if(hit!=="target") return {note:0,detail:"Cible ratée : bide",success:false};
  return off<.4?{note:1,detail:"En plein dans le mille !",success:true}:{note:.7,detail:"Cible touchée",success:true};
}

if(typeof GAMES!=="undefined") GAMES.d=function(el,{lvl,speed,word},done){
  el.innerHTML=`<div class="gtitle">${lvl>=2?"🎯 Touche la cible, évite les 💣":"🎯 Touche la cible"}</div><canvas id="cv"></canvas>`;
  $("hint").textContent="La visée balaie : tape pour lancer le micro. Il rebondit sur les murs";
  const cv=$("cv"),ctx=cv.getContext("2d"),dpr=devicePixelRatio||1; fitCanvas(cv,4/5); const W=cv.clientWidth,H=cv.clientHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.scale(dpr,dpr);
  const u=W/320, rT=22*u, rB=18*u, r=13*u, L={x:W/2,y:H-24*u};
  const items=placeItems(lvl).map(o=>({...o,x:o.x*W,y:o.y*H,rad:o.kind==="target"?rT:rB}));
  let aim=null,mic=null,shot=false,over=false,hit=null,off=1,t0=performance.now(),tShot=0,raf,last=t0,flash=null;
  const emo=(e,x,y,size)=>{ ctx.font=`${size}px system-ui`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(e,x,y); };
  const loop=now=>{ const dt=Math.min(.033,(now-last)/1000); last=now;
    if(!shot){ const a=Math.sin((now-t0)/1000*2.4*speed)*1.2; aim={dx:Math.sin(a),dy:-Math.cos(a)}; }
    ctx.clearRect(0,0,W,H); ctx.fillStyle="rgba(0,0,0,.35)"; ctx.fillRect(0,0,W,H);
    for(const o of items) emo(o.kind==="target"?"🎯":"💣",o.x,o.y,o.rad*2);
    if(aim&&!shot){ ctx.strokeStyle="rgba(251,238,228,.7)"; ctx.setLineDash([6,8]); ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(L.x,L.y); ctx.lineTo(L.x+aim.dx*140*u,L.y+aim.dy*140*u); ctx.stroke(); ctx.setLineDash([]); emo("🎤",L.x,L.y,r*2.2); }
    if(mic){ // sous-pas : le micro n'avance jamais de plus d'un demi-rayon à la fois, pour ne rien traverser
      const steps=Math.max(1,Math.ceil(Math.hypot(mic.vx,mic.vy)*dt/(r*.5)));
      for(let st=0;st<steps&&mic;st++){ mic.x+=mic.vx*dt/steps; mic.y+=mic.vy*dt/steps;
        if(mic.x<r){mic.x=r;mic.vx*=-1;} if(mic.x>W-r){mic.x=W-r;mic.vx*=-1;} if(mic.y<r){mic.y=r;mic.vy*=-1;}
        const o=items.find(o=>Math.hypot(o.x-mic.x,o.y-mic.y)<o.rad+r);
        if(o){ hit=o.kind; off=Math.hypot(o.x-mic.x,o.y-mic.y)/(o.rad+r); flash={e:o.kind==="target"?"💥":"💥",x:o.x,y:o.y}; if(o.kind==="bomb") SFX.boom(); else SFX.tick(); mic=null; resolve(); }
        else if(mic.y>H+r||now-tShot>4000){ mic=null; resolve(); } }
      if(mic) emo("🎤",mic.x,mic.y,r*2.2); }
    if(flash) emo(flash.e,flash.x,flash.y,rT*2.6);
    if(over) return; raf=requestAnimationFrame(loop); };
  raf=requestAnimationFrame(loop);
  let resolved=false;
  function resolve(){ if(resolved) return; resolved=true; setTimeout(()=>{ over=true; cancelAnimationFrame(raf);
    const o=targetOutcome(hit,off); PUNCH=`(Blague sur ${def(word)} qui ${o.success?"dénonce":"se moque"})`; done(o.note,o.detail); },650); }
  const fire=()=>{ if(!aim||shot||over) return; shot=true; SFX.swish(); mic={x:L.x,y:L.y,vx:aim.dx*900*u,vy:aim.dy*900*u}; tShot=performance.now(); };
  const pd=e=>{ e.preventDefault(); fire(); }, kd=e=>{ if(e.key===" "||e.key==="Enter"){ e.preventDefault(); fire(); } };
  setTimeout(()=>{ document.addEventListener("pointerdown",pd); document.addEventListener("keydown",kd); },60);
  return ()=>{ over=true; cancelAnimationFrame(raf); document.removeEventListener("pointerdown",pd); document.removeEventListener("keydown",kd); };
};

if(typeof module!=="undefined"&&module.exports) module.exports={placeItems, targetOutcome};
