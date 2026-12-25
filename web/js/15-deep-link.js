/* Links de um toque (chat da Inde), tudo local:
   marginalia://new?title=&body=&folder=&tags=   cria nota
   marginalia://task?title=&date=&time=&note=&folder=&tags=&notify=1&lead=0  cria tarefa
   marginalia://event?title=&date=&time=&end=&note=&folder=&tags=&notify=1&lead=60  cria agendamento
   notify=1: nasce com sino ligado e aviso agendado (precisa de date;
   sem time avisa às 9h). lead em minutos antes: 0 (na hora, padrão),
   60 ou 1440; outro valor cai para 0.
   O link SÓ cria: nenhuma outra ação é disparada por URL.
   Tarefa: item '- [ ] título 📅 AAAA-MM-DD HH:MM' na nota Tarefas
   (reusa o mecanismo de lembretes 📅 já existente: Mesa, calendário
   e lembretes leem a data do próprio Markdown).
   Agendamento: linha '- 📅 AAAA-MM-DD HH:MM–HH:MM título' na nota Agenda. */
(function(){
const DL_MAX={url:16000,title:200,body:12000,folder:200,tags:20,tag:40,depth:5,seg:60};
const seen=new Map();
const clean=(s,max)=>String(s==null?'':s).replace(/\u0000/g,'').slice(0,max);
function sanFolder(raw){
  const parts=clean(raw,DL_MAX.folder).split('/').map(p=>p.trim()
    .replace(/[\\<>:"|?*\u0000-\u001f]/g,'-')
    .replace(/^\.+$/,'').replace(/^\.+/,'').slice(0,DL_MAX.seg).trim())
    .filter(Boolean).slice(0,DL_MAX.depth);
  return parts.join('/');
}
function sanTags(raw){
  const out=[];
  for(const t of clean(raw,1000).split(/[,\s]+/)){
    const tag=t.replace(/^#+/,'').toLowerCase().replace(/[^\p{L}\w-]/gu,'').slice(0,DL_MAX.tag);
    if(tag&&!out.includes(tag))out.push(tag);
    if(out.length>=DL_MAX.tags)break;
  }
  return out;
}
const validDate=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;
  /* componentes locais: toISOString (UTC) rejeitava datas boas a
     leste de UTC+12 */
  const p=d.split('-').map(Number),x=new Date(p[0],p[1]-1,p[2]);
  return x.getFullYear()===p[0]&&x.getMonth()===p[1]-1&&x.getDate()===p[2]};
const validTime=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t||'');
function ensureFolder(folder){
  if(!folder)return;
  folder.split('/').reduce((p,x)=>{const y=p?p+'/'+x:x;
    if(!S.folders.includes(y))S.folders.push(y);return y},'');
  if(typeof TA!=='undefined'&&TA)inv('create_folder',{path:folder}).catch(()=>{});
}
function findOrCreateNote(title,folder){
  let n=S.notes.find(x=>!x.trash&&(x.title||'').toLowerCase()===title.toLowerCase()
    &&(!folder||x.folder===folder));
  if(n){
    /* corpo limpo: sem repetir o título da nota como cabeçalho
       ('# Tasks' dentro da nota Tasks), remove o que já lá estava */
    const re=new RegExp('^\\s*#\\s+'+title.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*\\n?','i');
    if(re.test(String(n.body||'')))n.body=String(n.body).replace(re,'');
    return{n,created:false};
  }
  ensureFolder(folder);
  n=mk(title,folder,'');
  S.notes.unshift(n);
  if(typeof persistNew==='function')persistNew(n);
  return{n,created:true};
}
function appendLine(n,line,extra){
  const before=n.body;
  /* extra indentado linha a linha e com o traço escapado nas linhas
     que parecem tarefa/agendamento: indentar só não chega (subtarefa
     também casa no parser) e uma 2.ª linha '- [ ] x 📅 … 🔔' no
     parâmetro note virava tarefa com sino */
  const extraIndented=extra?extra.split('\n').map(l=>'  '
    +(/^\s*[-*]\s(\[.\]|📅)/.test(l)?'\\'+l.trimStart():l)).join('\n')+'\n':'';
  n.body=(String(n.body||'').trim()?String(n.body).replace(/\s*$/,'\n'):'')+line+'\n'+extraIndented;
  n.updated=now();
  if(typeof persistNew==='function')persistNew(n);
  save();renderSB();
  return before;
}
function openResult(n){
  if(innerWidth>760&&typeof window.__dsetView==='function')window.__dsetView('mesa');
  else openId(n.id);
}
function undoAppend(n,before,created){
  return ()=>{
    if(created){try{trash(n)}catch(e){}
      S.notes=S.notes.filter(x=>x.id!==n.id);
      if(typeof TA!=='undefined'&&TA)inv('delete_note',{id:n.id}).catch(()=>{});
      curId=(S.notes[0]&&S.notes[0].id)||null;
    }else{n.body=before;n.updated=now();
      if(typeof persistNew==='function')persistNew(n);}
    save();renderSB();
    if(innerWidth>760&&typeof window.__dsetView==='function')window.__dsetView('mesa');
    else go({t:'all'});
  };
}
function handleTaskEvent(route,q){
  const en=UI.lang==='en';
  const title=clean(q.get('title'),DL_MAX.title).replace(/\s+/g,' ').trim().replace(/\s*🔔\s*$/,'').trim();
  const date=clean(q.get('date'),10).trim();
  const time=clean(q.get('time'),5).trim();
  const end=clean(q.get('end'),5).trim();
  const note=clean(q.get('note'),2000).replace(/\r\n?/g,'\n').trim();
  const folder=sanFolder(q.get('folder'));
  const tags=sanTags(q.get('tags'));
  const notify=['1','true','yes','sim'].includes(clean(q.get('notify'),5).trim().toLowerCase());
  const leadRaw=parseInt(clean(q.get('lead'),6),10);
  const lead=[0,60,1440].includes(leadRaw)?leadRaw:0;
  const bad=msg=>{try{toast(msg)}catch(e){}return true};
  if(!title)return bad(en?'Empty link ignored':'Link vazio ignorado');
  if(date&&!validDate(date))return bad(en?'Invalid date, link ignored':'Data inválida, link ignorado');
  if(time&&!validTime(time))return bad(en?'Invalid time, link ignored':'Hora inválida, link ignorado');
  if(end&&!validTime(end))return bad(en?'Invalid end time, link ignored':'Hora final inválida, link ignorado');
  if(end&&!time)return bad(en?'End time needs a start time, link ignored':'Hora final precisa de hora inicial, link ignorado');
  if(end&&time&&end<=time)return bad(en?'End time before start, link ignored':'Hora final antes da inicial, link ignorado');
  if(route==='event'&&!date)return bad(en?'Event needs a date, link ignored':'Agendamento precisa de data, link ignorado');
  let tries=0;
  const doCreate=()=>{
    /* espera o boot carregar o cofre, mas com limite: cofre vazio ou
       todas as notas apagadas não pode deixar o toque a retry infinito */
    if((!S||!Array.isArray(S.notes)||!S.notes.length)&&tries++<40){setTimeout(doCreate,300);return}
    if(!S||!Array.isArray(S.notes))return;
    const tagStr=tags.length?' '+tags.map(t=>'#'+t).join(' '):'';
    /* notify=1: sino ligado e agendado já ao nascer; txt tem de ser o
       texto da linha (título + tags), que é a chave do sino */
    const arm=(n,txt)=>{
      if(!notify||!date||typeof window.taskBellEnable!=='function')return null;
      const t={n,txt,date,time};
      window.taskBellEnable(t,lead);
      return t;
    };
    const undoWithBell=(n,before,created,t)=>{
      const undo=undoAppend(n,before,created);
      return ()=>{if(t&&typeof window.taskBellDisable==='function')
        window.taskBellDisable(t);undo()};
    };
    const bellMsg=notify&&date?(en?', notification on':', aviso ligado'):'';
    if(route==='task'){
      const {n,created}=findOrCreateNote(en?'Tasks':'Tarefas',
        folder||'Caixa de entrada');
      const line='- [ ] '+title+(date?' 📅 '+date+(time?' '+time:''):'')+tagStr+(notify&&date?' 🔔':'');
      const before=appendLine(n,line,note);
      const bell=arm(n,title+tagStr);
      openResult(n);
      toast((en?'Task created':'Tarefa criada')+bellMsg,
        en?'Undo':'Desfazer',undoWithBell(n,before,created,bell));
    }else{
      const {n,created}=findOrCreateNote(en?'Schedule':'Agenda',
        folder||'Caixa de entrada');
      const line='- 📅 '+date+(time?' '+time+(end?'–'+end:''):'')+' '+title+tagStr+(notify?' 🔔':'');
      const before=appendLine(n,line,note);
      const bell=arm(n,title+tagStr);
      openResult(n);
      toast((en?'Event created':'Agendamento criado')+bellMsg,
        en?'Undo':'Desfazer',undoWithBell(n,before,created,bell));
    }
  };
  doCreate();
  return true;
}
function handle(rawUrl){
  try{
    const raw=String(rawUrl||'');
    if(!raw||raw.length>DL_MAX.url*2)return false;
    const nowMs=Date.now();
    /* get_current + evento duplicam; janela deslizante porque o poll
       de arranque vai até aos 10s e get_current devolve sempre o
       mesmo URL: sem renovar o carimbo, o poll dos 10s criava outra vez */
    if(seen.has(raw)&&nowMs-seen.get(raw)<8000){seen.set(raw,nowMs);return true}
    let u;try{u=new URL(raw)}catch(e){return false}
    if(u.protocol!=='marginalia:')return false;
    const route=(u.hostname||'')+(u.pathname||'').replace(/\/+$/,'');
    if(route==='task'||route==='/task'){seen.set(raw,nowMs);return handleTaskEvent('task',u.searchParams)}
    if(route==='event'||route==='/event'){seen.set(raw,nowMs);return handleTaskEvent('event',u.searchParams)}
    if(route!=='new'&&route!=='/new'){ /* só criar; rota nova em app velho avisa */
      try{toast(UI.lang==='en'?'Link not recognised, update Marginália':'Link não reconhecido, atualize a Marginália')}catch(e){}
      return false}
    const q=u.searchParams;
    let title=clean(q.get('title'),DL_MAX.title).replace(/\s+/g,' ').trim();
    let body=clean(q.get('body'),DL_MAX.body+1);
    const truncated=body.length>DL_MAX.body;
    if(truncated)body=body.slice(0,DL_MAX.body);
    body=body.replace(/\r\n?/g,'\n').trim();
    if(!title&&!body){try{toast(UI.lang==='en'?'Empty note link ignored':'Link de nota vazio ignorado')}catch(e){}return true}
    if(!title)title=(body.split('\n').find(l=>l.trim())||'').replace(/^#+\s*/,'').slice(0,80).trim()||(UI.lang==='en'?'Untitled':'Sem título');
    const folder=sanFolder(q.get('folder'));
    const tags=sanTags(q.get('tags'));
    const missing=tags.filter(t=>!new RegExp('(^|\\s)#'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(\\s|$)','iu').test(body));
    if(missing.length)body=(body?body+'\n\n':'')+missing.map(t=>'#'+t).join(' ');
    let tries=0;
    const create=()=>{
      if((!S||!Array.isArray(S.notes)||!S.notes.length)&&tries++<40){setTimeout(create,300);return}
      if(!S||!Array.isArray(S.notes))return;
      if(folder){
        folder.split('/').reduce((p,s)=>{const x=p?p+'/'+s:s;if(!S.folders.includes(x))S.folders.push(x);return x},'');
        if(typeof TA!=='undefined'&&TA)inv('create_folder',{path:folder}).catch(()=>{});
      }
      const n=mk(title,folder,body);
      S.notes.unshift(n);
      if(typeof persistNew==='function')persistNew(n);else if(typeof TA!=='undefined'&&TA)persist(n);
      save();openId(n.id);
      const msg=truncated
        ?(UI.lang==='en'?'Note created (text truncated: link limit)':'Nota criada (texto cortado: limite do link)')
        :(UI.lang==='en'?'Note created':'Nota criada');
      toast(msg,UI.lang==='en'?'Undo':'Desfazer',()=>{
        try{trash(n)}catch(e){}
        S.notes=S.notes.filter(x=>x.id!==n.id);
        if(typeof TA!=='undefined'&&TA)inv('delete_note',{id:n.id}).catch(()=>{});
        curId=(S.notes[0]&&S.notes[0].id)||null;save();go({t:'all'});
      });
    };
    seen.set(raw,nowMs);
    create();
    return true;
  }catch(e){console.error('deep-link',e);return false}
}
try{
  if(typeof noteDates==='function'){
    const _nd=noteDates;
    noteDates=function(n){
      const a=_nd(n),out=[...a];
      String(n.body||'').split('\n').forEach(l=>{
        const m=l.match(/^\s*-\s+📅\s(\d{4}-\d{2}-\d{2})/);
        if(m&&validDate(m[1])&&!out.includes(m[1]))out.push(m[1]);
      });
      return out;
    };
  }
}catch(e){}
window.__marginaliaDeepLink=handle;
window.__marginaliaPasteLink=function(){
  const en=typeof UI!=='undefined'&&UI.lang==='en';
  let m=document.getElementById('dlpaste');
  if(m)m.remove();
  m=document.createElement('div');m.id='dlpaste';
  m.style.cssText='position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45)';
  m.innerHTML='<div style="background:var(--sf,#221a33);color:var(--tx,#f2eefb);border-radius:22px 22px 0 0;padding:22px;width:100%;max-width:560px">'
    +'<b style="font-size:17px">'+(en?'Paste the link from Inde':'Colar o link da Inde')+'</b>'
    +'<p style="opacity:.75;font-size:13.5px;line-height:1.5">'+(en?'If tapping the chat link did nothing, copy it and paste here. The note, task or event is created the same way, all local.':'Se tocar no link do chat não fez nada, copie e cole aqui. A nota, tarefa ou agendamento nasce do mesmo jeito, tudo local.')+'</p>'
    +'<textarea id="dlpaste-tx" rows="3" placeholder="marginalia://task?..." style="width:100%;border-radius:14px;padding:12px;font-size:14px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit"></textarea>'
    +'<div style="display:flex;gap:10px;margin-top:14px"><button id="dlpaste-go" style="flex:1;border:0;border-radius:999px;padding:13px;font-weight:700;background:var(--ac,#9a7bff);color:#fff">'+(en?'Create':'Criar')+'</button>'
    +'<button id="dlpaste-x" style="border:0;border-radius:999px;padding:13px 20px;background:rgba(128,128,128,.25);color:inherit">'+(en?'Cancel':'Cancelar')+'</button></div></div>';
  document.body.appendChild(m);
  const tx=m.querySelector('#dlpaste-tx');setTimeout(()=>tx.focus(),60);
  m.querySelector('#dlpaste-x').onclick=()=>m.remove();
  m.addEventListener('click',e=>{if(e.target===m)m.remove()});
  m.querySelector('#dlpaste-go').onclick=()=>{
    const found=String(tx.value||'').match(/marginalia:\/\/\S+/);
    if(!found){try{toast(en?'No marginalia:// link found':'Nenhum link marginalia:// encontrado')}catch(e){}return}
    seen.delete(found[0]);
    if(handle(found[0]))m.remove();
  };
};
window.__marginaliaDeepLinkLimits=DL_MAX;
try{
  const T=window.__TAURI__;
  if(T&&T.event&&T.event.listen)T.event.listen('marginalia-open',e=>{
    const urls=Array.isArray(e.payload)?e.payload:[e.payload];
    urls.forEach(handle);
  });
  if(T&&T.core&&T.core.invoke){
    /* app fechado: URL que abriu o app. No Android a intent pode ser
       entregue depois do primeiro pedido e o evento pode disparar antes
       do listener existir, por isso pede várias vezes; o dedupe de 8s
       impede duplicar. */
    const poll=()=>T.core.invoke('deep_link_current').then(urls=>{
      (urls||[]).forEach(handle);
    }).catch(()=>{});
    [0,600,2000,5000,10000].forEach(ms=>setTimeout(poll,ms));
  }
}catch(e){}
})();
