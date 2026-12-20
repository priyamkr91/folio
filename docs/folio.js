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
// Create the audio context during a user gesture, including a first keyboard activation.
const sound = $('#sound');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
let audio, output, soundOn = true;
try { soundOn = localStorage.getItem('folio-sound') !== 'off' } catch {}
function updateSound() {
  sound.hidden = !AudioEngine;
  sound.setAttribute('aria-pressed', String(soundOn));
  sound.title = soundOn ? 'Mute sound' : 'Enable sound';
  $('.sound-state').textContent = soundOn ? 'Sound on' : 'Sound off';
  if (output) output.gain.value = soundOn ? 1 : 0;
}
function prepareAudio() {
  if (!soundOn || !AudioEngine) return;
  try {
    if (!audio) {
      audio = new AudioEngine();
      output = audio.createGain();
      output.connect(audio.destination);
    }
    if (audio.state !== 'running') audio.resume().catch(() => {});
  } catch {
    sound.hidden = true;
    audio = output = null;
  }
}
function chime(notes) {
  if (!output || !soundOn) return;
  notes.forEach((frequency, i) => {
    const tone = audio.createOscillator(), amp = audio.createGain();
    const t = audio.currentTime + i * .055;
    tone.frequency.value = frequency;
    amp.gain.setValueAtTime(.0001, t);
    amp.gain.exponentialRampToValueAtTime(.036, t + .012);
    amp.gain.exponentialRampToValueAtTime(.0001, t + .17);
    tone.connect(amp).connect(output);
    tone.start(t);
    tone.stop(t + .18);
  });
}
updateSound();
document.addEventListener('click', e => {
  if (!e.target.closest('a,button,summary') || sound.contains(e.target)) return;
  prepareAudio();
  if (e.target.closest('summary,#theme,#browse,#copy,.filter,a[target],a[href^="mailto:"]')) chime([570]);
}, true);
document.addEventListener('keydown', e => {
  if (['Enter',' ','Escape'].includes(e.key) && !sound.contains(e.target)) prepareAudio();
});
sound.onclick = () => {
  soundOn = !soundOn;
  try { localStorage.setItem('folio-sound', soundOn ? 'on' : 'off') } catch {}
  updateSound();
  if (soundOn) { prepareAudio(); chime([480,720]) }
};

const menu = $('#jump'), browse = $('#browse');
function toggleMenu(open) {
  menu.hidden = !open;
  browse.setAttribute('aria-expanded', String(open));
}
browse.onclick = () => toggleMenu(menu.hidden);
document.addEventListener('click', e => {
  if (!browse.contains(e.target)) toggleMenu(false);
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('.identity')) toggleMenu(false);
});

const cases=[
  {
    id:'automation',title:'Automating Windows tasks',category:'Automation',icon:'tools',
    caption:'Repeating desktop tests with AutoIt',
    finding:'I used AutoIt to run the same desktop actions in the same order. That made it easier to compare what the application did across test runs.',
    summary:'A change in the order of manual steps can make a defect hard to reproduce.',
    method:'I broke the workflow into steps, scripted the Windows controls and checked the application state after each action. I repeated the sequence to verify the result.',
    tools:['AutoIt (desktop automation)','Windows','regression testing']
  },
  {
    id:'vset',title:'Building a trackless virtual set',category:'V-Set',icon:'layers',
    caption:'WASP3D V-Set Client Enterprise',
    finding:'I created a trackless virtual set scene and checked how the camera settings and presenter appeared in the final output.',
    summary:'A change in the camera controls should also appear in the rendered scene. With two engines running, I needed to check each output independently.',
    method:'I set up the scene and camera views, loaded the matte scene and checked the result in V-Set Client Enterprise. In a separate two-engine check, I saw the camera values update while one engine failed to follow the change.',
    tools:['WASP3D V-Set Client Enterprise','trackless virtual set scene creation','system testing']
  },
  {
    id:'chroma',title:'Testing the Chroma Keyer',category:'V-Set',icon:'person',
    caption:'Green screen, matte and colour controls',
    finding:'I compared Live, Live Matte and Composite views to see which colours disappeared and which parts of the picture stayed visible.',
    summary:'The keyer removes the green background so the presenter can appear in a virtual set. It also needs to preserve colours that belong to the subject.',
    method:'I selected two key colours, compared the output with and without excluded colours and changed the range. At two of the settings I tried, the entire output went black. I recorded that behaviour for clarification.',
    tools:['WASP3D V-Set Client Enterprise','Chroma Keyer','functional testing','UI/UX testing']
  },
  {
    id:'augmented',title:'V-Set with an augmented scene',category:'V-Set',icon:'video',
    caption:'Comparing camera presets on Program Out',
    finding:'Swapping the Camera 2 and Camera 3 presets worked with the virtual set alone. With the augmented scene loaded first, the live output did not reflect the swap.',
    summary:'The augmented graphics and the virtual set share a camera view. I needed to check the final picture on Program Out as well as the settings in the client.',
    method:'I worked on an augmented scene in Drone Designer alongside the trackless set. I compared the preset swap with and without that scene, then loaded the augmented scene before V-Set to reproduce the difference.',
    tools:['WASP3D V-Set Client Enterprise','Drone Designer','augmented scene integration','integration testing']
  },
  {
    id:'migration',title:'Copying a database twice',category:'Data',icon:'database',
    caption:'Checking backups and data integrity',lab:'copy',
    finding:'I checked that a repeat copy included the expected tables and the latest data, even when the destination already contained records.',
    summary:'A first copy can succeed even if a later copy skips updates. Matching row counts can also hide changes to individual values.',
    method:'I checked the backup, copied the data, then repeated the copy after changes. I compared the table lists, row counts and values on both sides. I covered SQL Server, PostgreSQL and SQLite.',
    tools:['SQL Server','PostgreSQL','SQLite','pgAdmin','SQL']
  },
  {
    id:'meeting',title:'Fluid Talk Meeting add-in',category:'Live media',icon:'person',
    caption:'Guest setup, return feeds and audio routing',lab:'meeting',
    finding:'The new Meeting Configuration page brings the studio return feed, guest setup and Green Room audio together for LiveKit meetings.',
    checks:[
      ['Guest return audio',
        'Each guest can use one of 16 channels (00–15). Channels already in use are unavailable to other guests.',
        'I assigned channels 00–03 to Web 1–4. Setting Web 2 to “Not assigned” freed Channel 01 and displayed “No return feed”. I reassigned it and verified all four saved channels.'],
      ['Studio return feed',
        'The operator selects the video guests see and controls the sound that goes with it.',
        'I switched the source from Web 5 to NDI 1 and confirmed the change on the guest’s screen without restarting. I also tested Always On, Mute and Follow Video. Changing the placeholder itself triggered a restart notice.'],
      ['Guest links and on-air text',
        'Each guest window identifies the meeting platform and manages the text shown on screen.',
        'I tried WhatsApp, Google Meet, Zoom and Teams links. An invalid address blocked Apply. I checked that a live guest’s text was protected and that replacing an on-air guest prompted me to choose Replace or Keep.'],
      ['Green Room and program audio',
        'Guests waiting to go on air can receive the program feed in stereo or mono.',
        'I set the left channel to 14 and the right to 15. Mono kept both selections. Switching back to stereo restored the left and right assignments. Removing the last channel from one side blocked Apply.'],
      ['Three audio mix modes',
        'Guest and Green Room channels stay editable in Internal mix, External isolated and External mix-minus.',
        'I changed a guest channel in Internal mix, then switched through both external modes. I checked the values saved in EngineConfig after each change and confirmed that the channel assignment stayed in place.'],
      ['Apply and Revert',
        'The page highlights edited fields and counts unsaved changes. Apply saves them together. Revert restores the saved settings.',
        'I edited all three sections and checked that the saved values stayed unchanged. I tested Revert, then repeated the edits and applied them. I verified the updated values on a second station.'],
      ['Layout and keyboard access',
        'The new page supports light and dark themes and can be docked or opened in a separate window.',
        'I tested both themes, docking and resizing down to 1366 × 768. The original shortcut did not open Meeting on my machine. I reproduced the issue and confirmed that changing the shortcut worked.']
    ],
    tools:['LiveKit','meeting configuration','audio channel mapping','mix-minus','settings persistence']
  },
  {
    id:'memory',title:'Tracking CPU and memory use',category:'Diagnostics',icon:'activity',
    caption:'Comparing idle and active sessions',lab:'memory',
    finding:'I monitored CPU and memory during long runs. I also checked the app while it was idle to see whether memory continued to grow without an active meeting.',
    summary:'A single memory reading gives little context. I needed to see how usage changed over time under different workloads.',
    method:'I recorded a starting value, kept the workload consistent and reviewed the readings over time. I repeated the check with no meeting or guests and shared the measurements for investigation.',
    tools:['Windows','performance testing','system testing']
  },
  {
    id:'crash',title:'Investigating a Windows crash',category:'Diagnostics',icon:'bug',
    caption:'Capturing a dump and tracing the error',
    finding:'I captured a crash dump from the affected Windows process and checked the exception in WinDbg.',
    summary:'Several processes were running. I had to capture the one that failed so the developer could see what was happening at the time of the crash.',
    method:'I identified the process, captured its dump with ProcDump and reviewed the exception and call stack in WinDbg. I recorded the steps needed to reproduce the issue. For memory investigations, I also use GFlags and UMDH to compare allocations.',
    tools:['Windows','ProcDump','WinDbg','GFlags','UMDH']
  },
  {
    id:'guest',title:'Checking the guest return feed',category:'Live media',icon:'video',
    caption:'Live streaming and audio routing',
    finding:'I checked the picture and sound from the guest’s side as well as the operator’s side.',
    summary:'The operator’s preview alone cannot tell me what the guest actually receives.',
    method:'I tested live streams, changed the return source and checked the feed at the guest end. I also verified audio routing, including whether the guest could hear the program without hearing their own voice returned in the mix.',
    tools:['FFmpeg','FFplay','OBS Studio','RTSP','RTMP','RTP','UDP','SDP','SRT']
  },
  {
    id:'roles',title:'Who can change alert settings?',category:'Access & alerts',icon:'person',
    caption:'Testing role-based access on desktop and web',
    finding:'I checked whether users could view and change settings according to the permissions assigned to their role.',
    summary:'Role-based access control (RBAC) should let an authorized user manage alerts while keeping restricted settings unavailable to other roles.',
    method:'I compared the same workflow using accounts with different permissions. I checked which controls were available and whether changes could be saved. I documented differences between the expected and actual behaviour for follow-up.',
    tools:['Manual testing','functional testing','UI/UX testing','test case design and execution']
  },
  {
    id:'alerts',title:'License expiry notifications',category:'Access & alerts',icon:'mail',
    caption:'Checking alert timing and recipients',
    finding:'I checked when license reminders were sent, who received them and whether the same reminder was sent twice.',
    summary:'A reminder that arrives too late or goes to the wrong person can leave a team unaware that a license is about to expire.',
    method:'I compared the configured recipients and schedule with the notifications received. I checked the days leading up to expiry, the expiry date itself and repeat runs. I recorded discrepancies and verified fixes against the original test cases.',
    tools:['Test planning','defect reporting','bug lifecycle','fix verification','GitLab']
  }
];
const toolkit=[
  [
    "Quality Assurance (QA)",
    "I test desktop and web applications, from individual controls to complete workflows.",
    [
      "Manual testing",
      "functional testing",
      "smoke testing",
      "regression testing",
      "integration testing",
      "end-to-end testing",
      "system testing",
      "database testing",
      "UI/UX testing",
      "performance testing"
    ]
  ],
  [
    "Automation & Test Scripts",
    "I use AutoIt to repeat Windows tasks, with PowerShell and Batch scripts for supporting checks.",
    [
      "AutoIt (desktop automation)",
      "PowerShell",
      "Batch scripting"
    ]
  ],
  [
    "Virtual production",
    "I create trackless virtual sets, work with augmented scenes and test how the presenter appears in the final picture.",
    [
      "WASP3D V-Set Client Enterprise",
      "Drone Designer",
      "Chroma Keyer",
      "trackless virtual set scene creation",
      "augmented scene integration"
    ]
  ],
  [
    "Databases",
    "I compare the source and destination after a copy and check that updates reach the right tables.",
    [
      "SQL Server",
      "PostgreSQL",
      "SQLite",
      "MySQL",
      "MongoDB",
      "pgAdmin"
    ]
  ],
  [
    "Test Management",
    "I write test cases, report defects with steps to reproduce them and check the fix on the next build.",
    [
      "Test planning",
      "test case design and execution",
      "defect reporting",
      "bug lifecycle",
      "fix verification"
    ]
  ],
  [
    "Tools & platforms",
    "I collect and inspect crash dumps, compare memory usage and check streaming inputs and outputs.",
    [
      "Windows",
      "WinDbg",
      "ProcDump",
      "GFlags",
      "UMDH",
      "FFmpeg",
      "FFplay",
      "OBS Studio",
      "VS Code",
      "GitLab"
    ]
  ],
  [
    "Streaming protocols & formats",
    "I check how a stream reaches the guest and whether the expected picture and sound arrive together.",
    [
      "RTSP",
      "RTMP",
      "RTP",
      "UDP",
      "SDP",
      "SRT"
    ]
  ],
  [
    "Real-time media testing",
    "I check how meeting settings affect the studio return feed, guest audio channels and Green Room mix.",
    [
      "LiveKit",
      "meeting configuration",
      "audio channel mapping",
      "mix-minus",
      "settings persistence"
    ]
  ],
  [
    "Programming",
    "I used HTML, CSS and JavaScript for a student database interface and SQL for a voice assistant.",
    [
      "Java",
      "C",
      "SQL",
      "HTML",
      "CSS",
      "JavaScript"
    ]
  ],
  [
    "Other skills",
    "I apply programming and database concepts when reviewing data and designing tests.",
    [
      "Data Structures & Algorithms",
      "DBMS",
      "Object-Oriented Programming (OOP)"
    ]
  ],
  [
    "Interpersonal skills",
    "I work with developers to reproduce issues, explain their impact and verify fixes.",
    [
      "Active listening and patience",
      "relationship building",
      "team collaboration",
      "strong work ethic and dedication"
    ]
  ]
];
function chips(items){return '<div class="tools">'+items.map(x=>'<span>'+x+'</span>').join('')+'</div>'}
function action(href,title,extra=''){return '<a class="action" href="'+href+'" '+extra+'>'+title+icon('arrow')+'</a>'}
function row(href,symbol,title,caption){
  const ext=!href.startsWith('#');
  return '<a class="file" href="'+href+'" '+(ext?'target="_blank" rel="noopener"':'')+'><span>'+icon(symbol)+'</span><span><b>'+title+'</b><span class="meta">'+caption+'</span></span>'+icon(ext?'external':'arrow')+'</a>';
}
const fileList=items=>'<div class="file-list">'+items.join('')+'</div>';
// All values here are synthetic. They illustrate test methods without exposing customer traces.
const labs = [
  {id:'memory', short:'Memory', icon:'activity', related:'memory', ref:'WIN-01',
   title:'Memory growth at idle',
   scope:'Windows · 10 min warm-up · 60 min test',
   question:'Does the updated app reserve less memory under the same workload?',
   metric:'Change in memory', unit:'MB', step:5, scale:50, axis:'min',
   expected:'After warm-up, a stable idle workload should reach a plateau. Commit alone cannot establish a leak.',
   baseline:'Original version, no call',
   procedure:'Restart the process, warm up for 10 minutes and leave it idle. Record CPU, process commit and native heap use every five minutes. Repeat with the selected change.',
   options:[
     ['Use the updated version', 'Repeat the idle test on the updated app. Keep all other settings the same.'],
     ['Join a call','Use the original version. Compare one hour on a call with one hour idle.'],
     ['Repeat the idle test','Repeat with the same settings to check reproducibility.']
   ]},
  {id:'meeting', short:'Meeting', icon:'video', related:'meeting', ref:'AV-02',
   title:'Assigning guest return audio',
   scope:'LiveKit · Four guest windows · External mix-minus',
   question:'Can Web 2 get a free return channel without changing the other guests’ channels?',
   expected:'Each guest can have a separate return channel. A channel already in use is unavailable to other guests. Only Apply saves a change.',
   baseline:'Web 2 has no channel',
   procedure:'Start with channels 00, 01, 02 and 03 assigned to Web 1–4. Set Web 2 to Not assigned and apply. Use that saved setup for each comparison.',
   options:[
     ['Assign Channel 01','Choose the free channel for Web 2 and apply the change.'],
     ['Try Channel 00','Check whether Web 2 can take a channel already assigned to Web 1.'],
     ['Revert the change','Choose Channel 01 for Web 2, then select Revert before applying.']
   ]},
  {id:'copy',short:'Database',icon:'database',related:'migration',ref:'DB-03',title:'Checking a copied TV schedule'}
];
const memorySeries = [
  // Changes from the post-warm-up sample, in MB. Heap change includes a second small allocation group.
  {commit:[0,5,8,13,14,20,23,25,31,32,36,38,40],heap:[0,3,6,9,11,14,16,19,22,24,27,30,32]},
  {commit:[0,4,5,5,6,5,4,5,6,6,5,6,6],heap:[0,0,0,0,0,0,0,0,0,0,0,0,0]},
  {commit:[0,4,8,11,16,18,22,25,26,31,34,35,39],heap:[0,3,5,9,12,14,16,19,21,24,28,30,32]},
  {commit:[0,4,10,13,15,19,23,25,30,31,35,38,41],heap:[0,2,6,8,11,15,16,19,22,24,26,30,33]}
];
function meetingRun(run){
  const channels=['00',null,'02','03'];
  if(run===1)channels[1]='01';
  return {channels,count:channels.filter(ch=>ch!==null).length};
}
function traceFor(id,run){
  const {commit,heap}=memorySeries[run];
  const cpu=[2,2,3,2,3,3,2,2,3,2,2,3,2];
  const native=heap.map((v,i)=>v+[0,1,2,2,2,3,3,2,4,3,3,3,4][i]);
  return {x:commit.map((_,i)=>i*5), main:commit,secondary:native,labels:['Commit','Native heap'],
    headers:['Minute','Commit Δ (MB)','Heap Δ (MB)','CPU (%)'],
    rows:commit.map((v,i)=>[5*i,v,native[i],cpu[i]])};
}
// The same schedule drives the time cards, the retest and the exported result.
const schedule=[
  {name:'News',old:'9:00 AM',current:'9:30 AM'},
  {name:'Sports',old:'10:00 AM',current:'10:00 AM'},
  {name:'Weather',old:'11:00 AM',current:'11:00 AM'}
];
function checkSchedule(fixed){
  const rows=schedule.map(show=>({...show,copy:fixed?show.current:show.old}));
  const news=rows.find(show=>show.name==='News');
  return {news,correct:rows.every(show=>show.current===show.copy),othersUnchanged:rows.filter(show=>show!==news).every(show=>show.old===show.copy)};
}
function assessment(id,run){
  if(id==='memory'){
    const t=traceFor(id,run),last=t.rows.at(-1);
    const tail=t.main.at(-1)-t.main[6];
    return {
      score:'+'+last[1]+' MB', label:'Commit in 60 min',
      finding:`The app reserved ${last[1]} MB more memory. Native heap allocations grew by ${last[2]} MB. Commit grew by ${tail} MB in the last 30 minutes.`,
      next:run===1?'Growth slowed on the updated version. Run a longer test to see whether memory use levels off.':
        run===2?'Growth continued with an active call. Compare both versions under the same meeting load.':
        'Growth alone does not prove a leak. Compare the same idle test on the updated version.'};
  }
  if(id==='meeting'){
    const t=meetingRun(run);
    return {score:t.count+' / 4',label:'Guests assigned',
      finding:['Web 2 shows “No return feed”. Channel 01 is available.',
        'Applying the change saved Channel 01 for Web 2. The other three assignments stayed the same.',
        'Web 1 already uses Channel 00. It is unavailable for Web 2, so no assignments changed.',
        'Revert discarded the pending selection. Web 2 remains unassigned.'][run],
      next:run===1?'Check the sound on each guest device separately to verify the audio path.':'Select Channel 01 for Web 2 and apply the change.'};
  }
  if(id==='copy'){
    const {news,correct}=checkSchedule(run);
    return {score:correct?'Pass':'Fail',finding:'News in the copy starts at '+news.copy+'.'};
  }
}

const tags = ['All', ...new Set(cases.map(c => c.category))];
let selectedTag = 'All';
const relatedCases = ["roles", "automation", "vset", "migration", "alerts", "crash", "guest", "meeting", "", "", "memory"];
const labLink = id => id==='memory'?'#lab':'#lab-'+id;
const heading = title => '<h2>'+title+(title.endsWith('?')?'':'<em>.</em>')+'</h2>';
function feature(href, css, title, caption, graphic) {
  return `<a href="${href}" class="feature ${css}">${graphic}${icon('arrow')}<b>${title}</b><span>${caption}</span></a>`;
}
const papers = '<span class="papers" aria-hidden="true"><i></i><i></i><i></i></span>';
const signal = '<svg viewBox="0 0 104 32" class="signal" aria-hidden="true"><path d="M0 17h14l4-5 5 10 7-20 8 28 6-20 5 12 6-8 5 3h12l5-10 6 17 4-7h16"/></svg>';
function workList(){
  const choices = tags.map(tag => `<button type="button" class="filter" aria-pressed="${tag===selectedTag}">${tag}</button>`).join('');
  return `<div class="filters" role="group" aria-label="Filter case studies">${choices}</div>
    <div class="sr-only" role="status" id="count"></div>`+
    fileList(cases.map(c=>row('#'+c.id,c.icon,c.title,c.caption)));
}
function meetingCase(c){
  const sections=c.checks.map(([label,feature,checked],i)=>
    `<details class="addon-topic" ${i===0?'open':''}>
       <summary>${label}${icon('down')}</summary>
       <p>${feature}</p>
       <div class="addon-check"><b>What I tested</b><p>${checked}</p></div>
     </details>`).join('');
  return `<div class="addon">
    <div class="addon-overview"><small>What changed</small><p>${c.finding}</p>
      <dl class="addon-numbers">
        <div><dt>Guest windows</dt><dd>4</dd></div>
        <div><dt>Audio channels</dt><dd>16</dd></div>
        <div><dt>Mix modes</dt><dd>3</dd></div>
      </dl>
    </div>
    <a class="try" href="${labLink(c.lab)}">${icon('flask')} Try the guest audio test ${icon('arrow')}</a>
    <h3>Test coverage</h3>
    ${sections}
  </div>`;
}
function casePage(c,i) {
  const prev=cases[(i+cases.length-1)%cases.length], next=cases[(i+1)%cases.length];
  return `<div class="case">
    ${c.id==='meeting'?meetingCase(c):`<div class="finding"><small>${icon('check')} What I checked</small><p>${c.finding}</p></div>
    ${c.lab?`<a class="try" href="${labLink(c.lab)}">${icon('flask')} Try a guided test in QA Lab ${icon('arrow')}</a>`:''}
    <h3>Why it mattered</h3><p>${c.summary}</p>
    <h3>How I tested it</h3><p>${c.method}</p>
    ${c.id==='augmented'?cameraComparison():''}`}
    ${chips(c.tools)}
    <nav class="case-nav" aria-label="Other case studies">
      <a href="#${prev.id}" aria-label="Previous case, ${prev.title}">${icon('arrow')}Previous</a>
      <a href="#work" class="all-cases">All cases</a>
      <a href="#${next.id}" aria-label="Next case, ${next.title}">Next${icon('arrow')}</a>
    </nav>
  </div>`;
}
function toolkitPage() {
  return toolkit.map(([title,explain,tools],i) => {
    const ids=title==='Virtual production'?['vset','chroma','augmented']:
      title==='Tools & platforms'?['crash','memory']:[relatedCases[i]];
    const links=ids.map(id=>cases.find(c=>c.id===id)).filter(Boolean);
    return `<details class="skill" ${i===1?'open':''}>
      <summary>${title}${icon('down')}</summary><p>${explain}</p>${chips(tools)}
      ${!links.length?'<a class="try" href="#about">See my student projects '+icon('arrow')+'</a>':
      links.map(entry=>`<a class="try" href="#${entry.id}">${entry.title}${icon('arrow')}</a>`).join('')}
    </details>`;
  }).join('');
}
function cameraComparison(){
  return `<h3>Compare the two setups</h3>
    <div class="case-switch" role="group" aria-label="Scene setup">
      <button type="button" aria-pressed="true">V-Set only</button>
      <button type="button" aria-pressed="false">Augmented scene first</button>
    </div>
    <p id="swap-result" role="status">Program Out showed the swap between Camera 2 and Camera 3.</p>`;
}
function setupComparison(){
  const buttons=page.querySelectorAll('.case-switch button');
  buttons.forEach((button,index)=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    $('#swap-result').textContent=index?
      'Program Out did not show the swap when I loaded the augmented scene before the virtual set.':
      'Program Out showed the swap between Camera 2 and Camera 3.';
    chime([535]);
  });
}
const files={
  index:['Index','Inside my folder',()=>
    '<div class="featured">'+
      feature('#work','studies','Case studies',cases.length+' real examples',papers)+
      feature('#lab','lab-link','QA Lab','3 guided tests',signal)+
    '</div>'+fileList([
      row('#about','person','About me','Experience and education'),
      row('#toolkit','tools','My toolkit','Scripts, tools and test methods'),
      row('#contact','mail','Get in touch','Email and LinkedIn')
    ])],
  about:['01','About me',()=>`<p class="intro">I’m Priyam, a software QA engineer in Noida, India. I test Windows and web applications for live broadcasting, from guest audio to virtual sets.</p>
    <div class="timeline">
      <div><small>23 March 2026 – Present · Full-time</small><h3>Software QA Engineer</h3><p>I follow a change from the operator’s controls to the video a guest receives, then check what the application saved in the database.</p><p>I also automate desktop tasks, test database migrations and investigate crashes. In WASP3D V-Set Client Enterprise, I work with the Chroma Keyer, trackless virtual sets and augmented scenes.</p></div>
      <div><small>2023 – 2026</small><h3>B.Tech. in Computer Science and Engineering</h3><p>G.L. Bajaj Institute of Technology and Management, Greater Noida</p></div>
      <div><small>2020 – 2023</small><h3>Diploma in Civil Engineering</h3><p>Pakur Polytechnic College, Jharkhand</p></div>
    </div>
    <h3>Student projects</h3>
    <p><b>JARVIS – Smart Voice Assistant</b> — I designed and implemented the MySQL database schema for an AI voice assistant.</p>
    <p><b>Student Database Management System</b> — I built a web interface to manage student records using HTML, CSS and JavaScript.</p>
    <h3>Certifications</h3><p>Cisco Networking Academy · CCNA and Python (22 May 2025), Cybersecurity (4 May 2025).</p>
    `+action('#work','See my work')+row(resume,'paper','Résumé','One-page PDF')],
  work:['02','Case studies',workList],
  toolkit:['03','My toolkit',toolkitPage],
  contact:['04','Get in touch',()=>`<p class="intro">Hiring for a QA role or curious about one of my investigations? Email is the easiest way to reach me.</p>
    <a class="contact-address" href="mailto:${email}">${email}</a><div>${action('mailto:'+email,'Email me')}<button class="action alt" id="copy" type="button">Copy email ${icon('clip')}</button></div>
    <p role="status" class="copy-status"></p>`+fileList([
      row('https://www.linkedin.com/in/priyamkr91/','linkedin','LinkedIn','Connect with me')
    ])]
};
cases.forEach((c,i) => {
  files[c.id]=['Case '+String(i+1).padStart(2,'0')+' / '+cases.length,c.title,()=>casePage(c,i),'work'];
});
// One starting point per case. The detailed view uses the same samples and run history.
const guides={
  memory:{
    question:'Why is the app using more memory?',
    problem:'No one joined the call, yet the app reserved 40 MB more memory in just one hour.',
    try:'Run the same one-hour test on the updated app. The simulation shows the result right away.',
    action:'Test the updated app', run:1,
    metric:'Extra memory after one hour',initial:'Original app',
    variants:['Updated app','During a call','Same settings'],
    results:[
      ['Memory growth slowed','The increase dropped from 40 MB to 6 MB. The update helped in this test. I’d leave the app open longer to check if memory use settles.'],
      ['Growth barely changed','The app reserved 39 MB more during a call and 40 MB more while idle. I’d test both situations on the new version.'],
      ['The problem happened again','The app reserved 41 MB more, close to the original 40 MB. I’d compare the updated app next.']
    ]
  },
  meeting:{
    question:'Why does Web 2 show “No return feed”?',
    problem:'Each guest needs a channel to receive audio from the studio. Web 2 has no channel assigned.',
    try:'Channel 01 is free. Assign it to Web 2 and check that the other guests keep their channels.',
    action:'Assign Channel 01 and apply',run:1,
    metric:'Guest audio channels',
    results:[
      ['Web 2 now has Channel 01','The other three guests kept their channels. This checks the saved settings. I’d listen on the guest’s device next to confirm the sound.'],
      ['Channel 00 is taken','Web 1 already uses Channel 00, so Web 2 cannot select it. Channel 01 is still free.'],
      ['The change was undone','Revert removed the unsaved selection. Web 2 still has no assigned channel.']
    ]
  },
  copy:{
    question:'Is the news time correct?',
    problem:'The news now starts at 9:30 AM.',
    try:'Copy the schedule again to check the fix.',
    action:'Test the fix',run:1,
    results:[['The times match','The copy now shows 9:30 AM. The other shows kept their times.']]
  }
};
function scheduleView(run){
  const {news,correct}=checkSchedule(run);
  return `<div class="news-times ${correct?'correct':'early'}">
    <div><span>Original</span><time>${news.current}</time></div>
    ${icon('arrow')}
    <div><span>Copy</span><time>${news.copy}</time></div>
  </div>`;
}
function scheduleDetails(){
  return `<details class="advanced schedule-help">
    <summary>How the test works</summary>
    <ol>
      <li>Copy the TV schedule to a second database.</li>
      <li>Change the news time in the original and copy it again.</li>
      <li>Check that only the news time changed.</li>
    </ol>
    <p>Both schedules can list three shows even when one time is wrong.</p>
    <button type="button" id="viewReport">${icon('paper')} View test report</button>
  </details>`;
}
function scheduleReport(lab,state){
  const {news,correct,othersUnchanged}=checkSchedule(state.active);
  const lines=['TV SCHEDULE · SIMULATED DATA','',
    'The news moved from '+news.old+' to '+news.current+'.',
    'Before the fix, the copy still showed '+news.old+'.',
    state.active?'After the fix, the copy shows '+news.copy+'.':'The fix has not been tested yet.',
    othersUnchanged?'Sports and Weather kept their times.':'Another show changed.',
    '',correct?'Pass — The times match.':'Fail — The copy has the wrong time.'];
  if(state.notes.trim())lines.push('','Notes',state.notes.trim());
  return lines.join('\n');
}
function easyChart(id,run){
  const g=guides[id], label=g.variants?.[run-1];
  if(id==='copy')return scheduleView(run);
  const head='<b class="metric-title">'+g.metric+'</b>';
  if(id==='meeting')return head+meetingList(run);
  const series=[0,...(run?[run]:[])].map(n=>traceFor(id,n).main);
  const line=values=>values.map((v,i)=>(i?'L':'M')+(i*35+10)+' '+(110-v*2.3).toFixed(1)).join(' ');
  return head+'<div class="memory-keys">'+series.map((values,i)=>
    '<div><span>'+(i?label:g.initial)+'</span><strong>+'+values.at(-1)+' MB</strong></div>').join('')+'</div>'+
    '<svg class="trend" viewBox="0 0 440 120" aria-hidden="true">'+
    '<path class="rules" d="M10 18H430 M10 64H430 M10 110H430"/>'+
    series.map((values,i)=>'<g class="trend-'+i+'"><path d="'+line(values)+'"/><circle cx="430" cy="'+(110-values.at(-1)*2.3)+'" r="5"/></g>').join('')+
    '</svg><div class="axis-caption"><span>Start</span><span>30 min</span><span>1 hour</span></div>';
}
function guideContent(lab,state){
  const guide=guides[lab.id],n=state.active;
  const next=labs[labs.indexOf(lab)+1];
  const [title,explain]=n?guide.results[n-1]:[lab.id==='copy'?'The copy is 30 minutes early':'Try this',guide.try];
  const advance=next?'<a class="run" href="'+labLink(next.id)+'">Next test · '+next.short+icon('arrow')+'</a>':
    '<a class="run" href="#work">See my case studies '+icon('arrow')+'</a>';
  return '<div class="easy-viz">'+easyChart(lab.id,n)+'</div>'+
    '<div class="prompt"><div class="hint-title">'+icon(n?'check':'play')+title+'</div><p>'+explain+'</p>'+
    (n?advance:'<button type="button" class="run" id="testNow">'+guide.action+icon('arrow')+'</button>')+'</div>';
}
const labState = new Map();
function labPage(lab){
  const g=guides[lab.id];
  return `<div class="lab-head">
    <h2>${icon('flask')}QA Lab</h2>
    <nav aria-label="Investigations">${labs.map(item=>`<a href="${labLink(item.id)}" ${item.id===lab.id?'aria-current="page"':''}>${icon(item.icon)}${item.short}</a>`).join('')}</nav>
  </div>
  <section class="lab-main" aria-label="${g.question}">
    <div class="lab-title"><h3>${g.question}</h3></div>
    <p class="problem">${g.problem}</p>
    <div class="walkthrough" aria-live="polite" aria-atomic="true" tabindex="-1"></div>
    <div class="guide-footer">
      <button type="button" id="restartLab" hidden>${icon('refresh')} Start over</button>
      <a href="#${lab.related}">Read related case ${icon('arrow')}</a>
    </div>
    ${lab.id==='copy'?scheduleDetails():`<details class="advanced">
    <summary>Technical details</summary>
    <p class="lab-scope">${lab.scope}</p>
    <div class="lab-grid">
      <section class="instrument" aria-label="Evidence viewer"></section>
      <section class="experiment" aria-label="Controlled comparison">
        <div class="lab-cap">${icon('tools')} Try another test</div>
        <p class="lab-question">${lab.question}</p>
        <label for="variant">Choose a change</label>
        <div class="selector"><select id="variant">${lab.options.map(([title],i)=>`<option value="${i+1}">${title}</option>`).join('')}</select>${icon('down')}</div>
        <p id="plan"></p>
        <button class="run" type="button">Run comparison ${icon('arrow')}</button>
      </section>
    </div>
    <section class="verdict" aria-live="polite" aria-atomic="true"></section>
    <div class="lab-bottom">
      <details class="method"><summary>Steps and measurements</summary><div class="method-body"></div></details>
      <div class="lab-actions"><button type="button" id="viewReport">${icon('paper')} QA report</button></div>
    </div>
    </details>`}
  </section>
  <dialog id="report" aria-labelledby="reportTitle"><div class="report-head"><h3 id="reportTitle">${lab.id==='copy'?'Test report':'Investigation report'}</h3><button aria-label="Close report" type="button" id="dismissReport">${icon('close')}</button></div>
    <p>Simulated data · ${lab.ref}</p><pre id="reportBody"></pre>
    <label for="notes">${lab.id==='copy'?'Notes (optional)':'Your investigation notes'}</label>
    <textarea id="notes" rows="3" placeholder="What would you check next?"></textarea>
    <div class="report-actions"><button type="button" id="copyReport">Copy report</button><button type="button" class="run" id="saveReport">Save .txt</button></div>
    <p id="reportStatus" role="status"></p>
  </dialog>`;
}
labs.forEach(lab=>{
  files[labLink(lab.id).slice(1)]=['05','QA Lab · '+lab.short,()=>labPage(lab)];
});
function newLabState(id){
  return {selected:guides[id].run,active:0,pin:id==='memory'?12:0,runs:[],notes:''};
}
function describeRun(lab,run){return run?lab.options[run-1][0]:lab.baseline}
function traceChart(lab,state){
  const t=traceFor(lab.id,0), other=state.active?traceFor(lab.id,state.active):null;
  const lines=[t.main,t.secondary],names=[...t.labels];
  if(other){lines.push(other.main);names.push('Retest '+t.labels[0].toLowerCase())}
  const x=i=>i/(t.main.length-1)*488+42,y=n=>167-140*n/lab.scale;
  const path=values=>values.map((n,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(n).toFixed(1)).join(' ');
  const ticks=[0,10,20,30,40,50];
  const labels=[0,2,4,6,8,10,12];
  const grid=ticks.map(n=>`<path class="grid" d="M42 ${y(n)}H530"/><text x="32" y="${y(n)+5}" text-anchor="end">${n}</text>`).join('');
  const axis=labels.map(i=>`<text x="${x(i)}" y="190" text-anchor="middle">${t.x[i]}</text>`).join('');
  return `<div class="graph-title"><b>${lab.metric} (${lab.unit})</b><span>Time (min)</span></div>
    <div class="legend">${names.map((name,i)=>`<span class="series-${i}">${name}</span>`).join('')}</div>
    <div class="chart-area">
      <svg class="trace" viewBox="0 0 552 202" aria-hidden="true">
        <defs><linearGradient id="trace-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#cdf86c" stop-opacity=".18"/><stop offset="1" stop-color="#cdf86c" stop-opacity="0"/></linearGradient></defs>
        ${grid}${axis}
        <path d="${path(t.main)} L530 167H42Z" fill="url(#trace-fill)"/>
        ${lines.map((values,i)=>`<path class="series-${i} plot" d="${path(values)}"/>`).join('')}
        <g id="markers"></g>
      </svg>
      <input type="range" aria-label="Inspect measurement" min="0" max="${t.main.length-1}" value="${state.pin}" id="pinTime">
    </div>
    <div class="sample-values" id="sampleValues"></div>`;
}
function positionSample(lab,state) {
  const i=state.pin, b=traceFor(lab.id,0), sample=traceFor(lab.id,state.active);
  const x=i/(b.main.length-1)*488+42,y=n=>167-140*n/lab.scale;
  const series=[b.main[i],b.secondary[i]];
  if(state.active)series.push(sample.main[i]);
  $('#markers').innerHTML=`<path d="M${x} 18V167" class="guide"/>`+
    series.map((n,k)=>`<circle class="series-${k}" cx="${x}" cy="${y(n)}" r="${6-k*.75}"/>`).join('');
  const at=b.x[i]+' '+lab.axis;
  const readings=series.map((n,k)=>(b.labels[k]||'Retest')+' '+n+' '+lab.unit);
  $('#pinTime').setAttribute('aria-valuetext',at+', '+readings.join(', '));
  $('#sampleValues').innerHTML=`<b>${at}</b>`+readings.map((s,k)=>`<span class="series-${k}">${s}</span>`).join('');
}
function meetingRows(run){
  const {channels}=meetingRun(run);
  return [['Guest window','Saved channel'],...channels.map((ch,i)=>['Web '+(i+1),ch===null?'Not assigned':'Channel '+ch])];
}
function meetingList(run){
  return '<div class="meeting-lines">'+meetingRows(run).slice(1).map(([name,val],i)=>
    '<div class="meeting-item'+(i===1?(run===1?' target-guest assigned':' target-guest'):'')+'"><span>'+name+'</span><b>'+val+'</b></div>').join('')+'</div>';
}
function meetingPanel(state){
  return '<div class="graph-title"><b>Saved channels</b><span>LiveKit</span></div>'+
    meetingList(state.active)+'<p class="table-help">Compare the saved return channel for each guest. The simulation does not play a live audio feed.</p>';
}
function selectedEvidence(lab,state){
  if(lab.id==='meeting')return meetingRows(state.active).map(row=>row.join(' | ')).join('\n');
  const original=traceFor(lab.id,0);
  const summary=[original.headers.join(' | '),'Baseline · '+original.rows[state.pin].join(' | ')];
  if(state.active)summary.push('Retest · '+traceFor(lab.id,state.active).rows[state.pin].join(' | '));
  return summary.join('\n');
}
function evidenceLines(id,run){
  if(id==='meeting')return meetingRows(run);
  const t=traceFor(id,run);
  return [t.headers,...t.rows];
}
function reportText(lab,state){
  if(lab.id==='copy')return scheduleReport(lab,state);
  const sections=['QA INVESTIGATION · '+lab.ref+' · SIMULATED DATA', lab.title,lab.scope,
    guides[lab.id].question, guides[lab.id].problem,
    ...(state.active?['What happened\n'+guides[lab.id].results[state.active-1].join('\n')]:[]),
    'Question\n'+lab.question,'Expected behaviour\n'+lab.expected,'Reproduction\n'+lab.procedure,
    'Selected evidence · '+describeRun(lab,state.active)+'\n'+selectedEvidence(lab,state)];
  for (const run of [0,...state.runs]){
    const result=assessment(lab.id,run);
    sections.push((run?'Retest':'Baseline')+' — '+describeRun(lab,run)+'\n'+(run?lab.options[run-1][1]+'\n':'')+result.finding);
  }
  sections.push('Recommended next step · '+describeRun(lab,state.active)+'\n'+assessment(lab.id,state.active).next);
  if(state.notes.trim())sections.push('Investigation notes\n'+state.notes.trim());
  for (const run of [0,...state.runs]){
    sections.push('Evidence · '+describeRun(lab,run)+'\n'+evidenceLines(lab.id,run).map(row=>row.join(' | ')).join('\n'));
  }
  return sections.join('\n\n');
}
function initLab(id){
  const lab=labs.find(item=>item.id===id);
  if (!labState.has(id)) labState.set(id,newLabState(id));
  const state=labState.get(id), select=$('#variant'),runButton=$('.experiment .run');
  const dialog=$('#report');
  function plan(){
    select.value=String(state.selected);
    $('#plan').textContent=lab.options[state.selected-1][1];
    runButton.disabled=state.selected===state.active;
    runButton.innerHTML=(runButton.disabled?'Showing comparison '+icon('check'):'Run comparison '+icon('arrow'));
  }
  function compare(n,guided=false){
    state.selected=n;
    state.active=n;
    if(!state.runs.includes(n))state.runs.push(n);
    render();
    chime([520,690]);
    const result=$(guided?'.walkthrough':'.verdict');
    if(guided)result.focus({preventScroll:true});
    animate(result,[{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],245);
    result.scrollIntoView({block:'nearest'});
  }
  function render(){
    $('.walkthrough').innerHTML=guideContent(lab,state);
    $('#restartLab').hidden=!state.active&&!state.runs.length;
    if($('#testNow'))$('#testNow').onclick=()=>compare(guides[id].run,true);
    if(id==='copy')return;
    const base=assessment(id,0), result=assessment(id,state.active);
    const title=describeRun(lab,state.active);
    $('.instrument').innerHTML=id==='meeting'?meetingPanel(state):traceChart(lab,state);
    if(id==='memory'){
      const pin=$('#pinTime');
      pin.oninput=()=>{state.pin=Number(pin.value);positionSample(lab,state)};
      const chart=$('.trace');
      const inspect=e=>{
        const box=chart.getBoundingClientRect();
        const ratio=((e.clientX-box.left)*552/box.width-42)/488;
        pin.value=Math.round(Math.max(0,Math.min(1,ratio))*Number(pin.max));
        if(state.pin!==Number(pin.value))pin.oninput();
      };
      chart.onclick=inspect;
      chart.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        chart.setPointerCapture(e.pointerId);
        inspect(e);
      };
      chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))inspect(e)};
      positionSample(lab,state);
    }
    $('.verdict').innerHTML=`<div class="measure"><span>${base.label}</span><b>${state.active?'<span>'+base.score+'</span>'+icon('arrow'):''}${result.score}</b></div>
      <div><b>${state.active?'Retest':'Baseline'} · ${title}</b><p>${result.finding} ${result.next}</p></div>`;
    const evidence=$('.method-body');
    evidence.innerHTML=`<h4>Expected behaviour</h4><p>${lab.expected}</p>
      <h4>Reproduction</h4><p>${lab.procedure}</p>
      <h4>Captured runs</h4>
      <div class="runs">${[0,...state.runs].map(n=>`<button type="button" data-replay="${n}" aria-pressed="${state.active===n}">${describeRun(lab,n)} · ${assessment(id,n).score}</button>`).join('')}</div>
      <h4>${title}</h4><div class="evidence-scroll" tabindex="0" role="region" aria-label="Recorded measurements">
      <table>${evidenceLines(id,state.active).map((row,i)=>'<tr>'+row.map(value=>i?'<td>'+value+'</td>':'<th scope="col">'+value+'</th>').join('')+'</tr>').join('')}</table></div>
      <p class="disclaimer">These are simulated traces for review. No live process, video feed or database is connected.</p>`;
    evidence.querySelectorAll('button').forEach(button=>button.onclick=()=>{
      state.active=Number(button.dataset.replay);
      state.selected=state.active||guides[id].run;
      render();
      $('.instrument').scrollIntoView({block:'nearest'});
      evidence.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    });
    plan();
  }
  if(id!=='copy'){
    select.onchange=()=>{state.selected=Number(select.value);plan()};
    runButton.onclick=()=>compare(state.selected);
  }
  $('#restartLab').onclick=()=>{
    const notes=state.notes;
    Object.assign(state,newLabState(id),{notes});
    $('.advanced').open=false;
    if($('.method'))$('.method').open=false;
    render();chime([415]);
    $('#testNow').focus({preventScroll:true});
    $('#book').scrollIntoView({block:'nearest'});
  };
  $('#notes').value=state.notes;
  $('#notes').oninput=e=>{state.notes=e.target.value;$('#reportStatus').textContent=''};
  $('#viewReport').onclick=()=>{
    $('#reportBody').textContent=reportText(lab,{...state,notes:''});
    $('#reportBody').scrollTop=0;
    $('#reportStatus').textContent='';
    dialog.showModal();
    document.documentElement.classList.remove('mouse');
    chime([570]);
  };
  $('#dismissReport').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{if(dialog.isConnected)$('#viewReport').focus({preventScroll:true})});
  $('#copyReport').onclick=async()=>{
    const status=$('#reportStatus');
    try{await navigator.clipboard.writeText(reportText(lab,state));status.textContent='Report copied.'}
    catch{status.textContent='Clipboard unavailable. Use Save .txt to keep the report.'}
  };
  $('#saveReport').onclick=()=>{
    const url=URL.createObjectURL(new Blob([reportText(lab,state)+'\n'],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url; link.download='QA-'+lab.ref+'-simulation.txt';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  render();
}

function filterStudies() {
  const buttons = document.querySelectorAll('.filter');
  const rows = document.querySelectorAll('#page .file');
  function filter(tag) {
    selectedTag = tag;
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.textContent===tag)));
    let total = 0;
    rows.forEach((row,i) => {
      row.hidden = tag!=='All' && cases[i].category!==tag;
      if (!row.hidden) total++;
    });
    $('#count').textContent = total+(total===1?' case':' cases')+' shown';
  }
  buttons.forEach(button => button.onclick = () => filter(button.textContent));
  filter(selectedTag);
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
// Keep the route back on this history entry. A shared case URL stays independent.
let entry=null, pendingEntry=null, lastToolkit=null;
const labPages=new Set(labs.map(lab=>labLink(lab.id).slice(1)));
function saveEntry(data){
  entry=data;
  try { history.replaceState({...history.state,folio:data},'') } catch {}
}
function enterView(name){
  const arriving=pendingEntry;
  pendingEntry=null;
  if(arriving?.name===name)saveEntry(arriving);
  else if(history.state?.folio?.name===name)entry=history.state.folio;
  else entry={name,...(name==='toolkit' && lastToolkit?{snapshot:lastToolkit}:{})};
}
function rememberView(link){
  const snapshot={
    expanded:[...page.querySelectorAll('details')].map(item=>item.open),
    top:page.scrollTop, y:window.scrollY,
    source:[...page.querySelectorAll('a')].indexOf(link)
  };
  if(view==='work')snapshot.tag=selectedTag;
  if(view==='toolkit')lastToolkit=snapshot;
  saveEntry({...entry,snapshot});
  return entry;
}
function restoreView(snapshot,ticket){
  page.querySelectorAll('details').forEach((item,i)=>item.open=!!snapshot.expanded[i]);
  const restore=()=>{
    if(ticket!==revision)return;
    page.scrollTop=snapshot.top;
    window.scrollTo(0,snapshot.y);
  };
  const target=page.querySelectorAll('a')[snapshot.source]||page.querySelector('h2');
  if(target.tagName==='H2')target.tabIndex=-1;
  target.focus({preventScroll:true});
  restore();
  requestAnimationFrame(restore);
}
function labOrigin(item){
  if(labPages.has(item?.name))return item;
  if(labPages.has(item?.back?.name))return item.back;
  if(item?.back?.name==='work' && labPages.has(item.back.back?.name))return item.back.back;
  return null;
}
function updateShortcuts(){
  const origin=labOrigin(entry);
  for(const link of document.querySelectorAll('.qa-shortcut')){
    link.href='#'+(origin?.name||'lab');
    if(labPages.has(view))link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link||event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  const name=link.hash.slice(1);
  if(name===view)return;
  pendingEntry=null;
  const isCase=files[name]?.[3]==='work';
  if(entry?.back && (link.id==='return'||(link.matches('.qa-shortcut')&&name===entry.back.name))){
    // Only traverse history if the previous entry really is this parent.
    if(entry.direct && history.state?.folio?.direct && history.length>1){
      event.preventDefault();
      history.back();
    }else pendingEntry={...entry.back,direct:false};
  }else if(view==='toolkit'){
    const back=rememberView(link);
    if(link.matches('.skill .try'))pendingEntry={name,back,direct:true};
  }else if(labPages.has(view) && (isCase||name==='work')){
    if(name==='work')selectedTag='All';
    pendingEntry={name,back:rememberView(link),direct:true};
  }else if(view==='work' && entry.back && isCase){
    pendingEntry={name,back:rememberView(link),direct:true};
  }else if(entry?.back && link.closest('.case-nav') && isCase){
    pendingEntry={name,back:entry.back};
  }else if(link.matches('.all-cases') && labOrigin(entry)){
    pendingEntry={name,back:labOrigin(entry)};
  }else if(link.matches('.qa-shortcut') && labOrigin(entry)){
    pendingEntry={...labOrigin(entry),direct:false};
  }
});

async function route(){
  if ($('#report')?.open) $('#report').close();
  const ticket=++revision;
  const previous=view;
  const name=Object.prototype.hasOwnProperty.call(files,query())?query():'cover';
  if(previous===name && !closed.hidden && name==='cover')return;
  toggleMenu(false);
  view=name;
  enterView(name);
  updateShortcuts();
  if(name==='work' && entry.snapshot?.tag)selectedTag=entry.snapshot.tag;
  const group = files[name]?.[3] || (name.startsWith('lab-') ? 'lab' : name);
  for (const link of menu.querySelectorAll('a')) {
    if (link.hash==='#'+group) link.setAttribute('aria-current',group===name?'page':'location');
    else link.removeAttribute('aria-current');
  }
  if (name==='index' || name==='cover') selectedTag='All';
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
  const backTo=entry.back?.name||parent||'index';
  $('#return').href='#'+backTo;
  $('#return span').textContent=labPages.has(backTo)?'QA Lab':backTo==='index'?'All files':files[backTo][1];
  $('#ref').textContent=name==='index'?'File index':parent?number:'File / '+number;
  book.classList.toggle('lab-mode',group==='lab');
  page.dataset.type = parent?'case':group;
  if (group==='lab') $('#ref').textContent='Simulated data';
  page.innerHTML=(group==='lab'?'':heading(title))+render();
  page.scrollTop=0;
  if($('#copy'))$('#copy').onclick=copyEmail;
  if (name==='work') filterStudies();
  if(name==='augmented')setupComparison();
  if (parent) $('.all-cases').onclick = () => {selectedTag='All'};
  if (group==='lab') initLab(name==='lab'?'memory':name.slice(4));
  if(opening||first)animate(book,[{opacity:0,transform:'perspective(1100px) rotateX(12deg) rotate(-2deg) scale(.83)'},{opacity:1,transform:'none'}],440);
  animate(page,[{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],245);
  page.querySelectorAll('.file').forEach((a,i)=>animate(a,[{opacity:0,transform:'translateY(13px)'},{opacity:1,transform:'none'}],280,60+i*45));
  if(entry.snapshot)restoreView(entry.snapshot,ticket);
  else if(!first){const titleEl=page.querySelector('h2');titleEl.tabIndex=-1;titleEl.focus({preventScroll:true})}
}
window.addEventListener('hashchange',route);
window.addEventListener('keydown',e=>{
  if (e.key!=='Escape' || $('#report')?.open) return;
  if (!menu.hidden) { toggleMenu(false);browse.focus();return }
  if(entry?.back){$('#return').click();return}
  if (view!=='cover') location.hash=files[view][3]||(view==='index'?'cover':'index');
});
route();

// A soft highlight follows the pointer across the folder.
const coverLink = $('#open');
coverLink.addEventListener('pointermove',e=>{
  if (motion.matches || e.pointerType!=='mouse' || !mouse.matches) return;
  const rect=coverLink.getBoundingClientRect();
  coverLink.style.setProperty('--glow-x',100*(e.clientX-rect.left)/rect.width+'%');
  coverLink.style.setProperty('--glow-y',100*(e.clientY-rect.top)/rect.height+'%');
},{passive:true});

const cursor=$('.cursor'), mouse=matchMedia('(hover:hover) and (pointer:fine)');
let lastDot=0;
function hideCursor(){root.classList.remove('mouse')}
document.addEventListener('pointermove',e=>{
  if($('#report')?.open||e.pointerType!=='mouse'||motion.matches||!mouse.matches)return hideCursor();
  root.classList.add('mouse');
  cursor.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
  cursor.classList.toggle('aim',!!e.target.closest('a,button,summary'));
  if(e.timeStamp-lastDot>54){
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
