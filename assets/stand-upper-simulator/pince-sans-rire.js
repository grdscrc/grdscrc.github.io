/* Stand-upper Simulator : mini-jeu 🪊 Pince-sans-rire, 1 à 3 jauges « ba-dum-tss » (pause puis chute) */

// note d'une jauge selon l'écart à la zone visée (0 = centre, 1 = bord de zone)
function gaugeNote(d){ return d<=1?1-.35*d:Math.max(0,.65-.45*(d-1)); }
// pause de la punch selon l'écart moyen de la pause : trop longue → deux sauts de ligne, trop courte → mots collés, réussie → « … »
function pauseOf(avgErr,avg){ return avgErr>1?"<br><br>":avgErr<-1?"":avg>=.6?"… ":" "; }

if(typeof GAMES!=="undefined") GAMES.l=function(el,{lvl,speed,word},done){
  const n=lvl+1, notes=[], errs=[]; let k=0, stop=()=>{};
  const q=gaugeNote;
  const hint=$("hint");
  const gauge=()=>{
    const tc=.64+Math.random()*.24, tw=.16, ac0=.1+Math.random()*.34, aw=.11;
    el.innerHTML=`<div class="drum" id="drum">🥁</div>${n>1?`<div class="gtitle">Jauge ${k+1}/${n}</div>`:""}
      <div class="legend"><span>← …Tss ! (chute)</span><span>Ba-dum (pause) →</span></div>
      <div class="bar"><div class="fill" id="gf"></div><div class="zone a" style="left:${(ac0-aw/2)*100}%;width:${aw*100}%"></div>
      <div class="zone p" style="left:${(tc-tw/2)*100}%;width:${tw*100}%"></div><div class="cursor" id="gc"></div></div>
      <button class="big" id="go" type="button">${k===0?"Lancer le roulement":"Jauge suivante"} 🥁</button>`;
    hint.textContent="Appuie sur le bouton, puis tape « Ba-dum » quand le curseur est dans la zone verte";
    let phase="wait",pos=0,power=0,last=performance.now(),raf,over=false; const v=1.05*speed;
    const endG=acc=>{ if(over) return; over=true; cancelAnimationFrame(raf); off();
      const pd=Math.abs(power-tc)/(tw/2), ad=Math.abs(acc-ac0)/(aw/2); notes.push((q(pd)+q(ad))/2); errs.push((power-tc)/(tw/2)); k++;
      if(k<n) setTimeout(gauge,350); else { const avg=notes.reduce((a,b)=>a+b,0)/n, e=errs.reduce((a,b)=>a+b,0)/n;
        const pause=pauseOf(e,avg); const q=pick(QUALS);
        PUNCH=pause==="… "?pick([`${word}… ${q}`,`${word}. Bon. … ${q}`,`J'ai essayé ${def(word)}… ${q}`,`${word}… ${q}, sans plus`]):`${word}${pause}${q}`; done(avg, n>1?`${n} jauges, précision ${Math.round(avg*100)} %`:power>=.99?"Pause interminable…":""); } };
    const hit=()=>{ const d=$("drum"); d.classList.remove("hit"); void d.offsetWidth; d.classList.add("hit"); };
    const tap=()=>{ if(over||phase==="wait") return; hit(); if(phase==="power"){ power=pos; phase="back"; SFX.badum(); $("drum").textContent="🥁…"; $("gf").style.width=(power*100)+"%"; hint.textContent="…et tape « Tss ! » sur la zone dorée"; } else { SFX.tss(); $("drum").textContent="🥁💥"; endG(pos); } };
    const loop=now=>{ const dt=(now-last)/1000; last=now;
      if(phase==="power"){ pos+=v*dt; if(pos>=1){ pos=1; power=1; phase="back"; $("gf").style.width="100%"; hint.textContent="Trop long ! Rattrape la chute"; } }
      else { pos-=v*1.35*dt; if(pos<=-.04){ endG(-.04); return; } }
      $("gc").style.left=(clamp(pos,0,1)*100)+"%"; raf=requestAnimationFrame(loop); };
    const pd=e=>{ e.preventDefault(); tap(); }, kd=e=>{ if(e.key===" "||e.key==="Enter"){ e.preventDefault(); tap(); } };
    const off=()=>{ document.removeEventListener("pointerdown",pd); document.removeEventListener("keydown",kd); document.removeEventListener("keydown",kgo); };
    const go=()=>{ if(phase!=="wait"||over) return; const b=$("go"); if(b) b.remove(); phase="power"; hint.textContent="Tape « Ba-dum » quand le curseur est dans la zone verte";
      last=performance.now(); raf=requestAnimationFrame(loop);
      setTimeout(()=>{ if(!over){ document.addEventListener("pointerdown",pd); document.addEventListener("keydown",kd); } },60); };
    const kgo=e=>{ if(phase==="wait"&&(e.key===" "||e.key==="Enter")){ e.preventDefault(); go(); } };
    $("go").onclick=go; document.addEventListener("keydown",kgo);
    stop=()=>{ over=true; cancelAnimationFrame(raf); off(); };
  };
  gauge();
  return ()=>stop();
};

if(typeof module!=="undefined"&&module.exports) module.exports={gaugeNote, pauseOf};
