# Adiciona as permissoes de microfone e camera ao app Android (rode depois de "npm run android:init")
$__lang = [System.Globalization.CultureInfo]::CurrentUICulture.TwoLetterISOLanguageName
$__pt = $__lang -eq 'pt'
$L = if ($__pt) @{
  RunFirst = "Rode primeiro: npm run android:init"
  Done = "Permissoes adicionadas em {0}"
} else @{
  RunFirst = "Run first: npm run android:init"
  Done = "Permissions added in {0}"
}

$m = "src-tauri\gen\android\app\src\main\AndroidManifest.xml"
if (!(Test-Path $m)) { Write-Host $L.RunFirst -ForegroundColor Yellow; exit 1 }
$x = Get-Content $m -Raw
foreach ($p in @("android.permission.RECORD_AUDIO","android.permission.CAMERA","android.permission.MODIFY_AUDIO_SETTINGS")) {
  if ($x -notmatch [regex]::Escape($p)) { $x = $x -replace "(<manifest[^>]*>)", "`$1`n    <uses-permission android:name=`"$p`" />" }
}
if ($x -ne (Get-Content $m -Raw)) { Set-Content $m $x -Encoding UTF8 -NoNewline }
Write-Host ($L.Done -f $m) -ForegroundColor Green
