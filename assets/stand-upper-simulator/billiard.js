/* Stand-upper Simulator : mini-jeu 🗑️ Trash, billard en un coup */

// résultat d'un coup. hit = numéro de la première boule touchée (rien si aucune), hitOff = biais du choc (0 = plein centre)
// facile : plein centre = ovation ; normal : la 8 = ovation, une colorée = rires ; difficile : empocher = ovation, toucher sans empocher = sourire gêné
function billiardOutcome(lvl,{scratch=false,hit=null,hitOff=1,potted=false}={}){
  if(scratch) return {note:0,detail:"Faute : la blanche est tombée dans un trou",success:false};
  if(!hit) return {note:0,detail:"Aucune boule touchée : bide",success:false};
  if(lvl===0) return hitOff<.35?{note:1,detail:"En plein centre !",success:true}:{note:.7,detail:"Touchée, de biais",success:true};
  if(lvl===1) return hit===8?{note:1,detail:"La 8 ! La salle explose",success:true,boom:true}:{note:.7,detail:`La ${hit} : ça passe`,success:true};
  return potted?{note:1,detail:"Empochée ! La salle explose",success:true,boom:true}:{note:.4,detail:"Touchée, mais pas empochée",success:false};
}

if(typeof GAMES!=="undefined") GAMES.d=function(el,{lvl,speed,word},done){
  const titles=["🎱 Touche la boule","🎱 Vise la 8 !","🎱 Empoche une boule !"];
  const hints=["Tape pour tirer quand la visée est bonne. En plein centre = ovation",
    "Boule colorée = rires, la 8 = ovation, rien = bide","Fais tomber une boule dans un trou de coin"];
  el.innerHTML=`<div class="gtitle">${titles[lvl]}</div><canvas id="cv"></canvas>`;
  $("hint").textContent=hints[lvl];
  const cv=$("cv"),ctx=cv.getContext("2d"),dpr=devicePixelRatio||1; fitCanvas(cv,4/5); const W=cv.clientWidth,H=cv.clientHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.scale(dpr,dpr);
  const u=W/320, R=16*u, r=10*u, B=6*u, P=42*u, L={x:W/2,y:H-24*u};
  const rx=(m=0)=>R+B+m+Math.random()*(W-2*(R+B+m));
  let balls=[];
  if(lvl===0) balls=[{n:3,c:"#d62828",x:rx(),y:H*(.15+Math.random()*.15)}];
  else if(lvl===1){ balls=[{n:8,c:"#111",x:rx(),y:H*.15+R},{n:3,c:"#d62828",x:0,y:0},{n:2,c:"#1d4ed8",x:0,y:0}];
    for(const b of balls.slice(1)){ let k=0; do{ b.x=rx(); b.y=H*(.3+Math.random()*.22); k++; } while(k<50&&balls.some(o=>o!==b&&o.x&&Math.hypot(o.x-b.x,o.y-b.y)<2*R+30*u)); } }
  else balls=[{n:5,c:"#f77f00",x:rx(W*.12),y:H*(.3+Math.random()*.2)}];
  const pockets=lvl===2?[[B,B],[W-B,B],[B,H-B],[W-B,H-B]]:[];
  balls.forEach(b=>{b.vx=0;b.vy=0;});
  let scratch=false,tShot=0,aim=null,cue=null,shot=false,over=false,hitB=null,hitOff=1,potted=false,tHit=0,t0=performance.now(),raf,last=t0;
  const ball=(x,y,rad,col,n)=>{ ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,rad,0,7); ctx.fill();
    if(n){ ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(x,y,rad*.48,0,7); ctx.fill(); ctx.fillStyle="#111"; ctx.font=`bold ${rad*.7}px system-ui`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(n,x,y+1); }
    ctx.fillStyle="rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(x-rad*.35,y-rad*.4,rad*.22,0,7); ctx.fill(); };
  const loop=now=>{ const dt=Math.min(.033,(now-last)/1000); last=now;
    if(!shot){ const a=Math.sin((now-t0)/1000*2.4*speed)*1.2; aim={dx:Math.sin(a),dy:-Math.cos(a)}; }
    ctx.fillStyle="#1f6b3a"; ctx.fillRect(0,0,W,H); ctx.strokeStyle="#5a2a14"; ctx.lineWidth=B*2; ctx.strokeRect(0,0,W,H);
    pockets.forEach(([x,y])=>{ ctx.fillStyle="#050505"; ctx.beginPath(); ctx.arc(x,y,P,0,7); ctx.fill(); });
    for(const b of balls){ if(b.gone) continue;
      if(b.vx||b.vy){ b.x+=b.vx*dt; b.y+=b.vy*dt; const f=Math.pow(.55,dt); b.vx*=f; b.vy*=f;
        if(pockets.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<P)){ b.gone=true; potted=true; SFX.tick(); resolve(); continue; }
        if(b.x<R+B){b.x=R+B;b.vx*=-.9;} if(b.x>W-R-B){b.x=W-R-B;b.vx*=-.9;} if(b.y<R+B){b.y=R+B;b.vy*=-.9;} if(b.y>H-R-B){b.y=H-R-B;b.vy*=-.9;}
        if(pockets.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<P)){ b.gone=true; potted=true; SFX.tick(); resolve(); }
        if(Math.hypot(b.vx,b.vy)<15*u){ b.vx=b.vy=0; } }
      if(!b.gone) ball(b.x,b.y,R,b.c,b.n); }
    if(aim&&!shot){ ctx.strokeStyle="rgba(255,255,255,.7)"; ctx.setLineDash([6,8]); ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(L.x,L.y); ctx.lineTo(L.x+aim.dx*140*u,L.y+aim.dy*140*u); ctx.stroke(); ctx.setLineDash([]); }
    if(!shot) ball(L.x,L.y,r,"#f5f5f0");
    if(cue){ const f=Math.pow(.55,dt); cue.vx*=f; cue.vy*=f;
      // sous-pas : la blanche n'avance jamais de plus d'un demi-rayon à la fois, pour ne pas traverser une boule
      const steps=Math.max(1,Math.ceil(Math.hypot(cue.vx,cue.vy)*dt/(r*.5)));
      for(let st=0;st<steps&&cue;st++){ cue.x+=cue.vx*dt/steps; cue.y+=cue.vy*dt/steps;
        if(cue.x<r+B){cue.x=r+B;cue.vx*=-.9;} if(cue.x>W-r-B){cue.x=W-r-B;cue.vx*=-.9;} if(cue.y<r+B){cue.y=r+B;cue.vy*=-.9;} if(cue.y>H-r-B){cue.y=H-r-B;cue.vy*=-.9;}
        if(pockets.some(([x,y])=>Math.hypot(cue.x-x,cue.y-y)<P)){ scratch=true; cue=null; SFX.awkward(); resolve(); break; }
        const h=balls.find(b=>!b.gone&&Math.hypot(b.x-cue.x,b.y-cue.y)<R+r);
        if(h){ const dd=Math.hypot(h.x-cue.x,h.y-cue.y)||1, nx=(h.x-cue.x)/dd, ny=(h.y-cue.y)/dd;
          const vrel=(cue.vx-h.vx)*nx+(cue.vy-h.vy)*ny;
          cue.x=h.x-nx*(R+r); cue.y=h.y-ny*(R+r);
          if(vrel>0){ const k=hitB?1:1.15; cue.vx-=vrel*nx; cue.vy-=vrel*ny; h.vx+=vrel*nx*k; h.vy+=vrel*ny*k; SFX.tick();
            if(!hitB){ const sp=Math.hypot(cue.vx+vrel*nx,cue.vy+vrel*ny)||1; hitOff=Math.abs(((cue.vx+vrel*nx)*ny-(cue.vy+vrel*ny)*nx)/sp);
              hitB=h; tHit=now; if(lvl<2) setTimeout(resolve,650); } } } }
      if(cue){ if(Math.hypot(cue.vx,cue.vy)<10*u){ cue.vx=cue.vy=0; }
        ball(cue.x,cue.y,r,"#f5f5f0");
        if(!hitB&&(Math.hypot(cue.vx,cue.vy)<60*u||now-tShot>2500)) resolve(); } }
    if(lvl===2&&hitB&&!potted&&(now-tHit>3500||(hitB.vx===0&&hitB.vy===0&&now-tHit>300))) resolve();
    if(over) return; raf=requestAnimationFrame(loop); };
  raf=requestAnimationFrame(loop);
  let resolved=false;
  function resolve(){ if(resolved) return; resolved=true; setTimeout(()=>{ over=true; cancelAnimationFrame(raf);
    const o=billiardOutcome(lvl,{scratch,hit:hitB&&hitB.n,hitOff,potted});
    PUNCH=`(Blague sur ${def(word)} qui ${o.success?"dénonce":"se moque"})`; if(o.boom) SFX.boom(); done(o.note,o.detail); }, lvl===2?400:0); }
  const fire=()=>{ if(!aim||shot||over) return; shot=true; SFX.swish(); cue={x:L.x,y:L.y,vx:aim.dx*1100*u,vy:aim.dy*1100*u}; tShot=performance.now(); };
  const pd=e=>{ e.preventDefault(); fire(); }, kd=e=>{ if(e.key===" "||e.key==="Enter"){ e.preventDefault(); fire(); } };
  setTimeout(()=>{ document.addEventListener("pointerdown",pd); document.addEventListener("keydown",kd); },60);
  return ()=>{ over=true; cancelAnimationFrame(raf); document.removeEventListener("pointerdown",pd); document.removeEventListener("keydown",kd); };
};

if(typeof module!=="undefined"&&module.exports) module.exports={billiardOutcome};
