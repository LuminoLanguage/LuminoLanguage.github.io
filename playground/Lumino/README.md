# Lumino Playground — 2.5.0

The Playground supports 2.5.0, 2.4.56, 2.4.53, 2.4.51 and 2.3-dev3 C++17 WebAssembly builds and the original 2.1 and 1.0.0 Pyodide legacy engines. The default is the native browser engine once a verified build exists. If it is unavailable, the legacy engine remains usable. Existing source drafts are preserved; switching engines does not silently rewrite old list arguments to tuples.

## Browser build

The Lumino browser workflow checks out the pinned native source 880e42a433f69b92684608250d1cbb148c1b4d8a, adapts only desktop-dependent features with Lumino/build/prepare_250.py, compiles through Emscripten, and runs Node-based WASM smoke tests before publishing a versioned build and SHA-256 manifest. The worker checks both generated files against the manifest. If the Pages deployment has not yet picked up the bot commit, the worker can load those files from the same public GitHub repository through raw.githubusercontent.com. The checksums protect against corrupt downloads, not compromise of the trusted repository.

The native web build includes the real parser, tuples, arbitrary-size integers, math, random, virtual filemgr, browser OS and static lumWebsite components. Use lw.export("index.html") to display a static preview and download the result. The preview has no scripts or interactive callbacks, runs in a sandboxed iframe with external resources blocked, and is not a native HTTP server. LPM, native DLL/SO installation, OS.system, time.sleep/wait, httpserver and setNewAPI require the desktop engine in this preview. OS describes a virtual browser environment, not the user's operating system. Files do not persist between runs.

The original 2.1 runtime uses Pyodide 0.28.3 and is preserved under Lumino/runtime. Both engines use a fresh worker and virtual filesystem for each run. Console input is supplied before execution, one line per cscan. Run/Check are capped at 10 seconds after initialization; output is capped at 100 KB. The native WASM memory ceiling is 128 MiB. Stop terminates the worker. These are best-effort resource limits; the site is not a service for running untrusted third-party code. Program text and stdin are not uploaded to a compute server. Code drafts, theme and engine preference are stored locally.

Old homepage archived as education.html. Existing projects are unchanged. Test locally with python -m http.server 8000, then open http://localhost:8000 (not file://). WebAssembly assets need a validated build and HTTPS or localhost for checksum verification.

Manual checks: both engine modes, functions, big integers, OS, virtual files, static website preview and download, syntax errors, Stop, input, and saved draft.

2.4.53 supports the new declaration syntax, typed list/tuple/set, explicit return/break/continue, .default(), single-argument shorthand and smanip.encode(). All five native regression files are tested in the real WASM build before promotion.

2.4.56 remains an archived validated browser engine. The original 2.4.53 browser build is preserved in the selector. The additional smoke tests exercise compact collections, fixed tuples, LCE, specialized calls and LumVM integer/overflow semantics. Browser restrictions remain unchanged.

2.5.0 is the default after a verified C++23 browser build. Regression tests cover HPE call parity, dense dictionaries, codecs, QMA and grouped module imports. Browser restrictions remain unchanged.

## Lumino 1.0.0

The original Python interpreter from the v1.0 archive is preserved byte-for-byte in `runtime-100/lumino.py`. The independent browser worker uses Pyodide 0.28.3 and loads the interpreter class without invoking the desktop CLI or its final pause. Select **1.0.0** to run original `.lum` files using `maincode`, with console input provided before execution. Hello World, loops, input and the original pyramid are included. The 1.0 editor draft is separate from the modern draft. Check is unavailable because the original interpreter has no standalone syntax checker; Run executes the real interpreter. The same output and time limits apply.

Lumino 2.6.0 is a separately selectable validated WASM build (strict Console syntax); 2.6.2 is the default for new visitors; older engines remain selectable. Multitasks, native debugger, host metrics, native packages, shell commands and servers require desktop. Browser file system is virtual.

The 2.6.2 browser build is compiled from release `v2.6.2` (commit `47118314186a1e834231ef9570a711b81d159a26`), validated by the [WebAssembly CI](https://github.com/LuminoLanguage/LuminoLanguage.github.io/actions/runs/52016486602). Its bounded `systcm` buffers work without native process access; shell commands, OS process creation and worker threads remain desktop-only.
