// Original score, sound effects and optional on-device dialogue.
let ac, mixer, beat=0, nextBeat=0, utterance, speechEnd=0;
let muted=readSave('quiet')===true, voiced=readSave('voice')!==false;
const synth=window.speechSynthesis;
function voices(){return synth?.getVoices().filter(v=>v.localService && /^en[-_]/i.test(v.lang))||[]}
voices();
function unlockAudio(){
  if(!ac && window.AudioContext){
    ac=new AudioContext();
    mixer=ac.createGain();
    mixer.gain.value=muted?0:.68;
    mixer.connect(ac.destination);
    setInterval(music,65);
  }
  if(ac?.state==='suspended')ac.resume().catch(()=>{});
}
function tone(hz,len=.2,vol=.09,type='sine',delay=0,endHz=hz){
  if(!ac||muted)return;
  const t=ac.currentTime+delay, osc=ac.createOscillator(), gain=ac.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(hz,t);
  osc.frequency.exponentialRampToValueAtTime(endHz,t+len);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(vol,t+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  osc.connect(gain);gain.connect(mixer);
  osc.start(t);osc.stop(t+len+.01);
}
function pluck(n,d=0,v=.09){
  const hz=440*Math.pow(2,(n-69)/12);
  tone(hz,.51,v,'triangle',d);
  tone(hz*2,.24,v*.5,'sine',d);
  tone(hz*3.01,.15,v*.22,'sine',d);
  tone(hz*4.02,.08,v*.09,'sine',d);
}
function riff(notes,pace=.095,v=.11){notes.forEach((n,i)=>n&&pluck(n,i*pace,v))}
function chime(){riff([72,76,79,84]);tone(1046,.8,.06,'sine',.26)}
function thud(){tone(110,.16,.17,'triangle',0,39);tone(70,.14,.08,'sine',.02,40)}
function whistle(){tone(810,.43,.045,'sine',0,1280);tone(1215,.43,.018,'sine',0,1920)}
const tunes={
 lab:[76,0,72,0,67,0,0,69,71,74,0,71,67,0,0,0,69,0,65,69,72,0,76,74,71,0,67,0,72,0,0,0],
 square:[72,76,79,0,81,79,76,0,74,0,71,72,74,0,0,67,69,72,76,0,77,76,72,69,67,0,71,74,72,0,0,0],
 bus:[81,0,80,0,0,76,0,72,71,0,0,68,0,0,0,0,69,0,72,0,76,0,0,0,75,0,76,0,0,0,0,0],
 guild:[60,0,64,67,0,0,64,0,62,0,65,71,0,0,67,0,69,72,76,0,0,0,72,0,71,0,67,0,60,0,0,0]
};
function music(){
  if(muted||!state||stage.hidden||document.hidden||panel.open||duelling||ac.currentTime<nextBeat)return;
  const i=beat++%32, win=!ending.hidden, room=win?'square':state.room;
  nextBeat=ac.currentTime+(win?.155:room==='bus'?.32:.235);
  const v=win?.09:speaker?.014:.036;
  const note=tunes[room][i];
  if(note&&(win||beat%128<64))pluck(note,0,v);
  if(i%4===0)pluck((room==='bus'?[45,52,40,52,45,52,40,52]:[48,43,43,47,41,48,43,48])[i/4],0,v*1.3);
  if(i%4===2)riff(room==='bus'?[60,64]:[55,60,64],.012,v*.4);
  if(win&&i%8===4)tone(1046,.19,.04,'sine',0,i===12?880:1175);
}
function hush(){
  if(utterance){utterance.onend=null;synth.cancel();utterance=null}
  speechEnd=0;
}
function say(id,line){
  hush();
  const available=voices();
  speechEnd=performance.now()+Math.max(1350,line.length*54);
  if(muted)return;
  const [pitch,rate,part]={
    pip:[1.12,1.05,0],vane:[1.09,1,1],urn:[1.12,1.02,1],watch:[1.24,1.14,2],
    tim:[1.31,1.08,0],snide:[.81,.94,2],guard:[.86,.99,0],zelda:[.95,.96,1]
  }[id];
  if(voiced&&available.length){
    const u=utterance=new SpeechSynthesisUtterance(line);
    const names=['George|Daniel|David|Alex|James|Mark','Hazel|Samantha|Zira|Kate|Serena','Susan|Karen|Siri|Moira'];
    const role=id==='snide'?0:id==='zelda'?2:part;
    u.voice=available.find(v=>new RegExp(names[role],'i').test(v.name))||available[role%available.length];
    u.pitch=pitch;u.rate=rate;u.volume=.96;
    u.onend=()=>{if(utterance===u){speechEnd=0;utterance=null}};
    synth.speak(u);
  }else if(!duelling){
    const base=180*pitch*pitch;
    for(let i=0;i<Math.min(5,line.length/5);i++)tone(base*(1+.11*Math.sin(i*3.5+part)),.11,.042,'triangle',i*.084,base*.83);
  }
}
