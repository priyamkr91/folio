'use strict';
const $ = s => document.querySelector(s);
const icon = id => '<svg class="i" aria-hidden="true"><use href="#'+id+'"/></svg>';
const email = 'priyamkr91@gmail.com';
const resume = 'assets/Priyam-Kumar-Resume.pdf';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const clock = new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'});
function setTime(){ $('#time').textContent = clock.format(new Date()) }
setTime();
setInterval(setTime,15000);

function themeControl(){
  const light = root.dataset.theme==='light';
  $('#theme').title = 'Switch to '+(light?'dark':'light')+' mode';
  $('#theme').setAttribute('aria-label',$('#theme').title);
  $('meta[name="theme-color"]').content=light?'#e7e8e2':'#15181b';
}
themeControl();
$('#theme').onclick=()=>{
  root.dataset.theme=root.dataset.theme==='light'?'dark':'light';
  try{localStorage.setItem('folio-theme',root.dataset.theme)}catch{}
  themeControl();
};
let audio;
function chime(notes){
  if(!audio || $('#sound').getAttribute('aria-pressed')!=='true')return;
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  notes.forEach((frequency,i)=>{
    const tone=audio.createOscillator(), amp=audio.createGain();
    const t=audio.currentTime+i*.058;
    tone.type='sine';
    tone.frequency.value=frequency;
    amp.gain.setValueAtTime(.001,t);
    amp.gain.exponentialRampToValueAtTime(.055,t+.009);
    amp.gain.exponentialRampToValueAtTime(.001,t+.16);
    tone.connect(amp).connect(audio.destination);
    tone.start(t);tone.stop(t+.17);
  });
}
const sound=$('#sound');
if(!(window.AudioContext||window.webkitAudioContext))sound.hidden=true;
sound.onclick=()=>{
  const on=sound.getAttribute('aria-pressed')!=='true';
  try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)()}catch{sound.hidden=true;return}
  sound.setAttribute('aria-pressed',String(on));
  sound.title=on?'Mute sound':'Enable sound';
  sound.setAttribute('aria-label',sound.title);
  if(on)chime([480,720]);
};
const cases=[
  {
    id:'automation',title:'Automating a playout sequence',category:'Windows automation',icon:'tools',
    summary:'A live graphics test can involve launching a Windows application, loading a template, taking it to air and clearing it. Repeating those steps by hand makes it easy to change the sequence between runs.',
    method:'I wrote AutoIt v3 scripts for recurring desktop actions. I tested loading and unloading templates, then compared a cut with an animated transition. I also use PowerShell and Batch for supporting Windows checks.',
    finding:'The scripts gave me a consistent sequence to replay. I still inspect the visible output, including whether the right template appeared and cleared at the right step.',
    tools:['AutoIt v3','PowerShell','Batch','Windows']
  },
  {
    id:'migration',title:'The tables missed on a repeat copy',category:'Database testing',icon:'database',
    summary:'An initial database copy can look complete even when a later run skips tables. I tested both runs and made a separate list of tables without primary keys.',
    method:'I compared source and destination row counts with SQL. I checked migrations between SQL Server and PostgreSQL, and from SQLite to SQL Server. Then I repeated the affected scenarios after the fix.',
    finding:'I verified that the repeat copy included the previously skipped tables, including ones without primary keys. I kept separate records for archive and restore discrepancies so they could be investigated independently.',
    tools:['SQL','SQL Server','PostgreSQL','SQLite','pgAdmin']
  },
  {
    id:'frames',title:'Why did the video skip frames?',category:'Broadcast QA',icon:'video',
    summary:'The feed was visible and moving, but the motion looked uneven. I compared the input and output video settings before changing the application or the source.',
    method:'I checked the frame format on each end, aligned the mismatched settings and repeated playback under the same conditions.',
    finding:'The frame skipping stopped in that setup after I matched the formats. Recording the settings before and after the change gave me a way to repeat the comparison.',
    tools:['Video formats','Frame timing','Playback validation']
  },
  {
    id:'memory',title:'Tracing memory growth over time',category:'Windows diagnostics',icon:'activity',
    summary:'During a long run, memory use increased. I wanted to know whether the same pattern appeared while the application was idle and which allocations stayed in memory.',
    method:'I recorded baseline and follow-up readings under comparable conditions. For native allocations I enabled stack tracing with GFlags and compared UMDH heap snapshots. For managed memory I use ANTS Memory Profiler to investigate retained objects.',
    finding:'I shared allocation changes and call stacks for developer review. The readings showed growth. Identifying a leak still required evidence of which allocations should have been released.',
    tools:['UMDH','GFlags','ANTS Memory Profiler','Windows SDK']
  },
  {
    id:'crash',title:'Capturing a crash for investigation',category:'Failure analysis',icon:'bug',
    summary:'When several processes are running, a dump from the wrong process can make a failure harder to diagnose. I needed the state of the failing application at the point of the exception.',
    method:'I identified the process by its ID and used ProcDump to capture the unhandled crash. I opened the dump in WinDbg, checked the exception context and recorded the application state that preceded the failure.',
    finding:'I captured the failing process and documented the conditions for collecting another dump, giving the developer evidence to inspect alongside the reproduction steps.',
    tools:['ProcDump','WinDbg','Event Viewer']
  },
  {
    id:'guest',title:'Seeing the feed from both sides',category:'Live meeting integration',icon:'person',
    summary:'A producer’s preview and a remote guest’s video can disagree. I checked both ends when switching sources, moving guests on air and reconnecting.',
    method:'I compared the local preview with the guest’s return feed, checked audio mapping and repeated the scenario after restarting. I also tested how the application saved the selected source.',
    finding:'I documented when the operator and guest saw different results, including a mirrored local preview while the guest saw the correct image. That distinction narrowed the reproduction steps to the affected view.',
    tools:['LiveKit','Audio routing','Video switching','Settings persistence']
  }
];
const toolkit=[
  ['Test planning','I work from expected behaviour to test data, failure paths, reproducible defects and fix verification.',['Functional testing','Regression','Integration','Exploratory testing','End-to-end testing','GitLab']],
  ['Automation & scripting','I script repeated Windows interactions and use the same sequence across test runs.',['AutoIt v3','PowerShell','Batch']],
  ['Databases','I check stored values, repeat migrations, access, backups and restore behaviour.',['SQL Server','PostgreSQL','SQLite','MySQL','pgAdmin','MySQL Workbench']],
  ['Memory & crashes','I compare heap snapshots, review retained objects and inspect exception details.',['WinDbg','ProcDump','UMDH','GFlags','ANTS Memory Profiler','Application Verifier']],
  ['Real-time media','I compare video feeds, check audio channels and validate live graphics and streaming workflows.',['FFmpeg','FFplay','MediaMTX','OBS Studio','Docker','LiveKit','RTSP','RTMP','SRT','SDI']],
  ['Programming','My computer science background includes web interfaces and relational database design.',['Java','C','SQL','HTML','CSS','JavaScript']]
];
function chips(items){return '<div class="tools">'+items.map(x=>'<span>'+x+'</span>').join('')+'</div>'}
function action(href,title,extra=''){return '<a class="action" href="'+href+'" '+extra+'>'+title+icon('arrow')+'</a>'}
function row(href,symbol,title,caption){
  const ext=!href.startsWith('#');
  return '<a class="file" href="'+href+'" '+(ext?'target="_blank" rel="noopener"':'')+'><span>'+icon(symbol)+'</span><span><b>'+title+'</b><span class="meta">'+caption+'</span></span>'+icon(ext?'external':'arrow')+'</a>';
}
const fileList=items=>'<div class="file-list">'+items.join('')+'</div>';
const heading=title=>'<h2>'+title+(title.endsWith("?")?"":'<em>.</em>')+"</h2>";
const demo='<section id="demo"><span class="label">Interactive example · Sample data</span><h3>Spot the dropped frame</h3><p>Which frame is the first one after a gap? Select its number.</p><div class="frames"></div><p role="status" id="feedback"></p><button class="shuffle" type="button">New sequence ↻</button></section>';
const files={
  index:['Index','Inside my folder',()=>fileList([
    row('#about','person','About me','Experience and education'),
    row('#work','folder','Case studies','Six examples from my work'),
    row('#toolkit','tools','My toolkit','Testing methods, scripts and tools'),
    row(resume,'paper','Résumé','One-page PDF'),
    row('#contact','mail','Get in touch','Email, LinkedIn and GitHub')
  ])],
  about:['01','About me',()=>`<p class="intro">I’m Priyam, a software testing engineer in Noida, India. I like the moment when a bug that “only happens sometimes” turns into a sequence someone else can reproduce.</p>
  <div class="timeline">
    <div><small>March 2026 – Present · Full-time</small><h3>Software Testing Engineer</h3><p>I test Windows and web applications for live broadcasting. I follow a change from the operator’s controls to the video a guest receives, then check what the application saved in the database.</p><p>My work also includes test automation, release checks, long-duration testing and crash investigations.</p></div>
    <div><small>2023 – 2026</small><h3>B.Tech. in Computer Science and Engineering</h3><p>G.L. Bajaj Institute of Technology and Management, Greater Noida</p></div>
    <div><small>2020 – 2023</small><h3>Diploma in Civil Engineering</h3><p>Pakur Polytechnic College, Jharkhand</p></div>
  </div>`+action('#work','See my work')],
  work:['02','Case studies',()=>fileList(cases.map(c=>row('#'+c.id,c.icon,c.title,c.category)))],
  toolkit:['03','My toolkit',()=>toolkit.map(([title,explain,tools])=>'<h3>'+title+'</h3><p>'+explain+'</p>'+chips(tools)).join('')+action('#work','Read the case studies')],
  contact:['04','Get in touch',()=>`<p class="intro">Hiring for a QA role or curious about one of my investigations? Email is the easiest way to reach me.</p>
  <a class="contact-address" href="mailto:${email}">${email}</a><div>${action('mailto:'+email,'Email me')}<button class="action alt" id="copy" type="button">Copy email ${icon('clip')}</button></div>
  <p role="status" class="copy-status"></p>`+fileList([
    row('https://www.linkedin.com/in/priyamkr91/','linkedin','LinkedIn','Connect with me'),
    row('https://github.com/priyamkr91','github','GitHub','Browse my repositories'),
    row('https://priyam-kr.github.io/','folder','Desktop portfolio','Explore the Windows XP edition')
  ])]
};
cases.forEach((c,i)=>{
  files[c.id]=['Case 0'+(i+1),c.title,()=>`<div class="case"><small>${c.category}</small>
   <p class="intro">${c.summary}</p><h3>How I tested it</h3><p>${c.method}</p><p class="result"><b>What I found</b><br>${c.finding}</p>
   ${chips(c.tools)}${c.id==='frames'?demo:''}<hr>${action('#'+cases[(i+1)%cases.length].id,i===cases.length-1?'First case':'Next case')}</div>`,'work'];
});
function frameExercise(){
  const wrap=$('#demo .frames'),feedback=$('#feedback');
  let last=-1;
  function reset(){
    const base=100+Math.floor(Math.random()*700);
    last=last<0?3:1+((last+Math.floor(Math.random()*4))%5);
    const seq=Array.from({length:6},(_,i)=>base+i+Number(i>=last));
    wrap.replaceChildren();feedback.textContent='';
    seq.forEach((n,i)=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=n;b.style.setProperty('--cut',(80-(n-base)*12)+'%');
      b.setAttribute('aria-pressed','false');
      b.onclick=()=>{
        for(const other of wrap.children){other.setAttribute('aria-pressed','false');other.classList.remove('good')}
        b.setAttribute('aria-pressed','true');
        if(i===last){
          b.classList.add('good');chime([660,880]);
          feedback.textContent='Correct. The sequence jumps from '+(n-2)+' to '+n+', so frame '+(n-1)+' is missing.';
        }else{chime([255]);feedback.textContent='Try again. Look for a number that is two higher than the previous one.'}
      };
      wrap.append(b);
    });
  }
  $('#demo .shuffle').onclick=reset;reset();
}
async function copyEmail(){
  const status=$('.copy-status');
  try{await navigator.clipboard.writeText(email);status.textContent='Email address copied.'}
  catch{const r=document.createRange(),s=window.getSelection();r.selectNodeContents($('.contact-address'));s.removeAllRanges();s.addRange(r);status.textContent='Email selected. Use Copy on your device.'}
}
const book=$('#book'), page=$('#page'), closed=$('#closed');
const query=()=>location.hash.slice(1);
const animate=(e,frames,duration,delay=0)=>motion.matches||!e.animate?null:e.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.74,.25,1)',fill:'backwards'});
let view,revision=0;
async function route(){
  const ticket=++revision;
  const previous=view;
  const name=Object.prototype.hasOwnProperty.call(files,query())?query():'cover';
  if(previous===name && !closed.hidden && name==='cover')return;
  view=name;
  const first=!previous, cover=name==='cover', opening=previous==='cover'&&!cover;
  if(!first)chime(cover?[480,330]:opening?[440,660,880]:[530]);
  if(!first)for(const node of [book,closed,$('.flap'),page])node.getAnimations?.().forEach(anim=>anim.cancel());
  if(opening&&!motion.matches){
    animate($('.flap'),[{transform:'rotateX(0deg)'},{transform:'rotateX(-84deg) translateY(8%)',opacity:0}],350);
    const exit=animate(closed,[{opacity:1},{opacity:0,transform:'translateY(-16px) scale(1.06)'}],260,100);
    await exit?.finished.catch(()=>{});
    if(ticket!==revision)return;
  }
  closed.hidden=!cover;book.hidden=cover;
  root.classList.toggle('opened',!cover);
  window.scrollTo(0,0);
  if(cover){
    document.title='Priyam Kumar — Software QA Engineer';
    animate(closed,[{opacity:0,transform:'translateY(18px) scale(.945)'},{opacity:1,transform:'none'}],420);
    if(!first)$('#open').focus({preventScroll:true});return;
  }
  const [number,title,render,parent]=files[name];
  document.title=title+' — Priyam Kumar';
  $('#return').hidden=name==='index';
  $('#return').href=parent?'#work':'#index';
  $('#return span').textContent=parent?'Case studies':'All files';
  $('#ref').textContent=name==='index'?'File index':parent?number:'File / '+number;
  page.innerHTML=heading(title)+render();page.scrollTop=0;
  if($('#copy'))$('#copy').onclick=copyEmail;
  if($('#demo'))frameExercise();
  if(opening||first)animate(book,[{opacity:0,transform:'perspective(1100px) rotateX(12deg) rotate(-2deg) scale(.83)'},{opacity:1,transform:'none'}],440);
  animate(page,[{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],245);
  page.querySelectorAll('.file').forEach((a,i)=>animate(a,[{opacity:0,transform:'translateY(13px)'},{opacity:1,transform:'none'}],280,60+i*45));
  if(!first){const titleEl=page.querySelector('h2');titleEl.tabIndex=-1;titleEl.focus({preventScroll:true})}
}
window.addEventListener('hashchange',route);
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&view!=='cover')location.hash=files[view][3]||(view==='index'?'cover':'index');
});
route();

const cursor=$('.cursor'), mouse=matchMedia('(hover:hover) and (pointer:fine)');
let lastDot=0;
function hideCursor(){root.classList.remove('mouse')}
document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motion.matches||!mouse.matches)return hideCursor();
  root.classList.add('mouse');
  cursor.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
  cursor.classList.toggle('aim',!!e.target.closest('a,button'));
  if(e.timeStamp-lastDot>36){
    lastDot=e.timeStamp;
    const trail=document.createElement('i');trail.className='trail';trail.setAttribute('aria-hidden','true');
    trail.style.left=(e.clientX-2)+'px';trail.style.top=(e.clientY-2)+'px';
    document.body.append(trail);setTimeout(()=>trail.remove(),440);
  }
},{passive:true});
document.addEventListener('pointerleave',hideCursor);
window.addEventListener('blur',hideCursor);
document.addEventListener('pointerdown',e=>{
  if(root.classList.contains('mouse'))animate(cursor.firstElementChild,[{transform:'scale(.68)'},{transform:'scale(1)'}],220);
});
