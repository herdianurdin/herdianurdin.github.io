$ErrorActionPreference = 'Stop'

# Simpan script ini di folder root repository Jurnal IT,
# sejajar dengan package.json, lalu jalankan dari PowerShell.
$repoRoot = $PSScriptRoot

$relativeFiles = @(
    'src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs',
    'src/i18n/dictionaries/id/features/python-playground.mjs',
    'src/i18n/dictionaries/en/features/python-playground.mjs',
    'tests/python-runtime-adapter.test.mjs'
)

$missingFiles = @()
foreach ($relativePath in $relativeFiles) {
    $fullPath = Join-Path $repoRoot $relativePath
    if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
        $missingFiles += $relativePath
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host 'GAGAL: Ada file yang tidak ditemukan:' -ForegroundColor Red
    $missingFiles | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
    Write-Host ''
    Write-Host 'Pastikan script berada di folder root repository dan struktur folder masih sesuai.'
    exit 1
}

$sections = @()
foreach ($relativePath in $relativeFiles) {
    $fullPath = Join-Path $repoRoot $relativePath
    $fileContent = Get-Content -LiteralPath $fullPath -Raw -Encoding UTF8

    $sections += @"
================================================================================
FILE: $relativePath
================================================================================
$fileContent
"@
}

$outputPath = Join-Path $repoRoot 'python-error-diagnostics-source.txt'
$combinedContent = $sections -join "`r`n`r`n"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($outputPath, $combinedContent, $utf8NoBom)

Write-Host ''
Write-Host 'BERHASIL: Empat file sudah digabung.' -ForegroundColor Green
Write-Host "Hasil: $outputPath"
Write-Host "Ukuran: $((Get-Item -LiteralPath $outputPath).Length) byte"
Write-Host ''
Write-Host 'Silakan kirim file python-error-diagnostics-source.txt ke chat ini.'
