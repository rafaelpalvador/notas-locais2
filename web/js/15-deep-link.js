/* Link de um toque (chat da Inde): marginalia://new?title=&body=&folder=&tags=
   Tudo local. O link SÓ cria nota: nenhuma outra ação é disparada por URL. */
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
function handle(rawUrl){
  try{
    const raw=String(rawUrl||'');
    if(!raw||raw.length>DL_MAX.url*2)return false;
    const nowMs=Date.now();
    if(seen.has(raw)&&nowMs-seen.get(raw)<8000)return true; /* get_current + evento duplicam */
    seen.set(raw,nowMs);
    let u;try{u=new URL(raw)}catch(e){return false}
    if(u.protocol!=='marginalia:')return false;
    const route=(u.hostname||'')+(u.pathname||'').replace(/\/+$/,'');
    if(route!=='new'&&route!=='/new')return false; /* só criar nota */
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
    const create=()=>{
      if(!S||!Array.isArray(S.notes)||!S.notes.length){setTimeout(create,300);return}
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
        :(UI.lang==='en'?'Note created from link':'Nota criada a partir do link');
      toast(msg,UI.lang==='en'?'Undo':'Desfazer',()=>{
        try{trash(n)}catch(e){}
        S.notes=S.notes.filter(x=>x.id!==n.id);
        if(typeof TA!=='undefined'&&TA)inv('delete_note',{id:n.id}).catch(()=>{});
        curId=(S.notes[0]&&S.notes[0].id)||null;save();go({t:'all'});
      });
    };
    create();
    return true;
  }catch(e){console.error('deep-link',e);return false}
}
window.__marginaliaDeepLink=handle;
window.__marginaliaDeepLinkLimits=DL_MAX;
try{
  const T=window.__TAURI__;
  if(T&&T.event&&T.event.listen)T.event.listen('marginalia-open',e=>{
    const urls=Array.isArray(e.payload)?e.payload:[e.payload];
    urls.forEach(handle);
  });
  if(T&&T.core&&T.core.invoke){
    /* app fechado: URL que abriu o app; espera o boot carregar o cofre */
    setTimeout(()=>{T.core.invoke('deep_link_current').then(urls=>{
      (urls||[]).forEach(handle);
    }).catch(()=>{})},600);
  }
}catch(e){}
})();
