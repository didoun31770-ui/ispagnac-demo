from pathlib import Path
import os,json,re,hashlib,xml.etree.ElementTree as ET
from urllib.parse import urlparse
os.chdir(Path(__file__).resolve().parents[1])
def check(p):
 assert Path(p).is_file() and Path(p).stat().st_size,p
for p in Path('.').rglob('*'):
 if not p.is_file():continue
 if p.suffix in ('.js','.mjs','.json','.html','.css','.webmanifest','.svg','.md','.rules','.py'):
  s=p.read_text()
  assert not re.search(r'da' + r'ta\s*:\s*(?:image|font|application|audio|video|text)/|;\s*base' +r'64\s*,|[A-Za-z0-9+/]{550,}',s,re.I),p
  if p.suffix=='.svg':ET.parse(p)
  if p.suffix=='.css':
   for ref in re.findall(r"url\(['\"]?([^'\")]+)",s):check(p.parent/ref)
  if p.suffix=='.md':
   for l in re.findall(r'\]\(([^)]+)\)',s):
    if not l.startswith(('http','#')):check(p.parent/l)
  if p.suffix in ('.js','.mjs'):
   for l in re.findall(r"from ['\"](\.[^'\"]+)['\"]",s):check(p.parent/l)
files=json.loads(Path('assets.js').read_text().split('FILES=')[1].strip().rstrip(';'))
for f in files[1:]:check(f)
for m in json.loads(Path('manifest.webmanifest').read_text())['icons']:check(m['src'])
a,t=[json.loads(Path('data/scalextric-'+n+'.json').read_text()) for n in ('catalogue','tracks')]
assert len(a)==len(set(c['variantId'] for c in a))==1765
assert len(set(c['ref'] for c in a))==1576
links=set()
for c in a:
 if c['image']:check(c['image'])
 links.update(c['sources'])
 for m in c['images']:
  if m['path']:check(m['path'])
  links.update(m.get(k) for k in ('source','imageUrl','licenseUrl') if m.get(k))
for x in t['items']:
 if x['icon']:check(x['icon'])
 assert set(x['sources'])<=t['sourceIndex'].keys()
for m in t['media']:
 assert hashlib.sha256(Path(m['path']).read_bytes()).hexdigest()==m['sha256']
links.update(i['url'] for i in t['sourceIndex'].values())
for u in links:assert urlparse(u).scheme in ('http','https') and urlparse(u).netloc,u
print('OK · fichiers, images, absence de ressources encodées,',len(links),'URL documentaires (syntaxe)')
