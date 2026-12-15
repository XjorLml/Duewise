/* F06 (specs/f06-onboarding, OB02, OB03, OB07, OB08 in the prototype): the first-run introduction over the live phone.
   Called from browser-check.cjs; `--onboarding` runs only this flow. */
const assert=require('node:assert/strict');
module.exports=async({url,send,evaluate,waitFor,click,page,dims,shot,noOverflow,delay})=>{
  const open="!!document.querySelector('#onboarding')&&!document.querySelector('#onboarding').hidden";
  const view=`(()=>{const o=document.querySelector('#onboarding'),img=o.querySelector('.onb-hero img'),b=o.querySelector('.onb-back'),n=o.querySelector('.onb-next');
    return {title:o.querySelector('#onb-title').textContent,focused:document.activeElement?.id==='onb-title',skip:!!o.querySelector('.onb-skip'),back:!!b,next:n.textContent,
      dots:o.querySelector('.onb-dots').getAttribute('aria-label'),current:[...o.querySelectorAll('.onb-dots span')].findIndex(s=>s.classList.contains('current')),
      img:img.getAttribute('src').split('/').pop(),loaded:img.complete&&img.naturalWidth===768&&img.naturalHeight===576,alt:img.getAttribute('alt'),
      equal:b?Math.abs(b.getBoundingClientRect().width-n.getBoundingClientRect().width)<1:null,
      hero:getComputedStyle(o.querySelector('.onb-hero')).backgroundColor,
      overflow:o.scrollWidth>o.clientWidth+1||o.querySelector('.onb-body').scrollWidth>o.querySelector('.onb-body').clientWidth+1};})()`;
  const titles=['Every due date in one place','Add a due in a few taps','Reminders when you want them',"See what's due and what's paid"];
  const loaded=async()=>{await waitFor("(()=>{const i=document.querySelector('#onboarding .onb-hero img');return i&&i.complete&&i.naturalWidth>0;})()");return evaluate(view);};

  await dims(390);await delay(80);await page('dues');await delay(60);
  assert.equal(await evaluate(open),false,'Not shown until asked for: the other flows start on Dues');
  for(const mode of ['light','dark'])for(const width of [390,320]){
    await click(`[data-mode=${mode}]`);await dims(width);await delay(60);
    await page('onboarding');await waitFor(open);
    for(let i=0;i<4;i++){
      const v=await loaded();
      assert.equal(v.title,titles[i]);assert.equal(v.focused,true,`step ${i+1}: focus on the heading`);
      assert.equal(v.dots,`Step ${i+1} of 4`);assert.equal(v.current,i);
      assert.equal(v.img,`onboarding_step_${i+1}.png`);assert.equal(v.loaded,true,`step ${i+1}: hero picture loads at 768×576`);assert.equal(v.alt,'');
      assert.equal(v.hero,'rgb(234, 241, 216)',`${mode}: the hero panel keeps the light hero fill`);
      assert.equal(v.skip,i<3,'Skip on steps 1–3 only');assert.equal(v.back,i>0,'Back from step 2');
      assert.equal(v.next,i===3?'Get started':'Next');if(i>0)assert.equal(v.equal,true,'Back and Next are equal halves');
      assert.equal(v.overflow,false,`${mode} ${width} step ${i+1}: no sideways overflow`);
      await shot(`f06-onboarding-${i+1}-${mode}-${width}`);
      if(i<3)await click('#onboarding .onb-next');
    }
    // Back returns one step; Get started opens Dues.
    await click('#onboarding .onb-back');assert.equal((await loaded()).title,titles[2]);
    await click('#onboarding .onb-next');await click('#onboarding .onb-next');
    await waitFor(`!(${open})`);
    assert.equal(await evaluate("document.querySelector('#phone .page-title')?.textContent"),'Dues','Get started opens Dues');
    await noOverflow(`onboarding ${mode} ${width}`);
  }
  // Skip from step 2 also opens Dues.
  await click('[data-mode=light]');await dims(390);
  await page('onboarding');await waitFor(open);await click('#onboarding .onb-next');await loaded();await click('#onboarding .onb-skip');
  await waitFor(`!(${open})`);
  assert.deepEqual(await evaluate("[document.querySelector('#phone .page-title')?.textContent,document.querySelector('#screen-selector').value]"),['Dues','dues'],'Skip opens Dues');
  // A #a/onboarding link opens it on load, on step 1.
  await send('Page.navigate',{url:'about:blank'});await delay(100);await send('Page.navigate',{url:url+'#a/onboarding'});
  await waitFor(`document.readyState==='complete'&&${open}`);
  assert.equal((await loaded()).title,titles[0]);
  await click('#onboarding .onb-skip');await waitFor(`!(${open})`);
  await dims(1280);await delay(60);
  console.log('PASS: F06 onboarding; four steps with their hero pictures, focus on each heading, "Step n of 4" dots, Skip on steps 1–3, equal Back/Next, Back, Get started and Skip opening Dues, and a #a/onboarding link; light and dark at 390 and 320 px without overflow.');
};
