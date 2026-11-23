"""Re-execute pinned FrechetLib on every retained input, then compare current JS.

Usage: python experiments/reference-check.py /path/to/FrechetLib
Requires numpy 1.26.4, scipy 1.12.0, numba 0.59.1; no reference code is bundled.
See docs/VALIDATION.md for an isolated-environment recipe and comparison limits.
"""
from pathlib import Path
import hashlib
import json
import platform
import subprocess
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
checkout = Path(sys.argv[1]).resolve()
data_path = ROOT / "experiments/reference-comparison.json"
data = json.loads(data_path.read_text())
commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=checkout, text=True).strip()
if commit != data["commit"]:
    raise SystemExit(f"Reference revision mismatch: expected {data['commit']}, got {commit}")
sys.path.insert(0, str(checkout / "src"))
import numpy as np
import numba
import scipy
from frechetlib.discrete_frechet import discrete_frechet, discrete_retractable_frechet
from frechetlib.retractable_frechet import retractable_ve_frechet

script = """
import {readFileSync} from 'node:fs';
import {discreteFrechet,retractableDiscrete,veFrechet} from './src/frechet.js';
const {cases}=JSON.parse(readFileSync('experiments/reference-comparison.json','utf8'));
console.log(JSON.stringify(cases.map(({P,Q})=>({discrete:discreteFrechet(P,Q).distance,
  retractable:retractableDiscrete(P,Q).distance,ve:veFrechet(P,Q).distance}))));
"""
current = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=ROOT, text=True))
names = ("discrete", "retractable", "ve")
maximum = dict.fromkeys(names, 0.0)
historical_maximum = dict.fromkeys(names, 0.0)
rows, failures = [], []
for index, case in enumerate(data["cases"]):
    P, Q = np.array(case["P"], dtype=np.float64), np.array(case["Q"], dtype=np.float64)
    reference = dict(zip(names, map(float, (discrete_frechet(P,Q)[0],
        discrete_retractable_frechet(P,Q)[0], retractable_ve_frechet(P,Q,None,None,False).dist))))
    error = {name: abs(current[index][name]-reference[name]) for name in names}
    for name in names:
        maximum[name] = max(maximum[name],error[name])
        historical_maximum[name] = max(historical_maximum[name],abs(reference[name]-case["reference"][name]))
        if error[name] > 1e-8:
            failures.append({"case":index,"algorithm":name,"error":error[name]})
    rows.append({"case":index,"reference":reference,"currentJavaScript":current[index],"absoluteError":error})
output = {
    "reviewDate":"2026-11-23", "reference":data["reference"], "commit":commit,
    "inputFile":"reference-comparison.json", "inputSha256":hashlib.sha256(data_path.read_bytes()).hexdigest(),
    "environment":{"python":platform.python_version(),"numpy":np.__version__,"numba":numba.__version__,
        "scipy":scipy.__version__,"system":platform.system(),"machine":platform.machine(),
        "node":subprocess.check_output(["node","--version"],text=True).strip()},
    "conditions":data["conditions"], "cases":len(rows), "algorithmExecutions":3*len(rows),
    "maxAbsoluteError":maximum, "maxReferenceChangeSinceOriginal":historical_maximum,
    "absoluteTolerance":1e-8, "failures":failures, "rows":rows
}
target = ROOT / "experiments/review-reference.json"
target.write_text(json.dumps(output,indent=2,allow_nan=False)+"\n")
print(json.dumps({k:v for k,v in output.items() if k!="rows"},indent=2))
if failures:
    raise SystemExit("Reference comparison failed")
