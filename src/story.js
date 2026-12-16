// The adventure is a collection of small, repeatable interactions. Only
// successful actions consume items. Every story flag marks a resumable state.
const locations={lab:['I','Ministry Basement'],square:['II','Gaslight Square'],bus:['II','Zelda’s Omnibus'],guild:['III','Royal Patent Guild']};
function objectives(){
  const f=state.flags;
  if(!f.intro)return ['Find Professor Vane','Something on the workbench is whistling in Morse code.','Talk to the brass samovar under the lamp.'];
  if(!f.tonic)return ['Free the haunted watch','A magnet holds the jar down. Look for something with a charge.','Pick up the blue electro-tonic by the crates.'];
  if(!f.coil)return ['Make a conductor','The tonic needs a metal contact. Look in your coat.','Select the industrial brass tape, then the electro-tonic.'];
  if(!f.free)return ['Short out the magnet','The jar sits on an excellent conductor.','Use your static conductor on the copper trim below the bell jar.'];
  if(!f.weight)return ['Fish out the gate pass','The tube needs a weight and a soft plug. There’s breakfast in your coat.','Combine Mortimer & chain with the lukewarm crumpet.'];
  if(!f.pass)return ['Unjam the message tube','The chained crumpet should fit a certain brass pipe.','Select the chained crumpet, then the pneumatic tube on the left.'];
  if(state.room==='lab')return ['Take the professor to the Guild','Your pass is in your coat.','Use the stairs on the right. Barnaby will pocket the samovar.'];
  if(!f.guard&&!f.stamped)return ['Reach the Master Ledger','The Guild has a very well-polished gatekeeper.','Talk to Constable Higgins on the right of Gaslight Square.'];
  if(!f.zelda&&!f.stamped)return ['Get the crimson seal','A mobile notary works across the square.','Enter the red omnibus and ask Madame Zelda about stamping the pass.'];
  if(!f.trade)return ['Find an unearthly light','Tim sells spectral vegetables and dreams of public office.','Use the expired Ministry badge on Sooty Tim in the square.'];
  if(!f.dip)return ['Make the turnip glow','The municipal water looks anything but ordinary.','Use the spectral turnip on the green fountain.'];
  if(!f.stamped)return ['Light up the séance','Zelda needs a replacement crystal ball.','Use the glowing turnip on the golden stand in the omnibus.'];
  if(state.room!=='guild')return ['Enter the Guild','The constable will want proof of your appointment.','Present the stamped gate pass to Higgins in Gaslight Square.'];
  if(!f.won)return ['Beat Lord Snide at Repartee','Turn his own comparisons against him. Win at least three out of four.','Answer with the track, the tart, a fair conversation and the appendix.'];
  if(!f.key)return ['Collect the brass key','Something fell from Snide’s pocket.','Pick up the key on the carpet to the right of the couch.'];
  if(!f.open)return ['Unlock the display case','The glass case has a small brass lock.','Use the brass key on the Master Ledger.'];
  return ['Undo the patent hex','Zelda lent you a tool for this very purpose.','Use the crimson notary stamp on the open ledger.'];
}
function combine(a,b){
  const pair=[a,b].sort().join('/');
  if(pair==='tape/tonic'){
    achieve('coil',['tape','tonic'],['coil']);
    return talk(['pip:Industrial brass tape around the bottle. Behold, a makeshift static conductor!','pip:I used to have eyebrows. Let’s try it on the copper trim.']);
  }
  if(pair==='bread/watch'){
    achieve('weight',['bread','watch'],['weight']);
    return talk(['watch:Malakor the Eternal shall not be tethered to a teatime snack!','pip:Your chain fits the crumpet perfectly. Now we can fish out that pass.','watch:If you butter me, I shall strike thirteen.']);
  }
  if(pair==='badge/pass')return quip('Two pieces of paper don’t make a legal appointment. Believe me, I’ve tried.');
  if(pair==='glow/pass')return quip('Green light, red tape. I need a qualified medium to mix the two.');
  if(pair==='stamp/urn')return talk(['urn:Stamp the original ledger, Barnaby! My enamel is not a legal document.']);
  reject(a,b);
}
function reject(item,target){
  if(item==='watch')return talk(['watch:I am a sovereign of infinity, not a municipal multitool.','pip:You have got a rather useful chain, though.']);
  if(item==='urn')return talk(['urn:Put me down this instant. I am a professor, not a puzzle piece.']);
  if(target==='guard')return talk(['guard:I’m confiscating this as evidence.','guard:Actually, that’s three forms. Here, have it back.']);
  if(item==='bread')return quip('I’ll save the crumpet. A good adventure always comes down to breakfast.');
  if(item==='stamp')return quip('A tempting abuse of power. Best save the ink for the open ledger.');
  const lines=['The Ministry tested that combination in 1887. We still get letters.','That doesn’t fit. Fortunately, my pockets have a very generous returns policy.','No luck. I’ll put everything back before the player notices.','An inspired idea. Entirely impractical, but inspired.'];
  quip(lines[attempts++%lines.length]);
}
function professor(){
  whistle();
  if(!state.flags.intro){
    mark('intro');
    return talk(['pip:Professor Vane? Are you in there?',
      'urn:Of course I’m in here, Barnaby! That pompous fraud Lord Snide slipped a Transmogrification Rider onto my patent application!',
      'urn:Until we stamp a Nullification Seal on his original ledger, I am condemned to steep Earl Grey for eternity!',
      'pip:On the bright side, your thermal retention is phenomenal.',
      'urn:Get the ledger, Barnaby! My handle is starting to tarnish!'],professorTopics);
  }
  professorTopics();
}
function professorTopics(){
  choose('urn','Well? I’m coming to the boil here.',[
    ['How do I get into the Patent Guild?',()=>talk(['urn:My gate pass came by pneumatic tube. Unfortunately, it stopped coming about six inches from the end.','pip:I’ll need something soft for a plug. And something weighty.'])],
    ['Who’s in the bell jar?',()=>talk(['urn:Mortimer. A pocket watch with delusions of grandeur. His chain is useful. His opinions rather less so.','urn:The jar is magnetised. Wrap something conductive around a bottle of electro-tonic and touch it to the desk trim.'])],
    ['Why is the Aether-Percolator cursed?',()=>talk(['urn:I designed it to make tea while I worked. Snide has arranged for me to work while I make tea.','pip:We’ll have you back in tweed before the next pot.'])],
    ['I’m on the case, Professor.',null]
  ]);
}
function freeWatch(){
  achieve('free',['coil'],['watch'],606,289);
  tone(480,.36,.13,'sawtooth',0,48);
  talk(['pip:One little spark along the copper trim and… off comes the bell jar!',
    'watch:Foolish mortal! You have unshackled Malakor the Eternal, Devourer of Timetables! Tremble before my—',
    'pip:You’re three minutes slow, Malakor.',
    'watch:It’s the humidity. Take me with you anyway. The dust in here is ruining my bevels.']);
}
function guard(){
  const f=state.flags;
  if(f.stamped)return talk(['guard:You’ve got the appointment? Excellent. Show me the stamped pass, please.']);
  mark('guard');
  talk(['guard:Halt! Guild business only. Lord Snide is preparing for the annual Oratorical Fencing Tournament.',
    'guard:No one enters without a valid pass and a formal appointment.',
    'pip:I have a gate pass right here!',
    'guard:Hmm. Valid pass. Missing the Crimson Notary Stamp, though.',
    'guard:Only Madame Zelda across the square owns one. She hasn’t left her bus since the stock market crashed in ’84.'],
    ()=>choose('guard','Anything else, sir?',[
      ['Can’t you just pencil me in?',()=>talk(['guard:In pencil? Sir, this is a respectable bureaucracy. We make our mistakes permanent.'])],
      ['Is that monocle really necessary?',()=>talk(['guard:It halves the amount of paperwork I see.'])],
      ['I’ll go see Zelda.',null]
    ]));
}
function tim(){
  if(state.flags.trade)return talk(['tim:Inspector Tim, sir. First official act was to arrest my own bedtime.','pip:How did it plead?','tim:Five more minutes.']);
  choose('tim','Genuine spectral turnips! Fresh from the other side! Two haunts for a penny!',[
    ['How spectral are we talking?',()=>talk(['tim:About as spectral as luminous radish paste gets. Keep ’em away from that green fountain. Last one started humming.'],tim)],
    ['Would you take something in trade?',()=>talk(['tim:I want to be an undercover inspector. All I need is a badge and an extremely convincing walk.'])],
    ['Would this Ministry badge do?',trade],
    ['I’m just browsing the afterlife.',null]
  ]);
}
function trade(){
  achieve('trade',['badge'],['turnip'],398,363);
  talk(['pip:Tell your friends you’re an undercover inspector.','tim:It expired in March.','pip:Very deep cover.','tim:Sold! One spectral turnip. Mind you, it’s mostly radish paste.']);
}
function zelda(){
  if(state.flags.stamped)return talk(['zelda:The spirits say you should get moving. Also, keep the receipt.']);
  mark('zelda');
  choose('zelda','Cross my palm with silver, seeker of truths! Or copper! Honestly, I’ll take a decent sandwich!',[
    ['I just need you to stamp this Patent Gate Pass.',()=>talk(['zelda:Ah, the spirits say no! My mystical third eye is clouded by a terrible migraine.','zelda:And my third-best crystal ball is dull as a turnip! Bring me something that glows with eldritch energy, and I’ll stamp whatever you want.','zelda:Place it on that gold stand. The spirits are particular about presentation.'])],
    ['Can you tell me my future?',()=>talk(['zelda:I see a cursor hovering over your head. A stranger controls your every move.','pip:Could you ask them to stop clicking on the badger?'],zelda)],
    ['What are you knitting?',()=>talk(['zelda:A tea cosy. The pattern came to me in a vision.','urn:Does it come in tweed?'])],
    ['I’ll see what I can find.',null]
  ]);
}
function notarise(){
  mark('zelda');
  achieve('stamped',['glow','pass'],['sealed','stamp'],1051,294);
  talk(['zelda:By the astral plane! I see… I see a massive tax refund in my future!',
    'pip:Can you see your way to stamping my pass?',
    'zelda:There! One formal appointment. And borrow my crimson stamp. On an original ledger it prints a Nullification Seal.',
    'zelda:Take it and go before the spirits audit me!']);
}
function snide(){
  if(state.flags.won)return quip('He’s fainted in perfect cursive.');
  const meet=['pip:Hand over the Master Ledger, Snide! You illegally hexed Professor Vane into a beverage dispenser!',
    'snide:Illegally? My dear boy, Section 4, Paragraph 9 of the Guild Charter is quite clear.',
    'snide:Any invention left unattended for five minutes becomes intellectual property of the Crown… and its inventor becomes crockery!',
    'urn:I stepped out to use the washroom, you snake!'];
  const challenge=()=>choose('snide','Defeat me in Parliamentary Repartee and the ledger is yours. Each retort must match my cadence and undermine my logic!',[
    ['I challenge you, Snide!',startDuel],
    ['Mortimer, how does this work?',()=>talk(['watch:Physical violence is terribly gauche. Listen to his premise, then flip his metaphor back on him.','watch:Win three of four exchanges. If you stumble, you’ll merely be fined two shillings of dignity and try again.'],challenge)],
    ['What’s the going rate for a moustache like that?',()=>talk(['snide:Insured for more than three baronies. Four when it rains.'],challenge)],
    ['Give me a moment to rehearse.',null]
  ]);
  if(state.flags.met)return challenge();
  mark('met');talk(meet,challenge);
}
const exchanges=[
  ['My intellect is a finely tuned locomotive, crushing all opposition beneath its wheels!',[
    ['Oh yeah? Well, your moustache looks like a dead caterpillar!','My moustache has legal representation. Address the locomotive, boy.'],
    ['Trains are terribly noisy and bad for the environment!','A transport policy! How charmingly irrelevant.'],
    ['A pity it’s perpetually stuck on a track leading nowhere!']], 'Oof! A low blow to my infrastructure!'],
  ['You possess all the administrative gravitas of a damp crumpet!',[
    ['I am rubber, you are glue!','Wrong century, wrong franchise. And quite the wrong pastry.'],
    ['Better a damp crumpet than a stale tart puffed up with hot air!']], 'How dare you bring baked goods into the upper chamber!'],
  ['I have buried brighter minds than yours beneath mountains of bureaucratic paperwork!',[
    ['I’ll set fire to your filing cabinets!','Arson isn’t wit. I have a leaflet on the distinction.'],
    ['Only because you couldn’t beat them in a fair conversation!']], 'Preposterous! My diction is immaculate!'],
  ['When I am finished, your career will be nothing more than a footnote in an obscure appendix!',[
    ['I don’t even read appendices!','And thus you concede the point in writing.'],
    ['At least people actually look at the appendix when the main text makes no sense!']], 'Touché… A devastatingly valid point about editorial structure!']
];
let duelling=false;
function startDuel(){
  duelling=true;
  talk(['watch:Listen closely, apprentice. Turn his own metaphor against him. Three hits in four exchanges win the case. No actual fencing required.'],()=>round(0,0));
}
function round(i,score){
  if(i===4){
    duelling=false;
    if(score<3)return choose('watch',score+' of 4. Two shillings of dignity, please. Shall we wind back the clock?',[
      ['Let’s try the debate again.',startDuel],['I’ll collect my thoughts first.',null]]);
    collapseAt=performance.now();achieve('won',[],[],803,506);
    return talk(['snide:'+score+' points out of four! I feel a devastating attack of… fair play…','pip:There goes his composure. And a brass key!']);
  }
  const [barb,answers,reply]=exchanges[i];
  riff([55,59,62,0,66+i,62],.1);
  choose('snide',barb,answers.map(([answer,miss])=>[answer,()=>{
    if(miss)riff([60,59,54,48]);else riff([67,71,74,79,74,83]);
    talk(['snide:'+(miss||reply)],()=>round(i+1,score+(miss?0:1)));
  }]),'Exchange '+(i+1)+' of 4   ·   '+score+' / 3 points');
}
function finale(){
  achieve('saved',['stamp','urn'],[],746,411);
  whistle();
  walkTo(415,555,()=>{direction=1});
  talk(['pip:Crimson ink, original ledger… Transmogrification Rider, you are hereby nullified!',
    'vane:Splendid work, Barnaby! Though I must admit, being a samovar gave me remarkable perspective on water temperature.',
    'pip:Does this mean I get a raise, Professor?',
    'vane:Better! I’m promoting you to Senior Junior Occult Adjuster. And we’re leaving Mortimer in charge of the tea service.',
    'watch:Unhand me, woman! I am an apex predator of the fourth dimension!',
    'watch:Just wait until daylight savings time. You’ll rue the hour!'],credits);
}
function interact(target,item){
  const f=state.flags;
  if(item){
    if(['jar','trim'].includes(target)&&item==='coil')return freeWatch();
    if(target==='tube'&&item==='weight'){
      achieve('pass',['weight'],['pass','watch'],173,316);
      whistle();return talk(['watch:Down the pneumatic tube? I am afraid of heights!','pip:Good thing you’re going down, then.','watch:Clunk. Here’s your gate pass. The crumpet has elected to remain in public service.']);
    }
    if(['guard','door'].includes(target)){
      if(item==='pass')return guard();
      if(item==='sealed'){
        return talk(['guard:Appointment confirmed. In you go.','guard:Did that stamp just predict my tax return?'],()=>enter('guild',283));
      }
    }
    if(target==='tim'&&item==='badge')return trade();
    if(target==='fountain'&&item==='turnip'){
      achieve('dip',['turnip'],['glow'],640,366);tone(233,.88,.13,'sine',0,466);
      return talk(['pip:One dip in the municipal water and it’s humming like a haunted neon sign.','watch:It’s in B flat. A common key for root vegetables.']);
    }
    if(['stand','zelda'].includes(target)){
      if(item==='glow')return notarise();
      if(item==='turnip')return talk(['zelda:It’s a darling vegetable, but it barely glows. Try a little municipal enchantment.']);
      if(item==='pass')return zelda();
    }
    if(target==='ledger'){
      if(item==='key'){
        achieve('open',['key'],[],1047,401);
        return quip('Click! There’s the rider in the open ledger. One impression of Zelda’s stamp should cancel it.');
      }
      if(item==='stamp')return f.open?finale():quip('There’s glass in the way. I need the key first.');
    }
    if(target==='tonic'&&item==='tape'&&!f.tonic){
      mark('tonic');state.bag.push('tonic');return combine('tape','tonic');
    }
    return reject(item,target);
  }
  switch(target){
    case 'urn':return professor();
    case 'jar':return talk(['pip:The bell jar won’t budge. It’s magnetised to the desk!','watch:Release me, mortal! Apply a static conductor to that strip of copper!']);
    case 'trim':return quip(f.free?'The copper trim still tingles.':'The copper trim runs right under the jar’s magnet. I could short it out with a static conductor.');
    case 'tonic':
      if(f.tonic)return quip('One bottle of experimental tonic per civil servant. Union rules.');
      achieve('tonic',[],['tonic'],967,330);
      return quip('Experimental Electro-Tonic. “For external use only. To conduct static, wrap in brass tape.”');
    case 'tube':return quip(f.pass?'Empty, apart from a few crumbs.':'The gate pass is jammed! Something soft on a heavy chain could pull it down.');
    case 'files':return quip('“Unexplained Odours, A to F.” Under C… last Thursday’s casserole. Case closed.');
    case 'stairs':
      if(!f.intro)return quip('I ought to find the professor first. Is that samovar trying to speak?');
      if(!f.pass)return quip('I need the gate pass from that pneumatic tube before we go.');
      return talk(['pip:Into the bottomless trench coat you go, Professor.','urn:Careful, I’m steeped!'],()=>{state.bag.push('urn');enter('square',238)});
    case 'bus':return enter('bus',237);
    case 'exit':return enter('square',236);
    case 'guard':return guard();
    case 'door':return f.stamped?guard():talk(['guard:No slipping past the long monocle of the law!'],guard);
    case 'tim':return tim();
    case 'fountain':return quip('“Municipal water. Do not drink. Do not expose to vegetables.” Oddly specific.');
    case 'zelda':return zelda();
    case 'stand':return f.stamped?quip('The turnip is still humming. Now it’s doing the harmony.'):quip('A crystal-ball stand. Exactly the right size for a medium-sized vegetable.');
    case 'badger':return talk(['pip:Do you come here often?','zelda:He’s been here since 1873. Still waiting for his change.']);
    case 'snide':return snide();
    case 'key':achieve('key',[],['key'],803,506);return quip('One brass key, still warm with indignation.');
    case 'ledger':return quip(f.open?'There’s the hex. Time for the crimson stamp.':f.won?'A brass lock. Snide dropped something by the couch.':'Locked behind glass. I’ll have to challenge Snide for the key.');
    case 'books':return quip('“A Brief History of Red Tape.” Volumes one to seven hundred. This shelf is just the index.');
    case 'globe':return talk(['watch:An astrolabe! A distant cousin.','pip:How distant?','watch:About four feet.']);
    case 'back':return f.won?quip('The ledger’s within reach. I’m finishing the job.'):enter('square',804);
  }
}
