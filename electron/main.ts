import {app,BrowserWindow,dialog,ipcMain,shell,safeStorage,Menu,session} from 'electron';
import {promises as fs} from 'node:fs';
import path from 'node:path';
import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {scan,execute,undo,CATEGORIES,validOp,Item,Op} from './engine';

let plan:{folder:string;items:Item[]}|null=null, cancel=false, busy=false;
const data=(n:string)=>path.join(app.getPath('userData'),n);
const missing=(e:any)=>{if(e.code==='ENOENT')return null;throw e;};
// HMAC key is sealed with Windows DPAPI, so an edited journal is rejected
async function key(){
  if(!safeStorage.isEncryptionAvailable())throw new Error('التشفير غير متاح على هذا الجهاز');
  const saved=await fs.readFile(data('journal.key')).catch(missing);
  if(saved)return Buffer.from(safeStorage.decryptString(saved),'hex');
  const k=randomBytes(32);await fs.writeFile(data('journal.key'),safeStorage.encryptString(k.toString('hex')),{flag:'wx'});return k;
}
const sign=async(body:string)=>createHmac('sha256',await key()).update(body).digest();
async function history():Promise<Op[]>{
  const raw=await fs.readFile(data('journal.json'),'utf8').catch(missing);
  if(!raw)return [];
  const {body,mac}=JSON.parse(raw),want=await sign(body),got=Buffer.from(mac,'hex');
  if(got.length!==want.length||!timingSafeEqual(got,want))throw new Error('تم العبث بسجل العمليات، فرُفض');
  return (JSON.parse(body) as Op[]).filter(validOp);
}
async function save(op:Op){
  const body=JSON.stringify([op,...(await history()).filter(o=>o.id!==op.id)]);
  await fs.writeFile(data('journal.tmp'),JSON.stringify({body,mac:(await sign(body)).toString('hex')}));
  await fs.rename(data('journal.tmp'),data('journal.json'));
}
async function exclusive<T>(fn:()=>Promise<T>){
  if(busy)throw new Error('توجد عملية جارية');
  busy=true;try{return await fn();}finally{busy=false;}
}
const page=()=>pathToFileURL(path.join(__dirname,'../dist/index.html')).href;
function handle(name:string,fn:(e:Electron.IpcMainInvokeEvent,arg:any)=>unknown){
  ipcMain.handle(name,(e,arg)=>{if(e.senderFrame?.url.split('#')[0]!==page())throw new Error('مصدر مرفوض');return fn(e,arg);});
}
const run=async(e:Electron.IpcMainInvokeEvent,folder:string,content:boolean)=>exclusive(async()=>{
  cancel=false;plan=null;
  const r=await scan(folder,content,(d,t,n)=>e.sender.send('progress',{done:d,total:t,name:n}),()=>cancel);
  plan=r;return r;
});
handle('choose',async(e,content:boolean)=>{
  const r=await dialog.showOpenDialog({properties:['openDirectory']});
  return r.canceled?null:run(e,r.filePaths[0],content===true);
});
handle('demo',async e=>{
  const dir=await fs.mkdtemp(path.join(app.getPath('documents'),'FilePilot-Demo-'));
  const samples:Record<string,string>={'Invoice_2026_March.pdf':'فاتورة','Lecture_Physics_05.pptx':'physics','Project_Meeting_Notes.docx':'notes','IMG_4821.jpg':'photo','IMG_4821 - Copy.jpg':'photo','backup_site.zip':'zip','data.xyz':'?'};
  for(const [n,c] of Object.entries(samples))await fs.writeFile(path.join(dir,n),c);
  return run(e,dir,true);
});
handle('cancel',()=>{cancel=true;});
handle('execute',(_e,picks:{id:string;category:string}[])=>exclusive(async()=>{
  if(!plan)throw new Error('أعد الفحص أولًا');
  const chosen=new Map(picks.map(p=>[p.id,p.category]));
  const items=plan.items.filter(i=>CATEGORIES.includes(chosen.get(i.id)??'')).map(i=>({...i,category:chosen.get(i.id)!}));
  const folder=plan.folder;plan=null;
  return execute(folder,items,save);
}));
handle('history',()=>history());
handle('undo',(_e,id:string)=>exclusive(async()=>{
  const op=(await history()).find(o=>o.id===id);
  if(!op)throw new Error('العملية غير موجودة');
  return undo(op,save);
}));
handle('open',async(_e,id:string)=>{const op=(await history()).find(o=>o.id===id);if(op)await shell.openPath(op.folder);});

app.on('web-contents-created',(_e,c)=>{
  c.setWindowOpenHandler(()=>({action:'deny'}));
  c.on('will-navigate',e=>e.preventDefault());
  c.on('will-attach-webview',e=>e.preventDefault());
});
if(!app.requestSingleInstanceLock())app.quit();
else app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((_c,_p,done)=>done(false));
  const w=new BrowserWindow({width:1200,height:780,minWidth:900,minHeight:600,backgroundColor:'#0e0f11',icon:path.join(__dirname,'../build/icon.ico'),autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,devTools:!app.isPackaged}});
  w.loadFile(path.join(__dirname,'../dist/index.html'));
});
app.on('window-all-closed',()=>app.quit());
