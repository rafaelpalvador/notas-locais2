/*NEW-START*/
const DRE=/^\d{4}-\d{2}-\d{2}$/,DK=['date','data','due','prazo','created','criado'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pyaml=n=>Object.entries(n.props||{}).filter(([k])=>k&&!/[:\r\n]/.test(k)).map(([k,v])=>'\n'+k+': "'+yq(v)+'"').join('');
function noteDates(n){const d=Object.values(n.props||{}).map(v=>String(v).trim().slice(0,10)).filter(v=>DRE.test(v));return d.length?[...new Set(d)]:[(n.created||'').slice(0,10)].filter(v=>DRE.test(v))}
const loc=()=>UI.lang==='en'?'en-US':'pt-BR';
const fmtDay=d=>new Date(d+'T12:00:00').toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
/* propriedades */
function renderPr(){const n=cur(),el=$('#pr');if(!n){el.innerHTML='';return}favLabel();const p=n.props||{},ks=Object.keys(p).filter(k=>!RES.includes(k));
 el.innerHTML='<details class="prd"'+(ks.length?' open':'')+'><summary>Propriedades</summary><div class="prl">'+ks.map(k=>'<div class="prr"><input class="pk u" data-pk="'+esc(k)+'" value="'+esc(k)+'" aria-label="Nome"><input class="pval" data-pk="'+esc(k)+'" type="'+(DK.includes(k.toLowerCase())||DRE.test(p[k])?'date':'text')+'" value="'+esc(p[k])+'" aria-label="Valor"><button class="px" data-rk="'+esc(k)+'" aria-label="Remover">×</button></div>').join('')+'<div class="pra"><button id="pa">+ Propriedade</button>'+['Autor','Data','Status','Projeto'].map(x=>'<button class="pq" data-q="'+x+'">'+x+'</button>').join('')+'</div></div></details>';roApply()}
function addProp(q){const n=cur();if(!n)return;n.props=n.props||{};const M={Autor:['author',''],Data:['date',iso(new Date())],Status:['status',''],Projeto:['project','']},[k0,v]=M[q]||['propriedade',''];let k=k0,i=2;while(k in n.props)k=k0+i++;
 n.props[k]=v;n.updated=now();save();renderPr();renderCal();const e=document.querySelector('#pr '+(q?'.pval':'.pk')+'[data-pk="'+k+'"]');if(e)e.focus()}
$('#pr').addEventListener('input',e=>{const t=e.target,n=cur();if(!n||!t.classList.contains('pval'))return;(n.props=n.props||{})[t.dataset.pk]=t.value;n.updated=now();save();renderCal()});
$('#pr').addEventListener('change',e=>{const t=e.target,n=cur();if(!n||!t.classList.contains('pk'))return;const o=t.dataset.pk,nk=t.value.trim();if(!nk||nk===o||nk in n.props||RES.includes(nk)||/[:\r\n]/.test(nk)||nk==='__proto__'){if(nk&&nk!==o&&typeof toast==='function')toast('Nome de propriedade inválido ou reservado: '+nk);renderPr();return}const p={};Object.keys(n.props).forEach(k=>{p[k===o?nk:k]=n.props[k]});n.props=p;n.updated=now();save();renderPr()});
/* calendário e nota rápida */
let CALM=new Date();CALM.setDate(1);
function renderCal(){const el=$('#cal');if(!el)return;const y=CALM.getFullYear(),m=CALM.getMonth(),cnt={};S.notes.forEach(n=>noteDates(n).forEach(d=>cnt[d]=(cnt[d]||0)+1));
 const first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate(),td=iso(new Date()),sel=view.t==='d'?view.d:'';
 let g=Array.from({length:7},(_,i)=>'<span class="cw">'+new Date(2023,0,1+i).toLocaleDateString(loc(),{weekday:'narrow'})+'</span>').join('')+'<span></span>'.repeat(first);
 for(let d=1;d<=dim;d++){const k=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');g+='<button class="cd2'+(k===td?' today':'')+(k===sel?' on':'')+(cnt[k]?' has':'')+'" data-d="'+k+'">'+d+'</button>'}
 el.innerHTML='<div class="ch"><button data-cm="-1" aria-label="Mês anterior">‹</button><b>'+CALM.toLocaleDateString(loc(),{month:'long',year:'numeric'})+'</b><button data-cm="1" aria-label="Próximo mês">›</button></div><div class="cg">'+g+'</div>'}
function persistNew(n){DIRTY.add(n.id);if(FH)fsSave(n);if(AT&&typeof persist==='function')persist(n)}
function quickNote(){const t=iso(new Date());if(!S.folders.includes('Daily Notes'))S.folders.push('Daily Notes');let n=S.notes.find(x=>x.folder==='Daily Notes'&&x.title===t);
 if(!n){n=mk(t,'Daily Notes','# '+t+'\n\n');n.props={date:t};S.notes.unshift(n)}
 CALM=new Date();CALM.setDate(1);openId(n.id);save();(isR()?$('#pv'):$('#ed')).focus()}
document.addEventListener('click',e=>{const t=e.target,n=cur();
 if(t.id==='pa')addProp('');else if(t.dataset&&t.dataset.q)addProp(t.dataset.q);
 else if(t.dataset&&t.dataset.rk!==undefined&&n){delete n.props[t.dataset.rk];n.updated=now();save();renderPr();renderCal()}
 else if(t.dataset&&t.dataset.cm){CALM.setMonth(CALM.getMonth()+ +t.dataset.cm);renderCal()}
 else if(t.dataset&&t.dataset.d)go({t:'d',d:t.dataset.d});
 else if(t.id==='qn')quickNote();
 else if(t.classList&&t.classList.contains('ta')){const g=t.closest('.tgl');g.classList.toggle('open');if(isR())richSync()}});
/* blocos */
function curBlk(){const sl=getSelection();if(!sl.rangeCount)return null;let n=sl.anchorNode;n=n.nodeType===3?n.parentElement:n;const pv=$('#pv'),li=n.closest('li');if(li&&pv.contains(li))return li;
 while(n&&n.parentElement&&n.parentElement!==pv&&!n.parentElement.classList.contains('tgb')&&!n.parentElement.classList.contains('cbd'))n=n.parentElement;return n&&n!==pv&&pv.contains(n)?n:null}
function blkLabel(){const b=curBlk();if(!b)return'Texto';const g=b.tagName;return g==='H1'?'Título':g==='H2'?'Cabeçalho':g==='H3'?'Subcabeçalho':g==='LI'?(b.classList.contains('tk')?'Checkbox':b.parentElement.tagName==='OL'?'Lista numerada':'Lista com marcadores'):b.classList.contains('callout')?'Chamada':g==='BLOCKQUOTE'?'Citação':b.classList.contains('tgl')?'Toggle':'Texto'}
document.addEventListener('selectionchange',()=>{if(isR())$('#tbl').textContent=blkLabel()});
function richBlock(t){const b=curBlk();if(!b)return;const li=b.tagName==='LI',list=li?b.parentElement:null;
 if(li&&list.tagName==='UL'&&(t==='check'||t==='bullet')){const inp=b.querySelector(':scope>input');if(t==='bullet'){b.classList.remove('tk','dn');if(inp)inp.remove()}else if(!inp){b.classList.add('tk');const i=document.createElement('input');i.type='checkbox';i.contentEditable='false';b.insertBefore(i,b.firstChild)}richSync();return}
 let inner=b.classList.contains('callout')?[...b.querySelectorAll('p')].map(x=>x.innerHTML).join('<br>'):b.classList.contains('tgl')?b.querySelector('.tt2').innerHTML:b.innerHTML.replace(/<input[^>]*>/g,'').replace(/<button class="fa"[^>]*>[^<]*<\/button>/g,'').replace(/^\s+/,'');
 inner=inner.replace(/^<mark>([\s\S]*)<\/mark>$/,'$1');const ph=inner||'<br>';
 const tg=h=>'<div class="tgl open" data-h="'+h+'"><div class="tgh"><button class="ta" contenteditable="false">▸</button><span class="tt2">'+(inner||'Toggle')+'</span></div><div class="tgb"><p><br></p></div></div>';
 const E={title:'<h1>'+ph+'</h1>',heading:'<h2>'+ph+'</h2>',sub:'<h3>'+ph+'</h3>',text:'<p>'+ph+'</p>',high:'<p><mark>'+(inner||'&nbsp;')+'</mark></p>',quote:'<blockquote><p>'+ph+'</p></blockquote>',
  callout:'<div class="callout" data-ct="note"><div class="cbd"><p>'+ph+'</p></div></div>',check:'<ul><li class="tk"><input type="checkbox" contenteditable="false"> '+ph+'</li></ul>',bullet:'<ul><li>'+ph+'</li></ul>',num:'<ol><li>'+ph+'</li></ol>',toggle:tg(0),toggleh:tg(2),toggles:tg(3)}[t];
 if(!E)return;const d=document.createElement('div');d.innerHTML=E;const nw=d.firstElementChild;
 if(li){if(list.children.length===1)list.replaceWith(nw);else{list.after(nw);b.remove()}}else b.replaceWith(nw);
 const tgt=nw.querySelector('.tt2,mark,p,li')||nw,r=document.createRange(),sl=getSelection();foldPrep();r.selectNodeContents(tgt);r.collapse(false);sl.removeAllRanges();sl.addRange(r);richSync()}
function taBlock(t){const ed=$('#ed'),v=ed.value,p=ed.selectionStart,ls=v.lastIndexOf('\n',p-1)+1;let le=v.indexOf('\n',p);if(le<0)le=v.length;
 const line=v.slice(ls,le).replace(/^\s*(#{1,3}\s+|[-*]\s\[[ xX]\]\s+|[-*]\s+|\d+\.\s+|>\s?(\[!\w+\]\s?)?)/,'').replace(/^==(.*)==$/,'$1');
 const P={title:'# ',heading:'## ',sub:'### ',text:'',check:'- [ ] ',bullet:'- ',num:'1. ',quote:'> ',callout:'> [!note] '}[t];let out,back=0;
 if(P!==undefined)out=P+line;else if(t==='high'){out='=='+line+'==';back=line?0:2}
 else out='<details open>\n<summary>'+({toggle:'',toggleh:'## ',toggles:'### '}[t]||'')+(line||'Toggle')+'</summary>\n\n\n</details>';
 ed.setRangeText(out,ls,le,'end');if(back)ed.setSelectionRange(ed.selectionStart-back,ed.selectionStart-back);ed.dispatchEvent(new Event('input'));ed.focus()}
const applyBlock=t=>isR()?richBlock(t):taBlock(t);
function wrapSel(tag,cls,un,ex){const sl=getSelection();if(!sl.rangeCount||sl.isCollapsed)return;[...$('#pv').querySelectorAll(un)].filter(e=>sl.containsNode(e,true)).forEach(e=>e.replaceWith(...e.childNodes));
 if(tag&&sl.rangeCount&&!sl.isCollapsed){const d=document.createElement('div');d.appendChild(sl.getRangeAt(0).cloneContents());document.execCommand('insertHTML',false,'<'+tag+(cls?' class="'+cls+'"':'')+Object.entries(ex||{}).map(([k,v])=>' '+k+'="'+v+'"').join('')+'>'+d.innerHTML+'</'+tag+'>')}richSync()}
const setSize=z=>szApply(z);
const setHl=c=>wrapSel(c==='none'?'':c==='yellow'?'mark':'span',c==='yellow'||c==='none'?'':'hl hl-'+c,'mark,[class^="hl"]');
/* @ e / */
const PK={on:false,sel:0,items:[],kind:'',start:0,q:null,xy:null,node:null};
const SLC=[['text','Texto','Blocos','text'],['title','Título','Blocos','title h1'],['heading','Cabeçalho','Blocos','heading h2'],['sub','Subcabeçalho','Blocos','subheading h3'],['check','Checkbox','Blocos','checkbox task tarefa'],['bullet','Lista com marcadores','Blocos','bulleted list lista'],['num','Lista numerada','Blocos','numbered list'],['toggle','Toggle','Blocos','toggle'],['toggleh','Toggle cabeçalho','Blocos','toggled heading'],['toggles','Toggle subcabeçalho','Blocos','toggled subheading'],['quote','Citação','Blocos','quote'],['callout','Chamada','Blocos','callout'],['high','Destaque','Blocos','highlight highlighted'],['code','Bloco de código','Blocos','code'],['div','Divisor','Blocos','divider hr'],['table','Tabela','Blocos','table'],['math','Fórmula (LaTeX)','Blocos','math latex formula'],
 ['draw','Desenho','Inserir','draw drawing'],['attach','Anexar arquivo','Inserir','image file pdf imagem'],['rec','Gravar áudio','Inserir','audio record'],['link','Link para página (@)','Inserir','link mention mencao'],['embed','Incorporar nota ou pasta','Inserir','embed incorporar'],['date','Data de hoje','Inserir','date data'],['prop','Propriedade','Inserir','property propriedade']];
const slashItems=q=>{const k=nz(q);return SLC.filter(c=>!k||nz(c[1]).includes(k)||c[3].includes(k)).map(c=>({g:c[2],l:c[1],v:c[0],h:'',t:'s'}))};
function mentionItems(q){const k=nz(q.trim()),fs=S.folders.filter(f=>!k||nz(f).includes(k)).slice(0,5).map(f=>({g:'Pastas',l:f,h:'',t:'f',v:'pasta/'+f,u:1})),
 ns=S.notes.filter(n=>!k||nz(n.title).includes(k)).slice(0,6).map(n=>({g:'Notas',l:n.title,h:n.folder,t:'n',v:n.title,u:1})),ex=q.trim()&&!S.notes.some(n=>nz(n.title)===k);
 return[...fs,...ns,...(ex?[{g:'Notas',l:'Criar nota “'+q.trim()+'”',h:'',t:'c',v:q.trim()}]:[])]}
function caretXY(ed){const r=ed.getBoundingClientRect(),cs=getComputedStyle(ed),m=document.createElement('div');
 ['fontFamily','fontSize','lineHeight','letterSpacing','paddingTop','paddingLeft','paddingRight','paddingBottom'].forEach(k=>m.style[k]=cs[k]);
 m.style.cssText+=';position:absolute;visibility:hidden;white-space:pre-wrap;word-wrap:break-word;width:'+ed.clientWidth+'px';m.textContent=ed.value.slice(0,ed.selectionStart);const s=document.createElement('span');s.textContent='\u200b';m.appendChild(s);document.body.appendChild(m);
 const x=s.offsetLeft,y=s.offsetTop;m.remove();return[r.left+x-ed.scrollLeft,r.top+y-ed.scrollTop+(parseFloat(cs.lineHeight)||22)]}
function pkDraw(){const pk=$('#pk');if(!PK.items.length){pkHide();return}let g='';
 pk.innerHTML=PK.items.map((it,i)=>(it.g!==g?(g=it.g,'<div class="pg">'+it.g+'</div>'):'')+'<div class="pi'+(i===PK.sel?' on':'')+'" data-pi="'+i+'"><span'+(it.u?' class="u"':'')+'>'+esc(it.l)+'</span>'+(it.h?'<small class="u">'+esc(it.h)+'</small>':'')+'</div>').join('');
 pk.hidden=false;PK.on=true;const xy=PK.xy||[20,80];pk.style.left=Math.max(6,Math.min(innerWidth-pk.offsetWidth-6,xy[0]))+'px';
 const h=pk.offsetHeight;pk.style.top=(xy[1]+8+h>innerHeight?Math.max(6,xy[1]-h-34):xy[1]+8)+'px';const on=pk.querySelector('.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest'})}
function pkHide(){PK.on=false;PK.q=null;const pk=$('#pk');if(pk)pk.hidden=true}
function pkScan(){let before;
 if(isR()){const sl=getSelection();if(!sl.rangeCount||!sl.isCollapsed||sl.anchorNode.nodeType!==3||!$('#pv').contains(sl.anchorNode)){pkHide();return}
  before=sl.anchorNode.nodeValue.slice(0,sl.anchorOffset);PK.node=sl.anchorNode;const rr=sl.getRangeAt(0).getBoundingClientRect();PK.xy=[rr.left,rr.bottom||rr.top+22]}
 else{const ed=$('#ed'),ae=document.activeElement;if(ae!==ed&&!(ae&&ae.closest&&ae.closest('#cmw'))){pkHide();return}before=ed.value.slice(0,ed.selectionStart);PK.xy=caretXY(ed)}
 let m;if(m=before.match(/(?:^|\n)!@([^\n@\[\]]{0,30})$/))PK.kind='e';else if(m=before.match(/(?:^|[\s(])@([^\n@\[\]]{0,30})$/))PK.kind='m';else if(m=before.match(/(?:^|\n)\s*\/([^\s\/]{0,20})$/))PK.kind='s';else{pkHide();return}
 const q=m[1];if(PK.q!==q){PK.sel=0;PK.q=q}PK.start=before.length-q.length-(PK.kind==='e'?2:1);
 PK.items=PK.kind==='s'?slashItems(q):mentionItems(q);pkDraw()}
function runCmd(id){const ed=$('#ed');
 if(['text','title','heading','sub','high','callout','check','bullet','num','toggle','toggleh','toggles','quote'].includes(id))return applyBlock(id);
 if(id==='draw')return $('#ad').click();if(id==='attach')return $('#fi').click();if(id==='rec')return rec();if(id==='prop'){const d=document.querySelector('#pr details');if(d)d.open=true;return addProp('')}
 if(id==='link'||id==='embed'||id==='date'){const tx=id==='link'?'@':id==='embed'?'!@':iso(new Date());
  if(isR()){document.execCommand('insertText',false,tx);if(id!=='date')pkScan()}else{const p=ed.selectionStart;ed.setRangeText(tx,p,p,'end');ed.dispatchEvent(new Event('input'));ed.focus()}return}
 if(id==='table')return openTable(null);const SRC={code:'```\n\n```',div:'---',table:'| A | B |\n|---|---|\n|   |   |',math:'$$\n\n$$'}[id];if(!SRC)return;
 if(isR()){const b=curBlk(),d=document.createElement('div');d.innerHTML=md(SRC);const el=d.firstElementChild;if(b)b.after(el);else $('#pv').prepend(el);richSync();renderPV()}
 else{const p=ed.selectionStart,v=ed.value,ls=v.lastIndexOf('\n',p-1)+1;ed.setRangeText((ls<p?'\n':'')+SRC+'\n',p,p,'end');ed.dispatchEvent(new Event('input'))}}
function pkPick(i){const it=PK.items[i];if(!it)return;const k=PK.kind,rich=isR(),node=PK.node,off0=PK.start,ed=$('#ed');pkHide();let rng=null;
 if(k==='s'){if(rich){const sl=getSelection();rng=document.createRange();rng.setStart(node,off0);rng.setEnd(sl.anchorNode,sl.anchorOffset);rng.deleteContents()}else ed.setRangeText('',off0,ed.selectionStart,'end');runCmd(it.v);return}
 let title=it.v;if(it.t==='c'){const n=mk(it.v,cur()?cur().folder:'','# '+it.v+'\n\n');S.notes.push(n);persistNew(n);save()}
 const ref=it.t==='f'?it.v:title;
 if(!rich){const text=k==='e'?'!@['+ref+']\n':'@['+ref+'] ';ed.setRangeText(text,off0,ed.selectionStart,'end');ed.dispatchEvent(new Event('input'));ed.focus();return}
 const sl=getSelection();rng=document.createRange();rng.setStart(node,off0);rng.setEnd(sl.anchorNode,sl.anchorOffset);rng.deleteContents();
 if(k==='e'){const b=curBlk(),d=document.createElement('div');d.innerHTML=embed(ref);const el=d.firstElementChild;el.setAttribute('data-src','!@['+ref+']');el.contentEditable='false';if(b)b.after(el);else $('#pv').append(el);richSync();return}
 const a=document.createElement('a');a.className='wl'+(it.t==='f'?' fo':'');a.contentEditable='false';if(it.t==='f')a.dataset.f=it.v.replace(/^pasta\//,'');else a.dataset.n=title;a.textContent=it.t==='f'?a.dataset.f:title;rng.insertNode(a);
 const sp=document.createTextNode('\u00a0');a.after(sp);const r2=document.createRange();r2.setStart(sp,1);r2.collapse(true);sl.removeAllRanges();sl.addRange(r2);richSync()}
const pkKey=e=>{if(!PK.on)return;const n=PK.items.length;if(e.key==='ArrowDown')PK.sel=(PK.sel+1)%n;else if(e.key==='ArrowUp')PK.sel=(PK.sel-1+n)%n;else if(e.key==='Enter'||e.key==='Tab'){pkPick(PK.sel);e.preventDefault();e.stopPropagation();return}else if(e.key==='Escape'){pkHide();e.preventDefault();e.stopPropagation();return}else return;e.preventDefault();e.stopPropagation();pkDraw()};
$('#ed').addEventListener('keydown',pkKey,true);$('#pv').addEventListener('keydown',pkKey,true);$('#ed').addEventListener('input',pkScan);$('#pv').addEventListener('input',pkScan);
$('#pk').addEventListener('mousedown',e=>{e.preventDefault();const i=e.target.closest('[data-pi]');if(i)pkPick(+i.dataset.pi)});
document.addEventListener('mousedown',e=>{if(PK.on&&!e.target.closest('#pk,#ed,#pv,#cmw'))pkHide()});
/* seções, dobras, texto no PDF, áudio x traço */
let SECC=[];try{SECC=JSON.parse(localStorage.getItem('ln:sec')||'[]')}catch(e){}
function secApply(){document.querySelectorAll('.sec').forEach(x=>{const c=SECC.includes(x.id);x.classList.toggle('col',c);const b=x.querySelector('.sec-t');if(b)b.setAttribute('aria-expanded',String(!c))})}
const hk=h=>[...h.childNodes].filter(n=>!(n.nodeType===1&&n.classList.contains('fa'))).map(n=>n.textContent).join('').trim();
function applyFolds(){let hide=0;[...$('#pv').children].forEach(el=>{const m=/^H([1-3])$/.exec(el.tagName);
 if(m){const lv=+m[1];if(hide&&lv<=hide)hide=0;if(hide){el.classList.add('fh');return}el.classList.remove('fh');const f=CL.has(hk(el));el.classList.toggle('folded',f);if(f)hide=lv;return}
 el.classList.toggle('fh',!!hide&&el.id!=='rel')})}
function foldPrep(){$('#pv').querySelectorAll('h1,h2,h3').forEach(h=>{if(h.closest('.emb,.tgl[data-src],.callout'))return;if(!h.querySelector('.fa'))h.insertAdjacentHTML('afterbegin','<button class="fa" contenteditable="false" tabindex="-1" aria-label="Recolher seção">▾</button>')});applyFolds()}
document.addEventListener('click',e=>{const t=e.target;if(!t.classList)return;
 if(t.classList.contains('sec-t')){const id=t.closest('.sec').id;SECC=SECC.includes(id)?SECC.filter(x=>x!==id):[...SECC,id];try{localStorage.setItem('ln:sec',JSON.stringify(SECC))}catch(x){}secApply()}
 else if(t.classList.contains('fa')){const k=hk(t.parentElement);CL.has(k)?CL.delete(k):CL.add(k);applyFolds()}});
$('#pv').addEventListener('input',e=>{if(!isR()||!/^insert(Paragraph|LineBreak)$/.test(e.inputType||''))return;const sl=getSelection();if(!sl.rangeCount)return;let n=sl.anchorNode;n=n&&(n.nodeType===3?n.parentElement:n);const a=n&&n.closest&&n.closest('a,.tg');
 if(a&&$('#pv').contains(a)&&!a.textContent.trim()){const p=a.parentNode;a.replaceWith(...a.childNodes);const r=document.createRange();r.setStart(p,0);r.collapse(true);sl.removeAllRanges();sl.addRange(r);richSync()}});
function seekStroke(ss,p){let best=null,bd=16;ss.forEach(s=>{if(s.ts===undefined)return;const d=Math.min(...s.p.map(q=>Math.hypot(q[0]-p[0],q[1]-p[1])));if(d<bd){bd=d;best=s}});
 if(!best)return;const au=document.querySelector(':is(#pv,.cmw-c) .au[data-a="'+best.au+'"] audio')||document.querySelector(':is(#pv,.cmw-c) .au audio');if(au){au.currentTime=best.ts;au.play()}}
secApply();
/*NEW-END*/

/*NEW2-START*/
const kdb=()=>new Promise((ok,no)=>{const r=indexedDB.open('ln-kv',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function kget(k){try{const d=await kdb();return await new Promise(ok=>{const r=d.transaction('k').objectStore('k').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(undefined)})}catch(e){return undefined}}
async function kset(k,v){try{const d=await kdb();await new Promise(ok=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=ok;t.onerror=ok})}catch(e){}}
let TRASH=[],TSF=null,tsT;kget('trash').then(v=>{if(Array.isArray(v)){TRASH=v;renderSB()}});
const trSave=()=>kset('trash',TRASH.slice(-300));
const trash=n=>{try{delGhost(n.id)}catch(e){}TRASH.push({...JSON.parse(JSON.stringify(n)),deletedAt:now()});trSave()};
/* animação ao excluir: a linha da nota desliza e some (na cor do tema) */
function delGhost(id){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.querySelectorAll('[data-id="'+CSS.escape(id)+'"]').forEach(el=>{if(!el.offsetParent)return;const r=el.getBoundingClientRect();if(r.width<20||r.height<8||r.height>220)return;
 const g=el.cloneNode(true);g.removeAttribute('id');g.classList.add('delghost');Object.assign(g.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',zIndex:95,pointerEvents:'none'});document.body.appendChild(g);
 g.animate([{opacity:1,transform:'translateX(0)'},{opacity:.85,transform:'translateX(6px)',offset:.25},{opacity:0,transform:'translateX(-36px) scale(.96)'}],{duration:320,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=()=>g.remove();setTimeout(()=>g.remove(),600)})}
function toast(msg,label,fn){const t=$('#ts');t.innerHTML='<span>'+esc(msg)+'</span>'+(label?'<button id="tsb">'+esc(label)+'</button>':'');t.hidden=false;TSF=fn||null;clearTimeout(tsT);tsT=setTimeout(()=>{t.hidden=true},8000)}
function restoreNote(id){const i=TRASH.findIndex(x=>x.id===id);if(i<0)return null;const n=TRASH.splice(i,1)[0];delete n.deletedAt;if(S.notes.some(x=>x.id===n.id))n.id=uid();S.notes.unshift(n);
 n.folder.split('/').filter(Boolean).reduce((p,s)=>{const x=p?p+'/'+s:s;if(!S.folders.includes(x))S.folders.push(x);return x},'');persistNew(n);trSave();return n}
function delTrash(){const n=cur();if(!n)return;trash(n);const id=n.id;toast('Nota excluída','Desfazer',()=>{const r=restoreNote(id);if(r){openId(r.id);save()}})}
const go0=go;go=function(v){go0(v);if(v&&v.t==='tr')renderTrash()};
function renderTrash(){const L=[...TRASH].reverse();$('#lv').innerHTML='<div class="lh"><h2>Lixeira</h2><span class="lx">'+(L.length?'<button data-tr="empty">Esvaziar lixeira</button>':'')+'</span></div><div class="gr">'+(L.length?L.map(n=>'<div class="cd"><b>'+esc(n.title)+'</b><br><small>Excluída em '+esc((n.deletedAt||'').slice(0,10))+'</small><p>'+esc(snip(n,''))+'</p><div class="trb"><button data-tr="restore:'+n.id+'">Restaurar</button><button data-tr="del:'+n.id+'">Excluir definitivamente</button></div></div>').join(''):'<p class="mu">A lixeira está vazia.</p>')+'</div>'}
/* favoritos, tags */
const isFav=n=>!!(n.props&&n.props.favorite==='true');
function favLabel(){const n=cur(),b=$('#fv');if(b&&n){b.textContent=isFav(n)?'★':'☆';b.title=isFav(n)?'Remover dos favoritos':'Favorito'}}
const rs1=renderSB;renderSB=function(){rs1();
 $('#fvl').innerHTML=S.notes.filter(isFav).map(n=>'<div class="it'+(view.t==='n'&&curId===n.id?' on':'')+'" draggable="true" data-id="'+n.id+'"><span class="u">'+esc(n.title)+'</span></div>').join('')||'<small class="mu emp">Nenhum favorito ainda.</small>';
 const tc={};S.notes.forEach(n=>tagsOf(n).forEach(t=>tc[t]=(tc[t]||0)+1));
 $('#tgl').innerHTML=Object.entries(tc).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,40).map(([t,c])=>'<span class="tg" data-t="'+esc(t)+'">#'+esc(t)+' <small>'+c+'</small></span>').join(' ')||'<small class="mu emp">Nenhuma tag ainda. Use #tag no texto.</small>';
 $('#trc').textContent=TRASH.length||'';$('#trk').classList.toggle('on',view.t==='tr')};
/* pastas */
const relF=(f,a,b)=>f===a?b:f.startsWith(a+'/')?b+f.slice(a.length):f;
const rxe=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function fsEmpty(d){return(async()=>{for await(const[,h]of d.entries()){if(h.kind==='file')return false;if(!(await fsEmpty(h)))return false}return true})()}
async function fsPrune(path){try{const par=await fsDir(path.slice(0,-1)),d=await par.getDirectoryHandle(path[path.length-1]);if(await fsEmpty(d))await par.removeEntry(path[path.length-1],{recursive:true})}catch(e){}}
async function renameFolder(old,nn){nn=nn.trim().replace(/^\/+|\/+$/g,'');if(!nn||nn===old)return;if(S.folders.includes(nn)){toast('Já existe uma pasta com esse nome.');return}
 const aff=S.notes.filter(n=>inF(n,old));if(AT)try{await AT.invoke('rename_folder',{from:old,to:nn})}catch(e){toast(String(e));return}
 S.folders=S.folders.map(f=>relF(f,old,nn));FORD=FORD.map(p=>relF(p,old,nn));FCOL=FCOL.map(p=>relF(p,old,nn));FCLR=Object.fromEntries(Object.entries(FCLR).map(([k,v])=>[relF(k,old,nn),v]));fsv();aff.forEach(n=>{n.folder=relF(n.folder,old,nn)});
 const re=new RegExp('((?:@|\\[)\\[?)pasta/'+rxe(old)+'(?=[/\\]|])','g');S.notes.forEach(n=>{const b=n.body.replace(re,(_,p)=>p+'pasta/'+nn);if(b!==n.body){n.body=b;n.updated=now();if(!aff.includes(n))persistNew(n)}});
 if(FH){for(const n of aff)await fsSaveNow(n);await fsPrune(old.split('/').filter(Boolean).map(fsafe))}
 if(AT)aff.forEach(n=>persistNew(n));aff.forEach(n=>DIRTY.add(n.id));save();const c=cur();if(c)$('#ed').value=c.body;go(view.t==='f'&&inF({folder:view.f},old)?{t:'f',f:relF(view.f,old,nn)}:view.t==='n'?{t:'n'}:view);toast('Pasta renomeada')}
async function deleteFolder(f){const ns=S.notes.filter(n=>inF(n,f)),ids=ns.map(n=>n.id),fol=S.folders.filter(x=>x===f||x.startsWith(f+'/'));ns.forEach(trash);
 for(const n of ns){if(FH)await fsDel(n.id);if(AT)try{await AT.invoke('delete_note',{id:n.id})}catch(e){}}
 S.notes=S.notes.filter(n=>!inF(n,f));S.folders=S.folders.filter(x=>!fol.includes(x));if(AT)try{await AT.invoke('delete_folder',{path:f})}catch(e){}
 if(FH)await fsPrune(f.split('/').filter(Boolean).map(fsafe));if(!cur()){curId=S.notes[0]?S.notes[0].id:null}save();go({t:'all'});
 toast('Pasta excluída','Desfazer',()=>{ids.forEach(restoreNote);fol.forEach(x=>{if(!S.folders.includes(x))S.folders.push(x)});save();go({t:'all'})})}
function openFx(btn,f){const r=btn.getBoundingClientRect(),m=$('#xm');m.dataset.f=f;m.dataset.c='';
 m.innerHTML='<div class="row"><b>Pasta</b><input id="xmn" class="u" value="'+esc(f)+'" aria-label="Nome"><div class="swr">'+FCP.map(c=>'<button class="fsw" data-fcl="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>').join('')+'<button class="fsw fsn" data-fcl="" title="Sem cor" aria-label="Sem cor">✕</button></div><button id="xmr">Renomear</button><button id="xms">Nova subpasta</button><button id="xmd" class="dng">Excluir pasta</button></div>';
 m.hidden=false;m.style.left=Math.max(6,Math.min(innerWidth-m.offsetWidth-6,r.right+6))+'px';m.style.top=Math.max(6,Math.min(innerHeight-m.offsetHeight-6,r.top))+'px'}
function moveNote(id,f){const n=S.notes.find(x=>x.id===id);if(!n||n.folder===f)return;n.folder=f;n.updated=now();persistNew(n);save();if(n.id===curId)show();go(view.t==='n'?{t:'n'}:view);toast('Nota movida')}
document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('[data-id][draggable]');if(!el)return;e.dataTransfer.setData('text/x-ln-note',el.dataset.id);e.dataTransfer.effectAllowed='move'});
const dzT=e=>e.target.closest&&e.target.closest('#fl .it[data-f],#fl [data-all]');
document.addEventListener('dragover',e=>{const t=dzT(e);document.querySelectorAll('.dz').forEach(x=>x!==t&&x.classList.remove('dz'));if(t&&[...(e.dataTransfer.types||[])].includes('text/x-ln-note')){e.preventDefault();t.classList.add('dz')}});
document.addEventListener('drop',e=>{const t=dzT(e);document.querySelectorAll('.dz').forEach(x=>x.classList.remove('dz'));if(!t)return;const id=e.dataTransfer.getData('text/x-ln-note');if(!id)return;e.preventDefault();moveNote(id,t.dataset.f||'')});
/* renomear nota: atualizar links */
let OLDT='';$('#ti').addEventListener('focus',()=>{const n=cur();OLDT=n?n.title:''});
function relink(a,b){const re=new RegExp('(@\\[|\\[\\[)'+rxe(a)+'(?=\\]|\\|)','gi');let c=0;S.notes.forEach(n=>{const t=n.body.replace(re,(_,p)=>p+b);if(t!==n.body){n.body=t;n.updated=now();persistNew(n);c++}});if(c){save();const n=cur();if(n)$('#ed').value=n.body;renderPV();toast(c+' links atualizados')}}
$('#ti').addEventListener('change',e=>{const n=cur();if(n){const clean=n.title.replace(/\s+/g,' ').trim()||(UI.lang==='en'?'Untitled':'Sem título');if(clean!==n.title){n.title=clean;e.target.value=isUntitled(clean)?'':clean;n.updated=now();save();renderSB()}if(OLDT&&OLDT!==n.title)relink(OLDT,n.title)}OLDT=n?n.title:''});
/* backup e importação */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}})();
function zipMake(files){const enc=new TextEncoder(),parts=[],cen=[],u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>>24&255];let off=0;
 for(const f of files){const nm=enc.encode(f.name),crc=CRC(f.data),d=f.date||new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
  const lh=new Uint8Array([0x50,0x4b,3,4,20,0,0,8,0,0,...u16(tm),...u16(dt),...u32(crc),...u32(f.data.length),...u32(f.data.length),...u16(nm.length),0,0]);
  parts.push(lh,nm,f.data);cen.push(new Uint8Array([0x50,0x4b,1,2,20,0,20,0,0,8,0,0,...u16(tm),...u16(dt),...u32(crc),...u32(f.data.length),...u32(f.data.length),...u16(nm.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(off)]),nm);off+=lh.length+nm.length+f.data.length}
 const cl=cen.reduce((a,b)=>a+b.length,0);return new Blob([...parts,...cen,new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cl),...u32(off),0,0])])}
async function zipRead(file){const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer);let e=buf.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)return[];
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[],dec=new TextDecoder();
 for(let i=0;i<n;i++){if(p+46>buf.length||dv.getUint32(p,true)!==0x02014b50)break;const m=dv.getUint16(p+10,true),crc=dv.getUint32(p+16,true),cs=dv.getUint32(p+20,true),us=dv.getUint32(p+24,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=dec.decode(buf.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  if(name.endsWith('/')||us>512*1024*1024||lo+30>buf.length)continue;out.push({path:name,read:async()=>{const o=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);if(o+cs>buf.length)throw new Error('zip truncado');const raw=buf.subarray(o,o+cs);const data=m===0?raw:new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());if(data.length!==us||CRC(data)!==crc)throw new Error('zip corrompido: '+name);return data}})}
 return out}
async function exportAll(){toast('Preparando backup…');const enc=new TextEncoder(),files=[],used=new Set(),assets=new Set();
 for(const n of S.notes){const dir=n.folder.split('/').filter(Boolean).map(fsafe).join('/');let base=(dir?dir+'/':'')+fsafeTitle(n.title),p=base+'.md',k=2;while(used.has(p.toLowerCase()))p=base+' ('+k++ +').md';used.add(p.toLowerCase());
  files.push({name:p,data:enc.encode(fmMd(n)),date:new Date(n.updated||Date.now())});for(const m of n.body.matchAll(/assets\/([^\s)"'\]]+)|```(?:audio|pdf) ([^\s]+)/g))assets.add(m[1]||m[2])}
 let miss=0;for(const a of assets){const an='assets/'+fsafe(a);if(used.has(an.toLowerCase())){miss++;continue}used.add(an.toLowerCase());try{const b=await getA(a);if(b)files.push({name:an,data:new Uint8Array(await b.arrayBuffer())});else miss++}catch(e){miss++}}
 try{await saveFile('notas-locais-'+iso(new Date())+'.zip',new Uint8Array(await zipMake(files).arrayBuffer()));toast('Backup pronto: '+S.notes.length+' notas'+(miss?' ('+miss+' anexo(s) não entraram)':''))}catch(e){toast(e&&e.code==='declined'?'Backup cancelado':'Não foi possível exportar')}}
async function importFiles(list,dirMode){const items=[],imp=UI.lang==='en'?'Imported':'Importadas';
 for(const f of list){if(/\.zip$/i.test(f.name))(await zipRead(f)).forEach(x=>{x.arch=1;items.push(x)});else if(/\.(md|markdown|txt)$/i.test(f.name)||(f.webkitRelativePath&&/^image|^audio|pdf/.test(f.type)))items.push({path:f.webkitRelativePath||f.name,loose:!f.webkitRelativePath,type:f.type,read:async()=>new Uint8Array(await f.arrayBuffer())})}
 const deep=items.filter(x=>!x.loose);const tops=new Set(deep.map(x=>x.path.split('/')[0]));const strip=deep.length&&tops.size===1&&deep.every(x=>x.path.includes('/'));let add=0,upd=0,err=0;
 for(const it of items){try{let p=it.path.replace(/\\/g,'/');if(strip&&!it.loose)p=p.split('/').slice(1).join('/');
  if(/(^|\/)assets\/[^/]+$/.test(p)&&!/\.(md|markdown|txt)$/i.test(p)){await putA(p.split('/').pop(),new Blob([await it.read()],{type:mime(p)}));continue}
  if(!/\.(md|markdown|txt)$/i.test(p)||/(^|\/)\./.test(p))continue;const parts=p.split('/'),stem=parts.pop().replace(/\.(md|markdown|txt)$/i,''),folder=it.loose?imp:parts.join('/');
  const t=parseMd(new TextDecoder().decode(await it.read()),folder,stem),ex=t.id&&S.notes.find(x=>x.id===t.id);
  if(ex){if(ex.title!==t.title||ex.body!==t.body||ex.folder!==folder)trash(ex);ex.title=t.title;ex.body=t.body;ex.folder=folder;ex.props=t.props||ex.props;ex.updated=t.updated||now();persistNew(ex);upd++;continue}
  const n={id:t.id||uid(),title:t.title,folder,created:t.created||now(),updated:t.updated||now(),body:t.body,props:t.props||{}};
  if(S.notes.some(x=>x.folder===folder&&x.title===n.title))n.title+=UI.lang==='en'?' (imported)':' (importada)';
  S.notes.push(n);folder.split('/').filter(Boolean).reduce((q,s)=>{const x=q?q+'/'+s:s;if(!S.folders.includes(x))S.folders.push(x);return x},'');persistNew(n);add++}catch(e){err++}}
 save();go({t:'all'});toast((add+upd?(add+' notas importadas'+(upd?', '+upd+' atualizadas':'')):'Nenhuma nota encontrada nos arquivos')+(err?' ('+err+' arquivo(s) com erro)':''))}
$('#imi').addEventListener('change',e=>{const l=[...e.target.files];e.target.value='';if(l.length)importFiles(l)});
$('#imd').addEventListener('change',e=>{const l=[...e.target.files];e.target.value='';if(l.length)importFiles(l,1)});
/* modelos */
const TPL0=[{n:'Nota em branco',b:'',e:''},
 {n:'Reunião',b:'# {{title}}\n\n## Participantes\n- \n\n## Pauta\n- \n\n## Decisões\n- \n\n## Próximos passos\n- [ ] \n',e:'# {{title}}\n\n## Attendees\n- \n\n## Agenda\n- \n\n## Decisions\n- \n\n## Next steps\n- [ ] \n',p:{date:'{{date}}'}},
 {n:'Diário',b:'# {{date}}\n\n## Como foi o dia\n\n## Gratidão\n- \n\n## Tarefas\n- [ ] \n',e:'# {{date}}\n\n## How the day went\n\n## Gratitude\n- \n\n## Tasks\n- [ ] \n',p:{date:'{{date}}'}},
 {n:'Projeto',b:'# {{title}}\n\n> [!note] Objetivo\n\n## Marcos\n- [ ] \n\n## Notas\n',e:'# {{title}}\n\n> [!note] Goal\n\n## Milestones\n- [ ] \n\n## Notes\n',p:{status:'planning'}},
 {n:'Lista de tarefas',b:'# {{title}}\n\n- [ ] \n- [ ] \n- [ ] \n',e:'# {{title}}\n\n- [ ] \n- [ ] \n- [ ] \n'},
 {n:'Estudo',b:'# {{title}}\n\n## Resumo\n\n## Pontos-chave\n- \n\n## Dúvidas\n- \n',e:'# {{title}}\n\n## Summary\n\n## Key points\n- \n\n## Questions\n- \n'}];
let TPLU=[];try{TPLU=JSON.parse(localStorage.getItem('ln:tpl')||'[]')}catch(e){}
const tplSave=()=>{try{localStorage.setItem('ln:tpl',JSON.stringify(TPLU))}catch(e){}};
function renderTpl(){$('#tpl').innerHTML=TPL0.map((t,i)=>'<button data-tpl="b'+i+'">'+esc(t.n)+'</button>').join('')+TPLU.map((t,i)=>'<div class="tpu"><button data-tpl="u'+i+'" class="u">'+esc(t.n)+'</button><button data-tpd="'+i+'" aria-label="Remover">×</button></div>').join('')+'<button id="tps">Salvar nota atual como modelo</button>'}
function fromTpl(k){const t=k[0]==='b'?TPL0[+k.slice(1)]:TPLU[+k.slice(1)];if(!t)return;const en=UI.lang==='en',v=s=>s.replace(/\{\{date\}\}/g,iso(new Date())).replace(/\{\{time\}\}/g,new Date().toTimeString().slice(0,5)),nm=t.n==='Nota em branco'?(en?'Untitled':'Sem título'):t.n==='Diário'?iso(new Date()):(t.n+(k[0]==='u'?'':'')),
 title=k[0]==='b'&&en?({'Reunião':'Meeting','Projeto':'Project','Lista de tarefas':'Task list','Estudo':'Study'}[t.n]||nm):nm,body=v((k[0]==='b'&&en?t.e:t.b)||'').replace(/\{\{title\}\}/g,title),n=mk(title,view.t==='f'?view.f:'',body);
 n.props={};Object.entries(t.p||{}).forEach(([a,b])=>n.props[a]=v(b));S.notes.unshift(n);openId(n.id);save();(isR()?$('#pv'):$('#ed')).focus()}
/* cliques */
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 if(t.id==='tsb'){const f=TSF;TSF=null;$('#ts').hidden=true;if(f)f()}
 else if(t.dataset.tr){const[a,id]=t.dataset.tr.split(':');if(a==='restore'){const r=restoreNote(id);if(r){save();go({t:'tr'});toast('Nota restaurada')}}else if(a==='del'){TRASH=TRASH.filter(x=>x.id!==id);trSave();go({t:'tr'})}else if(a==='empty'){TRASH=[];trSave();go({t:'tr'})}}
 else if(t.closest('#trk'))go({t:'tr'});
 else if(t.id==='fv'){const n=cur();if(!n)return;n.props=n.props||{};if(isFav(n))delete n.props.favorite;else n.props.favorite='true';n.updated=now();save();favLabel();renderSB()}
 else if(t.classList.contains('fx')){openFx(t,t.dataset.fx)}
 else if(t.id==='xmr'){const m=$('#xm');m.hidden=true;renderFolder(m.dataset.f,$('#xmn').value)}
 else if(t.id==='xmd'){const m=$('#xm');if(m.dataset.c){m.hidden=true;deleteFolder(m.dataset.f)}else{m.dataset.c=1;t.textContent='Confirmar exclusão?'}}
 else if(t.id==='xz')exportAll();else if(t.id==='xi')$('#imi').click();else if(t.id==='xd')$('#imd').click();else if(t.id==='xt')go({t:'tr'});
 else if(t.dataset.tpl)fromTpl(t.dataset.tpl);
 else if(t.dataset.tpd!==undefined){TPLU.splice(+t.dataset.tpd,1);tplSave();renderTpl()}
 else if(t.id==='tps'){const n=cur();if(n){TPLU.push({n:n.title,b:n.body,p:{...(n.props||{})}});delete TPLU[TPLU.length-1].p.favorite;delete TPLU[TPLU.length-1].p.fixada;delete TPLU[TPLU.length-1].p.pinord;tplSave();toast('Modelo salvo')}}});
const renderFolder=renameFolder;
$('#xm').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='xmn'){$('#xm').hidden=true;renameFolder($('#xm').dataset.f,e.target.value)}});
/* texto no PDF/desenho: várias linhas, rotação, edição */
function txtBox(sv,el,ss,p){const vb=sv.viewBox.baseVal,k=sv.clientWidth/vb.width||1,ex=ss.find(s=>s.t==='t'&&Math.hypot(s.p[0][0]-p[0],s.p[0][1]-p[1])<22),i=document.createElement('textarea');i.className='ti2';i.rows=2;i.placeholder='Texto (Ctrl+Enter confirma)';
 const q=ex?ex.p[0]:p;i.value=ex?ex.s:'';i.style.cssText='left:'+(sv.offsetLeft+(q[0]-vb.x)*k)+'px;top:'+(sv.offsetTop+(q[1]-vb.y)*k-14*k)+'px;font-size:'+Math.max(11,(ex?ex.w:14)*k)+'px';let done=0;
 const ok=()=>{if(done)return;done=1;const v=i.value.replace(/\s+$/,'');i.remove();
  if(ex){if(!v.trim())ss.splice(ss.indexOf(ex),1);else ex.s=v}else{if(!v.trim())return;const o={t:'t',c:CLR,w:14,p:[[p[0],p[1],.5]],s:v};if(REC){o.ts=+((Date.now()-REC.t0)/1000).toFixed(1);o.au=REC.name}ss.push(o)}fin({el,sv,ss})};
 i.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))ok();else if(e.key==='Escape'){done=1;i.remove()}});i.addEventListener('blur',ok);el.appendChild(i);setTimeout(()=>i.focus(),0)}
/* verificação de espaço (versão web) */
let chkT;const sv5=save;save=function(){sv5();clearTimeout(chkT);chkT=setTimeout(()=>{if(AT||FH)return;try{if(localStorage.getItem('ln:v1')!==JSON.stringify(S))$('#st').textContent='⚠ Não foi possível salvar no navegador. Exporte um backup.'}catch(e){$('#st').textContent='⚠ Não foi possível salvar no navegador. Exporte um backup.'}},1500)};
renderSB();
/*NEW2-END*/

/*NEW3-START*/
/* modos, barra de escrita, leitura */
function roApply(){const ro=document.body.dataset.m==='read';$('#ti').readOnly=ro;$('#fs').disabled=ro;document.querySelectorAll('#pr input,#pr button').forEach(e=>e.disabled=ro)}
function uiFlags(){const b=document.body;b.classList.remove('pvmin');b.classList.toggle('ftmin',localStorage.getItem('ln:ftmin')==='1');
$('#ftm').textContent=b.classList.contains('ftmin')?'▾':'▴';$('#ftm').title=b.classList.contains('ftmin')?'Mostrar barra de formatação':'Minimizar barra'}
document.addEventListener('click',e=>{const t=e.target;
 if(t.id==='ftm'){try{localStorage.setItem('ln:ftmin',document.body.classList.contains('ftmin')?'0':'1')}catch(x){}uiFlags()}});
let FORD=[],FCOL=[],FCLR={},FEDIT=false;try{FORD=JSON.parse(localStorage.getItem('ln:forder')||'[]');FCOL=JSON.parse(localStorage.getItem('ln:fcol')||'[]');FCLR=JSON.parse(localStorage.getItem('ln:fclr')||'{}')}catch(e){}
const fsv=()=>{try{localStorage.setItem('ln:forder',JSON.stringify(FORD));localStorage.setItem('ln:fcol',JSON.stringify(FCOL));localStorage.setItem('ln:fclr',JSON.stringify(FCLR))}catch(e){}};
const dirn=p=>p.includes('/')?p.slice(0,p.lastIndexOf('/')):'',basn=p=>p.slice(p.lastIndexOf('/')+1);
const FL=()=>[...new Set(S.folders.flatMap(f=>{const p=f.split('/'),o=[];for(let i=1;i<=p.length;i++)o.push(p.slice(0,i).join('/'));return o}))];
const kids=par=>FL().filter(f=>dirn(f)===par).sort((a,b)=>{const x=FORD.indexOf(a),y=FORD.indexOf(b);return(x<0?1e9:x)-(y<0?1e9:y)||a.localeCompare(b)});
function treeHTML(par,dp){return kids(par).map(f=>{const ch=kids(f).length,col=FCOL.includes(f),n=S.notes.filter(x=>inF(x,f)).length;
 return'<div class="it fr'+(view.t==='f'&&view.f===f?' on':'')+'" data-f="'+esc(f)+'" data-fd="'+esc(f)+'" draggable="true" style="padding-left:'+(6+14*dp)+'px">'+
 (ch?'<button class="fco" data-fc="'+esc(f)+'" aria-label="Expandir ou recolher">'+(col?'▸':'▾')+'</button>':'<i class="fsp"></i>')+(FCLR[f]?'<i class="fdot" style="background:'+FCLR[f]+'"></i>':'')+'<span class="u">'+esc(basn(f))+'</span>'+
 (FEDIT?'<span class="fmvs">'+[['up','↑','Subir'],['dn','↓','Descer'],['in','→','Tornar subpasta da anterior'],['out','←','Tirar da pasta-mãe']].map(a=>'<button class="fmv" data-mv="'+a[0]+'|'+esc(f)+'" title="'+a[2]+'" aria-label="'+a[2]+'">'+a[1]+'</button>').join('')+'</span>':'')+
 '<small>'+n+'</small><button class="fx" data-fx="'+esc(f)+'" aria-label="Opções da pasta">⋯</button></div>'+(ch&&!col?treeHTML(f,dp+1):'')}).join('')}
const rs2=renderSB;renderSB=function(){rs2();$('#fl').innerHTML='<div class="it'+(view.t==='all'?' on':'')+'" data-all="1"><span>Todas as notas</span><small>'+S.notes.length+'</small></div>'+treeHTML('',0);$('#fed').textContent=FEDIT?'Concluir':'Editar';$('#fl').classList.toggle('fedit',FEDIT)};
async function moveFolder(src,par){const nn=(par?par+'/':'')+basn(src);if(nn===src||par===src||par.startsWith(src+'/'))return false;await renameFolder(src,nn);return FL().includes(nn)}
function reorder(arr){FORD=FORD.filter(p=>!arr.includes(p)).concat(arr);fsv()}
async function mvFolder(act,f){const par=dirn(f),sib=kids(par),i=sib.indexOf(f);
 if(act==='up'&&i>0){sib.splice(i-1,0,sib.splice(i,1)[0]);reorder(sib)}else if(act==='dn'&&i<sib.length-1){sib.splice(i+1,0,sib.splice(i,1)[0]);reorder(sib)}
 else if(act==='in'&&i>0){const p=sib[i-1];if(await moveFolder(f,p)){FCOL=FCOL.filter(x=>x!==p);fsv()}}else if(act==='out'&&par)await moveFolder(f,dirn(par));renderSB()}
async function dropFolder(src,tgt,pos){if(src===tgt||tgt.startsWith(src+'/'))return;const par=pos==='in'?tgt:dirn(tgt);let ns=src;
 if(dirn(src)!==par){if(!(await moveFolder(src,par)))return;ns=(par?par+'/':'')+basn(src)}
 if(pos!=='in'){const sib=kids(par).filter(x=>x!==ns),i=sib.indexOf(tgt);sib.splice(pos==='before'?i:i+1,0,ns);reorder(sib)}
 if(pos==='in'&&FCOL.includes(tgt)){FCOL=FCOL.filter(x=>x!==tgt);fsv()}renderSB()}
const dzPos=(e,t)=>{const r=t.getBoundingClientRect(),y=(e.clientY-r.top)/(r.height||1);return y<.25?'before':y>.75?'after':'in'};
const dzSel='#fl .it[data-f],#fl [data-all]',dzClr=()=>document.querySelectorAll('.dz,.dz-b,.dz-a').forEach(x=>x.classList.remove('dz','dz-b','dz-a'));
document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('[data-fd]');if(!el)return;e.dataTransfer.setData('text/x-ln-folder',el.dataset.fd);e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{if(![...(e.dataTransfer.types||[])].includes('text/x-ln-folder'))return;const t=e.target.closest&&e.target.closest(dzSel);dzClr();if(!t)return;e.preventDefault();if(t.dataset.all)t.classList.add('dz');else{const p=dzPos(e,t);t.classList.add(p==='in'?'dz':p==='before'?'dz-b':'dz-a')}});
document.addEventListener('drop',e=>{const src=e.dataTransfer.getData('text/x-ln-folder');if(!src)return;const t=e.target.closest&&e.target.closest(dzSel);dzClr();if(!t)return;e.preventDefault();e.stopPropagation();if(t.dataset.all)dropFolder(src,'','in');else dropFolder(src,t.dataset.f,dzPos(e,t))});
document.addEventListener('dragend',dzClr);
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 if(t.id==='fed'){FEDIT=!FEDIT;renderSB()}
 else if(t.dataset.fc){const f=t.dataset.fc;FCOL=FCOL.includes(f)?FCOL.filter(x=>x!==f):[...FCOL,f];fsv();renderSB()}
 else if(t.dataset.mv){const[a,f]=t.dataset.mv.split('|');mvFolder(a,f)}
 else if(t.id==='xms'){const m=$('#xm'),f=m.dataset.f;m.hidden=true;askText('Nova subpasta em “'+f+'”','Nova pasta').then(v=>{v=(v||'').trim().replace(/[\\/]+/g,'-');if(!v)return;let nm=f+'/'+v,k=2;while(FL().includes(nm))nm=f+'/'+v+' '+k++;S.folders.push(nm);FCOL=FCOL.filter(x=>x!==f);let p='';f.split('/').forEach(x=>{p=p?p+'/'+x:x;if(typeof FEXP!=='undefined')FEXP.add(p)});if(typeof fexpSave==='function')fexpSave();fsv();if(AT)AT.invoke('create_folder',{path:nm}).catch(()=>{});save();renderSB();setTimeout(()=>{const r=document.querySelector('#fl .it[data-f="'+CSS.escape(nm)+'"]');if(r){r.scrollIntoView({block:'nearest'});r.classList.add('flash');setTimeout(()=>r.classList.remove('flash'),1200)}},50);toast('Subpasta “'+v+'” criada')})}});
/* tabelas */
function splitRow(l){l=l.trim();if(l[0]==='|')l=l.slice(1);if(l.endsWith('|')&&l[l.length-2]!=='\\')l=l.slice(0,-1);const o=[];let c='';for(let i=0;i<l.length;i++){if(l[i]==='\\'&&l[i+1]==='|'){c+='|';i++}else if(l[i]==='|'){o.push(c.trim());c=''}else c+=l[i]}o.push(c.trim());return o}
const TC=['gray','yellow','green','blue','pink','orange'];
/* ---- tabela: mesclagem, cor, larguras (cw), altura (rh), fonte (fs), 1.ª col fixa (fc), fórmulas, ordenação, CSV ---- */
const tbClamp=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v||0)));
const tbCellRawToEdit=s=>String(s??'').replace(/<br\s*\/?>/gi,'\n');
const tbCellEditToRaw=s=>String(s??'').replace(/\r\n?/g,'\n').replace(/^\n+|\n+$/g,'').replace(/\n/g,'<br>');
function tbColToIdx(col){let n=0;for(const ch of String(col).toUpperCase())n=n*26+(ch.charCodeAt(0)-64);return n-1}
function tbParseNum(s){
 if(typeof s==='number')return Number.isFinite(s)?s:null;
 let t=plain(String(s??'')).replace(/<br\s*\/?>/gi,' ').trim();
 if(!t)return null;
 const pct=/%$/.test(t);t=t.replace(/^R\$\s*|^[€£$]\s*|\s*%$/gi,'').replace(/\s+/g,'');
 if(!/^-?[\d.,]+$/.test(t)||!/\d/.test(t))return null;
 const ld=t.lastIndexOf('.'),lc=t.lastIndexOf(',');
 if(ld>=0&&lc>=0){t=lc>ld?t.replace(/\./g,'').replace(',','.'):t.replace(/,/g,'')}
 else if(lc>=0){const p=t.split(',');t=(p.length===2&&p[1].length!==3)?t.replace(',','.'):t.replace(/,/g,'')}
 else if(ld>=0){const p=t.split('.');if(p.length>2)t=t.replace(/\./g,'')}
 const v=parseFloat(t);return Number.isFinite(v)?(pct?v/100:v):null}
function tbEvalFormulas(rows){
 const R=rows.length,C=(rows[0]||[]).length,memo=new Map(),vis=new Set(),out=new Map();
 const hasFx=rows.some(r=>r.some(c=>/^\s*=/.test(String(c||''))));
 if(!hasFx)return out;
 const getVal=(r,c)=>{
  if(r<0||r>=R||c<0||c>=C)return 0;
  const k=r+','+c;if(memo.has(k))return memo.get(k);
  const raw=String(rows[r][c]||'').trim();
  if(!raw.startsWith('=')){const n=tbParseNum(raw);const v=n!==null?n:0;memo.set(k,v);return v}
  if(vis.has(k))throw new Error('#CIRC!');
  vis.add(k);
  try{const res=evalExpr(raw.slice(1).trim());memo.set(k,res);return res}
  finally{vis.delete(k)}};
 const expandRange=(a,b)=>{
  const m1=a.match(/^([A-Z]{1,3})(\d+)$/i),m2=b.match(/^([A-Z]{1,3})(\d+)$/i);
  if(!m1||!m2)return[];
  const c0=tbColToIdx(m1[1]),r0=+m1[2]-1,c1=tbColToIdx(m2[1]),r1=+m2[2]-1;
  const vals=[];
  for(let r=Math.min(r0,r1);r<=Math.max(r0,r1);r++){
   for(let c=Math.min(c0,c1);c<=Math.max(c0,c1);c++){
    if(r<0||r>=R||c<0||c>=C)continue;
    const raw=String(rows[r][c]||'').trim();
    if(!raw)continue;
    if(raw.startsWith('=')){const v=getVal(r,c);if(Number.isFinite(v))vals.push(v)}
    else{const n=tbParseNum(raw);if(n!==null)vals.push(n)}}}
  return vals};
 const evalFn=(name,argStr)=>{
  const fn=name.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const vals=[];
  for(const part of argStr.split(/[;,]/).map(x=>x.trim()).filter(Boolean)){
   const rm=part.match(/^([A-Z]{1,3}\d+)\s*:\s*([A-Z]{1,3}\d+)$/i);
   if(rm)vals.push(...expandRange(rm[1],rm[2]));
   else{const v=evalExpr(part);if(Number.isFinite(v))vals.push(v)}}
  if(fn==='SUM'||fn==='SOMA')return vals.reduce((a,b)=>a+b,0);
  if(fn==='AVG'||fn==='AVERAGE'||fn==='MEDIA')return vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0;
  if(fn==='MIN')return vals.length?Math.min(...vals):0;
  if(fn==='MAX')return vals.length?Math.max(...vals):0;
  if(fn==='COUNT'||fn==='CONT'||fn==='CONTAR')return vals.length;
  if(fn==='PRODUCT'||fn==='PROD')return vals.length?vals.reduce((a,b)=>a*b,1):0;
  throw new Error('#NOME?')};
 const evalExpr=expr=>{
  let s=String(expr||'').trim(),g=0;
  while(g++<20){
   const m=s.match(/([A-Za-zÀ-ÿ]+)\s*\(([^()]*)\)/);
   if(!m)break;
   const v=evalFn(m[1],m[2]);
   s=s.slice(0,m.index)+String(v)+s.slice(m.index+m[0].length)}
  s=s.replace(/\b([A-Z]{1,3})(\d+)\b/gi,(_,col,row)=>String(getVal(+row-1,tbColToIdx(col))));
  s=s.replace(/,/g,'.').replace(/×/g,'*').replace(/÷/g,'/');
  if(!/^[\d\s+\-*/().%^eE]+$/.test(s))throw new Error('#ERR');
  const r=Function('"use strict";return('+s.replace(/\^/g,'**')+')')();
  if(!Number.isFinite(r))throw new Error('#DIV/0!');
  return +r.toFixed(10)};
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){
  const raw=String(rows[r][c]||'').trim();
  if(!raw.startsWith('='))continue;
  try{const v=getVal(r,c);out.set(r+','+c,{val:v,text:fmt(v),err:false})}
  catch(e){out.set(r+','+c,{val:NaN,text:(e&&e.message&&e.message.startsWith('#'))?e.message:'#ERR',err:true})}}
 return out}
function tbCellHtml(raw,fx){
 if(fx)return'<span class="tbfx'+(fx.err?' tbfx-err':'')+'" title="'+esc('Fórmula: '+raw)+'">'+esc(fx.text)+'</span>';
 const parts=String(raw??'').split(/<br\s*\/?>/i);
 return parts.map(p=>inl(p)).join('<br>')}
function tbSort(m,colIdx,dir){
 if((m.mg||[]).some(([,,rs])=>rs>1))return'merged';
 const start=m.h?1:0,R=m.rows.length;
 if(R-start<2)return false;
 const fx=tbEvalFormulas(m.rows);
 const items=[];let numCnt=0,nonEmpty=0;
 for(let r=start;r<R;r++){
  const ev=fx.get(r+','+colIdx);
  const disp=ev&&!ev.err?String(ev.val):plain(tbCellRawToEdit(m.rows[r][colIdx]||'')).trim();
  const num=ev&&!ev.err?ev.val:tbParseNum(disp);
  if(disp!==''){nonEmpty++;if(num!==null)numCnt++}
  items.push({r,row:m.rows[r],disp,num})}
 const isNum=nonEmpty>0&&numCnt/nonEmpty>=0.6;
 items.sort((a,b)=>{
  const ae=a.disp==='',be=b.disp==='';
  if(ae&&be)return a.r-b.r;if(ae)return 1;if(be)return-1;
  if(isNum&&a.num!==null&&b.num!==null&&a.num!==b.num)return(a.num-b.num)*dir;
  return a.disp.localeCompare(b.disp,loc(),{numeric:true,sensitivity:'base'})*dir});
 const map=new Map();for(let r=0;r<start;r++)map.set(r,r);
 items.forEach((it,idx)=>{const nr=start+idx;map.set(it.r,nr);m.rows[nr]=it.row});
 tbRemap(m,r=>map.has(r)?map.get(r):r,c=>c);
 m.mg=(m.mg||[]).map(([r,c,rs,cs])=>[map.has(r)?map.get(r):r,c,rs,cs]);
 mgNorm(m);return true}
function tbToCsv(m){
 const fx=tbEvalFormulas(m.rows);
 const q=s=>{const t=String(s??'').replace(/<br\s*\/?>/gi,'\n');return/[",\n\r]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};
 return'\uFEFF'+m.rows.map((r,ri)=>r.map((c,ci)=>{const ev=fx.get(ri+','+ci);return q(ev&&!ev.err?ev.text:c)}).join(',')).join('\r\n')}
function tbParseCsv(txt){
 txt=String(txt??'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
 if(!txt)return[];
 const first=txt.split('\n')[0]||'';
 const cnt=ch=>{let n=0,inQ=false;for(const c of first){if(c==='"')inQ=!inQ;else if(!inQ&&c===ch)n++}return n};
 const del=cnt('\t')>0?'\t':(cnt(';')>cnt(',')?';':',');
 const rows=[];let row=[],cur='',inQ=false;
 for(let i=0;i<txt.length;i++){
  const ch=txt[i];
  if(inQ){if(ch==='"'&&txt[i+1]==='"'){cur+='"';i++}else if(ch==='"')inQ=false;else cur+=ch}
  else{if(ch==='"')inQ=true;else if(ch===del){row.push(tbCellEditToRaw(cur.trim()));cur=''}
   else if(ch==='\n'){row.push(tbCellEditToRaw(cur.trim()));rows.push(row);row=[];cur=''}else cur+=ch}}
 row.push(tbCellEditToRaw(cur.trim()));if(row.some(Boolean)||rows.length)rows.push(row);
 const nc=Math.max(1,...rows.map(r=>r.length));
 return rows.map(r=>Array.from({length:nc},(_,i)=>r[i]||''))}
function tbParsePaste(dt){
 if(!dt)return null;
 const html=dt.getData('text/html')||'';
 if(/<table[\s>]/i.test(html)){
  try{const doc=new DOMParser().parseFromString(html,'text/html'),tbl=doc.querySelector('table');
   if(tbl){const rows=[];tbl.querySelectorAll('tr').forEach(tr=>{const cs=[...tr.children].filter(x=>/^T[DH]$/.test(x.tagName));
    if(cs.length)rows.push(cs.map(c=>{const d=c.cloneNode(true);d.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));return tbCellEditToRaw((d.textContent||'').trim())}))});
    if(rows.length&&(rows.length>1||rows[0].length>1)){const nc=Math.max(1,...rows.map(r=>r.length));return rows.map(r=>Array.from({length:nc},(_,i)=>r[i]||''))}}}catch(e){}}
 const plainT=dt.getData('text/plain')||'';
 if(plainT.includes('\t')){const ls=plainT.replace(/\r\n?/g,'\n').replace(/\n+$/,'').split('\n');
  const rows=ls.map(l=>l.split('\t').map(x=>tbCellEditToRaw(x.trim())));
  const nc=Math.max(...rows.map(r=>r.length));
  if(nc>=2)return rows.map(r=>Array.from({length:nc},(_,i)=>r[i]||''))}
 return null}
function tbImportCsvFile(cb){
 const i=document.createElement('input');i.type='file';i.accept='.csv,.tsv,text/csv,text/tab-separated-values';
 i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;try{const rows=tbParseCsv(await f.text());if(!rows.length){toast('Arquivo CSV vazio');return}cb(rows)}catch(e){toast('Não foi possível ler o CSV')}};
 i.click()}
function mgNorm(m){const R=m.rows.length,C=(m.rows[0]||[]).length,occ=new Set(),out=[];
 (m.mg||[]).forEach(g=>{if(!Array.isArray(g))return;let[r,c,rs,cs]=g.map(x=>+x|0);if(r<0||c<0||r>=R||c>=C)return;rs=Math.max(1,Math.min(rs,R-r));cs=Math.max(1,Math.min(cs,C-c));if(m.h&&r===0)rs=1;if(rs*cs<2)return;
  for(let i=r;i<r+rs;i++)for(let j=c;j<c+cs;j++)if(occ.has(i+','+j))return;
  for(let i=r;i<r+rs;i++)for(let j=c;j<c+cs;j++)occ.add(i+','+j);out.push([r,c,rs,cs])});
 m.mg=out;m.cc=(m.cc||[]).filter(x=>Array.isArray(x)&&x[0]>=0&&x[0]<R&&x[1]>=0&&x[1]<C&&x[2]);
 if(Array.isArray(m.cw)){if(m.cw.length===C)m.cw=m.cw.map(x=>tbClamp(x||140,44,900));else m.cw=null}
 if(m.rh&&typeof m.rh==='object'){const nr={};Object.entries(m.rh).forEach(([k,v])=>{const rk=+k|0,rv=tbClamp(v,24,600);if(rk>=0&&rk<R&&rv>=24)nr[rk]=rv});m.rh=nr}else m.rh={};
 m.fs=m.fs?tbClamp(m.fs,10,28):0;m.fc=!!m.fc;return m}
function tbRemap(m,fr,fc){m.cc=(m.cc||[]).map(([r,c,v])=>{const a=fr(r),b=fc(c);return a<0||b<0?null:[a,b,v]}).filter(Boolean);
 if(m.rh&&typeof m.rh==='object'){const nr={};Object.entries(m.rh).forEach(([k,v])=>{const a=fr(+k|0);if(a>=0)nr[a]=v});m.rh=nr}}
function tbRowIns(m,i){m.rows.splice(i,0,Array(m.rows[0].length).fill(''));m.mg=(m.mg||[]).map(([r,c,rs,cs])=>r>=i?[r+1,c,rs,cs]:(r<i&&i<r+rs)?[r,c,rs+1,cs]:[r,c,rs,cs]);tbRemap(m,r=>r>=i?r+1:r,c=>c);mgNorm(m)}
function tbRowDel(m,i){m.rows.splice(i,1);m.mg=(m.mg||[]).map(([r,c,rs,cs])=>i<r?[r-1,c,rs,cs]:i<r+rs?[r,c,rs-1,cs]:[r,c,rs,cs]);tbRemap(m,r=>r===i?-1:r>i?r-1:r,c=>c);mgNorm(m)}
function tbColIns(m,j){const n0=m.rows[0].length;m.rows.forEach(r=>r.splice(j,0,''));m.al.splice(j,0,'');m.cb.splice(j,0,'');
 if(Array.isArray(m.cw)&&m.cw.length===n0){m.cw.splice(j,0,140)}
 if(m.wset&&m.w.length===n0){const nw=100/(n0+1),sc=(100-nw)/Math.max(1,m.w.reduce((a,b)=>a+(+b||0),0));m.w=m.w.map(x=>+(x*sc).toFixed(2));m.w.splice(j,0,+nw.toFixed(2))}
 else normW(m);
 m.mg=(m.mg||[]).map(([r,c,rs,cs])=>c>=j?[r,c+1,rs,cs]:(c<j&&j<c+cs)?[r,c,rs,cs+1]:[r,c,rs,cs]);tbRemap(m,r=>r,c=>c>=j?c+1:c);mgNorm(m)}
function tbColDel(m,j){const n0=m.rows[0].length;m.rows.forEach(r=>r.splice(j,1));m.al.splice(j,1);m.cb.splice(j,1);
 if(Array.isArray(m.cw)&&m.cw.length===n0){m.cw.splice(j,1)}
 if(m.wset&&m.w.length===n0){m.w.splice(j,1);const s=m.w.reduce((a,b)=>a+(+b||0),0)||1;m.w=m.w.map(x=>+(x/s*100).toFixed(2))}
 else normW(m);
 m.mg=(m.mg||[]).map(([r,c,rs,cs])=>j<c?[r,c-1,rs,cs]:j<c+cs?[r,c,rs,cs-1]:[r,c,rs,cs]);tbRemap(m,r=>r,c=>c===j?-1:c>j?c-1:c);mgNorm(m)}
function tbMove(m,k,a,b){const lo=Math.min(a,b),hi=Math.max(a,b),p=x=>x===a?b:a<b?(x>a&&x<=b?x-1:x):(x>=b&&x<a?x+1:x);
 m.mg=(m.mg||[]).filter(([r,c,rs,cs])=>k==='r'?!(r+rs-1>=lo&&r<=hi):!(c+cs-1>=lo&&c<=hi));
 if(k==='r'){const[x]=m.rows.splice(a,1);m.rows.splice(b,0,x);tbRemap(m,p,c=>c)}
 else{const mv=arr=>{const[x]=arr.splice(a,1);arr.splice(b,0,x)};m.rows.forEach(mv);mv(m.al);mv(m.cb);if(m.wset)mv(m.w);if(Array.isArray(m.cw)&&m.cw.length===m.rows[0].length)mv(m.cw);tbRemap(m,r=>r,p)}mgNorm(m)}
function tbMerge(m,r0,c0,r1,c1){/* mescla o retângulo; o texto das células vira um só (como no Honor Notes) */
 const rs=r1-r0+1,cs=c1-c0+1;if(rs*cs<2)return false;if(m.h&&r0===0&&r1>0)return 'hdr';
 /* se o retângulo corta uma mesclagem existente, expande para incluí-la */
 let R0=r0,C0=c0,R1=r1,C1=c1,ch=true;while(ch){ch=false;(m.mg||[]).forEach(([r,c,a,b])=>{if(r<=R1&&r+a-1>=R0&&c<=C1&&c+b-1>=C0){if(r<R0){R0=r;ch=true}if(c<C0){C0=c;ch=true}if(r+a-1>R1){R1=r+a-1;ch=true}if(c+b-1>C1){C1=c+b-1;ch=true}}})}
 if(m.h&&R0===0&&R1>0)return 'hdr';
 m.mg=(m.mg||[]).filter(([r,c,a,b])=>!(r<=R1&&r+a-1>=R0&&c<=C1&&c+b-1>=C0));
 const tx=[];for(let i=R0;i<=R1;i++)for(let j=C0;j<=C1;j++){const v=String(m.rows[i][j]||'').trim();if(v)tx.push(v);if(i!==R0||j!==C0)m.rows[i][j]=''}
 m.rows[R0][C0]=tx.join(' ');m.mg.push([R0,C0,R1-R0+1,C1-C0+1]);m.cc=(m.cc||[]).filter(([r,c])=>!(r>=R0&&r<=R1&&c>=C0&&c<=C1&&(r!==R0||c!==C0)));mgNorm(m);return true}
function tbSplit(m,r0,c0,r1,c1){const n=(m.mg||[]).length;m.mg=(m.mg||[]).filter(([r,c,a,b])=>!(r<=r1&&r+a-1>=r0&&c<=c1&&c+b-1>=c0));return m.mg.length!==n}
let _tbCtx=null;
function tbMeasureCol(m,j,refEl,maxW){
 if(!_tbCtx){const c=document.createElement('canvas');_tbCtx=c.getContext('2d')}
 const cs=refEl?getComputedStyle(refEl):getComputedStyle(document.body);
 const baseFs=m.fs||parseFloat(cs.fontSize)||UI.fz||17,ff=cs.fontFamily||'system-ui,sans-serif';
 const d=m.d||'n',fs=d==='c'?baseFs*.92:baseFs,pad=d==='c'?20:d==='l'?40:28;
 const fx=tbEvalFormulas(m.rows);
 let mx=0;
 m.rows.forEach((r,ri)=>{
  const ev=fx.get(ri+','+j);
  const raw=ev?ev.text:tbCellRawToEdit(r[j]||'');
  const lines=raw.split('\n');
  const bold=m.h&&ri===0;
  _tbCtx.font=(bold?'700 ':'400 ')+fs+'px '+ff;
  for(const ln of lines){
   const txt=plain(ln).replace(/\s+/g,' ').trim();
   if(!txt)continue;
   const w=_tbCtx.measureText(txt).width;
   if(w>mx)mx=w}
 });
 return tbClamp(Math.ceil(mx+pad+10),56,maxW||380)}
function tbAutoFit(m,colIdx,refEl,curWidths){
 const n=m.rows[0].length;
 if(colIdx!=null){
  const base=Array.isArray(m.cw)&&m.cw.length===n?m.cw.slice():(Array.isArray(curWidths)&&curWidths.length===n?curWidths.slice():Array.from({length:n},(_,i)=>tbMeasureCol(m,i,refEl,360)));
  base[colIdx]=tbMeasureCol(m,colIdx,refEl,440);
  m.cw=base;m.wset=false;m.fw=false;
 }else{
  m.cw=Array.from({length:n},(_,i)=>tbMeasureCol(m,i,refEl,340));
  m.wset=false;m.fw=false;
 }
 return m}
function tableHtml(hd,al,rs,op){const cl=['tbl'];if(op.st)cl.push('tbl-st');if(op.d)cl.push('tbl-d'+op.d);if(op.b&&op.b!=='a')cl.push('tbl-b'+op.b);if(op.nh)cl.push('tbl-nh');if(op.hc)cl.push('hc-'+op.hc);if(op.fc)cl.push('tbl-fc');
 const cw=Array.isArray(op.cw)&&op.cw.length===hd.length?op.cw.map(x=>tbClamp(x||140,44,900)):null;
 const w=!cw&&op.w&&op.w.length===hd.length,cg=cw?'<colgroup>'+cw.map(x=>'<col style="width:'+x+'px">').join('')+'</colgroup>':w?'<colgroup>'+hd.map((_,i)=>'<col style="width:'+(+op.w[i]||0)+'%">').join('')+'</colgroup>':'';
 const sumW=cw?cw.reduce((a,b)=>a+b,0):0,fs=op.fs?tbClamp(op.fs,10,28):0;
 const sty=(cw?'table-layout:fixed;width:'+sumW+'px;min-width:'+sumW+'px;':(w?'table-layout:fixed;width:100%;':'')+(op.fw?'width:100%;':''))+(fs?'font-size:'+fs+'px;line-height:1.4;':''),nh=op.nh?1:0;
 const rh=op.rh&&typeof op.rh==='object'?op.rh:{};
 const trSty=ri=>{const h=rh[ri]?tbClamp(rh[ri],24,600):0;return h?' style="height:'+h+'px"':''};
 const vis=op.nh?rs.map(r=>hd.map((_,i)=>r[i]||'')):[hd,...rs.map(r=>hd.map((_,i)=>r[i]||''))],mm=mgNorm({h:!op.nh,rows:vis.length?vis:[hd],mg:op.mg,cc:op.cc}),A={},cov=new Set(),CC={};
 const fx=tbEvalFormulas(vis.length?vis:[hd]);
 mm.mg.forEach(([r,c,a,b])=>{A[r+','+c]=[a,b];for(let i=r;i<r+a;i++)for(let j=c;j<c+b;j++)if(i!==r||j!==c)cov.add(i+','+j)});mm.cc.forEach(([r,c,v])=>{CC[r+','+c]=v});
 const td=(c,i,g,rc,r)=>{const k=r+','+i;if(cov.has(k))return'';const a=al[i],b=CC[k]||rc||(op.cb&&op.cb[i]),sp=A[k],ev=r>=0?fx.get(k):null;return'<'+g+' data-r="'+(r+nh)+'" data-c="'+i+'"'+(sp&&sp[0]>1?' rowspan="'+sp[0]+'"':'')+(sp&&sp[1]>1?' colspan="'+sp[1]+'"':'')+(a||b?' style="'+(a?'text-align:'+a+';':'')+(b?'background:var(--tc-'+b+');color:#1c1c1e;':'')+'"':'')+'>'+tbCellHtml(c,ev)+'</'+g+'>'};
 return'<div class="tb"><button class="te-b" data-te="edit" contenteditable="false">Editar tabela</button><table class="'+cl.join(' ')+'" style="'+sty+'"'+(fs?' data-fs="'+fs+'"':'')+(fx.size?' data-fx="1"':'')+'>'+cg+'<thead><tr'+(op.nh?'':trSty(0))+'>'+hd.map((c,i)=>td(c,i,'th',op.nh?'':op.rb&&op.rb[0],op.nh?-1:0)).join('')+'</tr></thead><tbody>'+rs.map((r,k)=>{const rc=op.rb&&op.rb[k+(op.nh?0:1)],vr=k+(op.nh?0:1);return'<tr'+trSty(vr)+'>'+hd.map((_,i)=>td(r[i]||'',i,'td',rc,vr)).join('')+'</tr>'}).join('')+'</tbody></table></div>'}
function tblParse(src){const L=src.split('\n').filter(x=>x.trim());let op={};const mm=L.length&&L[L.length-1].match(/^<!--tbl (.*)-->\s*$/);if(mm){try{op=JSON.parse(mm[1])}catch(e){}L.pop()}
 const hd=splitRow(L[0]||''),sp=splitRow(L[1]||''),n=hd.length||1,rows=[hd,...L.slice(2).map(splitRow)].map(r=>Array.from({length:n},(_,i)=>r[i]||'')),al=sp.map(a=>/^:-+:$/.test(a)?'c':/-:$/.test(a)?'r':/^:-/.test(a)?'l':''),ws=!!(op.w&&op.w.length===n);
 const cw=Array.isArray(op.cw)&&op.cw.length===n?op.cw.map(x=>tbClamp(x||140,44,900)):null;
 const m={h:!op.nh,rows,al:Array.from({length:n},(_,i)=>al[i]||''),w:ws?op.w.slice():Array(n).fill(+(100/n).toFixed(2)),cw,rh:op.rh&&typeof op.rh==='object'?{...op.rh}:{},fs:op.fs?tbClamp(op.fs,10,28):0,fc:!!op.fc,cb:Array.from({length:n},(_,i)=>(op.cb&&op.cb[i])||''),st:!!op.st,d:op.d||'n',b:op.b||'a',hc:op.hc||'',fw:!!op.fw,wset:ws};
 if(op.nh&&m.rows.length>1)m.rows.shift();if(op.rb)m.rows.forEach((r,i)=>{if(op.rb[i])r.rc=op.rb[i]});m.mg=Array.isArray(op.mg)?op.mg:[];m.cc=Array.isArray(op.cc)?op.cc:[];mgNorm(m);return m}
function tblMd(m){mgNorm(m);const n=m.rows[0].length,e=x=>tbCellEditToRaw(String(x??'')).replace(/(?<!\\)\|/g,'\\|'),al=m.al.map(a=>a==='c'?':-:':a==='r'?'--:':a==='l'?':--':'---'),rows=m.h?m.rows:[Array(n).fill(''),...m.rows],ln=r=>'| '+r.map(e).join(' | ')+' |',out=[ln(rows[0]),'|'+al.join('|')+'|',...rows.slice(1).map(ln)],op={};
 if(Array.isArray(m.cw)&&m.cw.length===n){op.cw=m.cw.map(x=>tbClamp(x,44,900))}else{if(m.wset)op.w=m.w.map(x=>+(+x).toFixed(1));if(m.fw)op.fw=1}
 if(m.rh&&Object.keys(m.rh).length)op.rh=m.rh;if(m.fs)op.fs=tbClamp(m.fs,10,28);if(m.fc)op.fc=1;
 if(m.st)op.st=1;if(m.d!=='n')op.d=m.d;if(m.b!=='a')op.b=m.b;if(m.hc)op.hc=m.hc;if(!m.h)op.nh=1;if(m.cb.some(Boolean))op.cb=m.cb;{const rb=m.rows.map(r=>r.rc||'');if(rb.some(Boolean))op.rb=rb}if(m.mg.length)op.mg=m.mg;if(m.cc.length)op.cc=m.cc;
 if(Object.keys(op).length)out.push('<!--tbl '+JSON.stringify(op)+'-->');return out.join('\n')}
let TE={el:null,loc:null,m:null,rz:null};
const colorOpts=v=>'<option value="">Sem cor</option>'+TC.map(c=>'<option value="'+c+'"'+(v===c?' selected':'')+'>'+({gray:'Cinza',yellow:'Amarelo',green:'Verde',blue:'Azul',pink:'Rosa',orange:'Laranja'})[c]+'</option>').join('');
function openTable(el){TE.el=el||null;TE.loc=null;
 let src=el?(el.dataset.src||''):'';
 if(el&&typeof x17tblLoc==='function'){const td=el.querySelector('td,th'),lc=td&&x17tblLoc(td);if(lc){let l1=lc.l1;if(/^<!--tbl /.test(lc.L[l1+1]||''))l1++;TE.loc={l0:lc.l0,l1,id:lc.n.id};src=lc.L.slice(lc.l0,l1+1).join('\n')}}
 TE.m=el?tblParse(src):{h:true,rows:[['A','B','C'],['','',''],['','','']],al:['','',''],w:[33.33,33.33,33.34],cw:null,rh:{},fs:0,fc:false,cb:['','',''],st:false,d:'n',b:'a',hc:'',fw:false,wset:false,mg:[],cc:[]};
 $('#te').hidden=false;$('#teok').textContent=el?'Atualizar tabela':'Inserir tabela';$('#ted2').hidden=!el;teRender()}
function teColPx(m){const n=m.rows[0].length;if(Array.isArray(m.cw)&&m.cw.length===n)return m.cw.slice();const box=$('#te .tev'),av=Math.max(300,(box&&box.clientWidth||720)-58);if(m.wset&&m.w.length===n)return m.w.map(p=>tbClamp(av*(+p||0)/100,56,900));return Array(n).fill(tbClamp(av/n,90,260))}
function teRender(){const m=TE.m,n=m.rows[0].length,g=$('#teg'),AL={c:'center',r:'right',l:'left'},px=teColPx(m),sum=px.reduce((a,b)=>a+b,0);
 $('#ter').textContent=m.rows.length;$('#tecn').textContent=n;$('#teh').checked=m.h;$('#tes').checked=m.st;$('#tef').checked=m.fw&&!m.cw;if($('#tefc'))$('#tefc').checked=!!m.fc;$('#teb').value=m.b;$('#ted').value=m.d;$('#tehc').innerHTML=colorOpts(m.hc);
 const fsb=$('#tefs');if(fsb)fsb.textContent=m.fs?m.fs+'px':'Padrão';
 g.className=['tbl','tbe',m.st&&'tbl-st',m.d!=='n'&&'tbl-d'+m.d,m.b!=='a'&&'tbl-b'+m.b,m.hc&&'hc-'+m.hc].filter(Boolean).join(' ');
 g.style.cssText='table-layout:fixed;width:'+(34+sum)+'px;min-width:'+(34+sum)+'px;'+(m.fs?'font-size:'+m.fs+'px;line-height:1.4;':'');
 g.innerHTML='<colgroup><col style="width:34px">'+px.map(w=>'<col style="width:'+w+'px">').join('')+'</colgroup><thead><tr class="tectl"><th></th>'+px.map((w,i)=>'<th><div class="ctl">'+['l','c','r'].map(a=>'<button data-ta="'+a+'|'+i+'" class="'+(m.al[i]===a?'on':'')+'" title="Alinhar" aria-label="Alinhar">'+({l:'⇤',c:'⇔',r:'⇥'})[a]+'</button>').join('')+'<select data-tcb="'+i+'" title="Cor da coluna" aria-label="Cor da coluna">'+colorOpts(m.cb[i])+'</select><button data-tdc="'+i+'" title="Remover coluna" aria-label="Remover coluna">×</button></div><span class="rzh" data-rz="'+i+'" title="Arraste para redimensionar · Duplo clique para ajustar"></span></th>').join('')+'</tr></thead><tbody>'+
 m.rows.map((r,ri)=>'<tr'+(ri===0&&m.h?' class="teh1"':'')+(m.rh&&m.rh[ri]?' style="height:'+m.rh[ri]+'px"':'')+'><th class="trx"><button data-tdr="'+ri+'" title="Remover linha" aria-label="Remover linha">×</button><span class="rzv" data-rzr="'+ri+'" title="Arraste para ajustar altura · Duplo clique para restaurar"></span></th>'+r.map((c,ci)=>'<td class="u" contenteditable="true" data-r="'+ri+'" data-c="'+ci+'" style="white-space:pre-wrap;'+(AL[m.al[ci]]?'text-align:'+AL[m.al[ci]]+';':'')+(m.cb[ci]?'background:var(--tc-'+m.cb[ci]+');color:#1c1c1e':'')+'">'+esc(tbCellRawToEdit(c))+'</td>').join('')+'</tr>').join('')+'</tbody>'}
const normW=m=>{const n=m.rows[0].length;m.w=Array(n).fill(+(100/n).toFixed(2));m.wset=false};
function teMut(f){f(TE.m);teRender()}
function teReplace(src){
 document.querySelectorAll('.cm-blk').forEach(b=>{b._own=0});
 const v=window.cmView&&cmView(),loc=TE.loc;
 if(loc&&v&&loc.id===curId&&document.body.dataset.m!=='read'){
  const n=cur(),L=n?n.body.split('\n'):[];
  let l0=loc.l0;while(l0<L.length&&!/^\s*\|/.test(L[l0]))l0++;
  if(l0<L.length){
   let l1=l0;while(l1+1<L.length&&/^\s*\|/.test(L[l1+1]))l1++;
   if(/^<!--tbl /.test(L[l1+1]||''))l1++;
   if(v.state.doc.lines>l1){
    const a=v.state.doc.line(l0+1).from,b=v.state.doc.line(l1+1).to;
    if(src){v.dispatch({changes:{from:a,to:b,insert:src}})}
    else{const delTo=l1+1<L.length?v.state.doc.line(l1+2).from:b;v.dispatch({changes:{from:a,to:delTo,insert:''}})}
    return true}}}
 return false}
$('#te').addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!TE.m)return;const d=t.dataset;
 if(t.id==='tex'||t.id==='tec2'){$('#te').hidden=true;return}
 if(t.id==='teok'){applyTable();return}
 if(t.id==='ted2'){const el=TE.el;$('#te').hidden=true;if(teReplace(''))return;if(isR()){el.remove();richSync()}else{const ed=$('#ed');ed.value=ed.value.replace(el.dataset.src,()=>'').replace(/\n{3,}/g,'\n\n');ed.dispatchEvent(new Event('input'))}return}
 if(d.te==='r+')teMut(m=>tbRowIns(m,m.rows.length));else if(d.te==='r-')teMut(m=>{if(m.rows.length>1)tbRowDel(m,m.rows.length-1)});
 else if(d.te==='c+')teMut(m=>tbColIns(m,m.rows[0].length));else if(d.te==='c-')teMut(m=>{if(m.rows[0].length>1)tbColDel(m,m.rows[0].length-1)});
 else if(d.te==='fs-'){teMut(m=>{const base=m.fs||UI.fz||17;m.fs=tbClamp(base-1,10,28)})}
 else if(d.te==='fs+'){teMut(m=>{const base=m.fs||UI.fz||17;m.fs=tbClamp(base+1,10,28)})}
 else if(d.te==='fs0'){teMut(m=>{m.fs=0})}
 else if(d.te==='fit'){teMut(m=>{tbAutoFit(m,null,$('#teg'))})}
 else if(d.te==='csvout'){const nm=exportName((cur()&&cur().title)||'tabela');saveFile(nm+'.csv',tbToCsv(TE.m)).then(()=>toast('CSV exportado')).catch(e=>toast(e&&e.code==='declined'?'Exportação cancelada':'Não foi possível exportar o CSV'))}
 else if(d.te==='csvin'){tbImportCsvFile(rows=>{teMut(m=>{const nc=rows[0].length;m.rows=rows;m.al=Array(nc).fill('');m.cb=Array(nc).fill('');m.cw=null;m.rh={};m.mg=[];m.cc=[];normW(m)});toast('CSV importado')})}
 else if(d.ta){const[a,i]=d.ta.split('|');teMut(m=>{m.al[+i]=m.al[+i]===a?'':a})}
 else if(d.tdc!==undefined)teMut(m=>{if(m.rows[0].length>1)tbColDel(m,+d.tdc)});
 else if(d.tdr!==undefined)teMut(m=>{if(m.rows.length>1)tbRowDel(m,+d.tdr)})});
$('#te').addEventListener('change',e=>{const t=e.target,m=TE.m;if(!m)return;
 if(t.id==='teh')teMut(m=>{m.h=t.checked});else if(t.id==='tes')teMut(m=>{m.st=t.checked});else if(t.id==='tef')teMut(m=>{m.fw=t.checked;if(t.checked){m.cw=null;m.wset=false}});else if(t.id==='tefc')teMut(m=>{m.fc=t.checked});else if(t.id==='teb')teMut(m=>{m.b=t.value});else if(t.id==='ted')teMut(m=>{m.d=t.value});else if(t.id==='tehc')teMut(m=>{m.hc=t.value});
 else if(t.dataset.tcb!==undefined)teMut(m=>{m.cb[+t.dataset.tcb]=t.value})});
$('#te').addEventListener('input',e=>{const t=e.target;if(TE.m&&t.dataset&&t.dataset.r!==undefined)TE.m.rows[+t.dataset.r][+t.dataset.c]=tbCellEditToRaw(t.innerText!==undefined?t.innerText:t.textContent)});
$('#te').addEventListener('paste',e=>{const t=e.target;if(t.dataset&&t.dataset.r!==undefined&&TE.m){e.preventDefault();const grid=tbParsePaste(e.clipboardData);
 if(grid){const r0=+t.dataset.r,c0=+t.dataset.c,m=TE.m;while(m.rows.length<r0+grid.length)tbRowIns(m,m.rows.length);while(m.rows[0].length<c0+grid[0].length)tbColIns(m,m.rows[0].length);
  grid.forEach((gr,dr)=>gr.forEach((v,dc)=>{m.rows[r0+dr][c0+dc]=v}));teRender();toast(grid.length+'×'+grid[0].length+' células coladas');return}
 document.execCommand('insertText',false,(e.clipboardData.getData('text/plain')||'').replace(/\r\n?/g,'\n'))}});
$('#te').addEventListener('keydown',e=>{const t=e.target;if(!t.dataset||t.dataset.r===undefined||!TE.m)return;const m=TE.m,r=+t.dataset.r,c=+t.dataset.c,n=m.rows[0].length;
 if(e.key==='Enter'&&e.shiftKey){e.preventDefault();document.execCommand('insertText',false,'\n');return}
 if(e.key==='Tab'||e.key==='Enter'){e.preventDefault();let nr=r,nc=c;if(e.key==='Enter')nr=r+1;else{nc=c+(e.shiftKey?-1:1);if(nc>=n){nc=0;nr=r+1}if(nc<0){nc=n-1;nr=r-1}}
  if(nr>=m.rows.length){tbRowIns(m,m.rows.length)}if(nr<0)return;teRender();const x=$('#teg td[data-r="'+nr+'"][data-c="'+nc+'"]');if(x){x.focus();const g=getSelection(),rg=document.createRange();rg.selectNodeContents(x);rg.collapse(false);g.removeAllRanges();g.addRange(rg)}}
 else if(e.key==='Escape')$('#te').hidden=true});
$('#te').addEventListener('dblclick',e=>{const h=e.target.closest('.rzh');if(h&&TE.m){e.preventDefault();const px=teColPx(TE.m);teMut(m=>tbAutoFit(m,+h.dataset.rz,$('#teg'),px));return}
 const v=e.target.closest('.rzv');if(v&&TE.m){e.preventDefault();teMut(m=>{if(m.rh)delete m.rh[+v.dataset.rzr]})}});
$('#te').addEventListener('pointerdown',e=>{if(!TE.m)return;
 const h=e.target.closest('.rzh');if(h){e.preventDefault();h.setPointerCapture&&h.setPointerCapture(e.pointerId);h.classList.add('on');const m=TE.m,g=$('#teg'),px=teColPx(m);TE.rz={kind:'c',h,i:+h.dataset.rz,x:e.clientX,px,cols:[...g.querySelectorAll('col')],moved:false};return}
 const v=e.target.closest('.rzv');if(v){e.preventDefault();v.setPointerCapture&&v.setPointerCapture(e.pointerId);v.classList.add('on');const row=v.closest('tr'),h0=Math.round(row.getBoundingClientRect().height);TE.rz={kind:'r',h:v,i:+v.dataset.rzr,y:e.clientY,h0,row,moved:false}}});
$('#te').addEventListener('pointermove',e=>{const z=TE.rz;if(!z)return;
 if(z.kind==='c'){const dx=e.clientX-z.x;if(Math.abs(dx)>2)z.moved=true;const m=TE.m,nw=tbClamp(z.px[z.i]+dx,44,900),cw=z.px.slice();cw[z.i]=nw;m.cw=cw;m.wset=false;m.fw=false;const sum=cw.reduce((a,b)=>a+b,0);z.cols[z.i+1].style.width=nw+'px';const g=$('#teg');g.style.width=(34+sum)+'px';g.style.minWidth=(34+sum)+'px'}
 else if(z.kind==='r'){const dy=e.clientY-z.y;if(Math.abs(dy)>2)z.moved=true;const nh=tbClamp(z.h0+dy,24,600);TE.m.rh=TE.m.rh||{};TE.m.rh[z.i]=nh;z.row.style.height=nh+'px'}});
const teRzEnd=()=>{if(!TE.rz)return;TE.rz.h.classList.remove('on');const mv=TE.rz.moved;TE.rz=null;if(mv)teRender()};
$('#te').addEventListener('pointerup',teRzEnd);$('#te').addEventListener('pointercancel',teRzEnd);
function applyTable(){const src=tblMd(TE.m),el=TE.el;$('#te').hidden=true;
 if(el&&teReplace(src))return;
 document.querySelectorAll('.cm-blk').forEach(b=>{b._own=0});
 if(isR()){const d=document.createElement('div');d.innerHTML=md(src);const ne=d.firstElementChild;ne.contentEditable='false';if(el)el.replaceWith(ne);else{const b=curBlk();if(b)b.after(ne);else $('#pv').append(ne)}richSync();renderPV()}
 else{const ed=$('#ed');if(el)ed.value=ed.value.replace(el.dataset.src,()=>src);else{const p=ed.selectionStart;ed.setRangeText((p&&ed.value[p-1]!=='\n'?'\n':'')+src+'\n',p,p,'end')}ed.dispatchEvent(new Event('input'))}}
document.addEventListener('click',e=>{const t=e.target;if(t.dataset&&t.dataset.te==='edit'&&!t.closest('#te')){const b=t.closest('.tb');if(b&&b.dataset.src!==undefined)openTable(b)}else if(t.id==='at2')openTable(null)});
uiFlags();roApply();
/*NEW3-END*/

/*NEW4-START*/
const pdfDims=n=>{const p=n.props||{},b=({letter:[612,792],a4:[595,842],notebook:[420,595]})[p.page]||[595,842];return p.orient==='l'?[b[1],b[0]]:b};
const RES=['favorite','page','orient','pagebg','margin','font','fullw','cover','sectcover','coverpos','coverh','coverby','coverlink'];
const PGS={letter:[816,1056],a4:[794,1123],notebook:[559,794]},PGK={fmt:'page',ori:'orient',bg:'pagebg',mar:'margin',font:'font'},PGD={fmt:'free',ori:'p',mar:'m',font:'sans'};
function pgGet(n,k){const p=(n&&n.props)||{};if(k==='bg')return p.pagebg||(p.page==='notebook'?'ruled':'plain');return p[PGK[k]]||PGD[k]}
function pgApply(){const n=cur(),b=document.body,f=pgGet(n,'fmt'),o=pgGet(n,'ori')==='l',sz=PGS[f],pv=$('#pv');
 b.dataset.pg=f;b.dataset.pgbg=pgGet(n,'bg');b.dataset.fnt=pgGet(n,'font');b.classList.toggle('fullw',!!(n&&n.props&&n.props.fullw==='1'));
 if(sz){pv.style.setProperty('--pw',(o?sz[1]:sz[0])+'px');pv.style.setProperty('--ph',(o?sz[0]:sz[1])+'px');pv.style.setProperty('--pm',({n:40,m:64,w:96})[pgGet(n,'mar')]+'px')}
 $('#pgs').textContent='@page{size:'+(sz?({letter:'letter',a4:'A4',notebook:'A5'})[f]+(o?' landscape':' portrait'):'auto')+';margin:14mm}';
 document.querySelectorAll('#mm .seg[data-pg]').forEach(g=>g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',pgGet(n,g.dataset.pg)===x.dataset.v)));$('#pgw').checked=b.classList.contains('fullw')}
/* capas */
const CVG={aurora:'linear-gradient(120deg,#ffd86b,#ff8fb1 55%,#7ab7ff)',mar:'linear-gradient(120deg,#6ee7d8,#5b8cff 55%,#a78bfa)',neon:'linear-gradient(120deg,#ff5fa2,#7c5cff 55%,#00d4ff)',proton:'linear-gradient(120deg,#1b1340,#6d4aff 60%,#a78bfa)',grafite:'linear-gradient(120deg,#4a4f58,#8b919b)',sunset:'linear-gradient(120deg,#ff9a56,#ff5e7e 60%,#8f4bff)',forest:'linear-gradient(120deg,#0f5132,#2fa36b 60%,#c6f0a0)',night:'linear-gradient(120deg,#0b1026,#243b8f 65%,#6f6ae0)',rose:'linear-gradient(120deg,#ffd1dc,#ff9bb8)',sand:'linear-gradient(120deg,#f6e7c8,#e1b972)'};
const FCP=['#e5484d','#f76b15','#f5c518','#30a46c','#12a594','#3e63dd','#8e4ec6','#d6409f','#8b8d98'];
$('#cvg').innerHTML=Object.keys(CVG).map(k=>'<button class="cvs" data-cv="g:'+k+'" style="background:'+CVG[k]+'" aria-label="'+k+'"></button>').join('')+FCP.map(c=>'<button class="cvs" data-cv="c:'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>').join('');
async function cvApply(){const n=cur(),el=$('#cv'),v=n&&n.props&&n.props.cover;if(el){el.dataset.h=(n&&n.props&&n.props.coverh)||'m';const cr=$('#cvcr');if(cr){const by=v&&n.props.coverby;cr.hidden=!by;if(by){cr.textContent='Foto: '+by+' · Unsplash';cr.href=n.props.coverlink||'https://unsplash.com'}}document.querySelectorAll('[data-cvh]').forEach(b=>b.classList.toggle('on',b.dataset.cvh===el.dataset.h))}if(!v){el.hidden=true;$('#cvb').hidden=false;return}
 el.hidden=false;$('#cvb').hidden=true;const i=$('#cvi'),pos=(n.props.coverpos||'50')+'%';$('#cvpos').value=n.props.coverpos||50;
 if(v.startsWith('g:'))i.style.background=CVG[v.slice(2)]||CVG.aurora;else if(v.startsWith('c:'))i.style.background=/^#[0-9a-f]{3,8}$/i.test(v.slice(2))?v.slice(2):'#888';
 else if(v.startsWith('u:')){i.style.background='var(--cd) url("'+v.slice(2).replace(/["\\]/g,'')+'") center '+pos+'/cover no-repeat'}
 else if(v.startsWith('img:')){i.style.background='var(--cd)';try{const u=await urlA(v.slice(4));if(u&&cur()===n)i.style.background='url("'+u+'") center '+pos+'/cover no-repeat'}catch(e){}}}
function setCover(v){const n=cur();if(!n)return;n.props=n.props||{};if(v){if(n.props.cover!==v){delete n.props.coverby;delete n.props.coverlink}n.props.cover=v}else{delete n.props.cover;delete n.props.coverpos;delete n.props.coverby;delete n.props.coverlink}n.updated=now();save();cvApply();renderPr()}
$('#cvf').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f||!/^image\//.test(f.type))return;const name='cover-'+Date.now().toString(36)+'.'+((f.name.match(/\.(\w+)$/)||[])[1]||'png').toLowerCase();try{await putA(name,f);setCover('img:'+name)}catch(x){toast('Não foi possível salvar a imagem')}});
$('#cvpos').addEventListener('input',e=>{const n=cur();if(!n)return;n.props.coverpos=e.target.value;save();cvApply()});
/* tamanho do texto em números */
let LASTR=null;document.addEventListener('selectionchange',()=>{const sl=getSelection();if(sl.rangeCount&&$('#pv').contains(sl.anchorNode)){LASTR=sl.getRangeAt(0).cloneRange();if(isR()&&document.activeElement!==$('#szi'))$('#szi').value=curSz()}});
function curSz(){const r=LASTR;let n=r?r.startContainer:null;n=n&&(n.nodeType===3?n.parentElement:n);return n?(Math.round(parseFloat(getComputedStyle(n).fontSize))||16):16}
function szApply(z){const sl=getSelection();if(LASTR&&(!sl.rangeCount||!$('#pv').contains(sl.anchorNode))){sl.removeAllRanges();sl.addRange(LASTR)}
 const c0=curSz();if(z==='+'||z==='-')z=Math.max(6,Math.min(200,c0+(z==='+'?1:-1)*(c0>=24?2:1)));else if(z!=='normal')z=Math.max(6,Math.min(200,Math.round(+z)||c0));
 wrapSel(z==='normal'?'':'span','sz','[data-sz],[class^="sz-"]',z==='normal'?null:{'data-sz':z,style:'font-size:'+z+'px'});setTimeout(()=>{$('#szi').value=curSz()},0)}
$('#szi').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();szApply($('#szi').value)}});$('#szi').addEventListener('change',()=>szApply($('#szi').value));
/* cliques: página, capa, cor da pasta, imprimir */
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const g=t.closest('#mm .seg[data-pg]');
 if(g&&t.dataset.v!==undefined){const n=cur();if(!n)return;n.props=n.props||{};const k=PGK[g.dataset.pg],def=g.dataset.pg==='bg'?(n.props.page==='notebook'?'ruled':'plain'):PGD[g.dataset.pg];if(t.dataset.v===def)delete n.props[k];else n.props[k]=t.dataset.v;n.updated=now();save();pgApply();renderPr()}
 else if(t.id==='pgw'){const n=cur();if(!n)return;n.props=n.props||{};if(t.checked)n.props.fullw='1';else delete n.props.fullw;n.updated=now();save();pgApply();renderPr()}
 else if(t.id==='prn'){if(window.__TAURI__&&/Android|iPhone|iPad/i.test(navigator.userAgent||'')){toast('No celular, imprimir vira PDF para compartilhar');doExport('pdf')}else try{window.print()}catch(x){toast('Imprimir não está disponível aqui. Use Exportar → PDF.')}}
 else if(t.dataset.cv){setCover(t.dataset.cv)}else if(t.id==='cvu')$('#cvf').click();else if(t.id==='cvr'||t.id==='cvr2'){setCover(null);$('#cvp').hidden=true}
 else if(t.dataset.fcl!==undefined){const f=$('#xm').dataset.f;if(t.dataset.fcl)FCLR[f]=t.dataset.fcl;else delete FCLR[f];fsv();renderSB()}});
/*NEW4-END*/

