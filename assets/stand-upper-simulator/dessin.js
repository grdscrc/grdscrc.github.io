/* Stand-upper Simulator : mini-jeu 🐟 Absurde, mémoriser 1 à 3 symboles puis les redessiner d'un seul trait */

// courbe paramétrée t∈[0,1] qui suit une ligne brisée à vitesse constante
function poly(pts){ const segs=[]; let tot=0; for(let i=1;i<pts.length;i++){ const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]); segs.push(l); tot+=l; }
  return t=>{ let d=t*tot; for(let i=0;i<segs.length;i++){ if(d<=segs[i]||i===segs.length-1){ const k=segs[i]?Math.min(1,d/segs[i]):0; return[pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k]; } d-=segs[i]; } }; }
// symboles tracés d'un seul trait, en coordonnées 0..1
const SHAPES={
  "spirale":t=>{const r=.06+.36*t,a=t*Math.PI*4;return[.5+r*Math.cos(a),.5+r*Math.sin(a)];},
  "étoile":poly([...Array(6)].map((_,k)=>{const a=(-90+144*k)*Math.PI/180;return[.5+.42*Math.cos(a),.52+.42*Math.sin(a)];})),
  "cœur":t=>{const a=t*Math.PI*2,x=16*Math.sin(a)**3,y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);return[.5+x/40,.47-y/40];},
  "éclair":poly([[.62,.06],[.3,.52],[.58,.5],[.36,.94]]),
  "infini":t=>{const a=t*Math.PI*2,s=1+Math.sin(a)**2;return[.5+.42*Math.cos(a)/s,.5+.42*Math.sin(a)*Math.cos(a)/s];},
  "vague":t=>[.08+.84*t,.5+.25*Math.sin(t*Math.PI*3)],
  "triangle":poly([[.5,.08],[.92,.86],[.08,.86],[.5,.08]]),
  "tasse":poly([[.1,.2],[.16,.84],[.58,.84],[.62,.66],[.76,.72],[.9,.64],[.93,.48],[.86,.36],[.74,.34],[.64,.4],[.66,.2]]),
};

// recadre un tracé dans un carré unité (la note ne dépend ni de la taille ni de la position du dessin)
function normShape(arr){ const xs=arr.map(p=>p[0]),ys=arr.map(p=>p[1]); const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const s=Math.max(x1-x0,y1-y0)||1,cx=(x0+x1)/2,cy=(y0+y1)/2; return arr.map(p=>[(p[0]-cx)/s+.5,(p[1]-cy)/s+.5]); }
const nearest=(p,arr)=>Math.min(...arr.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])));
// note 0..1 d'un tracé : part du modèle couverte (60 %) et part du tracé proche du modèle (40 %)
function gradeStroke(tpl,dr,tol=.1){ if(!dr||dr.length<5) return 0; const A=normShape(tpl),B=normShape(dr);
  const cov=A.filter(p=>nearest(p,B)<tol).length/A.length, prec=B.filter(p=>nearest(p,A)<tol).length/B.length; return Math.max(0,Math.min(1,(cov*.6+prec*.4-.15)/.8)); }
// « un cœur », « un cœur et un triangle », « un cœur, un triangle et une étoile »
function joinObjects(objs){ return objs.length>1?objs.slice(0,-1).join(", ")+" et "+objs[objs.length-1]:objs[0]; }

if(typeof GAMES!=="undefined") GAMES.r=function(el,{lvl,speed,word},done){
  const SH=SHAPES;
  const n=lvl+1, names=shuffle(Object.keys(SH)).slice(0,n), tpls=names.map(nm=>[...Array(80)].map((_,i)=>SH[nm](i/79)));
  el.innerHTML=`<div class="gtitle" id="gt">✍️ Mémorise ${n>1?`ces ${n} symboles`:"ce symbole"}…</div><canvas id="cv"></canvas>`;
  $("hint").textContent=n>1?"Ils vont disparaître : redessine-les dans l'ordre, un trait chacun":"Il va disparaître : redessine-le de mémoire, d'un seul trait";
  const cv=$("cv"),ctx=cv.getContext("2d"),dpr=devicePixelRatio||1; fitCanvas(cv,1); const W=cv.clientWidth,H=cv.clientHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.scale(dpr,dpr);
  const M=1+.4*(n-1), tol=.1;
  const stroke=(pts,X,Y,S,col,lw)=>{ ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); pts.forEach((p,i)=>{const x=X+p[0]*S,y=Y+p[1]*S; i?ctx.lineTo(x,y):ctx.moveTo(x,y);}); ctx.stroke(); };
  const side=Math.min(W,H)*.92, ox=(W-side)/2, oy=(H-side)/2;
  const strokes=[], notes=[]; let cur=null,over=false,memo=true,t0=performance.now(),raf;
  const grade=(tpl,dr)=>gradeStroke(tpl,dr,tol);
  const draw=now=>{ const el2=(now-t0)/1000; ctx.clearRect(0,0,W,H); ctx.lineCap=ctx.lineJoin="round";
    if(el2<M){ const cell=Math.min(W/n,H)*.9; tpls.forEach((tp,i)=>{ const X=(W/n)*i+(W/n-cell)/2, Y=(H-cell)/2; stroke(tp,X,Y,cell,"#ffc23d",n>1?7:10);
        if(n>1){ ctx.fillStyle="#fbeee4"; ctx.font="bold 16px system-ui"; ctx.textAlign="center"; ctx.fillText(i+1,X+cell/2,Y+cell+4); } });
    }
    else { if(memo){ memo=false; SFX.tick(); label(); }
      if(n>1){ const cell=Math.min(W/n,H)*.9; for(let i=0;i<n;i++){ const X=(W/n)*i+(W/n-cell)/2, Y=(H-cell)/2; ctx.fillStyle=i<strokes.length?"rgba(251,238,228,.3)":i===strokes.length?"#ffc23d":"#fbeee4"; ctx.font="bold 16px system-ui"; ctx.textAlign="center"; ctx.fillText(i+1,X+cell/2,Y+cell+4); } }
      strokes.forEach(s=>stroke(s,ox,oy,side,"rgba(251,238,228,.25)",5)); if(cur) stroke(cur,ox,oy,side,"#fbeee4",6);
    }
    raf=requestAnimationFrame(draw); };
  const label=()=>{ $("gt").textContent=n>1?`🎤 Symbole ${strokes.length+1}/${n}`:"🎤 À toi ! Redessine-le"; };
  raf=requestAnimationFrame(draw);
  const end=()=>{ if(over) return; over=true; cancelAnimationFrame(raf);
    while(notes.length<n) notes.push(grade(tpls[notes.length],strokes[notes.length]||[]));
    const avg=notes.reduce((a,b)=>a+b,0)/n; const objs=names.map((nm,i)=>notes[i]>=.35?SHAPE_ART[nm]:pick(VAGUE)[0]), obj=joinObjects(objs), W=cap(def(word));
    const d=def(word), tpl=[`${W}, c'est comme ${obj}`,`${W} n'a rien à voir avec ${obj}`,`${W} est ${obj} avec un chapeau rigolo`,
      `On m'a dit ${que(d)} était ${obj}. Je ne l'ai jamais oublié`,`Sans ${obj}, ${d} ne serait rien`,
      ...(n===1?[`Personne ne parle du lien entre ${d} et ${obj}. Moi si`]:[`Personne ne parle du lien entre ${d}, ${obj}. Moi si`]),`${W} le matin, ${obj} le soir`];
    if(n===1){ const ok1=notes[0]>=.35, v=objs[0], vg=VAGUE.find(x=>x[0]===v), nm=ok1?names[0]:vg[1]; tpl.push(`Mon psy dit ${que(d)}, c'est ${poss(nm,ok1?SHAPE_FEM.has(nm):vg[2],"intérieur")}`); }
    PUNCH=pick(tpl)+(avg<.35?pick([", j'ai pas raison ?",", vous voyez ce que je veux dire ?","… Bon. Passons.",", c'était mieux dans ma tête"]):""); done(avg, `Ressemblance : ${Math.round(avg*100)} %`); };
  const toU=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-ox)/side,(e.clientY-r.top-oy)/side];};
  cv.onpointerdown=e=>{ if(over||memo) return; cv.setPointerCapture(e.pointerId); cur=[toU(e)]; };
  cv.onpointermove=e=>{ if(cur) cur.push(toU(e)); };
  cv.onpointerup=cv.onpointercancel=()=>{ if(!cur) return; strokes.push(cur); notes.push(grade(tpls[strokes.length-1],cur)); cur=null;
    if(strokes.length>=n) end(); else { SFX.tick(); label(); } };
  return ()=>{ over=true; cancelAnimationFrame(raf); };
};

if(typeof module!=="undefined"&&module.exports) module.exports={poly, SHAPES, normShape, gradeStroke, joinObjects};
