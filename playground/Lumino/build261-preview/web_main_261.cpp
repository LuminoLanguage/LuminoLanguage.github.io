#define main lumino_desktop_main
#include "lumino.cpp"
#undef main
// Browser-only entry. Each request receives a fresh Emscripten module.
extern "C" int lumino_web_run_mode(int check_only, int mode) {
    setenv("LUMINO_HOME", "/lumino", 1);
    setenv("HOME", "/home/web_user", 1);
    setenv("LUMINO_LEGACY", "0", 1);
    setenv("LUMINO_VM", mode == 0 ? "0" : "1", 1);
    setenv("LUMINO_LVM_LOCAL", mode == 2 ? "1" : "0", 1);
    setenv("LUMINO_CLVS", "1", 1);
    char executable[] = "/lumino/lumino";
    char run[] = "run";
    char check[] = "check";
    char source[] = "/workspace/main.lmno";
    char* args[] = {executable, check_only ? check : run, source, nullptr};
    int status = lumino_desktop_main(3, args);
    std::cout.flush();
    std::cerr.flush();
    std::fflush(nullptr);
    return status;
}
extern "C" int lumino_web_run(int check_only) {
    return lumino_web_run_mode(check_only, 2);
}
