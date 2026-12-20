import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const path = p => new URL('../docs/'+p,import.meta.url);
const read = p=>readFileSync(path(p),'utf8');
const html=read('index.html'), css=read('folio.css'), js=read('folio.js');
const model=js.slice(js.indexOf('const cases='),js.indexOf('function frameExercise'));
const icon = id=>'<svg><use href="#'+id+'"></use></svg>';
const [files,cases]=runInNewContext(model+';[files,cases]',{icon,email:'test@example.com',resume:'assets/Priyam-Kumar-Resume.pdf'});
const pages=Object.values(files).map(f=>f[2]());
const text=html+pages.join('');
const uniqueIds=new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]));
assert.equal(uniqueIds.size,[...html.matchAll(/\bid="/g)].length);
const destinations=new Set([...Object.keys(files),'cover',...uniqueIds]);
for(const [,href] of text.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(href.startsWith('#'))assert(destinations.has(href.slice(1)),href);
  else if(!href.includes(':'))assert(existsSync(path(href)),href);
}
for(const [,asset] of css.matchAll(/url\(([^)]+)\)/g))assert(existsSync(path(asset)),asset);
for(const file of ['assets/cover.jpg','assets/Priyam-Kumar-Resume.pdf'])assert(readFileSync(path(file)).length>10000);
assert.equal(cases.length,6);
assert.equal(new Set(cases.map(c=>c.id)).size,6);
assert(cases.slice(0,3).some(c=>c.id==='automation'));
for(const c of cases)assert(files.work[2]().includes('#'+c.id));
for(const s of ['WinDbg','PostgreSQL','AutoIt','PowerShell','ANTS Memory Profiler','ProcDump','GFlags','UMDH','FFmpeg'])assert(text.includes(s),s);
assert(!/tel:|[0-9]{10}/.test(pages.join('')));
console.log('PASS: 6 case studies, '+pages.length+' inner pages, icons, asset references, portfolio tools and contact formatting.');
