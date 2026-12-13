import json,hashlib,os
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
files=sorted(p for p in Path('.').rglob('*') if p.is_file() and (p.parts[0] in ('js','css','images','data') or p.name in ('index.html','manifest.webmanifest')) and p.suffix!='.md')
version=hashlib.sha256(b''.join(p.read_bytes() for p in files)).hexdigest()[:16]
Path('assets.js').write_text('const VERSION='+json.dumps(version)+', FILES='+json.dumps(['./']+['./'+str(p) for p in files])+';\n')
