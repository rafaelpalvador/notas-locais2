/* Redesign mobile aprovado (22/12/2026): navegação inferior única com
   indicador arrastável, criar com toque longo, busca própria, Biblioteca
   como tela, temas em 4 famílias x claro/escuro e vidro em 3 modos.
   Persistência: campos mtheme/mmode/mglass dentro de UI (ln:ui), junto
   das preferências antigas, que não são apagadas. */
(function(){
 const B=document.body,R=document.documentElement;
 const $q=s=>document.querySelector(s);
 const mobile=()=>B.classList.contains('mlay');
 const THEMES=['papel','roxo','vidro','salvia'];
 const MODES=['system','light','dark'];
 const GLASSES=['normal','liquid','frost'];
 const sysDark=()=>{try{return matchMedia('(prefers-color-scheme: dark)').matches}catch(e){return false}};

 /* ---------- migração segura dos temas antigos ---------- */
 const MAP={colchete:['roxo','dark'],amoledp:['roxo','dark'],proton:['roxo','light'],
  carbon:['roxo','dark'],contrast:['roxo','dark'],amoled:['roxo','dark'],
  colchetev:['papel','dark'],light:['papel','light'],snow:['papel','light'],
  lume:['papel','light'],dark:['papel','dark'],auto:['papel','system'],
  lumec:['papel','system'],vpn:['salvia','dark'],monokai:['salvia','dark'],
  calendar:['vidro','dark']};
 if(!THEMES.includes(UI.mtheme)&&UI.mtheme!=='off'){
  const m=MAP[UI.theme]||['papel','system'];
  UI.mtheme=m[0];if(!MODES.includes(UI.mmode))UI.mmode=m[1];
 }
 if(!MODES.includes(UI.mmode))UI.mmode='system';
 if(!GLASSES.includes(UI.mglass))UI.mglass='frost';
 let lastOldTheme=UI.theme;

 function paintTheme(){
  /* escolher um tema clássico antigo desliga a família nova, sem apagar nada */
  if(UI.theme!==lastOldTheme){lastOldTheme=UI.theme;if(THEMES.includes(UI.mtheme))UI.mtheme='off'}
  if(THEMES.includes(UI.mtheme)){
   R.dataset.mtheme=UI.mtheme;
   R.dataset.mmode=UI.mmode==='system'?(sysDark()?'dark':'light'):UI.mmode;
   /* o --on-ac calculado pelo fc() antigo sobrescreveria o token do tema;
      só mantemos o cálculo quando há cor de destaque personalizada */
   if(!(typeof ST!=='undefined'&&ST.accent))R.style.removeProperty('--on-ac');
  }else{R.removeAttribute('data-mtheme');R.removeAttribute('data-mmode')}
  R.dataset.mglass=UI.mglass;
  if(UI.mglass==='normal')R.removeAttribute('data-glass');else R.dataset.glass='1';
  const tb=$q('#tbr');
  if(tb)['--sf','--ink','--ac','--acs','--glb'].forEach(k=>tb.style.removeProperty(k));
 }
 const _apply=applyUI;
 applyUI=function(){const r=_apply.apply(this,arguments);paintTheme();return r};
 try{const mq=matchMedia('(prefers-color-scheme: dark)');
  const onSys=()=>{if(UI.mmode==='system')paintTheme()};
  mq.addEventListener?mq.addEventListener('change',onSys):mq.addListener(onSys)}catch(e){}

 /* ---------- ajustes: família, modo e vidro em Aparência ---------- */
 const seg=(key,val,opts)=>'<div class="mseg" role="group">'+opts.map(o=>
  '<button type="button" data-mset="'+key+'" data-mval="'+o[0]+'" class="'+(val===o[0]?'on':'')+'" aria-pressed="'+(val===o[0])+'">'+o[1]+'</button>').join('')+'</div>';
 const _stPage=stPage;
 stPage=function(p){
  let h=_stPage.apply(this,arguments);
  if(p!=='apar')return h;
  const rows=
   stRow('Tema','Quatro famílias, cada uma com versão clara e escura desenhada. Muda o app inteiro.',
    seg('mtheme',UI.mtheme,[['papel','Papel'],['roxo','Roxo'],['vidro','Vidro'],['salvia','Sálvia']]))+
   stRow('Modo','Sistema segue o claro/escuro do aparelho.',
    seg('mmode',UI.mmode,[['system','Sistema'],['light','Claro'],['dark','Escuro']]))+
   stRow('Vidro das barras','Só nas barras flutuantes e folhas, para não custar fluidez. Frostglass é o padrão calmo; Liquid Glass é o transparente forte, tipo Apple/Honor.',
    seg('mglass',UI.mglass,[['normal','Normal'],['liquid','Liquid Glass'],['frost','Frostglass']]));
  h=h.replace('</h2>','</h2>'+rows);
  h=h.replace('<b>Modo vidro</b>','<b>Vidro nos painéis</b>');
  return h};
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-mset]');if(!b)return;
  UI[b.dataset.mset]=b.dataset.mval;applyUI();
  document.querySelectorAll('[data-mset="'+b.dataset.mset+'"]').forEach(x=>{
   const on=x.dataset.mval===b.dataset.mval;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
  moveInd();
 });

 /* ---------- navegação inferior ---------- */
 const tb=$q('#tbr'),ind=$q('#nav-ind');
 const navBtns=()=>[...tb.querySelectorAll('.navbtn')];
 let curNav='notas',navBeforeSettings='notas',lastList={t:'all'};
 function moveInd(){
  if(!tb||!ind)return;
  const b=tb.querySelector('.navbtn.on')||navBtns()[0];if(!b)return;
  ind.style.left=b.offsetLeft+'px';ind.style.width=b.offsetWidth+'px';
 }
 function reflect(name){
  curNav=name;
  navBtns().forEach(b=>{const on=b.dataset.nav===name;
   b.classList.toggle('on',on);
   if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  requestAnimationFrame(moveInd);setTimeout(moveInd,60);
 }
 function closeSettings(){const m=$q('#stm');if(m)m.hidden=true;B.classList.remove('mset')}
 function clearScreens(){B.classList.remove('msrch','mlib')}
 function activate(name){
  if(!mobile())return;
  if(name==='notas'){clearScreens();closeSettings();
   const sb=$q('#sb');if(sb)sb.classList.remove('open');
   reflect('notas');go({t:'all'})}
  else if(name==='buscar'){B.classList.remove('mlib');closeSettings();
   B.classList.add('msrch');reflect('buscar');renderSearch();
   setTimeout(()=>{const i=$q('#mq');if(i)i.focus()},80)}
  else if(name==='biblioteca'){B.classList.remove('msrch');closeSettings();
   B.classList.add('mlib');reflect('biblioteca');
   try{renderSB()}catch(e){}}
  else if(name==='ajustes'){
   if(curNav!=='ajustes')navBeforeSettings=curNav;
   clearScreens();B.classList.add('mset');reflect('ajustes');
   stOpen('apar');watchSettings()}
 }
 /* clique (teclado/leitor de tela) e arrastar o indicador (toque) */
 let suppressClickUntil=0;
 tb.addEventListener('click',e=>{
  const b=e.target.closest('.navbtn');if(!b)return;
  e.preventDefault();e.stopPropagation();
  if(Date.now()<suppressClickUntil)return;
  activate(b.dataset.nav);
 },true);
 (function(){
  let pid=null,startX=0,moved=false,pressed=null;
  const nearest=x=>{let best=null,bd=1e9;
   navBtns().forEach(b=>{const r=b.getBoundingClientRect(),c=r.left+r.width/2,d=Math.abs(x-c);
    if(d<bd){bd=d;best=b}});return best};
  tb.addEventListener('pointerdown',e=>{
   const b=e.target.closest('.navbtn');if(!b||e.button>0)return;
   pid=e.pointerId;startX=e.clientX;moved=false;pressed=b;
   try{tb.setPointerCapture(pid)}catch(_){}});
  tb.addEventListener('pointermove',e=>{
   if(pid!==e.pointerId)return;
   if(Math.abs(e.clientX-startX)>7)moved=true;
   if(!moved)return;
   tb.classList.add('dragging');
   const near=nearest(e.clientX);if(!near)return;
   navBtns().forEach(b=>b.classList.toggle('on',b===near));
   const tr=tb.getBoundingClientRect(),w=near.offsetWidth;
   const last=navBtns()[navBtns().length-1];
   const maxLeft=last.offsetLeft+last.offsetWidth-w;
   ind.style.width=w+'px';
   ind.style.left=Math.max(6,Math.min(maxLeft,e.clientX-tr.left-w/2))+'px';
  });
  const end=e=>{
   if(pid!==e.pointerId)return;pid=null;tb.classList.remove('dragging');
   suppressClickUntil=Date.now()+350;
   const target=moved?nearest(e.clientX):pressed;
   moved=false;pressed=null;
   if(target)activate(target.dataset.nav);else reflect(curNav);
  };
  tb.addEventListener('pointerup',end);
  tb.addEventListener('pointercancel',e=>{
   if(pid!==e.pointerId)return;pid=null;moved=false;pressed=null;
   tb.classList.remove('dragging');reflect(curNav)});
 })();
 tb.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('resize',moveInd);
 addEventListener('orientationchange',()=>setTimeout(moveInd,120));

 /* gaveta antiga vira Biblioteca; topo da lista aponta para as telas novas */
 const sb=$q('#sb');
 if(sb)new MutationObserver(()=>{
  if(mobile()&&sb.classList.contains('open')){
   sb.classList.remove('open');B.classList.remove('sbo');
   if(curNav!=='biblioteca')activate('biblioteca');
  }}).observe(sb,{attributes:true,attributeFilter:['class']});
 const mlt=$q('#mlt');
 if(mlt)mlt.addEventListener('click',e=>{
  const b=e.target.closest('[data-ml]');if(!b)return;
  if(b.dataset.ml==='menu'){e.preventDefault();e.stopPropagation();activate('biblioteca')}
  else if(b.dataset.ml==='search'){e.preventDefault();e.stopPropagation();activate('buscar')}
 },true);
 if(sb)sb.addEventListener('click',e=>{
  if(!mobile()||!B.classList.contains('mlib'))return;
  if(e.target.closest('#stbtn')){navBeforeSettings='biblioteca';
   B.classList.remove('mlib');B.classList.add('mset');reflect('ajustes');watchSettings();return}
  if(e.target.closest('[data-id],[data-f],[data-all],[data-s],#trk,#qn,#capb,#nn'))
   setTimeout(()=>{B.classList.remove('mlib');if(curNav==='biblioteca')reflect('notas')},30);
 },true);

 /* voltar do editor e memória da última lista */
 const _go=go;
 go=function(v){const r=_go.apply(this,arguments);
  if(v&&['all','f','s','q','d','tr'].includes(v.t))lastList=v;
  if(mobile()){B.classList.remove('mlib');
   if(v&&v.t==='n'){B.classList.remove('msrch');reflect('notas')}
   else if(curNav==='biblioteca')reflect('notas')}
  setTimeout(moveInd,30);return r};
 const mtb=$q('#mtb');
 if(mtb)mtb.addEventListener('click',e=>{
  const b=e.target.closest('[data-mt="back"]');if(!b)return;
  e.preventDefault();e.stopPropagation();
  try{document.activeElement&&document.activeElement.blur()}catch(_){}
  B.classList.remove('mfoc','mfmt');
  reflect('notas');go(lastList&&lastList.t!=='n'?lastList:{t:'all'});
 },true);

 /* ajustes abertos por qualquer caminho: criar some, fechar volta */
 let stmWatched=null;
 function watchSettings(){
  const m=$q('#stm');if(!m||stmWatched===m)return;stmWatched=m;
  new MutationObserver(()=>{
   if(m.hidden&&B.classList.contains('mset')){
    B.classList.remove('mset');
    reflect(navBeforeSettings==='ajustes'?'notas':navBeforeSettings);
   }}).observe(m,{attributes:true,attributeFilter:['hidden']});
 }
 const _stOpen=stOpen;
 stOpen=function(){const r=_stOpen.apply(this,arguments);
  if(mobile()){if(curNav!=='ajustes')navBeforeSettings=curNav;
   B.classList.add('mset');reflect('ajustes');watchSettings()}
  return r};

 /* ---------- criar: toque rápido e toque longo ---------- */
 const createBtn=$q('#mcreate-btn'),createSheet=$q('#mcreate');
 function folderNow(){return view&&view.t==='f'?view.f:undefined}
 function startCreate(kind){
  clearScreens();closeSettings();
  if(kind==='pdf'){
   if(typeof pdfImport==='function'){pdfImport();return}
   newNote(folderNow());setTimeout(()=>{const a=$q('#at');if(a)a.click()},350);return}
  newNote(folderNow());
  if(kind==='audio')setTimeout(()=>{try{rec()}catch(e){}},380);
  else if(kind==='desenho')setTimeout(()=>{const a=$q('#ad');if(a)a.click()},380);
 }
 if(createBtn){
  let timer=null,longFired=false,downAt=0;
  const cancel=()=>{clearTimeout(timer);timer=null;createBtn.classList.remove('pressing')};
  createBtn.addEventListener('pointerdown',e=>{
   if(e.button>0)return;longFired=false;downAt=Date.now();
   createBtn.classList.add('pressing');
   timer=setTimeout(()=>{longFired=true;cancel();
    try{navigator.vibrate&&navigator.vibrate(18)}catch(_){}
    if(createSheet)createSheet.hidden=false;
   },500)});
  ['pointerup','pointercancel','pointerleave'].forEach(k=>
   createBtn.addEventListener(k,cancel));
  createBtn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   if(longFired){longFired=false;return}
   if(Date.now()-downAt>=500)return;
   startCreate('nota');
  },true);
  createBtn.addEventListener('contextmenu',e=>e.preventDefault());
 }
 if(createSheet)createSheet.addEventListener('click',e=>{
  if(e.target===createSheet||e.target.closest('[data-mcx]')){createSheet.hidden=true;return}
  const b=e.target.closest('[data-create]');if(!b)return;
  createSheet.hidden=true;startCreate(b.dataset.create);
 });

 /* ---------- buscar como tela própria ---------- */
 const mq=$q('#mq'),mres=$q('#mres'),mqchips=$q('#mqchips');
 let mqFilter='all',mqTimer=null;
 const recents=()=>{try{return JSON.parse(localStorage.getItem('ln:msrch')||'[]')}catch(e){return[]}};
 function saveRecent(q){q=(q||'').trim();if(!q)return;
  try{localStorage.setItem('ln:msrch',
   JSON.stringify([q,...recents().filter(x=>x!==q)].slice(0,8)))}catch(e){}}
 const relDate=n=>{const d=new Date(n.updated||n.created),t=new Date();
  if(d.toDateString()===t.toDateString())
   return d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  const y=new Date(t);y.setDate(t.getDate()-1);
  if(d.toDateString()===y.toDateString())return'Ontem';
  return d.toLocaleDateString('pt-BR',{day:'numeric',month:'short'}).replace('.','')};
 function hl(text,q){
  let h=esc(text||'');
  const terms=[...new Set(String(q||'').split(/\s+/)
   .map(x=>x.replace(/^(#|tag:|pasta:|folder:)/i,'').replace(/["*]/g,''))
   .filter(x=>x.length>1))];
  terms.forEach(t=>{
   const rx=new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig');
   h=h.replace(rx,'<mark>$1</mark>')});
  return h}
 function resultCard(n,q){
  const tags=(typeof tagsOf==='function'?tagsOf(n):[]).slice(0,2);
  const meta=[n.folder?n.folder.split('/').pop():'Sem pasta',relDate(n),
   ...tags.map(t=>'#'+t)].join(' · ');
  return '<button class="mc" data-mid="'+n.id+'"><b>'+hl(n.title||'Sem título',q)+
   '</b><p>'+hl(snip(n,q),q)+'</p><p>'+esc(meta)+'</p></button>'}
 function topTags(){
  const c=new Map();
  S.notes.forEach(n=>(typeof tagsOf==='function'?tagsOf(n):[])
   .forEach(t=>c.set(t,(c.get(t)||0)+1)));
  return [...c.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])}
 function renderChips(){
  if(!mqchips)return;
  const base=[['all','Tudo'],['fav','Favoritas'],['tasks','Com tarefas']];
  mqchips.innerHTML=base.map(c=>'<button class="mchip'+(mqFilter===c[0]?' on':'')+
    '" data-mqchip="'+c[0]+'">'+c[1]+'</button>').join('')+
   topTags().map(t=>'<button class="mchip'+(mqFilter==='#'+t?' on':'')+
    '" data-mqchip="#'+esc(t)+'">#'+esc(t)+'</button>').join('');
 }
 function renderSearch(){
  if(!mres)return;renderChips();
  const q=mq?mq.value.trim():'';
  let ns;
  if(q){try{ns=runQ(q)}catch(e){ns=[]}}
  else ns=[...S.notes].sort((a,b)=>a.updated<b.updated?1:-1);
  if(mqFilter==='fav')ns=ns.filter(n=>typeof isFav==='function'&&isFav(n));
  else if(mqFilter==='tasks')ns=ns.filter(n=>/^\s*[-*]\s\[ \]/m.test(n.body||''));
  else if(mqFilter.startsWith('#')){
   const t=mqFilter.slice(1);
   ns=ns.filter(n=>(typeof tagsOf==='function'?tagsOf(n):[]).includes(t))}
  let h='';
  if(!q&&mqFilter==='all'){
   const r=recents();
   if(r.length)h+='<div class="msec">Buscas recentes</div><div class="mchips">'+
    r.map(x=>'<button class="mchip" data-mrecent="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>';
   h+='<div class="msec">Editadas há pouco</div>';
   ns=ns.slice(0,10);
  }else{
   h+='<div class="msec">'+ns.length+(ns.length===1?' resultado':' resultados')+'</div>';
  }
  h+=ns.length?ns.slice(0,60).map(n=>resultCard(n,q)).join('')
   :'<div class="mempty" style="text-align:center;padding:44px 20px;color:var(--mu)">'+
    '<div style="font-family:var(--disp);font-size:40px;color:var(--ac)">§</div>'+
    '<p>Nada por aqui com esse termo.<br>Tente uma palavra do título, uma #tag ou o nome da pasta.</p></div>';
  mres.innerHTML=h;
 }
 if(mq){
  mq.addEventListener('input',()=>{clearTimeout(mqTimer);
   mqTimer=setTimeout(renderSearch,120)});
  mq.addEventListener('keydown',e=>{
   if(e.key==='Enter'){saveRecent(mq.value);renderSearch()}});
 }
 if(mqchips)mqchips.addEventListener('click',e=>{
  const b=e.target.closest('[data-mqchip]');if(!b)return;
  mqFilter=b.dataset.mqchip;renderSearch()});
 if(mres)mres.addEventListener('click',e=>{
  const r=e.target.closest('[data-mrecent]');
  if(r){mq.value=r.dataset.mrecent;renderSearch();mq.focus();return}
  const c=e.target.closest('[data-mid]');if(!c)return;
  saveRecent(mq?mq.value:'');
  B.classList.remove('msrch');reflect('notas');openId(c.dataset.mid);
 });

 /* a navegação sai do #app para não ficar presa no stacking context dele
    (senão os Ajustes, que vivem no body, tapam a barra) */
 [tb,$q('#msrch'),createSheet].forEach(el=>{if(el)document.body.appendChild(el)});
 /* temas clássicos vão para o fim de Aparência, sem duplicar o seletor */
 const _stMount=stMount;
 stMount=function(){const r=_stMount.apply(this,arguments);
  const pg=document.querySelector('#stm .stpg');
  if(pg&&typeof STPG!=='undefined'&&STPG==='apar'){
   const th=pg.querySelector('.stth');
   if(th){const h=th.querySelector('h3');if(h)h.textContent='Temas clássicos';
    pg.appendChild(th)}
   const sel=pg.querySelector('select[data-st="ui.theme"]');
   if(sel){const row=sel.closest('.str');if(row)row.style.display='none'}
  }
  return r};

 /* ---------- arranque ---------- */
 applyUI();
 reflect('notas');
 setTimeout(moveInd,250);setTimeout(moveInd,900);
})();
