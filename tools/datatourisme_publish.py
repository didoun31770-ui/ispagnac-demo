"""Generate validated public indexes from existing source data."""
import json
import tempfile
import shutil
from pathlib import Path
from datatourisme_index import build

root=Path(__file__).resolve().parents[1]
target=root/"data"/"tourisme-index"
with tempfile.TemporaryDirectory(dir=root) as tmp:
    staging=Path(tmp)/"index"
    report=build(staging)
    if any(v["missingLabel"] or v["missingCoordinates"] for v in report.values()):
        raise ValueError("Incomplete index")
    if target.exists():
        shutil.rmtree(target)
    staging.rename(target)
    print(json.dumps(report,ensure_ascii=False,indent=2))
