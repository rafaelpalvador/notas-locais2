/*NEW10-START*/
/* ===== Editor estilo Obsidian: CodeMirror 6 (Fonte, Visualização ao vivo, Leitura) ===== */
(function(){
if(!window.CM){console.warn('CodeMirror não carregou; usando o editor simples');return}
const C=window.CM,ED=$('#ed'),TAP=HTMLTextAreaElement.prototype,VD=Object.getOwnPropertyDescriptor(TAP,'value');
const shimA=C.Annotation.define();let V=null,NOTE=null,PEND=null,MUTE=0;
const wrap=document.createElement('div');wrap.id='cmw';ED.after(wrap);
const isLPm=()=>document.body.dataset.m==='view';
window.cmView=()=>V;
/* ---------- realce (mesmas classes para editor e leitura) ---------- */
const mdHL=C.HighlightStyle.define([
 {tag:C.tags.heading,class:'cm-hd'},{tag:C.tags.strong,class:'cm-strong'},{tag:C.tags.emphasis,class:'cm-em'},{tag:C.tags.strikethrough,class:'cm-del'},
 {tag:C.tags.link,class:'cm-link'},{tag:C.tags.url,class:'cm-url'},{tag:C.tags.monospace,class:'cm-mono'},{tag:C.tags.quote,class:'cm-quote'},
 {tag:C.tags.processingInstruction,class:'cm-mk'},{tag:C.tags.contentSeparator,class:'cm-hr'},{tag:C.tags.labelName,class:'cm-mk'}]);
/* ---------- utilidades ---------- */
const SPECIAL=/^(draw|pdf|kanban|canvas|mermaid|audio|locked|db|dbschema)\b/;
const selTouches=(st,a,b)=>st.selection.ranges.some(r=>r.from<=b&&r.to>=a);
/* marcadores de formatação só aparecem com o cursor DENTRO do trecho (não nas bordas): ao digitar **r** o negrito já fecha sem mostrar os asteriscos */
const selIn=(st,a,b)=>st.selection.ranges.some(r=>r.from<b&&r.to>a);
const lineActive=(st,ln)=>st.selection.ranges.some(r=>r.from<=ln.to&&r.to>=ln.from);
const RQ=[];let RQT=0;
function hydrateSoon(el){RQ.push(el);if(RQT)return;RQT=requestAnimationFrame(()=>{RQT=0;const l=RQ.splice(0);if(!l.some(x=>x.isConnected))return;try{hydrate()}catch(e){}try{hydMath()}catch(e){}
 l.forEach(d=>{if(!d.isConnected)return;d.querySelectorAll('.pdfb').forEach(b=>{if(!b._ld){b._ld=1;try{loadPdf(b)}catch(e){}}});try{mmRender(d)}catch(e){}try{hlCode(d)}catch(e){}});try{cnvMount()}catch(e){}try{iSetup()}catch(e){}})}
class BlockW extends C.WidgetType{constructor(src,l0,kind){super();this.src=src;this.l0=l0;this.kind=kind}
 eq(o){return o.src===this.src&&o.kind===this.kind&&o.sig===this.sig}
 toDOM(){const d=document.createElement('div');d.className='cm-blk cm-blk-'+this.kind;d.contentEditable='false';d._l0=this.l0;let h='';ED_LP++;try{h=md('\n'.repeat(this.l0)+this.src)}catch(e){h='<pre>'+esc(this.src)+'</pre>'}ED_LP--;
  d._src=this.src;d._sig=this.sig;d.innerHTML=h+'<button class="cm-srcb" title="Editar o texto deste bloco" aria-label="Editar o texto deste bloco">&lt;/&gt;</button>';hydrateSoon(d);if(window.ResizeObserver){const ro=new ResizeObserver(()=>{const v=window.cmView&&cmView();if(v)v.requestMeasure()});ro.observe(d);d._ro=ro}return d}
 destroy(dom){if(dom._ro){dom._ro.disconnect();dom._ro=null}}
 updateDOM(dom){if(dom._sig!==this.sig)return false;if(dom._src!==this.src){const own=dom._own&&Date.now()-dom._own<2000,h=x=>(x||'').split('\n')[0].split(/\s/)[0];if(!own||h(dom._src)!==h(this.src))return false}dom._src=this.src;const dl=this.l0-(dom._l0||0);if(dl){dom.querySelectorAll('[data-ds]').forEach(x=>x.dataset.ds=+x.dataset.ds+dl);dom.querySelectorAll('[data-l]').forEach(x=>x.dataset.l=+x.dataset.l+dl);dom._l0=this.l0}return true}
 ignoreEvent(){return true}get estimatedHeight(){return this.kind==='tb'?120:300}}
let ED_LP=0;
class InlW extends C.WidgetType{constructor(html,key,cls){super();this.html=html;this.key=key;this.cls=cls||''}eq(o){return o.key===this.key}
 toDOM(){const s=document.createElement('span');s.className='cm-iw '+this.cls;s.innerHTML=this.html;if(/class="mx"/.test(this.html)||s.querySelector('img'))hydrateSoon(s);return s}ignoreEvent(){return true}}
class CkW extends C.WidgetType{constructor(on,pos){super();this.on=on;this.pos=pos}eq(o){return o.on===this.on&&o.pos===this.pos}
 toDOM(){const i=document.createElement('input');i.type='checkbox';i.className='cm-ck';i.checked=this.on;i.dataset.cpos=this.pos;return i}ignoreEvent(){return true}}
class BulW extends C.WidgetType{constructor(t){super();this.t=t}eq(o){return o.t===this.t}toDOM(){const s=document.createElement('span');s.className='cm-bul';s.textContent=this.t;return s}}
class TagW extends C.WidgetType{constructor(t,k){super();this.t=t;this.k=k}eq(o){return o.t===this.t&&o.k===this.k}toDOM(){const s=document.createElement('span');s.className='cm-lang';s.textContent=this.t;return s}}
/* ---------- blocos (campo de estado: pode substituir várias linhas) ---------- */
function blockDecos(st){const out=[],doc=st.doc,tree=C.syntaxTree(st);const HID=[];let keep=false;const open=(a,b)=>{const o=window.REVA!=null&&window.REVA>=a&&window.REVA<=b&&selTouches(st,a,b);if(o)keep=true;else HID.push([a,b]);return o};
 tree.iterate({enter:n=>{const t=n.name;
  if(t==='FencedCode'){const l1=doc.lineAt(n.from),info=doc.sliceString(l1.from,l1.to).replace(/^\s*(`{3,}|~{3,})\s*/,'');
   if(SPECIAL.test(info)){const lz=doc.lineAt(Math.min(n.to,doc.length)),a=l1.from,b=lz.to;if(!open(a,b))out.push(C.Decoration.replace({widget:new BlockW(doc.sliceString(a,b),l1.number-1,'fx'),block:true}).range(a,b))}return false}
  if(t==='Table'){const l1=doc.lineAt(n.from),lz=doc.lineAt(Math.min(n.to,doc.length)),a=l1.from;let b=lz.to;const nx=lz.number<doc.lines?doc.line(lz.number+1):null;if(nx&&/^<!--\s*tbl\b/.test(nx.text))b=nx.to;
   if(!open(a,b))out.push(C.Decoration.replace({widget:new BlockW(doc.sliceString(a,b),l1.number-1,'tb'),block:true}).range(a,b));return false}}});
 for(let i=1;i<=doc.lines;i++){const ln=doc.line(i),tx=ln.text;
  if(/^\s*!(\[\[[^\]]+\]\]|@\[[^\]]+\])\s*$/.test(tx)&&!open(ln.from,ln.to))out.push(C.Decoration.replace({widget:new BlockW(tx,i-1,'emb'),block:true}).range(ln.from,ln.to));
  else if(/^\s*\[(toc|sumario|sumário)\]\s*$/i.test(tx)&&!open(ln.from,ln.to)){const w=new BlockW(tx,i-1,'toc');w.sig=heads({body:doc.toString()}).map(h=>h.l+h.t).join('|');out.push(C.Decoration.replace({widget:w,block:true}).range(ln.from,ln.to))}
  else if(/^\$\$\s*$/.test(tx)){let j=i+1;while(j<=doc.lines&&!/^\$\$\s*$/.test(doc.line(j).text))j++;if(j<=doc.lines){const a=ln.from,b=doc.line(j).to;if(!open(a,b))out.push(C.Decoration.replace({widget:new BlockW(doc.sliceString(a,b),i-1,'mx'),block:true}).range(a,b));i=j}}}
 out.sort((x,y)=>x.from-y.from);const ok=[];let last=-1;for(const r of out){if(r.from>last){ok.push(r);last=r.to}}window.HIDR=HID;if(!keep&&window.REVA!=null&&!HID.some(([a,b])=>window.REVA>=a&&window.REVA<=b))window.REVA=null;return C.Decoration.set(ok)}
const blockField=C.StateField.define({create:st=>blockDecos(st),update(v,tr){if(tr.docChanged&&window.REVA!=null)window.REVA=tr.changes.mapPos(window.REVA,-1);return tr.docChanged||tr.selection||C.syntaxTree(tr.state)!==C.syntaxTree(tr.startState)?blockDecos(tr.state):v},provide:f=>C.EditorView.decorations.from(f)});
/* ---------- decorações em linha (plugin de visualização) ---------- */
const COC={gray:'#8a8f98',brown:'#9a6a4a',orange:'#e07a3f',yellow:'#d4a017',green:'#3c9a5f',blue:'#2f6fde',purple:'#9a4fd1',pink:'#d14f9a',red:'#d64545',olive:'#8a9a1f',indigo:'#5b5bd6'};
const CON={basic:'Básico',info:'Info',tip:'Dica',warning:'Aviso',alert:'Alerta',insight:'Insight',idea:'Ideia',spark:'Faísca',context:'Contexto',note:'Nota'};
function coName(t){return CON[t]||t[0].toUpperCase()+t.slice(1)}
function coMeta(raw){const o={};String(raw||'').split('|').slice(1).forEach(p=>{p=p.trim();if(!p)return;const kv=p.match(/^(bg|fg)=(\w+)$/);if(kv)o[kv[1]]=kv[2];else o.icon=p});return o}
function coStyle(o){let s='';if(o.bg&&COC[o.bg])s+='--cc:'+COC[o.bg]+';';if(o.fg&&COC[o.fg])s+='--cfg:'+COC[o.fg]+';';return s}
class CoMenuW extends C.WidgetType{eq(){return true}toDOM(){const b=document.createElement('button');b.className='cm-comn';b.type='button';b.setAttribute('aria-label','Opções da chamada');b.textContent='⋯';return b}ignoreEvent(){return true}}
const CALLI={basic:'💬',alert:'❗',insight:'🔍',idea:'💡',spark:'⭐',context:'🔀',note:'📝',info:'ℹ️',tip:'❓',hint:'💡',important:'❗',success:'✔',check:'✔',done:'✔',question:'?',help:'?',faq:'?',warning:'⚠',caution:'⚠',attention:'⚠',failure:'✖',fail:'✖',missing:'✖',danger:'⚡',error:'⚡',bug:'🐞',example:'≡',quote:'❝',cite:'❝',abstract:'☰',summary:'☰',tldr:'☰',todo:'☑'};window.CALLI=CALLI;window.coMeta=coMeta;window.coStyle=coStyle;window.coName=coName;window.COC=COC;
function inlineDecos(view){const st=view.state,doc=st.doc,b=new C.RangeSetBuilder(),rs=[],lp=isLPm(),tree=C.syntaxTree(st);
 const add=(a,z,d)=>{if(z<a)return;if(z>a&&d.spec&&!d.spec.class&&!d.spec.attributes&&doc.sliceString(a,z).includes('\n'))return;rs.push(d.range(a,z))},hide=(a,z)=>{if(z>a)add(a,z,C.Decoration.replace({}))};
 for(const{from,to}of view.visibleRanges){
  let ln=doc.lineAt(from);
  while(true){const tx=ln.text,act=lineActive(st,ln);let m;
   if(m=tx.match(/^(#{1,6})\s/)){const dupT=lp&&ln.number<=3&&m[1].length===1&&typeof cur==='function'&&cur()&&tx.slice(m[0].length).trim().toLowerCase()===(cur().title||'').trim().toLowerCase();if(dupT&&!act)add(ln.from,ln.to,C.Decoration.replace({}));else{add(ln.from,ln.from,C.Decoration.line({class:'cm-line-h cm-h'+m[1].length}));if(lp&&!act)hide(ln.from,ln.from+m[0].length)}}
   if(m=tx.match(/^>\s?\[!(\w+)((?:\|[^\]\n]*)?)\]([+-]?)\s*(.*)$/)){const ty=m[1].toLowerCase(),cmeta=coMeta(m[2]),cst=coStyle(cmeta);let k=ln.number+1;while(k<=doc.lines&&/^>/.test(doc.line(k).text))k++;const one=k===ln.number+1;add(ln.from,ln.from,C.Decoration.line({class:'cm-co cm-co-h cm-co-'+ty+(one?' cm-co-z':''),attributes:cst?{style:cst}:{}}));if(lp&&!act){add(ln.from,ln.from+tx.indexOf(']')+1+m[3].length,C.Decoration.replace({widget:new InlW('<i class="cm-coi">'+esc(cmeta.icon||CALLI[ty]||'✎')+'</i>'+(m[4]?'':'<span class="cm-con">'+esc(coName(ty))+'</span>'),'co'+ty+m[2]+(m[4]?1:0))}))}add(ln.to,ln.to,C.Decoration.widget({widget:new CoMenuW(),side:1}));
    k=ln.number+1;while(k<=doc.lines&&/^>/.test(doc.line(k).text)){const l2=doc.line(k);const last=!(k+1<=doc.lines&&/^>/.test(doc.line(k+1).text));add(l2.from,l2.from,C.Decoration.line({class:'cm-co cm-co-b cm-co-'+ty+(last?' cm-co-z':''),attributes:cst?{style:cst}:{}}));if(lp&&!lineActive(st,l2))hide(l2.from,l2.from+(l2.text.match(/^>\s?/)[0].length));k++}}
   else if(/^>/.test(tx)&&!(ln.number>1&&/^>/.test(doc.line(ln.number-1).text)&&cmCallStart(doc,ln.number))){add(ln.from,ln.from,C.Decoration.line({class:'cm-bq'}));if(lp&&!act)hide(ln.from,ln.from+(tx.match(/^>\s?/)[0].length))}
   if(/^\[\^[^\]\s]+\]:/.test(tx))add(ln.from,ln.from,C.Decoration.line({class:'cm-fnd'}));
   if(/^:\s+\S/.test(tx)){add(ln.from,ln.from,C.Decoration.line({class:'cm-dd'}));if(lp&&!act)hide(ln.from,ln.from+tx.match(/^:\s+/)[0].length)}
   if(lp&&!act){
    if(m=tx.match(/^(\s*)([-*+])\s\[( |x|X)\]\s/)){const p=ln.from+m[1].length;add(p,p+m[0].length-m[1].length,C.Decoration.replace({widget:new CkW(m[3]!==' ',p+m[2].length+2)}));add(ln.from,ln.from,C.Decoration.line({class:'cm-task'+(m[3]!==' '?' cm-done':'')}))}
    else if(m=tx.match(/^(\s*)([-*+])\s/))add(ln.from+m[1].length,ln.from+m[1].length+1,C.Decoration.replace({widget:new BulW('•')}));
    if(/^(\s*)(---|\*\*\*|___)\s*$/.test(tx))add(ln.from,ln.to,C.Decoration.replace({widget:new InlW('<hr>','hr','cm-iw-hr')}));
   }
   if(ln.to>=to||ln.number>=doc.lines)break;ln=doc.line(ln.number+1)}
  /* árvore de sintaxe: ênfases, código, links */
  tree.iterate({from,to,enter:n=>{const t=n.name;
   if(t==='FencedCode'){const l1=doc.lineAt(n.from),lz=doc.lineAt(Math.min(n.to,doc.length)),info=l1.text.replace(/^\s*(`{3,}|~{3,})\s*/,'').trim();if(SPECIAL.test(info))return false;
    for(let k=l1.number;k<=lz.number;k++){const l=doc.line(k);add(l.from,l.from,C.Decoration.line({class:'cm-cbl'+(k===l1.number?' cm-cbf':'')+(k===lz.number?' cm-cbz':'')}))}
    if(lp&&!selTouches(st,n.from,n.to)){hide(l1.from,l1.to);if(info)add(l1.to,l1.to,C.Decoration.widget({widget:new TagW(info.split(/\s/)[0],info),side:1}));if(lz.number>l1.number&&/^\s*(`{3,}|~{3,})\s*$/.test(lz.text))hide(lz.from,lz.to)}return false}
   if(!lp)return;
   const act=selIn(st,n.from,n.to);
   if(t==='Emphasis'||t==='StrongEmphasis'||t==='Strikethrough'||t==='InlineCode'){if(!act){let c=n.node.firstChild;while(c){if(c.name==='EmphasisMark'||c.name==='StrikethroughMark'||c.name==='CodeMark')hide(c.from,c.to);c=c.nextSibling}}if(t==='InlineCode')add(n.from,n.to,C.Decoration.mark({class:'cm-ic'}))}
   else if(t==='Link'&&!act){const s2=doc.sliceString(n.from,n.to);if(/^!?\[[^\]]*\]\(assets\//.test(s2)||s2.startsWith('!'))return false;const m=s2.match(/^\[([^\]]*)\]\(([^)\s]+)[^)]*\)$/);if(m){hide(n.from,n.from+1);hide(n.from+1+m[1].length,n.to);add(n.from+1,n.from+1+m[1].length,C.Decoration.mark({class:'cm-alink',attributes:{'data-href':m[2]}}))}return false}
   else if(t==='Image'||t==='URL'||t==='Autolink')return false}});
  /* padrões próprios do app */
  const seg=doc.sliceString(from,to);let m;const R=[
   [/!\[([^\]|]*)(?:\|(\d{1,4}))?\]\(assets\/([^)\s]+)(?:\s+"orig:[^"]+")?\)/g,(m,a,z)=>{if(selTouches(st,a,z))return;add(a,z,C.Decoration.replace({widget:new InlW(inl(m[0]),'img'+m[0],'cm-iw-img')}))}],
   [/!\[([^\]|]*)(?:\|(\d{1,4}))?\]\(https:\/\/[^)\s]+\)/g,(m,a,z)=>{if(selTouches(st,a,z))return;add(a,z,C.Decoration.replace({widget:new InlW(inl(m[0]),'img'+m[0],'cm-iw-img')}))}],
   [/(?<!!)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|(?<!!)@\[([^\]|]+)(?:\|([^\]]+))?\]/g,(m,a,z)=>{add(a,z,C.Decoration.mark({class:'cm-wl'}));if(selTouches(st,a,z))return;const tg=(m[1]||m[3]).trim(),lb=m[2]||m[4]||tg,ex=S.notes.some(x=>x.title.toLowerCase()===tg.split('#')[0].trim().toLowerCase())||/^(pasta|folder)\//i.test(tg);
     add(a,z,C.Decoration.replace({widget:new InlW('<a class="wl'+(ex?'':' miss')+'" data-n="'+esc(tg.split('#')[0].replace(/^(pasta|folder)\//i,''))+'"'+(/^(pasta|folder)\//i.test(tg)?' data-f="'+esc(tg.replace(/^(pasta|folder)\//i,''))+'"':'')+(tg.includes('#^')?' data-blk="'+esc(tg.split('#^')[1])+'"':tg.includes('#')?' data-hd="'+esc(tg.split('#')[1])+'"':'')+'>'+esc(lb)+'</a>','wl'+m[0]+ex)}))}],
   [/==([^=\n]+)==/g,(m,a,z)=>{add(a,z,C.Decoration.mark({class:'cm-hlm'}));if(!selIn(st,a,z)){hide(a,a+2);hide(z-2,z)}}],
   [/\[([^\]\n]+)\]\{(size=\d{1,3}|\.(?:small|large|huge|hl-green|hl-blue|hl-pink|hl-orange|tc-red|tc-orange|tc-green|tc-blue|tc-purple|tc-pink|tc-gray))\}/g,(m,a,z)=>{const k=m[2];add(a+1,a+1+m[1].length,C.Decoration.mark(k.startsWith('size=')?{attributes:{style:'font-size:'+Math.min(200,+k.slice(5))+'px'}}:{class:k.slice(1).startsWith('hl-')?'hl '+k.slice(1):k.slice(1).startsWith('tc-')?'tc '+k.slice(1):'sz-'+k.slice(1)}));if(!selIn(st,a,z)){hide(a,a+1);hide(a+1+m[1].length,z)}}],
   [/(^|\s)(#[\p{L}\w-]+)/gu,(m,a,z)=>{const s=a+m[1].length;if(/^#{1,6}$/.test(m[2]))return;add(s,z,C.Decoration.mark({class:'cm-tag',attributes:{'data-t':m[2].slice(1)}}))}],
   [/(?<![\\$\w])\$([^\s$](?:[^$\n]*?[^\s$])?)\$(?![\d$])/g,(m,a,z)=>{if(selTouches(st,a,z))return;add(a,z,C.Decoration.replace({widget:new InlW('<span class="mx" data-tex="'+esc(m[1])+'"></span>','mx'+m[1])}))}],
   [/\[\^([^\]\s]+)\](?!:)/g,(m,a,z)=>{if(selTouches(st,a,z))return;add(a,z,C.Decoration.replace({widget:new InlW('<sup class="fnr"><a data-fn="'+esc(m[1])+'">'+esc(m[1])+'</a></sup>','fn'+m[1])}))}],
   [/(^|[^~])~([^~\s]+)~(?!~)/g,(m,a,z)=>{const s0=a+m[1].length;add(s0+1,z-1,C.Decoration.mark({class:'cm-sub'}));if(!selIn(st,s0,z)){hide(s0,s0+1);hide(z-1,z)}}],
   [/\^([^\^\s\[\]]+)\^/g,(m,a,z)=>{add(a+1,z-1,C.Decoration.mark({class:'cm-sup'}));if(!selIn(st,a,z)){hide(a,a+1);hide(z-1,z)}}],
   [/:([a-z0-9_+-]{1,30}):/g,(m,a,z)=>{const E=window.EMO||{};if(!E[m[1]]||selTouches(st,a,z))return;add(a,z,C.Decoration.replace({widget:new InlW(E[m[1]],'em'+m[1],'cm-emo')}))}],
   [/\s\^([a-z0-9][\w-]{2,15})\s*$/gim,(m,a,z)=>{if(!selTouches(st,a,z))add(a,z,C.Decoration.mark({class:'cm-bid'}))}]];
  if(lp)for(const[re,fn]of R){re.lastIndex=0;while((m=re.exec(seg))){const a=from+m.index,z=a+m[0].length;if(cmInCode(tree,a))continue;fn(m,a,z)}}
  else{const re=/(?<!!)\[\[[^\]]+\]\]|(?<!!)@\[[^\]]+\]/g;while((m=re.exec(seg))){const a=from+m.index;if(!cmInCode(tree,a))add(a,a+m[0].length,C.Decoration.mark({class:'cm-wl'}))}const r2=/(^|\s)(#[\p{L}\w-]+)/gu;while((m=r2.exec(seg))){const a=from+m.index+m[1].length;if(!/^#{1,6}$/.test(m[2])&&!cmInCode(tree,a))add(a,a+m[2].length,C.Decoration.mark({class:'cm-tag'}))}}
 }
 rs.sort((x,y)=>x.from-y.from||x.value.startSide-y.value.startSide);const bf=C.Decoration.set(rs,true);return bf}
function cmInCode(tree,pos){let n=tree.resolveInner(pos,1);while(n){if(n.name==='InlineCode'||n.name==='FencedCode'||n.name==='CodeBlock'||n.name==='CodeText')return true;n=n.parent}return false}
function cmCallStart(doc,num){let k=num;while(k>1&&/^>/.test(doc.line(k-1).text))k--;return/^>\s?\[!\w+\]/.test(doc.line(k).text)}
/* Math Notes no editor: "150 * 12 =" mostra o resultado ao lado */
class MathW extends C.WidgetType{constructor(t){super();this.t=t}eq(o){return o.t===this.t}toDOM(){const s=document.createElement('span');s.className='cm-mres';s.textContent=this.t;return s}ignoreEvent(){return true}}
const mathPlugin=C.ViewPlugin.fromClass(class{constructor(v){this.decorations=this.mk(v)}update(u){if(u.docChanged||u.viewportChanged)this.decorations=this.mk(u.view)}
 mk(v){const b=new C.RangeSetBuilder();try{for(const{from,to}of v.visibleRanges){let ln=v.state.doc.lineAt(from);while(true){const m=ln.text.match(/^\s*(?:[-*]\s+)?([^=`|]+?)\s*=\s*$/);if(m){const r=calc(m[1]);if(r!==null)b.add(ln.to,ln.to,C.Decoration.widget({widget:new MathW(fmt(r)),side:1}))}if(ln.to>=to||ln.number>=v.state.doc.lines)break;ln=v.state.doc.line(ln.number+1)}}}catch(e){}return b.finish()}},{decorations:x=>x.decorations});
const inlinePlugin=C.ViewPlugin.fromClass(class{constructor(v){this.decorations=this.safe(v)}update(u){if(u.docChanged||u.viewportChanged||u.selectionSet||u.transactions.some(t=>t.effects.length)||C.syntaxTree(u.state)!==C.syntaxTree(u.startState))this.decorations=this.safe(u.view)}
 safe(v){try{return inlineDecos(v)}catch(e){console.error(e);return C.Decoration.none}}},{decorations:v=>v.decorations});
const lpComp=new C.Compartment(),wrapComp=new C.Compartment();
function lpExt(){return isLPm()?[blockField,C.EditorView.editorAttributes.of({class:'cm-lpm'})]:[C.EditorView.editorAttributes.of({class:'cm-srcm'})]}
/* ---------- teclado: formatação, atalhos e o seletor @/[[ ---------- */
function wrapSel(v,a,z){z=z??a;const tr=v.state.changeByRange(r=>{
  const doc=v.state.doc,segs=[];
  for(let p=r.from;p<=r.to;){const l=doc.lineAt(p);let f=Math.max(r.from,l.from),t=Math.min(r.to,l.to);
   if(f===l.from&&!r.empty){const m=l.text.match(/^\s*(?:(?:#{1,6}|>)\s?|[-*+]\s\[[ xX]\]\s|[-*+]\s|\d+\.\s)+/);if(m)f=Math.max(f,l.from+m[0].length)}
   if(t>f||r.empty)segs.push([f,Math.max(f,t)]);if(l.to>=r.to)break;p=l.to+1}
  if(!segs.length)segs.push([r.from,r.to]);
  if(segs.length>1){const ch=[];segs.forEach(([f,t])=>{ch.push({from:f,insert:a},{from:t,insert:z})});const k=a.length+z.length;return{changes:ch,range:C.EditorSelection.range(segs[0][0]+a.length,segs[segs.length-1][1]+(segs.length-1)*k+a.length)}}
  const[f,t]=segs[0],tx=v.state.sliceDoc(f,t);
  if(tx.startsWith(a)&&tx.endsWith(z)&&tx.length>=a.length+z.length)return{changes:{from:f,to:t,insert:tx.slice(a.length,tx.length-z.length)},range:C.EditorSelection.range(f,t-a.length-z.length)};
  const b=v.state.sliceDoc(f-a.length,f),e=v.state.sliceDoc(t,t+z.length);if(b===a&&e===z)return{changes:[{from:f-a.length,to:f},{from:t,to:t+z.length}],range:C.EditorSelection.range(f-a.length,t-a.length)};
  return{changes:[{from:f,insert:a},{from:t,insert:z}],range:C.EditorSelection.range(f+a.length,t+a.length)}});v.dispatch(tr,{scrollIntoView:true,userEvent:'input'});v.focus();return true}
function setLinePrefix(v,re,pre){const st=v.state,ch=[],seen=new Set();for(const r of st.selection.ranges){for(let p=r.from;p<=r.to;){const l=st.doc.lineAt(p);if(!seen.has(l.number)){seen.add(l.number);const m=l.text.match(/^(\s*)(#{1,6}\s|>\s?\[!\w+\]\s?|>\s?|[-*+]\s\[[ xX]\]\s|[-*+]\s|\d+\.\s)?/);const cur2=m[2]||'';const nw=cur2===pre?'':pre;ch.push({from:l.from+m[1].length,to:l.from+m[1].length+cur2.length,insert:nw})}p=l.to+1}}
 v.dispatch({changes:ch,userEvent:'input'});v.focus();return true}
window.cmCmd=function(c){if(!V)return false;const v=V;
 const map={b:()=>wrapSel(v,'**'),i:()=>wrapSel(v,'*'),s:()=>wrapSel(v,'~~'),mk:()=>wrapSel(v,'=='),cd:()=>wrapSel(v,'`'),
  h1:()=>setLinePrefix(v,0,'# '),h2:()=>setLinePrefix(v,0,'## '),h3:()=>setLinePrefix(v,0,'### '),q:()=>setLinePrefix(v,0,'> '),ul:()=>setLinePrefix(v,0,'- '),ck:()=>setLinePrefix(v,0,'- [ ] '),
  lk:()=>{const r=v.state.selection.main,t=v.state.sliceDoc(r.from,r.to);v.dispatch({changes:{from:r.from,to:r.to,insert:'[['+t+']]'},selection:{anchor:r.from+2+t.length},userEvent:'input'});v.focus();return true},
  x:()=>{const r=v.state.selection.main,t=v.state.sliceDoc(r.from,r.to).replace(/\*\*|==|~~|`|(?<!\w)\*(?!\s)|\[([^\]]+)\]\{[^}]+\}/g,(m,a)=>a||'');v.dispatch({changes:{from:r.from,to:r.to,insert:t},userEvent:'input'});v.focus();return true}};
 if(c.startsWith('blk:')){const k=c.slice(4),P={title:'# ',heading:'## ',sub:'### ',text:'',high:'> [!tip] ',callout:'> [!basic] ',check:'- [ ] ',bullet:'- ',num:'1. ',toggle:'> [!note]- ',toggleh:'## ',toggles:'### '};return setLinePrefix(v,0,P[k]??'')}
 if(c.startsWith('hl:')){const k=c.slice(3);return k==='yellow'?wrapSel(v,'=='):k==='none'?map.x():wrapSel(v,'[',']{.hl-'+k+'}')}
 if(c.startsWith('tc:')){const k=c.slice(3);return k==='none'?map.x():wrapSel(v,'[',']{.tc-'+k+'}')}
 if(c.startsWith('sz:')){let z=c.slice(3);const inp=$('#szi');if(z==='+'||z==='-'){z=Math.max(6,Math.min(200,(+inp.value||16)+(z==='+'?2:-2)));inp.value=z}if(z==='normal')return map.x();if(/^\d+$/.test(String(z))){inp.value=z;return window.szWrap?szWrap(v,z):wrapSel(v,'[',']{size='+z+'}')}return false}
 const f=map[c];return f?f():false};
/* ---------- alinhamento e recuo por linha (guardado como comentário HTML no fim da linha: <!--al:c--> <!--in:2-->) ---------- */
const ALRE=/((?:\s*<!--(?:al|in):\w-->)+)\s*$/;
const alParse=tx=>{if(tx.indexOf('<!--')<0)return null;const m=tx.match(ALRE);if(!m)return null;const al=(m[1].match(/<!--al:([lcrj])-->/)||[])[1]||'',ind=Math.min(6,+((m[1].match(/<!--in:(\d)-->/)||[])[1]||0));return{from:m.index,al,ind,mk:m[0].trim()}};
const alOk=(st,l)=>!(/^\s*(```|~~~)/.test(l.text)||/^\s*\|/.test(l.text)||cmInCode(C.syntaxTree(st),l.from));
const alField=C.StateField.define({create:st=>alDecos(st),update:(v,tr)=>tr.docChanged||C.syntaxTree(tr.state)!==C.syntaxTree(tr.startState)?alDecos(tr.state):v,provide:f=>C.EditorView.decorations.from(f)});
function alDecos(st){const r=[],doc=st.doc;for(let i=1;i<=doc.lines;i++){const l=doc.line(i);if(l.text.indexOf('<!--')<0)continue;const p=alParse(l.text);if(!p||!alOk(st,l))continue;
 const cls=(p.al?'cm-al-'+p.al:'')+(p.ind?' cm-in-'+p.ind:'');if(cls)r.push(C.Decoration.line({class:cls}).range(l.from));r.push(C.Decoration.mark({class:'cm-almk'}).range(l.from+p.from,l.to))}
 return C.Decoration.set(r,true)}
function alLines(v){const st=v.state,seen=new Set(),out=[];for(const r of st.selection.ranges){const a=st.doc.lineAt(r.from).number,b=st.doc.lineAt(r.to).number;for(let i=a;i<=b;i++)if(!seen.has(i)){seen.add(i);out.push(st.doc.line(i))}}return out}
function alSet(v,fn){const st=v.state,ch=[];for(const l of alLines(v)){if(!alOk(st,l))continue;const p=alParse(l.text),base=p?l.text.slice(0,p.from):l.text.replace(/\s+$/,'');if(!base.trim())continue;const nx=fn(p||{al:'',ind:0});
  const mk=(nx.al?'<!--al:'+nx.al+'-->':'')+(nx.ind?'<!--in:'+nx.ind+'-->':''),from=l.from+base.length,old=l.text.slice(base.length);if(old===(mk?' '+mk:''))continue;ch.push({from,to:l.to,insert:mk?' '+mk:''})}
 if(ch.length)v.dispatch({changes:ch,userEvent:'input'});v.focus();return true}
const alList=l=>/^\s*([-*+]|\d+[.)])\s/.test(l.text);
function alTab(v,d){const st=v.state,ls=alLines(v);if(ls.some(l=>alList(l)||!alOk(st,l)))return false;alSet(v,p=>({al:p.al,ind:Math.max(0,Math.min(6,p.ind+d))}));return true}
const alSnap=C.EditorView.updateListener.of(u=>{if(!(u.selectionSet||u.docChanged)||!isLPm())return;const st=u.state;let fix=null;
 for(const r of st.selection.ranges){if(!r.empty)continue;const l=st.doc.lineAt(r.head),p=alParse(l.text);if(p&&r.head>l.from+p.from&&alOk(st,l)){fix=l.from+p.from;break}}
 if(fix!=null){const v=u.view;queueMicrotask(()=>{try{const s2=v.state;if(s2.selection.ranges.length===1&&s2.selection.main.empty){v.dispatch({selection:{anchor:fix}})}}catch(e){}})}});
const alExt=[alField,alSnap];
window.__alSet=alSet;
const keys=C.keymap.of([
 {key:'Mod-b',run:v=>wrapSel(v,'**')},{key:'Mod-i',run:v=>wrapSel(v,'*')},{key:'Mod-Shift-x',run:v=>wrapSel(v,'~~')},{key:'Mod-e',run:v=>wrapSel(v,'`')},{key:'Mod-Shift-h',run:v=>wrapSel(v,'==')},
 {key:'Mod-l',run:v=>setLinePrefix(v,0,'- [ ] ')},{key:'Mod-1',run:v=>setLinePrefix(v,0,'# ')},{key:'Mod-2',run:v=>setLinePrefix(v,0,'## ')},{key:'Mod-3',run:v=>setLinePrefix(v,0,'### ')},{key:'Mod-0',run:v=>setLinePrefix(v,0,'')},
 {key:'Tab',run:v=>alTab(v,1)},{key:'Shift-Tab',run:v=>alTab(v,-1)},{key:'Mod-Shift-l',run:v=>alSet(v,p=>({al:'',ind:p.ind}))},{key:'Mod-Shift-e',run:v=>alSet(v,p=>({al:'c',ind:p.ind}))},{key:'Mod-Shift-r',run:v=>alSet(v,p=>({al:'r',ind:p.ind}))},
 {key:'Enter',run:v=>{const st=v.state,r=st.selection.main;if(!r.empty)return false;const l=st.doc.lineAt(r.head),p=alParse(l.text);if(!p||!alOk(st,l)||r.head>l.from+p.from+0&&r.head>l.to)return false;const ind=l.text.match(/^\s*/)[0],at=Math.min(r.head,l.from+p.from);const ins=' '+p.mk+'\n'+ind;v.dispatch({changes:{from:at,insert:ins},selection:{anchor:at+ins.length},userEvent:'input'});return true}}]);
const pkKeys=C.EditorView.domEventHandlers({keydown(e,v){if(typeof PK!=='undefined'&&PK.on&&['ArrowUp','ArrowDown','Enter','Tab','Escape'].includes(e.key)){const ev=new KeyboardEvent('keydown',{key:e.key,code:e.code,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,metaKey:e.metaKey,bubbles:true,cancelable:true});ED.dispatchEvent(ev);if(ev.defaultPrevented){e.preventDefault();return true}}return false},
 paste(e){const f=[...(e.clipboardData&&e.clipboardData.files||[])];const h=e.clipboardData&&e.clipboardData.getData('text/html');if(f.length||(h&&/<(h[1-6]|ul|ol|table|li|strong|b|a)\b/i.test(h))){const ev=new ClipboardEvent('paste',{clipboardData:e.clipboardData,bubbles:true,cancelable:true});ED.dispatchEvent(ev);if(ev.defaultPrevented){e.preventDefault();return true}}return false},
 drop(e){const f=[...(e.dataTransfer&&e.dataTransfer.files||[])];if(f.length){e.preventDefault();f.forEach(x=>{try{attach(x)}catch(er){}});return true}return false},
 mousedown(e,v){const t=e.target;if(t.classList&&t.classList.contains('cm-ck')){e.preventDefault();const p=+t.dataset.cpos,ch=v.state.sliceDoc(p,p+1);v.dispatch({changes:{from:p,to:p+1,insert:ch===' '?'x':' '},userEvent:'input'});return true}
  const a=t.closest&&t.closest('.cm-alink');if(a&&isLPm()&&!e.shiftKey){e.preventDefault();const u=String(a.dataset.href||'').trim();if(/^(https?:|mailto:)/i.test(u))window.open(u,'_blank','noopener,noreferrer');return true}
  if(t.closest&&t.closest('.cm-srcb')){e.preventDefault();const blk=t.closest('.cm-blk');const p=v.posAtDOM(blk);v.dispatch({selection:{anchor:Math.min(v.state.doc.length,v.state.doc.lineAt(p).to)},scrollIntoView:true});v.focus();return true}
  if(t.closest&&t.closest('.cm-tag')&&(e.ctrlKey||e.metaKey||isLPm())&&isLPm()){const tg=t.closest('.cm-tag').textContent.replace(/^#/,'');if(e.ctrlKey||e.metaKey){e.preventDefault();$('#q').value='#'+tg;go({t:'q',q:'#'+tg});return true}}
  return false}});
/* ---------- sincronização com o textarea antigo (compatibilidade) ---------- */
function edSel(a,b){try{TAP.setSelectionRange.call(ED,a,b)}catch(e){}}
function pushToEd(tr){const doc=V.state.doc.toString();MUTE++;try{VD.set.call(ED,doc);const r=V.state.selection.main;edSel(r.from,r.to)}finally{MUTE--}
 let data=null,it='insertText';if(tr){tr.changes.iterChanges((a,b,c,d,ins)=>{const s=ins.toString();if(s.length<=2)data=s;if(s.includes('\n'))it='insertLineBreak';if(!s&&b>a)it='deleteContentBackward'})}
 const ev=new InputEvent('input',{bubbles:true,data,inputType:it});ED.dispatchEvent(ev)}
const listener=C.EditorView.updateListener.of(u=>{if(u.selectionSet&&!u.docChanged&&window.HIDR&&HIDR.length){const h=u.state.selection.main.head,o=u.startState.selection.main.head,doc=u.state.doc,hit=u.state.selection.main.empty&&HIDR.find(([a,b])=>h>=a&&h<=b);if(hit){const[a,b]=hit;queueMicrotask(()=>{const v=u.view,d=v.state.doc;if(o>b&&a>0){v.dispatch({selection:{anchor:d.lineAt(a-1).to}})}else if(b<d.length){v.dispatch({selection:{anchor:Math.min(d.length,b+1)}})}else{v.dispatch({changes:{from:b,insert:'\n'},selection:{anchor:b+1}})}})}}if(u.docChanged&&!u.transactions.some(t=>t.annotation(shimA))){const tr=u.transactions[u.transactions.length-1];queueMicrotask(()=>pushToEd(tr))}
 else if(u.selectionSet){const r=u.state.selection.main;edSel(r.from,r.to)}
 if(u.selectionSet||u.docChanged)queueMicrotask(()=>{try{if(typeof PK!=='undefined'&&PK.on)pkScan()}catch(e){}})});
function fromEd(useSel){if(!V||MUTE)return;const v=VD.get.call(ED),n=cur();
 if(!n||NOTE!==n.id){NOTE=n?n.id:null;V.setState(mkState(v));return}
 const d=V.state.doc.toString();if(d===v){if(useSel)selFromEd();return}let a=0;const ml=Math.min(d.length,v.length);while(a<ml&&d.charCodeAt(a)===v.charCodeAt(a))a++;let z=0;while(z<ml-a&&d.charCodeAt(d.length-1-z)===v.charCodeAt(v.length-1-z))z++;
 const s=Math.min(ED.selectionStart,v.length),e=Math.min(ED.selectionEnd,v.length);const tr={changes:{from:a,to:d.length-z,insert:v.slice(a,v.length-z)},annotations:shimA.of(true)};if(useSel)tr.selection={anchor:s,head:e};V.dispatch(tr)}
function selFromEd(){if(!V)return;const len=V.state.doc.length,s=Math.min(ED.selectionStart,len),e=Math.min(ED.selectionEnd,len);V.dispatch({selection:{anchor:s,head:e},scrollIntoView:true,annotations:shimA.of(true)})}
Object.defineProperty(ED,'value',{configurable:true,get(){return VD.get.call(ED)},set(x){VD.set.call(ED,x);if(!MUTE)fromEd(false)}});
ED.setRangeText=function(){TAP.setRangeText.apply(ED,arguments);if(!MUTE)fromEd(true)};
ED.setSelectionRange=function(a,b,d){TAP.setSelectionRange.call(ED,a,b,d);if(!MUTE)selFromEd()};
ED.focus=function(){if(V&&document.body.dataset.m!=='read')V.focus();else HTMLElement.prototype.focus.call(ED)};
Object.defineProperty(ED,'scrollTop',{configurable:true,get(){return V?V.scrollDOM.scrollTop:0},set(x){}});
window.caretXY=function(){if(!V)return[20,80];const c=V.coordsAtPos(V.state.selection.main.head);return c?[c.left,c.bottom]:[20,80]};
caretXY=window.caretXY;
/* ---------- montar ---------- */
function mkState(doc){return C.EditorState.create({doc,extensions:[C.history(),C.drawSelection(),C.dropCursor(),C.indentOnInput(),C.bracketMatching(),C.closeBrackets(),C.highlightSpecialChars(),
 C.markdown({base:C.markdownLanguage,codeLanguages:C.codeLanguages,addKeymap:true}),C.syntaxHighlighting(mdHL),C.syntaxHighlighting(C.classHighlighter),
 C.Prec.highest(pkKeys),C.Prec.high(keys),C.keymap.of([...C.closeBracketsKeymap,...C.defaultKeymap,...C.historyKeymap,C.indentWithTab]),
 alExt,mathPlugin,C.EditorView.lineWrapping,C.placeholder('Comece a escrever… use # para títulos, - [ ] para tarefas, [[ para ligar notas'),
 C.EditorView.contentAttributes.of({spellcheck:'true',autocorrect:'on',autocapitalize:'sentences','aria-label':'Editor da nota'}),
 inlinePlugin,lpComp.of(lpExt()),listener]})}
V=new C.EditorView({state:mkState(VD.get.call(ED)),parent:wrap});V.contentDOM.classList.add('cmw-c');NOTE=curId;
window.cmRefresh=()=>{if(!V)return;V.dispatch({effects:lpComp.reconfigure(lpExt())})};
/* renderPV: no modo Escrita o editor é a própria visualização */
const _renderPV10=renderPV;renderPV=function(){const n=cur();if(V&&n){if(NOTE!==n.id||V.state.doc.toString()!==n.body){MUTE++;try{VD.set.call(ED,n.body)}finally{MUTE--}fromEd()}}
 if(isLPm()&&!isLk(n)){document.body.classList.remove('lkd');if(V)V.requestMeasure();try{roApply()}catch(e){}return}_renderPV10.apply(this,arguments)};
const _modeChanged=modeChanged;modeChanged=function(){cmRefresh();_modeChanged.apply(this,arguments);if(isLPm()&&V){V.requestMeasure();setTimeout(()=>V.focus(),0)}};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#bar [data-m]');if(t)setTimeout(()=>{cmRefresh();if(V)V.requestMeasure()},0)});
/* realce de código na Leitura (mesmas cores do editor) */
window.hlCode=function(root){(root||document).querySelectorAll('.cb pre code:not(.hl), pre>code:not(.hl)').forEach(el=>{const cls=(el.className.match(/lang(?:uage)?-([\w+#-]+)/)||[])[1]||(el.closest('.cb')&&(el.closest('.cb').dataset.lang||''))||'';
 const ld=C.LanguageDescription.matchLanguageName(C.codeLanguages,cls,true);el.classList.add('hl');if(!ld||!ld.support)return;try{const code=el.textContent,tree=ld.support.language.parser.parse(code);let out='',pos=0;
  C.highlightTree(tree,C.classHighlighter,(a,z,c)=>{if(a>pos)out+=esc(code.slice(pos,a));out+='<span class="'+c+'">'+esc(code.slice(a,z))+'</span>';pos=z});out+=esc(code.slice(pos));el.innerHTML=out}catch(x){}})};
const _hydrate10=hydrate;hydrate=function(){_hydrate10.apply(this,arguments);try{hlCode($('#pv'))}catch(e){}};
})();
/*NEW10-END*/


document.addEventListener('mousedown',e=>{const t=e.target;if(!t.closest||!t.closest('#cmw'))return;const v=window.cmView&&cmView();if(!v)return;
 if(t.classList.contains('cm-ck')){e.preventDefault();e.stopPropagation();let p;try{p=v.posAtDOM(t)}catch(x){return}const l=v.state.doc.lineAt(p),m=l.text.match(/^(\s*(?:[-*+]|\d+[.)])\s\[)( |x|X)\]/);if(!m)return;const at=l.from+m[1].length;v.dispatch({changes:{from:at,to:at+1,insert:m[2]===' '?'x':' '},userEvent:'input'});return}
 const sb=t.closest('.cm-srcb');if(sb){e.preventDefault();e.stopPropagation();const blk=sb.closest('.cm-blk');let p;try{p=v.posAtDOM(blk)}catch(x){return}window.REVA=v.state.doc.lineAt(p).from;v.dispatch({selection:{anchor:v.state.doc.lineAt(p).to},scrollIntoView:true});v.focus()}},true);
/*_ownmark*/['pointerdown','keydown','input','change','wheel'].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target,b=t&&t.closest&&t.closest('#cmw .cm-blk');if(b&&t.closest('.dc,.cnvv,.pdfb'))b._own=Date.now()},true));
/* barra de formatação agindo no Markdown */
const _cmd10=cmd;cmd=function(c){if(window.cmView&&cmView()&&!c.startsWith('menu:')&&!c.startsWith('blk:')){document.querySelectorAll('#ft .tm').forEach(x=>x.hidden=true);if(cmCmd(c))return}return _cmd10.apply(this,arguments)};
/* NEW11: explorador em árvore (estilo Obsidian) + correções de celular */
const MOB=/Android|iPhone|iPad/i.test(navigator.userAgent);
let FEXP=new Set();try{FEXP=new Set(JSON.parse(localStorage.getItem('ln:fexp')||'[]'))}catch(e){}
const fexpSave=()=>{try{localStorage.setItem('ln:fexp',JSON.stringify([...FEXP]))}catch(e){}};
const TRI='<svg class="tri" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
const FIC='<svg class="fic" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
const NIC='<svg class="fic" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>';
let notesIn=f=>S.notes.filter(n=>(n.folder||'')===f).sort((a,b)=>a.title.localeCompare(b.title,undefined,{numeric:true}));
function noteRow(n,dp){const c=cur(),on=view.t==='n'&&c&&c.id===n.id,ic=typeof icOf==='function'&&icOf(n);
 return'<div class="it tn'+(on?' on':'')+'" draggable="true" data-id="'+n.id+'" style="padding-left:'+(10+16*dp)+'px" title="'+esc(n.title)+'">'+(ic?'<i class="nic2">'+esc(ic)+'</i>':NIC)+'<span class="u">'+esc(n.title||'Sem título')+'</span></div>'}
treeHTML=function(par,dp){return kids(par).map(f=>{const ns=notesIn(f),sub=kids(f),open=FEXP.has(f),n=S.notes.filter(x=>inF(x,f)).length,has=ns.length||sub.length;
 return'<div class="tf'+(open?' open':'')+'"><div class="it fr'+(view.t==='f'&&view.f===f?' on':'')+'" data-f="'+esc(f)+'" data-fd="'+esc(f)+'" draggable="true" style="padding-left:'+(4+16*dp)+'px">'+
 '<button class="fco" data-ft="'+esc(f)+'" aria-label="Expandir ou recolher"'+(has?'':' style="visibility:hidden"')+'>'+TRI+'</button>'+(FCLR[f]?'<i class="fdot" style="background:'+FCLR[f]+'"></i>':FIC)+'<span class="u">'+esc(basn(f))+'</span>'+
 (FEDIT?'<span class="fmvs">'+[['up','↑','Subir'],['dn','↓','Descer'],['in','→','Tornar subpasta da anterior'],['out','←','Tirar da pasta-mãe']].map(a=>'<button class="fmv" data-mv="'+a[0]+'|'+esc(f)+'" title="'+a[2]+'" aria-label="'+a[2]+'">'+a[1]+'</button>').join('')+'</span>':'')+
 '<small>'+n+'</small><button class="fnn" data-fnn="'+esc(f)+'" title="Nova nota nesta pasta" aria-label="Nova nota nesta pasta">+</button><button class="fx" data-fx="'+esc(f)+'" aria-label="Opções da pasta">⋯</button></div>'+
 (open?'<div class="tch">'+treeHTML(f,dp+1)+ns.map(x=>noteRow(x,dp+1)).join('')+'</div>':'')+'</div>'}).join('')+(par===''?notesIn('').map(x=>noteRow(x,0)).join(''):'')};
const rs11=renderSB;renderSB=function(){const c=cur();if(c&&c.folder&&c.id!==window.__fexpId){window.__fexpId=c.id;let p='';c.folder.split('/').forEach(s=>{p=p?p+'/'+s:s;FEXP.add(p)})}rs11();
 const h=document.querySelector('#s-fl h4');if(h&&!h.querySelector('.ftb'))h.insertAdjacentHTML('beforeend','<span class="ftb"><button data-tb="nn" title="Nova nota" aria-label="Nova nota">'+NIC+'</button><button data-tb="nf" title="Nova pasta" aria-label="Nova pasta">'+FIC+'</button><button data-tb="col" title="Recolher tudo" aria-label="Recolher tudo"><svg class="fic" viewBox="0 0 24 24"><path d="M7 15l5-5 5 5"/></svg></button></span>');
 const on=document.querySelector('#fl .tn.on');if(on&&on.scrollIntoViewIfNeeded)on.scrollIntoViewIfNeeded(false)};
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;let a;
 if(a=t.closest('[data-ft]')){e.stopImmediatePropagation();const f=a.dataset.ft;FEXP.has(f)?FEXP.delete(f):FEXP.add(f);fexpSave();renderSB();return}
 if(a=t.closest('[data-fnn]')){e.stopImmediatePropagation();const f=a.dataset.fnn;FEXP.add(f);fexpSave();newNote(f);return}
 if((a=t.closest('.ftb [data-tb]'))&&a.dataset.tb!=='sort'){e.stopImmediatePropagation();const k=a.dataset.tb;if(k==='nn')newNote(cur()&&cur().folder||'');else if(k==='nf'){const i=$('#nf');i.focus();i.scrollIntoView({block:'nearest'})}else{FEXP.clear();fexpSave();renderSB()}return}
 if((a=t.closest('#fl .it.fr'))&&!t.closest('.fx,.fmv,.fmvs,.fnn')){e.stopImmediatePropagation();const f=a.dataset.f;if(document.body.classList.contains('mlib')&&t.closest('.u')){go({t:'f',f});return}FEXP.has(f)?FEXP.delete(f):FEXP.add(f);fexpSave();renderSB()}},true);
(function(){const s=$('#sb .srch'),f=$('#s-fl');if(s&&f)s.after(f);const h=f&&f.querySelector('.sec-t');if(h)h.textContent='Arquivos'})();
(function(){let m='view';try{m=localStorage.getItem('ln:mode')||'view'}catch(e){}if(!['split','view','read'].includes(m))m='view';document.body.dataset.m=m;setTimeout(()=>{try{modeChanged()}catch(e){console.error(e)}},0);
 const mark=()=>document.querySelectorAll('#bar [data-m]').forEach(x=>x.classList.toggle('on',x.dataset.m===document.body.dataset.m));mark();
 const mc=modeChanged;modeChanged=function(){const r=mc.apply(this,arguments);try{localStorage.setItem('ln:mode',document.body.dataset.m)}catch(e){}mark();return r}})();
/* menu de contexto (botão direito / toque longo) em notas da árvore */
document.addEventListener('contextmenu',e=>{const r=e.target.closest&&e.target.closest('#fl .tn');if(!r)return;e.preventDefault();const id=r.dataset.id,m=$('#xm');
 m.innerHTML='<button data-tx="open">Abrir</button><button data-tx="side">Abrir ao lado</button><button data-tx="ren">Renomear</button><button data-tx="dup">Duplicar</button><hr><button data-tx="del" style="color:#e5484d">Excluir</button>';m.dataset.nid=id;
 m.style.left=Math.min(e.clientX,innerWidth-220)+'px';m.style.top=Math.min(e.clientY,innerHeight-220)+'px';m.hidden=false});
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#xm [data-tx]');if(!b)return;e.stopImmediatePropagation();const m=$('#xm'),id=m.dataset.nid,n=S.notes.find(x=>x.id===id);m.hidden=true;if(!n)return;
 const k=b.dataset.tx;if(k==='open')openId(id);else if(k==='side'){if(typeof sideOpen==='function')sideOpen(id)}
 else if(k==='ren'){const v=(await askText('Novo nome da nota',n.title));if(v&&v.trim()&&v.trim()!==n.title){const old=n.title;n.title=v.trim();n.updated=now();if(typeof relink==='function')relink(old,n.title);persistNew(n);save();if(id===curId)show();renderSB()}}
 else if(k==='dup'){const c=mk(n.title+' (cópia)',n.folder,n.body);c.props={...(n.props||{})};S.notes.unshift(c);persistNew(c);save();renderSB();toast('Nota duplicada')}
 else if(k==='del'){if(!(await askConfirm('Mover "'+n.title+'" para a lixeira?')))return;trash(n);if(FH)fsDel(id);if(TA)inv('delete_note',{id});S.notes=S.notes.filter(x=>x.id!==id);save();if(id===curId)go({t:'all'});else renderSB();toast('Nota na lixeira','Desfazer',()=>{restoreNote(id);save();renderSB()})}},true);
/* gaveta no celular: camada escura de verdade, bloqueia toques na nota */
(function(){const ov=document.createElement('div');ov.id='sbov';const sb=$('#sb'),mn=$('#mn');sb.parentNode.insertBefore(ov,sb);
 const sync=()=>{const o=sb.classList.contains('open')&&innerWidth<=760;document.body.classList.toggle('sbo',o);if(mn){if(o)mn.setAttribute('inert','');else mn.removeAttribute('inert')}
  if(o&&!sync.was){const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('#mn')){ae.blur();const s=getSelection&&getSelection();if(s)s.removeAllRanges()}}sync.was=o};
 new MutationObserver(sync).observe(sb,{attributes:true,attributeFilter:['class']});addEventListener('resize',sync);
 const close=e=>{e.preventDefault();e.stopPropagation();sb.classList.remove('open')};ov.addEventListener('pointerdown',close);ov.addEventListener('click',close);
 let x0=null;sb.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});sb.addEventListener('touchend',e=>{if(x0!==null&&x0-e.changedTouches[0].clientX>70)sb.classList.remove('open');x0=null},{passive:true});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&sb.classList.contains('open'))sb.classList.remove('open')});sync()})();

/* NEW12: modos de edição como no Joplin (chave Markdown/Texto rico, layout Editor/Dividido/Visualização) + botão Leitura */
(function(){const B=document.body,grp=document.querySelector('#bar .grp'),seg=document.querySelector('#bar .seg2');if(!grp)return;if(seg)seg.style.display='none';
 const ic={md:'<svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M6 15V9l2.5 3L11 9v6M15.5 9v6M13.5 13l2 2 2-2"/></svg>',
  rt:'<svg viewBox="0 0 24 24"><path d="M4 7V5h11v2M9.5 5v14M7.5 19h4M14 12h6M17 12v7M15.5 19h3"/></svg>',
  ed:'<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7 9h10M7 12h10M7 15h6"/></svg>',
  sp:'<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M12 4.5v15M6 9h3.5M6 12h3.5M14.5 9h3.5M14.5 12h3.5"/></svg>',
  vw:'<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7 9h10M7 12h7"/><circle cx="16" cy="15.5" r="1.6"/></svg>',
  rd:'<svg viewBox="0 0 24 24"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>'};
 const w=document.createElement('span');w.className='jmode';
 w.innerHTML='<span class="jsw" role="group" aria-label="Editor"><button data-jm="md" title="Editor Markdown">'+ic.md+'<span>Markdown</span></button><button data-jm="rt" title="Editor de texto rico (escrita)">'+ic.rt+'<span>Texto rico</span></button></span>'+
  '<button class="jbtn" id="jly" title="Alternar layout do editor"></button><button class="jbtn" id="jrd" title="Modo leitura">'+ic.rd+'<span>Leitura</span></button>';
 (seg||grp).appendChild(w);
 const g=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},p=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 let LAST=g('ln:jlast','view');if(!['split','view'].includes(LAST))LAST='view';
 const setM=m=>{B.dataset.m=m;modeChanged()};
 const lay=()=>B.dataset.m==='read'&&g('ln:jlv','')==='1'?'vw':B.classList.contains('pvmin')?'ed':'sp';
 const setLay=l=>{if(l==='vw'){p('ln:jlv','1');setM('read');return}p('ln:jlv','0');p('ln:pvmin',l==='ed'?'1':'0');uiFlags();setM('split')};
 window.jSync=function(){const m=B.dataset.m,rd=m==='read',reader=rd&&g('ln:jlv','')!=='1',edMd=m==='split'||(rd&&g('ln:jlv','')==='1');
  if(m==='split'||m==='view'){LAST=m;p('ln:jlast',m)}
  w.querySelector('[data-jm="md"]').classList.toggle('on',edMd||(reader&&LAST==='split'));w.querySelector('[data-jm="rt"]').classList.toggle('on',m==='view');
  const l=$('#jly'),L=lay(),nm={ed:'Só editor',sp:'Dividido',vw:'Só visualização'};l.innerHTML=ic[L]+'<span>'+nm[L]+'</span>';l.hidden=!edMd;l.title='Layout: '+nm[L]+' (clique para alternar)';
  $('#jrd').classList.toggle('on',reader);B.classList.toggle('jmd',edMd);B.classList.toggle('jrt',m==='view')};
 w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
  if(b.dataset.jm==='md'){p('ln:jlv','0');setM('split')}
  else if(b.dataset.jm==='rt'){p('ln:jlv','0');setM('view')}
  else if(b.id==='jly'){const L=lay();setLay(L==='sp'?'ed':L==='ed'?'vw':'sp')}
  else if(b.id==='jrd'){if(B.dataset.m==='read'&&g('ln:jlv','')!=='1')setM(LAST);else{p('ln:jlv','0');setM('read')}}
  jSync()});
 const mc=modeChanged;modeChanged=function(){const r=mc.apply(this,arguments);try{jSync()}catch(x){}return r};
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#pvt'))setTimeout(jSync,0)});
 setTimeout(jSync,0)})();
/* barra de ferramentas estilo Joplin (ícones) */
(function(){const ft=$('#ft');if(!ft)return;const ico=(d,t,c)=>'<button data-c="'+c+'" title="'+t+'" aria-label="'+t+'" class="ji"><svg viewBox="0 0 24 24">'+d+'</svg></button>';
 const h='<i class="sp"></i>'+ico('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>','Link [[nota]]','lk')+
  ico('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>','Lista com marcadores','ul')+
  ico('<path d="M10 6h10M10 12h10M10 18h10M4 5h1.5v4M4 9h3M4 14.5a1.5 1.5 0 0 1 3 0c0 1.2-3 2-3 3.5h3"/>','Lista numerada','ol')+
  ico('<rect x="3.5" y="4" width="6" height="6" rx="1.2"/><path d="M5 7l1.2 1.2L8.3 6M13 7h8M3.5 14h6v6h-6zM13 17h8"/>','Lista de tarefas','ck')+
  ico('<path d="M5 6v12M13 6v12M5 12h8M17 10l2-1.5V18"/>','Título','h2')+
  ico('<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>','Citação','q')+
  ico('<path d="M3 12h18"/>','Linha horizontal','hr')+
  ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>','Inserir data e hora','tm')+
  ico('<path d="M20 11.5l-8.3 8.3a5 5 0 0 1-7-7l8.3-8.3a3.3 3.3 0 0 1 4.7 4.7l-8.3 8.3a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/>','Anexar arquivo','att');
 const ref=ft.querySelector('[data-c="lk"]');if(ref){ref.remove()}const x=ft.querySelector('[data-c="x"]');(x||ft.querySelector('#ftm')).insertAdjacentHTML(x?'afterend':'beforebegin',h)})();
const _cmd12=cmd;cmd=function(c){const v=window.cmView&&cmView();
 if(c==='att'){$('#fi').click();return}
 if(v&&(c==='ol'||c==='hr'||c==='tm')){if(c==='ol')return cmCmd('blk:num');const r=v.state.selection.main,d=new Date(),pad=n=>String(n).padStart(2,'0');
  let ins=c==='tm'?pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()+' '+pad(d.getHours())+':'+pad(d.getMinutes()):'---';
  if(c==='hr'){const ln=v.state.doc.lineAt(r.from);ins=(ln.text.trim()&&r.from===ln.to?'\n\n':r.from>ln.from?'\n':'')+'---\n'}
  v.dispatch({changes:{from:r.from,to:r.to,insert:ins},selection:{anchor:r.from+ins.length},userEvent:'input'});v.focus();return}
 return _cmd12.apply(this,arguments)};
/* rolagem sincronizada editor ⇄ visualização (modo dividido) */
(function(){let lock=0,tm;const pv=$('#pv');const sc=()=>window.cmView&&cmView()&&cmView().scrollDOM;
 const fr=el=>{const m=el.scrollHeight-el.clientHeight;return m>0?el.scrollTop/m:0},to=(el,f)=>{el.scrollTop=f*(el.scrollHeight-el.clientHeight)};
 const go=(a,b)=>{if((typeof ST!=='undefined'&&ST.syncScroll===false)||document.body.dataset.m!=='split'||document.body.classList.contains('pvmin')||lock)return;lock=1;to(b,fr(a));clearTimeout(tm);tm=setTimeout(()=>lock=0,60)};
 const hook=()=>{const s=sc();if(!s){setTimeout(hook,300);return}s.addEventListener('scroll',()=>go(s,pv),{passive:true});pv.addEventListener('scroll',()=>go(pv,s),{passive:true})};hook()})();

window.HDR21=1;window.TD21=1;
/* NEW13: menus no celular viram painel inferior com barra de fechar; cabeçalho some ao rolar (como Obsidian/Joplin) */
(function(){const mq=matchMedia('(max-width:760px)'),B=document.body;
 const ttl=p=>{const t=document.querySelector('[data-pop="'+p.id+'"]');return(t&&(t.getAttribute('title')||t.getAttribute('aria-label')||t.textContent.trim()))||'Menu'};
 const sync=()=>{const open=[...document.querySelectorAll('.pop')].filter(p=>!p.hidden&&p.id!=='ex');B.classList.toggle('popo',mq.matches&&open.length>0);
  if(mq.matches)open.forEach(p=>{if(!p.querySelector(':scope>.popx')){p.insertAdjacentHTML('afterbegin','<div class="popx"><b></b><button class="popxb" aria-label="Fechar">✕</button></div>')}p.querySelector(':scope>.popx b').textContent=ttl(p)})};
 new MutationObserver(sync).observe(B,{subtree:true,attributes:true,attributeFilter:['hidden']});mq.addEventListener('change',sync);
 const shut=e=>{if(!B.classList.contains('popo'))return;const t=e.target;if(t.closest&&(t.closest('.pop:not([hidden])')||t.closest('[data-pop]')))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(e.type==='click')document.querySelectorAll('.pop').forEach(p=>p.hidden=true)};
 ['pointerdown','mousedown','touchstart','click'].forEach(t=>addEventListener(t,shut,{capture:true,passive:false}));
 /* cabeçalho que sobe com o texto */
 let last=new WeakMap(),acc=0;const HS=['#tabs','#cv','#bar','#pr'];
 const onS=e=>{if(window.HDR21||!mq.matches||B.classList.contains('stnohdr'))return;const el=e.target;if(!(el instanceof Element))return;if(!el.closest('#mn'))return;const y=el.scrollTop,p=last.get(el)??y;last.set(el,y);const d=y-p;
  if(y<24){B.classList.remove('hdh');acc=0;return}acc=(acc>0)===(d>0)?acc+d:d;if(acc>28)B.classList.add('hdh');else if(acc<-36)B.classList.remove('hdh')};
 document.addEventListener('scroll',onS,true);
 const _go13=go;go=function(){B.classList.remove('hdh');return _go13.apply(this,arguments)};
 /* barra de formatação colada ao teclado */
 const vv=window.visualViewport;if(vv&&!window.HDR21){const f=()=>{if(window.HDR21)return;const kb=Math.max(0,innerHeight-vv.height-vv.offsetTop);B.style.setProperty('--kb',kb+'px');B.classList.toggle('kbo',kb>80)};vv.addEventListener('resize',f);vv.addEventListener('scroll',f);f()}
})();

