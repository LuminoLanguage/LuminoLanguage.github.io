"""Generate frozen source integration workloads and exact oracle strings."""
from importlib.util import spec_from_file_location,module_from_spec
from pathlib import Path
import json,sys
engine=Path(sys.argv[1])
out=Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
spec=spec_from_file_location("benchmark_complex_vm",engine/"tests/benchmarks/benchmark_complex_vm.py")
m=module_from_spec(spec);spec.loader.exec_module(m)
checks={}
for name,(body,expected,extra) in m.cases.items():
    # Browser intentionally has no multitasking support; test rejection separately.
    if extra=="multitasks":continue
    (out/(name+".lmno")).write_text(m.program(body,expected,extra),encoding="utf-8")
    checks[name]=str(expected)
if len(checks)!=10:raise RuntimeError("expected ten browser-compatible integration workloads")
(out/"expected.json").write_text(json.dumps(checks,indent=2),encoding="utf-8")
