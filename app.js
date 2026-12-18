const $=s=>document.querySelector(s),post=d=>window.webkit.messageHandlers.game.postMessage(JSON.stringify(d)),save=()=>post({op:'save',state:S})
const paths={
 speaker:'M3 9H7L13 4V20L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',
 mute:'M3 9H7L13 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
 Learn:'M3 5Q7 3 12 6Q17 3 21 5V20Q17 18 12 21Q7 18 3 20ZM12 6V21',
 Practice:'M7 8L2 12L7 16M17 8L22 12L17 16M14 4L10 20',
 Achievements:'M6 3H18V10A6 6 0 0 1 6 10ZM6 5H2Q2 12 6 12M18 5H22Q22 12 18 12M12 16V21M7 21H17',
 fire:'M13 1C16 8 10 8 15 12L18 7C27 20 14 25 8 22C1 19 3 10 7 7L8 12Q12 8 13 1Z',
 xp:'M14 2L4 14H11L10 22L21 9H14Z',
 terminal:'M4 6L10 12L4 18M12 18H20',
 keyboard:'M2 5H22V19H2ZM6 9H6.1M10 9H10.1M14 9H14.1M18 9H18.1M6 12H6.1M10 12H10.1M14 12H14.1M18 12H18.1M8 15H16',
 chat:'M3 4H21V17H10L5 21V17H3ZM8 9H16M8 12H13',
 math:'M3 7H11M7 3V11M14 7H22M4 15L10 21M10 15L4 21M15 16H21M15 20H21',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V16',
 right:'M4 12H20M14 6L20 12L14 18',back:'M20 12H4M10 6L4 12L10 18',
 check:'M4 12L10 18L21 6',target:'M21 12A9 9 0 1 1 12 3M17 12A5 5 0 1 1 12 7M12 12L21 3M17 7V3M17 7H21',
 play:'M6 3L20 12L6 21Z',reset:'M4 4V10H10M4 10A8 8 0 1 1 6 18',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z'}
function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
const robot='<canvas class="avatar" width="24" height="24"></canvas>',langs={py:'Python',cpp:'C++'},esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let B,W,L,S,today,page='Learn',selected=-1,index=-1,busy=false,checking=false,lang,key,xp,streak
const meter=(n,m)=>`<div class="meter"><div style="width:${Math.min(100,n/m*100)}%"></div></div>`,id=i=>lang+i,passed=i=>!!S.done[id(i)],points=i=>i>=40?10:10+5*Math.floor(i/5)+(i%5===4?10:0),next=()=>L.slice(0,40).findIndex((_,i)=>!passed(i))
function day(offset){let d=new Date(today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10)}
let neuralReady=false
function init([course,state,date,available=false]){
 neuralReady=available
 B=course.slice(8);W=course.slice(0,8); L=course.flatMap(w=>w.lessons);today=date
 S={speed:1,music:true,musicVolume:22,effects:true,narrate:true,volume:55,motion:true,lang:'py',done:{},draft:{},days:{},...state}
 delete S.voice
 lang=S.lang;document.body.classList.toggle('still',!S.motion);home()
}
function bar(){
 xp=Object.keys(S.done).reduce((x,k)=>x+points(Number(k.replace(/\D/g,''))),0)
 streak=0;while(S.days[day((S.days[today]?0:-1)-streak)])streak++
 $('header').innerHTML=`<div class="bar"><div class="brand"><img src="icon.svg"><div>Byte<span>Quest</span></div></div><nav>${['Learn','Practice','Achievements'].map(p=>`<button class="${page===p?'active':''}" onclick="home('${p}')">${icon(p)}${p}</button>`).join('')}</nav><div class="stats"><button class="sound" aria-label="Sound and motion settings" title="Sound and motion" onclick="soundPanel()">${icon(S.volume&&(S.effects||S.narrate||(S.music&&S.musicVolume))?'speaker':'mute')}</button><span class="orange" title="Day streak">${icon('fire')} ${streak}</span><span class="gold">${icon('xp')} ${xp} XP</span></div></div>`
}
function toggle(){return `<div class="switch">${Object.keys(langs).map(k=>`<button onclick="switchTo('${k}')" class="${lang===k?'selected':''}">${k==='py'?'<svg viewBox="0 0 24 24"><path fill="#62afff" d="M5 9V4Q5 1 12 1T19 4V12H9Q5 12 5 17H3Q0 17 0 12T3 7H12V6H5"/><path fill="#ffd45c" d="M19 15V20Q19 23 12 23T5 20V16Q5 13 9 13H20V7H21Q24 7 24 12T21 17H12V18H19"/><circle cx="9" cy="4" r="1"/><circle cx="15" cy="20" r="1"/></svg>':'<svg viewBox="0 0 24 24"><path fill="#528ad3" d="M12 0L23 6V18L12 24L1 18V6Z"/><text x="3" y="15" fill="white" font-size="10" font-weight="bold">C++</text></svg>'}${langs[k]}</button>`).join('')}</div>`}
function switchTo(k){S.lang=lang=k;save();home(page)}
function rail(){
 let start=(new Date(today).getUTCDay()+6)%7,n=Object.keys(S.days[today]||{}).length,level=Math.floor(xp/100)
 return `<aside><div class="card"><div class="flex">${robot}<div><div class="label">Level ${level+1}</div><h3>${['Code Rookie','Bug Hunter','Code Explorer','Logic Builder','Puzzle Solver','Algorithm Ace'][Math.min(5,Math.floor(level/2))]}</h3></div></div>${meter(xp%100,100)}<div class="line"><small>${xp%100} / 100 XP</small><small>Level ${level+2}</small></div></div>
 <button class="block labLink" onclick="launchLab()"><span class="labIcon">${icon('play')}</span><span class="grow">Byte’s playground<small>Step through code visually</small></span>${icon('right')}</button><button class="block" onclick="coach()"><span class="mint">${icon("chat")}</span><span class="grow">Ask Byte<small style="display:block;margin-top:4px">Your offline coding buddy</small></span>${icon("right")}</button><div class="card"><div class="line"><h2>Daily quests</h2><span class="mint">${icon('target')}</span></div>${[['Learn','Solve a lesson',1,'#63bbff'],['terminal','Solve 3 lessons',3,'#b598ff'],['star','Solve 5 lessons',5,'#ffca57']].map(([k,title,m,color])=>`<div class="flex quest"><div class="tile" style="background:${color}18;color:${color}">${icon(k)}</div><div class="grow"><div class="line">${title}<small>${Math.min(n,m)}/${m}</small></div>${meter(n,m)}</div></div>`).join('')}</div>
 <div class="card"><div class="line"><h2>Day streak</h2><div class="stats orange"><span>${icon('fire')} ${streak}</span></div></div><div class="week">${[...'MTWTFSS'].map((d,i)=>`<div class="day ${i===start?'today':''} ${S.days[day(i-start)]?'hit':''}">${d}<div>${S.days[day(i-start)]?icon('check'):''}</div></div>`).join('')}</div><p class="dim small" style="margin-top:16px">${n?'Come back tomorrow to keep it going!':streak?'Solve a lesson to keep your streak.':'Solve a lesson to start your streak.'}</p></div></aside>`
}
function home(p='Learn',w=-1){
 if(busy)return
 closePop();page=p;index=-1;bar();window.scrollTo(0,0)
 let cur=next(),world=cur<0?W.length-1:Math.floor(cur/5)
 selected=w<0?world:w
 let a=W[selected],count=a.lessons.filter((_,j)=>passed(selected*5+j)).length
 let main=$('main')
 if(p==='Learn'){
 main.innerHTML=`<div class="layout"><div><div class="line heading"><h1>Learning path</h1>${toggle()}</div>
 <div class="hero"><span class="glints" aria-hidden="true"></span><canvas width="300" height="76"></canvas><button class="jump" title="Tap Byte for a tip" aria-label="Tap Byte for a tip" onclick="meetByte()"><span>Tap me!</span></button><div class="label">World ${String(selected+1).padStart(2,'0')} &nbsp; / &nbsp; 08</div><h2>${a.title}</h2><p>${a.desc}</p><div class="flex">${meter(count,5)} ${count} / 5 steps</div></div>
 <div class="path">${a.lessons.map((l,j)=>{
 let i=selected*5+j,status=passed(i)?'done':cur===i?'current':'locked'
 return `<button class="row ${status}" onclick="openLesson(${i})"><span class="tile">${icon(passed(i)?'check':['terminal','keyboard','chat','math','Achievements'][j])}</span><span class="grow"><span class="label">${j===4?'Milestone':'Step '+(j+1)}</span><h3>${l.title}</h3></span><span class="reward">${icon('xp')} ${points(i)} XP</span>${cur===i?`<span class="primary flex">${S.draft[id(i)]!==undefined?'Resume':'Start'} ${icon('right')}</span>`:icon(passed(i)?'right':'lock')}</button>`}).join('')}</div>
 <h2 style="margin:24px 0 16px">All worlds</h2>${W.map((v,j)=>`<button class="block" onclick="home('Learn',${j})"><span class="dim">0${j+1}</span><span class="grow">${v.title}<p class="dim small">${v.desc}</p></span>${icon(j>world?'lock':j<world||cur<0?'check':'right')}</button>`).join('')}</div>${rail()}</div>`
 draw($('.hero canvas'),false,selected);draw($('.avatar'),true)
 $('.avatar').onclick=coach
 }else if(p==='Practice'){
 main.innerHTML=`<div class="page"><div class="line"><h1>Practice</h1>${toggle()}</div><p class="dim">Choose any drill or replay a solved step. Practice counts toward your streak and daily quests. XP is awarded once.</p>${bank()}<h2 style="margin:26px 0 14px">Path review</h2>${L.slice(0,40).map((l,i)=>passed(i)?`<button class="block" onclick="openLesson(${i})">${icon('reset')}<span class="grow">${l.title}</span><small>${W[Math.floor(i/5)].title}</small></button>`:'').join('')||`<div class="card"><h2>Your first challenge awaits</h2><p style="margin:15px 0">Solve Hello, World! to add it to your practice list.</p><button class="primary" onclick="home();openLesson(0)">Start learning ${icon('right')}</button></div>`}</div>`
 draw($('.page .avatar'),true)
 }else{
 let total=Object.keys(S.done).length
 let badges=[['First spark','Solve your first step',total>=1],['Bilingual','Solve a step in each language',["py","cpp"].every(k=>Object.keys(S.done).some(v=>v.startsWith(k)))],['On fire','Learn for 3 days in a row',Object.keys(S.days).some(d=>[1,2].every(n=>S.days[new Date(+new Date(d)-n*86400000).toISOString().slice(0,10)]))],['Centurion','Earn 100 XP',xp>=100],...Object.keys(langs).flatMap(k=>W.map((a,j)=>[a.title,langs[k]+' · Complete world '+(j+1),S.done[k+(j*5+4)]]))]
 main.innerHTML=`<div class="page"><h1>Achievements</h1><p class="dim">${badges.filter(b=>b[2]).length} of ${badges.length} badges earned · ${total} / 320 problems solved</p><div class="badge">${badges.map(([title,desc,ok])=>`<div class="card flex ${ok?'':'locked'}"><div class="tile">${icon(ok?'Achievements':'lock')}</div><div><h3>${title}</h3><small>${desc}</small></div></div>`).join('')}</div></div>`
 }
}
function closePop(){pauseLab();silence();$('#modal').innerHTML=''}
function pop(title,msg,buttons){
 pauseLab();silence()
 $('#modal').innerHTML=`<div class="overlay"><div class="card popup">${robot}<h2>${title}</h2><p>${msg}</p><div class="flex">${buttons}</div></div></div>`;draw($('.popup canvas'),true)
 const avatar=$('.popup canvas')
 avatar.title='Stop speech'
 avatar.onclick=silence
}
let group=-1,feedback='',review=false
function bank(){
 let offset=40
 return `<div class="line"><h2>Problem library</h2><span class="chip">${L.slice(40).filter((_,j)=>passed(j+40)).length} / 120 solved</span></div>
 ${quizCard()}<input id="search" type="search" placeholder="Search by problem or topic" aria-label="Search problems" oninput="filterBank(this.value)">
 <div id="library">${B.map((a,j)=>{
 let start=offset;offset+=a.lessons.length
 return `<details class="card" ${group===j?'open':''}><summary>${a.title}<span style="float:right">${a.lessons.filter((_,k)=>passed(start+k)).length} / ${a.lessons.length}</span></summary><p class="dim small" style="margin:12px 0">${a.desc}</p>${a.lessons.map((l,k)=>`<button class="block" onclick="group=${j};openLesson(${start+k})"><span class="grow">${l.title}</span>${passed(start+k)?icon('check'):'+10 XP'}</button>`).join('')}</details>`
 }).join('')}</div>`
}
function filterBank(q){
 for(let d of document.querySelectorAll('#library details')){
 let hits=0
 for(let b of d.querySelectorAll('button')){
 let match=(d.querySelector('summary').innerText+b.textContent).toLowerCase().includes(q.trim().toLowerCase())
 b.style.display=match?'flex':'none';if(match)hits++
 }
 d.hidden=!hits;d.open=!!q&&!!hits
 }
}
function coach(){
 let n=next()
 pop("Hi, I’m Byte!",n===-1?'You finished the path! Try the interview problems in Practice.':`Let’s try “${L[n].title}”. ${n===0?'I’ll walk you through your first line of code.':'Start with the example, then change the code. Ask me for a hint whenever you get stuck.'}`,`<button class="secondary" onclick="closePop()">Later</button><button class="primary" onclick="${n<0?"home('Practice')":'openLesson('+n+')'}">${n<0?'Practice':'Let’s go'}</button>`)
 say('Hi, I am Byte! '+$('.popup p').innerText)
}
function guide(l){return l.guide[0]+' '+(l.guide[lang==='py'?1:2]||'')}
function help(mode){
 let l=L[index],s=l[lang],msg=guide(l),code=$('#code').value
 if(mode===1)msg=index<40?`Find this part of the starter code. <pre>${esc(s[2])}</pre>${index===0?'Replace Hi with Hello, World! Keep the quotes.':esc(l.guide[0])}`:esc(guide(l))
 if(mode===2){
 let err=feedback
 msg=err.includes('Indentation')?'Indent all lines inside a block by four spaces.':err.includes('NameError')?'Check your spelling and quotes. Unquoted words are treated as names.':err.includes('SyntaxError')?'Check the line marked by Python. Look for missing quotes, parentheses or a colon.':err.includes('ValueError')?'Check the input. int needs a whole number like 5.':err.includes('EOFError')?'Your code asked for another line. Check how many lines are supplied.':err.includes('expected')&&lang==='cpp'?'Check for a missing semicolon, brace or closing quote near the compiler’s line number.':err.includes('not declared')?'Declare each variable before using it and check capitalization.':code.trim()===s[0].trim()?'This is still the starter. Try changing one line first.':err?esc(err):'Try Run code first. I can help you read the result. Look at the sample and check capitalization and spaces.'
 }
 if(mode===3)msg=`Here is one way to solve it. Try writing it yourself, then explain each line aloud.<pre>${esc(s[1])}</pre>`
 if(mode===4)msg=`The program receives <pre>${esc(l.tests[0][0]||'(no input)')}</pre>It should display <pre>${esc(l.tests[0][1]||'(empty)')}</pre>Run code tries your own input. Check answer tries all ${l.tests.length} examples and tests.`
 $('#reply').innerHTML=msg
 effect('hint');say(mode===3?'Here is one solution. Try explaining each line aloud.':$('#reply').innerText)
 $('#reply').scrollIntoView({block:'nearest'})
}
function openLesson(i){
 if(busy)return
 if(i<40&&!passed(i)&&i!==next())return pop(L[i].title,`${L[i].task} Finish “${L[next()].title}” to keep moving toward this step.`,`<button class="secondary" onclick="closePop()">Close</button><button class="primary" onclick="openLesson(next())">Continue</button>`)
 closePop();index=i;key=id(i);feedback='';review=passed(i)&&page==='Practice'
 let l=L[i],s=l[lang],code=review?s[0]:S.draft[key]??s[0]
 $('main').innerHTML=`<div class="line" style="margin:18px 0"><button onclick="back()">${icon('back')} ${page==='Practice'?'Practice':'Learning path'}</button><span class="chip">${passed(i)?'Review':'+'+points(i)+' XP'}</span></div>
 <div class="lesson"><section class="card"><div class="label">${i<40?W[Math.floor(i/5)].title+' · Step '+(i%5+1):'Practice · '+langs[lang]}</div><h1>${l.title}</h1><p>${esc(l.task)}</p>
 <div class="flex" style="margin:18px 0 9px">${robot}<div><b>Byte</b><br><small>Offline tutor</small></div><button class="listen secondary" onclick="lessonVoice()">▶ Listen</button></div><div id="reply">${esc(guide(l))}</div>
 <div class="choices">${['Explain','Hint','Check my mistake','Solution','Example'].map((v,j)=>`<button onclick="help(${j})">${v}</button>`).join('')}</div>
 <button class="demo" onclick="launchLab(index===4?1:index>=10&&index<15?2:index>=20&&index<40?3:0)">${icon('play')} Byte’s playground</button>
 <h3>Expected output</h3><pre>${esc(l.tests[0][1])}</pre></section>
 <section class="card editor"><div class="line pad"><b>${icon('terminal')} &nbsp; ${langs[lang]} &nbsp; <small>main.${lang}</small></b><button class="dim" onclick="resetCode()">${icon('reset')} Reset</button></div>
 <textarea spellcheck="false" autocapitalize="off" id="code" aria-label="Code editor" rows="${Math.min(17,Math.max(7,code.split('\n').length+1))}"></textarea>
 <div class="pad tools"><label for="stdin">Input <small> · Edit to try your own values</small></label><textarea spellcheck="false" id="stdin" rows="${Math.max(1,l.tests[0][0].split('\n').length)}" placeholder="No input needed"></textarea>
 <div class="line"><button class="secondary" onclick="run(false)">${icon('play')} Run code</button><button class="primary" onclick="run(true)">Check answer ${icon('check')}</button></div></div>
 <div class="pad" id="result" aria-live="polite"><small>Output will appear here. Ctrl + Enter runs your code.</small></div></section></div>`
 draw($('.lesson .avatar'),true);let ed=$('#code');ed.value=code;$('#stdin').value=l.tests[0][0]
 ed.oninput=()=>{if(!review){S.draft[key]=ed.value;save()}}
 ed.onkeydown=e=>{
 if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();ed.setRangeText('    ',ed.selectionStart,ed.selectionEnd,'end');ed.oninput()}
 if(e.key==='Enter'&&e.ctrlKey){e.preventDefault();run(false)}
 }
 window.scrollTo(0,0)
 effect('start');say(l.title+'. '+l.task)
}
function back(){if(busy)return;home(page,index<40?Math.floor(index/5):-1);if(page==='Practice'&&group>=0)document.querySelector('#library details[open]')?.scrollIntoView()}
function resetCode(){
 if(!busy)pop('Reset this code?','Your current edits will be replaced with the starter code.',`<button class="secondary" onclick="closePop()">Cancel</button><button class="primary" onclick="restore()">Reset</button>`)
}
function restore(){closePop();$('#code').value=L[index][lang][0];$('#code').oninput()}
function run(check){
 if(busy)return
 silence();effect('run');busy=true;checking=check
 $('#code').readOnly=true
 $('#result').innerHTML='<span class="mint">Byte is running your code…</span>'
 document.querySelectorAll('.tools button').forEach(b=>b.disabled=true)
 post({op:'run',lang,code:$('#code').value,inputs:check?L[index].tests.map(t=>t[0]):[$('#stdin').value]})
}
function finish([res,date]){
 busy=false;today=date;$('#code').readOnly=false
 document.querySelectorAll('.tools button').forEach(b=>b.disabled=false)
 let l=L[index],r=$('#result'),fail=res.findIndex((v,j)=>v.error!==undefined||checking&&v.out!==l.tests[j][1].trim()),item=res[Math.max(0,fail)]
 feedback=''
 if(item.error!==undefined){
 effect('retry');say('Let’s fix this. Click Ask Byte for a clue.')
 feedback=item.error
 r.innerHTML=`<b class="bad">Let’s fix this</b><pre>${esc(item.error)}</pre><button class="secondary" onclick="help(2)">Ask Byte</button>`
 }else if(!checking){
 effect('step')
 r.innerHTML=`<b>Output</b><pre>${esc(item.out||'(empty)')}</pre><small>Press Check answer when you’re ready.</small>`
 feedback=item.out===l.tests[0][1]?'Looks like the sample! Check your answer to try every test.':'Compare the output with the example for the same input. Try Check answer to see the first difference.'
 }else if(fail>=0){
 effect('retry');say('Almost! Compare your output with the expected result.')
 feedback=`For ${l.tests[fail][0]||'no input'}, I expected “${l.tests[fail][1]}” but saw “${item.out.slice(0,100)}”. ${fail?'Make sure your code works for different inputs.':'Check the exact spelling, punctuation and spaces.'}`
 r.innerHTML=`<b class="bad">Test ${fail+1} of ${l.tests.length} needs a change</b><pre>Input    ${esc(l.tests[fail][0]||'(none)')}\nExpected ${esc(l.tests[fail][1]||'(empty)')}\nYours    ${esc(item.out||'(empty)')}</pre><button class="secondary" onclick="help(2)">Ask Byte</button>`
 }else{
 let first=!passed(index),award=first?points(index):0
 S.done[key]=true;(S.days[today]??={})[key]=true;save();bar()
 r.innerHTML=`<b class="good">All ${res.length} tests passed!</b>`
 let advance=index<39&&page==='Learn',milestone=index<40&&index%5===4
 pop(index===39?'Path complete!':milestone?'World complete!':first?'You did it!':'Great practice!',`${award?'+'+award+' XP · ':''}${streak} day streak<br>${milestone?'You earned the '+W[Math.floor(index/5)].title+' badge.':index===0?'You just made the computer speak. Next, let’s make it listen.':'All tests passed. Nice work!'}`,`<button class="secondary" onclick="closePop()">Review</button><button class="primary" onclick="${advance?'openLesson('+(index+1)+')':'home(page)'}">${advance?'Next step':page} ${icon('right')}</button>`)
 effect(milestone?'badge':'done');burst()
 say(milestone?'World complete! You earned a new badge.':award?'Well done! You earned '+award+' experience points.':'Nice practice! All tests passed.')
 return
 }
 r.scrollIntoView({block:'nearest'})
}

const common=`What is a variable?|A name for a value|A kind of loop|A compiler error|A variable lets you refer to a value by name later.
What does a Boolean represent?|True or false|Only positive numbers|Any sentence|Conditions use Boolean values to select a branch.
Which operator checks equality?|==|=|!=|A single equals sign assigns a value. Two test equality.
What is 17 % 5?|2|3|5|Five goes into seventeen three times with two left over.
Which index selects the third element?|2|3|1|Count positions from zero, so the first three are 0, 1 and 2.
What does break do in nested loops?|Ends the nearest loop|Ends all loops|Skips only one turn|The enclosing loop can keep going.
What does continue do in a loop?|Skips to the next iteration|Returns from the function|Stops the loop|Statements after continue in that iteration are skipped.
What does return do?|Leaves a function|Always displays a message|Starts another loop|A function can send a result back to its caller without displaying it.
Why does recursion need a base case?|To stop calling itself|To reverse the input|To sort the result|Each recursive call should move toward a stopping condition.
What is a class?|A blueprint for objects|A loop counter|A compiler|A class groups data and behavior. An object is an instance.
What is encapsulation?|Bundling data with its operations|Sorting numbers|Calling a function twice|A class can expose a small interface and hide internal details.
What is inheritance?|Deriving a class from another|Duplicating an array|Converting text to integers|A derived class can reuse and specialize behavior from a base class.
What is polymorphism?|One interface with different behaviors|Storing only integers|Printing an object|For example, different shapes can implement area in different ways.
What does O(1) mean?|Work stays bounded as input grows|Exactly one instruction|Work doubles with input|Reading an array element by index is a common example.
What is the time cost of checking each of n items once?|O(n)|O(1)|O(n²)|Each item adds roughly the same amount of work.
Two nested loops each run n times. How many inner iterations?|n²|2n|n|For each of n outer turns there are n inner turns.
What does binary search require on a numeric array?|Sorted values|All values different|An even number of values|The order lets you discard half of the remaining search range.
What is the worst-case time of binary search on a sorted array?|O(log n)|O(n²)|O(n)|Repeated halving takes about log base two of n comparisons.
Which item leaves a stack first?|Most recently added|Oldest item|Smallest item|Last in, first out. Think of undoing your last edit.
Which item leaves a standard queue first?|Oldest item|Newest item|Largest item|First in, first out. Think of a waiting line.
What does a set store?|Unique values|Only sorted numbers|Duplicate entries by default|Adding the same value twice leaves one copy.
What is a hash collision?|Different keys share a hash|A loop never stops|A missing index|A hash table must still compare keys to tell them apart.
Which algorithm explores an unweighted graph level by level?|Breadth-first search|Binary search|Insertion sort|A queue lets breadth-first search visit neighbors before moving outward.
What makes a linked list different from an array?|Nodes link to other nodes|Index access is always constant time|It must be sorted|Reaching a position may require following many links.
What does dynamic programming reuse?|Solutions to smaller subproblems|Only sorted arrays|Compiler warnings|Save subproblem results instead of recalculating them.` 
const specific={py:`What does input() return?|A string|An integer|A list|Use int(input()) when the line contains a whole number.
Which sequence can change its elements?|list|tuple|str|Lists allow item assignment. Strings and tuples do not.
What does range(2, 5) produce?|2, 3, 4|2, 3, 4, 5|3, 4, 5|The stop value is excluded.
What is 7 // 2?|3|3.5|1|Floor division rounds down. The remainder is 1.
What does s[-1] select for a nonempty string?|Last character|First character|Length|Negative indexes count from the end.
Which expression makes an empty dictionary?|{}|[]|()|A dictionary maps keys to values. Use set() for an empty set.
How do you check whether x is None?|x is None|x = None|x in None|is checks object identity. None is a single shared object.
After b = a for a list, what happens when b.append(1) runs?|a changes too|a stays unchanged|A copy is created|Both names refer to the same list. Use a.copy() for a shallow copy.
Which part of try handles an exception?|except|elif|def|An except block can catch a specific error such as ValueError.
What does self usually refer to in an instance method?|The current object|The parent module|A global variable|The instance is passed as the first parameter.
Which defines a function?|def|func|function|Follow def with a name, parameters, a colon and an indented body.
What does enumerate provide by default?|Index and value|Only the value|Only the length|Use for i, x in enumerate(a) to read positions and elements.
What is [x*x for x in range(3)]?|[0, 1, 4]|[1, 4, 9]|[0, 1, 2]|A list comprehension evaluates the expression for each item.
What does yield create in a normal function?|A generator function|A class|A sorted list|Calling it produces a generator that supplies values on demand.
What does a function return if it reaches the end without return?|None|0|False|Python supplies None when no explicit value is returned.`,
cpp:`What is a compiler’s role?|Translate source code|Display only text|Collect keyboard input|G++ compiles your C++ code before it runs.
What is the usual starting function of a C++ program?|main|start|init|Execution of your program’s main instructions starts here.
Which type holds a single ordinary character?|char|string|bool|A character literal uses single quotes.
What is 7 / 2 for two int operands?|3|3.5|4|Integer division truncates toward zero.
What does const int x = 3 mean?|x cannot be reassigned|x is a string|x can only increase|const makes this integer read-only after initialization.
What is a pointer?|A value holding an address or null|Always a number count|A loop|Use &x to get the address of x and *p to access the pointed-to object when valid.
What does int& r = x create?|An alias for x|An independent copy|A null pointer|Assigning through r changes x itself.
How can a function change the caller’s int through its parameter?|Take int& x|Take int x|Take const int& x|A writable reference lets the function update the original variable.
Which container is a resizable array?|vector|pair|stack|A vector keeps its elements in contiguous storage for ordinary element types.
What does push_back do to a vector?|Adds an element at the end|Removes the first item|Sorts it|The size grows by one.
Which operator reads formatted input from cin?|>>|<<|==|The extraction operator sends the next value into a variable.
What is a constructor for?|Initializing a new object|Ending a loop|Freeing all memory|A constructor has the same name as its class.
When is a local automatic object normally destroyed?|When its scope ends|At the next line|Only at system shutdown|The destructor runs as the object leaves scope.
What is the default member access in a class?|private|public|protected|A struct defaults to public while a class defaults to private.
What is function overloading?|Same name with different parameter lists|Calling a function repeatedly|Changing only the return type|The compiler selects an overload from its arguments.`}
function questions(){return (common+'\n'+specific[lang]).split('\n').map(x=>x.split('|'))}
function quizCard(){
 let n=questions().filter((_,i)=>S.quiz?.[id(i)]).length
 return `<button class="block" style="margin:18px 0 0" onclick="quiz()">${robot}<span class="grow">Interview with Byte<small style="display:block;margin-top:5px">${n} / 40 concepts mastered · ${langs[lang]}</small></span>${icon('right')}</button>`
}
function quiz(i){
 S.quiz??={}
 let qs=questions()
 if(i===undefined){i=qs.findIndex((q,j)=>!S.quiz[id(j)]);if(i<0)i=0}
 let q=qs[i],answers=[1,2,3],a=Math.floor(Math.random()*3)
 answers.push(...answers.splice(0,a))
 pop('Question '+(i+1)+' / '+qs.length,esc(q[0]),'<div style="width:100%">'+answers.map(j=>`<button class="block" onclick="answer(${i},${j})">${esc(q[j])}</button>`).join('')+'<button onclick="closePop()">Back to practice</button></div>')
 say(q[0])
}
function answer(i,j){
 let q=questions()[i]
 if(j===1){S.quiz[id(i)]=true;save()}
 pop(j===1?'Correct!':'Let’s review',`<b>${esc(q[1])}</b><br>${esc(q[4])}`,`<button class="secondary" onclick="home('Practice')">Finish</button><button class="primary" onclick="${j!==1?'quiz('+i+')':i===39?"home('Practice')":'quiz('+(i+1)+')'}">${j!==1?'Retry':i===39?'Done':'Next'}</button>`)
 effect(j===1?'done':'retry')
 if(j===1)burst()
 say((j===1?'Correct! ':'Let’s review. ')+q[4])
}
post({op:'load'})
