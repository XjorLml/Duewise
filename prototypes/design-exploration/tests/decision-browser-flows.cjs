// Browser checks for the UX decision lab: round 1 scenarios DL04–DL08 (specs/ux-improvements),
// round 2 scenarios DL11–DL13 (specs/ux-improvements-2), round 4 scenarios DL14–DL18
// (specs/ux-improvements-4), round 5 scenarios DL19–DL23 (specs/ux-improvements-5, decision-round5-flows.cjs)
// and round 6 scenarios DG01 and DG05 (specs/distinctive-design, decision-round6-flows.cjs).
const assert=require('node:assert/strict');
module.exports=async({url,send,evaluate,waitFor,reloadAndWait,click,dims,shot,delay})=>{
  const open=async id=>{
    await evaluate(`location.hash='#ux-decisions/${id}'`);
    await waitFor(`!document.querySelector('#decision-view').hidden&&document.querySelector('.dl-item[aria-current=true]')?.dataset.dlGo==='${id}'`);
  };
  // Round-qualified hash (needed for round 5's shared copies of round 4 decisions).
  const current=()=>evaluate("document.querySelector('.dl-item[aria-current=true]')?.dataset.dlGo");
  const openIn=async(roundId,id)=>{
    await evaluate(`location.hash='#ux-decisions/${roundId}/${id}'`);
    await waitFor(`!document.querySelector('#decision-view').hidden&&window.DecisionLab.round==='${roundId}'&&document.querySelector('.dl-item[aria-current=true]')?.dataset.dlGo==='${id}'`);
  };
  const overflow=()=>evaluate("document.documentElement.scrollWidth>innerWidth+1");
  await dims(1440);
  await send('Page.navigate',{url:url+'#ux-decisions'});
  await waitFor("document.readyState==='complete'&&window.DecisionLab&&!document.querySelector('#decision-view').hidden");
  await evaluate("localStorage.removeItem('duewise.ux-decisions.v1');localStorage.removeItem('duewise.ux-decisions.r2.v1');localStorage.removeItem('duewise.ux-decisions.r4.v1');localStorage.removeItem('duewise.ux-decisions.r5.v1');localStorage.removeItem('duewise.ux-decisions.r6.v1')");
  await reloadAndWait("window.DecisionLab&&document.querySelectorAll('.dl-card').length>0");

  // DL04: the view replaces the other two and the header toggle reflects it.
  assert.deepEqual(await evaluate("[document.querySelector('#compare-view').hidden,document.querySelector('#explore-view').hidden,document.querySelector('.view-toggle [data-view=decide]').getAttribute('aria-pressed')]"),[true,true,'true'],
    await evaluate("document.querySelector('.view-toggle').outerHTML"));

  // DG01: a bare #ux-decisions opens round 6 (distinctive design); the switch shows all five rounds.
  assert.equal(await evaluate('window.DecisionLab.round'),'r6');
  assert.equal(await evaluate("document.querySelector('.dl-item[aria-current=true]').dataset.dlGo"),'DG1');
  assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-dl-round]')].map(b=>[b.dataset.dlRound,b.getAttribute('aria-pressed')])"),[['r6','true'],['r5','false'],['r4','false'],['r2','false'],['r1','false']]);
  await require('./decision-round6-flows.cjs')({send,evaluate,waitFor,click,shot,current,openIn});
  // DL14 and DL19: round 5 (the top five) is next in the switch and opens at UX36.
  await click('[data-dl-round="r5"]');await waitFor("window.DecisionLab.round==='r5'");
  assert.equal(await evaluate("document.querySelector('.dl-item[aria-current=true]').dataset.dlGo"),'UX36');
  assert.match(await evaluate("document.querySelector('#dl-sources').innerHTML"),/UX-AUDIT-LAWS-2026-12-14/);
  assert.match(await evaluate("document.querySelector('.dl-shared')?.textContent||''"),/Also in round 4/);
  await waitFor("document.fonts.status==='loaded'");
  await require('./decision-round5-flows.cjs')({send,evaluate,waitFor,click,shot,current,openIn});
  // Round 4 is still reached from the switch, with its own sources.
  await click('[data-dl-round="r4"]');await waitFor("window.DecisionLab.round==='r4'");
  assert.match(await evaluate("document.querySelector('#dl-sources').innerHTML"),/UX-REVIEW-2026-12-14/);

  // DL15: actual-size close-ups render with the app font, so the measured claims hold in the drawing.
  // UX39: proportional digits change the hero's width; tabular digits keep it and line up the amounts.
  await open('UX39');
  const widths=sel=>evaluate(`[...document.querySelectorAll(${JSON.stringify(sel)})].map(e=>Math.round(e.getBoundingClientRect().width*10)/10)`);
  const [heroNow,heroA]=[await widths('.dl-today .n-hero'),await widths('.dl-card:not(.dl-today) .n-hero')];
  assert.ok(Math.abs(heroNow[0]-heroNow[1])>8,'today the hero changes width: '+heroNow);
  assert.equal(heroA[0],heroA[1],'A keeps the hero width');
  const colA=await widths('.dl-card:not(.dl-today) .n-col.n-tnum span');
  assert.equal(colA[0],colA[3],'A: ₱1,111.00 and ₱8,888.00 are the same width');
  assert.equal(await evaluate("document.querySelector('.dl-today .n-hero').style.fontFamily||getComputedStyle(document.querySelector('.dl-today .n-hero')).fontFamily.split(',')[0]"),'Jakarta');
  // UX48: in a 320 px column today's heading leaves a short last line; balanced lines are even.
  await open('UX48');
  // Words grouped by the line they render on (one Range per word, in the real layout).
  const lines=(sel,k=0)=>evaluate(`(()=>{const n=document.querySelectorAll(${JSON.stringify(sel)})[${k}].firstChild,rows=[];let i=0;
    for(const w of n.textContent.split(' ')){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+w.length);i+=w.length+1;
      const top=Math.round(r.getBoundingClientRect().top),last=rows[rows.length-1];if(last&&Math.abs(last.top-top)<4)last.words.push(w);else rows.push({top,words:[w]});}
    return rows.map(x=>x.words.join(' '));})()`);
  assert.equal(await evaluate("Math.round(document.querySelector('.dl-today .n-h1').getBoundingClientRect().width)"),320,'heading column is 320 px');
  for(const [i,lone] of [[0,'today.'],[1,'you.']]){
    const now=await lines('.dl-today .n-h1',i);
    assert.deepEqual(now.at(-1),lone,'130% text today leaves one word: '+JSON.stringify(now));
  }
  const now200=await lines('.dl-today .n-h2'),bal=await lines('.dl-card:not(.dl-today) .n-h1'),bal200=await lines('.dl-card:not(.dl-today) .n-h2');
  assert.equal(now200.at(-1).split(' ').length,1,'200% text today leaves one word: '+JSON.stringify(now200));
  for(const b of [bal,bal200])assert.ok(b.length>1&&b.at(-1).split(' ').length>1,'balanced lines carry more than one word: '+JSON.stringify(b));

  // DL05 and DL13: every decision of both rounds renders today plus its options without page overflow.
  for(const roundId of ['r6','r5','r4','r2','r1']){
    const ids=await evaluate(`window.DecisionLab.rounds.find(r=>r.id==='${roundId}').decisions.map(d=>[d.id,d.options.length,d.title])`);
    for(const [id,count,title] of ids){
      await openIn(roundId,id);
      assert.equal(await evaluate('window.DecisionLab.round'),roundId,id);
      assert.equal(await evaluate("document.querySelector('#dl-title').textContent"),title);
      assert.equal(await evaluate("document.querySelectorAll('#dl-main .dl-card').length"),count+1,id);
      assert.equal(await overflow(),false,'page overflow '+id);
      await shot(['r5','r6'].includes(roundId)?`decision-${roundId}-${id}`:'decision-'+id);
    }
  }

  // DL11: round 1 is the decided record: each decided option is marked and the note explains the drawings.
  // Switching back returns to the round 2 item viewed last (UX27, from the loop above).
  await open('UX06');
  assert.equal(await evaluate("[...document.querySelectorAll('#dl-main .dl-card')].filter(c=>c.querySelector('.dl-decided')).map(c=>c.querySelector('.dl-key').textContent).join()"),'B');
  assert.match(await evaluate("document.querySelector('.dl-round-note').textContent"),/before Waves 1–5/);
  assert.match(await evaluate("document.querySelector('#dl-sources').innerHTML"),/UX-REVIEW-2026-11-06/);
  await click('[data-dl-round="r2"]');
  await waitFor("window.DecisionLab.round==='r2'&&location.hash==='#ux-decisions/UX27'&&!document.querySelector('.dl-round-note')");

  // DL06 (round 1) and DL12: choosing, toggling off, the list marker, notes, persistence and per-round export.
  await open('UX01');
  await click('[data-dl-pick="UX01:A"]');
  assert.equal(await evaluate(`document.querySelector('[data-dl-pick="UX01:A"]').getAttribute('aria-pressed')`),'true');
  assert.equal(await evaluate(`document.querySelector('.dl-item[data-dl-go="UX01"] .dl-chosen').textContent`),'✓ A');
  assert.match(await evaluate("document.querySelector('#dl-progress').textContent"),/UX01: option A chosen/);
  await open('UX02');await click('[data-dl-pick="UX02:B"]');
  await evaluate(`(()=>{const t=document.querySelector('#dl-note');t.value='Try sections on the phone first';t.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await open('UX18');await click('[data-dl-pick="UX18:A"]');
  await evaluate(`(()=>{const t=document.querySelector('#dl-note');t.value='Red line is fine';t.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await reloadAndWait("window.DecisionLab&&document.querySelectorAll('.dl-card').length>0");
  assert.equal(await evaluate('window.DecisionLab.round'),'r2','reload keeps the round named in the hash');
  const md1=await evaluate("window.DecisionLab.markdown('r1')"),md2=await evaluate("window.DecisionLab.markdown('r2')");
  assert.match(md1,/\| 1 \| UX01 \| Mark as paid \| A: Mark as paid on Details \|/);
  assert.match(md1,/\| 2 \| UX02 \| Dues shows what is next \| B: Sections: Overdue, Upcoming, Paid \| Try sections on the phone first \|/);
  assert.equal((md1.match(/Not chosen/g)||[]).length,14);
  assert.match(md2,/\| 2 \| UX18 \| Overdue amount on Dashboard \| A: Separate overdue line \| Red line is fine \|/);
  assert.equal((md2.match(/Not chosen/g)||[]).length,10);
  assert.doesNotMatch(md2,/UX01|UX02/);
  assert.match(await evaluate("document.querySelector('#dl-progress').textContent"),/1 of 11 chosen in round 2/);
  await open('UX02');await click('[data-dl-pick="UX02:B"]');
  assert.equal(await evaluate(`document.querySelector('.dl-item[data-dl-go="UX02"] .dl-chosen').textContent`),'');
  await click('[data-dl-cmd="clear"]');
  assert.match(await evaluate("window.DecisionLab.markdown('r2')"),/A: Separate overdue line/,'clearing round 1 leaves round 2 alone');
  await open('UX18');await click('[data-dl-pick="UX18:A"]');

  // DL07, DL13, DL17 and DL23: phone width keeps the page within the viewport for every round 2, 4 and 5 decision.
  await dims(390);
  for(const [roundId,id] of await evaluate("['r6','r5','r4','r2'].flatMap(k=>window.DecisionLab.rounds.find(r=>r.id===k).decisions.map(d=>[k,d.id]))")){
    await openIn(roundId,id);
    assert.equal(await overflow(),false,'mobile overflow '+id);
  }
  await open('UX19');await shot('decision-mobile-UX19');
  await open('UX39');await shot('decision-mobile-UX39');
  await openIn('r5','UX57');await shot('decision-mobile-r5-UX57');
  await open('UX02');
  assert.equal(await overflow(),false,'mobile overflow UX02');
  await shot('decision-mobile-UX02');
  await dims(1440);

  // DL08: the existing views still work after visiting the lab.
  await click('[data-view=compare]');
  await waitFor("!document.querySelector('#compare-view').hidden&&document.querySelector('#decision-view').hidden");
  await evaluate("location.hash='#a/dashboard'");
  await waitFor("!document.querySelector('#explore-view').hidden&&document.querySelector('#decision-view').hidden");
  await delay(100);
  console.log('PASS: UX decision lab; round 6 (distinctive design, DG1–DG4) opens by default with light/dark close-ups, logo concepts at 16–192 px and 320/390 px fit; round 5 (top 5, UX36–UX38 shared with round 4) follows with tap areas, amount rules, replay and press checks; round 4 (19), round 2 (11) and round 1 (16, decided) follow; round 4 close-ups measure in the app font (hero width, tabular amounts, a short last heading line vs balanced); every decision renders today plus every option without overflow at 1440 px (rounds 4 and 2 also at 390 px); choices and notes persist per round across reload; per-round export; compare and explore views still work.');
};
