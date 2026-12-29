# Lumino Studio 2.0 Classic / Lumino 2.6.2 Stable (Windows x64)
# Downloads the verified Windows x64 ZIP from the official website when no local ZIP is supplied.
# Optional: -ZipPath PATH -Destination PATH -DesktopShortcut -Launch
[CmdletBinding()]
param(
    [string]$ZipPath,
    [string]$Destination,
    [switch]$DesktopShortcut,
    [switch]$NoStartMenuShortcut,
    [switch]$Launch
)
$ErrorActionPreference = 'Stop'
if (-not $Destination) { $Destination = Join-Path $env:LOCALAPPDATA 'LuminoStudio\2.6.2' }
if (-not [Environment]::Is64BitOperatingSystem -or $env:PROCESSOR_ARCHITECTURE -eq 'ARM64') {
    throw 'This package requires Windows x64.'
}
$dest = [IO.Path]::GetFullPath($Destination)
if (Test-Path -LiteralPath $dest) { throw "Destination already exists: $dest. Existing files are preserved; choose another -Destination." }
$downloadDir = $null
if (-not $ZipPath) {
    $name = 'LLE-2.0-Lumino-2.6.2-Windows-x64-final.zip'
    $downloadDir = Join-Path $env:TEMP ('LLE-262-' + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $downloadDir | Out-Null
    $ZipPath = Join-Path $downloadDir $name
    Write-Host '[0/4] Downloading LLE from the official website...'
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -UseBasicParsing -Uri ('https://luminolanguage.github.io/downloads/' + $name) -OutFile $ZipPath -TimeoutSec 120
}
$zip = (Resolve-Path -LiteralPath $ZipPath).ProviderPath
$expected = '983E9C8097B5F2427D578EFBB2FDC86075FBC33236582E6FB2EFAB9DB3E7B01A'
Write-Host '[1/4] Checking SHA-256...'
if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $expected) {
    throw 'ZIP checksum mismatch. Use the final LLE 2.6.2 ZIP, not the earlier preview.'
}
if (Test-Path -LiteralPath $dest) {
    throw "Destination already exists: $dest. Existing files are preserved; choose another -Destination."
}
$parent = [IO.Path]::GetDirectoryName($dest)
if (-not $parent) { throw 'Choose a destination folder, not a drive root.' }
New-Item -ItemType Directory -Path $parent -Force | Out-Null
$stage = Join-Path $parent ('.lle-install-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
Write-Host '[2/4] Extracting portable distribution...'
Expand-Archive -LiteralPath $zip -DestinationPath $stage
$bundle = Join-Path $stage 'LuminoStudio-2.0-LLE-Lumino-2.6.2-windows-x64'
foreach ($name in @('LuminoStudio.exe', 'lumino.exe', 'lpm.exe', 'runtime-version.txt', 'fichier-lmno.ico', 'Register-LuminoFile.ps1')) {
    if (-not (Test-Path -LiteralPath (Join-Path $bundle $name) -PathType Leaf)) {
        throw "Missing $name in archive. Staging folder: $stage"
    }
}
if ((Get-Content -LiteralPath (Join-Path $bundle 'runtime-version.txt') -Raw).Trim() -ne '2.6.2') {
    throw 'Wrong runtime version.'
}
# Verify both resolved locations before promoting the unpacked bundle.
$stageResolved = (Resolve-Path -LiteralPath $stage).ProviderPath
$bundleResolved = (Resolve-Path -LiteralPath $bundle).ProviderPath
if (-not $bundleResolved.StartsWith($stageResolved + '\', [StringComparison]::OrdinalIgnoreCase)) {
    throw 'Unexpected extracted path.'
}
if (Test-Path -LiteralPath $dest) { throw 'Destination appeared during installation; refusing overwrite.' }
Write-Host '[3/4] Installing LLE...'
Move-Item -LiteralPath $bundleResolved -Destination $dest
# The staging directory should now be empty; never delete it recursively.
if (-not (Get-ChildItem -LiteralPath $stageResolved -Force)) {
    Remove-Item -LiteralPath $stageResolved
}
$exe = Join-Path $dest 'LuminoStudio.exe'
if ($downloadDir) {
    Remove-Item -LiteralPath $zip
    Remove-Item -LiteralPath $downloadDir
}
if (-not $NoStartMenuShortcut) {
    $programs = [Environment]::GetFolderPath('Programs')
    $link = Join-Path $programs 'Lumino Studio 2.6.2.lnk'
    if (-not (Test-Path -LiteralPath $link)) {
        $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
        $shortcut.TargetPath = $exe
        $shortcut.WorkingDirectory = $dest
        $shortcut.IconLocation = "$exe,0"
        $shortcut.Save()
    } else { Write-Warning "Existing shortcut preserved: $link" }
}
if ($DesktopShortcut) {
    $desktop = [Environment]::GetFolderPath('DesktopDirectory')
    $link = Join-Path $desktop 'Lumino Studio 2.6.2.lnk'
    if (Test-Path -LiteralPath $link) {
        Write-Warning "Shortcut already exists, not overwritten: $link"
    } else {
        $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
        $shortcut.TargetPath = $exe
        $shortcut.WorkingDirectory = $dest
        $shortcut.IconLocation = "$exe,0"
        $shortcut.Save()
    }
}
Write-Host '[4/4] Installed:'
Write-Host $exe
Write-Host 'Your original runtime, PATH and file associations were not modified.'
Write-Host 'To register the .lmno icon and Open with entry, optionally run Register-LuminoFile.ps1 inside the install folder.'
if ($Launch) { Start-Process -FilePath $exe -WorkingDirectory $dest }
