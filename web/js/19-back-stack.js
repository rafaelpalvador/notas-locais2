/* Gesto/botão voltar do Android (e voltar do navegador): pilha de voltar.
   No Android, quem entrega o gesto é o callback nativo injetado por
   scripts/android_back.py na MainActivity gerada (OnBackPressedCallback),
   que chama window.__marginaliaNativeBack; como reserva, registamos
   também o onBackButtonPress oficial do Tauri 2.9+. A guarda popstate
   anterior falhou no Honor porque a activity do Tauri não traduz o
   gesto em navegação no histórico do WebView (handleBackNavigation
   desligado por padrão): sem callback nativo, o Android fechava a
   activity sem o JS alguma vez ser chamado. A guarda no histórico fica
   só para navegador web. Só na Mesa, sem nada aberto, o voltar
   minimiza/sai.
   Níveis, do topo para baixo:
   1. folha/modal/menu/popover/Detalhes/estilos/busca na nota/seleção;
   2. modo foco;
   3. editor volta para a tela de onde a nota foi aberta (ou lista);
   4. Notas/Buscar/Biblioteca/Ajustes voltam para a Mesa (ou para o
      editor, se a tela foi aberta por cima dele);
   5. Mesa sem nada aberto: sai/minimiza conforme o Android.
   Esc do desktop não é tocado: isto só ouve popstate/backbutton. */
(function(){
 const B=document.body;
 const androidTauri=/Android/i.test(navigator.userAgent||'')&&!!window.__TAURI__;
 const $q=s=>document.querySelector(s);
 const vis=el=>!!el&&!el.hidden&&el.getClientRects().length>0;
 const navNow=()=>{const b=$q('#tbr .navbtn.on');return b?b.dataset.nav:null};
 const screenOpen=()=>B.classList.contains('mhome')||B.classList.contains('msrch')
  ||B.classList.contains('mlib')||B.classList.contains('mset');
 const editorOpen=()=>B.dataset.v==='n'&&!screenOpen();

 /* de onde a nota foi aberta, para o voltar do editor pousar no sítio
    certo; nota para nota mantém a origem da primeira */
 let prevNav=null;
 if(typeof go==='function'){
  const _go=go;
  go=function(v){
   if(v&&v.t==='n'&&!editorOpen())prevNav=navNow();
   return _go.apply(this,arguments)};
 }

 /* ---------- nível 1: camadas abertas ---------- */
 function closeModal(m){
  /* clique no fundo: resolve promessas (confirmar/texto) pelos handlers
     existentes, em vez de esconder e deixar a promessa pendurada */
  try{m.dispatchEvent(new MouseEvent('click',{bubbles:true}))}catch(e){}
  if(!vis(m))return true;
  const b=m.querySelector('[data-cfn],[data-ax],[data-mcx],[data-hx],[data-fcx],[data-tfx],.shx');
  if(b){try{b.click()}catch(e){}}
  if(!vis(m))return true;
  m.hidden=true;
  if(m.id==='pal'&&typeof PAL!=='undefined')PAL=null;
  return true;
 }
 function closeTopLayer(){
  /* modais/folhas: o último no DOM é o de cima */
  const mdls=[...document.querySelectorAll('.mdl')].filter(vis);
  if(mdls.length)return closeModal(mdls[mdls.length-1]);
  /* localizar na nota e seletor de ligações */
  const frp=$q('#frp');
  if(vis(frp)){if(typeof frClose==='function')frClose();else frp.hidden=true;return true}
  const pk=$q('#pk');
  if(vis(pk)){if(typeof pkHide==='function')pkHide();else pk.hidden=true;return true}
  /* menus e popovers (inclui estilos do cabeçalho, .tm) */
  const pops=[...document.querySelectorAll('.pop,.tm,#hmm,#mlm,#ex,#te')]
   .filter(vis);
  /* só o de cima: menu + submenu abertos fecham um nível de cada vez */
  if(pops.length){const p=pops[pops.length-1];
   p.hidden=true;p.classList.remove('ehdr-pop');return true}
  /* Detalhes do cabeçalho do editor */
  const det=$q('#edetails');
  if(vis(det)){
   if(window.__ehdrCloseDetails)window.__ehdrCloseDetails();else det.hidden=true;
   return true}
  /* seleção múltipla de notas */
  if(typeof SELN!=='undefined'&&SELN.size){
   SELN.clear();if(typeof selPaint==='function')selPaint();return true}
  /* gaveta lateral antiga aberta */
  const sb=$q('#sb');
  if(sb&&sb.classList.contains('open')){
   sb.classList.remove('open');B.classList.remove('sbo');return true}
  return false;
 }

 /* ---------- sair/minimizar na raiz ---------- */
 let exiting=false;
 function exitApp(){
  if(exiting)return;exiting=true;
  const T=window.__TAURI__;
  if(androidTauri&&T&&T.app&&T.app.exit){
   /* reserva: só alcançado se o onBackButtonPress oficial disparar em
      vez do callback Kotlin (que minimiza com moveTaskToBack) */
   Promise.resolve().then(()=>T.app.exit(0))
    .catch(()=>{exiting=false});
   return;
  }
  if(androidTauri&&T&&T.window&&T.window.getCurrentWindow){
   /* minimiza como o voltar do Android na raiz; se a janela não
      suportar, fecha. A guarda é rearmada para o regresso ao app. */
   arm();
   const w=T.window.getCurrentWindow();
   Promise.resolve()
    .then(()=>w.minimize())
    .catch(()=>w.close())
    .catch(()=>{
     /* sem permissão para minimizar/fechar: consome a guarda para o
        próximo voltar sair pelo caminho nativo, sem prender o Rafa */
     suppressPop=true;armed=false;
     try{history.back()}catch(e){suppressPop=false;arm()}
    })
    .then(()=>{exiting=false});
   return;
  }
  /* navegador/desktop web: não rearma, o próximo voltar sai da página;
     no Tauri desktop não há gesto voltar, isto não é alcançado */
  try{history.back()}catch(e){}
 }

 /* ---------- pilha ---------- */
 function handleBack(){
  if(closeTopLayer())return true;
  /* modo foco (desktop e legado) sai antes de sair da nota */
  if(B.dataset.dview==='foco'&&window.__dsetView){window.__dsetView('folha');return true}
  if(B.classList.contains('focus')&&typeof focusSet==='function'){focusSet(false);return true}
  /* busca com texto: primeiro limpa, depois sai da tela */
  if(B.classList.contains('msrch')){
   const mq=$q('#mq');
   if(mq&&mq.value){mq.value='';
    if(window.__renderSearch)window.__renderSearch();return true}
  }
  if(B.classList.contains('mhome')){
   const dq=$q('#mhome-search');
   if(dq&&dq.value){dq.value='';
    dq.dispatchEvent(new Event('input',{bubbles:true}));return true}
  }
  if(B.classList.contains('mlib')){
   const lq=$q('#mlib-q');
   if(lq&&lq.value){lq.value='';
    if(window.__renderLibrary)window.__renderLibrary();return true}
  }
  /* editor: volta para onde a nota foi aberta, ou para a lista */
  if(editorOpen()){
   try{document.activeElement&&document.activeElement.blur()}catch(e){}
   B.classList.remove('mfoc','mfmt');
   if(['mesa','buscar','biblioteca'].includes(prevNav)&&window.__activateNav){
    window.__activateNav(prevNav);return true}
   const back=$q('#mtb [data-mt="back"]');
   if(back){back.click();return true}
   if(typeof go==='function'){go({t:'all'});return true}
   return false;
  }
  /* telas principais */
  if(B.classList.contains('mset')){
   /* ajustes por cima do editor: fecha e pousa no editor */
   if(B.dataset.v==='n'){
    const m=$q('#stm');if(m)m.hidden=true;B.classList.remove('mset');return true}
   if(window.__activateNav){window.__activateNav('mesa');return true}
   return false;
  }
  if(B.classList.contains('msrch')||B.classList.contains('mlib')){
   if(B.dataset.v==='n'){ /* aberta por cima do editor */
    B.classList.remove('msrch','mlib');
    const nb=$q('#tbr .navbtn[data-nav="notas"]');
    document.querySelectorAll('#tbr .navbtn').forEach(b=>
     b.classList.toggle('on',b===nb));
    return true}
   if(window.__activateNav){window.__activateNav('mesa');return true}
   return false;
  }
  if(!B.classList.contains('mhome')){
   /* lista de notas: sublista volta a Todas, Todas volta à Mesa */
   if(typeof view!=='undefined'&&view&&view.t&&view.t!=='all'&&view.t!=='n'
      &&typeof go==='function'){go({t:'all'});return true}
   if(window.__activateNav){window.__activateNav('mesa');return true}
   return false;
  }
  return false; /* Mesa, nada aberto: raiz */
 }

 /* ---------- guarda no histórico ---------- */
 let armed=false,suppressPop=false;
 function arm(){
  if(armed||androidTauri)return; /* Android: callback nativo, sem guarda */
  try{history.pushState({mback:1},'');armed=true}catch(e){}
 }
 addEventListener('popstate',()=>{
  if(suppressPop){suppressPop=false;return}
  armed=false;
  let consumed=false;
  try{consumed=handleBack()}catch(e){consumed=false}
  if(consumed)arm();
  else exitApp();
 });
 /* alguns WebViews entregam também o evento clássico */
 document.addEventListener('backbutton',e=>{
  if(androidTauri)return; /* evitar dupla entrega com o callback nativo */
  e.preventDefault();
  let consumed=false;
  try{consumed=handleBack()}catch(err){consumed=false}
  if(!consumed)exitApp();
 },false);
 arm();
 window.__handleBack=handleBack;
 /* entrada do callback Kotlin: true = nível consumido, fica no app;
    false = Mesa raiz, o Kotlin minimiza com moveTaskToBack */
 window.__marginaliaNativeBack=()=>{
  try{return !!handleBack()}catch(e){return false}};
 /* reserva oficial Tauri 2.9+: registar assume o comportamento padrão.
    Com o callback Kotlin no topo do dispatcher isto não dispara em
    duplicado; se a injeção nativa falhar num template futuro, isto
    ainda impede o gesto de fechar o app de qualquer tela. */
 if(androidTauri){
  try{
   const app=window.__TAURI__.app;
   if(app&&app.onBackButtonPress){
    Promise.resolve(app.onBackButtonPress(()=>{
     let consumed=false;
     try{consumed=handleBack()}catch(e){consumed=false}
     if(!consumed)exitApp();
    })).catch(()=>{});
   }
  }catch(e){}
 }
})();
