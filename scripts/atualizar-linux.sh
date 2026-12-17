#!/usr/bin/env bash
# Marginália Notes — instala ou atualiza pelo terminal (qualquer distribuição Linux).
# Uso: marginalia-atualizar            (atualiza se houver versão nova)
#      marginalia-atualizar --forcar   (reinstala mesmo na mesma versão)
#      marginalia-atualizar --token    (só se o repositório voltar a ser privado)
#      marginalia-atualizar --remover  (desinstala; as notas ficam onde estão)
set -euo pipefail

REPO="rafaelpalvador/notas-locais2"
API="https://api.github.com/repos/$REPO"
ASSET="Marginalia-Linux.AppImage"
CFG="${XDG_CONFIG_HOME:-$HOME/.config}/marginalia-notes"
APPDIR="${XDG_DATA_HOME:-$HOME/.local/share}/marginalia-notes"
BIN="$HOME/.local/bin"
DESK="${XDG_DATA_HOME:-$HOME/.local/share}/applications/marginalia-notes.desktop"

# Idioma das mensagens: segue o idioma do sistema (LANG), com inglês por omissão.
# Pode forçar-se com MLANG=pt|en (ex.: MLANG=pt ./atualizar-linux.sh).
MLANG="${MLANG:-${LANG:-en}}"; MLANG="${MLANG%%.*}"; MLANG="${MLANG%%_*}"
case "$MLANG" in pt) : ;; *) MLANG="en" ;; esac
case "$MLANG" in
  pt)
    L_UPDFAIL='Não deu para atualizar'
    L_REMOVED='Marginália Notes removido. Suas notas não foram apagadas.'
    L_NOCURL='Instale o curl (openSUSE: sudo zypper in curl · Pop!_OS: sudo apt install curl · CachyOS: sudo pacman -S curl)'
    L_NOTOKEN_REPO='O repositório não está acessível sem token. Defina MARGINALIA_TOKEN.'
    L_PASTE_TOKEN='Cole o token do GitHub (somente leitura): '
    L_NOTOKEN='Sem token.'
    L_LOOKING='Procurando a versão mais nova…'
    L_TOKEN_REFUSED='O GitHub recusou o token.'
    L_NOGITHUB='Não consegui falar com o GitHub (sem internet ou token inválido: rode marginalia-atualizar --token).'
    L_NOASSET="Não achei $ASSET na versão mais nova."
    L_UPTODATE='Você já está na versão mais nova (%s).'
    L_DOWNLOAD='Baixando %s…'
    L_DLFAIL='O download falhou.'
    L_NOTAPP='O arquivo baixado não é um AppImage.'
    L_INSTALLING='Instalando…'
    L_NOOPEN='Não consegui abrir o AppImage.'
    L_INSTALLED='Marginália Notes %s instalado. Abra pelo menu de aplicativos ou com: marginalia-notes'
    L_PATH='Adicione %s ao PATH para usar os comandos (ex.: echo "export PATH=$HOME/.local/bin:$PATH" >> ~/.bashrc)'
    L_AGAIN='Para atualizar de novo no futuro: marginalia-atualizar'
    L_COMMENT='Notas em Markdown, locais e privadas'
    L_ARCH='Este instalador é para computadores x86_64; o seu é de outra arquitetura.'
    L_CLOSEAPP='Feche o Marginália Notes primeiro (para não perder edições por gravar) e rode de novo.'
    L_CLOSEWAIT='O Marginália está aberto. Feche-o e prima Enter para continuar (Ctrl+C cancela)…'
    ;;
  *)
    L_UPDFAIL='Could not update'
    L_REMOVED='Marginália Notes removed. Your notes were not deleted.'
    L_NOCURL='Install curl (openSUSE: sudo zypper in curl · Pop!_OS: sudo apt install curl · CachyOS: sudo pacman -S curl)'
    L_NOTOKEN_REPO='The repository is not reachable without a token. Set MARGINALIA_TOKEN.'
    L_PASTE_TOKEN='Paste the GitHub token (read-only): '
    L_NOTOKEN='No token.'
    L_LOOKING='Looking for the newest version…'
    L_TOKEN_REFUSED='GitHub rejected the token.'
    L_NOGITHUB='Could not reach GitHub (no internet or invalid token: run marginalia-atualizar --token).'
    L_NOASSET="Could not find $ASSET in the newest version."
    L_UPTODATE='You are already on the newest version (%s).'
    L_DOWNLOAD='Downloading %s…'
    L_DLFAIL='The download failed.'
    L_NOTAPP='The downloaded file is not an AppImage.'
    L_INSTALLING='Installing…'
    L_NOOPEN='Could not open the AppImage.'
    L_INSTALLED='Marginália Notes %s installed. Open it from the applications menu or with: marginalia-notes'
    L_PATH='Add %s to PATH to use the commands (e.g.: echo "export PATH=$HOME/.local/bin:$PATH" >> ~/.bashrc)'
    L_AGAIN='To update again in the future: marginalia-atualizar'
    L_COMMENT='Local Markdown notes, private'
    L_ARCH='This installer is for x86_64 computers; yours is a different architecture.'
    L_CLOSEAPP='Close Marginália Notes first (so unsaved edits are not lost) and run again.'
    L_CLOSEWAIT='Marginália is open. Close it and press Enter to continue (Ctrl+C cancels)…'
    ;;
esac

FORCAR=0; NOVOTOKEN=0; REMOVER=0; RELANCAR=0
for a in "$@"; do case "$a" in
  -f|--forcar|--force) FORCAR=1;;
  --token) NOVOTOKEN=1;;
  --remover|--uninstall) REMOVER=1;;
  --relancar) RELANCAR=1;;  # usado pelo próprio app: atualiza e abre de novo
  -h|--help) if [ "$MLANG" = pt ]; then sed -n '2,7p' "$0" 2>/dev/null || true; else printf '%s\n' 'Marginália Notes — install or update from the terminal (any Linux distribution).' 'Usage: marginalia-atualizar            (updates if there is a new version)' '     marginalia-atualizar --forcar   (reinstalls even on the same version)' '     marginalia-atualizar --token    (only if the repository becomes private again)' '     marginalia-atualizar --remover  (uninstalls; your notes stay where they are)'; fi; exit 0;;
esac; done

# processos do app instalado (pelo executável, não pelo nome)
app_pids() { for p in /proc/[0-9]*; do e="$(readlink "$p/exe" 2>/dev/null)" || continue; case "$e" in "$APPDIR/app/"*) echo "${p#/proc/}";; esac; done; }
app_rodando() { [ -n "$(app_pids)" ]; }
app_fechar() { local ps; ps="$(app_pids)"; [ -z "$ps" ] && return 0; kill $ps 2>/dev/null || true; for _ in 1 2 3 4 5 6; do sleep 0.5; app_rodando || return 0; done; kill -9 $(app_pids) 2>/dev/null || true; }
ok()  { printf '\033[1;32m✔\033[0m %s\n' "$*"; }
inf() { printf '\033[1;34m•\033[0m %s\n' "$*"; }
err() { printf '\033[1;31m✘\033[0m %s\n' "$*" >&2; [ "${RELANCAR:-0}" = 1 ] && command -v notify-send >/dev/null && notify-send -a "Marginália Notes" "$L_UPDFAIL" "$*" 2>/dev/null; [ "${RELANCAR:-0}" = 1 ] && [ -x "$BIN/marginalia-notes" ] && ! app_rodando && (nohup "$BIN/marginalia-notes" >/dev/null 2>&1 &); exit 1; }

if [ "$REMOVER" = 1 ]; then
  app_fechar
  rm -rf "$APPDIR" "$CFG" "$DESK" "$BIN/marginalia-notes" "$BIN/marginalia-atualizar"
  ok "$L_REMOVED"
  exit 0
fi

command -v curl >/dev/null || err "$L_NOCURL"
case "$(uname -m)" in x86_64|amd64) ;; *) err "$L_ARCH";; esac

mkdir -p "$CFG" "$APPDIR" "$BIN" "$(dirname "$DESK")"; chmod 700 "$CFG"
TOKF="$CFG/token"
# o repositório é público: o token é opcional (só se ele voltar a ser privado)
TOK="${MARGINALIA_TOKEN:-}"
if [ -z "$TOK" ] && [ "$NOVOTOKEN" = 0 ] && [ -f "$TOKF" ]; then TOK="$(cat "$TOKF")"; fi
pede_token() {
  [ -r /dev/tty ] || err "$L_NOTOKEN_REPO"
  printf '%s' "$L_PASTE_TOKEN" >/dev/tty
  IFS= read -rs TOK </dev/tty; echo >/dev/tty
  TOK="$(printf %s "$TOK" | tr -d '[:space:]')"; [ -n "$TOK" ] || err "$L_NOTOKEN"
  ( umask 077; printf %s "$TOK" > "$TOKF" )
}
[ "$NOVOTOKEN" = 1 ] && pede_token
hdr() { H=(-H "User-Agent: MarginaliaNotes" -H "X-GitHub-Api-Version: 2022-11-28"); [ -n "$TOK" ] && H+=(-H "Authorization: Bearer $TOK"); return 0; }
hdr

inf "$L_LOOKING"
J="$(curl -fsSL "${H[@]}" -H "Accept: application/vnd.github+json" "$API/releases/latest")" || { if [ -z "$TOK" ]; then pede_token; hdr; J="$(curl -fsSL "${H[@]}" -H "Accept: application/vnd.github+json" "$API/releases/latest")" || err "$L_TOKEN_REFUSED"; else err "$L_NOGITHUB"; fi; }
TAG="$(printf %s "$J" | grep -o '"tag_name": *"[^"]*"' | head -1 | sed 's/.*"\([^"]*\)"$/\1/')"
URL="$(printf %s "$J" | grep -o '"url": *"[^"]*/releases/assets/[0-9]*"\|"name": *"[^"]*"' | awk -v want="$ASSET" '
  /"url"/ { gsub(/.*"url": *"|"$/, ""); u=$0; next }
  /"name"/ { gsub(/.*"name": *"|"$/, ""); if ($0==want && u!="") { print u; exit } }')"
[ -n "$TAG" ] && [ -n "$URL" ] || err "$L_NOASSET"

# launcher + atalho do menu + ícone: escritos sempre, para o script também
# reparar uma instalação a que falte o atalho ou o comando
escreve_atalhos() {
  if [ -d "$APPDIR/app" ]; then
    ICON="$(find "$APPDIR/app" -maxdepth 1 -name '*.png' | head -1)"; [ -n "$ICON" ] && cp -f "$ICON" "$APPDIR/icone.png"
  fi
  cat > "$BIN/marginalia-notes" <<EOS
#!/bin/sh
# evita janela em branco em algumas placas de vídeo / Wayland
export WEBKIT_DISABLE_DMABUF_RENDERER=\${WEBKIT_DISABLE_DMABUF_RENDERER:-1}
exec "$APPDIR/app/AppRun" "\$@"
EOS
  chmod +x "$BIN/marginalia-notes"
  # Exec= precisa do caminho entre aspas (e escapado), senão uma pasta pessoal
  # com espaços parte o comando e o atalho do menu não abre nada
  DESK_EXEC="$(printf %s "$BIN/marginalia-notes" | sed 's/\\/\\\\/g; s/"/\\"/g; s/\$/\\$/g; s/`/\\`/g')"
  cat > "$DESK" <<EOS
[Desktop Entry]
Type=Application
Name=Marginália Notes
Comment=$L_COMMENT
Exec="$DESK_EXEC" %U
Icon=$APPDIR/icone.png
Terminal=false
Categories=Office;Utility;TextEditor;
StartupWMClass=marginalia-notes
EOS
  command -v update-desktop-database >/dev/null && update-desktop-database "$(dirname "$DESK")" >/dev/null 2>&1 || true
}

ATUAL="$(cat "$APPDIR/versao" 2>/dev/null || true)"
if [ "$ATUAL" = "$TAG" ] && [ "$FORCAR" = 0 ] && [ -x "$APPDIR/app/AppRun" ]; then
  escreve_atalhos
  ok "$(printf "$L_UPTODATE" "${TAG#v}")"
else
  # extrai dentro de $APPDIR: mover a versão nova é um rename no mesmo disco,
  # não uma cópia de /tmp (tmpfs) que pode falhar a meio e deixar sem app
  TMP="$(mktemp -d "$APPDIR/.tmp.XXXXXX")"; trap 'rm -rf "$TMP"' EXIT
  inf "$(printf "$L_DOWNLOAD" "${TAG#v}")"
  curl -fL --progress-bar "${H[@]}" -H "Accept: application/octet-stream" -o "$TMP/m.AppImage" "$URL" || err "$L_DLFAIL"
  [ "$(head -c4 "$TMP/m.AppImage" | od -An -tx1 | tr -d ' \n')" = "7f454c46" ] || err "$L_NOTAPP"
  chmod +x "$TMP/m.AppImage"
  inf "$L_INSTALLING"
  ( cd "$TMP" && ./m.AppImage --appimage-extract >/dev/null ) || err "$L_NOOPEN"
  if app_rodando; then
    if [ "$RELANCAR" = 1 ]; then
      app_fechar  # atualização pedida no próprio app, que já gravou tudo
    elif [ -r /dev/tty ]; then
      # não matar o app com edições por gravar: quem fecha é o utilizador
      printf '%s' "$L_CLOSEWAIT" >/dev/tty; IFS= read -r _ </dev/tty || true
      app_rodando && err "$L_CLOSEAPP"
    else
      err "$L_CLOSEAPP"
    fi
  fi
  rm -rf "$APPDIR/app.old"; [ -d "$APPDIR/app" ] && mv "$APPDIR/app" "$APPDIR/app.old"
  if ! mv "$TMP/squashfs-root" "$APPDIR/app"; then
    # rollback: repõe a versão anterior em vez de ficar sem app
    [ -d "$APPDIR/app.old" ] && mv "$APPDIR/app.old" "$APPDIR/app"
    err "$L_NOOPEN"
  fi
  rm -rf "$APPDIR/app.old"
  printf %s "$TAG" > "$APPDIR/versao"
  escreve_atalhos
  ok "$(printf "$L_INSTALLED" "${TAG#v}")"
fi

# guarda este script como o comando "marginalia-atualizar"
if curl -fsSL "${H[@]}" "https://raw.githubusercontent.com/$REPO/main/scripts/atualizar-linux.sh" -o "$BIN/.marginalia-atualizar.novo" 2>/dev/null && head -1 "$BIN/.marginalia-atualizar.novo" | grep -q bash; then
  mv -f "$BIN/.marginalia-atualizar.novo" "$BIN/marginalia-atualizar"; chmod +x "$BIN/marginalia-atualizar"
else rm -f "$BIN/.marginalia-atualizar.novo"; fi
case ":$PATH:" in *":$BIN:"*) ;; *) inf "$(printf "$L_PATH" "$BIN")";; esac
inf "$L_AGAIN"
if [ "$RELANCAR" = 1 ] && [ -x "$BIN/marginalia-notes" ] && ! app_rodando; then
  sleep 1; nohup "$BIN/marginalia-notes" >/dev/null 2>&1 &
fi
