/* Stand-upper Simulator : mini-jeu des jauges (🪊 Pince-sans-rire)
   Une flèche traverse la jauge de gauche à droite : on tape une première fois sur 1️⃣ (« ba-dum », la pause),
   puis une seconde fois sur 2️⃣ (« tss », la chute). 1 à 3 jauges selon la difficulté, affichées ensemble. */

// note d'un appui selon l'écart à la zone visée (0 = centre, 1 = bord de zone)
function gaugeNote(d){ return d<=1?1-.35*d:Math.max(0,.65-.45*(d-1)); }
// pause de la punch selon l'écart moyen de la chute : trop tard → deux sauts de ligne, trop tôt → mots collés, réussie → « … »
function pauseOf(avgErr,avg){ return avgErr>1?"<br><br>":avgErr<-1?"":avg>=.6?"… ":" "; }
// zones d'une jauge : 1️⃣ orange à gauche, 2️⃣ verte à droite (positions en fraction de la jauge)
function newZones(rng=Math.random){ return {oc:.14+rng()*.2, ow:.16, gc:.62+rng()*.22, gw:.16}; }
// appui dans une zone ?
// « a », « a et b », « a, b et c »
function joinPunches(ps){ return ps.length>1?ps.slice(0,-1).join(", ")+" et "+ps[ps.length-1]:ps[0]; }
const inZone=(pos,c,w)=>Math.abs(pos-c)<=w/2;
// résultat d'une jauge : t1 = position du 1er appui, t2 = position du 2e (au-delà de 1 si jamais tapé)
// err = écart signé de la chute (négatif = trop tôt, positif = trop tard), en largeurs de demi-zone
function gaugeResult(t1,t2,z){
  const d1=Math.abs(t1-z.oc)/(z.ow/2), d2=Math.abs(t2-z.gc)/(z.gw/2);
  return {note:(gaugeNote(d1)+gaugeNote(d2))/2, err:(t2-z.gc)/(z.gw/2), ok1:inZone(t1,z.oc,z.ow), ok2:inZone(t2,z.gc,z.gw)};
}

if(typeof GAMES!=="undefined") GAMES.l=function(el,{lvl,speed,word},done){
  const n=lvl+1, zones=[...Array(n)].map(()=>newZones()), res=[], END=1.04, v=.55*speed;
  let k=0, phase="wait", pos=0, t1=null, last=0, raf=0, over=false;
  const hint=$("hint");
  el.innerHTML=`<div class="drum${n>1?" small":""}" id="drum">🥁</div>
    <div class="legend"><span>1️⃣ Ba-dum (pause)</span><span>2️⃣ Tss ! (chute)</span></div>
    <div class="gauges">${zones.map((z,i)=>`<div class="bar ${i===0?"now":"next"}" id="bar${i}">
      <div class="zone a" style="left:${(z.oc-z.ow/2)*100}%;width:${z.ow*100}%"><b id="m1-${i}">1️⃣</b></div>
      <div class="zone p" style="left:${(z.gc-z.gw/2)*100}%;width:${z.gw*100}%"><b id="m2-${i}">2️⃣</b></div>
      <span class="arrow" id="gc${i}" hidden>➡️</span></div>`).join("")}</div>
    <button class="big" id="go" type="button">Lancer le roulement 🥁</button>`;
  hint.textContent="Appuie sur le bouton, puis tape quand la flèche passe sur 1️⃣, puis sur 2️⃣";
  const hit=()=>{ const d=$("drum"); d.classList.remove("hit"); void d.offsetWidth; d.classList.add("hit"); };
  const pd=e=>{ e.preventDefault(); tap(); }, kd=e=>{ if(e.key===" "||e.key==="Enter"){ e.preventDefault(); phase==="wait"?go():tap(); } };
  const listen=on=>{ document[on?"addEventListener":"removeEventListener"]("pointerdown",pd); };
  document.addEventListener("keydown",kd);
  function go(){ if(phase!=="wait"||over) return; $("go").hidden=true; phase="run"; pos=0; t1=null;
    $("gc"+k).hidden=false; hint.textContent="Tape sur 1️⃣ puis sur 2️⃣ au passage de la flèche";
    last=performance.now(); raf=requestAnimationFrame(loop); setTimeout(()=>{ if(phase==="run") listen(true); },60); }
  function loop(now){ pos+=v*(now-last)/1000; last=now;
    if(pos>=END){ endGauge(END); return; }
    $("gc"+k).style.left=(Math.min(pos,1)*100)+"%"; raf=requestAnimationFrame(loop); }
  function tap(){ if(phase!=="run") return; hit(); const z=zones[k];
    if(t1===null){ t1=pos; SFX.badum(); if(inZone(pos,z.oc,z.ow)) $("m1-"+k).textContent="🥁"; }
    else { SFX.tss(); if(inZone(pos,z.gc,z.gw)) $("m2-"+k).textContent="💥"; endGauge(pos); } }
  function endGauge(t2){ cancelAnimationFrame(raf); listen(false); phase="wait";
    $("gc"+k).hidden=true; res.push(gaugeResult(t1??END,t2,zones[k]));
    const bar=$("bar"+k); bar.classList.remove("now"); bar.classList.add("done"); k++;
    if(k<n){ const nb=$("bar"+k); nb.classList.remove("next"); nb.classList.add("now");
      const b=$("go"); b.textContent="Jauge suivante 🥁"; b.hidden=false; hint.textContent="Jauge suivante : appuie sur le bouton"; return; }
    over=true; document.removeEventListener("keydown",kd);
    const avg=res.reduce((a,r)=>a+r.note,0)/n;
    if(n===1){ const pause=pauseOf(res[0].err,res[0].note), q=pick(QUALS);
      PUNCH=pause==="… "?pick([`${word}… ${q}`,`${word}. Bon. … ${q}`,`J'ai essayé ${def(word)}… ${q}`,`${word}… ${q}, sans plus`]):`${word}${pause}${q}`; }
    else { // une punch par jauge, chacune avec sa pause : « Pigeon… top, pigeon… moyen et pigeon dispensable »
      const lw=(ART[word]??"")===""?word:low(word), qs=shuffle(QUALS).slice(0,n);
      PUNCH=joinPunches(res.map((r,i)=>`${i?lw:word}${pauseOf(r.err,r.note)}${qs[i]}`)); }
    setTimeout(()=>done(avg, n>1?`${n} jauges, précision ${Math.round(avg*100)} %`:t2>=END?"Chute ratée : la flèche est passée":""),450); }
  $("go").onclick=go;
  return ()=>{ over=true; cancelAnimationFrame(raf); listen(false); document.removeEventListener("keydown",kd); };
};

if(typeof module!=="undefined"&&module.exports) module.exports={gaugeNote, pauseOf, newZones, gaugeResult, joinPunches};
