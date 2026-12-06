/* ===== Busca instantânea indexada (SearchIndex) + Backlinks com contexto ===== */
(function(){
 const CACHE=new Map(); /* id -> { rev, tags, titleNorm, bodyNorm, folderNorm, links } */
 const BLREV=new Map(); /* targetLower -> Set<sourceNoteId> */
 const STATS={hits:0,misses:0,rebuilds:0};
 const LINK_RE=/(?:\[\[|@\[)([^\]|]+?)(?:\|[^\]]*)?\]\]?/g;

 function fastHash(s){
  const len=s.length;
  if(len<=96)return s;
  const mid=len>>1;
  return len+':'+s.slice(0,32)+'|'+s.slice(mid-16,mid+16)+'|'+s.slice(len-32);
 }
 function revOf(n){
  const p=n.props?JSON.stringify(n.props):'';
  return (n.updated||'')+'|'+(n.title||'')+'|'+(n.folder||'')+'|'+fastHash(n.body||'')+'|'+p;
 }

 const _tagsOfRaw=tagsOf;
 function unindexBacklinks(id){
  const prev=CACHE.get(id);
  if(!prev)return;
  prev.links.forEach((_,k)=>{
   const s=BLREV.get(k);
   if(s){s.delete(id);if(!s.size)BLREV.delete(k)}
  });
 }

 function extractLinks(body){
  const links=new Map();
  const L=String(body||'').split('\n');
  let code=false;
  for(let i=0;i<L.length;i++){
   const line=L[i];
   if(/^```/.test(line)){code=!code;continue}
   if(code)continue;
   LINK_RE.lastIndex=0;
   let m;
   const seenOnLine=new Set();
   while((m=LINK_RE.exec(line))){
    const key=m[1].trim().toLowerCase();
    if(!key||seenOnLine.has(key))continue;
    seenOnLine.add(key);
    if(!links.has(key))links.set(key,[]);
    /* se a linha tiver só o link, puxa contexto da linha anterior/seguinte */
    let ctx=line;
    const stripped=plain(line).replace(/^[#>\-*\s]+/,'').trim();
    if(stripped.length<=m[1].trim().length+4){
     const prev=i>0&&L[i-1].trim()&&!/^```/.test(L[i-1])?L[i-1].trim():'';
     const next=i+1<L.length&&L[i+1].trim()&&!/^```/.test(L[i+1])?L[i+1].trim():'';
     if(prev)ctx=prev+' · '+line;
     else if(next)ctx=line+' · '+next;
    }
    links.get(key).push({lineIdx:i,text:ctx,rawLine:line});
   }
  }
  return links;
 }

 function buildEntry(n){
  unindexBacklinks(n.id);
  const bodyClean=clean(n.body||'');
  const tags=_tagsOfRaw(n);
  const links=extractLinks(n.body||'');
  const e={
   rev:revOf(n),
   tags,
   titleNorm:nz(n.title||''),
   bodyNorm:nz(bodyClean),
   folderNorm:nz(n.folder||''),
   links
  };
  CACHE.set(n.id,e);
  links.forEach((_,k)=>{
   let s=BLREV.get(k);
   if(!s){s=new Set();BLREV.set(k,s)}
   s.add(n.id);
  });
  STATS.rebuilds++;
  return e;
 }

 function entry(n){
  if(!n)return null;
  const rev=revOf(n),curE=CACHE.get(n.id);
  if(curE&&curE.rev===rev){STATS.hits++;return curE}
  STATS.misses++;
  const built=buildEntry(n);
  if(typeof DIRTY!=='undefined')DIRTY.add(n.id);
  return built;
 }

 function sync(){
  const ids=new Set();
  for(const n of S.notes){
   ids.add(n.id);
   const rev=revOf(n),curE=CACHE.get(n.id);
   if(!curE||curE.rev!==rev){
    STATS.misses++;
    buildEntry(n);
    if(typeof DIRTY!=='undefined')DIRTY.add(n.id);
   }else{
    STATS.hits++;
   }
  }
  for(const id of [...CACHE.keys()]){
   if(!ids.has(id)){
    unindexBacklinks(id);
    CACHE.delete(id);
    if(typeof unix==='function')unix(id);
   }
  }
 }

 function invalidate(id){
  if(id){
   unindexBacklinks(id);
   CACHE.delete(id);
   if(typeof DIRTY!=='undefined')DIRTY.add(id);
  }else{
   CACHE.clear();
   BLREV.clear();
   if(typeof TKS!=='undefined')TKS.clear();
   if(typeof IX!=='undefined')IX.clear();
  }
 }

 /* Acelera tagsOf() usando cache por revisão */
 tagsOf=function(n){
  const e=entry(n);
  return e?e.tags.slice():[];
 };

 /* Mantém IX/TKS e SearchIndex sincronizados mesmo quando notas mudam fora de curId */
 const _ensBase=ens;
 ens=function(){
  sync();
  _ensBase();
 };

 /* Busca instantânea: índice invertido + bônus de título + fallback de substring */
 const _searchBase=search;
 search=function(q){
  ens();
  const qs=tok(q);
  if(!qs.length)return S.notes.slice();
  const scores=new Map();
  const rawRes=_searchBase(q);
  rawRes.forEach((n,idx)=>{scores.set(n.id,(rawRes.length-idx)*10)});
  const qNorm=nz(q).trim();
  for(const n of S.notes){
   const e=entry(n);
   if(!e)continue;
   if(e.titleNorm===qNorm){
    scores.set(n.id,(scores.get(n.id)||0)+500);
   }else if(qNorm.length>=2&&e.titleNorm.includes(qNorm)){
    scores.set(n.id,(scores.get(n.id)||0)+200);
   }else if(!scores.has(n.id)){
    /* fallback de substring (ex.: busca no meio da palavra) */
    const hay=e.titleNorm+' '+e.folderNorm+' '+e.bodyNorm;
    if(qs.every(w=>hay.includes(w))){
     scores.set(n.id,e.titleNorm.includes(qs[0])?40:10);
    }
   }
  }
  const byId=new Map(S.notes.map(n=>[n.id,n]));
  return [...scores.entries()]
   .sort((a,b)=>b[1]-a[1])
   .map(([id])=>byId.get(id))
   .filter(Boolean);
 };

 /* Backlinks indexados em O(1) com número de linha e contexto */
 function backlinksFor(n){
  if(!n||!n.title)return[];
  sync();
  const key=n.title.trim().toLowerCase();
  const ids=BLREV.get(key);
  if(!ids||!ids.size)return[];
  const byId=new Map(S.notes.map(x=>[x.id,x]));
  const out=[];
  ids.forEach(id=>{
   if(id===n.id)return;
   const src=byId.get(id),e=CACHE.get(id);
   if(!src||!e)return;
   const hits=e.links.get(key)||[];
   if(hits.length)out.push({n:src,hits,lines:hits.map(h=>h.text)});
  });
  out.sort((a,b)=>(b.n.updated||'').localeCompare(a.n.updated||''));
  return out;
 }
 backlinks=backlinksFor;

 function blCtxSnippet(text,title){
  const p=plain(text).replace(/^[#>\-*\s]+/,'').replace(/^\[[ xX]\]\s*/,'').replace(/\s+/g,' ').trim();
  const tl=title.toLowerCase(),pl=p.toLowerCase(),i=pl.indexOf(tl);
  let s=p;
  if(p.length>150){
   const a=Math.max(0,i<0?0:i-55);
   s=(a?'…':'')+p.slice(a,a+150)+(a+150<p.length?'…':'');
  }
  const j=s.toLowerCase().indexOf(tl);
  if(j<0)return esc(s);
  return esc(s.slice(0,j))+'<mark class="bl-hit">'+esc(s.slice(j,j+title.length))+'</mark>'+esc(s.slice(j+title.length));
 }

 function blRenderHtml(n){
  const b=backlinksFor(n);
  if(!b.length)return'<span class="mu">Nenhuma nota cita esta ainda.</span>';
  return b.map(x=>{
   const more=x.hits.length>3?'<span class="bl-cnt">+'+(x.hits.length-3)+'</span>':'';
   const rows=x.hits.slice(0,3).map(h=>'<button type="button" class="bl-ctx" data-blid="'+esc(x.n.id)+'" data-blline="'+h.lineIdx+'" title="Abrir nota na linha '+(h.lineIdx+1)+'"><span class="bl-ln">L'+(h.lineIdx+1)+'</span>'+blCtxSnippet(h.text,n.title)+'</button>').join('');
   return'<div class="bl-item"><a class="wl" data-id="'+esc(x.n.id)+'">'+esc(x.n.title)+'</a>'+more+rows+'</div>';
  }).join('');
 }

 /* Atualiza seção "Citada por" em rel(n) */
 const _rel12=rel;
 rel=function(n){
  const h=_rel12(n),a=h.indexOf('<b>Citada por</b>'),b=h.indexOf('<b>Pasta</b>');
  return a<0||b<0?h:h.slice(0,a)+'<b>Citada por</b>'+blRenderHtml(n)+h.slice(b);
 };

 /* Atualiza popover #blp ao clicar em #blb */
 document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('#blb');
  if(!t)return;
  const n=cur(),p=$('#blp');
  if(!p||!n)return;
  p.innerHTML='<div class="row"><b>Citada por</b></div>'+blRenderHtml(n);
 });

 /* Clique em um trecho de backlink -> abre a nota e salta para a linha citada */
 function jumpToLine(lineIdx){
  const lnNum=Math.max(1,(+lineIdx|0)+1);
  if(document.body.dataset.m!=='read'&&window.cmView){
   const v=cmView();
   if(v&&v.state&&v.state.doc.lines>=lnNum){
    const line=v.state.doc.line(lnNum);
    v.dispatch({selection:{anchor:line.from,head:line.to},scrollIntoView:true});
    v.focus();
    setTimeout(()=>{
     try{
      const dom=v.domAtPos(line.from).node;
      const el=(dom.nodeType===1?dom:dom.parentElement)?.closest('.cm-line');
      if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('tocflash');setTimeout(()=>el.classList.remove('tocflash'),1500)}
     }catch(e){}
    },40);
    return true;
   }
  }
  const pv=$('#pv');
  if(pv){
   const els=[...pv.querySelectorAll('p,li,h1,h2,h3,h4,blockquote,td,th')];
   const hit=els.find(el=>el.querySelector('a.wl'));
   if(hit){hit.scrollIntoView({behavior:'smooth',block:'center'});hit.classList.add('tocflash');setTimeout(()=>hit.classList.remove('tocflash'),1500);return true}
  }
  return false;
 }

 document.addEventListener('click',e=>{
  const btn=e.target.closest&&e.target.closest('.bl-ctx[data-blid]');
  if(!btn)return;
  e.preventDefault();e.stopPropagation();
  const pop=$('#blp');if(pop)pop.hidden=true;
  const id=btn.dataset.blid,lineIdx=+btn.dataset.blline||0;
  if(id&&id!==curId)openId(id);
  setTimeout(()=>jumpToLine(lineIdx),80);
 },true);

 /* Mantém índice sincronizado com eventos do barramento interno */
 if(window.AppBus){
  AppBus.on('note:save',d=>{if(d&&d.note)entry(d.note)});
  AppBus.on('note:open',()=>{try{blCount()}catch(e){}});
 }

 window.SearchIndex={
  sync,
  entry,
  invalidate,
  backlinksFor,
  jumpToLine,
  stats:()=>({indexed:CACHE.size,hits:STATS.hits,misses:STATS.misses,rebuilds:STATS.rebuilds,backlinkTargets:BLREV.size})
 };
})();
