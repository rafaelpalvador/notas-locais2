# Marginalia Notes - instala ou atualiza pelo terminal do Windows (PowerShell).
# Uso: marginalia-atualizar            (atualiza se houver versao nova)
#      marginalia-atualizar -Forcar    (reinstala mesmo na mesma versao)
#      marginalia-atualizar -Token     (so se o repositorio voltar a ser privado)
param([switch]$Forcar, [switch]$Token)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}

$Repo  = 'rafaelpalvador/notas-locais2'
$Api   = "https://api.github.com/repos/$Repo"
$Asset = 'Marginalia-Windows-instalador.exe'
$Dir   = Join-Path $env:LOCALAPPDATA 'MarginaliaNotes'
$TokF  = Join-Path $Dir 'token.dat'
New-Item -ItemType Directory -Force -Path $Dir | Out-Null

$__lang = [System.Globalization.CultureInfo]::CurrentUICulture.TwoLetterISOLanguageName
$__pt = $__lang -eq 'pt'
$L = if ($__pt) @{
  Looking = 'Procurando a versao mais nova...'
  NoGitHub = 'Nao consegui falar com o GitHub (sem internet ou token invalido: rode marginalia-atualizar -Token).'
  TokenRefused = 'O GitHub recusou o token.'
  NoAsset = 'Nao achei {0} na versao mais nova.'
  UpToDate = 'Voce ja esta na versao mais nova ({0}).'
  Updating = 'Atualizando de {0} para {1}...'
  Installing = 'Instalando a versao {0}...'
  DlFail = 'O download falhou: {0}'
  Incomplete = 'O arquivo baixado esta incompleto.'
  InstallFail = 'O instalador terminou com erro ({0}).'
  Installed = 'Marginalia Notes {0} instalado. O app abre sozinho.'
  Again = 'Para atualizar de novo no futuro, abra o terminal e digite: marginalia-atualizar'
  PasteToken = 'Cole o token do GitHub (somente leitura)'
  NoToken = 'Sem token.'
  Error = 'ERRO'
} else @{
  Looking = 'Looking for the newest version...'
  NoGitHub = 'Could not reach GitHub (no internet or invalid token: run marginalia-atualizar -Token).'
  TokenRefused = 'GitHub rejected the token.'
  NoAsset = 'Could not find {0} in the newest version.'
  UpToDate = 'You are already on the newest version ({0}).'
  Updating = 'Updating from {0} to {1}...'
  Installing = 'Installing version {0}...'
  DlFail = 'The download failed: {0}'
  Incomplete = 'The downloaded file is incomplete.'
  InstallFail = 'The installer ended with an error ({0}).'
  Installed = 'Marginalia Notes {0} installed. The app opens by itself.'
  Again = 'To update again in the future, open the terminal and type: marginalia-atualizar'
  PasteToken = 'Paste the GitHub token (read-only)'
  NoToken = 'No token.'
  Error = 'ERROR'
}

function Ok($m)  { Write-Host "OK  $m" -ForegroundColor Green }
function Inf($m) { Write-Host ".. $m" -ForegroundColor Cyan }
function Fail($m){ Write-Host "$($L.Error) $m" -ForegroundColor Red; exit 1 }

# o repositorio e publico: o token e opcional (so se ele voltar a ser privado)
$tok = $env:MARGINALIA_TOKEN
if (-not $tok -and -not $Token -and (Test-Path $TokF)) {
  try { $sec = Get-Content $TokF | ConvertTo-SecureString; $tok = [Net.NetworkCredential]::new('', $sec).Password } catch { $tok = $null }
}
function PedeToken {
  $sec = Read-Host $L.PasteToken -AsSecureString
  $script:tok = ([Net.NetworkCredential]::new('', $sec).Password).Trim()
  if (-not $script:tok) { Fail $L.NoToken }
  ConvertTo-SecureString $script:tok -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -Path $TokF
}
if ($Token) { PedeToken }
function Hdr { $h = @{ 'User-Agent' = 'MarginaliaNotes'; 'X-GitHub-Api-Version' = '2022-11-28' }; if ($script:tok) { $h.Authorization = "Bearer $($script:tok)" }; return $h }
$H = Hdr

Inf $L.Looking
try { $rel = Invoke-RestMethod -Uri "$Api/releases/latest" -Headers ($H + @{ Accept = 'application/vnd.github+json' }) }
catch {
  if ($tok) { Fail $L.NoGitHub }
  PedeToken; $H = Hdr
  try { $rel = Invoke-RestMethod -Uri "$Api/releases/latest" -Headers ($H + @{ Accept = 'application/vnd.github+json' }) } catch { Fail $L.TokenRefused }
}
$a = $rel.assets | Where-Object { $_.name -eq $Asset } | Select-Object -First 1
if (-not $a) { Fail ($L.NoAsset -f $Asset) }
$nova = $rel.tag_name -replace '^v', ''

$keys = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*', 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*', 'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
$inst = Get-ItemProperty $keys -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like 'Margin*Notes*' } | Select-Object -First 1
$atual = if ($inst) { $inst.DisplayVersion } else { $null }

if ($atual -eq $nova -and -not $Forcar) {
  Ok ($L.UpToDate -f $nova)
} else {
  if ($atual) { Inf ($L.Updating -f $atual, $nova) } else { Inf ($L.Installing -f $nova) }
  $exe = Join-Path $env:TEMP 'Marginalia-atualizacao.exe'
  try { Invoke-WebRequest -Uri $a.url -Headers ($H + @{ Accept = 'application/octet-stream' }) -OutFile $exe -UseBasicParsing }
  catch { Fail ($L.DlFail -f $_.Exception.Message) }
  if ((Get-Item $exe).Length -lt 100000) { Fail $L.Incomplete }
  Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path -like '*Marginalia Notes*' } | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 600
  $p = Start-Process -FilePath $exe -ArgumentList '/P', '/R' -PassThru -Wait
  Remove-Item $exe -ErrorAction SilentlyContinue
  if ($p.ExitCode -ne 0) { Fail ($L.InstallFail -f $p.ExitCode) }
  Ok ($L.Installed -f $nova)
}

# guarda este script como o comando "marginalia-atualizar"
try {
  $src = Invoke-RestMethod -Uri "https://raw.githubusercontent.com/$Repo/main/scripts/atualizar-windows.ps1" -Headers (Hdr)
  if ($src -match 'Marginalia Notes') {
    [IO.File]::WriteAllText((Join-Path $Dir 'atualizar.ps1'), $src, [Text.UTF8Encoding]::new($true))
    $apps = Join-Path $env:LOCALAPPDATA 'Microsoft\WindowsApps'
    $cmd = "@echo off`r`npowershell -NoProfile -ExecutionPolicy Bypass -File `"%LOCALAPPDATA%\MarginaliaNotes\atualizar.ps1`" %*`r`n"
    [IO.File]::WriteAllText((Join-Path $apps 'marginalia-atualizar.cmd'), $cmd, [Text.Encoding]::ASCII)
  }
} catch {}
Inf $L.Again
