& {
    $ErrorActionPreference = "Stop"

    $repo = "$env:LOCALAPPDATA\Programs\LuminoLLE"
    $msys = "C:\msys64"
    $bash = "$msys\usr\bin\bash.exe"
    $ucrt = "$msys\ucrt64\bin"

    # Installer Git
    if (-not (Get-Command git.exe -ErrorAction SilentlyContinue)) {
        winget install --id Git.Git -e `
            --accept-package-agreements `
            --accept-source-agreements

        $env:Path = "$env:ProgramFiles\Git\cmd;$env:Path"
    }

    if (-not (Get-Command git.exe -ErrorAction SilentlyContinue)) {
        throw "Git est introuvable. Redemarre PowerShell."
    }

    # Installer MSYS2
    if (-not (Test-Path $bash)) {
        winget install --id MSYS2.MSYS2 -e `
            --accept-package-agreements `
            --accept-source-agreements
    }

    if (-not (Test-Path $bash)) {
        throw "MSYS2 est introuvable."
    }

    # Mettre MSYS2 a jour
    & $bash -lc "pacman -Syu --noconfirm"
    & $bash -lc "pacman -Syu --noconfirm"

    if ($LASTEXITCODE -ne 0) {
        throw "Echec de la mise a jour MSYS2."
    }

    # Installer les outils de compilation
    & $bash -lc "pacman -S --needed --noconfirm mingw-w64-ucrt-x86_64-gcc mingw-w64-ucrt-x86_64-binutils mingw-w64-ucrt-x86_64-boost mingw-w64-ucrt-x86_64-cmake mingw-w64-ucrt-x86_64-ninja"

    if ($LASTEXITCODE -ne 0) {
        throw "Echec de l'installation des outils."
    }

    # Configurer l'environnement de compilation
    $env:MSYS2_ROOT = $msys
    $env:Path = "$ucrt;$env:Path"

    # Cloner la branche LLE
    if (-not (Test-Path $repo)) {
        git clone --single-branch -b LLE `
            https://github.com/JJCookieLabs-Group/LuminoLanguage.git `
            "$repo"

        if ($LASTEXITCODE -ne 0) {
            throw "Echec du clonage."
        }
    }

    Set-Location $repo

    if ((git branch --show-current) -ne "LLE") {
        throw "Le depot doit etre sur la branche LLE."
    }

    if ((git remote get-url origin) -ne "https://github.com/JJCookieLabs-Group/LuminoLanguage.git") {
        throw "Depot Git inattendu."
    }

    # Compiler le moteur, LPM et le GUI
    cmd /c compile.bat

    if ($LASTEXITCODE -ne 0) {
        throw "Echec de la compilation."
    }

    $dist = "$repo\dist"

    # Verifier les executables
    foreach ($exe in @("lumino.exe", "lpm.exe", "LuminoStudio.exe")) {
        if (-not (Test-Path "$dist\$exe")) {
            throw "$exe introuvable."
        }
    }

    # Tester Lumino Studio
    $test = Start-Process `
        -FilePath "$dist\LuminoStudio.exe" `
        -ArgumentList "--self-test" `
        -PassThru

    if (-not $test.WaitForExit(90000)) {
        $test.Kill()
        throw "Test Studio trop long."
    }

    if ($test.ExitCode -ne 0) {
        throw "Echec du test de Lumino Studio."
    }

    # Ajouter Lumino au PATH utilisateur
    $path = [Environment]::GetEnvironmentVariable("Path", "User")

    if (($path -split ";") -notcontains $dist) {
        [Environment]::SetEnvironmentVariable(
            "Path",
            "$dist;$path",
            "User"
        )
    }

    $env:Path = "$dist;$env:Path"

    # Creer un raccourci dans le menu Demarrer
    $shell = New-Object -ComObject WScript.Shell
    $programs = [Environment]::GetFolderPath("Programs")
    $shortcut = $shell.CreateShortcut(
        "$programs\Lumino Studio 2.0.lnk"
    )

    $shortcut.TargetPath = "$dist\LuminoStudio.exe"
    $shortcut.WorkingDirectory = $dist
    $shortcut.IconLocation = "$dist\LuminoStudio.exe,0"
    $shortcut.Save()

    # Verifier les versions
    & "$dist\lumino.exe" --version
    & "$dist\lpm.exe" --version

    Write-Host ""
    Write-Host "Installation terminee !" -ForegroundColor Green
    Write-Host "Lumino Studio 2.0 + Lumino 2.5.0-rc5"
    Write-Host "Dossier : $dist"

    # Ouvrir Lumino Studio
    Start-Process "$dist\LuminoStudio.exe"
}