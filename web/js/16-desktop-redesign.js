/* Desktop igual ao mobile (paridade aprovada 24/12/2026).
   Navegação, Mesa, Buscar, Biblioteca, Criar e Ajustes vivem em
   14-mobile-redesign.js e são partilhados; no desktop só muda a
   geometria (coluna larga em 07-desktop-redesign.css).
   Aqui fica apenas o aproveitamento da largura: Folha da nota,
   índice pesquisável ao lado e modo foco (mantido a pedido do Rafa).
   Sem sidebar própria, sem Mesa duplicada, sem modos antigos. */
(function(){
 const B=document.body;
 const $q=s=>document.querySelector(s);
 const desk=()=>innerWidth>760;
 const en=()=>typeof UI!=='undefined'&&UI.lang==='en';
 const T=(pt,enTxt)=>en()?enTxt:pt;
 const loc=()=>en()?'en-US':'pt-BR';
 let dview='lista',idxOpen=true;
 try{idxOpen=localStorage.getItem('ln:didx')!=='0'}catch(e){}
 const relDate=n=>{const d=new Date(n.updated||n.created),t=new Date();
   const day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate());
   const diff=Math.round((day(t)-day(d))/864e5);
   if(diff<=0)return T('hoje','today');if(diff===1)return T('ontem','yesterday');
   return d.toLocaleDateString(loc(),{day:'numeric',month:'short'})};
 const taskCounts=n=>{const L=String(n.body||'').split('\n');
   const done=L.filter(l=>/^\s*[-*]\s\[[xX]\]/.test(l)).length;
   const open=L.filter(l=>/^\s*[-*]\s\[ \]/.test(l)).length;return{done,total:done+open}};

 /* ---------- estrutura injetada: só Folha/índice/foco ---------- */
 const mn=$q('#mn'),app=$q('#app');
 if(!mn||!app)return;
 const dbar=document.createElement('div');dbar.id='dbar';mn.prepend(dbar);
 const dcover=document.createElement('div');dcover.id='dcover';dcover.innerHTML='<span>§</span>';
 const bar=$q('#bar');mn.insertBefore(dcover,bar);
 const dprops=document.createElement('div');dprops.id='dprops';
 mn.insertBefore(dprops,bar.nextSibling);
 const didx=document.createElement('aside');didx.id='didx';mn.appendChild(didx);
 const dfocus=document.createElement('aside');dfocus.className='dfocuscol';app.appendChild(dfocus);

 function setView(v){
  dview=v;B.dataset.dview=v;B.classList.toggle('didxopen',idxOpen&&v==='folha');
  mn.classList.toggle('dfolha',v==='folha'||v==='foco');
  renderBar();
  if(v==='folha'||v==='foco'){renderProps();renderIndex()}
 }
 window.__dsetView=setView;

 /* ---------- Folha: barra, propriedades, índice, foco ---------- */
 function headingsOf(n){
  const out=[];String(n.body||'').split('\n').forEach((l,i)=>{
   const m=l.match(/^(#{1,3})\s+(.+)$/);
   if(m)out.push({lv:m[1].length,txt:(typeof plain==='function'?plain(m[2]):m[2]).trim(),line:i})});
  return out;
 }
 function linkedOf(n){
  const k='[['+(n.title||'').toLowerCase();
  const back=S.notes.filter(x=>x.id!==n.id&&(x.body||'').toLowerCase().includes(k));
  const outTitles=[...String(n.body||'').matchAll(/\[\[([^\]|]+)/g)].map(m=>m[1].trim());
  const out=S.notes.filter(x=>x.id!==n.id&&outTitles.some(t=>t.toLowerCase()===(x.title||'').toLowerCase()));
  const seen=new Set(),res=[];
  [...back,...out].forEach(x=>{if(!seen.has(x.id)){seen.add(x.id);res.push(x)}});
  return res;
 }
 function indexHTML(n,prefix){
  const hs=headingsOf(n),linked=linkedOf(n);
  return '<h3>'+T('Índice desta nota','Outline of this note')+'</h3>'
   +'<input data-didxq="'+prefix+'" type="search" placeholder="'+T('Pesquisar no índice…','Search the outline…')+'" autocomplete="off">'
   +'<div data-didxlist="'+prefix+'">'
   +(hs.length?hs.map(h=>'<button class="dlink lv'+h.lv+'" data-dhead="'+h.line+'">'+esc(h.txt)+'</button>').join('')
     :'<p class="dempty">'+T('Use títulos (#, ##) para montar o índice.','Use headings (#, ##) to build the outline.')+'</p>')
   +'</div><h3>'+T('Notas ligadas','Linked notes')+'</h3>'
   +(linked.length?linked.map(x=>'<button class="dlink" data-dopen="'+x.id+'">'+esc(x.title)
      +'<small>'+esc(x.folder||T('Sem pasta','No folder'))+'</small></button>').join('')
     :'<p class="dempty">'+T('Nenhuma nota ligada ainda.','No linked notes yet.')+'</p>');
 }
 function renderIndex(){
  const n=typeof cur==='function'?cur():null;if(!n)return;
  didx.innerHTML=indexHTML(n,'float')
   +'<p class="dempty" style="font-size:12.5px;margin:12px 2px 0">'
   +T('Cartão flutuante: o botão Índice abre e fecha, e o app lembra.','Floating card: the Outline button opens and closes it, and the app remembers.')+'</p>';
  didx.classList.toggle('open',idxOpen);
  /* um só botão Modo foco: no foco ele vive nesta coluna, sem duplicar no topo */
  dfocus.innerHTML='<div style="margin-bottom:6px"><button class="dtbtn on" data-dfocus="1">◎ '
   +T('Modo foco','Focus mode')+'</button></div>'
   +'<p class="dnote">'+T('Navegação escondida. Clica em Modo foco de novo para voltar.','Navigation hidden. Click Focus mode again to go back.')+'</p>'
   +indexHTML(n,'focus');
 }
 function renderBar(){
  const n=typeof cur==='function'?cur():null;
  if(!n||(dview!=='folha'&&dview!=='foco')){dbar.innerHTML='';return}
  /* linha fina fixa: voltar, título, Reading/Edit, esconder/mostrar
     cabeçalho e menu; índice e foco são o extra da largura desktop */
  dbar.innerHTML='<button type="button" class="ehdr-back" data-ehdr-back="1" title="'
   +T('Voltar para a lista','Back to the list')+'" aria-label="'
   +T('Voltar para a lista','Back to the list')+'">‹</button>'
   +'<span class="dcrumb ehdr-title" title="'+esc(n.title||T('Sem título','Untitled'))+'">'
   +esc(n.title||T('Sem título','Untitled'))+'</span>'
   +(window.__edSwitchHTML?window.__edSwitchHTML():'')
   +'<button type="button" class="ehdr-toggle" data-ehdr-toggle="1" aria-expanded="true">⌃</button>'
   +'<button type="button" class="ehdr-menu" data-ehdr-menu="1" title="'
   +T('Menu da nota','Note menu')+'" aria-label="'+T('Menu da nota','Note menu')+'">•••</button>'
   +(dview==='folha'?'<button class="dtbtn'+(idxOpen?' on':'')+'" data-didxbtn="1">☰ '+T('Índice','Outline')+'</button>'
     +'<button class="dtbtn" data-dfocus="1">◎ '+T('Modo foco','Focus mode')+'</button>':'');
  if(window.__ehdrCollapsed&&window.__ehdrCollapsed()){
   const tg=dbar.querySelector('[data-ehdr-toggle]');
   if(tg){tg.textContent='⌄';tg.setAttribute('aria-expanded','false')}}
  if(window.__paintEdSwitch)window.__paintEdSwitch();
 }
 function renderProps(){
  const n=typeof cur==='function'?cur():null;if(!n){dprops.innerHTML='';return}
  const tc=taskCounts(n),tags=typeof tagsOf==='function'?tagsOf(n):[];
  const prazo=(n.props&&(n.props.prazo||n.props.deadline||n.props.date))||'';
  dprops.innerHTML=
   (tags.length?'<span class="dtag">Tags <b>'+tags.map(t=>'#'+esc(t)).join(' ')+'</b></span>':'')
   +(tc.total?'<span class="dtag">'+T('Tarefas','Tasks')+' <b>'+tc.done+' '+T('de','of')+' '+tc.total+'</b></span>':'')
   +(prazo?'<span class="dtag">'+T('Prazo','Due')+' <b>'+esc(String(prazo).slice(0,10))+'</b></span>':'')
   +'<span class="dtag">'+T('Atualizada','Updated')+' <b>'+relDate(n)+'</b></span>';
  const pr=$q('#pr');if(pr){const ks=Object.keys(n.props||{}).filter(k=>typeof RES==='undefined'||!RES.includes(k));
   pr.style.display=ks.length?'':'none'}
  const dedupePv=()=>{const pv=$q('#pv');if(pv){const h1=pv.querySelector('h1');
   if(h1){const dup=h1.textContent.trim().toLowerCase()===(n.title||'').trim().toLowerCase();
    const sum=h1.closest('summary');
    if(sum)sum.style.display=dup?'none':'';
    else h1.classList.toggle('duph1',dup)}}};dedupePv();setTimeout(dedupePv,120);setTimeout(dedupePv,500);
  const hasCover=!!(n.props&&n.props.cover);
  const sectOff=!!(n.props&&n.props.sectcover==='0');
  dcover.style.display=(hasCover||sectOff)?'none':'';
 }

 /* ---------- navegação: nota abre na Folha, resto é partilhado ---------- */
 const _go=go;
 go=function(v){
  const r=_go.apply(this,arguments);
  if(desk())setView(v&&v.t==='n'?(dview==='foco'?'foco':'folha'):'lista');
  return r;
 };
 const _openId=openId;
 openId=function(id){const r=_openId.apply(this,arguments);
  if(desk())setView(dview==='foco'?'foco':'folha');return r};
 /* Sidebar legada (#sb) está escondida nos dois layouts novos:
    não renderizar árvore/calendário antigos a cada renderSB no desktop.
    Ao voltar para largura mobile, syncLayout chama o legado. */
 let legacySB=null;
 if(typeof renderSB==='function'){const _rsb=renderSB;legacySB=_rsb;
  renderSB=function(){
   if(desk()){
    if(window.__renderNavTools)window.__renderNavTools();
    if(B.classList.contains('mhome')&&typeof renderMesaHome==='function')renderMesaHome();
    else if(B.classList.contains('mlib')&&window.__renderLibrary)window.__renderLibrary();
    else if(B.classList.contains('msrch')&&window.__renderSearch)window.__renderSearch();
    if(dview==='folha'||dview==='foco'){renderBar();renderProps();renderIndex()}
    return}
   return _rsb.apply(this,arguments)}}
 if(typeof show==='function'){const _show=show;
  show=function(){const r=_show.apply(this,arguments);
   if(desk()&&(dview==='folha'||dview==='foco')){renderBar();renderProps();renderIndex()}
   return r}}

 /* ---------- ações da Folha ---------- */
 document.addEventListener('click',e=>{
  if(!desk()||!e.target.closest)return;
  const t=e.target;let a;
  if(a=t.closest('[data-dopen]')){openId(a.dataset.dopen);return}
  if(t.closest('[data-didxbtn]')){idxOpen=!idxOpen;
   try{localStorage.setItem('ln:didx',idxOpen?'1':'0')}catch(x){}
   didx.classList.toggle('open',idxOpen);B.classList.toggle('didxopen',idxOpen&&dview==='folha');renderBar();return}
  if(t.closest('[data-dfocus]')){
   setView(dview==='foco'?'folha':'foco');return}
  if(a=t.closest('[data-dhead]')){
   const line=+a.dataset.dhead;
   const v=window.cmView&&cmView();
   if(v&&B.dataset.m!=='read'){
     const ln=v.state.doc.line(Math.min(line+1,v.state.doc.lines));
     v.dispatch({selection:{anchor:ln.from},scrollIntoView:true});v.focus();
   }else{
     const hs=[...document.querySelectorAll('#pv h1,#pv h2,#pv h3')];
     const n=cur(),all=headingsOf(n),idx=all.findIndex(h=>h.line===line);
     if(hs[idx])hs[idx].scrollIntoView({behavior:'smooth',block:'start'});
   }
   return}
 });
 document.addEventListener('input',e=>{
  const inp=e.target.closest&&e.target.closest('[data-didxq]');if(!inp)return;
  const q=inp.value.toLowerCase();
  const list=document.querySelector('[data-didxlist="'+inp.dataset.didxq+'"]');
  if(list)list.querySelectorAll('.dlink').forEach(a=>{
   a.style.display=a.textContent.toLowerCase().includes(q)?'block':'none'});
 });
 document.addEventListener('keydown',e=>{
  if(!desk())return;
  const mod=e.ctrlKey||e.metaKey;
  const tag=(e.target.tagName||'').toLowerCase();
  if(mod&&e.key.toLowerCase()==='n'&&!e.shiftKey){
   if(tag!=='input'&&tag!=='textarea'){e.preventDefault();
    newNote(typeof view!=='undefined'&&view&&view.t==='f'?view.f:undefined)}}
  else if(mod&&e.key.toLowerCase()==='k'){
   e.preventDefault();
   if(dview==='foco')setView('folha');
   if(window.__activateNav)window.__activateNav('buscar')}
  else if(mod&&e.key==='.'){e.preventDefault();
   if(dview==='folha'){idxOpen=!idxOpen;
     try{localStorage.setItem('ln:didx',idxOpen?'1':'0')}catch(x){}
     didx.classList.toggle('open',idxOpen);B.classList.toggle('didxopen',idxOpen&&dview==='folha');renderBar()}}
  else if(e.key==='Escape'&&dview==='foco'){setView('folha')}
 });

 /* ---------- ligar/desligar conforme largura ----------
    Página inicial e telas são aplicadas pelo código partilhado (14);
    aqui só a geometria desktop e a Folha quando há nota aberta. */
 function syncLayout(){
  const on=desk();
  if(on&&B.dataset.m==='split'&&window.setEditorMode)setEditorMode('view');
  B.classList.toggle('dlay',on);
  if(on){
   const noteOpen=typeof view!=='undefined'&&view&&view.t==='n'
    &&!B.classList.contains('mhome')&&!B.classList.contains('msrch')
    &&!B.classList.contains('mlib')&&!B.classList.contains('mset');
   setView(noteOpen?(dview==='foco'?'foco':'folha'):'lista');
  }else{B.removeAttribute('data-dview');mn.classList.remove('dfolha');
   B.classList.remove('didxopen');
   if(legacySB)legacySB()}
 }
 let rsz=null;
 addEventListener('resize',()=>{clearTimeout(rsz);rsz=setTimeout(syncLayout,120)});
 syncLayout();
})();
