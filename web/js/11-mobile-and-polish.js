/* NEW36: alinhamento/recuo na leitura e comandos da barra */
(function(){
 const RE=/((?:\s*<!--(?:al|in):\w-->)+)\s*$/,AL={l:'left',c:'center',r:'right',j:'justify'};
 const _md=md;md=function(src){src=String(src??'');if(src.indexOf('<!--')<0||!/<!--(?:al|in):\w-->/.test(src))return _md.call(this,src);
  const L=src.split('\n');let f=false;for(let i=0;i<L.length;i++){if(/^\s*(```|~~~)/.test(L[i])){f=!f;continue}if(f||/^\s*\|/.test(L[i]))continue;const m=L[i].match(RE);if(m){const al=(m[1].match(/<!--al:([lcrj])-->/)||[])[1]||'',ind=Math.min(6,+((m[1].match(/<!--in:(\d)-->/)||[])[1]||0));L[i]=L[i].slice(0,m.index)+'\u0001'+al+ind+'\u0002'}}
  let h=_md.call(this,L.join('\n'));
  h=h.replace(/<(p|h[1-6]|li)((?:\s[^>]*)?)>((?:(?!<\/\1>)[\s\S])*?)\u0001([lcrj]?)(\d)\u0002\s*<\/\1>/g,(m,t,a,body,al,ind)=>{const css=(al?'text-align:'+AL[al]+';':'')+(+ind?'padding-left:'+(+ind*1.6)+'em;':'');if(!css)return'<'+t+a+'>'+body+'</'+t+'>';a=/style="/.test(a)?a.replace('style="','style="'+css):a+' style="'+css+'"';return'<'+t+a+'>'+body+'</'+t+'>'});
  return h.replace(/\u0001[lcrj]?\d\u0002/g,'')};
 const _cc=window.cmCmd;window.cmCmd=function(c){
  if(/^(al|in):/.test(c)){const k=c.slice(0,2),a=c.slice(3);
   if(x17CEL&&k==='al'&&a!=='j'){const td=x17CEL.td,t=td.closest('table'),ci=x17CEL.ci;if(window.__tg){window.__tg.show(t);window.__tg.apply(m=>{m.al[ci]=m.al[ci]===a?'':a},false)}return true}
   if(x17CEL)return true;const v=window.cmView&&cmView();if(!v)return false;
   if(k==='al')return window.__alSet(v,p=>({al:a==='l'?'':a,ind:p.ind}));
   return window.__alSet(v,p=>({al:p.al,ind:Math.max(0,Math.min(6,p.ind+(a==='+'?1:-1)))}))}
  return _cc.apply(this,arguments)};
 Object.assign(EN,{"Alinhar à esquerda":"Align left","Centralizar":"Center","Alinhar à direita":"Align right","Justificar":"Justify","Aumentar recuo (Tab)":"Increase indent (Tab)","Diminuir recuo (Shift+Tab)":"Decrease indent (Shift+Tab)","Alinhar e recuar":"Align and indent"});
})();

/* NEW37: botão de hyperlink (URL) na barra de formatação */
(function(){const ft=document.getElementById('ft');if(!ft)return;
 const ref=ft.querySelector('[data-c="lk"]');if(ref)ref.title='Link para nota [[…]]';
 if(!ft.querySelector('[data-c="ln"]')){const b=document.createElement('button');b.dataset.c='ln';b.className='ji';b.title='Inserir link (URL)';b.setAttribute('aria-label','Inserir link (URL)');
  b.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>';
  if(ref)ref.insertAdjacentElement('afterend',b);else ft.appendChild(b)}
 const _c=window.cmCmd;
 window.cmCmd=function(c){if(c!=='ln')return _c.apply(this,arguments);
  if(x17CEL&&x17CEL.td){
   const td=x17CEL.td,sl=getSelection(),rg=sl&&sl.rangeCount&&td.contains(sl.anchorNode)?sl.getRangeAt(0).cloneRange():null,selTxt=rg?rg.toString():'';
   askText('Endereço do link (URL)','https://').then(u=>{u=String(u||'').trim();if(!u||u==='https://')return;
    if(!/^[a-z][a-z0-9+.\-]*:/i.test(u)&&u[0]!=='#')u='https://'+u;
    const lab=selTxt||u,mdLink='['+lab+']('+u+')';
    if(td.isConnected){if(!x17CEL||x17CEL.td!==td)x17cellEdit(td);td.focus();
     if(rg&&td.contains(rg.startContainer)){const s2=getSelection();s2.removeAllRanges();s2.addRange(rg)}
     document.execCommand('insertText',false,mdLink)}});
   return true}
  const v=window.cmView&&cmView();if(!v)return false;const r=v.state.selection.main,t=v.state.sliceDoc(r.from,r.to);
  askText('Endereço do link (URL)','https://').then(u=>{u=String(u||'').trim();if(!u||u==='https://')return;
   if(!/^[a-z][a-z0-9+.\-]*:/i.test(u)&&u[0]!=='#')u='https://'+u;
   const lab=t||u;v.dispatch({changes:{from:r.from,to:r.to,insert:'['+lab+']('+u+')'},selection:{anchor:r.from+lab.length+u.length+4},userEvent:'input'});v.focus()});
  return true}})();

/* NEW38: configurações enxutas (sem itens repetidos) */
(function(){
 const rm=k=>{const i=STP.findIndex(x=>x[0]===k);if(i>=0)STP.splice(i,1)};rm('arq');rm('dados');
 const bk=STP.find(x=>x[0]==='backup');if(bk)bk[1]='Dados e backup';
 const dom=h=>{const t=document.createElement('div');t.innerHTML=h;return t};
 const _p=stPage;
 stPage=function(p){
  if(p==='arq'||p==='dados')p='backup';
  if(p==='backup'){
   const keep=[...dom(_p('arq')).querySelectorAll('.str')].slice(0,2).map(e=>e.outerHTML).join('');
   return'<h2>Dados e backup</h2><h3>Pasta de dados</h3><p class="mu">Onde o Marginália guarda as notas (arquivos .md) e os anexos. Escolha uma pasta dentro do OneDrive, Proton Drive, Dropbox ou Syncthing para levar para outros aparelhos.</p><div id="stfp" class="stbox2"></div>'+
    '<h3>Notas novas e exclusão</h3>'+keep+'<h3>Backup e importação</h3>'+_p('backup').replace(/<h2>[\s\S]*?<\/h2>/,'')}
  let h=_p(p);
  if(p==='sobre'){const t=dom(h);[...t.querySelectorAll('h3')].forEach(x=>{if(/Atalhos úteis/.test(x.textContent)){const n=x.nextElementSibling;if(n)n.remove();x.remove()}});
   [...t.querySelectorAll('.str')].forEach(x=>{if(/Onde ficam os dados/.test(x.textContent))x.remove()});h=t.innerHTML}
  else if(p==='sync'){const t=dom(h);[...t.querySelectorAll('.str')].forEach(x=>{if(x.querySelector('[data-sta="fp"]'))x.remove()});h=t.innerHTML}
  else if(p==='atual'){const t=dom(h);[...t.querySelectorAll('.str')].forEach(x=>{if(x.querySelector('#updtok'))x.remove()});h=t.innerHTML.replace(/ em Configurações do Obtainium coloque o mesmo token do GitHub\./,'')}
  return h};
 const _o=stOpen;stOpen=function(p){if(p==='dados'||p==='arq')p='backup';return _o.call(this,p)};
 const _m=stMount;stMount=function(){_m.apply(this,arguments);if(STPG==='backup'){const box=$('#stfp'),fb=$('#fpb'),fm=$('#fpm');if(box&&fb&&!box.contains(fb)){try{fpRender()}catch(e){}box.appendChild(fb);if(fm)box.appendChild(fm)}}};
})();

/* Estilo Vidro: escolha, aplicação e barra inferior */
if(!UI.st)UI.st='vidro';
(function(){const _a=applyUI;applyUI=function(){_a();const r=document.documentElement;
 if(UI.st==='vidro'){r.dataset.st='vidro';r.dataset.glass='1';r.style.setProperty('--gp',(UI.gp||62)+'%')}else r.removeAttribute('data-st');
 try{localStorage.setItem('ln:ui',JSON.stringify(UI))}catch(e){}};
 const _sp=stPage;stPage=function(p){const h=_sp(p);if(p!=='apar')return h;
  return h.replace('</h2>','</h2>'+stRow('Estilo','Vidro: translúcido e arredondado, estilo iPhone. Clássico: cantos retos.',stSel('ui.st',UI.st,[['vidro','Vidro'],['classico','Clássico']])))};
 const sb=document.getElementById('sb');
 document.getElementById('lvm').addEventListener('click',()=>sb.classList.add('open'));
 try{if(ST&&!localStorage.getItem('ln:lw3')){localStorage.setItem('ln:lw3','1');stSet('lineW',1400)}}catch(e){}
 const tb=document.getElementById('tbr');const mark=t=>tb.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));
 const go=t=>{mark(t);if(t==='a'){stOpen();setTimeout(()=>mark('n'),400)}else if(t==='f'){const e=document.getElementById('fl')||sb;e.scrollIntoView({block:'start',behavior:'smooth'})}else{sb.scrollTo({top:0,behavior:'smooth'})}};
 tb.addEventListener('click',e=>{const b=e.target.closest('button');if(b){e.preventDefault();go(b.dataset.t)}});
 document.getElementById('fab').addEventListener('click',()=>{sb.classList.remove('open');newNote()});
 (function(){let sx=null,sy=0;document.addEventListener('touchstart',e=>{const t=e.touches[0];sx=(innerWidth<=760&&t.clientX<=36&&!sb.classList.contains('open'))?t.clientX:null;sy=t.clientY},{passive:true});
  document.addEventListener('touchend',e=>{if(sx===null)return;const t=e.changedTouches[0];if(t.clientX-sx>60&&Math.abs(t.clientY-sy)<80)sb.classList.add('open');sx=null},{passive:true})})();
 const tbc=()=>{const c=getComputedStyle(sb),t=document.getElementById('tbr');['--sf','--ink','--ac','--acs','--glb'].forEach(k=>t.style.setProperty(k,c.getPropertyValue(k)))};
 const fc=()=>{const t=document.createElement('i');t.style.cssText='position:fixed;opacity:0;background:var(--ac)';document.body.appendChild(t);const c=getComputedStyle(t).backgroundColor.match(/\d+/g)||[0,0,0];t.remove();const k=(.299*c[0]+.587*c[1]+.114*c[2])>150?'#1a1a1a':'#fff';document.documentElement.style.setProperty('--on-ac',k);document.getElementById('fab').style.color=k};
 const _b=applyUI;applyUI=function(){_b();fc();tbc()};applyUI()})();

/* estado ativo da barra de formatação */
(function(){const ft=$('#ft');if(!ft)return;let tb0=null;
 const MAP={StrongEmphasis:'b',Emphasis:'i',Strikethrough:'s',InlineCode:'cd',BulletList:'ul',OrderedList:'ol',Task:'ck',Blockquote:'q',Link:'ln'};
 function upd(){const v=window.cmView&&cmView();const on=new Set();let hd=0;
  if(v&&document.body.dataset.m!=='read'){try{const st=v.state,pos=st.selection.main.head;
   for(const side of[-1,1]){let n=window.CM.syntaxTree(st).resolveInner(pos,side);while(n){const k=MAP[n.name];if(k)on.add(k);const h=/^ATXHeading(\d)/.exec(n.name);if(h)hd=+h[1];n=n.parent}}
   const ln=st.doc.lineAt(pos),t=ln.text,o=pos-ln.from;
   if(/^\s*[-*+]\s\[[ xX]\]/.test(t)){on.add('ck');on.delete('ul')}
   const before=t.slice(0,o),c=(before.match(/==/g)||[]).length;if(c%2===1&&t.slice(o).includes('=='))on.add('mk');
   const m=/^(#{1,6})\s/.exec(t);if(m)hd=m[1].length}catch(e){}}
  ft.querySelectorAll('button[data-c]').forEach(b=>b.classList.toggle('fon',on.has(b.dataset.c)||(b.dataset.c==='h2'&&hd>0)));
  const tb=ft.querySelector('[data-c="menu:tmb"]');if(tb){if(tb0===null)tb0=tb.innerHTML;const lbl=hd?'Título '+hd:null;
   if(lbl){if(!tb.dataset.hd||tb.dataset.hd!=hd){tb.dataset.hd=hd;tb.innerHTML=tb0.replace(/Texto|Text/,lbl)}tb.classList.add('fon')}else if(tb.dataset.hd){delete tb.dataset.hd;tb.innerHTML=tb0;tb.classList.remove('fon')}}}
 let t;const soon=()=>{clearTimeout(t);t=setTimeout(upd,60)};
 document.addEventListener('selectionchange',soon);document.addEventListener('keyup',soon);document.addEventListener('pointerup',soon);
 ft.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.classList.remove('fpulse');void b.offsetWidth;b.classList.add('fpulse');setTimeout(upd,120);setTimeout(upd,400)});
 window.ftState=upd;upd()})();

/* Integração Unsplash (capa e corpo do texto) + reposicionar capa */
(function(){const KEYK='ln:unsk',APP='marginalia',UTM='?utm_source='+APP+'&utm_medium=referral';
 const key=()=>{try{return localStorage.getItem(KEYK)||''}catch(e){return''}};
 const setKey=v=>{try{v?localStorage.setItem(KEYK,v.trim()):localStorage.removeItem(KEYK)}catch(e){}};
 async function askKey(){const v=await askText('Chave de acesso do Unsplash (Access Key)',key());if(v===null)return false;setKey(v);return !!v.trim()}
 window.unsKey=askKey;
 function picker(mode){
  const m=modal('unsm','<div class="teh"><b>'+(mode==='cover'?'Capa do Unsplash':'Imagem do Unsplash')+'</b><button data-ux aria-label="Fechar">×</button></div><div class="unq"><input type="search" placeholder="Buscar fotos (ex.: montanha, café, cidade)" aria-label="Buscar fotos"><button class="pri" data-us>Buscar</button></div><div class="ung"></div><div class="unm"></div>');
  const q=m.querySelector('input'),g=m.querySelector('.ung'),meta=m.querySelector('.unm');let page=1,term='',busy=0,list=[];
  const close=()=>{m.hidden=true};
  const info=()=>{meta.innerHTML='Fotos do <a href="https://unsplash.com/'+UTM+'" target="_blank" rel="noopener">Unsplash</a>. <a href="#" data-uk>Trocar chave</a>'};
  function needKey(){g.innerHTML='';meta.innerHTML='<p>Para buscar fotos é preciso uma chave gratuita do Unsplash:</p><ol><li>Entre em <a href="https://unsplash.com/oauth/applications" target="_blank" rel="noopener">unsplash.com/oauth/applications</a> e crie uma conta.</li><li>Toque em <b>New Application</b>, aceite os termos e dê um nome (ex.: Marginália).</li><li>Copie a <b>Access Key</b> e cole aqui.</li></ol><button class="pri" data-uk>Colar chave</button>'}
  async function load(more){const k=key();if(!k){needKey();return}if(busy)return;busy=1;
   if(!more){page=1;list=[];g.innerHTML='<p class="unm">Carregando…</p>'}
   const u=term?'https://api.unsplash.com/search/photos?per_page=24&page='+page+'&query='+encodeURIComponent(term)+(mode==='cover'?'&orientation=landscape':''):'https://api.unsplash.com/photos?per_page=24&order_by=popular&page='+page;
   try{const r=await fetch(u,{headers:{Authorization:'Client-ID '+k,'Accept-Version':'v1'}});
    if(r.status===401){busy=0;setKey('');g.innerHTML='';meta.innerHTML='<p>A chave não foi aceita pelo Unsplash.</p><button class="pri" data-uk>Colar outra chave</button>';return}
    if(r.status===403){busy=0;g.innerHTML='<p class="unm">Limite de buscas por hora atingido. Tente de novo mais tarde.</p>';return}
    const d=await r.json(),arr=Array.isArray(d)?d:(d.results||[]);if(!more)g.innerHTML='';
    if(!arr.length&&!more)g.innerHTML='<p class="unm">Nada encontrado.</p>';
    arr.forEach(p=>{list.push(p);const b=document.createElement('button');b.className='uni';b.dataset.i=list.length-1;b.style.backgroundImage='url("'+p.urls.small+'")';b.title=(p.alt_description||'')+' — '+p.user.name;b.innerHTML='<span>'+esc(p.user.name)+'</span>';g.appendChild(b)});
    page++;info()}catch(e){g.innerHTML='<p class="unm">Sem conexão com o Unsplash.</p>'}busy=0}
  async function pick(p){close();try{fetch(p.links.download_location,{headers:{Authorization:'Client-ID '+key()}})}catch(e){}
   const by=p.user.name,link=p.user.links.html+UTM,src=p.urls.raw+'&w='+(mode==='cover'?2000:1400)+'&q=80&fit=max';
   if(mode==='cover'){setCover('u:'+src);const n=cur();if(n){n.props.coverby=by;n.props.coverlink=link;n.props.coverpos=n.props.coverpos||50;save();cvApply()}toast('Capa: foto de '+by)}
   else{const ed=$('#ed'),at=ed.selectionStart,alt=(p.alt_description||'Foto').replace(/[\[\]()\n]/g,'');
    ed.setRangeText('\n!['+alt+']('+src+')\n*Foto de ['+by.replace(/[\[\]]/g,'')+']('+link+') no [Unsplash](https://unsplash.com/'+UTM+')*\n',at,at,'end');ed.dispatchEvent(new Event('input'));toast('Imagem inserida')}}
  m.onclick=async e=>{const t=e.target;if(t===m||t.closest('[data-ux]'))return close();
   if(t.closest('[data-uk]')){e.preventDefault();if(await askKey()){m.hidden=false;load()}else m.hidden=false;return}
   if(t.closest('[data-us]')){term=q.value.trim();load();return}
   const b=t.closest('.uni');if(b)pick(list[+b.dataset.i])};
  q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();term=q.value.trim();load()}else if(e.key==='Escape')close()};
  g.onscroll=()=>{if(g.scrollTop+g.clientHeight>g.scrollHeight-80&&list.length)load(true)};
  if(!key())needKey();else{load();setTimeout(()=>q.focus(),60)}
 }
 window.unsplashPick=picker;
 document.addEventListener('click',e=>{const t=e.target;
  if(t.closest('#cvun')){const p=t.closest('.pop');if(p)p.hidden=true;picker('cover')}
  else if(t.closest('#aun')){const p=t.closest('.pop');if(p)p.hidden=true;picker('body')}
  else if(t.closest('[data-cvh]')){const n=cur();if(!n||!n.props||!n.props.cover)return;n.props.coverh=t.closest('[data-cvh]').dataset.cvh;n.updated=now();save();cvApply()}});
 /* reposicionar arrastando */
 const cv=$('#cv');let drag=null;
 const stop=()=>{cv.classList.remove('mv');$('#cvhint').hidden=true;save()};
 $('#cvmv').onclick=e=>{e.stopPropagation();cv.classList.add('mv');$('#cvhint').hidden=false};
 $('#cvok').onclick=e=>{e.stopPropagation();stop()};
 cv.addEventListener('pointerdown',e=>{if(!cv.classList.contains('mv')||e.target.closest('#cvhint'))return;const n=cur();drag={y:e.clientY,p:+(n.props.coverpos||50)};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const n=cur();if(!n)return;const h=cv.clientHeight||200;n.props.coverpos=String(Math.max(0,Math.min(100,Math.round(drag.p-(e.clientY-drag.y)/h*60))));const i=$('#cvi');i.style.backgroundPosition='center '+n.props.coverpos+'%';$('#cvpos').value=n.props.coverpos});
 cv.addEventListener('pointerup',()=>{if(drag){drag=null;const n=cur();if(n){n.updated=now();save()}}});
 /* Ajustes → Avançado: chave */
 const _sp=stPage;stPage=function(p){const h=_sp(p);if(p!=='avan')return h;return h.replace('</h2>','</h2>'+stRow('Unsplash','Chave de acesso para buscar fotos (capa e imagens). '+(key()?'Configurada.':'Não configurada.'),'<button data-unsk>'+(key()?'Trocar chave':'Adicionar chave')+'</button>'))};
 document.addEventListener('click',async e=>{if(e.target.closest('[data-unsk]')){await askKey();if($('#stm')&&!$('#stm').hidden)stOpen('avan')}});
})();

/* Folha "Adicionar" + menu de chamadas (callouts) */
(function(){
 const V=()=>window.cmView&&cmView();
 function sheet(id,title,body){const m=modal(id,'<div class="shh"><button class="shx" data-shx aria-label="Fechar">×</button><b>'+title+'</b><span></span></div>'+body);m.classList.add('sht');
  m.onclick=e=>{if(e.target===m||e.target.closest('[data-shx]'))m.hidden=true};return m}
 window.sheet=sheet;
 function ensureEdit(){if(document.body.dataset.m==='read'){const b=document.querySelector('.jsw [data-jm=rt]');if(b)b.click()}}
 function ins(text,caret){const v=V();if(!v)return;let r=v.state.selection.main;const ln=v.state.doc.lineAt(r.from);let pre='';if(ln.text.trim()&&r.empty){r={from:ln.to,to:ln.to};pre='\n'}
  const t=pre+text;v.dispatch({changes:{from:r.from,to:r.to,insert:t},selection:{anchor:r.from+pre.length+(caret==null?text.length:caret)},userEvent:'input'});v.focus()}
 function prefix(p){const v=V();if(!v)return;const ln=v.state.doc.lineAt(v.state.selection.main.head);const m=ln.text.match(/^(#{1,6}\s|>\s?|[-*+]\s\[[ xX]\]\s|[-*+]\s|\d+\.\s)?/);const c=m[1]||'';v.dispatch({changes:{from:ln.from,to:ln.from+c.length,insert:c===p?'':p},userEvent:'input'});v.focus()}
 function nl(){const v=V();if(!v)return;const ln=v.state.doc.lineAt(v.state.selection.main.head);if(ln.text.trim())v.dispatch({changes:{from:ln.to,insert:'\n'},selection:{anchor:ln.to+1}})}
 const eol=()=>{const v=V();if(!v)return;const ln=v.state.doc.lineAt(v.state.selection.main.head);v.dispatch({selection:{anchor:ln.to}});v.focus()};
 const B=k=>()=>{nl();cmCmd('blk:'+k);eol()};
 const I=d=>'<svg viewBox="0 0 24 24">'+d+'</svg>';
 const T=[
  ['H1','<b>H1</b>','#c3c9fb',B('title')],['H2','<b>H2</b>','#c3c9fb',B('heading')],['H3','<b>H3</b>','#c3c9fb',B('sub')],
  ['Texto','<b style="font-family:Georgia,serif">T</b>','#c3c9fb',B('text')],
  ['Checkbox',I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>'),'#aef0d0',B('check')],
  ['Tabela',I('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16"/>'),'#aef0d0',()=>$('#at2').click()],
  ['Citação',I('<path d="M7 9h3v4c0 2-1 3-3 3M14 9h3v4c0 2-1 3-3 3"/>'),'#f9ecb4',()=>{nl();prefix('> ');eol()}],
  ['Lista',I('<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="5" cy="7" r=".8"/><circle cx="5" cy="12" r=".8"/><circle cx="5" cy="17" r=".8"/>'),'#f2c0ea',B('bullet')],
  ['Numerada',I('<path d="M10 7h10M10 12h10M10 17h10M4 6l1.5-1v4M4 14h2.5L4 17h2.5"/>'),'#f2c0ea',B('num')],
  ['Toggle',I('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 10l3 3 3-3"/>'),'#f2c0ea',()=>{ins('> [!basic]- Título\n> ');const v=V(),h=v.state.selection.main.head;v.dispatch({selection:{anchor:h-9,head:h-3}})}],
  ['Imagem',I('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>'),'#f9ecb4',()=>$('#at').click()],
  ['Unsplash',I('<path d="M8 4h8v5H8zM3 11h5v5h8v-5h5v9H3z"/>'),'#f9ecb4',()=>unsplashPick('body')],
  ['Arquivo',I('<path d="M4 7a2 2 0 012-2h4l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2z"/>'),'#f9ecb4',()=>$('#at').click()],
  ['Desenho',I('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),'#f9ecb4',()=>$('#ad').click()],
  ['Link web',I('<path d="M7 4h10v16l-5-3-5 3z"/>'),'#f9ecb4',async()=>{const u=await askText('Endereço (URL)','https://');if(u&&u!=='https://'){const t=u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'');ins('['+t+']('+u.trim()+')')}}],
  ['Data',I('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>'),'#a6e6f2',()=>cmd('tm')],
  ['Página',I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>'),'#a6e6f2',async()=>{const t=await askText('Nome da nova página','');if(!t||!t.trim())return;const c=cur(),n=mk(t.trim(),c?c.folder:'','');S.notes.unshift(n);persistNew(n);save();ins('[['+t.trim()+']]');toast('Página criada: '+t.trim())}],
  ['Divisor',I('<path d="M5 12h14"/>'),'#aef0d0',()=>{nl();cmd('hr')}],
  ['Chamada',I('<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 10h8M8 14h5"/>'),'#cfc3fb',()=>{ins('> [!basic] ');setTimeout(()=>{const v=V();if(v)coSheet(v.state.doc.lineAt(v.state.selection.main.head).number,'style')},80)}],
  ['Código',I('<path d="M9 8l-4 4 4 4M15 8l4 4-4 4M13 6l-2 12"/>'),'#cfc3fb',()=>ins('```\n\n```\n',4)],
  ['Mermaid',I('<path d="M6 4c0 6 3 8 6 8s6-2 6-8M12 12v8M8 20h8"/>'),'#cfc3fb',()=>mmInsert()],
  ['Equação',I('<path d="M15 5c-2-1-4 0-4 3v8c0 3-2 4-4 3M8 11h7"/>'),'#cfc3fb',()=>ins('$$\n\n$$\n',3)]];
 function addSheet(){ensureEdit();const m=sheet('addm','Adicionar','<div class="addg">'+T.map((t,i)=>'<button data-ai="'+i+'"><span class="ai" style="--tc:'+t[2]+'">'+t[1]+'</span>'+t[0]+'</button>').join('')+'</div>');
  m.querySelector('.addg').onclick=e=>{const b=e.target.closest('[data-ai]');if(!b)return;m.hidden=true;setTimeout(()=>T[+b.dataset.ai][3](),30)}}
 window.addSheet=addSheet;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-pop=im]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();addSheet()},true);
 /* chamadas */
 const HRE=/^(>\s?)\[!(\w+)((?:\|[^\]\n]*)?)\]([+-]?)/;
 function block(v,lnNo){const d=v.state.doc;let a=lnNo;while(a>1&&!HRE.test(d.line(a).text)&&/^>/.test(d.line(a-1).text))a--;if(!HRE.test(d.line(a).text))return null;let b=a;while(b<d.lines&&/^>/.test(d.line(b+1).text))b++;return{a,b}}
 function setHead(v,bl,fn){const l=v.state.doc.line(bl.a),m=l.text.match(HRE);const o=coMeta(m[3]);let ty=m[2];const r=fn(ty,o)||{};ty=r.ty||ty;
  const parts=[ty];if(o.icon)parts.push(o.icon);if(o.bg)parts.push('bg='+o.bg);if(o.fg)parts.push('fg='+o.fg);
  v.dispatch({changes:{from:l.from,to:l.from+m[0].length,insert:m[1]+'[!'+parts.join('|')+']'+m[4]},userEvent:'input'})}
 const STY=[['basic','💬','Básico'],['info','ℹ️','Info'],['tip','❓','Dica'],['warning','⚠️','Aviso'],['alert','❗','Alerta']],MORE=[['insight','🔍','Insight'],['idea','💡','Ideia'],['spark','⭐','Faísca'],['context','🔀','Contexto'],['note','📝','Nota']];
 const EM='💬 ℹ️ ❓ ⚠️ ❗ 🔍 💡 ⭐ 🔀 📝 📌 ✅ ❌ 🚀 🎯 🔥 📚 🧠 💰 📅 ⏰ 🔔 ❤️ 👀 🛠️ 🧪 📊 🗂️ ✏️ 🌱'.split(' ');
 function coSheet(lnNo,page){const v=V();if(!v)return;const bl=block(v,lnNo);if(!bl)return;const l=v.state.doc.line(bl.a),m=l.text.match(HRE),ty=m[2].toLowerCase(),o=coMeta(m[3]);
  const done=()=>{$('#com').hidden=true;v.focus()};let html='',title='Chamada';
  if(!page){html='<div class="shg"><button data-co="del" class="dng">🗑 Excluir</button><button data-co="dup">⧉ Duplicar</button></div><div class="shg"><button data-co="p:style">🎨 Estilo rápido<span class="chv">›</span></button><button data-co="p:icon">☺ Ícone<span class="chv">›</span></button><button data-co="p:fg">A Cor do texto<span class="chv">›</span></button><button data-co="p:bg">▢ Cor de fundo<span class="chv">›</span></button></div>'}
  else if(page==='style'){title='Estilo rápido';const q=a=>a.map(x=>'<button class="qs'+(x[0]===ty?' on':'')+'" data-co="ty:'+x[0]+'" style="--cc:'+getComputedStyle(document.documentElement).getPropertyValue('--x')+'" data-ct="'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('');html='<div class="shl">Sugeridos</div>'+q(STY)+'<div class="shl">Mais estilos</div>'+q(MORE)}
  else if(page==='icon'){title='Ícone';html='<div class="ems">'+EM.map(e=>'<button data-co="ic:'+e+'">'+e+'</button>').join('')+'</div><div class="shg" style="margin-top:12px"><button data-co="ic:">Ícone padrão do estilo</button></div>'}
  else{title=page==='fg'?'Cor do texto':'Cor de fundo';html='<div class="csw">'+Object.entries(COC).map(([k,c])=>'<button data-co="'+page+':'+k+'" style="background:'+c+'">'+(o[page]===k?'✓':'')+'</button>').join('')+'<button data-co="'+page+':" style="background:var(--sf);color:var(--ink)">Padrão</button></div>'}
  const mm=sheet('com',title,html);
  mm.querySelectorAll('.qs').forEach(b=>{const c={basic:'#8a8f98',info:'#2f6fde',tip:'#2e9d5b',warning:'#d4a017',alert:'#d64545',insight:'#5b5bd6',idea:'#a24bd1',spark:'#e07a3f',context:'#8a9a1f',note:'#5f9e2f'}[b.dataset.ct];b.style.setProperty('--cc',c)});
  mm.onclick=e=>{if(e.target===mm||e.target.closest('[data-shx]')){mm.hidden=true;return}const b=e.target.closest('[data-co]');if(!b)return;const a=b.dataset.co;const bl2=block(v,lnNo);if(!bl2)return done();
   if(a==='del'){const d=v.state.doc,f=d.line(bl2.a).from;let t=bl2.b<d.lines?d.line(bl2.b+1).from:d.line(bl2.b).to;if(bl2.b+1<d.lines&&!d.line(bl2.b+1).text.trim())t=d.line(bl2.b+2).from;v.dispatch({changes:{from:f,to:t,insert:''},userEvent:'delete'});toast('Chamada excluída');return done()}
   if(a==='dup'){const d=v.state.doc,txt=d.sliceString(d.line(bl2.a).from,d.line(bl2.b).to);v.dispatch({changes:{from:d.line(bl2.b).to,insert:'\n\n'+txt},userEvent:'input'});toast('Chamada duplicada');return done()}
   if(a.startsWith('p:'))return coSheet(lnNo,a.slice(2));
   if(a.startsWith('ty:')){setHead(v,bl2,()=>({ty:a.slice(3)}));return done()}
   if(a.startsWith('ic:')){setHead(v,bl2,(t,o)=>{const x=a.slice(3);if(x)o.icon=x;else delete o.icon});return done()}
   const[k,val]=a.split(':');setHead(v,bl2,(t,o)=>{if(val)o[k]=val;else delete o[k]});done()}}
 window.coSheet=coSheet;
 document.addEventListener('mousedown',e=>{if(e.target.closest('.cm-comn'))e.preventDefault()},true);
 document.addEventListener('click',e=>{const b=e.target.closest('.cm-comn');if(!b)return;e.preventDefault();e.stopPropagation();const v=V();if(!v)return;let pos;try{pos=v.posAtDOM(b)}catch(_){return}coSheet(v.state.doc.lineAt(pos).number)},true);
})();

/* Celular: barra superior e inferior */
(function(){const B=document.body,mq=matchMedia('(max-width:760px)');
 const set=()=>{B.classList.toggle('mlay',mq.matches);if(mq.matches){B.classList.remove('hdh');const mm=$('#mm');if(mm&&mm.parentElement!==document.body)document.body.appendChild(mm)}};
 new MutationObserver(()=>{if(B.classList.contains('mlay')&&B.classList.contains('hdh'))B.classList.remove('hdh')}).observe(B,{attributes:true,attributeFilter:['class']});mq.addEventListener?mq.addEventListener('change',set):mq.addListener(set);set();
 const V=()=>window.cmView&&cmView();
 const inEd=()=>{const a=document.activeElement;return !!(a&&(a.closest&&a.closest('#cmw')||a.id==='ti'))};
 const foc=()=>{B.classList.toggle('mfoc',inEd());hist()};
 document.addEventListener('focusin',foc);document.addEventListener('focusout',()=>setTimeout(foc,50));
 function hist(){const v=V();if(!v)return;try{const u=$('#mtb [data-mt=undo]'),r=$('#mtb [data-mt=redo]');if(window.CM.undoDepth){u.disabled=window.CM.undoDepth(v.state)===0;r.disabled=window.CM.redoDepth(v.state)===0}}catch(e){}}
 document.addEventListener('input',()=>setTimeout(hist,30),true);
 const setMode=m=>{const b=document.querySelector(m==='read'?'#jrd':'.jsw [data-jm=rt]');if(b)b.click()};
 $('#mtb').addEventListener('click',e=>{const b=e.target.closest('[data-mt]');if(!b)return;const a=b.dataset.mt,v=V();
  if(a==='menu')$('#sb').classList.add('open');
  else if(a==='undo'&&v){window.CM.undo(v);v.focus();hist()}
  else if(a==='redo'&&v){window.CM.redo(v);v.focus();hist()}
  else if(a==='find')frOpen();
  else if(a==='more'){const h=$('#hmm');h.hidden=!h.hidden;if(!h.hidden){const n=cur();h.querySelector('[data-hm=fav]').classList.toggle('on',!!(n&&isFav(n)))}}
  else if(a==='ok'){if(B.classList.contains('mfoc')){document.activeElement.blur();try{getSelection().removeAllRanges()}catch(_){}B.classList.remove('mfoc','mfmt')}else setMode(B.dataset.m==='read'?'edit':'read')}});
 $('#mtb').addEventListener('mousedown',e=>{if(e.target.closest('[data-mt=undo],[data-mt=redo],[data-mt=ok]'))e.preventDefault()});
 $('#mbb').addEventListener('mousedown',e=>{if(e.target.closest('[data-mb=fmt],[data-mb=check]'))e.preventDefault()});
 $('#mbb').addEventListener('click',e=>{const b=e.target.closest('[data-mb]');if(!b)return;const a=b.dataset.mb;
  if(a==='add')addSheet();
  else if(a==='fmt'){B.classList.toggle('mfmt');b.classList.toggle('on',B.classList.contains('mfmt'))}
  else if(a==='check'){const v0=V();if(v0){const l0=v0.state.doc.lineAt(v0.state.selection.main.head);if(/^(#{1,6}\s|>|\||```)/.test(l0.text))v0.dispatch({changes:{from:l0.to,insert:'\n'},selection:{anchor:l0.to+1}})}cmCmd('blk:check');const v=V();if(v){const ln=v.state.doc.lineAt(v.state.selection.main.head);v.dispatch({selection:{anchor:ln.to}});v.focus()}}
  else if(a==='img')$('#at').click();
  else if(a==='draw')$('#ad').click();
  else if(a==='rec'){if(!REC)rec();else recPause()}});
 $('#mrec').addEventListener('click',e=>{const b=e.target.closest('[data-rcact]');if(!b)return;e.preventDefault();e.stopPropagation();
  const k=b.dataset.rcact;if(k==='pause')recPause();else if(k==='stop')recStop(false);else if(k==='cancel')recCancel()});
 document.addEventListener('click',e=>{if(!e.target.closest('#mm')&&!e.target.closest('[data-mt=more]')){const m=$('#mm');if(m)m.classList.remove('mmo')}},true);
 setTimeout(hist,800)})();

/* Celular: menu ⋯ em cartão, exportar em formatos, linha de data e caracteres */
(function(){const B=document.body;
 document.addEventListener('click',e=>{const h=$('#hmm');if(!h||h.hidden)return;if(!e.target.closest('#hmm')&&!e.target.closest('[data-mt=more]'))h.hidden=true},true);
 function fmtSheet(){const n=cur();if(!n)return;const T=[['img','Imagem','#3fb950','▣'],['txt2','Texto','#4c8dff','≡'],['doc','Word','#2b6cd9','W'],['pdf','PDF','#e5484d','PDF'],['txt','TXT','#3aa0e8','T'],['html','HTML','#6e6e78','<>'],['md','Markdown','#8a63d2','M↓']];
  const m=sheet('fmtm','Exportar como','<div class="fmtg">'+T.map(t=>'<button data-fx="'+t[0]+'"><i style="background:'+t[2]+'">'+t[3]+'</i>'+t[1]+'</button>').join('')+'</div>');
  m.querySelector('.fmtg').onclick=async e=>{const b=e.target.closest('[data-fx]');if(!b)return;m.hidden=true;const f=b.dataset.fx,nm=n.title.replace(/[\\/:*?"<>|]/g,'-').trim()||'nota';
   if(['md','html','txt','pdf'].includes(f))return doExport(f);
   if(f==='txt2'){try{await navigator.clipboard.writeText(toTxt(n));toast('Texto copiado')}catch(_){toast('Não foi possível copiar')}return}
   if(f==='doc'){const h=toHtml(n);await saveFile(nm+'.doc',new Blob(['﻿'+h],{type:'application/msword'}));toast('Arquivo Word salvo');return}
   if(f==='img'){try{const blob=await noteImg(n);await saveFile(nm+'.png',blob);toast('Imagem salva')}catch(err){toast('Não foi possível gerar a imagem')}}}}
 window.fmtSheet=fmtSheet;
 async function noteImg(n){const W=820,html=toHtml(n),body=(html.match(/<body[^>]*>([\s\S]*)<\/body>/i)||[0,html])[1],sty=(html.match(/<style[^>]*>([\s\S]*?)<\/style>/i)||[0,''])[1];
  const cs=getComputedStyle(document.documentElement),gv=(k,d)=>cs.getPropertyValue(k).trim()||d,bg=gv('--bg','#fff'),ink=gv('--ink','#111');
  const tv=':root,div{--bg:'+bg+';--ink:'+ink+';--mu:'+gv('--mu','#76767b')+';--ln:'+gv('--ln','#e0e0e5')+';--cd:'+gv('--cd','#f2f2f7')+';--ac:'+gv('--ac','#a86f00')+';--acs:'+gv('--acs','#fff1bf')+';--hl:'+gv('--hl','#ffe680')+';--k:'+gv('--k','#ad3da4')+';--s:'+gv('--s','#d12f1b')+';--c:'+gv('--c','#707f8c')+';--n:'+gv('--n','#272ad8')+'}';
  const box=document.createElement('div');box.style.cssText='position:fixed;left:-99999px;top:0;width:'+W+'px;padding:40px;box-sizing:border-box;font:17px/1.6 system-ui,sans-serif;background:'+bg+';color:'+ink;
  box.innerHTML='<style>'+sty.replace(/body\s*\{[^}]*\}/g,'')+tv+'</style>'+body.replace(/<img[^>]*>/g,'');document.body.appendChild(box);const H=Math.ceil(box.scrollHeight)+10;
  const xml=new XMLSerializer().serializeToString(box);box.remove();
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><foreignObject width="100%" height="100%">'+xml.replace(/left:\s*-99999px;?/,'left:0;')+'</foreignObject></svg>';
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
  const c=document.createElement('canvas'),k=2;c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);g.fillStyle=bg;g.fillRect(0,0,W,H);g.drawImage(img,0,0);
  return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/png'))}
 function bgSheet(){const m=sheet('pbgm','Fundo da página','<div class="fmtg">'+[['plain','Liso'],['ruled','Pautado'],['grid','Quadriculado'],['dots','Pontilhado']].map(x=>'<button data-bg="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>');
  m.querySelector('.fmtg').onclick=e=>{const b=e.target.closest('[data-bg]');if(!b)return;const t=document.querySelector('#mm [data-pg=bg] [data-v="'+b.dataset.bg+'"]');if(t)t.click();m.hidden=true;const x=$('#mm');if(x)x.hidden=true}}
 $('#hmm').addEventListener('click',e=>{const b=e.target.closest('[data-hm]');if(!b)return;const a=b.dataset.hm;$('#hmm').hidden=true;
  setTimeout(()=>{if(a==='fav')$('#fv').click();else if(a==='lock')$('#lkm').click();else if(a==='bg')bgSheet();else if(a==='rem')$('#remb').click();else if(a==='share')fmtSheet();else if(a==='print')$('#prn').click();else if(a==='toc')$('#tocb').click();
   else if(a==='more'){const x=$('#mm');if(x){x.hidden=false;x.classList.add('mmo')}}else if(a==='del'){const n=cur();if(!n)return;askConfirm('Mover "'+(n.title||'Sem título')+'" para a lixeira?').then(ok=>{if(!ok)return;const d=$('#dl');d.dataset.c=1;d.click()})}},0)});
 /* linha "Hoje 00:29 · 5 630 caracteres" */
 if(matchMedia('(max-width:760px)').matches){const ti=$('#ti');if(ti)ti.placeholder=typeof UI!=='undefined'&&UI.lang==='en'?'Title':'Título'}
 const sub=$('#bar .sub');if(sub&&!$('#mmeta')){sub.insertAdjacentHTML('afterbegin','<span id="mmeta"></span>')}
 let mt=0;function meta(){const n=cur(),el=$('#mmeta');if(!el)return;if(!n){el.textContent='';return}const d=new Date(n.updated||n.created||Date.now()),t=new Date();
  const hh=d.toLocaleTimeString(UI.lang==='en'?'en-US':'pt-BR',{hour:'2-digit',minute:'2-digit'}),same=d.toDateString()===t.toDateString(),y=new Date(t-864e5).toDateString()===d.toDateString();
  const ds=same?(UI.lang==='en'?'Today ':'Hoje ')+hh:y?(UI.lang==='en'?'Yesterday ':'Ontem ')+hh:d.toLocaleDateString(UI.lang==='en'?'en-US':'pt-BR',{day:'2-digit',month:'short'})+' '+hh;const c=(n.body||'').replace(/\s/g,'').length;
  el.textContent=ds+' · '+c.toLocaleString(UI.lang==='en'?'en-US':'pt-PT')+(UI.lang==='en'?' characters':' caracteres');const ti=$('#ti');if(ti&&matchMedia('(max-width:760px)').matches)ti.placeholder=UI.lang==='en'?'Title':'Título'}
 window.mMeta=meta;document.addEventListener('input',()=>{clearTimeout(mt);mt=setTimeout(meta,400)},true);
 const _o=openId;openId=function(){const r=_o.apply(this,arguments);setTimeout(meta,30);return r};setTimeout(meta,600);
})();

/* Celular: lista de notas (Todas as notas / pastas) estilo Honor */
(function(){const B=document.body,LT=['all','f','s','q','d'],K='ln:mlv',KS='ln:mls';
 let LY=localStorage.getItem(K)||'detail',SO=localStorage.getItem(KS)||'upd',SEL=null;
 const en=()=>UI.lang==='en',T=(a,b)=>en()?b:a;
 const lyEff=()=>innerWidth<=600?'detail':LY; /* telemóvel: 1 coluna sempre, mesmo com grade salva */
 const on=()=>B.classList.contains('mlay')&&B.dataset.v==='l'&&view&&LT.includes(view.t);
 const dOf=n=>new Date((SO==='cre'?n.created:n.updated)||n.updated||n.created||0);
 const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 function grp(d){const t=new Date(),a=new Date(t.getFullYear(),t.getMonth(),t.getDate()),x=new Date(d.getFullYear(),d.getMonth(),d.getDate()),dd=(a-x)/864e5;
  if(dd<=0)return T('Hoje','Today');if(dd===1)return T('Ontem','Yesterday');if(dd<7)return T('Últimos 7 dias','Last 7 days');if(dd<30)return T('Últimos 30 dias','Last 30 days');return (en()?['January','February','March','April','May','June','July','August','September','October','November','December']:MES)[d.getMonth()]+(d.getFullYear()!==t.getFullYear()?' '+d.getFullYear():'')}
 const when=d=>{const t=new Date();return d.toDateString()===t.toDateString()?d.toLocaleTimeString(en()?'en-US':'pt-BR',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString(en()?'en-US':'pt-BR',{day:'numeric',month:'short'}).replace('.','')};
 let MF='all';
 function card(n){const d=dOf(n),f=n.folder||'',fc=(typeof FCLR!=='undefined'&&FCLR[f])||'';const fn=f?f.split('/').pop():T('Sem pasta','No folder');let pv='';try{pv=snip(n)}catch(e){pv=(n.body||'').slice(0,160)}
  const sel=SEL&&SEL.has(n.id);
  if(lyEff()==='simple')return'<button class="mc'+(sel?' sel':'')+'" data-mid="'+n.id+'"><b>'+esc(n.title||T('Sem título','Untitled'))+'</b><small>'+esc(when(d))+'</small>'+(SEL?'<span class="ck"></span>':'')+'</button>';
  const pin=typeof isPin==='function'&&isPin(n),fav=typeof isFav==='function'&&isFav(n);
  const tags=(typeof tagsOf==='function'?tagsOf(n):[]).slice(0,2);
  const tasks=(n.body||'').match(/^\s*[-*]\s\[[ xX]\]/gm)||[],done=(n.body||'').match(/^\s*[-*]\s\[[xX]\]/gm)||[];
  const cov=n.props&&n.props.cover;
  const thumb=cov&&cov.startsWith('u:')?'<span class="thumb"><img alt="" loading="lazy" src="'+esc(cov.slice(2))+'"></span>':'<span class="thumb" aria-hidden="true"></span>';
  const flags=(pin?'<span class="mpin">'+T('Fixada','Pinned')+'</span>':'')+(fav?'<span class="mfav" title="'+T('Favorita','Favorite')+'">★</span>':'')+tags.map(t=>'<span class="mtag acc">#'+esc(t)+'</span>').join('')+(tasks.length?'<span class="mtag">'+done.length+T(' de ',' of ')+tasks.length+T(' tarefas',' tasks')+'</span>':'');
  return'<button class="mc'+(sel?' sel':'')+'" data-mid="'+n.id+'"><span class="mrow"><span class="mtx"><b>'+esc(n.title||T('Sem título','Untitled'))+'</b>'+(pv?'<p>'+esc(pv)+'</p>':'')+'</span>'+thumb+'</span>'+(tasks.length?'<span class="mprog"><i style="width:'+Math.round(done.length/tasks.length*100)+'%"></i></span>':'')+(flags?'<span class="mflags">'+flags+'</span>':'')+'<span class="mf"><span class="u"><i'+(fc?' style="--fc:'+esc(fc)+'"':'')+'></i>'+esc(fn)+'</span><span>'+esc(when(d))+'</span></span>'+(SEL?'<span class="ck"></span>':'')+'</button>'}
 function render(){if(!on()){B.classList.remove('mlist','msel');return}B.classList.add('mlist');let t,ns;try{[t,ns]=listFor()}catch(e){return}
  ns=[...ns].filter(n=>!(typeof isPdfNote==='function'&&isPdfNote(n)&&false));
  if(SO==='tit')ns.sort((a,b)=>(a.title||'').localeCompare(b.title||'','pt'));else ns.sort((a,b)=>dOf(b)-dOf(a));
  if(view.t==='all')t=T('Todas as notas','All notes');else if(view.t==='f')t=String(t).split('/').pop();
  if(MF==='fav')ns=ns.filter(n=>typeof isFav==='function'&&isFav(n));
  else if(MF==='today')ns=ns.filter(n=>dOf(n).toDateString()===new Date().toDateString());
  else if(MF==='tasks')ns=ns.filter(n=>/^\s*[-*]\s\[ \]/m.test(n.body||''));
  const chips=[['all',T('Todas','All')],['fav',T('Favoritas','Favorites')],['today',T('Hoje','Today')],['tasks',T('Com tarefas','With tasks')]].map(c=>'<button class="mchip'+(MF===c[0]?' on':'')+'" data-mf="'+c[0]+'">'+c[1]+'</button>').join('');
  let h='<div class="mlv '+lyEff()+'"><h1>'+esc(t)+'</h1><div class="mlc">'+ns.length+(en()?(ns.length===1?' note':' notes'):(ns.length===1?' nota':' notas'))+T(' · guardadas neste aparelho',' · stored on this device')+'</div><div class="mchips">'+chips+'</div>';
  if(!ns.length)h+='<div class="mempty"><div class="par">§</div><b>'+T('Nenhuma nota aqui','No notes here')+'</b><p>'+T('Escreva a primeira na margem. Toque rápido no + cria a nota, segurar abre áudio, desenho e PDF.','Write the first one in the margin. Tap + to create a note, hold it for audio, drawing and PDF.')+'</p><button data-mnew>'+T('Nova nota','New note')+'</button></div>';
  else if(SO==='tit')h+='<div class="mlg">'+ns.map(card).join('')+'</div>';
  else{let g=null;ns.forEach(n=>{const x=grp(dOf(n));if(x!==g){if(g!==null)h+='</div>';h+='<h3>'+x+'</h3><div class="mlg">';g=x}h+=card(n)});h+='</div>'}
  h+='</div>';const lv=$('#lv');lv.querySelectorAll('.mlv').forEach(e=>e.remove());lv.insertAdjacentHTML('beforeend',h);
  if(SEL)$('#mls span').textContent=SEL.size+(en()?' selected':' selecionada'+(SEL.size===1?'':'s'))}
 window.mlRender=render;
 const _go=go;go=function(){const r=_go.apply(this,arguments);SEL=null;B.classList.remove('msel');$('#mlm').hidden=true;render();return r};
 const _rsb=renderSB;renderSB=function(){const r=_rsb.apply(this,arguments);if(on()&&!SEL)render();return r};
 let swiped=false;
 $('#lv').addEventListener('click',e=>{
  const chip=e.target.closest('[data-mf]');if(chip){MF=chip.dataset.mf;render();return}
  if(e.target.closest('[data-mnew]')){newNote(view.t==='f'?view.f:'');return}
  const c=e.target.closest('.mlv [data-mid]');if(!c)return;e.preventDefault();e.stopPropagation();if(swiped){swiped=false;return}const id=c.dataset.mid;
  if(SEL){SEL.has(id)?SEL.delete(id):SEL.add(id);render();return}openId(id)},true);
 /* swipe: direita fixa/desafixa, esquerda exclui com desfazer */
 (function(){let sx=0,sy=0,cardEl=null,dx=0;
  $('#lv').addEventListener('touchstart',e=>{const c=e.target.closest('.mlv [data-mid]');if(!c||SEL)return;const t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=0;cardEl=c},{passive:true});
  $('#lv').addEventListener('touchmove',e=>{if(!cardEl)return;const t=e.touches[0];dx=t.clientX-sx;const dy=t.clientY-sy;
   if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)){cardEl.classList.add('swiping');cardEl.style.transform='translateX('+Math.max(-110,Math.min(110,dx))+'px)';cardEl.style.opacity=String(1-Math.min(.35,Math.abs(dx)/320))}},{passive:true});
  const end=()=>{if(!cardEl)return;const el=cardEl,id=el.dataset.mid;cardEl=null;
   el.classList.remove('swiping');el.style.transform='';el.style.opacity='';
   if(Math.abs(dx)<72)return;swiped=true;setTimeout(()=>swiped=false,350);
   const n=S.notes.find(x=>x.id===id);if(!n)return;
   if(dx>0){if(typeof pinSet==='function')pinSet([n],!(typeof isPin==='function'&&isPin(n)));toast(typeof isPin==='function'&&isPin(n)?'Nota fixada':'Nota desafixada');render()}
   else{try{trash(n)}catch(_){}try{if(FH)fsDel(id)}catch(_){}try{if(TA)inv('delete_note',{id})}catch(_){}
    S.notes=S.notes.filter(x=>x.id!==id);save();renderSB();render();
    toast('Nota na lixeira','Desfazer',()=>{restoreNote(id);save();renderSB();render()})}};
  ['touchend','touchcancel'].forEach(k=>$('#lv').addEventListener(k,end,{passive:true}))})();
 /* toque longo = selecionar */
 let lp=null;$('#lv').addEventListener('touchstart',e=>{const c=e.target.closest('.mlv [data-mid]');if(!c)return;lp=setTimeout(()=>{SEL=new Set([c.dataset.mid]);B.classList.add('msel');render();try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}},550)},{passive:true});
 ['touchend','touchmove','touchcancel'].forEach(k=>$('#lv').addEventListener(k,()=>clearTimeout(lp),{passive:true}));
 const PH={simple:'<div class="ph" style="grid-template-rows:repeat(6,1fr)">'+'<i></i>'.repeat(6)+'</div>',detail:'<div class="ph" style="grid-template-rows:repeat(4,1fr)">'+'<i></i>'.repeat(4)+'</div>',gsmall:'<div class="ph" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr)">'+'<i></i>'.repeat(12)+'</div>',glarge:'<div class="ph" style="grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr)">'+'<i></i>'.repeat(6)+'</div>'};
 const SON={upd:'Data de modificação',cre:'Data de criação',tit:'Título'};
 function menu(page){const m=$('#mlm');if(page==='sort'){m.innerHTML='<div class="hl">'+Object.entries(SON).map(([k,v])=>'<button data-mm="so:'+k+'">'+v+(SO===k?'<span class="chv">✓</span>':'')+'</button>').join('')+'</div>';return}
  m.innerHTML='<div class="lyg">'+[['simple','Lista simples'],['detail','Lista detalhada'],['gsmall','Grade pequena'],['glarge','Grade grande']].map(([k,v])=>'<button data-mm="ly:'+k+'" class="'+(LY===k?'on':'')+'">'+PH[k]+v+'<span class="rd"></span></button>').join('')+'</div><div class="hl">'+
  '<button data-mm="sort"><svg viewBox="0 0 24 24"><path d="M4 6h9M4 12h7M4 18h5M17 20V5M14 8l3-3 3 3"/></svg><span>Ordenar<small>'+SON[SO]+'</small></span><span class="chv">›</span></button>'+
  '<button data-mm="sel"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>Excluir notas</button>'+
  '<button data-mm="set"><svg viewBox="0 0 24 24"><path d="M12 2l8.5 5v10L12 22l-8.5-5V7z"/><circle cx="12" cy="12" r="3"/></svg>Ajustes</button></div>'}
 $('#mlt').addEventListener('click',e=>{const b=e.target.closest('[data-ml]');if(!b)return;const a=b.dataset.ml;
  if(a==='menu')$('#sb').classList.add('open');else if(a==='search'){$('#sb').classList.add('open');setTimeout(()=>$('#q').focus(),250)}
  else{const m=$('#mlm');m.hidden=!m.hidden;if(!m.hidden)menu()}});
 $('#mlm').addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(!b)return;e.stopPropagation();const a=b.dataset.mm,m=$('#mlm');
  if(a.startsWith('ly:')){LY=a.slice(3);localStorage.setItem(K,LY);menu();render()}
  else if(a==='sort')menu('sort');
  else if(a.startsWith('so:')){SO=a.slice(3);localStorage.setItem(KS,SO);m.hidden=true;render()}
  else if(a==='sel'){m.hidden=true;SEL=new Set();B.classList.add('msel');render()}
  else if(a==='set'){m.hidden=true;stOpen()}});
 document.addEventListener('click',e=>{const m=$('#mlm');if(m&&!m.hidden&&!e.target.closest('#mlm,[data-ml=more]'))m.hidden=true},true);
 $('#mls').addEventListener('click',e=>{const b=e.target.closest('[data-mls]');if(!b)return;
  if(b.dataset.mls==='cancel'){SEL=null;B.classList.remove('msel');render();return}
  if(b.dataset.mls==='fav'){if(!SEL||!SEL.size)return toast('Toque nas notas para selecionar');
   const ns=S.notes.filter(n=>SEL.has(n.id)),allFav=ns.every(n=>typeof isFav==='function'&&isFav(n));
   ns.forEach(n=>{n.props=n.props||{};if(allFav)delete n.props.favorite;else n.props.favorite='true';n.updated=now();try{persistNew(n)}catch(_){}});
   save();renderSB();render();toast(allFav?'Removidas dos favoritos':ns.length+' nota(s) favoritada(s)');return}
  if(b.dataset.mls==='move'){if(!SEL||!SEL.size)return toast('Toque nas notas para selecionar');
   const ids=[...SEL];
   if(typeof nmPick==='function')nmPick('Mover '+ids.length+' nota(s) para…',[['','Raiz (sem pasta)'],...S.folders.slice().sort((a,b)=>a.localeCompare(b,'pt')).map(f=>[f,f])],f=>{
    S.notes.filter(n=>ids.includes(n.id)).forEach(n=>{n.folder=f;n.updated=now();try{persistNew(n)}catch(_){}});
    SEL=null;B.classList.remove('msel');save();renderSB();render();toast('Notas movidas para '+(f||'a raiz'))});
   return}
  if(!SEL||!SEL.size)return toast('Toque nas notas para selecionar');const ids=[...SEL],k=ids.length;
  ids.forEach(id=>{const n=S.notes.find(x=>x.id===id);if(!n)return;try{trash(n)}catch(_){}try{if(FH)fsDel(id)}catch(_){}try{if(TA)inv('delete_note',{id})}catch(_){}});
  S.notes=S.notes.filter(n=>!SEL.has(n.id));if(!cur())curId=S.notes[0]?S.notes[0].id:null;SEL=null;B.classList.remove('msel');save();renderSB();render();
  toast(k+(k===1?' nota movida':' notas movidas')+' para a lixeira')});
 $('#mlb').addEventListener('click',e=>{const b=e.target.closest('[data-mlb]');if(!b)return;const a=b.dataset.mlb;
  const nb=$('#ln');if(nb)nb.click();else newNote();
  setTimeout(()=>{if(a==='draw')$('#ad').click();else if(a==='rec'){const r=document.querySelector('#mbb [data-mb=rec]');if(r)r.click()}},250)});
 addEventListener('resize',()=>render());setTimeout(render,700)})();

/* Celular: impede que o teclado empurre a tela (título e barra de cima sumindo) */
(function(){const vv=window.visualViewport,H=document.documentElement,mq=matchMedia('(max-width:760px)');if(!vv)return;
 let raf=0;const fix=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(!mq.matches){H.classList.remove('vvfix');return}H.classList.add('vvfix');H.style.setProperty('--vvh',Math.round(vv.height)+'px');
  if(scrollY||vv.offsetTop||document.scrollingElement.scrollTop){window.scrollTo(0,0);document.scrollingElement.scrollTop=0}
  const a=$('#app');if(a&&a.scrollTop)a.scrollTop=0;
  const ae=document.activeElement;if(ae&&ae.id==='ti'){const mn=$('#mn');if(mn&&mn.scrollTop)mn.scrollTop=0}})};
 vv.addEventListener('resize',fix);vv.addEventListener('scroll',fix);addEventListener('scroll',fix,{passive:true});document.addEventListener('focusin',()=>{fix();setTimeout(fix,250);setTimeout(fix,600)});fix()})();

/* Seletor de pasta em folha (substitui a lista nativa do Android) e marca a cor atual da pasta */
(function(){const fs=$('#fs');if(!fs)return;const mob=()=>matchMedia('(max-width:760px)').matches;
 function open(){const n=cur();if(!n)return;const L=[['','Raiz']].concat(S.folders.slice().sort((a,b)=>a.localeCompare(b,'pt')).map(f=>[f,f]));
  const m=sheet('fpkm','Mover para pasta','<div class="fpk">'+L.map(([f])=>{const d=f?f.split('/').length-1:0,nm=f?f.split('/').pop():'Raiz',c=f&&FCLR[f];
   return '<button data-fp="'+esc(f)+'" style="padding-left:'+(16+d*18)+'px"><span class="fd"'+(c?' style="--fc:'+esc(c)+'"':'')+'></span><span class="fn">'+esc(nm)+'</span>'+(f===(n.folder||'')?'<span class="ok">✓</span>':'')+'</button>'}).join('')+'</div>');
  m.querySelector('.fpk').onclick=e=>{const b=e.target.closest('[data-fp]');if(!b)return;m.hidden=true;fs.value=b.dataset.fp;fs.dispatchEvent(new Event('change',{bubbles:true}));toast('Nota em: '+(b.dataset.fp||'Raiz'))}}
 ['mousedown','touchstart','pointerdown'].forEach(k=>fs.addEventListener(k,e=>{if(!mob()||fs.disabled)return;e.preventDefault();e.stopPropagation()},{capture:true,passive:false}));
 let lastO=0;const op=e=>{if(!mob()||fs.disabled)return;e.preventDefault();if(Date.now()-lastO<500)return;lastO=Date.now();open()};
 fs.addEventListener('touchend',op,{capture:true,passive:false});fs.addEventListener('click',op,true);
 fs.addEventListener('keydown',e=>{if(mob()&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open()}});
 const _ofx=openFx;openFx=function(btn,f){const r=_ofx.apply(this,arguments);const c=FCLR[f]||'';document.querySelectorAll('#xm .fsw').forEach(b=>b.classList.toggle('on',b.dataset.fcl===c));return r}})();

/* Revisão: botão ✕ de todo painel inferior fecha; cor da pasta aplica, marca e fecha */
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('.popxb');if(!x)return;e.preventDefault();e.stopPropagation();const p=x.closest('.pop');if(p)p.hidden=true},true);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#xm [data-fcl]');if(!t)return;e.preventDefault();e.stopImmediatePropagation();const f=$('#xm').dataset.f;if(!f)return;
 if(t.dataset.fcl)FCLR[f]=t.dataset.fcl;else delete FCLR[f];fsv();renderSB();document.querySelectorAll('#xm .fsw').forEach(b=>b.classList.toggle('on',b===t));
 setTimeout(()=>{$('#xm').hidden=true;toast(t.dataset.fcl?'Cor aplicada à pasta':'Cor removida da pasta')},180)},true);
window.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('#fcok')))return;const ft=$('#fct'),h=$('#fch');if(ft&&!ft.value.trim()&&h)ft.value='hsl('+h.value+' 70% 58%)'},true);

/* Revisão: na lixeira não mostrar Cartões/Tabela/Quadro */
(function(){const _g=go;go=function(){const r=_g.apply(this,arguments);if(view&&view.t==='tr')document.querySelectorAll('#lv .dbm,#lv .lvm-seg').forEach(x=>x.remove());if(view&&view.t==='tr'){document.querySelectorAll('#lv .lh button').forEach(b=>{if(/^(Cartões|Tabela|Quadro)$/.test(b.textContent.trim())){const p=b.parentElement;if(p&&[...p.children].every(c=>/^(Cartões|Tabela|Quadro)$/.test(c.textContent.trim())))p.remove();else b.remove()}})}return r}})();

/* ===== Linux Desktop: visual nativo (Opção 3) + Barra de título integrada (CSD) ===== */
(function(){
 const isLinux=/Linux/i.test(navigator.platform||navigator.userAgent)&&!/Android/i.test(navigator.userAgent);
 if(!isLinux)return;
 const R=document.documentElement;
 R.dataset.os='linux';
 /* desativa transparência sem blur do WebKitGTK no Linux */
 const _apLin=applyUI;
 applyUI=function(){_apLin.apply(this,arguments);R.removeAttribute('data-real')};
 R.removeAttribute('data-real');
 /* placeholder mais limpo para a busca na barra lateral */
 const qi=$('#q');if(qi&&(!qi.placeholder||qi.placeholder.length>26))qi.placeholder='Buscar notas…';

 /* controles de janela integrados (CSD) apenas no app desktop Tauri Linux */
 if(!AT)return;
 R.dataset.csd='1';
 const ICO={
  min:'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8.5h10"/></svg>',
  max:'<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>',
  unmax:'<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="5" width="8" height="8" rx="1.2"/><path d="M5.5 5V3.5A1.2 1.2 0 0 1 6.7 2.3h6.1A1.2 1.2 0 0 1 14 3.5v6.1a1.2 1.2 0 0 1-1.2 1.2H11"/></svg>',
  close:'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>'
 };
 let isMax=false;
 const paintMax=()=>{
  R.dataset.max=isMax?'1':'0';
  const b=document.querySelector('#lincsd [data-wc="max"]');
  if(b){b.innerHTML=isMax?ICO.unmax:ICO.max;b.title=isMax?'Restaurar janela':'Maximizar janela';b.setAttribute('aria-label',b.title)}
 };
 const mountCsd=()=>{
  const tabs=$('#tabs');if(!tabs)return;
  let box=tabs.querySelector('#lincsd');
  if(!box){
   box=document.createElement('div');box.id='lincsd';
   box.innerHTML='<button type="button" data-wc="min" title="Minimizar" aria-label="Minimizar">'+ICO.min+'</button>'+
    '<button type="button" data-wc="max" title="Maximizar janela" aria-label="Maximizar janela">'+ICO.max+'</button>'+
    '<button type="button" data-wc="close" title="Fechar" aria-label="Fechar">'+ICO.close+'</button>';
   tabs.appendChild(box);
  }
  paintMax();
 };
 const _trLin=tabsRender;
 tabsRender=function(){const r=_trLin.apply(this,arguments);mountCsd();return r};
 mountCsd();

 const winOp=op=>AT.invoke('win_ctrl',{op}).catch(()=>false);
 const syncMax=()=>{winOp('is_max').then(v=>{isMax=!!v;paintMax()})};
 syncMax();
 window.addEventListener('resize',()=>{clearTimeout(window.__lmaxT);window.__lmaxT=setTimeout(syncMax,120)});

 document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('#lincsd [data-wc]');if(!b)return;
  e.preventDefault();e.stopPropagation();
  const op=b.dataset.wc;
  // fechar sem gravar perdia os últimos ~300ms de edição (save com debounce)
  if(op==='close'&&typeof saveFlush==='function'){try{await Promise.race([saveFlush(),new Promise(r=>setTimeout(r,1500))])}catch(err){}}
  winOp(op).then(v=>{if(op==='max'){isMax=!!v;paintMax()}});
 },true);

 /* links externos abrem no navegador do sistema: no WebKitGTK, target=_blank
    e window.open normalmente não abrem nada */
 const openExt=u=>{if(/^(https?:|mailto:)/i.test(u))AT.invoke('open_external',{url:u}).catch(()=>{})};
 document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  const u=a.getAttribute('href')||'';
  if(/^(https?:|mailto:)/i.test(u)){e.preventDefault();openExt(u)}
 },true);
 const _open=window.open.bind(window);
 window.open=(u,...rest)=>{if(u&&/^(https?:|mailto:)/i.test(String(u))){openExt(String(u));return null}return _open(u,...rest)};

 /* arrastar janela pela barra de abas ou topo da barra lateral + duplo clique maximiza */
 const canDrag=e=>{
  if(e.button!==0)return false;
  const t=e.target;if(!t||!t.closest)return false;
  if(t.closest('button,input,select,a,.tab,#lincsd'))return false;
  return !!(t.closest('#tabs')||t.closest('#sb .sh')||t.closest('#mtb'));
 };
 document.addEventListener('mousedown',e=>{
  if(!canDrag(e))return;
  if(e.detail>=2){e.preventDefault();winOp('max').then(v=>{isMax=!!v;paintMax()});return}
  winOp('drag');
 });

 /* 8 bordas invisíveis para redimensionar a janela sem moldura no Linux (X11/Wayland) */
 const DIRS=[['n','North'],['s','South'],['e','East'],['w','West'],['ne','NorthEast'],['nw','NorthWest'],['se','SouthEast'],['sw','SouthWest']];
 DIRS.forEach(([k,dir])=>{
  const d=document.createElement('div');d.className='lrz lrz-'+k;d.dataset.ldir=dir;
  d.addEventListener('mousedown',e=>{
   if(e.button!==0||isMax)return;
   e.preventDefault();e.stopPropagation();
   try{
    const w=window.__TAURI__&&window.__TAURI__.window&&window.__TAURI__.window.getCurrentWindow&&window.__TAURI__.window.getCurrentWindow();
    if(w&&typeof w.startResizeDragging==='function')w.startResizeDragging(dir).catch(()=>{});
    else AT.invoke('plugin:window|start_resize_dragging',{label:'main',value:dir}).catch(()=>{});
   }catch(err){}
  });
  document.body.appendChild(d);
 });
})();

boot();
