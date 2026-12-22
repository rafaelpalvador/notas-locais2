/* Tarefas datadas com notificação (protótipo aprovado 22/12/2026).
   O tauri-plugin-notification oficial suporta botões de ação no Android
   via registerActionTypes + onAction (actionPerformed): Concluir marca a
   caixinha na nota de origem, Adiar 1h reagenda só o aviso. O toque na
   notificação abre a nota. Sem hora, avisa às 9h se o sino estiver ligado.
   Preferências por tarefa em ln:taskbell; ids determinísticos, sem duplicar.
   Android: o alarme é do sistema (AlarmManager via plugin), dispara com o
   app fechado normalmente; forçar paragem pelo App info cancela os alarmes
   (estado stopped) e nenhum app consegue avisar nesse estado. Canal
   próprio de importância alta e ícone próprio, sem o ic_dialog_info. */
(function(){
 const en=()=>typeof UI!=='undefined'&&UI.lang==='en';
 const T=(pt,e)=>en()?e:pt;
 const ANDR=/Android/i.test(navigator.userAgent)&&typeof AT!=='undefined'&&!!AT;
 let PREF={};try{PREF=JSON.parse(localStorage.getItem('ln:taskbell')||'{}')}catch(e){}
 const prefSave=()=>{try{localStorage.setItem('ln:taskbell',JSON.stringify(PREF))}catch(e){}};
 const validIso=iso=>{const d=new Date(iso+'T12:00:00');
  return !isNaN(d)&&d.toISOString().slice(0,10)===iso};
 function tasks(){
  const out=[];
  (typeof S!=='undefined'?S.notes:[]).forEach(n=>{
   if(n.trash)return;
   String(n.body||'').split('\n').forEach((l,i)=>{
    const m=l.match(/^\s*[-*]\s\[ \]\s*(.+)$/);if(!m)return;
    const dm=m[1].match(/(?:@|📅\s?)(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?/);
    if(!dm||!validIso(dm[1]))return;
    const txt=m[1].replace(/(?:@|📅\s?)\d{4}-\d{2}-\d{2}(?:[ T]\d{1,2}:\d{2})?/,'')
     .replace(/\s+/g,' ').trim();
    out.push({n,i,txt,date:dm[1],time:dm[2]||'',line:l});
   });
   /* agendamentos '- 📅 data hora título' também podem avisar
      (link marginalia://event?...&notify=1) */
   String(n.body||'').split('\n').forEach((l,i)=>{
    const m=l.match(/^\s*-\s+📅\s(\d{4}-\d{2}-\d{2})(?:\s(\d{1,2}:\d{2})(?:–\d{1,2}:\d{2})?)?\s+(.+)$/);
    if(!m||!validIso(m[1]))return;
    out.push({n,i,txt:m[3].replace(/\s+/g,' ').trim(),date:m[1],
     time:m[2]||'',line:l,event:true});
   })});

  return out;
 }
 const keyOf=t=>t.n.id+'|'+t.txt+'|'+t.date+'|'+t.time;
 const idOf=k=>{let h=5381;for(let i=0;i<k.length;i++)h=((h<<5)+h+k.charCodeAt(i))>>>0;
  return 100000000+(h%1900000000)};
 const whenOf=(t,lead)=>{
  const base=new Date(t.date+'T'+(t.time?t.time.padStart(5,'0'):'09:00')+':00');
  return base.getTime()-(lead||0)*60000;
 };
 const CH='marginalia-tasks';
 let chReady=null;
 function ensureChannel(){
  if(!ANDR)return Promise.resolve(false);
  if(!chReady)chReady=AT.invoke('plugin:notification|create_channel',{
   id:CH,name:T('Tarefas e lembretes','Tasks and reminders'),
   description:T('Avisos de tarefas com data da Marginália','Dated task alerts from Marginália'),
   importance:4,visibility:0,vibration:true,lights:true,lightColor:'#8b5cf6'})
   .then(()=>true).catch(e=>{console.error('create_channel',e);chReady=null;return false});
  return chReady;
 }
 window.taskBellChannel=ensureChannel;
 const cleanTxt=x=>String(x||'').replace(/#[\p{L}0-9_-]+/gu,'').replace(/\s+/g,' ').trim();
 async function notify(t,at,immediate){
  if(!ANDR)return false;
  try{
   await ensureChannel();
   const body=[t.n.title,t.time].filter(Boolean).join(' · ');
   const opts={
    id:idOf(keyOf(t)),
    title:cleanTxt(t.txt)||T('Tarefa','Task'),
    body:body||'Marginália Notes',
    largeBody:(cleanTxt(t.txt)||T('Tarefa','Task'))+(body?'\n'+body:''),
    summary:'Marginália Notes',
    channelId:CH,
    icon:'ic_stat_marginalia',
    largeIcon:'ic_notification_large',
    iconColor:'#8b5cf6',
    actionTypeId:'task-actions',
    extra:{taskKey:keyOf(t),noteId:t.n.id},
    autoCancel:true};
   if(!immediate)opts.schedule={at:{date:new Date(at).toISOString(),
    repeating:false,allowWhileIdle:true}};
   await AT.invoke('plugin:notification|notify',{options:opts});
   return true;
  }catch(e){console.error('task notify',e);return false}
 }
 async function cancelId(id){
  if(!ANDR)return;
  try{await AT.invoke('plugin:notification|cancel',{notifications:[id]})}catch(e){}
 }
 let lastSig='';
 async function sync(){
  const now=Date.now(),want=new Map();
  const overdue=[];
  tasks().forEach(t=>{
   const p=PREF[keyOf(t)];
   if(!p||!p.on)return;
   const at=p.snooze&&p.snooze>now?p.snooze:whenOf(t,p.lead);
   if(at>now+3000)want.set(idOf(keyOf(t)),{t,at});
   /* passou da hora com o app parado/forçado: avisa já ao abrir, uma vez
      por horário, em vez de a tarefa sumir em silêncio */
   else if(at<=now&&now-at<12*3600000&&p.firedFor!==at)overdue.push({t,at,p});
  });
  for(const o of overdue){
   if(await notify(o.t,o.at,true)){o.p.firedFor=o.at;prefSave()}
  }
  const sig=[...want.entries()].map(([id,v])=>id+':'+v.at).sort().join(',');
  /* cancela ids que já não queremos (concluída, apagada, sino desligado) */
  let known=[];try{known=JSON.parse(localStorage.getItem('ln:taskbell-ids')||'[]')}catch(e){}
  for(const id of known)if(!want.has(id))await cancelId(id);
  if(sig!==lastSig){
   for(const {t,at} of want.values())await notify(t,at);
   lastSig=sig;
  }
  try{localStorage.setItem('ln:taskbell-ids',JSON.stringify([...want.keys()]))}catch(e){}
  paintBells();
  return want;
 }
 function paintBells(){
  document.querySelectorAll('[data-tbell]').forEach(b=>{
   const [nid,line,date,time]=b.dataset.tbell.split('|');
   const t=tasks().find(x=>x.n.id===nid&&x.i===+line);
   const on=t&&PREF[keyOf(t)]&&PREF[keyOf(t)].on;
   /* ligado óbvio: 🔔 cheio sobre fundo de destaque; desligado: 🔕 */
   b.classList.toggle('on',!!on);
   b.textContent=on?'🔔':'🔕';
   b.setAttribute('aria-pressed',String(!!on));
   b.title=on?T('Aviso ligado, toque para desligar','Notification on, tap to turn off')
             :T('Aviso desligado, toque para ligar','Notification off, tap to turn on');
  });
 }
 /* ligar o aviso de uma tarefa/agendamento acabado de criar (link da
    Inde com notify=1): nasce com sino ligado e já agendado */
 async function enableBell(t,lead){
  const k=keyOf(t);
  PREF[k]={on:true,lead:[0,60,1440].includes(lead)?lead:0};prefSave();
  if(typeof lembPerm==='function')await lembPerm();
  await sync();paintBells();
  return k;
 }
 async function disableBell(t){
  delete PREF[keyOf(t)];prefSave();await sync();paintBells();
 }
 window.taskBellEnable=enableBell;window.taskBellDisable=disableBell;
 window.taskBellSync=sync;window.taskBellPaint=paintBells;
 window.taskBellTasks=tasks;window.taskBellWhen=whenOf;window.taskBellKey=keyOf;

 document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-tbell]');
  if(b){
   e.preventDefault();e.stopPropagation();
   const [nid,line]=b.dataset.tbell.split('|');
   const t=tasks().find(x=>x.n.id===nid&&x.i===+line);
   if(!t)return;
   const k=keyOf(t),p=PREF[k]||{on:false,lead:0};
   p.on=!p.on;delete p.snooze;PREF[k]=p;prefSave();
   if(p.on&&typeof lembPerm==='function')await lembPerm();
   await sync();
   if(typeof toast==='function')toast(p.on
    ?T('Aviso ligado para esta tarefa','Notification on for this task')
    :T('Aviso desligado','Notification off'));
   return;
  }
  const nt=e.target.closest&&e.target.closest('[data-newtask]');
  if(nt){e.preventDefault();e.stopPropagation();taskForm()}
 },true);

 function taskForm(){
  const notes=S.notes.filter(n=>!n.trash);
  const today=new Date().toISOString().slice(0,10);
  const opts=notes.map(n=>'<option value="'+n.id+'">'+esc(n.title||T('Sem título','Untitled'))+'</option>').join('');
  modal('taskform','<div class="teh"><b>'+T('Nova tarefa','New task')
   +'</b><button data-tfx aria-label="'+T('Fechar','Close')+'">×</button></div>'
   +'<label class="kbf">'+T('Tarefa','Task')+'<input id="tf-title" type="text" placeholder="'
   +T('O que precisa fazer?','What needs doing?')+'"></label>'
   +'<div class="remc"><input type="date" id="tf-date" value="'+today+'">'
   +'<input type="time" id="tf-time"></div>'
   +'<label class="kbf">'+T('Avisar','Notify')
   +'<select id="tf-lead"><option value="0">'+T('Na hora','At the time')+'</option>'
   +'<option value="60">'+T('1 hora antes','1 hour before')+'</option>'
   +'<option value="1440">'+T('1 dia antes','1 day before')+'</option>'
   +'<option value="-1">'+T('Não avisar','Do not notify')+'</option></select></label>'
   +'<label class="kbf">'+T('Nota onde mora','Note it lives in')
   +'<select id="tf-note">'+opts+'</select></label>'
   +'<div class="remc"><button id="tf-ok" class="pri">'+T('Criar tarefa','Create task')+'</button></div>'
   +'<small class="mu">'+T('Sem hora, o aviso chega às 9h. A tarefa fica como caixinha datada na nota escolhida.',
     'Without a time, the notification arrives at 9am. The task lives as a dated checkbox in the chosen note.')+'</small>');
  setTimeout(()=>{const i=document.querySelector('#tf-title');i&&i.focus()},40);
 }
 document.addEventListener('click',async e=>{
  if(e.target.closest&&e.target.closest('[data-tfx]')){
   const m=document.querySelector('#taskform');if(m)m.hidden=true;return}
  if(e.target.id!=='tf-ok')return;
  const title=document.querySelector('#tf-title').value.trim();
  const date=document.querySelector('#tf-date').value;
  const time=document.querySelector('#tf-time').value;
  const lead=+document.querySelector('#tf-lead').value;
  const n=S.notes.find(x=>x.id===document.querySelector('#tf-note').value);
  if(!title||!validIso(date)||!n){toast(T('Dê um título e uma data válida','Add a title and a valid date'));return}
  const line='- [ ] '+title+' 📅 '+date+(time?' '+time:'');
  n.body=(n.body?n.body.replace(/\s+$/,'')+'\n':'')+line+'\n';
  n.updated=now();
  if(typeof persistNew==='function')persistNew(n);
  save();
  if(lead>=0){
   const t={n,txt:title,date,time};
   PREF[keyOf(t)]={on:true,lead};prefSave();
   if(typeof lembPerm==='function')await lembPerm();
  }
  document.querySelector('#taskform').hidden=true;
  await sync();
  if(typeof renderMesaHome==='function'){window.mesaSig='';renderMesaHome()}
  if(typeof toast==='function')toast(T('Tarefa criada','Task created'));
 },true);

 async function completeByKey(k){
  const t=tasks().find(x=>keyOf(x)===k);
  if(!t)return false;
  const L=String(t.n.body||'').split('\n');
  if(L[t.i]&&/\[ \]/.test(L[t.i])){
   L[t.i]=L[t.i].replace('[ ]','[x]');
   t.n.body=L.join('\n');t.n.updated=now();
   if(typeof persistNew==='function')persistNew(t.n);
   save();
  }
  delete PREF[k];prefSave();
  await sync();
  if(typeof toast==='function')toast(T('Tarefa concluída','Task done'));
  return true;
 }
 window.taskBellComplete=completeByKey;

 async function registerActions(){
  if(!ANDR)return;
  await ensureChannel();
  try{
   await AT.invoke('plugin:notification|register_action_types',{types:[{
    id:'task-actions',
    actions:[
     {id:'complete',title:T('Concluir','Complete'),foreground:true},
     {id:'snooze',title:T('Adiar 1h','Snooze 1h'),foreground:true},
     {id:'open',title:T('Abrir','Open'),foreground:true}
    ]}]});
  }catch(e){console.error('register_action_types',e)}
  try{
   const core=window.__TAURI__&&window.__TAURI__.core;
   if(core&&core.addPluginListener)
    await core.addPluginListener('notification','actionPerformed',async ev=>{
     const extra=(ev&&ev.notification&&ev.notification.extra)||{};
     const k=extra.taskKey;if(!k)return;
     const act=ev.actionId||'tap';
     if(act==='complete'){await completeByKey(k)}
     else if(act==='snooze'){
      const p=PREF[k]||{on:true,lead:0};
      p.on=true;p.snooze=Date.now()+3600000;delete p.firedFor;PREF[k]=p;prefSave();
      lastSig='';await sync();
      if(typeof toast==='function')toast(T('Adiado 1 hora','Snoozed 1 hour'));
     }else if(extra.noteId&&typeof openId==='function'){openId(extra.noteId)}
    });
  }catch(e){console.error('actionPerformed',e)}
 }
 /* reagenda ao guardar/editar e no arranque; sem duplicar (ids fixos) */
 const _save=typeof save==='function'?save:null;
 if(_save)save=function(){const r=_save.apply(this,arguments);
  setTimeout(()=>{sync();paintBells()},400);return r};
 setTimeout(async()=>{await registerActions();await sync()},1800);
 setInterval(()=>{sync()},5*60000);
})();
