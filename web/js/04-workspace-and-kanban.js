/*NEW6-START*/
/* 1. backlinks com contexto */
function backlinks(n){if(!n)return[];const t=n.title.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),re=new RegExp('(?:\\[\\[|@\\[)'+t+'(?:\\]|\\|)','i'),out=[];
 S.notes.forEach(x=>{if(x.id===n.id)return;const L=x.body.split('\n'),hits=[];let code=false;L.forEach((l,i)=>{if(/^```/.test(l))code=!code;if(!code&&re.test(l))hits.push(i)});if(hits.length)out.push({n:x,lines:hits.map(i=>L[i])})});return out}
function blSnip(l,title){const p=plain(l).replace(/^[#>\-*\s]+/,'').replace(/^\[[ xX]\]\s*/,'').trim(),i=p.toLowerCase().indexOf(title.toLowerCase());let s=p;if(p.length>140){const a=Math.max(0,i-60);s=(a?'…':'')+p.slice(a,a+140)+(a+140<p.length?'…':'')}
 const j=s.toLowerCase().indexOf(title.toLowerCase());return j<0?esc(s):esc(s.slice(0,j))+'<mark>'+esc(s.slice(j,j+title.length))+'</mark>'+esc(s.slice(j+title.length))}
const blHtml=n=>{const b=backlinks(n);return b.length?b.map(x=>'<div class="blk"><a class="wl" data-id="'+x.n.id+'">'+esc(x.n.title)+'</a>'+x.lines.slice(0,3).map(l=>'<p class="bls">'+blSnip(l,n.title)+'</p>').join('')+'</div>').join(''):'<span class="mu">Nenhuma nota cita esta ainda.</span>'};
const _rel=rel;rel=function(n){const h=_rel(n),a=h.indexOf('<b>Citada por</b>'),b=h.indexOf('<b>Pasta</b>');return a<0||b<0?h:h.slice(0,a)+'<b>Citada por</b>'+blHtml(n)+h.slice(b)};
(function(){const fv=$('#fv');if(!fv)return;const b=document.createElement('button');b.id='blb';b.className='cvbtn';b.dataset.pop='blp';b.title='Notas que citam esta';fv.after(b);
 const p=document.createElement('div');p.id='blp';p.className='pop';p.hidden=true;document.body.appendChild(p)})();
function blCount(){const n=cur(),b=$('#blb');if(!b)return;const k=n?backlinks(n).length:0;b.textContent='↩ '+k;b.hidden=!k}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#blb');if(!t)return;const n=cur(),p=$('#blp');p.innerHTML='<div class="row"><b>Citada por</b></div>'+blHtml(n);const r=t.getBoundingClientRect();p.style.left=Math.min(r.left,innerWidth-380)+'px';p.style.top=(r.bottom+6)+'px'},true);

/* 2. histórico de versões */
const hdb2=()=>new Promise((ok,no)=>{const r=indexedDB.open('ln-hist',1);r.onupgradeneeded=()=>r.result.createObjectStore('v');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function hGet(id){try{const d=await hdb2();return await new Promise(ok=>{const r=d.transaction('v').objectStore('v').get(id);r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>ok([])})}catch(e){return[]}}
async function hPut(id,a){try{const d=await hdb2();await new Promise(ok=>{const t=d.transaction('v','readwrite');t.objectStore('v').put(a,id);t.oncomplete=ok;t.onerror=ok})}catch(e){}}
const HLAST={};
async function snap(n,why){if(!n||LK[n.id]||isLk(n))return;const a=await hGet(n.id),l=a[a.length-1],v={t:new Date().toISOString(),title:n.title,body:n.body,props:JSON.parse(JSON.stringify(n.props||{})),why:why||''};
 if(l&&l.body===v.body&&l.title===v.title&&JSON.stringify(l.props)===JSON.stringify(v.props))return;a.push(v);while(a.length>60)a.shift();HLAST[n.id]=Date.now();await hPut(n.id,a)}
const _show=show;show=function(){_show.apply(this,arguments);const n=cur();if(n&&!HLAST[n.id])snap(n,'Ao abrir');blCount();tabsRender();sideMaybe()};
const _save6=save;save=function(){_save6.apply(this,arguments);const n=cur();if(n){if(Date.now()-(HLAST[n.id]||0)>5*60e3)snap(n,'Automática');syncMark(n);if(SIDE&&SIDE===n.id)sideSoon()}};
function ldiff(A,B){const n=A.length,m=B.length;if(n*m>2.5e6)return null;const D=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=A[i]===B[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
 const o=[];let i=0,j=0;while(i<n&&j<m){if(A[i]===B[j]){o.push([0,A[i]]);i++;j++}else if(D[i+1][j]>=D[i][j+1])o.push([-1,A[i++]]);else o.push([1,B[j++]])}while(i<n)o.push([-1,A[i++]]);while(j<m)o.push([1,B[j++]]);return o}

/* diálogos do próprio app (no lugar do confirm/prompt do sistema, que mostrava "tauri diz") */
function askConfirm(msg,o){o=o||{};return new Promise(res=>{const dng=o.danger!==undefined?o.danger:/lixeira|excluir|apagar|remover|desligar|sair|trocar|restaurar|juntar|desconectar/i.test(msg);
 const ok=o.ok||(/lixeira/i.test(msg)?'Mover para a lixeira':/excluir|apagar/i.test(msg)?'Excluir':/instalar/i.test(msg)?'Instalar':/sair/i.test(msg)?'Sair':/desligar/i.test(msg)?'Desligar':/desconectar/i.test(msg)?'Desconectar':/juntar/i.test(msg)?'Juntar':/restaurar/i.test(msg)?'Restaurar':/trocar/i.test(msg)?'Trocar':'Confirmar');
 const m=modal('cfm','<div class="cfmi'+(dng?' dng':'')+'">'+(dng?'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>':'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>')+'</div><p class="cfmt">'+esc(msg)+'</p><div class="cfmb"><button data-cfn>Cancelar</button><button data-cfy class="'+(dng?'cfdng':'pri')+'">'+esc(ok)+'</button></div>');
 m.classList.add('cfmm');let done=0;const fin=v=>{if(done)return;done=1;m.classList.add('cfout');setTimeout(()=>{m.hidden=true;m.classList.remove('cfout')},140);res(v)};
 m.onclick=e=>{if(e.target===m||e.target.closest('[data-cfn]'))fin(false);else if(e.target.closest('[data-cfy]'))fin(true)};
 m.onkeydown=e=>{if(e.key==='Escape')fin(false);else if(e.key==='Enter'){e.preventDefault();fin(true)}};setTimeout(()=>{const b=m.querySelector('[data-cfy]');b&&b.focus()},30)})}
window.askConfirm=askConfirm;
function askText(title,def){return new Promise(res=>{const m=modal('askm','<div class="teh"><b>'+esc(title)+'</b><button data-ax aria-label="Fechar">×</button></div><input class="u askin" value="'+esc(def||'')+'" style="width:100%;margin:10px 0;font-size:16px;padding:10px"><div style="display:flex;gap:8px;justify-content:flex-end"><button data-ax>Cancelar</button><button data-aok class="pri">OK</button></div>');const i=m.querySelector('.askin');let done=0;const fin=v=>{if(done)return;done=1;m.hidden=true;res(v)};
 m.onclick=e=>{if(e.target===m||e.target.closest('[data-ax]'))fin(null);else if(e.target.closest('[data-aok]'))fin(i.value)};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fin(i.value)}else if(e.key==='Escape')fin(null)};setTimeout(()=>{i.focus();i.select()},40)})}
function modal(id,html){let m=$('#'+id);if(!m){m=document.createElement('div');m.id=id;m.className='mdl';document.body.appendChild(m)}m.innerHTML='<div class="mdb" role="dialog">'+html+'</div>';m.hidden=false;return m}
const fmtT=s=>new Date(s).toLocaleString(UI.lang==='en'?'en-US':'pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
let HV=[],HSEL=-1;
async function histOpen(){const n=cur();if(!n)return;await snap(n,'Atual');HV=(await hGet(n.id)).slice().reverse();HSEL=HV.length>1?1:0;histRender()}
function histRender(){const n=cur(),v=HV[HSEL];
 let df='';if(v){const d=ldiff(v.body.split('\n'),n.body.split('\n'));df=d?d.filter((x,i)=>x[0]||d.slice(Math.max(0,i-2),i+3).some(y=>y[0])).map(x=>'<div class="df'+(x[0]<0?' dm':x[0]>0?' dp':'')+'">'+(x[0]<0?'− ':x[0]>0?'+ ':'  ')+esc(x[1])+'</div>').join('')||'<p class="mu">Igual à versão atual.</p>':'<pre>'+esc(v.body)+'</pre>'}
 modal('hm','<div class="teh"><b>Histórico de versões</b><button data-hx aria-label="Fechar">×</button></div><div class="hgrid"><div class="hlist">'+(HV.length?HV.map((x,i)=>'<button class="hit'+(i===HSEL?' on':'')+'" data-hi="'+i+'"><b>'+fmtT(x.t)+'</b><small>'+(i===0?'Versão atual':esc(x.why||''))+' · '+x.body.length+' caracteres</small></button>').join(''):'<p class="mu">Ainda não há versões.</p>')+
 '</div><div class="hview">'+(v?'<div class="hbar"><small class="mu">Comparando com a versão atual: <span class="dp">+ adicionado depois</span> <span class="dm">− removido depois</span></small>'+(HSEL>0?'<button data-hr="'+HSEL+'">Restaurar esta versão</button>':'')+'</div><div class="hdf">'+df+'</div>':'')+'</div></div><small class="mu">As versões ficam guardadas neste aparelho (até 60 por nota): uma ao abrir a nota e outra a cada 5 minutos de edição.</small>')}
document.addEventListener('click',async e=>{const t=e.target;if(!t.closest)return;let a;
 if(t.closest('[data-hx]')||t.id==='hm'){$('#hm').hidden=true}
 else if(a=t.closest('[data-hi]')){HSEL=+a.dataset.hi;histRender()}
 else if(t.dataset.hr){const v=HV[+t.dataset.hr],n=cur();if(!v||!n)return;await snap(n,'Antes de restaurar');n.title=v.title;n.body=v.body;n.props=JSON.parse(JSON.stringify(v.props||{}));n.updated=now();DIRTY.add(n.id);save();show();renderSB();$('#hm').hidden=true;toast('Versão restaurada')}
 else if(t.id==='hist'){t.closest('.pop')&&(t.closest('.pop').hidden=true);histOpen()}});
(function(){const p=$('#prn');if(!p)return;const b=document.createElement('button');b.id='hist';b.textContent='Histórico de versões…';p.after(b)})();

/* 3. paleta de comandos (Ctrl+K) */
let CMDS=()=>[
 ['Nova nota',()=>newNote(view.t==='f'?view.f:''),'Ctrl+N'],['Nota rápida de hoje',()=>quickNote()],['Abrir nota em nova aba…',()=>palOpen('',{tab:1})],['Abrir nota ao lado…',()=>palOpen('',{side:1})],
 ['Fechar painel ao lado',()=>sideClose()],['Grafo de ligações',()=>go({t:'g'})],['Todas as notas',()=>go({t:'all'})],['Histórico de versões',()=>histOpen()],
 
 ['Mostrar/ocultar barra lateral',()=>{if(innerWidth>760)sbSet(!document.body.classList.contains('sbc'));else $('#sb').classList.toggle('open')},'Ctrl+\\'],
 ['Inserir lembrete para amanhã',()=>remInsert(1)],['Inserir lembrete para hoje',()=>remInsert(0)],['Ativar avisos de lembretes',()=>remAsk()],
 ['Inserir folha infinita',()=>$('#adi').click()],['Inserir desenho',()=>$('#ad').click()],['Inserir tabela',()=>$('#at2').click()],
 ['Exportar nota em PDF',()=>doExport('pdf')],['Exportar nota em Markdown',()=>doExport('md')],['Copiar Markdown',()=>copy(toMd(cur()),$('#cm'))],
 ['Verificar mudanças na pasta agora',()=>syncNow(true)],['Favoritar/desfavoritar nota',()=>$('#fv').click()],['Imprimir',()=>$('#prn').click()]];
let PAL=null;
function palOpen(q,o){PAL={o:o||{},i:0,items:[]};const m=modal('pal','<input id="palq" placeholder="'+(PAL.o.tab?'Abrir em nova aba…':PAL.o.cnv?'Escolha a nota para o canvas…':PAL.o.side?'Abrir ao lado…':'Buscar notas ou digite > para comandos')+'" autocomplete="off" aria-label="Paleta de comandos"><div id="pall" role="listbox"></div><small class="mu palh">↑↓ navegar · Enter abrir · Ctrl+Enter nova aba · Shift+Enter ao lado · Esc fechar</small>');
 m.classList.add('palm');const i=$('#palq');i.value=q||'';palRender();setTimeout(()=>i.focus(),0)}
function palRender(){const q=$('#palq').value,cmd=q.startsWith('>'),w=nz(q.replace(/^>/,'')).split(/\s+/).filter(Boolean),it=[];
 if(!PAL.o.tab&&!PAL.o.side&&!PAL.o.cnv&&(cmd||w.length)){CMDS().forEach(c=>{const t=nz(c[0]);if(w.every(x=>t.includes(x)))it.push({k:'c',l:c[0],f:c[1],h:c[2]||'Comando'})})}
 if(!cmd){const sc=S.notes.map(n=>{const t=nz(n.title),b=nz(n.body);if(!w.length)return[n,0,''];let s=0,snip='';for(const x of w){if(t.includes(x))s+=t.startsWith(x)?6:4;else if(b.includes(x)){s+=1;if(!snip){const L=n.body.split('\n').find(l=>nz(l).includes(x));snip=L?plain(L).trim().slice(0,90):''}}else return null}return[n,s,snip]}).filter(Boolean);
  if(!w.length)sc.sort((a,b)=>(b[0].updated||'').localeCompare(a[0].updated||''));else sc.sort((a,b)=>b[1]-a[1]);sc.slice(0,40).forEach(([n,s,sn])=>it.push({k:'n',l:n.title,id:n.id,h:sn||n.folder||'Raiz'}))}
 if(cmd)it.sort((a,b)=>a.l.localeCompare(b.l));if(!cmd&&w.length&&it.filter(x=>x.k==='n').length===0&&!PAL.o.side)it.push({k:'new',l:'Criar nota “'+q.trim()+'”',h:'Nova nota'});
 PAL.items=it;PAL.i=Math.min(PAL.i,Math.max(0,it.length-1));$('#pall').innerHTML=it.map((x,i)=>'<div class="pli'+(i===PAL.i?' on':'')+'" data-pi="'+i+'" role="option"><span>'+(x.k==='c'?'<i class="pk2">›</i>':x.k==='new'?'<i class="pk2">+</i>':'')+esc(x.l)+'</span><small>'+esc(x.h||'')+'</small></div>').join('')||'<p class="mu" style="padding:10px">Nada encontrado.</p>'}
function palRun(i,mod){const x=PAL&&PAL.items[i];if(!x)return;const o=PAL.o;$('#pal').hidden=true;PAL=null;
 if(x.k==='c')x.f();else if(x.k==='new'){openTitle(x.l.replace(/^Criar nota “|”$/g,''))}
 else if(o.side||mod==='side')sideOpen(x.id);else if(o.tab||mod==='tab')tabOpen(x.id,true);else openId(x.id)}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(e.key==='n'||e.key==='N')){e.preventDefault();newNote(view.t==='f'?view.f:'')}
 else if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(e.key==='k'||e.key==='K'||e.key==='p'&&false)){e.preventDefault();if($('#pal')&&!$('#pal').hidden)$('#pal').hidden=true;else palOpen('')}
 else if(e.target.id==='palq'){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();PAL.i=Math.max(0,Math.min(PAL.items.length-1,PAL.i+(e.key==='ArrowDown'?1:-1)));palRender();const el=document.querySelector('.pli.on');el&&el.scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){e.preventDefault();palRun(PAL.i,(e.ctrlKey||e.metaKey)?'tab':e.shiftKey?'side':'')}else if(e.key==='Escape'){$('#pal').hidden=true;PAL=null}}
 else if(e.key==='Escape'){['hm','pal'].forEach(id=>{const m=$('#'+id);if(m)m.hidden=true})}});
document.addEventListener('input',e=>{if(e.target.id==='palq'){PAL.i=0;palRender()}});
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const a=t.closest('#pal [data-pi]');if(a){palRun(+a.dataset.pi,(e.ctrlKey||e.metaKey)?'tab':e.shiftKey?'side':'')}else if(t.id==='pal'){t.hidden=true;PAL=null}else if(t.id==='palb'){palOpen('')}});
(function(){const q=$('#q');if(q)q.setAttribute('placeholder',q.getAttribute('placeholder').replace(/\)$/,') · Ctrl+K'));const p=$('#cm');if(p){const b=document.createElement('button');b.id='palb';b.textContent='Comandos… (Ctrl+K)';p.before(b)}})();

/* 4. lembretes nas tarefas */
const REM=/(^|\s)(?:@|📅\s?)(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?(?=\s|$)/;
const validDue=d=>{const p=d.split('-').map(Number),x=new Date(p[0],p[1]-1,p[2]);
 return x.getFullYear()===p[0]&&x.getMonth()===p[1]-1&&x.getDate()===p[2]};
const okDueTime=h=>!!h&&/^([01]\d|2[0-3]):[0-5]\d$/.test(h.padStart(5,'0'));
function tasksDue(n){const o=[];let c=false;String(n.body||'').split('\n').forEach((l,i)=>{if(/^\s*```/.test(l))c=!c;if(c)return;const t=l.match(/^\s*[-*]\s\[( |x|X)\]\s(.*)/);if(!t)return;const m=t[2].match(REM);if(m&&validDue(m[2]))o.push({n,i,done:t[1]!==' ',d:m[2],h:okDueTime(m[3])?m[3].padStart(5,'0'):'',txt:plain(t[2].replace(REM,'$1')).trim()})});return o}
const _noteDates=noteDates;noteDates=function(n){const a=_noteDates(n),b=tasksDue(n).map(x=>x.d);return b.length?[...new Set(a.concat(b))]:a};
SM.push(['sr','Lembretes',n=>tasksDue(n).some(x=>!x.done)]);
const _inl=inl;inl=function(s){return _inl(s).replace(/(^|\s|>)@(\d{4}-\d{2}-\d{2})(?:([ T])(\d{1,2}:\d{2}))?(?=\s|$|<)/g,(m,p,d,sp,h)=>{const td=iso(new Date()),st=d<td?'late':d===td?'today':'';return p+'<span class="due '+st+'" data-due="'+d+'" title="Lembrete">@'+d+(h?sp+h:'')+'</span>'})};
function remInsert(k){const d=new Date();d.setDate(d.getDate()+k);const s=' @'+iso(d);if(isR()){document.execCommand('insertText',false,s)}else{const ed=$('#ed'),p=ed.selectionStart,ls=ed.value.lastIndexOf('\n',p-1)+1,le=ed.value.indexOf('\n',p),line=ed.value.slice(ls,le<0?undefined:le);
 if(!/^\s*[-*]\s\[( |x|X)\]\s/.test(line)){ed.setRangeText('- [ ] ',ls,ls,'end');}const e2=ed.value.indexOf('\n',ed.selectionStart);ed.setSelectionRange(e2<0?ed.value.length:e2,e2<0?ed.value.length:e2);ed.setRangeText(s,ed.selectionStart,ed.selectionStart,'end');ed.dispatchEvent(new Event('input'));ed.focus()}}
let REMS={};try{REMS=JSON.parse(localStorage.getItem('ln:rem')||'{}')}catch(e){}
async function remAsk(){if(!('Notification'in window)){toast('Avisos do sistema não estão disponíveis aqui; os lembretes aparecem dentro do app.');return}try{const p=await Notification.requestPermission();toast(p==='granted'?'Avisos ativados':'Os avisos foram bloqueados; os lembretes aparecem dentro do app.')}catch(e){toast('Avisos do sistema não estão disponíveis aqui; os lembretes aparecem dentro do app.')}}
/* Android/Tauri: quem avisa é o plugin (tarefa com sino); o Notification web aqui duplicava (ícone i, '• tarefa') */
function remCheck(){const nw=new Date(),td=iso(nw),hm=String(nw.getHours()).padStart(2,'0')+':'+String(nw.getMinutes()).padStart(2,'0'),due=[];
 S.notes.forEach(n=>{if(n.trash)return;tasksDue(n).forEach(x=>{if(x.done)return;const hh=x.h?x.h.padStart(5,'0'):'09:00',k=n.id+'|'+x.txt+'|'+x.d+'|'+hh;if(REMS[k])return;if(x.d<td||(x.d===td&&hh<=hm)){REMS[k]=1;due.push(x)}})});
 if(!due.length)return;try{localStorage.setItem('ln:rem',JSON.stringify(REMS))}catch(e){}
 const x=due[0],msg=(due.length>1?due.length+' lembretes: ':'Lembrete: ')+x.txt;
 try{if(!(/Android/i.test(navigator.userAgent)&&window.__TAURI__)&&window.Notification&&Notification.permission==='granted'){const nt=new Notification('Marginália Notes',{body:due.map(y=>'• '+y.txt+(y.d<td?' (atrasado)':'')).join('\n')});nt.onclick=()=>{window.focus();openId(x.n.id)}}}catch(e){}
 toast(msg,'Abrir',()=>openId(x.n.id))}
setTimeout(remCheck,2500);setInterval(remCheck,30e3);

/* 5. reconhecer texto da escrita à mão (OCR) */
let TESS=null;const tess=()=>TESS||(TESS=new Promise((ok,no)=>{if(window.Tesseract)return ok(window.Tesseract);const q=document.createElement('script');q.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';q.onload=()=>window.Tesseract?ok(window.Tesseract):no(new Error('sem Tesseract'));q.onerror=()=>{TESS=null;no(new Error('bloqueado'))};document.head.appendChild(q)}));
async function strokesPng(ss){const vb=ibox(ss,320).split(' ').map(Number),sc=Math.min(3,2400/vb[2]),W=Math.round(vb[2]*sc),H=Math.round(vb[3]*sc);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="'+vb.join(' ')+'" font-family="Helvetica,Arial,sans-serif"><rect x="'+vb[0]+'" y="'+vb[1]+'" width="'+vb[2]+'" height="'+vb[3]+'" fill="#fff"/>'+dsvg(ss.filter(s=>s.t!=='h'),[]).replace(/style="(stroke|fill):[^"]*"/g,'style="$1:#000"')+'</svg>';
 const u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0);return c}finally{URL.revokeObjectURL(u)}}
async function ocrBlock(el,btn){let ss=[];try{ss=JSON.parse(el.dataset.j)}catch(e){}if(!ss.some(s=>s.t!=='h')){toast('Escreva algo no desenho primeiro');return}const o=btn.textContent;btn.disabled=true;
 try{btn.textContent='Carregando…';const T=await tess(),c=await strokesPng(ss);btn.textContent='Reconhecendo…';const w=await T.createWorker(UI.lang==='en'?['eng','por']:['por','eng']);const r=await w.recognize(c);await w.terminate();
  const txt=(r&&r.data&&r.data.text||'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();if(!txt){toast('Nenhum texto reconhecido');return}
  const n=cur(),L=n.body.split('\n'),end=+el.dataset.ds+(+el.dataset.dn||1)+1;L.splice(end+1,0,'','> [!note] Texto reconhecido',...txt.split('\n').map(l=>'> '+l),'');n.body=L.join('\n');n.updated=now();$('#ed').value=n.body;save();renderPV();toast('Texto reconhecido e inserido abaixo do desenho')}
 catch(e){toast('O reconhecimento precisa de internet na primeira vez e não funciona nesta visualização. No app desktop ou no navegador, tente de novo.')}finally{btn.disabled=false;btn.textContent=o}}
const _drawBlk=drawBlk;drawBlk=function(){return _drawBlk.apply(this,arguments).replace('<button data-act="clr">Limpar</button>','<button data-act="clr">Limpar</button><button data-ocr title="Transformar a escrita à mão em texto pesquisável">Reconhecer texto</button>')};
document.addEventListener('click',e=>{const t=e.target;if(t.dataset&&t.dataset.ocr!==undefined){const el=t.closest('.dw');if(el)ocrBlock(el,t)}});

/* 6. abas e nota ao lado */
let TABS=[],TABI=0,NEWTAB=false;try{const j=JSON.parse(localStorage.getItem('ln:tabs')||'null');if(j&&j.t)TABS=j.t,TABI=j.i||0}catch(e){}
const tabsSave=()=>{try{localStorage.setItem('ln:tabs',JSON.stringify({t:TABS,i:TABI}))}catch(e){}};
(function(){const tb=document.createElement('div');tb.id='tabs';tb.setAttribute('role','tablist');$('#mn').prepend(tb);const sd=document.createElement('aside');sd.id='sd2';sd.hidden=true;$('#app').appendChild(sd)})();
function tabsRender(){TABS=TABS.filter(id=>S.notes.some(n=>n.id===id));if(curId&&!TABS.includes(curId)){if(!TABS.length)TABS=[curId],TABI=0;else TABS[Math.min(TABI,TABS.length-1)]=curId}TABI=Math.max(0,TABS.indexOf(curId));tabsSave();
 $('#tabs').innerHTML=TABS.map((id,i)=>{const n=S.notes.find(x=>x.id===id);return'<div class="tab'+(i===TABI?' on':'')+'" data-tab="'+i+'" role="tab" title="'+esc(n.title)+'"><span>'+esc(n.title||'Sem título')+'</span>'+(TABS.length>1?'<button data-tabx="'+i+'" aria-label="Fechar aba">×</button>':'')+'</div>'}).join('')+'<button id="tabn" title="Nova aba" aria-label="Nova aba">+</button>'}
function tabOpen(id,nw){if(nw){const k=TABS.indexOf(id);if(k<0){TABS.splice(TABI+1,0,id);TABI=TABI+1}else TABI=k}else{const k=TABS.indexOf(id);if(k>=0)TABI=k;else TABS[TABI]=id}curId=id;go({t:'n'})}
const _openId=openId;openId=function(id){if(NEWTAB){NEWTAB=false;return tabOpen(id,true)}const k=TABS.indexOf(id);if(k>=0)TABI=k;else if(TABS.length)TABS[TABI]=id;_openId(id)};
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;let a;
 if(a=t.closest('[data-tabx]')){e.stopImmediatePropagation();const i=+a.dataset.tabx;TABS.splice(i,1);if(i<TABI||TABI>=TABS.length)TABI=Math.max(0,TABI-1);if(i===TABI||!TABS.includes(curId)){curId=TABS[TABI];go({t:'n'})}else tabsRender();tabsSave()}
 else if(a=t.closest('[data-tab]')){e.stopImmediatePropagation();TABI=+a.dataset.tab;curId=TABS[TABI];go({t:'n'})}
 else if(t.id==='tabn'){e.stopImmediatePropagation();palOpen('',{tab:1})}
 else if((e.ctrlKey||e.metaKey)&&!t.closest('#pv,.cmw-c,#sd2 .sdb')&&t.closest('[data-id],.it[data-id],.cd[data-id]')){NEWTAB=true;setTimeout(()=>NEWTAB=false,0)}
 else if(e.altKey&&(a=t.closest('[data-id]'))&&!t.closest('#sd2')){e.preventDefault();e.stopImmediatePropagation();sideOpen(a.dataset.id)}},true);
document.addEventListener('auxclick',e=>{const a=e.target.closest&&e.target.closest('[data-tab]');if(a&&e.button===1){e.preventDefault();a.querySelector('[data-tabx]')&&a.querySelector('[data-tabx]').click()}});
document.addEventListener('contextmenu',e=>{const a=e.target.closest&&e.target.closest('[data-tab]');if(!a)return;e.preventDefault();const id=TABS[+a.dataset.tab],m=$('#xm');m.innerHTML='<button data-tsd="'+id+'">Abrir ao lado</button><button data-tcl="'+a.dataset.tab+'">Fechar outras abas</button>';m.style.left=Math.min(e.clientX,innerWidth-220)+'px';m.style.top=e.clientY+'px';m.hidden=false});
document.addEventListener('click',e=>{const t=e.target;if(t.dataset&&t.dataset.tsd){$('#xm').hidden=true;sideOpen(t.dataset.tsd)}else if(t.dataset&&t.dataset.tcl!==undefined){$('#xm').hidden=true;TABS=[TABS[+t.dataset.tcl]];TABI=0;curId=TABS[0];go({t:'n'})}else if(t.dataset&&t.dataset.sdo){$('#xm').hidden=true;sideOpen(t.dataset.sdo)}});
let SIDE=null,SIDET=0;try{SIDE=localStorage.getItem('ln:side')||null}catch(e){}
function sideOpen(id){SIDE=id;try{localStorage.setItem('ln:side',id)}catch(e){}sideRender()}
function sideClose(){SIDE=null;try{localStorage.removeItem('ln:side')}catch(e){}sideRender()}
function sideSoon(){clearTimeout(SIDET);SIDET=setTimeout(sideRender,600)}
function sideMaybe(){if(SIDE&&$('#sd2').hidden)sideRender()}
function sideRender(){const sd=$('#sd2'),n=SIDE&&S.notes.find(x=>x.id===SIDE);document.body.classList.toggle('side',!!n);sd.hidden=!n;if(!n){sd.innerHTML='';return}
 const sc=sd.querySelector('.sdb')?sd.querySelector('.sdb').scrollTop:0;
 sd.innerHTML='<div class="sdh"><b title="'+esc(n.title)+'">'+esc(n.title)+'</b><span><button id="sdp" title="Trocar a nota deste painel">Trocar</button><button id="sde" title="Editar esta nota no painel principal">Editar</button><button id="sdx" aria-label="Fechar painel">×</button></span></div><div class="sdb">'+md(n.body)+'</div>';
 const b=sd.querySelector('.sdb');b.querySelectorAll('input,select,textarea,button:not(.cp)').forEach(x=>x.disabled=true);b.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));
 b.querySelectorAll('[data-a]').forEach(async el=>{try{const u=await urlA(el.dataset.a);if(u&&el.tagName==='IMG')el.src=u}catch(e){}});b.querySelectorAll('.pdfb').forEach(loadPdf);
 b.querySelectorAll('.mx').forEach(e=>{try{e.innerHTML=window.katex?katex.renderToString(unesc(e.dataset.tex),{throwOnError:false,output:'mathml'}):esc(e.dataset.tex)}catch(x){}});
 b.querySelectorAll('svg.dc[data-cbg]').forEach(async sv=>{try{const u=await urlA(sv.dataset.cbg);if(u)sv.style.backgroundImage='url("'+u+'")'}catch(e){}});b.scrollTop=sc}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 if(t.id==='sdx'){sideClose()}else if(t.id==='sde'){const o=curId,s=SIDE;if(o&&o!==s)sideOpen(o);openId(s)}else if(t.id==='sdp'){palOpen('',{side:1})}
 else if(t.id==='sdo2'){t.closest('.pop')&&(t.closest('.pop').hidden=true);palOpen('',{side:1})}
 else if(t.closest('#sd2 .sdb')&&!t.closest('.wl,[data-id],.tg,.cp,summary,.ta')){e.stopImmediatePropagation()}},true);
['pointerdown','input','change','keydown'].forEach(k=>document.addEventListener(k,e=>{if(e.target.closest&&e.target.closest('#sd2 .sdb')&&!(k==='pointerdown'&&e.target.closest('.wl,[data-id],.tg,summary,.cp')))e.stopImmediatePropagation()},true));
(function(){const h=$('#hist');if(!h)return;const b=document.createElement('button');b.id='sdo2';b.textContent='Abrir outra nota ao lado…';h.after(b)})();

/* 7. sincronização pela pasta (outros aparelhos, iCloud, Drive, Dropbox, Syncthing) */
let SYNC={on:true,iv:15};try{Object.assign(SYNC,JSON.parse(localStorage.getItem('ln:sync')||'{}'))}catch(e){}
const LSH=new Map(),PW=new Map();let SYB=false,SYT=0,SYLAST=0;
const nh=n=>{const p=Object.entries(n.props||{}).filter(([k])=>k&&!/[:\n]/.test(k)).map(([k,v])=>k+'='+String(v)).sort().join('\u0002');return(n.title||'')+'\u0001'+(n.folder||'')+'\u0001'+String(n.body||'').replace(/^\n+/,'').replace(/\s+$/,'')+'\u0001'+p};
function syncMark(n){if(!n)return;PW.set(n.id,Date.now());LSH.set(n.id,nh(n))}
function syncBase(){S.notes.forEach(n=>{if(!LSH.has(n.id))LSH.set(n.id,nh(n))})}
async function syncRead(){if(TA){const v=await inv('load_vault');return{notes:v.notes,folders:v.folders}}if(FH){const out=[],fo=[];await fsWalk(FH,[],out,fo);return{notes:out,folders:fo.sort()}}return null}
async function syncNow(manual){if(SYB)return;if(!TA&&!FH){if(manual)toast('A sincronização usa uma pasta: escolha uma em “Pasta de notas”.');return}SYB=true;let ch=0,cf=0,nw=0,del=0;
 try{const r=await syncRead();if(!r)return;const seen=new Set(),open=curId,ed=document.activeElement;
  for(const x of r.notes){if(!x.id||LK[x.id]){continue}seen.add(x.id);const l=S.notes.find(n=>n.id===x.id),h=nh(x),base=LSH.get(x.id);
   if(Date.now()-(PW.get(x.id)||0)<4000)continue;
   if(!l){if(base===undefined){S.notes.push({id:x.id,title:x.title,folder:x.folder,created:x.created||now(),updated:x.updated||now(),body:x.body,props:x.props||{}});LSH.set(x.id,h);DIRTY.add(x.id);if(FH&&x._f)FSM.set(x.id,{dir:x.folder.split('/').filter(Boolean),file:x._f});nw++}continue}
   if(base===undefined){LSH.set(x.id,h);continue}
   if(h===base)continue;
   const lh=nh(l);if(lh===h){LSH.set(x.id,h);continue}
   if(lh===base){await snap(l,'Antes da sincronização');Object.assign(l,{title:x.title,folder:x.folder,body:x.body,props:x.props||{},updated:x.updated||now()});LSH.set(x.id,h);DIRTY.add(l.id);if(FH&&x._f)FSM.set(x.id,{dir:x.folder.split('/').filter(Boolean),file:x._f});ch++}
   else{const c=mk(l.title+' (conflito '+iso(new Date())+')',x.folder,x.body);c.props=x.props||{};S.notes.push(c);PW.set(c.id,Date.now());persistNew(c);LSH.set(c.id,nh(c));LSH.set(x.id,h);DIRTY.add(c.id);cf++}}
  for(const l of [...S.notes]){const base=LSH.get(l.id);if(LK[l.id]||seen.has(l.id)||base===undefined||Date.now()-(PW.get(l.id)||0)<4000)continue;if(nh(l)===base){S.notes=S.notes.filter(n=>n!==l);LSH.delete(l.id);del++}}
  r.folders.forEach(f=>{if(!S.folders.includes(f))S.folders.push(f)});
  if(ch||cf||nw||del){if(!S.notes.length){seed()}if(!S.notes.some(n=>n.id===open))curId=S.notes[0].id;
   if(view.t==='n'){const n=cur(),typing=ed&&(ed.id==='ed'||ed.id==='ti'||ed.closest&&ed.closest('#pv,.cmw-c'));if(n&&(n.id!==open||!typing||$('#ed').value!==n.body)){const ss=$('#ed').selectionStart;show();if(typing&&ss!=null)try{$('#ed').setSelectionRange(ss,ss)}catch(e){}}}else go(view);renderSB();if(SIDE)sideRender();
   toast([ch&&ch+' nota(s) atualizada(s)',nw&&nw+' nova(s)',del&&del+' removida(s)',cf&&cf+' conflito(s): a versão de fora virou uma cópia'].filter(Boolean).join(' · '))}
  else if(manual)toast('Tudo em dia');SYLAST=Date.now();const s=$('#syst');if(s)s.textContent='Última verificação: '+new Date().toLocaleTimeString(UI.lang==='en'?'en-US':'pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}
 catch(e){if(manual)toast('Não foi possível ler a pasta agora')}finally{SYB=false}}
function syncSched(){clearInterval(SYT);if(SYNC.on)SYT=setInterval(()=>{if(document.visibilityState==='visible')syncNow()},Math.max(5,SYNC.iv)*1000)}
window.addEventListener('focus',()=>{if(SYNC.on&&Date.now()-SYLAST>3000)syncNow()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&SYNC.on&&Date.now()-SYLAST>1000)syncNow()});
setTimeout(()=>{syncBase();syncSched()},1500);
const _fpRender=fpRender;fpRender=function(){_fpRender();const el=$('#fpb');if(!el)return;el.insertAdjacentHTML('beforeend','<hr><div class="row"><b>Sincronização</b><small class="mu">Para usar em vários aparelhos, coloque esta pasta dentro do iCloud Drive, Google Drive, OneDrive, Dropbox ou Syncthing. O app confere as mudanças feitas fora dele e, se a mesma nota mudar nos dois lugares, guarda a outra versão como cópia “(conflito)”.</small></div>'+
 ((TA||FH)?'<div class="row"><label class="syl"><input type="checkbox" id="syon"'+(SYNC.on?' checked':'')+'> Verificar mudanças feitas fora do app</label><label class="syl">A cada <input id="syiv" type="number" min="5" max="600" value="'+SYNC.iv+'"> segundos</label><button id="sygo">Verificar agora</button><small class="mu" id="syst"></small></div>':'<div class="row"><small class="mu">Escolha uma pasta acima para ativar.</small></div>'))};
document.addEventListener('change',e=>{const t=e.target;if(t.id==='syon'){SYNC.on=t.checked}else if(t.id==='syiv'){SYNC.iv=Math.max(5,Math.min(600,+t.value||15))}else return;try{localStorage.setItem('ln:sync',JSON.stringify(SYNC))}catch(x){}syncSched()});
document.addEventListener('click',e=>{if(e.target.id==='sygo')syncNow(true)});
const _fsLoad=fsLoad;fsLoad=async function(){await _fsLoad.apply(this,arguments);LSH.clear();syncBase()};

Object.assign(EN,{"Notas que citam esta":"Notes that cite this one","Citada por":"Cited by","Histórico de versões…":"Version history…","Histórico de versões":"Version history","Versão atual":"Current version","Ao abrir":"On open","Automática":"Automatic","Atual":"Current","Antes de restaurar":"Before restoring","Antes da sincronização":"Before sync","Restaurar esta versão":"Restore this version","Versão restaurada":"Version restored","Igual à versão atual.":"Same as the current version.","Ainda não há versões.":"No versions yet.","As versões ficam guardadas neste aparelho (até 60 por nota): uma ao abrir a nota e outra a cada 5 minutos de edição.":"Versions are stored on this device (up to 60 per note): one when the note opens and one every 5 minutes of editing.","+ adicionado depois":"+ added later","− removido depois":"− removed later","Comandos… (Ctrl+K)":"Commands… (Ctrl+K)","Buscar notas ou digite > para comandos":"Search notes or type > for commands","Abrir em nova aba…":"Open in new tab…","Abrir ao lado…":"Open to the side…","Nada encontrado.":"Nothing found.","↑↓ navegar · Enter abrir · Ctrl+Enter nova aba · Shift+Enter ao lado · Esc fechar":"↑↓ move · Enter open · Ctrl+Enter new tab · Shift+Enter side · Esc close","Comando":"Command","Nova aba":"New tab","Fechar aba":"Close tab","Abrir ao lado":"Open to the side","Fechar outras abas":"Close other tabs","Trocar":"Switch","Editar":"Edit","Trocar a nota deste painel":"Switch the note in this panel","Editar esta nota no painel principal":"Edit this note in the main panel","Fechar painel":"Close panel","Abrir outra nota ao lado…":"Open another note to the side…","Lembretes":"Reminders","Lembrete":"Reminder","Avisos ativados":"Notifications on","Reconhecer texto":"Recognize text","Transformar a escrita à mão em texto pesquisável":"Turn handwriting into searchable text","Carregando…":"Loading…","Reconhecendo…":"Recognizing…","Nenhum texto reconhecido":"No text recognized","Texto reconhecido e inserido abaixo do desenho":"Text recognized and inserted below the drawing","Escreva algo no desenho primeiro":"Write something in the drawing first","Sincronização":"Sync","Verificar agora":"Check now","Tudo em dia":"All up to date","Não foi possível ler a pasta agora":"Could not read the folder now","Escolha uma pasta acima para ativar.":"Choose a folder above to turn it on.","Verificar mudanças feitas fora do app":"Check for changes made outside the app","A cada":"Every","segundos":"seconds","Abrir":"Open"});
ENR.push([/^Lembrete: (.*)$/,'Reminder: $1'],[/^(\d+) lembretes: (.*)$/,'$1 reminders: $2'],[/^Última verificação: (.*)$/,'Last check: $1'],[/^Criar nota “(.*)”$/,'Create note “$1”']);
/*NEW6-END*/
/*NEW7-START*/
/* tabelas: grade rápida, barra de edição e números digitáveis */
const TGR=10,TGC=10;
function tblNew(r,c){return{h:true,rows:Array.from({length:r},()=>Array(c).fill('')),al:Array(c).fill(''),w:Array(c).fill(+(100/c).toFixed(2)),cw:null,rh:{},fs:0,fc:false,cb:Array(c).fill(''),st:false,d:'n',b:'a',hc:'',fw:true,wset:false,mg:[],cc:[]}}
(function(){const p=document.createElement('div');p.id='tgp';p.className='pop';p.hidden=true;
 p.innerHTML='<div class="row"><b>Inserir tabela</b></div><div class="tgg" role="grid" aria-label="Escolha linhas e colunas">'+Array.from({length:TGR*TGC},(_,i)=>'<button class="tgc" data-tg="'+(Math.floor(i/TGC)+1)+'x'+(i%TGC+1)+'" aria-label="'+(Math.floor(i/TGC)+1)+' × '+(i%TGC+1)+'"></button>').join('')+'</div>'+
 '<div class="tgn"><label>Linhas <input id="tgr" type="number" min="1" max="100" value="3"></label><label>Colunas <input id="tgcn" type="number" min="1" max="30" value="3"></label><button id="tgok">Inserir</button></div><div class="tgsz" id="tgsz">3 × 3 (a 1.ª linha é o cabeçalho)</div><button id="tgmore">Mais opções (cores, bordas, alinhamento)…</button>';
 document.body.appendChild(p);
 const ft=$('#ft');if(ft){const b=document.createElement('button');b.id='tblbtn';b.title='Inserir tabela';b.setAttribute('aria-label','Inserir tabela');b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15M15 4.5v15"/></svg> Tabela';const at=ft.querySelector('[data-c="lk"]');if(at)at.before(b);else ft.appendChild(b)}})();
let TGK=null;
function tgShow(anchor){const p=$('#tgp'),r=anchor.getBoundingClientRect();p.hidden=false;const w=p.offsetWidth||300,h=p.offsetHeight||360;p.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';p.style.top=(r.bottom+h+8>innerHeight?Math.max(8,r.top-h-6):r.bottom+6)+'px';tgHi(3,3)}
function tgHi(r,c){document.querySelectorAll('#tgp .tgc').forEach(b=>{const[a,d]=b.dataset.tg.split('x').map(Number);b.classList.toggle('on',a<=r&&d<=c)});$('#tgr').value=r;$('#tgcn').value=c;$('#tgsz').textContent=r+' × '+c+' (a 1.ª linha é o cabeçalho)'}
function tgInsert(r,c){r=Math.max(1,Math.min(100,r|0||1));c=Math.max(1,Math.min(30,c|0||1));$('#tgp').hidden=true;
 if(isR()){const pv=$('#pv');if(TGK){const s=getSelection();s.removeAllRanges();s.addRange(TGK)}else pv.focus()}else{const ed=$('#ed');if(TGK&&TGK.ed!=null){const tv=ed.value,e2=tv.indexOf('\n',TGK.ed),pz=e2<0?tv.length:e2;ed.setSelectionRange(pz,pz)}}
 TE.el=null;TE.loc=null;TE.m=tblNew(r,c);applyTable();toast('Tabela '+r+' × '+c+' inserida')}
function tgKeep(){if(isR()){const s=getSelection();TGK=s.rangeCount&&$('#pv').contains(s.anchorNode)?s.getRangeAt(0).cloneRange():null}else TGK={ed:$('#ed').selectionStart}}
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('#tblbtn'))e.preventDefault()},true);
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;let a;
 if(a=t.closest('#tblbtn,#at2')){e.stopImmediatePropagation();const pop=a.closest('.pop');if(pop)pop.hidden=true;tgKeep();tgShow(a.id==='at2'?$('[data-pop="im"]'):a)}
 else if(a=t.closest('#tgp .tgc')){const[r,c]=a.dataset.tg.split('x').map(Number);tgInsert(r,c)}
 else if(t.id==='tgok')tgInsert(+$('#tgr').value,+$('#tgcn').value);
 else if(t.id==='tgmore'){$('#tgp').hidden=true;openTable(null);TE.m=tblNew(+$('#tgr').value||3,+$('#tgcn').value||3);TE.m.rows[0]=TE.m.rows[0].map((_,i)=>String.fromCharCode(65+i%26));teRender()}
 else if(!t.closest('#tgp'))$('#tgp').hidden=true},true);
document.addEventListener('mouseover',e=>{const a=e.target.closest&&e.target.closest('#tgp .tgc');if(a){const[r,c]=a.dataset.tg.split('x').map(Number);tgHi(r,c)}});
document.addEventListener('input',e=>{if(e.target.id==='tgr'||e.target.id==='tgcn'){const r=Math.min(100,+$('#tgr').value||1),c=Math.min(30,+$('#tgcn').value||1);document.querySelectorAll('#tgp .tgc').forEach(b=>{const[a,d]=b.dataset.tg.split('x').map(Number);b.classList.toggle('on',a<=r&&d<=c)});$('#tgsz').textContent=r+' × '+c+' (a 1.ª linha é o cabeçalho)'}});
document.addEventListener('keydown',e=>{if((e.target.id==='tgr'||e.target.id==='tgcn')&&e.key==='Enter'){e.preventDefault();tgInsert(+$('#tgr').value,+$('#tgcn').value)}else if(e.key==='Escape')$('#tgp').hidden=true});
/* ocultar controles ativos da tabela (delegado para #tgg/#tgbar em NEW32) */
function tqHide(){document.querySelectorAll('.tb.tqon').forEach(x=>x.classList.remove('tqon'));if(window.__tg&&window.__tg.hide)window.__tg.hide()}
/* editor completo: linhas e colunas digitáveis */
(function(){[['ter','tern',100],['tecn','tecnn',30]].forEach(([sp,id,mx])=>{const s=$('#'+sp);if(!s)return;const i=document.createElement('input');i.type='number';i.min=1;i.max=mx;i.id=id;i.className='ten';i.setAttribute('aria-label',sp==='ter'?'Linhas':'Colunas');s.after(i);s.hidden=true})})();
const _teRender=teRender;teRender=function(){_teRender.apply(this,arguments);const m=TE.m;if(!m)return;const a=$('#tern'),b=$('#tecnn');if(a&&document.activeElement!==a)a.value=m.rows.length;if(b&&document.activeElement!==b)b.value=m.rows[0].length};
document.addEventListener('change',e=>{const t=e.target;if((t.id!=='tern'&&t.id!=='tecnn')||!TE.m)return;
 if(t.id==='tern'){const v=Math.max(1,Math.min(100,+t.value||1));teMut(m=>{while(m.rows.length<v)m.rows.push(Array(m.rows[0].length).fill(''));m.rows.length=v})}
 else{const v=Math.max(1,Math.min(30,+t.value||1));teMut(m=>{const n=m.rows[0].length;if(v>n){m.rows.forEach(r=>{while(r.length<v)r.push('')});while(m.al.length<v){m.al.push('');m.cb.push('')}}else{m.rows.forEach(r=>r.length=v);m.al.length=v;m.cb.length=v}normW(m)})}});
document.addEventListener('keydown',e=>{if((e.target.id==='tern'||e.target.id==='tecnn')&&e.key==='Enter'){e.preventDefault();e.target.dispatchEvent(new Event('change',{bubbles:true}))}});
Object.assign(EN,{"Inserir tabela":"Insert table","Linhas":"Rows","Colunas":"Columns","Inserir":"Insert","Mais opções (cores, bordas, alinhamento)…":"More options (colors, borders, alignment)…","Tabela":"Table","+ Linha":"+ Row","+ Coluna":"+ Column","− Linha":"− Row","− Coluna":"− Column","Editar…":"Edit…","Inserir linha abaixo":"Insert row below","Inserir coluna à direita":"Insert column to the right","Excluir esta linha":"Delete this row","Excluir esta coluna":"Delete this column","Cores, bordas, alinhamento e largura":"Colors, borders, alignment and width","Escolha linhas e colunas":"Choose rows and columns","Não foi possível alterar esta tabela":"Could not change this table"});
ENR.push([/^(\d+) × (\d+) \(a 1\.ª linha é o cabeçalho\)$/,'$1 × $2 (the first row is the header)'],[/^Tabela (\d+) × (\d+) inserida$/,'$1 × $2 table inserted']);
/* escrever direto nas células (modo Escrita) */
const cellPos=cell=>{const tb=cell.closest('.tb'),tr=cell.parentNode,inHead=!!cell.closest('thead'),nh=!!tb.querySelector('table.tbl-nh');return{tb,ri:inHead?0:[...tr.parentNode.children].indexOf(tr)+(nh?0:1),ci:[...tr.children].indexOf(cell)}};
const cellAt=(tb,ri,ci)=>{const nh=!!tb.querySelector('table.tbl-nh'),tr=!nh&&ri===0?tb.querySelector('thead tr'):tb.querySelectorAll('tbody tr')[ri-(nh?0:1)];return tr&&tr.children[ci]};
function cellsEditable(){if(!isR())return;document.querySelectorAll(':is(#pv,.cmw-c) .tb').forEach(tb=>{if(tb.dataset.src===undefined)return;tb.querySelectorAll('td,th').forEach(c=>{c.contentEditable='true';c.classList.add('tce')})})}
const _richPrep=richPrep;richPrep=function(){_richPrep.apply(this,arguments);cellsEditable()};
function tbWrite(tb,f){const n=cur();if(!n)return false;const src=tb.dataset.src,m=tblParse(src);f(m);const nw=tblMd(m),b=n.body.indexOf(src);if(b<0)return false;n.body=n.body.slice(0,b)+nw+n.body.slice(b+src.length);tb.dataset.src=nw;n.updated=now();$('#ed').value=n.body;save();return true}
document.addEventListener('focusin',e=>{const c=e.target.closest&&e.target.closest(':is(#pv,.cmw-c) .tb .tce');if(!c||!isR())return;const{tb,ri,ci}=cellPos(c),m=tblParse(tb.dataset.src),v=(m.rows[ri]||[])[ci]||'';if(c.textContent!==v)c.textContent=v;c.classList.add('tcef')});
document.addEventListener('focusout',e=>{const c=e.target.closest&&e.target.closest(':is(#pv,.cmw-c) .tb .tce');if(!c)return;c.classList.remove('tcef');const{tb,ri,ci}=cellPos(c),m=tblParse(tb.dataset.src);c.innerHTML=tbCellHtml((m.rows[ri]||[])[ci]||'',null)});
document.addEventListener('input',e=>{const c=e.target.closest&&e.target.closest(':is(#pv,.cmw-c) .tb .tce');if(!c)return;e.stopImmediatePropagation();const{tb,ri,ci}=cellPos(c),v=tbCellEditToRaw(c.innerText);tbWrite(tb,m=>{if(m.rows[ri])m.rows[ri][ci]=v})},true);
function cellGo(tb,ri,ci,add){const idx=[...document.querySelectorAll(':is(#pv,.cmw-c) .tb')].indexOf(tb);if(add){tbWrite(tb,m=>m.rows.push(Array(m.rows[0].length).fill('')));renderPV();tb=document.querySelectorAll(':is(#pv,.cmw-c) .tb')[idx]}const c=tb&&cellAt(tb,ri,ci);if(c){c.focus();const r=document.createRange();r.selectNodeContents(c);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}}
document.addEventListener('keydown',e=>{const c=e.target.closest&&e.target.closest(':is(#pv,.cmw-c) .tb .tce');if(!c)return;const{tb,ri,ci}=cellPos(c),m=tblParse(tb.dataset.src),R=m.rows.length,C=m.rows[0].length;
 if(e.key==='Enter'&&e.shiftKey){e.preventDefault();e.stopImmediatePropagation();document.execCommand('insertText',false,'\n')}
 else if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();cellGo(tb,ri+1,ci,ri+1>=R)}
 else if(e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();if(e.shiftKey){if(ci>0)cellGo(tb,ri,ci-1);else if(ri>0)cellGo(tb,ri-1,C-1)}else{if(ci<C-1)cellGo(tb,ri,ci+1);else cellGo(tb,ri+1,0,ri+1>=R)}}
 else if(e.key==='ArrowDown'&&ri<R-1){e.preventDefault();cellGo(tb,ri+1,ci)}else if(e.key==='ArrowUp'&&ri>0){e.preventDefault();cellGo(tb,ri-1,ci)}
 else if(e.key==='Escape'){c.blur()}},true);
/*NEW7-END*/
/*NEW8-START*/
/* ===== Quadro Kanban independente (bloco ```kanban) ===== */
const KBC={red:'#e5484d',orange:'#f76b15',yellow:'#f5c518',green:'#30a46c',teal:'#12a594',blue:'#3e63dd',purple:'#8e4ec6',pink:'#d6409f',gray:'#8b8d98'};
const KBCN={red:'Vermelho',orange:'Laranja',yellow:'Amarelo',green:'Verde',teal:'Turquesa',blue:'Azul',purple:'Roxo',pink:'Rosa',gray:'Cinza'};
function kbParse(lines){const cols=[];let cd=null;for(const l of lines){let m;
 if(m=l.match(/^##\s+(.*?)(?:\s+\{\.(\w+)\})?\s*$/)){cols.push({t:m[1],c:m[2]||'',cards:[]});cd=null}
 else if(m=l.match(/^\s*[-*]\s\[( |x|X)\]\s?(.*)$/)){if(!cols.length)cols.push({t:'A fazer',c:'',cards:[]});let t=m[2],c='';const cm=t.match(/\s*\{\.(\w+)\}\s*$/);if(cm){c=cm[1];t=t.slice(0,cm.index)}cd={t:t.trim(),done:m[1]!==' ',c,d:''};cols[cols.length-1].cards.push(cd)}
 else if(cd&&/^\s{2,}\S/.test(l))cd.d+=(cd.d?'\n':'')+l.replace(/^\s{2}/,'')}
 return cols}
function kbSer(cols){const o=[];cols.forEach(c=>{o.push('## '+c.t.replace(/\n/g,' ')+(c.c?' {.'+c.c+'}':''));c.cards.forEach(k=>{o.push('- ['+(k.done?'x':' ')+'] '+k.t.replace(/\n/g,' ')+(k.c?' {.'+k.c+'}':''));if(k.d)k.d.split('\n').forEach(x=>o.push('  '+x))})});return o}
function kbCard(k,ci,ki){const m=k.t.match(REM),due=m?m[2]+(m[3]?' '+m[3]:''):'',td=iso(new Date()),st=m?(m[2]<td?'late':m[2]===td?'today':''):'';const title=k.t.replace(REM,'$1').replace(/(^|\s)#[\p{L}\w-]+/gu,'').trim(),tags=(k.t.match(/(?:^|\s)#([\p{L}\w-]+)/gu)||[]).map(x=>x.trim());
 return'<div class="kbk'+(k.done?' done':'')+'" draggable="true" data-kc="'+ci+'" data-kk="'+ki+'"'+(k.c&&KBC[k.c]?' style="--kbc:'+KBC[k.c]+'"':'')+'><label class="kbx" title="Concluído"><input type="checkbox" data-kbdone'+(k.done?' checked':'')+'></label><div class="kbt">'+inl(title||'(sem título)')+'</div>'+
 ((due||tags.length||k.d)?'<div class="kbm">'+(due?'<span class="due '+st+'">@'+esc(due)+'</span>':'')+tags.map(t=>'<span class="tg" data-t="'+esc(t.slice(1))+'">'+esc(t)+'</span>').join('')+(k.d?'<span class="kbd" title="Tem descrição">☰</span>':'')+'</div>':'')+'</div>'}
function kbBlk(lines,s0,src){const cols=kbParse(lines);
 return'<div class="kbb" contenteditable="false" data-ds="'+s0+'" data-dn="'+lines.length+'" data-src="'+esc(src)+'"><div class="kbbar"><b>Quadro</b><small class="mu">'+cols.reduce((a,c)=>a+c.cards.length,0)+' cartões</small><span class="sp"></span><button data-kbaddcol>+ Coluna</button></div><div class="kbcols">'+
 cols.map((c,ci)=>'<div class="kbcol" data-kc="'+ci+'"'+(c.c&&KBC[c.c]?' style="--kbc:'+KBC[c.c]+'"':'')+'><div class="kbch" draggable="true" data-kcol="'+ci+'"><span class="kbdot"></span><b class="kbct">'+esc(c.t)+'</b><small>'+c.cards.length+'</small><button class="kbmenu" data-kbcm="'+ci+'" aria-label="Opções da coluna">⋯</button></div><div class="kbl" data-kc="'+ci+'">'+c.cards.map((k,ki)=>kbCard(k,ci,ki)).join('')+'</div><button class="kbadd" data-kbadd="'+ci+'">+ Adicionar cartão</button></div>').join('')+
 (cols.length?'':'<p class="mu" style="padding:12px">Quadro vazio. Use “+ Coluna” para começar.</p>')+'</div></div>'}
function kbGet(el){const L=(el.dataset.src||'').split('\n');return kbParse(L.slice(1,-1))}
function kbPut(el,cols,keep){const n=cur();if(!n)return;if(isR())richSync();const src=el.dataset.src,nw='```kanban\n'+kbSer(cols).join('\n')+(cols.length?'\n':'')+'```',b=n.body.indexOf(src);if(b<0){toast('Não foi possível salvar o quadro');return}
 document.querySelectorAll('.cm-blk').forEach(x=>{x._own=0});
 n.body=n.body.slice(0,b)+nw+n.body.slice(b+src.length);n.updated=now();$('#ed').value=n.body;save();const idx=[...document.querySelectorAll(':is(#pv,.cmw-c) .kbb')].indexOf(el),sx=el.querySelector('.kbcols').scrollLeft;renderPV();const ne=document.querySelectorAll(':is(#pv,.cmw-c) .kbb')[idx];if(ne){ne.querySelector('.kbcols').scrollLeft=sx;if(keep)keep(ne)}}
function kbNew(){const n=mk(UI.lang==='en'?'Kanban board':'Quadro Kanban',view.t==='f'?view.f:'','# '+(UI.lang==='en'?'Kanban board':'Quadro Kanban')+'\n\n```kanban\n## A fazer\n## Fazendo\n## Feito\n```\n');n.props={fullw:'1'};S.notes.unshift(n);persistNew(n);save();openId(n.id);if(window.setEditorMode)setEditorMode('view')}
function kbInsert(){const blk='\n```kanban\n## A fazer\n## Fazendo\n## Feito\n```\n';if(isR()){const n=cur();richSync();n.body=n.body.replace(/\s*$/,'\n')+blk;n.updated=now();$('#ed').value=n.body;save();renderPV()}else{const ed=$('#ed'),p=ed.selectionStart;ed.setRangeText(blk,p,p,'end');ed.dispatchEvent(new Event('input'))}}
/* editor de cartão */
let KBE=null;
function kbEdit(el,ci,ki){const cols=kbGet(el),k=cols[ci]&&cols[ci].cards[ki];if(!k)return;const m=k.t.match(REM),title=k.t.replace(REM,'$1').trim();KBE={el,ci,ki};
 modal('kbm','<div class="teh"><b>Cartão</b><button data-kbx aria-label="Fechar">×</button></div><label class="kbf">Título<input id="kbt" value="'+esc(title)+'" placeholder="O que precisa ser feito? Use #tag"></label>'+
 '<label class="kbf">Descrição<textarea id="kbd" rows="5" placeholder="Detalhes, links @[nota], listas…">'+esc(k.d)+'</textarea></label>'+
 '<div class="kbrow"><label class="kbf">Data<input id="kbdt" type="date" value="'+(m?m[2]:'')+'"></label><label class="kbf">Hora<input id="kbhr" type="time" value="'+(m&&m[3]?m[3].padStart(5,'0'):'')+'"></label><label class="kbf">Coluna<select id="kbcol">'+cols.map((c,i)=>'<option value="'+i+'"'+(i===ci?' selected':'')+'>'+esc(c.t)+'</option>').join('')+'</select></label></div>'+
 '<div class="kbf">Cor<div class="kbsw">'+['',...Object.keys(KBC)].map(c=>'<button class="kbcs'+(c===k.c?' on':'')+'" data-kbcol="'+c+'" style="background:'+(KBC[c]||'transparent')+'" title="'+(c?KBCN[c]:'Sem cor')+'" aria-label="'+(c?KBCN[c]:'Sem cor')+'">'+(c?'':'✕')+'</button>').join('')+'</div></div>'+
 '<label class="kbchk"><input type="checkbox" id="kbdn"'+(k.done?' checked':'')+'> Concluído</label>'+
 '<div class="kbft"><button id="kbdel" class="dng">Excluir cartão</button><button id="kbnote" title="Cria uma nota com a descrição e liga o cartão a ela">Transformar em nota</button><span class="sp"></span><button id="kbok" class="pri">Salvar</button></div>');
 setTimeout(()=>{const i=$('#kbt');i&&i.focus()},0)}
function kbSaveEdit(extra){if(!KBE)return;const{el,ci,ki}=KBE,cols=kbGet(el),k=cols[ci]&&cols[ci].cards[ki];if(!k)return;
 let t=$('#kbt').value.replace(REM,'$1').trim();const d=$('#kbdt').value,h=$('#kbhr').value;if(d)t+=' @'+d+(h?' '+h:'');k.t=t;k.d=$('#kbd').value.replace(/\r/g,'').replace(/\s+$/,'');k.done=$('#kbdn').checked;const on=document.querySelector('#kbm .kbcs.on');k.c=on?on.dataset.kbcol:'';
 if(extra)extra(k,cols);const to=+$('#kbcol').value;if(to!==ci){cols[ci].cards.splice(ki,1);cols[to].cards.push(k)}$('#kbm').hidden=true;KBE=null;kbPut(el,cols)}
/* cliques */
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;let a,el=t.closest('.kbb');
 if(t.closest('#kbm')){
  if(t.closest('[data-kbx]')){$('#kbm').hidden=true;KBE=null}
  else if(a=t.closest('.kbcs')){document.querySelectorAll('#kbm .kbcs').forEach(x=>x.classList.toggle('on',x===a))}
  else if(t.id==='kbok')kbSaveEdit();
  else if(t.id==='kbdel'){if(t.dataset.c){const{el,ci,ki}=KBE,cols=kbGet(el);cols[ci].cards.splice(ki,1);$('#kbm').hidden=true;KBE=null;kbPut(el,cols)}else{t.dataset.c=1;t.textContent='Confirmar exclusão?'}}
  else if(t.id==='kbnote'){kbSaveEdit((k,cols)=>{const title=k.t.replace(REM,'$1').replace(/(^|\s)#[\p{L}\w-]+/gu,'').replace(/@\[[^\]]*\]/g,'').trim()||'Cartão';let nt=S.notes.find(x=>x.title.toLowerCase()===title.toLowerCase());
   if(!nt){nt=mk(title,cur().folder,'# '+title+'\n\n'+(k.d||'')+'\n');S.notes.unshift(nt);persistNew(nt)}if(!/@\[/.test(k.t))k.t='@['+nt.title+']'+k.t.slice(title.length);toast('Nota criada e ligada ao cartão','Abrir',()=>openId(nt.id))})}
  else if(t.id==='kbm'){$('#kbm').hidden=true;KBE=null}
  return}
 if(!el||!t.closest('#pv,.cmw-c'))return;
 if(document.body.dataset.m==='read'&&!t.closest('[data-kbdone],.kbx,.wl,.tg')){e.stopImmediatePropagation();return}
 if(t.matches('[data-kbdone]')){e.stopImmediatePropagation();const a2=t.closest('.kbk'),cols=kbGet(el),k=cols[+a2.dataset.kc].cards[+a2.dataset.kk];k.done=t.checked;kbPut(el,cols)}
 else if(t.closest('.kbx')){e.stopImmediatePropagation()}
 else if(a=t.closest('[data-kbadd]')){e.stopImmediatePropagation();const ci=+a.dataset.kbadd;a.outerHTML='<div class="kbin"><textarea class="kbni" data-kc="'+ci+'" rows="2" placeholder="Título do cartão (Enter adiciona, Esc fecha)"></textarea></div>';const i=el.querySelector('.kbni');i&&i.focus()}
 else if(t.closest('[data-kbaddcol]')){e.stopImmediatePropagation();const cols=kbGet(el);cols.push({t:'Nova coluna',c:'',cards:[]});kbPut(el,cols,ne=>{const h=ne.querySelectorAll('.kbct');kbRename(ne,h.length-1)})}
 else if(a=t.closest('[data-kbcm]')){e.stopImmediatePropagation();const ci=+a.dataset.kbcm,cols=kbGet(el),m=$('#xm');KBE={el,ci,menu:1};
  m.innerHTML='<button data-kbm="ren">Renomear</button><div class="row"><b>Cor</b><div class="kbsw">'+['',...Object.keys(KBC)].map(c=>'<button class="kbcs'+(c===cols[ci].c?' on':'')+'" data-kbmc="'+c+'" style="background:'+(KBC[c]||'transparent')+'" title="'+(c?KBCN[c]:'Sem cor')+'">'+(c?'':'✕')+'</button>').join('')+'</div></div>'+(ci>0?'<button data-kbm="l">← Mover para a esquerda</button>':'')+(ci<cols.length-1?'<button data-kbm="r">Mover para a direita →</button>':'')+'<button data-kbm="sort">Ordenar por data</button><button data-kbm="clr">Arquivar concluídos</button><button data-kbm="del" class="dng">Excluir coluna</button>';
  const r=a.getBoundingClientRect();m.style.left=Math.min(r.left,innerWidth-240)+'px';m.style.top=(r.bottom+4)+'px';m.hidden=false}
 else if(a=t.closest('.kbct')){e.stopImmediatePropagation();kbRename(el,+a.closest('.kbch').dataset.kcol)}
 else if(a=t.closest('.kbk')){if(t.closest('.wl,.tg'))return;e.stopImmediatePropagation();kbEdit(el,+a.dataset.kc,+a.dataset.kk)}
 else e.stopImmediatePropagation()},true);
document.addEventListener('click',e=>{const t=e.target;if(!t.dataset||!KBE||!KBE.menu)return;const{el,ci}=KBE;let cols;
 if(t.dataset.kbm){$('#xm').hidden=true;cols=kbGet(el);const k=t.dataset.kbm;
  if(k==='ren'){KBE=null;kbRename(el,ci);return}
  if(k==='l'||k==='r'){const j=ci+(k==='l'?-1:1);[cols[ci],cols[j]]=[cols[j],cols[ci]]}
  else if(k==='sort'){const dk=c=>{const m=c.t.match(REM);return m?m[2]+(m[3]||''):'9999'};cols[ci].cards.sort((a,b)=>dk(a).localeCompare(dk(b)))}
  else if(k==='clr'){const done=cols[ci].cards.filter(x=>x.done);if(!done.length){toast('Nada concluído nesta coluna');KBE=null;return}cols[ci].cards=cols[ci].cards.filter(x=>!x.done);let ar=cols.find(c=>/^arquivo|^archive/i.test(c.t));if(!ar){ar={t:'Arquivo',c:'gray',cards:[]};cols.push(ar)}ar.cards.push(...done)}
  else if(k==='del'){if(cols[ci].cards.length&&!t.dataset.c2){t.dataset.c2=1;$('#xm').hidden=false;t.textContent='Excluir com '+cols[ci].cards.length+' cartão(ões)?';return}cols.splice(ci,1)}
  KBE=null;kbPut(el,cols)}
 else if(t.dataset.kbmc!==undefined){$('#xm').hidden=true;cols=kbGet(el);cols[ci].c=t.dataset.kbmc;KBE=null;kbPut(el,cols)}},true);
function kbRename(el,ci){const h=el.querySelectorAll('.kbch')[ci];if(!h)return;const b=h.querySelector('.kbct'),i=document.createElement('input');i.className='kbri';i.value=b.textContent;b.replaceWith(i);i.focus();i.select();let done=0;
 const ok=()=>{if(done)return;done=1;const v=i.value.trim();if(!v){renderPV();return}const cols=kbGet(el);if(cols[ci]&&cols[ci].t!==v){cols[ci].t=v;kbPut(el,cols)}else renderPV()};
 i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();ok()}else if(e.key==='Escape'){done=1;renderPV()}});i.addEventListener('blur',ok)}
document.addEventListener('keydown',e=>{const t=e.target;
 if(t.classList&&t.classList.contains('kbni')){e.stopImmediatePropagation();if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();const v=t.value.trim();if(!v)return;const el=t.closest('.kbb'),ci=+t.dataset.kc,cols=kbGet(el);cols[ci].cards.push({t:v,d:'',c:'',done:false});kbPut(el,cols,ne=>{const b=ne.querySelector('[data-kbadd="'+ci+'"]');if(b)b.click()})}else if(e.key==='Escape'){renderPV()}}
 else if(t.closest&&t.closest('#kbm')){if(e.key==='Enter'&&(t.id==='kbt'||(e.ctrlKey||e.metaKey))){e.preventDefault();kbSaveEdit()}else if(e.key==='Escape'){$('#kbm').hidden=true;KBE=null}}},true);
['input','beforeinput'].forEach(k=>document.addEventListener(k,e=>{if(e.target.closest&&e.target.closest(':is(#pv,.cmw-c) .kbb'))e.stopImmediatePropagation()},true));
/* arrastar cartões e colunas */
let KBD=null;
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest(':is(#pv,.cmw-c) .kbk,:is(#pv,.cmw-c) .kbch');if(!c)return;e.stopImmediatePropagation();if(document.body.dataset.m==='read'){e.preventDefault();return}const el=c.closest('.kbb');
 if(c.classList.contains('kbk'))KBD={el,k:'card',ci:+c.dataset.kc,ki:+c.dataset.kk,node:c};else KBD={el,k:'col',ci:+c.dataset.kcol,node:c.closest('.kbcol')};
 e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','kb');setTimeout(()=>KBD&&KBD.node.classList.add('kbdrag'),0)},true);
document.addEventListener('dragend',()=>{if(KBD){KBD.node.classList.remove('kbdrag');KBD=null}document.querySelectorAll('.kbph').forEach(x=>x.remove());document.querySelectorAll('.kbcol.kbov').forEach(x=>x.classList.remove('kbov'))});
function kbSlot(list,y){const ks=[...list.querySelectorAll('.kbk:not(.kbdrag)')];let i=ks.findIndex(k=>{const r=k.getBoundingClientRect();return y<r.top+r.height/2});return i<0?ks.length:i}
document.addEventListener('dragover',e=>{if(!KBD)return;const col=e.target.closest&&e.target.closest('.kbcol');if(!col||col.closest('.kbb')!==KBD.el)return;e.preventDefault();
 if(KBD.k==='card'){const list=col.querySelector('.kbl'),i=kbSlot(list,e.clientY);let ph=document.querySelector('.kbph');if(!ph){ph=document.createElement('div');ph.className='kbph'}const ks=[...list.querySelectorAll('.kbk:not(.kbdrag)')];if(ks[i])list.insertBefore(ph,ks[i]);else list.appendChild(ph)}
 else{document.querySelectorAll('.kbcol.kbov').forEach(x=>x!==col&&x.classList.remove('kbov'));col.classList.add('kbov')}},true);
document.addEventListener('drop',e=>{if(!KBD)return;const col=e.target.closest&&e.target.closest('.kbcol');if(!col||col.closest('.kbb')!==KBD.el)return;e.preventDefault();e.stopImmediatePropagation();const d=KBD,cols=kbGet(d.el),to=+col.dataset.kc;
 if(d.k==='card'){const i=kbSlot(col.querySelector('.kbl'),e.clientY),[k]=cols[d.ci].cards.splice(d.ki,1);let j=i;if(to===d.ci&&d.ki<i)j=i;cols[to].cards.splice(Math.min(j,cols[to].cards.length),0,k)}
 else if(to!==d.ci){const[c]=cols.splice(d.ci,1);cols.splice(to,0,c)}
 KBD=null;kbPut(d.el,cols)},true);
/* integração: lembretes/calendário, menu Inserir, paleta, pasta inteligente */
const _tasksDue=tasksDue;tasksDue=function(n){const o=_tasksDue(n);if(!n.body.includes('```kanban'))return o;const L=n.body.split('\n');let i=0;
 while(i<L.length){if(/^```kanban/.test(L[i])){const s0=i;i++;const c=[];while(i<L.length&&!/^```/.test(L[i]))c.push(L[i++]);kbParse(c).forEach(col=>col.cards.forEach(k=>{const m=k.t.match(REM);if(m)o.push({n,i:s0,done:k.done||/^(feito|conclu|done|arquivo)/i.test(col.t),d:m[2],h:m[3]||'',txt:plain(k.t.replace(REM,'$1')).trim()})}))}i++}return o};
SM.push(['skb','Quadros',n=>n.body.includes('```kanban')]);
(function(){const ad=$('#adi');if(ad){const b=document.createElement('button');b.id='akb';b.textContent='Quadro Kanban';ad.after(b)}
 const nn=$('#tpl');})();
document.addEventListener('click',e=>{if(e.target.id==='akb'){const p=e.target.closest('.pop');if(p)p.hidden=true;kbInsert()}else if(e.target.id==='kbnew'){const p=e.target.closest('.pop');if(p)p.hidden=true;kbNew()}});
const _renderTpl=typeof renderTpl==='function'?renderTpl:null;if(_renderTpl){renderTpl=function(){_renderTpl.apply(this,arguments);const l=$('#tpl');if(l&&!l.querySelector('#kbnew'))l.insertAdjacentHTML('afterbegin','<button id="kbnew">Novo quadro Kanban</button>')};try{renderTpl()}catch(e){}}
const _CMDS6=CMDS;CMDS=()=>_CMDS6().concat([['Novo quadro Kanban',()=>kbNew()],['Inserir quadro Kanban nesta nota',()=>kbInsert()]]);

/* ===== Fotos: redimensionar e recortar ===== */
let IMS=null;
(function(){const b=document.createElement('div');b.id='imb';b.hidden=true;b.innerHTML='<button data-im="25">25%</button><button data-im="50">50%</button><button data-im="75">75%</button><button data-im="100">100%</button><button data-im="auto" title="Tamanho natural">Original</button><span class="imsep"></span><button data-im="crop">✂ Recortar</button><button data-im="rot" title="Girar 90°">⟳ Girar</button><button data-im="rest" title="Voltar à foto antes do recorte">Desfazer recorte</button><span class="imsz"></span>';document.body.appendChild(b);
 const f=document.createElement('div');f.id='imf';f.hidden=true;f.innerHTML='<span class="imh" data-h="se"></span><span class="imh" data-h="e"></span>';document.body.appendChild(f)})();
function imgIdx(img){const a=img.dataset.a;return[...document.querySelectorAll(':is(#pv,.cmw-c) img[data-a]')].filter(x=>!x.closest('.emb')&&x.dataset.a===a).indexOf(img)}
function imgRewrite(a,idx,fn){const n=cur();if(!n)return false;if(isR())richSync();const re=new RegExp('!\\[([^\\]|]*)(?:\\|(\\d{1,4}))?\\]\\(assets\\/'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:\\s+"orig:([^"\\s]+)")?\\)','g');let k=-1,hit=false;
 n.body=n.body.replace(re,(m,al,w,o)=>{k++;if(k!==Math.max(0,idx))return m;hit=true;const r=fn({al,w:w||'',a,o:o||''});return'!['+r.al+(r.w?'|'+r.w:'')+'](assets/'+r.a+(r.o?' "orig:'+r.o+'"':'')+')'});
 if(!hit)return false;n.updated=now();$('#ed').value=n.body;save();return true}
function imSel(img){IMS={img,a:img.dataset.a,idx:imgIdx(img)};imPos();$('#imb').hidden=false;$('#imf').hidden=false;$('#imb [data-im="rest"]').hidden=!img.dataset.o}
function imOff(){IMS=null;$('#imb').hidden=true;$('#imf').hidden=true}
function imPos(){if(!IMS)return;const img=IMS.img;if(!document.body.contains(img)){const nw=[...document.querySelectorAll(':is(#pv,.cmw-c) img[data-a]')].filter(x=>!x.closest('.emb')&&x.dataset.a===IMS.a)[Math.max(0,IMS.idx)];if(!nw){imOff();return}IMS.img=nw}
 const r=IMS.img.getBoundingClientRect(),f=$('#imf'),b=$('#imb');Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 b.style.left=Math.max(8,Math.min(r.left,innerWidth-b.offsetWidth-8))+'px';b.style.top=(r.top>60?r.top-b.offsetHeight-6:Math.min(innerHeight-50,r.bottom+6))+'px';b.querySelector('.imsz').textContent=Math.round(r.width)+' px'}
document.addEventListener('scroll',()=>{if(IMS)imPos()},true);window.addEventListener('resize',()=>{if(IMS)imPos()});
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;if(t.closest('#imb,#imf,#imc'))return;const img=t.closest(':is(#pv,.cmw-c) img[data-a]');
 if(img&&!img.closest('.emb')&&document.body.dataset.m!=='read'){e.stopImmediatePropagation();imSel(img)}else if(IMS)imOff()},true);
const imApplyW=w=>{if(!IMS)return;const{a,idx}=IMS;if(imgRewrite(a,idx,r=>({...r,w:w?String(Math.max(40,Math.round(w))):''}))){renderPV();setTimeout(imPos,30)}};
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-im]');if(!t||!IMS)return;e.stopImmediatePropagation();const k=t.dataset.im,img=IMS.img;
 if(/^\d+$/.test(k)){const box=img.closest('#pv,.cmw-c').getBoundingClientRect(),pw=Math.min(box.width-48,parseFloat(getComputedStyle(pvBox()).getPropertyValue('--pw'))||box.width-48);imApplyW(pw*+k/100)}
 else if(k==='auto')imApplyW(0);else if(k==='crop')imCrop(img);else if(k==='rot')imRotate(img);
 else if(k==='rest'&&img.dataset.o){const o=img.dataset.o;if(imgRewrite(IMS.a,IMS.idx,r=>({...r,a:o,o:''}))){IMS.a=o;renderPV();setTimeout(imPos,60);toast('Foto original restaurada')}}},true);
/* arrastar a alça */
let IMR=null;
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('#imf .imh');if(!h||!IMS)return;e.preventDefault();e.stopImmediatePropagation();const r=IMS.img.getBoundingClientRect();IMR={x:e.clientX,w:r.width,h:r.height};h.setPointerCapture(e.pointerId)},true);
document.addEventListener('pointermove',e=>{if(!IMR||!IMS)return;e.stopImmediatePropagation();const w=Math.max(40,IMR.w+e.clientX-IMR.x),max=pvBox().clientWidth-24;IMS.img.style.width=Math.min(w,max)+'px';IMS.img.style.maxWidth='none';imPos()},true);
document.addEventListener('pointerup',e=>{if(!IMR||!IMS)return;e.stopImmediatePropagation();IMR=null;imApplyW(parseFloat(IMS.img.style.width))},true);
/* recorte */
async function imBlob(img){const b=await getA(img.dataset.a);return b}
function imName(a,suf){const ext=/\.(jpe?g)$/i.test(a)?'jpg':'png';return a.replace(/(-crop|-rot)-[a-z0-9]+(?=\.)/,'').replace(/\.[^.]+$/,'')+'-'+suf+'-'+Date.now().toString(36)+'.'+ext}
async function imSave(canvas,img,suf){const a=img.dataset.a,isJ=/\.(jpe?g)$/i.test(a),blob=await new Promise(r=>canvas.toBlob(r,isJ?'image/jpeg':'image/png',.92)),name=imName(a,suf);await putA(name,blob);
 const orig=img.dataset.o||a;if(imgRewrite(a,IMS?IMS.idx:imgIdx(img),r=>({...r,a:name,o:orig}))){if(IMS)IMS.a=name;renderPV();setTimeout(imPos,80)}}
async function imRotate(img){try{const u=img.src,im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});const c=document.createElement('canvas');c.width=im.naturalHeight;c.height=im.naturalWidth;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(im,0,0);await imSave(c,img,'rot')}catch(e){toast('Não foi possível girar a foto')}}
let IMC=null;
function imCrop(img){const u=img.src;if(!u){toast('A foto ainda não carregou');return}
 const m=modal('imc','<div class="teh"><b>Recortar foto</b><button data-imx aria-label="Fechar">×</button></div><div class="imcr"><span class="mu">Proporção</span>'+[['free','Livre'],['1','1:1'],['1.3333','4:3'],['1.7778','16:9'],['0.75','3:4'],['orig','Original']].map(([v,l])=>'<button data-imr="'+v+'"'+(v==='free'?' class="on"':'')+'>'+l+'</button>').join('')+'</div><div class="imcw"><div class="imcs"><img id="imci" src="'+u+'" alt="" draggable="false"><div class="imcb" id="imcb"><span data-ch="nw"></span><span data-ch="ne"></span><span data-ch="sw"></span><span data-ch="se"></span><span data-ch="n"></span><span data-ch="s"></span><span data-ch="w"></span><span data-ch="e"></span></div></div></div><div class="kbft"><small class="mu" id="imcz"></small><span class="sp"></span><button data-imx>Cancelar</button><button id="imcok" class="pri">Recortar</button></div>');
 const im=$('#imci');const init=()=>{const W=im.clientWidth,H=im.clientHeight;IMC={img,im,r:{x:W*.1,y:H*.1,w:W*.8,h:H*.8},ar:0};imcDraw()};if(im.complete)setTimeout(init,0);else im.onload=init}
function imcDraw(){if(!IMC)return;const b=$('#imcb'),r=IMC.r;Object.assign(b.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});const k=IMC.im.naturalWidth/IMC.im.clientWidth;$('#imcz').textContent=Math.round(r.w*k)+' × '+Math.round(r.h*k)+' px'}
function imcAr(ar){if(!IMC)return;IMC.ar=ar;if(!ar)return;const W=IMC.im.clientWidth,H=IMC.im.clientHeight,r=IMC.r;let w=r.w,h=w/ar;if(h>H){h=H;w=h*ar}if(w>W){w=W;h=w/ar}const cx=r.x+r.w/2,cy=r.y+r.h/2;r.w=w;r.h=h;r.x=Math.max(0,Math.min(W-w,cx-w/2));r.y=Math.max(0,Math.min(H-h,cy-h/2));imcDraw()}
let IMD=null;
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#imcb');if(!b||!IMC)return;e.preventDefault();IMD={h:e.target.dataset.ch||'m',x:e.clientX,y:e.clientY,r:{...IMC.r}};b.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!IMD||!IMC)return;const W=IMC.im.clientWidth,H=IMC.im.clientHeight,dx=e.clientX-IMD.x,dy=e.clientY-IMD.y,o=IMD.r,r=IMC.r,h=IMD.h,mn=24;
 if(h==='m'){r.x=Math.max(0,Math.min(W-o.w,o.x+dx));r.y=Math.max(0,Math.min(H-o.h,o.y+dy))}
 else{let x0=o.x,y0=o.y,x1=o.x+o.w,y1=o.y+o.h;if(h.includes('w'))x0=Math.max(0,Math.min(x1-mn,o.x+dx));if(h.includes('e'))x1=Math.min(W,Math.max(x0+mn,x1+dx));if(h.includes('n'))y0=Math.max(0,Math.min(y1-mn,o.y+dy));if(h.includes('s'))y1=Math.min(H,Math.max(y0+mn,y1+dy));
  if(IMC.ar){const ar=IMC.ar;let w=x1-x0,hh=y1-y0;if(h==='n'||h==='s'){w=hh*ar}else hh=w/ar;if(h.includes('w'))x0=x1-w;else x1=x0+w;if(h.includes('n'))y0=y1-hh;else y1=y0+hh;if(x0<0||y0<0||x1>W||y1>H)return}
  r.x=x0;r.y=y0;r.w=x1-x0;r.h=y1-y0}imcDraw()});
document.addEventListener('pointerup',()=>{IMD=null});
document.addEventListener('click',async e=>{const t=e.target;if(!t.closest||!t.closest('#imc'))return;
 if(t.closest('[data-imx]')||t.id==='imc'){$('#imc').hidden=true;IMC=null}
 else if(t.dataset.imr){document.querySelectorAll('#imc [data-imr]').forEach(x=>x.classList.toggle('on',x===t));const v=t.dataset.imr;imcAr(v==='free'?0:v==='orig'?IMC.im.naturalWidth/IMC.im.naturalHeight:+v)}
 else if(t.id==='imcok'){const C=IMC;if(!C)return;const k=C.im.naturalWidth/C.im.clientWidth,r=C.r,c=document.createElement('canvas');c.width=Math.max(1,Math.round(r.w*k));c.height=Math.max(1,Math.round(r.h*k));
  c.getContext('2d').drawImage(C.im,Math.round(r.x*k),Math.round(r.y*k),c.width,c.height,0,0,c.width,c.height);$('#imc').hidden=true;IMC=null;try{await imSave(c,C.img,'crop');toast('Foto recortada (a original continua guardada)')}catch(x){toast('Não foi possível recortar a foto')}}});
Object.assign(EN,{"Quadro":"Board","+ Coluna":"+ Column","Nova coluna":"New column","+ Adicionar cartão":"+ Add card","Título do cartão (Enter adiciona, Esc fecha)":"Card title (Enter adds, Esc closes)","Quadro vazio. Use “+ Coluna” para começar.":"Empty board. Use “+ Column” to start.","Cartão":"Card","Título":"Title","Descrição":"Description","Data":"Date","Hora":"Time","Coluna":"Column","Cor":"Color","Concluído":"Done","Excluir cartão":"Delete card","Transformar em nota":"Turn into note","Salvar":"Save","Confirmar exclusão?":"Confirm deletion?","Renomear":"Rename","← Mover para a esquerda":"← Move left","Mover para a direita →":"Move right →","Ordenar por data":"Sort by date","Arquivar concluídos":"Archive done","Excluir coluna":"Delete column","Quadros":"Boards","Quadro Kanban":"Kanban board","Novo quadro Kanban":"New Kanban board","Opções da coluna":"Column options","Tem descrição":"Has description","Nada concluído nesta coluna":"Nothing done in this column","Nota criada e ligada ao cartão":"Note created and linked to the card","Não foi possível salvar o quadro":"Could not save the board","Vermelho":"Red","Turquesa":"Teal","Roxo":"Purple","Recortar":"Crop","✂ Recortar":"✂ Crop","⟳ Girar":"⟳ Rotate","Girar 90°":"Rotate 90°","Desfazer recorte":"Undo crop","Voltar à foto antes do recorte":"Back to the photo before cropping","Tamanho natural":"Natural size","Recortar foto":"Crop photo","Proporção":"Aspect ratio","Livre":"Free","Cancelar":"Cancel","Foto original restaurada":"Original photo restored","Foto recortada (a original continua guardada)":"Photo cropped (the original is kept)","Não foi possível recortar a foto":"Could not crop the photo","Não foi possível girar a foto":"Could not rotate the photo","A foto ainda não carregou":"The photo has not loaded yet"});
ENR.push([/^(\d+) cartões$/,'$1 cards'],[/^Excluir com (\d+) cartão\(ões\)\?$/,'Delete with $1 card(s)?']);
/*NEW8-END*/
