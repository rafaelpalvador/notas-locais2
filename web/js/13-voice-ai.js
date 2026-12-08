/* ===== IA de Voz: Transcrição e Organização (Gemini Free + IA Local / Offline) ===== */
(function(){
 const KEY='ln:voiceai';
 const DEF={
  provider:'gemini',         /* 'gemini' | 'device' | 'local' */
  geminiKey:'',
  geminiModel:'auto',
  geminiResolved:'',
  geminiModels:[],
  lang:'pt-BR',
  mode:'organize',           /* 'organize' | 'transcribe' */
  auto:true,
  liveSpeech:true,
  whisperUrl:'',
  ollamaUrl:'http://127.0.0.1:11434',
  ollamaModel:'llama3.2'
 };
 const GEMINI_PRESETS=[
  ['auto','Automático (melhor gratuito disponível)'],
  ['gemini-3.5-flash-lite','gemini-3.5-flash-lite (gratuito · mais rápido)'],
  ['gemini-3.8-flash','gemini-3.8-flash (mais inteligente)'],
  ['gemini-3.6-flash','gemini-3.6-flash'],
  ['gemini-4-hydrogen','gemini-4-hydrogen (gratuito)'],
  ['gemini-3.1-flash-lite','gemini-3.1-flash-lite']
 ];
 let CFG={...DEF};
 try{CFG={...DEF,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
 const saveCfg=()=>{try{localStorage.setItem(KEY,JSON.stringify(CFG))}catch(e){}};
 /* migra automaticamente modelos descontinuados (2.5/2.0/1.5) para descoberta automática */
 if(/^gemini-(?:1\.5|2\.0|2\.5)-/i.test(CFG.geminiModel||'')){CFG.geminiModel='auto';CFG.geminiResolved='';saveCfg()}

 /* ---- helpers base64 & HTTP (usa http_req do Tauri sem CORS, ou fetch no navegador) ---- */
 function u8ToB64(u8){
  let s='',C=0x8000;
  for(let i=0;i<u8.length;i+=C)s+=String.fromCharCode.apply(null,u8.subarray(i,i+C));
  return btoa(s);
 }
 function b64ToStr(b64){
  const bin=atob(b64||''),u8=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  return new TextDecoder().decode(u8);
 }
 function strToB64(s){return u8ToB64(new TextEncoder().encode(s))}
 async function blobToB64(blob){return u8ToB64(new Uint8Array(await blob.arrayBuffer()))}

 async function httpJson(url,headers,obj){
  const bodyStr=obj==null?null:JSON.stringify(obj);
  if(typeof TA!=='undefined'&&TA&&typeof inv==='function'){
   const r=await inv('http_req',{method:obj==null?'GET':'POST',url,headers:{'Content-Type':'application/json',...(headers||{})},body:bodyStr==null?null:strToB64(bodyStr)});
   const txt=b64ToStr(r.body);
   let json=null;try{json=JSON.parse(txt)}catch(_){}
   return{status:r.status,text:txt,json};
  }
  const rs=await fetch(url,{method:obj==null?'GET':'POST',headers:{'Content-Type':'application/json',...(headers||{})},body:bodyStr});
  const txt=await rs.text();
  let json=null;try{json=JSON.parse(txt)}catch(_){}
  return{status:rs.status,text:txt,json};
 }

 async function httpMultipart(url,fieldName,filename,blob,extraFields){
  const bnd='----MrgVoice'+Date.now().toString(36);
  const enc=new TextEncoder();
  const parts=[];
  for(const [k,v] of Object.entries(extraFields||{})){
   parts.push(enc.encode('--'+bnd+'\r\nContent-Disposition: form-data; name="'+k+'"\r\n\r\n'+String(v)+'\r\n'));
  }
  const mime=blob.type||'audio/webm';
  parts.push(enc.encode('--'+bnd+'\r\nContent-Disposition: form-data; name="'+fieldName+'"; filename="'+filename+'"\r\nContent-Type: '+mime+'\r\n\r\n'));
  parts.push(new Uint8Array(await blob.arrayBuffer()));
  parts.push(enc.encode('\r\n--'+bnd+'--\r\n'));
  const total=parts.reduce((a,p)=>a+p.length,0);
  const merged=new Uint8Array(total);let off=0;
  for(const p of parts){merged.set(p,off);off+=p.length}
  const ct='multipart/form-data; boundary='+bnd;
  if(typeof TA!=='undefined'&&TA&&typeof inv==='function'){
   const r=await inv('http_req',{method:'POST',url,headers:{'Content-Type':ct},body:u8ToB64(merged)});
   const txt=b64ToStr(r.body);
   let json=null;try{json=JSON.parse(txt)}catch(_){}
   return{status:r.status,text:txt,json};
  }
  const rs=await fetch(url,{method:'POST',headers:{'Content-Type':ct},body:merged});
  const txt=await rs.text();
  let json=null;try{json=JSON.parse(txt)}catch(_){}
  return{status:rs.status,text:txt,json};
 }

 /* ---- Ditado ao vivo local do aparelho (Web Speech API) sincronizado com gravador ---- */
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
 let srObj=null,srActive=false,srFinal='';
 function srStop(){
  srActive=false;
  if(srObj){try{srObj.onend=null;srObj.onerror=null;srObj.stop()}catch(_){}srObj=null}
 }
 function srStart(R){
  if(!SR||(!CFG.liveSpeech&&CFG.provider!=='device'))return;
  srStop();
  srActive=true;
  if(!R._srInit){srFinal='';R._srInit=true}
  try{
   const r=new SR();
   r.lang=CFG.lang==='auto'?(UI.lang==='en'?'en-US':'pt-BR'):CFG.lang;
   r.continuous=true;r.interimResults=true;
   r.onresult=e=>{
    let interim='';
    for(let i=e.resultIndex;i<e.results.length;i++){
     const tx=(e.results[i][0]&&e.results[i][0].transcript)||'';
     if(e.results[i].isFinal)srFinal+=(srFinal?' ':'')+tx.trim();
     else interim+=tx;
    }
    if(REC){REC.liveText=(srFinal+(interim?' '+interim.trim():'')).trim();if(typeof recPaint==='function')recPaint()}
   };
   r.onerror=e=>{if(e&&e.error==='not-allowed')srActive=false};
   r.onend=()=>{if(srActive&&REC&&REC.state==='recording'){setTimeout(()=>{if(srActive&&REC&&REC.state==='recording')srStart(REC)},250)}};
   srObj=r;r.start();
  }catch(_){srActive=false}
 }

 if(window.AppBus){
  AppBus.on('rec:start',R=>srStart(R));
  AppBus.on('rec:pause',()=>srStop());
  AppBus.on('rec:resume',R=>srStart(R));
  AppBus.on('rec:stopping',()=>srStop());
  AppBus.on('rec:cancel',()=>srStop());
  AppBus.on('rec:saved',d=>{
   if(!d||!d.name)return;
   if(!CFG.auto)return;
   const canGemini=CFG.provider==='gemini'&&CFG.geminiKey.trim().length>10;
   const canLocal=CFG.provider==='local'&&(CFG.whisperUrl.trim()||(d.liveText&&CFG.ollamaUrl.trim()));
   const canDevice=!!d.liveText;
   if(canGemini||canLocal||canDevice){
    setTimeout(()=>processAudio(d.name,{mode:CFG.mode,noteId:d.noteId,blob:d.blob,liveText:d.liveText,silentSetup:true}),350);
   }
  });
 }

 /* ---- Organizador local 100% offline (sem chave, sem internet) ---- */
 function organizeLocal(rawText,mode){
  const cleanTxt=String(rawText||'').replace(/\s+/g,' ').trim();
  if(!cleanTxt)return '';
  /* capitaliza início e separa sentenças */
  const parts=cleanTxt.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
  const sents=parts.length>1?parts:cleanTxt.split(/\s*(?:,|;|\b(?:então|daí|além disso|também|outro ponto|depois)\b)\s+/i).map(s=>s.trim()).filter(s=>s.length>8);
  const cap=s=>s?s[0].toUpperCase()+s.slice(1)+(/[.!?]$/.test(s)?'':'.'):'';
  const norm=sents.map(cap);
  if(mode==='transcribe')return norm.join(' ');

  const taskRe=/\b(preciso|precisamos|tenho que|temos que|lembrar de|não esquecer|fazer|enviar|mandar|comprar|agendar|marcar|estudar|revisar|entregar|pagar|ligar|falar com|verificar|corrigir|preparar|need to|remember to|todo|must)\b/i;
  const tasks=[],points=[];
  for(const s of norm){
   if(taskRe.test(s))tasks.push(s);
   else points.push(s);
  }
  const summary=norm.slice(0,2).join(' ');
  const out=['### 📝 Resumo (Local)',summary];
  if(points.length){
   out.push('','### 📌 Pontos principais',...points.slice(0,8).map(p=>'- '+p));
  }
  if(tasks.length){
   out.push('','### ✅ Ações detectadas',...tasks.map(t=>'- [ ] '+t));
  }
  out.push('','<details><summary>Transcrição completa</summary>','',norm.join(' '),'</details>');
  return out.join('\n');
 }

 /* ---- Prompt para Gemini Free e Ollama ---- */
 function buildPrompt(mode,lang,extraText){
  const idioma=lang==='en-US'?'inglês':lang==='auto'?'no mesmo idioma falado no áudio':'português do Brasil';
  if(mode==='transcribe'){
   return 'Transcreva com fidelidade o áudio '+idioma+'. Corrija apenas pontuação, parágrafos e hesitações ("ãh", "né") sem inventar informações. Responda apenas com a transcrição limpa em Markdown.'+(extraText?'\n\nTexto:\n'+extraText:'');
  }
  return 'Ouça o áudio (ou leia o texto) e responda em '+idioma+' usando Markdown limpo e bem estruturado com exatamente estas seções:\n'+
   '### 📝 Resumo\n(2 a 4 frases claras com a ideia central)\n\n'+
   '### 📌 Pontos principais\n(lista com marcadores objetivos)\n\n'+
   '### ✅ Ações e tarefas\n(itens acionáveis em formato "- [ ] tarefa", omita esta seção se não houver tarefas)\n\n'+
   '<details><summary>Transcrição completa</summary>\n\n(transcrição fiel, pontuada e dividida em parágrafos)\n\n</details>\n'+
   'Não adicione comentários extras fora dessa estrutura.'+(extraText?'\n\nTexto captado:\n'+extraText:'');
 }

 /* ---- Gemini Free (Google AI Studio — descoberta automática + multimodal nativo) ---- */
 function rankGeminiModel(id){
  const s=id.toLowerCase();
  let sc=0;
  /* prioriza modelos gratuitos Flash-Lite / Flash / Hydrogen mais recentes */
  if(s.includes('flash-lite'))sc+=300;
  else if(s.includes('flash'))sc+=250;
  else if(s.includes('hydrogen'))sc+=240;
  else if(s.includes('pro'))sc+=120;
  if(s.includes('preview')||s.includes('exp'))sc-=40;
  const vm=s.match(/gemini-(\d+)(?:\.(\d+))?/);
  if(vm)sc+=(+vm[1]||0)*30+(+vm[2]||0)*3;
  return sc;
 }
 async function discoverGeminiModels(key){
  const url='https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key='+encodeURIComponent(key);
  const r=await httpJson(url,{},null);
  if(r.status>=300)return [];
  const raw=(r.json&&Array.isArray(r.json.models))?r.json.models:[];
  const bad=/embedding|imagen|veo|tts|live|aqa|robotics|computer-use|image-generation|transcribe|cyber|decision|vision-only|nano-banana/i;
  const ids=raw
   .filter(m=>m&&typeof m.name==='string'&&m.name.startsWith('models/gemini-')&&Array.isArray(m.supportedGenerationMethods)&&m.supportedGenerationMethods.includes('generateContent')&&!bad.test(m.name))
   .map(m=>m.name.replace(/^models\//,''))
   .sort((a,b)=>rankGeminiModel(b)-rankGeminiModel(a));
  if(ids.length){
   CFG.geminiModels=ids.slice(0,16);
   saveCfg();
  }
  return ids;
 }
 async function geminiGenerate(key,payload){
  const fallbacks=['gemini-3.5-flash-lite','gemini-3.8-flash','gemini-3.6-flash','gemini-4-hydrogen','gemini-3.1-flash-lite'];
  const tried=new Set();
  const tryOne=async model=>{
   tried.add(model);
   const url='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(key);
   const r=await httpJson(url,{},payload);
   return{model,r};
  };
  let initial=[];
  if(CFG.geminiModel&&CFG.geminiModel!=='auto')initial.push(CFG.geminiModel);
  else if(CFG.geminiResolved)initial.push(CFG.geminiResolved);
  for(const f of fallbacks)if(!initial.includes(f))initial.push(f);

  let last=null,discovered=false;
  for(let idx=0;idx<initial.length;idx++){
   const m=initial[idx];
   if(tried.has(m))continue;
   const res=await tryOne(m);
   last=res;
   if(res.r.status<300){
    CFG.geminiResolved=m;
    if(CFG.geminiModel&&CFG.geminiModel!=='auto'&&CFG.geminiModel!==m)CFG.geminiModel=m;
    saveCfg();
    return res;
   }
   /* erro de chave/permissão não adianta trocar modelo */
   if(res.r.status===400||res.r.status===401||res.r.status===403)break;
   /* em 404 (modelo descontinuado/indisponível) ou 429 (cota), descobre os modelos reais da conta e tenta o próximo */
   if((res.r.status===404||res.r.status===429)&&!discovered){
    discovered=true;
    const live=await discoverGeminiModels(key).catch(()=>[]);
    for(const lm of live)if(!tried.has(lm)&&!initial.includes(lm))initial.push(lm);
   }
  }
  return last;
 }
 async function runGemini(blob,mode){
  const key=CFG.geminiKey.trim();
  if(!key)throw new Error('Configure sua chave gratuita do Gemini em Configurações → IA de Voz.');
  if(blob.size>18*1024*1024)throw new Error('Áudio acima de 18 MB. Divida em gravações mais curtas.');
  const b64=await blobToB64(blob);
  const rawMime=(blob.type||'audio/webm').split(';')[0].trim()||'audio/webm';
  const payload={
   contents:[{
    role:'user',
    parts:[
     {text:buildPrompt(mode,CFG.lang,'')},
     {inlineData:{mimeType:rawMime,data:b64}}
    ]
   }],
   generationConfig:{temperature:0.2}
  };
  const {r}=await geminiGenerate(key,payload);
  if(r.status===429)throw new Error('Limite gratuito do Gemini atingido no momento. Aguarde 1 minuto ou troque para gemini-3.5-flash-lite.');
  if(r.status===400||r.status===401||r.status===403)throw new Error('Chave do Gemini inválida ou sem permissão ('+r.status+'). Verifique em aistudio.google.com/apikey.');
  if(r.status>=300){
   const em=r.json&&r.json.error&&r.json.error.message?r.json.error.message:('Erro HTTP '+r.status);
   throw new Error('Gemini: '+em);
  }
  const parts=r.json&&r.json.candidates&&r.json.candidates[0]&&r.json.candidates[0].content&&r.json.candidates[0].content.parts;
  const txt=Array.isArray(parts)?parts.map(p=>p.text||'').join('\n').trim():'';
  if(!txt)throw new Error('O Gemini não retornou texto para este áudio.');
  return txt;
 }

 /* ---- Servidor Local: Whisper (whisper.cpp / OpenAI compat) + Ollama ---- */
 async function runLocalServer(blob,name,mode,liveText){
  let transcript=liveText||'';
  const wUrl=CFG.whisperUrl.trim();
  if(wUrl){
   const isCpp=/\/inference\/?$/i.test(wUrl);
   const fields=isCpp?{response_format:'json',language:CFG.lang==='auto'?'auto':CFG.lang.slice(0,2)}:{model:'whisper-1',language:CFG.lang==='auto'?'':CFG.lang.slice(0,2)};
   const r=await httpMultipart(wUrl,'file',name||'audio.webm',blob,fields);
   if(r.status>=300)throw new Error('Whisper local retornou HTTP '+r.status);
   transcript=(r.json&&r.json.text)||r.text||'';
   transcript=transcript.trim();
  }
  if(!transcript)throw new Error('Configure a URL do Whisper local ou ative o ditado ao vivo em Configurações → IA de Voz.');
  if(mode==='transcribe')return transcript;
  const oUrl=CFG.ollamaUrl.trim().replace(/\/+$/,'');
  if(!oUrl)return organizeLocal(transcript,mode);
  const r=await httpJson(oUrl+'/api/chat',{},{
   model:CFG.ollamaModel.trim()||'llama3.2',
   stream:false,
   messages:[{role:'user',content:buildPrompt('organize',CFG.lang,transcript)}]
  });
  if(r.status>=300)return organizeLocal(transcript,mode);
  const out=(r.json&&r.json.message&&r.json.message.content)||'';
  return out.trim()||organizeLocal(transcript,mode);
 }

 /* ---- Inserir resultado organizado logo abaixo do bloco ```audio NAME ... ``` ---- */
 function upsertResultBelowAudio(noteId,audioName,markdown){
  const n=S.notes.find(x=>x.id===noteId)||cur();
  if(!n)return false;
  const L=n.body.split('\n');
  const rng=typeof auRange==='function'?auRange(L,audioName):null;
  const startMark='<!-- voice-ai:'+audioName+' -->';
  const endMark='<!-- /voice-ai:'+audioName+' -->';
  const block=[startMark,markdown.trim(),endMark];
  const oldA=L.indexOf(startMark),oldB=oldA>=0?L.indexOf(endMark,oldA):-1;
  let nextLines;
  if(oldA>=0&&oldB>=oldA){
   nextLines=L.slice(0,oldA).concat(block,L.slice(oldB+1));
  }else if(rng){
   nextLines=L.slice(0,rng[1]+1).concat([''],block,[''],L.slice(rng[1]+1));
  }else{
   nextLines=L.concat([''],block,['']);
  }
  const nb=nextLines.join('\n').replace(/\n{3,}/g,'\n\n');
  if(typeof bodySet==='function')bodySet(n,nb,'Transcrição inserida na nota');
  else{n.body=nb;n.updated=now();if(n.id===curId){$('#ed').value=nb;renderPV()}persistNew(n);save();toast('Transcrição inserida na nota')}
  return true;
 }

 /* ---- Pipeline principal ---- */
 async function processAudio(name,opts){
  opts=opts||{};
  const mode=opts.mode||CFG.mode||'organize';
  const noteId=opts.noteId||curId;
  const btn=opts.btn||null;
  const oldBtnTxt=btn?btn.textContent:'';
  if(btn){btn.disabled=true;btn.textContent='⏳ IA…'}
  try{
   let blob=opts.blob||null;
   if(!blob&&typeof getA==='function')blob=await getA(name);
   let result='';
   const prov=opts.forceProvider||CFG.provider;
   if(prov==='gemini'){
    if(!CFG.geminiKey.trim()){
     if(opts.liveText){
      result=organizeLocal(opts.liveText,mode);
     }else{
      if(!opts.silentSetup){toast('Adicione sua chave gratuita do Gemini em Configurações → IA de Voz');stOpen('voiceai')}
      return null;
     }
    }else{
     if(!blob)throw new Error('Arquivo de áudio não encontrado.');
     toast('Gemini transcrevendo áudio…');
     result=await runGemini(blob,mode);
    }
   }else if(prov==='local'){
    if(!blob&&!opts.liveText)throw new Error('Arquivo de áudio não encontrado.');
    toast('Processando com IA local…');
    result=await runLocalServer(blob,name,mode,opts.liveText||'');
   }else{
    /* 'device': ditado ao vivo + organizador local 100% offline */
    let raw=(opts.liveText||'').trim();
    if(!raw){
     const typed=await askText('Cole ou digite a transcrição para organizar offline','');
     if(!typed||!typed.trim())return null;
     raw=typed.trim();
    }
    result=organizeLocal(raw,mode);
   }
   if(result)upsertResultBelowAudio(noteId,name,result);
   return result;
  }catch(err){
   console.error('[VoiceAI]',err);
   toast(err&&err.message?err.message:'Erro ao processar áudio com IA');
   return null;
  }finally{
   if(btn){btn.disabled=false;btn.textContent=oldBtnTxt||'✨ IA'}
  }
 }

 /* ---- Menu de ações ao tocar em "✨ IA" num bloco de áudio ---- */
 function openMenu(name,anchorBtn){
  const provLabel=CFG.provider==='gemini'?(CFG.geminiKey.trim()?'Gemini Free ('+CFG.geminiModel+')':'Gemini Free (sem chave)')
   :CFG.provider==='local'?'Servidor Local (Whisper/Ollama)':'Local offline (aparelho)';
  const html='<div class="shl">Motor atual: <b>'+esc(provLabel)+'</b></div>'+
   '<div class="shg">'+
   '<button data-va="org">✨ Transcrever e organizar (resumo, pontos e tarefas)</button>'+
   '<button data-va="tr">📝 Apenas transcrever o áudio</button>'+
   '<button data-va="off">🧠 Organizar texto manualmente (100% offline)</button>'+
   '<button data-va="cfg">⚙️ Configurar Gemini Free ou IA Local…</button>'+
   '</div>';
  const m=typeof sheet==='function'?sheet('vaim','IA de Voz',html):modal('vaim','<div class="teh"><b>IA de Voz</b><button data-shx>×</button></div>'+html);
  m.onclick=e=>{
   if(e.target===m||e.target.closest('[data-shx]')){m.hidden=true;return}
   const b=e.target.closest('[data-va]');if(!b)return;
   m.hidden=true;
   const a=b.dataset.va;
   if(a==='org')processAudio(name,{mode:'organize',btn:anchorBtn});
   else if(a==='tr')processAudio(name,{mode:'transcribe',btn:anchorBtn});
   else if(a==='off')processAudio(name,{mode:'organize',forceProvider:'device',btn:anchorBtn});
   else if(a==='cfg'){if(typeof stOpen==='function')stOpen('voiceai')}
  };
 }

 /* ---- Teste rápido da conexão Gemini Free / Ollama ---- */
 async function testConnection(stEl){
  if(stEl){stEl.className='vai-st';stEl.textContent='Testando conexão e buscando modelos disponíveis…'}
  try{
   if(CFG.provider==='gemini'){
    const key=CFG.geminiKey.trim();
    if(!key)throw new Error('Informe sua chave API gratuita do Gemini primeiro.');
    await discoverGeminiModels(key).catch(()=>{});
    const {model,r}=await geminiGenerate(key,{contents:[{role:'user',parts:[{text:'Responda apenas OK'}]}]});
    if(r.status>=300)throw new Error('HTTP '+r.status+': '+((r.json&&r.json.error&&r.json.error.message)||'chave inválida'));
    if(typeof stRefresh==='function'&&document.querySelector('[data-vai="geminiModel"]')){
     stRefresh();
     stEl=$('#vai-st')||stEl;
    }
    if(stEl){stEl.className='vai-st ok';stEl.textContent='✓ Conectado ao Gemini Free! Usando modelo: '+model}
   }else if(CFG.provider==='local'){
    const oUrl=CFG.ollamaUrl.trim().replace(/\/+$/,'');
    if(!oUrl)throw new Error('Informe a URL do Ollama ou Whisper local.');
    const r=await httpJson(oUrl+'/api/tags',{},null);
    if(r.status>=300)throw new Error('Ollama respondeu HTTP '+r.status);
    const cnt=(r.json&&Array.isArray(r.json.models))?r.json.models.length:0;
    if(stEl){stEl.className='vai-st ok';stEl.textContent='✓ Ollama local conectado ('+cnt+' modelo(s) instalado(s))!'}
   }else{
    if(stEl){stEl.className='vai-st ok';stEl.textContent='✓ Modo local offline pronto ('+(SR?'ditado ao vivo disponível neste aparelho':'organizador de texto offline pronto')+').'}
   }
  }catch(e){
   if(stEl){stEl.className='vai-st err';stEl.textContent='✕ '+(e&&e.message||'Falha na conexão')}
  }
 }

 /* ---- Aba "IA de Voz" nas Configurações (via AppReg) ---- */
 function geminiModelOptions(){
  const seen=new Set();
  const opts=[];
  const add=(id,lbl)=>{if(!id||seen.has(id))return;seen.add(id);opts.push([id,lbl||id])};
  GEMINI_PRESETS.forEach(([id,lbl])=>add(id,lbl));
  (CFG.geminiModels||[]).forEach(id=>add(id,id));
  if(CFG.geminiModel)add(CFG.geminiModel,CFG.geminiModel);
  return opts.map(([id,lbl])=>'<option value="'+esc(id)+'"'+(CFG.geminiModel===id?' selected':'')+'>'+esc(lbl)+'</option>').join('');
 }
 function renderSettings(){
  const p=CFG.provider;
  let h='<h2>IA de Voz (Transcrição e Organização)</h2>'+
   '<p class="mu">Transcreva suas gravações de voz e transforme em resumo, pontos principais e lista de tarefas automaticamente.</p>'+
   stRow('Motor de IA','Escolha entre Gemini gratuito (melhor qualidade para áudio no celular e PC) ou IA 100% local.',
    '<select data-vai="provider">'+
     '<option value="gemini"'+(p==='gemini'?' selected':'')+'>Gemini Free (Google AI Studio — recomendado)</option>'+
     '<option value="device"'+(p==='device'?' selected':'')+'>Local do aparelho (ditado ao vivo + organizador offline)</option>'+
     '<option value="local"'+(p==='local'?' selected':'')+'>Servidor local (Whisper + Ollama na sua máquina/rede)</option>'+
    '</select>');

  if(p==='gemini'){
   const activeNote=CFG.geminiModel==='auto'&&CFG.geminiResolved?' (ativo agora: '+esc(CFG.geminiResolved)+')':'';
   h+='<div class="vai-hint"><b>Como pegar sua chave gratuita do Gemini (30 segundos):</b><br>1. Acesse <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> com sua conta Google.<br>2. Clique em <b>Create API key</b>, copie e cole abaixo. Ela fica salva apenas neste aparelho.</div>'+
    stRow('Chave API do Gemini (gratuita)','Usada só para enviar o áudio quando você pedir transcrição.',
     '<div class="vai-krow"><input type="password" id="vai-gkey" data-vai="geminiKey" value="'+esc(CFG.geminiKey)+'" placeholder="AIzaSy…"><button type="button" class="stb" data-vaia="showk">👁</button></div>')+
    stRow('Modelo Gemini','No modo Automático, o app escolhe sozinho o melhor modelo gratuito ativo na sua conta'+activeNote+'.',
     '<div class="vai-krow"><select data-vai="geminiModel">'+geminiModelOptions()+'</select><button type="button" class="stb" data-vaia="refresh" title="Atualizar lista de modelos da sua conta">↻</button></div>');
  }else if(p==='local'){
   h+='<div class="vai-hint"><b>100% local e privado:</b> aponte para um servidor <b>whisper.cpp</b> (<code>/inference</code> ou <code>/v1/audio/transcriptions</code>) e/ou <b>Ollama</b> rodando no PC ou na rede local Wi-Fi.</div>'+
    stRow('URL do Whisper local (opcional)','Ex.: http://127.0.0.1:8080/inference',
     '<input type="text" data-vai="whisperUrl" value="'+esc(CFG.whisperUrl)+'" placeholder="http://127.0.0.1:8080/inference" style="width:240px">')+
    stRow('URL do Ollama local','Ex.: http://127.0.0.1:11434 (ou IP do PC no Wi-Fi)',
     '<input type="text" data-vai="ollamaUrl" value="'+esc(CFG.ollamaUrl)+'" placeholder="http://127.0.0.1:11434" style="width:240px">')+
    stRow('Modelo no Ollama','Ex.: llama3.2, qwen2.5, gemma3',
     '<input type="text" data-vai="ollamaModel" value="'+esc(CFG.ollamaModel)+'" placeholder="llama3.2" style="width:180px">');
  }else{
   h+='<div class="vai-hint"><b>Modo 100% offline no aparelho:</b> usa o reconhecimento de fala do sistema enquanto você grava ('+(SR?'suportado neste navegador/aparelho':'não disponível neste WebView — você ainda pode colar texto para organizar')+') e estrutura automaticamente em resumo, tópicos e tarefas sem precisar de chave API.</div>';
  }

  h+=stRow('Formato padrão','Como a gravação entra na nota.',
    '<select data-vai="mode">'+
     '<option value="organize"'+(CFG.mode==='organize'?' selected':'')+'>Resumo + Pontos + Tarefas + Transcrição</option>'+
     '<option value="transcribe"'+(CFG.mode==='transcribe'?' selected':'')+'>Apenas transcrição limpa</option>'+
    '</select>')+
   stRow('Idioma das gravações','',
    '<select data-vai="lang">'+
     '<option value="pt-BR"'+(CFG.lang==='pt-BR'?' selected':'')+'>Português (Brasil)</option>'+
     '<option value="en-US"'+(CFG.lang==='en-US'?' selected':'')+'>English</option>'+
     '<option value="auto"'+(CFG.lang==='auto'?' selected':'')+'>Automático</option>'+
    '</select>')+
   stRow('Transcrever automaticamente ao parar','Ao encerrar uma gravação de voz, já inicia a IA e insere o resumo abaixo do áudio.',
    '<label class="sw"><input type="checkbox" data-vai="auto"'+(CFG.auto?' checked':'')+'><i></i></label>')+
   stRow('Ditado ao vivo enquanto grava','Mostra legenda ao vivo usando a voz do aparelho (funciona junto com o gravador).',
    '<label class="sw"><input type="checkbox" data-vai="liveSpeech"'+(CFG.liveSpeech?' checked':'')+'><i></i></label>')+
   stRow('Conexão','Valida a chave e detecta os modelos disponíveis automaticamente.','<button type="button" class="stb" data-vaia="test">Testar conexão</button>')+
   '<div id="vai-st" class="vai-st"></div>';
  return h;
 }

 document.addEventListener('change',e=>{
  const t=e.target;if(!t||!t.dataset||!t.dataset.vai)return;
  const k=t.dataset.vai;
  CFG[k]=t.type==='checkbox'?t.checked:t.value;
  if(k==='geminiModel')CFG.geminiResolved='';
  saveCfg();
  if(k==='provider'&&typeof stRefresh==='function')stRefresh();
 });
 document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.dataset||!t.dataset.vai||t.type==='checkbox'||t.tagName==='SELECT')return;
  CFG[t.dataset.vai]=t.value;
  saveCfg();
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-vaia]');if(!b)return;
  const a=b.dataset.vaia;
  if(a==='showk'){const inp=$('#vai-gkey');if(inp)inp.type=inp.type==='password'?'text':'password'}
  else if(a==='test'){testConnection($('#vai-st'))}
  else if(a==='refresh'){
   const key=CFG.geminiKey.trim();
   if(!key){toast('Cole sua chave do Gemini primeiro');return}
   const st=$('#vai-st');if(st){st.className='vai-st';st.textContent='Atualizando lista de modelos…'}
   discoverGeminiModels(key).then(ids=>{
    if(typeof stRefresh==='function')stRefresh();
    const st2=$('#vai-st');
    if(st2){st2.className='vai-st '+(ids.length?'ok':'err');st2.textContent=ids.length?('✓ '+ids.length+' modelos Gemini encontrados ('+ids[0]+' selecionado como principal)'):'✕ Não foi possível listar modelos. Verifique a chave.'}
   });
  }
 });

 if(window.AppReg){
  AppReg.addSettingsPage(
   'voiceai',
   'IA de Voz',
   '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8"/>',
   renderSettings,
   'editor'
  );
 }

 if(typeof CMDS==='function'){
  const _c=CMDS;
  CMDS=()=>_c().concat([
   ['IA de Voz: configurar Gemini Free / Local…',()=>stOpen('voiceai')],
   ['Gravar voz (iniciar / pausar)',()=>{if(!REC)rec();else recPause()}]
  ]);
 }

 window.VoiceAI={
  getConfig:()=>({...CFG}),
  setConfig:patch=>{CFG={...CFG,...patch};saveCfg()},
  organizeLocal,
  discoverGeminiModels,
  processAudio,
  openMenu,
  testConnection
 };
})();
