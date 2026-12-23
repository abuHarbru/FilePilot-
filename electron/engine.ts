import {promises as fs, createReadStream} from 'node:fs';
import path from 'node:path';
import {createHash, randomUUID} from 'node:crypto';

export const CATEGORIES=['Finance','School','Work','Images','Videos','Music','Documents','Archives','Duplicates','Needs Review'];
export type Item={id:string;name:string;source:string;size:number;mtime:number;category:string;reason:string;confidence:number};
export type Move={from:string;to:string;status:'pending'|'done'|'failed'|'undone';error?:string};
export type Op={id:string;date:number;folder:string;moves:Move[]};

const BLOCKED=/(^|[\\/])(windows|program files( \(x86\))?|programdata|appdata|\$recycle\.bin|system volume information|node_modules|\.git)([\\/]|$)/i;
const SKIP=/^\.|^desktop\.ini$|\.(exe|dll|sys|msi|bat|cmd|ps1|vbs|lnk|url|scr|com|js|jse|jar|reg|hta|msc|wsf|wsh|pif|cpl|tmp|crdownload|part)$/i;
export const isBlocked=(p:string)=>BLOCKED.test(p)||path.parse(path.resolve(p)).root===path.resolve(p);

const KEYWORDS:[RegExp,string][]=[[/invoice|receipt|bank|فاتورة|إيصال/i,'Finance'],[/homework|lecture|exam|واجب|محاضرة/i,'School'],[/meeting|contract|report|عقد|تقرير/i,'Work']];
const TYPES:Record<string,string>={jpg:'Images',jpeg:'Images',png:'Images',gif:'Images',webp:'Images',mp4:'Videos',mkv:'Videos',mov:'Videos',mp3:'Music',wav:'Music',pdf:'Documents',docx:'Documents',xlsx:'Documents',pptx:'Documents',txt:'Documents',zip:'Archives',rar:'Archives','7z':'Archives'};
export function classify(name:string){
  const hit=KEYWORDS.find(([r])=>r.test(name));
  if(hit) return {category:hit[1],confidence:90,reason:'كلمة مفتاحية في الاسم'};
  const ext=path.extname(name).slice(1).toLowerCase();
  if(TYPES[ext]) return {category:TYPES[ext],confidence:75,reason:`امتداد الملف .${ext}`};
  return {category:'Needs Review',confidence:20,reason:'نوع غير معروف'};
}
const hash=(p:string)=>new Promise<string>((ok,no)=>{const h=createHash('sha256');createReadStream(p).on('data',d=>h.update(d)).on('error',no).on('end',()=>ok(h.digest('hex')));});

export async function scan(folder:string,content:boolean,onProgress:(done:number,total:number,name:string)=>void,cancelled=()=>false){
  if(isBlocked(folder)||isBlocked(await fs.realpath(folder))) throw new Error('هذا مجلد محمي. اختر مجلدًا شخصيًا.');
  const files=(await fs.readdir(folder,{withFileTypes:true})).filter(e=>e.isFile()&&!SKIP.test(e.name));
  const items:Item[]=[], seen=new Map<number,Item[]>(); let skipped=0;
  for(const [i,f] of files.entries()){
    if(cancelled()) throw new Error('أُلغي الفحص');
    onProgress(i+1,files.length,f.name);
    try{
      const source=path.join(folder,f.name), s=await fs.stat(source);
      const item:Item={id:randomUUID(),name:f.name,source,size:s.size,mtime:s.mtimeMs,...classify(f.name)};
      const same=seen.get(s.size)??[];
      if(content&&s.size>0&&same.length){
        const h=await hash(source);
        for(const o of same) if(await hash(o.source)===h){Object.assign(item,{category:'Duplicates',confidence:95,reason:`نسخة مطابقة من ${o.name}`});break;}
      }
      seen.set(s.size,[...same,item]); items.push(item);
    }catch{skipped++;}
  }
  return {folder,items,skipped};
}

const explain=(e:any)=>({EEXIST:'يوجد ملف بالاسم نفسه في الوجهة',EBUSY:'الملف قيد الاستخدام',EPERM:'الملف محمي أو قيد الاستخدام',EACCES:'لا توجد صلاحيات كافية',ENOENT:'المسار غير متاح'} as Record<string,string>)[e.code]??e.message;

/** A journal entry may only describe moves this app could have made. */
export const validOp=(op:Op)=>typeof op?.folder==='string'&&path.isAbsolute(op.folder)&&!isBlocked(op.folder)&&Array.isArray(op.moves)&&op.moves.every(m=>{
  const name=path.basename(m.from),cat=path.basename(path.dirname(m.to));
  return !SKIP.test(name)&&CATEGORIES.includes(cat)&&m.from===path.join(op.folder,name)&&m.to===path.join(op.folder,'FilePilot',cat,name);
});
/** Refuses symlinks and junctions that would redirect a move elsewhere. */
async function noLinks(folder:string,to:string){
  for(const p of [path.join(folder,'FilePilot'),path.dirname(to),to]){
    const s=await fs.lstat(p).catch((e:any)=>{if(e.code==='ENOENT')return null;throw e;});
    if(s?.isSymbolicLink())throw new Error('الوجهة رابط رمزي، رُفضت العملية');
  }
}
/** Moves without ever overwriting an existing file. */
export async function safeMove(from:string,to:string){
  await fs.mkdir(path.dirname(to),{recursive:true});
  try{await fs.link(from,to);}
  catch(e:any){if(e.code==='EEXIST'||e.code==='ENOENT')throw e; await fs.copyFile(from,to,fs.constants.COPYFILE_EXCL);}
  try{await fs.unlink(from);}catch(e){await fs.unlink(to);throw e;}
}
export async function execute(folder:string,items:Item[],save:(op:Op)=>Promise<void>){
  const op:Op={id:randomUUID(),date:Date.now(),folder,moves:items.map(i=>({from:i.source,to:path.join(folder,'FilePilot',i.category,i.name),status:'pending'}))};
  await save(op); // journal first
  for(const m of op.moves){
    try{await noLinks(folder,m.to);await safeMove(m.from,m.to);m.status='done';}catch(e){m.status='failed';m.error=explain(e);}
    await save(op);
  }
  return op;
}
export async function undo(op:Op,save:(op:Op)=>Promise<void>){
  if(!validOp(op))throw new Error('سجل العملية غير صالح');
  for(const m of op.moves){
    if(m.status!=='done'&&m.status!=='pending')continue;
    try{await noLinks(op.folder,m.to);await safeMove(m.to,m.from);m.status='undone';delete m.error;}catch(e){m.error='تعذر التراجع: '+explain(e);}
    await save(op);
  }
  return op;
}
