const pages=[...document.querySelectorAll('.page')], nav=[...document.querySelectorAll('[data-page]')], crumb=document.getElementById('crumb');
const PAGE_FILES={home:'index.html',learn:'courses.html',lesson:'lesson.html',practice:'practice.html',test:'test.html',games:'games.html',progress:'progress.html',review:'review.html',settings:'settings.html'};
function go(page){setTypingLock(false);if(!document.getElementById('page-'+page)){let f=PAGE_FILES[page];if(f){window.location.href=f;}return;}pages.forEach(p=>p.classList.toggle('active',p.id==='page-'+page));nav.forEach(n=>n.classList.toggle('active',n.dataset.page===page));const active=nav.find(n=>n.dataset.page===page);if(crumb)crumb.textContent=active?active.textContent.trim():({lesson:'Lesson 01'}[page]||page);setSidebar(false);window.scrollTo({top:0,behavior:'smooth'});}
function setTypingLock(on){var m=document.querySelector('.main-area');if(m)m.classList.toggle('typing-locked',!!on)}
/* sidebar links are real page links now — the browser navigates */
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
function setSidebar(open){let sb=document.getElementById('sidebar');if(window.innerWidth<=720){sb.classList.toggle('open',open);document.getElementById('sidebarScrim').hidden=!open;}else{document.body.classList.toggle('sidebar-hidden',!open);document.getElementById('sidebarScrim').hidden=true;sb.classList.remove('open');}document.getElementById('menuBtn').setAttribute('aria-expanded',open?'true':'false');}
function isSidebarOpen(){return window.innerWidth<=720?document.getElementById('sidebar').classList.contains('open'):!document.body.classList.contains('sidebar-hidden');}

function hideControls(){document.body.classList.add('controls-hidden');setSidebar(false);let f=document.getElementById('showControlsFab');if(f)f.hidden=false;if(document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});}
function showControls(){document.body.classList.remove('controls-hidden');document.body.classList.remove('sidebar-hidden');let f=document.getElementById('showControlsFab');if(f)f.hidden=true;}
document.getElementById('hideTopbar').addEventListener('click',hideControls);
document.getElementById('showControlsFab').addEventListener('click',showControls);
document.getElementById('menuBtn').addEventListener('click',()=>{showControls();setSidebar(!isSidebarOpen())});
document.getElementById('sidebarClose').addEventListener('click',()=>setSidebar(false));
document.getElementById('sidebarScrim').addEventListener('click',()=>setSidebar(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')setSidebar(false)});
const toast=document.getElementById('toast');function notify(s){toast.textContent=s;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)}
const prompt='asdf jkl; asdf jkl; dad sad lad ask fall flask';
const practiceInput=document.getElementById('practiceInput');let practiceStart=0,practiceTimer=null,practiceLastSec=-1,practiceLastKey=null;let practiceAccepted='',practiceTotalKeys=0,practiceMistakes=0;let testAccepted='',testTotalKeys=0,testMistakes=0;
const practicePromptEl=document.getElementById('practicePrompt');
function buildPrompt(el,text){el.textContent='';[...text].forEach(ch=>{let s=document.createElement('span');s.className='tc';s.textContent=ch===' '?'\u00a0':ch;el.appendChild(s)})}
if(practicePromptEl)buildPrompt(practicePromptEl,prompt);
function paintPrompt(el,text,typed){let spans=el.children;for(let i=0;i<spans.length;i++){let want=i<typed.length?(typed[i]===text[i]?'ok':'bad'):(i===typed.length?'cur':'');if(spans[i].dataset.st!==want){spans[i].dataset.st=want;spans[i].className='tc'+(want?' '+want:'')}}}
function updateUpcoming(){let el=document.getElementById('upcomingWords');if(!el||!practiceInput)return;let words=prompt.split(' ');let done=practiceInput.value.split(' ').length-1;el.innerHTML=words.slice(Math.max(0,done),Math.max(0,done)+8).map((w,i)=>'<span class="uw'+(i===0?' next':'')+'">'+w+'</span>').join(' ')}
function metrics(input,prefix){let typed=input.value, correct=0;for(let i=0;i<Math.min(typed.length,prompt.length);i++)if(typed[i]===prompt[i])correct++;let accuracy=typed.length?Math.round(correct/typed.length*100):100;let elapsed=Math.max(1,(Date.now()-(practiceStart||Date.now()))/60000);let wpm=Math.round((typed.length/5)/elapsed);return {typed,correct,accuracy,wpm};}
function updatePractice(){let m=metrics(practiceInput);paintPrompt(practicePromptEl,prompt,m.typed);updateUpcoming();let next=prompt[practiceInput.value.length];let key=next?[...document.querySelectorAll('#visualKeyboard kbd')].find(k=>k.textContent===next.toUpperCase()):null;if(practiceLastKey&&practiceLastKey!==key)practiceLastKey.style.outline='';if(key){key.style.outline='2px solid #c2410c';practiceLastKey=key}document.getElementById('practiceWpm').textContent=m.wpm;let accShown=practiceTotalKeys?Math.round((practiceTotalKeys-practiceMistakes)/practiceTotalKeys*100):m.accuracy;document.getElementById('practiceAccuracy').textContent=accShown+'%';document.getElementById('practiceProgress').textContent=Math.min(100,Math.round(m.typed.length/prompt.length*100))+'%';let secs=practiceStart?Math.floor((Date.now()-practiceStart)/1000):0;if(secs!==practiceLastSec){practiceLastSec=secs;document.getElementById('practiceTime').textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0')}document.getElementById('practiceFeedback').textContent=m.typed.length?('Keep a steady rhythm — accuracy '+accShown+'%.'):'Click the typing area to begin.';}
if(practiceInput){practiceInput.addEventListener('input',()=>{
let _val=practiceInput.value;
if(_val.length<practiceAccepted.length){practiceAccepted=_val;}
else if(_val.length>practiceAccepted.length){
  practiceTotalKeys++;
  let _new=_val[_val.length-1], _exp=prompt[practiceAccepted.length];
  if(_new!==_exp){
    practiceMistakes++;
    practiceInput.value=practiceAccepted;
    try{practiceInput.setSelectionRange(practiceAccepted.length,practiceAccepted.length)}catch(e){}
    if(navigator.vibrate)try{navigator.vibrate(50)}catch(e){}
    let _sp=practicePromptEl.children;
    if(_sp[practiceAccepted.length])_sp[practiceAccepted.length].className='tc bad';
    document.getElementById('practiceFeedback').textContent='Galat key — sahi key type karo, tabhi aage badhoge.';
    let _acc=practiceTotalKeys?Math.round((practiceTotalKeys-practiceMistakes)/practiceTotalKeys*100):100;
    document.getElementById('practiceAccuracy').textContent=_acc+'%';
    return;
  }
  practiceAccepted=_val;
}
if(!practiceStart){practiceStart=Date.now();setTypingLock(true);if(practiceTimer)clearInterval(practiceTimer);practiceTimer=setInterval(updatePractice,500)}updatePractice();let typed=practiceInput.value;if(typed.length&&typed[typed.length-1]!==prompt[typed.length-1]&&navigator.vibrate)try{navigator.vibrate(35)}catch(e){}if(practiceInput.value.length>=prompt.length){setTypingLock(false);if(practiceTimer){clearInterval(practiceTimer);practiceTimer=null}try{saveSession(metrics(practiceInput),'Practice')}catch(e){}notify('Practice completed — well done!')}});}
let _rp=document.getElementById('resetPractice');if(_rp)_rp.addEventListener('click',()=>{setTypingLock(false);practiceAccepted='';practiceTotalKeys=0;practiceMistakes=0;practiceInput.value='';practiceStart=0;practiceLastSec=-1;if(practiceTimer){clearInterval(practiceTimer);practiceTimer=null}if(practiceLastKey){practiceLastKey.style.outline='';practiceLastKey=null}paintPrompt(practicePromptEl,prompt,'');updateUpcoming();document.querySelectorAll('#visualKeyboard kbd').forEach(k=>k.style.outline='');updatePractice();notify('Practice restarted')});
let sessions=JSON.parse(localStorage.getItem('catversSessions')||'[]');
function saveSession(m,type){if(!m.typed||sessions.some(s=>s.id===window.lastSavedId))return;let item={id:Date.now(),type,wpm:m.wpm,accuracy:m.accuracy,chars:m.typed.length,date:new Date().toLocaleDateString()};sessions.unshift(item);sessions=sessions.slice(0,30);window.lastSavedId=item.id;localStorage.setItem('catversSessions',JSON.stringify(sessions));renderHistory();}
function renderHistory(){let list=document.getElementById('historyList');if(!list)return;if(!sessions.length){list.textContent='No sessions yet. Complete a practice or typing test to see your history here.';return}list.innerHTML=sessions.map(s=>`<div class="setting-row"><div><b>${s.type}</b><small>${s.date} · ${s.chars} characters</small></div><strong>${s.wpm} WPM · ${s.accuracy}%</strong></div>`).join('');let best=Math.max(...sessions.map(s=>s.wpm));let avg=Math.round(sessions.reduce((a,s)=>a+s.accuracy,0)/sessions.length);document.getElementById('bestWpm').innerHTML=best+' <small>WPM</small>';document.getElementById('avgAcc').innerHTML=avg+' <small>%</small>';document.getElementById('sessions').textContent=sessions.length;document.getElementById('characters').textContent=sessions.reduce((a,s)=>a+s.chars,0)}
renderHistory();if(practiceInput)updatePractice();
let duration=60;document.querySelectorAll('.duration').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.duration').forEach(x=>x.classList.remove('active'));b.classList.add('active');duration=Number(b.dataset.seconds)}));
const passage='Learning a new skill takes patience and practice. Good typing is not only about speed. It is about accuracy, rhythm, and staying relaxed. With a little practice each day, your fingers will begin to find the keys naturally.';
let testTimer=null,testStarted=0,testRemaining=60;
const testInput=document.getElementById('testInput');
function startTest(){testAccepted='';testTotalKeys=0;testMistakes=0;document.getElementById('testIdle').hidden=true;document.getElementById('testResult').hidden=true;document.getElementById('testLive').hidden=false;buildPrompt(document.getElementById('testPrompt'),passage);testInput.value='';testInput.disabled=false;testRemaining=duration;testStarted=0;if(testTimer){clearInterval(testTimer);testTimer=null}document.getElementById('testClock').textContent=formatTime(testRemaining);testInput.focus()}
function formatTime(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
let _st=document.getElementById('startTest');if(_st)_st.addEventListener('click',startTest);
if(testInput){testInput.addEventListener('input',()=>{
let _v=testInput.value;
if(_v.length<testAccepted.length){testAccepted=_v;}
else if(_v.length>testAccepted.length){
  testTotalKeys++;
  let _n=_v[_v.length-1], _e=passage[testAccepted.length];
  if(_n!==_e){
    testMistakes++;
    testInput.value=testAccepted;
    try{testInput.setSelectionRange(testAccepted.length,testAccepted.length)}catch(e){}
    if(navigator.vibrate)try{navigator.vibrate(50)}catch(e){}
    return;
  }
  testAccepted=_v;
}
if(!testStarted)setTypingLock(true);paintPrompt(document.getElementById('testPrompt'),passage,testInput.value);if(!testStarted){testStarted=Date.now();if(testTimer)clearInterval(testTimer);testTimer=setInterval(()=>{if(!testStarted)return;let elapsed=Math.floor((Date.now()-testStarted)/1000);testRemaining=Math.max(0,duration-elapsed);document.getElementById('testClock').textContent=formatTime(testRemaining);if(!testRemaining)finishTest()},250)}});}
function finishTest(){setTypingLock(false);if(testTimer){clearInterval(testTimer);testTimer=null}testStarted=0;testInput.disabled=true;let val=testInput.value,correct=0;for(let i=0;i<Math.min(val.length,passage.length);i++)if(val[i]===passage[i])correct++;let acc=testTotalKeys?Math.round((testTotalKeys-testMistakes)/testTotalKeys*100):(val.length?Math.round(correct/val.length*100):0);let mins=Math.max(1,(Date.now()-(testStarted||Date.now()))/60000);let wpm=Math.round(val.length/5/mins);document.getElementById('testLive').hidden=true;let result=document.getElementById('testResult');result.hidden=false;result.innerHTML=`<div class="eyebrow">TEST COMPLETE</div><h2 style="font:800 27px Manrope;margin:10px 0">Your result</h2><div class="preview-stats"><span><b>${wpm}</b><small>WPM</small></span><span><b>${acc}%</b><small>Accuracy</small></span><span><b>${val.length}</b><small>Characters</small></span></div><p class="muted">This is a demonstration result. Complete more tests to track your improvement.</p><button class="btn btn-primary" id="againTest">Try again →</button>`;saveSession({typed:val,wpm,accuracy:acc},'Typing test');document.getElementById('againTest').addEventListener('click',startTest)}
let _ft=document.getElementById('finishTest');if(_ft)_ft.addEventListener('click',finishTest);
document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>{document.getElementById('gameDemo').hidden=false;document.getElementById('gameTitle').textContent=b.dataset.game;document.getElementById('gameInstruction').textContent=b.dataset.game==='Key Pop'?'Press the highlighted key on your physical keyboard.':b.dataset.game==='Word Sprint'?'Type the word shown below, then press Enter.':'Type the letter shown before your next round.';newGameTarget();document.getElementById('gameDemo').scrollIntoView({behavior:'smooth',block:'center'})}));
let _cg=document.getElementById('closeGame');if(_cg)_cg.addEventListener('click',()=>document.getElementById('gameDemo').hidden=true);
let gameScore=0,target='F';function newGameTarget(){target='ASDFJKLQWERT'[Math.floor(Math.random()*12)];document.getElementById('gameTarget').textContent=target;document.getElementById('gameScore').textContent=gameScore}
let _nt=document.getElementById('newTarget');if(_nt)_nt.addEventListener('click',newGameTarget);
document.addEventListener('keydown',e=>{if(document.getElementById('gameDemo')&&!document.getElementById('gameDemo').hidden&&e.key.toUpperCase()===target){gameScore++;document.getElementById('gameScore').textContent=gameScore;newGameTarget()}});
function applyTheme(v){document.body.classList.toggle('dark',v==='dark');document.body.classList.toggle('light',v!=='dark');let s=document.getElementById('themeSelect');if(s)s.value=v;let d=document.getElementById('darkModeToggle');if(d)d.checked=(v==='dark');try{localStorage.setItem('catversTheme',v)}catch(e){}}
let _ts=document.getElementById('themeSelect');if(_ts)_ts.addEventListener('change',e=>applyTheme(e.target.value));
let _dm=document.getElementById('darkModeToggle');if(_dm){_dm.checked=document.body.classList.contains('dark');_dm.addEventListener('change',e=>applyTheme(e.target.checked?'dark':'light'));}
try{if(localStorage.getItem('catversThemeV3')!=='1'){localStorage.setItem('catversThemeV3','1');applyTheme('light');}else{applyTheme(localStorage.getItem('catversTheme')||'light');}}catch(e){applyTheme('light');}
let _kt=document.getElementById('keyboardToggle');if(_kt)_kt.addEventListener('change',e=>{let kp=document.querySelector('.keyboard-panel');if(kp)kp.style.display=e.target.checked?'block':'none'});
let _snd=document.getElementById('soundToggle');if(_snd)_snd.addEventListener('change',()=>notify('Sound preference saved for this demo'));

let zoomLevel=Number(localStorage.getItem('catversZoom')||1);
function applyZoom(){document.body.classList.toggle('zoomed-in',zoomLevel>=1.3);document.querySelector('.app-shell').style.zoom=zoomLevel;let l=document.getElementById('zoomLabel');if(l)l.textContent=Math.round(zoomLevel*100)+'%';try{localStorage.setItem('catversZoom',zoomLevel)}catch(e){}}
let _fab=document.getElementById('toolsFab'),_fabDrag=null,_fabMoved=false;
try{let _pos=JSON.parse(localStorage.getItem('catversToolsFabPos')||'null');if(_pos&&_pos.left!=null){_fab.style.left=_pos.left+'px';_fab.style.top=_pos.top+'px';_fab.style.right='auto';_fab.style.bottom='auto';}}catch(e){}
_fab.addEventListener('pointerdown',e=>{e.preventDefault();_fabDrag={x:e.clientX,y:e.clientY,l:_fab.getBoundingClientRect().left,t:_fab.getBoundingClientRect().top,dx:0,dy:0};_fabMoved=false;_fab.style.transition='none';try{_fab.setPointerCapture(e.pointerId)}catch(err){}});
_fab.addEventListener('pointermove',e=>{if(!_fabDrag)return;let dx=e.clientX-_fabDrag.x,dy=e.clientY-_fabDrag.y;if(Math.abs(dx)+Math.abs(dy)>3)_fabMoved=true;if(_fabMoved){_fabDrag.dx=dx;_fabDrag.dy=dy;_fab.style.transform='translate('+dx+'px,'+dy+'px)';}});
_fab.addEventListener('pointerup',e=>{if(_fabDrag&&_fabMoved){let L=Math.max(0,Math.min(window.innerWidth-_fab.offsetWidth,_fabDrag.l+_fabDrag.dx)),T=Math.max(0,Math.min(window.innerHeight-_fab.offsetHeight,_fabDrag.t+_fabDrag.dy));_fab.style.transform='';_fab.style.left=L+'px';_fab.style.top=T+'px';_fab.style.right='auto';_fab.style.bottom='auto';try{localStorage.setItem('catversToolsFabPos',JSON.stringify({left:Math.round(L),top:Math.round(T)}))}catch(err){}}_fabDrag=null;if(!_fabMoved){let p=document.getElementById('toolsPanel');p.hidden=!p.hidden;}});
_fab.addEventListener('pointercancel',()=>{_fab.style.transform='';_fabDrag=null;});

document.getElementById('zoomOut').addEventListener('click',()=>{zoomLevel=Math.max(.7,+(zoomLevel-.1).toFixed(2));applyZoom()});
document.getElementById('zoomIn').addEventListener('click',()=>{zoomLevel=Math.min(1.6,+(zoomLevel+.1).toFixed(2));applyZoom()});
document.getElementById('zoomReset').addEventListener('click',()=>{zoomLevel=1;applyZoom()});
document.getElementById('goFull').addEventListener('click',()=>{if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notify('Fullscreen is not allowed here'))});
document.getElementById('exitFull').addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen()});
document.getElementById('toolsMenu').addEventListener('click',()=>{showControls();setSidebar(!isSidebarOpen());document.getElementById('toolsPanel').hidden=true});

function requestAppFullscreen(){if(!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})}
let _st2=document.getElementById('startTest');if(_st2)_st2.addEventListener('click',requestAppFullscreen);
document.querySelectorAll('[data-go="practice"]').forEach(b=>b.addEventListener('click',requestAppFullscreen));

applyZoom();updateUpcoming();

if(practiceInput)practiceInput.addEventListener('blur',()=>setTypingLock(false));
if(testInput)testInput.addEventListener('blur',()=>setTypingLock(false));

document.addEventListener('click',e=>{let p=document.getElementById('toolsPanel'),f=document.getElementById('toolsFab');if(p&&!p.hidden&&!p.contains(e.target)&&e.target!==f&&!f.contains(e.target))p.hidden=true;});

document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  if(e.key==='F12'||(e.ctrlKey&&e.shiftKey&&['I','J','C'].includes(e.key.toUpperCase()))||(e.ctrlKey&&e.key.toLowerCase()==='u')){e.preventDefault();e.stopPropagation();}
});

document.querySelectorAll('[data-go="lesson"]').forEach(b=>b.addEventListener('click',()=>{try{sessionStorage.setItem('catversLesson','1')}catch(e){}}));

const FIREBASE_CONFIG={apiKey:'AIzaSyD4ndhoMVDbUJm8VbO_G5xYB6k3B5IDVCQ',authDomain:'catype-beaf8.firebaseapp.com',projectId:'catype-beaf8',storageBucket:'catype-beaf8.firebasestorage.app',messagingSenderId:'1075753464661',appId:'1:1075753464661:web:166dee1bd2da06848e35dc'};
function setLoggedIn(user){let b=document.getElementById('googleLoginBtn'),o=document.getElementById('googleLogoutBtn');if(b)b.hidden=!!user;if(o)o.hidden=!user;let n=document.querySelector('.mini-profile b');if(n&&user)n.textContent=user.displayName||user.email||'Learner';let pc=document.querySelector('.profile-name');if(pc&&user)pc.textContent=(user.displayName||user.email||'Learner').split(' ')[0];}
async function initGoogleLogin(){let b=document.getElementById('googleLoginBtn');if(!b)return;if(!FIREBASE_CONFIG.apiKey){b.addEventListener('click',()=>notify('Google login ke liye Firebase config chahiye — apna Firebase config bhejo, main laga dunga.'));return;}
let a=document.createElement('script');a.src='https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js';a.onload=()=>{let c=document.createElement('script');c.src='https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js';c.onload=()=>{firebase.initializeApp(FIREBASE_CONFIG);let auth=firebase.auth();auth.onAuthStateChanged(u=>setLoggedIn(u||null));b.addEventListener('click',async()=>{let p=new firebase.auth.GoogleAuthProvider();try{await auth.signInWithPopup(p);}catch(e){await auth.signInWithRedirect(p);}});let o=document.getElementById('googleLogoutBtn');if(o)o.addEventListener('click',async()=>{await auth.signOut();setLoggedIn(null);notify('Logged out');});};document.head.appendChild(c);};document.head.appendChild(a);}
initGoogleLogin();
