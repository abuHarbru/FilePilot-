import {t,lang} from '../i18n';
import type {Op} from '../../electron/engine';
const LABEL={pending:'غير مكتمل',done:'نُقل',failed:'فشل',undone:'تم التراجع'};
export default function History({ops,busy,onUndo}:{ops:Op[];busy:boolean;onUndo:(id:string)=>void}){
  if(!ops.length)return <div className="card text-center text-mute">{t('لا توجد عمليات بعد')}</div>;
  return <div className="space-y-4"><h2 className="text-2xl font-bold">{t('سجل العمليات')}</h2>{ops.map(o=><article key={o.id} className="card">
    <p><bdi>{o.folder}</bdi></p>
    <p className="text-mute">{new Date(o.date).toLocaleString(lang)}، {o.moves.filter(m=>m.status==='done').length} {t('نُقل')} | {o.moves.filter(m=>m.error).length} {t('فشل')}</p>
    <details className="my-2"><summary>{t('التفاصيل')}</summary>{o.moves.map(m=><div key={m.from} className="border-t border-line py-2 text-sm">
      <p dir="ltr">{m.from}</p><p dir="ltr" className="text-sky">{m.to}</p><p>{t(LABEL[m.status])} {m.error&&<span className="text-red-500">{t(m.error)}</span>}</p></div>)}</details>
    <div className="flex gap-2"><button className="btn" disabled={busy||!o.moves.some(m=>m.status==='done'||m.status==='pending')} onClick={()=>onUndo(o.id)}>{t('تراجع')}</button><button className="btn" onClick={()=>window.api.open(o.id)}>{t('فتح المجلد')}</button></div>
  </article>)}</div>;
}
