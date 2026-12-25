"""Build an offline ZIP from the fork and separately verified native runtime."""
import argparse,datetime,hashlib,json,pathlib,shutil,subprocess,zipfile
from entrypoints import write_entrypoints
p=argparse.ArgumentParser();p.add_argument('--workspace',required=True);p.add_argument('--revision',choices=['r2','r3','r4','r5'],default='r5');a=p.parse_args()
root=pathlib.Path(__file__).resolve().parents[1];work=pathlib.Path(a.workspace).resolve()
out=work/'dist';out.mkdir(exist_ok=True);zip_path=out/('cexer-computer-use-0.1.56-'+a.revision+'.zip')
if zip_path.exists():raise FileExistsError('Refusing to replace an existing release: '+str(zip_path))
stage=work/'.tmp/installer-20261225'/('build-'+datetime.datetime.now().strftime('%H%M%S'));stage.mkdir(parents=True)
payload=stage/'payload';service=payload/'service';service.mkdir(parents=True)
for name in ['bin','src','skills','docs','node_modules']:
 shutil.copytree(root/name,service/name,ignore=shutil.ignore_patterns('.git','.DS_Store','*.log','.build','build','*.gif','*.png','*.jpg','*.jpeg','*.mp4','*.webm','*.mov','*.dmg','*.zip'))
for name in ['package.json','package-lock.json','LICENSE','NOTICE.md']:
 shutil.copy2(root/name,service/name)
for name in ['native']:
 shutil.copytree(work/'runtime'/name,payload/'runtime'/name)
assets=stage/'assets';assets.mkdir()
mac=work/'runtime/mac/OpenSkydiveNative-0.1.56-arm64.zip'
shutil.copy2(mac,assets/mac.name)
shutil.copy2(root/'distribution/launch.cjs',payload/'launch.cjs')
for name in ['install.mjs','README.md']:shutil.copy2(root/'distribution'/name,stage/name)
write_entrypoints(stage)
files={}
for f in stage.rglob('*'):
 if f.is_file():files[f.relative_to(stage).as_posix()]=hashlib.sha256(f.read_bytes()).hexdigest()
commit=subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip()
manifest={'version':'0.1.56-cexer.'+a.revision[1:],'commit':commit,'branch':'cexer','files':files,'node':'existing Node.js 20+ required, not bundled','nativeWindows':'verified v0.1.56 release helper; not locally rebuilt','macOS':'prebuilt signed arm64 helper, macOS 14+; LF repair pilot validated; verify each release on target','linux':'not supported'}
(stage/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
with zipfile.ZipFile(zip_path,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for f in stage.rglob('*'):
  if f.is_file():
   name=f.relative_to(stage).as_posix()
   if name=='install.sh':
    info=zipfile.ZipInfo.from_file(f,name);info.create_system=3;info.external_attr=0o100755<<16
    z.writestr(info,f.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
   else:z.write(f,name)
with zipfile.ZipFile(zip_path) as z:
 assert b'\r' not in z.read('install.sh')
 assert z.getinfo('install.sh').external_attr>>16 & 0o111
digest=hashlib.sha256(zip_path.read_bytes()).hexdigest();(out/(zip_path.name+'.sha256')).write_text(digest+'  '+zip_path.name+'\n',encoding='ascii')
record={'zip':str(zip_path),'sha256':digest,'bytes':zip_path.stat().st_size,'commit':commit,'stage':str(stage),'files':len(files)}
(work/('evidence/installer-20261225/build-'+a.revision+'.json')).write_text(json.dumps(record,indent=2),encoding='utf-8');print(json.dumps(record),flush=True)
