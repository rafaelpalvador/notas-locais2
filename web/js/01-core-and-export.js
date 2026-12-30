const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const unesc=s=>String(s??'').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const uid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c=='x'?r:r&3|8).toString(16)});
const now=()=>new Date().toISOString().slice(0,19);
const fmt=r=>r.toLocaleString(UI.lang==='en'?'en-US':'pt-BR',{maximumFractionDigits:6,useGrouping:false});
let S={notes:[],folders:[]},curId=null,view={t:'n'},CL=new Set(),tm;
function mk(title,folder,body,c){return{id:uid(),title,folder,body,created:c||now(),updated:c||now()}}
function seed(){const d=k=>new Date(Date.now()-k*864e5).toISOString().slice(0,19);
 S={folders:['Estudo','Projetos'],notes:[
 mk('Bem-vindo ao Marginália','',['# Bem-vindo ao Marginália','Cada nota é um arquivo **.md** com metadados YAML. Veja *Copiar .md* no topo.','','## Links e pastas','Abra [[Roadmap]] ou a pasta [[pasta/Projetos]]. Atalho: @Estudo','As notas que citam esta aparecem em *Relações*, no fim da página.','','## Math Notes','No modo Editar, digite uma conta e termine com =','150 * 12 =','(1200 + 300) / 4 =','','## Tarefas','- [ ] Marcar uma tarefa a move para o fim da lista','- [ ] Ler o roadmap #urgente','- [x] Abrir o app','','## Texto','==Destaque== com **negrito**, *itálico* e `código`. Clique no título de uma seção para recolher.','','| Recurso | Fase |','|---|---|','| Markdown, pastas e links | 1 |','| Desenho vetorial | 2 |','','```js','const soma = (a, b) => a + b;','```'].join('\n'),d(1)),
 mk('Roadmap','Projetos',['# Roadmap','Voltar para [[Bem-vindo ao Marginália]].','## Fase 1: Markdown, pastas e links','- [x] Notas em .md com frontmatter','- [ ] Backlinks e pastas inteligentes','## Fase 2: desenho e PDF','- [ ] Bloco de desenho vetorial #urgente','- [ ] Anotador de PDF'].join('\n'),d(3)),
 mk('Juros simples','Estudo',['# Juros simples','Capital de 2500, taxa de 1,5% ao mês, por 8 meses:','2500 * 0.015 * 8 =','','Veja também [[Roadmap]]. #estudo'].join('\n'),d(12))]};}
function load(){try{const j=localStorage.getItem('ln:v1');if(j)S=JSON.parse(j)}catch(e){}if(!S.notes||!S.notes.length)seed()}
const TA=window.__TAURI__&&window.__TAURI__.core,inv=(c,a)=>TA.invoke(c,a);
const persist=n=>inv('save_note',{note:{id:n.id,title:n.title,folder:n.folder,created:n.created,updated:n.updated,body:n.body,tags:tagsOf(n),props:n.props||{}}}).catch(e=>console.error(e));
function saveNow(){if(window.AppBus)AppBus.emit('note:save',cur());if(TA){const n=cur();return n?persist(n):undefined}try{localStorage.setItem('ln:v1',JSON.stringify(S))}catch(e){}}
function save(){clearTimeout(tm);tm=setTimeout(()=>{tm=0;saveNow()},300)}
function saveFlush(){if(tm){clearTimeout(tm);tm=0;return saveNow()}}
['pagehide','beforeunload'].forEach(ev=>window.addEventListener(ev,saveFlush));document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveFlush()});
let CURC={i:-1,n:null};const cur=()=>{const c=CURC;if(c.n&&c.n.id===curId&&S.notes[c.i]===c.n)return c.n;const i=S.notes.findIndex(n=>n.id===curId);CURC={i,n:i<0?null:S.notes[i]};return CURC.n||undefined};
let tagsOf=n=>[...new Set((n.body.match(/(?:^|\s)#([\p{L}\w-]+)/gu)||[]).map(t=>t.trim().slice(1).toLowerCase()))];
const inF=(n,f)=>n.folder===f||n.folder.startsWith(f+'/');
function calc(e){e=e.replace(/,/g,'.').replace(/×/g,'*').replace(/÷/g,'/');
 if(!/^[\d\s+\-*/().%^]+$/.test(e)||!/\d/.test(e)||!/[+\-*/^%]/.test(e.trim().replace(/^-/,'')))return null;
 try{const r=Function('"use strict";return('+e.replace(/\^/g,'**')+')')();return Number.isFinite(r)?+r.toFixed(10):null}catch(x){return null}}
function link(a,b){const d=unesc(a).trim();
 if(/^(pasta|folder)\//i.test(d)||S.folders.includes(d)){const f=d.replace(/^(pasta|folder)\//i,'');return'<a class="wl fo" data-f="'+esc(f)+'">'+(b||esc(f))+'</a>'}
 const ex=S.notes.some(n=>n.title.toLowerCase()===d.toLowerCase());
 return'<a class="wl'+(ex?'':' miss')+'" data-n="'+esc(d)+'">'+(b||a)+'</a>'}
function inl(s){const cs=[],ms=[];s=s.replace(/``([^`]+(?:`[^`]+)*)``/g,(_,c)=>'\u0001'+(cs.push(c.trim())-1)+'\u0001').replace(/`([^`]+)`/g,(_,c)=>'\u0001'+(cs.push(c)-1)+'\u0001');s=s.replace(/\$([^\s$](?:[^$\n]*?[^\s$])?)\$(?!\d)/g,(_,t)=>'\u0002'+(ms.push(t)-1)+'\u0002');s=esc(s);s=s.replace(/!\[([^\]|]*)(?:\|(\d{1,4}))?\]\(assets\/([^)\s]+)(?:\s+&quot;orig:([^&\s]+)&quot;)?\)/g,(_,al,w,a,o)=>'<img data-a="'+a+'" alt="'+al+'"'+(w?' data-w="'+w+'" style="width:'+w+'px"':'')+(o?' data-o="'+o+'"':'')+'>');s=s.replace(/!\[([^\]|]*)(?:\|(\d{1,4}))?\]\((https:\/\/[^)\s]+)\)/g,(_,al,w,u)=>'<img class="rimg" loading="lazy" referrerpolicy="no-referrer" src="'+u+'" alt="'+al+'"'+(w?' style="width:'+w+'px"':'')+'>');
 s=s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(_,a,b)=>link(a,b));s=s.replace(/@\[([^\]|]+)(?:\|([^\]]+))?\]/g,(_,a,b)=>link(a,b));
 s=s.replace(/(^|\s)@([\p{L}\w\-\/]+)/gu,(m,p,f)=>S.folders.includes(f)?p+'<a class="wl fo" data-f="'+f+'">@'+f+'</a>':m);
 s=s.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/__(.+?)__/g,'<b>$1</b>').replace(/(^|[^*\w])\*(?=\S)([^*]*?\S)\*(?![\w*])/g,'$1<i>$2</i>').replace(/(^|[^\w])_(?=\S)([^_\n]*?\S)_(?![\w])/g,'$1<i>$2</i>').replace(/==(.+?)==/g,'<mark>$1</mark>').replace(/~~(.+?)~~/g,'<s>$1</s>');
 s=s.replace(/\[([^\]]+)\]\{size=(\d{1,3})\}/g,(_,t,z)=>'<span data-sz="'+z+'" style="font-size:'+Math.min(+z,200)+'px">'+t+'</span>');s=s.replace(/\[([^\]]+)\]\{\.(small|large|huge|hl-green|hl-blue|hl-pink|hl-orange|tc-red|tc-orange|tc-green|tc-blue|tc-purple|tc-pink|tc-gray)\}/g,(_,t,c)=>'<span class=\"'+(c.startsWith('hl-')?'hl '+c:c.startsWith('tc-')?'tc '+c:'sz-'+c)+'\">'+t+'</span>');s=s.replace(/\[([^\]]+)\]\((https?:[^)\s]+|mailto:[^)\s]+|#[^)\s]*|\/[^)\s]*|\.{1,2}\/[^)\s]*)(?:\s+&quot;[^&]*&quot;)?\)/g,'<a class="wl" href="$2" target="_blank" rel="noopener">$1</a>');s=s.replace(/&lt;(https?:\/\/[^&\s]+)&gt;/g,'<a class="wl" href="$1" target="_blank" rel="noopener">$1</a>');
 s=s.replace(/(^|\s)#([\p{L}\w-]+)/gu,'$1<span class="tg" data-t="$2">#$2</span>');
 return s.replace(/\u0002(\d+)\u0002/g,(_,n)=>'<span class=\"mx\" data-tex=\"'+esc(ms[n])+'\"></span>').replace(/\u0001(\d+)\u0001/g,(_,n)=>'<code>'+esc(cs[n])+'</code>')}
function md(src){const L=src.split('\n'),h=[],st=[];let i=0,pi=0,ph=0;const tg=()=>{if(h.length>ph&&/^<(div class="(cb|tb|mx|emb)[" ]|hr>)/.test(h[h.length-1]))h[h.length-1]=h[h.length-1].replace(/^<(\w+)/,'<$1 data-src="'+esc(L.slice(pi,i).join('\n'))+'"');pi=i;ph=h.length};
 const close=l=>{while(st.length&&st[st.length-1]>=l){h.push('</details>');st.pop()}};
 const row=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
 while(i<L.length){tg();const t=L[i];let m;
  if(/^```/.test(t)){const c=[],s0=i,lg=t.slice(3).trim();i++;while(i<L.length&&!/^```/.test(L[i]))c.push(L[i++]);i++;if(lg.split(/\s+/)[0]==='draw'){h.push(drawBlk(c.join('\n'),s0,c.length,lg));continue}
   if(lg.split(/\s+/)[0]==='mermaid'){h.push('<div class="mmd" data-src="'+esc(L.slice(s0,i).join('\n'))+'"><button class="mmt" data-mmt contenteditable="false">Código</button><div class="mmo"></div><pre class="mmc">'+esc(c.join('\n'))+'</pre></div>');continue}
   if(lg.split(/\s+/)[0]==='canvas'){h.push(cnvBlk(L.slice(s0,i).join('\n')));continue}
   if(lg.split(/\s+/)[0]==='kanban'){h.push(kbBlk(c,s0,L.slice(s0,i).join('\n')));continue}
   if(lg.split(/\s+/)[0]==='pdf'){h.push(pdfBlk(lg.split(/\s+/)[1]||'',c.join('\n'),s0,c.length));continue}
   if(lg.split(/\s+/)[0]==='audio'){h.push('<div class="au" data-a="'+esc(lg.split(/\s+/)[1]||'')+'" data-m="'+esc(c.join('\n'))+'"><audio controls preload="metadata"></audio></div>');continue}
   {const lw=lg.split(/\s+/)[0]||'';h.push('<div class="cb" data-lang="'+esc(lw)+'"><button class="cp">copiar</button>'+(lw?'<span class="cbl">'+esc(lw)+'</span>':'')+'<pre><code>'+hl(c.join('\n'),lg)+'</code></pre></div>')}continue}
  if(m=t.match(/^(#{1,6})\s+(.*)/)){const l=m[1].length;if(isR()||l>3){h.push('<h'+l+'>'+inl(m[2])+'</h'+l+'>');i++;continue}close(l);
   h.push('<details'+(CL.has(m[2])?'':' open')+' data-k="'+esc(m[2])+'"><summary><h'+l+'>'+inl(m[2])+'</h'+l+'></summary>');st.push(l);i++;continue}
  if(/^\$\$/.test(t)){let tx=t.replace(/^\$\$/,'');if(/\$\$\s*$/.test(tx))tx=tx.replace(/\$\$\s*$/,'');else{i++;while(i<L.length&&!/\$\$\s*$/.test(L[i]))tx+='\n'+L[i++];if(i<L.length)tx+='\n'+L[i].replace(/\$\$\s*$/,'')}i++;h.push('<div class="mx" data-tex="'+esc(tx.trim())+'"></div>');continue}
  if(/^<details(\s+open)?>\s*$/i.test(t)){const i0=i,op=/open/i.test(t),inn=[];let sm='',dp=1,j=i+1,mm2;
   if(j<L.length&&(mm2=L[j].match(/^<summary>(.*)<\/summary>\s*$/i))){sm=mm2[1];j++}
   while(j<L.length){if(/^<details/i.test(L[j]))dp++;if(/^<\/details>/i.test(L[j])&&--dp===0)break;inn.push(L[j++])}
   const ib=inn.join('\n'),hm=sm.match(/^(#{2,3})\s+(.*)/),med=/```(?:draw|pdf|audio)/.test(ib);i=j+1;
   const body=md(med?ib.replace(/```(?:draw|pdf|audio)[^\n]*\n[\s\S]*?\n```/g,'*[mídia: abra no Markdown]*'):ib).replace(/<input type="checkbox" data-l="\d+"/g,isR()?'<input type="checkbox"':'<input type="checkbox" disabled');
   h.push('<div class="tgl'+(op?' open':'')+'" data-h="'+(hm?hm[1].length:0)+'"'+(med?' data-src="'+esc(L.slice(i0,i).join('\n'))+'"':'')+'><div class="tgh"><button class="ta" tabindex="-1">▸</button><span class="tt2">'+inl(hm?hm[2]:sm)+'</span></div><div class="tgb">'+body+'</div></div>');continue}
  if(m=t.match(/^!(?:\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|@\[([^\]|]+)(?:\|([^\]]+))?\])\s*$/)){h.push(embed((m[1]||m[3]).trim(),m[2]||m[4]));i++;continue}
  if(/^\s*(-{3,}|\*{3,})\s*$/.test(t)){h.push('<hr>');i++;continue}
  if(/^\|/.test(t)&&/^\|?[\s:|-]+\|[\s:|-]*$/.test(L[i+1]||'')){const hd=splitRow(t),al=splitRow(L[i+1]).map(x=>/^:-+:$/.test(x)?'center':/-:$/.test(x)?'right':/^:-/.test(x)?'left':''),rs=[];i+=2;while(i<L.length&&/^\|/.test(L[i]))rs.push(splitRow(L[i++]));
   let op={};const am=(L[i]||'').match(/^<!--tbl (.*)-->\s*$/);if(am){try{op=JSON.parse(am[1])}catch(x){}i++}h.push(tableHtml(hd,al,rs,op));continue}
  if(/^\s*([-*+]|\d+[.)])\s/.test(t)){const it=[],ord=/^\s*\d+[.)]/.test(t),start=ord?+t.match(/^\s*(\d+)[.)]/)[1]:1;
   while(i<L.length&&/^\s*([-*+]|\d+[.)])\s/.test(L[i])&&/^\s*\d+[.)]/.test(L[i])===ord){it.push([i,L[i]]);i++}
   h.push((ord?'<ol'+(start!==1?' start="'+start+'"':'')+'>':'<ul>')+it.map(([n,s])=>{const c=s.match(/^\s*(?:[-*+]|\d+[.)])\s\[( |x|X)\]\s(.*)/),ind=(s.match(/^\s*/)[0].length>>1)*16;
    if(c){const dn=c[1]!==' ';return'<li class="tk'+(dn?' dn':'')+'" data-i="'+s.match(/^\s*/)[0].length+'" style="margin-left:'+(ind-20)+'px"><input type="checkbox" data-l="'+n+'"'+(dn?' checked':'')+'> '+inl(c[2])+'</li>'}
    return'<li data-o="'+(ord?1:0)+'" data-i="'+s.match(/^\s*/)[0].length+'" style="margin-left:'+ind+'px">'+inl(s.replace(/^\s*([-*+]|\d+[.)])\s/,''))+'</li>'}).join('')+(ord?'</ol>':'</ul>'));continue}
  if(/^>/.test(t)){const q=[];while(i<L.length&&/^>/.test(L[i]))q.push(L[i++].replace(/^>\s?/,''));const cm0=q[0].match(/^\[!(\w+)((?:\|[^\]]*)?)\][+-]?\s*(.*)/),cm=cm0&&[cm0[0],cm0[1],cm0[3]],cmeta=cm0?coMeta(cm0[2]):{};
   if(cm){const ct=cm[1].toLowerCase(),CI={note:'✎',info:'ℹ️',tip:'❓',hint:'💡',important:'❗',success:'✔',check:'✔',done:'✔',question:'?',help:'?',faq:'?',warning:'⚠️',caution:'⚠',attention:'⚠',failure:'✖',fail:'✖',missing:'✖',danger:'⚡',error:'⚡',bug:'🐞',example:'≡',quote:'❝',cite:'❝',abstract:'☰',summary:'☰',tldr:'☰',todo:'☑'};h.push('<div class="callout" data-ct="'+esc(ct)+'" style="'+coStyle(cmeta)+'" data-ci="'+esc(cmeta.icon||CALLI[ct]||CI[ct]||'✎')+'" data-cn=""><div class="cbd">'+(cm[2]?'':'<p><b class="con">'+esc(coName(ct))+'</b></p>')+[cm[2],...q.slice(1)].filter(x=>x!=='').map(x=>'<p>'+inl(x)+'</p>').join('')+'</div></div>');continue}
   h.push('<blockquote>'+q.map(inl).join('<br>')+'</blockquote>');continue}
  i++;if(!t.trim())continue;
  if(m=t.match(/^\s*([^=]+?)\s*=\s*[\d.,\-]*\s*$/)){const r=calc(m[1]);if(r!==null){h.push('<p>'+inl(m[1])+' = <span class="res">'+fmt(r)+'</span></p>');continue}}
  h.push('<p>'+inl(t)+'</p>')}
 tg();close(0);return h.join('')}
const yq=s=>String(s??'').replace(/[\r\n]+/g,' ').replace(/"/g,'\\"');
function toMd(n){return'---\nid: "'+yq(n.id)+'"\ntitle: "'+yq(n.title)+'"\nfolder: "'+yq(n.folder)+'"\ncreated: '+yq(n.created)+'\nupdated: '+yq(n.updated)+'\ntags: ['+tagsOf(n).join(', ')+']'+pyaml(n)+'\n---\n\n'+n.body}
function rel(n){const k='[['+n.title.toLowerCase(),by=S.notes.filter(x=>x.id!==n.id&&(x.body.toLowerCase().includes(k+']]')||x.body.toLowerCase().includes(k+'|')));
 const tg=tagsOf(n);
 return'<div id="rel"><strong>Relações</strong><b>Citada por</b>'+(by.length?by.map(x=>'<div><a class="wl" data-id="'+x.id+'">'+esc(x.title)+'</a></div>').join(''):'<span class="mu">Nenhuma nota cita esta ainda.</span>')+
 '<b>Pasta</b>'+(n.folder?'<a class="wl fo" data-f="'+esc(n.folder)+'">'+esc(n.folder)+'</a>':'<span class="mu">Raiz</span>')+
 (tg.length?'<b>Tags</b>'+tg.map(t=>'<span class="tg" data-t="'+t+'">#'+t+'</span> ').join(''):'')+'</div>'}
function dupTitleBody(n){const L=String(n.body||'').split('\n');for(let i=0;i<Math.min(3,L.length);i++){const m=L[i].match(/^#\s+(.*)/);if(m&&m[1].trim().toLowerCase()===(n.title||'').trim().toLowerCase()){L[i]='';break}}return L.join('\n')}
function renderPV(){const n=cur();if(!n)return;
 $('#pv').innerHTML=(UI.meta?'<details class="fm"><summary>Metadados (YAML)</summary><pre>'+esc(toMd({...n,body:''}).trim())+'</pre></details>':'')+md(dupTitleBody(n))+(UI.rel?rel(n):'');hydrate();document.querySelectorAll(':is(#pv,.cmw-c) .pdfb').forEach(loadPdf);hydMath();isR()?richPrep():$('#pv').removeAttribute('contenteditable');roApply()}
function fsel(n){$('#fs').innerHTML='<option value="">Raiz</option>'+S.folders.map(f=>'<option'+(f===n.folder?' selected':'')+' value="'+esc(f)+'">'+esc(f)+'</option>').join('')}
function show(){const n=cur();if(!n)return;const ti=$('#ti');if(document.activeElement!==ti||!isUntitled(n.title))ti.value=isUntitled(n.title)?'':n.title;ti.placeholder=UI.lang==='en'?'Untitled':'Sem título';fsel(n);$('#ed').value=n.body;renderPV();renderPr();pkHide();pgApply();cvApply()}
const SM=[['s7','Últimos 7 dias',n=>new Date(n.created)>Date.now()-7*864e5],['su','#urgente',n=>tagsOf(n).includes('urgente')],['st','Tarefas pendentes',n=>/^\s*[-*]\s\[ \]/m.test(n.body)]];
function listFor(){const v=view;
 if(v.t==='d')return['Notas de '+fmtDay(v.d),S.notes.filter(n=>noteDates(n).includes(v.d))];
 if(v.t==='f')return[v.f,S.notes.filter(n=>inF(n,v.f))];
 if(v.t==='s'){const s=sms().find(x=>x[0]===v.id);return[s[1],S.notes.filter(s[2])]}
 if(v.t==='q')return['Busca: '+v.q,runQ(v.q)];
 return['Todas as notas',S.notes]}
let card=(n,q)=>'<div class="cd" draggable="true" data-id="'+n.id+'" tabindex="0"><b>'+esc(n.title)+'</b><br><small>'+(esc(n.folder)||'Raiz')+' · '+n.updated.slice(0,10)+'</small><p>'+esc(snip(n,q))+'</p></div>';
function renderSB(){
 $('#sm').innerHTML=sms().map(s=>'<div class="it'+(view.t==='s'&&view.id===s[0]?' on':'')+'" data-s="'+s[0]+'"><span>'+s[1]+'</span><small>'+S.notes.filter(s[2]).length+'</small></div>').join('');
 $('#fl').innerHTML='<div class="it'+(view.t==='all'?' on':'')+'" data-all="1"><span>Todas as notas</span><small>'+S.notes.length+'</small></div>'+
 [...S.folders].sort().map(f=>'<div class="it'+(view.t==='f'&&view.f===f?' on':'')+'" data-f="'+esc(f)+'" style="padding-left:'+(8+14*f.split('/').length-14)+'px"><span>'+esc(f.split('/').pop())+'</span><small>'+S.notes.filter(n=>inF(n,f)).length+'</small><button class="fx" data-fx="'+esc(f)+'" aria-label="Opções da pasta">⋯</button></div>').join('')}
function go(v){view=v;$('#sb').classList.remove('open');
 if(v.t==='n'&&cur()){document.body.dataset.v='n';show()}
 else{document.body.dataset.v='l';const[t,ns]=listFor();
  $('#lv').innerHTML='<div class="lh"><h2>'+esc(t)+'</h2><span class="lx">'+(view.t==='q'?'<input id="sn" placeholder="Nome para salvar a busca"><button id="ss">Salvar como pasta inteligente</button>':'')+(view.t==='s'&&SMC.some(c=>c.id===view.id)?'<button id="sd">Excluir pasta inteligente</button>':'')+'<button id="ln">Nova nota aqui</button></span></div><div class="gr">'+(ns.length?ns.map(n=>card(n,view.q)).join(''):'<p class="mu">Nenhuma nota aqui. Use “Nova nota aqui” para criar a primeira.</p>')+'</div>'}
 renderSB()}
function openId(id){curId=id;go({t:'n'});if(window.AppBus)AppBus.emit('note:open',cur())}
function newNote(f){const u=UI.lang==='en'?'Untitled':'Sem título',n=mk(u,f||'','');if(view.t==='d')n.props={date:view.d};S.notes.unshift(n);save();openId(n.id);setTimeout(()=>{const t=$('#ti');if(t&&!t.readOnly)t.focus();else $('#ed').focus()},60)}
const isUntitled=t=>/^(Sem título|Untitled)( \d+)?$/.test(t||'');
function openTitle(t){const n=S.notes.find(x=>x.title.toLowerCase()===t.toLowerCase());if(n)return openId(n.id);
 const m=mk(t,cur()?cur().folder:'','# '+t+'\n\n');S.notes.unshift(m);save();openId(m.id)}
async function copy(t,b){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{ok=document.execCommand('copy')}catch(x){}a.remove()}
 if(b){const o=b.textContent;b.textContent=ok?'Copiado':'Não copiou';setTimeout(()=>b.textContent=o,1200)}else toast(ok?'Copiado':'Não foi possível copiar');return ok}
document.addEventListener('click',e=>{const t=e.target;let a;
 if(isR()&&t.closest&&t.closest(':is(#pv,.cmw-c) .wl,:is(#pv,.cmw-c) .tg,:is(#pv,.cmw-c) [data-ts],:is(#pv,.cmw-c) [data-id]')&&!t.closest('.emb,#rel')&&!(e.ctrlKey||e.metaKey))return;
 else if(t.id==='nn'){newNote(view.t==='f'?view.f:'')}
 else if(t.id==='ln'){newNote(view.t==='f'?view.f:'')}
 else if(t.id==='mb')$('#sb').classList.toggle('open');
 else if(t.id==='th'){const r=document.documentElement,dk=matchMedia('(prefers-color-scheme: dark)').matches;r.dataset.theme=(r.dataset.theme||(dk?'dark':'light'))==='dark'?'light':'dark'}
 else if(t.id==='cm')copy(toMd(cur()),t);
 else if(t.id==='dl'){if(t.dataset.c){const did=curId;delTrash();if(FH)fsDel(did);if(TA)inv('delete_note',{id:did});S.notes=S.notes.filter(n=>n.id!==did);curId=(S.notes[0]&&S.notes[0].id)||null;save();go({t:'all'})}else{t.dataset.c=1;t.textContent='Confirmar?';setTimeout(()=>{delete t.dataset.c;t.textContent='Excluir'},3000)}}
 else if(t.dataset.m&&t.closest('#bar')){document.body.dataset.m=t.dataset.m;modeChanged();document.querySelectorAll('[data-m]').forEach(b=>b.tagName==='BUTTON'&&b.classList.toggle('on',b===t))}
 else if(t.classList.contains('cp')){const pre=t.closest('.cb')?.querySelector('pre');copy(pre?pre.textContent:(t.nextElementSibling?.textContent||''),t)}
 else if(t.dataset.fmode!==undefined){FM=!FM;document.querySelectorAll('.pdfb').forEach(b=>b.classList.toggle('fm',FM));document.querySelectorAll('[data-fmode]').forEach(b=>{b.classList.toggle('on',FM);b.textContent=FM?'Dedo: anotar':'Dedo: rolar'})}
 else if(t.id==='ss')saveSmart();
 else if(t.id==='sd'){SMC=SMC.filter(c=>c.id!==view.id);persistSM();go({t:'all'})}
 else if(t.id==='at')$('#fi').click();
 else if(t.id==='rc')rec();
 else if(t.id==='xb'){$('#ex').hidden=!$('#ex').hidden}
 else if(t.dataset.x){$('#ex').hidden=true;doExport(t.dataset.x)}
 else if(t.dataset.tool){TL=t.dataset.tool;SEL=[];document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b===t))}
 else if(t.dataset.act){const el=t.closest('.dw'),ss=JSON.parse(el.dataset.j);if(t.dataset.act==='undo')ss.pop();else ss.length=0;fin({el,sv:el.querySelector('svg'),ss})}
 else if(t.id==='ad'){const ed=$('#ed'),p=ed.selectionStart;ed.setRangeText('\n```draw\n[]\n```\n',p,p,'end');ed.dispatchEvent(new Event('input'))}
 else if(isR()&&t.type==='checkbox'&&t.closest('#pv,.cmw-c')){t.closest('li').classList.toggle('dn',t.checked);richSync()}
 else if(t.dataset.l!==undefined&&t.type==='checkbox'){const n=cur();if(!n)return;const ln=+t.dataset.l,L=n.body.split('\n');
  L[ln]=L[ln].replace(/\[( |x|X)\]/,t.checked?'[x]':'[ ]');
  if(t.checked){let k=ln;while(k+1<L.length&&/^\s*(?:[-*+]|\d+[.)])\s\[( |x|X)\]/.test(L[k+1]))k++;if(k>ln){const[x]=L.splice(ln,1);L.splice(k,0,x)}}
  n.body=L.join('\n');n.updated=now();$('#ed').value=n.body;save();renderPV();renderSB()}
 else if(a=t.closest('.wl[data-n]'))openTitle(a.dataset.n);
 else if((a=t.closest('[data-ts]'))&&!t.closest('input,.tg')){if(a._au){a._au.currentTime=+a.dataset.ts;a._au.play()}}
 else if(a=t.closest('[data-id]'))openId(a.dataset.id);
 else if((a=t.closest('[data-f]'))&&!t.closest('.fx,.fco,.fmv,.fmvs,#xm,.pop,.mdl'))go({t:'f',f:a.dataset.f});
 else if(a=t.closest('[data-s]'))go({t:'s',id:a.dataset.s});
 else if(t.closest('[data-all]'))go({t:'all'});
 else if(a=t.closest('.tg')){$('#q').value='#'+a.dataset.t;go({t:'q',q:'#'+a.dataset.t})}});
document.addEventListener('toggle',e=>{const d=e.target;if(d.tagName==='DETAILS'&&d.dataset.k!==undefined){d.open?CL.delete(d.dataset.k):CL.add(d.dataset.k)}},true);
$('#ed').addEventListener('input',e=>{const ed=e.target,n=cur();if(!n)return;
 if(e.data==='='){const p=ed.selectionStart,ls=ed.value.lastIndexOf('\n',p-1)+1,r=calc(ed.value.slice(ls,p-1).replace(/^\s*[-*]\s+/,''));if(r!==null)ed.setRangeText(' '+fmt(r),p,p,'end')}
 n.body=ed.value;n.updated=now();save();renderPV()});
$('#ti').addEventListener('input',e=>{const n=cur();if(!n)return;const t=e.target;if(/[\r\n\t]/.test(t.value)){const a=t.selectionStart,b=t.selectionEnd;t.value=t.value.replace(/[\r\n\t]/g,' ');try{t.setSelectionRange(a,b)}catch(_){}}n.title=t.value.trim()?t.value:(UI.lang==='en'?'Untitled':'Sem título');n.updated=now();save();renderSB()});
$('#fs').addEventListener('change',e=>{const n=cur();if(!n)return;n.folder=e.target.value;n.updated=now();save();renderSB();renderPV()});
$('#q').addEventListener('input',e=>{const v=e.target.value.trim();v?go({t:'q',q:v}):go({t:'all'})});
$('#nf').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const f=e.target.value.trim().replace(/^\/|\/$/g,'');if(!f)return;
 f.split('/').reduce((p,s)=>{const x=p?p+'/'+s:s;if(!S.folders.includes(x))S.folders.push(x);return x},'');e.target.value='';if(TA)inv('create_folder',{path:f});save();go({t:'f',f})});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('cd'))openId(e.target.dataset.id)});
/*EXPORT-START*/
const KW='abstract|as|async|await|break|case|catch|class|const|continue|def|default|do|elif|else|enum|except|export|extends|false|finally|fn|for|from|function|if|impl|import|in|is|lambda|let|match|mod|new|None|not|null|or|and|pass|pub|raise|return|self|static|struct|super|switch|this|throw|true|try|type|use|var|void|while|with|yield|True|False|undefined|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|JOIN|CREATE|TABLE';
const RC=/(\/\/.*|\/\*[\s\S]*?\*\/)/.source,RH=/(#.*)/.source,RS=/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b/.source;
function hl(code,lg){lg=(lg||'').toLowerCase();if(!lg||lg==='text'||lg==='txt')return esc(code);
 const re=new RegExp((/^(py|python|sh|bash|zsh|yaml|yml|toml|rb|ruby|r|ini)$/.test(lg)?RH:RC)+'|'+RS+String.raw`|\b(${KW})\b`,'g');
 let o='',i=0,m;while(m=re.exec(code)){o+=esc(code.slice(i,m.index));o+='<span class="'+(m[1]?'c':m[2]?'s':m[3]?'n':'k')+'">'+esc(m[0])+'</span>';i=re.lastIndex}
 return o+esc(code.slice(i))}
const plain=s=>s.replace(/@\[([^\]|]+)\|([^\]]+)\]/g,'$2').replace(/@\[(?:pasta\/)?([^\]|]+)\]/g,'$1').replace(/\[([^\]]+)\]\{(?:\.(?:small|large|huge|hl-\w+)|size=\d+)\}/g,'$1').replace(/!\[([^\]]*)\]\(assets\/[^)]*\)/g,'[imagem: $1]').replace(/!\[\[([^\]]+)\]\]/g,'[incorporada: $1]').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,'$2').replace(/\[\[(?:pasta\/)?([^\]]+)\]\]/gi,'$1').replace(/\*\*(.+?)\*\*/g,'$1').replace(/(^|[^*])\*([^*]+)\*/g,'$1$2').replace(/==(.+?)==/g,'$1').replace(/~~(.+?)~~/g,'$1').replace(/`([^`]+)`/g,'$1').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'$1 ($2)');
const mth=s=>{const m=s.match(/^\s*([^=]+?)\s*=\s*[\d.,\-]*\s*$/),r=m&&calc(m[1]);return r!=null?m[1].trim()+' = '+fmt(r):s};
function flat(b){const o=[];let c=false;for(const l of b.split('\n')){
 const f=l.match(/^```(.*)/);if(f){if(!c){c=true;if(/^(draw|audio|pdf)/.test(f[1].trim())){o.push({k:'p',t:({d:'[desenho]',a:'[áudio]',p:'[PDF anotado]'})[f[1].trim()[0]]});c='x'}}else c=false;continue}
 if(c==='x')continue;if(c){o.push({k:'c',t:l});continue}
 if(/^\|?[\s:|-]+\|[\s:|-]*$/.test(l)&&l.includes('-'))continue;
 let m;if(m=l.match(/^(#{1,3})\s+(.*)/)){o.push({k:'h'+m[1].length,t:plain(m[2])});continue}
 o.push({k:l.trim()?'p':'g',t:plain(mth(l.replace(/^(\s*)[-*]\s\[[xX]\]\s/,'$1[x] ').replace(/^(\s*)[-*]\s(?!\[)/,'$1- ')))})}
 return o}
const toTxt=n=>n.title+'\n'+'='.repeat(n.title.length)+'\n\n'+flat(n.body).map(x=>x.k==='c'?'    '+x.t:x.t).join('\n')+'\n';
function toPdf(n){const PP=pdfDims(n),FS={h1:[1,20],h2:[1,16],h3:[1,13],p:[0,11],c:[2,9],g:[0,6]};
 const lat=t=>t.replace(/\t/g,'    ').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[–—]/g,'-').replace(/[•▸]/g,'*').replace(/[^\x20-\x7e\xa0-\xff]/g,'?');
 const wrap=(t,w)=>{const o=[];let c='';for(const wd of t.split(' ')){const u=c?c+' '+wd:wd;if(u.length>w&&c){o.push(c);c=wd}else c=u;while(c.length>w){o.push(c.slice(0,w));c=c.slice(w)}}o.push(c);return o};
 const pg=[];let cs=[],y=PP[1]-52;
 for(const x of [{k:'h1',t:n.title},{k:'g',t:''},...flat(n.body)]){const[f,sz]=FS[x.k],w=Math.floor((PP[0]-100)/(sz*(f===2?.6:.55))),t=lat(x.t);
  const ln=f===2?(t.match(new RegExp('.{1,'+w+'}','g'))||['']):wrap(t,w);if(x.k[0]==='h')y-=8;
  for(const L of ln){if(y<55){pg.push(cs.join('\n'));cs=[];y=PP[1]-52}y-=sz*1.35;cs.push('BT /F'+(f+1)+' '+sz+' Tf 50 '+y.toFixed(1)+' Td ('+L.replace(/[\\()]/g,'\\$&')+') Tj ET')}}
 pg.push(cs.join('\n'));
 let out='%PDF-1.4\n';const off=[];const add=(id,b)=>{off[id]=out.length;out+=id+' 0 obj\n'+b+'\nendobj\n'};
 add(1,'<</Type/Catalog/Pages 2 0 R>>');add(2,'<</Type/Pages/Count '+pg.length+'/Kids['+pg.map((_,i)=>(7+2*i)+' 0 R').join(' ')+']>>');
 ['Helvetica','Helvetica-Bold','Courier'].forEach((fn,i)=>add(3+i,'<</Type/Font/Subtype/Type1/BaseFont/'+fn+'/Encoding/WinAnsiEncoding>>'));
 pg.forEach((c,i)=>{add(6+2*i,'<</Length '+c.length+'>>\nstream\n'+c+'\nendstream');add(7+2*i,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+PP[0]+' '+PP[1]+']/Resources<</Font<</F1 3 0 R/F2 4 0 R/F3 5 0 R>>>>/Contents '+(6+2*i)+' 0 R>>')});
 const xr=out.length,N=6+2*pg.length;
 out+='xref\n0 '+N+'\n0000000000 65535 f \n'+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size '+N+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF';
 return Uint8Array.from(out,ch=>ch.charCodeAt(0)&255)}
/*EXPORT-PURE-END*/
const EXCSS=`:root{--ink:#1c1c1e;--bg:#fff;--mu:#76767b;--ln:#e0e0e5;--cd:#f2f2f7;--ac:#a86f00;--acs:#fff1bf;--hl:#ffe680;--k:#ad3da4;--s:#d12f1b;--c:#707f8c;--n:#272ad8;--tc-gray:#e5e5ea;--tc-yellow:#fff1a8;--tc-green:#c8f2d4;--tc-blue:#cce6ff;--tc-pink:#ffd6e8;--tc-orange:#ffe0b8}
@media(prefers-color-scheme:dark){:root{--ink:#f5f5f7;--bg:#1c1c1e;--mu:#98989f;--ln:#38383a;--cd:#2c2c2e;--ac:#ffd60a;--acs:#3a3210;--hl:#6b5a10;--k:#fc5fa3;--s:#fc6a5d;--c:#7f8c98;--n:#d0bf69}}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 -apple-system,"Segoe UI",system-ui,sans-serif}article{max-width:720px;margin:0 auto;padding:32px 20px 80px}.nt{font-size:34px;margin:0 0 .4em}
h1{font-size:28px}h2{font-size:23px}h3{font-size:19px}summary{list-style:none}summary h1,summary h2,summary h3{margin:.6em 0 .2em}p{margin:.35em 0}
mark{background:var(--hl);color:inherit;padding:0 2px;border-radius:2px}code{font:14px ui-monospace,Menlo,Consolas,monospace;background:var(--cd);padding:1px 5px;border-radius:4px}
pre{background:var(--cd);padding:12px;border-radius:10px;overflow-x:auto}pre code{padding:0;background:none}.k{color:var(--k)}.s{color:var(--s)}.c{color:var(--c)}.n{color:var(--n)}
.tb{overflow-x:auto;max-width:100%}table{border-collapse:collapse}th,td{border:1px solid var(--ln);padding:6px 12px;text-align:left;box-sizing:border-box;overflow-wrap:break-word;word-break:normal;vertical-align:top}th{background:var(--cd)}.tbl-dc th,.tbl-dc td{padding:3px 8px;font-size:.92em}.tbl-dl th,.tbl-dl td{padding:12px 18px}.tbl-bh th,.tbl-bh td{border-width:0 0 1px}.tbl-bn th,.tbl-bn td{border:0}.tbl-st tbody tr:nth-child(even) td{background:var(--cd)}.tbl-nh thead{display:none}.hc-gray th{background:var(--tc-gray);color:#1c1c1e}.hc-yellow th{background:var(--tc-yellow);color:#1c1c1e}.hc-green th{background:var(--tc-green);color:#1c1c1e}.hc-blue th{background:var(--tc-blue);color:#1c1c1e}.hc-pink th{background:var(--tc-pink);color:#1c1c1e}.hc-orange th{background:var(--tc-orange);color:#1c1c1e}.tbfx{font-variant-numeric:tabular-nums;color:var(--ac);font-weight:600}.tbfx-err{color:#e5484d}blockquote{margin:.5em 0;padding:2px 14px;border-left:3px solid var(--ac);color:var(--mu)}
.wl{color:var(--ac)}.tg{color:var(--ac);background:var(--acs);border-radius:10px;padding:0 7px;font-size:.85em}.res{font-weight:600;color:var(--ac)}li.tk{list-style:none}li.dn{color:var(--mu)}
.dw{margin:12px 0}.dc{display:block;width:100%;height:auto;border:1px solid var(--ln);border-radius:12px}@media print{body{background:#fff;color:#000}}`;
function toHtml(n){const d=document.createElement('div');d.innerHTML=md(dupTitleBody(n));
 d.querySelectorAll('.cp,.dt,.te-b').forEach(e=>e.remove());d.querySelectorAll('[data-src]').forEach(e=>e.removeAttribute('data-src'));d.querySelectorAll('.mx').forEach(e=>{try{e.innerHTML=window.katex?katex.renderToString(e.dataset.tex,{output:'mathml',displayMode:e.tagName==='DIV',throwOnError:false}):esc(e.dataset.tex)}catch(x){e.textContent=e.dataset.tex}});d.querySelectorAll('img[data-a]').forEach(i=>i.replaceWith('[imagem: '+(i.alt||i.dataset.a)+' (assets/'+i.dataset.a+')]'));d.querySelectorAll('.au').forEach(a=>a.replaceWith('[áudio gravado]'));d.querySelectorAll('.pdfb').forEach(a=>a.replaceWith('[PDF anotado]'));
 d.querySelectorAll('a.wl[data-n],a.wl[data-f],a.wl[data-id]').forEach(a=>{const e=document.createElement('span');e.className='wl';e.textContent=a.textContent;a.replaceWith(e)});
 d.querySelectorAll('input[type=checkbox]').forEach(i=>i.disabled=true);
 d.querySelectorAll('details').forEach(x=>x.setAttribute('open',''));d.querySelectorAll('.dw').forEach(e=>e.removeAttribute('data-j'));
 return'<!DOCTYPE html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(n.title)+'</title><style>'+EXCSS+'</style></head><body><article><h1 class="nt">'+esc(n.title)+'</h1>'+d.innerHTML+'</article></body></html>'}
let DLp=Promise.resolve(null);try{if(window.claude&&claude.use){DLp=claude.use('downloads').catch(()=>null);DLp.then(d=>{if(!d)$('#exw').style.display='none'})}}catch(e){}
const EXPORT_MIME={md:'text/markdown;charset=utf-8',markdown:'text/markdown;charset=utf-8',html:'text/html;charset=utf-8',txt:'text/plain;charset=utf-8',csv:'text/csv;charset=utf-8',json:'application/json;charset=utf-8',pdf:'application/pdf',zip:'application/zip',doc:'application/msword',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',webm:'audio/webm'};
function exportName(filename){let name=String(filename||'nota').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').replace(/\.\./g,'-').trim().replace(/^\.+|\.+$/g,'')||'nota';
 const dot=name.lastIndexOf('.'),ext=dot>0?name.slice(dot):'',enc=new TextEncoder();let base=dot>0?name.slice(0,dot):name;
 while(enc.encode(base+ext).length>180&&base.length)base=base.slice(0,-1);
 return (base.trim()||'nota')+ext}
function exportBlob(filename,data){const ext=(filename.split('.').pop()||'').toLowerCase(),type=(data instanceof Blob&&data.type)||EXPORT_MIME[ext]||'application/octet-stream';
 return data instanceof Blob?(data.type===type?data:new Blob([data],{type})):new Blob([data],{type})}
async function exportBytes(blob){return new Uint8Array(await blob.arrayBuffer())}
function bytesBase64(bytes){let out='';for(let i=0;i<bytes.length;i+=0x8000)out+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(out)}
const exportCancelled=()=>{const e=new Error('cancelled');e.code='declined';return e};
/* Uma só saída para compartilhar/exportar. Android abre a folha nativa pelo
   plugin já instalado; desktop Tauri abre o diálogo nativo de guardar;
   navegador baixa. Nunca fingir sucesso só porque um <a download> foi
   clicado numa WebView, onde esse clique pode não fazer nada. */
async function saveFile(filename,data){filename=exportName(filename);const blob=exportBlob(filename,data),mime=blob.type.split(';')[0];
 const DL=await DLp;if(DL){await DL.save({filename,data:blob});return{outcome:'saved',filename}}
 const core=window.__TAURI__&&window.__TAURI__.core;
 if(core&&core.invoke){const bytes=await exportBytes(blob);
  try{const r=await core.invoke('export_file',{name:filename,data:Array.from(bytes)});
   if(r&&r.outcome==='saved')return{outcome:'saved',filename,path:r.path||null};
   if(r&&r.outcome==='cancelled')throw exportCancelled();
   if(!r||r.outcome!=='unsupported')throw new Error('export_file: resposta inesperada');
  }catch(e){if(e&&e.code==='declined')throw e;
   /* Versões antigas sem o comando desktop ainda podem compartilhar no
      Android; qualquer outra falha sobe para o chamador avisar. */
   if(!/export_file|unknown command|not found/i.test(String(e&&e.message||e)))throw e}
  if(bytes.length>20*1024*1024)throw new Error('Arquivo maior que 20 MB: compartilhe pelo backup no computador ou reduza os anexos');
  const shared=await core.invoke('plugin:share-file|share',{data:bytesBase64(bytes),name:filename,mime,title:filename});
  if(shared&&shared.outcome==='shared')return{outcome:'shared',filename};
  if(shared&&shared.outcome==='cancelled')throw exportCancelled();
  if(!shared||shared.outcome!=='unsupported')throw new Error('Compartilhar: resposta inesperada')}
 const file=typeof File!=='undefined'?new File([blob],filename,{type:mime}):null;
 if(file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})&&/Android|iPhone|iPad/i.test(navigator.userAgent||'')){
  try{await navigator.share({files:[file],title:filename});return{outcome:'shared',filename}}
  catch(e){if(e&&e.name==='AbortError')throw exportCancelled();throw e}}
 const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=filename;a.rel='noopener';document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);return{outcome:'downloaded',filename}}
async function toHtmlExport(n){let html=toHtml(n);const names=[...new Set([...n.body.matchAll(/!\[[^\]]*\]\(assets\/([^\s)]+)\)/g)].map(m=>m[1]))];
 for(const name of names){try{const b=await getA(name);if(!b)continue;const data='data:'+(b.type||mime(name))+';base64,'+bytesBase64(await exportBytes(b));
  html=html.replace('[imagem: '+name+']','<img alt="" src="'+data+'">');
  const escName=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  html=html.replace(new RegExp('\\[imagem: [^\\]]*'+escName+'[^\\]]*\\]'),'<img alt="" src="'+data+'">')}catch(e){}}
 return html}
async function doExport(f){const n=cur();if(!n)return;const nm=exportName(n.title||'nota'),xb=$('#xb'),o='Exportar';
 const D={md:[()=>toMd(n),'md'],html:[()=>toHtmlExport(n),'html'],txt:[()=>toTxt(n),'txt'],pdf:[()=>toPdf(n),'pdf']}[f];if(!D)return;
 try{const r=await saveFile(nm+'.'+D[1],await D[0]());xb.textContent=r.outcome==='shared'?'Compartilhado':'Exportado';
  if(matchMedia('(max-width:760px)').matches)toast(r.outcome==='shared'?'Arquivo pronto para compartilhar: '+r.filename:'Arquivo exportado: '+r.filename)}
 catch(e){const cancelled=e&&e.code==='declined';xb.textContent=cancelled?o:'Não foi possível exportar';
  if(matchMedia('(max-width:760px)').matches)toast(cancelled?'Exportação cancelada':'Não foi possível exportar: '+(e&&e.message||e))}
 setTimeout(()=>xb.textContent=o,1800)}
document.addEventListener('click',e=>{if(!e.target.closest('#exw'))$('#ex').hidden=true});
$('#ed').addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&!e.metaKey&&!e.ctrlKey){e.preventDefault();const t=e.target;t.setRangeText('  ',t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input'))}});
const AT=window.__TAURI__&&window.__TAURI__.core;
const mime=n=>({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',webm:'audio/webm',m4a:'audio/mp4',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg'}[(n.split('.').pop()||'').toLowerCase()]||'application/octet-stream');
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('ln-assets',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function putA(name,blob){if(FH)return fsPutA(name,blob);if(AT){await AT.invoke('save_asset',{name,data:Array.from(new Uint8Array(await blob.arrayBuffer()))});return}
 const d=await idb();await new Promise((ok,no)=>{const t=d.transaction('a','readwrite');t.objectStore('a').put(blob,name);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function getA(name){if(FH)return fsGetA(name);if(AT)return new Blob([new Uint8Array(await AT.invoke('read_asset',{name}))],{type:mime(name)});
 const d=await idb();return new Promise((ok,no)=>{const r=d.transaction('a').objectStore('a').get(name);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
const AU={};async function urlA(name){if(!AU[name]){const b=await getA(name);if(!b)return null;AU[name]=URL.createObjectURL(b.type?b:new Blob([b],{type:mime(name)}))}return AU[name]}
const nrm=x=>plain(x).replace(/^[#>\-*\s]+/,'').replace(/^\[[ xX]\]\s*/,'').replace(/\s+/g,' ').trim();
function hydrate(){document.querySelectorAll(':is(#pv,.cmw-c) [data-a]').forEach(async el=>{try{const u=await urlA(el.dataset.a);if(!u)throw 0;if(el.tagName==='IMG'){if(el.src!==u)el.src=u}else{const au=el.querySelector('audio');if(au&&au.src!==u)au.src=u}}catch(e){el.title='Arquivo não encontrado: '+el.dataset.a}});
 document.querySelectorAll(':is(#pv,.cmw-c) .au').forEach(a=>{let ms=[];try{ms=JSON.parse(a.dataset.m)}catch(e){}const au=a.querySelector('audio');
  ms.forEach(([t,x])=>{const k=nrm(x);document.querySelectorAll(':is(#pv,.cmw-c) p,:is(#pv,.cmw-c) li').forEach(e=>{if(e.dataset.ts===undefined&&e.textContent.replace(/\s+/g,' ').trim()===k){e.dataset.ts=t;e._au=au;e.dataset.tl=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}})})})}
async function attach(f){if(!/^(image|audio)\/|^application\/pdf$/.test(f.type))return;const ext=((f.name.match(/\.(\w+)$/)||[])[1]||f.type.split('/')[1]||'bin').toLowerCase().replace('jpeg','jpg'),name=Date.now().toString(36)+'.'+ext;
 try{await putA(name,f)}catch(e){$('#at').textContent='Falhou';setTimeout(()=>$('#at').textContent='Anexar',2000);return}
 const ed=$('#ed'),p=ed.selectionStart;ed.setRangeText(f.type==='application/pdf'?'\n```pdf '+name+'\n{}\n```\n':f.type[0]==='a'?'\n```audio '+name+'\n[]\n```\n':'\n!['+f.name.replace(/[\[\]()]/g,'')+'](assets/'+name+')\n',p,p,'end');ed.dispatchEvent(new Event('input'))}
let REC=null,REC_BUSY=false,REC_IV=0;
function recElapsed(){if(!REC)return 0;const extra=REC.state==='recording'?(Date.now()-REC.segStart):0;return Math.max(0,(REC.elapsedMs+extra)/1000)}
function recPickMime(){
 if(!window.MediaRecorder||typeof MediaRecorder.isTypeSupported!=='function')return{mime:'',ext:'webm'};
 for(const [m,ext] of [['audio/webm;codecs=opus','webm'],['audio/mp4','m4a'],['audio/webm','webm'],['audio/ogg;codecs=opus','ogg']]){
  try{if(MediaRecorder.isTypeSupported(m))return{mime:m,ext}}catch(e){}
 }
 return{mime:'',ext:'webm'};
}
function recPaint(){
 const b=$('#rc'),mb=document.querySelector('#mbb [data-mb=rec]'),bar=$('#mrec'),tm=$('#mrec-t'),pb=$('#mrec-p'),lv=$('#mrec-live');
 if(!REC){
  if(b){b.textContent='Gravar';b.classList.remove('recing','paused')}
  if(mb)mb.classList.remove('recing','paused');
  if(bar){bar.hidden=true;bar.classList.remove('paused')}
  if(lv){lv.hidden=true;lv.textContent=''}
  return;
 }
 const sec=Math.floor(recElapsed()),txt=(sec/60|0)+':'+String(sec%60).padStart(2,'0'),paused=REC.state==='paused';
 if(b){b.textContent=(paused?'⏸ ':'● ')+txt;b.classList.add('recing');b.classList.toggle('paused',paused)}
 if(mb){mb.classList.add('recing');mb.classList.toggle('paused',paused)}
 if(bar){bar.hidden=false;bar.classList.toggle('paused',paused)}
 if(tm)tm.textContent=txt;
 if(pb){pb.textContent=paused?'▶ Retomar':'⏸ Pausar';pb.title=paused?'Retomar gravação':'Pausar gravação'}
 if(lv){const t=(REC.liveText||'').trim();lv.hidden=!t;if(t)lv.textContent=t.slice(-90)}
}
function recStartSegment(R){
 const opts=R.mime?{mimeType:R.mime}:{};
 let mr;try{mr=new MediaRecorder(R.st,opts)}catch(e){mr=new MediaRecorder(R.st)}
 R.mr=mr;
 if(!R.mime&&mr.mimeType){R.mime=mr.mimeType;R.ext=mr.mimeType.includes('mp4')?'m4a':mr.mimeType.includes('ogg')?'ogg':'webm'}
 mr.ondataavailable=e=>{if(e&&e.data&&e.data.size>0)R.ch.push(e.data)};
 mr.onerror=e=>{console.error('[rec]',e)};
 try{mr.start(1000)}catch(e){mr.start()}
}
async function rec(){
 const b=$('#rc'),msg=t=>{if(b){b.textContent=t;setTimeout(()=>{if(!REC&&b)b.textContent='Gravar'},2400)}toast(t)};
 if(REC_BUSY)return;
 if(REC){return recStop()}
 if(!window.MediaRecorder||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return msg('Sem suporte para gravação neste aparelho');
 REC_BUSY=true;
 let st;
 try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
 catch(e){
  try{st=await navigator.mediaDevices.getUserMedia({audio:true})}
  catch(e2){REC_BUSY=false;return msg('Microfone indisponível (verifique a permissão)')}
 }
 const picked=recPickMime(),tsId=Date.now();
 const R={
  st,mr:null,ch:[],mime:picked.mime,ext:picked.ext,
  state:'recording',elapsedMs:0,segStart:Date.now(),t0:Date.now(),
  marks:[],ls:null,noteId:curId,name:'rec-'+tsId+'.'+picked.ext,
  pausedBySeg:false,liveText:''
 };
 try{recStartSegment(R)}
 catch(e){st.getTracks().forEach(t=>{try{t.stop()}catch(_){}});REC_BUSY=false;return msg('Não foi possível iniciar o gravador')}
 REC=R;REC_BUSY=false;
 clearInterval(REC_IV);
 REC_IV=setInterval(()=>{if(!REC){clearInterval(REC_IV);REC_IV=0;return}recPaint()},300);
 recPaint();
 if(window.AppBus)AppBus.emit('rec:start',R);
}
async function recPause(){
 if(!REC||REC_BUSY)return;
 const R=REC;
 if(R.state==='recording'){
  R.elapsedMs+=Math.max(0,Date.now()-R.segStart);
  R.state='paused';
  let nativeOk=false;
  if(R.mr&&R.mr.state==='recording'&&typeof R.mr.pause==='function'){
   try{R.mr.pause();nativeOk=R.mr.state==='paused'}catch(e){}
  }
  if(!nativeOk){
   /* fallback universal para Android WebView que não suporta MediaRecorder.pause() */
   R.pausedBySeg=true;
   if(R.mr&&R.mr.state!=='inactive'){
    await new Promise(res=>{
     let done=false;const fin=()=>{if(done)return;done=true;res()};
     const t=setTimeout(fin,800);
     R.mr.onstop=()=>{clearTimeout(t);fin()};
     try{R.mr.stop()}catch(e){clearTimeout(t);fin()}
    });
   }
   try{R.st.getAudioTracks().forEach(tr=>{tr.enabled=false})}catch(e){}
  }
  recPaint();
  if(window.AppBus)AppBus.emit('rec:pause',R);
  toast('Gravação pausada');
 }else if(R.state==='paused'){
  REC_BUSY=true;
  try{
   if(!R.pausedBySeg&&R.mr&&R.mr.state==='paused'&&typeof R.mr.resume==='function'){
    R.mr.resume();
   }else{
    /* garante que o microfone ainda está ativo ou reabre o stream */
    const live=R.st&&R.st.getAudioTracks().some(tr=>tr.readyState==='live');
    if(!live){R.st=await navigator.mediaDevices.getUserMedia({audio:true})}
    else{R.st.getAudioTracks().forEach(tr=>{tr.enabled=true})}
    R.pausedBySeg=false;
    recStartSegment(R);
   }
   R.segStart=Date.now();
   R.state='recording';
  }catch(e){
   REC_BUSY=false;toast('Não foi possível retomar o microfone');return;
  }
  REC_BUSY=false;
  recPaint();
  if(window.AppBus)AppBus.emit('rec:resume',R);
  toast('Gravação retomada');
 }
}
async function recStop(discard){
 if(!REC||REC_BUSY)return;
 REC_BUSY=true;
 const R=REC;
 if(R.state==='recording')R.elapsedMs+=Math.max(0,Date.now()-R.segStart);
 clearInterval(REC_IV);REC_IV=0;
 if(window.AppBus)AppBus.emit('rec:stopping',{R,discard:!!discard});
 if(R.mr&&R.mr.state!=='inactive'){
  await new Promise(res=>{
   let done=false;const fin=()=>{if(done)return;done=true;res()};
   const wd=setTimeout(fin,1500);
   R.mr.onstop=()=>{clearTimeout(wd);fin()};
   try{if(R.mr.state==='paused'&&typeof R.mr.requestData==='function')R.mr.requestData()}catch(_){}
   try{R.mr.stop()}catch(e){clearTimeout(wd);fin()}
  });
 }
 try{R.st.getTracks().forEach(t=>{try{t.stop()}catch(_){}})}catch(_){}
 REC=null;REC_BUSY=false;recPaint();
 if(discard){
  if(window.AppBus)AppBus.emit('rec:cancel',R);
  toast('Gravação descartada');
  return;
 }
 const mime=R.mime||(R.ch[0]&&R.ch[0].type)||'audio/webm';
 const ext=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':(R.ext||'webm');
 const name=R.name.replace(/\.[a-z0-9]+$/i,'.'+ext);
 const blob=new Blob(R.ch,{type:mime});
 if(!blob.size){toast('Nenhum áudio captado');return}
 try{await putA(name,blob)}catch(e){toast('Falhou ao salvar áudio');return}
 const ed=$('#ed'),p=ed.selectionStart,cl=ed.value.slice(ed.value.lastIndexOf('\n',p-1)+1,p);
 if(cl.trim()&&R.ls!==null)R.marks.push([R.ls,cl.trim()]);
 const blk='\n```audio '+name+'\n'+JSON.stringify(R.marks)+'\n```\n';
 const target=S.notes.find(x=>x.id===R.noteId)||cur();
 if(target&&target.id===curId){
  const v=window.cmView&&cmView();
  if(v&&document.body.dataset.m!=='read'){
   const pos=v.state.selection.main.to;
   v.dispatch({changes:{from:pos,to:pos,insert:blk},selection:{anchor:pos+blk.length},userEvent:'input'});
  }else{
   ed.setRangeText(blk,p,p,'end');ed.dispatchEvent(new Event('input'));
  }
 }else if(target){
  target.body=(target.body||'')+blk;target.updated=now();persistNew(target);save();
 }
 toast('Áudio salvo');
 if(window.AppBus)AppBus.emit('rec:saved',{noteId:target?target.id:curId,name,blob,mime,liveText:(R.liveText||'').trim()});
}
function recCancel(){return recStop(true)}
window.rec=rec;window.recPause=recPause;window.recStop=recStop;window.recCancel=recCancel;window.recElapsed=recElapsed;window.recPaint=recPaint;
$('#ed').addEventListener('input',e=>{if(!REC||REC.state!=='recording')return;const ed=e.target,p=ed.selectionStart,t=recElapsed();
 if(e.inputType==='insertLineBreak'){const pr=ed.value.slice(ed.value.lastIndexOf('\n',p-2)+1,p-1);if(pr.trim())REC.marks.push([+(REC.ls??t).toFixed(1),pr.trim()]);REC.ls=null}
 else if(REC.ls===null&&ed.value.slice(ed.value.lastIndexOf('\n',p-1)+1,p).trim())REC.ls=t});
$('#fi').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)attach(f)});
$('#ed').addEventListener('paste',e=>{const f=[...(e.clipboardData?e.clipboardData.files:[])].find(x=>x.type.startsWith('image/'));if(f){e.preventDefault();attach(f)}});
const LOCALV=!!window.__TAURI__||location.protocol==='file:';const CD=LOCALV?'vendor/pdfjs/':'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let PJ=null;const PD={},PC={};
const pjs=()=>PJ||(PJ=new Promise((ok,no)=>{const q=document.createElement('script');q.src=CD+'pdf.min.js';q.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=CD+'pdf.worker.min.js';ok(pdfjsLib)};q.onerror=()=>{PJ=null;no(new Error('biblioteca PDF.js bloqueada'))};document.head.appendChild(q)}));
const getDoc=name=>PD[name]||(PD[name]=(async()=>{const b=await getA(name);if(!b)throw new Error('arquivo não encontrado');const lib=await pjs();return lib.getDocument({data:await b.arrayBuffer()}).promise})().catch(e=>{delete PD[name];throw e}));
function pdfBlk(name,j,s,k){const tb=[['p','Caneta'],['h','Marca-texto'],['e','Borracha'],['x','Pixel'],['l','Laço'],['t','Texto'],['a','Ouvir']].map(([a,b])=>'<button data-tool="'+a+'"'+(TL===a?' class="on"':'')+'>'+b+'</button>').join('');
 return'<div class="dw pdfb'+(FM?' fm':'')+'" data-ds="'+s+'" data-dn="'+k+'" data-p="'+esc(name)+'" data-j="'+esc(j)+'"><div class="dt">'+tb+'<input type="color" class="dcl" value="'+(CLR==='auto'?'#808080':CLR)+'" aria-label="Cor"><button data-tool="g'+'"'+(TL==='g'?' class="on"':'')+'>Grifar</button><button data-fmode'+(FM?' class="on"':'')+'>'+(FM?'Dedo: anotar':'Dedo: rolar')+'</button></div><div class="pv2">Carregando PDF…</div></div>'}
async function rpage(pp,doc,name){const k=name+'#'+pp.dataset.pg;let c=PC[k];
 if(!c){const pg=await doc.getPage(+pp.dataset.pg),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:1200/v0.width});c=document.createElement('canvas');c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;c._h=Math.round(600*v0.height/v0.width);PC[k]=c}
 pp.style.aspectRatio='600/'+c._h;pp.querySelector('svg').setAttribute('viewBox','0 0 600 '+c._h);pp.prepend(c);loadTxt(doc,name,+pp.dataset.pg)}
async function loadPdf(b){const box=b.querySelector('.pv2'),name=b.dataset.p;let mp={};try{mp=JSON.parse(b.dataset.j)||{}}catch(e){}
 try{const doc=await getDoc(name),v1=(await doc.getPage(1)).getViewport({scale:1}),H=Math.round(600*v1.height/v1.width);box.textContent='';
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){io.unobserve(x.target);rpage(x.target,doc,name)}}),{root:box,rootMargin:'400px'});
  for(let i=1;i<=doc.numPages;i++){const pp=document.createElement('div'),ss=mp[i]||[];pp.className='pp';pp.dataset.pg=i;pp.dataset.j=JSON.stringify(ss);pp.style.aspectRatio='600/'+H;
   pp.innerHTML='<svg class="dc none" viewBox="0 0 600 '+H+'">'+dsvg(ss,[])+'</svg><span class="pnum">'+i+'/'+doc.numPages+'</span>';box.appendChild(pp);io.observe(pp)}
 }catch(e){box.textContent='Não foi possível abrir o PDF aqui ('+(e&&e.message||'erro')+'). Se for restrição do ambiente, a versão Tauri roda o PDF.js localmente.'}}
function finPdf(d){const n=cur(),el=d.el,b=el.closest('.pdfb'),mp=JSON.parse(b.dataset.j||'{}'),L=n.body.split('\n');
 if(d.ss.length)mp[el.dataset.pg]=d.ss;else delete mp[el.dataset.pg];
 L.splice(+b.dataset.ds+1,+b.dataset.dn,JSON.stringify(mp));n.body=L.join('\n');n.updated=now();$('#ed').value=n.body;save();
 b.dataset.j=JSON.stringify(mp);b.dataset.dn=1;el.dataset.j=JSON.stringify(d.ss);paint(d.sv,d.ss)}
/*SEARCH-START*/
const nz=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const tok=x=>nz(x).match(/[a-z0-9_]+/g)||[];
const clean=b=>b.replace(/```(?:draw|pdf|audio)[^\n]*\n[\s\S]*?\n```/g,' ');
const IX=new Map(),TKS=new Map(),DIRTY=new Set();
const unix=id=>{const o=TKS.get(id);if(o){o.forEach(t=>{const m=IX.get(t);if(m){m.delete(id);if(!m.size)IX.delete(t)}});TKS.delete(id)}};
function ix(n){unix(n.id);const sc=new Map(),add=(x,w)=>tok(x).forEach(t=>sc.set(t,(sc.get(t)||0)+w));add(n.title,5);add(tagsOf(n).join(' '),3);add(n.folder,2);add(Object.values(n.props||{}).join(' '),2);add(clean(n.body),1);
 sc.forEach((v,t)=>{if(!IX.has(t))IX.set(t,new Map());IX.get(t).set(n.id,v)});TKS.set(n.id,new Set(sc.keys()))}
function ens(){const ids=new Set(S.notes.map(n=>n.id));[...TKS.keys()].forEach(id=>{if(!ids.has(id))unix(id)});S.notes.forEach(n=>{if(!TKS.has(n.id)||DIRTY.has(n.id))ix(n)});DIRTY.clear()}
function search(q){ens();const qs=tok(q);if(!qs.length)return S.notes.slice();let res=null;
 for(const w of qs){const hit=new Map();for(const[t,m]of IX)if(t.startsWith(w))m.forEach((v,id)=>hit.set(id,(hit.get(id)||0)+v*(t===w?2:1)));
  res=res?new Map([...res].filter(([id])=>hit.has(id)).map(([id,v])=>[id,v+hit.get(id)])):hit}
 {const M=new Map(S.notes.map(n=>[n.id,n]));return[...res].sort((a,b)=>b[1]-a[1]).map(([id])=>M.get(id)).filter(Boolean)}}
function runQ(q){const tg=[],fo=[],w=[];q.split(/\s+/).filter(Boolean).forEach(x=>{const m=x.match(/^(?:#|tag:)(.+)/i),p=x.match(/^(?:pasta|folder):(.+)/i);m?tg.push(nz(m[1])):p?fo.push(nz(p[1])):w.push(x)});
 return(w.length?search(w.join(' ')):S.notes.slice()).filter(n=>tg.every(t=>tagsOf(n).includes(t))&&fo.every(f=>nz(n.folder).includes(f)))}
function snip(n,q){const b=clean(n.body).replace(/[#>*`\[\]|=\-]/g,' ').replace(/\s+/g,' ').trim(),w=q?tok(q.split(/\s+/).filter(x=>!/^(#|tag:|pasta:)/i.test(x)).join(' '))[0]:null;
 if(!w)return b.slice(0,90);const i=nz(b).indexOf(w);return i<0?b.slice(0,90):(i>30?'…':'')+b.slice(Math.max(0,i-30),i+90)}
/*SEARCH-END*/
let SMC=[];try{SMC=JSON.parse(localStorage.getItem('ln:smart')||'[]')}catch(e){}
const persistSM=()=>{try{localStorage.setItem('ln:smart',JSON.stringify(SMC))}catch(e){}};
const sms=()=>SM.concat(SMC.map(c=>{const ids=new Set(runQ(c.q).map(n=>n.id));return[c.id,c.name,n=>ids.has(n.id)]}));
function saveSmart(){const c={id:'c'+Date.now().toString(36),name:($('#sn').value||'').trim()||view.q,q:view.q};SMC.push(c);persistSM();go({t:'s',id:c.id})}
const sv0=save;save=function(){if(curId)DIRTY.add(curId);sv0()};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='sn')saveSmart()});
let ED=0;
function embed(nm,al){const f=nm.replace(/^pasta\//i,''),isF=/^pasta\//i.test(nm)||S.folders.includes(nm);
 if(isF){const ns=S.notes.filter(n=>inF(n,f));return'<div class="emb"><div class="eh"><a class="wl fo" data-f="'+esc(f)+'">'+esc(f)+'</a> <small class="mu">'+ns.length+' notas</small></div>'+(al==='grade'?'<div class="gr">'+ns.map(n=>card(n)).join('')+'</div>':'<ul>'+ns.map(n=>'<li><a class="wl" data-id="'+n.id+'">'+esc(n.title)+'</a></li>').join('')+'</ul>')+'</div>'}
 const n=S.notes.find(x=>x.title.toLowerCase()===nm.toLowerCase());
 if(!n)return'<p><a class="wl miss" data-n="'+esc(nm)+'">'+esc(nm)+'</a></p>';
 if(ED>=2||(cur()&&n.id===cur().id))return'<p class="mu">Incorporação ignorada para evitar ciclo: '+esc(n.title)+'</p>';
 ED++;const hh=md(n.body.replace(/```(?:draw|pdf|audio)[^\n]*\n[\s\S]*?\n```/g,'*[mídia: abra a nota para ver]*')).replace(/<input type="checkbox" data-l="\d+"/g,'<input type="checkbox" disabled');ED--;
 return'<div class="emb"><div class="eh"><a class="wl" data-id="'+n.id+'">'+esc(n.title)+'</a></div>'+hh+'</div>'}
const KX=LOCALV?'vendor/katex/':'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/';let KP=null;const MC={};
const kx=()=>window.katex?Promise.resolve(katex):KP||(KP=new Promise((ok,no)=>{const q=document.createElement('script');q.src=KX+'katex.min.js';q.onload=()=>ok(katex);q.onerror=()=>{KP=null;no(0)};document.head.appendChild(q)}));
function hydMath(){const els=[...document.querySelectorAll(':is(#pv,.cmw-c) .mx')];if(!els.length)return;
 kx().then(k=>els.forEach(e=>{const d=e.tagName==='DIV',key=(d?'D':'I')+e.dataset.tex;try{e.innerHTML=MC[key]||(MC[key]=k.renderToString(e.dataset.tex,{output:'mathml',displayMode:d,throwOnError:false}))}catch(x){e.textContent=e.dataset.tex}}),
  ()=>els.forEach(e=>{e.textContent=(e.tagName==='DIV'?'$$ ':'$')+e.dataset.tex+(e.tagName==='DIV'?' $$':'$')}))}
/*D2M-START*/
function d2m(root){const L=[],push=t=>String(t).split('\n').forEach(x=>L.push(x));
 const wr=(x,m)=>{const t=x.trim();if(!t)return x;const i=x.indexOf(t);return x.slice(0,i)+m+t+m+x.slice(i+t.length)};
 const il=n=>{let o='';n.childNodes.forEach(c=>{
  if(c.nodeType===3){o+=c.textContent.replace(/\u00a0/g,' ');return}
  if(c.nodeType!==1)return;const g=c.tagName,cl=c.classList;
  if(g==='BR'){o+='\n';return}
  if(g==='INPUT'||cl.contains('res')||cl.contains('fa'))return;
  if(g==='B'||g==='STRONG')o+=wr(il(c),'**');
  else if(g==='I'||g==='EM')o+=wr(il(c),'*');
  else if(g==='MARK')o+=wr(il(c),'==');
  else if(g==='S'||g==='STRIKE'||g==='DEL')o+=wr(il(c),'~~');
  else if(g==='CODE')o+='`'+c.textContent+'`';
  else if(g==='IMG')o+=c.dataset.a?'!['+(c.getAttribute('alt')||'')+(c.dataset.w?'|'+c.dataset.w:'')+'](assets/'+c.dataset.a+(c.dataset.o?' "orig:'+c.dataset.o+'"':'')+')':'';
  else if(c.dataset&&c.dataset.sz)o+='['+il(c)+']{size='+c.dataset.sz+'}';
  else if(/\b(sz-(small|large|huge)|hl-(green|blue|pink|orange))\b/.test(c.className))o+='['+il(c)+']{.'+c.className.match(/\b(sz-(small|large|huge)|hl-(green|blue|pink|orange))\b/)[1].replace(/^sz-/,'')+'}';
  else if(cl.contains('mx'))o+='$'+c.dataset.tex+'$';
  else if(cl.contains('tg'))o+=c.textContent;
  else if(g==='A'){const x=il(c);if(!x.trim()&&(c.dataset.n!==undefined||c.dataset.f!==undefined))return;
   if(c.dataset.n!==undefined)o+=x===c.dataset.n?'@['+c.dataset.n+']':'@['+c.dataset.n+'|'+x+']';
   else if(c.dataset.f!==undefined)o+=x[0]==='@'?x:x===c.dataset.f?'@[pasta/'+c.dataset.f+']':'@[pasta/'+c.dataset.f+'|'+x+']';
   else if(c.getAttribute('href'))o+='['+x+']('+c.getAttribute('href')+')';else o+=x}
  else o+=il(c)});return o};
 const blk=el=>el.childNodes.forEach(c=>{
  if(c.nodeType===3){const t=c.textContent.replace(/\u00a0/g,' ').trim();if(t){push(t);L.push('')}return}
  if(c.nodeType!==1)return;const g=c.tagName,cl=c.classList;
  if(cl.contains('fm')||c.id==='rel'||g==='STYLE'||g==='SCRIPT')return;
  if(c.dataset.src!==undefined){push(c.dataset.src);L.push('');return}
  if(cl.contains('pdfb')){c.dataset.ds=L.length;c.dataset.dn=1;push('```pdf '+(c.dataset.p||''));push(c.dataset.j||'{}');push('```');L.push('');return}
  if(cl.contains('dw')){c.dataset.ds=L.length;c.dataset.dn=1;push('```draw '+(c.dataset.bg||'dot')+' '+(c.dataset.h||320)+(c.dataset.inf==='1'?' inf':''));push(c.dataset.j||'[]');push('```');L.push('');return}
  if(cl.contains('au')){push('```audio '+(c.dataset.a||''));push(c.dataset.m||'[]');push('```');L.push('');return}
  if(cl.contains('callout')){const bd=[...c.children].find(x=>x.classList.contains('cbd'))||c,ls=[...bd.children].map(x=>il(x).replace(/\n/g,' ').trim());if(!ls.length)ls.push(il(bd).trim());push('> [!'+(c.dataset.ct||'note')+'] '+ls[0]);ls.slice(1).forEach(x=>push('> '+x));L.push('');return}
  if(cl.contains('tgl')){const hd=[...c.children].find(x=>x.classList.contains('tgh')),tb=[...c.children].find(x=>x.classList.contains('tgb')),hh=+c.dataset.h||0;
   push('<details'+(cl.contains('open')?' open':'')+'>');push('<summary>'+(hh?'#'.repeat(hh)+' ':'')+il(hd.querySelector('.tt2')).replace(/\n/g,' ').trim()+'</summary>');L.push('');if(tb)blk(tb);push('</details>');L.push('');return}
  if(/^H[1-3]$/.test(g)){const x=il(c).replace(/\n/g,' ').trim();if(x){push('#'.repeat(+g[1])+' '+x);L.push('')}return}
  if(g==='DETAILS'||g==='SUMMARY'||g==='SECTION'||g==='ARTICLE'){blk(c);return}
  if(g==='UL'||g==='OL'){let k=0;[...c.children].forEach(li=>{if(li.tagName!=='LI')return;const od=g==='OL'||li.dataset.o==='1';if(od)k++;const cb=[...li.children].find(x=>x.tagName==='INPUT'),t=il(li).replace(/\n/g,' ').trim();
   push(' '.repeat(+li.dataset.i||0)+(cb?'- ['+(cb.checked?'x':' ')+'] ':od?k+'. ':'- ')+t)});L.push('');return}
  if(g==='BLOCKQUOTE'){d2m(c).trim().split('\n').forEach(x=>L.push('> '+x));L.push('');return}
  if(g==='HR'){push('---');L.push('');return}
  const x=il(c).replace(/\s+$/,'');if(x.trim()){push(x);L.push('')}});
 blk(root);return L.join('\n')}
/*D2M-END*/
const isR=()=>false;const pvBox=()=>document.body.dataset.m==='view'&&window.cmView&&cmView()?cmView().contentDOM:$('#pv');
function richPrep(){const pv=$('#pv');pv.contentEditable='true';pv.querySelectorAll('.dw,.au,.pdfb,.cb,.tb,.mx,.emb,details.fm,#rel,hr,input,img,.dt,.tgl[data-src],.ta,.fa,a.wl[data-n],a.wl[data-f]').forEach(e=>e.contentEditable='false');try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(e){}foldPrep()}
function richSync(){const n=cur();if(!n)return;n.body=d2m($('#pv'));n.updated=now();$('#ed').value=n.body;save()}
function modeChanged(){const ed=$('#ed');if(isR())ed.setSelectionRange(ed.value.length,ed.value.length);renderPV()}
$('#pv').addEventListener('input',()=>{if(isR())richSync()});
$('#pv').addEventListener('paste',e=>{if(!isR())return;e.preventDefault();const f=[...(e.clipboardData&&e.clipboardData.files||[])].find(x=>x.type.startsWith('image/'));
 if(f){const ed=$('#ed');ed.setSelectionRange(ed.value.length,ed.value.length);attach(f)}else document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))});
$('#ft').addEventListener('mousedown',e=>{if(e.target.id!=='szi')e.preventDefault()});
$('#ft').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.c){window.__fb=b;cmd(b.dataset.c)}});
function cmd(c){const hm=()=>document.querySelectorAll('#ft .tm').forEach(x=>x.hidden=true);if(c.startsWith('menu:')){const m=$('#'+c.slice(5)),w=m.hidden;hm();m.hidden=!w;m.style.left=(window.__fb?window.__fb.offsetLeft:0)+'px';return}if(c.startsWith('blk:')){hm();applyBlock(c.slice(4));return}if(c.startsWith('sz:')){hm();setSize(c.slice(3));return}if(c.startsWith('hl:')){hm();setHl(c.slice(3));return}const sl=getSelection(),tx=sl.toString(),ex=(a,v)=>document.execCommand(a,false,v),ih=h=>ex('insertHTML',h);
 try{ex('styleWithCSS',false)}catch(e){}
  const fn=({b:()=>ex('bold'),i:()=>ex('italic'),s:()=>ex('strikeThrough'),mk:()=>ih('<mark>'+esc(tx)+'</mark>'),cd:()=>ih('<code>'+esc(tx)+'</code>'),
   h1:()=>ex('formatBlock','<h1>'),h2:()=>ex('formatBlock','<h2>'),h3:()=>ex('formatBlock','<h3>'),q:()=>ex('formatBlock','<blockquote>'),
   ul:()=>ex('insertUnorderedList'),
   ck:()=>{ex('insertUnorderedList');const n=getSelection().anchorNode,li=n&&(n.nodeType===3?n.parentElement:n).closest('li');if(li&&!li.querySelector('input')){li.classList.add('tk');const i=document.createElement('input');i.type='checkbox';i.contentEditable='false';li.insertBefore(i,li.firstChild)}},
   lk:()=>ih('<a class="wl" data-n="'+esc(tx)+'">'+esc(tx)+'</a>'),x:()=>ex('insertText',tx)})[c];if(fn){fn();richSync()}}
const UI0={rel:false,meta:false,lang:'pt',fz:17};let UI={...UI0};
try{UI={...UI0,...JSON.parse(localStorage.getItem('ln:ui')||'{}')}}catch(e){}
function applyUI(){const r=document.documentElement;r.style.setProperty('--fz',UI.fz+'px');
 if(window.__lang!==UI.lang){window.__lang=UI.lang;setLang()}
 try{localStorage.setItem('ln:ui',JSON.stringify(UI))}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pop]'),inBtn=e.target.closest('.pop button');
 document.querySelectorAll('.pop').forEach(p=>{if(b&&p.id===b.dataset.pop)p.hidden=!p.hidden;else if(!p.contains(e.target)||(inBtn&&e.target.id!=='xb'&&!e.target.closest('#fp,#xm,#mm .seg')))p.hidden=true});if(b&&b.dataset.pop==='fp')fpRender();if(b&&b.dataset.pop==='tp')renderTpl()});
const rs0=renderSB;renderSB=function(){rs0();renderCal()};
const sv2=save;save=function(){sv2();$('#st').textContent='Salvo '+new Date().toLocaleTimeString(UI.lang==='en'?'en-US':'pt-BR',{hour:'2-digit',minute:'2-digit'})};
$('#ti').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();(isR()?$('#pv'):$('#ed')).focus()}});
document.addEventListener('keydown',e=>{const m=e.ctrlKey||e.metaKey;
 if(e.key==='Escape'){document.querySelectorAll('.pop').forEach(p=>p.hidden=true);if(e.target.id==='q'){e.target.value='';go({t:'all'})}}});
