/* Lente de navegação aprovada (27/12/2026): técnica do Céu v0.1.58
   replicada do protótipo. Uma cópia só dos destinos dentro da bolha,
   itens reais recortados por máscara sob a elipse, refração SVG sobre
   a cópia, escrita distorcida e cor ativa mudada mesmo assentada.
   A navegação continua a ser a de 14-mobile-redesign.js: toque,
   arrastar, teclado e aria-current vivem nos botões reais. A lente
   só observa o destino ativo e o gesto, sem duplicar a lógica.
   Sem filtro suportado, a deformação das letras mantém o efeito. */
(function(){
 const tb=document.querySelector('#tbr');
 if(!tb)return;
 const B=document.body,R=document.documentElement;
 const btns=()=>[...tb.querySelectorAll(':scope > .navbtn')];
 if(btns().length!==5)return;
 const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
 const lerp=(a,b,t)=>a+(b-a)*t;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

 /* ---------- mapa de refração (canvas, como no Céu) ---------- */
 function makeDisp(id,vert){
  try{
   const W=vert?384:320,H=vert?128:208,cv=document.createElement('canvas');
   cv.width=W;cv.height=H;
   const g=cv.getContext('2d');if(!g)return null;
   const img=g.createImageData(W,H),d=img.data;
   for(let py=0;py<H;py++)for(let px=0;px<W;px++){
    const u=(px/W-.5)*2,v=(py/H-.5)*2,r=Math.sqrt(u*u+v*v);
    let m=Math.exp(-Math.pow(r-.88,2)/(2*.11*.11));
    if(r>1)m*=Math.max(0,1-(r-1)*6);
    const dx=r>.001?(u/r)*m:0,dy=r>.001?(v/r)*m*(vert?.30:.28):0;
    const k=(py*W+px)*4;
    d[k]=128+dx*120;d[k+1]=128+dy*120;d[k+2]=128;d[k+3]=255;
   }
   g.putImageData(img,0,0);
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('width','0');svg.setAttribute('height','0');
   svg.setAttribute('aria-hidden','true');
   svg.style.cssText='position:absolute;width:0;height:0';
   svg.innerHTML='<defs><filter id="'+id+'" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">'
    +'<feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>'
    +'<feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
   document.body.appendChild(svg);
   const url=cv.toDataURL(),fe=svg.querySelector('feImage');
   fe.setAttribute('href',url);
   fe.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',url);
   return svg.querySelector('feDisplacementMap');
  }catch(e){return null}
 }
 let filterOK=false;
 try{filterOK=CSS.supports('filter','url(#navlens-disp-h)')}catch(e){filterOK=false}
 const dispH=filterOK?makeDisp('navlens-disp-h',false):null;
 const dispV=filterOK?makeDisp('navlens-disp-v',true):null;

 /* ---------- bolha e cópia única ---------- */
 const bub=document.createElement('div');
 bub.className='navlens-bubble';bub.setAttribute('aria-hidden','true');
 bub.innerHTML='<div class="navlens-wrap"><div class="navlens-clone"></div></div>'
  +'<div class="navlens-sheen"></div>';
 const wrap=bub.querySelector('.navlens-wrap');
 const clone=bub.querySelector('.navlens-clone');
 const createBtn=tb.querySelector('#mcreate-btn');
 if(createBtn)tb.insertBefore(bub,createBtn);else tb.appendChild(bub);

 let cloneItems=[],letterPos=[];
 function buildClone(){
  clone.innerHTML=btns().map(b=>{
   const svg=b.querySelector('svg');
   const lab=(b.querySelector('.mnavlab')||{}).textContent||b.dataset.nav||'';
   const letters=[...lab].map(c=>'<span class="navlens-ch">'+esc(c)+'</span>').join('');
   return '<div class="navlens-item" data-nav="'+esc(b.dataset.nav||'')+'">'
    +(svg?svg.outerHTML:'')+'<span class="navlens-lab">'+letters+'</span></div>';
  }).join('');
  cloneItems=[...clone.querySelectorAll('.navlens-item')];
  letterPos=[];
 }
 buildClone();

 const S={
  x:null,vx:0,vel:0,tx:null,active:null,items:[],vert:null,
  drag:false,press:false,focusPress:false,inflate:0,lastVert:null,
  running:false,last:0,ready:false,
  destX:0,destY:0,destW:0,destH:0,barW:0,barH:0
 };
 const activeId=()=>{
  const b=tb.querySelector(':scope > .navbtn.on')||btns()[0];
  return b?b.dataset.nav:null;
 };
 function measure(){
  const vert=B.classList.contains('dlay');
  const bs=btns();
  S.vert=vert;S.barW=tb.clientWidth;S.barH=tb.clientHeight;
  S.items=bs.map(b=>({
   id:b.dataset.nav,el:b,
   left:b.offsetLeft,top:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight,
   cx:b.offsetLeft+b.offsetWidth/2,cy:b.offsetTop+b.offsetHeight/2
  }));
  const first=S.items[0],last=S.items[S.items.length-1];
  if(first&&last){
   S.destX=first.left;S.destY=first.top;
   S.destW=last.left+last.w-first.left;
   S.destH=last.top+last.h-first.top;
  }
  return S.items;
 }
 function measureLetters(){
  letterPos=[];
  clone.style.width=S.destW+'px';clone.style.height=S.destH+'px';
  clone.style.transform='none';
  const lr=clone.getBoundingClientRect();
  cloneItems.forEach(el=>{
   const a=[];
   el.querySelectorAll('.navlens-ch').forEach(sp=>{
    sp.style.transform='none';
    const r=sp.getBoundingClientRect();
    a.push({el:sp,x:r.left+r.width/2-lr.left,y:r.top+r.height/2-lr.top});
   });
   letterPos.push(a);
  });
 }
 function rgbVar(name,fallback){
  try{
   const v=getComputedStyle(tb).getPropertyValue(name).trim()
    .split(',').map(Number);
   if(v.length===3&&v.every(Number.isFinite))return v;
  }catch(e){}
  return fallback;
 }

 function paint(){
  if(S.x===null||!S.items.length)return;
  const vert=S.vert,f=reduced()?0:S.inflate;
  const size=vert?S.items[0].h:S.items[0].w;
  const cross=vert?S.items[0].w:S.barH;
  const stretch=1+Math.min(Math.abs(S.vel)*.00022,.12)*f;
  const squash=1/Math.sqrt(stretch);
  const along=size*lerp(vert?.96:1.10,vert?1.08:1.24,f)*stretch;
  const across=vert
   ?(cross-16)*lerp(1,1.03,f)*squash
   :(cross-10)*lerp(1,1.12,f)*squash;
  const w=vert?across:along,h=vert?along:across;
  const lift=(vert?0:4)*f;
  let left,top;
  if(vert){
   left=S.destX+8-(across-(cross-16))/2;
   const lo=S.items[0].top-8,hi=S.items[S.items.length-1].top
    +S.items[S.items.length-1].h-h+8;
   top=clamp(S.x-h/2,lo,Math.max(lo,hi));
  }else{
   top=S.barH/2-lift-h/2;
   const createLeft=createBtn&&createBtn.offsetParent!==null
    &&getComputedStyle(createBtn).display!=='none'
    ?createBtn.offsetLeft:S.barW-3;
   left=clamp(S.x-w/2,3,Math.max(3,createLeft-2-w));
  }
  const bc=left+w/2,cc=top+h/2;
  bub.style.width=w+'px';bub.style.height=h+'px';
  bub.style.transform='translate('+left+'px,'+top+'px)';
  const mag=vert?lerp(1.02,1.12,f):lerp(1.02,1.08,f);
  clone.style.width=S.destW+'px';clone.style.height=S.destH+'px';
  if(vert){
   clone.style.transform='translate('+(w/2-S.destW/2*mag)+'px,'
    +((cc-top)-(S.x-S.destY)*mag)+'px) scale('+mag+')';
  }else{
   clone.style.transform='translate('+((bc-left)-(S.x-S.destX)*mag)+'px,'
    +(h/2-S.destH/2*mag-3)+'px) scale('+mag+')';
  }
  const disp=vert?dispV:dispH;
  wrap.style.filter=disp&&!reduced()
   ?'url(#navlens-disp-'+(vert?'v':'h')+')':'none';
  if(disp)disp.setAttribute('scale',
   (reduced()?0:(vert?5+8*f:4+8*f)).toFixed(1));

  /* itens reais recortados sob a elipse: nenhuma palavra duplicada */
  const mask='radial-gradient(ellipse '+(w/2+1)+'px '+(h/2+1)+'px at '
   +'var(--navlens-mx) var(--navlens-my),transparent 80%,#000 99%)';
  S.items.forEach(it=>{
   it.el.style.setProperty('--navlens-mx',(bc-it.left)+'px');
   it.el.style.setProperty('--navlens-my',(cc-it.top)+'px');
   it.el.style.webkitMaskImage=mask;
   it.el.style.maskImage=mask;
  });

  const idle=rgbVar('--lens-idle',[201,195,184]);
  const active=rgbVar('--lens-active',[255,209,102]);
  const half=Math.max(along/2,1);
  cloneItems.forEach((el,i)=>{
   const it=S.items[i];if(!it)return;
   let t=clamp(1.08-Math.abs((vert?it.cy:it.cx)-S.x)/size,0,1);
   t=t*t*(3-2*t);
   el.style.color='rgb('+Math.round(lerp(idle[0],active[0],t))+','
    +Math.round(lerp(idle[1],active[1],t))+','
    +Math.round(lerp(idle[2],active[2],t))+')';
   el.style.opacity=(.12+.88*t).toFixed(3);
   el.style.fontWeight=String(Math.round(lerp(600,700,t)));
   if(reduced()){el.style.transform='none'}
   else{
    const dv=.28+.42*f,base=lerp(vert?.98:.99,vert?1.03:1.03,t);
    el.style.transform='scale('+(base*(1+.04*t*dv)).toFixed(3)+','
     +(base*(1-.03*t*dv)).toFixed(3)+') skewX('+(-3*t*dv).toFixed(2)+'deg)';
   }
   (letterPos[i]||[]).forEach(L=>{
    if(reduced()){L.el.style.transform='none';return}
    const dd=(vert?L.y+S.destY:L.x+S.destX)-S.x,u=Math.abs(dd)/half;
    const e=Math.exp(-Math.pow(u-.84,2)/(2*.15*.15))*(.25+.40*f);
    if(e<.01){L.el.style.transform='none';return}
    const s=dd<0?-1:1;
    L.el.style.transform=vert
     ?'translateY('+(s*4*e).toFixed(2)+'px) scaleY('+(1+.65*e).toFixed(3)
      +') scaleX('+(1-.14*e).toFixed(3)+') rotate('+(s*6*e).toFixed(2)+'deg)'
      :'translateX('+(s*4*e).toFixed(2)+'px) scaleX('+(1+.55*e).toFixed(3)
      +') scaleY('+(1-.16*e).toFixed(3)+') rotate('+(s*7*e).toFixed(2)+'deg)';
   });
  });

  const vn=clamp(S.vel/900,-1,1);
  bub.style.setProperty('--lens-sheenx',(50+vn*26)+'%');
  bub.style.setProperty('--lens-sheena',
   (.13+f*.27+Math.abs(vn)*.10).toFixed(3));
  bub.style.borderColor='rgba(255,255,255,'+(.30+f*.55).toFixed(3)+')';
  bub.style.setProperty('--lens-rimt',(.42+f*.55).toFixed(3));
  bub.style.setProperty('--lens-rimc',(.12+f*.34).toFixed(3));
  bub.style.setProperty('--lens-drop',(f*.08).toFixed(3));
 }

 function kick(){
  if(reduced()){
   if(S.tx!==null)S.x=S.tx;
   S.vx=0;S.vel=0;S.inflate=0;paint();return;
  }
  if(S.running)return;
  S.running=true;S.last=performance.now();
  const step=now=>{
   const dt=Math.min(.032,(now-S.last)/1000||.016);S.last=now;
   if(!S.drag&&S.tx!==null){
    S.vx+=((S.tx-S.x)*190-S.vx*19)*dt;S.x+=S.vx*dt;
    if(Math.abs(S.tx-S.x)<.05&&Math.abs(S.vx)<2){S.x=S.tx;S.vx=0}
   }
   S.vel=S.drag?S.vel*.7+S.vx*.3:S.vx;
   const fT=(S.drag||S.press||S.focusPress
    ||Math.abs(S.tx-S.x)>2.5||Math.abs(S.vx)>35)?1:0;
   S.inflate+=(fT-S.inflate)*Math.min(1,dt*(fT>S.inflate?11:7));
   if(Math.abs(fT-S.inflate)<.002)S.inflate=fT;
   paint();
   const settled=!S.drag&&!S.press&&!S.focusPress
    &&Math.abs(S.tx-S.x)<.4&&Math.abs(S.vx)<6&&S.inflate<.004;
   if(settled){
    S.x=S.tx;S.vx=0;S.vel=0;S.inflate=0;S.running=false;paint();return;
   }
   requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
 }
 function target(id,snap){
  measure();
  const it=S.items.find(i=>i.id===id)||S.items[0];
  if(!it)return;
  S.active=it.id;
  S.tx=S.vert?it.cy:it.cx;
  if(S.x===null||snap){S.x=S.tx;S.vx=0;S.vel=0;measureLetters();paint()}
  else kick();
 }
 function refresh(snap){
  measure();
  if(S.lastVert!==null&&S.lastVert!==S.vert)snap=true;
  S.lastVert=S.vert;
  measureLetters();
  target(activeId(),snap);
  paint();
 }

 /* destino ativo muda por toque, arrastar, teclado ou código:
    a lente segue a classe .on dos botões reais */
 new MutationObserver(()=>{
  const id=activeId();
  if(id&&id!==S.active&&!S.drag)target(id);
  else if(id)S.active=id;
 }).observe(tb,{attributes:true,subtree:true,attributeFilter:['class']});

 /* ---------- gesto: apertar sobe e infla, arrastar segue,
    soltar cai no destino mais perto (ativação é a existente) ---------- */
 let pid=null,start=0,moved=false,pressed=null,startedOnButton=false;
 const pointAlong=e=>{
  const r=tb.getBoundingClientRect();
  return S.vert?e.clientY-r.top+tb.scrollTop:e.clientX-r.left;
 };
 const itemAt=p=>S.items.find(i=>
  Math.abs((S.vert?i.cy:i.cx)-p)<=(S.vert?i.h:i.w)/2+2);
 const nearest=p=>S.items.reduce((a,b)=>
  Math.abs((S.vert?b.cy:b.cx)-p)<Math.abs((S.vert?a.cy:a.cx)-p)?b:a);
 tb.addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  if(e.target.closest&&e.target.closest('#mcreate-btn,#navtools,.navbrand'))return;
  measure();
  const p=pointAlong(e),it=itemAt(p);
  const inDest=S.vert
   ?p>=S.items[0].top-4&&p<=S.items[S.items.length-1].top+S.items[S.items.length-1].h+4
   :p>=S.items[0].left-20&&p<=(createBtn&&getComputedStyle(createBtn).display!=='none'
      ?createBtn.offsetLeft:S.barW);
  if(!it&&!inDest)return;
  pid=e.pointerId;start=S.vert?e.clientY:e.clientX;moved=false;
  pressed=it||nearest(p);
  startedOnButton=!!(e.target.closest&&e.target.closest('.navbtn'));
  S.press=true;
  if(pressed)S.tx=S.vert?pressed.cy:pressed.cx;
  kick();
 });
 tb.addEventListener('pointermove',e=>{
  if(pid!==e.pointerId||!S.press)return;
  const cur=S.vert?e.clientY:e.clientX;
  if(!moved&&Math.abs(cur-start)<9)return;
  if(!moved){
   moved=true;S.drag=true;
   try{tb.setPointerCapture(e.pointerId)}catch(_){}
  }
  measure();
  const lo=S.vert?S.items[0].cy:S.items[0].cx;
  const hi=S.vert?S.items[S.items.length-1].cy:S.items[S.items.length-1].cx;
  const nx=clamp(pointAlong(e),lo,hi);
  S.vx=(nx-S.x)*18;S.x=nx;kick();
 });
 const endGesture=e=>{
  if(pid!==e.pointerId)return;
  const wasMoved=moved,wasButton=startedOnButton;
  pid=null;moved=false;startedOnButton=false;
  S.press=false;S.drag=false;
  measure();
  const near=wasMoved?nearest(S.x):pressed;
  pressed=null;
  if(near){
   S.tx=S.vert?near.cy:near.cx;
   /* toque na área da barra fora de um botão também troca;
      em botão, quem ativa é o handler existente, sem duplicar */
   if(!wasButton&&window.__activateNav)window.__activateNav(near.id);
  }
  kick();
 };
 tb.addEventListener('pointerup',endGesture);
 tb.addEventListener('pointercancel',e=>{
  if(pid!==e.pointerId)return;
  pid=null;moved=false;pressed=null;startedOnButton=false;
  S.press=false;S.drag=false;target(activeId());
 });

 /* ---------- teclado e foco ---------- */
 tb.addEventListener('keydown',e=>{
  const b=e.target.closest&&e.target.closest('.navbtn');
  if(!b)return;
  const bs=btns(),i=bs.indexOf(b);
  let j=null;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%bs.length;
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i-1+bs.length)%bs.length;
  else if(e.key==='Home')j=0;
  else if(e.key==='End')j=bs.length-1;
  if(j===null)return;
  e.preventDefault();bs[j].focus();
 });
 tb.addEventListener('focusin',e=>{
  const b=e.target.closest&&e.target.closest('.navbtn');
  if(!b)return;
  let vis=false;
  try{vis=b.matches(':focus-visible')}catch(_){}
  if(!vis)return;
  tb.classList.add('navlens-focus');
  S.focusPress=true;
  measure();
  const it=S.items.find(i=>i.id===b.dataset.nav);
  if(it)S.tx=S.vert?it.cy:it.cx;
  kick();
 });
 tb.addEventListener('focusout',e=>{
  if(e.relatedTarget&&tb.contains(e.relatedTarget)
   &&e.relatedTarget.closest&&e.relatedTarget.closest('.navbtn'))return;
  tb.classList.remove('navlens-focus');
  if(S.focusPress){S.focusPress=false;target(activeId())}
 });

 /* ---------- geometria viva: idioma, tema, fonte, criar some,
    rotação e largura desktop/mobile ---------- */
 let refreshT=null;
 const queueRefresh=(snap,rebuild)=>{
  clearTimeout(refreshT);
  refreshT=setTimeout(()=>{
   if(rebuild)buildClone();
   refresh(snap);
  },30);
 };
 btns().forEach(b=>{
  const lab=b.querySelector('.mnavlab');
  if(lab)new MutationObserver(()=>queueRefresh(false,true))
   .observe(lab,{childList:true,characterData:true,subtree:true});
 });
 new MutationObserver(()=>queueRefresh(false,false))
  .observe(R,{attributes:true,attributeFilter:[
   'data-mtheme','data-mmode','data-mglass','data-mfont','data-mfontall']});
 new MutationObserver(()=>queueRefresh(false,false))
  .observe(B,{attributes:true,attributeFilter:['class']});
 if(window.ResizeObserver){
  const ro=new ResizeObserver(()=>queueRefresh(false,false));
  ro.observe(tb);btns().forEach(b=>ro.observe(b));
  if(createBtn)ro.observe(createBtn);
 }
 addEventListener('resize',()=>queueRefresh(false,false));
 addEventListener('orientationchange',()=>setTimeout(()=>queueRefresh(true,false),120));
 try{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const onMq=()=>refresh(true);
  mq.addEventListener?mq.addEventListener('change',onMq):mq.addListener(onMq);
 }catch(e){}

 /* arranca só com geometria medida; se algo falhar, o indicador
    antigo continua visível como queda segura */
 requestAnimationFrame(()=>{
  try{
   measure();measureLetters();
   target(activeId(),true);S.lastVert=S.vert;
   if(S.x===null||!S.items.length)throw new Error('sem geometria');
   S.ready=true;B.classList.add('navlens-on');
   paint();
   setTimeout(()=>refresh(false),120);
   setTimeout(()=>refresh(false),600);
  }catch(e){
   bub.remove();
   btns().forEach(b=>{b.style.webkitMaskImage='';b.style.maskImage=''});
  }
 });
 window.__navLens={refresh:()=>refresh(false),state:S};
})();
