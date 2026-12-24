/* Redesign desktop/Windows aprovado (22/12/2026): Mesa como tela
   inicial, Folha ao abrir nota, sidebar com árvore/ferramentas/
   calendário, índice em cartão flutuante pesquisável, modo foco.
   Só acima de 760px (body.dlay); o mobile aprovado não é tocado.
   Reusa editor, criação, ferramentas e telas existentes. */
(function(){
 const B=document.body,R=document.documentElement;
 const $q=s=>document.querySelector(s);
 const desk=()=>innerWidth>760;
 const en=()=>typeof UI!=='undefined'&&UI.lang==='en';
 const T=(pt,enTxt)=>en()?enTxt:pt;
 const loc=()=>en()?'en-US':'pt-BR';
 let dview='mesa',idxOpen=true,tasksAll=false,calOff=0,calSel='';
 try{idxOpen=localStorage.getItem('ln:didx')!=='0'}catch(e){}
 const collapsed=new Set();
 try{(JSON.parse(localStorage.getItem('ln:dcollapsed')||'[]')).forEach(f=>collapsed.add(f))}catch(e){}
 const saveCollapsed=()=>{try{localStorage.setItem('ln:dcollapsed',JSON.stringify([...collapsed]))}catch(e){}};
 const FOLDER_COLORS=['#e0655a','#5a8fe0','#9a6ee0','#e05a8f','#8a8f98','#3f9e7a','#d98a3c'];
 const folderColor=f=>{let h=0;for(const c of f)h=(h*31+c.charCodeAt(0))>>>0;return FOLDER_COLORS[h%FOLDER_COLORS.length]};
 const openTasksOf=n=>{const out=[];String(n.body||'').split('\n').forEach((l,i)=>{
   const m=l.match(/^\s*[-*]\s\[ \]\s*(.+)$/);if(!m)return;
   const dm=m[1].match(/(?:@|📅\s?)(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?/);
   const txt=(typeof plain==='function'?plain(m[1]):m[1])
     .replace(/(?:@|📅\s?)\d{4}-\d{2}-\d{2}(?:[ T]\d{1,2}:\d{2})?/,'').replace(/🔔\s*$/,'').replace(/\s+/g,' ').trim();
   out.push({n,i,txt,date:dm?dm[1]:'',time:dm?(dm[2]||''):''})});return out};
 const validDate=iso=>{const d=new Date(iso+'T12:00:00');
   return !isNaN(d)&&d.toISOString().slice(0,10)===iso};
 /* Próximas tarefas da Mesa: só checklist aberto COM data válida.
    Bullet comum e checklist sem data não são próxima tarefa. */
 const datedTasksOf=n=>openTasksOf(n).filter(t=>t.date&&validDate(t.date));
 const eventsOf=()=>{const out=[];
   S.notes.forEach(n=>String(n.body||'').split('\n').forEach((l,i)=>{
     const m=l.match(/^\s*-\s+📅\s(\d{4}-\d{2}-\d{2})(?:\s(\d{1,2}:\d{2})(?:–(\d{1,2}:\d{2}))?)?\s+(.+)$/);
     if(m)out.push({n,i,date:m[1],time:m[2]||'',end:m[3]||'',
       txt:(typeof plain==='function'?plain(m[4]):m[4]).replace(/🔔\s*$/,'').trim()})}));
   return out.sort((a,b)=>(a.date+a.time)<(b.date+b.time)?-1:1)};
 const fmtDateBR=iso=>{const d=new Date(iso+'T12:00:00');
   return isNaN(d)?iso:d.toLocaleDateString(loc(),{day:'numeric',month:'short'})};
 const taskCounts=n=>{const L=String(n.body||'').split('\n');
   const done=L.filter(l=>/^\s*[-*]\s\[[xX]\]/.test(l)).length;
   const open=L.filter(l=>/^\s*[-*]\s\[ \]/.test(l)).length;return{done,total:done+open}};
 const relDate=n=>{const d=new Date(n.updated||n.created),t=new Date();
   const day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate());
   const diff=Math.round((day(t)-day(d))/864e5);
   if(diff<=0)return T('hoje','today');if(diff===1)return T('ontem','yesterday');
   return d.toLocaleDateString(loc(),{day:'numeric',month:'short'})};

 /* ---------- estrutura injetada ---------- */
 const sb=$q('#sb'),mn=$q('#mn'),app=$q('#app');
 if(!sb||!mn||!app)return;
 const dsb=document.createElement('div');dsb.id='dsb';sb.prepend(dsb);
 const dmesa=document.createElement('section');dmesa.id='dmesa';
 dmesa.setAttribute('aria-label',T('Mesa','Home'));mn.prepend(dmesa);
 const dbar=document.createElement('div');dbar.id='dbar';mn.prepend(dbar);
 const dcover=document.createElement('div');dcover.id='dcover';dcover.innerHTML='<span>§</span>';
 const bar=$q('#bar');mn.insertBefore(dcover,bar);
 const dprops=document.createElement('div');dprops.id='dprops';
 mn.insertBefore(dprops,bar.nextSibling);
 const didx=document.createElement('aside');didx.id='didx';mn.appendChild(didx);
 const dfocus=document.createElement('aside');dfocus.className='dfocuscol';app.appendChild(dfocus);
 const dstatus=document.createElement('div');dstatus.id='dstatus';app.appendChild(dstatus);

 function setView(v){
  dview=v;B.dataset.dview=v;B.classList.toggle('didxopen',idxOpen&&v==='folha');
  mn.classList.toggle('dfolha',v==='folha'||v==='foco');
  renderSidebar();renderBar();
  if(v==='mesa')renderMesa();
  if(v==='folha'||v==='foco'){renderProps();renderIndex()}
  if(window.__saveLast)window.__saveLast();
 }
 window.__dsetView=setView;

 /* ---------- sidebar ---------- */
 function treeHTML(parent){
  const kids=[...new Set(S.folders.filter(f=>{
    const p=f.includes('/')?f.slice(0,f.lastIndexOf('/')):'';
    return p===parent}))].sort();
  return kids.map(f=>{
   const hasKids=S.folders.some(x=>x.startsWith(f+'/'));
   const col=collapsed.has(f);
   const cnt=S.notes.filter(n=>inF(n,f)).length;
   const on=view&&view.t==='f'&&view.f===f;
   return '<div><div class="dnav'+(on?' on':'')+'" data-dfolder="'+esc(f)+'">'
    +(hasKids?'<button class="dchev" data-dchev="'+esc(f)+'" aria-label="'+T('Expandir ou recolher','Expand or collapse')+'">'+(col?'▸':'▾')+'</button>':'<span class="dchev"></span>')
    +'<span class="ddot" style="background:'+folderColor(f)+'"></span>'
    +'<span>'+esc(f.split('/').pop())+'</span><span class="n">'+cnt+'</span>'
    +'<button class="dfx fx" data-fx="'+esc(f)+'" aria-label="'+T('Opções da pasta','Folder options')+'">⋯</button></div>'
    +(hasKids&&!col?'<div class="dkids">'+treeHTML(f)+'</div>':'')+'</div>'}).join('');
 }
 function calHTML(){
  const base=new Date();base.setDate(1);base.setMonth(base.getMonth()+calOff);
  const y=base.getFullYear(),m=base.getMonth();
  const first=new Date(y,m,1),startDow=first.getDay();
  const daysIn=new Date(y,m+1,0).getDate(),prevIn=new Date(y,m,0).getDate();
  const cnt={};S.notes.forEach(n=>(typeof noteDates==='function'?noteDates(n):[]).forEach(d=>cnt[d]=(cnt[d]||0)+1));
  const isoD=d=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  const todayIso=new Date().toISOString().slice(0,10);
  let cells='';
  for(let i=startDow-1;i>=0;i--)cells+='<button class="dim" data-dcalprev="1">'+(prevIn-i)+'</button>';
  for(let d=1;d<=daysIn;d++){const iso=isoD(d);
   cells+='<button data-dday="'+iso+'" class="'+(iso===todayIso?'today ':'')+(cnt[iso]?'has ':'')+(iso===calSel?'sel':'')
    +'" title="'+d+' · '+(cnt[iso]||0)+' '+T('notas','notes')+'">'+d+'</button>'}
  const dow=(en()?['S','M','T','W','T','F','S']:['D','S','T','Q','Q','S','S'])
   .map(x=>'<span>'+x+'</span>').join('');
  return '<div class="dcal"><h4><button data-dcal="-1" aria-label="'+T('Mês anterior','Previous month')+'">‹</button>'
   +'<span>'+base.toLocaleDateString(loc(),{month:'long',year:'numeric'})+'</span>'
   +'<button data-dcal="1" aria-label="'+T('Próximo mês','Next month')+'">›</button></h4>'
   +'<div class="dow">'+dow+'</div><div class="days">'+cells+'</div></div>';
 }
 function renderSidebar(){
  if(!desk())return;
  const favs=S.notes.filter(n=>typeof isFav==='function'&&isFav(n)).length;
  const openT=S.notes.reduce((a,n)=>a+datedTasksOf(n).length,0);
  const todayIso=new Date().toISOString().slice(0,10);
  const todayN=S.notes.filter(n=>typeof noteDates==='function'&&noteDates(n).includes(todayIso)).length;
  const nav=(k,ic,label,n)=>'<button class="dnav'+(dview===k||(k==='notas'&&dview==='lista'&&view&&view.t==='all')?' on':'')
   +'" data-dnav="'+k+'"><span class="ic">'+ic+'</span><span>'+label+'</span>'
   +(n!=null?'<span class="n">'+n+'</span>':'')+'</button>';
  const tool=(k,ic,label)=>'<button class="dnav" data-dtool="'+k+'"><span class="ic">'+ic+'</span><span>'+label+'</span></button>';
  dsb.innerHTML=
   '<div class="dbrand"><b>§</b> marginália</div>'
   +'<div class="dsub">'+S.notes.length+' '+T('notas · guardadas neste aparelho','notes · stored on this device')+'</div>'
   +'<label class="dsearch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
   +'<input id="dq" type="search" placeholder="'+T('Buscar notas, pastas e tags · Ctrl K','Search notes, folders and tags · Ctrl K')+'" autocomplete="off"></label>'
   +nav('mesa','⌂',T('Mesa','Home'))
   +nav('notas','▤',T('Notas','Notes'),S.notes.length)
   +nav('hoje','◷',T('Hoje','Today'),todayN)
   +nav('fav','☆',T('Favoritas','Favorites'),favs)
   +nav('tarefas','✓',T('Tarefas','Tasks'),openT)
   +'<div class="dsec"><span>'+T('Pastas','Folders')+'</span><button data-dnewfolder title="'+T('Nova pasta','New folder')+'" aria-label="'+T('Nova pasta','New folder')+'">+</button></div>'
   +treeHTML('')
   +'<div class="dsec"><span>'+T('Ferramentas','Tools')+'</span></div>'
   +tool('grafo','◉',T('Grafo de ligações','Link graph'))
   +tool('kanban','▦',T('Quadro Kanban','Kanban board'))
   +tool('canvas','✎',T('Quadro livre','Free board'))
   +tool('db','▤',T('Bancos de dados','Databases'))
   +tool('flash','↻','Flashcards')
   +tool('sync','⇅',T('Sincronização','Sync'))
   +tool('lixeira','🗑',T('Lixeira','Trash'))
   +tool('ajustes','⚙',T('Ajustes','Settings'))
   +'<div class="dsec"><span>'+T('Calendário','Calendar')+'</span></div>'
   +calHTML();
  const dq=$q('#dq');
  if(dq)dq.addEventListener('keydown',e=>{
   if(e.key==='Enter'){const q=dq.value.trim();if(q){setView('lista');go({t:'q',q})}}});
  dstatus.innerHTML='<span>'+S.notes.length+' '+T('notas · guardadas neste aparelho','notes · stored on this device')+'</span>'
   +'<span>'+T('Abre na Mesa · nota abre na Folha','Opens on Home · notes open as sheets')+'</span>'
   +'<span style="margin-left:auto">Ctrl K '+T('buscar','search')+' · Ctrl N '+T('nova nota','new note')+' · Ctrl . '+T('índice','outline')+'</span>';
 }

 /* ---------- Mesa ---------- */
 function renderMesa(){
  if(!desk())return;
  const h=new Date().getHours();
  const greet=h<6?T('Boa madrugada','Good night'):h<12?T('Bom dia','Good morning')
   :h<19?T('Boa tarde','Good afternoon'):T('Boa noite','Good evening');
  const dateStr0=new Date().toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long'});
  const dateStr=dateStr0.charAt(0).toUpperCase()+dateStr0.slice(1);
  const todayIso=new Date().toISOString().slice(0,10);
  const mexidas=S.notes.filter(n=>(n.updated||'').slice(0,10)===todayIso).length;
  const recents=[...S.notes].sort((a,b)=>a.updated<b.updated?1:-1).slice(0,6);
  const tomorrowIso=new Date(Date.now()+864e5).toISOString().slice(0,10);
  const byWhen=(a,b)=>(a.date+' '+(a.time||'99:99'))<(b.date+' '+(b.time||'99:99'))?-1:1;
  const seenTask=new Set();
  const dated=S.notes.map(n=>({n,tasks:datedTasksOf(n).sort(byWhen).filter(t=>{
      const k=(n.title||'')+'|'+t.txt+'|'+t.date+'|'+t.time;
      if(seenTask.has(k))return false;seenTask.add(k);return true})}))
    .filter(g=>g.tasks.length)
    .sort((a,b)=>byWhen(a.tasks[0],b.tasks[0]));
  const totalDated=dated.reduce((a,g)=>a+g.tasks.length,0);
  let budget=tasksAll?Infinity:8;
  const shownGroups=dated.map(g=>{const take=Math.max(0,Math.min(budget,g.tasks.length));
    budget-=take;return{n:g.n,tasks:g.tasks.slice(0,take)}}).filter(g=>g.tasks.length);
  const shownCount=shownGroups.reduce((a,g)=>a+g.tasks.length,0);
  const card=n=>'<button class="dcard" data-dopen="'+n.id+'"><div class="dthumb"></div>'
   +'<h3>'+esc(n.title||T('Sem título','Untitled'))+'</h3><p>'+esc(typeof snip==='function'?snip(n):'')+'</p>'
   +'<div class="dmeta">'+esc(n.folder||T('Sem pasta','No folder'))+' · '+relDate(n)+'</div></button>';
  const dueTag=t=>{
   const rel=t.date<todayIso?T('atrasada','overdue')
     :t.date===todayIso?T('hoje','today')
     :t.date===tomorrowIso?T('amanhã','tomorrow'):'';
   const cls=t.date<todayIso?' over':t.date===todayIso?' today':t.date===tomorrowIso?' tomorrow':'';
   return ' <span class="ddue'+cls+'">📅 <b>'+(rel?rel+' · ':'')
     +fmtDateBR(t.date)+(t.time?' '+t.time:'')+'</b></span>'};
  const task=t=>'<div class="dtask"><button class="dbox" data-dtask="'+t.n.id+'" data-dline="'+t.i
   +'" aria-label="'+T('Marcar concluída','Mark done')+'"></button><span>'+esc(t.txt)
   +dueTag(t)+'</span><button class="dbell" data-tbell="'+t.n.id+'|'+t.i+'|'+t.date+'|'+(t.time||'')+'" aria-label="'+T('Aviso desta tarefa','Task notification')+'">🔕</button></div>';
  const taskGroups=shownGroups.map(g=>'<section class="dtgroup">'
   +'<button class="dtgroup-t" data-dopen="'+g.n.id+'">'+esc(g.n.title||T('Sem título','Untitled'))
   +'<small>'+esc(g.n.folder||T('Sem pasta','No folder'))+'</small></button>'
   +g.tasks.map(task).join('')+'</section>').join('');
  const tomorrow=tomorrowIso;
  const seenEv=new Set();
  const agenda=eventsOf().filter(ev=>ev.date===todayIso||ev.date===tomorrow)
    .filter(ev=>{const k=(ev.n.title||'')+'|'+ev.txt+'|'+ev.date+'|'+ev.time;
     if(seenEv.has(k))return false;seenEv.add(k);return true});
  const agendaHTML=agenda.length
   ?'<h2 class="dsect">'+T('Agenda','Schedule')+'</h2>'+agenda.map(ev=>
     '<div class="dtask"><span class="dbox" style="border-color:var(--ac);color:var(--ac);cursor:default">📅</span><span>'
     +esc(ev.txt)+' <span class="dtag" style="padding:3px 10px"><b>'
     +(ev.date===todayIso?T('hoje','today'):T('amanhã','tomorrow'))
     +(ev.time?' '+ev.time+(ev.end?'–'+ev.end:''):'')+'</b></span>'
     +'<small data-dopen="'+ev.n.id+'">'+T('da nota','from')+' '+esc(ev.n.title)+'</small></span>'
     +'<button class="dbell" data-tbell="'+ev.n.id+'|'+ev.i+'|'+ev.date+'|'+(ev.time||'')
     +'" aria-label="'+T('Aviso desta tarefa','Task notification')+'">🔕</button></div>').join('')
   :'';
  dmesa.innerHTML='<div class="dwrap">'
   +'<h1 class="dhero">'+greet+', Rafa</h1>'
   +'<div class="dmeta">'+esc(dateStr)+' · '+mexidas+' '
   +T('notas mexidas hoje','notes touched today')+'</div>'
   +'<div class="dquick">'
   +'<button data-dcreate="nota">+ '+T('Nova nota','New note')+'</button>'
   +'<button data-dcreate="audio">🎙 '+T('Nota de áudio','Audio note')+'</button>'
   +'<button data-dcreate="desenho">✎ '+T('Desenho','Drawing')+'</button>'
   +'<button data-dcreate="pdf">▤ '+T('Abrir PDF','Open PDF')+'</button>'
   +'<button data-dcreate="hoje">◷ '+T('Nota de hoje','Today’s note')+'</button></div>'
   +'<h2 class="dsect">'+T('Continuar de onde parou','Continue where you left off')+'</h2>'
   +(recents.length?'<div class="dgrid">'+recents.map(card).join('')+'</div>'
     :'<p class="dempty">'+T('Nenhuma nota ainda. Crie a primeira acima.','No notes yet. Create the first one above.')+'</p>')
   +agendaHTML
   +'<h2 class="dsect" id="dtasks-sect">'+T('O que você tem para fazer','What you have to do')+' <button class="dnewtask" data-newtask="1">'+T('+ Nova tarefa','+ New task')+'</button></h2>'
   +(totalDated?taskGroups
     +(totalDated>shownCount||(tasksAll&&totalDated>8)?'<button class="dmore" data-dtasksall="1">'
       +(tasksAll?T('Ver menos','Show less'):T('Ver todas as ','See all ')+totalDated+T(' tarefas com data',' dated tasks'))
       +'</button>':'')
     :'<p class="dempty">'+T('Nenhuma tarefa com data por aqui. Só tarefas datadas aparecem nesta lista: ponha 📅 e a data no item da nota, por exemplo - [ ] Imprimir extratos 📅 2026-12-26, ou peça à Inde no chat e toque no link que ela mandar.','No dated tasks here. Only dated tasks appear in this list: add 📅 and a date to the item in your note, for example - [ ] Print statements 📅 2026-12-26, or ask Inde in chat and tap the link she sends.')+'</p>')
   +'</div>';
  if(window.taskBellPaint)setTimeout(window.taskBellPaint,30);
 }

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
  dfocus.innerHTML='<div style="margin-bottom:6px"><button class="dtbtn on" data-dfocus="1">◎ '
   +T('Modo foco','Focus mode')+'</button></div>'
   +'<p class="dnote">'+T('Pastas escondidas. Clica em Modo foco de novo para voltar.','Folders hidden. Click Focus mode again to go back.')+'</p>'
   +indexHTML(n,'focus');
 }
 function renderBar(){
  const n=typeof cur==='function'?cur():null;
  if(!n||(dview!=='folha'&&dview!=='foco')){dbar.innerHTML='';return}
  dbar.innerHTML='<span class="dcrumb">'+esc(n.folder?n.folder.replace(/\//g,' / ')+' / ':'')
   +'<b>'+esc(n.title||T('Sem título','Untitled'))+'</b></span><span style="flex:1"></span>'
   +(dview==='folha'?'<button class="dtbtn'+(idxOpen?' on':'')+'" data-didxbtn="1">☰ '+T('Índice','Outline')+'</button>':'')
   +'<button class="dtbtn'+(dview==='foco'?' on':'')+'" data-dfocus="1">◎ '+T('Modo foco','Focus mode')+'</button>'
   +'<button class="dtbtn" data-dcreate="nota">＋ '+T('Nova nota','New note')+'</button>';
 }
 function renderProps(){
  const n=typeof cur==='function'?cur():null;if(!n){dprops.innerHTML='';return}
  const tc=taskCounts(n),tags=typeof tagsOf==='function'?tagsOf(n):[];
  const prazo=(n.props&&(n.props.prazo||n.props.deadline||n.props.date))||'';
  dprops.innerHTML=
   ''
   +(tags.length?'<span class="dtag">Tags <b>'+tags.map(t=>'#'+esc(t)).join(' ')+'</b></span>':'')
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
  dcover.style.display=hasCover?'none':'';
 }

 /* ---------- navegação: intercepta go/openId no desktop ---------- */
 const _go=go;
 go=function(v){
  const r=_go.apply(this,arguments);
  if(desk()){
   if(v&&v.t==='n')setView(dview==='foco'?'foco':'folha');
   else setView('lista');
   renderSidebar();
  }
  return r;
 };
 const _openId=openId;
 openId=function(id){const r=_openId.apply(this,arguments);
  if(desk())setView(dview==='foco'?'foco':'folha');return r};
 /* Sidebar legada (#sb>*:not(#dsb)) está escondida no desktop:
    não renderizar a árvore/calendário antigos a cada renderSB.
    Ao voltar para largura mobile, syncLayout chama o legado. */
 let legacySB=null;
 if(typeof renderSB==='function'){const _rsb=renderSB;legacySB=_rsb;
  renderSB=function(){
   if(desk()){renderSidebar();if(dview==='mesa')renderMesa();
    if(dview==='folha'||dview==='foco'){renderBar();renderProps();renderIndex()}
    return}
   return _rsb.apply(this,arguments)}}
 if(typeof show==='function'){const _show=show;
  show=function(){const r=_show.apply(this,arguments);
   if(desk()&&(dview==='folha'||dview==='foco')){renderBar();renderProps();renderIndex()}
   return r}}

 /* rolagem preservada ao alternar leitura/escrita/markdown */
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('#jrd,[data-jm],#jly');
  if(!b||!desk())return;
  const pv=$q('#pv'),v=window.cmView&&cmView();
  const src=document.body.dataset.m==='read'?pv:(v&&v.scrollDOM);
  if(!src)return;
  const max=src.scrollHeight-src.clientHeight;
  const ratio=max>0?src.scrollTop/max:0;
  setTimeout(()=>{
   const dst=document.body.dataset.m==='read'?pv:(window.cmView&&cmView()&&cmView().scrollDOM);
   if(dst){const m2=dst.scrollHeight-dst.clientHeight;
    if(m2>0)dst.scrollTop=ratio*m2}
  },90);
 },true);

 /* ---------- ações ---------- */
 function create(kind){
  if(kind==='nota'){newNote(view&&view.t==='f'?view.f:undefined);return}
  if(kind==='hoje'){if(typeof quickNote==='function')quickNote();else{const b=$q('#qn');b&&b.click()}return}
  newNote(view&&view.t==='f'?view.f:undefined);
  setTimeout(()=>{
   if(kind==='audio'){const b=$q('#rc');b&&b.click()}
   else if(kind==='desenho'){const b=$q('#ad');b&&b.click()}
   else if(kind==='pdf'){const b=$q('#at');b&&b.click()}
  },380);
 }
 function tool(k){
  if(k==='grafo')go({t:'g'});
  else if(k==='kanban'){if(typeof kbNew==='function')kbNew()}
  else if(k==='canvas'){if(typeof cnvNew==='function')cnvNew()}
  else if(k==='db'){if(typeof dbTplPick==='function')dbTplPick();
    else if(typeof toast==='function')toast(T('Bancos de dados nas ferramentas da nota.','Databases live in the note tools.'))}
  else if(k==='flash'){if(typeof fcStart==='function')fcStart('all')}
  else if(k==='sync'){if(typeof stOpen==='function')stOpen('sync');
    else if(typeof syncNow==='function')syncNow(true)}
  else if(k==='lixeira'){const b=$q('#trk');if(b)b.click()}
  else if(k==='ajustes'){if(typeof stOpen==='function')stOpen()}
 }
 document.addEventListener('click',e=>{
  if(!desk()||!e.target.closest)return;
  const t=e.target;
  let a;
  if(a=t.closest('[data-dcreate]')){create(a.dataset.dcreate);return}
  if(a=t.closest('[data-dtool]')){tool(a.dataset.dtool);return}
  if(a=t.closest('[data-dnav]')){
   const k=a.dataset.dnav;
   if(k==='mesa')setView('mesa');
   else if(k==='notas'){setView('lista');go({t:'all'})}
   else if(k==='hoje'){setView('lista');go({t:'d',d:new Date().toISOString().slice(0,10)})}
   else if(k==='fav'){setView('lista');
     const ids=new Set(S.notes.filter(n=>typeof isFav==='function'&&isFav(n)).map(n=>n.id));
     go({t:'q',q:''});const lv=$q('#lv');
     if(lv){const ns=S.notes.filter(n=>ids.has(n.id));
      lv.innerHTML='<div class="lh"><h2>'+T('Favoritas','Favorites')+'</h2></div><div class="gr">'
       +(ns.length?ns.map(n=>card(n)).join(''):'<p class="mu">'+T('Nenhuma favorita ainda.','No favorites yet.')+'</p>')+'</div>'}}
   else if(k==='tarefas'){setView('mesa');tasksAll=true;renderMesa();
     setTimeout(()=>{const el=dmesa.querySelector('#dtasks-sect');
       el&&el.scrollIntoView({behavior:'smooth'})},60)}
   renderSidebar();return}
  if(a=t.closest('[data-dchev]')){e.stopPropagation();
   const f=a.dataset.dchev;collapsed.has(f)?collapsed.delete(f):collapsed.add(f);
   saveCollapsed();renderSidebar();return}
  if((a=t.closest('[data-dfolder]'))&&!t.closest('[data-fx]')){
   setView('lista');go({t:'f',f:a.dataset.dfolder});renderSidebar();return}
  if(a=t.closest('[data-dcal]')){calOff+=+a.dataset.dcal;renderSidebar();return}
  if(t.closest('[data-dcalprev]')){calOff-=1;renderSidebar();return}
  if(a=t.closest('[data-dday]')){calSel=a.dataset.dday;
   setView('lista');go({t:'d',d:calSel});renderSidebar();return}
  if(t.closest('[data-dnewfolder]')){
   const name=prompt(T('Nome da pasta (ex.: Estudo/Tech)','Folder name (e.g. Study/Tech)'));
   if(name&&name.trim()){const f=name.trim().replace(/^\/+|\/+$/g,'');
     if(!S.folders.includes(f)){S.folders.push(f);save();renderSB()}}
   return}
  if(a=t.closest('[data-dopen]')){openId(a.dataset.dopen);return}
  if(a=t.closest('[data-dtask]')){
   const n=S.notes.find(x=>x.id===a.dataset.dtask);if(!n)return;
   const L=String(n.body||'').split('\n'),i=+a.dataset.dline;
   if(L[i]&&/\[ \]/.test(L[i])){L[i]=L[i].replace('[ ]','[x]');n.body=L.join('\n');
     n.updated=now();if(typeof persistNew==='function')persistNew(n);save();
     if(curId===n.id&&typeof show==='function')show();
     renderMesa();renderSidebar();
     if(typeof toast==='function')toast(T('Tarefa concluída','Task done'))}
   return}
  if(t.closest('[data-dtasksall]')){tasksAll=!tasksAll;renderMesa();return}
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
  if(mod&&e.key.toLowerCase()==='n'&&!e.shiftKey){
   const tag=(e.target.tagName||'').toLowerCase();
   if(tag!=='input'&&tag!=='textarea'){e.preventDefault();create('nota')}}
  else if(mod&&e.key==='.'){e.preventDefault();
   if(dview==='folha'){idxOpen=!idxOpen;
     try{localStorage.setItem('ln:didx',idxOpen?'1':'0')}catch(x){}
     didx.classList.toggle('open',idxOpen);B.classList.toggle('didxopen',idxOpen&&dview==='folha');renderBar()}}
  else if(e.key==='Escape'&&dview==='foco'){setView('folha')}
 });

 /* ---------- ligar/desligar conforme largura ---------- */
 function syncLayout(){
  const on=desk();
  B.classList.toggle('dlay',on);
  if(on){B.dataset.dview=dview;renderSidebar();
   if(dview==='mesa')renderMesa();
   if(dview==='folha'||dview==='foco'){renderBar();renderProps();renderIndex()}}
  else{B.removeAttribute('data-dview');mn.classList.remove('dfolha');
   if(legacySB)legacySB()}
 }
 let rsz=null;
 addEventListener('resize',()=>{clearTimeout(rsz);rsz=setTimeout(syncLayout,120)});
 /* boot desktop respeita a página inicial escolhida (UI.startPage,
    padrão Mesa); nota aberta por deep link vai para a Folha porque
    openId/go interceptam. Espera o boot() existente terminar. */
 let tries=0;
 const bootWait=setInterval(()=>{
  tries++;
  if(typeof S!=='undefined'&&S.notes&&S.notes.length&&B.dataset.v){
   clearInterval(bootWait);
   if(desk()&&view&&view.t==='n'){
    const sp=(typeof UI!=='undefined'&&UI.startPage)||'mesa';
    if(sp==='notas'||sp==='biblioteca'){
     if(sp==='biblioteca'){B.classList.remove('sbc');
      try{localStorage.setItem('ln:sbc','')}catch(e){}}
     setView('lista');go({t:'all'});renderSidebar();
    }else if(sp==='last'){
     let last=null;try{last=JSON.parse(localStorage.getItem('ln:last')||'null')}catch(e){}
     if(last&&last.nav==='mesa')setView('mesa');
     else if(last&&last.view&&last.view.t==='n'&&last.curId
       &&S.notes.some(n=>n.id===last.curId))openId(last.curId);
     else if(last&&last.view&&['all','f','s','q','d','tr'].includes(last.view.t)){
      setView('lista');go(last.view);renderSidebar()}
     else setView('mesa');
    }else setView('mesa');
   }
   window.__startApplied=true;
   if(window.__saveLast)window.__saveLast();
   syncLayout();
  }else if(tries>100){clearInterval(bootWait);
   window.__startApplied=true;syncLayout()}
 },100);
 syncLayout();
})();
