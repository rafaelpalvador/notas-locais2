/* NEW14: recursos inspirados no Joplin */
/* ---------- 1) Sincronização WebDAV com criptografia de ponta a ponta ---------- */
const WD={cfg:{},busy:false,last:0,err:'',key:null,keyFor:''};
try{WD.cfg=JSON.parse(localStorage.getItem('ln:wd')||'{}')}catch(e){}
try{WD.last=+localStorage.getItem('ln:wdlast')||0}catch(e){}
const wdSaveCfg=()=>{try{localStorage.setItem('ln:wd',JSON.stringify(WD.cfg))}catch(e){}};
let WDB={};try{WDB=JSON.parse(localStorage.getItem('ln:wdbase')||'{}')}catch(e){}
let WDAS=new Set();try{WDAS=new Set(JSON.parse(localStorage.getItem('ln:wdas')||'[]'))}catch(e){}
const wdPersist=()=>{if(window.SYNCT&&SYNCT.cur!=='cloud')return;try{localStorage.setItem('ln:wdbase',JSON.stringify(WDB));localStorage.setItem('ln:wdas',JSON.stringify([...WDAS]));localStorage.setItem('ln:wdlast',String(WD.last))}catch(e){}};
const b64e=u8=>{let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)};
const b64d=s=>{const b=atob(s||''),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const u8=x=>x instanceof Uint8Array?x:typeof x==='string'?new TextEncoder().encode(x):new Uint8Array(x);
function wdUrl(p){let b=(WD.cfg.url||'').trim();if(!/\/$/.test(b))b+='/';const dir=(WD.cfg.dir||'NotasLocais').replace(/^\/+|\/+$/g,'');return b+dir.split('/').map(encodeURIComponent).join('/')+'/'+(p||'').split('/').map(encodeURIComponent).join('/')}
async function wdReq(method,path,body,hdr){const h=Object.assign({'Authorization':'Basic '+b64e(u8((WD.cfg.user||'')+':'+(WD.cfg.pass||'')))},hdr||{}),url=wdUrl(path);
 if(AT){const r=await AT.invoke('http_req',{method,url,headers:h,body:body==null?null:b64e(u8(body))});return{status:r.status,body:b64d(r.body),etag:r.headers.etag||r.headers.ETag||''}}
 let r;try{r=await fetch(url,{method,headers:h,body:body==null?undefined:u8(body),cache:'no-store'})}catch(e){throw new Error('Sem conexão com o servidor (no navegador, o servidor precisa permitir CORS; no app do Windows/Android isso não é necessário).')}
 return{status:r.status,body:new Uint8Array(await r.arrayBuffer()),etag:r.headers.get('etag')||''}}
async function wdKey(salt){const pw=WD.cfg.e2ee||'';if(!pw)return null;const k=pw+'|'+salt;if(WD.keyFor===k)return WD.key;
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 WD.key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(salt),iterations:250000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);WD.keyFor=k;return WD.key}
const MAG=[78,76,69,49];
async function wdEnc(key,data){data=u8(data);if(!key)return data;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data)),o=new Uint8Array(16+c.length);o.set(MAG,0);o.set(iv,4);o.set(c,16);return o}
async function wdDec(key,data){data=u8(data);const enc=data.length>16&&MAG.every((v,i)=>data[i]===v);if(!enc)return data;if(!key)throw new Error('Os dados no servidor estão criptografados: informe a senha de criptografia.');
 try{return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(4,16)},key,data.slice(16)))}catch(e){throw new Error('Senha de criptografia incorreta.')}}
const td=x=>new TextDecoder().decode(x);
async function wdMkcol(p){const r=await wdReq('MKCOL',p,null);if(r.status===401)throw new Error('Usuário ou senha do servidor incorretos.');return r.status}
async function wdEnsure(){const base=(WD.cfg.dir||'NotasLocais').replace(/^\/+|\/+$/g,'').split('/');let acc='';
 /* cria cada nível da pasta base */
 const keep=WD.cfg.dir;try{for(const s of base){acc=acc?acc+'/'+s:s;WD.cfg.dir=acc;await wdMkcol('')}}finally{WD.cfg.dir=keep}
 await wdMkcol('notes');await wdMkcol('assets')}
async function wdMeta(){let r=await wdReq('GET','sync.json',null);
 if(r.status===401)throw new Error('Usuário ou senha do servidor incorretos.');
 if(r.status===404){await wdEnsure();const salt=b64e(crypto.getRandomValues(new Uint8Array(16))),key=await wdKey(salt),m={v:1,enc:!!key,salt,check:key?b64e(await wdEnc(key,'ok')):''};
  const w=await wdReq('PUT','sync.json',JSON.stringify(m),{'Content-Type':'application/json'});if(w.status>=300)throw new Error('Não foi possível gravar no servidor ('+w.status+').');return{m,key}}
 if(r.status>=300)throw new Error('Servidor respondeu '+r.status+'. Confira o endereço.');
 let m;try{m=JSON.parse(td(r.body))}catch(e){throw new Error('Arquivo sync.json inválido no servidor.')}
 const key=m.enc?await wdKey(m.salt):null;if(m.enc&&!key)throw new Error('Os dados no servidor estão criptografados: informe a senha de criptografia.');
 if(!m.enc&&WD.cfg.e2ee)throw new Error('Esta pasta do servidor foi criada sem criptografia. Use outra pasta ou apague a senha de criptografia.');
 if(m.enc&&td(await wdDec(key,b64d(m.check)))!=='ok')throw new Error('Senha de criptografia incorreta.');return{m,key}}
const wdAssetsOf=n=>{const o=new Set();for(const m of String(n.body||'').matchAll(/assets\/([^\s)"'\]]+)|```(?:audio|pdf) ([^\s`]+)|img:([^\s`]+)/g)){const a=m[1]||m[2]||m[3];if(a&&!/[\/\\]/.test(a))o.add(a)}
 Object.values(n.props||{}).forEach(v=>{v=String(v);if(/^[\w.-]+\.(png|jpe?g|gif|webp|svg|pdf|webm|m4a|mp3|wav|ogg)$/i.test(v))o.add(v)});return o};
const wdNoteObj=n=>({id:n.id,title:n.title,folder:n.folder||'',created:n.created,updated:n.updated,body:n.body,props:n.props||{}});
function wdStatus(t){WD.err=t||'';const el=$('#wdst');if(el){el.textContent=WD.busy?'☁ Sincronizando…':WD.err?'☁ Erro na sincronização':WD.last?'☁ Sincronizado '+new Date(WD.last).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'}):'☁ Sincronizar';el.classList.toggle('err',!!WD.err);el.title=WD.err||'Clique para sincronizar agora'}const m=$('#wdmsg');if(m)m.textContent=WD.err||(WD.last?'Última sincronização: '+new Date(WD.last).toLocaleString(loc()):'')}
async function wdSync(manual){if(!WD.cfg.url){if(manual)wdOpen();return}if(WD.busy)return;WD.busy=true;wdStatus();let up=0,dn=0,cf=0,dl=0,jn=0,cfx=0;
 try{for(let attempt=0;attempt<3;attempt++){
  const{key}=await wdMeta();let r=await wdReq('GET','index.json',null),idx={notes:{},folders:[],assets:[]},etag='';
  if(r.status===200){idx=JSON.parse(td(await wdDec(key,r.body)));etag=r.etag}else if(r.status!==404)throw new Error('Erro ao ler o índice ('+r.status+').');
  idx.notes=idx.notes||{};const R=idx.notes,L=new Map(S.notes.map(n=>[n.id,n])),ids=new Set([...Object.keys(R),...L.keys(),...Object.keys(WDB)]),push=[],pull=[],delR=[],delL=[],now0=new Date().toISOString();let changed=false;
  for(const id of ids){if(LK[id])continue;const l=L.get(id),rr=R[id],b=WDB[id],lh=l?nh(l):null;
   if(rr&&rr.d){if(l){if(b!==undefined&&lh===b){delL.push(l);delete WDB[id]}else{push.push(l)}}else delete WDB[id];continue}
   if(rr&&!l){if(b!==undefined){R[id]={d:now0};delR.push(id);delete WDB[id];changed=true}else pull.push(rr.h?[id,rr.h]:[id,''])}
   else if(l&&!rr)push.push(l);
   else if(l&&rr){if(rr.h===lh)WDB[id]=lh;else if(lh===b)pull.push([id,rr.h]);else if(rr.h===b)push.push(l);else{pull.push([id,rr.h,'conf']);cf++}}}
  for(const[id,h,conf]of pull){const g=await wdReq('GET','notes/'+id+'.json',null);if(g.status!==200)continue;const o=JSON.parse(td(await wdDec(key,g.body)));let l=S.notes.find(n=>n.id===id);let mrg=null;
   if(conf&&l){mrg=window.wdMergeNote?wdMergeNote(WDB[id],l,o):null;if(mrg){Object.assign(o,mrg.o);cf--;if(mrg.conflicts)cfx++;else jn++}
    else{const c=mk(l.title+' (conflito '+new Date().toLocaleString(loc())+')',l.folder,l.body);c.props={...(l.props||{})};S.notes.push(c);persistNew(c);push.push(c)}}
   if(l){Object.assign(l,{title:o.title,folder:o.folder||'',created:o.created||l.created,updated:o.updated||now(),body:o.body,props:o.props||{}})}else{l={id,title:o.title,folder:o.folder||'',created:o.created||now(),updated:o.updated||now(),body:o.body,props:o.props||{}};S.notes.push(l)}
   (l.folder||'').split('/').filter(Boolean).reduce((p,s)=>{const x=p?p+'/'+s:s;if(!S.folders.includes(x))S.folders.push(x);return x},'');
   persistNew(l);if(mrg){l.updated=now();push.push(l)}else WDB[id]=nh(l);dn++}
  for(const l of delL){try{trash(l);if(FH)fsDel(l.id);if(AT)AT.invoke('delete_note',{id:l.id}).catch(()=>{})}catch(e){}S.notes=S.notes.filter(n=>n.id!==l.id);if(curId===l.id)curId=S.notes[0]&&S.notes[0].id;dl++}
  for(const l of push){const w=await wdReq('PUT','notes/'+l.id+'.json',await wdEnc(key,JSON.stringify(wdNoteObj(l))),{'Content-Type':'application/octet-stream'});if(w.status>=300)throw new Error('Falha ao enviar nota ('+w.status+').');const h=nh(l);R[l.id]={u:l.updated,h};WDB[l.id]=h;up++;changed=true}
  for(const id of delR){try{await wdReq('DELETE','notes/'+id+'.json',null)}catch(e){}}
  const fo=new Set([...(idx.folders||[]),...S.folders]);fo.forEach(f=>{if(!S.folders.includes(f))S.folders.push(f)});if((idx.folders||[]).length!==fo.size){idx.folders=[...fo].sort();changed=true}
  /* anexos */
  const ra=new Set(idx.assets||[]),need=new Set();S.notes.forEach(n=>wdAssetsOf(n).forEach(a=>need.add(a)));
  for(const a of need)if(!ra.has(a)){let bl=null;try{bl=await getA(a)}catch(e){}if(!bl)continue;const w=await wdReq('PUT','assets/'+a,await wdEnc(key,new Uint8Array(await bl.arrayBuffer())),{'Content-Type':'application/octet-stream'});if(w.status<300){ra.add(a);WDAS.add(a);changed=true}}
  for(const a of ra)if(need.has(a)&&!WDAS.has(a)){let have=false;try{have=!!(await getA(a))}catch(e){}if(!have){const g=await wdReq('GET','assets/'+a,null);if(g.status===200){try{await putA(a,new Blob([await wdDec(key,g.body)],{type:mime(a)}))}catch(e){}}}WDAS.add(a)}
  idx.assets=[...ra];
  if(changed||r.status===404){const w=await wdReq('PUT','index.json',await wdEnc(key,JSON.stringify(idx)),etag?{'If-Match':etag}:{});if(w.status===412){continue}if(w.status>=300)throw new Error('Falha ao gravar o índice ('+w.status+').')}
  break}
  WD.last=Date.now();wdPersist();if(dn||dl){save();if(!TA)try{localStorage.setItem('ln:v1',JSON.stringify(S))}catch(e){}if(view.t==='n'&&cur())show();else go(view)}renderSB();wdStatus();
  window.__wdLastRes={up,dn,dl,jn,cfx};if(manual||dn||cf||jn||cfx)toast((window.SYNCT&&SYNCT.cur==='lan'?'Wi-Fi: ':'Sincronizado: ')+up+' enviadas, '+dn+' recebidas'+(dl?', '+dl+' excluídas':'')+(cf?', '+cf+' conflito(s) — cópia criada':'')+(jn?', '+jn+' nota(s) editada(s) nos dois aparelhos foram juntadas':'')+(cfx?', '+cfx+' nota(s) com trechos para conferir (⟪ conflito ⟫)':''))}
 catch(e){wdStatus(e.message||String(e));if(manual)toast(e.message||'Falha na sincronização')}
 finally{WD.busy=false;wdStatus(WD.err)}}
function wdOpen(){let m=$('#wdm');if(!m){m=document.createElement('div');m.id='wdm';m.className='wdmod';document.body.appendChild(m)}const c=WD.cfg;
 m.innerHTML='<div class="mbox"><div class="mh"><b>Sincronização (WebDAV)</b><button class="mx2" data-wdx aria-label="Fechar">✕</button></div>'+
 '<p class="mu">Funciona com Nextcloud, ownCloud, Koofr, kDrive, pCloud, Box e qualquer servidor WebDAV — como o Joplin. Use a mesma configuração no Windows e no Android.</p>'+
 '<label>Endereço WebDAV<input id="wdu" placeholder="https://seu-servidor/remote.php/dav/files/USUARIO/" value="'+esc(c.url||'')+'"></label>'+
 '<div class="r2"><label>Usuário<input id="wdn" autocomplete="username" value="'+esc(c.user||'')+'"></label><label>Senha (ou senha de app)<input id="wdp" type="password" autocomplete="current-password" value="'+esc(c.pass||'')+'"></label></div>'+
 '<label>Pasta no servidor<input id="wdd" value="'+esc(c.dir||'NotasLocais')+'"></label>'+
 '<label>Senha de criptografia (ponta a ponta, opcional)<input id="wde" type="password" placeholder="Deixe vazio para não criptografar" value="'+esc(c.e2ee||'')+'"></label>'+
 '<small class="mu">Com essa senha, notas e anexos são criptografados (AES-256) antes de sair do aparelho; o servidor só vê dados embaralhados. Guarde a senha: sem ela não dá para recuperar.</small>'+
 '<label class="ck"><input type="checkbox" id="wda"'+(c.auto!==false?' checked':'')+'> Sincronizar automaticamente (ao abrir, a cada 5 min e após editar)</label>'+
 '<div class="mb2"><button data-wds class="pri">Salvar e sincronizar</button>'+(c.url?'<button data-wdoff>Desconectar</button>':'')+'</div><small id="wdmsg" class="mu"></small>'+
 '<details><summary>Endereços comuns</summary><ul class="mu"><li>Nextcloud: https://servidor/remote.php/dav/files/USUARIO/</li><li>Koofr: https://app.koofr.net/dav/Koofr/</li><li>pCloud (UE): https://ewebdav.pcloud.com/</li><li>kDrive: https://ID.connect.kdrive.infomaniak.com/</li><li>ownCloud: https://servidor/remote.php/webdav/</li></ul><p class="mu">Google Drive e Proton Drive não têm WebDAV.</p></details></div>';
 m.hidden=false;wdStatus(WD.err)}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 if(t.closest('[data-wdx]')||t.id==='wdm'){$('#wdm').hidden=true;return}
 if(t.closest('[data-wds]')){WD.cfg={url:$('#wdu').value.trim(),user:$('#wdn').value.trim(),pass:$('#wdp').value,dir:$('#wdd').value.trim()||'NotasLocais',e2ee:$('#wde').value,auto:$('#wda').checked};WD.keyFor='';wdSaveCfg();wdSync(true);return}
 if(t.closest('[data-wdoff]')){WD.cfg={};WDB={};WDAS=new Set();WD.last=0;wdSaveCfg();wdPersist();$('#wdm').hidden=true;wdStatus();toast('Sincronização desconectada');return}
 if(t.id==='wdst'){e.stopPropagation();if(!WD.cfg.url)wdOpen();else wdSync(true);return}
 if(t.id==='wdo'){t.closest('.pop')&&(t.closest('.pop').hidden=true);wdOpen()}});
(function(){const ap=$('#ap');if(ap)ap.insertAdjacentHTML('beforeend','<div class="row"><b>Sincronização</b><button id="wdo">Sincronizar com WebDAV / Nextcloud…</button></div>');
 const tr=$('#trk');if(tr)tr.insertAdjacentHTML('afterend','<button id="wdst" class="wdst">☁ Sincronizar</button>');wdStatus();
 let t5=null;const auto=()=>WD.cfg.url&&WD.cfg.auto!==false;setTimeout(()=>{if(auto())wdSync(false)},3000);setInterval(()=>{if(auto())wdSync(false)},300000);
 const sv=save;save=function(){const r=sv.apply(this,arguments);if(auto()){clearTimeout(t5);t5=setTimeout(()=>wdSync(false),20000)}return r};
 document.addEventListener('visibilitychange',()=>{if(auto()&&document.visibilityState==='hidden')wdSync(false);if(auto()&&document.visibilityState==='visible'&&Date.now()-WD.last>60000)wdSync(false)})})();

/* ---------- 2) Nota do tipo tarefa (com alarme) ---------- */
RES.push('todo','fixada','alarme');
const isTodo=n=>!!n&&!!(n.props||{}).todo;const todoDone=n=>isTodo(n)&&n.props.todo==='x';
function todoSet(n,v){n.props=n.props||{};if(v===null){delete n.props.todo;delete n.props.alarme}else n.props.todo=v;n.updated=now();persistNew(n);save();if(n.id===curId)todoHdr();renderSB();if(document.body.dataset.v==='l')go(view)}
function todoHdr(){const n=cur(),w=$('#tdw');if(!w||!n)return;const t=isTodo(n);w.innerHTML=t?'<label class="tdck"><input type="checkbox" id="tdc"'+(todoDone(n)?' checked':'')+'> Concluída</label><input type="datetime-local" id="tda" title="Alarme" value="'+esc(String((n.props||{}).alarme||'').replace(' ','T'))+'"><button class="cvbtn" id="tdb" title="Voltar a ser nota comum">× Tarefa</button>':'<button class="cvbtn" id="tdb" title="Transformar esta nota numa tarefa com caixa de concluir e alarme">☐ Tarefa</button>'}
(function(){const fv=$('#fv');if(fv)fv.insertAdjacentHTML('afterend','<span id="tdw"></span>')})();
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const n=cur();
 if(t.id==='tdb'&&n){todoSet(n,isTodo(n)?null:'0');return}
 const ck=t.closest('[data-tdid]');if(ck){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const x=S.notes.find(y=>y.id===ck.dataset.tdid);if(x)todoSet(x,todoDone(x)?'0':'x')}},true);
document.addEventListener('change',e=>{const n=cur();if(!n)return;if(e.target.id==='tdc')todoSet(n,e.target.checked?'x':'0');else if(e.target.id==='tda'){n.props=n.props||{};const v=e.target.value.replace('T',' ');if(v)n.props.alarme=v;else delete n.props.alarme;n.updated=now();persistNew(n);save();try{delete REMS['na|'+n.id]}catch(x){}}});
const _show14=show;show=function(){const r=_show14.apply(this,arguments);try{todoHdr()}catch(e){}return r};
SM.push(['td','Tarefas (notas)',n=>isTodo(n)&&!todoDone(n)]);
setInterval(()=>{const d=new Date(),p=x=>String(x).padStart(2,'0'),nowS=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
 for(const n of S.notes){const a=isTodo(n)&&!todoDone(n)&&(n.props||{}).alarme;if(!a||a>nowS)continue;const k='na|'+n.id+'|'+a;if(typeof REMS!=='undefined'&&REMS[k])continue;if(typeof REMS!=='undefined'){REMS[k]=1;try{localStorage.setItem('ln:rem',JSON.stringify(REMS))}catch(e){}}
  toast('⏰ '+n.title,'Abrir',()=>openId(n.id));try{if(window.Notification&&Notification.permission==='granted')new Notification('Marginália Notes',{body:n.title})}catch(e){}}},30000);
/* ---------- 8) Ordenação e notas fixadas ---------- */
let SORT={k:'title',d:1};try{SORT=Object.assign(SORT,JSON.parse(localStorage.getItem('ln:sort')||'{}'))}catch(e){}
const isPin=n=>!!(n.props||{}).fixada;
function sortNotes(a,keepOrder){const k=SORT.k,d=SORT.d,v=n=>k==='title'?(n.title||'').toLowerCase():k==='created'?(n.created||''):(n.updated||'');
 const o=a.slice();if(!keepOrder)o.sort((x,y)=>{const p=v(x),q=v(y);return(k==='title'?p.localeCompare(q,undefined,{numeric:true}):p<q?-1:p>q?1:0)*d});
 return o.filter(isPin).concat(o.filter(n=>!isPin(n)).sort((x,y)=>keepOrder?0:(todoDone(x)-todoDone(y))))}
const _listFor14=listFor;listFor=function(){const r=_listFor14.apply(this,arguments);if(r&&Array.isArray(r[1]))r[1]=sortNotes(r[1],view.t==='q'&&!SORT.qs);return r};
notesIn=f=>sortNotes(S.notes.filter(n=>(n.folder||'')===f));
function pinSet(ns,v){ns.forEach(n=>{n.props=n.props||{};if(v)n.props.fixada='1';else delete n.props.fixada;n.updated=now();persistNew(n)});save();renderSB();if(document.body.dataset.v==='l')go(view)}
const _card14=card;card=function(n,q){let h=_card14(n,q);const pre=(isTodo(n)?'<input type="checkbox" class="tdc2" data-tdid="'+n.id+'"'+(todoDone(n)?' checked':'')+'> ':'')+(isPin(n)?'<span class="pin" title="Fixada">📌</span> ':'');
 if(pre)h=h.replace('<b>',pre+'<b>');if(todoDone(n))h=h.replace('class="cd"','class="cd tddone"');return h};
const _noteRow14=noteRow;noteRow=function(n,dp){let h=_noteRow14(n,dp);if(isTodo(n))h=h.replace(/<svg class="fic"[\s\S]*?<\/svg>|<i class="nic2">[\s\S]*?<\/i>/,'<input type="checkbox" class="tdc2" data-tdid="'+n.id+'"'+(todoDone(n)?' checked':'')+'>');
 if(isPin(n))h=h.replace('<span class="u">','<span class="u"><span class="pin">📌</span>');if(todoDone(n))h=h.replace('class="it tn','class="it tn tddone');return h};
(function(){const h=document.querySelector('#s-fl h4 .ftb')||null;const add=()=>{const tb=document.querySelector('#s-fl h4 .ftb');if(!tb||tb.querySelector('[data-tb="sort"]'))return;tb.insertAdjacentHTML('afterbegin','<button data-tb="sort" title="Ordenar notas" aria-label="Ordenar notas"><svg class="fic" viewBox="0 0 24 24"><path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M14 6h7M14 11h5M14 16h3"/></svg></button>')};
 const rs=renderSB;renderSB=function(){rs.apply(this,arguments);add()};})();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.ftb [data-tb="sort"]');if(!b)return;e.stopImmediatePropagation();const m=$('#xm'),r=b.getBoundingClientRect(),o=[['title','Título'],['updated','Data de atualização'],['created','Data de criação']];
 m.innerHTML='<div class="mu" style="padding:4px 10px;font-size:12px">ORDENAR POR</div>'+o.map(([k,l])=>'<button data-srt="'+k+'">'+(SORT.k===k?'✓ ':'')+l+'</button>').join('')+'<hr><button data-srt="dir">'+(SORT.d>0?'↑ Crescente':'↓ Decrescente')+' (inverter)</button><button data-srt="qs">'+(SORT.qs?'✓ ':'')+'Aplicar também nas buscas</button>';
 m.style.left=Math.min(r.left,innerWidth-230)+'px';m.style.top=(r.bottom+4)+'px';m.hidden=false},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#xm [data-srt]');if(!b)return;e.stopImmediatePropagation();const k=b.dataset.srt;
 if(k==='dir')SORT.d=-SORT.d;else if(k==='qs')SORT.qs=!SORT.qs;else{if(SORT.k!==k)SORT.d=k==='title'?1:-1;SORT.k=k}try{localStorage.setItem('ln:sort',JSON.stringify(SORT))}catch(x){}$('#xm').hidden=true;renderSB();if(document.body.dataset.v==='l')go(view)},true);

/* ---------- 3) Busca com filtros (como no Joplin) ---------- */
function qDate(v){v=String(v).trim().toLowerCase();let m;const d=new Date();d.setHours(0,0,0,0);
 if(m=v.match(/^(day|dia|week|semana|month|mes|mês|year|ano)(?:-(\d+))?$/)){const k=m[1],nn=+(m[2]||0);if(/day|dia/.test(k))d.setDate(d.getDate()-nn);else if(/week|semana/.test(k)){d.setDate(d.getDate()-((d.getDay()+6)%7)-7*nn)}else if(/month|mes|mês/.test(k)){d.setDate(1);d.setMonth(d.getMonth()-nn)}else{d.setMonth(0,1);d.setFullYear(d.getFullYear()-nn)}return iso(d)}
 if(m=v.match(/^(\d{4})-?(\d{2})?-?(\d{2})?$/))return m[1]+'-'+(m[2]||'01')+'-'+(m[3]||'01');return null}
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const dp=Array.from({length:b.length+1},(_,j)=>j);for(let i=1;i<=a.length;i++){let p=dp[0];dp[0]=i;for(let j=1;j<=b.length;j++){const t=dp[j];dp[j]=Math.min(dp[j]+1,dp[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return dp[b.length]}
const _runQ14=runQ;runQ=function(q){const toks=[];String(q).replace(/(-?)(\w+:)?"([^"]*)"|(\S+)/g,(m,neg,k,ph,w)=>{toks.push(ph!==undefined?(neg||'')+(k||'')+'"'+ph:w);return''});
 const F=[],W=[],NW=[],PH=[];let any=false;
 for(let x of toks){let neg=false;if(x.length>1&&x[0]==='-'){neg=true;x=x.slice(1)}let m;
  if(m=x.match(/^(?:#|tag:)(.+)/i)){const v=nz(m[1].replace(/^"/,''));const rx=v.includes('*')?new RegExp('^'+v.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+'$'):null;F.push([neg,n=>{const ts=tagsOf(n);return rx?ts.some(t=>rx.test(t)):ts.includes(v)}])}
  else if(m=x.match(/^(?:pasta|folder|notebook|caderno):(.+)/i)){const v=nz(m[1].replace(/^"/,''));F.push([neg,n=>{const f=nz(n.folder||'');return f===v||f.startsWith(v+'/')||f.split('/').pop()===v||f.includes(v)}])}
  else if(m=x.match(/^(?:title|titulo|título):(.+)/i)){const v=nz(m[1].replace(/^"/,''));F.push([neg,n=>nz(n.title).includes(v)])}
  else if(m=x.match(/^(?:body|texto|corpo):(.+)/i)){const v=nz(m[1].replace(/^"/,''));F.push([neg,n=>nz(n.body).includes(v)])}
  else if(m=x.match(/^(created|criada|criado|updated|atualizada|atualizado|due|alarme):(.+)/i)){const k=m[1].toLowerCase(),d=qDate(m[2]);if(!d)continue;const g=k.startsWith('cri')||k==='created'?n=>(n.created||'').slice(0,10):k==='due'||k==='alarme'?n=>String((n.props||{}).alarme||'').slice(0,10):n=>(n.updated||'').slice(0,10);F.push([neg,n=>{const v=g(n);return!!v&&v>=d}])}
  else if(m=x.match(/^(?:type|tipo):(todo|tarefa|note|nota)$/i)){const t=/todo|tarefa/i.test(m[1]);F.push([neg,n=>isTodo(n)===t])}
  else if(m=x.match(/^(?:iscompleted|concluida|concluída):([01]|sim|nao|não)$/i)){const v=/1|sim/i.test(m[1]);F.push([neg,n=>isTodo(n)&&todoDone(n)===v])}
  else if(m=x.match(/^(?:pinned|fixada):([01]|sim|nao|não)$/i)){const v=/1|sim/i.test(m[1]);F.push([neg,n=>isPin(n)===v])}
  else if(m=x.match(/^any:([01])$/i))any=m[1]==='1';
  else if(x[0]==='"'){const v=nz(x.slice(1));if(v)(neg?NW:PH).push(v)}
  else if(neg)NW.push(nz(x));else W.push(x)}
 let base;if(W.length){base=search(W.join(' '));if(!base.length&&!any){/* busca aproximada */const ws=W.map(w=>nz(w));base=S.notes.filter(n=>{const tk=new Set(tok(n.title+' '+clean(n.body)));return ws.every(w=>[...tk].some(t=>t.startsWith(w)||(w.length>3&&lev(w,t.slice(0,w.length+1))<=(w.length>6?2:1))))})}
  if(any){const sets=W.map(w=>new Set(search(w).map(n=>n.id)));base=S.notes.filter(n=>sets.some(s=>s.has(n.id)))}}else base=S.notes.slice();
 return base.filter(n=>{const okF=F.map(([neg,f])=>neg?!f(n):f(n));if(any&&F.length&&!W.length){if(!okF.some(Boolean))return false}else if(!okF.every(Boolean))return false;
  const b=nz(n.title+'\n'+n.body);return PH.every(p=>b.includes(p))&&NW.every(p=>!b.includes(p))})};
(function(){const q=$('#q');if(q){q.placeholder='Buscar… (tag: pasta: title: created:month type:todo -palavra "frase")';q.title='Filtros: tag:x  pasta:x  title:x  body:x  created:2026-11 / day-7 / month  updated:week  type:todo|note  iscompleted:0|1  fixada:1  any:1  -excluir  "frase exata"'}})();
/* ---------- 6) Markdown extra: notas de rodapé, ~sub~, ^sup^, :emoji:, [toc], listas de definição ---------- */
const EMO={smile:'😄',smiley:'😃',grin:'😁',joy:'😂',laughing:'😆',wink:'😉',blush:'😊',heart_eyes:'😍',kissing_heart:'😘',thinking:'🤔',neutral_face:'😐',sweat_smile:'😅',sob:'😭',cry:'😢',angry:'😠',rage:'😡',scream:'😱',sunglasses:'😎',sleeping:'😴',confused:'😕',upside_down:'🙃',innocent:'😇',party:'🥳',star_struck:'🤩',thumbsup:'👍','+1':'👍',thumbsdown:'👎','-1':'👎',clap:'👏',pray:'🙏',muscle:'💪',wave:'👋',ok_hand:'👌',raised_hands:'🙌',point_right:'👉',point_left:'👈',eyes:'👀',heart:'❤️',broken_heart:'💔',fire:'🔥',star:'⭐',sparkles:'✨',zap:'⚡',sunny:'☀️',cloud:'☁️',umbrella:'☔',snowflake:'❄️',rainbow:'🌈',check:'✔️',white_check_mark:'✅',x:'❌',warning:'⚠️',question:'❓',exclamation:'❗',bulb:'💡',memo:'📝',pencil:'✏️',book:'📖',books:'📚',bookmark:'🔖',pushpin:'📌',paperclip:'📎',calendar:'📅',date:'📅',clock:'🕐',alarm_clock:'⏰',hourglass:'⏳',phone:'📱',computer:'💻',email:'📧',mailbox:'📫',lock:'🔒',unlock:'🔓',key:'🔑',moneybag:'💰',dollar:'💵',euro:'💶',chart:'📈',chart_with_upwards_trend:'📈',bar_chart:'📊',rocket:'🚀',tada:'🎉',gift:'🎁',trophy:'🏆',medal:'🏅',dart:'🎯',bell:'🔔',house:'🏠',car:'🚗',airplane:'✈️',coffee:'☕',pizza:'🍕',beer:'🍺',apple:'🍎',dog:'🐶',cat:'🐱',bug:'🐛',seedling:'🌱',tree:'🌳',sun:'☀️',moon:'🌙',earth:'🌍',globe:'🌐',100:'💯',hammer:'🔨',wrench:'🔧',gear:'⚙️',link:'🔗',mag:'🔍',bulb2:'💡',art:'🎨',music:'🎵',camera:'📷',video:'🎥',brain:'🧠',robot:'🤖',sos:'🆘',arrow_right:'➡️',arrow_left:'⬅️',arrow_up:'⬆️',arrow_down:'⬇️',recycle:'♻️',hand:'✋',point_up:'☝️',flag:'🚩',stop_sign:'🛑',construction:'🚧',heavy_check_mark:'✔️',red_circle:'🔴',green_circle:'🟢',yellow_circle:'🟡',blue_circle:'🔵'};
const mdxIn=s=>String(s).split(/(`[^`]*`)/).map((p,i)=>i%2?p:p.replace(/\[\^([^\]\s]+)\](?!:)/g,'\u0005$1\u0006').replace(/(^|[^~])~([^~\s]+)~(?!~)/g,'$1\u0003$2\u0004').replace(/\^([^\^\s\[\]]+)\^/g,'\u000b$1\u000c').replace(/:([a-z0-9_+-]{1,30}):/g,(m,k)=>EMO[k]||m)).join('');
const mdxOut=h=>h.replace(/\u0003/g,'<sub>').replace(/\u0004/g,'</sub>').replace(/\u000b/g,'<sup>').replace(/\u000c/g,'</sup>').replace(/\u0005([^\u0006]+)\u0006/g,(_,k)=>'<sup class="fnr"><a data-fn="'+esc(k)+'" id="fnr-'+esc(k)+'">'+esc(k)+'</a></sup>');
const _inl14=inl;inl=function(s){return mdxOut(_inl14.call(this,mdxIn(s)))};
const _md14=md;md=function(src){src=String(src??'');const L=src.split('\n'),fn=[],tocAt=[];let inC=false;
 for(let i=0;i<L.length;i++){const t=L[i];if(/^```/.test(t)){inC=!inC;continue}if(inC)continue;let m;
  if(m=t.match(/^\[\^([^\]\s]+)\]:\s?(.*)$/)){fn.push([m[1],m[2]]);L[i]='';continue}
  if(/^\s*\[(toc|sumario|sumário)\]\s*$/i.test(t)){L[i]='\u000eTOC\u000e';tocAt.push(i);continue}
  if(/^:\s+\S/.test(t)&&i>0&&(L[i-1].trim()&&!/^[#>\-*|`]/.test(L[i-1])||/^\u000f/.test(L[i-1]))){if(!/^\u0010|^\u000f/.test(L[i-1]))L[i-1]='\u0010'+L[i-1];L[i]='\u000f'+t.replace(/^:\s+/,'')}}
 let h=_md14.call(this,L.join('\n'));
 if(tocAt.length){const n=cur(),hs=/^#{1,6}\s/m.test(src)&&!(typeof ED_LP!=='undefined'&&ED_LP)?heads({body:src}):heads(n);const toc='<nav class="toc2"><b>Sumário</b>'+(hs.length?hs.map((x,k)=>'<a data-toc2="'+k+'" style="padding-left:'+((Math.min(x.l,4)-1)*16)+'px">'+esc(x.t)+'</a>').join(''):'<span class="mu">Sem títulos ainda.</span>')+'</nav>';h=h.replace(/<p[^>]*>\u000eTOC\u000e<\/p>/g,toc).replace(/\u000eTOC\u000e/g,toc)}
 h=h.replace(/<p([^>]*)>\u0010([\s\S]*?)<\/p>((?:<p[^>]*>\u000f[\s\S]*?<\/p>)+)/g,(_,a,dt,dds)=>'<dl class="dl2"><dt>'+dt+'</dt>'+dds.replace(/<p[^>]*>\u000f([\s\S]*?)<\/p>/g,'<dd>$1</dd>')+'</dl>').replace(/[\u000f\u0010]/g,'');
 if(fn.length)h+='<section class="fns"><hr><ol>'+fn.map(([k,t])=>'<li id="fn-'+esc(k)+'" data-fnk="'+esc(k)+'"><b>'+esc(k)+'.</b> '+inl(t)+' <a class="fnb" data-fnb="'+esc(k)+'" title="Voltar">↩</a></li>').join('')+'</ol></section>';
 return h};
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;let a;
 if(a=t.closest('[data-toc2]')){e.preventDefault();e.stopPropagation();const k=+a.dataset.toc2,v=window.cmView&&cmView(),hs=heads(cur());if(document.body.dataset.m!=='read'&&v&&hs[k]){const ln=v.state.doc.line(Math.min(hs[k].i+1,v.state.doc.lines));v.dispatch({selection:{anchor:ln.from},effects:CM.EditorView.scrollIntoView(ln.from,{y:'start',yMargin:40})});v.focus()}else{const H=[...document.querySelectorAll('#pv :is(h1,h2,h3,h4,h5,h6)')];H[k]&&H[k].scrollIntoView({behavior:'smooth',block:'start'})}return}
 if(a=t.closest('[data-fn]')){e.preventDefault();e.stopPropagation();const root=a.closest('#pv,.cmw-c,.cm-blk')||document;const el=document.querySelector('#pv:not([hidden]) #fn-'+CSS.escape(a.dataset.fn))||document.getElementById('fn-'+a.dataset.fn);
  if(el&&el.offsetParent){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('fnhl');setTimeout(()=>el.classList.remove('fnhl'),1500)}
  else{const v=window.cmView&&cmView();if(v){const i=v.state.doc.toString().search(new RegExp('^\\[\\^'+a.dataset.fn.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\]:','m'));if(i>=0){v.dispatch({selection:{anchor:i},effects:CM.EditorView.scrollIntoView(i,{y:'center'})});v.focus()}}}return}
 if(a=t.closest('[data-fnb]')){e.preventDefault();const el=document.getElementById('fnr-'+a.dataset.fnb);el&&el.scrollIntoView({behavior:'smooth',block:'center'})}},true);

/* ---------- 5) Abrir no editor externo (Windows/macOS/Linux) ---------- */
const EXT={id:null,mt:0,tm:null,base:null};
const MOBX=/Android|iPhone|iPad/i.test(navigator.userAgent);
async function extOpen(withApp){const n=cur();if(!n)return;if(!AT){toast('Disponível no app do Windows (o navegador não pode abrir outros programas).');return}if(MOBX){toast('No celular não há editor externo.');return}if(isLk(n)){toast('Destranque a nota antes.');return}
 try{await AT.invoke('save_note',{note:{id:n.id,title:n.title,folder:n.folder,created:n.created,updated:n.updated,body:n.body,tags:tagsOf(n),props:n.props||{}}});const r=await AT.invoke('ext_open',{id:n.id,with:withApp||null});EXT.id=n.id;EXT.mt=r.mtime;EXT.base=n.body;extBadge();clearInterval(EXT.tm);EXT.tm=setInterval(extPoll,1500);toast('Aberta no editor externo. As mudanças salvas lá aparecem aqui sozinhas.')}
 catch(e){toast('Não foi possível abrir: '+e)}}
async function extPoll(){if(!EXT.id)return;try{const r=await AT.invoke('ext_poll',{id:EXT.id});if(r.mtime===EXT.mt)return;EXT.mt=r.mtime;const n=S.notes.find(x=>x.id===EXT.id);if(!n)return extStop();
 const nb=r.body.replace(/\s+$/,''),ob=String(n.body).replace(/\s+$/,'');if(nb===ob){EXT.base=n.body;return}
 // editou dos dois lados: não sobrescrever em silêncio, fica a versão do app
 if(EXT.base!=null&&ob!==String(EXT.base).replace(/\s+$/,'')){extStop();toast('A nota mudou no editor externo e aqui ao mesmo tempo. Mantive a versão do app; o acompanhamento parou.');return}
 EXT.base=r.body;n.body=r.body;n.updated=now();if(typeof DIRTY!=='undefined')DIRTY.add(n.id);
 if(n.id===curId){const ed=$('#ed');ed.value=n.body;renderPV()}save();renderSB()}catch(e){}}
function extStop(){clearInterval(EXT.tm);EXT.id=null;EXT.base=null;extBadge()}
function extBadge(){let b=$('#extb');const on=EXT.id&&EXT.id===curId;if(!b){b=document.createElement('button');b.id='extb';b.className='cvbtn';b.title='Parar de acompanhar o editor externo';const w=$('#tdw');w&&w.after(b)}b.hidden=!on;b.textContent='✎ Editando fora ×'}
(function(){const p=$('#prn');if(!p||!AT||MOBX)return;p.insertAdjacentHTML('afterend','<button id="exto">Abrir no editor externo</button><button id="exton">'+(/Windows/i.test(navigator.userAgent)?'Abrir no Bloco de Notas':'Abrir no editor de texto')+'</button>')})();
document.addEventListener('click',e=>{const t=e.target;if(t.id==='exto'){t.closest('.pop')&&(t.closest('.pop').hidden=true);extOpen()}else if(t.id==='exton'){t.closest('.pop')&&(t.closest('.pop').hidden=true);extOpen(/Windows/i.test(navigator.userAgent)?'notepad':/Mac/i.test(navigator.userAgent)?'TextEdit':'__editor__')}else if(t.id==='extb')extStop()});
const _show14e=show;show=function(){const r=_show14e.apply(this,arguments);try{extBadge()}catch(e){}return r};
/* ---------- 7) Selecionar várias notas ---------- */
const SELN=new Set();let SELA=null,LPT=null;
const selItems=()=>[...document.querySelectorAll('#fl .tn[data-id],#lv .cd[data-id]')];
function selPaint(){document.querySelectorAll('.tn[data-id],.cd[data-id]').forEach(el=>el.classList.toggle('msel',SELN.has(el.dataset.id)));let b=$('#msb');
 if(!SELN.size){if(b)b.hidden=true;document.body.classList.remove('msel-on');return}document.body.classList.add('msel-on');
 if(!b){b=document.createElement('div');b.id='msb';document.body.appendChild(b)}b.hidden=false;
 b.innerHTML='<b>'+SELN.size+' selecionada'+(SELN.size>1?'s':'')+'</b><select id="msf" title="Mover para pasta"><option value="">Mover para…</option><option value="\u0000">Raiz</option>'+FL().sort().map(f=>'<option value="'+esc(f)+'">'+esc(f)+'</option>').join('')+'</select>'+
  '<button data-ms="tag">+ Tag</button><button data-ms="pin">📌 Fixar</button><button data-ms="unpin">Desafixar</button><button data-ms="todo">☐ Tarefa</button><button data-ms="all">Todas</button><button data-ms="del" class="dng">Excluir</button><button data-ms="x" aria-label="Cancelar">✕</button>'}
function selToggle(id,range){if(range&&SELA){const it=selItems().map(e=>e.dataset.id),a=it.indexOf(SELA),z=it.indexOf(id);if(a>=0&&z>=0){const[i,j]=a<z?[a,z]:[z,a];it.slice(i,j+1).forEach(x=>SELN.add(x));selPaint();return}}
 SELN.has(id)?SELN.delete(id):SELN.add(id);SELA=id;selPaint()}
document.addEventListener('click',e=>{if(window.__eat21)return;const el=e.target.closest&&e.target.closest('#fl .tn[data-id],#lv .cd[data-id]');if(!el||e.target.closest('[data-tdid]'))return;
 if(e.ctrlKey||e.metaKey||e.shiftKey||SELN.size){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();selToggle(el.dataset.id,e.shiftKey)}},true);
document.addEventListener('pointerdown',e=>{if(window.TD21||e.pointerType!=='touch')return;const el=e.target.closest&&e.target.closest('#fl .tn[data-id],#lv .cd[data-id]');if(!el)return;clearTimeout(LPT);
 LPT=setTimeout(()=>{LPT='fired';selToggle(el.dataset.id);try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}},520)},true);
['pointerup','pointercancel','pointermove'].forEach(t=>document.addEventListener(t,e=>{if(t==='pointermove'&&e.pointerType==='touch'&&LPT&&LPT!=='fired'&&(Math.abs(e.movementX)+Math.abs(e.movementY)>6))clearTimeout(LPT);else if(t!=='pointermove'){if(LPT!=='fired')clearTimeout(LPT);else setTimeout(()=>LPT=null,50)}},true));
document.addEventListener('click',e=>{if(LPT==='fired'&&e.target.closest&&e.target.closest('#fl .tn,#lv .cd')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}},true);
document.addEventListener('contextmenu',e=>{if(SELN.size>1&&e.target.closest&&e.target.closest('#fl .tn,#lv .cd')){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SELN.size){SELN.clear();selPaint()}});
document.addEventListener('change',e=>{if(e.target.id!=='msf'||!e.target.value)return;const f=e.target.value==='\u0000'?'':e.target.value,ns=S.notes.filter(n=>SELN.has(n.id));ns.forEach(n=>{n.folder=f;n.updated=now();persistNew(n)});save();SELN.clear();selPaint();renderSB();if(document.body.dataset.v==='l')go(view);else show();toast(ns.length+' nota(s) movida(s)')});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#msb [data-ms]');if(!b)return;e.stopPropagation();const k=b.dataset.ms,ns=S.notes.filter(n=>SELN.has(n.id));
 if(k==='x'){SELN.clear();selPaint();return}
 if(k==='all'){selItems().forEach(el=>SELN.add(el.dataset.id));selPaint();return}
 if(k==='pin'||k==='unpin'){pinSet(ns,k==='pin');selPaint();return}
 if(k==='todo'){const all=ns.every(isTodo);ns.forEach(n=>{n.props=n.props||{};if(all){delete n.props.todo}else if(!isTodo(n))n.props.todo='0';n.updated=now();persistNew(n)});save();renderSB();if(document.body.dataset.v==='l')go(view);else show();selPaint();return}
 if(k==='tag'){const v=((await askText('Tag para adicionar (sem #)'))||'').trim().replace(/^#/,'').replace(/\s+/g,'-');if(!v)return;ns.forEach(n=>{if(!tagsOf(n).includes(v.toLowerCase())){n.body=n.body.replace(/\s*$/,'')+'\n\n#'+v+'\n';n.updated=now();persistNew(n)}});save();renderSB();if(cur()&&SELN.has(curId))show();toast('Tag #'+v+' adicionada');return}
 if(k==='del'){if(!(await askConfirm('Mover '+ns.length+' nota(s) para a lixeira?')))return;const ids=ns.map(n=>n.id);ns.forEach(n=>{trash(n);if(FH)fsDel(n.id);if(AT)AT.invoke('delete_note',{id:n.id}).catch(()=>{})});S.notes=S.notes.filter(n=>!SELN.has(n.id));if(SELN.has(curId))curId=S.notes[0]&&S.notes[0].id;SELN.clear();selPaint();save();go(document.body.dataset.v==='l'?view:{t:'all'});
  toast(ids.length+' nota(s) na lixeira','Desfazer',()=>{ids.forEach(restoreNote);save();renderSB()})}});
const _rs14=renderSB;renderSB=function(){_rs14.apply(this,arguments);try{selPaint()}catch(e){}};
const _go14=go;go=function(){const r=_go14.apply(this,arguments);try{selPaint()}catch(e){}return r};
/* menu de contexto da árvore: fixar, tarefa, editor externo */
document.addEventListener('contextmenu',e=>{const r=e.target.closest&&e.target.closest('#fl .tn');if(!r)return;setTimeout(()=>{const m=$('#xm'),n=S.notes.find(x=>x.id===r.dataset.id);if(!n||m.hidden||m.querySelector('[data-tx2]'))return;
 m.querySelector('hr').insertAdjacentHTML('beforebegin','<button data-tx2="pin">'+(isPin(n)?'Desafixar':'📌 Fixar no topo')+'</button><button data-tx2="todo">'+(isTodo(n)?'Voltar a ser nota':'☐ Transformar em tarefa')+'</button><button data-tx2="sel">Selecionar várias…</button>')},0)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#xm [data-tx2]');if(!b)return;e.stopImmediatePropagation();const m=$('#xm'),n=S.notes.find(x=>x.id===m.dataset.nid);m.hidden=true;if(!n)return;const k=b.dataset.tx2;
 if(k==='pin')pinSet([n],!isPin(n));else if(k==='todo')todoSet(n,isTodo(n)?null:'0');else{SELN.add(n.id);SELA=n.id;selPaint()}},true);

window.EMO=EMO;

/* NEW15: menu de ações das notas (estilo Obsidian), barra lateral móvel e Configurações */
const IC15={tab:'<path d="M4 5h16v14H4z"/><path d="M12 9v6M9 12h6"/>',side:'<path d="M4 5h16v14H4zM12 5v14"/><path d="M15 10l2 2-2 2"/>',dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',mv:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M11 13h6M14 10l3 3-3 3"/>',fav:'<path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.3 7 19l1.2-5.6L4 9.6 9.6 9z"/>',pin:'<path d="M9 4h6l-1 5 3 3H7l3-3zM12 12v8"/>',todo:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',merge:'<path d="M6 4v5a5 5 0 0 0 5 5h7M15 11l3 3-3 3M6 20v-6"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',copy:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>',hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',dir:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',ren:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',del:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',sel:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/><path d="M13 7h7M4 17h7"/>'};
const ic15=k=>'<svg viewBox="0 0 24 24">'+(IC15[k]||'')+'</svg>';
const DESK=!/Android|iPhone|iPad/i.test(navigator.userAgent);
function nmItems(n){const G=[];const it=(k,l,a,c)=>({k,l,a,c});
 G.push([it('tab','Abrir em uma nova aba','tab'),it('side','Abrir ao lado (à direita)','side')]);
 G.push([it('dup','Fazer uma cópia','dup'),it('mv','Mover para…','mv'),it('fav',isFav(n)?'Remover dos favoritos':'Adicionar aos favoritos','fav'),it('pin',isPin(n)?'Desafixar':'Fixar no topo','pin'),it('todo',isTodo(n)?'Voltar a ser nota comum':'Transformar em tarefa','todo'),it('merge','Mesclar a nota inteira com…','merge')]);
 G.push([it('link','Copiar link [[…]]','link'),it('copy','Copiar conteúdo (Markdown)','copy')]);
 G.push([it('hist','Abrir o histórico de versões','hist')]);
 const g4=[];if(AT&&DESK){g4.push(it('ext','Abrir com o aplicativo padrão','ext'),it('dir','Mostrar na pasta','dir'))}g4.push(it('dl','Exportar como .md','dl'));G.push(g4);
 G.push([it('sel','Selecionar várias…','sel')]);
 G.push([it('ren','Renomear','ren'),it('del','Apagar','del','dng')]);return G}
function nmOpen(id,x,y){const n=S.notes.find(z=>z.id===id);if(!n)return;let m=$('#nmm');if(!m){m=document.createElement('div');m.id='nmm';m.className='nmm';document.body.appendChild(m)}
 m.dataset.id=id;m.innerHTML='<div class="nmh">'+esc(n.title||'Sem título')+'</div>'+nmItems(n).map(g=>g.map(o=>'<button data-nm="'+o.a+'"'+(o.c?' class="'+o.c+'"':'')+'>'+ic15(o.k)+'<span>'+o.l+'</span></button>').join('')).join('<hr>');
 m.hidden=false;const r=m.getBoundingClientRect(),W=innerWidth,H=innerHeight;if(W<=760){m.classList.add('sheet');m.style.left=m.style.top=''}else{m.classList.remove('sheet');m.style.left=Math.max(6,Math.min(x,W-r.width-6))+'px';m.style.top=Math.max(6,Math.min(y,H-r.height-6))+'px'}}
const nmClose=()=>{const m=$('#nmm');if(m)m.hidden=true;const p=$('#nmp');if(p)p.hidden=true};
function nmPick(title,opts,cb){let p=$('#nmp');if(!p){p=document.createElement('div');p.id='nmp';p.className='nmm nmp';document.body.appendChild(p)}
 p.innerHTML='<div class="nmh">'+esc(title)+'</div><input id="nmpq" placeholder="Filtrar…"><div class="nml">'+opts.map((o,i)=>'<button data-pi="'+i+'">'+esc(o[1])+'</button>').join('')+'</div>';
 p.hidden=false;p._cb=cb;p._o=opts;const m=$('#nmm');if(m){const r=m.getBoundingClientRect();if(innerWidth>760){p.style.left=Math.min(r.left,innerWidth-300)+'px';p.style.top=Math.max(6,Math.min(r.top,innerHeight-360))+'px'}else p.classList.add('sheet');m.hidden=true}setTimeout(()=>{const q=$('#nmpq');q&&q.focus()},30)}
document.addEventListener('input',e=>{if(e.target.id!=='nmpq')return;const v=nz(e.target.value);document.querySelectorAll('#nmp .nml button').forEach(b=>b.hidden=!!v&&!nz(b.textContent).includes(v))});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#nmp [data-pi]');if(!b)return;e.stopPropagation();const p=$('#nmp');p.hidden=true;p._cb(p._o[+b.dataset.pi][0])},true);
function dlText(name,txt){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/markdown'}));a.download=name.replace(/[\\/:*?"<>|]+/g,'-')+'.md';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
async function clip(t){try{await navigator.clipboard.writeText(t)}catch(e){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove()}}
async function nmDo(a,n){const touch=()=>{n.updated=now();persistNew(n);save();renderSB();if(n.id===curId)show();if(document.body.dataset.v==='l')go(view)};
 switch(a){
 case'tab':tabOpen(n.id,true);break;
 case'side':sideOpen(n.id);break;
 case'dup':{const c=mk(n.title+' (cópia)',n.folder,n.body);c.props={...(n.props||{})};delete c.props.fixada;S.notes.unshift(c);persistNew(c);save();openId(c.id);toast('Cópia criada');break}
 case'mv':nmPick('Mover "'+n.title+'" para…',[['','📥 Raiz (sem pasta)'],...FL().sort().map(f=>[f,'📁 '+f])],f=>{n.folder=f;touch();toast('Movida para '+(f||'a raiz'))});break;
 case'fav':n.props=n.props||{};if(isFav(n))delete n.props.favorite;else n.props.favorite='true';touch();if(n.id===curId)favLabel();break;
 case'pin':pinSet([n],!isPin(n));break;
 case'todo':todoSet(n,isTodo(n)?null:'0');break;
 case'merge':nmPick('Mesclar "'+n.title+'" no fim de…',S.notes.filter(x=>x.id!==n.id&&!isLk(x)).sort((p,q)=>p.title.localeCompare(q.title)).map(x=>[x.id,x.title+(x.folder?'  ·  '+x.folder:'')]),async tid=>{const t=S.notes.find(x=>x.id===tid);if(!t)return;
   if(!(await askConfirm('Juntar "'+n.title+'" no fim de "'+t.title+'"? A nota "'+n.title+'" vai para a lixeira.')))return;t.body=t.body.replace(/\s*$/,'')+'\n\n## '+n.title+'\n\n'+String(n.body).replace(/^#\s+.*\n+/,'');t.updated=now();persistNew(t);
   trash(n);if(FH)fsDel(n.id);if(AT)AT.invoke('delete_note',{id:n.id}).catch(()=>{});S.notes=S.notes.filter(x=>x.id!==n.id);save();openId(t.id);toast('Notas mescladas','Desfazer',()=>{restoreNote(n.id);save();renderSB()})});break;
 case'link':clip('[['+n.title+']]').then(()=>toast('Link copiado: [['+n.title+']]'));break;
 case'copy':clip(n.body).then(()=>toast('Conteúdo copiado'));break;
 case'hist':openId(n.id);setTimeout(()=>histOpen(),60);break;
 case'ext':openId(n.id);setTimeout(()=>extOpen(),60);break;
 case'dir':AT.invoke('save_note',{note:{id:n.id,title:n.title,folder:n.folder,created:n.created,updated:n.updated,body:n.body,tags:tagsOf(n),props:n.props||{}}}).then(()=>AT.invoke('ext_reveal',{id:n.id})).catch(e=>toast('Não foi possível: '+e));break;
 case'dl':dlText(n.title||'nota',n.body);break;
 case'sel':SELN.add(n.id);SELA=n.id;selPaint();break;
 case'ren':{const v=(await askText('Novo nome da nota',n.title));if(v&&v.trim()&&v.trim()!==n.title){const old=n.title;n.title=v.trim();if(typeof relink==='function')relink(old,n.title);touch()}break}
 case'del':{if(ST.confirmDel!==false&&!(await askConfirm('Mover "'+n.title+'" para a lixeira?')))break;const id=n.id;trash(n);if(FH)fsDel(id);if(AT)AT.invoke('delete_note',{id}).catch(()=>{});S.notes=S.notes.filter(x=>x.id!==id);save();if(id===curId){curId=S.notes[0]&&S.notes[0].id;go({t:'all'})}else renderSB();toast('Nota na lixeira','Desfazer',()=>{restoreNote(id);save();renderSB()});break}}}
const NSEL='#sb .it[data-id],#lv .cd[data-id],#tabs [data-id],#bl [data-id]';
window.addEventListener('contextmenu',e=>{const el=e.target.closest&&e.target.closest(NSEL);if(!el)return;if(Date.now()-(window.__lastTouch||0)<1500||(e.pointerType==='touch')||(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents)){e.preventDefault();return}if(typeof SELN!=='undefined'&&SELN.size>1&&SELN.has(el.dataset.id))return;
 if(!S.notes.some(n=>n.id===el.dataset.id))return;e.preventDefault();e.stopImmediatePropagation();nmOpen(el.dataset.id,e.clientX,e.clientY)},true);
window.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const b=t.closest('[data-nmo]');
 if(b){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const el=b.closest('[data-id]'),r=b.getBoundingClientRect();nmOpen(el.dataset.id,r.right-4,r.bottom+2);return}
 const it=t.closest('#nmm [data-nm]');if(it){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const n=S.notes.find(z=>z.id===$('#nmm').dataset.id);const a=it.dataset.nm;if(a!=='mv'&&a!=='merge')nmClose();else $('#nmm').hidden=true;if(n)nmDo(a,n);return}
 if(!t.closest('#nmm,#nmp'))nmClose()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')nmClose()});
function nmButtons(){document.querySelectorAll('#sb .it[data-id]').forEach(el=>{if(!el.querySelector(':scope>.nmo'))el.insertAdjacentHTML('beforeend','<button class="nmo" data-nmo aria-label="Ações da nota" title="Mais ações">⋯</button>')})}
const _rs15=renderSB;renderSB=function(){_rs15.apply(this,arguments);try{nmButtons();sbLayout()}catch(e){console.error(e)}};

/* ---------- barra lateral com blocos móveis ---------- */
const ST0={secOrder:[],secHide:[],ftOrder:[],ftHide:[],confirmDel:true,newFolder:'',spell:false,syncScroll:true,lineW:1400,accent:'',zoom:100,uiFont:'',edFont:'',compact:false,counts:true,hdrAuto:true,openSettingsKey:true};
let ST={...ST0};try{ST={...ST0,...JSON.parse(localStorage.getItem('ln:st')||'{}')}}catch(e){}
const stSave=()=>{try{localStorage.setItem('ln:st',JSON.stringify(ST))}catch(e){}};
const SECN={'s-fl':'Arquivos (árvore)','s-rn':'Recentes','s-fv':'Favoritos','s-tg':'Tags','s-sm':'Pastas inteligentes','s-cal':'Calendário','qn':'Botão "Nota rápida de hoje"','capb':'Botão "Captura rápida"','trk':'Lixeira','wdst':'Status da sincronização','nf':'Campo "Nova pasta"','gph':'Grafo de ligações','fcs':'Revisar flashcards','s-db':'Bancos de dados'};
function sbUnits(){const sb=$('#sb');return[...sb.children].filter(el=>!el.matches('.sh,.srch,#sbov')&&el.id)}
function sbLayout(){const sb=$('#sb');if(!sb)return;const cb=[...sb.querySelectorAll(':scope>button')].find(b=>/Captura/.test(b.textContent));if(cb&&!cb.id)cb.id='capb';
 const nf=$('#nf');/* o campo de nova pasta fica junto da árvore */
 const us=sbUnits(),ids=us.map(u=>u.id);if(ST.secOrder.length){const ord=ST.secOrder.filter(i=>ids.includes(i)).concat(ids.filter(i=>!ST.secOrder.includes(i)));
  const anchor=sb.querySelector('.srch');let prev=anchor;ord.forEach(i=>{const el=document.getElementById(i);if(el&&el.parentNode===sb){if(prev.nextSibling!==el)prev.after(el);prev=el}})}
 us.forEach(u=>{u.classList.toggle('sbhid',ST.secHide.includes(u.id));if(!u.querySelector(':scope>.sbg')&&!u.matches('input')){u.insertAdjacentHTML('afterbegin','<span class="sbg" title="Arraste para mover" aria-label="Arrastar para mover">⠿</span>')}})}
(function(){let drag=null,ph=null,y0=0;
 document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('#sb .sbg');if(!g)return;e.preventDefault();e.stopPropagation();const u=g.parentElement;drag=u;y0=e.clientY;u.classList.add('sbdrag');
  ph=document.createElement('div');ph.className='sbph';ph.style.height=u.offsetHeight+'px';u.after(ph);u.style.position='relative';u.style.zIndex=5;g.setPointerCapture&&g.setPointerCapture(e.pointerId)},true);
 document.addEventListener('pointermove',e=>{if(!drag)return;e.preventDefault();drag.style.transform='translateY('+(e.clientY-y0)+'px)';
  const others=sbUnits().filter(u=>u!==drag&&!u.classList.contains('sbhid'));for(const o of others){const r=o.getBoundingClientRect();if(e.clientY>r.top&&e.clientY<r.bottom){if(e.clientY<r.top+r.height/2){if(o.previousElementSibling!==ph)o.before(ph)}else if(o.nextElementSibling!==ph)o.after(ph);break}}
  const sb=$('#sb'),R=sb.getBoundingClientRect();if(e.clientY<R.top+40)sb.scrollTop-=12;else if(e.clientY>R.bottom-40)sb.scrollTop+=12},true);
 const end=()=>{if(!drag)return;ph.replaceWith(drag);drag.style.transform='';drag.style.position='';drag.style.zIndex='';drag.classList.remove('sbdrag');drag=null;ph=null;ST.secOrder=sbUnits().map(u=>u.id);stSave()};
 document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true)})();
/* ---------- barra de ferramentas configurável ---------- */
function ftUnits(){const ft=$('#ft');if(!ft)return[];return[...ft.children].filter(el=>!el.matches('#ftm'))}
function ftKey(el){return el.dataset.c||el.id||el.dataset.k||(el.className==='sp'?'':el.getAttribute('title')||el.textContent.trim().slice(0,12))}
function ftLayout(){const ft=$('#ft');if(!ft)return;ftUnits().forEach(el=>{const k=ftKey(el);if(k)el.dataset.fk=k});
 if(ST.ftOrder.length){const us=ftUnits(),m=new Map(us.filter(u=>u.dataset.fk).map(u=>[u.dataset.fk,u]));const last=$('#ftm');ST.ftOrder.forEach(k=>{const el=m.get(k);if(el)last?ft.insertBefore(el,last):ft.appendChild(el)});
  us.filter(u=>!u.dataset.fk||!ST.ftOrder.includes(u.dataset.fk)).forEach(el=>last?ft.insertBefore(el,last):ft.appendChild(el))}
 ftUnits().forEach(el=>el.classList.toggle('fthid',!!el.dataset.fk&&ST.ftHide.includes(el.dataset.fk)))}
const ftLabel=el=>{const t=el.getAttribute('title')||el.getAttribute('aria-label')||el.textContent.trim();return el.classList.contains('sp')?'— separador —':t||el.dataset.fk};
/* ---------- aplicar configurações ---------- */
function stApply(){const r=document.documentElement,B=document.body;
 if(ST.accent){r.style.setProperty('--ac',ST.accent);r.style.setProperty('--acs',ST.accent+'2e')}else{r.style.removeProperty('--ac');r.style.removeProperty('--acs')}
 r.style.setProperty('--lw',(ST.lineW||760)+'px');B.classList.toggle('stfull',+ST.lineW>=1400);
 r.style.zoom=ST.zoom&&ST.zoom!==100?(ST.zoom/100):'';
 const F={'':'',inter:'Inter, system-ui, sans-serif',serif:'Georgia, "Iowan Old Style", "Times New Roman", serif',mono:'ui-monospace, "JetBrains Mono", Consolas, monospace',sys:'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',round:'"Nunito", "Segoe UI", system-ui, sans-serif'};
 if(ST.uiFont)r.style.setProperty('--ui',F[ST.uiFont]);else r.style.removeProperty('--ui');
 if(ST.edFont)r.style.setProperty('--edf',F[ST.edFont]);else r.style.removeProperty('--edf');B.classList.toggle('stedf',!!ST.edFont);
 B.classList.toggle('stcompact',!!ST.compact);B.classList.toggle('stnocount',!ST.counts);B.classList.toggle('stnohdr',!ST.hdrAuto);
 const v=window.cmView&&cmView();if(v)v.contentDOM.setAttribute('spellcheck',ST.spell?'true':'false');
 try{sbLayout();ftLayout()}catch(e){}}

/* ---------- janela de Configurações (estilo Obsidian) ---------- */
const STP=[['sobre','Sobre','<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'],['apar','Aparência','<path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1.2-1-1.4-1-2.4 0-.9.8-1.5 1.7-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>'],['inter','Interface','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'],['editor','Editor','<path d="M4 20h4L19 9l-4-4L4 16z"/>'],['arq','Arquivos e links','<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'],['barra','Barra de ferramentas','<path d="M4 6h16M4 12h10M4 18h6"/>'],['sync','Sincronização','<path d="M20 12a8 8 0 0 0-14.3-5M4 12a8 8 0 0 0 14.3 5"/><path d="M5 3v4h4M19 21v-4h-4"/>'],['atal','Atalhos de teclado','<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>'],['avan','Avançado','<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>']];
let STPG='apar';
const stRow=(t,d,ctl,k)=>'<div class="str" data-sk="'+esc(nz(t+' '+(d||'')))+'"><div class="strt"><b>'+t+'</b>'+(d?'<small>'+d+'</small>':'')+'</div><div class="strc">'+ctl+'</div></div>';
const stTog=(id,on)=>'<label class="sw"><input type="checkbox" data-st="'+id+'"'+(on?' checked':'')+'><i></i></label>';
const stSel=(id,v,opts)=>'<select data-st="'+id+'">'+opts.map(([a,b])=>'<option value="'+esc(a)+'"'+(String(v)===String(a)?' selected':'')+'>'+esc(b)+'</option>').join('')+'</select>';
const stBtn=(id,l,c)=>'<button class="stb'+(c?' '+c:'')+'" data-sta="'+id+'">'+l+'</button>';
function stPage(p){const custom=window.AppReg&&AppReg.getSettingsPage(p);if(custom)return custom();
 const ths=[...document.querySelectorAll('#ap .seg[data-k="theme"] button')].map(b=>[b.dataset.v,b.textContent.trim()||b.title||b.dataset.v]),bgs=[...document.querySelectorAll('#ap .seg[data-k="bg"] button')].map(b=>[b.dataset.v,b.textContent.trim()||b.dataset.v]);
 const fonts=[['','Padrão do app'],['sys','Sistema'],['inter','Inter'],['serif','Serifa'],['round','Arredondada'],['mono','Monoespaçada']];
 const mode=(()=>{try{return localStorage.getItem('ln:mode')||'view'}catch(e){return'view'}})();
 switch(p){
 case'sobre':return'<h2>Lume</h2><p class="mu">Suas notas em Markdown, guardadas no seu aparelho. Sem conta, sem nuvem obrigatória.</p>'+
  stRow('Notas',S.notes.length+' notas em '+S.folders.length+' pastas','')+stRow('Onde ficam os dados',AT?'Na pasta do app (Pasta de notas no topo da barra lateral).':'No armazenamento deste navegador.','<button class="stb" data-sta="fp">Pasta de notas…</button>')+
  stRow('Versões novas','Os instaladores para Windows, Linux e Android ficam na página de Releases do GitHub.','')+stRow('Atalho','Abra as configurações com Ctrl + ,','');
 case'apar':return'<h2>Aparência</h2>'+stRow('Tema','Cores do app.',stSel('ui.theme',UI.theme,ths.length?ths:[['auto','Automático'],['light','Claro'],['dark','Escuro']]))+
  stRow('Cor de destaque','Cor dos botões ativos, links e seleção.','<input type="color" data-st="accent" value="'+(ST.accent||'#f5c400')+'">'+stBtn('accent0','Padrão'))+
  stRow('Tamanho do texto','Tamanho da fonte das notas.','<input type="range" min="13" max="24" data-st="ui.fz" value="'+UI.fz+'"><span class="stv">'+UI.fz+'px</span>')+
  stRow('Fonte da interface','Menus, botões e barra lateral.',stSel('uiFont',ST.uiFont,fonts))+stRow('Fonte do texto','Fonte padrão das notas (cada nota ainda pode ter a sua).',stSel('edFont',ST.edFont,fonts))+
  stRow('Largura da linha','Largura máxima do texto na tela.','<input type="range" min="560" max="1400" step="20" data-st="lineW" value="'+ST.lineW+'"><span class="stv">'+(+ST.lineW>=1400?'Total':ST.lineW+'px')+'</span>')+
  stRow('Modo vidro','Painéis translúcidos sobre o fundo.',stTog('ui.glass',UI.glass))+stRow('Transparência do vidro','',' <input type="range" min="25" max="95" data-st="ui.gp" value="'+UI.gp+'">')+
  (bgs.length?stRow('Fundo','Imagem ou cor atrás dos painéis.',stSel('ui.bg',UI.bg,bgs)):'')+stRow('Idioma','',stSel('ui.lang',UI.lang,[['pt','Português'],['en','English']]));
 case'inter':return'<h2>Interface</h2>'+stRow('Barra lateral compacta','Itens mais juntos, cabe mais coisa.',stTog('compact',ST.compact))+stRow('Mostrar contadores','Números ao lado das pastas e listas.',stTog('counts',ST.counts))+
  stRow('Esconder o cabeçalho ao rolar (celular)','O título e os botões sobem junto com o texto.',stTog('hdrAuto',ST.hdrAuto))+
  '<h3>Blocos da barra lateral</h3><p class="mu">Arraste pela alça ⠿ para mudar a ordem (aqui ou direto na barra lateral). Desligue para esconder.</p><div class="stl" data-list="sec">'+sbUnits().map(u=>'<div class="sti" data-id="'+u.id+'"><span class="stg">⠿</span><span class="stn">'+esc(SECN[u.id]||u.id)+'</span>'+stTog('sec:'+u.id,!ST.secHide.includes(u.id))+'</div>').join('')+'</div>'+stBtn('secreset','Restaurar ordem padrão');
 case'editor':return'<h2>Editor</h2>'+stRow('Modo ao abrir','Como as notas abrem.',stSel('mode',mode,[['view','Texto rico (escrita ao vivo)'],['split','Markdown'],['read','Leitura']]))+
  stRow('Rolagem sincronizada','No Markdown dividido, editor e visualização rolam juntos.',stTog('syncScroll',ST.syncScroll))+stRow('Verificação ortográfica','Sublinha palavras com erro (usa o corretor do sistema).',stTog('spell',ST.spell))+
  stRow('Mostrar relações no fim da nota','Links e notas que apontam para esta.',stTog('ui.rel',UI.rel))+stRow('Mostrar metadados (YAML)','Propriedades em texto no topo da nota.',stTog('ui.meta',UI.meta));
 case'arq':return'<h2>Arquivos e links</h2>'+stRow('Pasta padrão para novas notas','Onde o botão + cria notas.',stSel('newFolder',ST.newFolder,[['','Raiz'],...FL().sort().map(f=>[f,f])]))+
  stRow('Confirmar antes de apagar','Pergunta antes de mandar uma nota para a lixeira.',stTog('confirmDel',ST.confirmDel))+stRow('Importar','Notion (.zip), Evernote (.enex), HTML e Markdown.',stBtn('imp','Importar…'))+stRow('Exportar tudo','Todas as notas e anexos num arquivo.',stBtn('exp','Exportar…'));
 case'barra':{ftLayout();return'<h2>Barra de ferramentas</h2><p class="mu">Arraste pela alça ⠿ para mudar a ordem dos botões de formatação. Desligue os que não usa.</p><div class="stl" data-list="ft">'+ftUnits().filter(u=>u.dataset.fk).map(u=>'<div class="sti" data-id="'+esc(u.dataset.fk)+'"><span class="stg">⠿</span><span class="stn">'+esc(ftLabel(u))+'</span>'+stTog('ft:'+u.dataset.fk,!ST.ftHide.includes(u.dataset.fk))+'</div>').join('')+'</div>'+stBtn('ftreset','Restaurar padrão')}
 case'sync':return'<h2>Sincronização</h2>'+stRow('WebDAV / Nextcloud',WD.cfg.url?'Conectado a '+esc(WD.cfg.url)+(WD.last?' · última vez '+new Date(WD.last).toLocaleString(loc()):''):'Não configurado.',stBtn('wd',WD.cfg.url?'Configurar…':'Conectar…','pri')+(WD.cfg.url?stBtn('wdnow','Sincronizar agora'):''))+
  stRow('Pasta sincronizada (computador)','Salva as notas numa pasta do disco (Proton Drive, OneDrive, Dropbox…).',stBtn('fp','Escolher pasta…'));
 case'atal':return'<h2>Atalhos de teclado</h2>'+[['Ctrl + K','Paleta de comandos / ir para nota'],['Ctrl + ,','Configurações'],['Ctrl + N','Nova nota'],['Ctrl + F','Localizar e substituir'],['Ctrl + B / I','Negrito / itálico'],['Ctrl + E','Código'],['Ctrl + Shift + H','Marca-texto'],['Ctrl + L','Lista de tarefas'],['Ctrl + 1/2/3','Títulos'],['Ctrl + Z / Y','Desfazer / refazer'],['Ctrl + Shift + Espaço','Captura rápida'],['Ctrl/Shift + clique','Selecionar várias notas'],['Esc','Fechar menus']].map(([k,d])=>stRow(d,'','<kbd>'+k+'</kbd>')).join('');
 case'avan':return'<h2>Avançado</h2>'+stRow('Zoom','Tamanho geral do app.','<input type="range" min="70" max="150" step="5" data-st="zoom" value="'+ST.zoom+'"><span class="stv">'+ST.zoom+'%</span>')+
  stRow('Exportar configurações','Salva todas as preferências num arquivo.',stBtn('stexp','Exportar'))+stRow('Importar configurações','',stBtn('stimp','Importar'))+stRow('Restaurar padrões','Volta todas as configurações ao original (as notas não são apagadas).',stBtn('streset','Restaurar','dng'))}return''}
function stOpen(p){if(p)STPG=p;let m=$('#stm');if(!m){m=document.createElement('div');m.id='stm';m.className='stmod';document.body.appendChild(m)}
 m.innerHTML='<div class="stbox"><nav><label class="sts"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="stq" placeholder="Localizar configurações…"></label><div class="stcap">Configurações</div>'+STP.map(([k,l,ic])=>'<button data-stp="'+k+'"'+(k===STPG?' class="on"':'')+'><svg viewBox="0 0 24 24">'+ic+'</svg>'+l+'</button>').join('')+'</nav><section><button class="stx" data-stx aria-label="Fechar">✕</button><div class="stpg">'+stPage(STPG)+'</div></section></div>';m.hidden=false;stDragLists()}
function stRefresh(){const pg=document.querySelector('#stm .stpg');if(pg){const sc=pg.parentElement.scrollTop;pg.innerHTML=stPage(STPG);pg.parentElement.scrollTop=sc;stDragLists()}}
function stSet(k,v){if(k.startsWith('ui.')){const u=k.slice(3);UI[u]=v;applyUI();return}
 if(k.startsWith('sec:')){const id=k.slice(4);ST.secHide=ST.secHide.filter(x=>x!==id);if(!v)ST.secHide.push(id)}
 else if(k.startsWith('ft:')){const id=k.slice(3);ST.ftHide=ST.ftHide.filter(x=>x!==id);if(!v)ST.ftHide.push(id)}
 else if(k==='mode'){try{localStorage.setItem('ln:mode',v);localStorage.setItem('ln:jlv','0')}catch(e){}document.body.dataset.m=v;modeChanged()}
 else ST[k]=v;stSave();stApply()}
document.addEventListener('input',e=>{const t=e.target;if(!t.closest||!t.closest('#stm'))return;if(t.id==='stq'){const q=nz(t.value);if(q){const all=STP.map(p=>p[0]);const pg=document.querySelector('#stm .stpg');pg.innerHTML=all.map(p=>{const h=stPage(p);return h}).join('');pg.querySelectorAll('.str').forEach(r=>r.hidden=!r.dataset.sk.includes(q));pg.querySelectorAll('h2,h3,p.mu,.stl,.stb:not(.str .stb)').forEach(x=>{if(!x.closest('.str'))x.hidden=true});document.querySelectorAll('#stm nav [data-stp]').forEach(b=>b.classList.remove('on'))}else stRefresh();return}
 const k=t.dataset.st;if(!k||t.type==='checkbox'||t.tagName==='SELECT')return;const v=t.type==='range'?+t.value:t.value;stSet(k,v);const sv=t.parentElement.querySelector('.stv');if(sv)sv.textContent=k==='zoom'?v+'%':k==='lineW'?(v>=1400?'Total':v+'px'):v+'px'});
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('#stm'))return;const k=t.dataset.st;if(!k)return;if(t.type==='checkbox')stSet(k,t.checked);else if(t.tagName==='SELECT')stSet(k,t.value)});
document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;
 if(t.closest('#stbtn')){e.stopPropagation();stOpen();return}
 if(!t.closest('#stm'))return;
 if(t.closest('[data-stx]')||t.id==='stm'){$('#stm').hidden=true;return}
 const pb=t.closest('[data-stp]');if(pb){STPG=pb.dataset.stp;$('#stq').value='';document.querySelectorAll('#stm nav [data-stp]').forEach(b=>b.classList.toggle('on',b===pb));stRefresh();return}
 const a=t.closest('[data-sta]');if(!a)return;const k=a.dataset.sta;
 if(k==='accent0'){ST.accent='';stSave();stApply();stRefresh()}
 else if(k==='secreset'){ST.secOrder=[];ST.secHide=[];stSave();location.reload()}
 else if(k==='ftreset'){ST.ftOrder=[];ST.ftHide=[];stSave();location.reload()}
 else if(k==='wd'){$('#stm').hidden=true;wdOpen()}else if(k==='wdnow')wdSync(true).then(stRefresh)
 else if(k==='fp'){$('#stm').hidden=true;const b=document.querySelector('[data-pop="fp"]');b&&b.click()}
 else if(k==='imp'||k==='exp'){$('#stm').hidden=true;const b=$(k==='imp'?'#xi':'#xz');if(b)b.click();else toast('Use o menu Pasta de notas')}
 else if(k==='stexp'){const o={st:ST,ui:UI};['ln:mode','ln:sort','ln:jlast','ln:pvmin'].forEach(x=>{try{o[x]=localStorage.getItem(x)}catch(e){}});const a2=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a2.href=u;a2.download='marginalia-configuracoes.json';a2.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 else if(k==='stimp'){const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const o=JSON.parse(await i.files[0].text());if(o.st)ST={...ST0,...o.st};if(o.ui)Object.assign(UI,o.ui);stSave();Object.keys(o).filter(x=>x.startsWith('ln:')).forEach(x=>{if(o[x]!=null)localStorage.setItem(x,o[x])});applyUI();stApply();toast('Configurações importadas');stRefresh()}catch(err){toast('Arquivo inválido')}};i.click()}
 else if(k==='streset'){if(!(await askConfirm('Restaurar todas as configurações?')))return;ST={...ST0};stSave();try{localStorage.removeItem('ln:ui')}catch(e){}location.reload()}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key===','){e.preventDefault();stOpen()}else if(e.key==='Escape'&&$('#stm')&&!$('#stm').hidden)$('#stm').hidden=true});
function stDragLists(){document.querySelectorAll('#stm .stl').forEach(L=>{if(L._dg)return;L._dg=1;let d=null;
 L.addEventListener('pointerdown',e=>{const g=e.target.closest('.stg');if(!g)return;e.preventDefault();d=g.parentElement;d.classList.add('drg');g.setPointerCapture&&g.setPointerCapture(e.pointerId)});
 L.addEventListener('pointermove',e=>{if(!d)return;for(const o of L.children){if(o===d)continue;const r=o.getBoundingClientRect();if(e.clientY>r.top&&e.clientY<r.bottom){(e.clientY<r.top+r.height/2)?o.before(d):o.after(d);break}}});
 const up=()=>{if(!d)return;d.classList.remove('drg');d=null;const ids=[...L.children].map(x=>x.dataset.id);if(L.dataset.list==='sec')ST.secOrder=ids;else ST.ftOrder=ids;stSave();stApply()};L.addEventListener('pointerup',up);L.addEventListener('pointercancel',up)})}
(function(){const sbt=document.querySelector('#sb .sh .sbtn');if(sbt)sbt.insertAdjacentHTML('afterbegin','<button class="ib" id="stbtn" title="Configurações (Ctrl+,)" aria-label="Configurações"><svg viewBox="0 0 24 24">'+STP[8][2]+'</svg></button>');
 {const c0=CMDS;CMDS=()=>c0().concat([['Abrir configurações',()=>stOpen(),'Ctrl+,']])}
 const nn=newNote;newNote=function(f){if(f===undefined&&ST.newFolder&&S.folders.includes(ST.newFolder))f=ST.newFolder;return nn.apply(this,[f,...[].slice.call(arguments,1)])};
 setTimeout(stApply,0)})();


/* NEW16: identidade Lume, cabeçalho enxuto, menu Criar, configurações extras */
const LUME_SVG='<svg class="lume-logo" viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="lumeG" cx="50%" cy="62%" r="60%"><stop offset="0" style="stop-color:#fff6d8"/><stop offset=".45" style="stop-color:var(--gold)"/><stop offset="1" style="stop-color:var(--ac)"/></radialGradient></defs><circle cx="16" cy="19" r="10" class="lume-halo"/><path d="M16 3.5c2.2 4.4 7.6 7.7 7.6 14a7.6 7.6 0 0 1-15.2 0c0-3.3 1.6-5.7 3.5-7.6.3 2.3 1.4 3.8 3 4.4-.3-4.2.6-7.6 1.1-10.8z" fill="url(#lumeG)"/><path d="M16 15.2c1.4 1.9 3 3.2 3 5.3a3 3 0 0 1-6 0c0-1.5.8-2.6 1.7-3.4.1.9.5 1.5 1.1 1.8-.1-1.4 0-2.6.2-3.7z" fill="#fffbea" opacity=".9"/></svg>';
(function(){const br=document.querySelector('#sb .brand');if(br){br.innerHTML=LUME_SVG+'<span class="lume-word">Lume</span>';br.title='Lume'}
 let fl=document.querySelector('link[rel="icon"]');if(!fl){fl=document.createElement('link');fl.rel='icon';document.head.appendChild(fl)}
 fl.href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#1c1730"/><path d="M16 4.5c2.1 4.2 7.2 7.3 7.2 13.3a7.2 7.2 0 0 1-14.4 0c0-3.1 1.5-5.4 3.3-7.2.3 2.2 1.3 3.6 2.9 4.2-.3-4 .5-7.2 1-10.3z" fill="#ffb53d"/><path d="M16 15.5c1.3 1.8 2.8 3 2.8 5a2.8 2.8 0 0 1-5.6 0c0-1.4.7-2.4 1.6-3.2.1.8.5 1.4 1 1.7-.1-1.3 0-2.4.2-3.5z" fill="#fff4d0"/></svg>');
 /* temas da marca */
 const seg=document.querySelector('#ap .seg[data-k="theme"]');if(seg&&!seg.querySelector('[data-v="lume"]'))seg.insertAdjacentHTML('afterbegin','<button data-v="lume"><i class="tsw" style="background:linear-gradient(135deg,#1c1730 50%,#ffb53d 50%)"></i><span class="tl">Marginália Noite</span></button><button data-v="lumec"><i class="tsw" style="background:linear-gradient(135deg,#fbf6ec 50%,#e8901a 50%)"></i><span class="tl">Marginália Papel</span></button>');
 try{if(!localStorage.getItem('ln:lumev')){if(!localStorage.getItem('ln:mode')&&UI.theme==='auto'){UI.theme='lumec';applyUI()}localStorage.setItem('ln:lumev','1')}}catch(e){}})();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.stth [data-k] button');if(!b)return;UI[b.parentNode.dataset.k]=b.dataset.v;applyUI();b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
/* cabeçalho da barra lateral: só ⚙ e criar */
(function(){['fp','ap','dp'].forEach(k=>{const b=document.querySelector('#sb .sh [data-pop="'+k+'"]');if(b)b.classList.add('shmv')});
 const tp=$('#tp');if(tp&&!$('#crm')){tp.insertAdjacentHTML('afterbegin','<div id="crm"><div class="row"><b>Criar</b></div>'+[['nota','📝','Nota em branco'],['hoje','📅','Nota de hoje'],['tarefa','☑️','Nota-tarefa'],['pdf','📄','Importar PDF (leitor)'],['desenho','✏️','Nota de desenho'],['kanban','🗂️','Quadro Kanban'],['canvas','🧩','Quadro livre (canvas)'],['cap','⚡','Captura rápida']].map(([k,i,l])=>'<button data-cr="'+k+'"><span class="cri">'+i+'</span>'+l+'</button>').join('')+'</div><hr>');
  const nn=document.querySelector('#sb [data-pop="tp"]');if(nn){nn.title='Criar…';nn.setAttribute('aria-label','Mais opções de criar')}}})();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cr]');if(!b)return;e.stopPropagation();const p=b.closest('.pop');if(p)p.hidden=true;const k=b.dataset.cr;
 if(k==='nota')newNote();else if(k==='hoje'){typeof quickNote==='function'?quickNote():$('#qn').click()}
 else if(k==='tarefa'){newNote();const n=cur();if(n)todoSet(n,'0')}
 else if(k==='pdf')pdfImport();
 else if(k==='desenho'){newNote();setTimeout(()=>{const x=$('#ad');x&&x.click()},50)}
 else if(k==='kanban'){typeof kbNew==='function'?kbNew():newNote()}
 else if(k==='canvas'){typeof cnvNew==='function'?cnvNew():(newNote(),setTimeout(()=>{const n=cur();if(n){n.body+='```canvas\n{"cards":[],"links":[]}\n```\n';$('#ed').value=n.body;save();show()}},30))}
 else if(k==='cap'){capOpen()}},true);
/* captura rápida: teclado no celular */
const _capOpen16=capOpen;capOpen=function(){_capOpen16.apply(this,arguments);const t=$('#capt');if(t){t.setAttribute('enterkeyhint','enter');t.setAttribute('autocapitalize','sentences');try{t.focus({preventScroll:true})}catch(e){t.focus()}
 setTimeout(()=>{if(document.activeElement!==t){t.focus();t.click()}},250)}};
/* ---------- novas páginas de configurações ---------- */
const HDK=[['tabs','Abas das notas','#tabs'],['icon','Ícone da nota','#icb'],['folder','Seletor de pasta','#fs'],['fav','Estrela de favorito','#fv'],['todo','Botão Tarefa','#tdw'],['bl','Notas que citam esta','#blb'],['cover','Botão de capa','#cvb'],['status','Status "Salvo"','#st'],['toc','Botão Sumário','#tocb'],['words','Contagem de palavras','#wcs'],['editor','Chave Markdown / Texto rico','.jsw'],['layout','Botão de layout','#jly'],['read','Botão Leitura','#jrd'],['insert','Botão Inserir (+)','#bar .grp>.mw:has([data-pop="im"])'],['rec','Botão Gravar','#rc'],['menu','Menu da nota (≡)','#bar .grp>.mw:has([data-pop="mm"])'],['ft','Barra de formatação','#ft'],['props','Propriedades','#pr']];
ST0.hdrHide=[];if(!Array.isArray(ST.hdrHide))ST.hdrHide=[];
function hdrApply(){let s=$('#hdrst');if(!s){s=document.createElement('style');s.id='hdrst';document.head.appendChild(s)}s.textContent=HDK.filter(h=>ST.hdrHide.includes(h[0])).map(h=>h[2]+'{display:none!important}').join('\n');document.documentElement.dataset.hidetabs=ST.hdrHide.includes('tabs')?'1':'0'}
const _stApply16=stApply;stApply=function(){_stApply16.apply(this,arguments);try{hdrApply()}catch(e){}};
STP.splice(5,0,['dados','Pasta de dados','<path d="M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z"/><path d="M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'],['backup','Backup e lixeira','<path d="M4 7h16v4H4zM6 11v8h12v-8M10 15h4"/>'],['cabec','Cabeçalho da nota','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h4"/>']);
const _stPage16=stPage;stPage=function(p){
 if(p==='dados')return'<h2>Pasta de dados</h2><p class="mu">Onde o Marginália guarda as notas (arquivos .md) e os anexos. Escolha uma pasta dentro do OneDrive, Proton Drive, Dropbox ou Syncthing para levar para outros aparelhos.</p><div id="stfp" class="stbox2"></div>';
 if(p==='backup')return'<h2>Backup e lixeira</h2>'+stRow('Exportar tudo','Baixa um .zip com todas as notas e anexos.',stBtn('px:xz','Exportar (.zip)','pri'))+stRow('Importar arquivos','Markdown, .zip do Marginália, Notion (.zip), Evernote (.enex) e HTML.',stBtn('px:xi','Importar arquivos…'))+stRow('Importar pasta','Traz uma pasta inteira de arquivos .md.',stBtn('px:xd','Importar pasta…'))+stRow('Importar PDF','Cria uma nota só para o PDF, como leitor (pintar, grifar, organizar páginas).',stBtn('pdfimp','Importar PDF…'))+stRow('Lixeira','Notas apagadas ficam lá até você esvaziar.',stBtn('px:xt','Abrir lixeira'));
 if(p==='cabec')return'<h2>Cabeçalho da nota</h2><p class="mu">Desligue o que não usa para deixar a tela mais limpa. Dá para religar quando quiser.</p>'+stRow('Modo limpo','Esconde tudo, deixando só o título e o menu da nota.',stBtn('hdrclean','Deixar limpo')+stBtn('hdrall','Mostrar tudo'))+'<div class="stl">'+HDK.map(([k,l])=>'<div class="sti"><span class="stn">'+l+'</span>'+stTog('hdr:'+k,!ST.hdrHide.includes(k))+'</div>').join('')+'</div>';
 if(p==='apar'){let h=_stPage16(p);return h.replace(/<div class="str" data-sk="tema[^"]*">[\s\S]*?<\/select><\/div><\/div>/,'')}
 return _stPage16(p)};
/* temas como amostras dentro de Aparência; pasta de dados dentro das configurações */
function stMount(){const pg=document.querySelector('#stm .stpg');if(!pg)return;
 if(STPG==='apar'&&!pg.querySelector('.stth')){const seg=document.querySelector('#ap .seg[data-k="theme"]');if(seg){const w=document.createElement('div');w.className='stth';w.innerHTML='<h3>Tema</h3>';pg.querySelector('h2').after(w);w.appendChild(seg)}}
 if(STPG==='dados'){const box=$('#stfp'),fb=$('#fpb'),fm=$('#fpm');if(box&&fb){try{fpRender()}catch(e){}box.appendChild(fb);if(fm)box.appendChild(fm)}}}
function stUnmount(){const fp=$('#fp'),fb=$('#fpb'),fm=$('#fpm');if(fp&&fb&&fb.parentElement!==fp){fp.appendChild(fb);if(fm)fp.appendChild(fm)}const ap=$('#ap'),seg=document.querySelector('.stth .seg[data-k="theme"]');if(ap&&seg){const row=[...ap.querySelectorAll('.row')].find(r=>/Tema/.test(r.textContent))||ap;row.appendChild(seg)}}
const _stOpen16=stOpen;stOpen=function(){stUnmount();_stOpen16.apply(this,arguments);stMount()};
const _stRefresh16=stRefresh;stRefresh=function(){stUnmount();_stRefresh16.apply(this,arguments);stMount()};
new MutationObserver(()=>{const m=$('#stm');if(m&&m.hidden)stUnmount()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']});
const _stSet16=stSet;stSet=function(k,v){if(k.startsWith('hdr:')){const id=k.slice(4);ST.hdrHide=ST.hdrHide.filter(x=>x!==id);if(!v)ST.hdrHide.push(id);stSave();hdrApply();return}return _stSet16.apply(this,arguments)};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#stm [data-sta]');if(!a)return;const k=a.dataset.sta;
 if(k.startsWith('px:')){e.stopPropagation();const b=$('#'+k.slice(3));if(b)b.click();return}
 if(k==='pdfimp'){e.stopPropagation();$('#stm').hidden=true;pdfImport();return}
 if(k==='hdrclean'){e.stopPropagation();ST.hdrHide=HDK.map(h=>h[0]).filter(x=>x!=='menu');stSave();hdrApply();stRefresh();return}
 if(k==='hdrall'){e.stopPropagation();ST.hdrHide=[];stSave();hdrApply();stRefresh()}},true);
/* clique direito no cabeçalho: esconder item */
document.addEventListener('contextmenu',e=>{const t=e.target;if(!t.closest||!t.closest('#bar,#tabs,#ft'))return;if(t.closest('input,textarea,[contenteditable]'))return;const h=HDK.find(([,,sel])=>{try{return t.closest(sel)}catch(x){return false}});if(!h)return;e.preventDefault();
 let m=$('#nmm');if(!m){nmOpen(S.notes[0].id,0,0);m=$('#nmm')}m.dataset.id='';m.innerHTML='<div class="nmh">'+esc(h[1])+'</div><button data-hdh="'+h[0]+'">'+ic15('del')+'<span>Esconder do cabeçalho</span></button><button data-hdo>'+ic15('sel')+'<span>Personalizar cabeçalho…</span></button>';m.classList.remove('sheet');m.hidden=false;m.style.left=Math.min(e.clientX,innerWidth-260)+'px';m.style.top=Math.min(e.clientY,innerHeight-120)+'px'},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#nmm [data-hdh],#nmm [data-hdo]');if(!b)return;e.stopImmediatePropagation();$('#nmm').hidden=true;if(b.dataset.hdh){ST.hdrHide.push(b.dataset.hdh);stSave();hdrApply();toast('Escondido. Para voltar: Configurações → Cabeçalho da nota','Desfazer',()=>{ST.hdrHide=ST.hdrHide.filter(x=>x!==b.dataset.hdh);stSave();hdrApply()})}else stOpen('cabec')},true);
setTimeout(hdrApply,0);

/* ---------- Leitor de PDF (nota só de PDF, como Samsung Notes / Adobe Reader) ---------- */
const isPdfNote=n=>!!n&&(n.props||{}).tipo==='pdf'&&/^```pdf /m.test(n.body||'');
const pdfName=n=>{const m=String(n.body).match(/^```pdf ([^\s`]+)/m);return m?m[1]:''};
const pdfList=(n,k)=>String((n.props||{})[k]||'').split(',').map(x=>x.trim()).filter(Boolean);
const pdfRotOf=n=>{const o={};pdfList(n,'pdfRot').forEach(x=>{const[a,b]=x.split(':');if(+b)o[a]=+b%360});return o};
function pdfSetProp(n,k,v){n.props=n.props||{};if(v===''||v==null)delete n.props[k];else n.props[k]=v;n.updated=now();persistNew(n);save()}
RES.push('tipo','pdfOrd','pdfDel','pdfRot','pdfFav','pdfLay');
function pdfImport(){const i=document.createElement('input');i.type='file';i.accept='application/pdf,.pdf';i.multiple=true;
 i.onchange=async()=>{let last=null;for(const f of i.files){const name=Date.now().toString(36)+Math.random().toString(36).slice(2,5)+'.pdf';try{await putA(name,f)}catch(e){toast('Não foi possível guardar o PDF');continue}
  const fo=view.t==='f'?view.f:(cur()&&cur().folder)||'',t=f.name.replace(/\.pdf$/i,'')||'PDF',n=mk(t,fo,'```pdf '+name+'\n{}\n```\n');n.props={tipo:'pdf'};S.notes.unshift(n);persistNew(n);last=n}
  if(last){save();openId(last.id);toast(i.files.length>1?i.files.length+' PDFs importados':'PDF importado')}};i.click()}
let PR={id:null,cur:1,zoom:1,sel:new Set(),thumbs:{}};
const PSV='<svg viewBox="0 0 24 24">';
const pIc={pages:'<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11.5V4a1.5 1.5 0 0 1 3 0v8M14 11.5V5.5a1.5 1.5 0 0 1 3 0V13M17 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-5-2.7L5 15a1.6 1.6 0 0 1 2.6-1.8L8 14"/>',pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',hl:'<path d="M9 15l-4 5h6l1-1M9 15l7-10 4 3-7 10z"/>',er:'<path d="M7 20h12M5 14l7-7 6 6-5 5H9z"/>',tx:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',grif:'<path d="M4 18h16"/><path d="M7 14l3-8h1l3 8M8.2 11h4.6"/>',star:'<path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.3 7 19l1.2-5.6L4 9.6 9.6 9z"/>',set:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',exp:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',note:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',zi:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6M11 8v6"/>',zo:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6"/>',fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',prev:'<path d="M15 6l-6 6 6 6"/>',next:'<path d="M9 6l6 6-6 6"/>',rot:'<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',del:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'};
const pB=(k,attrs,lab,txt)=>'<button '+attrs+' title="'+lab+'" aria-label="'+lab+'">'+PSV+pIc[k]+'</svg>'+(txt?'<span>'+txt+'</span>':'')+'</button>';
function fmSet(v){if(FM!==v){const b=document.querySelector('#pdfr [data-fmode]')||document.querySelector('[data-fmode]');if(b)b.click()}}
function pdfReader(n){let R=$('#pdfr');if(!R){R=document.createElement('div');R.id='pdfr';$('#ew').after(R)}
 const name=pdfName(n),L=n.body.split('\n'),s0=L.findIndex(l=>/^```pdf /.test(l)),j=L[s0+1]&&!/^```/.test(L[s0+1])?L[s0+1]:'{}',hz=(n.props||{}).pdfLay==='h';
 PR={id:n.id,cur:+(localStorage.getItem('ln:pdfpos:'+n.id)||1),zoom:+(localStorage.getItem('ln:pdfz:'+n.id)||1),sel:new Set(),thumbs:PR.id===n.id?PR.thumbs:{}};
 R.innerHTML='<div class="prt"><div class="prg">'+pB('pages','data-pr="pages"','Organizar páginas','Páginas')+'<span class="prn">'+pB('prev','data-pr="prev"','Página anterior')+'<input id="prp" inputmode="numeric" aria-label="Página atual" value="1"><span id="prt">/ –</span>'+pB('next','data-pr="next"','Próxima página')+'</span></div>'+
  '<div class="prg prtools">'+pB('hand','data-pr="hand" class="on"','Mão: rolar e ler')+pB('pen','data-tool="p"','Caneta')+pB('hl','data-tool="h"','Marca-texto')+pB('er','data-tool="e"','Borracha')+pB('grif','data-tool="g"','Grifar texto do PDF')+pB('tx','data-tool="t"','Caixa de texto')+'<input type="color" class="dcl" value="'+(CLR==='auto'?'#e8901a':CLR)+'" aria-label="Cor">'+pB('undo','data-pr="undo"','Desfazer último traço')+'</div>'+
  '<div class="prg">'+pB('zo','data-pr="zo"','Diminuir zoom')+'<span id="prz">100%</span>'+pB('zi','data-pr="zi"','Aumentar zoom')+pB('fit','data-pr="fit"','Ajustar à largura')+pB('star','data-pr="fav"','Favoritar esta página')+pB('set','data-pr="set"','Configurar páginas')+pB('exp','data-pr="exp"','Exportar PDF com anotações')+pB('note','data-pr="asnote"','Abrir como nota comum')+'</div></div>'+
  '<div class="prw'+(hz?' hz':'')+'">'+pdfBlk(name,j,s0,1)+'</div><div id="prs" hidden></div><div id="prset" class="pop prset" hidden></div><button data-fmode hidden></button>';
 R.querySelector('.pdfb').classList.add('pdfr-b');fmSet(false);document.body.classList.add('pdfhand');TL=TL==='g'?'p':TL;
 R.style.setProperty('--pz',PR.zoom);$('#prz').textContent=Math.round(PR.zoom*100)+'%';
 const b=R.querySelector('.pdfb');loadPdf(b)}
const _loadPdf16=loadPdf;loadPdf=async function(b){const r=await _loadPdf16.apply(this,arguments);if(b&&b.closest&&b.closest('#pdfr'))try{pdfArrange(b)}catch(e){console.error(e)}return r};
function pdfArrange(b){const n=S.notes.find(x=>x.id===PR.id);if(!n)return;const box=b.querySelector('.pv2'),pps=[...box.querySelectorAll(':scope>.pp,:scope>.ppr>.pp')],N=pps.length;
 const ord=pdfList(n,'pdfOrd').map(Number).filter(x=>x>=1&&x<=N),all=ord.concat([...Array(N)].map((_,i)=>i+1).filter(i=>!ord.includes(i))),del=new Set(pdfList(n,'pdfDel').map(Number)),fav=new Set(pdfList(n,'pdfFav').map(Number)),rot=pdfRotOf(n);
 const byPg=new Map(pps.map(p=>[+p.dataset.pg,p]));let k=0;const vis=all.filter(i=>!del.has(i)),M=vis.length;
 all.forEach(i=>{const pp=byPg.get(i);if(!pp)return;let w=pp.parentElement.classList.contains('ppr')?pp.parentElement:null;if(!w){w=document.createElement('div');w.className='ppr';pp.before(w);w.appendChild(pp)}
  box.appendChild(w);w.dataset.pg=i;w.hidden=del.has(i);w.classList.toggle('fav',fav.has(i));const r=rot[i]||0;w.dataset.rot=r;pdfSize(w);
  if(!del.has(i)){k++;let lb=w.querySelector('.prl');if(!lb){lb=document.createElement('div');lb.className='prl';w.appendChild(lb)}lb.innerHTML=(fav.has(i)?'★ ':'')+'Página '+k+' de '+M;const pn=pp.querySelector('.pnum');if(pn)pn.hidden=true}});
 $('#prt').textContent='/ '+M;b.dataset.total=M;pdfRelayout();const go=Math.min(PR.cur,M)||1;setTimeout(()=>pdfGo(go,true),30);pdfFavBtn()}
function pdfSize(w){const pp=w.querySelector('.pp');if(!pp)return;const ar=(pp.style.aspectRatio||'600/848').split('/').map(Number),H=ar[1]||848,r=+w.dataset.rot||0;
 if(r%180){w.style.aspectRatio=H+'/600';pp.style.width=(600/H*100)+'%';pp.classList.add('pprot');pp.style.transform='translate(-50%,-50%) rotate('+r+'deg)'}
 else{w.style.aspectRatio='600/'+H;pp.style.width='';pp.classList.toggle('pprot',r===180);pp.style.transform=r===180?'translate(-50%,-50%) rotate(180deg)':''}}
const _rpage16=rpage;rpage=async function(pp){const r=await _rpage16.apply(this,arguments);const w=pp.parentElement;if(w&&w.classList.contains('ppr'))pdfSize(w);return r};
function pdfVisible(){return[...document.querySelectorAll('#pdfr .ppr:not([hidden])')]}
function pdfRelayout(){const R=$('#pdfr');if(!R)return;const wr=R.querySelector('.prw'),box=R.querySelector('.pv2');if(!box)return;const hz=wr.classList.contains('hz');
 pdfVisible().forEach(w=>{if(hz){const ar=(w.style.aspectRatio||'600/848').split('/').map(Number),a=ar[0]/ar[1],H=box.clientHeight-56,W=box.clientWidth-40;w.style.width=Math.max(120,Math.min(W,H*a)*PR.zoom)+'px'}else w.style.width=''})}
addEventListener('resize',()=>{if(document.body.classList.contains('pdfmode'))pdfRelayout()});
function pdfCurFromScroll(){const box=document.querySelector('#pdfr .pv2');if(!box)return;const hz=box.closest('.prw').classList.contains('hz'),R=box.getBoundingClientRect(),c=hz?R.left+R.width/2:R.top+R.height*.35;let best=1,bd=1e9;
 pdfVisible().forEach((w,i)=>{const r=w.getBoundingClientRect(),d=hz?Math.abs((r.left+r.right)/2-c):(c>=r.top&&c<=r.bottom?0:Math.min(Math.abs(r.top-c),Math.abs(r.bottom-c)));if(d<bd){bd=d;best=i+1}});
 if(best!==PR.cur){PR.cur=best;try{localStorage.setItem('ln:pdfpos:'+PR.id,best)}catch(e){}}const p=$('#prp');if(p&&document.activeElement!==p)p.value=best;pdfFavBtn()}
function pdfGo(k,instant){const v=pdfVisible();k=Math.max(1,Math.min(v.length,k));const w=v[k-1];if(!w)return;PR.cur=k;const box=document.querySelector('#pdfr .pv2'),hz=box.closest('.prw').classList.contains('hz');
 if(hz)box.scrollTo({left:w.offsetLeft-(box.clientWidth-w.offsetWidth)/2,behavior:instant?'auto':'smooth'});else box.scrollTo({top:w.offsetTop-12,behavior:instant?'auto':'smooth'});const p=$('#prp');if(p)p.value=k;pdfFavBtn()}
function pdfCurPg(){const w=pdfVisible()[PR.cur-1];return w?+w.dataset.pg:1}
function pdfFavBtn(){const n=S.notes.find(x=>x.id===PR.id),b=document.querySelector('#pdfr [data-pr="fav"]');if(!n||!b)return;b.classList.toggle('on',pdfList(n,'pdfFav').includes(String(pdfCurPg())))}
document.addEventListener('scroll',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('pv2')&&e.target.closest('#pdfr')){clearTimeout(PR.st);PR.st=setTimeout(pdfCurFromScroll,60)}},true);
function pdfToggleList(n,k,i){const s=new Set(pdfList(n,k));const v=String(i);s.has(v)?s.delete(v):s.add(v);pdfSetProp(n,k,[...s].join(','))}
function pdfZoom(z){PR.zoom=Math.max(.5,Math.min(3,Math.round(z*100)/100));const R=$('#pdfr');R.style.setProperty('--pz',PR.zoom);$('#prz').textContent=Math.round(PR.zoom*100)+'%';try{localStorage.setItem('ln:pdfz:'+PR.id,PR.zoom)}catch(e){}const k=PR.cur;pdfRelayout();setTimeout(()=>pdfGo(k,true),20)}
document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;const b=t.closest('#pdfr [data-pr],#pdfr [data-tool]');if(!b)return;const n=S.notes.find(x=>x.id===PR.id);if(!n)return;
 if(b.dataset.tool){e.stopPropagation();TL=b.dataset.tool;if(typeof SEL!=='undefined')SEL=[];document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('on',x.dataset.tool===TL));document.body.classList.remove('pdfhand');fmSet(true);document.querySelectorAll('#pdfr [data-pr="hand"]').forEach(x=>x.classList.remove('on'));return}
 const k=b.dataset.pr;e.stopPropagation();
 if(k==='hand'){document.body.classList.add('pdfhand');fmSet(false);document.querySelectorAll('#pdfr [data-tool]').forEach(x=>x.classList.remove('on'));b.classList.add('on')}
 else if(k==='prev')pdfGo(PR.cur-1);else if(k==='next')pdfGo(PR.cur+1);
 else if(k==='zi')pdfZoom(PR.zoom+.15);else if(k==='zo')pdfZoom(PR.zoom-.15);else if(k==='fit')pdfZoom(1);
 else if(k==='fav'){pdfToggleList(n,'pdfFav',pdfCurPg());pdfArrange(document.querySelector('#pdfr .pdfb'))}
 else if(k==='pages')pdfSorter();
 else if(k==='set')pdfSettings(b);
 else if(k==='exp')pdfExportReader(b);
 else if(k==='undo'){const pg=pdfCurPg(),pp=document.querySelector('#pdfr .ppr[data-pg="'+pg+'"] .pp'),bk=document.querySelector('#pdfr .pdfb');if(!pp||!bk)return;let mp={};try{mp=JSON.parse(bk.dataset.j||'{}')}catch(x){}const ss=mp[pg]||[];if(!ss.length){toast('Nada para desfazer nesta página');return}ss.pop();finPdf({el:pp,sv:pp.querySelector('svg'),ss})}
 else if(k==='asnote'){if(!(await askConfirm('Transformar em nota comum? O PDF continua dentro da nota, junto com o texto.')))return;pdfSetProp(n,'tipo','');show()}},true);
document.addEventListener('change',e=>{if(e.target.id==='prp'){pdfGo(+e.target.value||1)}});
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('pdfmode')||e.target.closest('input,textarea,[contenteditable],.cm-editor'))return;if(e.key==='ArrowRight'||e.key==='PageDown'){pdfGo(PR.cur+1);e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){pdfGo(PR.cur-1);e.preventDefault()}});
function pdfSettings(btn){const n=S.notes.find(x=>x.id===PR.id),p=$('#prset'),hz=(n.props||{}).pdfLay==='h',rot=pdfRotOf(n)[pdfCurPg()]||0;
 p.innerHTML='<div class="row"><b>Rolagem das páginas</b><div class="seg"><button data-ps="v"'+(hz?'':' class="on"')+'>Vertical</button><button data-ps="h"'+(hz?' class="on"':'')+'>Horizontal (deslizar)</button></div></div>'+
  '<div class="row"><b>Esta página</b><div class="seg"><button data-ps="r0"'+(rot===0?' class="on"':'')+'>Retrato</button><button data-ps="r90"'+(rot===90?' class="on"':'')+'>Paisagem ↻</button><button data-ps="r270"'+(rot===270?' class="on"':'')+'>Paisagem ↺</button><button data-ps="r180"'+(rot===180?' class="on"':'')+'>De ponta-cabeça</button></div></div>'+
  '<div class="row"><b>Todas as páginas</b><div class="seg"><button data-ps="a0">Retrato</button><button data-ps="a90">Paisagem</button></div></div>';
 const r=btn.getBoundingClientRect();p.hidden=false;if(innerWidth>760){p.style.left=Math.max(8,Math.min(r.right-340,innerWidth-350))+'px';p.style.top=(r.bottom+6)+'px'}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#prset [data-ps]');if(!b)return;e.stopPropagation();const n=S.notes.find(x=>x.id===PR.id),k=b.dataset.ps,cp=pdfCurPg();
 if(k==='v'||k==='h'){pdfSetProp(n,'pdfLay',k==='h'?'h':'');document.querySelector('#pdfr .prw').classList.toggle('hz',k==='h');pdfRelayout();setTimeout(()=>pdfGo(PR.cur,true),40)}
 else{const ro=pdfRotOf(n);if(k[0]==='r'){const v=+k.slice(1);if(v)ro[cp]=v;else delete ro[cp]}else{const v=+k.slice(1);pdfVisible().forEach(w=>{if(v)ro[w.dataset.pg]=v;else delete ro[w.dataset.pg]})}
  pdfSetProp(n,'pdfRot',Object.entries(ro).map(([a,c])=>a+':'+c).join(','));pdfArrange(document.querySelector('#pdfr .pdfb'))}
 $('#prset').hidden=true},true);
/* organizador de páginas (page sorter) */
async function pdfThumb(name,i){const k=name+'#'+i;if(PR.thumbs[k])return PR.thumbs[k];const doc=await getDoc(name),pg=await doc.getPage(i),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:220/v0.width}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;PR.thumbs[k]=c.toDataURL('image/jpeg',.7);return PR.thumbs[k]}
function pdfSorter(){const n=S.notes.find(x=>x.id===PR.id),name=pdfName(n),bk=document.querySelector('#pdfr .pdfb'),N=bk.querySelectorAll('.pp').length,P=$('#prs');
 const ord=pdfList(n,'pdfOrd').map(Number).filter(x=>x>=1&&x<=N),all=ord.concat([...Array(N)].map((_,i)=>i+1).filter(i=>!ord.includes(i))),del=new Set(pdfList(n,'pdfDel').map(Number)),fav=new Set(pdfList(n,'pdfFav').map(Number)),rot=pdfRotOf(n);
 const only=P.dataset.fav==='1';let k=0;
 P.innerHTML='<div class="psh"><b>Páginas</b><span class="mu" id="pscount"></span><span class="sp"></span><button data-pz="fav" class="'+(only?'on':'')+'">★ Só favoritas</button><button data-pz="done" class="pri">Concluir</button></div>'+
  '<div class="psg">'+all.map(i=>{const d=del.has(i);if(!d)k++;if(only&&!fav.has(i))return'';return'<div class="pst'+(d?' del':'')+(PR.sel.has(i)?' sel':'')+'" data-pi="'+i+'"><div class="psi" style="transform:rotate('+(rot[i]||0)+'deg)"><img alt="" data-ti="'+i+'"></div><span class="psn">'+(d?'Excluída':(fav.has(i)?'★ ':'')+k)+'</span><span class="psd" title="Arrastar">⠿</span><span class="psc">✓</span></div>'}).join('')+'</div>'+
  '<div class="psa"><span id="pssel">Toque nas páginas para selecionar · arraste ⠿ para reordenar</span><span class="sp"></span><button data-pz="go">Abrir</button><button data-pz="star">★ Favoritar</button><button data-pz="rot">↻ Girar</button><button data-pz="del" class="dng">Excluir</button><button data-pz="res">Restaurar</button><button data-pz="all">Todas</button></div>';
 P.hidden=false;$('#pscount').textContent=(N-del.size)+' de '+N;pdfSelUpd();
 P.querySelectorAll('img[data-ti]').forEach(im=>pdfThumb(name,+im.dataset.ti).then(u=>im.src=u).catch(()=>{}))}
function pdfSelUpd(){const s=$('#pssel');if(s)s.textContent=PR.sel.size?PR.sel.size+' selecionada(s)':'Toque nas páginas para selecionar · arraste ⠿ para reordenar';document.querySelectorAll('#prs .psa button:not([data-pz="all"])').forEach(b=>b.disabled=!PR.sel.size||(b.dataset.pz==='go'&&PR.sel.size!==1))}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!t.closest('#prs'))return;const n=S.notes.find(x=>x.id===PR.id);const z=t.closest('[data-pz]');
 if(z){e.stopPropagation();const k=z.dataset.pz,S2=[...PR.sel];
  if(k==='done'){$('#prs').hidden=true;PR.sel.clear();pdfArrange(document.querySelector('#pdfr .pdfb'));return}
  if(k==='fav'){$('#prs').dataset.fav=$('#prs').dataset.fav==='1'?'':'1';pdfSorter();return}
  if(k==='all'){document.querySelectorAll('#prs .pst').forEach(x=>PR.sel.add(+x.dataset.pi));pdfSorter();return}
  if(k==='go'){const pg=S2[0];$('#prs').hidden=true;PR.sel.clear();pdfArrange(document.querySelector('#pdfr .pdfb'));setTimeout(()=>{const v=pdfVisible(),i=v.findIndex(w=>+w.dataset.pg===pg);if(i>=0)pdfGo(i+1)},80);return}
  if(k==='star'){const f=new Set(pdfList(n,'pdfFav'));const allF=S2.every(i=>f.has(String(i)));S2.forEach(i=>allF?f.delete(String(i)):f.add(String(i)));pdfSetProp(n,'pdfFav',[...f].join(','))}
  if(k==='rot'){const ro=pdfRotOf(n);S2.forEach(i=>{const v=((ro[i]||0)+90)%360;if(v)ro[i]=v;else delete ro[i]});pdfSetProp(n,'pdfRot',Object.entries(ro).map(([a,c])=>a+':'+c).join(','))}
  if(k==='del'){const d=new Set(pdfList(n,'pdfDel'));const N=document.querySelectorAll('#pdfr .pp').length;S2.forEach(i=>d.add(String(i)));if(d.size>=N){toast('O PDF precisa de pelo menos uma página');return}pdfSetProp(n,'pdfDel',[...d].join(','));PR.sel.clear();toast(S2.length+' página(s) excluída(s) da visualização','Desfazer',()=>{const d2=new Set(pdfList(n,'pdfDel'));S2.forEach(i=>d2.delete(String(i)));pdfSetProp(n,'pdfDel',[...d2].join(','));pdfSorter()})}
  if(k==='res'){const d=new Set(pdfList(n,'pdfDel'));S2.forEach(i=>d.delete(String(i)));pdfSetProp(n,'pdfDel',[...d].join(','));PR.sel.clear()}
  pdfSorter();return}
 const it=t.closest('.pst');if(it&&!t.closest('.psd')){const i=+it.dataset.pi;PR.sel.has(i)?PR.sel.delete(i):PR.sel.add(i);it.classList.toggle('sel');pdfSelUpd()}},true);
(function(){let d=null;document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('#prs .psd');if(!h)return;e.preventDefault();d=h.closest('.pst');d.classList.add('drg');h.setPointerCapture&&h.setPointerCapture(e.pointerId)},true);
 document.addEventListener('pointermove',e=>{if(!d)return;const g=d.parentElement;for(const o of g.children){if(o===d)continue;const r=o.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom){(e.clientX<r.left+r.width/2)?o.before(d):o.after(d);break}}const P=$('#prs'),R=P.getBoundingClientRect();if(e.clientY<R.top+60)P.scrollTop-=10;else if(e.clientY>R.bottom-80)P.scrollTop+=10},true);
 const up=()=>{if(!d)return;d.classList.remove('drg');const n=S.notes.find(x=>x.id===PR.id),ids=[...d.parentElement.children].map(x=>+x.dataset.pi);d=null;if($('#prs').dataset.fav==='1'){const cur0=pdfList(n,'pdfOrd').map(Number);/* com filtro: mantém as demais na ordem */const N=document.querySelectorAll('#pdfr .pp').length,base=(cur0.length?cur0:[...Array(N)].map((_,i)=>i+1));let q=0;const fs=new Set(ids);pdfSetProp(n,'pdfOrd',base.map(i=>fs.has(i)?ids[q++]:i).join(','))}else pdfSetProp(n,'pdfOrd',ids.join(','));pdfSorter()};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true)})();
/* exportar respeitando ordem, páginas excluídas e rotação */
async function pdfExportReader(btn){const n=S.notes.find(x=>x.id===PR.id),bk=document.querySelector('#pdfr .pdfb'),name=bk.dataset.p;let mp={};try{mp=JSON.parse(bk.dataset.j)||{}}catch(e){}const ro=pdfRotOf(n),pages=pdfVisible().map(w=>+w.dataset.pg);
 const lab=btn.querySelector('span');try{btn.disabled=true;const doc=await getDoc(name),P=[];let q=0;
  for(const i of pages){q++;btn.title='Preparando '+q+'/'+pages.length+'…';toast('Preparando página '+q+' de '+pages.length+'…');const pg=await doc.getPage(i),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:2}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);
   const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;const ss=mp[i]||[];
   if(ss.length){const H=600*v0.height/v0.width,svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+c.width+'" height="'+c.height+'" viewBox="0 0 600 '+H+'" font-family="Helvetica,Arial,sans-serif">'+dsvg(ss,[]).replace(/var\(--ink\)/g,'#1c1c1e')+'</svg>';const u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});x.drawImage(im,0,0,c.width,c.height)}finally{URL.revokeObjectURL(u)}}
   let out=c,w=v0.width,h=v0.height;const r=ro[i]||0;if(r){out=document.createElement('canvas');const sw=r%180;out.width=sw?c.height:c.width;out.height=sw?c.width:c.height;const y=out.getContext('2d');y.translate(out.width/2,out.height/2);y.rotate(r*Math.PI/180);y.drawImage(c,-c.width/2,-c.height/2);if(sw){w=v0.height;h=v0.width}}
   const jb=await new Promise(rs=>out.toBlob(rs,'image/jpeg',.9));P.push({w,h,pw:out.width,ph:out.height,j:new Uint8Array(await jb.arrayBuffer())})}
  await saveFile((n.title||'documento')+'-anotado.pdf',pdfFromJpegs(P));toast('PDF exportado')}catch(e){if(!(e&&e.code==='declined'))toast('Não foi possível exportar')}btn.disabled=false}
/* abrir nota de PDF no modo leitor */
const _show16=show;show=function(){const r=_show16.apply(this,arguments);try{const n=cur(),on=isPdfNote(n)&&view.t==='n';document.body.classList.toggle('pdfmode',on);if(on){if(PR.id!==n.id||!$('#pdfr')||!$('#pdfr .pdfb'))pdfReader(n)}else{const R=$('#pdfr');if(R){R.innerHTML='';PR.id=null}}}catch(e){console.error(e)}return r};
const _go16=go;go=function(v){const r=_go16.apply(this,arguments);if(!v||v.t!=='n'){document.body.classList.remove('pdfmode')}return r};
{const c0=CMDS;CMDS=()=>c0().concat([['Importar PDF (leitor)…',()=>pdfImport()]])}

/* ---------- áudios: excluir, mover, arrastar, velocidade, baixar ---------- */
function auRange(L,name){const i=L.findIndex(l=>l.trim()==='```audio '+name||l.startsWith('```audio '+name+' '));if(i<0)return null;let j=i+1;while(j<L.length&&!/^```\s*$/.test(L[j]))j++;return[i,Math.min(j,L.length-1)]}
function chunkAt(L,k,dir){/* bloco de texto vizinho (parágrafo ou bloco cercado) */while(k>=0&&k<L.length&&!L[k].trim())k+=dir;if(k<0||k>=L.length)return null;
 if(dir<0){if(/^```\s*$/.test(L[k])){let s=k-1;while(s>=0&&!/^```/.test(L[s]))s--;return[Math.max(0,s),k]}let s=k;while(s>0&&L[s-1].trim()&&!/^```\s*$/.test(L[s-1]))s--;return[s,k]}
 if(/^```\S/.test(L[k])){let e=k+1;while(e<L.length&&!/^```\s*$/.test(L[e]))e++;return[k,Math.min(e,L.length-1)]}let e=k;while(e<L.length-1&&L[e+1].trim()&&!/^```/.test(L[e+1]))e++;return[k,e]}
function bodySet(n,nb,msg){const old=n.body;n.body=nb;n.updated=now();if(typeof DIRTY!=='undefined')DIRTY.add(n.id);if(n.id===curId){$('#ed').value=nb;try{renderPV()}catch(e){}}persistNew(n);save();if(msg)toast(msg,'Desfazer',()=>{n.body=old;n.updated=now();if(n.id===curId){$('#ed').value=old;renderPV()}persistNew(n);save()})}
function auMove(name,where){const n=cur();if(!n)return;const L=n.body.split('\n'),r=auRange(L,name);if(!r)return;const B=L.slice(r[0],r[1]+1);
 if(where==='up'||where==='down'){const c=chunkAt(L,where==='up'?r[0]-1:r[1]+1,where==='up'?-1:1);if(!c){toast(where==='up'?'Já está no topo':'Já está no fim');return}
  let M;if(where==='up')M=L.slice(0,c[0]).concat(B,[''],L.slice(c[0],r[0]).join('\n').replace(/\n+$/,'').split('\n'),[''],L.slice(r[1]+1));
  else M=L.slice(0,r[0]).concat(L.slice(r[1]+1,c[1]+1).join('\n').replace(/^\n+/,'').split('\n'),[''],B,L.slice(c[1]+1));
  bodySet(n,M.join('\n').replace(/\n{3,}/g,'\n\n'));setTimeout(()=>{const el=document.querySelector('.au[data-a="'+CSS.escape(name)+'"]');el&&el.scrollIntoView({block:'center',behavior:'smooth'})},80);return}
 if(typeof where==='number'){let t=where;if(t>=r[0]&&t<=r[1]+1)return;const rest=L.slice(0,r[0]).concat(L.slice(r[1]+1));if(t>r[1])t-=B.length;/* não cair dentro de outro bloco cercado */let f=0;for(let q=0;q<t&&q<rest.length;q++)if(/^```/.test(rest[q]))f^=1;if(f){while(t<rest.length&&!/^```\s*$/.test(rest[t]))t++;t++}
  const M=rest.slice(0,t).concat([''],B,[''],rest.slice(t));bodySet(n,M.join('\n').replace(/\n{3,}/g,'\n\n'),'Áudio movido')}}
async function auDel(name){const n=cur();if(!n)return;const L=n.body.split('\n'),r=auRange(L,name);if(!r)return;if(!(await askConfirm('Excluir este áudio da nota?')))return;let e=r[1]+1;if(L[e]!==undefined&&!L[e].trim())e++;
 bodySet(n,L.slice(0,r[0]).concat(L.slice(e)).join('\n'),'Áudio excluído da nota')}
function auBar(){document.querySelectorAll('.au[data-a]').forEach(a=>{if(a.querySelector(':scope>.aut'))return;a.insertAdjacentHTML('afterbegin','<div class="aut"><span class="aug" title="Arraste para mover o áudio" data-aum="drag">⠿</span><span class="aul">🎙 Áudio</span><span class="sp"></span><button data-aum="ai" class="au-ai-btn" title="Transcrever e organizar com IA">✨ IA</button><button data-aum="sp" title="Velocidade">1×</button><button data-aum="up" title="Mover para cima" aria-label="Mover para cima">↑</button><button data-aum="down" title="Mover para baixo" aria-label="Mover para baixo">↓</button><button data-aum="dl" title="Baixar áudio" aria-label="Baixar">⬇</button><button data-aum="del" class="dng" title="Excluir da nota" aria-label="Excluir da nota">🗑</button></div>')})}
const _hyd16=hydrate;hydrate=function(){const r=_hyd16.apply(this,arguments);try{auBar()}catch(e){}return r};
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;if(document.querySelector('.au[data-a]:not(:has(>.aut))'))auBar()})}).observe(document.body,{childList:true,subtree:true});}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.aut [data-aum]');if(!b)return;e.preventDefault();e.stopPropagation();const au=b.closest('.au'),name=au.dataset.a,k=b.dataset.aum;
 if(k==='ai'){if(window.VoiceAI&&VoiceAI.openMenu)VoiceAI.openMenu(name,b);else toast('IA de voz indisponível')}
 else if(k==='up'||k==='down')auMove(name,k);else if(k==='del')auDel(name);
 else if(k==='sp'){const v=au.querySelector('audio'),s=[1,1.25,1.5,2,.75],i=(s.indexOf(v.playbackRate)+1)%s.length;v.playbackRate=s[i];b.textContent=s[i]+'×'}
 else if(k==='dl'){getA(name).then(bl=>{if(!bl)return toast('Arquivo não encontrado');const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=(cur()&&cur().title||'audio')+'-'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),800)})}},true);
(function(){let d=null,line=null;const ind=document.createElement('div');ind.id='audrop';document.body.appendChild(ind);ind.hidden=true;
 document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.aut [data-aum="drag"]');if(!g)return;e.preventDefault();e.stopPropagation();d=g.closest('.au').dataset.a;g.setPointerCapture&&g.setPointerCapture(e.pointerId);document.body.classList.add('audrag')},true);
 document.addEventListener('pointermove',e=>{if(!d)return;const v=window.cmView&&cmView();if(!v||!v.dom.offsetParent){line=null;return}const pos=v.posAtCoords({x:e.clientX,y:e.clientY},false);if(pos==null)return;const ln=v.state.doc.lineAt(pos),c=v.coordsAtPos(ln.from);line=ln.number-1;
  if(c){const R=v.contentDOM.getBoundingClientRect();ind.style.left=R.left+'px';ind.style.width=R.width+'px';ind.style.top=(c.top-2)+'px';ind.hidden=false}
  const sc=v.scrollDOM,R2=sc.getBoundingClientRect();if(e.clientY<R2.top+50)sc.scrollTop-=14;else if(e.clientY>R2.bottom-50)sc.scrollTop+=14},true);
 const up=()=>{if(!d)return;const nm=d;d=null;ind.hidden=true;document.body.classList.remove('audrag');if(line!=null)auMove(nm,line);line=null};document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true)})();


/* NEW17: correções e Marginália Notes */
/* ---------- tamanho do texto: sem aninhar [[[x]{size}]{size}] ---------- */
function sizeStrip(t){let o;do{o=t;t=t.replace(/\[([^\[\]\n]*)\]\{size=\d{1,3}\}/g,'$1')}while(t!==o);return t}
function sizeNorm(body){let o,t=String(body);do{o=t;t=t.replace(/\[\[([^\[\]\n]*)\]\{size=\d{1,3}\}\]\{size=(\d{1,3})\}/g,'[$1]{size=$2}').replace(/\[\]\{size=\d{1,3}\}/g,'').replace(/^(\[+)(#{1,6}\s+)/gm,'$2$1')}while(t!==o);return t}
window.szWrap=function(v,z){const st=v.state,doc=st.doc,r=st.selection.main;let from=r.from,to=r.to;
 if(from===to){const w=st.wordAt(from);if(!w){toast('Selecione o texto para mudar o tamanho');return true}from=w.from;to=w.to}
 const line=doc.lineAt(from),hm=line.text.match(/^(#{1,6}\s+|>\s+|\s*[-*+]\s(?:\[[ xX]\]\s)?|\s*\d+[.)]\s)/);if(hm&&from<line.from+hm[0].length)from=Math.min(to,line.from+hm[0].length);if(to>line.to)to=Math.max(from,line.to);
 let a=from,b=to;for(let k=0;k<20;k++){const pre=a>line.from?doc.sliceString(a-1,a):'',m=doc.sliceString(b,Math.min(b+12,line.to)).match(/^\]\{size=\d{1,3}\}/);if(pre==='['&&m){a--;b+=m[0].length}else break}
 const inner=sizeStrip(doc.sliceString(a,b));if(!inner){return true}const ins=z==='normal'?inner:'['+inner+']{size='+z+'}',off=z==='normal'?0:1;
 v.dispatch({changes:{from:a,to:b,insert:ins},selection:{anchor:a+off,head:a+off+inner.length},userEvent:'input'});v.focus();return true};
const _show17=show;show=function(){const n=cur();if(n&&!isLk(n)&&/\{size=\d/.test(n.body)){const nb=sizeNorm(n.body);if(nb!==n.body){n.body=nb;persistNew(n);save()}}return _show17.apply(this,arguments)};
const _inl17=inl;inl=function(s){return _inl17.call(this,/\{size=\d/.test(s)?sizeNorm(s):s)};
/* ---------- tabelas: editar a célula no lugar (Texto rico e Leitura) ---------- */
const splitRow17=t=>t.trim().replace(/^\|/,'').replace(/(?<!\\)\|$/,'').split(/(?<!\\)\|/);
function x17tblLoc(td){const n=cur();if(!n)return null;const L=n.body.split('\n'),blk=td.closest('.cm-blk'),v=window.cmView&&cmView();let l0=-1;
 if(blk&&v){try{l0=v.state.doc.lineAt(v.posAtDOM(blk)).number-1}catch(e){}}
 if(l0<0){const src=(td.closest('[data-src]')||{}).dataset?.src;if(src){const first=src.split('\n').find(x=>/^\s*\|/.test(x));l0=L.findIndex((x,i)=>x===first&&/^\s*\|/.test(L[i+1]||''))}}
 if(l0<0)return null;while(l0<L.length&&!/^\s*\|/.test(L[l0]))l0++;let l1=l0;while(l1+1<L.length&&/^\s*\|/.test(L[l1+1]))l1++;return{n,L,l0,l1}}
function x17cellPos(td){const tr=td.parentElement,tb=td.closest('table');const rows=[...tb.querySelectorAll('tr')].filter(r=>!r.closest('table table'));const dri=rows.indexOf(tr),di=[...tr.children].filter(c=>/^T[DH]$/.test(c.tagName)&&!c.classList.contains('trx')).indexOf(td),dr=td.dataset.r,dc=td.dataset.c;return{ri:dr!==undefined?+dr:dri,ci:dc!==undefined?+dc:di,dri,di}}
let x17CEL=null;
function x17cellEdit(td,selAll){if(x17CEL&&x17CEL.td===td)return;x17cellDone();const loc=x17tblLoc(td);if(!loc)return;const{ri,ci,dri,di}=x17cellPos(td),li=ri===0?loc.l0:loc.l0+1+ri;if(li>loc.l1||ci<0)return;
 const cells=splitRow17(loc.L[li]);if(ci>=cells.length)return;const raw=cells[ci].trim().replace(/\\\|/g,'|');
 const blk=td.closest('.cm-blk');if(blk){blk.contentEditable='false';blk._own=Date.now()}
 x17CEL={td,li,ci,ri,dri,di,raw,l0:loc.l0,id:loc.n.id,html:td.innerHTML};td.textContent=tbCellRawToEdit(raw);td.contentEditable='true';td.classList.add('cel');td.focus();const s=getSelection(),rg=document.createRange();rg.selectNodeContents(td);if(!selAll)rg.collapse(false);s.removeAllRanges();s.addRange(rg)}
function x17cellDone(cancel,move){if(!x17CEL)return;const c=x17CEL;x17CEL=null;const td=c.td;td.contentEditable='false';td.classList.remove('cel');const n=S.notes.find(x=>x.id===c.id);
 const val=tbCellEditToRaw(td.innerText);if(cancel||!n||val===c.raw){td.innerHTML=c.html;if(move)x17cellMove(td,move);return}
 const L=n.body.split('\n'),cells=splitRow17(L[c.li]);cells[c.ci]=' '+val.replace(/(?<!\\)\|/g,'\\|')+' ';L[c.li]='|'+cells.join('|')+'|';
 const tbl=td.closest('table'),hasFx=val.startsWith('=')||c.raw.startsWith('=')||(tbl&&tbl.dataset.fx==='1');
 td.innerHTML=tbCellHtml(val,null);const blk=td.closest('.cm-blk');if(blk)blk._own=hasFx?0:Date.now();n.body=L.join('\n');n.updated=now();if(typeof DIRTY!=='undefined')DIRTY.add(n.id);
 if(n.id===curId){$('#ed').value=n.body;if(document.body.dataset.m==='read')renderPV()}persistNew(n);save();if(move)setTimeout(()=>x17cellMove(null,move,c),40)}
function x17cellMove(td,move,c){/* depois de salvar, a tabela pode ter sido redesenhada: acha a mesma tabela pela linha */
 let tb=td&&td.isConnected?td.closest('table'):null;if(!tb&&c){const v=window.cmView&&cmView();if(v&&document.body.dataset.m!=='read'){try{const pos=v.state.doc.line(c.l0+1).from,dom=v.domAtPos(pos).node;const el=(dom.nodeType===1?dom:dom.parentElement);tb=(el.closest('.cm-blk')||el).querySelector('table')||[...document.querySelectorAll('#cmw .cm-blk-tb table')].find(t=>{try{return v.state.doc.lineAt(v.posAtDOM(t.closest('.cm-blk'))).number-1===c.l0}catch(e){return false}})}catch(e){}}if(!tb)tb=document.querySelectorAll('#pv table')[0]}
 if(!tb)return;const rows=[...tb.querySelectorAll('tr')].filter(r=>!r.closest('table table')),ri=c?c.dri:x17cellPos(td).dri,ci=c?c.di:x17cellPos(td).di;const cellsOf=r=>[...r.children].filter(x=>/^T[DH]$/.test(x.tagName)&&!x.classList.contains('trx'));
 let R=ri,Ci=ci;if(move==='tab'){Ci++;if(Ci>=cellsOf(rows[R]).length){Ci=0;R++}}else if(move==='stab'){Ci--;if(Ci<0){R--;Ci=R>=0?cellsOf(rows[R]).length-1:0}}else if(move==='down')R++;
 while(rows[R]&&rows[R].offsetHeight===0&&R>=0&&R<rows.length-1&&move!=='stab')R++;if(R<0||R>=rows.length)return;const t2=cellsOf(rows[R])[Ci];if(t2)x17cellEdit(t2,true)}
document.addEventListener('click',e=>{if(document.body.dataset.m==='read')return;const td=e.target.closest&&e.target.closest('#cmw .cm-blk-tb td,#cmw .cm-blk-tb th,#pv .tb td,#pv .tb th');if(!td||td.classList.contains('trx')||e.target.closest('button,a,input'))return;e.preventDefault();e.stopPropagation();x17cellEdit(td)},true);
document.addEventListener('mousedown',e=>{if(x17CEL&&!(e.target.closest&&e.target.closest('.cel,#cmw .cm-blk-tb td,#cmw .cm-blk-tb th,#pv .tb td,#pv .tb th,#tgg,#tgm,#tgbar,#tsh,#trm,#ft,.tm')))x17cellDone()},true);
['keydown','keypress','beforeinput','input','paste','cut'].forEach(t=>document.addEventListener(t,e=>{if(!x17CEL||!e.target.closest||!e.target.closest('.cel'))return;e.stopPropagation();
 if(t==='keydown'){if(e.key==='Enter'&&e.shiftKey){e.preventDefault();document.execCommand('insertText',false,'\n')}else if(e.key==='Enter'){e.preventDefault();x17cellDone(false,'down')}else if(e.key==='Tab'){e.preventDefault();x17cellDone(false,e.shiftKey?'stab':'tab')}else if(e.key==='Escape'){e.preventDefault();x17cellDone(true)}
  else if((e.ctrlKey||e.metaKey)&&!e.altKey){const k=e.key.toLowerCase(),td=e.target.closest('.cel');
   /* atalhos dentro da célula: nunca deixar chegar ao editor da nota (Ctrl+A selecionava a nota toda) */
   if(k==='a'){e.preventDefault();const r=document.createRange();r.selectNodeContents(td);const sl=getSelection();sl.removeAllRanges();sl.addRange(r)}
   else if(k==='z'||k==='y'){e.preventDefault();if(x17CEL){td.textContent=tbCellRawToEdit(x17CEL.raw);const r=document.createRange();r.selectNodeContents(td);r.collapse(false);const sl=getSelection();sl.removeAllRanges();sl.addRange(r)}}
   else if(k==='b'||k==='i'){e.preventDefault();const m=k==='b'?'**':'*',sl=getSelection(),t0=sl.toString();document.execCommand('insertText',false,m+(t0||'')+m)}
   else if(!['c','x','v'].includes(k))e.preventDefault()}}
 if(t==='paste'){e.preventDefault();const grid=tbParsePaste(e.clipboardData);
  if(grid&&window.__tg&&x17CEL){const td=x17CEL.td,tbl=td.closest('table'),nh=tbl&&tbl.classList.contains('tbl-nh')?1:0,r0=Math.max(0,x17CEL.ri-nh),c0=x17CEL.ci;
   x17cellDone(true);window.__tg.show(tbl);
   window.__tg.apply(m=>{const needR=r0+grid.length,needC=c0+grid[0].length;
    while(m.rows[0].length<needC)tbColIns(m,m.rows[0].length);
    while(m.rows.length<needR)tbRowIns(m,m.rows.length);
    grid.forEach((gr,dr)=>gr.forEach((v,dc)=>{m.rows[r0+dr][c0+dc]=v}));},false);
   toast(grid.length+'×'+grid[0].length+' células coladas');return}
  document.execCommand('insertText',false,(e.clipboardData.getData('text/plain')||'').replace(/\r\n?/g,'\n'))}},true));
/* Backspace/Delete não juntam texto com um bloco renderizado (tabela, desenho, Kanban…) */
document.addEventListener('keydown',e=>{if((e.key!=='Backspace'&&e.key!=='Delete')||e.ctrlKey||e.metaKey||e.altKey)return;const v=window.cmView&&cmView();if(!v||!e.target.closest||!e.target.closest('#cmw .cm-content')||e.target.closest('.cm-blk'))return;
 const r=v.state.selection.main;if(!r.empty||!window.HIDR)return;const doc=v.state.doc,ln=doc.lineAt(r.head);
 if(e.key==='Backspace'&&r.head===ln.from&&ln.number>1){const hb=HIDR.find(([a,b])=>b===ln.from-1);if(hb){e.preventDefault();e.stopPropagation();if(!ln.text.trim()&&ln.number<doc.lines)v.dispatch({changes:{from:ln.from,to:ln.to+1},selection:{anchor:ln.from}});else toast('Para editar o bloco acima, use o botão </> dele')}}
 else if(e.key==='Delete'&&r.head===ln.to&&ln.number<doc.lines){const hb=HIDR.find(([a])=>a===ln.to+1);if(hb){e.preventDefault();e.stopPropagation();if(!ln.text.trim()&&ln.number>1)v.dispatch({changes:{from:ln.from-1,to:ln.to},selection:{anchor:ln.from-1}})}}},true);
/* depois de inserir tabela: cursor na linha de baixo */
document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('#tgok,#tgp .tgc')))return;const v=window.cmView&&cmView();if(!v||document.body.dataset.m==='read')return;const p0=v.state.selection.main.head;
 const fix=()=>{try{const doc=v.state.doc,ln0=doc.lineAt(Math.min(p0,doc.length)).number;for(let k=ln0;k<=Math.min(doc.lines,ln0+120);k++){const l=doc.line(k),nx=k<doc.lines?doc.line(k+1).text:null;
   if(/^<!--\s*tbl\b/.test(l.text)||(/^\s*\|/.test(l.text)&&!(nx!=null&&/^\s*\||^<!--\s*tbl/.test(nx)))){if(nx==null||nx.trim())v.dispatch({changes:{from:l.to,insert:'\n'},selection:{anchor:l.to+1}});else v.dispatch({selection:{anchor:doc.line(k+1).from}});break}}}catch(x){console.error(x)}v.focus()};
 setTimeout(fix,80);setTimeout(()=>{if(!v.hasFocus)v.focus()},300)},true);

/* ---------- identidade Marginália Notes ---------- */
const MRG_SVG='<svg class="lume-logo mrg-logo mrg2" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="27" fill="#0B0A10"/><path d="M48 28H34v64h14" stroke="#8B5CF6" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 46h28M60 60h18M60 74h24" stroke="#EDE7FF" stroke-width="7" stroke-linecap="round"/></svg>';
(function(){const br=document.querySelector('#sb .brand');if(br){br.innerHTML=MRG_SVG+'<span class="mrg-word mrg2w">marginália</span>';br.title='Marginália Notes'}document.title='Marginália Notes';
 const fl=document.querySelector('link[rel="icon"]');if(fl)fl.href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="27" fill="#0B0A10"/><path d="M48 28H34v64h14" stroke="#8B5CF6" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 46h28M60 60h18M60 74h24" stroke="#EDE7FF" stroke-width="7" stroke-linecap="round"/></svg>');
 document.querySelectorAll('.seg[data-k="theme"] [data-v="lume"] .tl').forEach(x=>x.textContent='Marginália Noite');document.querySelectorAll('.seg[data-k="theme"] [data-v="lumec"] .tl').forEach(x=>x.textContent='Marginália Papel')})();
const _stPage17=stPage;stPage=function(p){return _stPage17(p).replace('<h2>Lume</h2>','<h2>Marginália Notes</h2>').replace('Onde o Marginália guarda','Onde o Marginália guarda').replace('.zip do Marginália','.zip do Marginália')};
/* ---------- rodapé da barra lateral: sincronizar + configurações ---------- */
(function(){const sb=$('#sb'),ws=$('#wdst');if(!sb||!ws)return;const ft=document.createElement('div');ft.id='sbft';ws.before(ft);ft.appendChild(ws);
 ft.insertAdjacentHTML('beforeend','<button class="ib" id="stbtn2" title="Configurações (Ctrl+,)" aria-label="Configurações"><svg viewBox="0 0 24 24">'+STP.find(p=>p[0]==='avan')[2]+'</svg></button>');const top=$('#stbtn');if(top)top.classList.add('shmv');
 SECN.sbft='Rodapé (sincronizar e configurações)';if(Array.isArray(ST.secOrder)&&ST.secOrder.includes('wdst'))ST.secOrder=ST.secOrder.map(x=>x==='wdst'?'sbft':x);
 /* "Recentes" some por padrão (as notas já aparecem dentro das pastas) */
 try{if(!localStorage.getItem('ln:mig:rn')){if(!ST.secHide.includes('s-rn'))ST.secHide.push('s-rn');stSave();localStorage.setItem('ln:mig:rn','1')}}catch(e){}})();
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#stbtn2')){e.stopPropagation();stOpen()}});
/* ---------- cor de pasta personalizada (hex, rgb, hsl) ---------- */
if(!Array.isArray(ST.fcCustom))ST.fcCustom=[];
const _openFx17=openFx;openFx=function(btn,f){_openFx17.apply(this,arguments);{const m0=$('#xm'),inp=m0.querySelector('#xmn');if(inp&&!m0.querySelector('.fxa')){const w=document.createElement('div');w.className='fxa';['#xms','#xmr','#xmd'].forEach(q=>{const b0=m0.querySelector(q);if(b0)w.appendChild(b0)});inp.after(w)}}const m=$('#xm'),sw=m.querySelector('.swr');if(!sw)return;const cur0=FCLR[f]||'';
 ST.fcCustom.forEach(c=>{if(!FCP.includes(c))sw.querySelector('.fsn').insertAdjacentHTML('beforebegin','<button class="fsw" data-fcl="'+esc(c)+'" style="background:'+esc(c)+'" title="'+esc(c)+'" aria-label="'+esc(c)+'"></button>')});
 sw.insertAdjacentHTML('afterend','<div class="fhue"><span class="fhp" id="fhp" style="background:'+(cur0||'#8b5cf6')+'"></span><input type="range" id="fch" min="0" max="359" value="265" aria-label="Tom da cor"></div><div class="fcx"><input id="fct" placeholder="#6d4aff, rgb(109,74,255) ou hsl(255 100% 65%)" value="'+esc(cur0)+'" aria-label="Código da cor"><button id="fcok">Aplicar</button></div>');
 m.style.top=Math.max(6,Math.min(innerHeight-m.offsetHeight-6,parseFloat(m.style.top)||0))+'px'};
document.addEventListener('input',e=>{if(e.target.id==='fch'){const c='hsl('+e.target.value+' 70% 58%)';$('#fct').value=c;const p=$('#fhp');if(p)p.style.background=c}});
document.addEventListener('click',e=>{if(e.target.id!=='fcok')return;e.stopPropagation();const v=$('#fct').value.trim(),f=$('#xm').dataset.f;if(!v)return;
 if(!(window.CSS&&CSS.supports('color',v))){toast('Cor inválida. Exemplos: #ff8800, rgb(255,136,0), hsl(30 100% 50%)');return}
 FCLR[f]=v;fsv();if(!FCP.includes(v)&&!ST.fcCustom.includes(v)){ST.fcCustom.unshift(v);ST.fcCustom=ST.fcCustom.slice(0,12);stSave()}$('#xm').hidden=true;renderSB();toast('Cor aplicada à pasta')},true);
document.addEventListener('keydown',e=>{if(e.target.id==='fct'&&e.key==='Enter'){e.preventDefault();$('#fcok').click()}});


