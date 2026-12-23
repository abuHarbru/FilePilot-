import {test,expect} from 'vitest';
import {promises as fs} from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import {scan,execute,undo,safeMove,isBlocked} from '../electron/engine';
test('scan, execute, undo, no overwrite',async()=>{
  const d=await fs.mkdtemp(path.join(os.tmpdir(),'fp-')); // Windows temp is under AppData, which scan blocks
  const dir=isBlocked(d)?await fs.mkdtemp(path.join(os.homedir(),'fp-test-')):d;
  const a=path.join(dir,'invoice.pdf'),b=path.join(dir,'b.txt');
  await fs.writeFile(a,'A');await fs.writeFile(b,'B');
  await expect(safeMove(a,b)).rejects.toThrow();
  const r=await scan(dir,true,()=>{});
  const op=await execute(dir,r.items,async()=>{});
  expect(op.moves.every(m=>m.status==='done')).toBe(true);
  await undo(op,async()=>{});
  expect(await fs.readFile(a,'utf8')).toBe('A');
  await fs.rm(dir,{recursive:true});
});
test('tampered journal entry is rejected',async()=>{
  const folder=path.join(os.homedir(),'x');
  const op={id:'1',date:0,folder,moves:[{from:path.join(folder,'a.txt'),to:path.join(os.homedir(),'evil.txt'),status:'done' as const}]};
  await expect(undo(op,async()=>{})).rejects.toThrow();
});
