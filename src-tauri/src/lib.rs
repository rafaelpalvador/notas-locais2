use serde::{Deserialize, Serialize};
use std::{fs, path::{Path, PathBuf}};
use tauri::{Emitter, Manager};
use tauri_plugin_deep_link::DeepLinkExt;
mod mcp;

#[derive(Serialize, Deserialize, Clone, Default)]
pub(crate) struct Note {
    pub id: String, pub title: String, pub folder: String, pub created: String, pub updated: String, pub body: String,
    #[serde(default)] pub tags: Vec<String>,
    #[serde(default)] pub props: std::collections::BTreeMap<String, String>,
}
#[derive(Serialize)]
struct Vault { notes: Vec<Note>, folders: Vec<String>, root: String }

// Cofre = ~/Documents/NotasLocais (pastas reais + arquivos .md + assets/)
fn default_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    #[cfg(mobile)]
    { Ok(app.path().app_data_dir().map_err(|e| e.to_string())?.join("NotasLocais")) }
    #[cfg(not(mobile))]
    {
        // sem pasta Documentos configurada (ex.: Linux mínimo): usa ~/Documents, senão a pasta de dados do app
        let base = app.path().document_dir().ok()
            .or_else(|| app.path().home_dir().ok().map(|h| h.join("Documents")))
            .or_else(|| app.path().app_data_dir().ok())
            .ok_or_else(|| "Não achei uma pasta para guardar as notas".to_string())?;
        Ok(base.join("NotasLocais"))
    }
}
fn cfg(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let d = app.path().app_config_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&d).map_err(|e| e.to_string())?;
    Ok(d.join("vault.txt"))
}
/// "~/Notas" escrito à mão tem de ser a pasta pessoal, não uma pasta chamada "~"
pub(crate) fn expand_path(s: &str) -> PathBuf {
    let s = s.trim();
    if s == "~" || s.starts_with("~/") || s.starts_with("~\\") {
        if let Some(h) = std::env::var_os(if cfg!(windows) { "USERPROFILE" } else { "HOME" }) {
            return PathBuf::from(h).join(s[1..].trim_start_matches(['/', '\\']));
        }
    }
    PathBuf::from(s)
}
fn root(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let custom = cfg(app).ok().and_then(|p| fs::read_to_string(p).ok()).map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
    let r = match custom {
        Some(p) => expand_path(&p),
        None => default_dir(app)?,
    };
    fs::create_dir_all(r.join("assets")).map_err(|e| e.to_string())?;
    Ok(r)
}
#[tauri::command]
fn set_vault(app: tauri::AppHandle, path: String) -> Result<String, String> {
    let c = cfg(&app)?;
    let p = path.trim();
    if p.is_empty() {
        let _ = fs::remove_file(&c);
    } else {
        // guarda sempre o caminho absoluto resolvido: um caminho relativo
        // apontava para sítios diferentes conforme o lançamento (menu/terminal)
        let dir = expand_path(p);
        fs::create_dir_all(dir.join("assets")).map_err(|e| e.to_string())?;
        let abs = fs::canonicalize(&dir).unwrap_or(dir);
        write_atomic(&c, abs.to_string_lossy().as_bytes())?;
    }
    Ok(root(&app)?.to_string_lossy().into())
}
pub(crate) fn safe(s: &str) -> String {
    let t: String = s.chars().map(|c| {
        if "\\/:*?\"<>|".contains(c) || c.is_control() { '-' } else { c }
    }).collect();
    let t = t.trim().trim_matches('.').to_string();
    if t.is_empty() { "Sem título".into() } else { t }
}
/// Título completo fica no frontmatter; só o nome do arquivo é limitado
/// em bytes UTF-8. Sem isto, título longo passava do limite de nome do
/// sistema de arquivos e a gravação falhava, voltando o título antigo.
pub(crate) fn safe_title_stem(s: &str) -> String {
    let mut t = safe(s);
    while t.len() > 160 { t.pop(); }
    let t = t.trim().trim_matches('.').trim().to_string();
    if t.is_empty() { "Sem título".into() } else { t }
}
pub(crate) fn parse(text: &str, folder: &str, stem: &str) -> Note {
    let norm = if text.contains('\r') { std::borrow::Cow::Owned(text.replace("\r\n", "\n").replace('\r', "\n")) } else { std::borrow::Cow::Borrowed(text) };
    let text = norm.as_ref();
    let mut n = Note { title: stem.into(), folder: folder.into(), body: text.into(), ..Default::default() };
    if let Some(rest) = text.strip_prefix("---\n") {
        if let Some((fm, body)) = rest.split_once("\n---") {
            for l in fm.lines() {
                if let Some((k, v)) = l.split_once(':') {
                    let v = v.trim();
                    let v = v.strip_prefix('"').unwrap_or(v);
                    let v = v.strip_suffix('"').unwrap_or(v).replace("\\\"", "\"");
                    match k.trim() {
                        "id" => n.id = v,
                        "title" => n.title = v,
                        "created" => n.created = v,
                        "updated" => n.updated = v,
                        "tags" => {
                            let inner = v.trim().strip_prefix('[').and_then(|s| s.strip_suffix(']')).unwrap_or(&v);
                            n.tags = inner.split(',').map(|t| t.trim().trim_matches('"').trim_start_matches('#').to_string()).filter(|t| !t.is_empty()).collect();
                        }
                        "folder" => {},
                        key => { n.props.insert(key.to_string(), v); }
                    }
                }
            }
            let b = body.strip_prefix("\n\n").or_else(|| body.strip_prefix('\n')).unwrap_or(body);
            n.body = b.to_string();
        }
    }
    n
}
pub(crate) fn render(note: &Note) -> String {
    let clean_val = |s: &str| s.replace(['\r', '\n'], " ").replace('"', "\\\"");
    let extra: String = note.props.iter().filter(|(k, _)| !k.is_empty() && !k.contains(':') && !k.contains('\n') && !k.contains('\r'))
        .map(|(k, v)| format!("\n{}: \"{}\"", k, clean_val(v))).collect();
    format!(
        "---\nid: \"{}\"\ntitle: \"{}\"\ncreated: {}\nupdated: {}\ntags: [{}]{}\n---\n\n{}",
        clean_val(&note.id), clean_val(&note.title), clean_val(&note.created), clean_val(&note.updated), note.tags.join(", "), extra, note.body
    )
}
pub(crate) fn walk(dir: &Path, base: &Path, notes: &mut Vec<Note>, folders: &mut Vec<String>) {
    walk_seen(dir, base, notes, folders, &mut std::collections::HashSet::new())
}
fn walk_seen(dir: &Path, base: &Path, notes: &mut Vec<Note>, folders: &mut Vec<String>, seen: &mut std::collections::HashSet<PathBuf>) {
    // symlink circular dentro do cofre não pode dar recursão infinita
    if let Ok(c) = fs::canonicalize(dir) { if !seen.insert(c) { return; } }
    let Ok(rd) = fs::read_dir(dir) else { return };
    for e in rd.flatten() {
        let p = e.path();
        let rel = p.strip_prefix(base).unwrap();
        if p.is_dir() {
            let name = e.file_name().to_string_lossy().to_string();
            if name == "assets" || name.starts_with('.') { continue; }
            folders.push(rel.to_string_lossy().replace('\\', "/"));
            walk_seen(&p, base, notes, folders, seen);
        } else if p.extension().map_or(false, |x| x.eq_ignore_ascii_case("md")) {
            if let Ok(t) = fs::read_to_string(&p) {
                let folder = rel.parent().map(|x| x.to_string_lossy().replace('\\', "/")).unwrap_or_default();
                notes.push(parse(&t, &folder, &p.file_stem().unwrap().to_string_lossy()));
            }
        }
    }
}
pub(crate) fn find(dir: &Path, id: &str) -> Option<PathBuf> {
    find_seen(dir, id, &mut std::collections::HashSet::new())
}
fn find_seen(dir: &Path, id: &str, seen: &mut std::collections::HashSet<PathBuf>) -> Option<PathBuf> {
    if let Ok(c) = fs::canonicalize(dir) { if !seen.insert(c) { return None; } }
    for e in fs::read_dir(dir).ok()?.flatten() {
        let p = e.path();
        if p.is_dir() {
            let name = e.file_name().to_string_lossy().to_string();
            if name == "assets" || name.starts_with('.') { continue; }
            if let Some(x) = find_seen(&p, id, seen) { return Some(x); }
        } else if p.extension().map_or(false, |x| x.eq_ignore_ascii_case("md")) {
            if let Ok(t) = fs::read_to_string(&p) {
                let key = format!("id: \"{}\"", id);
                if t.lines().take(8).any(|l| l.trim() == key) { return Some(p); }
            }
        }
    }
    None
}
#[tauri::command]
fn load_vault(app: tauri::AppHandle) -> Result<Vault, String> {
    let r = root(&app)?;
    let (mut notes, mut folders) = (vec![], vec![]);
    walk(&r, &r, &mut notes, &mut folders);
    folders.sort();
    Ok(Vault { notes, folders, root: r.to_string_lossy().into() })
}
/// Grava via ficheiro temporário + rename na mesma pasta: um crash/falta de
/// energia a meio nunca deixa a nota truncada/vazia.
pub(crate) fn write_atomic(path: &Path, data: &[u8]) -> Result<(), String> {
    use std::io::Write;
    // se a nota é um symlink, grava no destino (não substitui o link)
    let target = if path.symlink_metadata().map_or(false, |m| m.file_type().is_symlink()) {
        fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf())
    } else { path.to_path_buf() };
    let dir = target.parent().ok_or_else(|| "caminho inválido".to_string())?;
    let name = target.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
    // tmp único por chamada e criado com create_new: duas gravações da mesma
    // nota no mesmo processo (ou um symlink pré-plantado com o nome previsível
    // antigo) não partilham nem desviam o ficheiro temporário.
    static TMP_SEQ: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
    let mut tmp = PathBuf::new();
    let mut file = None;
    for _ in 0..100 {
        let seq = TMP_SEQ.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        tmp = dir.join(format!(".{name}.tmp-{}-{seq}", std::process::id()));
        match fs::OpenOptions::new().write(true).create_new(true).open(&tmp) {
            Ok(f) => { file = Some(f); break; }
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(e.to_string()),
        }
    }
    let mut f = file.ok_or_else(|| "não consegui criar ficheiro temporário".to_string())?;
    let grava = (|| -> Result<(), String> {
        f.write_all(data).map_err(|e| e.to_string())?;
        f.sync_all().map_err(|e| e.to_string())?;
        drop(f);
        fs::rename(&tmp, &target).map_err(|e| e.to_string())?;
        // durabilidade do rename em si (sem isto, queda de energia pode
        // ressuscitar a versão antiga mesmo com o conteúdo sincronizado)
        #[cfg(unix)]
        if let Ok(d) = fs::File::open(dir) { let _ = d.sync_all(); }
        Ok(())
    })();
    if grava.is_err() { let _ = fs::remove_file(&tmp); }
    grava
}
/// Primeiro nome livre para a nota: "Título.md", depois "Título (id4).md",
/// "Título (id4-2).md"... Sem o ciclo, se o nome com id4 já fosse de outra
/// nota, a gravação sobrescrevia essa outra nota em silêncio.
pub(crate) fn note_path(dir: &Path, stem: &str, id: &str, old: Option<&Path>) -> PathBuf {
    let first = dir.join(format!("{stem}.md"));
    if !first.exists() || old == Some(first.as_path()) { return first; }
    let short: String = id.chars().take(4).collect();
    for k in 1.. {
        let name = if k == 1 { format!("{stem} ({short}).md") } else { format!("{stem} ({short}-{k}).md") };
        let p = dir.join(name);
        if !p.exists() || old == Some(p.as_path()) { return p; }
    }
    unreachable!()
}
#[tauri::command]
fn save_note(app: tauri::AppHandle, note: Note) -> Result<(), String> {
    let r = root(&app)?;
    let mut dir = r.clone();
    for s in note.folder.split('/').filter(|s| !s.is_empty() && *s != "..") { dir.push(safe(s)); }
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let old = find(&r, &note.id);
    let path = note_path(&dir, &safe_title_stem(&note.title), &note.id, old.as_deref());
    let text = render(&note);
    write_atomic(&path, text.as_bytes())?;
    if let Some(o) = old { if o != path { let _ = fs::remove_file(o); } }
    Ok(())
}

#[derive(Serialize)]
struct ExportOutcome { outcome: String, path: Option<String> }
/// Desktop: diálogo nativo de guardar e gravação atómica no caminho que a
/// pessoa escolheu. Mobile responde unsupported e o JS abre a folha de
/// compartilhar. O caminho nunca vem do frontend.
#[tauri::command]
async fn export_file(app: tauri::AppHandle, name: String, data: Vec<u8>) -> Result<ExportOutcome, String> {
    #[cfg(mobile)]
    { let _ = (app, name, data); Ok(ExportOutcome { outcome: "unsupported".into(), path: None }) }
    #[cfg(not(mobile))]
    {
        use tauri_plugin_dialog::DialogExt;
        let filename = safe(&name);
        let ext = Path::new(&filename).extension().and_then(|e| e.to_str()).unwrap_or("").to_string();
        let mut builder = app.dialog().file().set_file_name(&filename);
        if !ext.is_empty() { builder = builder.add_filter(ext.to_uppercase(), &[ext.as_str()]); }
        let Some(picked) = builder.blocking_save_file() else {
            return Ok(ExportOutcome { outcome: "cancelled".into(), path: None });
        };
        let mut path = picked.into_path().map_err(|e| e.to_string())?;
        if !ext.is_empty() && path.extension().and_then(|e| e.to_str()).map(|e| e.eq_ignore_ascii_case(&ext)) != Some(true) {
            path.set_extension(&ext);
        }
        if let Some(parent) = path.parent() { fs::create_dir_all(parent).map_err(|e| e.to_string())?; }
        write_atomic(&path, &data)?;
        Ok(ExportOutcome { outcome: "saved".into(), path: Some(path.to_string_lossy().into()) })
    }
}
#[tauri::command]
fn delete_note(app: tauri::AppHandle, id: String) -> Result<(), String> {
    let r = root(&app)?;
    if let Some(p) = find(&r, &id) { fs::remove_file(p).map_err(|e| e.to_string())?; }
    Ok(())
}
#[tauri::command]
fn create_folder(app: tauri::AppHandle, path: String) -> Result<(), String> {
    let mut d = root(&app)?;
    for s in path.split('/').filter(|s| !s.is_empty() && *s != "..") { d.push(safe(s)); }
    fs::create_dir_all(d).map_err(|e| e.to_string())
}
#[tauri::command]
fn save_asset(app: tauri::AppHandle, name: String, data: Vec<u8>) -> Result<(), String> {
    write_atomic(&root(&app)?.join("assets").join(safe(&name)), &data)
}
#[tauri::command]
fn read_asset(app: tauri::AppHandle, name: String) -> Result<Vec<u8>, String> {
    fs::read(root(&app)?.join("assets").join(safe(&name))).map_err(|e| e.to_string())
}
fn safe_path(base: &Path, rel: &str) -> PathBuf {
    let mut p = base.to_path_buf();
    for s in rel.split('/').filter(|s| !s.is_empty() && *s != "..") { p.push(safe(s)); }
    p
}
fn prune_empty(d: &Path) -> bool {
    // symlink para fora do cofre: não apagar nada do outro lado nem o link
    if d.symlink_metadata().map_or(false, |m| m.file_type().is_symlink()) { return false; }
    let Ok(rd) = fs::read_dir(d) else { return true };
    for e in rd.flatten() {
        let p = e.path();
        if p.is_dir() && !p.symlink_metadata().map_or(false, |m| m.file_type().is_symlink()) {
            if !prune_empty(&p) { return false; }
        } else { return false; }
    }
    fs::remove_dir(d).is_ok()
}
fn do_rename(base: &Path, from: &str, to: &str) -> Result<(), String> {
    let (a, b) = (safe_path(base, from), safe_path(base, to));
    if !a.exists() { return fs::create_dir_all(&b).map_err(|e| e.to_string()); }
    if b.exists() { return Err("A pasta de destino já existe.".into()); }
    if let Some(p) = b.parent() { fs::create_dir_all(p).map_err(|e| e.to_string())?; }
    fs::rename(&a, &b).map_err(|e| e.to_string())
}
#[tauri::command]
fn rename_folder(app: tauri::AppHandle, from: String, to: String) -> Result<(), String> {
    do_rename(&root(&app)?, &from, &to)
}
#[tauri::command]
fn delete_folder(app: tauri::AppHandle, path: String) -> Result<(), String> {
    let r = root(&app)?;
    let p = safe_path(&r, &path);
    if p != r { prune_empty(&p); }
    Ok(())
}
// ---------- HTTP (WebDAV) sem limites de CORS ----------
#[derive(Serialize)]
struct HttpOut { status: u16, body: String, headers: std::collections::BTreeMap<String, String> }
#[tauri::command]
async fn http_req(method: String, url: String, headers: std::collections::BTreeMap<String, String>, body: Option<String>) -> Result<HttpOut, String> {
    use base64::Engine;
    let b64 = base64::engine::general_purpose::STANDARD;
    let m = reqwest::Method::from_bytes(method.as_bytes()).map_err(|e| e.to_string())?;
    let mut cb = reqwest::Client::builder().timeout(std::time::Duration::from_secs(180));
    // endereços locais (http://, Wi-Fi) nunca passam por proxy/VPN/antivírus do sistema
    if url.starts_with("http://") { cb = cb.no_proxy(); }
    let client = cb.build().map_err(|e| e.to_string())?;
    let mut rq = client.request(m, &url);
    for (k, v) in headers.iter() { rq = rq.header(k.as_str(), v.as_str()); }
    if let Some(b) = body { rq = rq.body(b64.decode(b).map_err(|e| e.to_string())?); }
    let rs = rq.send().await.map_err(|e| {
        let mut m = e.to_string();
        let mut src: Option<&(dyn std::error::Error + 'static)> = std::error::Error::source(&e);
        while let Some(c) = src { m.push_str(": "); m.push_str(&c.to_string()); src = c.source(); }
        m
    })?;
    let status = rs.status().as_u16();
    let mut hs = std::collections::BTreeMap::new();
    for (k, v) in rs.headers().iter() { if let Ok(s) = v.to_str() { hs.insert(k.as_str().to_string(), s.to_string()); } }
    let bytes = rs.bytes().await.map_err(|e| e.to_string())?;
    Ok(HttpOut { status, body: b64.encode(&bytes), headers: hs })
}
// ---------- editor externo ----------
#[derive(Serialize)]
struct ExtOut { path: String, mtime: u64, body: String }
fn mtime_ms(p: &Path) -> u64 {
    fs::metadata(p).and_then(|m| m.modified()).ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map(|d| d.as_millis() as u64).unwrap_or(0)
}
fn note_file(app: &tauri::AppHandle, id: &str) -> Result<PathBuf, String> {
    let r = root(app)?;
    find(&r, id).ok_or_else(|| "Nota ainda não salva no disco".to_string())
}
// Linux: "abrir no bloco de notas" não pode exigir o gedit (no KDE/CachyOS
// ele normalmente não existe; o editor é o Kate). Respeita $VISUAL/$EDITOR e,
// sem eles, usa o primeiro editor de texto instalado que encontrar.
#[cfg(all(unix, not(target_os = "macos"), not(mobile)))]
fn prog_exists(prog: &str) -> bool {
    let p = Path::new(prog);
    if p.components().count() > 1 { return p.exists(); }
    std::env::var_os("PATH").map_or(false, |paths| std::env::split_paths(&paths).any(|d| d.join(prog).exists()))
}
/// Programas externos não podem herdar o ambiente do AppImage (LD_LIBRARY_PATH
/// etc. apontam para as bibliotecas empacotadas, não para as do sistema).
#[cfg(all(unix, not(target_os = "macos"), not(mobile)))]
fn clean_env(cmd: &mut std::process::Command) {
    for v in ["APPDIR", "APPIMAGE", "LD_LIBRARY_PATH", "GIO_MODULE_DIR", "GDK_PIXBUF_MODULE_FILE", "GST_PLUGIN_SYSTEM_PATH", "GST_PLUGIN_SYSTEM_PATH_1_0", "GTK_PATH", "XDG_DATA_DIRS"] {
        cmd.env_remove(v);
    }
}
#[cfg(all(unix, not(target_os = "macos"), not(mobile)))]
fn linux_text_editor() -> Option<Vec<String>> {
    let exists = prog_exists;
    for var in ["VISUAL", "EDITOR"] {
        if let Ok(v) = std::env::var(var) {
            let parts: Vec<String> = v.split_whitespace().map(|s| s.to_string()).collect();
            if parts.first().map_or(false, |p| exists(p)) { return Some(parts); }
        }
    }
    ["kate", "kwrite", "gnome-text-editor", "gedit", "mousepad", "xed", "code", "codium"]
        .iter().find(|p| exists(p)).map(|p| vec![p.to_string()])
}
#[tauri::command]
fn ext_open(app: tauri::AppHandle, id: String, with: Option<String>) -> Result<ExtOut, String> {
    let p = note_file(&app, &id)?;
    #[cfg(mobile)]
    { let _ = (&with, &p); return Err("Editor externo não está disponível no celular".into()); }
    #[cfg(not(mobile))]
    {
        let ps = p.to_string_lossy().to_string();
        let w = with.unwrap_or_default();
        // só nome de programa simples (notepad, TextEdit, __editor__): nada de
        // caminho nem metacaracteres de shell vindos da webview
        if !w.is_empty() && w != "__editor__" && !w.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-')) {
            return Err("Editor externo inválido".into());
        }
        let mut cmd: std::process::Command;
        #[cfg(target_os = "windows")]
        {
            use std::os::windows::process::CommandExt;
            if w.is_empty() { cmd = std::process::Command::new("cmd"); cmd.args(["/C", "start", "", ps.as_str()]); }
            else { cmd = std::process::Command::new(w.as_str()); cmd.arg(ps.as_str()); }
            cmd.creation_flags(0x08000000);
        }
        #[cfg(target_os = "macos")]
        { cmd = std::process::Command::new("open"); if !w.is_empty() { cmd.args(["-a", w.as_str()]); } cmd.arg(&ps); }
        #[cfg(all(unix, not(target_os = "macos")))]
        {
            if w.is_empty() { cmd = std::process::Command::new("xdg-open"); cmd.arg(&ps); }
            else if w == "__editor__" || w == "gedit" {
                match linux_text_editor() {
                    Some(parts) => { cmd = std::process::Command::new(&parts[0]); cmd.args(&parts[1..]); cmd.arg(&ps); }
                    None => { cmd = std::process::Command::new("xdg-open"); cmd.arg(&ps); }
                }
            }
            else { cmd = std::process::Command::new(&w); cmd.arg(&ps); }
        }
        #[cfg(all(unix, not(target_os = "macos")))]
        clean_env(&mut cmd);
        cmd.spawn().map_err(|e| e.to_string())?;
        let t = fs::read_to_string(&p).map_err(|e| e.to_string())?.replace("\r\n", "\n");
        let stem = p.file_stem().map(|s| s.to_string_lossy().to_string()).unwrap_or_default();
        let n = parse(&t, "", &stem);
        Ok(ExtOut { path: ps, mtime: mtime_ms(&p), body: n.body })
    }
}

#[tauri::command]
fn ext_reveal(app: tauri::AppHandle, id: String) -> Result<(), String> {
    let p = note_file(&app, &id)?;
    #[cfg(mobile)]
    { let _ = p; return Err("Indisponível no celular".into()); }
    #[cfg(not(mobile))]
    {
        let ps = p.to_string_lossy().to_string();
        #[cfg(target_os = "windows")]
        { use std::os::windows::process::CommandExt; std::process::Command::new("explorer").arg(format!("/select,{}", ps)).creation_flags(0x08000000).spawn().map_err(|e| e.to_string())?; }
        #[cfg(target_os = "macos")]
        { std::process::Command::new("open").args(["-R", ps.as_str()]).spawn().map_err(|e| e.to_string())?; }
        #[cfg(all(unix, not(target_os = "macos")))]
        {
            let mut cmd = if prog_exists("dolphin") {
                let mut c = std::process::Command::new("dolphin"); c.arg("--select").arg(&ps); c
            } else {
                let d = p.parent().map(|x| x.to_string_lossy().to_string()).unwrap_or(ps);
                let mut c = std::process::Command::new("xdg-open"); c.arg(d); c
            };
            clean_env(&mut cmd);
            cmd.spawn().map_err(|e| e.to_string())?;
        }
        Ok(())
    }
}

/// Abre um URL no navegador do sistema (Linux: xdg-open com ambiente limpo,
/// ao contrário do plugin opener, que herdaria o ambiente do AppImage).
#[tauri::command]
fn open_external(url: String) -> Result<(), String> {
    if !(url.starts_with("https://") || url.starts_with("http://") || url.starts_with("mailto:")) {
        return Err("URL não permitida".into());
    }
    #[cfg(mobile)]
    { let _ = url; return Err("Indisponível no celular".into()); }
    #[cfg(not(mobile))]
    {
        #[cfg(target_os = "windows")]
        { use std::os::windows::process::CommandExt; std::process::Command::new("cmd").args(["/C", "start", "", url.as_str()]).creation_flags(0x08000000).spawn().map_err(|e| e.to_string())?; }
        #[cfg(target_os = "macos")]
        { std::process::Command::new("open").arg(&url).spawn().map_err(|e| e.to_string())?; }
        #[cfg(all(unix, not(target_os = "macos")))]
        { let mut cmd = std::process::Command::new("xdg-open"); cmd.arg(&url); clean_env(&mut cmd); cmd.spawn().map_err(|e| e.to_string())?; }
        Ok(())
    }
}

// ---------- atualização automática (Windows): baixa o instalador da versão nova e roda em modo passivo ----------
#[tauri::command]
async fn update_install(url: String, token: Option<String>, digest: Option<String>) -> Result<(), String> {
    #[cfg(not(any(target_os = "windows", target_os = "linux")))]
    { let _ = (&url, &token, &digest); return Err("A atualização automática pelo app é só para Windows e Linux (AppImage)".into()); }
    #[cfg(any(target_os = "windows", target_os = "linux"))]
    {
        #[cfg(target_os = "linux")]
        let target = match std::env::var_os("APPIMAGE") {
            Some(a) => PathBuf::from(a),
            None => {
                // instalado pelo comando do terminal: o próprio script baixa, troca e reabre o app
                let home = std::env::var_os("HOME").map(PathBuf::from).unwrap_or_default();
                let script = home.join(".local/bin/marginalia-atualizar");
                if !script.exists() { return Err("Esta instalação (ex.: pacote .deb) não se atualiza pelo app. Instale o pacote novo da página de Releases do GitHub.".into()); }
                use std::os::unix::process::CommandExt;
                let log = fs::File::create(std::env::temp_dir().join("marginalia-atualizar.log")).map_err(|e| e.to_string())?;
                let log2 = log.try_clone().map_err(|e| e.to_string())?;
                std::process::Command::new("bash").arg(&script).arg("--relancar")
                    .env_remove("APPDIR").env_remove("APPIMAGE").env_remove("LD_LIBRARY_PATH").env_remove("GIO_MODULE_DIR").env_remove("GDK_PIXBUF_MODULE_FILE").env_remove("GST_PLUGIN_SYSTEM_PATH").env_remove("GST_PLUGIN_SYSTEM_PATH_1_0").env_remove("GTK_PATH").env_remove("XDG_DATA_DIRS")
                    .stdin(std::process::Stdio::null()).stdout(log).stderr(log2).process_group(0)
                    .spawn().map_err(|e| e.to_string())?;
                let _ = (&url, &token, &digest);
                return Ok(());
            }
        };
        // o instalador executado a seguir só pode vir do GitHub por HTTPS;
        // um URL arbitrário aqui era download-e-executa com o token junto
        let parsed = reqwest::Url::parse(&url).map_err(|e| e.to_string())?;
        let host = parsed.host_str().unwrap_or_default();
        if parsed.scheme() != "https" || !(host == "github.com" || host == "api.github.com" || host.ends_with(".githubusercontent.com")) {
            return Err("URL de atualização não permitida".into());
        }
        let client = reqwest::Client::builder().timeout(std::time::Duration::from_secs(300)).build().map_err(|e| e.to_string())?;
        let mut rq = client.get(&url).header("User-Agent", "MarginaliaNotes").header("Accept", "application/octet-stream");
        if let Some(t) = token.filter(|t| !t.trim().is_empty()) { rq = rq.header("Authorization", format!("Bearer {}", t.trim())); }
        let rs = rq.send().await.map_err(|e| e.to_string())?;
        if !rs.status().is_success() { return Err(format!("Download falhou ({})", rs.status())); }
        let bytes = rs.bytes().await.map_err(|e| e.to_string())?;
        if bytes.len() < 100_000 { return Err("Arquivo de atualização inválido".into()); }
        // confere o SHA-256 publicado na release, quando o GitHub o fornece
        if let Some(d) = digest.as_deref().and_then(|d| d.strip_prefix("sha256:")) {
            use sha2::Digest;
            let got = format!("{:x}", sha2::Sha256::digest(&bytes));
            if !got.eq_ignore_ascii_case(d.trim()) { return Err("A atualização baixada não confere com o checksum da release; nada foi instalado.".into()); }
        }
        #[cfg(target_os = "windows")]
        {
            let path = std::env::temp_dir().join("Marginalia-atualizacao.exe");
            fs::write(&path, &bytes).map_err(|e| e.to_string())?;
            use std::os::windows::process::CommandExt;
            std::process::Command::new(&path).args(["/P", "/R"]).creation_flags(0x00000008).spawn().map_err(|e| e.to_string())?;
        }
        #[cfg(target_os = "linux")]
        {
            use std::os::unix::fs::PermissionsExt;
            if &bytes[..4] != b"\x7fELF" { return Err("Arquivo AppImage inválido".into()); }
            let tmp = target.with_extension("novo");
            fs::write(&tmp, &bytes).map_err(|e| format!("Sem permissão para gravar ao lado do AppImage: {e}"))?;
            fs::set_permissions(&tmp, fs::Permissions::from_mode(0o755)).map_err(|e| e.to_string())?;
            fs::rename(&tmp, &target).map_err(|e| e.to_string())?;
            // Sem limpar o ambiente do AppImage atual, a versão nova herda
            // APPDIR/LD_LIBRARY_PATH/etc. apontando para a montagem antiga,
            // que desaparece quando este processo sai — e ela pode nem abrir.
            use std::os::unix::process::CommandExt;
            std::process::Command::new(&target)
                .env_remove("APPDIR").env_remove("APPIMAGE").env_remove("LD_LIBRARY_PATH").env_remove("GIO_MODULE_DIR").env_remove("GDK_PIXBUF_MODULE_FILE").env_remove("GST_PLUGIN_SYSTEM_PATH").env_remove("GST_PLUGIN_SYSTEM_PATH_1_0").env_remove("GTK_PATH").env_remove("XDG_DATA_DIRS")
                .stdin(std::process::Stdio::null()).stdout(std::process::Stdio::null()).stderr(std::process::Stdio::null()).process_group(0)
                .spawn().map_err(|e| e.to_string())?;
        }
        std::thread::spawn(|| { std::thread::sleep(std::time::Duration::from_millis(700)); std::process::exit(0); });
        Ok(())
    }
}
#[tauri::command]
fn ext_poll(app: tauri::AppHandle, id: String) -> Result<ExtOut, String> {
    let p = note_file(&app, &id)?;
    let t = fs::read_to_string(&p).map_err(|e| e.to_string())?.replace("\r\n", "\n");
    let stem = p.file_stem().map(|s| s.to_string_lossy().to_string()).unwrap_or_default();
    let n = parse(&t, "", &stem);
    Ok(ExtOut { path: p.to_string_lossy().into(), mtime: mtime_ms(&p), body: n.body })
}



// ---------- Login do Google (OAuth com retorno para 127.0.0.1) ----------
mod oauth {
    use std::{sync::Mutex, time::Duration};
    pub static RESULT: Mutex<Option<String>> = Mutex::new(None);
    pub fn listen(lang: Option<&str>) -> Result<u16, String> {
        let server = tiny_http::Server::http("127.0.0.1:0").map_err(|e| e.to_string())?;
        let port = server.server_addr().to_ip().map(|a| a.port()).ok_or("sem porta")?;
        if let Ok(mut r) = RESULT.lock() { *r = None; }
        let en = lang == Some("en");
        std::thread::spawn(move || {
            let deadline = std::time::Instant::now() + Duration::from_secs(600);
            while std::time::Instant::now() < deadline {
                let rq = match server.recv_timeout(Duration::from_millis(500)) { Ok(Some(r)) => r, Ok(None) => continue, Err(_) => break };
                let url = rq.url().to_string();
                if !url.contains("code=") && !url.contains("error=") { let _ = rq.respond(tiny_http::Response::from_string("").with_status_code(404)); continue; }
                let html = if en { "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><body style='font-family:system-ui;text-align:center;padding:48px 20px;background:#faf7f0;color:#2b2622'><h2>Done! ✔</h2><p>You signed in with Google. You can close this tab and go back to <b>Marginália Notes</b>.</p></body>" } else { "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><body style='font-family:system-ui;text-align:center;padding:48px 20px;background:#faf7f0;color:#2b2622'><h2>Pronto! ✔</h2><p>Você entrou com o Google. Pode fechar esta aba e voltar ao <b>Marginália Notes</b>.</p></body>" };
                let mut resp = tiny_http::Response::from_string(html);
                if let Ok(h) = tiny_http::Header::from_bytes(&b"Content-Type"[..], &b"text/html; charset=utf-8"[..]) { resp.add_header(h); }
                let _ = rq.respond(resp);
                if let Ok(mut r) = RESULT.lock() { *r = Some(url); }
                break;
            }
        });
        Ok(port)
    }
}
#[tauri::command]
fn oauth_listen(lang: Option<String>) -> Result<u16, String> { oauth::listen(lang.as_deref()) }
#[tauri::command]
fn oauth_poll() -> Option<String> { oauth::RESULT.lock().ok().and_then(|mut r| r.take()) }

// ---------- Sincronização pelo Wi-Fi: servidor WebDAV mínimo no computador ----------
mod lan {
    use std::{fs, io::Read, path::{Path, PathBuf}, sync::{Arc, Mutex, atomic::{AtomicBool, Ordering}}, time::Duration};
    pub struct Lan { pub stop: Arc<AtomicBool>, pub port: u16, pub auth: String, pub alive: Arc<AtomicBool> }
    struct Alive(Arc<AtomicBool>);
    impl Drop for Alive { fn drop(&mut self) { self.0.store(false, Ordering::SeqCst); } }
    pub fn running() -> Option<u16> { STATE.lock().ok().and_then(|s| s.as_ref().filter(|l| l.alive.load(Ordering::SeqCst) && !l.stop.load(Ordering::SeqCst)).map(|l| l.port)) }
    pub static STATE: Mutex<Option<Lan>> = Mutex::new(None);

    fn etag(b: &[u8]) -> String { let mut h: u64 = 0xcbf29ce484222325; for x in b { h ^= *x as u64; h = h.wrapping_mul(0x100000001b3); } format!("\"{:016x}-{}\"", h, b.len()) }
    fn decode(p: &str) -> String {
        let b = p.as_bytes(); let mut o = Vec::with_capacity(b.len()); let mut i = 0;
        while i < b.len() { if b[i] == b'%' && i + 2 < b.len() { if let Ok(v) = u8::from_str_radix(&p[i + 1..i + 3], 16) { o.push(v); i += 3; continue; } } o.push(b[i]); i += 1; }
        String::from_utf8_lossy(&o).into_owned()
    }
    fn safe(root: &Path, url: &str) -> Option<PathBuf> {
        let path = url.split('?').next().unwrap_or("");
        let mut out = root.to_path_buf();
        for part in decode(path).split('/') { if part.is_empty() || part == "." { continue; } if part == ".." || part.contains('\\') || part.contains(':') { return None; } out.push(part); }
        // symlink dentro da pasta de sync a apontar para fora não pode
        // transformar GET/PUT/DELETE em acesso ao resto do disco: o ancestral
        // existente mais próximo tem de resolver para dentro da raiz.
        let root_c = fs::canonicalize(root).ok()?;
        let mut anc: &Path = &out;
        loop {
            if let Ok(c) = fs::canonicalize(anc) {
                return if c == root_c || c.starts_with(&root_c) { Some(out) } else { None };
            }
            anc = anc.parent()?;
        }
    }
    pub fn local_ips() -> Vec<String> {
        let mut v = Vec::new();
        if let Ok(s) = std::net::UdpSocket::bind("0.0.0.0:0") { if s.connect("192.168.1.1:80").is_ok() || s.connect("8.8.8.8:80").is_ok() { if let Ok(a) = s.local_addr() { let ip = a.ip().to_string(); if ip != "0.0.0.0" { v.push(ip); } } } }
        if let Ok(s) = std::net::UdpSocket::bind("0.0.0.0:0") { if s.connect("100.100.100.100:80").is_ok() { if let Ok(a) = s.local_addr() { let ip = a.ip().to_string(); if ip.starts_with("100.") && !v.contains(&ip) { v.push(ip); } } } }
        v
    }
    /* descoberta pelo código: o computador responde a um "grito" UDP na rede com a porta; o celular só precisa do código */
    pub const DISC_PORT: u16 = 47731;
    fn tag(code: &str) -> String { let mut h: u32 = 0x811c9dc5; for b in code.bytes() { h ^= b as u32; h = h.wrapping_mul(16777619); } format!("{:08x}", h) }
    fn spawn_responder(stop: Arc<AtomicBool>, port: u16, code: String) {
        std::thread::spawn(move || {
            let mut sock = None;
            for _ in 0..10 { if let Ok(s) = std::net::UdpSocket::bind(("0.0.0.0", DISC_PORT)) { sock = Some(s); break; } if stop.load(Ordering::SeqCst) { return; } std::thread::sleep(Duration::from_millis(500)); }
            let sock = match sock { Some(s) => s, None => return };
            let _ = sock.set_read_timeout(Some(Duration::from_millis(500)));
            let want = format!("MRG1?{}", tag(&code)); let mut buf = [0u8; 128];
            while !stop.load(Ordering::SeqCst) {
                if let Ok((n, from)) = sock.recv_from(&mut buf) { if &buf[..n] == want.as_bytes() { let _ = sock.send_to(format!("MRG1!{}", port).as_bytes(), from); } }
            }
        });
    }
    pub fn discover(code: &str) -> Vec<String> {
        let mut found: Vec<String> = Vec::new();
        let sock = match std::net::UdpSocket::bind("0.0.0.0:0") { Ok(s) => s, Err(_) => return found };
        let _ = sock.set_broadcast(true);
        let msg = format!("MRG1?{}", tag(code));
        let mut targets: Vec<String> = vec![format!("255.255.255.255:{}", DISC_PORT)];
        for ip in local_ips() { let p: Vec<&str> = ip.split('.').collect(); if p.len() == 4 && !ip.starts_with("100.") { targets.push(format!("{}.{}.{}.255:{}", p[0], p[1], p[2], DISC_PORT)); } }
        let _ = sock.set_read_timeout(Some(Duration::from_millis(250)));
        let t0 = std::time::Instant::now();
        let mut sent = 0;
        while t0.elapsed() < Duration::from_millis(2500) {
            if sent < 3 { for t in &targets { let _ = sock.send_to(msg.as_bytes(), t.as_str()); } sent += 1; }
            let mut buf = [0u8; 64];
            if let Ok((n, from)) = sock.recv_from(&mut buf) { let t = String::from_utf8_lossy(&buf[..n]).to_string(); if let Some(p) = t.strip_prefix("MRG1!") { let a = format!("{}:{}", from.ip(), p.trim()); if !found.contains(&a) { found.push(a); } } }
            if !found.is_empty() && t0.elapsed() > Duration::from_millis(900) { break; }
        }
        found
    }
    pub fn start(root: PathBuf, port: u16, auth: String, code: String) -> Result<(), String> {
        let mut st = STATE.lock().map_err(|e| e.to_string())?;
        if let Some(l) = st.as_ref() { if l.port == port && l.auth == auth && l.alive.load(Ordering::SeqCst) && !l.stop.load(Ordering::SeqCst) { return Ok(()); } }
        if let Some(l) = st.take() { l.stop.store(true, Ordering::SeqCst); std::thread::sleep(Duration::from_millis(700)); }
        fs::create_dir_all(&root).map_err(|e| e.to_string())?;
        let mut bound = None; let mut last_err = String::new();
        for _ in 0..12 { match tiny_http::Server::http(("0.0.0.0", port)) { Ok(s) => { bound = Some(s); break; } Err(e) => { last_err = e.to_string(); std::thread::sleep(Duration::from_millis(400)); } } }
        let server = bound.ok_or_else(|| format!("Não consegui abrir a porta {port}: {last_err}"))?;
        if std::net::TcpStream::connect_timeout(&std::net::SocketAddr::from(([127, 0, 0, 1], port)), Duration::from_millis(1500)).is_err() { return Err(format!("A porta {port} abriu, mas este computador não aceita conexões nela (firewall, antivírus ou VPN bloqueando?)")); }
        let stop = Arc::new(AtomicBool::new(false)); let stop2 = stop.clone(); let stop3 = stop.clone();
        spawn_responder(stop3, port, code);
        let alive = Arc::new(AtomicBool::new(true)); let alive2 = alive.clone(); let auth_keep = auth.clone();
        let want = format!("Basic {}", auth);
        std::thread::spawn(move || {
            let _g = Alive(alive2);
            let mut server = server;
            let mut last_probe = std::time::Instant::now();
            /* o tiny_http encerra o aceite de conexões se o Windows devolver um erro de rede; aqui o servidor é recriado */
            let rebind = |stop: &Arc<AtomicBool>| -> Option<tiny_http::Server> { for _ in 0..40 { if stop.load(Ordering::SeqCst) { return None; } if let Ok(s) = tiny_http::Server::http(("0.0.0.0", port)) { return Some(s); } std::thread::sleep(Duration::from_millis(500)); } None };
            let mut errs = 0u32;
            while !stop2.load(Ordering::SeqCst) {
                let mut rq = match server.recv_timeout(Duration::from_millis(500)) { Ok(Some(r)) => { errs = 0; r }, Ok(None) => { if last_probe.elapsed() > Duration::from_secs(4) { last_probe = std::time::Instant::now(); if std::net::TcpStream::connect_timeout(&std::net::SocketAddr::from(([127, 0, 0, 1], port)), Duration::from_millis(1500)).is_err() { drop(server); match rebind(&stop2) { Some(s) => { server = s; } None => break } } } continue }, Err(_) => { errs += 1; std::thread::sleep(Duration::from_millis(100)); if errs >= 2 { errs = 0; drop(server); match rebind(&stop2) { Some(s) => { server = s; } None => break } } continue; } };
                { let want = want.clone(); let root = root.clone(); std::thread::spawn(move || {
                let hdr = |rq: &tiny_http::Request, n: &str| rq.headers().iter().find(|h| h.field.as_str().as_str().eq_ignore_ascii_case(n)).map(|h| h.value.as_str().to_string());
                let mk = |code: u16, body: Vec<u8>, tag: Option<String>| { let mut r = tiny_http::Response::from_data(body).with_status_code(code); if let Some(t) = tag { if let Ok(h) = tiny_http::Header::from_bytes(&b"ETag"[..], t.as_bytes()) { r.add_header(h); } } r };
                if hdr(&rq, "Authorization").as_deref() != Some(want.as_str()) {
                    let mut r = mk(401, b"auth".to_vec(), None);
                    if let Ok(h) = tiny_http::Header::from_bytes(&b"WWW-Authenticate"[..], &b"Basic realm=\"Marginalia\""[..]) { r.add_header(h); }
                    let _ = rq.respond(r); return;
                }
                let p = match safe(&root, rq.url()) { Some(p) => p, None => { let _ = rq.respond(mk(400, vec![], None)); return; } };
                let method = rq.method().as_str().to_uppercase();
                let resp = match method.as_str() {
                    "GET" => match fs::read(&p) { Ok(b) if p.is_file() => { let t = etag(&b); mk(200, b, Some(t)) } _ => mk(404, vec![], None) },
                    "PUT" => {
                        let mut body = Vec::new();
                        if rq.as_reader().read_to_end(&mut body).is_err() { mk(400, vec![], None) } else {
                            let cur = fs::read(&p).ok().map(|b| etag(&b));
                            match hdr(&rq, "If-Match") {
                                Some(m) if Some(m.trim().to_string()) != cur => mk(412, vec![], cur),
                                _ => {
                                    if let Some(d) = p.parent() { let _ = fs::create_dir_all(d); }
                                    match super::write_atomic(&p, &body) { Ok(_) => { let t = etag(&body); mk(if cur.is_some() { 204 } else { 201 }, vec![], Some(t)) } Err(_) => mk(500, vec![], None) }
                                }
                            }
                        }
                    }
                    "DELETE" => { if p.is_file() { let _ = fs::remove_file(&p); mk(204, vec![], None) } else { mk(404, vec![], None) } }
                    "MKCOL" => { if p.is_dir() { mk(405, vec![], None) } else if fs::create_dir_all(&p).is_ok() { mk(201, vec![], None) } else { mk(500, vec![], None) } }
                    _ => mk(200, vec![], None),
                };
                let _ = rq.respond(resp);
                }); }
            }
        });
        *st = Some(Lan { stop, port, auth: auth_keep, alive });
        Ok(())
    }
    pub fn stop() { if let Ok(mut st) = STATE.lock() { if let Some(l) = st.take() { l.stop.store(true, Ordering::SeqCst); } } }
}

#[derive(Serialize)]
struct LanInfo { running: bool, port: u16, ips: Vec<String> }

#[tauri::command]
fn lan_start(app: tauri::AppHandle, port: u16, user: String, pass: String) -> Result<LanInfo, String> {
    use base64::Engine;
    let root = app.path().app_data_dir().map_err(|e| e.to_string())?.join("sync-wifi");
    let auth = base64::engine::general_purpose::STANDARD.encode(format!("{user}:{pass}"));
    lan::start(root, port, auth, pass.clone())?;
    Ok(LanInfo { running: true, port, ips: lan::local_ips() })
}
#[tauri::command]
fn lan_stop() -> Result<(), String> { lan::stop(); Ok(()) }
#[tauri::command]
async fn lan_discover(code: String) -> Result<Vec<String>, String> { tauri::async_runtime::spawn_blocking(move || lan::discover(&code)).await.map_err(|e| e.to_string()) }
#[tauri::command]
fn lan_info() -> LanInfo {
    let port = lan::running();
    LanInfo { running: port.is_some(), port: port.unwrap_or(0), ips: lan::local_ips() }
}


/// caminho que o Claude deve chamar para abrir o conector (Linux: o atalho que prepara o ambiente)
fn mcp_command() -> String {
    #[cfg(target_os = "linux")]
    {
        if let Some(h) = std::env::var_os("HOME") { let l = PathBuf::from(h).join(".local/bin/marginalia-notes"); if l.exists() { return l.to_string_lossy().into(); } }
        if let Some(a) = std::env::var_os("APPIMAGE") { return PathBuf::from(a).to_string_lossy().into(); }
    }
    std::env::current_exe().map(|p| p.to_string_lossy().into()).unwrap_or_default()
}
#[derive(Serialize)]
struct McpInfo { command: String, vault: String, claude_code: String }
#[tauri::command]
fn mcp_info() -> McpInfo {
    let c = mcp_command();
    McpInfo { claude_code: format!("claude mcp add marginalia-notes -- \"{}\" --mcp", c), vault: mcp::vault_root().map(|p| p.to_string_lossy().into()).unwrap_or_default(), command: c }
}
#[tauri::command]
fn mcp_install() -> Result<String, String> { mcp::install_claude_desktop(&mcp_command()) }

/// Fila de URLs marginalia:// recebidas. No Android a intent pode chegar
/// antes de o JS registar o listener (cold start) ou depois do primeiro
/// get_current; guardar aqui e drenar no comando evita perder o toque.
static DL_QUEUE: std::sync::Mutex<Vec<String>> = std::sync::Mutex::new(Vec::new());
fn dl_push(urls: &[String]) {
    if let Ok(mut q) = DL_QUEUE.lock() {
        for u in urls { if !q.contains(u) { q.push(u.clone()); } }
    }
}

/// URLs marginalia:// que abriram o app (app fechado) ou chegaram com ele
/// aberto; drena a fila e junta o get_current do plugin. O JS valida e
/// só cria nota, tarefa ou agendamento.
#[tauri::command]
fn deep_link_current(app: tauri::AppHandle) -> Vec<String> {
    let mut out: Vec<String> = DL_QUEUE.lock().map(|mut q| std::mem::take(&mut *q)).unwrap_or_default();
    if let Ok(Some(urls)) = app.deep_link().get_current() {
        for u in urls {
            let s = u.to_string();
            if !out.contains(&s) { out.push(s); }
        }
    }
    out
}

#[tauri::command]
fn win_ctrl(app: tauri::AppHandle, op: String) -> Result<bool, String> {
    #[cfg(not(mobile))]
    {
        let win = app.get_webview_window("main").ok_or_else(|| "janela não encontrada".to_string())?;
        match op.as_str() {
            "min" => { win.minimize().map_err(|e| e.to_string())?; Ok(false) }
            "max" => {
                let is_max = win.is_maximized().unwrap_or(false);
                if is_max { win.unmaximize().map_err(|e| e.to_string())?; Ok(false) }
                else { win.maximize().map_err(|e| e.to_string())?; Ok(true) }
            }
            "close" => { win.close().map_err(|e| e.to_string())?; Ok(false) }
            "drag" => { win.start_dragging().map_err(|e| e.to_string())?; Ok(false) }
            "is_max" => Ok(win.is_maximized().unwrap_or(false)),
            _ => Ok(false),
        }
    }
    #[cfg(mobile)]
    { let _ = (app, op); Ok(false) }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(not(mobile))]
    if std::env::args().any(|a| a == "--mcp") { mcp::serve(); return; }
    let mut builder = tauri::Builder::default();
    // Uma só instância: abrir pelo menu/terminal com o app já aberto traz a
    // janela existente para a frente, em vez de um 2.º processo sobre o
    // mesmo cofre (corridas de gravação, lembretes duplicados).
    #[cfg(not(mobile))]
    {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            let urls: Vec<String> = args.iter().filter(|a| a.starts_with("marginalia://")).cloned().collect();
            if !urls.is_empty() { dl_push(&urls); let _ = app.emit("marginalia-open", urls); }
            if let Some(win) = app.get_webview_window("main") {
                let _ = win.show();
                let _ = win.unminimize();
                let _ = win.set_focus();
            }
        }));
    }
    builder = builder
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init())
        .setup(|app| {
            #[cfg(any(windows, target_os = "linux"))]
            { let _ = app.deep_link().register_all(); }
            let handle = app.handle().clone();
            app.deep_link().on_open_url(move |event| {
                let urls: Vec<String> = event.urls().iter().map(|u| u.to_string()).collect();
                if !urls.is_empty() { dl_push(&urls); let _ = handle.emit("marginalia-open", urls); }
                if let Some(win) = handle.get_webview_window("main") {
                    let _ = win.show();
                    let _ = win.set_focus();
                }
            });
            Ok(())
        })
        .plugin(tauri_plugin_share_file::init());
    #[cfg(not(mobile))]
    { builder = builder.plugin(tauri_plugin_dialog::init()); }
    builder
        // Linux: a janela nasce sem decoração nativa (tauri.linux.conf.json,
        // "decorations": false) porque os controles são os integrados (CSD) da
        // barra de abas. Tirar a decoração depois de a janela abrir, com
        // set_decorations(false) no setup, não é respeitado por alguns
        // compositores (ex.: KWin/Wayland) e os botões ficavam duplicados.
        .invoke_handler(tauri::generate_handler![load_vault, save_note, export_file, delete_note, create_folder, save_asset, read_asset, set_vault, rename_folder, delete_folder, http_req, lan_discover, ext_open, ext_poll, ext_reveal, open_external, update_install, lan_start, lan_stop, lan_info, oauth_listen, oauth_poll, mcp_info, mcp_install, deep_link_current, win_ctrl])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o app");
}
