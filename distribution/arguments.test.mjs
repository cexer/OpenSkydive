import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const installer=process.env.COMPUTER_USE_TEST_INSTALLER;
const root=process.env.COMPUTER_USE_TEST_TMP;
if(!installer||!root)throw new Error('Set COMPUTER_USE_TEST_INSTALLER and COMPUTER_USE_TEST_TMP to test an extracted package.');
fs.mkdirSync(root,{recursive:true});
const profile=path.join(root,'profile'),dest=path.join(root,'must-not-install');
const files=['.codex/config.toml','.claude.json','.config/opencode/opencode.json'];
for(const name of files){const p=path.join(profile,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,'sentinel: '+name);}
const before=files.map(n=>fs.readFileSync(path.join(profile,n),'utf8'));
for(const [name,args,status] of [
 ['help',['--help'],0],['short help',['-h'],0],['uninstall help',['--uninstall','--help'],0],
 ['version',['--version'],0],['unknown option',['--hlep'],1],['missing value',['--profile-root'],1],
])test(name+' does not change client configuration',()=>{
 const command=args.includes('--profile-root')?args:[...args,'--profile-root',profile,'--install-dir',dest];
 const r=spawnSync(process.execPath,[installer,...command],{encoding:'utf8'});
 assert.equal(r.status,status,r.stderr);assert.ok(!fs.existsSync(dest));
 assert.deepEqual(files.map(n=>fs.readFileSync(path.join(profile,n),'utf8')),before);
 assert.ok(!fs.existsSync(path.join(profile,'.computer-use-backups')));
});
