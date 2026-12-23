import {contextBridge,ipcRenderer as r} from 'electron';
import type {Item,Op} from './engine';
type Plan={folder:string;items:Item[];skipped:number};
export type Api={choose(c:boolean):Promise<Plan|null>;demo():Promise<Plan>;cancel():Promise<void>;execute(p:{id:string;category:string}[]):Promise<Op>;history():Promise<Op[]>;undo(id:string):Promise<Op>;open(id:string):Promise<void>;onProgress(f:(p:{done:number;total:number;name:string})=>void):()=>void};
const call=(c:string)=>(...a:unknown[])=>r.invoke(c,...a);
contextBridge.exposeInMainWorld('api',{choose:call('choose'),demo:call('demo'),cancel:call('cancel'),execute:call('execute'),history:call('history'),undo:call('undo'),open:call('open'),
  onProgress:(f:(p:unknown)=>void)=>{const h=(_:unknown,p:unknown)=>f(p);r.on('progress',h);return()=>{r.off('progress',h);};}});
