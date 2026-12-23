import {t,why,lang} from '../i18n';
import {useEffect,useRef,useState} from 'react';
import type {Item} from '../../electron/engine';
export type Plan={folder:string;items:Item[];skipped:number};
const CATS=['Finance','School','Work','Images','Videos','Music','Documents','Archives','Duplicates','Needs Review'];

export default function Review({plan,busy,onRun}:{plan:Plan|null;busy:boolean;onRun:(p:{id:string;category:string}[])=>void}){
  const [sel,setSel]=useState<Record<string,boolean>>({}),[cat,setCat]=useState<Record<string,string>>({});
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{setCat({});setSel(Object.fromEntries(plan?.items.map(i=>[i.id,i.confidence>=70])??[]));},[plan]);
  if(!plan?.items.length)return <div className="card text-center text-mute">{t('لا توجد اقتراحات. اختر مجلدًا فيه ملفات.')}</div>;
  const picks=plan.items.filter(i=>sel[i.id]).map(i=>({id:i.id,category:cat[i.id]??i.category}));
  const all=(v:boolean)=>setSel(Object.fromEntries(plan.items.map(i=>[i.id,v])));
  return <div>
    <h2 className="text-2xl font-bold">{t('مراجعة الاقتراحات')}</h2>
    <p className="text-mute"><bdi>{plan.folder}</bdi>: {plan.items.length} | {t('فشل')}: {plan.skipped}</p>
    <div className="my-4 flex gap-2"><button className="btn" onClick={()=>all(true)}>{t('قبول الكل')}</button><button className="btn" onClick={()=>all(false)}>{t('رفض الكل')}</button>
      <button className="btn primary ms-auto" disabled={!picks.length||busy} onClick={()=>dialog.current?.showModal()}>{t('مراجعة التنفيذ')} ({picks.length})</button></div>
    <div className="card overflow-x-auto !p-0"><table className="w-full text-start">
      <thead className="text-mute"><tr>{['','الملف','المجلد المقترح','السبب','الثقة','الحجم','آخر تعديل'].map(h=><th key={h} className="p-3 text-start">{h&&t(h)}</th>)}</tr></thead>
      <tbody>{plan.items.map(i=><tr key={i.id} className={`border-t border-line ${sel[i.id]?'bg-accent/10':''}`}>
        <td className="p-3"><input type="checkbox" aria-label={`قبول ${i.name}`} checked={!!sel[i.id]} onChange={e=>setSel({...sel,[i.id]:e.target.checked})}/></td>
        <td><bdi>{i.name}</bdi></td>
        <td><select className="rounded bg-raise p-1" value={cat[i.id]??i.category} onChange={e=>setCat({...cat,[i.id]:e.target.value})}>{CATS.map(c=><option key={c}>{c}</option>)}</select></td>
        <td className="text-mute">{why(i.reason)}</td>
        <td className={i.confidence>=85?'text-green-500':i.confidence>=70?'text-amber-500':'text-red-500'}>{i.confidence}%</td>
        <td>{Math.ceil(i.size/1024)} KB</td><td>{new Date(i.mtime).toLocaleDateString(lang)}</td>
      </tr>)}</tbody></table></div>
    <dialog ref={dialog} className="card m-auto max-w-md text-ink backdrop:bg-black/60">
      <h3 className="text-xl font-bold">{t('تأكيد التنظيم')}</h3>
      <p className="my-2">{t('ستُنقل')}: {picks.length} | {t('تبقى في مكانها')}: {plan.items.length-picks.length}</p>
      <p>{t('المجلدات داخل FilePilot')}: {[...new Set(picks.map(p=>p.category))].join('، ')}</p>
      <p className="my-3 text-amber-500">{t('ستتغير مسارات الملفات. يمكنك التراجع من السجل.')}</p>
      <div className="flex gap-2"><button className="btn primary" onClick={()=>{dialog.current?.close();onRun(picks);}}>{t('تنفيذ التنظيم')}</button><button className="btn" autoFocus onClick={()=>dialog.current?.close()}>{t('العودة للمراجعة')}</button></div>
    </dialog>
  </div>;
}
