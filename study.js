// Chapters use the original problem IDs so existing solutions and XP survive.
let book, currentChapter=-1
const chapters=()=>book[lang]
const mark=j=>lang+':'+chapters()[j].num
const required=j=>chapters()[j].tasks.slice(0,chapters()[j].num.startsWith('P')?4:3)
const mastered=j=>S.checks[mark(j)]&&required(j).every(passed)
function nextChapterIndex(){
 const j=chapters().findIndex((_,i)=>!mastered(i))
 return j<0?chapters().length:j
}
const stageTitle=c=>c.num.startsWith('P')?'Challenge '+c.num.slice(1):'Chapter '+c.num
const sectionName=(j)=>lang==='py'?['First programs','Building blocks','Writing bigger programs','Interview practice'][j]:['First programs','Decisions & types','Objects & collections','Advanced C++','Interview practice'][j]
function band(j){
 const k=lang==='py'?[0,4,7,10]:[0,6,15,23,32]
 return k.filter(x=>x<=j).length-1
}
function drawMap(w){
 currentChapter=-1
 let list=chapters(),cur=nextChapterIndex(),target=Math.min(cur,list.length-1)
 selected=w<0?band(target):w
 const rows=list.map((c,j)=>({c,j})).filter(x=>band(x.j)===selected)
 const n=rows.filter(x=>mastered(x.j)).length
 const groups=[...new Set(list.map((_,j)=>band(j)))]

 $('main').innerHTML=`<div class="layout"><div><div class="line heading"><h1>Learning path</h1>${toggle()}</div>
 <div class="hero"><span class="glints" aria-hidden="true"></span><canvas width="300" height="76"></canvas><button class="jump" title="Tap Byte for a tip" aria-label="Tap Byte for a tip" onclick="meetByte()"><span>Tap me!</span></button>
 <div class="label">${langs[lang]} · Unit ${selected+1} of ${groups.length}</div><h2>${sectionName(selected)}</h2>
 <p>${selected===0?'Start with the notes. Try code when you’re ready.':'Read, check your understanding and solve.'}</p><div class="flex">${meter(n,rows.length)} ${n} / ${rows.length} chapters</div></div>
 <div class="unitNav">${groups.map(k=>`<button title="${sectionName(k)}" class="${selected===k?'on':''}" onclick="home('Learn',${k})">${k===groups.length-1?icon('Achievements'):k+1}<span>${sectionName(k)}</span></button>`).join('')}</div>
 <div class="trail">${rows.map(({c,j},i)=>{
  const done=mastered(j),active=j===cur
  const shift=[0,32,60,32,0,32][i%6]
  return `<button class="station ${done?'finished':active?'todayStep':'later'}" style="--shift:${shift}px" onclick="study(${j})">
    <span class="orb">${icon(done?'check':active?'star':i===rows.length-1?'Achievements':'Learn')}</span>
    <span class="grow"><small class="label">${stageTitle(c)}</small><b>${c.title}</b><small>${c.sections.length} notes · ${c.tasks.length} problems</small></span>
    ${active?`<span class="primary">${S.checks[mark(j)]||S.reading[mark(j)]?'Resume':'Start'} ${icon('right')}</span>`:done?'Review':'Preview'}</button>`
 }).join('')}</div>
 <button class="block" onclick="home('Learn',${band(target)})">Course progress · ${cur} of ${list.length} chapters ${icon('target')}</button></div>${rail()}</div>`
 draw($('.hero canvas'),false,selected);draw($('.avatar'),true);$('.avatar').onclick=coach
}
function coach(){
 let i=Math.min(nextChapterIndex(),chapters().length-1)
 let msg=nextChapterIndex()===chapters().length?'Your guided path is complete. Try any remaining workouts.':'Start with '+chapters()[i].title+'. Read one idea at a time, then try the check at the bottom. You can listen to any note.'
 pop('Hi, I’m Byte!',esc(msg),`<button onclick="closePop()">Later</button><button class="primary" onclick="study(${i})">Read notes</button>`)
 say(msg)
}
function jumpNote(id){
 const target=document.getElementById(id)
 if(target)target.scrollIntoView({behavior:motion()?'smooth':'auto',block:'start'})
}
function study(j,at=''){
 if(busy)return
 window.noteWatcher?.disconnect();page='Learn';closePop();currentChapter=j;selected=band(j);index=-1;bar()
 const c=chapters()[j],enabled=j<=nextChapterIndex(),k=mark(j),was=S.reading[k],ok=S.checks[k]
 const topics=c.sections
 const nav=topics.map(([name],i)=>`<button onclick="readNote(${i})"><span>${i+1}</span>${esc(name)}</button>`).join('')
 $('main').innerHTML=`<div class="line bookBar"><button onclick="home('Learn',${selected})">${icon('back')} Learning path</button><span class="chip">${langs[lang]} · ${stageTitle(c)}</span></div>
 <div class="studyGrid"><aside class="contents card"><div class="flex">${robot}<div><h3>Chapter notes</h3><small>${topics.length} ideas to learn</small></div></div>
 ${meter(ok?topics.length:was||0,topics.length)}${nav}
 <button onclick="jumpNote('concept')">${icon('target')} Quick check</button><button onclick="jumpNote('workout')">${icon('terminal')} Exercises</button></aside>
 <article class="reading"><div class="intro"><div class="label">${stageTitle(c)} · ${langs[lang]}</div><h1>${c.title}</h1>
 <p>${j===0?'You can start here without any coding experience. I’ll show you what every symbol does before you type.':'Learn each idea below. Then check your understanding and put it to work.'}</p>
 ${!enabled?`<button class="secondary" onclick="study(${nextChapterIndex()})">Preview · Return to my chapter ${icon('right')}</button>`:was&&!at?`<button class="secondary" onclick="jumpNote('${ok?'workout':'note'+(was-1)}')">Continue where I left off ${icon('right')}</button>`:''}</div>
 ${topics.map(([title,body,code],i)=>`<section class="note card" id="note${i}"><div class="line"><div class="flex"><span class="bubble">${i+1}</span><h2>${esc(title)}</h2></div><button class="speakNote" title="Listen to this note" aria-label="Listen to note ${i+1}" onclick="voiceNote(${i})">${icon('speaker')}</button></div>
 <p>${esc(body)}</p>${j===0&&title==='Explore the program'?codeReader():code?`<pre>${esc(code)}</pre>`:''}</section>`).join('')}
 <section class="card checkpoint" id="concept"></section>
 <section id="workout"></section></article></div>`
 draw($('.contents canvas'),true)
 concept();workout()
 window.scrollTo(0,0)
 if(at)requestAnimationFrame(()=>document.getElementById(at)?.scrollIntoView())
 else if(was&&enabled&&!mastered(j)&&was>2)requestAnimationFrame(()=>document.getElementById(ok?'workout':'note'+(was-1))?.scrollIntoView())
 if(enabled){
  const observer=new IntersectionObserver(entries=>{
   if(currentChapter!==j||page!=='Learn'){observer.disconnect();return}
   const visible=entries.filter(e=>e.isIntersecting)
   if(visible.length){
    const active=Number(visible[0].target.id.slice(4))
    document.querySelectorAll('.contents button').forEach((el,i)=>el.classList.toggle('here',i===active))
   }
   const n=Math.max(0,...entries.filter(e=>e.isIntersecting).map(e=>Number(e.target.id.slice(4))+1))
   if(n>(S.reading[k]||0)){S.reading[k]=n;save();$('.contents .meter div').style.width=(100*n/topics.length)+'%'}
  },{threshold:.52})
  document.querySelectorAll('.note').forEach(el=>observer.observe(el))
  window.noteWatcher=observer
 }
}
function readNote(i){jumpNote('note'+i)}
let readingVoice=-1
function voiceNote(i){
 if(speaking&&readingVoice===i){silence();return}
 const note=chapters()[currentChapter].sections[i]
 say(note[0]+'. '+note[1],true);readingVoice=i
 if(speaking)$('#note'+i+' .speakNote').textContent='■ Stop'
}
function concept(){
 const c=chapters()[currentChapter],j=currentChapter,ok=S.checks[mark(j)]
 const [question,a,,,why]=c.quiz
 const answers=[1,2,3],offset=(j*7+question.length)%3
 answers.push(...answers.splice(0,offset))
 $('#concept').innerHTML=`<div class="label">Quick check · ${ok?'Passed':'One question'}</div><h2>${esc(question)}</h2>
 ${ok?`<div class="answer good">${icon('check')} ${esc(a)}</div><p>${esc(why)}</p><button class="secondary" onclick="retryConcept()">Review question</button>`:answers.map(i=>`<button class="option" onclick="pickAnswer(this,${i})">${esc(c.quiz[i])}</button>`).join('')}<p id="response" aria-live="polite"></p>`
}
function retryConcept(){
 if(busy)return
 const k=mark(currentChapter),old=S.checks[k]
 S.checks[k]=false;concept();S.checks[k]=old
}
function pickAnswer(btn,i){
 if(busy)return
 const j=currentChapter,c=chapters()[j]
 if(i!==1){
  btn.classList.add('miss');$('#response').textContent='Try again. '+c.quiz[4];effect('retry');say(c.quiz[4]);return
 }
 S.checks[mark(j)]=true;save();concept();if(index<0)workout();effect('done');say('That’s right. '+c.quiz[4]);jumpNote('concept')
}
function workout(){
 const j=currentChapter,c=chapters()[j],ok=S.checks[mark(j)],open=j<=nextChapterIndex(),core=required(j)
 const done=mastered(j),tasks=c.tasks
 $('#workout').innerHTML=`<div class="line"><h2>Chapter exercises</h2><span class="chip">${core.filter(passed).length} / ${core.length} core</span></div>
 <p class="dim">${!open?'Finish earlier chapters to start these exercises.':!ok?'Pass the quick check above to begin.':'Solve the core problems in order. Extra practice is optional.'}</p>
 ${tasks.slice(0,core.length).map((i,n)=>{
 let ready=ok&&open&&(passed(i)||n>=core.length||core.slice(0,n).every(passed))
 return `<button class="taskButton" ${ready?'':'disabled'} onclick="openLesson(${i})"><span class="bubble">${passed(i)?icon('check'):ready?n+1:icon('lock')}</span><span class="grow">${esc(L[i].title)}<small>${esc(L[i].task)}</small></span>${passed(i)?'Review':'+'+points(i)+' XP'}</button>`
 }).join('')}
 ${!open?`<button class="primary" onclick="study(${nextChapterIndex()})">Go to current chapter</button>`:done?advanceButton():''}
 ${tasks.length>core.length?`<details><summary class="more">Extra practice · ${tasks.length-core.length} problems</summary>${tasks.slice(core.length).map(i=>`<button class="taskButton" ${open&&ok?'':'disabled'} onclick="openLesson(${i})"><span class="bubble">${icon(passed(i)?'check':'terminal')}</span><span class="grow">${esc(L[i].title)}<small>${esc(L[i].task)}</small></span>${passed(i)?'Review':'+'+points(i)+' XP'}</button>`).join('')}</details>`:''}
 <div id="exercise"></div>`
}
function advanceButton(){
 const j=currentChapter+1
 return j<chapters().length?`<button class="primary" onclick="study(${j})">Next · ${chapters()[j].title} ${icon('right')}</button>`:`<button class="primary" onclick="home('Practice')">More practice</button>`
}
function finishWorkout(earned,first){
 const j=currentChapter,core=required(j),nextId=core.find(i=>!passed(i))
 const done=mastered(j)
 const jump=done?advanceButton():`<button class="primary" onclick="openLesson(${nextId})">Next problem ${icon('right')}</button>`
 pop(done&&first&&core.includes(index)?'Chapter complete!':'All tests passed!',(earned?'+'+earned+' XP · ':'')+(done?'You’ve finished the core problems.':'Keep going, one problem at a time.'),`<button class="secondary" onclick="study(${j},'workout')">Exercises</button>${jump}`)
 effect(done?'badge':'done');burst();say(done?'Great work! You finished this chapter.':'You got it! Ready for the next problem?')
}

// A learner can inspect individual symbols without running or changing code.
const symbols={
 '#':'Read this as hash. It starts the directive on this line.',
 'include':'Ask the preprocessor to bring in a header before compilation.',
 '<iostream>':'The angle brackets enclose the header name. The letters i and o stand for input and output. This header declares the standard streams.',
 'int':'The starting function hands a whole number back to the operating system.',
 'main':'The name of the function that starts this program.',
 '()':'Here the empty parentheses mean that main takes no parameters.',
 '{':'Start the block of instructions belonging to main.',
 'std':'The standard library keeps its names in a namespace called std.',
 '::':'Look inside the group on the left for the name on the right.',
 'cout':'The standard output stream, usually connected to the screen.',
 '<<':'Insert the value on the right into the stream on the left. Read this as “send Ready to the screen”.',
 '"Ready"':'The two double quotes mark the start and end of the text. Only Ready will appear.',
 ';':'End this statement. The next instruction is separate.',
 'return':'End main and send a result back to the operating system.',
 '0':'The result zero means success. It does not print a zero.',
 '}':'End the block that started with the opening brace.',
 'print':'Call Python’s built-in display function. It normally finishes with a new line.',
 '(':'Start the list of arguments you want to pass to print.',
 ')':'Finish the list of arguments. This completes the call.'
}
const tokenRows={
 cpp:[['#','include',' ','<iostream>'],['int',' ','main','()',' ','{'],['    ','std','::','cout',' ','<<',' ','"Ready"',';'],['    ','return',' ','0',';'],['}']],
 py:[['print','(','"Ready"',')']]
}
function codeReader(){
 const lines=tokenRows[lang].map(row=>row.map(t=>t.trim()?'<button class="token '+(t==='"Ready"'?'literal':'')+'" aria-pressed="false" onclick="inspectSymbol(this)">'+esc(t)+'</button>':t).join('')).join('\n')
 return '<div class="reader"><div class="label">Tap any part to explore</div><pre>'+lines+'</pre><div class="explainToken" aria-live="polite">Choose a word or symbol above to learn its job.</div></div>'
}
function inspectSymbol(btn){
 const t=btn.textContent
 for(const el of document.querySelectorAll('.token'))el.setAttribute('aria-pressed',String(el===btn))
 $('.explainToken').innerHTML='<b>'+esc(t)+'</b> &nbsp; '+esc(symbols[t])
 effect('step');say(symbols[t])
}
