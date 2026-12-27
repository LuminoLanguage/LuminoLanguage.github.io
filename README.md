# Lumino Programming Language — Official website

**A place to learn Lumino, download its tools and try the language in a browser.**

Lumino is a module-oriented programming language with typed declarations, a native runtime, a package manager (LPM) and editor tooling. This repository contains the official website, its PowerShell installers and the WebAssembly playground.

[**Visit Lumino**](https://luminolanguage.github.io/) · [**Open Playground**](https://luminolanguage.github.io/playground/) · [Language source](https://github.com/JJCookieLabs-Group/LuminoLanguage) · [Package registry](https://github.com/LuminoLanguage/LuminoPackageRegistry)

## Website sections

- [Documentation](https://luminolanguage.github.io/docs/)
- [Tutorials](https://luminolanguage.github.io/tutorials/)
- [Playground](https://luminolanguage.github.io/playground/)
- [Download](https://luminolanguage.github.io/download/)
- [Benchmarks](https://luminolanguage.github.io/benchmark/)
- [LPM](https://luminolanguage.github.io/lpm/)
- [OLCompile](https://luminolanguage.github.io/olcompile/)

The public crawler configuration is at [robots.txt](https://luminolanguage.github.io/robots.txt), and the canonical pages are listed in [sitemap.xml](https://luminolanguage.github.io/sitemap.xml).

## Downloads

The website currently offers **Lumino 2.6.2 Stable** as its desktop runtime.

| Download | Description |
| --- | --- |
| [Windows installer (PowerShell)](https://luminolanguage.github.io/installer.ps1) | Installs the Lumino runtime and LPM for Windows x64. |
| [Windows x64 runtime ZIP](https://github.com/JJCookieLabs-Group/LuminoLanguage/releases/download/v2.6.2/lumino-runtime-windows-x64.zip) | Runtime and package manager archive. |
| [VS Code extension 2.6.2 (VSIX)](https://github.com/JJCookieLabs-Group/LuminoLanguage/releases/download/v2.6.2/lumino-2.6.2.vsix) | Syntax highlighting, a Run button and debugging; requires an installed runtime. |
| [Linux x64 runtime ZIP](https://github.com/JJCookieLabs-Group/LuminoLanguage/releases/download/v2.6.2/lumino-runtime-linux-x64.zip) | Requires glibc 2.43; build from source on older distributions. |
| [Release and checksums](https://github.com/JJCookieLabs-Group/LuminoLanguage/releases/tag/v2.6.2) | Stable release, downloads and SHA-256 manifests. |
| [Website source (ZIP)](https://github.com/LuminoLanguage/LuminoLanguage.github.io/archive/refs/heads/main.zip) | Source files for the official website. |

The browser playground runs without a local installation; its default runtime is 2.6.2; 2.6.0 remains selectable. The [2.6.1 WebAssembly preview](https://luminolanguage.github.io/playground/preview-2.6.1/) is experimental and separate from the stable runtime.

## Get started

- Learn the language with the [Lumino 2.6.0 guide (French)](https://github.com/JJCookieLabs-Group/LuminoLanguage/blob/main/Guide-Lumino-2.6.0.md).
- Read the [2.6.0 syntax reference](https://github.com/JJCookieLabs-Group/LuminoLanguage/blob/vsix/SYNTAX_260.md).
- Explore installable modules in the [Lumino Package Registry](https://github.com/LuminoLanguage/LuminoPackageRegistry).
- Run a short example in the browser or in the installed runtime:

```lumino
from #Console# use {println("Hello, Lumino!")}
```

The browser runtime has a virtual file system and browser-specific restrictions; it is not a replacement for every desktop feature.

## About this repository

- `index.html` — public homepage and downloads.
- `installer.ps1` — stable runtime installer.
- `playground/` — browser-based WebAssembly environment.

To preview the static site locally, serve this repository over HTTP:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Tags

`programming-language` · `lumino` · `lpm` · `webassembly` · `playground` · `github-pages` · `vscode`
