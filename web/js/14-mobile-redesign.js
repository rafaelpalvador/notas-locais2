/* Navegação e telas partilhadas mobile/desktop (paridade aprovada):
   Mesa, Notas, Biblioteca e Ajustes são os mesmos nos dois. Buscar
   saiu da barra na opção A: campo no topo da Mesa, tela antiga só
   por atalho, lupa da lista e Favoritas da Biblioteca;
   no telemóvel em barra inferior, no desktop em coluna larga. Criar com
   toque/toque longo, temas em 5 famílias x claro/escuro e vidro em 3 modos.
   Persistência: campos mtheme/mmode/mglass dentro de UI (ln:ui), junto
   das preferências antigas, que não são apagadas. */
(function(){
 const B=document.body,R=document.documentElement;
 const $q=s=>document.querySelector(s);
 const mobile=()=>B.classList.contains('mlay');
 const THEMES=['papel','roxo','vidro','salvia','ink'];
 const MODES=['system','light','dark'];
 const GLASSES=['normal','liquid','frost'];
 const sysDark=()=>{try{return matchMedia('(prefers-color-scheme: dark)').matches}catch(e){return false}};
 const en=()=>UI.lang==='en';
 const T=(pt,enTxt)=>en()?enTxt:pt;
 if(typeof EN!=='undefined')Object.assign(EN,{"Biblioteca":"Library","Buscar":"Search","Ajustes":"Settings","Favoritas":"Favorites","Hoje":"Today","Com tarefas":"With tasks","Sem pasta":"No folder","Sem título":"Untitled","Fixada":"Pinned","Configurações":"Settings","Criar":"Create","Nota":"Note","Nota de áudio":"Audio note","Desenho":"Drawing","Abrir PDF":"Open PDF","Texto, com o cursor pronto":"Text, cursor ready","Gravar e guardar na nota":"Record and save in the note","Rabiscar à mão livre":"Sketch by hand","Importar e anotar por cima":"Import and annotate on top","Em títulos, texto, tags e pastas":"In titles, text, tags and folders","Buscar nas suas notas":"Search your notes","Pastas, tags e coleções num lugar só":"Folders, tags and collections in one place","Buscar pastas e tags":"Search folders and tags","Lixeira":"Trash","Todas as notas":"All notes","Padrão do app":"App default","Sistema":"System","Serifa":"Serif","Arredondada":"Rounded","Monoespaçada":"Monospace","‹ Configurações":"‹ Settings","Localizar configurações…":"Find settings…","Fechar":"Close","Tarefas (notas)":"Tasks (notes)","Lembretes":"Reminders","Quadros":"Boards","Sincronizar":"Sync now","Sincronizando…":"Syncing…","Erro na sincronização":"Sync error","Fixar na Mesa":"Pin to Desk","Desafixar da Mesa":"Unpin from Desk","📌 Fixar":"📌 Pin","📌 Desafixar":"📌 Unpin","📌 Fixar na Mesa":"📌 Pin to Desk","📌 Desafixar da Mesa":"📌 Unpin from Desk","📌 Fixar no topo":"📌 Pin to top","Desafixar":"Unpin","Favoritar":"Favorite","Desfavoritar":"Unfavorite","Mover":"Move","Mover para…":"Move to…","Mover para pasta":"Move to folder","☐ Tarefa":"☐ Task","Toque nas notas para selecionar":"Tap notes to select"});
 if(typeof ENR!=='undefined')ENR.push([/^(\d+) selecionadas?$/,'$1 selected'],[/^(\d+) notas fixadas na Mesa$/,(m,a)=>a+' notes pinned to Desk'],[/^(\d+) notas desafixadas da Mesa$/,(m,a)=>a+' notes unpinned from Desk'],[/^Nota fixada na Mesa$/,'Note pinned to Desk'],[/^Nota desafixada da Mesa$/,'Note unpinned from Desk']);
 if(en()&&typeof setLang==='function')setLang(); /* entradas novas valem já no arranque */

 /* ---------- migração segura dos temas antigos ---------- */
 const MAP={colchete:['roxo','dark'],amoledp:['roxo','dark'],proton:['roxo','light'],
  carbon:['roxo','dark'],contrast:['roxo','dark'],amoled:['roxo','dark'],
  colchetev:['papel','dark'],light:['papel','light'],snow:['papel','light'],
  lume:['papel','light'],dark:['papel','dark'],auto:['papel','system'],
  lumec:['papel','system'],vpn:['salvia','dark'],monokai:['salvia','dark'],
  calendar:['vidro','dark']};
 if(!THEMES.includes(UI.mtheme)){
  const m=MAP[UI.theme]||['papel','system'];
  UI.mtheme=m[0];if(!MODES.includes(UI.mmode))UI.mmode=m[1];
 }
 /* campos dos temas clássicos saem de vez; a família nova é a única */
 ['theme','glass','gp','bg','real','st'].forEach(k=>delete UI[k]);
 if(!MODES.includes(UI.mmode))UI.mmode='system';
 if(!GLASSES.includes(UI.mglass))UI.mglass='frost';
 /* opções do Ink: grão e dot-matrix ligados; ponto vermelho desligado.
    Manuscrita removida (24/12): recado e sublinhado em fonte normal. */
 ['inkGrain','inkDot'].forEach(k=>{if(UI[k]!=='0'&&UI[k]!=='1')UI[k]='1'});
 if(UI.inkRed!=='0'&&UI.inkRed!=='1')UI.inkRed='0';
 delete UI.inkHand;
 /* fonte escolhida: cinco livres embutidas; padrão Nothing nos títulos
    com corpo limpo no Ink, Inter nos outros temas. Migra o seletor antigo. */
 const FONTS=['nothing','inter','newsreader','mono','nunito'];
 if(!FONTS.includes(UI.mfont)){
  const old=(typeof ST!=='undefined'&&(ST.uiFont||ST.edFont))||'';
  UI.mfont={inter:'inter',serif:'newsreader',round:'nunito',mono:'mono'}[old]||(UI.mtheme==='ink'?'nothing':'inter');
 }
 if(UI.mfontAll!=='0'&&UI.mfontAll!=='1')UI.mfontAll='0';
 /* página inicial escolhível; padrão Mesa */
 const STARTS=['mesa','notas','biblioteca','last'];
 if(!STARTS.includes(UI.startPage))UI.startPage='mesa';

 function paintTheme(){
  R.dataset.mtheme=UI.mtheme;
  R.dataset.mmode=UI.mmode==='system'?(sysDark()?'dark':'light'):UI.mmode;
  R.dataset.st='vidro'; /* cantos arredondados do design novo */
  R.dataset.mglass=UI.mglass;
  R.dataset.inkgrain=UI.inkGrain;
  R.dataset.inkdot=UI.inkDot;R.dataset.inkred=UI.inkRed;
  R.dataset.mfont=UI.mfont;R.dataset.mfontall=UI.mfontAll;
  B.classList.toggle('stedf',UI.mfontAll==='1');
  /* Liquid sem refração suportada cai para Frost, nunca barra quebrada */
  try{R.dataset.mglassfb=CSS.supports('backdrop-filter','url(#mglass-lens)')?'0':'1'}catch(e){R.dataset.mglassfb='1'}
  R.style.removeProperty('--on-ac'); /* limpa inline legado do fc() */
  const tb=$q('#tbr');
  if(tb)['--sf','--ink','--ac','--acs','--glb'].forEach(k=>tb.style.removeProperty(k));
  localizeChrome();
 }
 function localizeChrome(){
  const labs={mesa:T('Mesa','Desk'),notas:T('Notas','Notes'),buscar:T('Buscar','Search'),
   biblioteca:T('Biblioteca','Library'),ajustes:T('Ajustes','Settings')};
  document.querySelectorAll('#tbr .navbtn').forEach(b=>{
   const sp=b.querySelector('.mnavlab'),lab=labs[b.dataset.nav];if(sp&&lab&&sp.textContent!==lab)sp.textContent=lab});
  const lt=$q('#mlib-t'),ls=$q('#mlib-sub'),lq=$q('#mlib-q');
  if(lt)lt.textContent=labs.biblioteca;
  if(ls)ls.textContent=T('Só pastas e tags','Folders and tags only');
  if(lq)lq.placeholder=T('Buscar pastas e tags','Search folders and tags');
  const sh=$q('#msrch h1'),ss=$q('#msrch .msub'),mqEl=$q('#mq');
  const bs=$q('#navbrand-sub');
  if(bs&&typeof S!=='undefined'&&S.notes)bs.textContent=S.notes.length+' '+
   T('notas, guardadas neste aparelho','notes, stored on this device');
  const cb=$q('#mcreate-btn');
  if(cb){cb.dataset.label=T('Criar','Create');
   cb.title=T('Clique: nova nota · Segurar ou botão direito: mais opções',
    'Click: new note · Hold or right-click: more options')}
  if(sh)sh.textContent=labs.buscar;
  if(ss)ss.textContent=T('Em títulos, texto, tags e pastas','In titles, text, tags and folders');
  if(mqEl)mqEl.placeholder=T('Buscar nas suas notas','Search your notes');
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
   stRow(T('Abrir o app em','Open the app on'),
    T('A página que aparece ao abrir a Marginália.','The page shown when Marginália opens.'),
    seg('startPage',UI.startPage,[['mesa',T('Mesa','Desk')],['notas',T('Notas','Notes')],
     ['biblioteca',T('Biblioteca','Library')],['last',T('Onde parei','Where I left off')]]))+
   stRow(T('Tema','Theme'),
    T('Cinco famílias, cada uma com versão clara e escura desenhada. Muda o app inteiro. Ink é preto OLED com tinta branca.',
      'Five families, each with a designed light and dark version. Changes the whole app. Ink is OLED black with white ink.'),
    seg('mtheme',UI.mtheme,[['papel',T('Papel','Paper')],['roxo',T('Roxo','Purple')],
     ['vidro',T('Vidro','Glass')],['salvia',T('Sálvia','Sage')],['ink','Ink']]))+
   (UI.mtheme==='ink'?
    stRow(T('Grão de papel','Paper grain'),T('Da parte escrita, discreto sobre o OLED.','From the written side, discreet over the OLED.'),
     seg('inkGrain',UI.inkGrain,[['1',T('Ligado','On')],['0',T('Desligado','Off')]]))+
    stRow(T('Títulos dot-matrix','Dot-matrix titles'),T('Títulos, datas e números estilo Nothing.','Nothing-style titles, dates and numbers.'),
     seg('inkDot',UI.inkDot,[['1',T('Ligado','On')],['0',T('Desligado','Off')]]))+
    stRow(T('Ponto vermelho','Red accent dot'),T('Desligado por padrão, você decide.','Off by default, your call.'),
     seg('inkRed',UI.inkRed,[['1',T('Ligado','On')],['0',T('Desligado','Off')]])):'')+
   stRow(T('Fonte','Font'),
    T('Cinco fontes livres embutidas, valendo para o app inteiro, Ajustes incluídos. Nothing nos títulos com corpo limpo é a recomendação.',
      'Five free embedded fonts, applying to the whole app, Settings included. Nothing for titles with a clean body is the recommendation.'),
    seg('mfont',UI.mfont,[['nothing','Nothing'],['inter','Inter'],['newsreader','Newsreader'],['mono','JetBrains Mono'],['nunito','Nunito']]))+
   stRow(T('Aplicar a fonte','Apply the font'),
    T('Só títulos mantém o texto limpo. Tudo força a fonte também no corpo e nas notas.',
      'Titles only keeps body text clean. Everything also forces the font on body text and notes.'),
    seg('mfontAll',UI.mfontAll,[['0',T('Só títulos','Titles only')],['1',T('Tudo','Everything')]]))+
   stRow(T('Modo','Mode'),
    T('Sistema segue o claro/escuro do aparelho.','System follows the device light/dark setting.'),
    seg('mmode',UI.mmode,[['system',T('Sistema','System')],['light',T('Claro','Light')],
     ['dark',T('Escuro','Dark')]]))+
   stRow(T('Vidro das barras','Bar glass'),
    T('Só nas barras flutuantes e folhas, para não custar fluidez. Frostglass é o padrão calmo; Liquid Glass é o transparente forte, tipo Apple/Honor.',
      'Only on floating bars and sheets, so it never costs fluidity. Frostglass is the calm default; Liquid Glass is the strong transparent one, like Apple/Honor.'),
    seg('mglass',UI.mglass,[['normal',T('Normal','Normal')],['liquid','Liquid Glass'],['frost','Frostglass']]));
  h=h.replace(/<h2>[\s\S]*?<\/h2>/,m=>m+rows);
  const dom=document.createElement('div');dom.innerHTML=h;
  /* rótulos restantes no idioma escolhido */
  const LBL={'Tamanho do texto':['Text size','Tamanho da fonte das notas.','Font size of your notes.'],
   'Largura da linha':['Line width','Largura máxima do texto na tela.','Maximum text width on screen.'],
   'Idioma':['Language','','']};
  dom.querySelectorAll('.str').forEach(r=>{
   const bEl=r.querySelector('.strt b'),sm=r.querySelector('.strt small');
   if(!bEl)return;const m=LBL[bEl.textContent.trim()];if(!m)return;
   if(en()){bEl.textContent=m[0];if(sm&&m[2])sm.textContent=m[2]}
   else if(sm&&m[1])sm.textContent=m[1];
  });
  return dom.innerHTML};

 /* ---------- Ajustes agrupados: cinco grupos, uma subsecção aberta ----------
    Todas as páginas existentes continuam, só mudam de casa. Claude AI
    saiu em 09-sync-and-mcp.js. Ids antigos (apar, sync, lemb...) são
    mapeados para o grupo certo com a subsecção aberta. */
 const STSUB={};STP.forEach(p=>STSUB[p[0]]={label:p[1],icon:p[2]});
 const STDESC={
  apar:['Tema, modo, fonte e vidro','Theme, mode, font and glass'],
  inter:['Coluna, contadores e cabeçalho','Column, counters and header'],
  editor:['Ortografia, relações e metadados','Spelling, relations and metadata'],
  barra:['Botões da barra de formatação','Formatting bar buttons'],
  cabec:['O que aparece no topo da nota','What shows at the top of the note'],
  atal:['Atalhos do teclado','Keyboard shortcuts'],
  voiceai:['Transcrição e IA de voz','Transcription and voice AI'],
  sync:['WebDAV, Wi-Fi, Google e GitHub','WebDAV, Wi-Fi, Google and GitHub'],
  backup:['Pasta de dados, importar e exportar','Data folder, import and export'],
  lemb:['Sinos das tarefas e lembretes','Task bells and reminders'],
  sobre:['Versão, dados e privacidade','Version, data and privacy'],
  atual:['Versões novas do app','New app versions'],
  avan:['Zoom, configurações e padrões','Zoom, settings file and defaults']};
 const STGROUPS=[
  ['appearance',['Aparência','Appearance'],['apar','inter']],
  ['noteseditor',['Notas e editor','Notes and editor'],
   ['editor','barra','cabec','atal','voiceai']],
  ['syncbackup',['Sincronização e backup','Sync and backup'],['sync','backup']],
  ['notifications',['Notificações','Notifications'],['lemb']],
  ['about',['Sobre','About'],['sobre','atual','avan']]];
 /* página desconhecida/futura não se perde: cai em Sobre */
 STP.forEach(p=>{if(!STGROUPS.some(g=>g[2].includes(p[0])))
  STGROUPS[4][2].push(p[0])});
 const stGroupOf=id=>STGROUPS.find(g=>g[0]===id||g[2].includes(id))||STGROUPS[0];
 let stOpenSub=null;
 const _stPageBase=stPage;
 stPage=function(p){
  const g=stGroupOf(p);
  if(g[2].includes(p))stOpenSub=p;
  /* renderizar um grupo (ex.: busca nos Ajustes, que renderiza todos)
     não pode apagar a subsecção aberta de outro grupo */
  const openSub=g[2].includes(stOpenSub)?stOpenSub:g[2][0];
  return '<h2>'+T(g[1][0],g[1][1])+'</h2>'+g[2].map(id=>{
   let h='';try{h=_stPageBase(id)}catch(e){console.error('settings',id,e)}
   h=String(h||'').replace(/<h2>[\s\S]*?<\/h2>/,'');
   const open=id===openSub;
   const label=(STSUB[id]&&STSUB[id].label)||id;
   return '<section class="stgrp'+(open?' open':'')+'" data-stgrp="'+id+'">'
    +'<button type="button" class="stgrp-h" data-stgrp-h="'+id+'" aria-expanded="'+open+'">'
    +'<span>'+esc(label)+(STDESC[id]?'<small>'+esc(T(STDESC[id][0],STDESC[id][1]))+'</small>':'')+'</span>'
    +'<span class="chev">⌄</span></button>'
    +'<div class="stgrp-b"'+(open?'':' hidden')+'>'+h+'</div></section>'}).join('')};
 STP.splice(0,STP.length,...STGROUPS.map(g=>{
  const e=[g[0],g[1][0],(STSUB[g[2][0]]||{}).icon||''];
  Object.defineProperty(e,'1',{get:()=>T(g[1][0],g[1][1])});return e}));
 window.__stGroupOf=id=>stGroupOf(id)[0];
 window.__stOpenSub=id=>{stOpenSub=id};
 /* pasta de dados monta dentro do grupo Sync and backup */
 if(typeof stMount==='function'){const _stMountG=stMount;
  stMount=function(){const r=_stMountG.apply(this,arguments);
   const box=$q('#stfp'),fb=$q('#fpb'),fm=$q('#fpm');
   if(box&&fb&&!box.contains(fb)){try{fpRender()}catch(e){}
    box.appendChild(fb);if(fm)box.appendChild(fm)}
   return r}}
 document.addEventListener('click',e=>{
  const h=e.target.closest&&e.target.closest('[data-stgrp-h]');if(!h)return;
  const sec=h.closest('.stgrp'),pg=h.closest('.stpg');if(!sec||!pg)return;
  const willOpen=!sec.classList.contains('open');
  pg.querySelectorAll('.stgrp').forEach(x=>{
   const on=x===sec&&willOpen;
   x.classList.toggle('open',on);
   const b=x.querySelector('.stgrp-b');if(b)b.hidden=!on;
   const hh=x.querySelector('[data-stgrp-h]');
   if(hh)hh.setAttribute('aria-expanded',String(on))});
  if(willOpen)stOpenSub=h.dataset.stgrpH;
 });
 /* busca nos Ajustes abre as secções com resultado */
 document.addEventListener('input',e=>{
  if(!e.target||e.target.id!=='stq'||!e.target.value.trim())return;
  setTimeout(()=>{
   document.querySelectorAll('#stm .stgrp').forEach(sec=>{
    const hit=sec.querySelector('.str:not([hidden]),h3:not([hidden])');
    const b=sec.querySelector('.stgrp-b');
    sec.hidden=!hit;
    if(b&&hit){b.hidden=false;sec.classList.add('open');
     b.querySelectorAll('[hidden]').forEach(x=>{
      if(!x.matches('.str'))x.hidden=false})}
   })},0)});
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-mset]');if(!b)return;
  UI[b.dataset.mset]=b.dataset.mval;
  if(b.dataset.mset==='mfont')UI.mfontTouched='1';
  if(b.dataset.mset==='mtheme'&&b.dataset.mval==='ink'&&UI.mfontTouched!=='1')UI.mfont='nothing';
  applyUI();
  if(b.dataset.mset==='mtheme'&&typeof stRefresh==='function')try{stRefresh()}catch(e){}
  document.querySelectorAll('[data-mset="'+b.dataset.mset+'"]').forEach(x=>{
   const on=x.dataset.mval===b.dataset.mval;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
  moveInd();
 });

 /* ---------- navegação inferior ---------- */
 const tb=$q('#tbr'),ind=$q('#nav-ind');
 const navBtns=()=>[...tb.querySelectorAll('.navbtn')];
 let curNav='mesa',navBeforeSettings='notas',lastList={t:'all'};
 function moveInd(){
  if(!tb||!ind)return;
  const b=tb.querySelector('.navbtn.on');
  /* Buscar antiga é tela sem destino na barra: nenhum segmento
     fica destacado nem o indicador pousa no primeiro destino. */
  ind.style.opacity=b?'1':'0';
  if(!b||!b.offsetWidth||!b.offsetHeight)return;
  /* Barra Apple: o indicador preenche o segmento em baixo-relevo.
     Largura e altura são medidas uma vez por troca; o movimento
     continua só com transform, porque animar left/width/top/height
     forçava layout a cada quadro e travava Normal/Frost. */
  if(innerWidth>760){
   const w=b.offsetWidth*.98,h=b.offsetHeight*.98;
   ind.style.left='';ind.style.top='0px';
   ind.style.width=w+'px';ind.style.height=h+'px';
   ind.style.transform='translate('+(b.offsetLeft+(b.offsetWidth-w)/2)
    +'px,'+(b.offsetTop+(b.offsetHeight-h)/2)+'px)';
  }else{
   const w=b.offsetWidth*.98,h=tb.clientHeight*.92;
   ind.style.left='';ind.style.top='0px';
   ind.style.width=w+'px';ind.style.height=h+'px';
   ind.style.transform='translate('+(b.offsetLeft+(b.offsetWidth-w)/2)
    +'px,' +((tb.clientHeight-h)/2)+'px)';
  }
 }
 function reflect(name){
  curNav=name;
  navBtns().forEach(b=>{const on=b.dataset.nav===name;
   b.classList.toggle('on',on);
   if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  localizeChrome();requestAnimationFrame(moveInd);
 }
 function closeSettings(){const m=$q('#stm');if(m)m.hidden=true;B.classList.remove('mset')}
 function clearScreens(){B.classList.remove('msrch','mlib','mhome')}
 /* "Onde parei": guarda tela/lista/nota; só depois do arranque aplicado,
    para o boot (que abre a 1.ª nota) não apagar o estado guardado */
 function saveLast(){
  if(!window.__startApplied)return;
  try{localStorage.setItem('ln:last',JSON.stringify(
   {nav:curNav,
    view:typeof view!=='undefined'?view:{t:'all'},
    curId:typeof curId!=='undefined'?curId:null}))}catch(e){}
 }
 window.__saveLast=saveLast;
 function activate(name){
  if(typeof renderNavTools==='function')renderNavTools();
  if(name!=='ajustes')B.classList.remove('mfoc','mfmt');
  if(name==='mesa'){clearScreens();closeSettings();
   /* Mesa é tela principal: por baixo fica a lista, não o editor do boot,
      senão data-v=n escondia a barra flutuante no arranque a frio */
   if(B.dataset.v==='n')go(lastList&&lastList.t!=='n'?lastList:{t:'all'});
   B.classList.add('mhome');reflect('mesa');
   if(typeof renderMesaHome==='function')renderMesaHome()}
  else if(name==='notas'){clearScreens();closeSettings();
   const sb=$q('#sb');if(sb)sb.classList.remove('open');
   reflect('notas');go({t:'all'})}
  else if(name==='buscar'){B.classList.remove('mlib','mhome');closeSettings();
   B.classList.add('msrch');reflect('buscar');renderSearch();
   setTimeout(()=>{const i=$q('#mq');if(i)i.focus()},80)}
  else if(name==='biblioteca'){B.classList.remove('msrch','mhome');closeSettings();
   const sbEl=$q('#sb');if(sbEl)sbEl.classList.remove('open');
   B.classList.add('mlib');reflect('biblioteca');renderLibrary()}
  else if(name==='ajustes'){
   if(curNav!=='ajustes')navBeforeSettings=curNav;
   clearScreens();B.classList.add('mset');reflect('ajustes');
   stOpen('apar');watchSettings()}
  saveLast();
 }
 window.__activateNav=activate;window.__moveNavInd=moveInd;
 /* clique (teclado/leitor de tela) e arrastar o indicador (toque) */
 let suppressClickUntil=0;
 tb.addEventListener('click',e=>{
  const b=e.target.closest('.navbtn');if(!b)return;
  e.preventDefault();e.stopPropagation();
  if(Date.now()<suppressClickUntil)return;
  activate(b.dataset.nav);
 },true);
 (function(){
  let pid=null,startX=0,startY=0,moved=false,pressed=null,geom=null,nearCur=null;
  const nearest=(x,y)=>{let best=null,bd=1e9;
   (geom||[]).forEach(g=>{
    const d=innerWidth>760?Math.abs(y-g.cy):Math.abs(x-g.cx);
    if(d<bd){bd=d;best=g}});return best};
  tb.addEventListener('pointerdown',e=>{
   const b=e.target.closest('.navbtn');if(!b||e.button>0)return;
   pid=e.pointerId;startX=e.clientX;startY=e.clientY;moved=false;pressed=b;nearCur=null;
   const tr=tb.getBoundingClientRect();
   geom=navBtns().map(x=>{const r=x.getBoundingClientRect();return{b:x,
    cx:r.left+r.width/2,cy:r.top+r.height/2,left:x.offsetLeft,top:x.offsetTop,
    w:x.offsetWidth,h:x.offsetHeight}});
   geom.tr={left:tr.left,top:tr.top};
   try{tb.setPointerCapture(pid)}catch(_){}});
  tb.addEventListener('pointermove',e=>{
   if(pid!==e.pointerId)return;
   /* No Liquid quem arrasta é a lente (20-nav-lens.js): o indicador
      anterior não mexe nem o destino ativo troca antes de soltar.
      Normal/Frost mantêm o arrastar anterior, com o indicador. */
   const liquidLens=document.documentElement.dataset.mglass==='liquid'
    &&B.classList.contains('navlens-on');
   if(Math.hypot(e.clientX-startX,e.clientY-startY)>(liquidLens?4:7))moved=true;
   if(!moved||liquidLens)return;
   tb.classList.add('dragging');
   const near=nearest(e.clientX,e.clientY);if(!near)return;
   if(near!==nearCur){nearCur=near;
    navBtns().forEach(b=>b.classList.toggle('on',b===near.b))}
   const first=geom[0],last=geom[geom.length-1];
   if(innerWidth>760){
    const w=near.w*.98,h=near.h*.98;
    ind.style.width=w+'px';ind.style.height=h+'px';
    const minTop=first.top+(first.h-h)/2;
    const maxTop=last.top+(last.h-h)/2;
    const top=Math.max(minTop,Math.min(maxTop,e.clientY-geom.tr.top-h/2));
    ind.style.transform='translate('+(near.left+(near.w-w)/2)+'px,'+top+'px)'}
   else{
    const w=near.w*.98,h=tb.clientHeight*.92;
    ind.style.width=w+'px';ind.style.height=h+'px';
    const minLeft=first.left+(first.w-w)/2;
    const maxLeft=last.left+(last.w-w)/2;
    const left=Math.max(minLeft,Math.min(maxLeft,e.clientX-geom.tr.left-w/2));
    ind.style.transform='translate('+left+'px,'
     +((tb.clientHeight-h)/2)+'px)'}
  });
  const end=e=>{
   if(pid!==e.pointerId)return;pid=null;tb.classList.remove('dragging');
   suppressClickUntil=Date.now()+350;
   const ng=moved?nearest(e.clientX,e.clientY):null;const target=ng?ng.b:pressed;
   moved=false;pressed=null;
   if(target)activate(target.dataset.nav);else reflect(curNav);
  };
  tb.addEventListener('pointerup',end);
  tb.addEventListener('pointercancel',e=>{
   if(pid!==e.pointerId)return;pid=null;moved=false;pressed=null;
   tb.classList.remove('dragging');reflect(curNav)});
 })();
 tb.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('resize',()=>{moveInd();
  requestAnimationFrame(moveInd);setTimeout(moveInd,160)});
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
  if(b.dataset.ml==='search'){e.preventDefault();e.stopPropagation();activate('buscar')}
 },true);
 /* voltar do editor e memória da última lista */
 const _go=go;
 const listScroll=new Map();
 const listKey=v=>v?v.t+'|'+(v.f||v.id||v.q||v.d||''):'';
 go=function(v){
  const lv=$q('#lv'),wasEditor=B.dataset.v==='n';
  /* guardar a rolagem antes de a lista sair do ecrã (display:none
     e re-render apagam-na); só se restaura ao voltar do editor */
  if(lv&&!wasEditor&&typeof view!=='undefined'&&view&&view.t!=='n')
   listScroll.set(listKey(view),lv.scrollTop);
  const r=_go.apply(this,arguments);
  if(v&&['all','f','s','q','d','tr'].includes(v.t))lastList=v;
  clearScreens();closeSettings();reflect('notas');
  if(lv&&wasEditor&&v&&v.t!=='n'&&listScroll.has(listKey(v))){
   const y=listScroll.get(listKey(v));
   requestAnimationFrame(()=>{lv.scrollTop=y})}
  saveLast();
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
    const back=navBeforeSettings==='ajustes'?'notas':navBeforeSettings;
    /* fechar Ajustes tem de restaurar a tela de onde se veio: só
       reflect() deixava Mesa/Buscar/Biblioteca destacadas sobre a lista */
    const scr={mesa:'mhome',buscar:'msrch',biblioteca:'mlib'}[back];
    if(scr){clearScreens();B.classList.add(scr);
     if(back==='mesa'&&typeof renderMesaHome==='function')renderMesaHome();
     else if(back==='buscar')renderSearch();
     else if(back==='biblioteca')renderLibrary()}
    reflect(back);
   }}).observe(m,{attributes:true,attributeFilter:['hidden']});
 }
 const _stOpen=stOpen;
 stOpen=function(p){
  if(!p&&typeof STPG!=='undefined')p=STPG;
  if(p&&window.__stGroupOf){window.__stOpenSub(p);p=window.__stGroupOf(p)}
  const r=_stOpen.call(this,p);
  if(curNav!=='ajustes')navBeforeSettings=curNav;
  clearScreens();B.classList.add('mset');reflect('ajustes');watchSettings();
  return r};

 /* ---------- criar: toque rápido e toque longo ---------- */
 const createBtn=$q('#mcreate-btn'),createSheet=$q('#mcreate');
 function folderNow(){return view&&view.t==='f'?view.f:undefined}
 function startCreate(kind){
  clearScreens();closeSettings();reflect('notas');
  if(kind==='pdf'){
   if(typeof pdfImport==='function'){pdfImport();return}
   newNote(folderNow());setTimeout(()=>{const a=$q('#at');if(a)a.click()},350);return}
  newNote(folderNow());
  if(kind==='audio')setTimeout(()=>{try{rec()}catch(e){}},380);
  else if(kind==='desenho')setTimeout(()=>{const a=$q('#ad');if(a)a.click()},380);
 }
 if(createBtn){
  let timer=null,longFired=false,downAt=0,heldMs=0;
  const cancel=()=>{clearTimeout(timer);timer=null;createBtn.classList.remove('pressing')};
  createBtn.addEventListener('pointerdown',e=>{
   if(e.button>0)return;longFired=false;downAt=Date.now();heldMs=0;
   createBtn.classList.add('pressing');
   timer=setTimeout(()=>{longFired=true;cancel();
    try{navigator.vibrate&&navigator.vibrate(18)}catch(_){}
    if(createSheet)createSheet.hidden=false;
   },500)});
  createBtn.addEventListener('pointerup',()=>{heldMs=Date.now()-downAt;cancel()});
  ['pointercancel','pointerleave'].forEach(k=>
   createBtn.addEventListener(k,cancel));
  createBtn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   /* clique de teclado não tem pointerdown: downAt velho não pode
      bloquear o Enter/Espaço no botão Criar */
   const held=heldMs;heldMs=0;
   if(longFired){longFired=false;return}
   if(held>=500)return;
   startCreate('nota');
  },true);
  createBtn.addEventListener('contextmenu',e=>{e.preventDefault();
   if(innerWidth>760&&createSheet)createSheet.hidden=false});
 }
 if(createSheet)createSheet.addEventListener('click',e=>{
  if(e.target===createSheet||e.target.closest('[data-mcx]')){createSheet.hidden=true;return}
  const b=e.target.closest('[data-create]');if(!b)return;
  createSheet.hidden=true;startCreate(b.dataset.create);
 });


 /* ---------- Leitura / Editar: dois estados claros ----------
    Sem Markdown, Texto rico nem dividido. Leitura sem teclado nem
    barra de formatação; Editar é o editor calmo de sempre. */
 const edSwitchHTML=()=>'<span class="edswitch" role="group" aria-label="'
  +T('Leitura ou edição','Reading or editing')+'">'
  +'<button type="button" data-edmode="read">'+T('Leitura','Reading')+'</button>'
  +'<button type="button" data-edmode="view">'+T('Editar','Edit')+'</button></span>';
 window.__edSwitchHTML=edSwitchHTML;
 function paintEdSwitch(){
  const read=B.dataset.m==='read';
  document.querySelectorAll('[data-edmode]').forEach(b=>{
   const on=(b.dataset.edmode==='read')===read;
   b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));
   b.textContent=b.dataset.edmode==='read'?T('Leitura','Reading'):T('Editar','Edit')});
 }
 window.__paintEdSwitch=paintEdSwitch;
 (function(){
  const mtbEl=$q('#mtb');
  if(mtbEl&&!mtbEl.querySelector('.edswitch')){
   const find=mtbEl.querySelector('[data-mt="find"]');
   if(find)find.insertAdjacentHTML('beforebegin',edSwitchHTML());
   else mtbEl.insertAdjacentHTML('beforeend',edSwitchHTML());
  }
  if(typeof window.setEditorMode==='function'){
   const _setMode=window.setEditorMode;
   window.setEditorMode=function(m){
    const read=m==='read';
    if(read){try{document.activeElement&&document.activeElement.blur()}catch(e){}
     B.classList.remove('mfoc','mfmt')}
    const r=_setMode.call(this,read?'read':'view');
    paintEdSwitch();return r};
  }
  document.addEventListener('click',e=>{
   const b=e.target.closest&&e.target.closest('[data-edmode]');if(!b)return;
   e.preventDefault();e.stopPropagation();
   if(window.setEditorMode)window.setEditorMode(b.dataset.edmode);
  },true);
  paintEdSwitch();
 })();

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
  /* passagem única: termos sobrepostos ("mar mark") não podem casar
     dentro das tags <mark> já inseridas e partir o HTML do cartão */
  if(terms.length){
   const rx=new RegExp('('+terms.slice().sort((a,b)=>b.length-a.length)
    .map(t=>esc(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');
   h=h.replace(rx,'<mark>$1</mark>')}
  return h}
 function resultCard(n,q){
  const tags=(typeof tagsOf==='function'?tagsOf(n):[]).slice(0,2);
  const meta=[n.folder?n.folder.split('/').pop():T('Sem pasta','No folder'),relDate(n),
   ...tags.map(t=>'#'+t)].join(' · ');
  return '<button class="mc" data-mid="'+esc(n.id)+'"><b>'+hl(n.title||T('Sem título','Untitled'),q)+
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
   h+='<div class="msec">'+T('Todas as notas','All notes')+'</div>';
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

 /* ---------- Biblioteca: tela própria, não a gaveta ---------- */
 const libBody=$q('#mlib-body'),libQ=$q('#mlib-q');
 const libRow=(attrs,icon,title,sub,count)=>
  '<button class="mlib-row" '+attrs+'><span class="mlib-ic">'+icon+'</span>'+
  '<span class="mlib-tx"><b class="u">'+esc(title)+'</b>'+(sub?'<small class="u">'+esc(sub)+'</small>':'')+
  '</span>'+(count!=null?'<span class="mlib-ct">'+count+'</span>':'')+
  '<span class="mlib-ch">›</span></button>';
 const IC={
  note:'<svg viewBox="0 0 24 24"><path d="M6 3.5h9L19 7v13.5H6Z"/><path d="M9 9h6M9 13h6"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9Z"/></svg>',
  folder:'<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
  tag:'<svg viewBox="0 0 24 24"><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-8 8-9-9Z"/><circle cx="8" cy="8" r="1.6"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  all:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  db:'<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v13c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-13"/><path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/></svg>',
  smart:'<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="m15.5 10 .8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8Z"/></svg>',
  bolt:'<svg viewBox="0 0 24 24"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z"/></svg>',
  cal:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  graph:'<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.6"/><circle cx="18" cy="8" r="2.6"/><circle cx="10" cy="18" r="2.6"/><path d="m8.3 7 7 .7M7.3 8.4l1.7 7M16 10.3l-4 5.4"/></svg>',
  cards:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 6V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-1"/></svg>',
  sync:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4"/></svg>'};
 function libCalendar(){
  try{
   const base=(typeof CALM!=='undefined'?CALM:new Date());
   const y=base.getFullYear(),m=base.getMonth(),cnt={};
   if(typeof noteDates==='function')S.notes.forEach(n=>noteDates(n).forEach(d=>cnt[d]=(cnt[d]||0)+1));
   const first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate();
   const td=new Date(),today=td.getFullYear()+'-'+String(td.getMonth()+1).padStart(2,'0')+'-'+String(td.getDate()).padStart(2,'0');
   let g=Array.from({length:7},(_,i)=>'<span class="mlib-cw">'+
     new Date(2023,0,1+i).toLocaleDateString(en()?'en-US':'pt-BR',{weekday:'narrow'})+'</span>').join('')+
     '<span></span>'.repeat(first);
   for(let d=1;d<=dim;d++){const k=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    g+='<button class="mlib-cd'+(k===today?' today':'')+(cnt[k]?' has':'')+'" data-lib-day="'+k+'">'+d+'</button>'}
   return '<div class="mlib-cal"><div class="mlib-chd"><button data-lib-cm="-1" aria-label="'+
    T('Mês anterior','Previous month')+'">‹</button><b>'+
    base.toLocaleDateString(en()?'en-US':'pt-BR',{month:'long',year:'numeric'})+
    '</b><button data-lib-cm="1" aria-label="'+T('Mês seguinte','Next month')+'">›</button></div>'+
    '<div class="mlib-cg">'+g+'</div></div>';
  }catch(e){return ''}
 }
 /* ações da pasta: folha inferior, reaproveitando renameFolder/deleteFolder/mvFolder */
 let actSheet=null,actFolder='';
 function folderSheet(f){
  actFolder=f;
  if(!actSheet){
   actSheet=document.createElement('div');
   actSheet.id='mlib-act';actSheet.className='mdl sht';actSheet.hidden=true;
   document.body.appendChild(actSheet);
   actSheet.addEventListener('click',e=>{
    if(e.target===actSheet||e.target.closest('[data-actx]')){actSheet.hidden=true;return}
    const c=e.target.closest('[data-actcolor]');
    if(c){const v=c.dataset.actcolor;
     if(typeof FCLR!=='undefined'){if(v)FCLR[actFolder]=v;else delete FCLR[actFolder];
      if(typeof fsv==='function')fsv();try{renderSB()}catch(_){}}
     actSheet.hidden=true;renderLibrary();return}
    const b=e.target.closest('[data-libact]');if(!b)return;
    const a=b.dataset.libact,folder=actFolder;actSheet.hidden=true;
    folderAction(a,folder);
   });
  }
  const cols=(typeof FCP!=='undefined'?FCP:[]);
  const cur=(typeof FCLR!=='undefined'&&FCLR[f])||'';
  actSheet.innerHTML='<div class="mdb" role="dialog" aria-label="'+T('Ações da pasta','Folder actions')+'">'+
   '<div class="shh"><button class="shx" data-actx aria-label="'+T('Fechar','Close')+'">×</button><b>'+
   '<span class="u">'+esc(f.split('/').pop())+'</span></b><span></span></div>'+
   '<p class="mlib-actpath">'+esc(f)+'</p><div class="mlib-acts">'+
   '<button data-libact="open">'+T('Abrir pasta','Open folder')+'</button>'+
   '<button data-libact="note">'+T('Nova nota aqui','New note here')+'</button>'+
   '<button data-libact="sub">'+T('Nova subpasta','New subfolder')+'</button>'+
   '<button data-libact="rename">'+T('Renomear','Rename')+'</button>'+
   '<button data-libact="up">'+T('Mover para cima','Move up')+'</button>'+
   '<button data-libact="dn">'+T('Mover para baixo','Move down')+'</button>'+
   '<button data-libact="in">'+T('Tornar subpasta da anterior','Nest under previous')+'</button>'+
   '<button data-libact="out">'+T('Tirar da pasta-mãe','Move out of parent')+'</button>'+
   '</div><div class="mlib-actcols"><span>'+T('Cor da pasta','Folder color')+'</span>'+
   cols.map(c=>'<button class="mlib-sw'+(cur===c?' on':'')+'" data-actcolor="'+c+
     '" style="background:'+c+'" aria-label="'+c+'"></button>').join('')+
   '<button class="mlib-sw none'+(!cur?' on':'')+'" data-actcolor="" aria-label="'+
   T('Sem cor','No color')+'">✕</button></div>'+
   '<div class="mlib-acts"><button class="dng" data-libact="del">'+
   T('Excluir pasta','Delete folder')+'</button></div></div>';
  actSheet.hidden=false;
 }
 async function folderAction(a,f){
  const leave=()=>{B.classList.remove('mlib');reflect('notas')};
  if(a==='open'){leave();go({t:'f',f});return}
  if(a==='note'){leave();newNote(f);return}
  if(a==='sub'){
   const v=((await askText(T('Nova subpasta em “','New subfolder in “')+f+'”',
     T('Nova pasta','New folder')))||'').trim().replace(/[\\/]+/g,'-');
   if(!v)return;let nm=f+'/'+v,k=2;
   const all=typeof FL==='function'?FL():S.folders;
   while(all.includes(nm))nm=f+'/'+v+' '+k++;
   S.folders.push(nm);
   if(typeof AT!=='undefined'&&AT)AT.invoke('create_folder',{path:nm}).catch(()=>{});
   {const set=libCollapsed();set.delete(f);libSaveCollapsed(set)}
   save();try{renderSB()}catch(_){}renderLibrary();
   toast(T('Subpasta criada','Subfolder created'));return}
  /* renameFolder/deleteFolder fazem go() por dentro, que fecha a
     Biblioteca: sem reativar, renomear/excluir/mover expulsava o
     utilizador para a lista de Notas */
  const stayLib=()=>{if(!B.classList.contains('mlib'))activate('biblioteca');
   else renderLibrary()};
  if(a==='rename'){
   const v=await askText(T('Renomear pasta','Rename folder'),f);
   if(v&&v.trim()&&v.trim()!==f){const nv=v.trim().replace(/^\/+|\/+$/g,'');
    await renameFolder(f,v);
    if(S.folders.includes(nv))libSaveCollapsed(new Set([...libCollapsed()].map(x=>
     x===f?nv:x.startsWith(f+'/')?nv+x.slice(f.length):x)));
    stayLib()}return}
  if(a==='del'){
   const n=S.notes.filter(x=>typeof inF==='function'?inF(x,f):x.folder===f).length;
   const ok=await askConfirm(T('Excluir a pasta “'+f+'” e mover '+n+' nota(s) para a lixeira?',
     'Delete folder “'+f+'” and move '+n+' note(s) to trash?'));
   if(ok){await deleteFolder(f);
    libSaveCollapsed(new Set([...libCollapsed()].filter(x=>x!==f&&!x.startsWith(f+'/'))));
    stayLib()}return}
  if(['up','dn','in','out'].includes(a)&&typeof mvFolder==='function'){
   await mvFolder(a,f);stayLib()}
 }

 /* ---------- Biblioteca: árvore de pastas hierárquica ----------
    O modelo existente já é caminho com "/" (Estudo/Mestrado). A árvore
    é montada a partir dele, incluindo ancestrais implícitos, e a ordem
    entre irmãs é FORD (ln:forder), a mesma que mover para cima/baixo
    altera via mvFolder/reorder. Recolhidas persistem em
    UI.mlibCollapsed. */
 const libCollapsed=()=>new Set(Array.isArray(UI.mlibCollapsed)?UI.mlibCollapsed:[]);
 function libSaveCollapsed(set){
  UI.mlibCollapsed=[...set];
  try{localStorage.setItem('ln:ui',JSON.stringify(UI))}catch(e){}
 }
 function folderTree(){
  const nodes=new Map();
  const node=(path,order)=>{
   if(!nodes.has(path))nodes.set(path,{path,name:path.split('/').pop(),children:[],order});
   const n=nodes.get(path);n.order=Math.min(n.order,order);return n;
  };
  (S.folders||[]).forEach((f,i)=>{
   const parts=String(f).split('/').filter(Boolean);
   let parent=null;
   parts.forEach((_,k)=>{
    const path=parts.slice(0,k+1).join('/');
    const n=node(path,i);
    if(parent&&!parent.children.includes(n))parent.children.push(n);
    parent=n;
   });
  });
  const roots=[...nodes.values()].filter(n=>!n.path.includes('/'));
  /* mesma regra de kids() (02): FORD manda, resto alfabético. Sem isto
     "Mover para cima/baixo" na Biblioteca não mudava nada visível */
  const ford=typeof FORD!=='undefined'&&Array.isArray(FORD)?FORD:[];
  const byOrd=(a,b)=>{const x=ford.indexOf(a.path),y=ford.indexOf(b.path);
   return (x<0?1e9:x)-(y<0?1e9:y)||a.name.localeCompare(b.name)};
  const sortKids=n=>{n.children.sort(byOrd);n.children.forEach(sortKids)};
  roots.sort(byOrd);
  roots.forEach(sortKids);
  return roots;
 }
 const descFolders=n=>n.children.reduce((s,c)=>s+1+descFolders(c),0);
 function folderRow(f,depth,opts){
  opts=opts||{};
  const col=(typeof FCLR!=='undefined'&&FCLR[f])||'';
  const count=S.notes.filter(n=>typeof inF==='function'?inF(n,f):n.folder===f).length;
  const sub=opts.sub||'';
  const tog=opts.search?'':(opts.hasKids
   ?'<button class="mlib-tog'+(opts.open?' open':'')+'" data-lib-toggle="'+esc(f)+
     '" aria-expanded="'+String(!!opts.open)+'" aria-label="'+
     (opts.open?T('Recolher ','Collapse '):T('Expandir ','Expand '))+esc(f.split('/').pop())+
     '"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>'
   :'<span class="mlib-tog leaf" aria-hidden="true"></span>');
  return '<div class="mlib-frow mlib-trow'+(depth?' child':'')+'" style="--d:'+
   Math.min(depth,4)+'">'+tog+
   '<button class="mlib-row mlib-main" data-lib-folder="'+esc(f)+'">'+
   '<span class="mlib-ic"'+(col?' style="background:'+col+'33"':'')+'>'+IC.folder+'</span>'+
   '<span class="mlib-tx"><b class="u">'+esc(f.split('/').pop())+'</b>'+
   (sub?'<small class="u">'+esc(sub)+'</small>':'')+'</span>'+
   '<span class="mlib-ct">'+count+'</span></button>'+
   '<button class="mlib-fact" data-lib-fact="'+esc(f)+'" aria-label="'+
   T('Ações da pasta ','Folder actions ')+esc(f)+'">···</button></div>';
 }
 function folderTreeHTML(){
  const collapsed=libCollapsed();
  const walk=(n,depth)=>{
   const open=!collapsed.has(n.path);
   const hidden=descFolders(n);
   let out=folderRow(n.path,depth,{hasKids:n.children.length>0,open,
    sub:(!open&&hidden)?hidden+' '+T(hidden===1?'subpasta recolhida':'subpastas recolhidas',
      hidden===1?'subfolder hidden':'subfolders hidden'):''});
   if(open)out+=n.children.map(c=>walk(c,depth+1)).join('');
   return out;
  };
  return folderTree().map(n=>walk(n,0)).join('');
 }

 /* ---------- Ferramentas recolhível + calendário ----------
    Saíram da Biblioteca. Desktop: coluna esquerda, abaixo de Criar.
    Mobile equivalente: fim da Mesa, sem voltar a encher a Biblioteca.
    Bancos de dados vivem dentro de Ferramentas. */
 function toolsHTML(){
  const favs=S.notes.filter(n=>typeof isFav==='function'&&isFav(n));
  const dbs=typeof dbList==='function'?dbList():[];
  const open=UI.mtoolsOpen!=='0';
  let h='<div class="navtools-card'+(open?' open':'')+'">'
   +'<button type="button" class="navtools-h" data-tools-toggle aria-expanded="'+open+'">'
   +'<span>'+T('Ferramentas','Tools')+'</span><span class="chev">⌄</span></button>'
   +'<div class="navtools-b"'+(open?'':' hidden')+'>';
  h+='<div class="navtools-sec">'+T('Coleções','Collections')+'</div>';
  h+=libRow('data-lib-all="1"',IC.all,T('Todas as notas','All notes'),'',S.notes.length);
  h+=libRow('data-lib-fav="1"',IC.star,T('Favoritas','Favorites'),'',favs.length);
  if(typeof sms==='function')sms().forEach(sm=>{
   h+=libRow('data-lib-smart="'+esc(sm[0])+'"',IC.smart,
    en()&&typeof EN!=='undefined'&&EN[sm[1]]?EN[sm[1]]:sm[1],
    T('Pasta inteligente','Smart folder'),S.notes.filter(sm[2]).length)});
  h+='<div class="navtools-sec">'+T('Bancos de dados','Databases')+'</div>';
  h+=dbs.map(d=>libRow('data-lib-db="'+esc(d.id)+'"',IC.db,d.title,
    T('Banco de dados','Database'),
    typeof dbRecs==='function'?dbRecs(d).length:null)).join('');
  h+='<button class="mlib-row mlib-add" data-lib-newdb><span class="mlib-ic">'+IC.db
   +'</span><span class="mlib-tx"><b>'+T('Novo banco de dados','New database')
   +'</b><small>'+T('Livros, projetos, tarefas…','Books, projects, tasks…')+'</small></span>'
   +'<span class="mlib-ch">+</span></button>';
  h+='<div class="navtools-sec">'+T('Ferramentas','Tools')+'</div>';
  h+=libRow('data-lib-today="1"',IC.cal,T('Nota de hoje','Today\'s note'),
    T('Nota rápida do dia','Quick daily note'),null);
  h+=libRow('data-lib-cap="1"',IC.bolt,T('Captura rápida','Quick capture'),
    T('Escrever e guardar já','Write and save right away'),null);
  h+=libRow('data-lib-kanban="1"',IC.all,T('Quadro Kanban','Kanban board'),
    T('Nova nota em quadro','New board note'),null);
  h+=libRow('data-lib-canvas="1"',IC.graph,T('Quadro livre (canvas)','Free canvas'),
    T('Desenhar e ligar ideias','Sketch and connect ideas'),null);
  h+=libRow('data-lib-graph="1"',IC.graph,T('Grafo de ligações','Link graph'),
    T('Mapa das suas notas','Map of your notes'),null);
  try{const cs=typeof allCards==='function'?allCards():[];
   if(cs.length)h+=libRow('data-lib-flash="1"',IC.cards,
    T('Revisar flashcards','Review flashcards'),'',
    typeof dueOf==='function'?cs.filter(dueOf).length:cs.length)}catch(e){}
  h+=libRow('data-lib-pastelink="1"',IC.bolt,T('Colar link da Inde','Paste link from Inde'),
    T('Se tocar no link do chat não abrir','If tapping the chat link does nothing'),null);
  const wd=$q('#wdst');
  h+='<div class="navtools-sec">'+T('Sistema','System')+'</div>';
  h+=libRow('data-lib-sync="1"',IC.sync,T('Sincronização','Sync'),
    wd?(en()&&typeof EN!=='undefined'&&EN[wd.textContent.replace(/^☁\s*/,'')]||wd.textContent.replace(/^☁\s*/,'')):T('Toque para sincronizar','Tap to sync'),null);
  h+=libRow('data-lib-trash="1"',IC.trash,T('Lixeira','Trash'),'',
    typeof TRASH!=='undefined'?TRASH.length:null);
  return h+'</div></div><div class="navcal">'+libCalendar()+'</div>';
 }
 let navToolsSig='';
 function renderNavTools(){
  let box=$q('#navtools');
  if(!box){
   box=document.createElement('div');box.id='navtools';
   const cb=$q('#mcreate-btn');
   if(cb&&cb.parentElement)cb.insertAdjacentElement('afterend',box);
   else if(tb)tb.appendChild(box);
  }
  const html=toolsHTML();
  if(navToolsSig!==html){navToolsSig=html;box.innerHTML=html}
 }
 window.__renderNavTools=renderNavTools;
 window.__toolsHTML=toolsHTML;

 function renderLibrary(){
  if(!libBody)return;
  const q=(libQ?libQ.value:'').trim().toLowerCase();
  const match=x=>!q||x.toLowerCase().includes(q);
  const tagCount=new Map();
  S.notes.forEach(n=>(typeof tagsOf==='function'?tagsOf(n):[])
   .forEach(t=>tagCount.set(t,(tagCount.get(t)||0)+1)));
  const tags=[...tagCount.entries()].sort((a,b)=>b[1]-a[1]);
  let h='';
  const folders=[...S.folders].sort((a,b)=>a.localeCompare(b)).filter(match);
  if(folders.length||!q){
   const anyCollapsed=libCollapsed().size>0;
   h+='<div class="msec mlib-fhead"><span>'+T('Pastas','Folders')+'</span>'+
    (!q&&S.folders.some(f=>f.includes('/'))
     ?'<button class="mlib-expandall" data-lib-expandall>'+
       (anyCollapsed?T('Expandir tudo','Expand all'):T('Recolher tudo','Collapse all'))+'</button>':'')+'</div>';
   /* sem busca: árvore hierárquica. Com busca: resultados planos com o
      caminho completo, para saber onde cada pasta encontrada vive. */
   h+=q?folders.map(f=>folderRow(f,0,{search:true,
        sub:f.includes('/')?f.split('/').join(' / '):''})).join('')
       :folderTreeHTML();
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
  if(q&&!folders.length&&!visTags.length)
   h+='<div class="mempty" style="text-align:center;padding:40px 20px;color:var(--mu)">'+
    T('Nenhuma pasta ou tag com esse nome.','No folder or tag with that name.')+'</div>';
  libBody.innerHTML=h;
  renderNavTools();
 }
 window.__renderLibrary=renderLibrary;window.__renderSearch=renderSearch;
 if(libQ)libQ.addEventListener('input',renderLibrary);
 document.addEventListener('click',e=>{
  if(!e.target.closest)return;
  if(e.target.closest('[data-tools-toggle]')){
   UI.mtoolsOpen=UI.mtoolsOpen==='0'?'1':'0';
   try{localStorage.setItem('ln:ui',JSON.stringify(UI))}catch(_){}
   navToolsSig='';renderNavTools();
   if(B.classList.contains('mhome')){mesaSig='';renderMesaHome()}
   return}
  if(!e.target.closest('[data-lib-note],[data-lib-toggle],[data-lib-expandall],'
   +'[data-lib-fact],[data-lib-folder],[data-lib-smart],[data-lib-db],'
   +'[data-lib-newdb],[data-lib-today],[data-lib-cap],[data-lib-kanban],'
   +'[data-lib-canvas],[data-lib-pastelink],[data-lib-graph],[data-lib-flash],'
   +'[data-lib-cm],[data-lib-day],[data-lib-sync],[data-lib-all],[data-lib-fav],'
   +'[data-lib-tag],[data-lib-trash],[data-lib-newfolder]'))return;
  const leave=()=>{B.classList.remove('mlib');reflect('notas')};
  const note=e.target.closest('[data-lib-note]');
  if(note){leave();openId(note.dataset.libNote);return}
  const tog=e.target.closest('[data-lib-toggle]');
  if(tog){const set=libCollapsed(),f=tog.dataset.libToggle;
   if(set.has(f))set.delete(f);else set.add(f);
   libSaveCollapsed(set);renderLibrary();return}
  if(e.target.closest('[data-lib-expandall]')){
   if(libCollapsed().size)libSaveCollapsed(new Set());
   else{const set=new Set();
    const walk=n=>{if(n.children.length)set.add(n.path);n.children.forEach(walk)};
    folderTree().forEach(walk);libSaveCollapsed(set)}
   renderLibrary();return}
  const fact=e.target.closest('[data-lib-fact]');
  if(fact){folderSheet(fact.dataset.libFact);return}
  const folder=e.target.closest('[data-lib-folder]');
  if(folder){const lp=+folder.dataset.lp||0;delete folder.dataset.lp;
   if(lp&&Date.now()-lp<700)return;
   leave();go({t:'f',f:folder.dataset.libFolder});return}
  const smart=e.target.closest('[data-lib-smart]');
  if(smart){leave();go({t:'s',id:smart.dataset.libSmart});return}
  const db=e.target.closest('[data-lib-db]');
  if(db){leave();openId(db.dataset.libDb);return}
  if(e.target.closest('[data-lib-newdb]')){
   if(typeof dbTplPick==='function')dbTplPick();return}
  if(e.target.closest('[data-lib-today]')){leave();
   if(typeof quickNote==='function')quickNote();return}
  if(e.target.closest('[data-lib-cap]')){
   if(typeof capOpen==='function')capOpen();return}
  if(e.target.closest('[data-lib-kanban]')){leave();
   if(typeof kbNew==='function')kbNew();else newNote();return}
  if(e.target.closest('[data-lib-canvas]')){leave();
   if(typeof cnvNew==='function')cnvNew();else newNote();return}
  if(e.target.closest('[data-lib-pastelink]')){
   if(typeof window.__marginaliaPasteLink==='function')window.__marginaliaPasteLink();return}
  if(e.target.closest('[data-lib-graph]')){leave();go({t:'g'});return}
  if(e.target.closest('[data-lib-flash]')){
   if(typeof fcStart==='function')fcStart('all');return}
  const cm=e.target.closest('[data-lib-cm]');
  if(cm){if(typeof CALM!=='undefined'){CALM.setMonth(CALM.getMonth()+ +cm.dataset.libCm);
   try{renderCal()}catch(_){}}navToolsSig='';renderNavTools();if(B.classList.contains('mhome')){mesaSig='';renderMesaHome()}return}
  const day=e.target.closest('[data-lib-day]');
  if(day){leave();go({t:'d',d:day.dataset.libDay});return}
  if(e.target.closest('[data-lib-sync]')){
   const wd=$q('#wdst');if(wd)wd.click();
   setTimeout(()=>{navToolsSig='';renderNavTools()},600);return}
  if(e.target.closest('[data-lib-all]')){leave();go({t:'all'});return}
  if(e.target.closest('[data-lib-fav]')){B.classList.remove('mlib');activate('buscar');mqFilter='fav';renderSearch();return}
  const tag=e.target.closest('[data-lib-tag]');
  if(tag){leave();go({t:'q',q:'#'+tag.dataset.libTag});return}
  if(e.target.closest('[data-lib-trash]')){leave();go({t:'tr'});return}
  if(e.target.closest('[data-lib-newfolder]')){
   const inp=$q('#mlib-nf');
   /* "A//B", "/A/" e "A / B" viram o mesmo caminho canónico da árvore */
   const f=inp?inp.value.split('/').map(s=>s.trim()).filter(Boolean).join('/'):'';
   if(!f)return;
   f.split('/').reduce((pp,sg)=>{const x=pp?pp+'/'+sg:sg;
    if(!S.folders.includes(x))S.folders.push(x);return x},'');
   if(typeof TA!=='undefined'&&TA)inv('create_folder',{path:f}).catch(()=>{});
   save();try{renderSB()}catch(_){}renderLibrary();
   toast(T('Pasta criada','Folder created'))}
 });
 if(libBody){let lpT=null,lpAt=null;
  libBody.addEventListener('pointerdown',e=>{
   const r=e.target.closest('[data-lib-folder]');if(!r)return;
   lpAt={x:e.clientX,y:e.clientY};
   /* carimbo, não flag eterna: se o clique de largar cair na folha
      aberta, o próximo toque genuíno na pasta não pode ser comido */
   lpT=setTimeout(()=>{r.dataset.lp=String(Date.now());
    try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}
    folderSheet(r.dataset.libFolder)},550)});
  libBody.addEventListener('pointermove',e=>{
   if(lpAt&&Math.hypot(e.clientX-lpAt.x,e.clientY-lpAt.y)>10)clearTimeout(lpT)},{passive:true});
  ['pointerup','pointercancel'].forEach(k=>
   libBody.addEventListener(k,()=>{clearTimeout(lpT);lpAt=null},{passive:true}));
  libBody.addEventListener('contextmenu',e=>{
   if(e.target.closest('[data-lib-folder]'))e.preventDefault()});
 }
 if(libBody)libBody.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='mlib-nf'){
   const b=libBody.querySelector('[data-lib-newfolder]');if(b)b.click()}});

 /* título do editor: textarea que cresce e quebra, nunca corta.
    Título extremo rola dentro do próprio campo (max-height no CSS),
    sem perder cursor nem seleção ao recalcular a altura. */
 const tiEl=$q('#ti');
 function fitTitle(){if(!tiEl||!tiEl.offsetParent)return;
  const st=tiEl.scrollTop,a=tiEl.selectionStart,b=tiEl.selectionEnd;
  tiEl.style.removeProperty('min-height');
  tiEl.style.setProperty('height','auto','important');
  tiEl.style.setProperty('height',tiEl.scrollHeight+'px','important');
  tiEl.scrollTop=st;
  if(document.activeElement===tiEl&&a!=null){
   try{tiEl.setSelectionRange(a,b)}catch(_){}}}
 window.__fitTitle=fitTitle;
 if(tiEl){tiEl.addEventListener('input',fitTitle);
  tiEl.addEventListener('focus',()=>requestAnimationFrame(fitTitle));
  tiEl.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()});
  const _show=typeof show==='function'?show:null;
  if(_show)show=function(){const r=_show.apply(this,arguments);
   requestAnimationFrame(fitTitle);return r};
  addEventListener('resize',fitTitle);
  if(window.visualViewport)visualViewport.addEventListener('resize',fitTitle);
  new MutationObserver(()=>requestAnimationFrame(fitTitle)).observe(
   document.documentElement,{attributes:true,
    attributeFilter:['data-mtheme','data-mmode','data-mfont','data-mfontall','data-inkdot']});
  setTimeout(fitTitle,300);
  /* abrir a nota a partir da lista: o #bar estava escondido e a largura
     do título era 0, por isso recalcula depois de a vista assentar */
  const _open=typeof openId==='function'?openId:null;
  if(_open)openId=function(){const r=_open.apply(this,arguments);
   requestAnimationFrame(fitTitle);setTimeout(fitTitle,120);setTimeout(fitTitle,400);return r}}


 /* ---------- Mesa no topo de Notas (variante B aprovada) ----------
    Barra aprovada não muda. Só na lista Todas as notas: agenda de
    hoje/amanhã e próximas tarefas SÓ com data, agrupadas por nota.
    Sem agenda nem tarefa datada, a secção some por completo. */
 let mesaAll=false;
 /* data válida por componentes locais: toISOString é UTC e rejeitava
    datas boas em fusos a leste de UTC+12 (meio-dia local = véspera UTC) */
 const validIso=iso=>{const p=String(iso).split('-').map(Number);
  if(p.length!==3||p.some(isNaN))return false;
  const d=new Date(p[0],p[1]-1,p[2]);
  return d.getFullYear()===p[0]&&d.getMonth()===p[1]-1&&d.getDate()===p[2]};
 const okTime=t=>!!t&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t.padStart(5,'0'));
 const datedTasksOf=n=>{const out=[];if(n.trash)return out;let fence=false;
  String(n.body||'').split('\n').forEach((l,i)=>{
   if(/^\s*```/.test(l)){fence=!fence;return}if(fence)return;
   const m=l.match(/^\s*[-*]\s\[ \]\s*(.+)$/);if(!m)return;
   const dm=m[1].match(/(?:@|📅\s?)(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?/);
   if(!dm||!validIso(dm[1]))return;
   const txt=(typeof plain==='function'?plain(m[1]):m[1])
    .replace(/(?:@|📅\s?)\d{4}-\d{2}-\d{2}(?:[ T]\d{1,2}:\d{2})?/,'').replace(/🔔\s*$/,'')
    .replace(/\s+/g,' ').trim();
   out.push({n,i,txt,date:dm[1],time:okTime(dm[2])?dm[2].padStart(5,'0'):''})});return out};
 const eventsOf=()=>{const out=[];
  S.notes.forEach(n=>{if(n.trash)return;let fence=false;
   String(n.body||'').split('\n').forEach((l,i)=>{
   if(/^\s*```/.test(l)){fence=!fence;return}if(fence)return;
   const m=l.match(/^\s*-\s+📅\s(\d{4}-\d{2}-\d{2})(?:\s(\d{1,2}:\d{2})(?:–(\d{1,2}:\d{2}))?)?\s+(.+)$/);
   if(m&&validIso(m[1]))out.push({n,i,date:m[1],
    time:okTime(m[2])?m[2].padStart(5,'0'):'',end:okTime(m[3])?m[3].padStart(5,'0'):'',
    txt:(typeof plain==='function'?plain(m[4]):m[4]).replace(/🔔\s*$/,'').trim()})})});
  return out};
 let deskSearchQuery='',deskSearchTimer=null;
 function deskSearchHTML(){
  const q=deskSearchQuery.trim();
  if(!q)return '';
  let ns=[];
  try{ns=runQ(q).filter(n=>!n.trash)}catch(e){ns=[]}
  const head='<div class="mhome-search-count" role="status">'
   +ns.length+(en()?(ns.length===1?' result':' results')
    :(ns.length===1?' resultado':' resultados'))+'</div>';
  if(!ns.length)return head+'<div class="mhome-search-empty">'
   +T('Nada por aqui com esse termo. Tente título, pasta, #tag ou uma palavra do texto.',
      'Nothing here for that term. Try a title, folder, #tag or a word from the text.')
   +'</div>';
  return head+ns.slice(0,12).map(n=>{
   const tags=(typeof tagsOf==='function'?tagsOf(n):[]).slice(0,3);
   const meta=[n.folder||T('Sem pasta','No folder'),
    ...tags.map(t=>'#'+t)].join(' · ');
   return '<button type="button" class="mhome-search-result" data-mmesa-open="'
    +esc(n.id)+'"><b>'+hl(n.title||T('Sem título','Untitled'),q)+'</b>'
    +'<span>'+hl(snip(n,q),q)+'</span><small>'+esc(meta)+'</small></button>';
  }).join('');
 }
 function paintDeskSearch(){
  const box=$q('#mhome-search-results');
  if(box)box.innerHTML=deskSearchHTML();
 }
 function mesaHTML(){
  /* hoje/amanhã locais (iso() de 02): toISOString é UTC e depois da
     meia-noite local no verão a Mesa ainda mostrava o dia anterior */
  const today=iso(new Date()),tmr=new Date();tmr.setDate(tmr.getDate()+1);
  const tomorrow=iso(tmr);
  const byWhen=(a,b)=>{const ka=a.date+' '+((a.time||'99:99').padStart(5,'0')),
   kb=b.date+' '+((b.time||'99:99').padStart(5,'0'));return ka<kb?-1:ka>kb?1:0};
  const fmt=iso=>new Date(iso+'T12:00:00')
   .toLocaleDateString(en()?'en-US':'pt-BR',{day:'numeric',month:'short'}).replace('.','');
  const rel=t=>t.date<today?T('atrasada','overdue')
   :t.date===today?T('hoje','today'):t.date===tomorrow?T('amanhã','tomorrow'):'';
  const due=t=>{const r=rel(t);
   return '<span class="mmesa-due'+(t.date<today?' over':t.date===today?' today':'')+'">'
    +(r?r+' · ':'')+fmt(t.date)+(t.time?' · '+t.time:'')+'</span>'};
  /* uma linha por tarefa: linhas idênticas (link tocado duas vezes,
     nota duplicada na sincronização) colapsam numa só na Mesa */
  const seenTask=new Set();
  const allTasks=S.notes.flatMap(datedTasksOf).sort(byWhen).filter(t=>{
   const k=(t.n.title||'')+'|'+t.txt+'|'+t.date+'|'+t.time;
   if(seenTask.has(k))return false;seenTask.add(k);return true});
  /* agenda: eventos e tarefas de hoje/amanhã; as tarefas da agenda não
     se repetem nos grupos abaixo */
  const seenEv=new Set();
  const agenda=[
   ...eventsOf().filter(e=>e.date===today||e.date===tomorrow)
    .filter(e=>{const k=(e.n.title||'')+'|'+e.txt+'|'+e.date+'|'+e.time;
     if(seenEv.has(k))return false;seenEv.add(k);return true})
    .map(e=>({date:e.date,time:e.time,end:e.end,txt:e.txt,n:e.n,kind:'ev',i:e.i})),
   ...allTasks.filter(t=>t.date===today||t.date===tomorrow)
    .map(t=>({date:t.date,time:t.time,txt:t.txt,n:t.n,kind:'task',i:t.i}))
  ].sort(byWhen);
  const rest=allTasks.filter(t=>t.date!==today&&t.date!==tomorrow);
  const hr=new Date().getHours();
  const greet=hr<12?T('Bom dia','Good morning'):hr<19?T('Boa tarde','Good afternoon'):T('Boa noite','Good evening');
  const dateStr=new Date().toLocaleDateString(en()?'en-US':'pt-BR',{weekday:'long',day:'numeric',month:'long'});
  const pinned=(typeof pinSort==='function'?pinSort(S.notes.filter(n=>!n.trash&&typeof isPin==='function'&&isPin(n))):[]);
  const pinnedIds=new Set(pinned.map(n=>n.id));
  const recents=[...S.notes].filter(n=>!n.trash&&!pinnedIds.has(n.id)).sort((a,b)=>(Date.parse(b.updated)||0)-(Date.parse(a.updated)||0)).slice(0,4);
  const groups=[];const byNote=new Map();
  rest.forEach(t=>{if(!byNote.has(t.n.id)){const g={n:t.n,tasks:[]};
    byNote.set(t.n.id,g);groups.push(g)}byNote.get(t.n.id).tasks.push(t)});
  let budget=mesaAll?Infinity:5;
  const shown=groups.map(g=>{const take=Math.max(0,Math.min(budget,g.tasks.length));
   budget-=take;return{n:g.n,tasks:g.tasks.slice(0,take)}}).filter(g=>g.tasks.length);
  const shownCount=shown.reduce((a,g)=>a+g.tasks.length,0);
  const agendaShown=mesaAll?agenda:agenda.slice(0,4);
  const hidden=(agenda.length-agendaShown.length)+(rest.length-shownCount);
  let h='<div class="mhome-in"><div class="deskbrand"><svg class="brandmark" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="27" fill="#050505"/><path d="M28 12v76" stroke="#e8b34b" stroke-width="7" stroke-linecap="round"/><path d="M72 27c-5-8-15-12-24-9-10 3-15 12-12 21 3 10 13 12 24 14 12 2 20 6 20 16 0 11-10 19-23 19-10 0-19-5-24-13" fill="none" stroke="#e8b34b" stroke-width="9" stroke-linecap="round"/></svg><span>marginália</span></div><p class="mhome-date">'+esc(dateStr)+'</p>'
   +'<h1 class="mhome-h">'+greet+'</h1>'
   +(UI.mtheme==='ink'?'<p class="ink-hand">§ '+T('a margem é sua','the margin is yours')+'</p>':'')
   +'<label class="mhome-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
   +'<input id="mhome-search" type="search" value="'+esc(deskSearchQuery)+'" placeholder="'
   +T('Buscar notas, pastas e tags','Search notes, folders and tags')
   +'" aria-label="'+T('Buscar','Search')+'" autocomplete="off">'
   +(deskSearchQuery?'<button type="button" data-mhome-search-clear aria-label="'
     +T('Limpar busca','Clear search')+'">×</button>':'')
   +'</label><div id="mhome-search-results" class="mhome-search-results">'
   +deskSearchHTML()+'</div>'
   +'<div class="mhome-quick"><input id="mhome-q" type="text" placeholder="'
   +T('Captura rápida…','Quick capture…')+'" aria-label="'+T('Captura rápida','Quick capture')+'">'
   +'<button data-mhome-add aria-label="'+T('Guardar captura','Save capture')+'">+</button></div>'
   +(pinned.length?'<h3 class="mmesa-sub mpin-h">📌 '+T('Fixadas','Pinned')
     +' <small>'+pinned.length+' '+(pinned.length===1?T('nota','note'):T('notas','notes'))+'</small></h3>'
     +'<div class="mpin-grid" id="mpin-grid">'+pinned.map(n=>
       '<div class="mpin-card" data-mpin-id="'+esc(n.id)+'">'
       +'<button class="mpin-drag" data-mpin-drag="'+esc(n.id)+'" aria-label="'
       +T('Arrastar para ordenar','Drag to reorder')+'" title="'+T('Arrastar para ordenar','Drag to reorder')+'">⠿</button>'
       +'<button class="mpin-open" data-mmesa-open="'+esc(n.id)+'"><b>'
       +esc(n.title||T('Sem título','Untitled'))+'</b><small>'+esc(n.folder||T('Sem pasta','No folder'))
       +'</small></button>'
       +'<button class="mpin-btn" data-mpin-toggle="'+esc(n.id)+'" aria-label="'
       +T('Desafixar da Mesa','Unpin from Desk')+'" title="'+T('Desafixar da Mesa','Unpin from Desk')+'">📌</button>'
       +'</div>').join('')+'</div>':'')
   +(recents.length?'<h3 class="mmesa-sub">'+T('Recentes','Recent')+'</h3>'
     +'<div class="mmesa-card">'+recents.map(n=>'<button class="mhome-rec" data-mmesa-open="'+esc(n.id)+'"><b>'
       +esc(n.title||T('Sem título','Untitled'))+'</b><small>'+esc(n.folder||T('Sem pasta','No folder'))
       +'</small></button>').join('')+'</div>':'')
   +'<h3 class="mmesa-sub">'+T('Agenda e tarefas','Schedule and tasks')
   +' <button class="mhome-newtask" data-newtask="1">'+T('+ Nova tarefa','+ New task')+'</button></h3>';
  if(agendaShown.length){
   h+='<div class="mmesa-card">'+agendaShown.map(e=>
    '<div class="mmesa-ev"><span class="mmesa-when">'
    +(e.date===today?T('Hoje','Today'):T('Amanhã','Tomorrow'))
    +(e.time?'<small>'+e.time+(e.end?'–'+e.end:'')+'</small>':'')+'</span>'
    +(e.kind==='task'
      ?'<button class="mmesa-box" data-mmesa-task="'+esc(e.n.id)+'" data-mmesa-line="'+e.i
       +'" aria-label="'+T('Marcar concluída','Mark done')+'"></button>'
      :'')
    +'<button class="mmesa-evtx" data-mmesa-open="'+e.n.id+'"><b>'+esc(e.txt)
    +'</b><small>'+esc(e.n.title||T('Sem título','Untitled'))+'</small></button>'
    +'<button class="mbell" data-tbell="'+e.n.id+'|'+e.i+'|'+e.date+'|'+(e.time||'')
    +'" aria-label="'+T('Aviso desta tarefa','Task notification')+'">🔕</button></div>'
   ).join('')+'</div>';
  }
  if(shown.length){
   h+='<h3 class="mmesa-sub">'+T('Próximas tarefas','Upcoming tasks')+'</h3>'
    +shown.map(g=>'<div class="mmesa-card mmesa-group">'
     +'<button class="mmesa-gt" data-mmesa-open="'+g.n.id+'"><b>'
     +esc(g.n.title||T('Sem título','Untitled'))+'</b><small>'
     +esc(g.n.folder||T('Sem pasta','No folder'))+'</small></button>'
     +g.tasks.map(t=>'<div class="mmesa-task">'
      +'<button class="mmesa-box" data-mmesa-task="'+esc(t.n.id)+'" data-mmesa-line="'+t.i
      +'" aria-label="'+T('Marcar concluída','Mark done')+'"></button>'
      +'<span>'+esc(t.txt)+'</span>'+due(t)
      +'<button class="mbell" data-tbell="'+t.n.id+'|'+t.i+'|'+t.date+'|'+(t.time||'')+'" aria-label="'+T('Aviso desta tarefa','Task notification')+'">🔕</button></div>').join('')
     +'</div>').join('');
  }
  if(hidden>0||(mesaAll&&(agenda.length>4||rest.length>5)))
   h+='<button class="mmesa-more" data-mmesa-more="1">'
    +(mesaAll?T('Ver menos','Show less')
      :T('Ver mais ','See ')+hidden+T(' na mesa',' more on your desk'))+'</button>';
  if(!agendaShown.length&&!shown.length)h+='<div class="mmesa-card mhome-empty">'+T('Nada datado por aqui. Sem pressa.','Nothing dated here. No rush.')+'</div>';
  h+='<div class="mhome-tools">'+toolsHTML()+'</div>';
  return h+'</div>';
 }
 let mesaSig='';
 function renderMesaHome(force){
  const home=$q('#mhome');if(!home)return;
  const html=mesaHTML();
  if(!force&&mesaSig===html&&home.innerHTML)return;
  /* re-render por sincronização/ferramentas não pode apagar a captura
     rápida a meio nem roubar o foco de quem está a escrever */
  const activeId=document.activeElement&&document.activeElement.id;
  const q0=activeId==='mhome-q'||activeId==='mhome-search'
   ?document.activeElement:null;
  const keep=q0?q0.value:null;
  const sel=keep!=null?[q0.selectionStart,q0.selectionEnd]:null;
  mesaSig=html;home.innerHTML=html;
  if(keep!=null){const q1=$q('#'+activeId);
   if(q1){q1.value=keep;q1.focus();
    try{q1.setSelectionRange(sel[0],sel[1])}catch(_){}}}
  if(window.taskBellPaint)window.taskBellPaint();
 }
 window.renderMesaHome=renderMesaHome;
 const lvEl=$q('#lv');
 if(lvEl){
  let mesaQueued=false;
  new MutationObserver(()=>{
   if(mesaQueued)return;mesaQueued=true;
   requestAnimationFrame(()=>{mesaQueued=false;if(B.classList.contains('mhome'))renderMesaHome()});
  }).observe(lvEl,{childList:true,subtree:true});
  /* arranque tratado no fim do ficheiro (página inicial escolhida) */
  document.addEventListener('click',e=>{
   if(!(e.target.closest&&e.target.closest('#mhome')))return;
   const more=e.target.closest&&e.target.closest('[data-mmesa-more]');
   if(more){e.preventDefault();e.stopPropagation();
    mesaAll=!mesaAll;mesaSig='';renderMesaHome();return}
   const box=e.target.closest&&e.target.closest('[data-mmesa-task]');
   if(box){e.preventDefault();e.stopPropagation();
    const n=S.notes.find(x=>x.id===box.dataset.mmesaTask);if(!n)return;
    const L=String(n.body||'').split('\n'),i=+box.dataset.mmesaLine;
    if(L[i]&&/\[ \]/.test(L[i])){L[i]=L[i].replace('[ ]','[x]');
     n.body=L.join('\n');n.updated=now();
     if(typeof persistNew==='function')persistNew(n);save();
     if(typeof toast==='function')toast(T('Tarefa concluída','Task done'));
     mesaSig='';renderMesaHome()}
    return}
   const pinT=e.target.closest&&e.target.closest('[data-mpin-toggle]');
   if(pinT){e.preventDefault();e.stopPropagation();
    const n=S.notes.find(x=>x.id===pinT.dataset.mpinToggle);
    if(n&&typeof pinSet==='function')pinSet([n],false);return}
   const open=e.target.closest&&e.target.closest('[data-mmesa-open]');
   if(open){if(window.__mpinEatClick&&Date.now()-window.__mpinEatClick<700)return;
    e.preventDefault();e.stopPropagation();openId(open.dataset.mmesaOpen)}
  },true);
 }

 /* ---------- pin na Mesa: arrastar para ordenar + toque longo ----------
    Arrastar pelo punho (mouse e toque) reordena ao vivo e grava a
    ordem em props.pinord ao largar. Toque longo numa nota da Mesa
    abre o mesmo menu da nota (fixar/desfixar); no desktop é o botão
    direito, tratado pelo menu de contexto partilhado. */
 (function(){
  let drag=null,lpTimer=null,lpFired=false,lpStart=null;
  document.addEventListener('pointerdown',e=>{
   const home=e.target.closest&&e.target.closest('#mhome');if(!home)return;
   const handle=e.target.closest&&e.target.closest('[data-mpin-drag]');
   if(handle){
    const card=handle.closest('[data-mpin-id]');if(!card)return;
    e.preventDefault();e.stopPropagation();
    drag={card,grid:card.parentElement,id:e.pointerId,moved:false};
    card.classList.add('mpin-dragging');
    try{handle.setPointerCapture(e.pointerId)}catch(_){}
    return;
   }
   if(e.pointerType!=='touch')return;
   const open=e.target.closest&&e.target.closest('[data-mmesa-open]');
   if(!open||e.target.closest('[data-mpin-toggle]'))return;
   lpFired=false;lpStart={x:e.clientX,y:e.clientY};
   clearTimeout(lpTimer);
   lpTimer=setTimeout(()=>{
    lpFired=true;window.__mpinEatClick=Date.now();
    try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}
    if(typeof nmOpen==='function')nmOpen(open.dataset.mmesaOpen,e.clientX,e.clientY);
   },520);
  },true);
  document.addEventListener('pointermove',e=>{
   if(lpTimer&&lpStart&&Math.hypot(e.clientX-lpStart.x,e.clientY-lpStart.y)>10){
    clearTimeout(lpTimer);lpTimer=null}
   if(!drag||e.pointerId!==drag.id)return;
   e.preventDefault();drag.moved=true;
   const cards=[...drag.grid.querySelectorAll('[data-mpin-id]')];
   for(const c of cards){
    if(c===drag.card)continue;
    const r=c.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
     const after=(e.clientY-r.top)>(r.height/2)||
      ((e.clientY-r.top)>r.height*0.25&&(e.clientX-r.left)>(r.width/2));
     drag.grid.insertBefore(drag.card,after?c.nextSibling:c);
     break;
    }
   }
  },true);
  const endDrag=e=>{
   if(lpTimer){clearTimeout(lpTimer);lpTimer=null}
   if(!drag||(e.pointerId!==undefined&&e.pointerId!==drag.id))return;
   const grid=drag.grid;drag.card.classList.remove('mpin-dragging');
   const wasMoved=drag.moved;drag=null;
   if(wasMoved){
    window.__mpinEatClick=Date.now();
    const ids=[...grid.querySelectorAll('[data-mpin-id]')].map(c=>c.dataset.mpinId);
    if(typeof pinReorder==='function')pinReorder(ids);
   }
  };
  document.addEventListener('pointerup',endDrag,true);
  document.addEventListener('pointercancel',endDrag,true);
  document.addEventListener('keydown',e=>{
   const handle=e.target.closest&&e.target.closest('[data-mpin-drag]');
   if(!handle||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   const card=handle.closest('[data-mpin-id]'),grid=card.parentElement;
   const sib=(e.key==='ArrowUp'||e.key==='ArrowLeft')?card.previousElementSibling:card.nextElementSibling;
   if(!sib)return;
   if(e.key==='ArrowUp'||e.key==='ArrowLeft')grid.insertBefore(card,sib);
   else grid.insertBefore(sib,card);
   const ids=[...grid.querySelectorAll('[data-mpin-id]')].map(c=>c.dataset.mpinId);
   if(typeof pinReorder==='function')pinReorder(ids);
   const again=document.querySelector('[data-mpin-drag="'+CSS.escape(card.dataset.mpinId)+'"]');
   if(again)again.focus();
  },true);
 })();

 document.addEventListener('input',e=>{
  if(!e.target||e.target.id!=='mhome-search')return;
  deskSearchQuery=e.target.value;
  clearTimeout(deskSearchTimer);
  deskSearchTimer=setTimeout(()=>{
   paintDeskSearch();
   const field=e.target.closest('.mhome-search');
   if(field&&deskSearchQuery&&!field.querySelector('[data-mhome-search-clear]')){
    field.insertAdjacentHTML('beforeend',
     '<button type="button" data-mhome-search-clear aria-label="'
     +T('Limpar busca','Clear search')+'">×</button>');
   }else if(field&&!deskSearchQuery){
    const clear=field.querySelector('[data-mhome-search-clear]');
    if(clear)clear.remove();
   }
  },80);
 });
 document.addEventListener('keydown',e=>{
  if(!e.target||e.target.id!=='mhome-search')return;
  if(e.key==='Enter'){
   e.preventDefault();saveRecent(deskSearchQuery);paintDeskSearch();
   const first=$q('#mhome-search-results .mhome-search-result');
   if(first)first.click();
  }else if(e.key==='Escape'&&deskSearchQuery){
   e.preventDefault();deskSearchQuery='';e.target.value='';paintDeskSearch();
   const clear=e.target.closest('.mhome-search')
    &&e.target.closest('.mhome-search').querySelector('[data-mhome-search-clear]');
   if(clear)clear.remove();
  }
 });
 document.addEventListener('click',e=>{
  const clear=e.target.closest&&e.target.closest('[data-mhome-search-clear]');
  if(clear){
   e.preventDefault();deskSearchQuery='';
   const input=$q('#mhome-search');
   if(input){input.value='';input.focus()}
   clear.remove();paintDeskSearch();return;
  }
  const result=e.target.closest&&e.target.closest('.mhome-search-result');
  if(result)saveRecent(deskSearchQuery);
  const b=e.target.closest&&e.target.closest('[data-mhome-add]');if(!b)return;
  const inp=$q('#mhome-q');const txt=inp&&inp.value.trim();if(!txt)return;
  const n=mk(txt.split('\n')[0].slice(0,80),'',txt);S.notes.unshift(n);save();
  inp.value='';mesaSig='';renderMesaHome();
  if(typeof toast==='function')toast(T('Captura guardada','Capture saved'));
 });
 document.addEventListener('keydown',e=>{
  if(e.target.id==='mhome-q'&&e.key==='Enter'){e.preventDefault();
   const b=document.querySelector('[data-mhome-add]');if(b)b.click()}});
 /* ---------- arranque: página inicial escolhida ----------
    O boot() existente é assíncrono no Android (load_vault) e termina a
    abrir a 1.ª nota (data-v=n). Aplicar a página inicial antes disso
    fazia a Mesa entrar por cima do editor e a barra sumir, ou o boot
    passar por cima da Mesa. Por isso espera-se o boot assentar
    (notas carregadas e data-v definido) e só então se navega. */
 function applyStart(){
  const sp=UI.startPage;
  if(sp==='notas'||sp==='biblioteca'){activate(sp);return}
  if(sp==='last'){
   let last=null;try{last=JSON.parse(localStorage.getItem('ln:last')||'null')}catch(e){}
   if(last){
    if(['mesa','biblioteca','buscar','ajustes'].includes(last.nav)){
     activate(last.nav);return}
    const v=last.view||{};
    if(v.t==='n'&&last.curId&&S.notes.some(n=>n.id===last.curId)){
     clearScreens();closeSettings();reflect('notas');openId(last.curId);return}
    if(['all','f','s','q','d','tr'].includes(v.t)){
     clearScreens();closeSettings();reflect('notas');go(v);return}
   }
  }
  activate('mesa');
 }
 applyUI();
 reflect(UI.startPage==='notas'?'notas'
   :UI.startPage==='biblioteca'?'biblioteca':'mesa');
 let startTries=0;
 const startWait=setInterval(()=>{
  startTries++;
  const booted=typeof S!=='undefined'&&S.notes&&S.notes.length&&B.dataset.v;
  if(booted||startTries>100){
   clearInterval(startWait);
   applyStart();
   window.__startApplied=true;saveLast();moveInd();
  }
 },100);
 setTimeout(moveInd,250);setTimeout(moveInd,900);
})();
