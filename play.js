// Sound is synthesized locally. No network or pre-recorded samples.
let audio, master, speech, serial=0, speaking=false, voiceUnavailable=false
const playing = new Set()
let queuedUntil=0
const tunes={
 tap:[587], start:[392,587,784], run:[440,659], hint:[659,880,988],
 retry:[392,330], done:[523,659,784,1047], badge:[523,659,784,988,1047,1319,1568],
 coin:[988,1319], step:[523,784], tick:[784]
}
function soundEngine(){
 try{
  if(!audio){
   audio=new AudioContext()
   master=audio.createGain()
   master.connect(audio.destination)
  }
  master.gain.value=S.volume/100
  if(audio.state==='suspended')audio.resume()
  return true
 }catch{notice('Audio is unavailable. You can keep learning with text.');return false}
}
function effect(name){
 if(!S?.effects||!S.volume||!soundEngine())return
 let gap=name==='tap' ? .035 : name==='retry' ? .16 : .084
 tunes[name].forEach((frequency,i)=>{
  let wave=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*gap
  wave.type=name==='retry'?'sine':'triangle'
  wave.frequency.value=frequency
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(name==='tap' ? .07 : .21,t+.006)
  gain.gain.exponentialRampToValueAtTime(.0001,t+gap*2.2)
  wave.connect(gain);gain.connect(master);wave.start(t);wave.stop(t+gap*2.3)
 })
}
function talking(on){
 if(!on){
  readingVoice=-1
  for(const btn of document.querySelectorAll('.speakNote'))btn.innerHTML=icon('speaker')
 }
 speaking=on;musicLevel()
 document.body.classList.toggle('talking',on)
 for(let b of document.querySelectorAll('.listen'))b.textContent=on?'■ Stop':'▶ Listen'
}
function silence(){
 serial++
 if(speaking)post({op:'stopSpeech'})
 for(const source of playing){source.onended=null;source.stop()}
 playing.clear();speech=null;queuedUntil=0
 talking(false)
}
function say(text,manual=false){
 silence()
 if(!manual&&(!S.narrate||voiceUnavailable))return
 if(!neuralReady){if(manual)notice('Run install_voice.py and reopen ByteQuest to enable speech.');return}
 if(!S.volume){if(manual)notice('Turn up the volume in Sound settings.');return}
 if(!soundEngine())return
 talking(true)
 post({op:'speak',serial,speed:S.speed,text:text.slice(0,650)})
}
function playSpeech([ticket,pcm,last=true]){
 if(ticket!==serial)return
 voiceUnavailable=!pcm
 if(!pcm){talking(false);notice('Speech unavailable. Check the voice pack and try Listen again.');return}
 const bytes=atob(pcm),buffer=audio.createBuffer(1,bytes.length/2,22050),out=buffer.getChannelData(0)
 for(let i=0;i<out.length;i++){
  let n=bytes.charCodeAt(i*2)+256*bytes.charCodeAt(i*2+1)
  out[i]=(n>=32768?n-65536:n)/32768
 }
 speech=audio.createBufferSource()
 speech.buffer=buffer;speech.connect(master)
 const source=speech
 playing.add(source)
 source.onended=()=>{
  playing.delete(source)
  if(last&&ticket===serial){speech=null;talking(false)}
 }
 const start=Math.max(audio.currentTime+.015,queuedUntil)
 source.start(start)
 queuedUntil=start+buffer.duration+.075
}
function notice(msg){
 document.querySelector('.toast')?.remove()
 let el=document.createElement('div');el.className='toast';el.setAttribute('role','status')
 el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),3800)
}
function setOption(k,v){
 S[k]=v;save()
 if(master)master.gain.value=S.volume/100
 if(!S.volume||k==='narrate')silence()
 document.body.classList.toggle('still',!S.motion)
 if(['volume','music','musicVolume'].includes(k))syncMusic()
 if(k==='speed'){silence();preview()}
 if(k==='effects'&&v)effect('coin')
 bar()
}
function preview(){
 if(speaking)return silence()
 effect('start');say('Hi, I’m Byte! Let’s solve a tiny puzzle together.',true)
}
function soundPanel(){
 silence()
 pop('Sound & motion',neuralReady?'ByteQuest 1.0 · Natural English voice':'ByteQuest 1.0 · Run install_voice.py for speech.',`<div class="prefs">
 ${[['effects','Sound effects'],['music','Background music'],['narrate','Automatic speech'],['motion','Animations']].map(([k,v])=>`<label>${v}<input type="checkbox" ${S[k]?'checked':''} onchange="setOption('${k}',this.checked)"></label>`).join('')}
 ${neuralReady?`<label>Speech speed<select onchange="setOption('speed',+this.value)">${[.85,1,1.15].map(n=>`<option value="${n}" ${n===S.speed?'selected':''}>${n}×</option>`).join('')}</select></label>`:''}
 <label>Music level<input type="range" min="0" max="100" value="${S.musicVolume}" oninput="setOption('musicVolume',+this.value)"></label>
 <label>Master volume<input type="range" min="0" max="100" value="${S.volume}" oninput="setOption('volume',+this.value)" onchange="effect('coin')"></label>
 <div class="line"><button class="secondary listen" onclick="preview()">▶ Listen</button><button class="primary" onclick="closePop()">Done</button></div></div>`)
}
function motion(){return S.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
function burst(x=innerWidth/2,y=innerHeight*.42,n=35){
 if(!motion())return
 for(let i=0;i<n;i++){
  const bit=document.createElement('i'),angle=Math.random()*Math.PI*2,dist=(n>16?300:85)*(.25+Math.random())
  bit.className='spark';bit.style.left=x+'px';bit.style.top=y+'px'
  bit.style.background=['#9ace9e','#e4ca93','#df968f','#81a991','#ebe4cc'][i%5]
  document.body.append(bit)
  bit.animate([{transform:'translate(0,0)'},{transform:`translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist-70}px) rotate(180deg)`}, {transform:`translate(${Math.cos(angle)*dist*1.3}px,${Math.sin(angle)*dist+155}px) rotate(360deg)`,opacity:0}],{duration:700+Math.random()*500,easing:'ease-out'}).onfinish=()=>bit.remove()
 }
}
function meetByte(){
 const btn=$('.jump'),canvas=$('.hero canvas'),r=btn.getBoundingClientRect()
 if(btn.disabled)return
 btn.disabled=true
 effect('coin');burst(r.left+r.width/2,r.top+16,13)
 let world=selected,start=performance.now()
 function frame(t){
  if(!canvas.isConnected)return
  let f=Math.min(1,(t-start)/550)
  draw(canvas,false,world,Math.round(16*4*f*(1-f)),f>.34&&f<.54)
  if(f<1&&motion())requestAnimationFrame(frame)
  else{draw(canvas,false,world);btn.disabled=false}
 }
 if(motion())requestAnimationFrame(frame);else btn.disabled=false
 let hints=['Tap Start to read your first notes.','Use Run code to experiment.','Try an interview in Practice.','Stuck? Ask me for a hint.']
 let msg=hints[Math.floor(Math.random()*hints.length)]
 notice(msg);say(msg)
}
function lessonVoice(){
 if(speaking)return silence()
 say(L[index].task+' '+$('#reply').innerText,true)
}
document.addEventListener('click',e=>{if(e.target.closest('button'))effect('tap')},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){silence();if($('.popup'))closePop()}})


// Interactive traces use small, editable examples independent of the user's code.
let labKind=0,frameNumber=0,frames=[],timer=null
const labs=['Print','Add','Loop','Search']
function launchLab(kind=0){
 clearInterval(timer);silence();labKind=kind
 pop('Byte’s playground','Watch each instruction change the result.',`<section class="lab">
 <div class="line modes">${labs.map((v,j)=>`<button class="${j===kind?'selected':''}" onclick="launchLab(${j})">${v}</button>`).join('')}</div>
 <div class="line inputRow">${[['Message'],['A','B'],['Count to'],['Find']][kind].map((label,i)=>`<label>${label} <input aria-label="${label}" maxlength="16" ${kind?'type="number" min="1" max="9"':''} value="${[['Hello, World!'],[3,4],[5],[7]][kind][i]}" onchange="buildFrames()"></label>`).join('')}</div>
 <div class="stage"></div>
 <div class="line controls"><button class="secondary" onclick="moveFrame(-1)">Back</button><button class="secondary" id="auto" onclick="autoPlay()">Play</button><button class="primary" id="forward" onclick="moveFrame(1)">Step</button><button onclick="closePop()">Close</button></div>
 </section>`)
 $('.popup').classList.add('playground')
 buildFrames()
}
function buildFrames(){
 pauseLab();frameNumber=0
 let [a,b]=Array.from(document.querySelectorAll('.inputRow input'),el=>{
  if(!labKind)return el.value
  let n=Math.min(9,Math.max(1,Math.floor(+el.value)||1));el.value=n;return n
 })
 const py=lang==='py',line=(p,c)=>py?p:c,display=v=>line('print('+v+')','cout << '+v+';')
 frames=[]
 function add(code,cells,active,text){frames.push({code,cells,active,text})}
 if(labKind===0){
  const q=JSON.stringify(a)
  add(line('message = ','string message = ')+q+(py?'':';'),[a,'→','Screen'],0,'The variable message stores the text inside the quotes.')
  add(display('message'),['message','→',a],2,'The computer displays the value without its quotes.')
 }else if(labKind===1){
  add(line('a = '+a,'int a = '+a+';'),[a,'+','?','=','?'],0,'Store the first number in a.')
  add(line('b = '+b,'int b = '+b+';'),[a,'+',b,'=','?'],2,'Now b holds the second number.')
  add(display('a + b'),[a,'+',b,'=',a+b],4,'Add the values and display their sum, '+(a+b)+'.')
 }else if(labKind===2){
  let cells=Array.from({length:a},(_,j)=>j+1)
  add(line(`for i in range(1, ${a+1}):`,`for (int i=1; i<=${a}; i++)`),cells,-1,'Start at one. Each pass increases i by one.')
  for(let i=1;i<=a;i++)add(py?'    print(i)':'    cout << i << endl;',cells,i-1,'i is '+i+'. Display '+i+'.'+(i===a?' The loop ends here.':''))
 }else{
  let cells=[2,4,6,7,9]
  add(line(`target = ${a}`,`int target = ${a};`),cells,-1,'Look for '+a+' one position at a time. Indexes start at zero.')
  for(let [i,v] of cells.entries()){
   add(line(`if values[${i}] == target:`,`if (values[${i}] == target)`),cells,i,v===a?'Found '+a+' at index '+i+'!':v+' does not equal '+a+'. '+(i===4?'No match in this list.':'Move right.'))
   if(v===a)break
  }
 }
 showFrame()
}
function showFrame(){
 let f=frames[frameNumber]
 $('.stage').innerHTML=`<div class="line"><small>${langs[lang]}</small><small>${frameNumber+1} / ${frames.length}</small></div><pre>${esc(f.code)}</pre><div class="cells">${f.cells.map((c,j)=>`<b class="${f.active===j?'focusCell':''}">${esc(c)}</b>`).join('')}</div><p aria-live="polite">${esc(f.text)}</p>`
 $('.controls button').disabled=frameNumber===0
 $('#forward').textContent=frameNumber===frames.length-1?'Replay':'Step'
 if(frameNumber===frames.length-1)pauseLab()
 say(f.text)
}
function pauseLab(){
 clearInterval(timer);timer=null
 if($('#auto'))$('#auto').textContent='Play'
}
function moveFrame(delta,auto=false){
 if(!auto)pauseLab()
 frameNumber=(frameNumber+delta+frames.length)%frames.length
 effect(frameNumber===frames.length-1?'coin':'step')
 showFrame()
}
function autoPlay(){
 if(timer){silence();return pauseLab()}
 if(frameNumber===frames.length-1){frameNumber=0;showFrame()}
 $('#auto').textContent='Pause'
 timer=setInterval(()=>{if(!speaking)moveFrame(1,true)},1300)
}

// A quiet eight-bar theme. Schedule one bar ahead on the audio clock.
let musicBus, musicClock, nextBar, measure=0, unlocked=false
const score=[
 [[50,57,61],[66,69,73]], [[47,54,57],[71,69,66]],
 [[43,50,59],[62,66,69]], [[45,52,59],[64,0,61]],
 [[50,57,61],[66,69,76]], [[42,49,57],[73,71,69]],
 [[43,50,59],[66,64,62]], [[45,52,57],[61,64,0]]
]
function musicLevel(){
 if(!musicBus)return
 const active=S.music&&S.volume&&!document.hidden
 musicBus.gain.setTargetAtTime(active?S.musicVolume/100*(speaking ? .18 : 1):0,audio.currentTime,.18)
}
function musicNote(key,when,length,level,soft){
 if(!key)return
 const wave=audio.createOscillator(),env=audio.createGain()
 wave.type=soft?'sine':'triangle'
 wave.frequency.value=440*2**((key-69)/12)
 env.gain.setValueAtTime(.00001,when)
 env.gain.linearRampToValueAtTime(level,when+(soft ? .46 : .035))
 env.gain.exponentialRampToValueAtTime(.00001,when+length)
 wave.connect(env);env.connect(musicBus)
 wave.start(when);wave.stop(when+length+.02)
}
function scheduleBar(){
 const beat=60/76
 if(nextBar>audio.currentTime+.55)return
 nextBar=Math.max(audio.currentTime+.035,nextBar)
 const [chord,notes]=score[measure++%score.length]
 chord.forEach((note,i)=>musicNote(note,nextBar+i*.08,beat*5,.115,true))
 notes.forEach((note,i)=>musicNote(note,nextBar+[.5,2,2.75][i]*beat,beat*2,.065,false))
 nextBar+=4*beat
}
function syncMusic(){
 if(!unlocked)return
 if(!S.music||!S.volume||document.hidden){
  clearInterval(musicClock);musicClock=null;musicLevel();return
 }
 if(!soundEngine())return
 if(!musicBus){musicBus=audio.createGain();musicBus.gain.value=0;musicBus.connect(master)}
 musicLevel()
 if(!musicClock){
  nextBar=audio.currentTime+.1
  scheduleBar();musicClock=setInterval(scheduleBar,250)
 }
}
function unlockMusic(){
 if(unlocked||!S)return
 unlocked=true;syncMusic()
}
document.addEventListener('pointerdown',unlockMusic,true)
document.addEventListener('keydown',unlockMusic,true)
document.addEventListener('visibilitychange',syncMusic)
