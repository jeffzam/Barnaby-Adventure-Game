// All positions use a 1280 × 624 stage. Cast regions and facial landmarks are
// in atlas pixels so the same animation can be used in a portrait or on stage.
const cast={
  pip:['Barnaby Pip',130,8,172,463,240,103,23,13,232,77,252,76],
  vane:['Professor Vane',521,8,210,462,609,121,23,9,596,95,621,95],
  zelda:['Madame Zelda',919,0,244,470,1027,132,27,10,1014,108,1048,108],
  snide:['Lord Algernon Snide',1334,0,228,470,1436,85,19,8,1431,51,1456,51],
  tim:['Sooty Tim',116,513,239,417,218,636,41,20,196,606,238,601],
  guard:['Constable Higgins',490,474,253,462,597,616,22,9,592,578,620,581],
  watch:['Mortimer',885,527,299,324,1091,766,40,30],
  urn:['Professor Vane',1320,472,258,466]
};
const props={
  bread:['Lukewarm crumpet',0],badge:['Expired Ministry badge',1],tape:['Industrial brass tape',2],
  tonic:['Electro-tonic',3],coil:['Static conductor',4],weight:['Chained crumpet',5],
  pass:['Patent Office gate pass',6],sealed:['Stamped gate pass',7],turnip:['Spectral turnip',8],
  glow:['Glowing turnip',9],stamp:['Crimson notary stamp',10],key:['Brass key',11],
  watch:['Mortimer & chain'],urn:['Professor Vane']
};
const art={},walkCenters=[235,652,1086,1530,235,657,1087,1534];
let hero=320,feet=550,direction=1,journey=null,entered=0,now=0,lastPaint=0,
    flashTime=-1e4,flashX=0,flashY=0,stepNo=-1;
async function loadArt(){
  await Promise.all(Object.entries(gallery).map(async ([name,url])=>{
    const img=art[name]=new Image();img.src=url;await img.decode();
  }));
  // The walk atlas has a translucent studio matte. Key it once at load.
  const source=art.walk, c=document.createElement('canvas');
  c.width=source.width;c.height=source.height;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(source,0,0);
  const frame=g.getImageData(0,0,c.width,c.height),p=frame.data;
  for(let i=0;i<p.length;i+=4){
    p[i+3]=Math.min(255,(p[i+3]-207)*8,(219-Math.min(p[i],p[i+1],p[i+2]))*8);
  }
  g.putImageData(frame,0,0);art.walk=c;
}
function ellipse(g,x,y,w,h,color){
  g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=color;g.fill();
}
function drawItem(g,id,x,y,size){
  const n=props[id][1];
  if(n===undefined){
    const [,sx,sy,w,h]=cast[id],ratio=size/Math.max(w,h);
    g.drawImage(art.sprites,sx,sy,w,h,x-w*ratio/2,y-h*ratio/2,w*ratio,h*ratio);
  }else g.drawImage(art.items,n%4*220,Math.floor(n/4)*220,220,220,x-size/2,y-size/2,size,size);
}
function faceMotion(g,id){
  const [,,,,,x,y,w,h,ex,ey,ex2,ey2]=cast[id];
  const talking=speaker===id&&performance.now()<speechEnd;
  if(ex&&((now+ex*109)%3840<100)){
    for(const [a,b] of [[ex,ey],[ex2,ey2]]){
      const size=id==='tim'?10:id==='pip'?6:7;
      ellipse(g,a,b,size,size+1,'#edb084');
      g.beginPath();g.moveTo(a-size,b);g.quadraticCurveTo(a,b+5,a+size,b);
      g.strokeStyle='#411d11';g.lineWidth=2;g.stroke();
    }
  }
  if(!x||!talking)return;
  const openness=[.12,.8,1,.46,.16,.74,.36,.95,.5][Math.floor(now/94)%9];
  g.save();g.translate(x,y);
  g.rotate(id==='pip'?.29:id==='tim'?-.08:id==='watch'?-.11:0);
  // Articulate the jaw around the top lip. Keep the cheeks still.
  ellipse(g,0,.4,w*.53,h*.61,id==='watch'?'#ffebc5':id==='guard'?'#f8ba8b':'#fac199');
  g.translate(0,-h*.19);
  g.scale(.75+openness*.28,openness);
  g.beginPath();g.moveTo(-w*.54,-h*.27);g.quadraticCurveTo(0,h*.05,w*.54,-h*.27);
  g.bezierCurveTo(w*.29,h*1.14,-w*.31,h*1.14,-w*.54,-h*.27);
  g.fillStyle='#451419';g.fill();g.strokeStyle='#32100e';g.lineWidth=1.6;g.stroke();g.clip();
  ellipse(g,0,h*.7,w*.34,h*.3,'#ee7563');
  ellipse(g,0,-h*.24,w*.47,h*.28,'#fff6d8');g.restore();
}
function portrait(id){
  const g=$('face').getContext('2d'),[,x,y,w,h,mx]=cast[id];
  const size=id==='watch'?276:id==='urn'?320:id==='tim'?191:159;
  const mid=id==='watch'?1071:id==='urn'?1456:mx+(id==='pip'?-9:9);
  g.clearRect(0,0,270,270);g.save();g.scale(270/size,270/size);
  g.translate(size/2-mid,5-y+(id==='watch'?-47:id==='urn'?-12:0)+Math.sin(now/310)*1.6);
  g.drawImage(art.sprites,x,y,w,h,x,y,w,h);faceMotion(g,id);g.restore();
}
function actor(id,x,y,h,flip=false,angle=0,stride=0){
  const [,sx,sy,sw,sh]=cast[id],s=h/sh;
  const breath=Math.sin(now/450+sx)*.007,active=speaker===id&&performance.now()<speechEnd;
  if(id!=='watch')ellipse(ctx,x,y-2,sw*s*.51,h*.028,'#30100656');
  ctx.save();ctx.translate(x,y-Math.abs(stride)*4);
  ctx.rotate(angle+(active?Math.sin(now/123)*.012:0));
  ctx.scale(flip?-s:s,s*(1+breath+(active?.009*Math.sin(now/76):0)));
  ctx.translate(-sx-sw/2,-sy-sh);
  if(stride){
    const cut=Math.floor(sh*.79);
    ctx.drawImage(art.sprites,sx,sy,sw,cut,sx,sy,sw,cut);
    for(const k of [-1,1]){
      const foot=sx+sw*(k+1)/4;
      ctx.save();ctx.translate(foot+sw/4,sy+cut);ctx.rotate(k*stride*.38);
      ctx.drawImage(art.sprites,foot,sy+cut,sw/2,sh-cut,-sw/4,-2,sw/2,sh-cut);
      ctx.restore();
    }
  }else ctx.drawImage(art.sprites,sx,sy,sw,sh,sx,sy,sw,sh);
  faceMotion(ctx,id);ctx.restore();
}
function walkTo(x,y,done){
  const distance=Math.hypot(x-hero,y-feet);
  if(distance<6){done?.();return}
  direction=x<hero?-1:1;
  journey={x,y,startX:hero,startY:feet,start:performance.now(),duration:Math.max(175,distance*2.08),done};
  stepNo=-1;
}
function drawBarnaby(){
  const h=317+(feet-530)*.47;
  if(!journey){actor('pip',hero,feet,h,direction<0);return}
  const elapsed=now-journey.start,t=Math.min(1,Math.max(0,elapsed/journey.duration));
  hero=journey.startX+(journey.x-journey.startX)*t;feet=journey.startY+(journey.y-journey.startY)*t;
  const tick=Math.floor(Math.max(0,elapsed)/76),f=[0,5,6,7,4,1,2,3][tick%8];
  if(Math.floor(tick/4)!==stepNo){stepNo=Math.floor(tick/4);tone(135,.103,.071,'triangle',0,48)}
  ellipse(ctx,hero,feet,78,10,'#210c0655');
  ctx.save();ctx.translate(hero,feet-Math.abs(Math.sin(tick*Math.PI/4))*6);
  ctx.scale(direction*h/416,h/416);
  ctx.drawImage(art.walk,walkCenters[f]-190,f<4?5:450,380,425,-190,-425,380,425);ctx.restore();
  if(t===1){const next=journey.done;journey=null;next?.()}
}
function glow(x,y,r,color){
  const l=ctx.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,color);l.addColorStop(1,'transparent');
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=l;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
}
function steam(x,y,amount){
  for(let i=0;i<8;i++){
    const t=(now/1400+i/8)%1;
    ellipse(ctx,x+25*t+Math.sin(t*7)*9,y-t*74,4+t*19,6+t*13,'rgba(250,255,255,'+((1-t)*amount)+')');
  }
}
let effect='';
function burst(x,y,key){flashTime=performance.now();flashX=x;flashY=y;effect=key;chime()}
function reward(t){
  const k=Math.sin(t*Math.PI);
  if(effect==='dip'){
    glow(640,366-k*97,100*k,'#afff45');
    drawItem(ctx,'glow',640,366-k*97,k*118);
  }else if(effect==='pass'){
    if(t<.48)drawItem(ctx,'weight',166,166+t*356,76);
    else drawItem(ctx,'pass',166+(t-.48)*258,335+k*64,92*k);
  }else if(effect==='free'){
    ctx.save();ctx.shadowColor='#69ffff';ctx.shadowBlur=15;ctx.lineWidth=4;
    ctx.strokeStyle='rgba(195,255,255,'+k+')';ctx.beginPath();
    for(let i=0;i<20;i++)ctx.lineTo(710-i*10,356+Math.sin(i*37+now/36)*10);
    ctx.stroke();ctx.restore();
    actor('watch',610+Math.sin(t*5)*45,335-k*115,92+55*k,false,k*.18);
  }else if(effect==='saved'){
    drawItem(ctx,'stamp',1090,351-(1-k)*111,95*k);
  }else if(effect==='stamped'){
    drawItem(ctx,'sealed',942,438-k*112,142*k);
  }
  glitter(flashX,flashY,t);
}
function glitter(x,y,t){
  for(let i=0;i<24;i++){
    const a=2.4*i,r=(i%7+4)*14*t;
    const px=x+r*Math.cos(a),py=y+r*Math.sin(a)-t*33;
    glow(px,py,12*(1-t),'#ffb320');
    ellipse(ctx,px,py,2*(1-t),5*(1-t),'#fff4b1');
  }
}
function scenery(){
  const f=state.flags,room=state.room,elapsed=now-entered;
  ctx.drawImage(art[room],0,0,1280,624);
  if(room==='lab'){
    if(!has('urn')){
      actor('urn',438,347,171,false,Math.sin(now/29)*(speaker==='urn'?.031:.005));
      steam(466,217,speaker==='urn'?.38:.13);
    }
    if(!f.free){
      actor('watch',609,330+Math.sin(now/180)*3,90,false,.04*Math.sin(now/130));
      ellipse(ctx,608,344,72,8,'#62320c');
      ellipse(ctx,608,340,71,7,'#e3a244');
      const shine=ctx.createLinearGradient(541,0,675,0);
      ['#b2efff71','#fff9','#a4e7fc15','#70b8dd19','#fff7'].forEach((col,i)=>shine.addColorStop([0,.12,.19,.85,1][i],col));
      ctx.beginPath();ctx.moveTo(542,339);ctx.lineTo(542,265);ctx.bezierCurveTo(542,173,674,173,674,265);
      ctx.lineTo(674,339);ctx.fillStyle=shine;ctx.fill();ctx.strokeStyle='#f3fcffac';ctx.lineWidth=3;ctx.stroke();
      ellipse(ctx,608,191,12,10,'#bb7431');ellipse(ctx,605,186,7,4,'#ffe182');
    }else if(!f.pass&&speaker==='watch'&&now-flashTime>1080) actor('watch',600,270+Math.sin(now/250)*9,115,false,.06*Math.sin(now/300));
    if(!f.tonic)drawItem(ctx,'tonic',968,334,82);
    if(f.pass)ellipse(ctx,172,342,36,29,'#341d0ef0');
    glow(382,276,88,'#ffb12738');
  }else if(room==='square'){
    for(let i=0;i<36;i++){
      const t=(now/1250+i*.126)%1;
      ellipse(ctx,640+((i%2)?1:-1)*(98+t*46+Math.sin(i)*10),308+95*t*t,1.8,3,'#d7ff9ca6');
    }
    glow(642,389,114,'#a4ff1022');
    npc('tim',384,533,222,elapsed,false);
    npc('guard',968,506,320,elapsed,false);
    if(!f.trade)drawItem(ctx,'turnip',431,385,60);
  }else if(room==='bus'){
    npc('zelda',693,560,347,elapsed,false);
    if(f.stamped){glow(1052,290,105,'#a0ff4699');drawItem(ctx,'glow',1050,283,117)}
    glow(414,287,74,'#ff942838');
  }else{
    if(!f.won)npc('snide',754,530,375,elapsed,false);
    else{
      const fall=Math.min(1,Math.max(0,(now-collapseAt)/700));
      ctx.save();ctx.translate(754-102*fall,530-110*fall);ctx.rotate(-1.48*fall);
      actor('snide',0,100*fall,375-156*fall);ctx.restore();
      if(!f.key){glow(803,506,54,'#ffc2379c');drawItem(ctx,'key',803,506,74)}
    }
    if(f.open){
      glow(1045,389,124,'#ffb93280');
      ctx.save();ctx.translate(1050,398);ctx.rotate(-.08);
      for(const d of [-1,1]){
        ctx.save();ctx.scale(d,1);ctx.fillStyle='#73251b';ctx.fillRect(0,-51,86,109);
        ctx.fillStyle='#ffe2a1';ctx.fillRect(2,-47,79,98);ctx.fillStyle='#945939';
        for(let row=0;row<8;row++)ctx.fillRect(10,-36+10*row,59-row%3*5,2);
        ctx.restore();
      }
      if(f.saved){ellipse(ctx,40,13,27,27,'#ab1821');ellipse(ctx,40,13,20,20,'#da352b')}
      ctx.restore();
    }
    if(f.saved){
      const t=Math.max(0,(now-flashTime)/1000);
      if(t<.68)actor('urn',751,559,205,false,.03*Math.sin(now/18));
      else actor('vane',750,559,327);
      if(t<1.6)glow(750,394,310,'rgba(255,215,95,'+Math.sin(t/1.6*Math.PI)+')');
      actor('watch',932,278+Math.sin(now/285)*13,126,false,.09*Math.sin(now/205));
    }
  }
  for(let i=0;i<30;i++){
    const t=((i*981+now)/7800)%1;
    ellipse(ctx,(i*413)%1280+Math.sin(i+t*5)*22,490-t*470,1.6,1.6,'rgba(255,239,169,'+Math.sin(t*Math.PI)*.65+')');
  }
}
function npc(id,x,y,h,elapsed,flip){
  const k=Math.max(0,1-elapsed/1050);
  actor(id,x+(id==='tim'?-1:1)*k*87,y,h,flip,0,k>0?Math.sin(elapsed*.018):0);
}
let collapseAt=-1e4;
function debateShot(){
  // Cut closer for each speaker and let the listener react in the same frame.
  const pip=speaker==='pip',watch=speaker==='watch';
  const focus=pip?1:-1;
  ctx.drawImage(art.guild,200,40,770,400,0,0,1280,624);
  ctx.fillStyle='#280e1166';ctx.fillRect(0,0,1280,624);
  glow(pip?410:870,210,310,'#ffc6355e');
  const nod=.009*Math.sin(now/404);
  const a=pip?1120:976,b=pip?985:1135;
  actor('pip',405+focus*33,a+62,a,false,nod-.015);
  actor('snide',898+focus*31,b+53,b,false,nod+.018);
  if(watch)actor('watch',640,325+Math.sin(now/240)*10,174,false,nod*6);
}
function paint(time){
  requestAnimationFrame(paint);
  if(stage.hidden||time-lastPaint<24||panel.open)return;
  lastPaint=now=time;
  if(duelling)debateShot();else{scenery();drawBarnaby()}
  const t=(now-flashTime)/1080;
  if(t>=0&&t<1)reward(t);
  if(speaker)portrait(speaker);
}
