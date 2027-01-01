/* Barra Apple aprovada em 30/12/2026: cápsula cinza translúcida,
   criar circular separado e selecionada assentada como pílula escura
   em baixo-relevo preenchendo o segmento. Normal e Frost só deslizam
   o indicador do segmento; a lente vive só no Liquid Glass.
   Encostando e arrastando,
   sem clique prévio, nasce a bolha transparente centrada na barra,
   seguindo o dedo entre opções, ampliando e distorcendo as letras.
   Soltando, cai e assenta. Técnica do protótipo: uma cópia só dos
   destinos dentro da bolha, itens reais mascarados sob a elipse,
   refração por mapa SDF de cápsula e aberração ouro/azul só no aro.
   A ativação continua nos botões reais de 14-mobile-redesign.js:
   toque, teclado, aria-current e Criar fora da lente. Sem filtro
   suportado, a deformação das letras mantém o efeito. */
(function(){
 const tb=document.querySelector('#tbr');
 if(!tb)return;
 const B=document.body,R=document.documentElement;
 const btns=()=>[...tb.querySelectorAll(':scope > .navbtn')];
 if(btns().length!==4)return;
 const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
 const liquid=()=>R.dataset.mglass==='liquid'&&innerWidth>760;
 const lerp=(a,b,t)=>a+(b-a)*t;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

 /* Parâmetros internos nomeados da lente, medidos no vídeo do iOS e
    no protótipo aprovado. Não são ajustes para o usuário. */
 const LENS={
  settledAlong:.98,settledAlongVert:.98,
  settledAcross:.92,settledAcrossVert:.98,
  dragAlong:1.55,dragAlongVert:1.58,
  dragAcross:1.23,dragAcrossVert:1.04,
  lensScale:1.26,lensScaleVert:1.22,
  refractionStrength:37,refractionStrengthVert:30,
  rimWidth:14,chromaticAberration:.10,
  springStiffness:190,springDamping:19,
  glassTintAlpha:.14,glassTintAlphaDeep:.07
 };

 /* ---------- mapa SDF de cápsula e aberração por canais ---------- */
 function sdRoundedBox(px,py,bx,by,r){
  const qx=Math.abs(px)-(bx-r),qy=Math.abs(py)-(by-r);
  const ax=Math.max(qx,0),ay=Math.max(qy,0);
  return Math.hypot(ax,ay)+Math.min(Math.max(qx,qy),0)-r;
 }
 function makeDisp(id,vert){
  try{
   const W=vert?320:160,H=vert?112:160;
   const bw=vert?252:92,bh=vert?82:86,r=Math.min(bw,bh)/2;
   const cv=document.createElement('canvas');
   cv.width=W;cv.height=H;
   const g=cv.getContext('2d');if(!g)return null;
   const img=g.createImageData(W,H),d=img.data;
   const sd=(px,py)=>sdRoundedBox(px,py,bw/2,bh/2,r);
   for(let py=0;py<H;py++)for(let px=0;px<W;px++){
    const x=(px/W-.5)*bw,y=(py/H-.5)*bh,dist=sd(x,y);
    let m=Math.exp(-Math.pow(dist+LENS.rimWidth*.45,2)
     /(2*Math.pow(LENS.rimWidth*.62,2)));
    if(dist>0)m*=Math.max(0,1-dist/3);
    const e=1.5;
    let gx=sd(x+e,y)-sd(x-e,y),gy=sd(x,y+e)-sd(x,y-e);
    const gl=Math.hypot(gx,gy)||1;gx/=gl;gy/=gl;
    const k=(py*W+px)*4;
    d[k]=128+gx*m*120;d[k+1]=128+gy*m*120;d[k+2]=128;d[k+3]=255;
   }
   g.putImageData(img,0,0);
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('width','0');svg.setAttribute('height','0');
   svg.setAttribute('aria-hidden','true');
   svg.style.cssText='position:absolute;width:0;height:0';
   /* O canal deslocado a mais é tingido de ouro, vermelho com 62%
      de verde, para a franja nunca sair vermelha literal. */
   svg.innerHTML='<defs><filter id="'+id+'" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">'
    +'<feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>'
    +'<feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="dispG"/>'
    +'<feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="dispR"/>'
    +'<feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="dispB"/>'
    +'<feColorMatrix in="dispR" type="matrix" values="1 0 0 0 0  0.62 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chR"/>'
    +'<feColorMatrix in="dispG" type="matrix" values="0 0 0 0 0  0 0.82 0 0 0  0 0 0 0 0  0 0 0 0 0" result="chG"/>'
    +'<feColorMatrix in="dispB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0 0" result="chB"/>'
    +'<feComposite in="chR" in2="chG" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="chRG"/>'
    +'<feComposite in="chRG" in2="chB" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>'
    +'</filter></defs>';
   document.body.appendChild(svg);
   const url=cv.toDataURL(),fe=svg.querySelector('feImage');
   fe.setAttribute('href',url);
   fe.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',url);
   const maps=[...svg.querySelectorAll('feDisplacementMap')];
   return{svg,setScale(v){
    const a=LENS.chromaticAberration;
    maps[0].setAttribute('scale',v.toFixed(1));
    maps[1].setAttribute('scale',(v*(1+a)).toFixed(1));
    maps[2].setAttribute('scale',(v*(1-a)).toFixed(1));
   }};
  }catch(e){return null}
 }
 /* filtros SDF só nascem no primeiro Liquid: em Normal/Frost não há
    canvas, SVG nem clone a custar arranque ou transição */
 let filterOK=false,dispH=null,dispV=null,filtersTried=false;
 function ensureFilters(){
  if(filtersTried){
   if(dispH&&!dispH.svg.isConnected){
    document.body.appendChild(dispH.svg);
    if(dispV)document.body.appendChild(dispV.svg)}
   return}
  filtersTried=true;
  try{filterOK=CSS.supports('filter','url(#navlens-disp-h)')}catch(e){filterOK=false}
  if(filterOK){dispH=makeDisp('navlens-disp-h',false);
   dispV=makeDisp('navlens-disp-v',true)}

 }

 /* ---------- bolha e cópia única ---------- */
 const bub=document.createElement('div');
 bub.className='navlens-bubble';bub.setAttribute('aria-hidden','true');
 bub.innerHTML='<div class="navlens-wrap"><div class="navlens-clone"></div></div>'
  +'<div class="navlens-sheen"></div>';
 const wrap=bub.querySelector('.navlens-wrap');
 const clone=bub.querySelector('.navlens-clone');
 const createBtn=tb.querySelector('#mcreate-btn');
 function attachBubble(){
  ensureFilters();
  const labs=btns().map(b=>(b.querySelector('.mnavlab')||{}).textContent||'');
  if(!cloneItems.length||cloneItems.some((el,i)=>
   el.querySelector('.navlens-lab').textContent!==labs[i]))buildClone();
  if(!bub.isConnected){
   if(createBtn)tb.insertBefore(bub,createBtn);else tb.appendChild(bub)}
 }

 let cloneItems=[],letterPos=[];
 function buildClone(){
  clone.innerHTML=btns().map(b=>{
   const svg=b.querySelector('svg');
   const lab=(b.querySelector('.mnavlab')||{}).textContent||b.dataset.nav||'';
   const letters=[...lab].map(c=>'<span class="navlens-ch">'
    +esc(c===' '?'\u00a0':c)+'</span>').join('');
   return '<div class="navlens-item" data-nav="'+esc(b.dataset.nav||'')+'">'
    +(svg?svg.outerHTML:'')+'<span class="navlens-lab">'+letters+'</span></div>';
  }).join('');
  cloneItems=[...clone.querySelectorAll('.navlens-item')];
  letterPos=[];
 }
 const S={
  x:null,vx:0,vel:0,tx:null,active:null,items:[],vert:null,
  drag:false,press:false,focusPress:false,inflate:0,lastVert:null,
  running:false,last:0,ready:false,
  destX:0,destY:0,destW:0,destH:0,barW:0,barH:0
 };
 const activeId=()=>{
  const b=tb.querySelector(':scope > .navbtn.on');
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
  if(!liquid())return;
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
 function clearMasks(){
  btns().forEach(b=>{
   b.style.webkitMaskImage='';b.style.maskImage='';
   b.style.removeProperty('--navlens-mx');
   b.style.removeProperty('--navlens-my');
  });
 }
 let lensWasOn=false;
 function syncMode(){
  const on=liquid()&&S.ready;
  if(on===lensWasOn&&(!on||bub.isConnected))return on;
  lensWasOn=on;
  B.classList.toggle('navlens-on',on);
  if(on)attachBubble();
  else{
   clearMasks();
   wrap.style.filter='none';
   if(dispH)dispH.setScale(0);
   if(dispV)dispV.setScale(0);
   S.inflate=0;S.vel=0;S.vx=0;S.focusPress=false;S.drag=false;S.press=false;
   tb.classList.remove('navlens-focus');
   bub.remove();
   if(dispH)dispH.svg.remove();
   if(dispV)dispV.svg.remove();
   if(window.__moveNavInd)requestAnimationFrame(window.__moveNavInd);
  }
  return on;
 }

 function paint(){
  if(!liquid()||S.x===null||!S.items.length)return;
  const vert=S.vert,f=reduced()?0:S.inflate;
  const size=vert?S.items[0].h:S.items[0].w;
  const cross=vert?S.items[0].w:S.barH;
  const stretch=1+Math.min(Math.abs(S.vel)*.00040,.30)*f;
  const squash=1/Math.sqrt(stretch);
  const along=size*lerp(
   vert?LENS.settledAlongVert:LENS.settledAlong,
   vert?LENS.dragAlongVert:LENS.dragAlong,f)*stretch;
  const across=cross*lerp(
   vert?LENS.settledAcrossVert:LENS.settledAcross,
   vert?LENS.dragAcrossVert:LENS.dragAcross,f)*squash;
  const w=vert?across:along,h=vert?along:across;
  let left,top;
  if(vert){
   left=S.destX+(S.items[0].w-w)/2;
   const lo=S.items[0].top-8;
   const hi=S.items[S.items.length-1].top
    +S.items[S.items.length-1].h-h+8;
   top=clamp(S.x-h/2,lo,Math.max(lo,hi));
  }else{
   /* centrada na barra, sem subir, como no vídeo */
   top=S.barH/2-h/2;
   const createVisible=createBtn
    &&getComputedStyle(createBtn).display!=='none';
   const right=createVisible?createBtn.offsetLeft-10:S.barW-2;
   left=clamp(S.x-w/2,2,Math.max(2,right-w));
  }
  const bc=left+w/2,cc=top+h/2;
  bub.style.width=w+'px';bub.style.height=h+'px';
  bub.style.transform='translate('+left+'px,'+top+'px)';

  const mag=lerp(1.0,vert?LENS.lensScaleVert:LENS.lensScale,f);
  clone.style.width=S.destW+'px';clone.style.height=S.destH+'px';
  if(vert){
   clone.style.transform='translate('+(w/2-S.destW/2*mag)+'px,'
    +((cc-top)-(S.x-S.destY)*mag)+'px) scale('+mag+')';
  }else{
   clone.style.transform='translate('+((bc-left)-(S.x-S.destX)*mag)+'px,'
    +(h/2-S.destH/2*mag)+'px) scale('+mag+')';
  }
  const disp=vert?dispV:dispH,other=vert?dispH:dispV;
  if(other)other.setScale(0);
  wrap.style.filter=disp&&!reduced()
   ?'url(#navlens-disp-'+(vert?'v':'h')+')':'none';
  if(disp)disp.setScale(reduced()?0:
   (vert?LENS.refractionStrengthVert:LENS.refractionStrength)*f);

  /* itens reais recortados sob a elipse: nenhuma palavra duplicada */
  const mask='radial-gradient(ellipse '+(w/2+1)+'px '+(h/2+1)+'px at '
   +'var(--navlens-mx) var(--navlens-my),transparent 80%,#000 99%)';
  S.items.forEach(it=>{
   it.el.style.setProperty('--navlens-mx',(bc-it.left)+'px');
   it.el.style.setProperty('--navlens-my',(cc-it.top)+'px');
   it.el.style.webkitMaskImage=mask;
   it.el.style.maskImage=mask;
  });

  /* morph contínuo de cor, peso, escala e opacidade por distância ao
     centro da lente; segurando entre duas, as duas ficam na cor quente */
  const idle=rgbVar('--lens-idle',[255,255,255]);
  const active=rgbVar('--lens-active',[232,179,75]);
  const half=Math.max(along/2,1);
  cloneItems.forEach((el,i)=>{
   const it=S.items[i];if(!it)return;
   let t=clamp(1.38-Math.abs((vert?it.cy:it.cx)-S.x)/size,0,1);
   t=t*t*(3-2*t);
   el.style.color='rgb('+Math.round(lerp(idle[0],active[0],t))+','
    +Math.round(lerp(idle[1],active[1],t))+','
    +Math.round(lerp(idle[2],active[2],t))+')';
   el.style.opacity=(.78+.22*t).toFixed(3);
   el.style.fontWeight=String(Math.round(lerp(600,750,t)));
   if(reduced()){el.style.transform='none'}
   else{
    const grow=lerp(.97,1.05,t);
    el.style.transform='scale('+(grow*(1+.06*t*f)).toFixed(3)+','
     +(grow*(1-.04*t*f)).toFixed(3)+') skewX('
     +(-3.5*t*f).toFixed(2)+'deg)';
   }
   const svg=el.querySelector('svg');
   if(svg)svg.style.strokeWidth=lerp(1.8,2.4,t).toFixed(2);
   (letterPos[i]||[]).forEach(L=>{
    if(reduced()){L.el.style.transform='none';return}
    const dd=(vert?L.y+S.destY:L.x+S.destX)-S.x,u=Math.abs(dd)/half;
    const e=Math.exp(-Math.pow(u-.84,2)/(2*.15*.15))*f;
    if(e<.01){L.el.style.transform='none';return}
    const s=dd<0?-1:1;
    L.el.style.transform=vert
     ?'translateY('+(s*6*e).toFixed(2)+'px) scaleY('
      +(1+1.05*e).toFixed(3)+') scaleX('+(1-.22*e).toFixed(3)
      +') rotate('+(s*9*e).toFixed(2)+'deg)'
     :'translateX('+(s*7*e).toFixed(2)+'px) scaleX('
      +(1+1.18*e).toFixed(3)+') scaleY('+(1-.25*e).toFixed(3)
      +') rotate('+(s*10*e).toFixed(2)+'deg)';
   });
  });

  const vn=clamp(S.vel/900,-1,1);
  bub.style.setProperty('--lens-sheenx',(50+vn*28)+'%');
  bub.style.setProperty('--lens-sheena',
   (.04+f*.34+Math.abs(vn)*.10).toFixed(3));
  bub.style.setProperty('--lens-rim',(.10+f*.66).toFixed(3));
  bub.style.setProperty('--lens-rimc',(f*.26).toFixed(3));
  bub.style.setProperty('--lens-fringe',f.toFixed(3));
  bub.style.setProperty('--lens-shadow',(.22+f*.40).toFixed(3));
  /* assentada é pílula escura opaca; arrastando vira vidro transparente */
  bub.style.setProperty('--lens-bga',
   lerp(.98,LENS.glassTintAlpha,f).toFixed(3));
  bub.style.setProperty('--lens-bgb',
   lerp(.99,LENS.glassTintAlphaDeep,f).toFixed(3));
 }

 function kick(){
  if(!liquid()){syncMode();return}
  if(reduced()){
   if(S.tx!==null)S.x=S.tx;
   S.vx=0;S.vel=0;S.inflate=0;paint();return;
  }
  if(S.running)return;
  S.running=true;S.last=performance.now();
  const step=now=>{
   const dt=Math.min(.032,(now-S.last)/1000||.016);S.last=now;
   if(!liquid()){
    S.running=false;S.inflate=0;S.vel=0;syncMode();return;
   }
   if(!S.drag&&S.tx!==null){
    S.vx+=((S.tx-S.x)*LENS.springStiffness
     -S.vx*LENS.springDamping)*dt;
    S.x+=S.vx*dt;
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
  const it=S.items.find(i=>i.id===id);
  if(!it){
   /* tela Buscar antiga, sem destino: lente some em vez de
      destacar Desk por engano; volta ao trocar de destino. */
   S.active=null;S.tx=null;S.drag=false;S.press=false;S.focusPress=false;
   S.inflate=0;S.vel=0;S.vx=0;clearMasks();bub.remove();
   if(window.__moveNavInd)window.__moveNavInd();
   return;
  }
  if(liquid()&&!bub.isConnected)attachBubble();
  S.active=it.id;
  S.tx=S.vert?it.cy:it.cx;
  if(!liquid()){S.x=S.tx;syncMode();return}
  if(S.x===null||snap){
   S.x=S.tx;S.vx=0;S.vel=0;S.inflate=0;
   measureLetters();paint();
  }else kick();
 }
 function refresh(snap){
  if(!liquid()){syncMode();return}
  const wasLiquid=B.classList.contains('navlens-on');
  measure();
  if(S.lastVert!==null&&S.lastVert!==S.vert)snap=true;
  S.lastVert=S.vert;
  syncMode();
  if(liquid()){
   /* geometria mudou por modo, tema, fonte, mini ou rotação:
      assentada acompanha o destino sem inflar à toa */
   if(!S.drag&&!S.press&&!S.focusPress&&S.inflate<.05)snap=true;
   if(!wasLiquid)snap=true;
   measureLetters();
   target(activeId(),snap);
   paint();
  }else{
   const it=S.items.find(i=>i.id===activeId());
   if(it){S.active=it.id;S.tx=S.vert?it.cy:it.cx;S.x=S.tx}
   else{S.active=null;S.tx=null}
  }
 }

 /* destino ativo muda por toque, arrastar, teclado ou código */
 new MutationObserver(()=>{
  if(!liquid())return;
  const id=activeId();
  if(id!==S.active&&!S.drag)target(id);
  else if(id)S.active=id;
 }).observe(tb,{attributes:true,subtree:true,attributeFilter:['class']});

 /* ---------- gesto Liquid: encostar faz a bolha nascer onde está,
    arrastar segue o dedo, soltar cai no destino mais perto.
    A ativação é a existente nos botões reais, sem duplicar. ---------- */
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
  if(!liquid()||e.button>0)return;
  if(e.target.closest&&e.target.closest('#mcreate-btn,#navtools,.navbrand'))return;
  measure();
  const p=pointAlong(e),it=itemAt(p);
  const inDest=S.vert
   ?p>=S.items[0].top-4
    &&p<=S.items[S.items.length-1].top+S.items[S.items.length-1].h+4
   :p>=S.items[0].left-20
    &&p<=(createBtn&&getComputedStyle(createBtn).display!=='none'
      ?createBtn.offsetLeft:S.barW);
  if(!it&&!inDest)return;
  pid=e.pointerId;start=S.vert?e.clientY:e.clientX;moved=false;
  pressed=it||nearest(p);
  startedOnButton=!!(e.target.closest&&e.target.closest('.navbtn'));
  S.press=true;
  /* sem saltar para o destino tocado: a bolha nasce onde está */
  kick();
 });
 tb.addEventListener('pointermove',e=>{
  if(!liquid()||pid!==e.pointerId||!S.press)return;
  const cur=S.vert?e.clientY:e.clientX;
  if(!moved&&Math.abs(cur-start)<4)return;
  if(!moved){
   moved=true;S.drag=true;
   try{tb.setPointerCapture(e.pointerId)}catch(_){}
  }
  measure();
  const lo=S.vert?S.items[0].cy:S.items[0].cx;
  const hi=S.vert?S.items[S.items.length-1].cy
   :S.items[S.items.length-1].cx;
  const nx=clamp(pointAlong(e),lo,hi);
  S.vx=(nx-S.x)*18;S.x=nx;kick();
 });
 const endGesture=e=>{
  if(pid!==e.pointerId)return;
  const wasMoved=moved,wasButton=startedOnButton;
  pid=null;moved=false;startedOnButton=false;
  S.press=false;S.drag=false;
  if(!liquid()){pressed=null;syncMode();return}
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

 /* ---------- teclado e foco, nos três modos ---------- */
 tb.addEventListener('keydown',e=>{
  const b=e.target.closest&&e.target.closest('.navbtn');
  if(!b)return;
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault();S.focusPress=false;
   if(window.__activateNav)window.__activateNav(b.dataset.nav);
   else b.click();
   return;
  }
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
  if(!liquid())return;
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

 /* ---------- barra flutuante iOS: encolhe rolando para baixo,
    volta rolando para cima ou parando, com histerese para não piscar.
    Só no mobile e só nas telas principais, nunca em folhas/modais. */
 let miniTimer=null,scrollState=new WeakMap();
 const expandBar=()=>{
  clearTimeout(miniTimer);miniTimer=null;
  if(B.classList.contains('nav-mini')){
   B.classList.remove('nav-mini');
   setTimeout(()=>{if(liquid())refresh(false);else if(window.__moveNavInd)window.__moveNavInd()},400);
  }
 };
 const barVisible=()=>B.classList.contains('mlay')
  &&innerWidth<=760
  &&(!B.dataset.v||B.dataset.v!=='n'
   ||B.classList.contains('mhome')||B.classList.contains('msrch')
   ||B.classList.contains('mlib')||B.classList.contains('mset'));
 let scrollTick=false,scrollPending=null;
 document.addEventListener('scroll',e=>{
  scrollPending=e;
  if(scrollTick)return;scrollTick=true;
  requestAnimationFrame(()=>{scrollTick=false;onBarScroll(scrollPending)});
 },{passive:true,capture:true});
 function onBarScroll(e){
  if(R.dataset.mglass==='liquid'&&innerWidth<=760){expandBar();return}
  if(reduced()||!barVisible())return;
  const el=e.target;
  if(!(el instanceof Element))return;
  if(el.closest('#tbr,.mdl,.sht,#stm .stbox nav'))return;
  if(!el.matches('#mhome,#lv,#msrch .mres,#mlib .mlib-scroll,#sb,.stbox>section'))
   return;
  const y=el.scrollTop;
  let st=scrollState.get(el);
  if(!st){st={last:y,anchor:y,dir:0};scrollState.set(el,st)}
  const d=y-st.last;
  if(d>0&&st.dir<0)st.anchor=st.last;
  if(d<0&&st.dir>0)st.anchor=st.last;
  if(d!==0)st.dir=d>0?1:-1;
  clearTimeout(miniTimer);
  if(y<40){
   if(B.classList.contains('nav-mini'))expandBar();
   st.anchor=y;
  }else if(!B.classList.contains('nav-mini')&&y>90&&y-st.anchor>24){
   B.classList.add('nav-mini');
   st.anchor=y;
   setTimeout(()=>{if(liquid())refresh(false);else if(window.__moveNavInd)window.__moveNavInd()},400);
  }else if(B.classList.contains('nav-mini')&&st.anchor-y>18){
   expandBar();st.anchor=y;
  }
  st.last=y;
  miniTimer=setTimeout(()=>{
   if(B.classList.contains('nav-mini')){
    expandBar();
    const cur=scrollState.get(el);
    if(cur)cur.anchor=cur.last;
   }
  },900);
 }
 /* trocar de tela expande e zera as âncoras, para não ficar mini presa */
 new MutationObserver(()=>{
  const id=activeId();
  if(id&&id!==expandBar._nav){
   expandBar._nav=id;
   scrollState=new WeakMap();
   expandBar();
  }
 }).observe(tb,{attributes:true,subtree:true,attributeFilter:['class']});

 /* ---------- geometria viva: idioma, tema, modo, fonte, criar some,
    rotação e largura desktop/mobile ---------- */
 let refreshT=null;
 const queueRefresh=(snap,rebuild)=>{
  if(!liquid())return;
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
 new MutationObserver(muts=>{
  /* trocar de vidro liga/desliga a lente já, sem piscar o indicador */
  if(muts.some(m=>m.attributeName==='data-mglass'))syncMode();
  queueRefresh(false,false);
 }).observe(R,{attributes:true,attributeFilter:[
   'data-mtheme','data-mmode','data-mglass','data-mfont','data-mfontall']});
 new MutationObserver(()=>queueRefresh(false,false))
  .observe(B,{attributes:true,attributeFilter:['class']});
 if(window.ResizeObserver){
  const ro=new ResizeObserver(()=>queueRefresh(false,false));
  ro.observe(tb);btns().forEach(b=>ro.observe(b));
  if(createBtn)ro.observe(createBtn);
 }
 addEventListener('resize',()=>{expandBar();if(liquid())queueRefresh(false,false);else if(window.__moveNavInd)window.__moveNavInd()});
 addEventListener('orientationchange',
  ()=>setTimeout(()=>{expandBar();if(liquid())queueRefresh(true,false);else if(window.__moveNavInd)window.__moveNavInd()},120));
 try{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const onMq=()=>{expandBar();refresh(true)};
  mq.addEventListener?mq.addEventListener('change',onMq):mq.addListener(onMq);
 }catch(e){}

 /* arranca só com geometria medida; se algo falhar, o indicador
    anterior continua visível como queda segura nos três modos */
 requestAnimationFrame(()=>{
  try{
   measure();
   S.ready=true;
   syncMode();
   if(liquid())measureLetters();
   target(activeId(),true);S.lastVert=S.vert;
   if((activeId()&&S.x===null)||!S.items.length)throw new Error('sem geometria');
   if(liquid())paint();
   if(liquid()){setTimeout(()=>refresh(false),120);setTimeout(()=>refresh(false),600)}
  }catch(e){
   S.ready=false;B.classList.remove('navlens-on');
   bub.remove();
   if(dispH)dispH.svg.remove();
   if(dispV)dispV.svg.remove();clearMasks();
  }
 });
 window.__navLens={refresh:()=>refresh(false),state:S,LENS};
})();

/* Liquid mobile: efeito copiado de barra-liquid-glass_3_wh6k.html.
   Valores, filtro SVG e física sem alteração; só select liga nas
   telas existentes e a largura exclui o criar separado. */
(function(){
 const bar=document.querySelector('#tbr');
 if(!bar)return;
 const tabs=[...bar.querySelectorAll(':scope > .navbtn')];
 const create=bar.querySelector('#mcreate-btn');
 if(tabs.length!==4)return;
 const enabled=()=>document.documentElement.dataset.mglass==='liquid'
  &&document.body.classList.contains('mlay')&&innerWidth<=760;
 const accent=document.createElement('div');
 accent.className='accent';
 accent.setAttribute('aria-hidden','true');
 const pill=document.createElement('div');
 pill.className='pill';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('width','0');svg.setAttribute('height','0');
 svg.style.position='absolute';svg.setAttribute('aria-hidden','true');
 svg.innerHTML='<filter id="lente" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage id="mapa" x="0" y="0" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter>';
 const chromium=navigator.userAgent.includes('Chrome');
 const areaWidth=()=>bar.clientWidth-(create&&getComputedStyle(create).display!=='none'?58:0);
 const size=()=>areaWidth()/tabs.length;
 let current=1,down=false,x=0,v=0,goal=0,lift=0,last=0,raf=0,active=false,lastArea=0;
 function buildAccent(){
  accent.innerHTML='';
  tabs.forEach(b=>{const s=document.createElement('span');s.innerHTML=b.innerHTML;accent.append(s)});
 }
 function makeMap(){
  const w=Math.round(size()-8),h=56,r=h/2;
  pill.style.width=w+'px';
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  const ctx=c.getContext('2d'),img=ctx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let px=0;px<w;px++){
   const dx=px+.5-Math.min(Math.max(px+.5,r),w-r);
   const dy=y+.5-r,d=Math.hypot(dx,dy)||1;
   const k=Math.max(0,1-Math.max(0,r-d)/18)**2;
   img.data.set([128-dx/d*k*127,128-dy/d*k*127,128,255],(y*w+px)*4);
  }
  ctx.putImageData(img,0,0);
  const map=svg.querySelector('#mapa');
  map.setAttribute('href',c.toDataURL());
  map.setAttribute('width',w);
  map.setAttribute('height',h);
 }
 function draw(s){
  const w=size()-8;
  const sx=1+lift*.18+s,sy=1+lift*.3-s/2;
  pill.style.transform=`translateX(${x+4}px) scale(${sx}, ${sy})`;
  const left=x+4-w*(sx-1)/2,right=areaWidth()-left-w*sx;
  const top=4-56*(sy-1)/2;
  accent.style.clipPath=`inset(${top}px ${right}px ${top}px ${left}px round 99px)`;
 }
 function frame(t){
  const dt=Math.min((t-last)/1000||.016,.032);last=t;
  v+=(320*(goal-x)-27*v)*dt;
  x+=v*dt;
  const travelling=Math.abs(goal-x)>3||Math.abs(v)>30;
  const target=down||travelling?1:0;
  lift+=(target-lift)*.2;
  pill.classList.toggle('lens',target===1);
  const filter=target&&chromium?'url(#lente)':'none';
  if(pill.style.backdropFilter!==filter)pill.style.backdropFilter=filter;
  draw(Math.min(Math.abs(v)/4000,.22));
  const moving=travelling||Math.abs(target-lift)>.01||Math.abs(goal-x)>.2;
  if(!moving){x=goal;v=0;lift=target;draw(0)}
  raf=moving?requestAnimationFrame(frame):0;
 }
 function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
 const at=e=>Math.max(0,Math.min(areaWidth()-size(),
  e.clientX-bar.getBoundingClientRect().left-size()/2));
 function select(n,activate=true){
  current=n;goal=n*size();
  tabs.forEach((b,i)=>b.setAttribute('aria-current',i===n?'page':'false'));
  kick();
  if(activate&&window.__activateNav)window.__activateNav(tabs[n].dataset.nav);
 }
 const activeIndex=()=>tabs.findIndex(b=>b.classList.contains('on'));
 function sync(snap=false){
  if(!enabled()){
   if(active){active=false;down=false;if(raf)cancelAnimationFrame(raf);raf=0;
    accent.remove();pill.remove();svg.remove()}
   return;
  }
  if(areaWidth()<=32)return;
  const i=activeIndex();
  if(!active){
   active=true;buildAccent();
   if(create)bar.insertBefore(accent,create);else bar.append(accent);
   if(create)bar.insertBefore(pill,create);else bar.append(pill);
   document.body.append(svg);
   current=i<0?current:i;lastArea=areaWidth();makeMap();
   x=goal=current*size();select(current,false);draw(0);return;
  }
  const area=areaWidth();
  if(area!==lastArea){
   lastArea=area;makeMap();
   if(!down){current=i<0?current:i;x=goal=current*size();draw(0)}
   return;
  }
  if(i>=0&&i!==current&&!down)select(i,false);
  pill.style.display=i<0?'none':'';accent.style.display=i<0?'none':'';
 }
 const inBar=e=>enabled()&&!(e.target.closest&&e.target.closest('#mcreate-btn,#navtools,.navbrand'))
  &&e.clientX-bar.getBoundingClientRect().left<=areaWidth();
 bar.addEventListener('pointerdown',e=>{
  if(!inBar(e))return;
  e.stopPropagation();down=true;bar.setPointerCapture(e.pointerId);goal=at(e);kick();
 },true);
 bar.addEventListener('pointermove',e=>{
  if(!active||!down)return;
  e.stopPropagation();goal=at(e);kick();
 },true);
 bar.addEventListener('pointerup',e=>{
  if(!active||!down)return;
  e.stopPropagation();down=false;select(Math.round(at(e)/size()));
 },true);
 bar.addEventListener('pointercancel',e=>{
  if(!active||!down)return;
  e.stopPropagation();down=false;select(current);
 },true);
 bar.addEventListener('click',e=>{
  if(!enabled()||!(e.target.closest&&e.target.closest('.navbtn')))return;
  e.stopPropagation();e.preventDefault();
  if(!e.detail)select(tabs.indexOf(e.target.closest('.navbtn')));
 },true);
 tabs.forEach(b=>{
  const lab=b.querySelector('.mnavlab');
  if(lab)new MutationObserver(()=>{if(active)buildAccent()})
   .observe(lab,{childList:true,characterData:true,subtree:true});
 });
 new MutationObserver(()=>sync()).observe(bar,
  {attributes:true,subtree:true,attributeFilter:['class']});
 new MutationObserver(()=>sync()).observe(document.documentElement,
  {attributes:true,attributeFilter:['data-mglass','data-mmode','data-mtheme']});
 new MutationObserver(()=>sync()).observe(document.body,
  {attributes:true,attributeFilter:['class']});
 addEventListener('resize',()=>{sync(true);if(active&&enabled()&&areaWidth()>32){makeMap();x=goal=current*size();draw(0)}});
 if(window.ResizeObserver)new ResizeObserver(()=>sync()).observe(bar);
 requestAnimationFrame(()=>sync(true));
 window.__claudeLiquid={sync,select,state:()=>({current,down,x,v,goal,lift,area:areaWidth(),size:size()})};
})();
