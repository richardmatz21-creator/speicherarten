/* Interaktive Demos – gemeinsam genutzt von der Präsentation (index.html) und der Mitmach-Seite (mitmachen.html) */
(function(){
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hooks=window.Demos=window.Demos||{};
if(!$('volRam'))return;
/* ===== Demo: flüchtig / nicht flüchtig ===== */
{
  const pat='1011001110001101'.split(''),rom='0110100111010010'.split('');
  const ramEl=$('volRam'),romEl=$('volRom'),sec=ramEl.closest('.s-vol'),pw=$('volPwr'),ld=$('volLoad'),rs=$('volRamSt'),os=$('volRomSt');
  let on=true,T=[];
  const mk=(el,a,cls)=>{el.innerHTML=a.map(b=>'<span class="'+cls+'">'+b+'</span>').join('');};
  const clr=()=>{T.forEach(clearTimeout);T=[];};
  function fillRam(){clr();mk(ramEl,pat.map(()=>'·'),'x');pat.forEach((b,i)=>T.push(setTimeout(()=>{const c=ramEl.children[i];c.textContent=b;c.className='v';},350+i*60)));rs.textContent='Daten vorhanden';rs.style.color='';}
  function reset(){on=true;sec.classList.remove('off');pw.textContent='Strom ausschalten';ld.disabled=true;mk(romEl,rom,'v');os.textContent='Daten vorhanden';os.style.color='';fillRam();}
  pw.onclick=()=>{
    if(on){on=false;sec.classList.add('off');pw.textContent='Strom einschalten';ld.disabled=true;clr();
      [...ramEl.children].forEach((c,i)=>T.push(setTimeout(()=>{c.textContent='·';c.className='x';},i*40)));
      rs.textContent='Strom aus → Inhalt verloren';rs.style.color='var(--red)';
      os.textContent='Strom aus → Daten bleiben erhalten';os.style.color='var(--blueT)';}
    else{on=true;sec.classList.remove('off');pw.textContent='Strom ausschalten';ld.disabled=false;
      rs.textContent='Strom wieder an → RAM ist leer';os.textContent='Daten sofort wieder lesbar';}
  };
  ld.onclick=()=>{fillRam();ld.disabled=true;};
  mk(ramEl,pat,'v');mk(romEl,rom,'v');
  hooks['s-vol']={enter:reset,leave:clr};
}

/* ===== Demo: wahlfreier vs. sequenzieller Zugriff ===== */
{
  const box=$('ramCells'),out=$('ramOut'),bR=$('ramRand'),bS=$('ramSeq');
  let seq=false,T=[];
  const hex=i=>'0x'+i.toString(16).toUpperCase().padStart(2,'0');
  box.innerHTML=Array.from({length:32},(_,i)=>'<button type="button" aria-label="Adresse '+hex(i)+'">'+hex(i)+'</button>').join('');
  const cells=[...box.children];
  const clr=()=>{T.forEach(clearTimeout);T=[];cells.forEach(c=>c.className='');};
  const mode=s=>{seq=s;bR.classList.toggle('on',!s);bS.classList.toggle('on',s);clr();out.textContent=s?'Sequenziell: Der Speicher wird von vorne durchlaufen.':'Wahlfrei: Jede Adresse wird direkt erreicht.';};
  bR.onclick=()=>mode(false);bS.onclick=()=>mode(true);
  cells.forEach((c,i)=>c.onclick=()=>{
    clr();
    if(!seq){c.className='hit';out.innerHTML='Adresse <b>'+hex(i)+'</b>: direkt erreicht – <b>1 Zugriff</b>';return;}
    out.innerHTML='Suche Adresse <b>'+hex(i)+'</b> …';
    for(let k=0;k<=i;k++)T.push(setTimeout(()=>{if(k>0)cells[k-1].className='scan';cells[k].className=k===i?'hit':'scan';
      if(k===i)out.innerHTML='Adresse <b>'+hex(i)+'</b>: <b>'+(i+1)+' Zellen</b> nacheinander durchlaufen';},k*70));
  });
  hooks['s-ram']={enter:()=>mode(false),leave:clr};
}

/* ===== Demo: SRAM-Flipflop ===== */
{
  const wq=$('ffWq'),wn=$('ffWn'),qc=$('ffQc'),nc=$('ffNc'),qt=$('ffQ'),nt=$('ffN'),out=$('ffOut'),bs=$('ffSet'),br=$('ffReset'),bp=$('ffPwr');
  let q=1,pwr=true;
  const AM='#ffb400',GR='#3a4350',MU='#9aa3b0';
  function draw(){
    if(!pwr){wq.setAttribute('class','wire woff');wn.setAttribute('class','wire woff');qt.textContent=nt.textContent='–';
      [qc,nc].forEach(c=>c.setAttribute('stroke',GR));qt.setAttribute('fill',MU);nt.setAttribute('fill',MU);return;}
    wq.setAttribute('class','wire '+(q?'w1':'w0'));wn.setAttribute('class','wire '+(q?'w0':'w1'));
    qt.textContent=q;nt.textContent=1-q;
    qc.setAttribute('stroke',q?AM:GR);nc.setAttribute('stroke',q?GR:AM);
    qt.setAttribute('fill',q?AM:MU);nt.setAttribute('fill',q?MU:AM);
  }
  function setQ(v){q=v;draw();out.innerHTML='Gespeichert: <b>'+v+'</b> – Q = '+v+' und Q̄ = '+(1-v)+' halten sich gegenseitig.';}
  bs.onclick=()=>setQ(1);br.onclick=()=>setQ(0);
  bp.onclick=()=>{
    pwr=!pwr;bs.disabled=br.disabled=!pwr;bp.textContent=pwr?'Strom aus':'Strom an';
    if(!pwr){draw();out.innerHTML='Strom aus – <b>Inhalt verloren</b>.';}
    else{q=Math.random()<.5?0:1;draw();out.innerHTML='Strom an – undefinierter Startwert (hier <b>'+q+'</b>). Das Bit muss neu geschrieben werden.';}
  };
  hooks['s-sd']=hooks['s-sd']||{};
  const ffReset=()=>{pwr=true;bs.disabled=br.disabled=false;bp.textContent='Strom aus';setQ(1);};
  draw();
  /* ===== Demo: DRAM-Refresh (Zeitlupe) ===== */
  const fill=$('dcFill'),dout=$('dcOut'),fl=$('dcFlash'),bRef=$('dcRef');
  let c=100,bit=1,lost=false,ref=true,last=0,raf=0,prevT=0;
  const LEAK=15,PERIOD=2500;
  function paint(){const h=162*c/100;fill.setAttribute('y',39+162-h);fill.setAttribute('height',Math.max(0,h));
    const rd=c>=50?1:0;
    dout.innerHTML='Ladung: <b>'+Math.round(c)+' %</b> · gelesen: <b>'+rd+'</b>'+((lost||(bit===1&&rd===0))?' · <span style="color:var(--red);font-weight:800">Bit verloren – aus der 1 wurde eine 0</span>':'');}
  function flash(){fl.style.animation='none';void fl.getBBox();fl.style.animation='flash .8s ease-out';}
  function loop(t){
    if(!prevT){prevT=t;last=t;}
    const dt=(t-prevT)/1000;prevT=t;
    c=Math.max(0,c-LEAK*dt);
    if(ref&&t-last>=PERIOD){last=t;if(c>=50){c=100;flash();}else{if(bit===1)lost=true;c=0;bit=0;}}
    paint();raf=requestAnimationFrame(loop);
  }
  $('dcW1').onclick=()=>{c=100;bit=1;lost=false;last=performance.now();paint();};
  $('dcW0').onclick=()=>{c=0;bit=0;lost=false;paint();};
  bRef.onclick=()=>{ref=!ref;bRef.classList.toggle('on',ref);bRef.textContent='Refresh: '+(ref?'an':'aus');last=performance.now();};
  paint();
  hooks['s-sd']={
    enter:()=>{ffReset();c=100;bit=1;lost=false;ref=true;bRef.classList.add('on');bRef.textContent='Refresh: an';prevT=0;cancelAnimationFrame(raf);if(!reduce)raf=requestAnimationFrame(loop);else paint();},
    leave:()=>{cancelAnimationFrame(raf);}
  };
}

/* ===== Demo: RAM voll → Auslagerung ===== */
{
  const CAP=16,ramEl=$('fullRam'),pfEl=$('fullPf'),use=$('fullUse'),out=$('fullOut'),bo=$('fullOpen');
  const list=[{n:'Browser',g:4,c:'#ffb400'},{n:'Videoschnitt',g:6,c:'#ef3b33'},{n:'Spiel',g:5,c:'#7ea6ff'},{n:'Bildbearb.',g:3,c:'#18b46b'},{n:'Office',g:1,c:'#e58cff'}];
  let ram=[],pf=[],idx=0;
  const fmt=v=>String(v).replace('.',',');
  const blk=(p,full)=>'<div class="blk" title="'+p.n+' '+fmt(p.g)+' GB" style="background:'+p.c+';'+(full?'width:calc('+(p.g/CAP*100)+'% - 3px);flex:none':'')+'">'+(full&&p.g<2.5?fmt(p.g)+' GB':p.n+' '+fmt(p.g)+' GB')+'</div>';
  function render(){
    ramEl.innerHTML=ram.map(p=>blk(p,true)).join('');pfEl.innerHTML=pf.map(p=>blk(p,false)).join('');
    const u=ram.reduce((a,p)=>a+p.g,0),o=pf.reduce((a,p)=>a+p.g,0);
    use.textContent='Belegt: '+fmt(u)+' von '+CAP+' GB';
    out.innerHTML=o?'<span class="warn">Ausgelagert: '+fmt(o)+' GB – Zugriffe darauf sind deutlich langsamer</span>':'Beispielwerte, vereinfachtes Modell, 16 GB RAM.';
    bo.disabled=idx>=list.length;
    bo.textContent=idx<list.length?list[idx].n+' öffnen':'Alle Programme offen';
  }
  bo.onclick=()=>{if(idx>=list.length)return;ram.push(Object.assign({},list[idx++]));
    let over=ram.reduce((a,p)=>a+p.g,0)-CAP;
    while(over>0){const k=ram.findIndex(p=>!p.os);const p=ram[k];const take=Math.min(p.g,over);
      p.g=Math.round((p.g-take)*10)/10;over=Math.round((over-take)*10)/10;
      const e=pf.find(x=>x.n===p.n);if(e)e.g=Math.round((e.g+take)*10)/10;else pf.push({n:p.n,g:take,c:p.c});
      if(p.g<=0)ram.splice(k,1);}
    render();};
  const reset=()=>{ram=[{n:'Windows',g:3,c:'#c9d2de',os:true}];pf=[];idx=0;render();};
  $('fullReset').onclick=reset;
  reset();hooks['s-full']={enter:reset};
}

})();
