// Browser checks for round 5 of the UX decision lab, the top five fixes from the Laws of UX audit
// (specs/ux-improvements-5, DL19–DL23). Called from decision-browser-flows.cjs with round 5 open at UX36.
const assert=require('node:assert/strict');
module.exports=async({send,evaluate,waitFor,click,shot,current,openIn})=>{
  const hash=()=>evaluate('location.hash');
  const rects=sel=>evaluate(`[...document.querySelectorAll(${JSON.stringify(sel)})].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left*10)/10,Math.round(r.right*10)/10,Math.round(r.width*10)/10,Math.round(r.height*10)/10];})`);
  const card=k=>k==='Now'?'.dl-today':`.dl-card:not(.dl-today):has([data-dl-pick$=":${k}"])`;

  // DL19: a bare shared ID opens round 4, which owns it; the round-qualified hash opens round 5; moving within round 5 keeps it in the hash.
  await evaluate("location.hash='#ux-decisions/UX37'");
  await waitFor("window.DecisionLab.round==='r4'&&document.querySelector('.dl-item[aria-current=true]')?.dataset.dlGo==='UX37'");
  await openIn('r5','UX37');
  await click('.dl-item[data-dl-go="UX38"]');
  assert.deepEqual([await hash(),await current(),await evaluate('window.DecisionLab.round')],['#ux-decisions/r5/UX38','UX38','r5']);

  // DL20: a shared decision keeps one choice and one note for both rounds; clearing round 5 clears them in round 4 too.
  await click('[data-dl-pick="UX38:A"]');
  await evaluate(`(()=>{const t=document.querySelector('#dl-note');t.value='Check outdoors';t.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  const row=/\| 3 \| UX38 \| Card edges you can see \| A: Stronger edge on tappable cards \| Check outdoors \|/;
  assert.match(await evaluate("window.DecisionLab.markdown('r5')"),row);
  assert.match(await evaluate("window.DecisionLab.markdown('r4')"),row);
  assert.match(await evaluate("localStorage.getItem('duewise.ux-decisions.r4.v1')"),/"UX38":"A"/,'stored under round 4');
  assert.match(await evaluate("document.querySelector('#dl-progress').textContent"),/UX38: option A chosen/);
  await evaluate("location.hash='#ux-decisions/UX38'");
  await waitFor("window.DecisionLab.round==='r4'&&document.querySelector('[data-dl-pick=\"UX38:A\"]')?.getAttribute('aria-pressed')==='true'");
  assert.equal(await evaluate("document.querySelector('#dl-note').value"),'Check outdoors');
  await openIn('r5','UX38');
  await click('[data-dl-cmd="clear"]');
  assert.match(await evaluate("document.querySelector('#dl-progress').textContent"),/including UX36, UX37, UX38 in round 4/);
  assert.match(await evaluate("window.DecisionLab.markdown('r4')"),/\| 3 \| UX38 \| Card edges you can see \| Not chosen \|  \|/);

  // DL21: UX56 tap areas at actual size: 44 dp and a 4 dp arrow gap today; 48 dp and 8 dp in A; B draws 32 dp chips inside 48 dp areas.
  await openIn('r5','UX56');
  for(const [k,h,gap] of [['Now',44,4],['A',48,8],['B',48,8]]){
    const chips=await rects(`${card(k)} .n-chips .n-hit`),arrows=await rects(`${card(k)} .n-arrow`);
    assert.equal(chips.length,5,k);
    for(const c of chips)assert.equal(c[3],h,`${k} chip tap area ${c[3]}`);
    assert.deepEqual(arrows.map(a=>[a[2],a[3]]),[[h,h],[h,h]],`${k} arrows`);
    assert.equal(Math.round(arrows[1][0]-arrows[0][1]),gap,`${k} arrow gap`);
  }
  assert.deepEqual((await rects(`${card('B')} .n-chip`)).map(c=>c[3]),[32,32,32,32,32],'B chips look 32 dp');
  await evaluate("document.querySelector('#dl-main').scrollIntoView({block:'start'})");await shot('decision-r5-UX56-targets');

  // DL22: UX57's demo is a labelled field; the outcomes follow the app's rule (today), the prototype normalizer (A) and the offered fix (B).
  await openIn('r5','UX57');
  assert.deepEqual(await evaluate("(()=>{const i=document.querySelector('#dl-amount');return [i.labels[0]?.textContent,i.inputMode,!i.closest('[aria-hidden=true]'),document.querySelector('#dl-amount-out').getAttribute('aria-live')];})()"),['Amount (PHP)','decimal',true,'polite']);
  const out=()=>evaluate("[...document.querySelectorAll('#dl-amount-out dd')].map(d=>d.textContent)");
  let o=await out();
  assert.match(o[0],/^Refused/);assert.equal(o[1],'Field shows 1250.00. Saved as ₱1,250.00');assert.match(o[2],/Use 1250\.00 button/);
  await click('[data-dl-sample="1 250"]');
  o=await out();assert.ok(o.every(x=>x.startsWith('Refused')),'spaces inside a number are refused by every rule: '+o);
  await evaluate(`(()=>{const i=document.querySelector('#dl-amount');i.value='PHP 1,999.5';i.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  o=await out();assert.match(o[0],/^Refused/);assert.equal(o[1],'Field shows 1999.5. Saved as ₱1,999.50');
  await evaluate("document.querySelector('.dl-demo').scrollIntoView({block:'center'})");await shot('decision-r5-UX57-demo');

  // DL23: today's UX36 drawing replays the jump (and stops under reduced motion); UX37 A's row tints while pressed, today's does not.
  await openIn('r5','UX36');
  assert.ok(await evaluate("document.querySelector('.dl-today .m-replay .m-loading').getAnimations().length>0"),'loading row replays');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert.equal(await evaluate("document.querySelector('.dl-today .m-replay .m-loading').getAnimations().length"),0,'still under reduced motion');
  await send('Emulation.setEmulatedMedia',{features:[]});
  await openIn('r5','UX37');
  const pressed=async sel=>{
    const [x,y]=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()`);
    const rest=await evaluate(`getComputedStyle(document.querySelector(${JSON.stringify(sel)})).backgroundColor`);
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
    await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});
    await waitFor(`getComputedStyle(document.querySelector(${JSON.stringify(sel)})).backgroundColor!==${JSON.stringify(rest)}||${sel.includes('dl-today')}`);
    const down=await evaluate(`getComputedStyle(document.querySelector(${JSON.stringify(sel)})).backgroundColor`);
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});
    return rest!==down;
  };
  assert.equal(await pressed(`${card('A')} .n-row.n-live`),true,'A tints while pressed');
  assert.equal(await pressed('.dl-today .n-row'),false,'today does not');
  console.log('  round 5: shared choices with round 4, 44→48 dp tap areas, amount rules, replay and press checked');
};
