/* Stand-upper Simulator : mini-jeu 🎻 Lyrique, trouver le début du mot qui rime avec le setup */

const RHYMES = {
  er:["Verre","Guerre","Cuillère","Dromadaire","Notaire","Sorcière"],
  ette:["Baguette","Chaussette","Raquette","Crevette","Fourchette","Trompette"],
  o:["Chapeau","Gâteau","Bateau","Château","Couteau","Vélo"],
  on:["Camion","Citron","Ballon","Cochon","Bouchon","Melon"],
  i:["Tapis","Souris","Radis","Kiwi","Colibri","Salsifis"],
  a:["Chocolat","Panda","Pizza","Koala","Tombola","Cinéma"],
  e:["Café","Nez","Purée","Bébé","Épée","Fusée"],
  ique:["Musique","Panique","Brique","Élastique","Afrique","Bique"],
  iste:["Piste","Artiste","Touriste","Liste","Kyste"],
  ing:["Parking","Pudding","Smoking","Jogging","Brushing"],
  u:["Tortue","Laitue","Statue","Massue","Verrue"],
  ante:["Tante","Menthe","Attente","Pente","Plante"],
};
// terminaisons écrites de chaque famille de rimes (la plus longue qui correspond est retirée)
const RH_END={er:["erre","ère","aire"],ette:["ette"],o:["eau","o"],on:["on"],i:["is","i"],a:["at","a"],e:["ée","ez","é"],
  ique:["ique"],iste:["iste","ste"],ing:["ing"],u:["ue"],ante:["ante","enthe","ente"]};
const RH_LABEL={er:"-ère",ette:"-ette",o:"-o",on:"-on",i:"-i",a:"-a",e:"-é",ique:"-ique",iste:"-iste",ing:"-ing",u:"-ue",ante:"-ante"};
// mots en plus, pour que les débuts courts servent à plusieurs rimes (v- : verre, vente, veau, vue…)
const EXTRA={ante:["Vente"],o:["Veau","Peau"],u:["Vue","Mue"],on:["Bon"],e:["Gué"]};
const VALID=Object.fromEntries(Object.keys(RHYMES).map(k=>[k,[...RHYMES[k],...(EXTRA[k]||[])]]));
const famOf=w=>Object.keys(VALID).find(k=>VALID[k].includes(w));
function stem(w){ const f=famOf(w), lw=w.toLowerCase(); const e=(RH_END[f]||[]).filter(x=>lw.endsWith(x)).sort((a,b)=>b.length-a.length)[0]; return (e?lw.slice(0,lw.length-e.length):lw)+"-"; }

// un bon début et des leurres :
// - un leurre ne forme jamais un mot connu avec la rime cherchée (v- est exclu pour -ante, à cause de « vente ») ;
// - les débuts très courts (v-, p-, pl-…) ne servent que de bonne réponse : en leurre, ils formeraient trop souvent un vrai mot (pl- + i = pli).
// mauvaise rime forcée : le début choisi + la terminaison écrite du bon mot (marath- pour « verre » → « maratherre »)
function fakeRhyme(chosen,good){ const g=good.toLowerCase(); return stem(chosen).slice(0,-1)+g.slice(stem(good).length-1); }

// visibilité des suggestions (1 → 0) après t ms : un fondu lent, qui s'accélère vers la fin
const FADE_MS=7000;
function fadeLeft(t){ const x=Math.min(1,Math.max(0,t/FADE_MS)); return 1-x*x; }

function pickOptions(rh,n,rng=Math.random){
  const sh=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const good=sh(VALID[rh])[0], okStems=new Set(VALID[rh].map(stem)), bad=[], seen=new Set([stem(good)]);
  for(const k of sh(Object.keys(VALID).filter(k=>k!==rh))){ if(bad.length>=n-1) break;
    const c=sh(VALID[k]).find(w=>!seen.has(stem(w))&&!okStems.has(stem(w))&&stem(w).length>3); if(c){ bad.push(c); seen.add(stem(c)); } }
  return {good,opts:sh([good,...bad])};
}

if(typeof GAMES!=="undefined") GAMES.u=function(el,{lvl,speed,word,rh},done){
  const n=[2,4,6][lvl], {good,opts}=pickOptions(rh,n); let over=false, raf=0; const t0=performance.now();
  el.innerHTML=`<div class="gtitle">Trouve le début du mot qui rime en ${RH_LABEL[rh]}</div><div class="setup">${word}… 🎵</div>
    <div class="opts">${opts.map((o,i)=>`<button class="opt" id="opt-${i}" data-i="${i}" aria-label="${i+1}"><i class="num">${i+1}</i><span class="txt">${stem(o)}</span></button>`).join("")}</div>`;
  $("hint").textContent=`Un seul début forme un mot qui rime (touches 1-${n})`;
  const end=i=>{ if(over) return; over=true; cancelAnimationFrame(raf); const box=el.querySelector(".opts"); if(box) box.style.setProperty("--fade",1);
    el.querySelectorAll(".opt").forEach((b,j)=>{ if(opts[j]===good){ b.classList.add("ok"); b.querySelector(".txt").textContent=good; } else if(j===i){ b.classList.add("ko"); b.querySelector(".txt").textContent=opts[j]; } });
    const ok=i!=null&&opts[i]===good;
    const w2=i==null?"rien":opts[i];
    // deux vers : le setup finit le premier, la rime finit le second
    const d=def(word), lw=(ART[word]??"")===""?word:low(word), iw=indef(w2), mw=i==null?"rien":fakeRhyme(w2,good);
    PUNCH=ok?`<span class="lyric">${pick([
        `Ô divine splendeur ${deDef(word)},<br>Tu as l'éclat ${deIndef(w2)} !`,
        `${word}, ${lw}, ${lw}…<br>N'es-tu que l'ombre ${deIndef(w2)} ?`,
        `À la gloire ${deDef(word)},<br>J'invoque le courroux ${deIndef(w2)}`,
        `Mon amour, ô ${lw},<br>Je t'offre ${iw}`,
        `Le soir tombe sur ${d},<br>L'aube se lève sur ${iw}`,
        `J'ai traversé les mers pour ${d},<br>Je n'ai trouvé ${que(iw)}`,
        `Qu'on grave dans le marbre ${d},<br>Pour l'éternité, ${iw}`,
        `Ô muse, chante ${d},<br>Chante aussi ${iw} !`])}</span>`
      :pick([`${word} tralala ${mw}`,`Non attendez… ${lw}… euh… ${mw} ?`,`J'ai vérifié : ${lw} rime avec ${mw}`,`C'est de la poésie : ${lw}… ${mw}`]);
    setTimeout(()=>done(ok?1:0, ok?"":i==null?"Trop tard : les mots se sont envolés":`« ${opts[i]} » ne rimait pas`),700); };
  // les lettres des suggestions s'effacent peu à peu (les cases et leurs numéros restent) ; au bout de FADE_MS elles ont disparu et la rime est ratée
  const fade=now=>{ if(over) return; const f=fadeLeft(now-t0); el.querySelector(".opts").style.setProperty("--fade",f); if(f<=0){ end(null); return; } raf=requestAnimationFrame(fade); };
  raf=requestAnimationFrame(fade);
  el.querySelectorAll(".opt").forEach(b=>b.onpointerdown=e=>{ e.preventDefault(); end(+b.dataset.i); });
  const kd=e=>{ const k=+e.key; if(k>=1&&k<=n) end(k-1); }; document.addEventListener("keydown",kd);
  return ()=>{ over=true; cancelAnimationFrame(raf); document.removeEventListener("keydown",kd); };
};

if(typeof module!=="undefined"&&module.exports) module.exports={RHYMES, VALID, RH_LABEL, famOf, stem, fakeRhyme, pickOptions, fadeLeft, FADE_MS};
