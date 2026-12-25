/* Cabeçalho do editor recolhível (protótipo aprovado 24/12/2026).
   Linha fina fixa com voltar, título, Reading/Edit, esconder/mostrar e
   menu. Título grande uma vez, metadados numa linha e Detalhes recolhido
   com pasta, salvo, palavras, tarefas, atualizada, página, orientação,
   capa, propriedades e ações (Inserir/Gravar). Recolhe ao rolar e pelo
   botão; preferência manual guardada por aparelho (localStorage).
   Detalhes e estilos nunca ficam abertos juntos. */
(function(){
 const B=document.body,$q=s=>document.querySelector(s);
 const mn=$q('#mn'),bar=$q('#bar'),ft=$q('#ft');
 if(!mn||!bar)return;
 const en=()=>typeof UI!=='undefined'&&UI.lang==='en';
 const T=(pt,enTxt)=>en()?enTxt:pt;
 const escH=s=>typeof esc==='function'?esc(String(s??'')):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const note=()=>typeof cur==='function'?cur():null;
 const mobile=()=>innerWidth<=760;

 /* ---------- estado: manual (persistido) + automático (rolagem) ---------- */
 let manualHidden=false,autoCollapsed=false,suppressUntilY=-1,lastY=new WeakMap();
 try{manualHidden=localStorage.getItem('ln:ehdrHidden')==='1'}catch(e){}
 const collapsed=()=>manualHidden||autoCollapsed;
 function paintState(){
  B.classList.toggle('ehdr-collapsed',collapsed());
  document.querySelectorAll('[data-ehdr-toggle]').forEach(b=>{
   b.textContent=collapsed()?'⌄':'⌃';
   const lab=collapsed()?T('Mostrar cabeçalho','Show header'):T('Esconder cabeçalho','Hide header');
   b.title=lab;b.setAttribute('aria-label',lab);
   b.setAttribute('aria-expanded',String(!collapsed()))});
  if(collapsed())closeDetails();
  else if(window.__fitTitle)requestAnimationFrame(window.__fitTitle);
 }
 function setManual(h){
  manualHidden=h;autoCollapsed=false;
  try{localStorage.setItem('ln:ehdrHidden',h?'1':'0')}catch(e){}
  if(!h){const s=mainScroller();suppressUntilY=(s?s.scrollTop:0)+140}
  paintState();
 }
 window.__ehdrSetHidden=setManual;
 window.__ehdrCollapsed=collapsed;

 /* ---------- metadados compactos + Detalhes ---------- */
 const emeta=document.createElement('div');emeta.id='emeta';
 emeta.innerHTML='<span id="emeta-tx"></span>'
  +'<button type="button" id="edetails-btn" aria-expanded="false" aria-controls="edetails">'
  +T('Detalhes','Details')+'</button>';
 bar.after(emeta);

 const details=document.createElement('section');
 details.id='edetails';details.hidden=true;
 details.setAttribute('aria-label',T('Detalhes da nota','Note details'));
 details.innerHTML=
  '<div class="edetails-head"><strong>'+T('Detalhes','Details')+'</strong>'
  +'<button type="button" class="edetails-close" data-ehdr-close-details="1">'
  +T('Fechar','Close')+'</button></div>'
  +'<div class="edetails-grid">'
  +'<div class="edetail-block"><h3>'+T('Nota','Note')+'</h3>'
  +'<div id="edetail-meta"></div><div id="edetail-sub"></div><div id="edetail-props"></div></div>'
  +'<div class="edetail-block"><h3>'+T('Ações','Actions')+'</h3>'
  +'<div id="edetail-actions"></div>'
  +'<div class="edetail-extra">'
  +'<button type="button" data-ehdr-act="undo">'+T('Desfazer','Undo')+'</button>'
  +'<button type="button" data-ehdr-act="redo">'+T('Refazer','Redo')+'</button>'
  +'<button type="button" data-ehdr-act="find">'+T('Buscar na nota','Find in note')+'</button>'
  +'</div></div>'
  +'<div class="edetail-block"><h3>'+T('Propriedades','Properties')+'</h3>'
  +'<div id="edetail-pr"></div></div>'
  +'<div class="edetail-block"><h3>'+T('Capa','Cover')+'</h3>'
  +'<label class="edetail-cover"><input type="checkbox" id="ehdr-cover"> '
  +T('Mostrar capa § fina','Show thin § cover')+'</label>'
  +'<p class="edetail-hint">'+T('A capa § é opcional e some com o cabeçalho recolhido. Capa com imagem continua em Ações, no menu da página.',
    'The § cover is optional and hides with the collapsed header. Image covers stay under Actions, in the page menu.')+'</p>'
  +'</div></div>';
 emeta.after(details);

 /* mover os campos existentes para dentro de Detalhes, sem perder
    handlers nem ids: pasta/favorito/capa/status, Inserir/Gravar/menu
    de página, etiquetas de tarefas e propriedades editáveis */
 const sub=bar.querySelector('.sub'),grp=bar.querySelector('.grp');
 if(sub)details.querySelector('#edetail-sub').appendChild(sub);
 if(grp)details.querySelector('#edetail-actions').appendChild(grp);
 const dprops=$q('#dprops');
 if(dprops)details.querySelector('#edetail-props').appendChild(dprops);
 const pr=$q('#pr');
 if(pr)details.querySelector('#edetail-pr').appendChild(pr);

 function closeStyleMenus(){
  document.querySelectorAll('.tm.ehdr-pop,#ft .tm').forEach(x=>{x.hidden=true;x.classList.remove('ehdr-pop')});
 }
 function closePops(){
  document.querySelectorAll('.pop').forEach(p=>{if(p.id!=='ex')p.hidden=true});
  const h=$q('#hmm');if(h)h.hidden=true;
 }
 function closeDetails(){
  B.classList.remove('edetails-open');
  if(details.hidden)return;
  details.hidden=true;
  const b=$q('#edetails-btn');if(b)b.setAttribute('aria-expanded','false');
 }
 function openDetails(){
  closeStyleMenus();closePops();
  details.hidden=false;
  B.classList.add('edetails-open');
  const b=$q('#edetails-btn');if(b)b.setAttribute('aria-expanded','true');
  paintMeta();
 }
 window.__ehdrCloseDetails=closeDetails;

 /* ---------- metadados: pasta, salvo, palavras, tarefas, página ---------- */
 const words=n=>{const t=String(n.body||'').replace(/```[\s\S]*?```/g,' ')
   .replace(/[#>*_`~\[\]()!|-]/g,' ');const m=t.match(/\S+/g);return m?m.length:0};
 const taskCounts=n=>{const L=String(n.body||'').split('\n');
  return{done:L.filter(l=>/^\s*(?:[-*+]|\d+[.)])\s\[[xX]\]/.test(l)).length,
         open:L.filter(l=>/^\s*(?:[-*+]|\d+[.)])\s\[ \]/.test(l)).length}};
 const fmtDate=v=>{const d=new Date(v);if(isNaN(d))return'';
  return d.toLocaleDateString(en()?'en-US':'pt-BR',{day:'numeric',month:'short'})};
 const pageLabel=n=>{const p=(n.props||{}).page||'free';
  return{free:T('Livre','Free'),letter:T('Carta','Letter'),a4:'A4',
   notebook:T('Caderno','Notebook')}[p]||p};
 const oriLabel=n=>(n.props||{}).orient==='l'?T('Paisagem','Landscape'):T('Retrato','Portrait');
 function paintMeta(){
  const n=note();const tx=$q('#emeta-tx'),meta=$q('#edetail-meta');
  const btn=$q('#edetails-btn');
  if(btn)btn.textContent=T('Detalhes','Details');
  const head=details.querySelector('.edetails-head strong');
  if(head)head.textContent=T('Detalhes','Details');
  const closeBtn=details.querySelector('.edetails-close');
  if(closeBtn)closeBtn.textContent=T('Fechar','Close');
  if(!n){if(tx)tx.textContent='';if(meta)meta.innerHTML='';return}
  const st=$q('#st');
  let saved=st&&st.textContent.trim()?st.textContent.trim():'';
  if(!saved&&n.updated){const d=new Date(n.updated);
   if(!isNaN(d))saved=T('Salvo ','Saved ')+d.toLocaleTimeString(en()?'en-US':'pt-BR',{hour:'2-digit',minute:'2-digit'})}
  const wcs=$q('#wcs'),wm=wcs&&wcs.textContent.match(/\d+/);
  const w=wm?+wm[0]:words(n),tc=taskCounts(n);
  const parts=[n.folder||T('Sem pasta','No folder')];
  if(saved)parts.push(saved);
  parts.push(w+' '+T(w===1?'palavra':'palavras',w===1?'word':'words'));
  if(tx)tx.textContent=parts.join(' · ');
  if(meta){
   const fav=typeof isFav==='function'&&isFav(n);
   const rows=[
    [T('Pasta','Folder'),n.folder||T('Sem pasta','No folder')],
    [T('Favorita','Favorite'),fav?T('Sim','Yes'):T('Não','No')],
    [T('Salvo','Saved'),saved||'—'],
    [T('Palavras','Words'),String(w)],
    [T('Tarefas','Tasks'),tc.done+tc.open?(tc.done+' '+T('de','of')+' '+(tc.done+tc.open)):'—'],
    [T('Atualizada','Updated'),fmtDate(n.updated||n.created)||'—'],
    [T('Página','Page'),pageLabel(n)],
    [T('Orientação','Orientation'),oriLabel(n)]];
   meta.innerHTML=rows.map(r=>'<div class="edetail-row"><b>'+escH(r[0])+'</b><span>'+escH(r[1])+'</span></div>').join('');
  }
  const coverBox=$q('#ehdr-cover');
  if(coverBox){coverBox.checked=!((n.props||{}).sectcover==='0');coverBox.disabled=B.dataset.m==='read'}
  paintCover();paintTitles();
 }
 function paintCover(){
  const n=note(),dc=$q('#dcover');if(!dc)return;
  const hasImg=!!(n&&n.props&&n.props.cover);
  const hidden=!!(n&&n.props&&n.props.sectcover==='0');
  dc.style.display=(hasImg||hidden)?'none':'';
  dc.classList.toggle('ehdr-cover-off',hasImg||hidden);
 }
 window.__ehdrPaintMeta=paintMeta;

 /* ---------- linha fina: título mobile + botões partilhados ---------- */
 const mtb=$q('#mtb');
 if(mtb&&!mtb.querySelector('.ehdr-title')){
  const sp=mtb.querySelector('.msp');
  const title=document.createElement('span');title.className='ehdr-title';
  if(sp)sp.replaceWith(title);else mtb.insertBefore(title,mtb.children[1]||null);
  const more=mtb.querySelector('[data-mt="more"]');
  const hide=document.createElement('button');
  hide.type='button';hide.className='mr ehdr-toggle';
  hide.dataset.ehdrToggle='1';hide.textContent='⌃';
  if(more)more.before(hide);else mtb.appendChild(hide);
 }
 function paintTitles(){
  const n=note(),t=n?(n.title||T('Sem título','Untitled')):'';
  document.querySelectorAll('.ehdr-title').forEach(el=>{
   el.textContent=t;el.title=t;
   el.tabIndex=0;el.setAttribute('role','button');
   el.setAttribute('aria-label',T('Editar título: ','Edit title: ')+t)});
 }
 function focusTitle(){
  const ti=$q('#ti');if(!ti)return;
  if(B.dataset.m==='read'&&typeof window.setEditorMode==='function')
   window.setEditorMode('view');
  setManual(false);
  requestAnimationFrame(()=>{
   if(window.__fitTitle)window.__fitTitle();
   ti.focus({preventScroll:true});
   const end=ti.value.length;
   try{ti.setSelectionRange(end,end)}catch(e){}
   ti.scrollTop=ti.scrollHeight;
   ti.scrollIntoView({block:'nearest'});
  });
 }
 window.__focusTitle=focusTitle;
 document.addEventListener('keydown',e=>{
  const t=e.target;
  if(t.closest&&t.closest('.ehdr-title')&&(e.key==='Enter'||e.key===' ')){
   e.preventDefault();focusTitle()}
 });
 /* título grande uma vez: o #ti continua a ser o título editável;
    a linha fina só repete em tamanho pequeno para orientação */
 const ti=$q('#ti');
 if(ti)ti.addEventListener('input',()=>{paintTitles();paintMeta()});

 /* ---------- ações ---------- */
 document.addEventListener('click',e=>{
  const t=e.target;if(!t.closest)return;
  if(t.closest('.ehdr-title')){
   e.preventDefault();e.stopPropagation();focusTitle();return}
  if(t.closest('[data-ehdr-toggle]')){
   e.preventDefault();e.stopPropagation();
   setManual(!collapsed());return}
  if(t.closest('[data-ehdr-close-details]')){
   e.preventDefault();e.stopPropagation();
   closeDetails();return}
  if(t.closest('#edetails-btn')){
   e.preventDefault();e.stopPropagation();
   details.hidden?openDetails():closeDetails();return}
  if(t.closest('[data-ehdr-back]')){
   e.preventDefault();e.stopPropagation();
   closeDetails();closeStyleMenus();
   if(window.__activateNav)window.__activateNav('notas');
   else if(typeof go==='function')go({t:'all'});
   return}
  if(t.closest('[data-ehdr-menu]')){
   e.preventDefault();e.stopPropagation();
   closeDetails();closeStyleMenus();
   const h=$q('#hmm');if(!h)return;
   const willOpen=h.hidden;
   document.querySelectorAll('.pop').forEach(p=>{if(p.id!=='ex')p.hidden=true});
   h.hidden=!willOpen;
   if(willOpen){const n=note(),fav=h.querySelector('[data-hm=fav]');
    if(fav)fav.classList.toggle('on',!!(n&&typeof isFav==='function'&&isFav(n)))}
   return}
  const act=t.closest('[data-ehdr-act]');
  if(act){
   const k=act.dataset.ehdrAct;
   const src=$q('#mtb [data-mt="'+k+'"]');
   if(src)src.click();
   else if(k==='find'&&typeof frOpen==='function')frOpen();
   return}
 },true);

 const coverBox=$q('#ehdr-cover');
 if(coverBox)coverBox.addEventListener('change',()=>{
  const n=note();if(!n||B.dataset.m==='read')return;n.props=n.props||{};
  if(coverBox.checked)delete n.props.sectcover;else n.props.sectcover='0';
  n.updated=typeof now==='function'?now():new Date().toISOString();
  if(typeof save==='function')save();
  paintCover();
 });

 /* ---------- estilos: popover ancorado / folha, sem sobrepor Detalhes ---------- */
 function positionStyleMenu(menu,trigger){
  if(!menu||!trigger)return;
  /* fora da barra: overflow dela recortava o popover no desktop */
  if(menu.parentElement!==document.body)document.body.appendChild(menu);
  menu.classList.add('ehdr-pop');
  const ftR=ft?ft.getBoundingClientRect():trigger.getBoundingClientRect();
  const tr=trigger.getBoundingClientRect();
  if(mobile()){
   menu.style.left='12px';menu.style.right='12px';menu.style.width='auto';
   menu.style.top='auto';
   menu.style.bottom=Math.max(12,innerHeight-ftR.top+8)+'px';
   menu.style.maxHeight=Math.max(180,ftR.top-76)+'px';
  }else{
   menu.style.right='auto';menu.style.bottom='auto';menu.style.width='';
   const w=Math.max(220,menu.offsetWidth||220);
   menu.style.left=Math.max(8,Math.min(innerWidth-w-8,tr.left))+'px';
   menu.style.top=(ftR.bottom+6)+'px';
   menu.style.maxHeight=Math.max(180,innerHeight-ftR.bottom-18)+'px';
  }
 }
 if(ft)ft.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('button[data-c^="menu:"]');
  if(!b)return;
  closeDetails();closePops();
  requestAnimationFrame(()=>{
   const menu=$q('#'+b.dataset.c.slice(5));
   if(menu&&!menu.hidden)positionStyleMenu(menu,b);
  });
 },true);
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.tm.ehdr-pop button[data-c]');
  if(!b||b.closest('#ft'))return;
  e.preventDefault();e.stopPropagation();
  if(typeof cmd==='function')cmd(b.dataset.c);
  closeStyleMenus();
 },true);
 /* abrir qualquer popover de ações fecha estilos; abrir estilos fecha
    Detalhes (acima). Menu da nota e Detalhes também não coexistem. */
 document.addEventListener('click',e=>{
  const t=e.target;if(!t.closest)return;
  if(t.closest('[data-pop]'))closeStyleMenus();
  if(!t.closest('#hmm')&&!t.closest('[data-ehdr-menu]')&&!t.closest('[data-mt="more"]')){
   const h=$q('#hmm');if(h&&!mobile())h.hidden=true}
  if(!t.closest('#ft')&&!t.closest('#edetails')){
   /* clique fora fecha estilos ancorados, sem fechar Detalhes à força */
   if(!t.closest('.tm'))closeStyleMenus();
  }
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeStyleMenus();closeDetails();
   const h=$q('#hmm');if(h)h.hidden=true}
 });

 /* ---------- recolher ao rolar, voltar no topo ---------- */
 function mainScroller(){
  const v=window.cmView&&cmView();
  if(B.dataset.m!=='read'&&v&&v.scrollDOM&&v.scrollDOM.offsetParent)return v.scrollDOM;
  return $q('#pv');
 }
 function onScroll(e){
  const el=e.target;
  if(!(el instanceof Element))return;
  if(!el.closest('#mn'))return;
  if(el.closest('#edetails,#didx,.dfocuscol,#ft,#bar'))return;
  /* nunca recolher por baixo de quem está a editar o título: a rolagem
     interna do campo e o teclado mobile disparavam este caminho e o
     foco caía para o corpo da nota */
  if(document.activeElement&&document.activeElement.id==='ti')return;
  const y=el.scrollTop;
  if(typeof y!=='number')return;
  const prev=lastY.has(el)?lastY.get(el):-1;lastY.set(el,y);
  closeStyleMenus();
  if(manualHidden)return;
  if(y<24){if(autoCollapsed){autoCollapsed=false;paintState()}suppressUntilY=-1;return}
  if(y>90&&y>prev&&y>suppressUntilY&&!autoCollapsed){
   autoCollapsed=true;paintState();
  }
 }
 document.addEventListener('scroll',onScroll,true);
 /* teclado/foco no editor mobile: recolhe para dar espaço ao texto */
 document.addEventListener('focusin',e=>{
  if(e.target.id==='ti'&&collapsed())setManual(false);
  if(mobile()&&e.target.closest&&e.target.closest('#cmw')&&!manualHidden){
   if(!autoCollapsed){autoCollapsed=true;paintState()}}
 });
 /* o recolhimento antigo (hdh) escondia tudo sem linha fina: o novo
    estado substitui-o nos dois layouts */
 new MutationObserver(()=>{
  if(B.classList.contains('hdh'))B.classList.remove('hdh');
 }).observe(B,{attributes:true,attributeFilter:['class']});
 B.classList.remove('hdh');

 /* ---------- sincronizar com abertura/troca de nota e leitura ---------- */
 if(typeof show==='function'){const _show=show;
  show=function(){const r=_show.apply(this,arguments);
   requestAnimationFrame(()=>{paintMeta();paintState()});return r}}
 if(typeof openId==='function'){const _open=openId;
  openId=function(){const r=_open.apply(this,arguments);
   autoCollapsed=false;suppressUntilY=-1;
   requestAnimationFrame(()=>{paintMeta();paintState()});return r}}
 if(typeof window.setEditorMode==='function'){
  const _set=window.setEditorMode;
  window.setEditorMode=function(m){
   const r=_set.apply(this,arguments);
   closeStyleMenus();
   requestAnimationFrame(paintMeta);
   return r};
 }
 document.addEventListener('change',e=>{
  if(e.target.closest&&e.target.closest('#edetails'))setTimeout(paintMeta,30);
 });
 addEventListener('resize',()=>{closeStyleMenus();paintTitles()});
 /* status Salvo e título mudam por vários caminhos: refresco leve */
 let lastSig='';
 setInterval(()=>{
  const n=note();if(!n)return;
  const st=$q('#st');
  const sig=n.id+'|'+n.title+'|'+n.folder+'|'+(st?st.textContent:'')+'|'+String(n.body||'').length+'|'+(n.updated||'');
  if(sig!==lastSig){lastSig=sig;paintMeta()}
 },700);

 paintMeta();paintState();
})();
