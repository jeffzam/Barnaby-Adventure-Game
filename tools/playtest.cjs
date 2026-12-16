// End-to-end test. Run with Playwright available and a local Chrome install.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    page.setDefaultTimeout(4500);
    const shot=async n=>{
      if(!process.env.SNAPSHOTS)return;
      fs.mkdirSync('tmp',{recursive:true});
      await page.waitForTimeout(500);
      await page.screenshot({path:'tmp/'+n+'.jpg',quality:90});
    };
    const click=selector=>page.locator(selector).click();
    const item=id=>click('[data-item="'+id+'"]');
    async function hot(id){
      await click('[data-target="'+id+'"]');
      await page.waitForFunction(()=>!journey);
    }
    const bag=()=>page.evaluate(()=>state.bag);
    async function skip(){
      let steps=0;
      while(await page.evaluate(()=>!!advance)){
        assert(++steps<16);
        await page.keyboard.press('Space');
      }
    }
    const pick=async n=>{await click('#answers button:nth-child('+n+')');await skip()};
    const use=async (id,to)=>{await item(id);await hot(to);await skip()};
    const at=async id=>{await hot(id);await skip()};
    const pair=async (a,b)=>{await item(a);await item(b);await skip()};
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    await click('#instructions');await click('#panel button');
    await click('#audio');await click('#start');await skip();
    await click('#hint');await click('#panel button:last-child');await click('#panel button');
    await click('#reveal');await click('#reveal');
    await pair('bread','badge');assert.deepEqual(await bag(),['bread','badge','tape']);
    await at('urn');await pick(2);await at('jar');await at('tonic');await pair('tonic','tape');
    await use('coil','trim');await pair('watch','bread');await use('weight','tube');
    assert((await bag()).includes('pass'));await at('stairs');
    await page.reload();await click('#start');await page.waitForSelector('#stage');
    assert.equal(await page.evaluate(()=>state.room),'square');
    await page.waitForTimeout(1100);await shot('square');
    await use('pass','guard');await pick(1);
    await at('bus');await at('zelda');await pick(1);await shot('bus');await at('exit');
    await at('tim');await pick(2);await use('badge','tim');await use('turnip','fountain');
    await at('bus');await use('glow','stand');await at('exit');await use('sealed','guard');
    assert.equal(await page.evaluate(()=>state.room),'guild');
    await at('ledger');await shot('office');
    await at('snide');await pick(2);await pick(1);await shot('duel');
    for(let i=0;i<4;i++)await pick(1);
    assert.equal(await page.evaluate(()=>!!state.flags.won),false);
    await pick(1);
    for(const choice of [3,2,2,1])await pick(choice);
    assert.equal(await page.evaluate(()=>state.flags.won),true);
    await shot('faint');await at('key');await use('stamp','ledger');
    assert((await bag()).includes('stamp'));
    await use('key','ledger');await item('stamp');await hot('ledger');
    await page.waitForTimeout(1400);await shot('saved');await skip();
    await click('#ending>button');await click('#ending footer button:first-of-type');await skip();
    assert.deepEqual(await bag(),['bread','badge','tape']);
    await click('#pause');await click('#panel button:last-child');
    await page.setViewportSize({width:390,height:844});await shot('phone');
    await click('#start');await skip();await at('urn');await shot('phoneTalk');await pick(4);
    await page.setViewportSize({width:1024,height:768});await shot('tablet');
    // Alternate route, including the direct use of tape in the lab.
    await use('tape','tonic');await use('coil','jar');await pair('bread','watch');
    await use('weight','tube');await at('stairs');await at('tim');await pick(3);
    await use('turnip','fountain');await at('bus');await use('glow','zelda');await at('exit');
    await use('sealed','door');await at('back');await use('sealed','guard');
    await at('snide');await pick(1);
    for(const choice of [3,2,2,2])await pick(choice);
    assert.equal(await page.evaluate(()=>state.flags.won),true);
    await at('key');await use('key','ledger');
    await page.reload();await click('#start');await page.waitForSelector('#stage');
    await use('stamp','ledger');await click('#ending>button');await click('#ending footer button:last-child');
    assert.equal(await page.locator('#start span').textContent(),'New Game');
    await shot('tabletTitle');
    assert.deepEqual(errors,[]);
    console.log('Passed: offline boot, controls, hints, wrong combinations, all rooms, save and reload, lost duel, 3/4 retry, finale, replay and narrow layout.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
