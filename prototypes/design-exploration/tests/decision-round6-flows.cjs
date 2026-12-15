// Browser checks for round 6 of the UX decision lab, distinctive design (specs/distinctive-design,
// DG01 and DG05). Called from decision-browser-flows.cjs with round 6 open at DG1 at 1440 px.
const assert=require('node:assert/strict');
module.exports=async({send,evaluate,waitFor,click,shot,current,openIn})=>{
  const card=k=>k==='Now'?'.dl-today':`.dl-card:not(.dl-today):has([data-dl-pick$=":${k}"])`;
  const overflow=()=>evaluate("document.documentElement.scrollWidth>innerWidth+1");
  const dims=(width,height=1050)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});

  // DG01: the list order is the plan's impact order; each decision shows today first, then the recommended option.
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.dl-item')].map(b=>b.dataset.dlGo)"),['DG1','DG3','DG4','DG2']);
  assert.match(await evaluate("document.querySelector('#dl-sources').innerHTML"),/specs\/distinctive-design\/spec\.md/);
  for(const id of ['DG1','DG3','DG4','DG2']){
    await openIn('r6',id);
    assert.deepEqual(await evaluate("[...document.querySelectorAll('#dl-main .dl-card')].slice(0,2).map(c=>[c.querySelector('.dl-key').textContent,!!c.querySelector('.dl-badge:not(.dl-same):not(.dl-decided)')])"),
      [['Now',false],[id==='DG4'?'A1':'A',true]],id+' today, then the recommendation');
    // Light and dark close-ups (DG2's review page is light only).
    assert.equal(await evaluate("document.querySelectorAll('#dl-main .dl-today .m-crop.m-dark').length"),id==='DG2'?0:1,id+' dark close-up');
    assert.equal(await overflow(),false,'overflow '+id);
  }

  // DG1: the app font draws the titles; A's titles are nouns without full stops and fit the 248 px column.
  await openIn('r6','DG1');
  await waitFor("document.fonts.status==='loaded'");
  assert.match(await evaluate("getComputedStyle(document.querySelector('.d6-title')).fontFamily"),/Jakarta/);
  const fits=await evaluate(`[...document.querySelectorAll('${card('A')} .d6-title')].map(t=>[t.textContent,Math.round(t.getBoundingClientRect().height)])`);
  for(const [t,h] of fits){assert.doesNotMatch(t,/\.$/,t);assert.equal(h,32,`${t} stays on one line`);}
  await evaluate("document.querySelector('#dl-main').scrollIntoView({block:'start'})");await shot('decision-r6-DG1');

  // DG3: the coral dot is drawn in coral, sits beside a "1 due" count, and centavos are smaller than pesos.
  await openIn('r6','DG3');
  const sig=await evaluate(`(()=>{const c=document.querySelector('${card('A')}'),dot=c.querySelector('.d6-dot'),hero=c.querySelector('.d6-hero'),cents=hero.querySelector('.d6-cents');
    return {dot:getComputedStyle(dot).backgroundColor,count:dot.closest('.n-day').querySelector('small').textContent,ratio:Math.round(parseFloat(getComputedStyle(cents).fontSize)/parseFloat(getComputedStyle(hero).fontSize)*100),tabular:getComputedStyle(hero).fontVariantNumeric};})()`);
  assert.deepEqual(sig,{dot:'rgb(232, 93, 93)',count:'1 due',ratio:62,tabular:'tabular-nums'});
  assert.equal(await evaluate(`document.querySelectorAll('${card('Now')} .d6-dot,${card('C')} .d6-dot').length`),0,'no dot today or in C');
  await evaluate("document.querySelector('#dl-main').scrollIntoView({block:'start'})");await shot('decision-r6-DG3');

  // DG4 (DG05): each card draws 16, 24, 32, 48 and 192 px marks at their real size, tile in light only.
  await openIn('r6','DG4');
  const strips=await evaluate("[...document.querySelectorAll('#dl-main .dl-card')].map(c=>[c.querySelector('.dl-key').textContent,[...c.querySelectorAll('svg.d6-mark')].map(s=>Math.round(s.getBoundingClientRect().width)).join(),c.querySelectorAll('.m-dark svg.d6-mark rect[width=\"456\"]').length])");
  assert.deepEqual(strips.map(s=>s[0]),['Now','A1','A2','A3','B']);
  for(const [k,sizes,darkTiles] of strips){assert.equal(sizes,'16,24,32,48,192,16,24,32,48,192',k);assert.equal(darkTiles,0,k+' dark shows the glyph only');}
  await evaluate("document.querySelector('#dl-main').scrollIntoView({block:'start'})");await shot('decision-r6-DG4');

  // Choosing, the list marker, a note and the round 6 export, which leaves round 5 alone.
  await click('[data-dl-pick="DG4:A2"]');
  assert.equal(await evaluate(`document.querySelector('.dl-item[data-dl-go="DG4"] .dl-chosen').textContent`),'✓ A2');
  await evaluate(`(()=>{const t=document.querySelector('#dl-note');t.value='Try the bars thicker';t.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  const md=await evaluate("window.DecisionLab.markdown('r6')");
  assert.match(md,/\| 3 \| DG4 \| A mark with an idea of its own \| A2: Concept 2: a check that is ₱ \| Try the bars thicker \|/);
  assert.equal((md.match(/Not chosen/g)||[]).length,3);
  assert.doesNotMatch(await evaluate("window.DecisionLab.markdown('r5')"),/DG4/);
  await click('[data-dl-pick="DG4:A2"]');
  await evaluate(`(()=>{const t=document.querySelector('#dl-note');t.value='';t.dispatchEvent(new Event('input',{bubbles:true}));})()`);

  // DG01 at phone widths: every round 6 decision fits 390 and 320 px.
  for(const width of [390,320]){
    await dims(width);
    for(const id of ['DG1','DG3','DG4','DG2']){await openIn('r6',id);assert.equal(await overflow(),false,`${width} px overflow ${id}`);}
    await openIn('r6','DG3');await shot(`decision-mobile-${width}-r6-DG3`);
  }
  await dims(1440);await openIn('r6','DG1');
  assert.equal(await current(),'DG1');
  console.log('  round 6: DG1–DG4 in impact order, light and dark close-ups, app-font titles on one line, coral dot beside the count, 62% centavos, logo concepts at 16–192 px, choice/note/export, 390 and 320 px checked');
};
