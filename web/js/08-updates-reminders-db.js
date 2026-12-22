/* NEW18: atualizações automáticas */
const UPD={repo:'rafaelpalvador/notas-locais2',cur:'',latest:null,err:'',busy:false};
const updTok=()=>{try{return localStorage.getItem('ln:ghtok')||''}catch(e){return''}};
const isLnx=!/Android/i.test(navigator.userAgent)&&/Linux|X11/i.test(navigator.userAgent)&&!!AT,isWin=(/Windows/i.test(navigator.userAgent)&&!!AT)||isLnx;
const vNum=v=>String(v||'').replace(/^v/i,'').split('.').map(x=>parseInt(x)||0);
const vNewer=(a,b)=>{const A=vNum(a),B=vNum(b);for(let i=0;i<Math.max(A.length,B.length);i++){if((A[i]||0)!==(B[i]||0))return(A[i]||0)>(B[i]||0)}return false};
(async()=>{try{if(window.__TAURI__&&window.__TAURI__.app&&window.__TAURI__.app.getVersion)UPD.cur=await window.__TAURI__.app.getVersion()}catch(e){}})();
async function updCheck(manual){if(UPD.busy)return;UPD.busy=true;UPD.err='';const t=updTok(),h={'Accept':'application/vnd.github+json','User-Agent':'MarginaliaNotes'};if(t)h.Authorization='Bearer '+t;
 const url='https://api.github.com/repos/'+UPD.repo+'/releases/latest';
 try{let st,body;if(AT){const r=await AT.invoke('http_req',{method:'GET',url,headers:h,body:null});st=r.status;body=new TextDecoder().decode(Uint8Array.from(atob(r.body),c=>c.charCodeAt(0)))}else{const r=await fetch(url,{headers:t?{Authorization:'Bearer '+t,Accept:h.Accept}:{Accept:h.Accept}});st=r.status;body=await r.text()}
  if(st===404)throw new Error(t?'Não encontrei a versão. Confira se o token tem acesso a este repositório.':'O repositório é privado: cole um token do GitHub abaixo.');
  if(st===401||st===403)throw new Error('Token do GitHub inválido ou sem permissão.');if(st>=300)throw new Error('GitHub respondeu '+st);
  const j=JSON.parse(body);UPD.latest={v:j.tag_name,name:j.name,date:j.published_at,exe:(j.assets||[]).find(a=>isLnx?/Linux\.AppImage$/i.test(a.name):/Windows-instalador\.exe$/i.test(a.name)),apk:(j.assets||[]).find(a=>/\.apk$/i.test(a.name))};
  if(manual)toast(UPD.cur&&!vNewer(UPD.latest.v,UPD.cur)?'Você já está na versão mais nova ('+UPD.cur+')':'Versão disponível: '+UPD.latest.v.replace(/^v/,''))}
 catch(e){UPD.err=e.message||String(e);if(manual)toast(UPD.err)}finally{UPD.busy=false;if($('#stm')&&!$('#stm').hidden&&STPG==='atual')stRefresh()}
 if(!manual&&isWin&&UPD.latest&&UPD.cur&&vNewer(UPD.latest.v,UPD.cur))toast('Nova versão '+UPD.latest.v.replace(/^v/,'')+' disponível','Atualizar',()=>updInstall())}
async function updInstall(){if(!isWin){toast('A instalação automática pelo app é no Windows e no Linux (AppImage). No Android use o Obtainium.');return}if(!UPD.latest||!UPD.latest.exe){await updCheck(true);if(!UPD.latest||!UPD.latest.exe)return}
 if(!(await askConfirm('Instalar a versão '+UPD.latest.v.replace(/^v/,'')+' agora? O app fecha, atualiza e abre de novo sozinho. Suas notas não são afetadas.')))return;
 try{if(typeof saveFlush==='function')await saveFlush();else save();toast(isLnx?'Atualizando… o app vai fechar e abrir sozinho em instantes':'Baixando a atualização… o app vai fechar e abrir sozinho');await AT.invoke('update_install',{url:UPD.latest.exe.url,token:updTok()||null,digest:UPD.latest.exe.digest||null})}catch(e){toast('Não foi possível atualizar: '+e)}}
STP.splice(STP.findIndex(p=>p[0]==='sync')+1,0,['atual','Atualizações','<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>']);
const _stPage18=stPage;stPage=function(p){if(p!=='atual')return _stPage18(p);const L=UPD.latest,tok=updTok(),repoUrl='https://github.com/'+UPD.repo,nv=L&&UPD.cur&&vNewer(L.v,UPD.cur);
 return'<h2>Atualizações</h2>'+stRow('Versão instalada',UPD.cur||(AT?'…':'Versão web (atualiza sozinha)'),'')+
  stRow('Versão mais nova no GitHub',UPD.err?'<span style="color:#e5484d">'+esc(UPD.err)+'</span>':L?esc(L.v.replace(/^v/,''))+' · '+new Date(L.date).toLocaleString(loc())+(nv?' — <b>nova!</b>':' — você está em dia'):'Ainda não verificado.',stBtn('updchk','Verificar agora')+(isWin&&nv?stBtn('updins','Atualizar agora','pri'):''))+
  (isWin?stRow('Verificar ao abrir o app','Avisa quando sair uma versão nova e instala com um clique.',stTog('updAuto',ST.updAuto!==false)):'')+
  stRow('Token do GitHub','Necessário enquanto o repositório for privado. Fica só neste aparelho.','<input type="password" id="updtok" placeholder="github_pat_…" value="'+esc(tok)+'" style="width:220px;padding:6px 9px;border-radius:8px;border:1px solid var(--bd);background:var(--bg);color:var(--ink)">'+stBtn('updtoksave','Salvar'))+
  '<h3>Android com Obtainium</h3><p class="mu">No Obtainium: <b>Adicionar app</b> → cole <code>'+esc(repoUrl)+'</code> → em Configurações do Obtainium coloque o mesmo token do GitHub. Ele baixa o <code>Marginalia-Android.apk</code> da versão mais nova e avisa quando sair outra.</p>'+
  '<h3>Links fixos</h3><p class="mu">Sempre a versão mais nova:<br><code>'+esc(repoUrl)+'/releases/latest/download/Marginalia-Android.apk</code><br><code>'+esc(repoUrl)+'/releases/latest/download/Marginalia-Windows-instalador.exe</code><br><code>'+esc(repoUrl)+'/releases/latest/download/Marginalia-Linux.AppImage</code></p>'+'<h3>Pelo terminal</h3><p class="mu">Depois da 1.ª vez (veja o README), basta digitar <code>marginalia-atualizar</code> no terminal do Windows ou do Linux. Ele baixa a versão nova e instala sozinho.</p>'};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#stm [data-sta]');if(!a)return;const k=a.dataset.sta;
 if(k==='updchk'){e.stopPropagation();updCheck(true)}else if(k==='updins'){e.stopPropagation();updInstall()}
 else if(k==='updtoksave'){e.stopPropagation();try{localStorage.setItem('ln:ghtok',$('#updtok').value.trim())}catch(x){}toast('Token salvo');updCheck(true)}},true);
setTimeout(()=>{if(isWin&&ST.updAuto!==false)updCheck(false)},8000);
{const c0=CMDS;CMDS=()=>c0().concat([['Verificar atualizações',()=>{stOpen('atual');updCheck(true)}]])}

/* NEW19: lembretes com notificação (Android agenda no sistema: avisa com o app fechado) */
const ANDR=/Android/i.test(navigator.userAgent)&&!!AT;
let LEMB=[];try{LEMB=JSON.parse(localStorage.getItem('ln:lemb')||'[]')}catch(e){}
const lembSave=()=>{try{localStorage.setItem('ln:lemb',JSON.stringify(LEMB))}catch(e){}};
const lembFmt=t=>{const d=new Date(t),hoje=new Date();const dia=d.toDateString()===hoje.toDateString()?'hoje':(new Date(hoje.getTime()+864e5).toDateString()===d.toDateString()?'amanhã':d.toLocaleDateString(loc(),{day:'2-digit',month:'short'}));return dia+' às '+d.toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'})};
async function lembPerm(){if(AT){try{let ok=await AT.invoke('plugin:notification|is_permission_granted');if(!ok){const r=await AT.invoke('plugin:notification|request_permission');ok=r==='granted'}return ok}catch(e){return false}}
 if(!('Notification' in window))return false;if(Notification.permission==='granted')return true;if(Notification.permission==='denied')return false;try{return(await Notification.requestPermission())==='granted'}catch(e){return false}}
async function lembChannel(){try{await AT.invoke('plugin:notification|create_channel',{id:'marginalia-tasks',name:'Tarefas e lembretes',description:'Avisos de tarefas com data da Marginália',importance:4,visibility:0,vibration:true,lights:true,lightColor:'#8b5cf6'})}catch(e){}}
async function lembSchedule(r){if(!ANDR)return;try{await lembChannel();await AT.invoke('plugin:notification|notify',{options:{id:r.id,title:(r.text||'Lembrete'),body:r.nt?r.nt:'Marginália Notes',largeBody:(r.text||'Lembrete')+(r.nt?'\n'+r.nt:''),summary:'Marginália Notes',channelId:'marginalia-tasks',icon:'ic_stat_marginalia',largeIcon:'ic_notification_large',iconColor:'#8b5cf6',schedule:{at:{date:new Date(r.at).toISOString(),repeating:false,allowWhileIdle:true}},extra:{noteId:r.noteId},autoCancel:true}})}catch(e){console.error('agendar',e);toast('Não consegui agendar no Android: '+e)}}
async function lembCancelSys(r){if(!ANDR)return;try{await AT.invoke('plugin:notification|cancel',{notifications:[r.id]})}catch(e){}}
async function lembAdd(noteId,at,text,line){const n=S.notes.find(x=>x.id===noteId);if(at<=Date.now()+5000){toast('Escolha um horário no futuro');return null}
 const ok=await lembPerm();const r={id:(Date.now()%2000000000)+Math.floor(Math.random()*1000),noteId,at,text:text||('Voltar a: '+(n?n.title:'nota')),nt:n?n.title:'',line:line||'',fired:false};LEMB.push(r);lembSave();await lembSchedule(r);lembBadge();
 toast('⏰ Lembrete '+lembFmt(at)+(ok?'':' — permita as notificações para o aviso aparecer'));if(ANDR&&!localStorage.getItem('ln:lembtip')){localStorage.setItem('ln:lembtip','1');setTimeout(()=>lembTip(),900)}return r}
async function lembDel(id){const r=LEMB.find(x=>x.id===id);if(!r)return;await lembCancelSys(r);LEMB=LEMB.filter(x=>x.id!==id);lembSave();lembBadge()}
function lembOpen(r){if(!S.notes.some(n=>n.id===r.noteId)){toast('A nota deste lembrete não existe mais');return}openId(r.noteId);r.ack=true;lembSave();
 if(r.line)setTimeout(()=>{const v=window.cmView&&cmView();if(!v)return;const i=v.state.doc.toString().indexOf(r.line);if(i>=0){v.dispatch({selection:{anchor:i+r.line.length},scrollIntoView:true});v.focus()}},250)}
function lembFire(r){r.fired=true;lembSave();lembBadge();
 if(!ANDR){if(AT){AT.invoke('plugin:notification|notify',{options:{id:r.id,title:r.text,body:r.nt||'Marginália Notes',channelId:'marginalia-tasks',icon:'ic_stat_marginalia',largeIcon:'ic_notification_large',iconColor:'#8b5cf6',autoCancel:true}}).catch(()=>{})}else{try{if(window.Notification&&Notification.permission==='granted'){const nt=new Notification('⏰ '+r.text,{body:r.nt?'Nota: '+r.nt:'',tag:'lemb'+r.id});nt.onclick=()=>{window.focus();lembOpen(r)}}}catch(e){}}}
 toast('⏰ '+r.text,'Abrir',()=>lembOpen(r));try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}}
setInterval(()=>{const t=Date.now();LEMB.filter(r=>!r.fired&&r.at<=t).forEach(lembFire);/* limpa antigos */const old=LEMB.length;LEMB=LEMB.filter(r=>!r.fired||t-r.at<7*864e5);if(LEMB.length!==old)lembSave()},15000);
/* ao abrir o app: reagenda (o Android apaga alarmes ao reiniciar) e mostra o que disparou enquanto estava fechado */
setTimeout(async()=>{const t=Date.now();if(ANDR)for(const r of LEMB.filter(x=>!x.fired&&x.at>t))await lembSchedule(r);
 const miss=LEMB.filter(r=>!r.fired&&r.at<=t);miss.forEach(r=>{r.fired=true;r.missed=true});lembSave();const rec=LEMB.filter(r=>r.fired&&!r.ack&&t-r.at<3*36e5).sort((a,b)=>b.at-a.at)[0];
 if(rec)toast('⏰ '+rec.text+' ('+lembFmt(rec.at)+')','Abrir nota',()=>lembOpen(rec));lembBadge();
 try{const core=window.__TAURI__&&window.__TAURI__.core;if(core&&core.addPluginListener)await core.addPluginListener('notification','actionPerformed',ev=>{const id=ev&&ev.notification&&(ev.notification.extra||{}).noteId;const r=LEMB.find(x=>x.noteId===id&&x.fired)||LEMB.find(x=>x.noteId===id);if(r)lembOpen(r);else if(id)openId(id)})}catch(e){}},1500);
/* ---------- interface ---------- */
function lembBadge(){const n=cur(),b=$('#remb');if(!b)return;const k=n?LEMB.filter(r=>r.noteId===n.id&&!r.fired).length:0;b.innerHTML='⏰'+(k?'<sup>'+k+'</sup>':'');b.title=k?k+' lembrete(s) nesta nota':'Lembrar de voltar a esta nota';b.classList.toggle('on',k>0)}
(function(){const w=$('#tdw');if(w)w.insertAdjacentHTML('beforebegin','<button class="cvbtn" id="remb" title="Lembrar">⏰</button>');
 const ft=$('#ft'),att=ft&&ft.querySelector('[data-c="att"]');if(att)att.insertAdjacentHTML('beforebegin','<button data-c="rem" class="ji" title="Lembrete para esta tarefa ou nota" aria-label="Lembrete"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M5 4L2.5 6.5M19 4l2.5 2.5"/></svg></button>')})();
HDK.push(['rem','Botão Lembrar (⏰)','#remb']);
const _show19=show;show=function(){const r=_show19.apply(this,arguments);try{lembBadge()}catch(e){}return r};
function lembDialog(pref){const n=cur();if(!n)return;const v=window.cmView&&cmView();let line='',txt='';
 if(pref&&pref.task&&v){const ln=v.state.doc.lineAt(v.state.selection.main.head),m=ln.text.match(/^\s*[-*+]\s\[[ xX]\]\s+(.*)$/);if(m){line=ln.text.trim();txt=m[1].replace(/@\d{4}-\d{2}-\d{2}(\s+\d{1,2}:\d{2})?/g,'').trim()}else if(ln.text.trim()&&!/^#/.test(ln.text)){line=ln.text.trim().slice(0,120);txt=line.replace(/^[-*+>\s]+/,'').slice(0,80)}}
 const d=new Date(),pad=x=>String(x).padStart(2,'0'),def=new Date(Date.now()+36e5),dv=def.getFullYear()+'-'+pad(def.getMonth()+1)+'-'+pad(def.getDate())+'T'+pad(def.getHours())+':'+pad(def.getMinutes());
 const at18=new Date();at18.setHours(18,0,0,0);const am9=new Date(Date.now()+864e5);am9.setHours(9,0,0,0);const P=[['15 min',15*6e4],['30 min',30*6e4],['1 hora',36e5],['2 horas',72e5]];if(at18>d)P.push(['Hoje 18h',at18.getTime()-d.getTime()]);P.push(['Amanhã 9h',am9.getTime()-d.getTime()]);
 const mine=LEMB.filter(r=>r.noteId===n.id&&!r.fired).sort((a,b)=>a.at-b.at);
 const m=modal('remd','<div class="teh"><b>⏰ Lembrete</b><button data-remx aria-label="Fechar">×</button></div><label class="kbf">Mensagem do aviso<input id="remt" value="'+esc(txt||('Voltar a: '+n.title))+'"></label><input type="hidden" id="reml" value="'+esc(line)+'">'+
  '<div class="remp">'+P.map(([l,ms])=>'<button data-remq="'+ms+'">'+l+'</button>').join('')+'</div><div class="remc"><input type="datetime-local" id="remdt" value="'+dv+'"><button id="remok" class="pri">Agendar</button></div>'+
  (mine.length?'<div class="reml"><b>Lembretes desta nota</b>'+mine.map(r=>'<div class="remi"><span>'+esc(lembFmt(r.at))+' — '+esc(r.text)+'</span><button data-remdel="'+r.id+'" title="Cancelar" aria-label="Cancelar">×</button></div>').join('')+'</div>':'')+
  '<small class="mu">'+(ANDR?'O aviso chega mesmo com o app fechado normalmente. Não force a paragem pelo App info, o Android cancela os alarmes nesse estado. No Honor, deixe o app rodar em segundo plano (Bateria → Inicialização de apps) para não atrasar.':AT?'No computador o aviso aparece enquanto o app estiver aberto (pode estar minimizado).':'Na versão web o aviso aparece enquanto a página estiver aberta.')+'</small>');
 setTimeout(()=>{const t=$('#remt');t&&t.focus();t&&t.select()},30)}
document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;let b;
 if(t.closest('#remb')){e.stopPropagation();lembDialog({task:false});return}
 if(t.closest('[data-remx]')){$('#remd').hidden=true;return}
 if(b=t.closest('[data-remq]')){e.stopPropagation();const n=cur();if(!n)return;$('#remd').hidden=true;await lembAdd(n.id,Date.now()+(+b.dataset.remq),$('#remt').value.trim(),$('#reml').value);return}
 if(t.id==='remok'){e.stopPropagation();const n=cur(),v=$('#remdt').value;if(!n||!v)return;const at=new Date(v).getTime();const r=await lembAdd(n.id,at,$('#remt').value.trim(),$('#reml').value);if(r)$('#remd').hidden=true;return}
 if(b=t.closest('[data-remdel]')){e.stopPropagation();await lembDel(+b.dataset.remdel);if($('#remd')&&!$('#remd').hidden)lembDialog({});if($('#stm')&&!$('#stm').hidden&&STPG==='lemb')stRefresh();return}
 if(t.id==='remtest'){e.stopPropagation();const n=cur()||S.notes[0];if(!n){toast('Crie uma nota primeiro');return}await lembAdd(n.id,Date.now()+12000,'Teste do Marginália Notes');return}
 if(t.id==='remtip'){e.stopPropagation();lembTip()}},true);
document.addEventListener('keydown',e=>{if(e.target.id==='remt'&&e.key==='Enter'){e.preventDefault();$('#remok').click()}});
const _cmd19=cmd;cmd=function(c){if(c==='rem'){lembDialog({task:true});return}return _cmd19.apply(this,arguments)};
{const c0=CMDS;CMDS=()=>c0().concat([['Lembrete para esta nota…',()=>lembDialog({task:true})]])}
/* menu ⋯ da nota */
const _nmItems19=nmItems;nmItems=function(n){const G=_nmItems19(n);G[0].push({k:'hist',l:'Lembrar de voltar…',a:'rem'});return G};
const _nmDo19=nmDo;nmDo=function(a,n){if(a==='rem'){openId(n.id);setTimeout(()=>lembDialog({}),80);return}return _nmDo19.apply(this,arguments)};
function lembTip(){modal('remtipm','<div class="teh"><b>Para os avisos chegarem na hora (Honor)</b><button data-remtx aria-label="Fechar">×</button></div><ol class="remtipl"><li>Abra <b>Configurações do celular → Apps → Marginália Notes → Notificações</b> e deixe ligadas, incluindo o canal <b>Tarefas e lembretes</b>.</li><li>Em <b>Configurações → Bateria → Inicialização de apps</b>, desligue \"Gerenciar automaticamente\" para a Marginália e ligue os três: <b>Inicialização automática</b>, <b>Inicialização secundária</b> e <b>Executar em segundo plano</b>.</li><li>Em <b>Configurações → Apps → Acesso especial → Alarmes e lembretes</b>, permita a Marginália.</li><li><b>Não force a paragem pelo App info:</b> o Android cancela os alarmes de um app forçado a parar e nenhum aviso chega até abrir o app de novo. Para testar, feche normalmente ou tire dos recentes, sem forçar paragem.</li><li>Depois use <b>Testar notificação</b> em Configurações → Lembretes e feche o app normalmente: o aviso deve chegar em ~12 segundos.</li></ol>');}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-remtx]'))$('#remtipm').hidden=true});
/* página nas configurações */
STP.splice(STP.findIndex(p=>p[0]==='sync'),0,['lemb','Lembretes','<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M5 4L2.5 6.5M19 4l2.5 2.5"/>']);
const _stPage19=stPage;stPage=function(p){if(p!=='lemb')return _stPage19(p);const up=LEMB.filter(r=>!r.fired).sort((a,b)=>a.at-b.at);
 return'<h2>Lembretes</h2><p class="mu">'+(ANDR?'Os avisos são entregues pelo Android, mesmo com o app fechado normalmente. Forçar a paragem pelo App info cancela os alarmes até abrir o app de novo.':'Os avisos aparecem enquanto o app estiver aberto.')+'</p>'+stRow('Testar notificação','Agenda um aviso para daqui a 12 segundos.','<button class="stb" id="remtest">Testar</button>'+(ANDR?'<button class="stb" id="remtip">Dicas para o Honor</button>':''))+
  '<h3>Próximos</h3>'+(up.length?'<div class="stl">'+up.map(r=>{const n=S.notes.find(x=>x.id===r.noteId);return'<div class="sti"><span class="stn"><b>'+esc(lembFmt(r.at))+'</b> — '+esc(r.text)+(n?' <small class="mu">('+esc(n.title)+')</small>':'')+'</span><button class="stb" data-remdel="'+r.id+'">Cancelar</button></div>'}).join('')+'</div>':'<p class="mu">Nenhum lembrete agendado. Use o botão ⏰ no topo da nota ou na barra de formatação.</p>')};

/* NEW20: arrastar notas e pastas com o mouse sem depender do arrastar nativo (que o app do Windows bloqueia) */
(function(){let st=null,drag=null,ghost=null,tgt=null,pos='in',noClick=false;
 const SRC='#fl .tn[data-id],#fl .fr[data-fd],#lv .cd[data-id],#sb .it[data-id]',SKIP='button,input,select,textarea,a,.fco,.nmo,.fx,.fnn,.fmv,.tdc2,.sbg';
 document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest(SRC))e.preventDefault()},true);
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;const el=e.target.closest&&e.target.closest(SRC);if(!el||e.target.closest(SKIP))return;
  st={el,x:e.clientX,y:e.clientY,id:el.dataset.id||null,fd:el.dataset.fd||null}},true);
 const clear=()=>{document.querySelectorAll('.dz,.dz-b,.dz-a').forEach(x=>x.classList.remove('dz','dz-b','dz-a'))};
 document.addEventListener('pointermove',e=>{if(!st)return;if(!drag){if(Math.hypot(e.clientX-st.x,e.clientY-st.y)<6)return;
   drag=st;ghost=document.createElement('div');ghost.id='dragg';const n=drag.id&&S.notes.find(x=>x.id===drag.id);ghost.textContent=(drag.fd?'📁 '+basn(drag.fd):'📄 '+(n?n.title:''));document.body.appendChild(ghost);document.body.classList.add('pdrag');drag.el.classList.add('dragsrc');getSelection().removeAllRanges()}
  e.preventDefault();ghost.style.left=(e.clientX+14)+'px';ghost.style.top=(e.clientY+10)+'px';
  const u=document.elementFromPoint(e.clientX,e.clientY),t=u&&u.closest&&u.closest('#fl .it[data-f],#fl [data-all]');clear();tgt=null;
  if(t&&!(drag.fd&&t.dataset.f===drag.fd)){tgt=t;if(drag.fd&&!t.dataset.all){const r=t.getBoundingClientRect(),y=(e.clientY-r.top)/(r.height||1);pos=y<.25?'before':y>.75?'after':'in';t.classList.add(pos==='in'?'dz':pos==='before'?'dz-b':'dz-a')}else{pos='in';t.classList.add('dz')}}
  const sb=$('#sb'),R=sb.getBoundingClientRect();if(e.clientX<R.right){if(e.clientY<R.top+50)sb.scrollTop-=12;else if(e.clientY>R.bottom-50)sb.scrollTop+=12}},true);
 const end=e=>{const d=drag,t=tgt,p=pos;st=null;if(!d)return;drag=null;tgt=null;clear();ghost&&ghost.remove();ghost=null;document.body.classList.remove('pdrag');d.el.classList.remove('dragsrc');noClick=true;setTimeout(()=>noClick=false,60);
  if(!t||e.type==='pointercancel')return;const f=t.dataset.all?'':t.dataset.f;
  if(d.fd){dropFolder(d.fd,f,t.dataset.all?'in':p)}else if(d.id){const ids=(typeof SELN!=='undefined'&&SELN.size>1&&SELN.has(d.id))?[...SELN]:[d.id];
   if(ids.length>1){ids.forEach(id=>{const n=S.notes.find(x=>x.id===id);if(n&&n.folder!==f){n.folder=f;n.updated=now();persistNew(n)}});save();SELN.clear();selPaint();renderSB();if(view.t!=='n')go(view);toast(ids.length+' notas movidas para '+(f||'a raiz'))}
   else moveNote(d.id,f)}};
 document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true);
 document.addEventListener('click',e=>{if(noClick){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();noClick=false}},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){tgt=null;end({type:'pointercancel'})}})})();

/* NEW21: correções do celular */
window.HDR21=1;window.TD21=1;
/* ---------- 1) cabeçalho: some pelo gesto do dedo e quando o teclado abre (sem depender da rolagem, que gerava vaivém) ---------- */
(function(){const B=document.body,mq=matchMedia('(max-width:760px)');let y0=null,last=0,acc=0,lock=0,maxH=innerHeight;
 const set=h=>{if(Date.now()<lock||B.classList.contains('stnohdr'))return;if(h===B.classList.contains('hdh'))return;B.classList.toggle('hdh',h);lock=Date.now()+380;acc=0};
 const scr=()=>{const v=window.cmView&&cmView();if(document.body.dataset.m!=='read'&&v&&v.scrollDOM.offsetParent)return v.scrollDOM;return document.querySelector('#pdfr .pv2')||$('#pv')};
 document.addEventListener('touchstart',e=>{if(!mq.matches)return;const t=e.target;if(!t.closest||!t.closest('#ew,#pdfr,#lv'))return;y0=e.touches[0].clientY;last=y0;acc=0},{passive:true});
 document.addEventListener('touchmove',e=>{if(y0==null||!mq.matches)return;const y=e.touches[0].clientY,d=last-y;last=y;acc=(acc>=0)===(d>=0)?acc+d:d;
  if(acc>42)set(true);else if(acc<-70){const s=scr();if(!s||s.scrollTop<40||acc<-140)set(false)}},{passive:true});
 document.addEventListener('touchend',()=>{y0=null},{passive:true});
 /* teclado aberto = mais espaço para escrever */
 const vv=window.visualViewport;const kbCheck=()=>{const ih=innerHeight,vh=vv?vv.height:ih;if(!document.activeElement||!document.activeElement.closest||!document.activeElement.closest('input,textarea,[contenteditable="true"],.cm-content'))maxH=Math.max(maxH,ih);
  const open=mq.matches&&(ih<maxH*.8||vh<ih*.8),kb=vv?Math.max(0,ih-vv.height-vv.offsetTop):0;B.style.setProperty('--kb',kb+'px');
  if(open!==B.classList.contains('kbo')){B.classList.toggle('kbo',open);const ae=document.activeElement;if(open&&ae&&ae.closest&&ae.closest('#cmw,#pv'))set(true);else if(!open)set(false)}};
 addEventListener('resize',kbCheck);if(vv){vv.addEventListener('resize',kbCheck);vv.addEventListener('scroll',kbCheck)}addEventListener('orientationchange',()=>{maxH=0;setTimeout(()=>{maxH=innerHeight;kbCheck()},500)});
 document.addEventListener('focusin',e=>{if(mq.matches&&e.target.closest&&e.target.closest('#cmw')&&B.classList.contains('kbo'))set(true)});
 const _go21=go;go=function(){B.classList.remove('hdh');return _go21.apply(this,arguments)}})();
/* ---------- 2) sair de blocos de código ---------- */
function codeAt(st,pos){let n=CM.syntaxTree(st).resolveInner(pos,-1);while(n&&n.name!=='FencedCode')n=n.parent;if(!n)return null;const l1=st.doc.lineAt(n.from),lz=st.doc.lineAt(n.to);
 if(/^(draw|pdf|kanban|canvas|mermaid|audio|locked|db|dbschema)\b/.test(l1.text.replace(/^\s*(`{3,}|~{3,})\s*/,'')))return null;return{from:n.from,to:n.to,open:l1,close:/^\s*(`{3,}|~{3,})\s*$/.test(lz.text)&&lz.number>l1.number?lz:null}}
function codeExit(v,dropEmpty){const st=v.state,r=st.selection.main,c=codeAt(st,r.head);if(!c)return false;const doc=st.doc,ln=doc.lineAt(r.head);let ch=[],end;
 if(!c.close){ch.push({from:doc.length,insert:(doc.sliceString(doc.length-1)==='\n'?'':'\n')+'```\n'});v.dispatch({changes:ch,selection:{anchor:doc.length+(doc.sliceString(doc.length-1)==='\n'?4:5)},scrollIntoView:true});return true}
 if(ln.number===c.close.number)return false;
 let cut=0;if(dropEmpty&&!ln.text.trim()&&ln.number===c.close.number-1&&ln.number>c.open.number+1){ch.push({from:ln.from-1,to:ln.to});cut=ln.to-ln.from+1}
 const nx=c.close.number<doc.lines?doc.line(c.close.number+1):null;
 if(nx&&!nx.text.trim()){v.dispatch({changes:ch,selection:{anchor:nx.from-cut},scrollIntoView:true})}else{ch.push({from:c.close.to,insert:'\n'});v.dispatch({changes:ch,selection:{anchor:c.close.to+1-cut},scrollIntoView:true})}return true}
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const v=window.cmView&&cmView();if(!v||!e.target.closest||!e.target.closest('#cmw .cm-content'))return;
 const st=v.state,r=st.selection.main;if(!r.empty)return;const c=codeAt(st,r.head);if(!c)return;const ln=st.doc.lineAt(r.head);
 if(e.shiftKey||e.ctrlKey||e.metaKey){if(codeExit(v,false)){e.preventDefault();e.stopPropagation()}return}
 /* Enter numa linha vazia no fim do bloco = sair do bloco */
 if(!ln.text.trim()&&(!c.close||ln.number===c.close.number-1)&&ln.number>c.open.number+1){if(codeExit(v,true)){e.preventDefault();e.stopPropagation()}}},true);
/* toque/clique abaixo do fim da nota: cria uma linha livre fora de blocos */
document.addEventListener('pointerdown',e=>{const v=window.cmView&&cmView();if(!v||!e.target.closest||!e.target.closest('#cmw'))return;if(e.target.closest('.cm-line,.cm-blk,button,input'))return;
 const doc=v.state.doc,last=doc.line(doc.lines),co=v.coordsAtPos(last.to);if(!co||e.clientY<=co.bottom+4)return;e.preventDefault();
 const inCode=!!codeAt(v.state,last.to),needs=last.text.trim()!==''||inCode;const ch=needs?[{from:doc.length,insert:'\n'}]:[];v.dispatch({changes:ch,selection:{anchor:doc.length+(needs?1:0)},scrollIntoView:true});v.focus()},true);
/* ---------- 3) arrastar notas com o dedo: segure e arraste; segure e solte = selecionar ---------- */
(function(){const SRC='#fl .tn[data-id],#fl .fr[data-fd],#lv .cd[data-id],#sb .it[data-id]',SKIP='button,input,select,textarea,a,.fco,.nmo,.fx,.fnn,.fmv,.tdc2,.sbg';
 let st=null,tm=null,drag=false,ghost=null,tgt=null,pos='in',eat=false;
 const clear=()=>document.querySelectorAll('.dz,.dz-b,.dz-a').forEach(x=>x.classList.remove('dz','dz-b','dz-a'));
 document.addEventListener('touchstart',e=>{window.__lastTouch=Date.now();const el=e.target.closest&&e.target.closest(SRC);if(!el||e.target.closest(SKIP)||e.touches.length>1)return;const t=e.touches[0];
  st={el,x:t.clientX,y:t.clientY,id:el.dataset.id||null,fd:el.dataset.fd||null,armed:false};clearTimeout(tm);tm=setTimeout(()=>{if(!st)return;st.armed=true;el.classList.add('tdarm');try{navigator.vibrate&&navigator.vibrate(18)}catch(x){}},430)},{passive:true,capture:true});
 document.addEventListener('touchmove',e=>{if(!st)return;const t=e.touches[0],dx=t.clientX-st.x,dy=t.clientY-st.y;
  if(!st.armed){if(Math.hypot(dx,dy)>10){clearTimeout(tm);st=null}return}
  e.preventDefault();if(!drag&&Math.hypot(dx,dy)>6){drag=true;ghost=document.createElement('div');ghost.id='dragg';const n=st.id&&S.notes.find(x=>x.id===st.id);ghost.textContent=st.fd?'📁 '+basn(st.fd):'📄 '+(n?n.title:'');document.body.appendChild(ghost);document.body.classList.add('pdrag');st.el.classList.add('dragsrc')}
  if(!drag)return;ghost.style.left=Math.min(innerWidth-180,t.clientX+12)+'px';ghost.style.top=(t.clientY-44)+'px';const u=document.elementFromPoint(t.clientX,t.clientY),g=u&&u.closest&&u.closest('#fl .it[data-f],#fl [data-all]');clear();tgt=null;
  if(g&&!(st.fd&&g.dataset.f===st.fd)){tgt=g;if(st.fd&&!g.dataset.all){const r=g.getBoundingClientRect(),y=(t.clientY-r.top)/(r.height||1);pos=y<.25?'before':y>.75?'after':'in';g.classList.add(pos==='in'?'dz':pos==='before'?'dz-b':'dz-a')}else{pos='in';g.classList.add('dz')}}
  const sb=$('#sb'),R=sb.getBoundingClientRect();if(t.clientY<R.top+60)sb.scrollTop-=10;else if(t.clientY>R.bottom-60)sb.scrollTop+=10},{passive:false,capture:true});
 const fin=cancel=>{clearTimeout(tm);const s=st,d=drag,g=tgt,p=pos;st=null;drag=false;tgt=null;clear();if(ghost){ghost.remove();ghost=null}document.body.classList.remove('pdrag');if(!s)return;s.el.classList.remove('tdarm','dragsrc');
  if(!s.armed)return;eat=true;window.__eat21=1;setTimeout(()=>{eat=false;window.__eat21=0},450);const sbo=$('#sb').classList.contains('open'),keep=()=>{if(sbo)setTimeout(()=>$('#sb').classList.add('open'),30)};
  if(!d)return;
  if(cancel||!g)return;const f=g.dataset.all?'':g.dataset.f;if(s.fd){dropFolder(s.fd,f,g.dataset.all?'in':p);keep()}else if(s.id){const ids=SELN.size>1&&SELN.has(s.id)?[...SELN]:[s.id];if(ids.length>1){ids.forEach(id=>{const n=S.notes.find(x=>x.id===id);if(n&&n.folder!==f){n.folder=f;n.updated=now();persistNew(n)}});save();SELN.clear();selPaint();renderSB();toast(ids.length+' notas movidas')}else moveNote(s.id,f)}keep()};
 document.addEventListener('touchend',()=>fin(false),{capture:true});document.addEventListener('touchcancel',()=>fin(true),{capture:true});
 document.addEventListener('click',e=>{if(eat&&e.target.closest&&e.target.closest(SRC)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}},true);
 /* o "segurar" do Android não abre o menu de contexto em cima da seleção */
 window.addEventListener('contextmenu',e=>{if(Date.now()-(window.__lastTouch||0)<1500&&e.target.closest&&e.target.closest(SRC)){e.preventDefault();e.stopImmediatePropagation()}},true)})();

/* NEW22: bancos de dados (como no Logseq): campos tipados, tabela / quadro / lista, edição no lugar, bloco embutido */
const DBT={text:'Texto',number:'Número',date:'Data',check:'Caixa',select:'Seleção',multi:'Várias opções',url:'Link',note:'Nota'};
const DBTPL={livros:['📚 Livros',[{k:'Autor',t:'text'},{k:'Status',t:'select',o:['Quero ler','Lendo','Lido']},{k:'Nota',t:'number'},{k:'Gêneros',t:'multi',o:['Romance','Técnico','Biografia','Ficção']},{k:'Terminei em',t:'date'}],'Status'],
 projetos:['🚀 Projetos',[{k:'Status',t:'select',o:['Ideia','Em andamento','Pausado','Concluído']},{k:'Prazo',t:'date'},{k:'Prioridade',t:'select',o:['Alta','Média','Baixa']},{k:'Link',t:'url'}],'Status'],
 contatos:['👤 Contatos',[{k:'Telefone',t:'text'},{k:'E-mail',t:'text'},{k:'Empresa',t:'text'},{k:'Aniversário',t:'date'}],''],
 tarefas:['✅ Tarefas',[{k:'Feito',t:'check'},{k:'Prazo',t:'date'},{k:'Status',t:'select',o:['A fazer','Fazendo','Feito']},{k:'Projeto',t:'note'}],'Status'],vazio:['Em branco',[{k:'Status',t:'select',o:['A fazer','Fazendo','Feito']}],'Status']};
const OPC=['#e8901a','#3b82f6','#16a34a','#dc2626','#9333ea','#0891b2','#ca8a04','#db2777'];
const isDbNote=n=>!!n&&(n.props||{}).tipo==='db';
const dbSlug=t=>nz(String(t||'').replace(/^[^\p{L}\d]+/u,'').trim()).replace(/\s+/g,'-');
function dbSchema(n){const m=String(n.body||'').match(/```dbschema\n([\s\S]*?)\n```/);let j={};try{j=m?JSON.parse(m[1]):{}}catch(e){}j.fields=Array.isArray(j.fields)?j.fields:[];j.view=j.view||'table';j.sort=j.sort||{k:'',d:1};return j}
function dbSave(db,j){const blk='```dbschema\n'+JSON.stringify(j)+'\n```';db.body=/```dbschema\n[\s\S]*?\n```/.test(db.body)?db.body.replace(/```dbschema\n[\s\S]*?\n```/,()=>blk):'# '+db.title+'\n\n'+blk+'\n';db.updated=now();persistNew(db);save()}
const dbList=()=>S.notes.filter(isDbNote).sort((a,b)=>a.title.localeCompare(b.title));
const inDb=(n,db)=>!isDbNote(n)&&(String((n.props||{}).banco||'').split(',').includes(db.id)||tagsOf(n).includes(dbSlug(db.title)));
const dbRecs=db=>S.notes.filter(n=>inDb(n,db));
const dbOf=n=>dbList().filter(db=>inDb(n,db));
RES.push('banco');
const optColor=(f,v)=>{const i=(f.o||[]).indexOf(v);return OPC[(i<0?0:i)%OPC.length]};
const chip=(f,v)=>'<span class="dbchip" style="--cc:'+optColor(f,v)+'">'+esc(v)+'</span>';
function dbCell(f,rec,db){const v=String((rec.props||{})[f.k]??''),a='data-rid="'+rec.id+'" data-fk="'+esc(f.k)+'"';
 switch(f.t){case'number':return'<input class="dbin" type="number" step="any" '+a+' value="'+esc(v)+'">';
 case'date':return'<input class="dbin" type="date" '+a+' value="'+esc(v.slice(0,10))+'">';
 case'check':return'<input class="dbck" type="checkbox" '+a+(v==='true'||v==='1'||v==='x'?' checked':'')+'>';
 case'select':return'<select class="dbin dbsel" '+a+' style="--cc:'+(v?optColor(f,v):'var(--mu)')+'"><option value="">—</option>'+(f.o||[]).map(o=>'<option'+(o===v?' selected':'')+'>'+esc(o)+'</option>').join('')+'<option value="\u0001">+ Nova opção…</option></select>';
 case'multi':{const vs=v?v.split(',').map(x=>x.trim()).filter(Boolean):[];return'<button class="dbmul" '+a+'>'+(vs.length?vs.map(x=>chip(f,x)).join(''):'<span class="mu">—</span>')+'</button>'}
 case'url':return'<span class="dburl"><input class="dbin" type="url" '+a+' value="'+esc(v)+'" placeholder="https://">'+(/^(https?:|mailto:)/i.test(v.trim())?'<a href="'+esc(v.trim())+'" target="_blank" rel="noopener noreferrer" title="Abrir link">↗</a>':'')+'</span>';
 case'note':return'<span class="dbnote"><input class="dbin" list="dbnl" '+a+' value="'+esc(v)+'" placeholder="Nota…">'+(v?'<button class="dbgo" data-gonote="'+esc(v)+'" title="Abrir nota">↗</button>':'')+'</span>';
 default:return'<input class="dbin" '+a+' value="'+esc(v)+'">'}}
function dbRows(db,j,q){let rs=dbRecs(db);q=nz(q||'');if(q)rs=rs.filter(r=>nz(r.title+' '+j.fields.map(f=>(r.props||{})[f.k]||'').join(' ')).includes(q));
 const k=j.sort.k,d=j.sort.d||1;if(k){const g=r=>k==='__t'?nz(r.title):k==='__u'?r.updated:String((r.props||{})[k]??'');const num=j.fields.find(f=>f.k===k&&f.t==='number');rs.sort((a,b)=>{let x=g(a),y=g(b);if(num){x=parseFloat(x)||0;y=parseFloat(y)||0}return(x<y?-1:x>y?1:0)*d})}else rs.sort((a,b)=>b.updated.localeCompare(a.updated));return rs}
function dbView(db,opt){opt=opt||{};const j=dbSchema(db),view=opt.view||j.view||'table',q=opt.q||'',rs=dbRows(db,j,q),gf=j.fields.find(f=>f.k===j.group&&f.t==='select')||j.fields.find(f=>f.t==='select');
 const ar=k=>j.sort.k===k?(j.sort.d>0?' ↑':' ↓'):'';let h='';
 if(view==='table'){h='<div class="dbtw"><table class="dbt2"><thead><tr><th data-dbsort="__t">Nome'+ar('__t')+'</th>'+j.fields.map(f=>'<th data-dbsort="'+esc(f.k)+'"><span class="dbty">'+({text:'Aa',number:'#',date:'📅',check:'☑',select:'◉',multi:'☰',url:'🔗',note:'↗'}[f.t]||'')+'</span>'+esc(f.k)+ar(f.k)+'</th>').join('')+'<th class="dbadd"><button data-dbfields="'+db.id+'" title="Campos" aria-label="Campos">+</button></th></tr></thead><tbody>'+
  rs.map(r=>'<tr data-rid="'+r.id+'"><td class="dbtt"><input class="dbtit" data-rid="'+r.id+'" value="'+esc(r.title)+'"><button class="dbopen" data-open="'+r.id+'" title="Abrir nota" aria-label="Abrir nota">↗</button></td>'+j.fields.map(f=>'<td>'+dbCell(f,r,db)+'</td>').join('')+'<td class="dbrx"><button data-dbdel="'+r.id+'" title="Apagar" aria-label="Apagar">×</button></td></tr>').join('')+
  '</tbody></table></div><button class="dbnew" data-dbnew="'+db.id+'">+ Nova entrada</button>'}
 else if(view==='board'){const cols=gf?(gf.o||[]).concat(['']):[''];h='<div class="dbb">'+cols.map(c=>{const it=rs.filter(r=>gf?String((r.props||{})[gf.k]||'')===c||(c===''&&!(gf.o||[]).includes(String((r.props||{})[gf.k]||''))):true);
   return'<div class="dbcol" data-col="'+esc(c)+'"><div class="dbch">'+(c?chip(gf,c):'<span class="mu">Sem '+(gf?esc(gf.k):'grupo')+'</span>')+'<small>'+it.length+'</small></div>'+it.map(r=>'<div class="dbcard" data-rid="'+r.id+'"><span class="dbgr" title="Arrastar">⠿</span><b data-open="'+r.id+'">'+esc(r.title)+'</b>'+j.fields.filter(f=>f!==gf&&(r.props||{})[f.k]).slice(0,3).map(f=>'<div class="dbcf"><span class="mu">'+esc(f.k)+'</span> '+(f.t==='select'||f.t==='multi'?String(r.props[f.k]).split(',').map(x=>chip(f,x.trim())).join(''):f.t==='check'?'✔':esc(r.props[f.k]))+'</div>').join('')+'</div>').join('')+'<button class="dbnew sm" data-dbnew="'+db.id+'" data-val="'+esc(c)+'">+ Nova</button></div>'}).join('')+'</div>';if(!gf)h='<p class="mu">Para ver em quadro, crie um campo do tipo Seleção.</p>'+h}
 else{h='<div class="dbl">'+rs.map(r=>'<div class="dbli" data-rid="'+r.id+'"><div class="dblh"><input class="dbtit" data-rid="'+r.id+'" value="'+esc(r.title)+'"><button class="dbopen" data-open="'+r.id+'" aria-label="Abrir nota">↗</button></div>'+j.fields.map(f=>'<label class="dblf"><span>'+esc(f.k)+'</span>'+dbCell(f,r,db)+'</label>').join('')+'</div>').join('')+'</div><button class="dbnew" data-dbnew="'+db.id+'">+ Nova entrada</button>'}
 if(!rs.length&&view!=='board')h='<p class="mu dbempty">'+(q?'Nada encontrado.':'Ainda não há entradas. Toque em “+ Nova entrada”, ou marque qualquer nota com #'+esc(dbSlug(db.title))+'.')+'</p>'+h;
 return h}
function dbHead(db,embed){const j=dbSchema(db);return'<div class="dbhd">'+(embed?'<b class="dbname" data-open="'+db.id+'">🗃 '+esc(db.title)+'</b>':'')+'<div class="seg dbvs">'+[['table','Tabela'],['board','Quadro'],['list','Lista']].map(([k,l])=>'<button data-dbview="'+k+'" data-db="'+db.id+'"'+(j.view===k?' class="on"':'')+'>'+l+'</button>').join('')+'</div>'+
 '<input class="dbq" data-db="'+db.id+'" placeholder="Filtrar…" aria-label="Filtrar">'+(j.view==='board'?'<select class="dbgrp" data-db="'+db.id+'" aria-label="Agrupar por">'+j.fields.filter(f=>f.t==='select').map(f=>'<option'+(f.k===j.group?' selected':'')+'>'+esc(f.k)+'</option>').join('')+'</select>':'')+'<button class="stb" data-dbfields="'+db.id+'">⚙ Campos</button><span class="mu dbcount">'+dbRecs(db).length+' entradas</span></div>'}
const dbFind=key=>{const k=String(key||'').trim();return dbList().find(d=>d.id===k)||dbList().find(d=>nz(d.title)===nz(k))||dbList().find(d=>dbSlug(d.title)===dbSlug(k))};
function dbNoteList(){let dl=$('#dbnl');if(!dl){dl=document.createElement('datalist');dl.id='dbnl';document.body.appendChild(dl)}dl.innerHTML=S.notes.filter(n=>!isDbNote(n)).slice(0,400).map(n=>'<option value="'+esc(n.title)+'">').join('')}
const DBQ={};
function dbRender(){dbNoteList();const n=cur(),R=$('#dbr');if(R&&isDbNote(n)&&document.body.classList.contains('dbmode')){const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('#dbr')&&ae.matches('input:not([type=checkbox]),textarea'))return;
  R.innerHTML='<div class="dbtop"><h1>🗃 <input class="dbtitle" value="'+esc(n.title)+'" aria-label="Nome do banco"></h1>'+dbHead(n)+'</div><div class="dbbody">'+dbView(n,{q:DBQ[n.id]||''})+'</div>';const qi=R.querySelector('.dbq');if(qi)qi.value=DBQ[n.id]||''}
 document.querySelectorAll('.dbe[data-db]').forEach(el=>{const ae=document.activeElement;if(ae&&el.contains(ae)&&ae.matches('input:not([type=checkbox])'))return;const db=dbFind(el.dataset.db);
  el.innerHTML=db?dbHead(db,true)+'<div class="dbbody">'+dbView(db,{q:DBQ[db.id]||'',view:dbSchema(db).view==='board'&&innerWidth<600?'list':undefined})+'</div>':'<p class="mu">Banco de dados “'+esc(el.dataset.db)+'” não encontrado.</p>'})}
function dbSetVal(rid,k,v){const r=S.notes.find(x=>x.id===rid);if(!r)return;r.props=r.props||{};if(v===''||v==null)delete r.props[k];else r.props[k]=v;r.updated=now();persistNew(r);save();if(r.id===curId&&!isDbNote(r))renderPr()}
async function dbNew(db,val){const j=dbSchema(db),n=mk('Sem título',db.folder||'','');n.props={banco:db.id};j.fields.forEach(f=>{if(f.t==='check')n.props[f.k]='false'});const gf=j.fields.find(f=>f.k===j.group&&f.t==='select')||j.fields.find(f=>f.t==='select');if(val&&gf)n.props[gf.k]=val;
 S.notes.unshift(n);persistNew(n);save();renderSB();dbRender();setTimeout(()=>{const i=document.querySelector('.dbtit[data-rid="'+n.id+'"]');if(i){i.focus();i.select()}},40);return n}
async function dbCreate(tpl){const t=DBTPL[tpl]||DBTPL.vazio;let name=((await askText('Nome do banco de dados',tpl==='vazio'?'':t[0].replace(/^\S+\s/,'')))||'').trim();if(!name)return;
 const fo=view.t==='f'?view.f:(cur()&&cur().folder)||'',db=mk(name,fo,'');db.props={tipo:'db'};dbSave(db,{fields:JSON.parse(JSON.stringify(t[1])),view:innerWidth<600?'list':'table',group:t[2],sort:{k:'',d:1}});S.notes.unshift(db);persistNew(db);save();openId(db.id);toast('Banco de dados criado')}
function dbTplPick(){modal('dbtm','<div class="teh"><b>🗃 Novo banco de dados</b><button data-dbtx aria-label="Fechar">×</button></div><p class="mu">Escolha um modelo. Dá para mudar os campos depois.</p><div class="dbtpls">'+Object.entries(DBTPL).map(([k,[l,fs]])=>'<button data-dbtpl="'+k+'"><b>'+esc(l)+'</b><small>'+fs.map(f=>esc(f.k)).join(' · ')+'</small></button>').join('')+'</div>')}
/* editor de campos */
function dbFields(db,draft){const fs=draft||dbSchema(db).fields.map(f=>({...f,ok:f.k}));modal('dbfm','<div class="teh"><b>Campos de “'+esc(db.title)+'”</b><button data-dbfx aria-label="Fechar">×</button></div><div class="dbfl" data-db="'+db.id+'">'+fs.map((f,i)=>'<div class="dbfr" data-i="'+i+'" data-ok="'+esc(f.ok||'')+'"><input class="dbfk" value="'+esc(f.k)+'" aria-label="Nome do campo"><select class="dbft" aria-label="Tipo">'+Object.entries(DBT).map(([k,l])=>'<option value="'+k+'"'+(f.t===k?' selected':'')+'>'+l+'</option>').join('')+'</select>'+
 (f.t==='select'||f.t==='multi'?'<input class="dbfo" value="'+esc((f.o||[]).join(', '))+'" placeholder="Opções, separadas por vírgula" aria-label="Opções">':'<span></span>')+'<span class="dbfb"><button data-fmv="-1" aria-label="Subir">↑</button><button data-fmv="1" aria-label="Descer">↓</button><button data-fdel class="dng" aria-label="Apagar campo">×</button></span></div>').join('')+
 '</div><div class="dbfa"><button data-fadd>+ Campo</button></div><div class="mb2"><button class="pri" data-fsave="'+db.id+'">Salvar campos</button></div>')}
function dbFieldsRead(){return[...document.querySelectorAll('#dbfm .dbfr')].map(r=>({k:r.querySelector('.dbfk').value.trim(),t:r.querySelector('.dbft').value,o:(r.querySelector('.dbfo')||{value:''}).value.split(',').map(x=>x.trim()).filter(Boolean),ok:r.dataset.ok}))}
const dbFm=()=>S.notes.find(x=>x.id===$('#dbfm .dbfl').dataset.db);
/* ---------- abrir banco como página própria ---------- */
const _show22=show;show=function(){const r=_show22.apply(this,arguments);try{const n=cur(),on=isDbNote(n)&&view.t==='n';document.body.classList.toggle('dbmode',on);let R=$('#dbr');if(on){if(!R){R=document.createElement('div');R.id='dbr';$('#ew').after(R)}dbRender()}else if(R)R.innerHTML=''}catch(e){console.error(e)}return r};
const _go22=go;go=function(v){const r=_go22.apply(this,arguments);if(!v||v.t!=='n')document.body.classList.remove('dbmode');return r};
/* bloco embutido: ```db Nome``` */
const _md22=md;md=function(src){src=String(src??'');if(!/^```db\s+\S/m.test(src))return _md22.call(this,src);const L=src.split('\n');for(let i=0;i<L.length;i++){const m=L[i].match(/^```db\s+(.+?)\s*$/);if(!m)continue;let j=i+1;while(j<L.length&&!/^```\s*$/.test(L[j]))j++;L[i]='\u0007DB'+m[1].replace(/\u0007/g,'')+'\u0007';for(let q=i+1;q<=j&&q<L.length;q++)L[q]='';i=j}
 return _md22.call(this,L.join('\n')).replace(/<p[^>]*>\u0007DB([^\u0007]*)\u0007<\/p>/g,(_,nm)=>'<div class="dbe" data-db="'+esc(nm)+'"></div>').replace(/\u0007DB([^\u0007]*)\u0007/g,(_,nm)=>'<div class="dbe" data-db="'+esc(nm)+'"></div>')};
const _hyd22=hydrate;hydrate=function(){const r=_hyd22.apply(this,arguments);try{if(document.querySelector('.dbe[data-db]:empty'))dbRender()}catch(e){}return r};
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;if(document.querySelector('.dbe[data-db]:empty'))dbRender()})}).observe(document.body,{childList:true,subtree:true});}
/* campos tipados no topo das notas que fazem parte de um banco */
const _renderPr22=renderPr;renderPr=function(){_renderPr22.apply(this,arguments);const n=cur(),el=$('#pr');if(!n||!el||isDbNote(n))return;const dbs=dbOf(n);if(!dbs.length)return;const keys=new Set();
 const html=dbs.map(db=>{const j=dbSchema(db);j.fields.forEach(f=>keys.add(f.k));return'<div class="dbf"><div class="dbfh"><b data-open="'+db.id+'">🗃 '+esc(db.title)+'</b><button class="stb" data-dbfields="'+db.id+'">⚙</button></div>'+j.fields.map(f=>'<label class="dblf"><span>'+esc(f.k)+'</span>'+dbCell(f,n,db)+'</label>').join('')+'</div>'}).join('');
 el.querySelectorAll('.prr').forEach(r=>{const k=r.querySelector('[data-pk]');if(k&&keys.has(k.dataset.pk))r.remove()});const prl=el.querySelector('.prl');if(prl)prl.insertAdjacentHTML('afterbegin',html);const d=el.querySelector('details');if(d)d.open=true;dbNoteList()};
/* ---------- eventos ---------- */
document.addEventListener('change',async e=>{const t=e.target;if(!t.closest)return;
 if(t.matches('.dbin[data-rid],.dbck[data-rid]')){let v=t.type==='checkbox'?(t.checked?'true':'false'):t.value;const rid=t.dataset.rid,k=t.dataset.fk;
  if(t.classList.contains('dbsel')&&v==='\u0001'){const db=dbList().find(d=>{const r=S.notes.find(x=>x.id===rid);return r&&inDb(r,d)&&dbSchema(d).fields.some(f=>f.k===k)}),nv=((await askText('Nova opção'))||'').trim();if(!db||!nv){dbRender();renderPr();return}const j=dbSchema(db),f=j.fields.find(x=>x.k===k);f.o=(f.o||[]).concat(nv);dbSave(db,j);v=nv}
  dbSetVal(rid,k,v);setTimeout(()=>{dbRender()},0);return}
 if(t.matches('.dbtit')){const r=S.notes.find(x=>x.id===t.dataset.rid);if(r&&t.value.trim()&&t.value.trim()!==r.title){r.title=t.value.trim();r.updated=now();persistNew(r);save();renderSB()}return}
 if(t.matches('.dbtitle')){const n=cur();if(n&&t.value.trim()){n.title=t.value.trim();n.updated=now();persistNew(n);save();renderSB()}return}
 if(t.matches('.dbgrp')){const db=S.notes.find(x=>x.id===t.dataset.db);if(!db)return;const j=dbSchema(db);j.group=t.value;dbSave(db,j);dbRender()}
 if(t.matches('#dbfm .dbft')){const db=dbFm(),fs=dbFieldsRead();dbFields(db,fs)}},true);
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('.dbq')){DBQ[t.dataset.db]=t.value;const db=S.notes.find(x=>x.id===t.dataset.db);const body=t.closest('.dbe,#dbr').querySelector('.dbbody');if(db&&body)body.innerHTML=dbView(db,{q:t.value,view:t.closest('.dbe')&&dbSchema(db).view==='board'&&innerWidth<600?'list':undefined})}
 else if(t.matches&&t.matches('.dbtit')){const r=S.notes.find(x=>x.id===t.dataset.rid);if(r&&t.value.trim()){r.title=t.value.trim();r.updated=now();clearTimeout(t._tm);t._tm=setTimeout(()=>{persistNew(r);save();renderSB()},500)}}});
document.addEventListener('keydown',e=>{const t=e.target;if(t.matches&&t.matches('.dbtit,.dbin')&&e.key==='Enter'){e.preventDefault();t.blur()}});
document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;let b;
 if(b=t.closest('[data-dbview]')){e.stopPropagation();const db=S.notes.find(x=>x.id===b.dataset.db);if(!db)return;const j=dbSchema(db);j.view=b.dataset.dbview;dbSave(db,j);dbRender();return}
 if(b=t.closest('[data-dbsort]')){e.stopPropagation();const eb=b.closest('.dbe'),db=eb?dbFind(eb.dataset.db):(isDbNote(cur())?cur():null);if(!db)return;const j=dbSchema(db),k=b.dataset.dbsort;j.sort=j.sort.k===k?{k,d:-j.sort.d}:{k,d:1};dbSave(db,j);dbRender();return}
 if(b=t.closest('[data-dbnew]')){e.stopPropagation();const db=S.notes.find(x=>x.id===b.dataset.dbnew);if(db)dbNew(db,b.dataset.val||'');return}
 if(b=t.closest('[data-dbdel]')){e.stopPropagation();const r=S.notes.find(x=>x.id===b.dataset.dbdel);if(!r||!(await askConfirm('Apagar a entrada “'+r.title+'”? (vai para a lixeira)')))return;trash(r);if(FH)fsDel(r.id);if(AT)AT.invoke('delete_note',{id:r.id}).catch(()=>{});S.notes=S.notes.filter(x=>x.id!==r.id);save();renderSB();dbRender();toast('Entrada apagada','Desfazer',()=>{restoreNote(r.id);save();dbRender()});return}
 if(b=t.closest('[data-open]')){if(t.closest('input'))return;e.preventDefault();e.stopPropagation();openId(b.dataset.open);return}
 if(b=t.closest('[data-gonote]')){e.stopPropagation();const n=S.notes.find(x=>nz(x.title)===nz(b.dataset.gonote));if(n)openId(n.id);else toast('Nota não encontrada');return}
 if(b=t.closest('[data-dbfields]')){e.stopPropagation();const db=S.notes.find(x=>x.id===b.dataset.dbfields);if(db)dbFields(db);return}
 if(t.closest('[data-dbfx]')){$('#dbfm').hidden=true;return}
 if(t.closest('[data-dbtx]')){$('#dbtm').hidden=true;return}
 if(b=t.closest('[data-dbtpl]')){$('#dbtm').hidden=true;dbCreate(b.dataset.dbtpl);return}
 if(b=t.closest('#dbfm [data-fadd]')){const db=dbFm(),fs=dbFieldsRead();let k='Campo',i=2;while(fs.some(f=>f.k===k))k='Campo '+i++;fs.push({k,t:'text',o:[],ok:''});dbFields(db,fs);const ins=[...document.querySelectorAll('#dbfm .dbfk')].pop();ins&&(ins.focus(),ins.select());return}
 if(b=t.closest('#dbfm [data-fmv]')){const db=dbFm(),fs=dbFieldsRead(),i=+b.closest('.dbfr').dataset.i,j2=i+(+b.dataset.fmv);if(j2<0||j2>=fs.length)return;[fs[i],fs[j2]]=[fs[j2],fs[i]];dbFields(db,fs);return}
 if(b=t.closest('#dbfm [data-fdel]')){const db=dbFm(),fs=dbFieldsRead(),i=+b.closest('.dbfr').dataset.i;fs.splice(i,1);dbFields(db,fs);return}
 if(b=t.closest('[data-fsave]')){const db=S.notes.find(x=>x.id===b.dataset.fsave),old=dbSchema(db),fs=dbFieldsRead().filter(f=>f.k);const seen=new Set();if(fs.some(f=>{if(seen.has(f.k))return true;seen.add(f.k)})){toast('Dois campos com o mesmo nome');return}
  const recs=dbRecs(db);fs.forEach(f=>{if(f.ok&&f.ok!==f.k)recs.forEach(r=>{if(r.props&&f.ok in r.props){r.props[f.k]=r.props[f.ok];delete r.props[f.ok];r.updated=now();persistNew(r)}})});
  const j={...old,fields:fs.map(f=>({k:f.k,t:f.t,...(f.t==='select'||f.t==='multi'?{o:f.o}:{})}))};if(j.group&&!j.fields.some(f=>f.k===j.group))j.group=(j.fields.find(f=>f.t==='select')||{}).k||'';dbSave(db,j);$('#dbfm').hidden=true;dbRender();renderPr();toast('Campos salvos');return}
 if(b=t.closest('.dbmul')){e.stopPropagation();const rid=b.dataset.rid,k=b.dataset.fk,r=S.notes.find(x=>x.id===rid),db=dbList().find(d=>inDb(r,d)&&dbSchema(d).fields.some(f=>f.k===k));if(!db)return;const j=dbSchema(db),f=j.fields.find(x=>x.k===k),cur0=String((r.props||{})[k]||'').split(',').map(x=>x.trim()).filter(Boolean);
  modal('dbmm','<div class="teh"><b>'+esc(k)+'</b><button data-dbmx aria-label="Fechar">×</button></div><div class="dbmo">'+(f.o||[]).map(o=>'<label><input type="checkbox" value="'+esc(o)+'"'+(cur0.includes(o)?' checked':'')+'> '+chip(f,o)+'</label>').join('')+'</div><div class="remc"><input id="dbmn" placeholder="Nova opção"><button class="pri" data-dbmok="'+rid+'" data-fk="'+esc(k)+'" data-db="'+db.id+'">Pronto</button></div>');return}
 if(t.closest('[data-dbmx]')){$('#dbmm').hidden=true;return}
 if(b=t.closest('[data-dbmok]')){const db=S.notes.find(x=>x.id===b.dataset.db),j=dbSchema(db),f=j.fields.find(x=>x.k===b.dataset.fk),nv=$('#dbmn').value.trim();const vs=[...document.querySelectorAll('#dbmm .dbmo input:checked')].map(i=>i.value);if(nv){if(!(f.o||[]).includes(nv)){f.o=(f.o||[]).concat(nv);dbSave(db,j)}vs.push(nv)}dbSetVal(b.dataset.dbmok,b.dataset.fk,vs.join(', '));$('#dbmm').hidden=true;dbRender();return}},true);
/* arrastar cartões no quadro (mouse e dedo pela alça ⠿) */
(function(){let d=null,gh=null;document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.dbcard .dbgr');if(!g)return;e.preventDefault();d=g.closest('.dbcard');gh=d.cloneNode(true);gh.classList.add('dbghost');document.body.appendChild(gh);d.classList.add('dragsrc');g.setPointerCapture&&g.setPointerCapture(e.pointerId)},true);
 document.addEventListener('pointermove',e=>{if(!d)return;gh.style.left=(e.clientX-20)+'px';gh.style.top=(e.clientY-14)+'px';document.querySelectorAll('.dbcol.dz').forEach(x=>x.classList.remove('dz'));const u=document.elementFromPoint(e.clientX,e.clientY),c=u&&u.closest&&u.closest('.dbcol');if(c)c.classList.add('dz')},true);
 const up=e=>{if(!d)return;const u=document.elementFromPoint(e.clientX,e.clientY),c=u&&u.closest&&u.closest('.dbcol');document.querySelectorAll('.dbcol.dz').forEach(x=>x.classList.remove('dz'));gh.remove();d.classList.remove('dragsrc');const rid=d.dataset.rid;d=null;
  if(!c)return;const box=c.closest('.dbe,#dbr'),dbid=box&&(box.id==='dbr'?curId:(dbFind(box.dataset.db)||{}).id),db=S.notes.find(x=>x.id===dbid);if(!db)return;const j=dbSchema(db),gf=j.fields.find(f=>f.k===j.group&&f.t==='select')||j.fields.find(f=>f.t==='select');if(gf){dbSetVal(rid,gf.k,c.dataset.col);dbRender()}};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',()=>{if(d){gh.remove();d.classList.remove('dragsrc');d=null}},true)})();
/* ---------- barra lateral, menu Criar, menu da nota, paleta ---------- */
(function(){const fl=$('#s-fl');if(fl&&!$('#s-db')){fl.insertAdjacentHTML('afterend','<section class="sec" id="s-db"><h4 class="sec-t">Bancos de dados<span class="ftb"><button data-dbnewdb title="Novo banco de dados" aria-label="Novo banco de dados">+</button></span></h4><div id="dbsl"></div></section>')}SECN['s-db']='Bancos de dados';
 const crm=$('#crm');if(crm){const k=crm.querySelector('[data-cr="kanban"]');k&&k.insertAdjacentHTML('beforebegin','<button data-cr="db"><span class="cri">🗃️</span>Banco de dados</button>')}})();
function dbSb(){const el=$('#dbsl');if(!el)return;const L=dbList();el.innerHTML=L.length?L.map(db=>'<div class="it'+(curId===db.id&&view.t==='n'?' on':'')+'" data-id="'+db.id+'"><span class="u">🗃 '+esc(db.title)+'</span><small>'+dbRecs(db).length+'</small></div>').join(''):'<div class="mu sbe">Nenhum ainda. Toque em + para criar (ex.: Livros, Projetos).</div>'}
const _rs22=renderSB;renderSB=function(){_rs22.apply(this,arguments);try{dbSb();nmButtons()}catch(e){}};
document.addEventListener('click',e=>{if(e.target.closest&&(e.target.closest('[data-dbnewdb]')||e.target.closest('[data-cr="db"]'))){e.stopPropagation();const p=e.target.closest('.pop');if(p)p.hidden=true;dbTplPick()}},true);
const _nmItems22=nmItems;nmItems=function(n){const G=_nmItems22(n);if(!isDbNote(n)&&dbList().length)G[1].push({k:'dir',l:'Adicionar a um banco de dados…',a:'todb'});if(isDbNote(n))G[2].push({k:'link',l:'Copiar bloco para embutir',a:'dbemb'});return G};
const _nmDo22=nmDo;nmDo=function(a,n){if(a==='todb'){nmPick('Adicionar “'+n.title+'” a…',dbList().map(d=>[d.id,'🗃 '+d.title]),id=>{const s0=String((n.props||{}).banco||'').split(',').filter(Boolean);if(!s0.includes(id))s0.push(id);n.props=n.props||{};n.props.banco=s0.join(',');n.updated=now();persistNew(n);save();renderSB();if(n.id===curId)renderPr();toast('Adicionada ao banco de dados')});return}
 if(a==='dbemb'){clip('```db '+n.title+'\n```').then(()=>toast('Cole numa nota para embutir este banco'));return}return _nmDo22.apply(this,arguments)};
{const c0=CMDS;CMDS=()=>c0().concat([['Novo banco de dados…',()=>dbTplPick()],...dbList().map(d=>['Abrir banco: '+d.title,()=>openId(d.id)])])}
/* ícone no explorador */
const _noteRow22=noteRow;noteRow=function(n,dp){let h=_noteRow22(n,dp);if(isDbNote(n))h=h.replace(/<svg class="fic"[\s\S]*?<\/svg>/,'<i class="nic2">🗃</i>');else if(isPdfNote(n))h=h.replace(/<svg class="fic"[\s\S]*?<\/svg>/,'<i class="nic2">📄</i>');return h};

/* NEW23: colar tarefas de outros apps (Honor Notas, Samsung Notes, Google Keep…) */
(function(){
 const OPEN=/^[ \t]*(?:[☐□▢◻⬜◽❏❑]|\[ \]|- \[ \])[ \t]*/u,DONE=/^[ \t]*(?:[☑✅✓✔☒✗✘❎]|\[[xX✓]\]|- \[[xX]\])[ \t]*/u;
 const conv=t=>t.split('\n').map(l=>{if(/^\s*- \[( |x|X)\] /.test(l))return l;if(DONE.test(l))return'- [x] '+l.replace(DONE,'');if(OPEN.test(l))return'- [ ] '+l.replace(OPEN,'');return l}).join('\n');
 const hasBox=t=>t.split('\n').some(l=>!/^\s*- \[/.test(l)&&(OPEN.test(l)||DONE.test(l)));
 window.pasteTasksConv=conv;
 const toTasks=(v,from,to)=>{const d=v.state.doc,a=d.lineAt(from).number,b=d.lineAt(Math.max(from,to-1)).number,ch=[];let n=0;
  for(let i=a;i<=b;i++){const ln=d.line(i),t=ln.text;if(!t.trim()||/^\s*- \[( |x|X)\] /.test(t))continue;const body=t.replace(/^\s*(?:[-*+•·▪◦‣–—]|\d+[.)])\s+/,'').trim();ch.push({from:ln.from,to:ln.to,insert:'- [ ] '+body});n++}
  if(n){v.dispatch({changes:ch});toast(n+' linha(s) viraram tarefas')}};
 window.linesToTasks=()=>{const v=window.cmView&&cmView();if(!v)return;const r=v.state.selection.main;toTasks(v,r.from,r.to||v.state.doc.lineAt(r.from).to)};
 document.addEventListener('paste',e=>{const v=window.cmView&&cmView();if(!v||!e.target.closest||!e.target.closest('#cmw'))return;
  const dt=e.clipboardData;if(!dt||[...(dt.files||[])].length)return;const h=dt.getData('text/html');const rich=h&&/<(h[1-6]|ul|ol|table|li|strong|b|a)\b/i.test(h);
  let t=(dt.getData('text/plain')||'').replace(/\r\n?/g,'\n');if(!t)return;
  if(!(h&&/<table\b/i.test(h))&&window.tabsToTables){const r=tabsToTables(t);if(r.made){e.preventDefault();e.stopImmediatePropagation();v.dispatch(v.state.replaceSelection(r.text));toast(r.made>1?r.made+' tabelas coladas':'Tabela colada');return}}
  if(rich)return;const lines=t.split('\n').filter(x=>x.trim()).length;if(lines<2&&!hasBox(t))return;
  e.preventDefault();e.stopImmediatePropagation();const boxed=hasBox(t);if(boxed)t=conv(t);const from=v.state.selection.main.from;v.dispatch(v.state.replaceSelection(t));const to=from+t.length;
  if(boxed){toast('Tarefas coladas como caixas de seleção ☐')}else if(lines>=2)toast(lines+' linhas coladas','Virar tarefas',()=>toTasks(v,from,to))},true);
 // também no menu de comandos (Ctrl+K)
 {const c0=CMDS;CMDS=()=>c0().concat([['Transformar linhas selecionadas em tarefas',()=>window.linesToTasks()]])}
})();

/* NEW24: importar tabelas (texto colado, colunas por tab/;/espaços, uma célula por linha, ou foto/print com OCR) */
(function(){
 const esc2=x=>String(x).replace(/\|/g,'\\|').replace(/\n+/g,' ').trim();
 const tiMd=(rows,head)=>{rows=rows.filter(r=>r.some(c=>c.trim()));if(!rows.length)return'';const n=Math.max(...rows.map(r=>r.length));rows=rows.map(r=>{r=r.slice();while(r.length<n)r.push('');return r});
  if(!head)rows.unshift(Array.from({length:n},(_,i)=>'Coluna '+(i+1)));return['| '+rows[0].map(esc2).join(' | ')+' |','|'+Array(n).fill('---').join('|')+'|',...rows.slice(1).map(r=>'| '+r.map(esc2).join(' | ')+' |')].join('\n')};
 const RE={tab:/\t/,semi:/;/,comma:/,(?=(?:[^"]*"[^"]*")*[^"]*$)/,sp:/ {2,}|\t/,pipe:/\|/};
 const cnt=(l,re)=>l.split(re).length-1;
 const detect=ls=>{if(ls.length<1)return'cell';const ok=(re,min)=>{const c=ls.map(l=>cnt(l,re));const m=c.filter(x=>x>=min);return m.length>=Math.max(1,Math.ceil(ls.length*.6))};
  if(ok(/\t/,1))return'tab';if(ls.filter(l=>/^\s*\|.*\|\s*$/.test(l)).length>=ls.length*.6)return'pipe';if(ok(/;/,1))return'semi';if(ok(/ {2,}/,1))return'sp';if(ok(RE.comma,1)&&ls.length>1)return'comma';return'cell'};
 const parse=(txt,sep,ncol)=>{const ls=txt.replace(/\r\n?/g,'\n').replace(/\u00a0/g,' ').split('\n').map(l=>l.replace(/\s+$/,'')).filter(l=>l.trim());if(sep==='auto')sep=detect(ls);
  let rows;if(sep==='cell'){const n=Math.max(1,ncol|0||2);rows=[];for(let i=0;i<ls.length;i+=n)rows.push(ls.slice(i,i+n).map(x=>x.trim()))}
  else if(sep==='pipe')rows=ls.filter(l=>!/^\s*\|?\s*:?-{2,}/.test(l)).map(l=>l.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(x=>x.trim()));
  else rows=ls.map(l=>l.trim().split(RE[sep]).map(x=>x.trim().replace(/^"(.*)"$/,'$1')));return{rows,sep}};
 window.tabsToTables=t=>{const L=t.split('\n'),out=[];let i=0,made=0;while(i<L.length){const k=cnt(L[i],/\t/);if(k>=1){let j=i;while(j<L.length&&cnt(L[j],/\t/)===k)j++;if(j-i>=2){out.push((out.length&&out[out.length-1].trim()?'\n':'')+tiMd(L.slice(i,j).map(l=>l.split('\t').map(x=>x.trim())),true)+'\n');made++;i=j;continue}}out.push(L[i]);i++}return{text:out.join('\n'),made}};
 const insMd=md=>{if(!md)return;if(innerWidth<=760)$('#sb').classList.remove('open');let n=cur();if(!n){newNote();n=cur()}const v=window.cmView&&cmView();if(v&&document.body.dataset.m!=='read'){const ln=v.state.doc.lineAt(v.state.selection.main.head),pre=ln.text.trim()?'\n\n':(ln.from>0&&v.state.doc.lineAt(Math.max(0,ln.from-1)).text.trim()?'\n':''),ins=pre+md+'\n';v.dispatch({changes:{from:ln.to,insert:ins},selection:{anchor:ln.to+ins.length},scrollIntoView:true});v.focus()}
  else{n.body=(n.body.replace(/\s+$/,'')+'\n\n'+md+'\n').replace(/^\n+/,'');n.updated=now();persistNew(n);save();show()}};
 window.tiInsertMd=insMd;
 const prev=()=>{const m=$('#tim');if(!m)return;const{rows,sep}=parse($('#tit').value,$('#tis').value,+$('#tin').value),h=$('#tih').checked;$('#tinw').hidden=$('#tis').value!=='cell'&&!(($('#tis').value==='auto')&&sep==='cell');
  const n=rows.length?Math.max(...rows.map(r=>r.length)):0;$('#tiinfo').textContent=rows.length?rows.length+' linha(s) × '+n+' coluna(s)'+($('#tis').value==='auto'?' · separador: '+({tab:'tab',semi:'ponto e vírgula',comma:'vírgula',sp:'espaços',pipe:'barras |',cell:'uma célula por linha'}[sep]):''):'Nada para mostrar ainda';
  $('#tip').innerHTML=rows.length?'<table>'+rows.slice(0,30).map((r,i)=>'<tr>'+Array.from({length:n},(_,j)=>(i===0&&h?'<th>':'<td>')+esc(r[j]||'')+(i===0&&h?'</th>':'</td>')).join('')+'</tr>').join('')+'</table>'+(rows.length>30?'<p class="mu">… e mais '+(rows.length-30)+' linha(s)</p>':''):''};
 window.tiOpen=(txt)=>{const m=modal('tim','<div class="teh"><b>📊 Importar tabela</b><button data-tix aria-label="Fechar">×</button></div>'+
  '<p class="mu" style="margin:4px 0 8px">Cole a tabela copiada (Honor Notas, Excel, site…) ou leia de uma foto/print. Cada linha do texto vira uma linha da tabela.</p>'+
  '<textarea id="tit" rows="7" placeholder="Nome	Idade	Cidade\nAna	30	Lisboa" style="width:100%;font:13px ui-monospace,monospace;padding:8px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--ink)"></textarea>'+
  '<div class="tiopt"><label>Separar colunas por <select id="tis"><option value="auto">automático</option><option value="tab">tab</option><option value="semi">ponto e vírgula (;)</option><option value="comma">vírgula (,)</option><option value="sp">2 ou mais espaços</option><option value="pipe">barras |</option><option value="cell">uma célula por linha</option></select></label>'+
  '<label id="tinw" hidden>Colunas <input id="tin" type="number" min="1" max="30" value="2" style="width:60px"></label><label><input id="tih" type="checkbox" checked> 1.ª linha é o cabeçalho</label></div>'+
  '<div class="tiopt"><button data-tiocr>📷 Ler de foto ou print</button><button data-ticlip>📋 Colar</button><span id="tiinfo" class="mu"></span></div><div id="tip" class="tip"></div>'+
  '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button data-tix>Cancelar</button><button data-tiok class="pri">Inserir na nota</button></div>');
  m.classList.add('timm');$('#tit').value=txt||'';prev();setTimeout(()=>$('#tit').focus(),50)};
 document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#tim'))prev()});document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('#tim'))prev()});
 const ocr=async f=>{const info=$('#tiinfo');info.textContent='Lendo a imagem… (a 1.ª vez baixa o leitor, precisa de internet)';
  try{const T=await tess(),w=await T.createWorker(['por','eng']);const{data}=await w.recognize(f);await w.terminate();
   const lines=(data.lines||[]).map(l=>(l.words||[]).filter(x=>x.text.trim()).sort((a,b)=>a.bbox.x0-b.bbox.x0)).filter(l=>l.length);
   if(!lines.length){info.textContent='Não achei texto na imagem';return}
   const hs=lines.flat().map(x=>x.bbox.y1-x.bbox.y0).sort((a,b)=>a-b),hm=hs[hs.length>>1]||12,W=Math.max(...lines.flat().map(x=>x.bbox.x1));
   const segs=lines.map(ws=>{const sg=[];ws.forEach(x=>{const l=sg[sg.length-1];if(l&&x.bbox.x0-l.x1<Math.max(hm*1.1,10)){l.t+=' '+x.text;l.x1=x.bbox.x1}else sg.push({x:x.bbox.x0,x1:x.bbox.x1,t:x.text})});return sg});
   const xs=segs.flat().map(s=>s.x).sort((a,b)=>a-b),tol=Math.max(hm*1.6,W*.03),an=[];xs.forEach(x=>{if(!an.length||x-an[an.length-1].m>tol)an.push({a:x,m:x});else an[an.length-1].m=x});
   const col=x=>{let k=0;an.forEach((c,i)=>{if(x>=c.a-tol*.5)k=i});return k};
   const rows=segs.map(sg=>{const r=Array(an.length).fill('');sg.forEach(s=>{const k=col(s.x);r[k]=(r[k]?r[k]+' ':'')+s.t});return r});
   $('#tit').value=rows.map(r=>r.join('\t')).join('\n');$('#tis').value='tab';prev();toast('Confira a tabela antes de inserir')}catch(err){info.textContent='Não deu para ler a imagem: '+(err&&err.message||err)+' (o leitor precisa de internet na 1.ª vez)'}};
 document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;
  if(t.closest('[data-tix]')||t.id==='tim'){$('#tim').hidden=true;return}
  if(t.closest('[data-tiok]')){const{rows}=parse($('#tit').value,$('#tis').value,+$('#tin').value);const md=tiMd(rows,$('#tih').checked);if(!md){toast('Cole a tabela primeiro');return}$('#tim').hidden=true;insMd(md);toast('Tabela inserida');return}
  if(t.closest('[data-tiocr]')){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{if(i.files[0])ocr(i.files[0])};i.click();return}
  if(t.closest('[data-ticlip]')){try{const x=await navigator.clipboard.readText();if(x){$('#tit').value=x;prev()}else toast('A área de transferência está vazia')}catch(err){toast('Toque e segure na caixa de texto e escolha Colar');$('#tit').focus()}return}
  if(t.closest('[data-cr="tabela"]')||t.id==='tgimp'){e.stopPropagation();const p=t.closest('.pop');if(p)p.hidden=true;const g=$('#tgp');if(g)g.hidden=true;tiOpen('');return}},true);
 // entradas: menu Criar, janela de inserir tabela e Ctrl+K
 const addEntries=()=>{const crm=$('#crm');if(crm&&!crm.querySelector('[data-cr="tabela"]')){const k=crm.querySelector('[data-cr="db"]')||crm.querySelector('[data-cr="kanban"]');if(k)k.insertAdjacentHTML('beforebegin','<button data-cr="tabela"><span class="cri">📊</span>Tabela de texto ou foto</button>')}
  const g=$('#tgp');if(g&&!g.querySelector('#tgimp')){const m=g.querySelector('#tgmore');(m||g.lastElementChild).insertAdjacentHTML('afterend','<button id="tgimp">📋 Importar de texto copiado ou foto…</button>')}};
 addEntries();setTimeout(addEntries,300);document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('#crb,#tblbtn,#at2'))setTimeout(addEntries,0)});
 {const c0=CMDS;CMDS=()=>c0().concat([['Importar tabela (texto copiado ou foto)…',()=>tiOpen('')]])}
})();

/* NEW25: Sobre — versão, data da compilação, plataforma, estatísticas, privacidade e créditos */
window.BUILD=/*BUILD*/{v:'dev',d:'',c:''};
(function(){
 const REPO='https://github.com/rafaelpalvador/notas-locais2';
 const plat=()=>{const u=navigator.userAgent;if(!AT)return'Navegador (versão web)';if(/Android/i.test(u))return'Android';if(/Windows/i.test(u))return'Windows';if(/Mac/i.test(u))return'macOS';if(/Linux|X11/i.test(u))return'Linux';return'Computador'};
 const fdt=d=>{try{const x=new Date(d);if(isNaN(x))return'';return x.toLocaleDateString(loc(),{day:'numeric',month:'long',year:'numeric'})+' às '+x.toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'})}catch(e){return''}};
 const ago=d=>{const ms=Date.now()-new Date(d);if(!(ms>=0))return'';const dd=Math.floor(ms/864e5);return dd<1?'hoje':dd===1?'ontem':'há '+dd+' dias'};
 const kb=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1).replace('.',',')+' KB':(n/1048576).toFixed(1).replace('.',',')+' MB';
 const stats=()=>{let w=0,ch=0,tasks=0,done=0,old=null;const tags=new Set();S.notes.forEach(n=>{const b=n.body||'';ch+=b.length;w+=(b.match(/[\p{L}\p{N}]+/gu)||[]).length;const t=b.match(/^\s*[-*] \[( |x|X)\]/gm)||[];tasks+=t.length;done+=t.filter(x=>/x/i.test(x)).length;(b.match(/(^|\s)#[\p{L}\p{N}_\-/]+/gu)||[]).forEach(x=>tags.add(x.trim().toLowerCase()));if(n.created&&(!old||n.created<old))old=n.created});
  const dbs=typeof dbList==='function'?dbList().length:0,lk=S.notes.filter(n=>typeof isLk==='function'&&isLk(n)).length,pdf=S.notes.filter(n=>typeof isPdfNote==='function'&&isPdfNote(n)).length;return{w,ch,tasks,done,tags:tags.size,old,dbs,lk,pdf}};
 const sobre=()=>{const B=window.BUILD||{},v=(B.v&&B.v!=='dev'?B.v:(UPD&&UPD.cur))||'em desenvolvimento',st=stats(),L=UPD&&UPD.latest,nv=L&&UPD.cur&&vNewer(L.v,UPD.cur);
  const k=(a,b)=>'<div class="abk"><b>'+a+'</b><span>'+b+'</span></div>';
  return'<div class="abh">'+(typeof MRG_SVG!=='undefined'?MRG_SVG:'')+'<div><h2>Marginália Notes</h2><p class="mu">Suas notas em Markdown, guardadas no seu aparelho. Sem conta, sem anúncios, sem nuvem obrigatória.</p></div></div>'+
  '<h3>Versão</h3><div class="abg">'+k('Versão',esc(String(v).replace(/^v/,'')))+k('Atualizado em',B.d?esc(fdt(B.d))+' <small class="mu">('+ago(B.d)+')</small>':'—')+k('Plataforma',plat())+(B.c?k('Compilação','<code>'+esc(B.c)+'</code>'):'')+'</div>'+
  '<h3>Suas notas</h3><div class="abg">'+k('Notas',S.notes.length)+k('Pastas',S.folders.length)+k('Palavras',st.w.toLocaleString(loc()))+k('Tamanho do texto',kb(st.ch))+k('Tarefas',st.done+' de '+st.tasks+' feitas')+k('Tags',st.tags)+(st.dbs?k('Bancos de dados',st.dbs):'')+(st.pdf?k('PDFs',st.pdf):'')+(st.lk?k('Notas com senha',st.lk):'')+(st.old?k('Desde',esc(new Date(st.old).toLocaleDateString(loc(),{day:'numeric',month:'short',year:'numeric'}))):'')+'</div>'+
  '<h3>Privacidade</h3><ul class="abl"><li>🔒 Funciona sem internet e sem criar conta. O app não tem servidor próprio: suas notas não saem do aparelho.</li><li>🌐 Ele só usa a internet para procurar versões novas (no GitHub), sincronizar, se você ativar, e baixar o leitor de texto de imagens na 1.ª vez que for usado.</li><li>🚫 Sem anúncios, sem rastreamento, sem estatísticas de uso.</li><li>🔑 Notas com senha usam criptografia AES-256; a senha nunca é guardada.</li><li>☁️ A sincronização (WebDAV) é opcional, vai para o servidor que você escolher e pode ser criptografada de ponta a ponta.</li><li>📄 Formato aberto: Markdown com propriedades YAML, o mesmo do Obsidian e de outros apps. Suas notas não ficam presas aqui.</li></ul>'+
  '<h3>Feito com</h3><p class="mu">Tauri 2 (Rust) · CodeMirror 6 · PDF.js · KaTeX · Tesseract.js (leitura de texto em imagens). Agradecimento a esses projetos de código aberto.</p>'+
  '<h3>Links</h3><div class="abln"><a href="'+REPO+'" target="_blank" rel="noopener">Código-fonte</a><a href="'+REPO+'/releases" target="_blank" rel="noopener">Novidades e downloads</a><a href="'+REPO+'/issues/new" target="_blank" rel="noopener">Relatar um problema</a></div>'+
  '<p class="mu abft">Marginália Notes · projeto de rafaelpalvador · '+new Date().getFullYear()+'</p>'};
 const _stPage25=stPage;stPage=function(p){return p==='sobre'?sobre():_stPage25(p)};
 // botão "Verificar atualizações" leva à página de atualizações e já verifica
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.stpg [data-stp="atual"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();STPG='atual';stOpen('atual');if(typeof updCheck==='function')updCheck(true).then(()=>{if(STPG==='atual')stRefresh()}).catch(()=>{})},true);
})();

