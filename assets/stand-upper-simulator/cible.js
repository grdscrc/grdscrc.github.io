/* Stand-upper Simulator : mini-jeu de la cible (🗑️ Trash)
   Le micro 🎤 part du bas, la visée balaie un angle de 90° tourné vers la cible ; il rebondit sur les murs puis s'arrête.
   Trois lancers : le micro repart de là où il s'est arrêté. Cible 🎯 touchée → 🙉🙈🙊 en alternance ; bombe 💣 touchée → 💀, échec immédiat.
   Normal : la cible seule. Difficile : la cible et trois bombes. */

const THROWS=3;
// cible touchée : les trois singes défilent à tour de rôle
const MONKEYS=["🙉","🙈","🙊"];
// départ du micro (fractions du terrain) ; aucune bombe ne barre la ligne droite départ → cible : il existe toujours un tir direct
const START={x:.5,y:.95};
function segDist(p,a,b){ const ax=a.x,ay=a.y*1.25,bx=b.x,by=b.y*1.25,px=p.x,py=p.y*1.25, vx=bx-ax,vy=by-ay;
  const t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy||1))); return Math.hypot(px-ax-t*vx,py-ay-t*vy); }
// placement de la cible et des bombes, en fractions de la zone de jeu, sans chevauchement ni trop près du micro
function placeItems(lvl,rng=Math.random){
  const items=[{kind:"target",x:.15+rng()*.7,y:.12+rng()*.2}], nb=lvl>=2?3:0;
  for(let k=0;k<nb;k++){ let p,tries=0;
    do{ p={kind:"bomb",x:.1+rng()*.8,y:.2+rng()*.45}; tries++; }
    while(tries<200&&(items.some(o=>Math.hypot(o.x-p.x,(o.y-p.y)*1.25)<.2)||segDist(p,START,items[0])<.13));
    items.push(p); }
  return items;
}
// direction de tir : balaie ±45° autour de la direction du micro vers la cible (phase ∈ [-1, 1])
function aimDir(from,to,phase){
  const base=Math.atan2(to.y-from.y,to.x-from.x), a=base+Math.max(-1,Math.min(1,phase))*Math.PI/4;
  return {dx:Math.cos(a),dy:Math.sin(a)};
}
// résultat : premier objet touché (« target », « bomb » ou rien) et décalage au centre de la cible (0 = plein centre)
function targetOutcome(hit,off=1){
  if(hit==="bomb") return {note:0,detail:"Boum : tu as touché une bombe",success:false};
  if(hit!=="target") return {note:0,detail:`Cible ratée en ${THROWS} lancers : bide`,success:false};
  return off<.4?{note:1,detail:"En plein dans le mille !",success:true}:{note:.7,detail:"Cible touchée",success:true};
}

if(typeof GAMES!=="undefined") GAMES.d=function(el,{lvl,speed,word},done){
  el.innerHTML=`<div class="gtitle">${lvl>=2?"🎯 Touche la cible, évite les 💣":"🎯 Touche la cible"}</div><canvas id="cv"></canvas>`;
  const hint=$("hint"), left=n=>{ hint.textContent=`Tape pour lancer le micro · lancers restants : ${"🎤".repeat(n)}`; };
  left(THROWS);
  const cv=$("cv"),ctx=cv.getContext("2d"),dpr=devicePixelRatio||1; fitCanvas(cv,4/5); const W=cv.clientWidth,H=cv.clientHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.scale(dpr,dpr);
  // icônes plus petites que le terrain, pour laisser de la place aux rebonds
  const u=W/320, rT=15*u, rB=12*u, r=9*u;
  const items=placeItems(lvl).map(o=>({...o,x:o.x*W,y:o.y*H,rad:o.kind==="target"?rT:rB}));
  const target=items.find(o=>o.kind==="target");
  const pos={x:START.x*W,y:START.y*H};   // le micro garde sa position d'un lancer à l'autre
  let throws=THROWS,aim=null,mic=null,over=false,hit=null,off=1,tAim=performance.now(),tShot=0,raf,last=tAim,flash=null;
  const emo=(e,x,y,size)=>{ ctx.font=`${size}px system-ui`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(e,x,y); };
  const loop=now=>{ const dt=Math.min(.033,(now-last)/1000); last=now;
    if(!mic&&!hit) aim=aimDir(pos,target,Math.sin((now-tAim)/1000*2.2*speed));
    ctx.clearRect(0,0,W,H); ctx.fillStyle="rgba(0,0,0,.35)"; ctx.fillRect(0,0,W,H);
    for(const o of items) if(!flash||flash.o!==o) emo(o.kind==="target"?"🎯":"💣",o.x,o.y,o.rad*2);
    if(!mic&&!hit&&aim){ ctx.strokeStyle="rgba(251,238,228,.7)"; ctx.setLineDash([5,7]); ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(pos.x,pos.y); ctx.lineTo(pos.x+aim.dx*110*u,pos.y+aim.dy*110*u); ctx.stroke(); ctx.setLineDash([]); }
    if(mic){ const f=Math.pow(.45,dt); mic.vx*=f; mic.vy*=f;
      // sous-pas : le micro n'avance jamais de plus d'un demi-rayon à la fois, pour ne rien traverser
      const steps=Math.max(1,Math.ceil(Math.hypot(mic.vx,mic.vy)*dt/(r*.5)));
      for(let st=0;st<steps&&mic;st++){ mic.x+=mic.vx*dt/steps; mic.y+=mic.vy*dt/steps;
        if(mic.x<r){mic.x=r;mic.vx*=-1;} if(mic.x>W-r){mic.x=W-r;mic.vx*=-1;} if(mic.y<r){mic.y=r;mic.vy*=-1;} if(mic.y>H-r){mic.y=H-r;mic.vy*=-1;}
        const o=items.find(o=>Math.hypot(o.x-mic.x,o.y-mic.y)<o.rad+r);
        if(o){ hit=o.kind; off=Math.hypot(o.x-mic.x,o.y-mic.y)/(o.rad+r); flash={o,e:o.kind==="bomb"?"💀":null};
          if(o.kind==="bomb") SFX.boom(); else SFX.tick(); pos.x=mic.x; pos.y=mic.y; mic=null; resolve(); } }
      if(mic&&(Math.hypot(mic.vx,mic.vy)<25*u||now-tShot>4000)){ pos.x=mic.x; pos.y=mic.y; mic=null; throws--;
        if(throws<=0) resolve(); else { left(throws); tAim=now; } } }
    emo("🎤",mic?mic.x:pos.x,mic?mic.y:pos.y,r*2.4);
    if(flash) emo(flash.e||MONKEYS[Math.floor(now/220)%3],flash.o.x,flash.o.y,flash.o.rad*2.6);
    if(over) return; raf=requestAnimationFrame(loop); };
  raf=requestAnimationFrame(loop);
  let resolved=false;
  function resolve(){ if(resolved) return; resolved=true; setTimeout(()=>{ over=true; cancelAnimationFrame(raf);
    const o=targetOutcome(hit,off); PUNCH=`(Blague sur ${def(word)} qui ${o.success?"dénonce":"se moque"})`; done(o.note,o.detail); },800); }
  const fire=()=>{ if(!aim||mic||hit||resolved||over) return; SFX.swish(); mic={x:pos.x,y:pos.y,vx:aim.dx*900*u,vy:aim.dy*900*u}; tShot=performance.now(); };
  const pd=e=>{ e.preventDefault(); fire(); }, kd=e=>{ if(e.key===" "||e.key==="Enter"){ e.preventDefault(); fire(); } };
  setTimeout(()=>{ document.addEventListener("pointerdown",pd); document.addEventListener("keydown",kd); },60);
  return ()=>{ over=true; cancelAnimationFrame(raf); document.removeEventListener("pointerdown",pd); document.removeEventListener("keydown",kd); };
};

if(typeof module!=="undefined"&&module.exports) module.exports={THROWS, MONKEYS, START, segDist, placeItems, aimDir, targetOutcome};
