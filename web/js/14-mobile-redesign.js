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
 const en=()=>UI.lang==='en';
 const T=(pt,enTxt)=>en()?enTxt:pt;
 if(typeof EN!=='undefined')Object.assign(EN,{"Biblioteca":"Library","Buscar":"Search","Ajustes":"Settings","Favoritas":"Favorites","Hoje":"Today","Com tarefas":"With tasks","Sem pasta":"No folder","Sem título":"Untitled","Fixada":"Pinned","Configurações":"Settings","Temas clássicos":"Classic themes","Criar":"Create","Nota":"Note","Nota de áudio":"Audio note","Desenho":"Drawing","Abrir PDF":"Open PDF","Texto, com o cursor pronto":"Text, cursor ready","Gravar e guardar na nota":"Record and save in the note","Rabiscar à mão livre":"Sketch by hand","Importar e anotar por cima":"Import and annotate on top","Em títulos, texto, tags e pastas":"In titles, text, tags and folders","Buscar nas suas notas":"Search your notes","Pastas, tags e coleções num lugar só":"Folders, tags and collections in one place","Buscar pastas e tags":"Search folders and tags","Lixeira":"Trash","Todas as notas":"All notes","Padrão do app":"App default","Sistema":"System","Serifa":"Serif","Arredondada":"Rounded","Monoespaçada":"Monospace","‹ Configurações":"‹ Settings","Localizar configurações…":"Find settings…","Fechar":"Close"});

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
   /* sistema novo é autoritativo: nenhum atributo legado pode brigar com ele.
      Sem isto, data-theme=amoled pintava tudo de preto com !important,
      data-glass/data-bg traziam a Aurora e --gp deixava os painéis
      transparentes, mesmo com Roxo claro escolhido. */
   R.dataset.mtheme=UI.mtheme;
   R.dataset.mmode=UI.mmode==='system'?(sysDark()?'dark':'light'):UI.mmode;
   R.removeAttribute('data-theme');R.removeAttribute('data-bg');
   R.removeAttribute('data-glass');R.removeAttribute('data-real');
   R.dataset.st='vidro'; /* cantos arredondados do design novo */
   R.style.setProperty('--gp','100%');
   ['--ac','--acs','--on-ac'].forEach(k=>R.style.removeProperty(k));
  }else{R.removeAttribute('data-mtheme');R.removeAttribute('data-mmode')}
  R.dataset.mglass=UI.mglass;
  const tb=$q('#tbr');
  if(tb)['--sf','--ink','--ac','--acs','--glb'].forEach(k=>tb.style.removeProperty(k));
  localizeChrome();
 }
 function localizeChrome(){
  const labs={notas:T('Notas','Notes'),buscar:T('Buscar','Search'),
   biblioteca:T('Biblioteca','Library'),ajustes:T('Ajustes','Settings')};
  document.querySelectorAll('#tbr .navbtn').forEach(b=>{
   const sp=b.querySelector('.mnavlab');if(sp)sp.textContent=labs[b.dataset.nav]||sp.textContent});
  const lt=$q('#mlib-t'),ls=$q('#mlib-sub'),lq=$q('#mlib-q');
  if(lt)lt.textContent=labs.biblioteca;
  if(ls)ls.textContent=T('Pastas, tags e coleções num lugar só','Folders, tags and collections in one place');
  if(lq)lq.placeholder=T('Buscar pastas e tags','Search folders and tags');
  const sh=$q('#msrch h1'),ss=$q('#msrch .msub'),mqEl=$q('#mq');
  if(sh)sh.textContent=labs.buscar;
  if(ss)ss.textContent=T('Em títulos, texto, tags e pastas','In titles, text, tags and folders');
  if(mqEl)mqEl.placeholder=T('Buscar nas suas notas','Search your notes');
 }
 /* cor de destaque legada não pode sobrescrever o acento da família */
 if(typeof stApply==='function'){const _stApply=stApply;
  stApply=function(){const r=_stApply.apply(this,arguments);
   if(THEMES.includes(UI.mtheme))['--ac','--acs'].forEach(k=>R.style.removeProperty(k));
   return r}}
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
   stRow(T('Tema','Theme'),
    T('Quatro famílias, cada uma com versão clara e escura desenhada. Muda o app inteiro.',
      'Four families, each with a designed light and dark version. Changes the whole app.'),
    seg('mtheme',UI.mtheme,[['papel',T('Papel','Paper')],['roxo',T('Roxo','Purple')],
     ['vidro',T('Vidro','Glass')],['salvia',T('Sálvia','Sage')]]))+
   stRow(T('Modo','Mode'),
    T('Sistema segue o claro/escuro do aparelho.','System follows the device light/dark setting.'),
    seg('mmode',UI.mmode,[['system',T('Sistema','System')],['light',T('Claro','Light')],
     ['dark',T('Escuro','Dark')]]))+
   stRow(T('Vidro das barras','Bar glass'),
    T('Só nas barras flutuantes e folhas, para não custar fluidez. Frostglass é o padrão calmo; Liquid Glass é o transparente forte, tipo Apple/Honor.',
      'Only on floating bars and sheets, so it never costs fluidity. Frostglass is the calm default; Liquid Glass is the strong transparent one, like Apple/Honor.'),
    seg('mglass',UI.mglass,[['normal',T('Normal','Normal')],['liquid','Liquid Glass'],['frost','Frostglass']]));
  h=h.replace(/<h2>[\s\S]*?<\/h2>/,m=>m+rows);
  /* sem duplicação: com a família nova ativa, os controles legados que
     brigavam com ela saem da tela (Vidro nos painéis, Transparência,
     Background/Aurora, Estilo, Cor de destaque). No mobile saem sempre,
     porque a Aparência mobile é só o sistema novo. */
  const dom=document.createElement('div');dom.innerHTML=h;
  const kill=['accent','ui.glass','ui.gp','ui.bg','ui.st','ui.theme'];
  dom.querySelectorAll('.str').forEach(r=>{
   const ctl=r.querySelector('[data-st]');
   if(ctl&&kill.includes(ctl.dataset.st)&&(mobile()||THEMES.includes(UI.mtheme)))r.remove();
  });
  /* rótulos restantes no idioma escolhido */
  const LBL={'Tamanho do texto':['Text size','Tamanho da fonte das notas.','Font size of your notes.'],
   'Fonte da interface':['Interface font','Menus, botões e barra lateral.','Menus, buttons and sidebar.'],
   'Fonte do texto':['Text font','Fonte padrão das notas (cada nota ainda pode ter a sua).','Default note font (each note can still have its own).'],
   'Largura da linha':['Line width','Largura máxima do texto na tela.','Maximum text width on screen.'],
   'Idioma':['Language','','']};
  dom.querySelectorAll('.str').forEach(r=>{
   const bEl=r.querySelector('.strt b'),sm=r.querySelector('.strt small');
   if(!bEl)return;const m=LBL[bEl.textContent.trim()];if(!m)return;
   if(en()){bEl.textContent=m[0];if(sm&&m[2])sm.textContent=m[2]}
   else if(sm&&m[1])sm.textContent=m[1];
  });
  return dom.innerHTML};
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
   const sbEl=$q('#sb');if(sbEl)sbEl.classList.remove('open');
   B.classList.add('mlib');reflect('biblioteca');renderLibrary()}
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
   return d.toLocaleTimeString(en()?'en-US':'pt-BR',{hour:'2-digit',minute:'2-digit'});
  const y=new Date(t);y.setDate(t.getDate()-1);
  if(d.toDateString()===y.toDateString())return T('Ontem','Yesterday');
  return d.toLocaleDateString(en()?'en-US':'pt-BR',{day:'numeric',month:'short'}).replace('.','')};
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
  const meta=[n.folder?n.folder.split('/').pop():T('Sem pasta','No folder'),relDate(n),
   ...tags.map(t=>'#'+t)].join(' · ');
  return '<button class="mc" data-mid="'+n.id+'"><b>'+hl(n.title||T('Sem título','Untitled'),q)+
   '</b><p>'+hl(snip(n,q),q)+'</p><p>'+esc(meta)+'</p></button>'}
 function topTags(){
  const c=new Map();
  S.notes.forEach(n=>(typeof tagsOf==='function'?tagsOf(n):[])
   .forEach(t=>c.set(t,(c.get(t)||0)+1)));
  return [...c.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])}
 function renderChips(){
  if(!mqchips)return;
  const base=[['all',T('Tudo','All')],['fav',T('Favoritas','Favorites')],['tasks',T('Com tarefas','With tasks')]];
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
   if(r.length)h+='<div class="msec">'+T('Buscas recentes','Recent searches')+'</div><div class="mchips">'+
    r.map(x=>'<button class="mchip" data-mrecent="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>';
   h+='<div class="msec">'+T('Editadas há pouco','Recently edited')+'</div>';
   ns=ns.slice(0,10);
  }else{
   h+='<div class="msec">'+ns.length+(en()?(ns.length===1?' result':' results'):(ns.length===1?' resultado':' resultados'))+'</div>';
  }
  h+=ns.length?ns.slice(0,60).map(n=>resultCard(n,q)).join('')
   :'<div class="mempty" style="text-align:center;padding:44px 20px;color:var(--mu)">'+
    '<div style="font-family:var(--disp);font-size:40px;color:var(--ac)">§</div>'+
    '<p>'+T('Nada por aqui com esse termo.<br>Tente uma palavra do título, uma #tag ou o nome da pasta.','Nothing here for that term.<br>Try a word from the title, a #tag or the folder name.')+'</p></div>';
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
 [tb,$q('#msrch'),$q('#mlib'),createSheet].forEach(el=>{if(el)document.body.appendChild(el)});
 /* temas clássicos: legado mutuamente exclusivo. No mobile nem aparecem
    (a Aparência mobile é só o sistema novo); no desktop ficam no fim,
    rotulados como legado, e escolher um desliga a família nova. */
 const _stMount=stMount;
 stMount=function(){const r=_stMount.apply(this,arguments);
  const pg=document.querySelector('#stm .stpg');
  if(pg&&typeof STPG!=='undefined'&&STPG==='apar'){
   const th=pg.querySelector('.stth');
   if(th&&mobile()){
    const segEl=th.querySelector('.seg[data-k="theme"]'),ap=$q('#ap');
    if(segEl&&ap){const row=[...ap.querySelectorAll('.row')]
      .find(x=>/Tema|Theme/.test(x.textContent))||ap;row.appendChild(segEl)}
    th.remove();
   }else if(th){const h=th.querySelector('h3');
    if(h)h.textContent=T('Temas clássicos (legado)','Classic themes (legacy)');
    pg.appendChild(th)}
  }
  return r};

 /* ---------- Biblioteca: tela própria, não a gaveta ---------- */
 const libBody=$q('#mlib-body'),libQ=$q('#mlib-q');
 const libRow=(attrs,icon,title,sub,count)=>
  '<button class="mlib-row" '+attrs+'><span class="mlib-ic">'+icon+'</span>'+
  '<span class="mlib-tx"><b>'+esc(title)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+
  '</span>'+(count!=null?'<span class="mlib-ct">'+count+'</span>':'')+
  '<span class="mlib-ch">›</span></button>';
 const IC={
  note:'<svg viewBox="0 0 24 24"><path d="M6 3.5h9L19 7v13.5H6Z"/><path d="M9 9h6M9 13h6"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9Z"/></svg>',
  folder:'<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
  tag:'<svg viewBox="0 0 24 24"><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-8 8-9-9Z"/><circle cx="8" cy="8" r="1.6"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  all:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>'};
 function renderLibrary(){
  if(!libBody)return;
  const q=(libQ?libQ.value:'').trim().toLowerCase();
  const match=x=>!q||x.toLowerCase().includes(q);
  const byUpd=[...S.notes].sort((a,b)=>a.updated<b.updated?1:-1);
  const favs=S.notes.filter(n=>typeof isFav==='function'&&isFav(n));
  const tagCount=new Map();
  S.notes.forEach(n=>(typeof tagsOf==='function'?tagsOf(n):[])
   .forEach(t=>tagCount.set(t,(tagCount.get(t)||0)+1)));
  const tags=[...tagCount.entries()].sort((a,b)=>b[1]-a[1]);
  let h='';
  if(!q){
   h+='<div class="msec">'+T('Recentes','Recent')+'</div>';
   h+=byUpd.slice(0,5).map(n=>libRow('data-lib-note="'+n.id+'"',IC.note,
     n.title||T('Sem título','Untitled'),
     (n.folder?n.folder.split('/').pop():T('Sem pasta','No folder'))+' · '+relDate(n),null)).join('');
   h+='<div class="msec">'+T('Coleções','Collections')+'</div>';
   h+=libRow('data-lib-all="1"',IC.all,T('Todas as notas','All notes'),'',S.notes.length);
   h+=libRow('data-lib-fav="1"',IC.star,T('Favoritas','Favorites'),'',favs.length);
  }
  const folders=[...S.folders].sort((a,b)=>a.localeCompare(b)).filter(match);
  if(folders.length||!q){
   h+='<div class="msec">'+T('Pastas','Folders')+'</div>';
   h+=folders.map(f=>libRow('data-lib-folder="'+esc(f)+'"',IC.folder,
     f.split('/').pop(),f.includes('/')?f.slice(0,f.lastIndexOf('/')):'',
     S.notes.filter(n=>typeof inF==='function'?inF(n,f):n.folder===f).length)).join('');
   if(!q)h+='<div class="mlib-new"><input id="mlib-nf" type="text" placeholder="'+
     T('Nova pasta (ex.: Estudo/Tech)','New folder (e.g. Study/Tech)')+
     '" aria-label="'+T('Nova pasta','New folder')+'"><button data-lib-newfolder>'+
     T('Criar','Create')+'</button></div>';
  }
  const visTags=tags.filter(([t])=>match('#'+t));
  if(visTags.length){
   h+='<div class="msec">Tags</div><div class="mchips mlib-tags">'+
    visTags.map(([t,c])=>'<button class="mchip" data-lib-tag="'+esc(t)+'">#'+esc(t)+' · '+c+'</button>').join('')+'</div>';
  }
  if(!q)h+='<div class="msec">'+T('Sistema','System')+'</div>'+
   libRow('data-lib-trash="1"',IC.trash,T('Lixeira','Trash'),'',null);
  if(q&&!folders.length&&!visTags.length)
   h+='<div class="mempty" style="text-align:center;padding:40px 20px;color:var(--mu)">'+
    T('Nenhuma pasta ou tag com esse nome.','No folder or tag with that name.')+'</div>';
  libBody.innerHTML=h;
 }
 if(libQ)libQ.addEventListener('input',renderLibrary);
 if(libBody)libBody.addEventListener('click',e=>{
  const leave=()=>{B.classList.remove('mlib');reflect('notas')};
  const note=e.target.closest('[data-lib-note]');
  if(note){leave();openId(note.dataset.libNote);return}
  const folder=e.target.closest('[data-lib-folder]');
  if(folder){leave();go({t:'f',f:folder.dataset.libFolder});return}
  if(e.target.closest('[data-lib-all]')){leave();go({t:'all'});return}
  if(e.target.closest('[data-lib-fav]')){B.classList.remove('mlib');activate('buscar');mqFilter='fav';renderSearch();return}
  const tag=e.target.closest('[data-lib-tag]');
  if(tag){leave();go({t:'q',q:'#'+tag.dataset.libTag});return}
  if(e.target.closest('[data-lib-trash]')){leave();go({t:'tr'});return}
  if(e.target.closest('[data-lib-newfolder]')){
   const inp=$q('#mlib-nf'),f=inp?inp.value.trim().replace(/^\/|\/$/g,''):'';
   if(!f)return;
   f.split('/').reduce((pp,sg)=>{const x=pp?pp+'/'+sg:sg;
    if(!S.folders.includes(x))S.folders.push(x);return x},'');
   if(typeof TA!=='undefined'&&TA)inv('create_folder',{path:f});
   save();try{renderSB()}catch(_){}renderLibrary();
   toast(T('Pasta criada','Folder created'))}
 });
 if(libBody)libBody.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='mlib-nf'){
   const b=libBody.querySelector('[data-lib-newfolder]');if(b)b.click()}});

 /* ---------- arranque ---------- */
 applyUI();
 reflect('notas');
 setTimeout(moveInd,250);setTimeout(moveInd,900);
})();
