/* NEW30: só Texto rico + Leitura (sem editor Markdown) */
(function(){const B=document.body;
 /* modo Markdown/dividido some: vira Texto rico */
 const fix=()=>{if(B.dataset.m==='split'||B.dataset.m==='edit'){B.dataset.m='view';try{localStorage.setItem('ln:mode','view');localStorage.setItem('ln:jlast','view')}catch(e){}}
  try{if(localStorage.getItem('ln:jlv')==='1')localStorage.setItem('ln:jlv','0')}catch(e){}};
 fix();const mc=modeChanged;modeChanged=function(){fix();return mc.apply(this,arguments)};setTimeout(()=>{fix();try{modeChanged()}catch(e){}},50);
})();

/* NEW31: tocar/afastar fora da célula salva e fecha a edição */
(function(){
 const inCell=t=>t&&t.closest&&t.closest('.cel'),inBar=t=>t&&t.closest&&t.closest('#tgg,#tgm,#tgbar,#tsh,#trm,#ft,.tm'),inTbl=t=>t&&t.closest&&t.closest('.tb,.cm-blk-tb,#pv table');
 const flash=td=>{try{td.classList.add('celok');setTimeout(()=>td.classList.remove('celok'),750)}catch(e){}};
 const _d=x17cellDone;x17cellDone=function(cancel,move){const td=x17CEL&&x17CEL.td;const had=!!x17CEL,old=x17CEL&&x17CEL.raw;const r=_d.apply(this,arguments);if(had&&!cancel&&td&&td.isConnected&&td.innerText.trim()!==(old||'').trim())flash(td);return r};
 document.addEventListener('pointerdown',e=>{const t=e.target;if(inBar(t))return;if(x17CEL&&!inCell(t)&&!(t.closest&&t.closest('td,th')&&inTbl(t)))x17cellDone();if(!inTbl(t)){try{tqHide()}catch(_){}}},true);
 document.addEventListener('focusout',e=>{const t=e.target;if(!inCell(t))return;setTimeout(()=>{if(!x17CEL)return;const a=document.activeElement;if(a&&(inCell(a)||inBar(a)))return;x17cellDone()},60)},true);
})();

/* NEW32: pegadores de linha/coluna + redimensionar bordas direto na nota + barra rápida (tamanho, fixar, CSV, ordenação) */
(function(){
 const COL=['gray','yellow','green','blue','pink','orange'],NAMES={gray:'Cinza',yellow:'Amarelo',green:'Verde',blue:'Azul',pink:'Rosa',orange:'Laranja'};
 let G=null,D=null,RZ=null,lastTap={t:0,k:''};
 const lay=document.createElement('div');lay.id='tgg';document.body.appendChild(lay);
 const mn=document.createElement('div');mn.id='tgm';mn.hidden=true;document.body.appendChild(mn);
 const bar=document.createElement('div');bar.id='tgbar';bar.hidden=true;document.body.appendChild(bar);
 const tip=document.createElement('div');tip.id='tgrz-tip';tip.hidden=true;document.body.appendChild(tip);
 const nhOf=t=>t.classList.contains('tbl-nh'),off=t=>0;/* o cabeçalho oculto já fica fora de rowsOf: índice do pegador = índice em m.rows */
 const rowsOf=t=>[...t.querySelectorAll('tr')].filter(r=>!r.closest('table table')&&r.offsetHeight>0);
 const cellsOf=r=>[...r.children].filter(x=>/^T[DH]$/.test(x.tagName)&&!x.classList.contains('trx'));
 const nho=t=>nhOf(t)?1:0,tcells=t=>[...t.querySelectorAll('td,th')].filter(c=>c.closest('table')===t&&c.dataset.c!==undefined);
 const ncols=t=>tcells(t).reduce((a,c)=>Math.max(a,+c.dataset.c+(c.colSpan||1)),0);
 const colRect=(t,j)=>{let best=null;for(const c of tcells(t)){const a=+c.dataset.c,cs=c.colSpan||1;if(j<a||j>=a+cs)continue;const r=c.getBoundingClientRect();if(!r.width)continue;if(cs===1)return r;if(!best){const w=r.width/cs;best={left:r.left+(j-a)*w,right:r.left+(j-a+1)*w,width:w,top:r.top,bottom:r.bottom}}}return best};
 const colWidths=t=>{const NC=ncols(t),out=[];for(let j=0;j<NC;j++){const r=colRect(t,j);out.push(tbClamp(r?r.width:140,44,900))}return out};
 const allT=()=>[...document.querySelectorAll('#cmw .cm-blk-tb table,#pv .tb table')];
 const findT=(l0,id)=>allT().find(t=>{const c=t.querySelector('td,th');try{const lc=x17tblLoc(c);return lc&&lc.l0===l0&&lc.n.id===id}catch(e){return false}});
 function hideAll(){lay.innerHTML='';mn.hidden=true;bar.hidden=true;tip.hidden=true;line.hidden=true;G=null;document.querySelectorAll('.gsel').forEach(x=>x.classList.remove('gsel'))}
 function clearSel(){if(G)G.sel=null;mn.hidden=true;document.querySelectorAll('.gsel').forEach(x=>x.classList.remove('gsel'));lay.querySelectorAll('.gp.on').forEach(x=>x.classList.remove('on'))}
 function paintSel(){document.querySelectorAll('.gsel').forEach(x=>x.classList.remove('gsel'));if(!G||!G.sel||!G.tb||!G.tb.isConnected)return;
  const o=nho(G.tb);tcells(G.tb).forEach(c=>{const dr=+c.dataset.r-o,dc=+c.dataset.c,rs2=c.rowSpan||1,cs=c.colSpan||1;if(G.sel.k==='r'?(G.sel.i>=dr&&G.sel.i<dr+rs2):(G.sel.i>=dc&&G.sel.i<dc+cs))c.classList.add('gsel')});
  lay.querySelectorAll('.gp').forEach(g=>g.classList.toggle('on',!!G.sel&&g.dataset.k===G.sel.k&&+g.dataset.i===G.sel.i))}
 function placeBar(){
  if(!G||!G.tb||!G.tb.isConnected||document.body.dataset.m==='read'){bar.hidden=true;return}
  const t=G.tb,tr=t.getBoundingClientRect(),tbw=t.closest('.tb'),vr=tbw?tbw.getBoundingClientRect():tr;
  if(tr.bottom<50||tr.top>innerHeight){bar.hidden=true;return}
  const fs=+(t.dataset.fs||0),den=t.classList.contains('tbl-dc')?'Compacto':t.classList.contains('tbl-dl')?'Amplo':'Normal',fc=t.classList.contains('tbl-fc');
  bar.innerHTML='<button data-tb="fs-" title="Diminuir letra da tabela" aria-label="Diminuir letra">A−</button>'+
   '<button data-tb="fs0" class="tgb-fs" title="Voltar ao tamanho padrão">'+(fs?fs+'px':'Aa')+'</button>'+
   '<button data-tb="fs+" title="Aumentar letra da tabela" aria-label="Aumentar letra">A+</button>'+
   '<span class="tgb-sp"></span>'+
   '<button data-tb="fit" title="Ajustar colunas para caber sem quebrar linhas">⇄ Ajustar</button>'+
   '<button data-tb="fw" title="Ajustar tabela à largura da página (100%)">⇿ 100%</button>'+
   '<button data-tb="den" title="Espaçamento interno das células">'+den+'</button>'+
   '<button data-tb="fc"'+(fc?' class="on"':'')+' title="Fixar 1.ª coluna ao rolar na horizontal">📌 1.ª col</button>'+
   '<span class="tgb-sp"></span>'+
   '<button data-tb="csvout" title="Exportar tabela como CSV">CSV ↓</button>'+
   '<button data-tb="csvin" title="Importar arquivo CSV nesta tabela">CSV ↑</button>'+
   '<button data-tb="edit" title="Mais opções da tabela">Editar…</button>';
  bar.hidden=false;
  const Z=matchMedia('(pointer:coarse)').matches?20:13,bh=bar.offsetHeight||32,bw=bar.offsetWidth||440;
  const ewTop=Math.max(52,(document.getElementById('ew')?.getBoundingClientRect().top||52)+4);
  const x=Math.max(6,Math.min(vr.left,innerWidth-bw-6));
  const topAbove=tr.top-Z-bh-6;
  const y=topAbove>=ewTop?topAbove:Math.min(innerHeight-bh-6,tr.bottom+6);
  bar.style.left=x+'px';bar.style.top=y+'px'}
 function build(){if(RZ)return;lay.innerHTML='';
  if(document.body.dataset.m==='read'){hideAll();return}
  if(!G||!G.tb||!G.tb.isConnected){if(G){const t=findT(G.l0,G.id);if(t)G.tb=t;else{hideAll();return}}else return}
  const t=G.tb;if(ro&&roT!==t){ro.disconnect();ro.observe(t);roT=t}const tr=t.getBoundingClientRect(),tbw=t.closest('.tb'),vr=tbw?tbw.getBoundingClientRect():tr;
  if(tr.bottom<50||tr.top>innerHeight){lay.style.display='none';bar.hidden=true;return}lay.style.display='';
  const rs=rowsOf(t);if(!rs.length)return;const NC=ncols(t),coarse=matchMedia('(pointer:coarse)').matches,Z=coarse?20:13,rzW=coarse?22:12,rzH=coarse?18:10;
  for(let j=0;j<NC;j++){
   const r=colRect(t,j);if(!r)continue;
   const clL=Math.max(r.left,vr.left),clR=Math.min(r.right,vr.right);
   if(clR-clL>4){const g=document.createElement('div');g.className='gp c';g.dataset.k='c';g.dataset.i=j;g.textContent='⋮⋮';g.style.cssText='left:'+clL+'px;top:'+(tr.top-Z-1)+'px;width:'+(clR-clL)+'px';lay.appendChild(g)}
   if(r.right>=vr.left-4&&r.right<=vr.right+8){
    const rz=document.createElement('div');rz.className='tcrz';rz.dataset.rzc=j;rz.title='Arraste para ajustar largura · Duplo clique para autoajustar';
    rz.style.cssText='left:'+(r.right-rzW/2)+'px;top:'+(tr.top-Z-1)+'px;height:'+(tr.height+Z+2)+'px';lay.appendChild(rz)}}
  const lf=Math.max(0,vr.left-Z-1),gw=Math.min(Z,Math.max(10,vr.left-lf+Z)),rw=Math.max(gw+22,Math.min(vr.right,tr.right)-lf);
  rs.forEach((row,i)=>{
   const r=row.getBoundingClientRect(),g=document.createElement('div');g.className='gp r';g.dataset.k='r';g.dataset.i=i;g.textContent='⋮';
   g.style.cssText='left:'+lf+'px;top:'+r.top+'px;height:'+r.height+'px;width:'+gw+'px';lay.appendChild(g);
   const rr=document.createElement('div');rr.className='trrz';rr.dataset.rzr=i;rr.title='Arraste para ajustar altura da linha · Duplo clique para restaurar';
   rr.style.cssText='left:'+lf+'px;top:'+(r.bottom-rzH/2)+'px;width:'+rw+'px';lay.appendChild(rr)});
  paintSel();placeBar()}
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>rebuild()):null;let roT=null;
 let raf=0;const rebuild=()=>{if(RZ)return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{build();if(G&&G.sel&&!mn.hidden)placeMenu()})};
 document.addEventListener('scroll',rebuild,true);addEventListener('resize',rebuild);document.addEventListener('input',rebuild,true);
 function gShow(t){if(!t||document.body.dataset.m==='read')return;let loc=null;try{loc=x17tblLoc(t.querySelector('td,th'))}catch(e){}if(!loc)return;if(G&&G.tb===t){build();return}clearSel();G={tb:t,l0:loc.l0,id:loc.n.id,sel:null};build()}
 /* mostrar pegadores e alças de redimensionamento já ao passar o mouse sobre qualquer tabela */
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch'||RZ||D||document.body.dataset.m==='read')return;const t=e.target&&e.target.closest&&e.target.closest('#cmw .cm-blk-tb table,#pv .tb table');if(t&&(!G||G.tb!==t))gShow(t)},true);
 const _ce=x17cellEdit;x17cellEdit=function(td){const r=_ce.apply(this,arguments);if(x17CEL&&x17CEL.td===td){try{gShow(td.closest('table'))}catch(e){}}return r};
 const _th=tqHide;tqHide=function(){_th.apply(this,arguments);hideAll()};
 /* ---- operações ---- */
 function apply(f,keepSel){if(!G)return false;if(x17CEL)x17cellDone();const n=S.notes.find(x=>x.id===G.id);if(!n)return false;const L=n.body.split('\n');let l0=G.l0;while(l0<L.length&&!/^\s*\|/.test(L[l0]))l0++;if(l0>=L.length){toast('Não foi possível alterar esta tabela');return false}
  let l1=l0;while(l1+1<L.length&&/^\s*\|/.test(L[l1+1]))l1++;if(/^<!--tbl /.test(L[l1+1]||''))l1++;
  const m=tblParse(L.slice(l0,l1+1).join('\n'));if(f(m)===false)return false;const nw=tblMd(m),id=n.id,v=window.cmView&&cmView();document.querySelectorAll('.cm-blk').forEach(b=>{b._own=0});
  if(v&&id===curId&&document.body.dataset.m!=='read'&&v.state.doc.lines>l1){const a=v.state.doc.line(l0+1).from,b=v.state.doc.line(l1+1).to;v.dispatch({changes:{from:a,to:b,insert:nw}})}
  else{L.splice(l0,l1-l0+1,...nw.split('\n'));n.body=L.join('\n');n.updated=now();persistNew(n);save();if(id===curId)show0()}
  G.l0=l0;G.tb=null;if(!keepSel)G.sel=null;setTimeout(()=>{if(typeof renderPV==='function'&&document.body.dataset.m==='read')renderPV();setTimeout(()=>{build();if(G&&G.sel){placeMenu()}},50)},30);return true}
 const show0=()=>{try{show()}catch(e){}};
 const sel=()=>{const t=G.tb;return{k:G.sel.k,i:G.sel.i,off:off(t),hdr:!nhOf(t)}};
 function colour(c){const{k,i,off:o}=sel();apply(m=>{if(k==='r'){const r=m.rows[i-o];if(!r)return false;if(c)r.rc=c;else delete r.rc}else{m.cb[i]=c||''}},false);}
 function del(){const{k,i,off:o,hdr}=sel();apply(m=>{if(k==='r'){const r=i-o;if(m.rows.length<2||(hdr&&r===0)){toast(hdr&&r===0?'O cabeçalho não pode ser excluído':'A tabela precisa de pelo menos uma linha');return false}tbRowDel(m,r)}
   else{if(m.rows[0].length<2){toast('A tabela precisa de pelo menos uma coluna');return false}tbColDel(m,i)}},false)}
 function ins(after){const{k,i,off:o,hdr}=sel();apply(m=>{if(k==='r'){let r=i-o+(after?1:0);if(hdr&&r<1)r=1;tbRowIns(m,r)}
   else{tbColIns(m,i+(after?1:0))}},false)}
 function move(from,to,k){/* from/to em índices de grip (linhas visíveis ou colunas) */
  const o=off(G.tb),hdr=!nhOf(G.tb);if(from===to)return false;
  return apply(m=>{if(k==='r'){let a=from-o,b=to-o;if(hdr){if(a===0||b===0)return false}if(a<0||b<0||a>=m.rows.length||b>=m.rows.length)return false;tbMove(m,'r',a,b)}
   else{tbMove(m,'c',from,to)}},true)}
 function sortCol(colIdx,dir){
  let msg=null;
  const ok=apply(m=>{const r=tbSort(m,colIdx,dir);if(r==='merged'){msg='Divida células mescladas na vertical antes de ordenar';return false}if(!r)return false},false);
  if(msg)toast(msg);else if(ok)toast(dir>0?'Ordenado (A–Z)':'Ordenado (Z–A)')}
 /* ---- barra flutuante de tamanho e ajuste (#tgbar) ---- */
 bar.addEventListener('pointerdown',e=>{e.stopPropagation()},true);
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-tb]');if(!b||!G)return;e.stopPropagation();const a=b.dataset.tb,t=G.tb&&G.tb.isConnected?G.tb:findT(G.l0,G.id);if(!t)return;G.tb=t;
  if(a==='fs-'){const curFs=+(t.dataset.fs||0)||Math.round(parseFloat(getComputedStyle(t).fontSize)||UI.fz||17);apply(m=>{m.fs=tbClamp(curFs-1,10,28)},false)}
  else if(a==='fs+'){const curFs=+(t.dataset.fs||0)||Math.round(parseFloat(getComputedStyle(t).fontSize)||UI.fz||17);apply(m=>{m.fs=tbClamp(curFs+1,10,28)},false)}
  else if(a==='fs0'){apply(m=>{m.fs=0},false)}
  else if(a==='fit'){apply(m=>tbAutoFit(m,null,t),false);toast('Colunas ajustadas ao conteúdo')}
  else if(a==='fw'){apply(m=>{m.cw=null;m.wset=false;m.fw=true;m.rh={}},false);toast('Tabela ajustada a 100%')}
  else if(a==='den'){const nxt={n:'c',c:'l',l:'n'};apply(m=>{m.d=nxt[m.d||'n']||'n'},false)}
  else if(a==='fc'){const on=!t.classList.contains('tbl-fc');apply(m=>{m.fc=on},false);toast(on?'1.ª coluna fixada':'1.ª coluna liberada')}
  else if(a==='csvout'){const n=S.notes.find(x=>x.id===G.id);if(!n)return;const L=n.body.split('\n');let l0=G.l0;while(l0<L.length&&!/^\s*\|/.test(L[l0]))l0++;let l1=l0;while(l1+1<L.length&&/^\s*\|/.test(L[l1+1]))l1++;if(/^<!--tbl /.test(L[l1+1]||''))l1++;
   const m=tblParse(L.slice(l0,l1+1).join('\n')),csv=tbToCsv(m);
   const a2=document.createElement('a');a2.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a2.download=((n.title||'tabela').replace(/[\\/:*?"<>|]+/g,'-'))+'.csv';document.body.appendChild(a2);a2.click();setTimeout(()=>{URL.revokeObjectURL(a2.href);a2.remove()},400);toast('CSV exportado')}
  else if(a==='csvin'){tbImportCsvFile(rows=>{apply(m=>{const nc=rows[0].length;m.rows=rows;m.al=Array(nc).fill('');m.cb=Array(nc).fill('');m.cw=null;m.wset=false;m.rh={};m.mg=[];m.cc=[];normW(m)},false);toast('CSV importado ('+rows.length+'×'+rows[0].length+')')})}
  else if(a==='edit'){const tbw=t.closest('.tb');if(tbw)openTable(tbw)}});
 /* ---- menu dos pegadores ---- */
 function placeMenu(){if(!G||!G.sel)return;const g=lay.querySelector('.gp[data-k="'+G.sel.k+'"][data-i="'+G.sel.i+'"]');if(!g){mn.hidden=true;return}const r=g.getBoundingClientRect(),w=mn.offsetWidth||260,h=mn.offsetHeight||90;
  const tr=G.tb.getBoundingClientRect();let x=G.sel.k==='c'?r.left:tr.left,y=tr.bottom+8;if(y+h>innerHeight-6)y=Math.max(6,tr.top-h-30);x=Math.max(6,Math.min(x,innerWidth-w-6));y=Math.max(6,Math.min(y,innerHeight-h-6));mn.style.left=x+'px';mn.style.top=y+'px'}
 function openMenu(k,i){G.sel={k,i};const t=G.tb,o=off(t),hdr=!nhOf(t),isHead=k==='r'&&hdr&&i-o===0;
  const cur=(()=>{try{const loc=x17tblLoc(t.querySelector('td,th')),lEnd=loc.l1+(/^<!--tbl /.test(loc.L[loc.l1+1]||'')?2:1),m=tblParse(loc.L.slice(loc.l0,lEnd).join('\n'));return k==='r'?(m.rows[i-o]||{}).rc||'':m.cb[i]||''}catch(e){return''}})();
  const sw=COL.map(c=>'<button class="sw6" data-g="c:'+c+'" title="'+NAMES[c]+'" aria-label="'+NAMES[c]+'" style="background:var(--tc-'+c+')">'+(cur===c?'✓':'')+'</button>').join('')+'<button class="sw6" data-g="c:" title="Sem cor" aria-label="Sem cor">∅</button>';
  const ar=k==='r'?['↑','↓']:['←','→'];
  const sortBtns=k==='c'?'<span class="sep"></span><button data-g="sa" title="Ordenar coluna crescente">↑ A–Z</button><button data-g="sd" title="Ordenar coluna decrescente">↓ Z–A</button>':'';
  mn.innerHTML=sw+'<span class="sep"></span><button data-g="b">'+(k==='r'?'+ acima':'+ à esquerda')+'</button><button data-g="a">'+(k==='r'?'+ abaixo':'+ à direita')+'</button>'+
   (isHead?'':'<button data-g="m-" title="Mover">'+ar[0]+'</button><button data-g="m+" title="Mover">'+ar[1]+'</button>')+sortBtns+'<button data-g="d">Excluir '+(k==='r'?'linha':'coluna')+'</button>';
  mn.hidden=false;paintSel();placeMenu()}
 mn.addEventListener('pointerdown',e=>{e.stopPropagation()},true);
 mn.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b||!G||!G.sel)return;e.stopPropagation();const a=b.dataset.g,{k,i}=G.sel,t=G.tb,o=off(t),hdr=!nhOf(t);
  if(a.startsWith('c:'))colour(a.slice(2));else if(a==='d')del();else if(a==='b')ins(false);else if(a==='a')ins(true);
  else if(a==='sa')sortCol(i,1);else if(a==='sd')sortCol(i,-1);
  else if(a==='m-'||a==='m+'){const n=k==='r'?rowsOf(t).length:ncols(t),to=i+(a==='m+'?1:-1);if(to<(k==='r'&&hdr?1+o*0:0)||to>=n){toast('Já está no limite');return}if(move(i,to,k))G.sel={k,i:to}}})
 /* ---- arrastar / tocar (pegadores + redimensionamento direto de colunas e linhas) ---- */
 const line=document.createElement('div');line.className='gl';line.hidden=true;lay.after(line);
 function target(k,x,y){const t=G.tb,rs=rowsOf(t);if(k==='c'){let best=0;for(let j=0,N=ncols(t);j<N;j++){const r=colRect(t,j);if(r&&x>=r.left)best=j}return best}
  let best=0;rs.forEach((r,j)=>{const q=r.getBoundingClientRect();if(y>=q.top)best=j});if(!nhOf(t)&&best<1)best=1;return best}
 function drawLine(k,from,to){const t=G.tb,rs=rowsOf(t),tr=t.getBoundingClientRect();line.hidden=false;
  if(k==='c'){const r=colRect(t,to)||tr,x=to>from?r.right:r.left;line.style.cssText='left:'+(x-1.5)+'px;top:'+(tr.top-2)+'px;width:3px;height:'+(tr.height+4)+'px'}
  else{const r=rs[to].getBoundingClientRect(),y=to>from?r.bottom:r.top;line.style.cssText='left:'+(tr.left-2)+'px;top:'+(y-1.5)+'px;width:'+(tr.width+4)+'px;height:3px'}}
 function showTip(x,y,txt){tip.textContent=txt;tip.hidden=false;tip.style.left=Math.max(6,Math.min(x,innerWidth-76))+'px';tip.style.top=Math.max(6,Math.min(y,innerHeight-30))+'px'}
 lay.addEventListener('pointerdown',e=>{
  if(!G||!G.tb||!G.tb.isConnected)return;
  const rzc=e.target.closest('.tcrz');
  if(rzc){
   e.preventDefault();e.stopPropagation();
   const t=G.tb,j=+rzc.dataset.rzc,cw0=colWidths(t);
   const cg=t.querySelector('colgroup');
   RZ={kind:'c',j,x:e.clientX,y:e.clientY,cw0,cw:cw0.slice(),moved:false,h:rzc,t,origSty:t.style.cssText,origCg:cg?cg.innerHTML:null,hadCg:!!cg};
   rzc.setPointerCapture&&rzc.setPointerCapture(e.pointerId);return}
  const rzr=e.target.closest('.trrz');
  if(rzr){
   e.preventDefault();e.stopPropagation();
   const t=G.tb,i=+rzr.dataset.rzr,rs=rowsOf(t),row=rs[i];if(!row)return;
   const h0=Math.round(row.getBoundingClientRect().height);
   RZ={kind:'r',i,x:e.clientX,y:e.clientY,h0,curH:h0,moved:false,h:rzr,t,row,origH:row.style.height};
   rzr.setPointerCapture&&rzr.setPointerCapture(e.pointerId);return}
  const g=e.target.closest('.gp');if(!g)return;e.preventDefault();e.stopPropagation();
  D={k:g.dataset.k,i:+g.dataset.i,x:e.clientX,y:e.clientY,moved:false,to:+g.dataset.i};
  const isHead=D.k==='r'&&!nhOf(G.tb)&&D.i===0;D.nodrag=isHead});
 document.addEventListener('pointermove',e=>{
  if(RZ&&G){
   if(RZ.kind==='c'){
    const dx=e.clientX-RZ.x;
    if(!RZ.moved&&Math.abs(dx)>3){RZ.moved=true;if(x17CEL)x17cellDone();mn.hidden=true;RZ.h.classList.add('on');document.body.classList.add('trzing','trzing-c');
     let cg=RZ.t.querySelector('colgroup');if(!cg){cg=document.createElement('colgroup');RZ.t.prepend(cg)}
     cg.innerHTML=RZ.cw0.map(w=>'<col style="width:'+w+'px">').join('');RZ.cols=[...cg.querySelectorAll('col')]}
    if(RZ.moved){e.preventDefault();const nw=tbClamp(RZ.cw0[RZ.j]+dx,44,900);RZ.cw[RZ.j]=nw;
     const sum=RZ.cw.reduce((a,b)=>a+b,0);if(RZ.cols&&RZ.cols[RZ.j])RZ.cols[RZ.j].style.width=nw+'px';
     RZ.t.style.tableLayout='fixed';RZ.t.style.width=sum+'px';RZ.t.style.minWidth=sum+'px';
     const r=colRect(RZ.t,RZ.j),tr=RZ.t.getBoundingClientRect();
     if(r){line.hidden=false;line.style.cssText='left:'+(r.right-1.5)+'px;top:'+(tr.top-2)+'px;width:3px;height:'+(tr.height+4)+'px';showTip(r.right+8,Math.max(8,tr.top-26),nw+' px')}
     placeBar()}
    return}
   if(RZ.kind==='r'){
    const dy=e.clientY-RZ.y;
    if(!RZ.moved&&Math.abs(dy)>3){RZ.moved=true;if(x17CEL)x17cellDone();mn.hidden=true;RZ.h.classList.add('on');document.body.classList.add('trzing','trzing-r')}
    if(RZ.moved){e.preventDefault();const nh=tbClamp(RZ.h0+dy,24,600);RZ.curH=nh;RZ.row.style.height=nh+'px';
     const rr=RZ.row.getBoundingClientRect(),tr=RZ.t.getBoundingClientRect();
     line.hidden=false;line.style.cssText='left:'+(tr.left-2)+'px;top:'+(rr.bottom-1.5)+'px;width:'+(tr.width+4)+'px;height:3px';
     showTip(Math.max(8,tr.left+8),rr.bottom+6,nh+' px')}
    return}}
  if(!D||!G)return;if(!D.moved&&Math.hypot(e.clientX-D.x,e.clientY-D.y)>7&&!D.nodrag){D.moved=true;if(x17CEL)x17cellDone();mn.hidden=true;G.sel={k:D.k,i:D.i};paintSel()}
  if(D.moved){e.preventDefault();D.to=target(D.k,e.clientX,e.clientY);if(D.to!==D.i)drawLine(D.k,D.i,D.to);else line.hidden=true}},{passive:false});
 const rzCancel=()=>{if(!RZ)return;const z=RZ;RZ=null;z.h.classList.remove('on');document.body.classList.remove('trzing','trzing-c','trzing-r');line.hidden=true;tip.hidden=true;
  if(z.kind==='c'){z.t.style.cssText=z.origSty;const cg=z.t.querySelector('colgroup');if(cg){if(z.hadCg)cg.innerHTML=z.origCg;else cg.remove()}}
  else if(z.kind==='r'){z.row.style.height=z.origH}
  build()};
 let rzSwallow=0;
 const end=e=>{
  if(RZ){const z=RZ;RZ=null;z.h.classList.remove('on');document.body.classList.remove('trzing','trzing-c','trzing-r');line.hidden=true;tip.hidden=true;
   if(!G)return;
   if(z.moved){
    rzSwallow=Date.now();
    if(z.kind==='c'){const cw=z.cw.slice();apply(m=>{m.cw=cw;m.wset=false;m.fw=false},false)}
    else{const ri=z.i,rh=z.curH;apply(m=>{m.rh=m.rh||{};m.rh[ri]=rh},false)}
   }else{
    const nowT=Date.now(),key=z.kind+':'+(z.kind==='c'?z.j:z.i);
    if(nowT-lastTap.t<380&&lastTap.k===key){lastTap={t:0,k:''};rzSwallow=Date.now();
     if(z.kind==='c'){apply(m=>tbAutoFit(m,z.j,z.t,z.cw0),false);toast('Coluna ajustada')}
     else{const ri=z.i;apply(m=>{if(m.rh)delete m.rh[ri]},false);toast('Altura da linha restaurada')}
    }else{lastTap={t:nowT,k:key};build()}
   }
   return}
  if(!D)return;const d=D;D=null;line.hidden=true;if(!G)return;
  if(d.moved){rzSwallow=Date.now();if(d.to!==d.i){const ok=move(d.i,d.to,d.k);if(ok)G.sel=null}else{clearSel()}}
  else{if(x17CEL)x17cellDone();if(G.sel&&G.sel.k===d.k&&G.sel.i===d.i&&!mn.hidden){clearSel()}else openMenu(d.k,d.i)}};
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',()=>{if(RZ)rzCancel();D=null;line.hidden=true});
 window.addEventListener('click',e=>{if(Date.now()-rzSwallow<220){e.stopImmediatePropagation();e.preventDefault()}},true);
 /* tocar fora fecha menu/seleção */
 document.addEventListener('pointerdown',e=>{const t=e.target;if(t.closest&&t.closest('#tgg,#tgm,#tgbar'))return;if(G&&G.sel)clearSel()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(RZ)rzCancel();else if(G&&G.sel)clearSel()}});
 /* colar planilha (Excel / Google Sheets / TSV) direto no editor vira tabela Markdown */
 document.addEventListener('paste',e=>{
  const t=e.target;if(!t||!t.closest||!t.closest('#cmw .cm-content')||t.closest('.cel,.cm-blk'))return;
  const dt=e.clipboardData;if(!dt||[...(dt.files||[])].length)return;
  const grid=tbParsePaste(dt);if(!grid||grid.length<2||grid[0].length<2)return;
  const v=window.cmView&&cmView();if(!v)return;
  e.preventDefault();e.stopImmediatePropagation();
  const m=tblNew(grid.length,grid[0].length);m.rows=grid;
  const mdTbl='\n'+tblMd(m)+'\n',r=v.state.selection.main;
  v.dispatch({changes:{from:r.from,to:r.to,insert:mdTbl},selection:{anchor:r.from+mdTbl.length},userEvent:'input.paste'});
  toast('Tabela colada ('+grid.length+'×'+grid[0].length+')')},true);
 Object.assign(EN,{"Cor da letra":"Text colour","Vermelho":"Red","Roxo":"Purple","Cor padrão":"Default colour","Cinza":"Gray","Amarelo":"Yellow","Verde":"Green","Azul":"Blue","Rosa":"Pink","Laranja":"Orange","Sem cor":"No colour","+ acima":"+ above","+ abaixo":"+ below","+ à esquerda":"+ left","+ à direita":"+ right","Excluir linha":"Delete row","Excluir coluna":"Delete column","Mover":"Move","Já está no limite":"Already at the edge","O cabeçalho não pode ser excluído":"The header can't be deleted","A tabela precisa de pelo menos uma linha":"The table needs at least one row","A tabela precisa de pelo menos uma coluna":"The table needs at least one column","⇄ Ajustar":"⇄ Auto-fit","⇄ Ajustar colunas":"⇄ Auto-fit columns","⇿ 100%":"⇿ 100%","📌 1.ª col":"📌 1st col","Fixar 1.ª coluna":"Freeze 1st column","1.ª coluna fixada":"1st column frozen","1.ª coluna liberada":"1st column unfrozen","↑ A–Z":"↑ A–Z","↓ Z–A":"↓ Z–A","Ordenado (A–Z)":"Sorted (A–Z)","Ordenado (Z–A)":"Sorted (Z–A)","Divida células mescladas na vertical antes de ordenar":"Split vertically merged cells before sorting","CSV exportado":"CSV exported","Colunas ajustadas ao conteúdo":"Columns fitted to content","Coluna ajustada":"Column fitted","Tabela ajustada a 100%":"Table fitted to 100%","Altura da linha restaurada":"Row height reset","Editar…":"Edit…"});
 window.__tg={get:()=>G,show:gShow,apply:(f,k)=>apply(f,k),find:findT,hide:hideAll};
})();


/* NEW34: formatação da barra (negrito, cor da letra, marca…) dentro de uma célula de tabela */
(function(){
 const M={b:['**','**'],i:['*','*'],s:['~~','~~'],mk:['==','=='],cd:['`','`'],lk:['[[',']]']};
 const spec=c=>{if(M[c])return M[c];if(c.startsWith('hl:')){const k=c.slice(3);return k==='yellow'?['==','==']:k==='none'?'x':['[',']{.hl-'+k+'}']}if(c.startsWith('tc:')){const k=c.slice(3);return k==='none'?'x':['[',']{.tc-'+k+'}']}return null};
 const _c=window.cmCmd;
 window.cmCmd=function(c){
  if(!(typeof x17CEL!=='undefined'&&x17CEL&&x17CEL.td&&x17CEL.td.isConnected))return _c.apply(this,arguments);
  const td=x17CEL.td,sp=spec(c);if(!sp){toast('Este formato não se aplica dentro de uma célula');return true}
  td.focus();const sl=getSelection();if(!sl.rangeCount||!td.contains(sl.anchorNode)){const r=document.createRange();r.selectNodeContents(td);r.collapse(false);sl.removeAllRanges();sl.addRange(r)}
  const tx=sl.toString();
  if(sp==='x'){const t=tx.replace(/\*\*|==|~~|`|(?<!\w)\*(?!\s)|\[([^\]]+)\]\{[^}]+\}/g,(m,a)=>a||'');if(tx)document.execCommand('insertText',false,t);return true}
  const[a,z]=sp;
  if(!tx){document.execCommand('insertText',false,a+z);for(let k=0;k<z.length;k++)sl.modify('move','backward','character');return true}
  if(tx.startsWith(a)&&tx.endsWith(z)&&tx.length>=a.length+z.length)document.execCommand('insertText',false,tx.slice(a.length,tx.length-z.length));
  else document.execCommand('insertText',false,a+tx+z);
  return true};
})();

/* NEW35: seleção de células (arrastar, Shift+clique ou alça), mesclar/dividir, cor e alinhamento */
(function(){
 const COL=['gray','yellow','green','blue','pink','orange'],NM={gray:'Cinza',yellow:'Amarelo',green:'Verde',blue:'Azul',pink:'Rosa',orange:'Laranja'};
 const mn=document.createElement('div');mn.id='trm';mn.hidden=true;document.body.appendChild(mn);
 const hd=document.createElement('div');hd.id='tsh';hd.hidden=true;document.body.appendChild(hd);
 let R=null,P=null,swallow=0;
 const nho=t=>t.classList.contains('tbl-nh')?1:0,cellsT=t=>[...t.querySelectorAll('td,th')].filter(c=>c.closest('table')===t&&c.dataset.c!==undefined);
 const cInfo=(t,c)=>{const r=+c.dataset.r-nho(t),k=+c.dataset.c;return{r,c:k,r1:r+(c.rowSpan||1)-1,c1:k+(c.colSpan||1)-1}};
 const rich=td=>td&&td.closest&&td.closest('#cmw .cm-blk-tb td,#cmw .cm-blk-tb th,#pv .tb td,#pv .tb th')&&document.body.dataset.m!=='read'&&td.closest('table')&&td.dataset.c!==undefined;
 const locOf=t=>{try{const l=x17tblLoc(t.querySelector('td,th'));return l?{l0:l.l0,id:l.n.id}:null}catch(e){return null}};
 const tbl=()=>R&&(R.tb&&R.tb.isConnected?R.tb:(R.tb=__tg.find(R.l0,R.id)));
 function close(rc){/* aumenta o retângulo até conter as mesclagens que ele corta */
  const t=tbl();if(!t)return rc;let{r0,c0,r1,c1}=rc,ch=true,g=0;while(ch&&g++<20){ch=false;cellsT(t).forEach(c=>{const q=cInfo(t,c);if(q.r<=r1&&q.r1>=r0&&q.c<=c1&&q.c1>=c0){if(q.r<r0){r0=q.r;ch=true}if(q.c<c0){c0=q.c;ch=true}if(q.r1>r1){r1=q.r1;ch=true}if(q.c1>c1){c1=q.c1;ch=true}}})}return{r0,c0,r1,c1}}
 const rect=()=>{const a=R.a,b=R.b;return close({r0:Math.min(a.r,b.r),c0:Math.min(a.c,b.c),r1:Math.max(a.r,b.r),c1:Math.max(a.c,b.c)})};
 function paint(){document.querySelectorAll('.rsel').forEach(x=>x.classList.remove('rsel'));if(!R)return;const t=tbl();if(!t){hide();return}const q=rect();
  cellsT(t).forEach(c=>{const i=cInfo(t,c);if(i.r<=q.r1&&i.r1>=q.r0&&i.c<=q.c1&&i.c1>=q.c0)c.classList.add('rsel')})}
 function hide(){R=null;P=null;mn.hidden=true;document.querySelectorAll('.rsel').forEach(x=>x.classList.remove('rsel'))}
 function place(){if(!R)return;const t=tbl();if(!t)return;const els=[...document.querySelectorAll('.rsel')];if(!els.length){mn.hidden=true;return}
  let L=1e9,T=1e9,B=-1e9,Rr=-1e9;els.forEach(e=>{const r=e.getBoundingClientRect();L=Math.min(L,r.left);T=Math.min(T,r.top);B=Math.max(B,r.bottom);Rr=Math.max(Rr,r.right)});
  const w=mn.offsetWidth||260,h=mn.offsetHeight||90;let x=Math.max(6,Math.min(L,innerWidth-w-6)),y=B+8;if(y+h>innerHeight-6)y=T-h-8;y=Math.max(6,Math.min(y,innerHeight-h-6));mn.style.left=x+'px';mn.style.top=y+'px'}
 function menu(){const t=tbl();if(!t){hide();return}const q=rect(),one=q.r0===q.r1&&q.c0===q.c1;let merged=false;cellsT(t).forEach(c=>{const i=cInfo(t,c);if(i.r<=q.r1&&i.r1>=q.r0&&i.c<=q.c1&&i.c1>=q.c0&&(c.rowSpan>1||c.colSpan>1))merged=true});
  const sw=COL.map(c=>'<button class="sw6" data-r="c:'+c+'" title="'+NM[c]+'" aria-label="'+NM[c]+'" style="background:var(--tc-'+c+')"></button>').join('')+'<button class="sw6" data-r="c:" title="Sem cor" aria-label="Sem cor">∅</button>';
  mn.innerHTML=sw+'<span class="sep"></span><button data-r="mg"'+(one&&!merged?' disabled':'')+'>Mesclar</button><button data-r="sp"'+(merged?'':' disabled')+'>Dividir</button><span class="sep"></span><button data-r="a:l" title="Alinhar à esquerda" aria-label="Alinhar à esquerda">⇤ Esq.</button><button data-r="a:c" title="Centralizar" aria-label="Centralizar">⇔ Centro</button><button data-r="a:r" title="Alinhar à direita" aria-label="Alinhar à direita">Dir. ⇥</button>';
  mn.hidden=false;place()}
 function sel(t,a,b,open){const loc=locOf(t);if(!loc)return;R={tb:t,l0:loc.l0,id:loc.id,a,b};__tg.show(t);paint();if(open!==false)menu();updH()}
 function cellAt(x,y,t){const e=document.elementFromPoint(x,y);const c=e&&e.closest&&e.closest('td,th');return c&&c.closest('table')===t&&c.dataset.c!==undefined?c:null}
 const pt=(t,c)=>{const i=cInfo(t,c);return{r:i.r,c:i.c}};
 /* alça no canto da célula em edição */
 function updH(){const c=x17CEL&&x17CEL.td&&x17CEL.td.isConnected&&rich(x17CEL.td)?x17CEL.td:null;if(!c){hd.hidden=true;return}const r=c.getBoundingClientRect();if(r.bottom<40||r.top>innerHeight){hd.hidden=true;return}const z=hd.offsetWidth||13;hd.hidden=false;hd.style.left=(r.right-z/2-2)+'px';hd.style.top=(r.bottom-z/2-2)+'px'}
 let raf=0;const upd=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{updH();if(R){paint();if(!mn.hidden)place()}})};
 document.addEventListener('scroll',upd,true);addEventListener('resize',upd);document.addEventListener('input',upd,true);
 const _ce=x17cellEdit;x17cellEdit=function(td){if(R)hide();const r=_ce.apply(this,arguments);upd();return r};
 const _cd=x17cellDone;x17cellDone=function(){const r=_cd.apply(this,arguments);setTimeout(updH,30);return r};
 /* arrastar a alça */
 hd.addEventListener('pointerdown',e=>{if(!x17CEL)return;e.preventDefault();e.stopPropagation();const t=x17CEL.td.closest('table'),a=pt(t,x17CEL.td),loc=locOf(t);if(!loc)return;hd.setPointerCapture&&hd.setPointerCapture(e.pointerId);
  P={t,a,loc,moved:false,x:e.clientX,y:e.clientY,hd:true};x17cellDone();document.body.classList.add('rdrag');setTimeout(()=>{const t2=__tg.find(loc.l0,loc.id)||t;P&&(P.t=t2);sel(t2,a,a,false);hd.hidden=true},60)});
 /* arrastar a partir de uma célula (mouse/caneta) */
 document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#trm,#tsh'))return;if(R&&!(e.target.closest&&e.target.closest('td.rsel,th.rsel')))hide();
  if(e.pointerType==='touch'||e.button!==0)return;const c=e.target.closest&&e.target.closest('td,th');if(!c||!rich(c))return;if(e.shiftKey)return;P={t:c.closest('table'),a:pt(c.closest('table'),c),x:e.clientX,y:e.clientY,moved:false,from:c}},true);
 document.addEventListener('pointermove',e=>{if(!P)return;const t=P.t.isConnected?P.t:(P.loc?__tg.find(P.loc.l0,P.loc.id):null);if(!t)return;P.t=t;
  if(!P.moved){if(Math.hypot(e.clientX-P.x,e.clientY-P.y)<6)return;if(!P.hd){const c=cellAt(e.clientX,e.clientY,t);if(!c||c===P.from)return;if(x17CEL)x17cellDone();getSelection().removeAllRanges();document.body.classList.add('rdrag');P.t=__tg.find(locOf(t).l0,locOf(t).id)||t;P.loc=locOf(P.t)}P.moved=true;mn.hidden=true}
  e.preventDefault();const c=cellAt(e.clientX,e.clientY,P.t);if(!c)return;const b=pt(P.t,c);if(!R||R.b.r!==b.r||R.b.c!==b.c){const loc=P.loc||locOf(P.t);R={tb:P.t,l0:loc.l0,id:loc.id,a:P.a,b};paint()}},{passive:false,capture:true});
 const up=()=>{if(!P)return;const p=P;P=null;document.body.classList.remove('rdrag');if(p.moved||p.hd){swallow=Date.now();if(!R&&p.hd)return;menu()}};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',()=>{P=null;document.body.classList.remove('rdrag')},true);
 /* Shift+clique estende; clique logo após arrastar/alça é ignorado */
 window.addEventListener('click',e=>{if(Date.now()-swallow<350&&e.target.closest&&e.target.closest('td,th')){e.stopImmediatePropagation();e.preventDefault();return}
  const c=e.target.closest&&e.target.closest('td,th');if(!e.shiftKey||!c||!rich(c))return;const t=c.closest('table');let a=R&&R.tb===t?R.a:(x17CEL&&x17CEL.td.closest('table')===t?pt(t,x17CEL.td):null);if(!a)return;e.stopImmediatePropagation();e.preventDefault();const b=pt(t,c);if(x17CEL)x17cellDone();getSelection().removeAllRanges();setTimeout(()=>{const t2=__tg.find(locOf(t).l0,locOf(t).id)||t;sel(t2,a,b)},40)},true);
 /* menu */
 mn.addEventListener('pointerdown',e=>e.stopPropagation(),true);
 mn.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b||!R)return;e.stopPropagation();const a=b.dataset.r,q=rect(),t=tbl();if(!t)return;__tg.show(t);
  const keep=()=>{const R0=R;setTimeout(()=>{if(R!==R0||!R)return;R.tb=null;paint();menu()},180)};
  if(a.startsWith('c:')){const v=a.slice(2);__tg.apply(m=>{m.cc=(m.cc||[]).filter(([r,c])=>!(r>=q.r0&&r<=q.r1&&c>=q.c0&&c<=q.c1));if(v)for(let r=q.r0;r<=q.r1;r++)for(let c=q.c0;c<=q.c1;c++)m.cc.push([r,c,v])},true);keep()}
  else if(a==='mg'){let msg=null;__tg.apply(m=>{const x=tbMerge(m,q.r0,q.c0,q.r1,q.c1);if(x==='hdr'){msg='Não dá para mesclar o cabeçalho com as linhas abaixo';return false}if(!x)return false},true);if(msg)toast(msg);else{R.a={r:q.r0,c:q.c0};R.b={r:q.r0,c:q.c0};keep()}}
  else if(a==='sp'){let ok=true;__tg.apply(m=>{ok=tbSplit(m,q.r0,q.c0,q.r1,q.c1);if(!ok)return false},true);if(ok){R.a={r:q.r0,c:q.c0};R.b={r:q.r1,c:q.c1};keep()}}
  else if(a.startsWith('a:')){const v=a.slice(2);__tg.apply(m=>{let all=true;for(let j=q.c0;j<=q.c1;j++)if(m.al[j]!==v)all=false;for(let j=q.c0;j<=q.c1;j++)m.al[j]=all?'':v},true);keep()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&R){hide()}},true);
 Object.assign(EN,{"Mesclar":"Merge","Dividir":"Split","Esq.":"Left","Centro":"Center","Dir.":"Right","Alinhar à esquerda":"Align left","Centralizar":"Center","Alinhar à direita":"Align right","Não dá para mesclar o cabeçalho com as linhas abaixo":"The header can't be merged with the rows below"});
 window.__tr={get:()=>R,rect};
})();

