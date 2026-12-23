import {t,lang,setLang,LANGS} from './i18n';
import {createRoot} from 'react-dom/client';
import {HashRouter,NavLink,Routes,Route,useNavigate} from 'react-router-dom';
import {useEffect,useState} from 'react';
import type {Api} from '../electron/preload';
import type {Op} from '../electron/engine';
import Review,{Plan} from './pages/Review';
import History from './pages/History';
import './style.css';
import logo from './logo.png';
declare global{interface Window{api:Api}}

function App(){
  const go=useNavigate();
  const [plan,setPlan]=useState<Plan|null>(null),[ops,setOps]=useState<Op[]|null>(null),[progress,setProgress]=useState<{done:number;total:number;name:string}|null>(null);
  const [busy,setBusy]=useState(false),[,setL]=useState(lang),[content,setContent]=useState(false),[toast,setToast]=useState('');
  const task=async(f:()=>Promise<void>)=>{setBusy(true);setToast('');try{await f();}catch(e:any){setToast(t(e.message.replace(/^.*Error: /,'')));}finally{setBusy(false);setProgress(null);}};
  const refresh=async()=>setOps(await window.api.history());
  useEffect(()=>{task(refresh);return window.api.onProgress(setProgress);},[]);
  const start=(demo:boolean)=>task(async()=>{setPlan(null);const p=demo?await window.api.demo():await window.api.choose(content);if(p){setPlan(p);go('/review');}});
  const moved=ops?.flatMap(o=>o.moves).filter(m=>m.status==='done').length??0;
  return <div className="flex h-screen">
    <nav className="w-52 shrink-0 border-e border-line bg-card p-3 space-y-1">
      <h1 className="p-3 text-xl font-bold"><img src={logo} alt="" className="mb-2 w-20 rounded-2xl"/>FilePilot</h1>
      {[['/',t('الرئيسية')],['/review',t('مراجعة الاقتراحات')],['/history',t('سجل العمليات')]].map(([to,t])=>
        <NavLink key={to} to={to} className={({isActive})=>`block rounded-lg border-s-4 p-3 ${isActive?'border-accent bg-raise':'border-transparent text-mute hover:bg-raise'}`}>{t}</NavLink>)}
      <div className="flex flex-wrap gap-2 pt-6">
        {LANGS.slice(0,2).map(([c,n])=><button key={c} className={`btn !px-2 text-sm ${lang===c?'primary':''}`} onClick={()=>{setLang(c);setL(c);}}>{n}</button>)}
        <select aria-label="Language" className="w-full rounded-lg bg-raise p-2" value={lang} onChange={e=>{setLang(e.target.value);setL(e.target.value);}}>{LANGS.map(([c,n])=><option key={c} value={c}>{n}</option>)}</select>
      </div>
    </nav>
    <main className="flex-1 overflow-auto p-8">
      {toast&&<div role="alert" className="card mb-4 !border-red-500">{toast}</div>}
      {busy&&<div className="card mb-4" aria-live="polite">
        <progress className="w-full accent-neutral-100" value={progress?.done} max={progress?.total}/>
        <p className="text-mute">{progress?`${t('جارٍ التحليل')} ${progress.name} (${progress.done}/${progress.total})`:t('جارٍ العمل…')}</p>
        {progress&&<button className="btn" onClick={()=>window.api.cancel()}>{t('إلغاء الفحص')}</button>}
      </div>}
      <Routes>
        <Route path="/" element={<div className="space-y-6">
          <header><h2 className="text-3xl font-bold">{t('مرحبًا بك في FilePilot')}</h2><p className="text-mute">{t('اجعل ملفاتك أكثر ترتيبًا اليوم')}</p></header>
          <section className="card !p-8 bg-gradient-to-l from-accent/20">
            <h3 className="text-2xl font-semibold">{t('تنظيم مجلد محدد')}</h3>
            <p className="my-2 text-mute">{t('لن يتحرك أي ملف قبل موافقتك')}</p>
            <label className="my-4 flex gap-2"><input type="checkbox" checked={content} onChange={e=>setContent(e.target.checked)}/>{t('قراءة المحتوى محليًا لاكتشاف المكررات')}</label>
            <div className="flex gap-3"><button className="btn primary" disabled={busy} onClick={()=>start(false)}>{t('اختيار مجلد')}</button><button className="btn" disabled={busy} onClick={()=>start(true)}>{t('تجربة بملفات تجريبية')}</button></div>
          </section>
          <div className="grid grid-cols-3 gap-4">{[[t('العمليات'),ops?.length],[t('ملفات منظمة'),ops?moved:undefined],[t('آخر عملية'),ops?.[0]?new Date(ops[0].date).toLocaleDateString(lang):t('لا يوجد')]].map(([k,v])=>
            <div key={k as string} className="card"><p className="text-mute">{k}</p>{ops?<b className="text-2xl">{v}</b>:<div className="h-8 animate-pulse rounded bg-raise"/>}</div>)}</div>
        </div>}/>
        <Route path="/review" element={<Review plan={plan} busy={busy} onRun={picks=>task(async()=>{
          setPlan(null);const op=await window.api.execute(picks);await refresh();go('/history');
          const fail=op.moves.filter(m=>m.status==='failed').length;setToast(`${t('نُقل')}: ${op.moves.length-fail} | ${t('فشل')}: ${fail}`);})}/>}/>
        <Route path="/history" element={<History ops={ops??[]} busy={busy} onUndo={id=>task(async()=>{await window.api.undo(id);await refresh();})}/>}/>
      </Routes>
    </main>
  </div>;
}
createRoot(document.getElementById('root')!).render(<HashRouter><App/></HashRouter>);
