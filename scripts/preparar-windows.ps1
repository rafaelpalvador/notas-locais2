# Notas Locais - verifica e prepara o Windows para compilar (desktop e Android)
# Uso (PowerShell, dentro da pasta do projeto):
#   powershell -ExecutionPolicy Bypass -File scripts\preparar-windows.ps1
$ErrorActionPreference = "Continue"
$__lang = [System.Globalization.CultureInfo]::CurrentUICulture.TwoLetterISOLanguageName
$__pt = $__lang -eq 'pt'
$L = if ($__pt) @{
  RustMissing = "Rust  ->  winget install Rustlang.Rustup   (depois feche e abra o PowerShell)"
  CppMissing = "Microsoft C++ Build Tools com 'Desenvolvimento para desktop com C++'  ->  winget install Microsoft.VisualStudio.2022.BuildTools  (no instalador, marque essa carga de trabalho)"
  WvMissing = "WebView2 nao encontrado no registro (ja vem no Windows 10/11; se o app nao abrir, instale o 'Evergreen Bootstrapper')"
  StudioMissing = "Android Studio  ->  https://developer.android.com/studio  (instale e abra uma vez)"
  SdkMissing = "Android SDK nao encontrado em {0} (abra o Android Studio e conclua a instalacao)"
  NdkMissing = "NDK  ->  Android Studio > Settings > Android SDK > SDK Tools > marque 'NDK (Side by side)'"
  SdkToolMissing = "SDK: {0}  ->  instale pelo SDK Manager do Android Studio"
  DevMode = "Modo de desenvolvedor do Windows"
  DevModeTip = "Se o build Android falhar com 'privilegio necessario'/symlink, ative: Configuracoes > Sistema > Para desenvolvedores > Modo de desenvolvedor"
  NoPhone = "nenhum celular conectado (ative 'Depuracao USB' e aceite no celular)"
  PhoneOk = "celular conectado via USB"
  JavaSet = "JAVA_HOME definido: {0}"
  AdbPath = "adb adicionado ao PATH"
  RustTargets = "alvos Rust do Android"
  Done = "Tudo pronto. Feche e reabra o PowerShell e siga o passo a passo."
  Missing = "{0} item(ns) faltando. Instale-os e rode este script de novo."
  MissingTag = "[falta]"
  TipTag = "[dica]"
} else @{
  RustMissing = "Rust  ->  winget install Rustlang.Rustup   (then close and reopen PowerShell)"
  CppMissing = "Microsoft C++ Build Tools with 'Desktop development with C++'  ->  winget install Microsoft.VisualStudio.2022.BuildTools  (in the installer, select that workload)"
  WvMissing = "WebView2 not found in the registry (it already comes with Windows 10/11; if the app does not open, install the 'Evergreen Bootstrapper')"
  StudioMissing = "Android Studio  ->  https://developer.android.com/studio  (install it and open it once)"
  SdkMissing = "Android SDK not found in {0} (open Android Studio and finish the installation)"
  NdkMissing = "NDK  ->  Android Studio > Settings > Android SDK > SDK Tools > check 'NDK (Side by side)'"
  SdkToolMissing = "SDK: {0}  ->  install it from the Android Studio SDK Manager"
  DevMode = "Windows Developer Mode"
  DevModeTip = "If the Android build fails with 'privilege required'/symlink, enable: Settings > System > For developers > Developer Mode"
  NoPhone = "no phone connected (enable 'USB Debugging' and accept it on the phone)"
  PhoneOk = "phone connected via USB"
  JavaSet = "JAVA_HOME set: {0}"
  AdbPath = "adb added to PATH"
  RustTargets = "Android Rust targets"
  Done = "All set. Close and reopen PowerShell and follow the steps."
  Missing = "{0} item(s) missing. Install them and run this script again."
  MissingTag = "[missing]"
  TipTag = "[tip]"
}

function Ok($m){ Write-Host "  [ok] $m" -ForegroundColor Green }
function Falta($m){ Write-Host "  $($L.MissingTag) $m" -ForegroundColor Yellow; $script:faltas++ }
$faltas = 0

Write-Host "`n== Desktop ==" -ForegroundColor Cyan
if (Get-Command node -ErrorAction SilentlyContinue) { Ok "Node.js $(node -v)" } else { Falta "Node.js LTS  ->  winget install OpenJS.NodeJS.LTS" }
if (Get-Command cargo -ErrorAction SilentlyContinue) { Ok "Rust $(rustc --version)" } else { Falta $L.RustMissing }
$vswhere = "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe"
$vc = $null; if (Test-Path $vswhere) { $vc = & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath }
if ($vc) { Ok "C++ Build Tools ($vc)" } else { Falta $L.CppMissing }
$wv = Get-ItemProperty "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" -ErrorAction SilentlyContinue
if ($wv) { Ok "WebView2 $($wv.pv)" } else { Write-Host "  [?] $($L.WvMissing)" }

Write-Host "`n== Android ==" -ForegroundColor Cyan
$studioJbr = "C:\Program Files\Android\Android Studio\jbr"
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
if (Test-Path $studioJbr) {
  if ($env:JAVA_HOME -ne $studioJbr) { [Environment]::SetEnvironmentVariable("JAVA_HOME", $studioJbr, "User"); $env:JAVA_HOME = $studioJbr; Ok ($L.JavaSet -f $studioJbr) } else { Ok "JAVA_HOME" }
} else { Falta $L.StudioMissing }
if (Test-Path $sdk) {
  [Environment]::SetEnvironmentVariable("ANDROID_HOME", $sdk, "User"); $env:ANDROID_HOME = $sdk; Ok "ANDROID_HOME: $sdk"
  $ndkDir = Join-Path $sdk "ndk"
  if (Test-Path $ndkDir) { $v = Get-ChildItem -Name $ndkDir | Select-Object -Last 1; $ndk = Join-Path $ndkDir $v; [Environment]::SetEnvironmentVariable("NDK_HOME", $ndk, "User"); $env:NDK_HOME = $ndk; Ok "NDK_HOME: $ndk" }
  else { Falta $L.NdkMissing }
  foreach ($p in @("platform-tools","build-tools","platforms","cmdline-tools")) { if (Test-Path (Join-Path $sdk $p)) { Ok "SDK: $p" } else { Falta ($L.SdkToolMissing -f $p) } }
  $pt = Join-Path $sdk "platform-tools"; if ((Test-Path $pt) -and ($env:Path -notlike "*$pt*")) { $up=[Environment]::GetEnvironmentVariable("Path","User"); [Environment]::SetEnvironmentVariable("Path", "$up;$pt", "User"); $env:Path += ";$pt"; Ok $L.AdbPath }
} else { Falta ($L.SdkMissing -f $sdk) }
if (Get-Command rustup -ErrorAction SilentlyContinue) { rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android | Out-Null; Ok $L.RustTargets }
$dev = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\AppModelUnlock" -ErrorAction SilentlyContinue
if ($dev -and $dev.AllowDevelopmentWithoutDevLicense -eq 1) { Ok $L.DevMode } else { Write-Host "  $($L.TipTag) $($L.DevModeTip)" }
if (Get-Command adb -ErrorAction SilentlyContinue) { $d = (adb devices) -join " "; if ($d -match "\tdevice") { Ok $L.PhoneOk } else { Write-Host "  [i] $($L.NoPhone)" } }

Write-Host ""
if ($faltas -eq 0) { Write-Host $L.Done -ForegroundColor Green } else { Write-Host ($L.Missing -f $faltas) -ForegroundColor Yellow }
