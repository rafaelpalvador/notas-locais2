/* NEW26: juntar edições feitas em dois aparelhos + sincronização pelo Wi-Fi (computador como ponto de encontro) */
/* junção de 3 vias por linhas (base comum, este aparelho, outro aparelho) */
function lcsMap(a,b){/* devolve m: índice em a -> índice em b (ou -1), monotônico */
 const n=a.length,m=b.length,map=new Int32Array(n).fill(-1);let s=0;while(s<n&&s<m&&a[s]===b[s]){map[s]=s;s++}
 let ea=n,eb=m;while(ea>s&&eb>s&&a[ea-1]===b[eb-1]){ea--;eb--;map[ea]=eb}
 const N=ea-s,M=eb-s;if(!N||!M)return map;if(N*M>25e6)return null;
 const W=M+1,dp=new Int32Array((N+1)*W);
 for(let i=N-1;i>=0;i--)for(let j=M-1;j>=0;j--)dp[i*W+j]=a[s+i]===b[s+j]?dp[(i+1)*W+j+1]+1:Math.max(dp[(i+1)*W+j],dp[i*W+j+1]);
 let i=0,j=0;while(i<N&&j<M){if(a[s+i]===b[s+j]){map[s+i]=s+j;i++;j++}else if(dp[(i+1)*W+j]>=dp[i*W+j+1])i++;else j++}
 return map}
function merge3(base,mine,theirs,lab){
 if(mine===theirs)return{text:mine,conflicts:0};if(base===mine)return{text:theirs,conflicts:0};if(base===theirs)return{text:mine,conflicts:0};
 const O=base.split('\n'),A=mine.split('\n'),B=theirs.split('\n'),ma=lcsMap(O,A),mb=lcsMap(O,B);if(!ma||!mb)return null;
 const out=[];let conflicts=0,io=0,ia=0,ib=0;const eq=(x,y)=>x.length===y.length&&x.every((v,k)=>v===y[k]);
 const chunk=(o1,a1,b1)=>{const o=O.slice(io,o1),a=A.slice(ia,a1),b=B.slice(ib,b1);
  if(eq(a,o))out.push(...b);else if(eq(b,o))out.push(...a);else if(eq(a,b))out.push(...a);else if(!o.length)out.push(...a,...b);
  else{conflicts++;out.push((lab&&lab.a)||'⟪ conflito · este aparelho ⟫',...a,(lab&&lab.b)||'⟪ outro aparelho ⟫',...b,(lab&&lab.e)||'⟪ fim do conflito ⟫')}};
 for(let k=0;k<O.length;k++){if(ma[k]<0||mb[k]<0)continue;if(ma[k]<ia||mb[k]<ib)continue;chunk(k,ma[k],mb[k]);out.push(O[k]);io=k+1;ia=ma[k]+1;ib=mb[k]+1}
 chunk(O.length,A.length,B.length);return{text:out.join('\n'),conflicts}}


window.merge3=merge3;
/* base = como a nota estava na última sincronização (WDB guarda título␁pasta␁texto␁propriedades) */
window.wdMergeNote=(baseStr,l,o)=>{if(typeof baseStr!=='string')return null;const p=baseStr.split('\u0001');if(p.length<4)return null;
 const bT=p[0],bF=p[1],bB=p[2],bP={};(p.slice(3).join('\u0001')||'').split('\u0002').filter(Boolean).forEach(kv=>{const i=kv.indexOf('=');if(i>0)bP[kv.slice(0,i)]=kv.slice(i+1)});
 const norm=x=>String(x||'').replace(/^\n+/,'').replace(/\s+$/,'');const dv=/Android/i.test(navigator.userAgent)?'celular':AT?'computador':'navegador';const r=merge3(bB,norm(l.body),norm(o.body),{a:'⟪ conflito · versão do '+dv+' ⟫',b:'⟪ versão do outro aparelho ⟫',e:'⟪ fim do conflito ⟫'});if(!r)return null;
 const pick=(b,x,y)=>x===b?y:x;const lp=l.props||{},op=o.props||{},keys=new Set([...Object.keys(bP),...Object.keys(lp),...Object.keys(op)]),props={};
 keys.forEach(k=>{const b=bP[k],x=lp[k]!==undefined?String(lp[k]):undefined,y=op[k]!==undefined?String(op[k]):undefined;const v=x===b?y:x;if(v!==undefined)props[k]=v});
 return{o:{title:pick(bT,l.title,o.title),folder:pick(bF,l.folder||'',o.folder||''),body:r.text+'\n',props,updated:now()},conflicts:r.conflicts}};

window.SYNCT={cur:'cloud'};
/* troca temporária do alvo de sincronização (nuvem WebDAV, Wi-Fi, Google Drive) — uma por vez */
window.SYNCQ=Promise.resolve();
window.syncWithTarget=(id,T,cfg,persist)=>{const run=async()=>{for(let i=0;i<240&&WD.busy;i++)await new Promise(r=>setTimeout(r,250));
  const keep={cfg:WD.cfg,B:WDB,AS:WDAS,last:WD.last,key:WD.key,keyFor:WD.keyFor,err:WD.err};
  WD.cfg=cfg;WDB=T.B;WDAS=T.AS;WD.last=T.last;WD.key=T.key;WD.keyFor=T.keyFor;WD.err='';SYNCT.cur=id;window.__swapIn=true;
  try{try{await wdEnsure()}catch(e){if(/401|403|senha|token|Google/i.test(e.message||''))throw e}window.__wdLastRes=null;await wdSync(false);T.err=WD.err||''}catch(e){T.err=e.message||String(e)}
  finally{window.__swapIn=false;T.B=WDB;T.AS=WDAS;T.key=WD.key;T.keyFor=WD.keyFor;if(!T.err)T.last=WD.last;
   WD.cfg=keep.cfg;WDB=keep.B;WDAS=keep.AS;WD.last=keep.last;WD.key=keep.key;WD.keyFor=keep.keyFor;WD.err=keep.err;SYNCT.cur='cloud';try{persist()}catch(e){}wdStatus()}};
 const p=SYNCQ.then(run,run);SYNCQ=p.catch(()=>{});return p};
/* enquanto outro alvo está ativo, a sincronização automática da nuvem espera a vez */
{const _ws=wdSync;wdSync=function(m){if(SYNCT.cur!=='cloud'&&!window.__swapIn)return Promise.resolve();return _ws.apply(this,arguments)}}

(function(){
 const isAnd=/Android/i.test(navigator.userAgent),PORT=47730,USER='marginalia';
 const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem('ln:lan:'+k);if(v===null)localStorage.removeItem('ln:lan:'+k);else localStorage.setItem('ln:lan:'+k,typeof v==='string'?v:JSON.stringify(v))}catch(e){}};
 const J=(k,d)=>{try{return JSON.parse(LS(k)||'')}catch(e){return d}};
 const LAN={mode:LS('mode')||'',addr:LS('addr')||'',code:LS('code')||'',B:J('base',{}),AS:new Set(J('as',[])),last:+(LS('last')||0),err:'',busy:false,key:null,keyFor:'',info:null};
 window.LAN=LAN;
 const save=()=>{LS('mode',LAN.mode||null);LS('addr',LAN.addr||null);LS('code',LAN.code||null);LS('base',LAN.B);LS('as',[...LAN.AS]);LS('last',String(LAN.last))};
 const B32='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 /* código único de conexão: IPv4 (4 bytes) + porta (2) + código (5) + 1 dígito de verificação -> 19 letras/números */
 const connEnc=(addr,code)=>{const m=String(addr).match(/^(\d+)\.(\d+)\.(\d+)\.(\d+):(\d+)$/);const cs=String(code).replace('-','');if(!m||cs.length!==8)return'';const by=[+m[1],+m[2],+m[3],+m[4],(+m[5])>>8,(+m[5])&255];let bits=0n;for(const b of by)bits=(bits<<8n)|BigInt(b);for(const ch of cs){const v=B32.indexOf(ch);if(v<0)return'';bits=(bits<<5n)|BigInt(v)}
  bits<<=2n;let out=[];for(let i=0;i<18;i++)out.push(Number((bits>>BigInt(85-i*5))&31n));out.push(out.reduce((a,b)=>a+b,0)%32);return out.map(v=>B32[v]).join('').replace(/(.{5})(?=.)/g,'$1-')};
 const connDec=t=>{const x=String(t).toUpperCase().replace(/[^A-Z2-9]/g,'');if(x.length!==19)return null;const v=[...x].map(c=>B32.indexOf(c));if(v.some(n=>n<0))return null;if(v.slice(0,18).reduce((a,b)=>a+b,0)%32!==v[18])return null;let bits=0n;for(let i=0;i<18;i++)bits=(bits<<5n)|BigInt(v[i]);bits>>=2n;
  const code=[];for(let i=7;i>=0;i--)code.push(B32[Number((bits>>BigInt(i*5))&31n)]);let rest=bits>>40n;const port=Number(rest&65535n);rest>>=16n;const ip=[];for(let i=0;i<4;i++){ip.unshift(Number(rest&255n));rest>>=8n}
  return{addr:ip.join('.')+':'+port,code:code.slice(0,4).join('')+'-'+code.slice(4).join('')}};
 window.__conn={enc:connEnc,dec:connDec};
 const newCode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));let c='';r.forEach((x,i)=>{c+=A[x%A.length];if(i===3)c+='-'});return c};
 const cleanAddr=x=>{x=String(x||'').trim().replace(/^https?:\/\//i,'').replace(/[\/\s]+.*$/,'').replace(/[，,。;]/g,'.');const m=x.match(/(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{1,5}))?/);return m?m[1]+(m[2]?':'+m[2]:''):x.replace(/[^A-Za-z0-9.\-:]/g,'')};
 const url=()=>LAN.mode==='host'?'http://127.0.0.1:'+PORT+'/':(()=>{let a=cleanAddr(LAN.addr);if(a&&!/:\d+$/.test(a))a+=':'+PORT;return a?'http://'+a+'/':''})();
 const cfg=()=>({url:url(),user:USER,pass:LAN.code,dir:'Marginalia-'+String(LAN.code).replace(/[^A-Z0-9]/gi,''),e2ee:LAN.code,auto:true});
 let q=Promise.resolve();
 async function lanSync(manual){if(!LAN.mode||!LAN.code||!(AT||window.__lanTest))return;if(LAN.busy)return;LAN.busy=true;lanStatus();
  if(LAN.mode==='host'&&AT&&!isAnd){try{const i=await AT.invoke('lan_info');if(!i||!i.running)await hostStart()}catch(e){}}
  q=syncWithTarget('lan',LAN,cfg(),save).then(async()=>{if(LAN.mode==='client'&&AT&&ERRC.test(LAN.err||'')){const f=await discover(LAN.code);if(f){LAN.addr=f;LAN.err='';save();await syncWithTarget('lan',LAN,cfg(),save)}}}).finally(()=>{LAN.busy=false;lanStatus();if(manual){const r=window.__wdLastRes;if(LAN.err)toast(friendly(LAN.err));else toast(r&&(r.up||r.dn||r.dl)?'Wi-Fi: '+r.up+' enviadas, '+r.dn+' recebidas'+(r.jn?', '+r.jn+' juntadas':'')+(r.cfx?', '+r.cfx+' para conferir (⟪ conflito ⟫)':''):'Wi-Fi: tudo em dia')}});return q}
 window.lanSync=lanSync;
 const friendly=e=>/Usuário ou senha|criptografia incorreta/i.test(e)?'Código de pareamento errado — confira o código mostrado no computador':/Sem conex|error sending|connect|timed out|tcp|dns|refused|unreachable/i.test(e)?(LAN.mode==='host'?'O servidor deste computador não respondeu':'O computador não está ao alcance (fora da mesma rede, desligado ou com o app fechado)')+' — detalhe: '+String(e).slice(0,160):e;
 function lanStatus(){const el=$('#lanst');if(!el)return;el.textContent=LAN.busy?'Sincronizando pelo Wi-Fi…':LAN.err?friendly(LAN.err):LAN.last?'Última vez: '+new Date(LAN.last).toLocaleString(loc()):'Ainda não sincronizou';el.className='mu'+(LAN.err?' lanerr':'')}
 const ERRC=/Sem conex|error sending|connect|timed out|tcp|dns|refused|unreachable|não respondeu/i;
 async function discover(code){try{const r=await AT.invoke('lan_discover',{code});return(r&&r[0])||''}catch(e){return''}}
 const normCode=t=>{const x=String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return x.length===8?x.slice(0,4)+'-'+x.slice(4):''};
 async function hostStart(){if(!LAN.code)LAN.code=newCode();try{LAN.info=await AT.invoke('lan_start',{port:PORT,user:USER,pass:LAN.code});LAN.mode='host';save();return true}catch(e){toast('Não deu para ligar: '+e);return false}}
 async function hostStop(){try{await AT.invoke('lan_stop')}catch(e){}}
 // ao abrir o app: religa o servidor e sincroniza; depois a cada 45 s e ao voltar para o app
 setTimeout(async()=>{if(LAN.mode==='host'&&AT&&!isAnd)await hostStart();if(LAN.mode)lanSync(false)},2500);
 setInterval(()=>{if(LAN.mode&&document.visibilityState==='visible')lanSync(false)},45000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&LAN.mode)setTimeout(()=>lanSync(false),800)});
 // sincroniza logo depois de editar (agrupa várias edições)
 let ed=null;document.addEventListener('input',()=>{if(!LAN.mode)return;clearTimeout(ed);ed=setTimeout(()=>lanSync(false),8000)},true);

 const card=()=>{if(!(AT||window.__lanTest))return'<h3>Sincronizar pelo Wi-Fi</h3><p class="mu">Disponível no app de computador e no Android.</p>';
  const ips=(LAN.info&&LAN.info.ips)||[],ts=ips.filter(x=>x.startsWith('100.')),lan=ips.filter(x=>!x.startsWith('100.'));
  let h='<h3>Sincronizar pelo Wi-Fi (sem nuvem)</h3><p class="mu">O computador vira o ponto de encontro: celular e outros computadores sincronizam direto com ele quando estão na mesma rede. Tudo vai criptografado com o código de pareamento.</p>';
  if(LAN.mode==='host'){h+='<div class="lanbox"><div><b>Este computador está recebendo conexões</b></div><div class="lanrow"><span>Endereço</span><code>'+(lan[0]?esc(lan[0])+':'+PORT:'(sem rede)')+'</code></div>'+(ts.length?'<div class="lanrow"><span>Fora de casa (Tailscale)</span><code>'+esc(ts[0])+':'+PORT+'</code></div>':'')+'<div class="lanrow"><span>Código</span><code class="lancode">'+esc(LAN.code)+'</code></div>'+(connEnc((lan[0]||'')+':'+PORT,LAN.code)?'<div class="lanrow"><span><b>Código de conexão</b></span><code class="lancode">'+connEnc(lan[0]+':'+PORT,LAN.code)+'</code></div><p class="mu">No outro aparelho basta colar este código único.</p>':'')+'<p class="mu" id="lanst"></p></div>'+
   '<div class="lanbtns"><button class="stb" data-lan="now">Sincronizar agora</button><button class="stb pri" data-lan="copycode">Copiar código de conexão</button><button class="stb" data-lan="copy">Copiar endereço e código</button><button class="stb" data-lan="newcode">Trocar código</button><button class="stb" data-lan="off">Desligar</button></div>'+
   '<p class="mu">No celular: Configurações → Sincronização → <b>Conectar a um computador</b>, e cole o <b>código de conexão</b> acima (ou digite o endereço e o código). Se o Windows perguntar sobre o firewall, permita em <b>redes privadas</b>.</p>'}
  else if(LAN.mode==='client'){h+='<div class="lanbox"><div><b>Conectado ao computador</b> <code>'+esc(LAN.addr)+'</code></div><div class="lanrow"><span>Seu código de sincronização</span><code class="lancode">'+esc(LAN.code)+'</code></div><p class="mu">O mesmo código vale em qualquer aparelho: se o endereço do computador mudar, o app o encontra sozinho na rede pelo código.</p><p class="mu" id="lanst"></p></div><div class="lanbtns"><button class="stb" data-lan="now">Sincronizar agora</button><button class="stb" data-lan="copyonly">Copiar código</button><button class="stb" data-lan="off">Desconectar</button></div>'}
  else{h+=(isAnd?'':'<label>Já tenho um código de sincronização (opcional)<input id="lanown" placeholder="ABCD-EFGH — deixe vazio para criar um novo" autocapitalize="characters" autocomplete="off"></label>')+'<div class="lanbtns">'+(isAnd?'':'<button class="stb pri" data-lan="host">Usar este computador como ponto de encontro</button>')+'<button class="stb" data-lan="join">Conectar a um computador…</button></div>'+
   '<div id="lanjoin" hidden class="lanbox"><label>Código de conexão<input id="lanconn" placeholder="XXXXX-XXXXX-XXXXX-XXXX" autocapitalize="characters" autocomplete="off"></label><p class="mu">Ou preencha manualmente:</p><label>Endereço do computador (opcional — o app procura sozinho)<input id="lanaddr" placeholder="192.168.1.20:47730" inputmode="url" autocapitalize="off"></label><label>Código de sincronização<input id="lancode" placeholder="ABCD-EFGH" autocapitalize="characters"></label><div class="lanbtns"><button class="stb pri" data-lan="connect">Conectar</button></div></div>'}
  h+='<p class="mu" style="margin-top:8px">📶 <b>Pelos dados móveis (fora de casa):</b> o celular só alcança o computador se os dois estiverem no <b>Tailscale</b> (grátis) — aí use o endereço que começa com 100. Ou use a sincronização WebDAV acima, que funciona em qualquer rede.</p>';h+='<details open><summary class="mu">Registro da sincronização Wi-Fi</summary><pre id="lanlog" style="white-space:pre-wrap;font-size:11px;overflow:auto;max-height:180px">'+esc(LOG.join('\n'))+'</pre></details>';return h};
 /* registro de diagnóstico do Wi-Fi (aparece no cartão) */
 const LOG=[];const lg=t=>{LOG.push(new Date().toLocaleTimeString()+' '+t);while(LOG.length>14)LOG.shift();const e=document.getElementById('lanlog');if(e)e.textContent=LOG.join('\n')};window.__lanlg=lg;
 {const _wr=wdReq;wdReq=async function(m,pth,b,h){if(!(window.SYNCT&&SYNCT.cur==='lan'))return _wr.apply(this,arguments);const t0=Date.now();lg('→ '+m+' '+String(pth).slice(0,40));try{const r=await _wr.apply(this,arguments);lg('← '+r.status+' ('+(Date.now()-t0)+' ms)');return r}catch(e){lg('✗ '+String(e.message||e).slice(0,160));throw e}}}
 {const _ws=wdSync;wdSync=function(m){if(window.SYNCT&&SYNCT.cur==='lan'&&window.__swapIn){lg('início da sincronização · '+(LAN.mode||'?')+' · '+url());if(WD.busy)lg('aviso: sincronização anterior ainda ocupada')}return _ws.apply(this,arguments)}}
 window.lanCard=card;
 const _stPage26=stPage;stPage=function(p){const h=_stPage26(p);if(p!=='sync')return h;setTimeout(lanStatus,0);return h+'<div id="lancard">'+card()+'</div>'};
 const redraw=()=>{const c=$('#lancard');if(c){c.innerHTML=card();lanStatus()}};
 document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-lan]');if(!b)return;e.preventDefault();const k=b.dataset.lan;
  if(k==='host'){const own=$('#lanown'),oc=own?normCode(own.value):'';if(own&&own.value.trim()&&!oc){toast('Código inválido — são 8 letras/números, como ABCD-EFGH');return}if(oc&&oc!==LAN.code){LAN.code=oc;LAN.B={};LAN.AS=new Set();LAN.last=0;LAN.key=null;LAN.keyFor=''}if(await hostStart()){redraw();lanSync(true)}}
  else if(k==='join'){const j=$('#lanjoin');if(j){j.hidden=false;$('#lanaddr').focus()}}
  else if(k==='connect'){let a=$('#lanaddr').value.trim(),c=$('#lancode').value.trim().toUpperCase().replace(/\s+/g,'');const cv=($('#lanconn').value||'').trim();if(cv){const d=connDec(cv);if(!d){toast('Código de conexão inválido — confira se copiou inteiro');return}a=d.addr;c=d.code}if(!c&&!cv){toast('Digite o código de sincronização');return}if(!a){toast('Procurando o computador na rede…');a=await discover(normCode(c));if(!a){toast('Não achei o computador. Confira se ele está ligado, com o app aberto e na mesma rede — ou digite o endereço.');return}}
   a=cleanAddr(a);LAN.mode='client';LAN.addr=a;LAN.code=c.length===8&&!c.includes('-')?c.slice(0,4)+'-'+c.slice(4):c;LAN.B={};LAN.AS=new Set();LAN.last=0;LAN.key=null;LAN.keyFor='';save();redraw();await lanSync(true)}
  else if(k==='now'){if(LAN.mode==='host')await hostStart();await lanSync(true);redraw()}
  else if(k==='copycode'){const ips=(LAN.info&&LAN.info.ips)||[];const t=connEnc((ips[0]||'')+':'+PORT,LAN.code);if(!t){toast('Sem rede para gerar o código');return}try{await navigator.clipboard.writeText(t);toast('Código copiado: '+t)}catch(x){toast(t)}}
  else if(k==='copyonly'){try{await navigator.clipboard.writeText(LAN.code);toast('Código copiado: '+LAN.code)}catch(x){toast(LAN.code)}}
  else if(k==='copy'){const ips=(LAN.info&&LAN.info.ips)||[];const t='Endereço: '+(ips[0]||'?')+':'+PORT+'\nCódigo: '+LAN.code;try{await navigator.clipboard.writeText(t);toast('Copiado')}catch(x){toast(t)}}
  else if(k==='newcode'){if(!(await askConfirm('Trocar o código? Os aparelhos conectados vão precisar do código novo.')))return;LAN.code=newCode();LAN.B={};LAN.AS=new Set();LAN.last=0;LAN.key=null;LAN.keyFor='';save();await hostStart();redraw()}
  else if(k==='off'){if(!(await askConfirm(LAN.mode==='host'?'Desligar a sincronização pelo Wi-Fi neste computador?':'Desconectar deste computador?')))return;if(LAN.mode==='host')await hostStop();LAN.mode='';LAN.B={};LAN.AS=new Set();LAN.last=0;save();redraw()}},true);
 {const c0=CMDS;CMDS=()=>c0().concat([['Sincronizar pelo Wi-Fi agora',()=>lanSync(true)]])}
})();

/* NEW27: Entrar com o Google — sincroniza pelo Google Drive (pasta "Marginália Notes") */
(function(){
 const isAnd=/Android/i.test(navigator.userAgent);
 const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem('ln:gd:'+k);if(v===null)localStorage.removeItem('ln:gd:'+k);else localStorage.setItem('ln:gd:'+k,typeof v==='string'?v:JSON.stringify(v))}catch(e){}};
 const J=(k,d)=>{try{return JSON.parse(LS(k)||'')}catch(e){return d}};
 const BUILT=/*GOOGLE*/{id:'',secret:''};
 const GD={tok:J('tok',null),email:LS('email')||'',pw:LS('pw')||'',B:J('base',{}),AS:new Set(J('as',[])),last:+(LS('last')||0),err:'',busy:false,key:null,keyFor:'',ids:{},files:{}};
 window.GD=GD;
 const client=()=>{const c=J('client',null);return c&&c.id?c:BUILT};
 const persist=()=>{LS('tok',GD.tok);LS('email',GD.email||null);LS('pw',GD.pw||null);LS('base',GD.B);LS('as',[...GD.AS]);LS('last',String(GD.last))};
 const inv=(c,a)=>AT.invoke(c,a);
 const form=o=>Object.entries(o).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
 async function http(method,url,headers,body){const r=await inv('http_req',{method,url,headers:headers||{},body:body==null?null:b64e(u8(body))});return{status:r.status,body:b64d(r.body),headers:r.headers||{}}}
 const b64u=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 /* ---- login ---- */
 async function login(){const c=client();if(!c.id){toast('Falta configurar o acesso do Google (veja abaixo)');return}
  const ver=b64u(crypto.getRandomValues(new Uint8Array(48))),chal=b64u(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ver)))),state=b64u(crypto.getRandomValues(new Uint8Array(12)));
  const port=await inv('oauth_listen'),redir='http://127.0.0.1:'+port;
  const url='https://accounts.google.com/o/oauth2/v2/auth?'+form({client_id:c.id,redirect_uri:redir,response_type:'code',scope:'openid email https://www.googleapis.com/auth/drive.file',code_challenge:chal,code_challenge_method:'S256',access_type:'offline',prompt:'consent',state});
  try{await inv(/Linux/i.test(navigator.userAgent)&&!/Android/i.test(navigator.userAgent)?'open_external':'plugin:opener|open_url',{url})}catch(e){toast('Não consegui abrir o navegador: '+e);return}
  toast('Entre na sua conta Google no navegador e volte para cá');
  let got=null;for(let i=0;i<600&&!got;i++){await new Promise(r=>setTimeout(r,1000));try{got=await inv('oauth_poll')}catch(e){}}
  if(!got){toast('O login não terminou (tempo esgotado)');return}
  const q=new URLSearchParams(got.split('?')[1]||'');if(q.get('error')){toast('Login cancelado');return}if(q.get('state')!==state){toast('Resposta de login inválida');return}
  const r=await http('POST','https://oauth2.googleapis.com/token',{'Content-Type':'application/x-www-form-urlencoded'},form({code:q.get('code'),client_id:c.id,client_secret:c.secret||'',redirect_uri:redir,grant_type:'authorization_code',code_verifier:ver}));
  const j=JSON.parse(td(r.body)||'{}');if(!j.refresh_token){toast('O Google não autorizou: '+(j.error_description||j.error||r.status));return}
  GD.tok={rt:j.refresh_token,at:j.access_token,exp:Date.now()+(j.expires_in-60)*1000};
  try{const pl=JSON.parse(atob(j.id_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));GD.email=pl.email||''}catch(e){}
  GD.B={};GD.AS=new Set();GD.last=0;GD.ids={};persist();redraw();toast('Conectado como '+(GD.email||'sua conta Google'));gdSync(true)}
 async function token(force){if(!GD.tok)throw new Error('Google: entre na sua conta de novo');if(!force&&GD.tok.at&&Date.now()<GD.tok.exp)return GD.tok.at;const c=client();
  const r=await http('POST','https://oauth2.googleapis.com/token',{'Content-Type':'application/x-www-form-urlencoded'},form({refresh_token:GD.tok.rt,client_id:c.id,client_secret:c.secret||'',grant_type:'refresh_token'}));
  const j=JSON.parse(td(r.body)||'{}');if(!j.access_token){if(j.error==='invalid_grant'){GD.tok=null;persist();redraw();throw new Error('Google: o acesso expirou ou foi removido — entre de novo')}throw new Error('Google: sem conexão ('+(j.error||r.status)+')')}
  GD.tok.at=j.access_token;GD.tok.exp=Date.now()+(j.expires_in-60)*1000;persist();return GD.tok.at}
 async function api(method,url,headers,body){let t=await token();let r=await http(method,url,Object.assign({Authorization:'Bearer '+t},headers||{}),body);if(r.status===401){t=await token(true);r=await http(method,url,Object.assign({Authorization:'Bearer '+t},headers||{}),body)}return r}
 const DA='https://www.googleapis.com/drive/v3/files',UP='https://www.googleapis.com/upload/drive/v3/files',FOLD='application/vnd.google-apps.folder',ROOTN=()=>GD.pw?'Marginália Notes (criptografado)':'Marginália Notes';
 const qs=x=>x.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
 async function list(q){const out=[];let pt='';do{const r=await api('GET',DA+'?'+form({q,fields:'nextPageToken,files(id,name,version,mimeType)',pageSize:1000,spaces:'drive'})+(pt?'&pageToken='+encodeURIComponent(pt):''));if(r.status!==200)throw new Error('Google Drive: erro '+r.status+' ao listar');const j=JSON.parse(td(r.body));out.push(...(j.files||[]));pt=j.nextPageToken||''}while(pt);return out}
 async function folder(path){if(GD.ids[path])return GD.ids[path];
  if(path===''){let f=(await list("name='"+qs(ROOTN())+"' and mimeType='"+FOLD+"' and 'root' in parents and trashed=false"))[0];
   if(!f){const r=await api('POST',DA+'?fields=id',{'Content-Type':'application/json'},JSON.stringify({name:ROOTN(),mimeType:FOLD,parents:['root']}));if(r.status>=300)throw new Error('Google Drive: não consegui criar a pasta ('+r.status+')');f=JSON.parse(td(r.body))}return GD.ids['']=f.id}
  const par=await folder(''),name=path;let f=(await list("name='"+qs(name)+"' and mimeType='"+FOLD+"' and '"+par+"' in parents and trashed=false"))[0];
  if(!f){const r=await api('POST',DA+'?fields=id',{'Content-Type':'application/json'},JSON.stringify({name,mimeType:FOLD,parents:[par]}));if(r.status>=300)throw new Error('Google Drive: não consegui criar a pasta '+name);f=JSON.parse(td(r.body))}return GD.ids[path]=f.id}
 async function filesIn(dir){if(GD.files[dir])return GD.files[dir];const id=await folder(dir),m={};(await list("'"+id+"' in parents and trashed=false and mimeType!='"+FOLD+"'")).forEach(f=>m[f.name]=f);return GD.files[dir]=m}
 const split=p=>{p=(p||'').replace(/^\/+|\/+$/g,'');const i=p.lastIndexOf('/');return i<0?['',p]:[p.slice(0,i),p.slice(i+1)]};
 /* tradutor: o motor de sincronização fala "WebDAV"; aqui vira Google Drive */
 async function gdReq(method,path,body,hdr){hdr=hdr||{};const[dir,name]=split(path);
  if(method==='MKCOL'){await folder(name?name:dir);return{status:201,body:new Uint8Array(),etag:''}}
  if(path==='sync.json'&&method==='GET'){GD.files={}}
  const fm=await filesIn(dir),f=fm[name];
  if(method==='GET'){if(!f)return{status:404,body:new Uint8Array(),etag:''};const r=await api('GET',DA+'/'+f.id+'?alt=media');let v=f.version;
   if(name==='index.json'){const m=await api('GET',DA+'/'+f.id+'?fields=version');if(m.status===200)v=JSON.parse(td(m.body)).version}return{status:r.status,body:r.body,etag:String(v||'')}}
  if(method==='DELETE'){if(!f)return{status:404,body:new Uint8Array(),etag:''};const r=await api('DELETE',DA+'/'+f.id);delete fm[name];return{status:r.status===204?204:r.status,body:new Uint8Array(),etag:''}}
  if(method==='PUT'){const im=hdr['If-Match'];if(im!==undefined&&f){const m=await api('GET',DA+'/'+f.id+'?fields=version');const cv=m.status===200?String(JSON.parse(td(m.body)).version):'';if(cv!==String(im))return{status:412,body:new Uint8Array(),etag:cv}}
   let r;if(f){r=await api('PATCH',UP+'/'+f.id+'?uploadType=media&fields=id,version',{'Content-Type':'application/octet-stream'},body)}
   else{const bd='mrg'+Math.random().toString(36).slice(2),pid=await folder(dir),head='--'+bd+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name,parents:[pid]})+'\r\n--'+bd+'\r\nContent-Type: application/octet-stream\r\n\r\n',tail='\r\n--'+bd+'--';
    const a=u8(head),b=u8(body||''),c=u8(tail),all=new Uint8Array(a.length+b.length+c.length);all.set(a,0);all.set(b,a.length);all.set(c,a.length+b.length);
    r=await api('POST',UP+'?uploadType=multipart&fields=id,version',{'Content-Type':'multipart/related; boundary='+bd},all)}
   if(r.status>=300)return{status:r.status,body:r.body,etag:''};const j=JSON.parse(td(r.body));fm[name]={id:j.id,name,version:j.version};return{status:201,body:new Uint8Array(),etag:String(j.version)}}
  return{status:200,body:new Uint8Array(),etag:''}}
 {const _wr=wdReq;wdReq=function(method,path,body,hdr){if(String(WD.cfg.url||'').startsWith('gdrive:'))return gdReq(method,path,body,hdr);return _wr.apply(this,arguments)}}
 const cfg=()=>({url:'gdrive:',user:'',pass:'',dir:'',e2ee:GD.pw||'',auto:true});
 async function gdSync(manual){if(!GD.tok||!AT)return;if(GD.busy)return;GD.busy=true;st();
  try{await syncWithTarget('gd',GD,cfg(),persist)}finally{GD.busy=false;st();redraw();
   if(manual){const r=window.__wdLastRes;if(GD.err)toast(GD.err);else toast(r&&(r.up||r.dn||r.dl)?'Google Drive: '+r.up+' enviadas, '+r.dn+' recebidas'+(r.jn?', '+r.jn+' juntadas':''):'Google Drive: tudo em dia')}}}
 window.gdSync=gdSync;
 function st(){const el=$('#gdst');if(el){el.textContent=GD.busy?'Sincronizando com o Google Drive…':GD.err?GD.err:GD.last?'Última vez: '+new Date(GD.last).toLocaleString(loc()):'Ainda não sincronizou';el.className='mu'+(GD.err?' lanerr':'')}}
 setTimeout(()=>{if(GD.tok)gdSync(false)},4000);setInterval(()=>{if(GD.tok&&document.visibilityState==='visible')gdSync(false)},120000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&GD.tok)setTimeout(()=>gdSync(false),1500)});
 let ed=null;document.addEventListener('input',()=>{if(!GD.tok)return;clearTimeout(ed);ed=setTimeout(()=>gdSync(false),10000)},true);
 const G='<svg width="18" height="18" viewBox="0 0 48 48" style="vertical-align:-4px;margin-right:6px"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
 const card=()=>{if(!(AT||window.__lanTest))return'<h3>Google Drive</h3><p class="mu">Disponível no app de computador e no Android.</p>';const c=client();
  let h='<h3>Google Drive (entrar com o Google)</h3><p class="mu">Entre com a sua conta Google no celular e no computador: as notas sincronizam pela pasta <b>Marginália Notes</b> do seu Drive. O app só enxerga os arquivos que ele mesmo criou.</p>';
  if(GD.tok){h+='<div class="lanbox"><div><b>Conectado</b> '+(GD.email?'<code>'+esc(GD.email)+'</code>':'')+'</div><p class="mu" id="gdst"></p></div><div class="lanbtns"><button class="stb" data-gd="now">Sincronizar agora</button><button class="stb" data-gd="pw">'+(GD.pw?'Trocar senha de criptografia':'Criptografar no Drive…')+'</button><button class="stb" data-gd="out">Sair da conta</button></div>'}
  else{h+='<div class="lanbtns"><button class="stb pri gdbtn" data-gd="in"'+(c.id?'':' disabled')+'>'+G+'Entrar com o Google</button></div>'+(c.id?'':'<p class="mu lanerr">Falta configurar o acesso do Google uma vez (Client ID). Toque em “Configurar acesso”.</p>')}
  h+='<details class="gdcfg"'+(c.id?'':' open')+'><summary>Configurar acesso do Google (uma vez)</summary><p class="mu">Crie um “ID do cliente OAuth” do tipo <b>App para computador</b> no Google Cloud, com a API do Google Drive ativada, e cole aqui. O passo a passo está no README.</p><label>Client ID<input id="gdcid" value="'+esc(J('client',{}).id||'')+'" placeholder="123…apps.googleusercontent.com" autocapitalize="off"></label><label>Client secret<input id="gdcsec" value="'+esc(J('client',{}).secret||'')+'" placeholder="GOCSPX-…" autocapitalize="off"></label><div class="lanbtns"><button class="stb" data-gd="savecfg">Salvar</button></div>'+(BUILT.id?'<p class="mu">Este app já vem com um acesso configurado; só preencha se quiser usar o seu.</p>':'')+'</details>';
  return h};
 const redraw=()=>{const c=$('#gdcard');if(c){c.innerHTML=card();st()}};
 const _stPage27=stPage;stPage=function(p){const h=_stPage27(p);if(p!=='sync')return h;setTimeout(st,0);return h.replace('<div id="lancard">','<div id="gdcard">'+card()+'</div><div id="lancard">')};
 document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-gd]');if(!b)return;e.preventDefault();const k=b.dataset.gd;
  if(k==='in')login().catch(x=>toast('Erro no login: '+(x.message||x)));
  else if(k==='now')gdSync(true);
  else if(k==='out'){if(!(await askConfirm('Sair da conta Google neste aparelho? As notas continuam aqui e no Drive.')))return;GD.tok=null;GD.email='';GD.B={};GD.AS=new Set();GD.last=0;GD.ids={};persist();redraw()}
  else if(k==='pw'){const v=await askText('Senha para criptografar as notas no Drive (use a mesma em todos os aparelhos). Deixe vazio para não criptografar.',GD.pw||'');if(v===null)return;GD.pw=v.trim();GD.key=null;GD.keyFor='';GD.B={};GD.AS=new Set();GD.last=0;GD.ids={};GD.files={};persist();redraw();toast(GD.pw?'As notas vão para a pasta “Marginália Notes (criptografado)” — use a mesma senha nos outros aparelhos':'Criptografia desligada');gdSync(true)}
  else if(k==='savecfg'){LS('client',{id:$('#gdcid').value.trim(),secret:$('#gdcsec').value.trim()});redraw();toast('Acesso do Google salvo')}},true);
 {const c0=CMDS;CMDS=()=>c0().concat([['Sincronizar com o Google Drive agora',()=>gdSync(true)]])}
})();

/* NEW28: Configurações no celular como lista (estilo Android): toca numa seção → abre; ‹ volta */
(function(){
 const mob=()=>innerWidth<=760;
 const _stOpen28=stOpen;stOpen=function(p){_stOpen28.apply(this,arguments);const m=$('#stm');if(!m)return;
  const sec=m.querySelector('.stbox section'),nav=m.querySelector('.stbox nav');
  if(sec&&!sec.querySelector('.stback'))sec.insertAdjacentHTML('afterbegin','<button class="stback" data-stback>‹ Configurações</button>');
  if(nav&&!nav.querySelector('.stnx'))nav.querySelector('.stcap').insertAdjacentHTML('beforeend','<button class="stnx" data-stx aria-label="Fechar">✕</button>');
  m.classList.toggle('stl',mob()&&!p);m.classList.remove('stsq')};
 document.addEventListener('click',e=>{const m=$('#stm');if(!m||m.hidden||!e.target.closest)return;
  if(e.target.closest('[data-stback]')){m.classList.add('stl');const q=$('#stq');if(q&&q.value){q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))}m.classList.remove('stsq');return}
  const b=e.target.closest('#stm nav [data-stp]');if(b&&mob()){m.classList.remove('stl','stsq');const sc=m.querySelector('.stbox section');if(sc)sc.scrollTop=0}},false);
 document.addEventListener('input',e=>{if(e.target.id!=='stq')return;const m=$('#stm');if(!m)return;if(mob())m.classList.toggle('stsq',!!e.target.value.trim());
  const pg=m.querySelector('.stpg');if(!pg||!e.target.value.trim())return;
  /* esconde também os blocos especiais (Sobre, Wi-Fi, Google…) que não têm o termo buscado */
  const hide=el=>{[...el.children].forEach(c=>{if(c.matches('.str')||c.matches('.stback'))return;if(c.querySelector('.str:not([hidden])')){hide(c);return}c.hidden=true})};hide(pg);
  const q=nz(e.target.value);pg.querySelectorAll('h3').forEach(h=>{if(!nz(h.textContent).includes(q))return;let x=h;h.hidden=false;for(let p=h.parentElement;p&&p!==pg;p=p.parentElement)p.hidden=false;while((x=x.nextElementSibling)&&!/^H[23]$/.test(x.tagName)){x.hidden=false;x.querySelectorAll('[hidden]').forEach(y=>{if(!y.matches('.str')||y.closest('.str')===y)y.hidden=false})}});
  let nr=pg.querySelector('.stnone');if(!pg.querySelector('.str:not([hidden]),h3:not([hidden])')){if(!nr)pg.insertAdjacentHTML('beforeend','<p class="mu stnone" style="padding:20px 4px">Nenhuma configuração encontrada.</p>')}else if(nr)nr.remove()});
})();

/* NEW29: Claude (conector MCP) — o Claude lê e escreve nas suas notas pelo app Claude no computador */
(function(){
 const isAnd=/Android/i.test(navigator.userAgent),isLnx=/Linux/i.test(navigator.userAgent)&&!isAnd;
 const i=STP.findIndex(p=>p[0]==='sync');STP.splice(i+1,0,['claude','Claude (IA)','<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>']);
 let INFO=null;
 const page=()=>{let h='<h2>Claude (IA)</h2><p class="mu">Conecte o Marginália ao app <b>Claude</b> do computador. Aí você pode pedir ao Claude, em português, coisas como “resuma minhas notas da pasta Estudo”, “quais tarefas estão pendentes?”, “crie uma nota com o resumo desta conversa” ou “acrescente isto na nota Compras”.</p>';
  if(!AT||isAnd)return h+'<p class="mu">Essa conexão é feita no <b>computador</b> (Windows ou Linux): abra o Marginália lá, em Configurações → Claude (IA).</p>';
  const c=INFO&&INFO.command||'…';
  if(!isLnx)h+=stRow('Conectar ao app Claude','Grava o Marginália nas configurações do app Claude para computador. Depois, feche e abra o Claude de novo.','<button class="stb pri" data-cl="install">Conectar</button>');
  else h+='<p class="mu">No Linux não há app Claude para computador; use o Claude Code (abaixo) ou outro cliente MCP.</p>';
  h+='<h3>No Claude Code (terminal)</h3><p class="mu">Rode uma vez:</p><div class="clcode"><code id="clcc">'+esc(INFO?INFO.claude_code:'…')+'</code><button class="stb" data-cl="copycc">Copiar</button></div>';
  h+='<details class="gdcfg"><summary>Configurar à mão (outros apps compatíveis com MCP)</summary><p class="mu">Comando:</p><div class="clcode"><code>'+esc(c)+' --mcp</code></div><p class="mu">JSON:</p><pre class="clpre" id="cljson">'+esc(JSON.stringify({mcpServers:{'marginalia-notes':{command:c,args:['--mcp']}}},null,2))+'</pre><div class="lanbtns"><button class="stb" data-cl="copyjson">Copiar JSON</button></div></details>';
  h+='<h3>O que o Claude consegue fazer</h3><ul class="abl"><li>🔎 Buscar e ler notas, listar pastas e tarefas pendentes</li><li>✍️ Criar notas, acrescentar texto, trocar trechos, renomear e mover</li><li>🔒 Notas com senha ficam de fora: ele não consegue ler nem alterar</li><li>🗑️ Ele não apaga notas</li></ul>';
  h+='<p class="mu">Pasta usada: <code>'+esc(INFO&&INFO.vault||'…')+'</code>. As mudanças feitas pelo Claude aparecem aqui em alguns segundos. O conteúdo de uma nota só sai do computador quando o Claude a lê para responder a você.</p>';return h};
 const _stPage29=stPage;stPage=function(p){if(p!=='claude')return _stPage29(p);if(!INFO&&AT&&!isAnd)AT.invoke('mcp_info').then(x=>{INFO=x;if(STPG==='claude')stRefresh()}).catch(()=>{});return page()};
 const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Copiado')}catch(e){toast('Não deu para copiar')}};
 document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-cl]');if(!b)return;e.preventDefault();const k=b.dataset.cl;
  if(k==='install'){try{const f=await AT.invoke('mcp_install');toast('Pronto! Feche e abra o app Claude para ele enxergar suas notas');b.textContent='Conectado ✔'}catch(x){toast('Não deu: '+x)}}
  else if(k==='copycc')copy(INFO&&INFO.claude_code||'');else if(k==='copyjson')copy(($('#cljson')||{}).textContent||'')},true);
 {const c0=CMDS;CMDS=()=>c0().concat([['Conectar ao Claude (IA)…',()=>stOpen('claude')]])}
})();


/* NEW33: GitHub — sincroniza as notas com um repositório privado (celular e computador) */
(function(){
 const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem('ln:gh:'+k);if(v===null)localStorage.removeItem('ln:gh:'+k);else localStorage.setItem('ln:gh:'+k,typeof v==='string'?v:JSON.stringify(v))}catch(e){}};
 const J=(k,d)=>{try{return JSON.parse(LS(k)||'')}catch(e){return d}};
 const GH={repo:LS('repo')||'',tok:LS('tok')||'',br:LS('br')||'',pw:LS('pw')||'',B:J('base',{}),AS:new Set(J('as',[])),last:+(LS('last')||0),err:'',busy:false,key:null,keyFor:'',sha:{}};
 window.GH=GH;
 const PRE='marginalia/';
 const persist=()=>{LS('repo',GH.repo||null);LS('tok',GH.tok||null);LS('br',GH.br||null);LS('pw',GH.pw||null);LS('base',GH.B);LS('as',[...GH.AS]);LS('last',String(GH.last))};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function http(method,url,headers,body){
  if(typeof AT!=='undefined'&&AT){const r=await AT.invoke('http_req',{method,url,headers:headers||{},body:body==null?null:b64e(u8(body))});const h={};Object.entries(r.headers||{}).forEach(([k,v])=>h[k.toLowerCase()]=v);return{status:r.status,body:b64d(r.body),headers:h}}
  let r;try{r=await fetch(url,{method,headers:headers||{},body:body==null?undefined:u8(body),cache:'no-store'})}catch(e){throw new Error('GitHub: sem conexão')}
  const h={};r.headers.forEach((v,k)=>h[k.toLowerCase()]=v);return{status:r.status,body:new Uint8Array(await r.arrayBuffer()),headers:h}}
 let lastW=0;
 async function api(method,path,json){
  const w=method!=='GET';
  for(let t=0;t<4;t++){
   if(w){const d=Date.now()-lastW;if(d<800)await sleep(800-d);lastW=Date.now()}
   const r=await http(method,'https://api.github.com'+path,{Authorization:'Bearer '+GH.tok,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Marginalia-Notes',...(json?{'Content-Type':'application/json'}:{})},json?JSON.stringify(json):null);
   if(r.status===401)throw new Error('GitHub: token inválido ou expirado — gere outro e entre de novo');
   if((r.status===403||r.status===429)&&t<3){const ra=+r.headers['retry-after']||0,rem=r.headers['x-ratelimit-remaining'];const reset=+r.headers['x-ratelimit-reset']||0;
    if(rem==='0'&&reset){const sec=reset-Math.floor(Date.now()/1000);if(sec>90)throw new Error('GitHub: limite de requisições atingido — tente de novo em '+Math.ceil(sec/60)+' min');await sleep(Math.max(1,sec)*1000+500);continue}
    await sleep((ra||30)*1000);continue}
   return r}
  throw new Error('GitHub: muitas requisições seguidas — tente de novo em alguns minutos')}
 const enc=p=>PRE+String(p||'').replace(/^\/+/,'').split('/').map(encodeURIComponent).join('/').replace(/%2F/g,'/');
 const base=p=>'/repos/'+GH.repo+'/contents/'+enc(p);
 const ref=()=>GH.br?'?ref='+encodeURIComponent(GH.br):'';
 async function meta(path){const r=await api('GET',base(path)+ref());if(r.status===404)return null;if(r.status!==200)throw new Error('GitHub: erro '+r.status+' ao ler');const j=JSON.parse(td(r.body));if(Array.isArray(j))return null;return j}
 const E=new Uint8Array();
 async function ghReq(method,path,body,hdr){hdr=hdr||{};
  if(method==='MKCOL')return{status:201,body:E,etag:''};
  if(method==='GET'){const m=await meta(path);if(!m)return{status:404,body:E,etag:''};GH.sha[path]=m.sha;let bytes;
   if(m.content&&m.encoding==='base64')bytes=b64d(m.content.replace(/\s/g,''));
   else if(!m.size)bytes=E;
   else{const b=await api('GET','/repos/'+GH.repo+'/git/blobs/'+m.sha);if(b.status!==200)return{status:b.status,body:E,etag:''};bytes=b64d(JSON.parse(td(b.body)).content.replace(/\s/g,''))}
   return{status:200,body:bytes,etag:m.sha}}
  if(method==='DELETE'){const m=await meta(path);if(!m)return{status:404,body:E,etag:''};
   const r=await api('DELETE',base(path),{message:'Marginália: apagar '+path,sha:m.sha,...(GH.br?{branch:GH.br}:{})});delete GH.sha[path];return{status:r.status===200?204:r.status,body:E,etag:''}}
  if(method==='PUT'){const im=hdr['If-Match'];let sha=GH.sha[path];
   if(im!==undefined||!sha){const m=await meta(path);sha=m?m.sha:undefined;if(im!==undefined&&m&&m.sha!==String(im))return{status:412,body:E,etag:m.sha}}
   const bj={message:'Marginália: '+path,content:b64e(u8(body||'')),...(GH.br?{branch:GH.br}:{})};if(sha)bj.sha=sha;
   let r=await api('PUT',base(path),bj);
   if(r.status===409||r.status===422){const m=await meta(path);if(im!==undefined)return{status:412,body:E,etag:m?m.sha:''};if(m)bj.sha=m.sha;else delete bj.sha;r=await api('PUT',base(path),bj)}
   if(r.status>=300)return{status:r.status,body:r.body,etag:''};
   const j=JSON.parse(td(r.body));GH.sha[path]=j.content.sha;return{status:201,body:E,etag:j.content.sha}}
  return{status:200,body:E,etag:''}}
 {const _wr=wdReq;wdReq=function(method,path,body,hdr){if(String(WD.cfg.url||'').startsWith('github:'))return ghReq(method,path,body,hdr);return _wr.apply(this,arguments)}}
 const cfg=()=>({url:'github:',user:'',pass:'',dir:'',e2ee:GH.pw||'',auto:true});
 async function ghSync(manual){if(!GH.tok||!GH.repo)return;if(GH.busy)return;GH.busy=true;st();
  try{GH.sha={};await syncWithTarget('gh',GH,cfg(),persist)}finally{GH.busy=false;st();redraw();
   if(manual){const r=window.__wdLastRes;if(GH.err)toast(GH.err);else toast(r&&(r.up||r.dn||r.dl)?'GitHub: '+r.up+' enviadas, '+r.dn+' recebidas'+(r.jn?', '+r.jn+' juntadas':''):'GitHub: tudo em dia')}}}
 window.ghSync=ghSync;
 function st(){const el=$('#ghst');if(el){el.textContent=GH.busy?'Sincronizando com o GitHub…':GH.err?GH.err:GH.last?'Última vez: '+new Date(GH.last).toLocaleString(loc()):'Ainda não sincronizou';el.className='mu'+(GH.err?' lanerr':'')}}
 setTimeout(()=>{if(GH.tok&&GH.repo)ghSync(false)},5000);setInterval(()=>{if(GH.tok&&GH.repo&&document.visibilityState==='visible')ghSync(false)},180000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&GH.tok&&GH.repo)setTimeout(()=>ghSync(false),2000)});
 let ed=null;document.addEventListener('input',()=>{if(!GH.tok||!GH.repo)return;clearTimeout(ed);ed=setTimeout(()=>ghSync(false),20000)},true);
 const card=()=>{
  let h='<h3>GitHub (repositório privado)</h3><p class="mu">As notas vão para a pasta <code>marginalia/</code> de um repositório <b>privado</b> seu, uma nota por arquivo (<code>.json</code>), e cada alteração vira um histórico que você pode consultar no GitHub. Use o mesmo repositório e o mesmo token no celular e no computador.</p>';
  if(GH.tok&&GH.repo){h+='<div class="lanbox"><div><b>Conectado</b> <code>'+esc(GH.repo)+'</code></div><p class="mu" id="ghst"></p></div><div class="lanbtns"><button class="stb" data-gh="now">Sincronizar agora</button><button class="stb" data-gh="pw">'+(GH.pw?'Trocar senha de criptografia':'Criptografar no GitHub…')+'</button><button class="stb" data-gh="out">Desconectar</button></div>'+(GH.pw?'<p class="mu">As notas estão <b>criptografadas</b> no GitHub: o repositório mostra só arquivos ilegíveis.</p>':'<p class="mu">Sem senha, as notas ficam legíveis no GitHub (só você as vê, pois o repositório é privado).</p>')}
  else{h+='<div class="lanbox"><label>Repositório (dono/nome)<input id="ghrepo" value="'+esc(GH.repo)+'" placeholder="seu-usuario/minhas-notas" autocapitalize="off" autocomplete="off" spellcheck="false"></label><label>Token de acesso<input id="ghtok" type="password" placeholder="github_pat_…" autocapitalize="off" autocomplete="off" spellcheck="false"></label><div class="lanbtns"><button class="stb pri" data-gh="in">Conectar ao GitHub</button></div></div>'+
   '<details class="gdcfg"><summary>Como criar o repositório e o token (uma vez)</summary><ol class="mu"><li>Em <b>github.com/new</b> crie um repositório <b>Private</b> (ex.: <code>minhas-notas</code>).</li><li>Abra <b>github.com/settings/personal-access-tokens/new</b> (token <i>fine-grained</i>).</li><li><b>Repository access</b> → <i>Only select repositories</i> → escolha só esse repositório.</li><li><b>Permissions → Repository permissions → Contents: Read and write</b>.</li><li>Gere, copie o token e cole aqui. Faça o mesmo no outro aparelho (pode usar o mesmo token).</li></ol></details>'}
  return h};
 const redraw=()=>{const c=$('#ghcard');if(c){c.innerHTML=card();st()}};
 const _stPage=stPage;stPage=function(p){const h=_stPage(p);if(p!=='sync')return h;setTimeout(st,0);return h.replace('<div id="gdcard">','<div id="ghcard">'+card()+'</div><div id="gdcard">')};
 async function connect(){const repo=($('#ghrepo').value||'').trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$/,'').replace(/\/+$/,''),tok=($('#ghtok').value||'').trim();
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!tok){toast('Preencha o repositório (dono/nome) e o token');return}
  const old={repo:GH.repo,tok:GH.tok,br:GH.br};GH.repo=repo;GH.tok=tok;GH.br='';
  try{const r=await api('GET','/repos/'+repo);
   if(r.status===404)throw new Error('Repositório não encontrado — confira o nome e se o token tem acesso a ele');
   if(r.status!==200)throw new Error('GitHub: erro '+r.status);
   const j=JSON.parse(td(r.body));if(j.permissions&&!j.permissions.push)throw new Error('O token não pode escrever neste repositório (precisa de Contents: Read and write)');
   if(j.private===false&&!(await askConfirm('Este repositório é PÚBLICO: qualquer pessoa poderia ler suas notas. Continuar mesmo assim?')))throw new Error('Conexão cancelada');
   GH.br=j.default_branch||'';GH.B={};GH.AS=new Set();GH.last=0;GH.key=null;GH.keyFor='';GH.sha={};persist();redraw();toast('Conectado a '+repo);ghSync(true)}
  catch(e){GH.repo=old.repo;GH.tok=old.tok;GH.br=old.br;toast(e.message||String(e))}}
 document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-gh]');if(!b)return;e.preventDefault();const k=b.dataset.gh;
  if(k==='in')connect();
  else if(k==='now')ghSync(true);
  else if(k==='out'){if(!(await askConfirm('Desconectar do GitHub neste aparelho? As notas continuam aqui e no repositório.')))return;GH.tok='';GH.repo='';GH.br='';GH.B={};GH.AS=new Set();GH.last=0;GH.sha={};persist();redraw()}
  else if(k==='pw'){const v=await askText('Senha para criptografar as notas no GitHub (use a mesma em todos os aparelhos). Deixe vazio para não criptografar.',GH.pw||'');if(v===null)return;GH.pw=v.trim();GH.key=null;GH.keyFor='';GH.B={};GH.AS=new Set();GH.last=0;GH.sha={};persist();redraw();toast(GH.pw?'Use a mesma senha nos outros aparelhos':'Criptografia desligada')}},true);
 {const c0=CMDS;CMDS=()=>c0().concat([['Sincronizar com o GitHub agora',()=>ghSync(true)]])}
})();

