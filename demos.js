/* Interaktive Demos – gemeinsam genutzt von der Präsentation (index.html) und der Mitmach-Seite (mitmachen.html).
   Jede Demo meldet sich unter window.Demos['s-…'] mit enter() und leave() an. */
(function(){
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hooks=window.Demos=window.Demos||{};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const GOLD='#e8b04a',DIM='#3a3024',MUTE='#a3998b';

/* ===== 1. Flüchtig oder nicht flüchtig: Stromschalter ===== */
if($('volRam')){
  const pat='1011001110001101'.split(''),rom='0110100111010010'.split('');
  const ramEl=$('volRam'),romEl=$('volRom'),sec=ramEl.closest('.s-vol'),sw=$('volPwr'),ld=$('volLoad'),rs=$('volRamSt'),os=$('volRomSt'),lost=$('volLost');
  let on=true,T=[];
  const mk=(el,a,cls)=>{el.innerHTML=a.map(b=>'<span class="'+cls+'">'+b+'</span>').join('');};
  const clr=()=>{T.forEach(clearTimeout);T=[];};
  function setSw(v){on=v;sw.setAttribute('aria-checked',String(v));sw.querySelector('.lbl').textContent=v?'Strom an':'Strom aus';sec.classList.toggle('off',!v);}
  function fillRam(){
    clr();mk(ramEl,pat.map(()=>'·'),'x');lost.textContent='';
    pat.forEach((b,i)=>T.push(setTimeout(()=>{const c=ramEl.children[i];c.textContent=b;c.className='v wr';},250+i*70)));
    T.push(setTimeout(()=>{rs.textContent='Daten vorhanden';rs.style.color='';},250+pat.length*70));
    rs.textContent='Wird beschrieben …';rs.style.color='';
  }
  function reset(){setSw(true);ld.disabled=true;mk(romEl,rom,'v');os.textContent='Daten vorhanden';os.style.color='';fillRam();}
  sw.onclick=()=>{
    if(on){
      setSw(false);ld.disabled=true;clr();
      let n=0;const cells=[...ramEl.children];
      cells.forEach(c=>{const d=reduce?0:80+Math.random()*900;T.push(setTimeout(()=>{c.className='x die';c.textContent='·';n++;lost.textContent=n+' von 16 Bits verloren';},d));});
      rs.textContent='Strom aus → Inhalt verloren';rs.style.color='var(--red)';
      os.textContent='Strom aus → Daten bleiben erhalten';os.style.color='var(--blueT)';
    }else{
      setSw(true);ld.disabled=false;
      rs.textContent='Strom wieder an → RAM ist leer';os.textContent='Daten sofort wieder lesbar';os.style.color='';
    }
  };
  ld.onclick=()=>{fillRam();ld.disabled=true;};
  mk(ramEl,pat,'v');mk(romEl,rom,'v');
  hooks['s-vol']={enter:reset,leave:clr};
}

/* ===== 2. Wahlfreier Zugriff: Wettrennen RAM gegen Magnetband ===== */
if($('ramGrid')){
  const grid=$('ramGrid'),tape=$('ramTape'),oR=$('ramOutR'),oT=$('ramOutT'),go=$('ramGo'),tg=$('ramTarget');
  const hex=i=>'0x'+i.toString(16).toUpperCase().padStart(2,'0');
  grid.innerHTML=Array.from({length:32},(_,i)=>'<button type="button" aria-label="Adresse '+hex(i)+' suchen">'+hex(i)+'</button>').join('');
  tape.innerHTML=Array.from({length:32},()=>'<i></i>').join('')+'<span class="head" id="ramHead"></span>';
  const head=$('ramHead'),cells=[...grid.children],tc=[...tape.querySelectorAll('i')];
  let run=0;
  function clear(){run++;cells.forEach(c=>c.className='');tc.forEach(c=>c.className='');head.style.left='0%';oR.innerHTML='–';oT.innerHTML='–';}
  async function race(t){
    clear();const my=run;
    tg.textContent=hex(t);
    oR.innerHTML='sucht …';oT.innerHTML='spult …';
    await wait(140);if(my!==run)return;
    cells[t].className='hit';oR.innerHTML='<b>1 Zugriff</b> – direkt über die Adresse';
    for(let k=0;k<=t;k++){
      if(my!==run)return;
      tc[k].className=k===t?'hit':'scan';
      head.style.left=((k+.5)/32*100)+'%';
      oT.innerHTML='<b>'+(k+1)+'</b> Zellen gelesen …';
      await wait(reduce?0:75);
    }
    oT.innerHTML='<b>'+(t+1)+' Zellen</b> der Reihe nach durchlaufen';
  }
  cells.forEach((c,i)=>c.onclick=()=>race(i));
  go.onclick=()=>race(8+Math.floor(Math.random()*24));
  hooks['s-ram']={enter:()=>{clear();tg.textContent='–';},leave:clear};
}

/* ===== 3a. SRAM-Flipflop ===== */
if($('ffWq')){
  const wq=$('ffWq'),wn=$('ffWn'),qc=$('ffQc'),nc=$('ffNc'),qt=$('ffQ'),nt=$('ffN'),out=$('ffOut'),bs=$('ffSet'),br=$('ffReset'),bp=$('ffPwr'),sig=$('ffSig');
  let q=1,pwr=true;
  function draw(){
    if(!pwr){wq.setAttribute('class','wire woff');wn.setAttribute('class','wire woff');qt.textContent=nt.textContent='–';
      [qc,nc].forEach(c=>c.setAttribute('stroke',DIM));qt.setAttribute('fill',MUTE);nt.setAttribute('fill',MUTE);return;}
    wq.setAttribute('class','wire '+(q?'w1':'w0'));wn.setAttribute('class','wire '+(q?'w0':'w1'));
    qt.textContent=q;nt.textContent=1-q;
    qc.setAttribute('stroke',q?GOLD:DIM);nc.setAttribute('stroke',q?DIM:GOLD);
    qt.setAttribute('fill',q?GOLD:MUTE);nt.setAttribute('fill',q?MUTE:GOLD);
  }
  function pulse(){if(reduce||!sig)return;sig.setAttribute('d',(q?wq:wn).getAttribute('d'));sig.classList.remove('go');void sig.getBBox();sig.classList.add('go');}
  function setQ(v){q=v;draw();pulse();out.innerHTML='Gespeichert: <b>'+v+'</b> – Q = '+v+' und Q̄ = '+(1-v)+' halten sich gegenseitig.';}
  bs.onclick=()=>setQ(1);br.onclick=()=>setQ(0);
  bp.onclick=()=>{
    pwr=!pwr;bs.disabled=br.disabled=!pwr;bp.textContent=pwr?'Strom aus':'Strom an';
    if(!pwr){draw();out.innerHTML='Strom aus – <b>Inhalt verloren</b>.';}
    else{q=Math.random()<.5?0:1;draw();pulse();out.innerHTML='Strom an – undefinierter Startwert (hier <b>'+q+'</b>). Das Bit muss neu geschrieben werden.';}
  };
  draw();
  hooks.__ff=()=>{pwr=true;bs.disabled=br.disabled=false;bp.textContent='Strom aus';q=1;draw();out.innerHTML='Gespeichert: <b>1</b> – Q = 1 und Q̄ = 0 halten sich gegenseitig.';};
}

/* ===== 3b. DRAM: Ladung, Refresh und Halte-Spiel ===== */
if($('dcFill')){
  const fill=$('dcFill'),dout=$('dcOut'),fl=$('dcFlash'),bMode=$('dcMode'),bPump=$('dcPump'),score=$('dcScore');
  let c=100,bit=1,lost=false,manual=false,last=0,raf=0,prevT=0,alive=0,best=0,active=false;
  const LEAK_AUTO=15,LEAK_MAN=24,PERIOD=2500;
  const f1=v=>v.toFixed(1).replace('.',',');
  function paint(){
    const h=162*c/100;fill.setAttribute('y',39+162-h);fill.setAttribute('height',Math.max(0,h));
    fill.setAttribute('fill',c>=50?'#ef3b33':'#7a2a24');
    const rd=c>=50?1:0;
    dout.innerHTML='Ladung: <b>'+Math.round(c)+' %</b> · gelesen: <b>'+rd+'</b>'+(lost?' · <span class="bad">Bit verloren – aus der 1 wurde eine 0</span>':'');
    if(manual)score.innerHTML=lost?'Gehalten: <b>'+f1(alive)+' s</b>'+(best?' · Bestwert '+f1(best)+' s':'')+' – neu mit „1 schreiben“':'Gehalten: <b>'+f1(alive)+' s</b>'+(best?' · Bestwert '+f1(best)+' s':'');
  }
  function flash(){fl.style.animation='none';void fl.getBBox();fl.style.animation='flash .8s ease-out';}
  function refresh(){if(lost)return;if(c>=50){c=100;flash();}else{lost=true;c=0;bit=0;if(manual&&alive>best)best=alive;}paint();}
  function loop(t){
    if(!prevT){prevT=t;last=t;}
    const dt=Math.min(.1,(t-prevT)/1000);prevT=t;
    c=Math.max(0,c-(manual?LEAK_MAN:LEAK_AUTO)*dt);
    if(manual&&!lost&&bit===1){alive+=dt;if(c<50){lost=true;bit=0;if(alive>best)best=alive;}}
    if(!manual&&t-last>=PERIOD){last=t;if(c>=50){c=100;flash();}else{c=0;if(bit===1)lost=true;bit=0;}}
    paint();raf=requestAnimationFrame(loop);
  }
  function setMode(m){manual=m;bMode.textContent=m?'Modus: selbst auffrischen':'Modus: automatisch';bMode.classList.toggle('on',m);bPump.hidden=!m;score.hidden=!m;c=100;bit=1;lost=false;alive=0;last=performance.now();paint();}
  $('dcW1').onclick=()=>{c=100;bit=1;lost=false;alive=0;last=performance.now();paint();};
  $('dcW0').onclick=()=>{c=0;bit=0;lost=false;alive=0;paint();};
  bMode.onclick=()=>setMode(!manual);
  bPump.onclick=()=>refresh();
  paint();
  hooks['s-sd']={
    enter:()=>{if(hooks.__ff)hooks.__ff();active=true;setMode(false);prevT=0;cancelAnimationFrame(raf);if(!reduce)raf=requestAnimationFrame(loop);else paint();},
    leave:()=>{active=false;cancelAnimationFrame(raf);}
  };
}

/* ===== 4. DDR: Takt-Regler ===== */
if($('ddrSvg')){
  const sv=$('ddrSvg'),sl=$('ddrClk'),out=$('ddrOut'),std=$('ddrStd');
  const P=120,X0=170,W=1000,K=12;
  const STD={200:'DDR-400',400:'DDR2-800',800:'DDR3-1600',1600:'DDR4-3200',3200:'DDR5-6400',4400:'DDR5-8800'};
  let h='<defs><clipPath id="ddrClip"><rect x="'+X0+'" y="0" width="'+W+'" height="160"/></clipPath></defs>';
  const row=(y,lab,sub,both,col)=>{
    h+='<text x="0" y="'+(y+22)+'" style="font:700 26px \'Chakra Petch\',sans-serif;fill:'+col+'">'+lab+'</text>';
    h+='<text x="0" y="'+(y+48)+'" style="font:600 19px Figtree,sans-serif;fill:'+MUTE+'">'+sub+'</text>';
    let d='M0 '+(y+44),g='';
    for(let k=0;k<K+10;k++){const x=k*P;d+=' H'+(x+P*.1)+' V'+(y+4)+' H'+(x+P*.6)+' V'+(y+44)+' H'+(x+P);
      g+='<circle cx="'+(x+P*.1)+'" cy="'+(y+24)+'" r="11" fill="'+col+'"/>';if(both)g+='<circle cx="'+(x+P*.6)+'" cy="'+(y+24)+'" r="11" fill="'+col+'"/>';}
    h+='<g clip-path="url(#ddrClip)"><g class="ddrMove" transform="translate('+X0+' 0)"><g class="ddrRun"><path d="'+d+'" fill="none" stroke="#6b5a44" stroke-width="4"/>'+g+'</g></g></g>';
  };
  row(8,'SDR','1× pro Takt',false,'#d8cdbd');
  row(92,'DDR','2× pro Takt',true,'#ef3b33');
  sv.innerHTML=h;
  const runs=[...sv.querySelectorAll('.ddrRun')];
  function upd(){
    const f=parseInt(sl.value,10);
    out.innerHTML='Takt <b>'+f+' MHz</b> → SDR <b>'+f+' MT/s</b> · DDR <b>'+(2*f)+' MT/s</b>';
    std.textContent=STD[f]?'entspricht '+STD[f]:'';
    const sec=Math.max(.6,4.2-f/1400);
    runs.forEach(r=>{r.style.animationDuration=sec+'s';});
    sl.setAttribute('aria-valuetext',f+' Megahertz');
  }
  sl.addEventListener('input',upd);upd();
  hooks['s-ddr']={enter:()=>{sl.value=1600;upd();}};
}

/* ===== 5. RAM voll: Auslagern und Zurückholen ===== */
if($('fullRam')){
  const CAP=16,ramEl=$('fullRam'),pfEl=$('fullPf'),use=$('fullUse'),out=$('fullOut'),bo=$('fullOpen'),bar=$('fullLoad');
  const list=[{n:'Browser',g:4,c:'#e8b04a'},{n:'Videoschnitt',g:6,c:'#ef3b33'},{n:'Spiel',g:5,c:'#4d8dff'},{n:'Bildbearb.',g:3,c:'#2fbf71'},{n:'Office',g:1,c:'#c792ea'}];
  let ram=[],pf=[],idx=0,busy=false;
  const r1=v=>Math.round(v*10)/10,fmt=v=>String(v).replace('.',',');
  const sum=a=>a.reduce((s,p)=>s+p.g,0);
  function evict(keep){let over=r1(sum(ram)-CAP);
    while(over>0){const k=ram.findIndex(p=>!p.os&&p!==keep);if(k<0)break;const p=ram[k];const take=Math.min(p.g,over);
      p.g=r1(p.g-take);over=r1(over-take);const e=pf.find(x=>x.n===p.n);if(e)e.g=r1(e.g+take);else pf.push({n:p.n,g:take,c:p.c});
      if(p.g<=0)ram.splice(k,1);}}
  const blk=(p,full,where)=>'<button type="button" class="blk" data-w="'+where+'" data-n="'+p.n+'" title="'+p.n+' '+fmt(p.g)+' GB" style="background:'+p.c+';'+(full?'width:calc('+(p.g/CAP*100)+'% - 3px);flex:none':'')+'">'+(full&&p.g<2.5?fmt(p.g)+' GB':p.n+' '+fmt(p.g)+' GB')+'</button>';
  function render(msg){
    ramEl.innerHTML=ram.map(p=>blk(p,true,'r')).join('');pfEl.innerHTML=pf.map(p=>blk(p,false,'p')).join('');
    const o=sum(pf);use.textContent='Belegt: '+fmt(r1(sum(ram)))+' von '+CAP+' GB';
    out.innerHTML=msg||(o?'<span class="bad">Ausgelagert: '+fmt(r1(o))+' GB</span> – tippe auf einen Block, um darauf zuzugreifen':'Beispielwerte, vereinfachtes Modell, 16 GB RAM.');
    bo.disabled=idx>=list.length||busy;bo.textContent=idx<list.length?list[idx].n+' öffnen':'Alle Programme offen';
  }
  function touch(name){const k=ram.findIndex(p=>p.n===name);if(k>=0){const [p]=ram.splice(k,1);ram.push(p);}}
  async function access(name,where){
    if(busy)return;
    if(where==='r'&&!pf.find(x=>x.n===name)){touch(name);render('<b>'+name+'</b> liegt komplett im RAM – <b>sofort</b> verfügbar.');return;}
    busy=true;render('<b>'+name+'</b> wird aus der Auslagerungsdatei zurückgeholt … (deutlich langsamer)');
    bar.hidden=false;bar.firstElementChild.style.animation='none';void bar.offsetWidth;bar.firstElementChild.style.animation='load 1.6s linear forwards';
    await wait(reduce?50:1600);bar.hidden=true;
    const e=pf.find(x=>x.n===name);pf=pf.filter(x=>x.n!==name);
    let p=ram.find(x=>x.n===name);if(p){p.g=r1(p.g+e.g);touch(name);}else{p={n:e.n,g:e.g,c:e.c};ram.push(p);}
    evict(p);busy=false;
    render('<b>'+name+'</b> ist wieder im RAM. Dafür mussten andere Daten in die Auslagerungsdatei.');
  }
  ramEl.addEventListener('click',e=>{const b=e.target.closest('.blk');if(b)access(b.dataset.n,'r');});
  pfEl.addEventListener('click',e=>{const b=e.target.closest('.blk');if(b)access(b.dataset.n,'p');});
  bo.onclick=()=>{if(idx>=list.length||busy)return;ram.push(Object.assign({},list[idx++]));evict(ram[ram.length-1]);render();};
  const reset=()=>{ram=[{n:'Windows',g:3,c:'#d8cdbd',os:true}];pf=[];idx=0;busy=false;bar.hidden=true;render();};
  $('fullReset').onclick=reset;
  reset();hooks['s-full']={enter:reset};
}

/* ===== 6. ROM-Arten: beschreiben und löschen ===== */
if($('romBits')){
  const bitsEl=$('romBits'),out=$('romOut'),info=$('romInfo'),tabs=[...document.querySelectorAll('#romTabs button')],acts=$('romActs');
  const INFO={
    mask:'<b>Masken-ROM:</b> Der Inhalt wird bei der Herstellung festgelegt. Nichts ist änderbar.',
    prom:'<b>PROM:</b> Kommt leer (alles 1). Jedes Bit lässt sich <b>einmal</b> auf 0 programmieren – danach nie wieder ändern.',
    eprom:'<b>EPROM:</b> Bits einzeln auf 0 programmieren. Zurück auf 1 geht nur für den <b>ganzen Chip</b> per UV-Licht.',
    eeprom:'<b>EEPROM:</b> Elektrisch in kleinen Einheiten änderbar – in echt byteweise. Hier: einzelne Bits antippen.',
    flash:'<b>Flash:</b> Bits auf 0 programmieren. Zurück auf 1 nur <b>blockweise</b>: ganzer Block wird gelöscht.'};
  const S={};let t='mask',busy=false;
  function init(){S.mask=[...'1011001001101101'].map(Number);S.prom=Array(16).fill(1);S.eprom=Array(16).fill(1);S.eeprom=[...'0110100111010010'].map(Number);S.flash=Array(16).fill(1);}
  function render(){
    const a=S[t];
    bitsEl.innerHTML=[0,1].map(b=>'<div class="blkx"><span class="bl">'+(t==='flash'?'Block '+(b?'B':'A'):'Byte '+(b+1))+'</span><div class="row">'+a.slice(b*8,b*8+8).map((v,i)=>'<button type="button" data-i="'+(b*8+i)+'" class="'+(v?'one':'zero')+(t==='mask'?' lock':'')+'" aria-label="Bit '+(b*8+i)+': '+v+'">'+v+'</button>').join('')+'</div></div>').join('');
    tabs.forEach(b=>b.classList.toggle('on',b.dataset.t===t));
    info.innerHTML=INFO[t];
    acts.innerHTML=t==='eprom'?'<button class="btn" data-a="uv">UV-Licht an (ca. 20–30 Min.)</button>':t==='flash'?'<button class="btn" data-a="ea">Block A löschen</button><button class="btn" data-a="eb">Block B löschen</button>':t==='mask'?'':(t==='prom'?'<button class="btn" data-a="reset">Neuen leeren Chip nehmen</button>':'<button class="btn" data-a="reset">Alle Bits auf 1</button>');
    acts.insertAdjacentHTML('beforeend','<div class="uvbar" hidden><i></i></div>');
  }
  function say(m,bad){out.innerHTML=m;out.classList.toggle('bad',!!bad);}
  bitsEl.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||busy)return;const i=+b.dataset.i,a=S[t];
    if(t==='mask'){say('Nicht änderbar – der Inhalt wurde bei der Herstellung festgelegt.',1);b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);return;}
    if(t==='eeprom'){a[i]=1-a[i];render();say('Bit '+i+' elektrisch geändert auf <b>'+a[i]+'</b>.');return;}
    if(a[i]===1){a[i]=0;render();say('Bit '+i+' auf <b>0</b> programmiert.');return;}
    const m={prom:'Geht nicht: Ein PROM ist nur <b>einmal</b> programmierbar.',eprom:'Einzelne Bits lassen sich nicht zurücksetzen – nur der <b>ganze Chip</b> per UV-Licht.',flash:'Erst den ganzen <b>Block '+(i<8?'A':'B')+'</b> löschen.'}[t];
    say(m,1);const el=bitsEl.querySelector('[data-i="'+i+'"]');el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),400);
  });
  acts.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b||busy)return;const a=b.dataset.a;
    if(a==='reset'){if(t==='prom')S.prom=Array(16).fill(1);if(t==='eeprom')S.eeprom=[...'0110100111010010'].map(Number);render();say('Zurückgesetzt.');return;}
    if(a==='ea'||a==='eb'){const o=a==='ea'?0:8;for(let k=o;k<o+8;k++)S.flash[k]=1;render();say('Block '+(o?'B':'A')+' gelöscht – alle 8 Bits wieder <b>1</b>.');return;}
    if(a==='uv'){busy=true;say('UV-Licht durch das Quarzfenster … (im Zeitraffer)');const bar=acts.querySelector('.uvbar');bar.hidden=false;bitsEl.classList.add('uv');
      bar.firstElementChild.style.animation='load 2.4s linear forwards';await wait(reduce?50:2400);
      S.eprom=Array(16).fill(1);busy=false;bitsEl.classList.remove('uv');render();say('Ganzer Chip gelöscht – alle Bits wieder <b>1</b>.');}
  });
  tabs.forEach(b=>b.onclick=()=>{if(busy)return;t=b.dataset.t;render();say(t==='mask'?'Tippe ein Bit an.':'Tippe Bits an, um sie zu programmieren.');});
  init();render();
  hooks['s-romlab']={enter:()=>{busy=false;bitsEl.classList.remove('uv');init();t='mask';render();say('Wähle eine ROM-Art und tippe Bits an.');}};
}

/* ===== 7. Einschalten: Startvorgang abspielen ===== */
if($('bootPwr')){
  const btn=$('bootPwr'),log=$('bootLog'),ram=$('bootRam'),fw=$('bootFw'),ssd=$('bootSsd');
  const steps=['Strom an – der RAM ist leer.','Die UEFI-Firmware aus dem Flash läuft als Erstes.','Die Firmware initialisiert und testet die Hardware.','Der Boot-Manager lädt das Betriebssystem von der SSD in den RAM.','Betriebssystem und Programme laufen im Arbeitsspeicher.'];
  let on=false,run=0;
  const lists=()=>[...document.querySelectorAll('.bootSteps')];
  function mark(k){lists().forEach(l=>[...l.children].forEach((li,i)=>{li.classList.toggle('act',i===k);li.classList.toggle('done',i<k);}));
    document.querySelectorAll('.s-boot .s').forEach((s,i)=>{s.classList.toggle('act',i===k);});}
  function setRam(p){ram.style.setProperty('--p',p+'%');}
  async function power(){
    const my=++run;
    if(on){on=false;btn.textContent='PC einschalten';setRam(0);fw.classList.remove('hot');ssd.classList.remove('hot');mark(-1);log.innerHTML='Ausgeschaltet – der RAM ist wieder leer, Firmware und SSD behalten ihre Daten.';return;}
    on=true;btn.textContent='PC ausschalten';setRam(0);
    for(let k=0;k<5;k++){
      if(my!==run)return;mark(k);log.innerHTML='<b>'+(k+1)+'.</b> '+steps[k];
      fw.classList.toggle('hot',k===1||k===2);ssd.classList.toggle('hot',k===3);
      if(k===3)setRam(70);if(k===4)setRam(85);
      await wait(reduce?0:1400);
    }
    if(my===run){fw.classList.remove('hot');ssd.classList.remove('hot');log.innerHTML+=' <span class="ok">Der PC ist bereit.</span>';}
  }
  btn.onclick=power;
  const reset=()=>{run++;on=false;btn.textContent='PC einschalten';setRam(0);fw.classList.remove('hot');ssd.classList.remove('hot');mark(-1);log.innerHTML='Schalte den PC ein und verfolge den Start Schritt für Schritt.';};
  reset();hooks['s-boot']={enter:reset,leave:()=>{run++;}};
}
})();
