# Lumino 2.6.1 — Playground WASM expérimental

This archive contains the WebAssembly build of the exact experimental frozen
engine commit 394b6dc45960e02b3619a8e40fe33690dfcf289e. It is not a stable
release; the original CLI source still identifies itself as 2.6.0. The official
Playground is not changed. The browser-specific source adaptation uses the same
desktop restrictions as the official 2.6.0 browser engine.

## Démarrage

1. Extraire tous les fichiers dans un seul dossier.
2. Dans ce dossier, lancer `python3 -m http.server 8000` (Windows :
   `py -m http.server 8000`).
3. Ouvrir http://localhost:8000 dans Chrome ou Firefox.
4. Choisir Optimized, Typed ou Generic, puis cliquer sur Exécuter.

Do not open index.html via file://: WebAssembly must be fetched through HTTP.
All code executes locally in a separate worker; Stop terminates the worker.
The worker uses a fresh module for each run. Files created in the virtual
workspace are downloadable after execution but are not persistent. Threading,
native DLL/SO modules, host OS commands, real HTTP servers and host memory
metrics are deliberately unavailable.

The manifest lists SHA-256 hashes of runtime files. Build artifacts are
uploaded only after automated runtime and browser checks pass.
