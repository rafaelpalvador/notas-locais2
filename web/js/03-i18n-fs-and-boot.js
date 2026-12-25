/*I18N-START*/
const EN={"Texto rico":"Rich text","Tarefa":"Task","Notas": "Notes", "Aparência": "Appearance", "Pasta de notas": "Notes folder", "Nova nota": "New note", "Buscar (ex.: reunião #urgente pasta:Projetos)": "Search (e.g. meeting #urgente folder:Projects)", "Recentes": "Recent", "Pastas inteligentes": "Smart folders", "Pastas": "Folders", "+ Nova pasta (ex.: Estudo/Tech) e Enter": "+ New folder (e.g. Study/Tech) and Enter", "Título da nota": "Note title", "Título": "Title", "Pasta da nota": "Note folder", "Dividir": "Split", "Modo leitura": "Reading mode", "Ler e editar sem ver o Markdown": "Read and edit without seeing Markdown", "Inserir": "Insert", "Desenho": "Drawing", "Anexar imagem, áudio ou PDF": "Attach image, audio or PDF", "Gravar": "Record", "Mais": "More", "Copiar Markdown": "Copy Markdown", "Exportar": "Export", "Página web (.html)": "Web page (.html)", "Texto (.txt)": "Text (.txt)", "Excluir": "Delete", "Confirmar?": "Confirm?", "Exportado": "Exported", "Não foi possível exportar": "Could not export", "Copiado": "Copied", "copiar": "copy", "Idioma": "Language", "Tema": "Theme", "Claro": "Light", "Escuro": "Dark", "Modo transparência (vidro)": "Transparency mode (glass)", "Transparência": "Transparency", "Fundo": "Background", "Mar": "Sea", "Grafite": "Graphite", "Janela transparente (app desktop)": "Transparent window (desktop app)", "Tamanho do texto": "Text size", "Negrito": "Bold", "Itálico": "Italic", "Riscado": "Strikethrough", "Marca-texto": "Highlighter", "Marca": "Mark", "Código": "Code", "Título 1": "Heading 1", "Título 2": "Heading 2", "Título 3": "Heading 3", "Lista": "List", "Tarefa": "Task", "Citação": "Quote", "Link para nota": "Note link", "Texto simples": "Plain text", "Todas as notas": "All notes", "Últimos 7 dias": "Last 7 days", "Tarefas pendentes": "Open tasks", "Raiz": "Root", "Nova nota aqui": "New note here", "Salvar como pasta inteligente": "Save as smart folder", "Nome para salvar a busca": "Name to save the search", "Excluir pasta inteligente": "Delete smart folder", "Nenhuma nota aqui. Use “Nova nota aqui” para criar a primeira.": "No notes here. Use “New note here” to create the first one.", "Metadados (YAML)": "Metadata (YAML)", "Relações": "Relations", "Citada por": "Cited by", "Nenhuma nota cita esta ainda.": "No note cites this one yet.", "Pasta": "Folder", "Caneta": "Pen", "Borracha": "Eraser", "Laço": "Lasso", "Desfazer": "Undo", "Limpar": "Clear", "Pontilhado": "Dotted", "Quadriculado": "Grid", "Pautado": "Ruled", "Liso": "Plain", "Grifar": "Highlight line", "Dedo: rolar": "Finger: scroll", "Dedo: anotar": "Finger: draw", "Cor": "Color", "Sem suporte": "Not supported", "Microfone indisponível": "Microphone unavailable", "Falhou ao salvar": "Failed to save", "Falhou": "Failed", "Anexar": "Attach", "Carregando PDF…": "Loading PDF…", "Erro ao gravar na pasta": "Error writing to folder", "Salvo": "Saved", "Armazenamento": "Storage", "Notas guardadas no navegador.": "Notes are stored in the browser.", "Escolher pasta…": "Choose folder…", "Trocar pasta…": "Change folder…", "Desconectar": "Disconnect", "Reconectar": "Reconnect", "Reconectar pasta": "Reconnect folder", "Pasta conectada": "Connected folder", "Pasta atual": "Current folder", "Usar esta pasta": "Use this folder", "Restaurar padrão": "Restore default", "As notas são arquivos .md nesta pasta; mídias ficam em assets/.": "Notes are .md files in this folder; media goes in assets/.", "Funciona no Chrome ou Edge no computador. Se a pasta estiver vazia, as notas atuais são copiadas para ela; se tiver arquivos .md, eles são carregados.": "Works in Chrome or Edge on desktop. If the folder is empty, your current notes are copied into it; if it has .md files, they are loaded.", "O app recarrega ao trocar de pasta.": "The app reloads when you change folders.", "Autorize o acesso à pasta para continuar.": "Grant access to the folder to continue.", "Seu navegador ou este ambiente não permite acessar pastas. Use o Chrome/Edge no computador ou o app desktop.": "Your browser or this environment does not allow folder access. Use Chrome/Edge on desktop or the desktop app."};
const ENR=[[/^Busca: (.*)$/,'Search: $1'],[/^Salvo (.*)$/,'Saved $1'],[/^(\d+) notas?$/,'$1 notes'],[/^Raiz · (.*)$/,'Root · $1'],[/^Incorporação ignorada para evitar ciclo: (.*)$/,'Embed skipped to avoid a loop: $1'],[/^Não foi possível abrir o PDF aqui \((.*)\)\. Se for restrição do ambiente, a versão Tauri roda o PDF\.js localmente\.$/,'Could not open the PDF here ($1). If this is an environment restriction, the Tauri version runs PDF.js locally.']];
function tr(x){const t=x.trim();if(!t)return null;let r=EN[t];if(r===undefined)for(const[re,y]of ENR)if(re.test(t)){r=t.replace(re,y);break}return r===undefined?null:x.replace(t,()=>r)}
const CH='#rel,.fm,.dt,.pv2,.eh,.emb>p,.dw,.pdfb';
const skip=el=>!!el.closest('#ed,#ti,.cd b,.cd p,.mx,pre,code,.res,.tg,.u,script,style')||(!!el.closest('#pv,.cmw-c')&&!el.closest(CH));
function trText(n){const el=n.parentElement;if(!el||skip(el))return;if(n.__t!==undefined&&n.nodeValue!==n.__t){n.__o=undefined;n.__t=undefined}
 const src=n.__o!==undefined?n.__o:n.nodeValue,r=UI.lang==='en'?tr(src):null;
 if(r!==null){if(n.__o===undefined)n.__o=n.nodeValue;n.__t=r;if(n.nodeValue!==r)n.nodeValue=r}else if(n.__o!==undefined){const o=n.__o;n.__o=undefined;n.__t=undefined;n.nodeValue=o}}
function trAttr(el){if(skip(el))return;el.__oa=el.__oa||{};for(const a of['placeholder','title','aria-label']){if(!el.hasAttribute(a))continue;const cur=el.getAttribute(a);
 if(el.__oa[a]!==undefined&&el.__oa[a+'t']!==cur)el.__oa[a]=undefined;
 const src=el.__oa[a]!==undefined?el.__oa[a]:cur,r=UI.lang==='en'?tr(src):null;
 if(r!==null){if(el.__oa[a]===undefined)el.__oa[a]=cur;el.__oa[a+'t']=r;if(cur!==r)el.setAttribute(a,r)}else if(el.__oa[a]!==undefined){el.setAttribute(a,el.__oa[a]);el.__oa[a]=undefined}}}
function trAll(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];let n;while(n=w.nextNode())L.push(n);L.forEach(trText);[root,...root.querySelectorAll('[placeholder],[title],[aria-label]')].forEach(e=>e.hasAttribute&&trAttr(e))}
const obs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trText(m.target);else if(m.type==='attributes')trAttr(m.target);
 else m.addedNodes.forEach(a=>{if(a.nodeType===3)trText(a);else if(a.nodeType===1&&(!a.closest('#pv,.cmw-c')||a.matches(CH)||a.querySelector(CH)||a.closest(CH)))trAll(a)})}});
function setLang(){const en=UI.lang==='en';obs.disconnect();trAll(document.body);document.documentElement.lang=en?'en':'pt-BR';document.title='Marginália Notes';
 if(en)obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']})}
Object.assign(EN,{"Texto": "Text", "Cabeçalho": "Heading", "Subcabeçalho": "Subheading", "Checkbox": "Checkbox", "Lista com marcadores": "Bulleted list", "Lista numerada": "Numbered list", "Toggle": "Toggle", "Toggle cabeçalho": "Toggled heading", "Toggle subcabeçalho": "Toggled subheading", "Destaque": "Highlighted", "Chamada": "Callout", "Bloco de código": "Code block", "Divisor": "Divider", "Tabela": "Table", "Fórmula (LaTeX)": "Formula (LaTeX)", "Anexar arquivo": "Attach file", "Gravar áudio": "Record audio", "Link para página (@)": "Link to page (@)", "Incorporar nota ou pasta": "Embed note or folder", "Data de hoje": "Today’s date", "Propriedade": "Property", "Blocos": "Blocks", "Tipo de bloco": "Block type", "Pequeno": "Small", "Grande": "Large", "Enorme": "Huge", "Propriedades": "Properties", "+ Propriedade": "+ Property", "Autor": "Author", "Data": "Date", "Projeto": "Project", "Nome": "Name", "Valor": "Value", "Remover": "Remove", "Calendário": "Calendar", "Nota rápida de hoje": "Today’s quick note", "Mês anterior": "Previous month", "Próximo mês": "Next month"});ENR.push([/^Notas de (.*)$/,'Notes for $1'],[/^Criar nota “(.*)”$/,'Create note “$1”']);
Object.assign(EN,{"Cor do marca-texto": "Highlight color", "Amarelo": "Yellow", "Verde": "Green", "Azul": "Blue", "Rosa": "Pink", "Laranja": "Orange", "Remover cor": "Remove color", "Ouvir": "Play", "Recolher seção": "Collapse section"});
Object.assign(EN,{"Favoritos": "Favorites", "Tags": "Tags", "Lixeira": "Trash", "Dados": "Data", "Backup": "Backup", "Exportar tudo (.zip)": "Export everything (.zip)", "Importar arquivos…": "Import files…", "Importar pasta…": "Import folder…", "Abrir lixeira": "Open trash", "Modelos": "Templates", "Salvar nota atual como modelo": "Save current note as template", "Nota em branco": "Blank note", "Reunião": "Meeting", "Diário": "Daily journal", "Lista de tarefas": "Task list", "Estudo": "Study", "Esvaziar lixeira": "Empty trash", "Restaurar": "Restore", "Excluir definitivamente": "Delete permanently", "A lixeira está vazia.": "The trash is empty.", "Nota excluída": "Note deleted", "Pasta excluída": "Folder deleted", "Nota movida": "Note moved", "Pasta renomeada": "Folder renamed", "Nota restaurada": "Note restored", "Modelo salvo": "Template saved", "Renomear": "Rename", "Excluir pasta": "Delete folder", "Confirmar exclusão?": "Confirm deletion?", "Opções da pasta": "Folder options", "Favorito": "Favorite", "Remover dos favoritos": "Remove from favorites", "Contraste": "Contrast", "Nenhum favorito ainda.": "No favorites yet.", "Nenhuma tag ainda. Use #tag no texto.": "No tags yet. Use #tag in your text.", "Já existe uma pasta com esse nome.": "A folder with that name already exists.", "Preparando backup…": "Preparing backup…", "Backup cancelado": "Backup canceled", "Nenhuma nota encontrada nos arquivos": "No notes found in the files", "Texto (Ctrl+Enter confirma)": "Text (Ctrl+Enter confirms)", "Remover": "Remove", "⚠ Não foi possível salvar no navegador. Exporte um backup.": "⚠ Could not save in the browser. Export a backup.", "Pasta": "Folder"});ENR.push([/^(\d+) links atualizados$/,'$1 links updated'],[/^(\d+) notas importadas(?:, (\d+) atualizadas)?$/,(m,a,b)=>a+' notes imported'+(b?', '+b+' updated':'')],[/^Excluída em (.*)$/,'Deleted on $1'],[/^Backup pronto: (\d+) notas$/,'Backup ready: $1 notes']);
Object.assign(EN,{"Escrita": "Writing", "Leitura": "Reading", "Escrever em Markdown com a visualização ao lado": "Write in Markdown with the preview beside it", "Escrever sem ver o Markdown": "Write without seeing the Markdown", "Somente leitura: clique em links e pastas": "Read-only: click links and folders", "Minimizar visualização": "Minimize preview", "Mostrar visualização": "Show preview", "Minimizar barra": "Minimize toolbar", "Mostrar barra de formatação": "Show formatting toolbar", "Mostrar relações no fim da nota": "Show relations at the end of the note", "Mostrar metadados (YAML)": "Show metadata (YAML)", "Subir": "Move up", "Descer": "Move down", "Tornar subpasta da anterior": "Make subfolder of the previous one", "Tirar da pasta-mãe": "Move out of the parent folder", "Expandir ou recolher": "Expand or collapse", "Editar": "Edit", "Concluir": "Done", "Nova subpasta": "New subfolder", "Subpasta criada": "Subfolder created", "Tabela": "Table", "Linhas": "Rows", "Colunas": "Columns", "Linha de cabeçalho": "Header row", "Linhas listradas": "Striped rows", "Largura total": "Full width", "Bordas": "Borders", "Todas": "All", "Só horizontais": "Horizontal only", "Nenhuma": "None", "Espaçamento": "Spacing", "Compacto": "Compact", "Amplo": "Roomy", "Cor do cabeçalho": "Header color", "Sem cor": "No color", "Cinza": "Gray", "Inserir tabela": "Insert table", "Atualizar tabela": "Update table", "Remover tabela": "Remove table", "Cancelar": "Cancel", "Editar tabela": "Edit table", "Fechar": "Close", "Alinhar": "Align", "Cor da coluna": "Column color", "Remover coluna": "Remove column", "Remover linha": "Remove row", "Arraste as bordas das colunas para ajustar a largura. Tab e Enter navegam entre as células.": "Drag the column borders to adjust the width. Tab and Enter move between cells."});
Object.assign(EN,{"Configurações da nota": "Note settings", "Página": "Page", "Livre": "Free", "Carta": "Letter", "Caderno": "Notebook", "Orientação": "Orientation", "Retrato": "Portrait", "Paisagem": "Landscape", "Fundo da página": "Page background", "Margens": "Margins", "Estreita": "Narrow", "Normal": "Normal", "Ampla": "Wide", "Fonte": "Font", "Padrão": "Default", "Serifa": "Serif", "Mono": "Mono", "Capa…": "Cover…", "Imprimir": "Print", "+ Capa": "+ Cover", "Mudar capa": "Change cover", "Remover": "Remove", "Capa": "Cover", "Enviar imagem…": "Upload image…", "Posição": "Position", "Remover capa": "Remove cover", "Diminuir": "Decrease", "Aumentar": "Increase", "Tamanhos": "Sizes", "Sem cor": "No color", "Não foi possível salvar a imagem": "Could not save the image", "Imprimir não está disponível aqui. Use Exportar → PDF.": "Printing is not available here. Use Export → PDF."});
/*I18N-END*/
applyUI();
/*FS-START*/
let FH=null,FHP=null,FSF=-1;const FSM=new Map(),PEND=new Map();
const hdb=()=>new Promise((ok,no)=>{const r=indexedDB.open('ln-fs',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const hput=async h=>{const d=await hdb();await new Promise((ok,no)=>{const t=d.transaction('h','readwrite');t.objectStore('h').put(h,'root');t.oncomplete=ok;t.onerror=()=>no(t.error)})};
const hget=async()=>{try{const d=await hdb();return await new Promise(ok=>{const r=d.transaction('h').objectStore('h').get('root');r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)})}catch(e){return null}};
const hdel=async()=>{try{const d=await hdb();await new Promise(ok=>{const t=d.transaction('h','readwrite');t.objectStore('h').delete('root');t.oncomplete=ok;t.onerror=ok})}catch(e){}};
const fsafe=x=>String(x??'').replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g,'-').trim().replace(/^\.+|\.+$/g,'')||'Sem título';
/* Título completo fica no frontmatter; só o nome do arquivo é limitado
   em bytes UTF-8 para nunca passar do limite do sistema de arquivos. */
const fsafeTitle=x=>{let s=fsafe(x);const enc=new TextEncoder();while(enc.encode(s).length>160)s=s.slice(0,-1);return s.trim().replace(/\.+$/,'')||'Sem título'};
const fmMd=n=>'---\nid: "'+yq(n.id)+'"\ntitle: "'+yq(n.title)+'"\ncreated: '+yq(n.created)+'\nupdated: '+yq(n.updated)+'\ntags: ['+tagsOf(n).join(', ')+']'+pyaml(n)+'\n---\n\n'+n.body;
function parseMd(t,folder,stem){t=String(t??'').replace(/\r\n?/g,'\n');const n={id:'',title:stem,folder,created:'',updated:'',body:t};
 if(t.startsWith('---\n')){const k=t.indexOf('\n---',4);if(k>0){t.slice(4,k).split('\n').forEach(l=>{const i=l.indexOf(':');if(i<0)return;const key=l.slice(0,i).trim(),v=l.slice(i+1).trim().replace(/^"|"$/g,'').replace(/\\"/g,'"');if(['id','title','created','updated'].includes(key))n[key]=v;else if(key!=='tags'&&key!=='folder')(n.props=n.props||{})[key]=v});n.body=t.slice(k+4).replace(/^\n+/,'')}}return n}
async function fsDir(path,root){let d=root||FH;for(const p of path)d=await d.getDirectoryHandle(p,{create:true});return d}
async function fsWalk(dir,path,out,fo){for await(const[name,h]of dir.entries()){
 if(h.kind==='directory'){if(name==='assets'||name[0]==='.')continue;const p=[...path,name];fo.push(p.join('/'));await fsWalk(h,p,out,fo)}
 else if(name.endsWith('.md')){const n=parseMd(await(await h.getFile()).text(),path.join('/'),name.slice(0,-3));n._f=name;out.push(n)}}}
async function fsSaveNow(n){const path=n.folder.split('/').filter(Boolean).map(fsafe),key=path.join('/'),dir=await fsDir(path),o=FSM.get(n.id),stem=fsafeTitle(n.title);
 /* primeiro nome livre: sem o ciclo, "Título (id4).md" de outra nota era truncado */
 const taken=async nm=>{if(o&&o.file===nm&&o.dir.join('/')===key)return false;if([...FSM].some(([id,m])=>id!==n.id&&m.file===nm&&m.dir.join('/')===key))return true;try{await dir.getFileHandle(nm);return true}catch(e){return false}};
 let name=stem+'.md';if(await taken(name)){name=stem+' ('+n.id.slice(0,4)+').md';let k=2;while(await taken(name))name=stem+' ('+n.id.slice(0,4)+'-'+k++ +').md'}
 const w=await(await dir.getFileHandle(name,{create:true})).createWritable();await w.write(fmMd(n));await w.close();
 if(o&&(o.file!==name||o.dir.join('/')!==key)){try{await(await fsDir(o.dir)).removeEntry(o.file)}catch(e){}}FSM.set(n.id,{dir:path,file:name})}
const fsErr=()=>{$('#st').textContent='Erro ao gravar na pasta'};
function fsSave(n){clearTimeout(PEND.get(n.id));PEND.set(n.id,setTimeout(()=>{PEND.delete(n.id);fsSaveNow(n).catch(fsErr)},350))}
async function fsDel(id){const o=FSM.get(id);FSM.delete(id);if(o)try{await(await fsDir(o.dir)).removeEntry(o.file)}catch(e){}}
async function fsFolders(){if(S.folders.length===FSF)return;FSF=S.folders.length;try{for(const f of S.folders)await fsDir(f.split('/').filter(Boolean).map(fsafe))}catch(e){fsErr()}}
async function fsPutA(name,blob){const d=await FH.getDirectoryHandle('assets',{create:true}),w=await(await d.getFileHandle(fsafe(name),{create:true})).createWritable();await w.write(blob);await w.close()}
async function fsGetA(name){const d=await FH.getDirectoryHandle('assets');return(await d.getFileHandle(fsafe(name))).getFile()}
async function fsLoad(){const out=[],fo=[];await fsWalk(FH,[],out,fo);FSM.clear();
 if(!out.length){const old=S.notes.slice();for(const n of old)await fsSaveNow(n);await fsFolders();FSF=-1;await fsFolders();go({t:'n'});return}
 S.notes=out.map(n=>{const id=n.id||uid(),m={id,title:n.title,folder:n.folder,created:n.created||now(),updated:n.updated||now(),body:n.body,props:n.props||{}};FSM.set(id,{dir:n.folder.split('/').filter(Boolean),file:n._f});if(!n.id)fsSave(m);return m});
 S.folders=fo.sort();FSF=S.folders.length;curId=S.notes[0].id;S.notes.forEach(n=>DIRTY.add(n.id));go({t:'n'})}
const sv3=save;save=function(){sv3();if(FH){const n=cur();if(n)fsSave(n);fsFolders()}};
async function fsPick(){const m=$('#fpm');m.textContent='';try{FH=await showDirectoryPicker({mode:'readwrite'})}catch(e){FH=null;if(e&&e.name!=='AbortError')m.textContent='Seu navegador ou este ambiente não permite acessar pastas. Use o Chrome/Edge no computador ou o app desktop.';return}
 await hput(FH);await fsLoad();fpRender()}
async function fsRe(){if(FHP&&(await FHP.requestPermission({mode:'readwrite'}))==='granted'){FH=FHP;await fsLoad()}else $('#fpm').textContent='Autorize o acesso à pasta para continuar.';fpRender()}
async function fsOff(){FH=null;FHP=null;await hdel();fpRender()}
function fpRender(){const el=$('#fpb');
 if(AT)el.innerHTML='<div class="row"><b>Pasta atual</b><code>'+esc(window.VROOT||'')+'</code></div><div class="row"><input id="fpath" placeholder="/caminho/para/NotasLocais" aria-label="Pasta"><button id="fpuse">Usar esta pasta</button><button id="fpdef">Restaurar padrão</button><small class="mu">As notas são arquivos .md nesta pasta; mídias ficam em assets/.</small><small class="mu">O app recarrega ao trocar de pasta.</small></div>';
 else if(FH)el.innerHTML='<div class="row"><b>Pasta conectada</b><code>'+esc(FH.name)+'</code><small class="mu">As notas são arquivos .md nesta pasta; mídias ficam em assets/.</small></div><div class="row"><button id="fpick">Trocar pasta…</button><button id="fpoff">Desconectar</button></div>';
 else if(FHP)el.innerHTML='<div class="row"><b>Pasta conectada</b><code>'+esc(FHP.name)+'</code></div><div class="row"><button id="fpre">Reconectar</button><button id="fpoff">Desconectar</button></div>';
 else el.innerHTML='<div class="row"><b>Armazenamento</b><small class="mu">Notas guardadas no navegador.</small></div><div class="row"><button id="fpick">Escolher pasta…</button><small class="mu">Funciona no Chrome ou Edge no computador. Se a pasta estiver vazia, as notas atuais são copiadas para ela; se tiver arquivos .md, eles são carregados.</small></div>'}
document.addEventListener('click',async e=>{const id=e.target.id;
 if(id==='fpick')fsPick();else if(id==='fpoff')fsOff();else if(id==='fpre')fsRe();
 else if(id==='fpuse'||id==='fpdef'){try{await AT.invoke('set_vault',{path:id==='fpdef'?'':$('#fpath').value});location.reload()}catch(x){$('#fpm').textContent=String(x)}}});
(async()=>{if(AT||!window.showDirectoryPicker)return;const h=await hget();if(!h)return;FHP=h;try{if((await h.queryPermission({mode:'readwrite'}))==='granted'){FH=h;FHP=null;await fsLoad()}}catch(e){}})();
/*FS-END*/
let FM=false;let TL='p',CLR='auto',SEL=[],DS=null;const W=600;
const col=c=>/^#[0-9a-f]{3,8}$/i.test(c)?c:'var(--ink)';
const pth=p=>'M'+p.map(q=>q[0]+' '+q[1]).join('L');
function sg(s){if(s.t==='t'){const x=s.p[0][0],y=s.p[0][1];return'<text x="'+x+'" y="'+y+'"'+(s.r?' transform="rotate('+s.r+' '+x+' '+y+')"':'')+' style="fill:'+col(s.c)+'" font-size="'+s.w+'">'+String(s.s||'').split('\n').map((l,i)=>'<tspan x="'+x+'" dy="'+(i?s.w*1.25:0)+'">'+esc(l)+'</tspan>').join('')+'</text>'}return s.t==='h'?'<path d="'+pth(s.p)+'" fill="none" style="stroke:'+col(s.c)+'" stroke-opacity=".35" stroke-width="'+s.w+'" stroke-linecap="'+(s.b?'butt':'round')+'" stroke-linejoin="round"/>':s.p.slice(1).map((q,k)=>{const a=s.p[k];return'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" style="stroke:'+col(s.c)+'" stroke-width="'+(s.w*(.4+q[2]*1.2)).toFixed(2)+'" stroke-linecap="round"/>'}).join('')}
const dsvg=(ss,sel)=>ss.map((s,i)=>sel&&sel.includes(i)?'<g class="sel">'+sg(s)+'</g>':sg(s)).join('');
const bbx=ss=>{const a=SEL.flatMap(i=>ss[i].p);return[Math.min(...a.map(q=>q[0]))-8,Math.min(...a.map(q=>q[1]))-8,Math.max(...a.map(q=>q[0]))+8,Math.max(...a.map(q=>q[1]))+8]};
const hdl=ss=>{if(!SEL.length)return'';const b=bbx(ss),rx=(b[0]+b[2])/2;return'<rect class="lz" x="'+b[0]+'" y="'+b[1]+'" width="'+(b[2]-b[0])+'" height="'+(b[3]-b[1])+'"/><line class="lz" x1="'+rx+'" y1="'+b[1]+'" x2="'+rx+'" y2="'+(b[1]-30)+'"/><circle class="hd" cx="'+rx+'" cy="'+(b[1]-30)+'" r="10"/><rect class="hd" x="'+(b[2]-10)+'" y="'+(b[3]-10)+'" width="20" height="20"/>'};
const paint=(sv,ss,x)=>{sv.innerHTML=dsvg(ss,SEL)+hdl(ss)+(x||'')};
const BG={dot:'Pontilhado',grid:'Quadriculado',lines:'Pautado',none:'Liso'};
function drawBlk(j,s,k,lg){let ss=[];try{ss=JSON.parse(j)||[]}catch(x){}const o=lg.split(/\s+/),bg=BG[o[1]]||/^img:[\w.\-]+$/.test(o[1]||'')?o[1]:'dot',h=Math.max(320,+o[2]||320),inf=o[3]==='inf',bc=bg.startsWith('img:')?'none cbg':bg;
 const tb=[['p','Caneta'],['h','Marca-texto'],['e','Borracha'],['x','Pixel'],['l','Laço'],['t','Texto'],['a','Ouvir']].map(([a,b])=>'<button data-tool="'+a+'"'+(TL===a?' class="on"':'')+'>'+b+'</button>').join('');
 return'<div class="dw'+(inf?' inf':'')+'" data-ds="'+s+'" data-dn="'+k+'" data-bg="'+esc(bg)+'" data-h="'+h+'"'+(inf?' data-inf="1"':'')+' data-j="'+esc(JSON.stringify(ss))+'"><div class="dt">'+tb+'<input type="color" class="dcl" value="'+(CLR==='auto'?'#808080':CLR)+'" aria-label="Cor"><select class="dbg" aria-label="Fundo">'+Object.entries(BG).map(([a,b])=>'<option value="'+a+'"'+(a===bg?' selected':'')+'>'+b+'</option>').join('')+(bg.startsWith('img:')?'<option value="'+esc(bg)+'" selected>Personalizado</option>':'')+'<option value="@up">Enviar fundo…</option></select><button data-act="undo">Desfazer</button><button data-act="clr">Limpar</button>'+(inf?'<span class="izc"><button data-tool="m"'+(TL==='m'?' class="on"':'')+' title="Mover a folha">Mão</button><button data-iz="-" title="Afastar" aria-label="Afastar">−</button><button data-iz="0" title="Ajustar à tela">Ajustar</button><button data-iz="+" title="Aproximar" aria-label="Aproximar">+</button><button data-ifs title="Tela cheia">Tela cheia</button></span>':'')+'<button data-inft title="'+(inf?'Voltar para folha normal':'Folha sem limites, com mão e zoom')+'">'+(inf?'Folha normal':'Folha infinita')+'</button></div><svg class="dc '+bc+'"'+(bg.startsWith('img:')?' data-cbg="'+esc(bg.slice(4))+'"':'')+' viewBox="'+(inf?ibox(ss,h):'0 0 600 '+h)+'">'+dsvg(ss,[])+'</svg></div>'}
function fin(d,keep){if(!keep)SEL=[];if(d.el.dataset.pg)return finPdf(d);const n=cur(),L=n.body.split('\n'),el=d.el,k=+el.dataset.dn,ys=d.ss.flatMap(s=>s.p.map(q=>q[1])),h0=Math.max(+el.dataset.h||320,Math.ceil((Math.max(0,...ys)+140)/160)*160);
 const inf=el.dataset.inf==='1',h=inf?(+el.dataset.h||520):h0;L.splice(+el.dataset.ds+1,k,JSON.stringify(d.ss));L[+el.dataset.ds]='```draw '+(el.dataset.bg||'dot')+' '+h+(inf?' inf':'');
 n.body=L.join('\n');n.updated=now();$('#ed').value=n.body;save();el.dataset.j=JSON.stringify(d.ss);el.dataset.dn=1;el.dataset.h=h;if(!inf)d.sv.setAttribute('viewBox','0 0 600 '+h);paint(d.sv,d.ss);if(k!==1)renderPV()}
const inside=(p,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
/*SHAPE*/function shape(c){const P=c.p,xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),bw=x1-x0||1,bh=y1-y0||1,a=P[0],b=P[P.length-1],D=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]),d=D(a,b),cx=(x0+x1)/2,cy=(y0+y1)/2,rx=bw/2,ry=bh/2,r=v=>Math.round(v*10)/10;
 if(d>.35*Math.max(bw,bh)){
  let m=0;P.forEach((q,i)=>{if(D(q,a)>D(P[m],a))m=i});const sl=D(P[m],a);let tl=0;for(let i=m+1;i<P.length;i++)tl+=D(P[i],P[i-1]);
  if(m<P.length-3&&tl>.08*sl&&tl<.6*sl){const T=P[m],g=Math.atan2(a[1]-T[1],a[0]-T[0]),L=Math.min(32,sl*.25),A=t=>[r(T[0]+L*Math.cos(g+t)),r(T[1]+L*Math.sin(g+t)),.5];c.p=[[a[0],a[1],.5],[T[0],T[1],.5],A(.5),[T[0],T[1],.5],A(-.5)];return}
  c.p=[[a[0],a[1],.5],[b[0],b[1],.5]];return}
 const e1=P.reduce((s,q)=>s+Math.abs(Math.hypot((q[0]-cx)/rx,(q[1]-cy)/ry)-1),0),e2=P.reduce((s,q)=>s+Math.min(Math.abs(q[0]-x0),Math.abs(q[0]-x1),Math.abs(q[1]-y0),Math.abs(q[1]-y1))/Math.min(rx,ry),0);
 c.p=e1<e2?Array.from({length:49},(_,k)=>[r(cx+rx*Math.cos(k/48*6.2832)),r(cy+ry*Math.sin(k/48*6.2832)),.5]):[[x0,y0,.5],[x1,y0,.5],[x1,y1,.5],[x0,y1,.5],[x0,y0,.5]]}/*ENDSHAPE*/
const pt=e=>{const sv=DS.sv,M=sv.closest&&sv.closest('.pprot')&&sv.getScreenCTM&&sv.getScreenCTM();if(M){const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(M.inverse());return[Math.round(q.x*10)/10,Math.round(q.y*10)/10,Math.round((e.pressure||.5)*100)/100]}const r=DS.sv.getBoundingClientRect(),vb=DS.sv.viewBox.baseVal;return[Math.round((vb.x+(e.clientX-r.left)/r.width*vb.width)*10)/10,Math.round((vb.y+(e.clientY-r.top)/r.height*vb.height)*10)/10,Math.round((e.pressure||.5)*100)/100]};
function redraw(){paint(DS.sv,DS.c?DS.ss.concat([DS.c]):DS.ss,DS.lp?'<polyline class="lz" points="'+DS.lp.map(q=>q[0]+','+q[1]).join(' ')+'"/>':'')}
function erase(p){const n=DS.ss.length;DS.ss=DS.ss.filter(s=>!s.p.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<10));if(DS.ss.length!==n){DS.ch=1;redraw()}}
function perase(p){const o=[];let ch=0;for(const s of DS.ss){const cs=[[]];for(const q of s.p){if(Math.hypot(q[0]-p[0],q[1]-p[1])<10)cs.push([]);else cs[cs.length-1].push(q)}
 if(cs.length===1){o.push(s);continue}ch=1;cs.filter(a=>a.length>1).forEach(a=>o.push({...s,p:a}))}
 if(ch){DS.ss=o;DS.ch=1;redraw()}}
const hold=()=>{clearTimeout(DS.t);DS.t=setTimeout(()=>{if(DS&&DS.c&&DS.g===undefined&&DS.c.p.length>2){shape(DS.c);DS.sh=1;redraw()}},550)};
document.addEventListener('pointerdown',e=>{const sv=e.target.closest('.dc');if(!sv||document.body.dataset.m==='read'||(e.pointerType==='touch'&&sv.closest('.pp')&&!FM))return;e.preventDefault();const el=sv.parentNode;let ss=[];try{ss=JSON.parse(el.dataset.j)}catch(x){}
 DS={el,sv,ss};sv.setPointerCapture(e.pointerId);const p=pt(e);
 if(TL==='t'){DS=null;txtBox(sv,el,ss,p)}
 else if(TL==='a'){DS=null;seekStroke(ss,p)}
 else if(TL==='e'||TL==='x'){SEL=[];(TL==='x'?perase:erase)(p)}
 else if(TL==='l'){if(SEL.length){const b=bbx(ss),rx=(b[0]+b[2])/2,c=[rx,(b[1]+b[3])/2],sn=SEL.map(i=>ss[i].p.map(q=>q.slice()));
   if(Math.hypot(p[0]-rx,p[1]-(b[1]-30))<22){DS.rot={c,a:Math.atan2(p[1]-c[1],p[0]-c[0]),sn,r0:SEL.map(i=>ss[i].r||0)};return}
   if(Math.hypot(p[0]-b[2],p[1]-b[3])<22){DS.rs={o:[b[0],b[1]],w:b[2]-b[0],h:b[3]-b[1],sn,w0:SEL.map(i=>ss[i].w)};return}
   if(p[0]>b[0]&&p[0]<b[2]&&p[1]>b[1]&&p[1]<b[3]){DS.mv=p;return}}
  SEL=[];DS.lp=[p]}
 else{const g=TL==='g';DS.c={t:g?'h':TL,c:(g||TL==='h')&&CLR==='auto'?'#ffd60a':CLR,w:g?16:TL==='h'?14:3,p:[p]};if(g)DS.g=p[1];if(REC){DS.c.ts=+((Date.now()-REC.t0)/1000).toFixed(1);DS.c.au=REC.name}DS.o=p;hold()}});
document.addEventListener('pointermove',e=>{if(!DS||DS.sh)return;const p=pt(e),R=v=>Math.round(v*10)/10;
 if(DS.c){if(DS.g!==undefined)p[1]=DS.g;DS.c.p.push(p);if(Math.hypot(p[0]-DS.o[0],p[1]-DS.o[1])>3){DS.o=p;hold()}redraw()}
 else if(DS.lp){DS.lp.push(p);redraw()}
 else if(DS.rot){const c=DS.rot.c,a=Math.atan2(p[1]-c[1],p[0]-c[0])-DS.rot.a,cs=Math.cos(a),sn=Math.sin(a);
  SEL.forEach((i,k)=>DS.ss[i].p.forEach((q,j)=>{const o=DS.rot.sn[k][j],x=o[0]-c[0],y=o[1]-c[1];q[0]=R(c[0]+x*cs-y*sn);q[1]=R(c[1]+x*sn+y*cs)}));SEL.forEach((i,k)=>{if(DS.ss[i].t==='t')DS.ss[i].r=R((DS.rot.r0[k]||0)+a*180/Math.PI)});DS.ch=1;redraw()}
 else if(DS.rs){const r=DS.rs,z=Math.max(.1,((p[0]-r.o[0])/r.w+(p[1]-r.o[1])/r.h)/2);
  SEL.forEach((i,k)=>DS.ss[i].p.forEach((q,j)=>{const o=r.sn[k][j];q[0]=R(r.o[0]+(o[0]-r.o[0])*z);q[1]=R(r.o[1]+(o[1]-r.o[1])*z)}));SEL.forEach((i,k)=>{if(DS.ss[i].t==='t')DS.ss[i].w=R(r.w0[k]*z)});DS.ch=1;redraw()}
 else if(DS.mv){const dx=p[0]-DS.mv[0],dy=p[1]-DS.mv[1];SEL.forEach(i=>DS.ss[i].p.forEach(q=>{q[0]=R(q[0]+dx);q[1]=R(q[1]+dy)}));DS.mv=p;DS.ch=1;redraw()}
 else if(TL==='e')erase(p);else if(TL==='x')perase(p)});
const drawEnd=()=>{if(!DS)return;clearTimeout(DS.t);const d=DS;DS=null;
 if(d.c){if(d.c.p.length<2)d.c.p.push(d.c.p[0]);d.ss.push(d.c);fin(d)}
 else if(d.lp){SEL=d.ss.map((s,i)=>s.p.filter(q=>inside(q,d.lp)).length>s.p.length/2?i:-1).filter(i=>i>=0);paint(d.sv,d.ss)}
 else if(d.mv||d.rot||d.rs)fin(d,1);else if(d.ch)fin(d)};
document.addEventListener('pointerup',drawEnd);document.addEventListener('pointercancel',drawEnd);
document.addEventListener('change',e=>{const t=e.target;if(t.classList.contains('dbg')){const el=t.closest('.dw'),sv=el.querySelector('svg');el.dataset.bg=t.value;sv.setAttribute('class','dc '+t.value);fin({el,sv,ss:JSON.parse(el.dataset.j)},1)}});
document.addEventListener('input',e=>{if(e.target.classList.contains('dcl'))CLR=e.target.value});
async function boot(){
 if(TA){try{const v=await inv('load_vault');S={notes:v.notes.map(n=>({...n,id:n.id||uid(),created:n.created||now(),updated:n.updated||now()})),folders:v.folders};window.VROOT=v.root;
  S.notes.filter((n,k)=>!v.notes[k].id).forEach(persist);if(!S.notes.length){seed();S.notes.forEach(persist)}}catch(e){console.error(e);load()}}else load();
 curId=S.notes[0].id;
 let mm='view';try{const sv=localStorage.getItem('ln:mode');if(['view','read'].includes(sv))mm=sv}catch(e){}document.body.dataset.m=mm;
 const _mb=document.querySelector('#bar [data-m="'+mm+'"]');if(_mb)_mb.classList.add('on');
 go({t:'n'})}
/*NEW5-START*/
/* ajudantes */
function saveN(n){if(TA)persist(n);else if(FH)fsSave(n);const c=curId;curId=n.id;try{save()}finally{curId=c}}
RES.push('pagebgimg');
const bgFile=document.createElement('input');bgFile.type='file';bgFile.accept='image/*,.svg,application/pdf';bgFile.hidden=true;document.body.appendChild(bgFile);
function pickBg(){return new Promise(ok=>{bgFile.onchange=async()=>{const f=bgFile.files[0];bgFile.value='';if(!f)return ok(null);
 try{let blob=f,ext=((f.name.match(/\.(\w+)$/)||[])[1]||'png').toLowerCase();
  if(f.type==='application/pdf'||ext==='pdf'){const lib=await pjs(),doc=await lib.getDocument({data:await f.arrayBuffer()}).promise,pg=await doc.getPage(1),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:1600/v0.width}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;
   const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;blob=await new Promise(r=>c.toBlob(r,'image/png'));ext='png'}
  else if(!/^image\//.test(f.type))return ok(null);
  const name='bg-'+Date.now().toString(36)+'.'+ext.replace('jpeg','jpg');await putA(name,blob);ok(name)}catch(e){toast('Não foi possível usar esse arquivo como fundo');ok(null)}};bgFile.click()})}

/* barra lateral recolhível */
(function(){const b=document.createElement('button');b.className='ib';b.id='sbx';b.title='Fechar barra lateral';b.setAttribute('aria-label','Fechar barra lateral');b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';$('#sb .sh').prepend(b)})();
function sbSet(c){document.body.classList.toggle('sbc',c);try{localStorage.setItem('ln:sbc',c?'1':'')}catch(e){}$('#mb').title=c?'Abrir barra lateral':'Menu'}
try{if(localStorage.getItem('ln:sbc'))sbSet(true)}catch(e){}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#sbx,#mb');if(!t)return;
 if(t.id==='sbx'){e.stopImmediatePropagation();if(innerWidth<=760)$('#sb').classList.remove('open');else sbSet(true)}
 else if(innerWidth>760){e.stopImmediatePropagation();sbSet(!document.body.classList.contains('sbc'))}},true);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='\\'){e.preventDefault();if(innerWidth>760)sbSet(!document.body.classList.contains('sbc'));else $('#sb').classList.toggle('open')}});

/* folha infinita */
const IV={};let PAN=null,SPC=false;const TP=new Map();
function ibox(ss,h){const a=ss.flatMap(s=>s.p);if(!a.length)return'0 0 600 '+h;const x0=Math.min(...a.map(q=>q[0]))-30,y0=Math.min(...a.map(q=>q[1]))-30,x1=Math.max(...a.map(q=>q[0]))+30,y1=Math.max(...a.map(q=>q[1]))+30,w=Math.max(600,x1-x0),hh=Math.max(320,y1-y0,w*(h/600));return x0+' '+y0+' '+w+' '+hh}
const ikey=el=>el.dataset.ds;
function ifit(el){const sv=el.querySelector('svg.dc');let ss=[];try{ss=JSON.parse(el.dataset.j)}catch(x){}const W0=sv.clientWidth||600,H0=sv.clientHeight||480,a=ss.flatMap(s=>s.p);
 if(!a.length)return{x:0,y:0,z:W0/600};const x0=Math.min(...a.map(q=>q[0]))-40,y0=Math.min(...a.map(q=>q[1]))-40,x1=Math.max(...a.map(q=>q[0]))+40,y1=Math.max(...a.map(q=>q[1]))+40,z=Math.min(W0/(x1-x0),H0/(y1-y0),2.5);
 return{x:x0-(W0/z-(x1-x0))/2,y:y0-(H0/z-(y1-y0))/2,z}}
function iview(el){const sv=el.querySelector('svg.dc');if(!sv)return;const v=IV[ikey(el)]||(IV[ikey(el)]=ifit(el)),W0=sv.clientWidth||600,H0=sv.clientHeight||480;
 sv.setAttribute('viewBox',v.x+' '+v.y+' '+W0/v.z+' '+H0/v.z);const bg=el.dataset.bg||'dot',st=sv.style,z=v.z;
 if(bg.startsWith('img:'))st.backgroundSize=(600*z)+'px auto';else if(bg==='lines')st.backgroundSize='100% '+(28*z)+'px';else st.backgroundSize=(20*z)+'px '+(20*z)+'px';
 st.backgroundPosition=(-v.x*z)+'px '+(-v.y*z)+'px'}
const iRO=new ResizeObserver(es=>es.forEach(x=>{const el=x.target.closest('.dw.inf');if(el)iview(el)}));
function iSetup(){document.querySelectorAll(':is(#pv,.cmw-c) .dw.inf').forEach(el=>{if(el._inf)return;el._inf=1;const v=IV[ikey(el)];if(v&&v.fs){el.classList.add('fs');document.body.classList.add('dfs')}iRO.observe(el.querySelector('svg.dc'));iview(el)});
 document.querySelectorAll(':is(#pv,.cmw-c) svg.dc[data-cbg]').forEach(async sv=>{if(sv._cbg)return;sv._cbg=1;try{const u=await urlA(sv.dataset.cbg);if(u)sv.style.backgroundImage='url("'+u+'")'}catch(e){}})}
new MutationObserver(()=>{iSetup()}).observe($('#pv'),{childList:true});
function izoom(el,f,cx,cy){const sv=el.querySelector('svg.dc'),v=IV[ikey(el)]||(IV[ikey(el)]=ifit(el)),r=sv.getBoundingClientRect();if(cx===undefined){cx=r.left+r.width/2;cy=r.top+r.height/2}
 const wx=v.x+(cx-r.left)/v.z,wy=v.y+(cy-r.top)/v.z,z=Math.max(.1,Math.min(8,v.z*f));v.x=wx-(cx-r.left)/z;v.y=wy-(cy-r.top)/z;v.z=z;iview(el)}
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('input,textarea,[contenteditable=true]'))SPC=true});document.addEventListener('keyup',e=>{if(e.code==='Space')SPC=false});
document.addEventListener('pointerdown',e=>{const sv=e.target.closest&&e.target.closest('.dw.inf>svg.dc');
 if(!sv){if(TL==='m'&&e.target.closest&&e.target.closest('.dc')){e.stopImmediatePropagation();e.preventDefault()}return}
 const el=sv.parentNode;if(e.pointerType==='touch'){TP.set(e.pointerId,[e.clientX,e.clientY]);
  if(TP.size===2){if(typeof DS!=='undefined'&&DS){clearTimeout(DS.t);DS=null}let ss=[];try{ss=JSON.parse(el.dataset.j)}catch(x){}paint(sv,ss);const[a,b]=[...TP.values()],v=IV[ikey(el)];
   PAN={el,pinch:1,d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],v0:{...v}};e.stopImmediatePropagation();e.preventDefault();return}}
 if(TL==='m'||e.button===1||SPC){const v=IV[ikey(el)];PAN={el,sx:e.clientX,sy:e.clientY,v0:{...v}};sv.setPointerCapture(e.pointerId);e.stopImmediatePropagation();e.preventDefault()}},true);
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&TP.has(e.pointerId))TP.set(e.pointerId,[e.clientX,e.clientY]);if(!PAN)return;const el=PAN.el,v=IV[ikey(el)];
 if(PAN.pinch){if(TP.size<2)return;const[a,b]=[...TP.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],r=el.querySelector('svg.dc').getBoundingClientRect(),z=Math.max(.1,Math.min(8,PAN.v0.z*d/PAN.d));
  const wx=PAN.v0.x+(PAN.m[0]-r.left)/PAN.v0.z,wy=PAN.v0.y+(PAN.m[1]-r.top)/PAN.v0.z;v.z=z;v.x=wx-(m[0]-r.left)/z;v.y=wy-(m[1]-r.top)/z}
 else{v.x=PAN.v0.x-(e.clientX-PAN.sx)/v.z;v.y=PAN.v0.y-(e.clientY-PAN.sy)/v.z}
 iview(el);e.stopImmediatePropagation()},true);
const pEnd=e=>{TP.delete(e.pointerId);if(PAN&&(!PAN.pinch||TP.size<2)){PAN=null;e.stopImmediatePropagation()}};
document.addEventListener('pointerup',pEnd,true);document.addEventListener('pointercancel',pEnd,true);
document.addEventListener('wheel',e=>{const sv=e.target.closest&&e.target.closest('.dw.inf>svg.dc');if(!sv)return;e.preventDefault();const el=sv.parentNode,v=IV[ikey(el)];if(!v)return;
 if(e.ctrlKey||e.metaKey)izoom(el,Math.exp(-e.deltaY*.0022),e.clientX,e.clientY);else{v.x+=(e.shiftKey?e.deltaY:e.deltaX)/v.z;v.y+=(e.shiftKey?0:e.deltaY)/v.z;iview(el)}},{passive:false});
function setDrawHead(el,fn){const n=cur();if(!n)return;document.querySelectorAll('.cm-blk').forEach(b=>{b._own=0});const L=n.body.split('\n'),i=+el.dataset.ds,o=L[i].trim().split(/\s+/);fn(o);L[i]=o.join(' ');n.body=L.join('\n');n.updated=now();$('#ed').value=n.body;save();renderPV()}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;let el;
 if(t.dataset.iz!==undefined&&(el=t.closest('.dw.inf'))){if(t.dataset.iz==='0'){IV[ikey(el)]=ifit(el);iview(el)}else izoom(el,t.dataset.iz==='+'?1.25:.8)}
 else if(t.dataset.ifs!==undefined&&(el=t.closest('.dw.inf'))){const on=!el.classList.contains('fs');el.classList.toggle('fs',on);document.body.classList.toggle('dfs',on);const v=IV[ikey(el)];if(v)v.fs=on;t.textContent=on?'Sair da tela cheia':'Tela cheia';requestAnimationFrame(()=>iview(el))}
 else if(t.dataset.inft!==undefined&&(el=t.closest('.dw'))){const turnOn=!el.classList.contains('inf');delete IV[ikey(el)];document.body.classList.remove('dfs');
  if(!turnOn){let ss=[];try{ss=JSON.parse(el.dataset.j)}catch(x){}const a=ss.flatMap(s=>s.p);if(a.length){const dx=Math.min(0,Math.min(...a.map(q=>q[0]))-10),dy=Math.min(0,Math.min(...a.map(q=>q[1]))-10);if(dx||dy){ss.forEach(s=>s.p.forEach(q=>{q[0]=Math.round((q[0]-dx)*10)/10;q[1]=Math.round((q[1]-dy)*10)/10}));const n=cur(),L=n.body.split('\n');L[+el.dataset.ds+1]=JSON.stringify(ss);n.body=L.join('\n')}}}
  setDrawHead(el,o=>{while(o.length<3)o.push(o.length===1?'dot':'520');if(turnOn){o[3]='inf';if(+o[2]<480)o[2]='520'}else o.length=3})}
 else if(t.id==='adi'){const ed=$('#ed'),p=ed.selectionStart;ed.setRangeText('\n```draw dot 520 inf\n[]\n```\n',p,p,'end');ed.dispatchEvent(new Event('input'));t.closest('.pop')&&(t.closest('.pop').hidden=true)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('dfs')){const el=document.querySelector('.dw.inf.fs');if(el)el.querySelector('[data-ifs]').click()}});
(function(){const ad=$('#ad');if(ad){const b=document.createElement('button');b.id='adi';b.textContent='Folha infinita';ad.after(b)}})();

/* fundos próprios no desenho */
document.addEventListener('change',async e=>{const t=e.target;if(!t.classList||!t.classList.contains('dbg'))return;const el=t.closest('.dw');
 if(t.value==='@up'){e.stopImmediatePropagation();t.value=el.dataset.bg;const name=await pickBg();if(name)setDrawHead(el,o=>{while(o.length<3)o.push(o.length===1?'dot':'320');o[1]='img:'+name})}
 else if(t.value.startsWith('img:')||el.dataset.bg.startsWith('img:')){e.stopImmediatePropagation();const v=t.value;setDrawHead(el,o=>{while(o.length<3)o.push(o.length===1?'dot':'320');o[1]=v})}},true);

/* fundo da página com imagem, SVG ou PDF */
(function(){const g=document.querySelector('#mm .seg[data-pg="bg"]');if(g){const b=document.createElement('button');b.dataset.v='img';b.textContent='Imagem…';b.title='Usar uma imagem, SVG ou PDF como fundo';g.appendChild(b)}})();
document.addEventListener('click',async e=>{const t=e.target;if(!t.closest||!t.closest('#mm .seg[data-pg="bg"]')||t.dataset.v!=='img')return;const n=cur();if(!n)return;
 if(n.props&&n.props.pagebgimg&&pgGet(n,'bg')!=='img')return;e.stopImmediatePropagation();const name=await pickBg();if(!name)return;n.props=n.props||{};n.props.pagebgimg=name;n.props.pagebg='img';
 if(pgGet(n,'fmt')==='free')n.props.page='a4';n.updated=now();save();pgApply();renderPr()},true);
const _pgApply=pgApply;pgApply=function(){_pgApply();const n=cur(),pv=$('#pv'),im=n&&n.props&&n.props.pagebgimg;if(pgGet(n,'bg')==='img'&&im){urlA(im).then(u=>{if(u&&cur()===n)pv.style.setProperty('--cbgi','url("'+u+'")')}).catch(()=>{})}else pv.style.removeProperty('--cbgi')};

/* PDF: grifar o texto real */
const TXT={};
async function loadTxt(doc,name,pg){const k=name+'#'+pg;if(TXT[k])return;TXT[k]=[];try{const p=await doc.getPage(pg),v0=p.getViewport({scale:1}),vp=p.getViewport({scale:600/v0.width}),tc=await p.getTextContent(),it=[];
 for(const x of tc.items){if(!x.str||!x.str.trim())continue;const m=pdfjsLib.Util.transform(vp.transform,x.transform);if(Math.abs(m[1])>.01*Math.abs(m[0])+.01)continue;const fh=Math.hypot(m[2],m[3]);if(!fh)continue;
  it.push({x:m[4],y:m[5]-fh*.82,w:x.width*vp.scale,h:fh*1.08,s:x.str})}
 it.sort((a,b)=>(a.y+a.h/2)-(b.y+b.h/2)||a.x-b.x);const L=[];for(const a of it){const c=a.y+a.h/2,l=L.find(l=>Math.abs(l.c-c)<Math.min(l.h,a.h)*.5);if(l){l.it.push(a);l.y0=Math.min(l.y0,a.y);l.y1=Math.max(l.y1,a.y+a.h)}else L.push({c,h:a.h,y0:a.y,y1:a.y+a.h,it:[a]})}
 L.forEach(l=>l.it.sort((a,b)=>a.x-b.x));L.sort((a,b)=>a.c-b.c);TXT[k]=L}catch(e){}}
function hlRects(L,a,b){if(!L.length)return[];const li=p=>{let bi=0,bd=1e9;L.forEach((l,i)=>{const d=p[1]<l.y0?l.y0-p[1]:p[1]>l.y1?p[1]-l.y1:0;if(d<bd){bd=d;bi=i}});return bd>30?-1:bi};
 let ia=li(a),ib=li(b);if(ia<0||ib<0)return[];if(ia>ib||(ia===ib&&a[0]>b[0])){[a,b]=[b,a];[ia,ib]=[ib,ia]}const out=[];
 for(let i=ia;i<=ib;i++){const l=L[i],xs=i===ia?a[0]:-1e9,xe=i===ib?b[0]:1e9;let s0=1e9,s1=-1e9;
  for(const t of l.it){const n=t.s.length,cw=t.w/n;if(t.x+t.w<xs||t.x>xe)continue;const cs=Math.max(0,Math.min(n,Math.floor((xs-t.x)/cw))),ce=Math.max(0,Math.min(n,Math.ceil((xe-t.x)/cw)));if(ce>cs){s0=Math.min(s0,t.x+cs*cw);s1=Math.max(s1,t.x+ce*cw)}}
  if(s1>s0)out.push([s0,l.y0,s1,l.y1])}return out}
let HL=null;const r1=v=>Math.round(v*10)/10;
function hlPt(sv,e){const r=sv.getBoundingClientRect(),vb=sv.viewBox.baseVal;return[vb.x+(e.clientX-r.left)/r.width*vb.width,vb.y+(e.clientY-r.top)/r.height*vb.height]}
const hlSvg=R=>R.map(q=>'<rect x="'+q[0]+'" y="'+q[1]+'" width="'+(q[2]-q[0])+'" height="'+(q[3]-q[1])+'" fill="#ffd60a" fill-opacity=".35"/>').join('');
document.addEventListener('pointerdown',e=>{if(TL!=='g')return;const sv=e.target.closest&&e.target.closest('.pp>svg.dc');if(!sv||document.body.dataset.m==='read'||(e.pointerType==='touch'&&!FM))return;
 const pp=sv.parentNode,b=pp.closest('.pdfb'),L=TXT[b.dataset.p+'#'+pp.dataset.pg];if(!L||!L.length)return;e.stopImmediatePropagation();e.preventDefault();let ss=[];try{ss=JSON.parse(pp.dataset.j)}catch(x){}
 HL={sv,pp,ss,L,a:hlPt(sv,e),R:[]};sv.setPointerCapture(e.pointerId)},true);
document.addEventListener('pointermove',e=>{if(!HL)return;e.stopImmediatePropagation();HL.R=hlRects(HL.L,HL.a,hlPt(HL.sv,e));paint(HL.sv,HL.ss,hlSvg(HL.R))},true);
document.addEventListener('pointerup',e=>{if(!HL)return;e.stopImmediatePropagation();const h=HL;HL=null;let R=h.R;
 if(!R.length){const p=h.a;for(const l of h.L)if(p[1]>=l.y0&&p[1]<=l.y1)for(const t of l.it)if(p[0]>=t.x&&p[0]<=t.x+t.w){const n=t.s.length,cw=t.w/n,ci=Math.floor((p[0]-t.x)/cw);let s=ci,f=ci;while(s>0&&/\S/.test(t.s[s-1]))s--;while(f<n&&/\S/.test(t.s[f]))f++;if(f>s)R=[[t.x+s*cw,l.y0,t.x+f*cw,l.y1]]}}
 if(!R.length){paint(h.sv,h.ss);return}const c=CLR==='auto'?'#ffd60a':CLR;
 R.forEach(q=>{const ym=r1((q[1]+q[3])/2),pts=[];for(let x=q[0];x<q[2];x+=10)pts.push([r1(x),ym,.5]);pts.push([r1(q[2]),ym,.5]);h.ss.push({t:'h',b:1,c,w:r1(q[3]-q[1]),p:pts})});
 fin({el:h.pp,sv:h.sv,ss:h.ss})},true);

/* PDF: exportar com as anotações */
const _pdfBlk=pdfBlk;pdfBlk=function(){return _pdfBlk.apply(this,arguments).replace('</div><div class="pv2">','<button data-pdfx title="Baixar o PDF com traços, grifos e textos">Exportar com anotações</button></div><div class="pv2">')};
const pdfEnc=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255);
function pdfFromJpegs(P){const parts=[],off=[];let len=0;const push=x=>{const b=typeof x==="string"?pdfEnc(x):x;parts.push(b);len+=b.length};const obj=(id,f)=>{off[id]=len;push(id+' 0 obj\n');f();push('\nendobj\n')};
 push('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');const N=P.length;obj(1,()=>push('<</Type/Catalog/Pages 2 0 R>>'));obj(2,()=>push('<</Type/Pages/Count '+N+'/Kids['+P.map((_,i)=>(3+3*i)+' 0 R').join(' ')+']>>'));
 P.forEach((p,i)=>{const pg=3+3*i,ct=pg+1,im=pg+2,w=p.w.toFixed(2),h=p.h.toFixed(2),c='q '+w+' 0 0 '+h+' 0 0 cm /I'+i+' Do Q';
  obj(pg,()=>push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+w+' '+h+']/Resources<</XObject<</I'+i+' '+im+' 0 R>>>>/Contents '+ct+' 0 R>>'));
  obj(ct,()=>push('<</Length '+c.length+'>>\nstream\n'+c+'\nendstream'));
  obj(im,()=>{push('<</Type/XObject/Subtype/Image/Width '+p.pw+'/Height '+p.ph+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+p.j.length+'>>\nstream\n');push(p.j);push('\nendstream')})});
 const N2=3+3*N,xr=len;push('xref\n0 '+N2+'\n0000000000 65535 f \n'+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size '+N2+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');
 const out=new Uint8Array(len);let k=0;parts.forEach(b=>{out.set(b,k);k+=b.length});return out}
async function pdfExportAnn(b,btn){const name=b.dataset.p,o=btn.textContent;let mp={};try{mp=JSON.parse(b.dataset.j)||{}}catch(e){}
 try{btn.disabled=true;const doc=await getDoc(name),P=[];
  for(let i=1;i<=doc.numPages;i++){btn.textContent='Preparando '+i+'/'+doc.numPages+'…';const pg=await doc.getPage(i),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:2}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);
   const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;const ss=mp[i]||[];
   if(ss.length){const H=600*v0.height/v0.width,svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+c.width+'" height="'+c.height+'" viewBox="0 0 600 '+H+'" font-family="Helvetica,Arial,sans-serif">'+dsvg(ss,[]).replace(/var\(--ink\)/g,'#1c1c1e')+'</svg>';
    const u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});x.drawImage(im,0,0,c.width,c.height)}finally{URL.revokeObjectURL(u)}}
   const jb=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));P.push({w:v0.width,h:v0.height,pw:c.width,ph:c.height,j:new Uint8Array(await jb.arrayBuffer())})}
  await saveFile(name.replace(/\.pdf$/i,'')+'-anotado.pdf',pdfFromJpegs(P));btn.textContent='Exportado'}
 catch(e){btn.textContent=e&&e.code==='declined'?o:'Não foi possível exportar'}btn.disabled=false;setTimeout(()=>btn.textContent=o,1800)}
document.addEventListener('click',e=>{const t=e.target;if(t.dataset&&t.dataset.pdfx!==undefined){const b=t.closest('.pdfb');if(b)pdfExportAnn(b,t)}});

/* bases de dados: tabela e quadro */
let DBV={},DBS={k:'updated',d:-1},KXT={};try{DBV=JSON.parse(localStorage.getItem('ln:dbv')||'{}')}catch(e){}
const vkey=()=>view.t+':'+(view.f||view.id||view.q||'');
const pkeys=ns=>[...new Set(ns.flatMap(n=>Object.keys(n.props||{}).filter(k=>!RES.includes(k))))].sort();
const fmtD=s=>{try{return new Date(s).toLocaleDateString(UI.lang==='en'?'en-US':'pt-BR',{day:'2-digit',month:'short',year:'numeric'})}catch(e){return s}};
function dbTable(ns){const ks=pkeys(ns),gv=(n,k)=>k==='title'?n.title.toLowerCase():k==='folder'?n.folder:k==='updated'?n.updated:k==='tags'?tagsOf(n).join(' '):String((n.props||{})[k]||'').toLowerCase();
 const so=[...ns].sort((a,b)=>{const x=gv(a,DBS.k),y=gv(b,DBS.k);return(x<y?-1:x>y?1:0)*DBS.d});const ar=k=>DBS.k===k?(DBS.d>0?' ↑':' ↓'):'';
 return'<div class="dbw"><table class="dbt"><thead><tr><th data-dbs="title">Título'+ar('title')+'</th><th data-dbs="folder">Pasta'+ar('folder')+'</th>'+ks.map(k=>'<th data-dbs="'+esc(k)+'">'+esc(k)+ar(k)+'</th>').join('')+'<th data-dbs="tags">Tags'+ar('tags')+'</th><th data-dbs="updated">Atualizada'+ar('updated')+'</th><th class="dbadd"><input id="dbnk" placeholder="+ Propriedade" aria-label="Nova propriedade"></th></tr></thead><tbody>'+
 so.map(n=>'<tr><td><a class="dbn" data-id="'+n.id+'">'+esc(n.title)+'</a></td><td class="mu">'+(esc(n.folder)||'Raiz')+'</td>'+ks.map(k=>{const v=(n.props||{})[k]??'';return'<td><input class="dbc" data-dbid="'+n.id+'" data-dbk="'+esc(k)+'" type="'+(DRE.test(v)||DK.includes(k.toLowerCase())?'date':'text')+'" value="'+esc(String(v))+'"></td>'}).join('')+
 '<td>'+tagsOf(n).map(t=>'<span class="tg" data-t="'+t+'">#'+t+'</span>').join(' ')+'</td><td class="mu">'+fmtD(n.updated)+'</td><td></td></tr>').join('')+'</tbody></table></div>'}
function kGroup(ns){const ks=pkeys(ns),k=DBV[vkey()+':k']||(ks.includes('status')?'status':ks[0]||'status');return k}
function dbBoard(ns){const ks=pkeys(ns),k=kGroup(ns),vals=[...new Set(ns.map(n=>String((n.props||{})[k]||'')).filter(Boolean).concat(KXT[vkey()+k]||[]))];
 const opts=[...new Set(ks.concat([k]))];const cols=vals.concat(['']);
 return'<div class="kbh"><label>Agrupar por <select id="kbk">'+opts.map(o=>'<option'+(o===k?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label><input id="kbn" placeholder="+ Nova coluna e Enter" aria-label="Nova coluna"></div><div class="kb" data-kbk="'+esc(k)+'">'+
 cols.map(c=>{const cs=ns.filter(n=>String((n.props||{})[k]||'')===c);return'<div class="kcol" data-kv="'+esc(c)+'"><div class="kch"><b>'+(c?esc(c):'Sem '+esc(k))+'</b><small>'+cs.length+'</small></div>'+cs.map(n=>'<div class="kc" draggable="true" data-kid="'+n.id+'"><b data-id="'+n.id+'">'+esc(n.title)+'</b>'+(n.folder?'<small>'+esc(n.folder)+'</small>':'')+(tagsOf(n).length?'<div>'+tagsOf(n).slice(0,3).map(t=>'<span class="tg" data-t="'+t+'">#'+t+'</span>').join(' ')+'</div>':'')+'</div>').join('')+'<button class="kadd" data-kadd="'+esc(c)+'">+ Nova nota</button></div>'}).join('')+'</div>'}
function dbDecorate(){if(document.body.dataset.v!=='l'||view.t==='g')return;const lv=$('#lv'),gr=lv.querySelector('.gr'),lx=lv.querySelector('.lx');if(!gr||!lx)return;const m=DBV[vkey()]||'list';
 lx.insertAdjacentHTML('afterbegin','<span class="seg2 dbm"><button data-dbm="list"'+(m==='list'?' class="on"':'')+'>Cartões</button><button data-dbm="table"'+(m==='table'?' class="on"':'')+'>Tabela</button><button data-dbm="board"'+(m==='board'?' class="on"':'')+'>Quadro</button></span>');
 if(m==='list')return;const[,ns]=listFor();gr.outerHTML=m==='table'?dbTable(ns):dbBoard(ns)}
function dbRe(){go(view)}
const _go=go;go=function(v){if(v&&v.t==='g'){view=v;$('#sb').classList.remove('open');document.body.dataset.v='l';renderGraph();renderSB();return}_go(v);dbDecorate();lbBack()};
function lbBack(){if(document.body.dataset.v!=='l'||!view||view.t==='all'||view.t==='g')return;const h=document.querySelector('#lv .lh');if(!h||h.querySelector('#lb'))return;const b=document.createElement('button');b.id='lb';b.className='lback';b.setAttribute('aria-label','Voltar');b.textContent='← Voltar';h.insertBefore(b,h.firstChild)}
document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('#lb')))return;e.preventDefault();if(view.t==='f'&&String(view.f||'').includes('/'))go({t:'f',f:view.f.slice(0,view.f.lastIndexOf('/'))});else go({t:'all'})});
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;let a;
 if(t.dataset.dbm){e.stopImmediatePropagation();DBV[vkey()]=t.dataset.dbm;try{localStorage.setItem('ln:dbv',JSON.stringify(DBV))}catch(x){}dbRe()}
 else if(a=t.closest('th[data-dbs]')){const k=a.dataset.dbs;DBS=DBS.k===k?{k,d:-DBS.d}:{k,d:1};dbRe()}
 else if(t.dataset.kadd!==undefined){e.stopImmediatePropagation();const k=t.closest('.kb').dataset.kbk,v=t.dataset.kadd;newNote(view.t==='f'?view.f:'');const n=cur();if(n&&v){n.props=n.props||{};n.props[k]=v;save();renderPr()}}},true);
document.addEventListener('change',e=>{const t=e.target;
 if(t.classList&&t.classList.contains('dbc')){const n=S.notes.find(x=>x.id===t.dataset.dbid);if(!n)return;n.props=n.props||{};n.props[t.dataset.dbk]=t.value;n.updated=now();saveN(n);renderCal&&renderCal()}
 else if(t.id==='kbk'){DBV[vkey()+':k']=t.value;try{localStorage.setItem('ln:dbv',JSON.stringify(DBV))}catch(x){}dbRe()}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter')return;
 if(t.id==='dbnk'){const k=t.value.trim().replace(/[:\n]/g,'');if(!k||RES.includes(k))return;const[,ns]=listFor();ns.forEach(n=>{n.props=n.props||{};if(!(k in n.props)){n.props[k]='';saveN(n)}});dbRe()}
 else if(t.id==='kbn'){const v=t.value.trim();if(!v)return;const k=t.closest('#lv').querySelector('.kb').dataset.kbk,kk=vkey()+k;(KXT[kk]=KXT[kk]||[]).push(v);dbRe()}
 else if(t.classList&&t.classList.contains('dbc'))t.blur()});
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('.kc');if(!c)return;e.stopImmediatePropagation();e.dataTransfer.setData('text/x-ln-kb',c.dataset.kid);e.dataTransfer.effectAllowed='move';c.classList.add('drag')},true);
document.addEventListener('dragend',e=>{const c=e.target.closest&&e.target.closest('.kc');if(c)c.classList.remove('drag')});
document.addEventListener('dragover',e=>{const col=e.target.closest&&e.target.closest('.kcol');if(!col||!e.dataTransfer.types.includes('text/x-ln-kb'))return;e.preventDefault();document.querySelectorAll('.kcol.ov').forEach(x=>x!==col&&x.classList.remove('ov'));col.classList.add('ov')});
document.addEventListener('drop',e=>{const col=e.target.closest&&e.target.closest('.kcol');if(!col)return;const id=e.dataTransfer.getData('text/x-ln-kb');if(!id)return;e.preventDefault();e.stopImmediatePropagation();
 const n=S.notes.find(x=>x.id===id),k=col.closest('.kb').dataset.kbk,v=col.dataset.kv;if(!n)return;n.props=n.props||{};if(v)n.props[k]=v;else delete n.props[k];n.updated=now();saveN(n);dbRe()},true);
/* toque: mover cartão no quadro pelo menu */
document.addEventListener('contextmenu',e=>{const c=e.target.closest&&e.target.closest('.kc');if(!c)return;e.preventDefault();const kb=c.closest('.kb'),cols=[...kb.querySelectorAll('.kcol')].map(x=>x.dataset.kv);
 const m=$('#xm');m.innerHTML='<div class="row"><b>Mover para</b></div>'+cols.map(v=>'<button data-kmv="'+esc(v)+'" data-kid="'+c.dataset.kid+'">'+(v?esc(v):'Sem '+esc(kb.dataset.kbk))+'</button>').join('');m.dataset.kbk=kb.dataset.kbk;m.style.left=Math.min(e.clientX,innerWidth-220)+'px';m.style.top=Math.min(e.clientY,innerHeight-200)+'px';m.hidden=false});
document.addEventListener('click',e=>{const t=e.target;if(t.dataset&&t.dataset.kmv!==undefined){e.stopImmediatePropagation();const n=S.notes.find(x=>x.id===t.dataset.kid),k=$('#xm').dataset.kbk;$('#xm').hidden=true;if(!n)return;n.props=n.props||{};if(t.dataset.kmv)n.props[k]=t.dataset.kmv;else delete n.props[k];n.updated=now();saveN(n);dbRe()}},true);

/* grafo de ligações */
(function(){const c=$('#s-cal');if(!c)return;const d=document.createElement('div');d.className='it';d.id='gph';d.innerHTML='<span>Grafo de ligações</span><small>◎</small>';c.before(d)})();
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#gph')){e.stopImmediatePropagation();go({t:'g'})}},true);
let GO={tags:false,fold:false},GS=null;
function gData(){const byT=new Map(S.notes.map(n=>[n.title.toLowerCase(),n])),N=S.notes.map(n=>({id:n.id,l:n.title,k:'n',f:n.folder})),E=[],seen=new Set();
 const add=(a,b)=>{if(a===b)return;const k=a<b?a+'|'+b:b+'|'+a;if(seen.has(k))return;seen.add(k);E.push([a,b])};
 S.notes.forEach(n=>{const re=/(?:\[\[|@\[)([^\]|]+)/g;let m;while(m=re.exec(n.body)){const d=m[1].trim();if(/^(pasta|folder)\//i.test(d))continue;const t=byT.get(d.toLowerCase());if(t)add(n.id,t.id)}
  if(GO.tags)tagsOf(n).forEach(t=>{const id='#'+t;if(!N.some(x=>x.id===id))N.push({id,l:'#'+t,k:'t'});add(n.id,id)});
  if(GO.fold&&n.folder){const id='/'+n.folder;if(!N.some(x=>x.id===id))N.push({id,l:n.folder,k:'f',f:n.folder});add(n.id,id)}});
 return{N,E}}
function renderGraph(){const lv=$('#lv');lv.innerHTML='<div class="lh"><h2>Grafo de ligações</h2><span class="lx"><label><input type="checkbox" id="gtg"'+(GO.tags?' checked':'')+'> Tags</label><label><input type="checkbox" id="gfd"'+(GO.fold?' checked':'')+'> Pastas</label><input id="gq" type="search" placeholder="Destacar…" aria-label="Destacar notas"><button id="gfit">Ajustar</button></span></div><div class="gwrap"><svg id="gsv"><g id="gvp"></g></svg><p class="mu gtip">Arraste para mover · roda do mouse para zoom · clique numa nota para abrir</p></div>';
 const{N,E}=gData(),sv=$('#gsv'),W0=sv.clientWidth||800,H0=sv.clientHeight||560,deg={};E.forEach(([a,b])=>{deg[a]=(deg[a]||0)+1;deg[b]=(deg[b]||0)+1});
 const idx=new Map(N.map((n,i)=>[n.id,i]));N.forEach((n,i)=>{const a=i*2.399,r=12*Math.sqrt(i+1);n.x=W0/2+r*Math.cos(a);n.y=H0/2+r*Math.sin(a);n.vx=0;n.vy=0;n.r=n.k==='n'?5+Math.sqrt(deg[n.id]||0)*2.4:4+Math.sqrt(deg[n.id]||0)*1.6});
 const L=E.map(([a,b])=>[idx.get(a),idx.get(b)]),cur0=curId,col=n=>n.k==='t'?'var(--mu)':(n.f&&FCLR[n.f.split('/')[0]])||(n.f&&FCLR[n.f])||'var(--gold)';
 const g=$('#gvp');g.innerHTML='<g class="ge">'+L.map(()=>'<line/>').join('')+'</g><g class="gn">'+N.map((n,i)=>'<g class="gnd'+(n.k!=='n'?' gx':'')+(n.id===cur0?' gcur':'')+'" data-gi="'+i+'"><circle r="'+n.r.toFixed(1)+'" style="fill:'+col(n)+'"/><text dy="'+(n.r+12).toFixed(1)+'">'+esc(n.l.length>28?n.l.slice(0,27)+'…':n.l)+'</text></g>').join('')+'</g>';
 const lines=[...g.querySelectorAll('.ge line')],nodes=[...g.querySelectorAll('.gnd')];let T={x:0,y:0,z:1},alpha=1,raf=0,drag=null,moved=0;
 const tick=()=>{const n=N.length;for(let i=0;i<n;i++){const a=N[i];for(let j=i+1;j<n;j++){const b=N[j];let dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy||.01;if(d2>90000)continue;const f=1400/d2*alpha,d=Math.sqrt(d2);dx/=d;dy/=d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}}
  L.forEach(([i,j])=>{const a=N[i],b=N[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-90)*.04*alpha;a.vx+=dx/d*f;a.vy+=dy/d*f;b.vx-=dx/d*f;b.vy-=dy/d*f});
  N.forEach(a=>{a.vx+=(W0/2-a.x)*.006*alpha;a.vy+=(H0/2-a.y)*.006*alpha;if(drag&&a===drag.n)return;a.vx*=.6;a.vy*=.6;a.x+=a.vx;a.y+=a.vy});alpha*=.985};
 const draw=()=>{L.forEach(([i,j],k)=>{const l=lines[k];l.setAttribute('x1',N[i].x.toFixed(1));l.setAttribute('y1',N[i].y.toFixed(1));l.setAttribute('x2',N[j].x.toFixed(1));l.setAttribute('y2',N[j].y.toFixed(1))});nodes.forEach((e,i)=>e.setAttribute('transform','translate('+N[i].x.toFixed(1)+' '+N[i].y.toFixed(1)+')'));g.setAttribute('transform','translate('+T.x+' '+T.y+') scale('+T.z+')')};
 const run=()=>{cancelAnimationFrame(raf);const st=()=>{if(!document.body.contains(sv))return;tick();draw();if(alpha>.02||drag)raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st)};
 const fit=()=>{if(!N.length)return;const xs=N.map(n=>n.x),ys=N.map(n=>n.y),x0=Math.min(...xs)-120,x1=Math.max(...xs)+120,y0=Math.min(...ys)-40,y1=Math.max(...ys)+50,w=sv.clientWidth||W0,h=sv.clientHeight||H0,z=Math.min(1.4,w/(x1-x0),h/(y1-y0));T={z,x:(w-(x1-x0)*z)/2-x0*z,y:(h-(y1-y0)*z)/2-y0*z};draw()};
 for(let i=0;i<220;i++)tick();alpha=.25;fit();run();
 const wp=e=>{const r=sv.getBoundingClientRect();return[(e.clientX-r.left-T.x)/T.z,(e.clientY-r.top-T.y)/T.z]};
 sv.addEventListener('pointerdown',e=>{const nd=e.target.closest('.gnd');moved=0;sv.setPointerCapture(e.pointerId);if(nd){drag={n:N[+nd.dataset.gi],nd};alpha=Math.max(alpha,.3);run()}else drag={pan:[e.clientX,e.clientY,T.x,T.y]}});
 sv.addEventListener('pointermove',e=>{if(!drag)return;moved++;if(drag.pan){T.x=drag.pan[2]+e.clientX-drag.pan[0];T.y=drag.pan[3]+e.clientY-drag.pan[1];draw()}else{const p=wp(e);drag.n.x=p[0];drag.n.y=p[1];drag.n.vx=drag.n.vy=0;draw()}});
 sv.addEventListener('pointerup',()=>{const d=drag;drag=null;if(d&&d.n&&moved<3&&d.n.k==='n')openId(d.n.id);else if(d&&d.n&&moved<3&&d.n.k==='t'){$('#q').value=d.n.l;go({t:'q',q:d.n.l})}else if(d&&d.n&&moved<3&&d.n.k==='f')go({t:'f',f:d.n.f})});
 sv.addEventListener('wheel',e=>{e.preventDefault();const r=sv.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top,f=Math.exp(-e.deltaY*.0018),z=Math.max(.15,Math.min(5,T.z*f));T.x=cx-(cx-T.x)*z/T.z;T.y=cy-(cy-T.y)*z/T.z;T.z=z;draw()},{passive:false});
 sv.addEventListener('pointerover',e=>{const nd=e.target.closest('.gnd');if(!nd)return;const i=+nd.dataset.gi,nb=new Set([i]);L.forEach(([a,b])=>{if(a===i)nb.add(b);if(b===i)nb.add(a)});sv.classList.add('ghov');nodes.forEach((x,k)=>x.classList.toggle('gon',nb.has(k)));lines.forEach((x,k)=>x.classList.toggle('gon',L[k][0]===i||L[k][1]===i))});
 sv.addEventListener('pointerout',e=>{if(e.target.closest('.gnd'))sv.classList.remove('ghov')});
 $('#gfit').onclick=fit;$('#gtg').onchange=e=>{GO.tags=e.target.checked;renderGraph()};$('#gfd').onchange=e=>{GO.fold=e.target.checked;renderGraph()};
 $('#gq').oninput=e=>{const q=e.target.value.trim().toLowerCase();sv.classList.toggle('gfil',!!q);nodes.forEach((x,i)=>x.classList.toggle('gmatch',!!q&&N[i].l.toLowerCase().includes(q)))}}
const _renderSB=renderSB;renderSB=function(){_renderSB();const g=$('#gph');if(g)g.classList.toggle('on',view.t==='g')};

Object.assign(EN,{"Fechar barra lateral":"Close sidebar","Abrir barra lateral":"Open sidebar","Folha infinita":"Infinite sheet","Folha normal":"Normal sheet","Folha sem limites, com mão e zoom":"Unlimited sheet with hand tool and zoom","Voltar para folha normal":"Back to a normal sheet","Mão":"Hand","Mover a folha":"Move the sheet","Afastar":"Zoom out","Aproximar":"Zoom in","Ajustar":"Fit","Ajustar à tela":"Fit to screen","Tela cheia":"Full screen","Sair da tela cheia":"Exit full screen","Personalizado":"Custom","Enviar fundo…":"Upload background…","Imagem…":"Image…","Usar uma imagem, SVG ou PDF como fundo":"Use an image, SVG or PDF as background","Não foi possível usar esse arquivo como fundo":"Could not use that file as a background","Exportar com anotações":"Export with annotations","Baixar o PDF com traços, grifos e textos":"Download the PDF with strokes, highlights and text","Cartões":"Cards","Tabela":"Table","Quadro":"Board","Atualizada":"Updated","+ Propriedade":"+ Property","Agrupar por":"Group by","+ Nova coluna e Enter":"+ New column and Enter","+ Nova nota":"+ New note","Mover para":"Move to","Grafo de ligações":"Link graph","Destacar…":"Highlight…","Arraste para mover · roda do mouse para zoom · clique numa nota para abrir":"Drag to move · scroll to zoom · click a note to open it","Nova propriedade":"New property","Nova coluna":"New column","Destacar notas":"Highlight notes"});
ENR.push([/^Sem (.*)$/,'No $1'],[/^Preparando (\d+)\/(\d+)…$/,'Preparing $1/$2…']);
/*NEW5-END*/
