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
document.getElementById('menuBtn').addEventListener('click',()=>{let _w=isSidebarOpen();showControls();setSidebar(!_w)});
let _dd=document.getElementById('dashDate');if(_dd)_dd.textContent=new Date().toLocaleDateString('en-GB',{weekday:'long'}).toUpperCase()+', YOUR NEXT CHAPTER STARTS HERE';
document.getElementById('sidebarClose').addEventListener('click',()=>setSidebar(false));
document.getElementById('sidebarScrim').addEventListener('click',()=>setSidebar(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')setSidebar(false)});
const toast=document.getElementById('toast');function notify(s){toast.textContent=s;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)}
const prompt='asdf jkl; asdf jkl; dad sad lad ask fall flask';
const practiceInput=document.getElementById('practiceInput');let practiceStart=0,practiceTimer=null,practiceLastSec=-1,practiceLastKey=null;let practiceAccepted='',practiceTotalKeys=0,practiceMistakes=0;let testAccepted='',testTotalKeys=0,testMistakes=0;
const practicePromptEl=document.getElementById('practicePrompt');
function buildPrompt(el,text){el.textContent='';[...text].forEach(ch=>{let s=document.createElement('span');s.className=ch===' '?'tc sp':'tc';s.textContent=ch;el.appendChild(s)})}
if(practicePromptEl)buildPrompt(practicePromptEl,prompt);
function paintPrompt(el,text,typed){let spans=el.children;for(let i=0;i<spans.length;i++){let want=i<typed.length?(typed[i]===text[i]?'ok':'bad'):(i===typed.length?'cur':'');let isSp=text[i]===' ';if(spans[i].dataset.st!==want||spans[i].dataset.sp!==(isSp?'1':'')){spans[i].dataset.st=want;spans[i].dataset.sp=isSp?'1':'';spans[i].className='tc'+(isSp?' sp':'')+(want?' '+want:'')}}}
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
function saveSession(m,type){if(!m.typed||sessions.some(s=>s.id===window.lastSavedId))return;let item={id:Date.now(),ts:Date.now(),type,wpm:m.wpm,accuracy:m.accuracy,chars:m.typed.length,date:new Date().toLocaleDateString()};sessions.unshift(item);sessions=sessions.slice(0,30);window.lastSavedId=item.id;localStorage.setItem('catversSessions',JSON.stringify(sessions));renderHistory();}
function renderChart(){let bars=document.querySelectorAll('.chart-bars div i');if(!bars.length)return;let days=[];for(let i=6;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);days.push(d.toDateString());}let counts=days.map(ds=>sessions.filter(s=>new Date(s.ts||Date.now()).toDateString()===ds).length);let max=Math.max(1,...counts);bars.forEach((b,i)=>{b.style.height=(counts[i]?Math.max(8,Math.round(counts[i]/max*100)):4)+'%';});let labels=document.querySelectorAll('.chart-bars div small');let wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];for(let i=6;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);let lab=labels[6-i];if(lab)lab.textContent=wd[d.getDay()]+' '+d.getDate();}let cap=document.getElementById('chartCaption');if(cap)cap.textContent=sessions.length?'Your activity for the last 7 days.':'No sessions yet — complete a practice or test to see your activity here.';}
function renderHistory(){let list=document.getElementById('historyList');if(!list)return;renderChart();if(!sessions.length){list.textContent='No sessions yet. Complete a practice or typing test to see your history here.';return}list.innerHTML=sessions.map(s=>`<div class="setting-row"><div><b>${s.type}</b><small>${s.date} · ${s.chars} characters</small></div><strong>${s.wpm} WPM · ${s.accuracy}%</strong></div>`).join('');let best=Math.max(...sessions.map(s=>s.wpm));let avg=Math.round(sessions.reduce((a,s)=>a+s.accuracy,0)/sessions.length);document.getElementById('bestWpm').innerHTML=best+' <small>WPM</small>';document.getElementById('avgAcc').innerHTML=avg+' <small>%</small>';document.getElementById('sessions').textContent=sessions.length;document.getElementById('characters').textContent=sessions.reduce((a,s)=>a+s.chars,0)}
renderHistory();if(practiceInput)updatePractice();
let duration=60;document.querySelectorAll('.duration-options .duration').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.duration-options .duration').forEach(x=>x.classList.remove('active'));b.classList.add('active');if(b.dataset.seconds)duration=Number(b.dataset.seconds)}));
const passage='Learning a new skill takes patience and practice. Good typing is not only about speed. It is about accuracy, rhythm, and staying relaxed. With a little practice each day, your fingers will begin to find the keys naturally.';
let testTimer=null,testStarted=0,testRemaining=60;
const testInput=document.getElementById('testInput');
function testTick(){if(!testStarted)return;let elapsed=Math.floor((Date.now()-testStarted)/1000);testRemaining=Math.max(0,duration-elapsed);document.getElementById('testClock').textContent=formatTime(testRemaining);let tl=document.getElementById('testTimeLive');if(tl)tl.textContent=formatTime(testRemaining);if(!testRemaining)finishTest();}
function startTest(){testAccepted='';testTotalKeys=0;testMistakes=0;document.getElementById('testIdle').hidden=true;document.getElementById('testResult').hidden=true;document.getElementById('testLive').hidden=false;buildPrompt(document.getElementById('testPrompt'),passage);testInput.value='';testInput.disabled=false;testRemaining=duration;if(testTimer){clearInterval(testTimer);testTimer=null}document.getElementById('testClock').textContent=formatTime(testRemaining);let tt=document.getElementById('testStatusTitle');if(tt)tt.textContent='Test in progress — keep typing!';let wl=document.getElementById('testWpmLive');if(wl)wl.textContent='0';let al=document.getElementById('testAccLive');if(al)al.textContent='100%';testStarted=Date.now();testTimer=setInterval(testTick,250);testInput.focus();notify('Test started — timer is running.');}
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
if(testStarted)setTypingLock(true);paintPrompt(document.getElementById('testPrompt'),passage,testInput.value);{let mins=Math.max(0.05,(Date.now()-testStarted)/60000);let wpm=Math.round((testAccepted.length/5)/mins);let acc=testTotalKeys?Math.round((testTotalKeys-testMistakes)/testTotalKeys*100):100;let wl=document.getElementById('testWpmLive');if(wl)wl.textContent=wpm;let al=document.getElementById('testAccLive');if(al)al.textContent=acc+'%';}});}
function finishTest(){setTypingLock(false);if(testTimer){clearInterval(testTimer);testTimer=null}let _started=testStarted;testStarted=0;testInput.disabled=true;let val=testInput.value,correct=0;for(let i=0;i<Math.min(val.length,passage.length);i++)if(val[i]===passage[i])correct++;let acc=testTotalKeys?Math.round((testTotalKeys-testMistakes)/testTotalKeys*100):(val.length?Math.round(correct/val.length*100):0);let mins=Math.max(0.05,(Date.now()-(_started||Date.now()))/60000);let wpm=Math.round((val.length/5)/mins);document.getElementById('testLive').hidden=true;let result=document.getElementById('testResult');result.hidden=false;result.innerHTML=`<div class="eyebrow">TEST COMPLETE</div><h2 style="font:800 27px Manrope;margin:10px 0">Your result</h2><div class="preview-stats"><span><b>${wpm}</b><small>WPM</small></span><span><b>${acc}%</b><small>Accuracy</small></span><span><b>${val.length}</b><small>Characters</small></span></div><p class="muted">This is a demonstration result. Complete more tests to track your improvement.</p><button class="btn btn-primary" id="againTest">Try again →</button>`;saveSession({typed:val,wpm,accuracy:acc},'Typing test');document.getElementById('againTest').addEventListener('click',startTest)}
let _ft=document.getElementById('finishTest');if(_ft)_ft.addEventListener('click',finishTest);
let gameName='Key Pop',gameScore=0,gameTimeLeft=30,gameTimer=null,gameWord='',gameRain=[];
const GAME_WORDS=['type','fast','learn','keyboard','practice','speed','words','focus','rhythm','finger','letter','school','happy','water','light','music','story','green','brown','quick','typing','smooth','bright','strong'];
function stopGame(){if(gameTimer){clearInterval(gameTimer);gameTimer=null}gameRain.forEach(g=>{if(g.fall)clearInterval(g.fall);if(g.el)g.el.remove()});gameRain=[];let ra=document.getElementById('rainArea');if(ra)ra.innerHTML='';}
function startGameTimer(){if(gameTimer)clearInterval(gameTimer);gameTimeLeft=30;let t=document.getElementById('gameTime');if(t)t.textContent=gameTimeLeft;gameTimer=setInterval(()=>{gameTimeLeft--;if(t)t.textContent=Math.max(0,gameTimeLeft);if(gameTimeLeft<=0){let sc=gameScore;stopGame();notify(gameName+' over — score '+sc+'!');try{saveSession({typed:'x'.repeat(Math.max(1,sc)),wpm:sc,accuracy:100},gameName);}catch(e){}}},1000);}
function newGameTarget(){let tgt=document.getElementById('gameTarget');let ch='ASDFJKLQWERT'[Math.floor(Math.random()*12)];gameWord=ch;tgt.style.fontSize='48px';tgt.style.width='100px';tgt.style.minWidth='';tgt.style.padding='';tgt.textContent=ch;}
function newGameWord(){gameWord=GAME_WORDS[Math.floor(Math.random()*GAME_WORDS.length)];let tgt=document.getElementById('gameTarget');tgt.style.fontSize='28px';tgt.style.width='auto';tgt.style.minWidth='160px';tgt.style.padding='0 24px';tgt.textContent=gameWord;}
function spawnRainLetter(){let ra=document.getElementById('rainArea');if(!ra||ra.hidden)return;let ch='ASDFJKLQWERT'[Math.floor(Math.random()*12)];let el=document.createElement('span');el.className='rain-letter';el.textContent=ch;el.style.left=(5+Math.random()*85)+'%';el.style.top='0px';ra.appendChild(el);let y=0;let fall=setInterval(()=>{y+=2;el.style.top=y+'px';if(y>=145){clearInterval(fall);el.remove();gameRain=gameRain.filter(g=>g.el!==el);}},50);gameRain.push({ch,el,fall});}
function openGame(name){stopGame();gameName=name;gameScore=0;let s=document.getElementById('gameScore');if(s)s.textContent='0';let d=document.getElementById('gameDemo');d.hidden=false;document.getElementById('gameTitle').textContent=name;let tgt=document.getElementById('gameTarget'),wi=document.getElementById('gameWordInput'),ra=document.getElementById('rainArea');if(wi)wi.hidden=true;if(ra)ra.hidden=true;if(tgt)tgt.style.display='grid';
 if(name==='Key Pop'){document.getElementById('gameInstruction').textContent='Press the highlighted key on your keyboard. 30 seconds — how many can you pop?';newGameTarget();}
 else if(name==='Word Sprint'){document.getElementById('gameInstruction').textContent='Type the word shown below, then press Enter.';newGameWord();if(wi){wi.hidden=false;wi.value='';wi.focus();}}
 else{document.getElementById('gameInstruction').textContent='Type a falling letter before it reaches the bottom!';if(tgt)tgt.style.display='none';if(ra)ra.hidden=false;setInterval(spawnRainLetter,1600);spawnRainLetter();}
 startGameTimer();try{d.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}
document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>openGame(b.dataset.game)));
let _cg=document.getElementById('closeGame');if(_cg)_cg.addEventListener('click',()=>{stopGame();document.getElementById('gameDemo').hidden=true;});
let _nt=document.getElementById('newTarget');if(_nt)_nt.addEventListener('click',()=>{if(gameName==='Word Sprint')newGameWord();else if(gameName==='Letter Rain')spawnRainLetter();else newGameTarget();});
let _gwi=document.getElementById('gameWordInput');if(_gwi)_gwi.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(_gwi.value.trim().toLowerCase()===gameWord.toLowerCase()){gameScore++;document.getElementById('gameScore').textContent=gameScore;newGameWord();}_gwi.value='';}});
document.addEventListener('keydown',e=>{let d=document.getElementById('gameDemo');if(!d||d.hidden||e.key.length!==1)return;if(gameName==='Word Sprint')return;let k=e.key.toUpperCase();
 if(gameName==='Key Pop'){if(k===gameWord){gameScore++;document.getElementById('gameScore').textContent=gameScore;newGameTarget();}}
 else if(gameName==='Letter Rain'){let g=gameRain.find(g=>g.ch===k);if(g){clearInterval(g.fall);g.el.remove();gameRain=gameRain.filter(x=>x!==g);gameScore++;document.getElementById('gameScore').textContent=gameScore;}}});
function applyTheme(v){document.body.classList.toggle('dark',v==='dark');document.body.classList.toggle('light',v!=='dark');let s=document.getElementById('themeSelect');if(s)s.value=v;let d=document.getElementById('darkModeToggle');if(d)d.checked=(v==='dark');try{localStorage.setItem('catversTheme',v)}catch(e){}}
let _ts=document.getElementById('themeSelect');if(_ts)_ts.addEventListener('change',e=>applyTheme(e.target.value));
let _dm=document.getElementById('darkModeToggle');if(_dm){_dm.checked=document.body.classList.contains('dark');_dm.addEventListener('change',e=>applyTheme(e.target.checked?'dark':'light'));}
try{if(localStorage.getItem('catversThemeV3')!=='1'){localStorage.setItem('catversThemeV3','1');applyTheme('light');}else{applyTheme(localStorage.getItem('catversTheme')||'light');}}catch(e){applyTheme('light');}
let _kt=document.getElementById('keyboardToggle');if(_kt)_kt.addEventListener('change',e=>{let kp=document.querySelector('.keyboard-panel');if(kp)kp.style.display=e.target.checked?'block':'none'});
let _snd=document.getElementById('soundToggle');if(_snd)_snd.addEventListener('change',()=>notify('Sound preference saved for this demo'));

let zoomLevel=Number(localStorage.getItem('catversZoom')||1);
function applyZoom(){document.body.classList.toggle('zoomed-in',zoomLevel>=1.3);document.querySelector('.app-shell').style.zoom=zoomLevel;let _fb=document.getElementById('toolsFab');if(_fb)_fb.style.zoom=zoomLevel;let _tp=document.getElementById('toolsPanel');if(_tp)_tp.style.zoom=zoomLevel;let l=document.getElementById('zoomLabel');if(l)l.textContent=Math.round(zoomLevel*100)+'%';try{localStorage.setItem('catversZoom',zoomLevel)}catch(e){}}
let _fab=document.getElementById('toolsFab'),_fabDrag=null,_fabMoved=false;
try{let _pos=JSON.parse(localStorage.getItem('catversToolsFabPos')||'null');if(_pos&&_pos.left!=null){_fab.style.left=_pos.left+'px';_fab.style.top=_pos.top+'px';_fab.style.right='auto';_fab.style.bottom='auto';}}catch(e){}
_fab.addEventListener('pointerdown',e=>{e.preventDefault();_fabDrag={x:e.clientX,y:e.clientY,l:_fab.getBoundingClientRect().left/zoomLevel,t:_fab.getBoundingClientRect().top/zoomLevel,dx:0,dy:0};_fabMoved=false;_fab.style.transition='none';try{_fab.setPointerCapture(e.pointerId)}catch(err){}});
_fab.addEventListener('pointermove',e=>{if(!_fabDrag)return;let dx=e.clientX-_fabDrag.x,dy=e.clientY-_fabDrag.y;if(Math.abs(dx)+Math.abs(dy)>3)_fabMoved=true;if(_fabMoved){_fabDrag.dx=dx/zoomLevel;_fabDrag.dy=dy/zoomLevel;_fab.style.transform='translate('+_fabDrag.dx+'px,'+_fabDrag.dy+'px)';}});
_fab.addEventListener('pointerup',e=>{if(_fabDrag&&_fabMoved){let L=Math.max(0,Math.min(window.innerWidth/zoomLevel-_fab.offsetWidth,_fabDrag.l+_fabDrag.dx)),T=Math.max(0,Math.min(window.innerHeight/zoomLevel-_fab.offsetHeight,_fabDrag.t+_fabDrag.dy));_fab.style.transform='';_fab.style.left=L+'px';_fab.style.top=T+'px';_fab.style.right='auto';_fab.style.bottom='auto';try{localStorage.setItem('catversToolsFabPos',JSON.stringify({left:Math.round(L),top:Math.round(T)}))}catch(err){}}_fabDrag=null;if(!_fabMoved){let p=document.getElementById('toolsPanel');p.hidden=!p.hidden;if(!p.hidden)positionToolsPanel();}});
_fab.addEventListener('pointercancel',()=>{_fab.style.transform='';_fabDrag=null;});

document.getElementById('zoomOut').addEventListener('click',()=>{zoomLevel=Math.max(.7,+(zoomLevel-.1).toFixed(2));applyZoom()});
document.getElementById('zoomIn').addEventListener('click',()=>{zoomLevel=Math.min(1.6,+(zoomLevel+.1).toFixed(2));applyZoom()});
document.getElementById('zoomReset').addEventListener('click',()=>{zoomLevel=1;applyZoom()});
document.getElementById('goFull').addEventListener('click',()=>{if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notify('Fullscreen is not allowed here'))});
document.getElementById('exitFull').addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen()});
document.getElementById('toolsMenu').addEventListener('click',()=>{let _w=isSidebarOpen();showControls();setSidebar(!_w);document.getElementById('toolsPanel').hidden=true});

function requestAppFullscreen(){if(!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})}

let _st2=document.getElementById('startTest');if(_st2)_st2.addEventListener('click',requestAppFullscreen);
document.querySelectorAll('[data-go="practice"]').forEach(b=>b.addEventListener('click',requestAppFullscreen));

applyZoom();updateUpcoming();

if(practiceInput)practiceInput.addEventListener('blur',()=>setTypingLock(false));
if(testInput)testInput.addEventListener('blur',()=>setTypingLock(false));

function positionToolsPanel(){let p=document.getElementById('toolsPanel'),f=document.getElementById('toolsFab');if(!p||!f)return;let r=f.getBoundingClientRect();let z=zoomLevel||1;let pw=Math.min(230,window.innerWidth/z-32),ph=Math.min(p.offsetHeight||300,window.innerHeight/z*0.7);let fl=r.left/z,fw=r.width/z,ft=r.top/z,fb=r.bottom/z;let left=Math.max(8,Math.min(window.innerWidth/z-pw-8,fl+fw-pw));let top=ft-ph-10;if(top<8)top=Math.min(window.innerHeight/z-ph-8,fb+10);p.style.left=left+'px';p.style.top=top+'px';p.style.right='auto';p.style.bottom='auto';}
document.addEventListener('click',e=>{let p=document.getElementById('toolsPanel'),f=document.getElementById('toolsFab');if(p&&!p.hidden&&!p.contains(e.target)&&e.target!==f&&!f.contains(e.target))p.hidden=true;});


document.querySelectorAll('[data-go="lesson"]').forEach(b=>b.addEventListener('click',()=>{try{sessionStorage.setItem('catversLesson','1')}catch(e){}}));

const FIREBASE_CONFIG={apiKey:'AIzaSyD4ndhoMVDbUJm8VbO_G5xYB6k3B5IDVCQ',authDomain:'catype-beaf8.firebaseapp.com',projectId:'catype-beaf8',storageBucket:'catype-beaf8.firebasestorage.app',messagingSenderId:'1075753464661',appId:'1:1075753464661:web:166dee1bd2da06848e35dc'};
function setLoggedIn(user){let b=document.getElementById('googleLoginBtn'),o=document.getElementById('googleLogoutBtn');if(b)b.hidden=!!user;if(o)o.hidden=!user;let n=document.querySelector('.mini-profile b');if(n&&user)n.textContent=user.displayName||user.email||'Learner';let pc=document.querySelector('.profile-name');if(pc&&user)pc.textContent=(user.displayName||user.email||'Learner').split(' ')[0];}
async function initGoogleLogin(){let b=document.getElementById('googleLoginBtn');if(!b)return;if(!FIREBASE_CONFIG.apiKey){b.addEventListener('click',()=>notify('Google login ke liye Firebase config chahiye — apna Firebase config bhejo, main laga dunga.'));return;}
let a=document.createElement('script');a.src='https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js';a.onload=()=>{let c=document.createElement('script');c.src='https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js';c.onload=()=>{firebase.initializeApp(FIREBASE_CONFIG);let auth=firebase.auth();auth.onAuthStateChanged(u=>{window._firebaseUser=u||null;setLoggedIn(u||null);});b.addEventListener('click',async()=>{let p=new firebase.auth.GoogleAuthProvider();try{await auth.signInWithPopup(p);}catch(e){if(e&&e.code==='auth/popup-blocked'){notify('Popup blocked — please allow popups for this site, then try again.');}else if(e&&e.code==='auth/cancelled-popup-request'){}else{notify('Google sign-in did not complete. Please try again.');}}});let o=document.getElementById('googleLogoutBtn');if(o)o.addEventListener('click',async()=>{await auth.signOut();setLoggedIn(null);notify('Logged out');});};document.head.appendChild(c);};document.head.appendChild(a);}
initGoogleLogin();

/* ---- 42 lessons from lessons.json (6 levels) ---- */
let LESSON_DATA = null;
let lessonStars = {};
try { lessonStars = JSON.parse(localStorage.getItem('catversLessonStars') || '{}'); } catch (e) { lessonStars = {}; }
function lessonStarsFor(id) { return lessonStars[id] || 0; }
function escHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function isLessonUnlocked(lesson) {
  if (!LESSON_DATA || lesson.order <= 1) return true;
  let prev = LESSON_DATA.lessons.find(function (l) { return l.order === lesson.order - 1; });
  return !!(prev && lessonStarsFor(prev.id) >= 1);
}
function lessonStarsText(id) { let n = lessonStarsFor(id); return n ? '★'.repeat(n) : '—'; }
async function loadLessons() {
  try { let r = await fetch('lessons.json?v=10'); LESSON_DATA = await r.json(); } catch (e) { LESSON_DATA = null; }
  renderCourses(); renderLessonPage(); updateLessonCounts();
}
function updateLessonCounts() {
  if (!LESSON_DATA) return;
  let done = LESSON_DATA.lessons.filter(function (l) { return lessonStarsFor(l.id) >= 1; }).length;
  let el = document.getElementById('lessonsDoneCount'); if (el) el.textContent = done;
}
function renderCourses() {
  let g = document.getElementById('courseGrid'); if (!g) return;
  if (!LESSON_DATA) { g.innerHTML = '<p class="muted">Lessons could not be loaded. Check that lessons.json is in the same folder.</p>'; return; }
  let icons = ['⌨', 'Aa', '↗', '123', '✦', '★'];
  g.innerHTML = LESSON_DATA.levels.map(function (lv, i) {
    let done = lv.lessonIds.filter(function (id) { return lessonStarsFor(id) >= 1; }).length;
    let pct = Math.round(done / lv.lessonIds.length * 100);
    let name = lv.name.replace(/^Level \d+ - /, '');
    return '<article class="learning-card' + (i === 0 ? ' featured' : '') + '"><div class="card-top"><span class="course-icon">' + icons[i] + '</span><span class="tag">LEVEL ' + (i + 1) + '</span></div><h3>' + escHtml(name) + '</h3><p>' + escHtml(lv.description) + '</p><div class="course-meta"><span>' + lv.lessonIds.length + ' lessons</span><span>•</span><span>' + done + ' done</span></div><div class="progress-track"><span style="width:' + pct + '%"></span></div><a class="btn btn-primary full" href="lesson.html?level=' + lv.id + '">Open level <span>→</span></a></article>';
  }).join('');
}
let curLesson = null, curDrill = 0, lessonAccepted = '', lessonTotal = 0, lessonMistakes = 0, lessonStart = 0;
function currentLessonId() {
  let p = new URLSearchParams(location.search);
  if (p.get('lesson')) return p.get('lesson');
  if (p.get('level') && LESSON_DATA) { let lv = LESSON_DATA.levels.find(function (l) { return l.id === p.get('level'); }); if (lv) return lv.lessonIds[0]; }
  try { if (sessionStorage.getItem('catversLesson') === '1') return 'L01'; } catch (e) {}
  return 'L01';
}
function renderLessonPage() {
  let list = document.getElementById('lessonList'); let detail = document.getElementById('lessonDetail');
  if (!list || !detail) return;
  if (!LESSON_DATA) { list.innerHTML = '<p class="muted">Lessons could not be loaded.</p>'; return; }
  list.innerHTML = LESSON_DATA.lessons.map(function (l) {
    let un = isLessonUnlocked(l); let st = lessonStarsFor(l.id);
    return '<button class="lesson-item' + (curLesson && l.id === curLesson.id ? ' selected' : '') + '" data-lesson="' + l.id + '"><span>' + String(l.order).padStart(2, '0') + '</span><b>' + escHtml(l.title) + '</b><i>' + (un ? (st ? '★'.repeat(st) : 'Open') : 'Locked') + '</i></button>';
  }).join('');
  list.querySelectorAll('[data-lesson]').forEach(function (b) {
    b.addEventListener('click', function () {
      let l = LESSON_DATA.lessons.find(function (x) { return x.id === b.dataset.lesson; });
      if (!isLessonUnlocked(l)) { notify('Complete the previous lesson to unlock this one — you need 1 star.'); return; }
      try { history.replaceState(null, '', 'lesson.html?lesson=' + l.id); } catch (e) {}
      loadLesson(l.id); markLessonSelected();
    });
  });
  if (!curLesson) loadLesson(currentLessonId());
  markLessonSelected();
}
function markLessonSelected() {
  document.querySelectorAll('#lessonList [data-lesson]').forEach(function (b) { b.classList.toggle('selected', curLesson && b.dataset.lesson === curLesson.id); });
}
function loadLesson(id) {
  if (!LESSON_DATA) return;
  curLesson = LESSON_DATA.lessons.find(function (l) { return l.id === id; }) || LESSON_DATA.lessons[0];
  curDrill = 0; lessonAccepted = ''; lessonTotal = 0; lessonMistakes = 0; lessonStart = 0;
  renderLessonDetail();
}
function renderLessonDetail() {
  let d = document.getElementById('lessonDetail'); if (!d || !curLesson) return;
  let lvl = LESSON_DATA.levels.find(function (l) { return l.id === curLesson.levelId; });
  let keys = (curLesson.newKeys || []).map(function (k) { return '<span class="key-chip">' + escHtml(k) + '</span>'; }).join(' ');
  d.innerHTML = '<div class="lesson-badge">' + escHtml(lvl ? lvl.name : '') + ' · LESSON ' + curLesson.order + ' OF 42</div>'
    + '<h2>' + escHtml(curLesson.title) + '</h2><p>' + escHtml(curLesson.description) + '</p>'
    + '<div class="tip-box">✦ ' + escHtml(curLesson.tip) + '</div>'
    + '<p class="muted">New keys: ' + keys + '<br>Pass: ' + curLesson.pass.minWpm + ' WPM, ' + curLesson.pass.minAccuracy + '% accuracy · Stars: ' + lessonStarsText(curLesson.id) + '</p>'
    + '<div class="drill-row">' + curLesson.drills.map(function (dr, i) { return '<button class="duration drill-btn' + (i === curDrill ? ' active' : '') + '" data-drill="' + i + '">Drill ' + (i + 1) + '</button>'; }).join('') + '</div>'
    + '<div class="typing-workspace" style="margin-top:15px"><div class="typing-metrics"><div><small>WPM</small><b id="lessonWpm">0</b></div><div><small>ACCURACY</small><b id="lessonAcc">—</b></div><div><small>PROGRESS</small><b id="lessonProg">0%</b></div></div>'
    + '<div class="prompt-label">TYPE THIS DRILL</div><div class="typing-prompt" id="lessonPrompt"></div>'
    + '<textarea class="typing-input" id="lessonInput" rows="3" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Click here and type — wrong key will not move ahead"></textarea>'
    + '<div class="typing-footer"><span id="lessonFeedback">Click the typing area to begin.</span><span>Strict mode · wrong key blocks</span></div>'
    + '<div id="lessonResult" style="margin-top:12px"></div></div>'
    + '<button class="btn btn-primary" id="lessonNext">Next lesson →</button>';
  d.querySelectorAll('[data-drill]').forEach(function (b) {
    b.addEventListener('click', function () { curDrill = Number(b.dataset.drill); renderLessonDetail(); });
  });
  let next = document.getElementById('lessonNext');
  if (next) next.addEventListener('click', function () {
    let nx = LESSON_DATA.lessons.find(function (l) { return l.order === curLesson.order + 1; });
    if (!nx) { notify('Final exam complete — you are a master typist!'); return; }
    if (!isLessonUnlocked(nx)) { notify('Pass this lesson first — you need 1 star.'); return; }
    try { history.replaceState(null, '', 'lesson.html?lesson=' + nx.id); } catch (e) {}
    loadLesson(nx.id); markLessonSelected();
  });
  setupLessonTyping();
}
function setupLessonTyping() {
  let drill = curLesson.drills[curDrill]; let text = drill.text;
  let promptEl = document.getElementById('lessonPrompt'); let input = document.getElementById('lessonInput');
  if (!promptEl || !input) return;
  buildPrompt(promptEl, text);
  lessonAccepted = ''; lessonTotal = 0; lessonMistakes = 0; lessonStart = 0;
  input.addEventListener('input', function () {
    let v = input.value;
    if (v.length < lessonAccepted.length) { lessonAccepted = v; }
    else if (v.length > lessonAccepted.length) {
      lessonTotal++;
      let nw = v[v.length - 1], ex = text[lessonAccepted.length];
      if (nw !== ex) {
        lessonMistakes++; input.value = lessonAccepted;
        try { input.setSelectionRange(lessonAccepted.length, lessonAccepted.length); } catch (e) {}
        if (navigator.vibrate) try { navigator.vibrate(50); } catch (e) {}
        let sp = promptEl.children; if (sp[lessonAccepted.length]) sp[lessonAccepted.length].className = 'tc bad';
        document.getElementById('lessonFeedback').textContent = 'Galat key — sahi key type karo, tabhi aage badhoge.';
        return;
      }
      lessonAccepted = v;
    }
    if (!lessonStart) lessonStart = Date.now();
    paintPrompt(promptEl, text, lessonAccepted);
    let mins = Math.max((Date.now() - lessonStart) / 60000, 0.05);
    let wpm = Math.round((lessonAccepted.length / 5) / mins);
    let acc = lessonTotal ? Math.round((lessonTotal - lessonMistakes) / lessonTotal * 100) : 100;
    document.getElementById('lessonWpm').textContent = wpm;
    document.getElementById('lessonAcc').textContent = acc + '%';
    document.getElementById('lessonProg').textContent = Math.min(100, Math.round(lessonAccepted.length / text.length * 100)) + '%';
    document.getElementById('lessonFeedback').textContent = 'Keep going — accuracy ' + acc + '%.';
    if (lessonAccepted.length >= text.length) finishLessonDrill(wpm, acc);
  });
  input.addEventListener('blur', function () { setTypingLock(false); });
}
function finishLessonDrill(wpm, acc) {
  setTypingLock(false);
  let p = curLesson.pass; let stars = 0;
  if (wpm >= p.minWpm && acc >= p.minAccuracy) stars = 1;
  if (wpm >= p.minWpm + 5 && acc >= 95) stars = 2;
  if (wpm >= p.minWpm + 10 && acc >= 98) stars = 3;
  if (stars > lessonStarsFor(curLesson.id)) {
    lessonStars[curLesson.id] = stars;
    try { localStorage.setItem('catversLessonStars', JSON.stringify(lessonStars)); } catch (e) {}
  }
  try { saveSession({ typed: lessonAccepted, wpm: wpm, accuracy: acc }, 'Lesson ' + curLesson.id); } catch (e) {}
  let r = document.getElementById('lessonResult');
  if (r) r.innerHTML = '<div class="tip-box">✦ Drill complete — ' + wpm + ' WPM, ' + acc + '% accuracy. Stars: ' + (stars ? '★'.repeat(stars) : 'No star yet — pass needs ' + p.minWpm + ' WPM and ' + p.minAccuracy + '%. Try again!') + '</div>';
  notify(stars ? 'Lesson passed — ' + stars + ' star' + (stars > 1 ? 's' : '') + '!' : 'Drill done — you need ' + p.minWpm + ' WPM and ' + p.minAccuracy + '% accuracy to pass. Try again!');
  updateLessonCounts(); renderLessonPage();
}
let _ssb=document.getElementById('showShortcutsBtn');if(_ssb)_ssb.addEventListener('click',toggleShortcutsHelp);
let _tsh=document.getElementById('toolsShortcuts');if(_tsh)_tsh.addEventListener('click',()=>{document.getElementById('toolsPanel').hidden=true;toggleShortcutsHelp();});
loadLessons();

/* ---- My Account menu: profile chip (top right) and sidebar dots ---- */
function toggleAccountMenu(anchor){
  let m=document.getElementById('accountMenu');
  if(m){m.remove();return;}
  m=document.createElement('div');m.className='account-menu';m.id='accountMenu';
  let name='Guest learner',email='Not signed in';
  try{let u=window._firebaseUser;if(u){name=u.displayName||'Learner';email=u.email||'';}}catch(e){}
  let mp=document.querySelector('.mini-profile b');if(mp&&mp.textContent&&mp.textContent!=='Guest learner')name=mp.textContent;
  m.innerHTML='<b>'+name+'</b><small class="acct-email">'+email+'</small><a class="btn btn-primary full" href="progress.html">My progress</a><a class="btn btn-outline full" href="settings.html" style="color:#c2410c;border-color:#c2410c">Settings</a><button class="btn btn-outline full" id="accountGoogleBtn">Continue with Google</button>';
  document.body.appendChild(m);
  let r=anchor.getBoundingClientRect();
  m.style.left=Math.max(8,Math.min(window.innerWidth-238,r.right-230))+'px';
  m.style.top=Math.min(window.innerHeight-200,r.bottom+8)+'px';
  let gb=document.getElementById('accountGoogleBtn');
  if(gb)gb.addEventListener('click',()=>{m.remove();let b=document.getElementById('googleLoginBtn');if(b)b.click();else notify('Google login ke liye sidebar me Continue with Google dabao.');});
  setTimeout(()=>{document.addEventListener('click',function h(e){if(!m.contains(e.target)&&e.target!==anchor&&!anchor.contains(e.target)){m.remove();document.removeEventListener('click',h);}});},0);
}
let _pc=document.querySelector('.profile-chip');if(_pc)_pc.addEventListener('click',e=>{e.stopPropagation();toggleAccountMenu(_pc);});
let _dots=document.querySelector('.mini-profile .dots');if(_dots){_dots.style.cursor='pointer';_dots.addEventListener('click',e=>{e.stopPropagation();toggleAccountMenu(_dots);});}
let _bell=document.querySelector('.icon-btn[title="Notifications"]');if(_bell)_bell.addEventListener('click',()=>notify('No new notifications.'));

/* ---- Keyboard shortcuts + arrow-key navigation ---- */
const PAGE_ORDER=['home','learn','lesson','practice','test','games','progress','review','settings'];
function currentPageKey(){let f=location.pathname.split('/').pop()||'index.html';let map={'index.html':'home','courses.html':'learn','lesson.html':'lesson','practice.html':'practice','test.html':'test','games.html':'games','progress.html':'progress','review.html':'review','settings.html':'settings'};return map[f]||'home';}
function isTypingTarget(e){let t=e.target;return t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable);}
function toggleShortcutsHelp(){let h=document.getElementById('shortcutsHelp');if(h){h.remove();return;}h=document.createElement('div');h.id='shortcutsHelp';h.className='account-menu';h.style.width='280px';h.innerHTML='<b>Keyboard shortcuts</b><small>1 Dashboard &middot; 2 Courses &middot; 3 Lesson &middot; 4 Practice &middot; 5 Test &middot; 6 Games &middot; 7 Progress &middot; 8 Review &middot; 9 Settings<br>&larr; &rarr; previous / next page (on Lesson page: previous / next lesson)<br>T Tools &middot; D Dark / Light &middot; F Full screen &middot; M Menu &middot; + / &minus; Zoom &middot; 0 Reset zoom &middot; ? This help &middot; Esc Close</small><button class="btn btn-primary full" id="shortcutsClose">Close</button>';document.body.appendChild(h);h.style.left=Math.max(8,(window.innerWidth-296)/2)+'px';h.style.top='80px';document.getElementById('shortcutsClose').addEventListener('click',()=>h.remove());}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){let h=document.getElementById('shortcutsHelp');if(h){h.remove();return;}let am=document.getElementById('accountMenu');if(am){am.remove();return;}let p=document.getElementById('toolsPanel');if(p&&!p.hidden){p.hidden=true;return;}}
  if(isTypingTarget(e))return;
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  let _gd=document.getElementById('gameDemo');if(_gd&&!_gd.hidden&&typeof gameName!=='undefined'&&gameName!=='Word Sprint')return;
  let k=e.key;
  if(e.target&&e.target.tagName==='SELECT'&&(k==='ArrowLeft'||k==='ArrowRight'||(k>='1'&&k<='9')))return;
  if(k==='?'){e.preventDefault();toggleShortcutsHelp();return;}
  if(k>='1'&&k<='9'){let pg=PAGE_ORDER[Number(k)-1];if(pg&&pg!==currentPageKey())go(pg);return;}
  if(k==='t'||k==='T'){let p=document.getElementById('toolsPanel');if(p){p.hidden=!p.hidden;if(!p.hidden)positionToolsPanel();}return;}
  if(k==='d'||k==='D'){let dm=document.getElementById('darkModeToggle');if(dm){dm.checked=!dm.checked;dm.dispatchEvent(new Event('change'));}else applyTheme(document.body.classList.contains('dark')?'light':'dark');return;}
  if(k==='f'||k==='F'){if(document.fullscreenElement)document.exitFullscreen();else requestAppFullscreen();return;}
  if(k==='m'||k==='M'){let _w=isSidebarOpen();showControls();setSidebar(!_w);return;}
  if(k==='+'||k==='='){zoomLevel=Math.min(1.6,+(zoomLevel+.1).toFixed(2));applyZoom();return;}
  if(k==='-'){zoomLevel=Math.max(.7,+(zoomLevel-.1).toFixed(2));applyZoom();return;}
  if(k==='0'){zoomLevel=1;applyZoom();return;}
  if(k==='ArrowRight'||k==='ArrowLeft'){
    let dir=k==='ArrowRight'?1:-1;
    if(currentPageKey()==='lesson'&&LESSON_DATA&&curLesson){
      let nx=LESSON_DATA.lessons.find(l=>l.order===curLesson.order+dir);
      if(nx&&isLessonUnlocked(nx)){try{history.replaceState(null,'','lesson.html?lesson='+nx.id);}catch(err){}loadLesson(nx.id);markLessonSelected();window.scrollTo({top:0,behavior:'smooth'});}
      return;
    }
    let i=PAGE_ORDER.indexOf(currentPageKey());let ni=i+dir;
    if(ni>=0&&ni<PAGE_ORDER.length){e.preventDefault();go(PAGE_ORDER[ni]);}
  }
});
