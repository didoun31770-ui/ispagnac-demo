from pathlib import Path
import hashlib,zipfile,subprocess,sys,os
root=Path(__file__).resolve().parents[1]
os.chdir(root)
for cmd in ([sys.executable,'tests/build.py'],[sys.executable,'tests/check.py'],['node','tests/math.mjs'],['node','tests/photos.mjs','--export']):
 subprocess.run(cmd,check=True)
for path in list(Path('js').glob('*.js'))+list(Path('tests').glob('*.js'))+[Path('sw.js'),Path('assets.js')]:
 subprocess.run(['node','--check',str(path)],check=True)
inv=Path('INVENTAIRE.csv')
paths=sorted(p for p in Path('.').rglob('*') if p.is_file() and p!=inv and not any(k.startswith('.') or k=='__pycache__' for k in p.parts))
s='Chemin;Octets;SHA256\n'+''.join(f'{p};{p.stat().st_size};{hashlib.sha256(p.read_bytes()).hexdigest()}\n' for p in paths)
size=0
while True:
 data=(s+f'{inv};{size};-\n').encode()
 if len(data)==size:break
 size=len(data)
inv.write_bytes(data)
out=root.parent/'scalextric-autonome-v1.0.2.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for p in paths+[inv]:z.write(p,'scalextric/'+p.as_posix())
with zipfile.ZipFile(out) as z:
 assert z.testzip() is None
 assert all(z.read('scalextric/'+p.as_posix())==p.read_bytes() for p in paths+[inv])
 print(len(z.namelist()),'fichiers vérifiés',out.stat().st_size,'octets',hashlib.sha256(out.read_bytes()).hexdigest())
