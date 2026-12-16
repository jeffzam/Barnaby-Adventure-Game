const $=id=>document.getElementById(id);
const stage=$('stage'),panel=$('panel'),ending=$('ending'),ctx=$('scene').getContext('2d');
ctx.scale(1.25,1.25);
const home=$('home'),speech=$('speech'),targets=$('targets'),tip=$('tip');
let state=null,selected=null,speaker=null,advance=null,attempts=0,canSave=true,ready;
const has=id=>state.bag.includes(id);
function readSave(key){
  try{return JSON.parse(localStorage.getItem('pip-v1-'+key))}catch{return null}
}
function save(key,value){
  try{localStorage.setItem('pip-v1-'+key,JSON.stringify(value))}catch{canSave=false}
}
function checkpoint(){save('case',state)}
function mark(key){state.flags[key]=true;checkpoint()}
function achieve(key,remove,add,x=hero,y=feet-150){
  state.bag=state.bag.filter(id=>!remove.includes(id)).concat(add);
  mark(key);burst(x,y,key);refresh();
}
function talk(lines,done,options,caption){
  clearSelection();hush();
  if(!lines.length){
    speaker=null;advance=null;speech.hidden=true;stage.classList.remove('talk');
    targets.inert=$('belt').inert=false;done?.();return;
  }
  const [head,...rest]=lines,colon=head.indexOf(':');
  speaker=head.slice(0,colon);const words=head.slice(colon+1);
  speech.hidden=false;stage.classList.add('talk');targets.inert=$('belt').inert=true;
  $('who').textContent=cast[speaker][0]+(caption?'   •   '+caption:'');
  $('who').style.color=({pip:'#ffe17c',watch:'#76f5ec',snide:'#ffac91',zelda:'#f3baff',guard:'#a3d8ff',tim:'#c8f890'})[speaker]||'#ffd794';
  $('words').textContent=words;portrait(speaker);say(speaker,words);
  const choices=!rest.length&&options;
  $('answers').replaceChildren();$('next').hidden=!!choices;
  advance=choices?null:()=>talk(rest,done,options,caption);
  if(choices)choices.forEach(([label,action],i)=>{
    const b=document.createElement('button');
    b.innerHTML='<b>'+(i+1)+'</b>';b.append(label);
    b.onclick=e=>{e.stopPropagation();talk(['pip:'+label],action)};
    $('answers').append(b);
  });
  document.activeElement?.blur();
}
function choose(id,line,choices,caption){talk([id+':'+line],null,choices,caption)}
function quip(line){talk(['pip:'+line])}
speech.onclick=()=>advance?.();
function clearSelection(){
  selected=null;
  document.querySelectorAll('.slot.on').forEach(el=>el.classList.remove('on'));
  tooltip();
}
function tooltip(text){
  const prefix=selected?'Use '+props[selected][0]:'';
  tip.textContent=text?(prefix?prefix+' with '+text:text):prefix;
  tip.hidden=!tip.textContent;
}
function label(b,text){
  b.setAttribute('aria-label',text);
  b.onpointerenter=b.onfocus=()=>tooltip(text);
  b.onpointerleave=b.onblur=()=>tooltip();
}
function pockets(){
  const list=$('items');list.replaceChildren();
  for(let i=0;i<Math.max(9,state.bag.length);i++){
    const id=state.bag[i],b=document.createElement('button');b.className='slot';
    list.append(b);
    if(!id){b.disabled=true;continue}
    const icon=document.createElement('canvas');icon.width=icon.height=144;
    drawItem(icon.getContext('2d'),id,72,72,141);b.append(icon);
    b.dataset.item=id;label(b,props[id][0]);
    b.onclick=()=>{
      if(speaker||journey)return;
      const previous=selected;clearSelection();
      if(previous===id)return;
      if(previous)return combine(previous,id);
      selected=id;b.classList.add('on');tooltip();pluck(69,0,.06);
    };
  }
}
function refresh(){
  clearSelection();pockets();targets.replaceChildren();
  const f=state.flags,room=state.room,[act,title]=locations[room];
  $('location').innerHTML='<small>Act '+act+'</small>'+title;
  function hot(id,name,x,y,w,h,stand){
    const b=document.createElement('button');
    b.dataset.target=id;label(b,name);
    Object.assign(b.style,{left:(x-w/2)/12.8+'%',top:(y-h/2)/6.24+'%',width:w/12.8+'%',height:h/6.24+'%'});
    const tag=document.createElement('span');tag.textContent=name;
    if(x<112)tag.style.left='3px';if(x>1160)tag.style.right='3px';
    b.append(tag);targets.append(b);
    b.onclick=e=>{
      e.stopPropagation();
      if(speaker)return;
      const item=selected;clearSelection();
      const dest=stand??(x>640?x-142:x+142);
      walkTo(dest,555,()=>{direction=dest>x?-1:1;interact(id,item)});
    };
  }
  if(room==='lab'){
    hot('files','Filing cabinet',53,308,105,412,164);
    hot('tube','Pneumatic tube',166,257,115,300,297);
    hot('urn','Brass samovar',437,260,131,170,300);
    if(!f.free)hot('jar','Bell jar',610,264,151,170,753);
    hot('trim','Copper trim',568,368,552,43,732);
    hot('tonic',f.tonic?'Tonic crates':'Electro-tonic',939,280,198,256,805);
    hot('stairs','Foggy street →',1170,308,201,363,1088);
  }else if(room==='square'){
    hot('bus','Zelda’s omnibus',164,329,318,336,294);
    hot('tim','Sooty Tim',386,426,141,230,496);
    hot('fountain','Municipal fountain',638,315,346,275,502);
    hot('guard','Constable Higgins',959,357,197,344,775);
    hot('door','Royal Patent Guild',1156,272,168,250,1061);
  }else if(room==='bus'){
    hot('exit','← Gaslight Square',113,321,221,433,206);
    hot('badger','Stuffed badger',443,173,170,107,300);
    hot('zelda','Madame Zelda',693,385,211,353,489);
    hot('stand',f.stamped?'Humming turnip':'Crystal-ball stand',1051,344,246,196,796);
  }else{
    hot('back','← Gaslight Square',180,354,190,377,312);
    hot('globe','Astrolabe',413,346,108,124,305);
    hot('books','Guild archives',1030,184,345,140,594);
    hot('snide','Lord Snide',f.won?663:754,f.won?398:334,f.won?231:189,f.won?106:376,487);
    if(f.won&&!f.key)hot('key','Brass key',805,509,109,108,636);
    hot('ledger',f.open?'Open ledger':'Master Ledger',1048,396,239,193,f.won?728:580);
  }
  targets.inert=$('belt').inert=!!speaker;
}
targets.onclick=e=>{
  if(speaker)return;
  clearSelection();const r=targets.getBoundingClientRect();
  const edge={guild:730,bus:793}[state.room]||1205;
  walkTo(Math.max(75,Math.min(edge,(e.clientX-r.left)*1280/r.width)),Math.max(521,Math.min(607,(e.clientY-r.top)*624/r.height)));
};
function enter(room,x){
  state.room=room;state.x=x;hero=x;feet=554;direction=x>700?-1:1;
  journey=null;entered=performance.now();beat=0;flashTime=-1e4;
  refresh();checkpoint();
  $('room').animate([{opacity:0},{opacity:1}],{duration:420});
}
function panelBox(title,body,buttons){
  panel.innerHTML='<h2>'+title+'</h2>'+body;
  buttons.forEach(([text,action],i)=>{
    const b=document.createElement('button');b.className=i?'plate':'plate gold';b.textContent=text;
    b.onclick=()=>{panel.close();action?.()};panel.append(b);
  });
  if(!panel.open)panel.showModal();
}
function help(back){
  panelBox('How to Play','<p><strong>Explore.</strong> Click or tap the floor to walk. Pick a glint to examine a clue, talk or travel. The eye button shows every hotspot.</p><p><strong>Experiment.</strong> Select a pocket item, then another item or a place to use it. Tap it again to put it back. A wrong guess never costs an item.</p><p><strong>Converse.</strong> Tap dialogue or press Space to continue. Pick a reply or use its number. The light bulb offers hints.</p><p>Progress saves automatically when storage is available. On a phone, turn sideways for a larger scene.</p>',[['Got it',back]]);
}
function hints(level=0){
  const [objective,...tips]=objectives();
  const body='<p><strong>'+objective+'</strong></p><p>'+tips[0]+'</p>'+(level?'<p>'+tips[1]+'</p>':'');
  panelBox('Case Notes',body,level?[['Back to the case']]:[['Back to the case'],['Reveal solution',()=>hints(1)]]);
}
function pause(){
  panelBox('Game Menu','<p>'+ (canSave?'Progress saves at each discovery. Returning to the title during a debate restarts that debate.':'Browser storage is unavailable. Progress is kept only until you leave the game.')+'</p>',
    [['Resume'],['How to Play',()=>help(pause)],...(voices().length?[['Voices '+(voiced?'on':'off'),()=>{voiced=!voiced;save('voice',voiced);hush();pause()}]]:[]),['Return to title',titleScreen]]);
}
function titleScreen(){
  hush();journey=null;duelling=false;advance=null;speaker=null;
  speech.hidden=stage.hidden=$('pause').hidden=ending.hidden=true;
  stage.classList.remove('talk','show');document.body.classList.remove('playing');
  home.hidden=false;
  const existing=readSave('case');
  const resume=existing&&!existing.flags?.saved;
  $('start').querySelector('span').textContent=resume?'Continue':'New Game';
  $('restart').hidden=!resume;
}
async function begin(resume){
  unlockAudio();await ready;
  flashTime=-1e4;
  state=(resume&&readSave('case'))||null;
  if(state?.flags.saved)state=null;
  const fresh=!state;
  if(fresh)state={room:'lab',x:274,bag:['bread','badge','tape'],flags:{}};
  ending.hidden=home.hidden=true;stage.hidden=$('pause').hidden=false;
  document.body.classList.add('playing');
  enter(state.room,state.x);riff([60,64,67,72,76]);
  if(fresh)talk(['pip:Barnaby Pip, Junior Occult Adjuster. First day at the Ministry of Minor Curses.','pip:Professor Vane? I brought your crumpet. Why is the samovar whistling my name?']);
  else if(state.room==='lab'&&!state.flags.intro)quip('That brass samovar is whistling my name. Where’s Professor Vane?');
}
function restart(){
  panelBox('Start over?','<p>This replaces your saved case and takes Barnaby back to the Ministry basement.</p>',[['Keep progress'],['New Game',()=>begin(false)]]);
}
function credits(){
  ending.hidden=false;ending.innerHTML='<article><h2>Clockwork &amp; Casserole</h2>Starring<br><strong>Barnaby Pip</strong><br>Senior Junior Occult Adjuster<br><br><strong>Professor Beatrix Vane</strong><br>Inventor and occasional teapot<br><br><strong>Mortimer</strong><br>Devourer of Timetables<br><br><strong>Madame Zelda</strong><br>Notary to the other side<br><br><strong>Sooty Tim &amp; Constable Higgins</strong><br>Public servants of distinction<br><br><strong>Lord Algernon Snide</strong><br>By permission of his moustache<br><br>And you, for saving teatime.</article><button>Skip credits ▸</button>';
  function finish(){
    ending.innerHTML='<footer><h2>Case Closed</h2><p>Professor Vane is back in tweed.<br>Tea is served at precisely the wrong time.</p><button class="plate gold">Play Again</button><button class="plate">Title Screen</button></footer>';
    ending.querySelector('button').onclick=()=>begin(false);ending.querySelector('button:last-child').onclick=titleScreen;
  }
  ending.querySelector('article').onanimationend=finish;ending.querySelector('button').onclick=finish;
}
function updateSound(){
  $('audio').querySelector('use').setAttribute('href',muted?'#mute':'#sound');
  $('audio').title=muted?'Enable sound':'Mute sound';$('audio').setAttribute('aria-label',$('audio').title);
}
$('audio').onclick=()=>{
  unlockAudio();muted=!muted;save('quiet',muted);updateSound();
  if(mixer)mixer.gain.value=muted?0:.68;
  if(muted)hush();else pluck(76);
};
if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
$('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('fullscreen').hidden=true}
};
document.onfullscreenchange=()=>{$('fullscreen').title=document.fullscreenElement?'Exit full screen':'Full screen'};
$('start').onclick=()=>begin(true);$('restart').onclick=restart;
$('instructions').onclick=()=>help();$('pause').onclick=pause;
$('hint').onclick=()=>{if(!speaker)hints()};
$('reveal').onclick=()=>stage.classList.toggle('show');
document.addEventListener('keydown',e=>{
  if(panel.open||stage.hidden||!ending.hidden||e.repeat)return;
  if(e.key==='Escape'){if(selected)clearSelection();else pause();return}
  if(speaker){
    if([' ','Enter'].includes(e.key)&&advance){e.preventDefault();advance()}
    else if(/^[1-9]$/.test(e.key))$('answers').children[Number(e.key)-1]?.click();
  }else if(e.key.toLowerCase()==='h')$('reveal').click();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hush();ac?.suspend()}else ac?.resume().catch(()=>{});
});
$('painting').src=gallery.title;
for(let i=0;i<42;i++){
  const spark=document.createElement('i'),s=1+Math.random()*2.2;
  spark.style.cssText='left:'+Math.random()*100+'%;top:'+(12+Math.random()*96)+'%;width:'+s+'px;height:'+s+'px;animation-delay:-'+Math.random()*8+'s;animation-duration:'+(3+Math.random()*6)+'s';
  $('sparks').append(spark);
}
ready=loadArt();updateSound();titleScreen();requestAnimationFrame(paint);
