# ============================================================
#  FORJA · build-single.ps1
#  Genera "forja-completo.html": un solo archivo con el CSS y todo
#  el JavaScript dentro. Perfecto para mandarlo por WhatsApp y
#  abrirlo directamente en cualquier móvil u ordenador.
#
#  Uso (clic derecho > Ejecutar con PowerShell, o en la terminal):
#      powershell -ExecutionPolicy Bypass -File build-single.ps1
# ============================================================

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

$html = Get-Content (Join-Path $root 'index.html') -Raw -Encoding UTF8

function Read-Asset([string]$rel) {
    $p = Join-Path $root ($rel -replace '/', '\')
    if (-not (Test-Path $p)) { throw "No se encuentra el archivo: $rel" }
    return (Get-Content $p -Raw -Encoding UTF8)
}

# 1) CSS en línea
$html = [regex]::Replace($html, '<link rel="stylesheet" href="([^"]+)">', {
        param($m)
        "<style>`n" + (Read-Asset $m.Groups[1].Value) + "`n</style>"
    })

# 2) JavaScript en línea, respetando el orden de index.html
$html = [regex]::Replace($html, '<script src="([^"]+)"></script>', {
        param($m)
        $src = $m.Groups[1].Value
        "<script>`n/* ==== $src ==== */`n" + (Read-Asset $src) + "`n</script>"
    })

# 3) Quitar referencias a archivos externos que no existirían
$html = [regex]::Replace($html, '\s*<link rel="manifest"[^>]*>', '')
$html = [regex]::Replace($html, '\s*<link rel="icon"[^>]*>', '')
$html = [regex]::Replace($html, '\s*<link rel="apple-touch-icon"[^>]*>', '')

# 4) Nota de generación
$fecha = Get-Date -Format 'yyyy-MM-dd'
$html = $html -replace '<head>', "<head>`n<!-- FORJA - archivo unico autocontenido, funciona sin internet. Generado el $fecha -->"

$out = Join-Path $root 'forja-completo.html'
[System.IO.File]::WriteAllText($out, $html, (New-Object System.Text.UTF8Encoding($false)))

$kb = [math]::Round((Get-Item $out).Length / 1KB)
Write-Host "OK - forja-completo.html generado ($kb KB)" -ForegroundColor Green
Write-Host "Ese archivo se puede enviar tal cual: al abrirlo funciona la app entera."
