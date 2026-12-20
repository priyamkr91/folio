import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const path = p => new URL('../docs/'+p,import.meta.url);
const read = p=>readFileSync(path(p),'utf8');
const html=read('index.html'), css=read('folio.css'), js=read('folio.js');
const model=js.slice(js.indexOf('const cases='),js.indexOf('function filterStudies'));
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
assert.equal(cases.length,11);
assert.equal(new Set(cases.map(c=>c.id)).size,11);
assert(cases.slice(0,3).some(c=>c.id==='automation'));
for(const c of cases)assert(files.work[2]().includes('#'+c.id));
for(const s of ['WinDbg','PostgreSQL','AutoIt','PowerShell','Drone Designer','Chroma Keyer','MongoDB','VS Code','LiveKit','UDP','SDP','ProcDump','GFlags','UMDH','FFmpeg'])assert(text.includes(s),s);
assert(!/tel:|[0-9]{10}/.test(pages.join('')));
console.log('PASS: 11 case studies, '+pages.length+' inner pages, icons, asset references, portfolio tools and contact formatting.');

assert(!/github\.com\/|priyam-kr\.github\.io|Windows XP|quick checks|Spot the dropped frame|Desktop portfolio/i.test(text));
assert.equal((files.contact[2]().match(/linkedin\.com/g)||[]).length,1);
const [labs,assessment,reportText,checkSchedule,traceFor,newLabState,meetingRun,guideContent,guides,toolkit] = runInNewContext(
  model+';[labs,assessment,reportText,checkSchedule,traceFor,newLabState,meetingRun,guideContent,guides,toolkit]',
  {icon,email:'test@example.com',resume:'assets/Priyam-Kumar-Resume.pdf'});
const expected={
  memory:['+40 MB','+6 MB','+39 MB','+41 MB'],
  meeting:['3 / 4','4 / 4','3 / 4','3 / 4'],
  copy:['Fail','Pass']
};
assert.equal(labs.length,3);
for(const lab of labs){
  const {id}=lab;
  if(id!=='copy')assert.equal(lab.options.length,3);
  const state=newLabState(id);
  assert.equal(state.active,0);
  assert.equal(state.runs.length,0);
  assert(reportText(lab,state).includes('SIMULATED DATA'));
  assert(!reportText(lab,state).includes('Retest — '));
  for (const [run,score] of expected[id].entries()){
    const result=assessment(id,run);
    assert.equal(result.score,score);
    if(run)state.runs.push(run);
    state.active=run;
    state.notes='Check isolation again';
    const report=reportText(lab,state);
    const guide=guideContent(lab,state);
    assert(guide.includes(run?guides[id].results[run-1][0]:guides[id].action));
    if(run&&id!=="copy")assert(report.includes(guides[id].results[run-1][1]));
    assert(!guide.includes('undefined'));
    if(id==='copy'){
      const check=checkSchedule(run);
      assert.equal(check.correct,Boolean(run));
      assert(check.othersUnchanged);
      assert.equal(check.news.copy,run?'9:30 AM':'9:00 AM');
      assert(guide.includes(run?'news-times correct':'news-times early'));
      assert(guide.includes('9:30 AM'));
      assert.equal(guide.includes('9:00 AM'),!run);
      assert(report.includes(run?'Pass':'Fail') && report.includes(state.notes));
      assert(!/CueTags|primary key|frequency|baseline|fixture|Retest —/i.test(report));
      assert(!files['lab-copy'][2]().includes('id="variant"'));
      assert(files['lab-copy'][2]().includes('How the test works'));
      continue;
    }
    for(const fragment of [lab.ref,lab.procedure,result.finding,result.next,state.notes,lab.baseline,"Selected evidence"])assert(report.includes(fragment));
    assert.equal((report.match(/Evidence · /g)||[]).length,run+1);
    if(id==='meeting'){
      const session=meetingRun(run);
      assert.deepEqual([...session.channels],['00',run===1?'01':null,'02','03']);
      assert.equal(new Set(session.channels.filter(Boolean)).size,session.count);
      assert(report.includes('Web 2 | '+(run===1?'Channel 01':'Not assigned')));
    }else{
      const t=traceFor(id,run);
      assert.equal(t.x[state.pin],60);
      assert(t.rows.every((row,i)=>row.length===t.headers.length && row[0]===t.x[i] && row[1]===t.main[i] && row[2]===t.secondary[i]));
      assert(t.rows.every(r=>r[2]<=r[1]&&r[3]>=0&&r[3]<=100));
    }
  }
}
console.log('PASS: one-step schedule check, six memory and guest comparisons, reports and notes.');

const matched=new Set(toolkit.flatMap(group=>group[2]));
assert.equal(matched.size,63);
for(const c of cases) for (const skill of c.tools)assert(matched.has(skill),c.id+' '+skill);
assert(!/ANTS Memory Profiler|MediaMTX|MySQL Workbench|Windows SDK|Event Viewer|Application Verifier|Docker|skipped frames|skip frames|lab-frames|chroma preset passed|[0-9]{10}/i.test(text));
assert.equal(cases.filter(c=>c.category==='V-Set').length,3);
assert(files.toolkit[2]().includes('#augmented'));
console.log('PASS: 63 toolkit skills, case tags and V-Set links.');

const audioCode = js.slice(js.indexOf('const sound ='),js.indexOf('const menu ='));
assert.match(html, /id="sound"[^>]+aria-pressed="true"/);
function testSound(saved, supported=true, blocked=false){
  const settings=new Map([['folio-sound',saved]]);
  const hooks={}, button={setAttribute(k,v){this[k]=v},contains(){return false}};
  const window={};
  let tones=0,started=0,resumed=0;
  if(supported)window.AudioContext=class {
    constructor(){started++;this.state='suspended';this.currentTime=0}
    resume(){resumed++;this.state='running';return Promise.resolve()}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
    createOscillator(){return {frequency:{},connect:node=>node,start(){tones++},stop(){}}}
  };
  const localStorage={
    getItem(k){if(blocked)throw Error();return settings.get(k)},
    setItem(k,v){if(blocked)throw Error();settings.set(k,v)}
  };
  const context={window,localStorage,$:s=>s==='#sound'?button:{},
    document:{addEventListener(k,v){hooks[k]=v}}};
  const play=runInNewContext(audioCode+';chime',context);
  assert.equal(button.hidden,!supported);
  if(!supported)return;
  const initial=saved!=='off'||blocked;
  assert.equal(button['aria-pressed'],String(initial));
  assert.equal(started,0);
  const open={target:{closest:s=>s==='a,button,summary'?{}:null}};
  hooks.click(open);
  play([440,660,880]);
  assert.equal(tones,initial?3:0);
  if(!initial)button.onclick();
  assert.equal(started,1);
  assert.equal(resumed,1);
  const count=tones;
  button.onclick();
  assert.equal(button['aria-pressed'],'false');
  if(!blocked)assert.equal(settings.get('folio-sound'),'off');
  play([440]);
  assert.equal(tones,count);
  button.onclick();
  assert.equal(tones,count+2);
  assert.equal(button['aria-pressed'],'true');
  if(!blocked)assert.equal(settings.get('folio-sound'),'on');
}
testSound();
testSound('off');
testSound('on');
testSound('off',true,true);
testSound(undefined,false);
console.log('PASS: default-on sound, first gesture, mute and re-enable, stored preference, denied storage and unavailable audio.');

const meeting=files.meeting[1]+files.meeting[2]();
assert.equal(cases.find(c=>c.id==='meeting').checks.length,7);
for (const label of ['Fluid Talk Meeting add-in','What changed','Web 2','Green Room','External mix-minus','External isolated','Internal mix','Web 5','NDI 1','Revert','14','15','Try the guest audio test'])assert(meeting.includes(label),label);
assert(!/Meeting settings after a restart|Restart the updated app|Guest after restart|Guest view after restart/.test(js));
console.log('PASS: seven add-in topics, four guest channels, saved assignment, duplicate and revert cases.');

for(const section of ['header','footer']){
  const bar=html.slice(html.indexOf('<'+section),html.indexOf('</'+section+'>'));
  assert.match(bar,/class="[^"]*qa-shortcut" href="#lab">[^\n]*QA Lab<\/a>\s*<a [^>]*href="assets\/Priyam-Kumar-Resume.pdf"/);
}
const navigation=js.slice(js.indexOf('let view,revision='),js.indexOf('async function route()'));
function checkReturn(start,target){
  let click,backCount=0;
  const history={length:2,state:null,replaceState(next){this.state=next},back(){backCount++}};
  const document={addEventListener(kind,callback){if(kind==='click')click=callback}};
  const page={scrollTop:63,querySelectorAll:s=>s==='details'?[{open:true}]:[]};
  const [open,origin]=runInNewContext(model+';'+navigation+
    ';[key=>{view=key;enterView(key);return entry},()=>labOrigin(entry)]',
    {document,history,window:{scrollY:17},page,icon,email:'test@example.com',resume:'assets/Priyam-Kumar-Resume.pdf'});
  const follow=(dest,id='')=>{
    const link={id,hash:'#'+dest,matches:()=>false,closest:()=>null};
    click({button:0,target:{closest:()=>link},preventDefault(){}});
  };
  open(start);
  follow(target);
  const before=history.state;
  history.state=null;
  assert.equal(open(target).back.name,start);
  assert.equal(origin().name,start);
  const after=history.state;
  follow(start,'return');
  assert.equal(backCount,1);
  history.state=before;
  const snapshot=open(start).snapshot;
  assert(snapshot.expanded[0] && snapshot.top===63 && snapshot.y===17);
  history.state=after;
  assert.equal(open(target).back.name,start);
  history.state=null;
  assert(!open(target).back);
}
for(const lab of labs)checkReturn(lab.id==='memory'?'lab':'lab-'+lab.id,lab.related);
checkReturn('lab-copy','work');
console.log('PASS: header and footer shortcuts, returning from three related cases and the case list, and direct links.');
