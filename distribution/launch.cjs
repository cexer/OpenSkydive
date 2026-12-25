const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=__dirname, cfg=JSON.parse(fs.readFileSync(path.join(root,'machine.json'),'utf8'));
const env={...process.env,OPENSKYDIVE_PORT:'18794',OPENSKYDIVE_EXECUTOR:'native',OPENSKYDIVE_BASE_URL:cfg.baseUrl,OPENSKYDIVE_MODEL:cfg.model};
if(process.platform==='win32')env.OPENSKYDIVE_NATIVE_SOCKET='\\\\.\\pipe\\openskydive-native-cexer-package';
if(cfg.keyFile){env.LOCAL_CU_KEY=fs.readFileSync(cfg.keyFile,'utf8').trim();env.OPENSKYDIVE_API_KEY_ENV='LOCAL_CU_KEY';}
env.OPENSKYDIVE_NATIVE_APP=process.platform==='win32'?path.join(root,'runtime/native/openskydive-native.exe'):path.join(root,'service/native/build/OpenSkydiveNative.app');
const args=process.argv.slice(2);const child=spawn(process.platform==='win32'?path.join(root,'runtime/node/node.exe'):process.execPath,[path.join(root,'service/bin/openskydive.js'),...(args.length?args:['mcp'])],{env,stdio:'inherit',windowsHide:true});
child.on('error',()=>{process.stderr.write('Computer Use packaged runtime failed to start.\n');process.exitCode=1;});child.on('exit',c=>process.exitCode=c??1);
for(const s of ['SIGTERM','SIGINT'])process.on(s,()=>child.kill(s));
