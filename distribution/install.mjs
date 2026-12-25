// Per-user portable installation. No credentials are bundled or printed.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const pkg=path.dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2), value=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1];};
if(args.includes('--help')||args.includes('-h')){
 console.log('Usage: install.cmd [--uninstall] [--install-dir PATH] [--profile-root PATH] [--clients codex,claude,opencode]\nOptional vision: --vision-base-url URL --vision-model NAME --vision-key-file PATH\n--help/-h and --version never install or modify client configuration.');
 process.exit(0);
}
const valueOptions=new Set(['--install-dir','--profile-root','--clients','--vision-base-url','--vision-model','--vision-key-file']);
for(let i=0;i<args.length;i++){
 if(['--uninstall','--version'].includes(args[i]))continue;
 if(!valueOptions.has(args[i])){console.error('Unknown argument: '+args[i]+'; use --help.');process.exit(1);}
 if(!args[i+1]||args[i+1].startsWith('--')){console.error('Missing value for '+args[i]);process.exit(1);}i++;
}
if(args.includes('--version')){const f=path.join(pkg,'manifest.json');console.log(fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')).version:'development installer');process.exit(0);}
const home=path.resolve(value('profile-root',os.homedir()));
const dest=path.resolve(value('install-dir',process.platform==='win32'?'C:/Programs/CexerComputerUse':path.join(home,'Applications/CexerComputerUse')));
const clients=value('clients','codex,claude,opencode').split(',');
if(!clients.length||clients.some(x=>!['codex','claude','opencode'].includes(x))){console.error('Invalid --clients value.');process.exit(1);}
const stamp=new Date().toISOString().replace(/[:.]/g,'-');
const read=(p,d={})=>fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')):d;
const save=(p,d)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n');};
const sha=(p)=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const codex=path.join(home,'.codex/config.toml'), claude=path.join(home,'.claude.json'), oc=path.join(home,'.config/opencode/opencode.json');
const manifest=read(path.join(pkg,'manifest.json'));
const skillPath=(name)=>name==='opencode'?path.join(home,'.config/opencode/skills/mars-computer-use'):path.join(home,'.'+name,'skills/mars-computer-use');
function verify(){for(const [name,hash] of Object.entries(manifest.files)){const f=path.resolve(pkg,name);if(!f.startsWith(pkg+path.sep)||sha(f)!==hash)throw Error('Package integrity check failed: '+name);}}
function backup(p){if(!fs.existsSync(p))return;const out=path.join(home,'.computer-use-backups',stamp,path.relative(home,p));fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(p,out);}
function tomlRemove(s){return s.replace(/^\[mcp_servers\.mars\][\s\S]*?(?=^\[|(?![\s\S]))/gm,'').trimEnd()+'\n';}
function unregister(){
 const expected=path.join(dest,'launch.cjs');
 for(const f of [claude,oc]){if(!fs.existsSync(f))continue;const d=read(f);const s=f===claude?d.mcpServers?.mars:(d.mcp?.servers?.mars??d.mcp?.mars);const values=s?[...(Array.isArray(s.command)?s.command:[s.command]),...(s.args??[])]:[];if(s&&!values.some(v=>String(v).replaceAll('\\','/')===expected.replaceAll('\\','/')))throw Error('Refusing to unregister an unrelated mars server.');}
 if(clients.includes('codex')&&fs.existsSync(codex)){backup(codex);fs.writeFileSync(codex,tomlRemove(fs.readFileSync(codex,'utf8')));}
 for(const [client,f,key] of [['claude',claude,'mcpServers'],['opencode',oc,'mcp']]){
  if(!clients.includes(client)||!fs.existsSync(f))continue;const d=read(f);backup(f);const m=client==='opencode'&&d.mcp?.servers?d.mcp.servers:d[key];if(m)delete m.mars;save(f,d);
 }
 for(const name of ['codex','claude','opencode']){
  if(!clients.includes(name))continue;const f=skillPath(name);
  if(fs.existsSync(f)){const b=path.join(home,'.computer-use-backups',stamp,'.'+name,'mars-computer-use');fs.mkdirSync(path.dirname(b),{recursive:true});fs.renameSync(f,b);}
 }
}
function install(){
 verify();if(!['win32','darwin'].includes(process.platform))throw Error('Native desktop executor supports Windows/macOS only. Linux is not validated.');
 if(Number(process.versions.node.split('.')[0])<20)throw Error('Node.js 20 or newer is required.');
 if(process.platform==='darwin'){
  const arm=spawnSync('/usr/sbin/sysctl',['-n','hw.optional.arm64'],{encoding:'utf8'});
  const version=spawnSync('/usr/bin/sw_vers',['-productVersion'],{encoding:'utf8'});
  if(arm.stdout?.trim()!=='1'||Number(version.stdout?.split('.')[0])<14)throw Error('The packaged Mac helper requires Apple Silicon and macOS 14+. Intel is not supported.');
 }
 if(dest===pkg||pkg.startsWith(dest+path.sep))throw Error('Installation destination overlaps package');
 if(fs.existsSync(dest)&&fs.readdirSync(dest).length)throw Error('Destination not empty; uninstall/move the previous version first.');
 if(clients.includes('codex')&&fs.existsSync(codex)&&/^\[mcp_servers\.mars\]/m.test(fs.readFileSync(codex,'utf8')))throw Error('Codex mars already exists; remove it first.');
 if(clients.includes('claude')&&read(claude).mcpServers?.mars)throw Error('Claude mars already exists; remove it first.');
 const od=read(oc);if(clients.includes('opencode')&&(od.mcp?.mars||od.mcp?.servers?.mars))throw Error('OpenCode mars already exists; remove it first.');
 for(const name of ['codex','claude','opencode'])if(clients.includes(name)&&fs.existsSync(skillPath(name)))throw Error('Existing skill must be removed first: '+name);
 fs.mkdirSync(dest,{recursive:true});fs.cpSync(path.join(pkg,'payload'),dest,{recursive:true});
 const config={model:value('vision-model','unconfigured'),baseUrl:value('vision-base-url','http://127.0.0.1:1/v1'),keyFile:value('vision-key-file',null)};
 if(process.platform==='darwin'){
  const b=spawnSync('/usr/bin/ditto',['-x','-k',path.join(pkg,'assets/OpenSkydiveNative-0.1.56-arm64.zip'),path.join(dest,'runtime/mac')],{stdio:'inherit'});
  if(b.status!==0)throw Error('Mac helper extraction failed. Client configuration was not changed.');
  const check=spawnSync('/usr/bin/codesign',['--verify','--strict',path.join(dest,'runtime/mac/OpenSkydiveNative.app')],{stdio:'inherit'});
  if(check.status!==0)throw Error('Mac helper signature verification failed. Client configuration was not changed.');
 }
 save(path.join(dest,'machine.json'),config);
 const command=process.execPath;
 const launcher=path.join(dest,'launch.cjs');
 const server={type:'stdio',command,args:[launcher]};
 if(clients.includes('codex')){
  backup(codex);fs.mkdirSync(path.dirname(codex),{recursive:true});const old=fs.existsSync(codex)?fs.readFileSync(codex,'utf8'):'';
  fs.writeFileSync(codex,old.trimEnd()+'\n\n[mcp_servers.mars]\ncommand = '+JSON.stringify(command)+'\nargs = ['+JSON.stringify(launcher)+']\nstartup_timeout_sec = 30\ntool_timeout_sec = 60\n');
 }
 if(clients.includes('claude')){const d=read(claude);backup(claude);(d.mcpServers??={}).mars=server;save(claude,d);}
 if(clients.includes('opencode')){const d=read(oc);backup(oc);const v2=!!d.mcp?.servers;const m=d.mcp?.servers??(d.mcp??={});m.mars={type:'local',command:[command,launcher],...(v2?{disabled:false}:{enabled:true,timeout:60000})};save(oc,d);}
 for(const name of ['codex','claude','opencode'])if(clients.includes(name)){
  const f=skillPath(name);if(fs.existsSync(f))throw Error('Skill destination already exists: '+f);
  fs.mkdirSync(path.dirname(f),{recursive:true});fs.cpSync(path.join(dest,'service/skills/mars-computer-use'),f,{recursive:true});
 }
 save(path.join(dest,'installation.json'),{version:manifest.version,commit:manifest.commit,branch:'cexer',home,dest,clients,installedAt:new Date().toISOString(),platform:process.platform});
 console.log(JSON.stringify({success:true,version:manifest.version,installDir:dest,profileRoot:home,clients}));
}
try{if(args.includes('--uninstall')){unregister();console.log(JSON.stringify({success:true,unregistered:true,profileRoot:home,payloadRetained:true}));}else install();}catch(e){console.error(e.message);process.exitCode=1;}
