// Browser checks for the glass tab bar and iOS-style transitions (specs/glass-nav-transitions, GN01–GN10).
const assert=require('node:assert/strict');
module.exports=async({url,send,evaluate,waitFor,reloadAndWait,click,page,dims,shot,noOverflow,delay})=>{
  const ghosts=()=>evaluate("document.querySelectorAll('.glass-ghost').length");
  const settled=()=>waitFor("!document.querySelector('.glass-ghost')&&!document.querySelector('.glass-dim')&&!document.querySelector('#phone').classList.contains('glass-pushing')&&document.querySelector('#app-body').getAnimations().length===0");
  // The highlight sits exactly behind the current tab once its slide ends.
  const pillOn=id=>waitFor(`(()=>{const p=document.querySelector('#app-nav .glass-pill'),b=document.querySelector('#app-nav [data-page=${id}]');if(!p||!b||p.getAnimations().length)return false;const r=p.getBoundingClientRect(),c=b.getBoundingClientRect();return Math.abs(r.left-c.left)<1.5&&Math.abs(r.width-c.width)<1.5&&b.getAttribute('aria-current')==='page';})()`);
  const center=()=>evaluate("document.querySelector('#phone').scrollIntoView({block:'center'})");
  // Freeze every running animation at `ms` for a screenshot of the motion, then let it finish.
  const freezeShot=async(name,ms)=>{await evaluate(`document.getAnimations().forEach(a=>{a.pause();a.currentTime=${ms};})`);await center();await shot(name);await evaluate("document.getAnimations().forEach(a=>a.play())");};

  await dims(1440);
  await send('Page.navigate',{url:url+'#a/dashboard'});
  await waitFor("document.readyState==='complete'&&typeof GlassNav==='object'");
  await evaluate("localStorage.removeItem('duewise.glass-nav.v1')");
  await reloadAndWait("typeof GlassNav==='object'&&document.querySelector('#app-nav .glass-pill')");

  // GN01: the Focus bar keeps its tabs and centred Add, now frosted glass floating over the page.
  assert.deepEqual(await evaluate("(()=>{const n=document.querySelector('#app-nav'),s=getComputedStyle(n);return [document.querySelector('#phone').dataset.navStyle,n.hidden,s.position,/blur\\(22px\\)/.test(s.backdropFilter||s.webkitBackdropFilter),!!n.querySelector('.floating-add'),n.querySelectorAll('[data-page]').length,document.querySelector('[data-nav-style=glass]').getAttribute('aria-pressed'),document.querySelector('#nav-style-toggle').hidden,document.querySelector('.glass-pill').getAttribute('aria-hidden')];})()"),['glass',false,'absolute',true,true,5,'true',false,'true']);
  await pillOn('dashboard');
  await center();await shot('glass-nav-dashboard');

  // GN02: switching tabs slides the highlight and cross-slides the pages; the old page is an inert, id-free snapshot.
  await click('#app-nav [data-page=calendar]');
  assert.deepEqual(await evaluate("(()=>{const g=document.querySelector('.glass-ghost');return [!!g&&g.classList.contains('tab'),g?.getAttribute('aria-hidden'),g?.inert,g?.querySelectorAll('[id]').length,document.querySelector('#app-nav .glass-pill').getAnimations().length>0,location.hash];})()"),[true,'true',true,0,true,'#a/calendar']);
  await freezeShot('glass-nav-tab-midway',160);
  await settled();await pillOn('calendar');
  assert.equal(await evaluate("getComputedStyle(document.querySelector('#app-body')).opacity"),'1');

  // GN03: opening a due pushes Details over the page (the bar leaves with the old page); Back pops it away.
  await page('dashboard');await settled();
  await click('#app-body .due-row');
  assert.deepEqual(await evaluate("(()=>{const g=document.querySelector('.glass-ghost');return [location.hash,g?.classList.contains('push'),!!g?.querySelector('.app-nav'),document.querySelector('#phone').classList.contains('glass-pushing'),!!g?.querySelector('.glass-dim')];})()"),['#a/details',true,true,true,true]);
  await freezeShot('glass-nav-push-midway',200);
  await settled();
  assert.equal(await evaluate("document.querySelector('#app-nav').hidden"),true,'pushed pages hide the bar');
  await click('#app-header [data-action=back]');
  assert.deepEqual(await evaluate("[location.hash,document.querySelector('.glass-ghost')?.classList.contains('pop'),!!document.querySelector('#phone > .glass-dim')]"),['#a/dashboard',true,true]);
  await freezeShot('glass-nav-pop-midway',200);
  await settled();await pillOn('dashboard');

  // GN04: the centred Add pushes the editor; Cancel pops back to the same tab.
  await click('#app-nav [data-page=dues]');await settled();
  await click('#app-nav .floating-add');
  assert.equal(await evaluate("document.querySelector('.glass-ghost')?.classList.contains('push')"),true);
  await settled();
  await click('#app-actions [data-action=back]');await waitFor("location.hash==='#a/dues'");
  await settled();await pillOn('dues');

  // GN05: rapid taps leave one transition at a time and end on the last tab.
  await evaluate("document.querySelector('#app-nav [data-page=settings]').click();document.querySelector('#app-nav [data-page=calendar]').click();");
  assert.ok(await ghosts()<=1,'at most one snapshot');
  await settled();await pillOn('calendar');
  assert.equal(await evaluate("location.hash"),'#a/calendar');

  // GN06: in-page updates (choosing a day, a filter) re-render without page motion or a highlight slide.
  await click('#app-body .day[data-date="2026-11-05"]');
  assert.deepEqual(await evaluate("[document.querySelectorAll('.glass-ghost').length,document.querySelector('#app-nav .glass-pill').getAnimations().length]"),[0,0]);
  await page('dues');await settled();
  await click('#app-body [data-filter=Overdue]');
  assert.deepEqual(await evaluate("[document.querySelectorAll('.glass-ghost').length,document.querySelector('#app-nav .glass-pill').getAnimations().length]"),[0,0]);
  await click('#app-body [data-filter=All]');

  // GN07: content scrolls under the glass but the last row clears it; Settings' Save sits above the bar.
  assert.equal(await evaluate("(()=>{const b=document.querySelector('#app-body');b.scrollTop=b.scrollHeight;const rows=b.querySelectorAll('.due-row'),last=rows[rows.length-1].getBoundingClientRect(),nav=document.querySelector('#app-nav').getBoundingClientRect();return last.bottom<=nav.top;})()"),true,'last row clears the bar');
  await page('settings');await settled();
  assert.equal(await evaluate("document.querySelector('#app-actions').getBoundingClientRect().bottom<=document.querySelector('#app-nav').getBoundingClientRect().top"),true,'Save above the bar');

  // The switch's pill sits exactly behind its chosen segment once its slide ends.
  const segOn=(group,button)=>waitFor(`(()=>{const g=document.querySelector(${JSON.stringify('#app-body '+group)}),p=g?.querySelector('.glass-seg-pill'),b=g?.querySelector(${JSON.stringify(button)});if(!p||!b||p.getAnimations().length)return false;const r=p.getBoundingClientRect(),c=b.getBoundingClientRect();return Math.abs(r.left-c.left)<1.5&&Math.abs(r.width-c.width)<1.5&&Math.abs(r.top-c.top)<1.5&&b.getAttribute('aria-pressed')==='true'&&getComputedStyle(b).backgroundColor==='rgba(0, 0, 0, 0)';})()`);
  const segAnimating=group=>evaluate(`document.querySelector(${JSON.stringify('#app-body '+group+' .glass-seg-pill')}).getAnimations().length>0`);

  // GN11: Calendar Month/Week slides one frosted pill between the segments, with no page transition.
  await click('#app-nav [data-page=calendar]');await settled();
  const view="[aria-label='Calendar view']";
  assert.deepEqual(await evaluate(`(()=>{const g=document.querySelector("#app-body ${view}");return [g.classList.contains('glass-segments'),g.querySelectorAll('.glass-seg-pill').length,g.querySelector('.glass-seg-pill').getAttribute('aria-hidden')];})()`),[true,1,'true']);
  await segOn(view,'[data-calendar-view=month]');
  await click('#app-body [data-calendar-view=week]');
  assert.deepEqual(await evaluate("[document.querySelectorAll('.glass-ghost').length,document.querySelector('#app-nav .glass-pill').getAnimations().length]"),[0,0],'no page motion');
  assert.equal(await segAnimating(view),true,'the pill slides to Week');
  await freezeShot('glass-seg-calendar-midway',180);
  await segOn(view,'[data-calendar-view=week]');
  await click('#app-body [data-calendar-view=month]');await segOn(view,'[data-calendar-view=month]');

  // GN12: in Settings each switch slides on its own; the untouched switch stays still.
  await click('#app-nav [data-page=settings]');await settled();
  const week="[aria-label='week']",look="[aria-label='appearance']";
  const original=await evaluate(`document.querySelector("#app-body ${week} [aria-pressed=true]").dataset.value`),other=original==='monday'?'sunday':'monday';
  await segOn(week,`[data-value=${original}]`);await segOn(look,'[aria-pressed=true]');
  await click(`#app-body ${week} [data-value=${other}]`);
  assert.deepEqual([await segAnimating(week),await segAnimating(look)],[true,false],'only Week start slides');
  await delay(200);assert.equal(await segAnimating(week),true,'the slide is not cut short');
  await freezeShot('glass-seg-settings-midway',180);
  await segOn(week,`[data-value=${other}]`);
  await click(`#app-body ${week} [data-value=${original}]`);await segOn(week,`[data-value=${original}]`);

  // GN08: Today's bar restores the original bar with no motion, and persists across reload.
  await click('[data-nav-style=bar]');
  assert.deepEqual(await evaluate("[document.querySelector('#phone').dataset.navStyle,getComputedStyle(document.querySelector('#app-nav')).position!=='absolute',document.querySelector('.glass-pill')]"),['bar',true,null]);
  await click('#app-nav [data-page=calendar]');
  assert.equal(await ghosts(),0,'no motion on today\'s bar');
  // GN13 (part): today's bar keeps each switch's own fill, with no pill.
  assert.deepEqual(await evaluate("(()=>{const b=document.querySelector('#app-body [data-calendar-view][aria-pressed=true]');return [document.querySelectorAll('.glass-seg-pill').length,getComputedStyle(b).backgroundColor!=='rgba(0, 0, 0, 0)'];})()"),[0,true]);
  await reloadAndWait("typeof GlassNav==='object'&&document.querySelector('[data-nav-style=bar]').getAttribute('aria-pressed')==='true'");
  await click('[data-nav-style=glass]');await waitFor("document.querySelector('#app-nav .glass-pill')");

  // GN09: the interaction lab and compare cards keep today's bar; phone widths and both themes do not overflow.
  await send('Page.navigate',{url:url+'#interaction-lab/dashboard'});
  await waitFor("document.readyState==='complete'&&document.body.dataset.interactionLab==='true'");
  assert.deepEqual(await evaluate("[document.querySelector('#phone').dataset.navStyle,document.querySelector('#nav-style-toggle').hidden,document.querySelector('.glass-pill')]"),['bar',true,null]);
  await click('[data-lab=exit]');await waitFor("location.hash==='#a/dashboard'&&document.querySelector('#app-nav .glass-pill')");
  await click('.view-toggle [data-view=compare]');
  assert.equal(await evaluate("document.querySelectorAll('.mock-frame .glass-pill').length"),0,'compare cards unchanged');
  await send('Page.navigate',{url:url+'#a/dashboard'});await waitFor("document.querySelector('#app-nav .glass-pill')");
  for(const width of [320,390,430])for(const mode of ['light','dark']){
    await dims(width);await click(`.appearance-toggle [data-mode=${mode}]`);
    for(const p of ['dashboard','calendar','dues','settings']){
      await click(`#app-nav [data-page=${p}]`);await settled();await pillOn(p);
      await noOverflow(`glass ${width} ${mode} ${p}`);
      if(p==='calendar')await segOn(view,'[aria-pressed=true]');
      if(p==='settings'){await segOn(week,'[aria-pressed=true]');await segOn(look,'[aria-pressed=true]');}
    }
    if(width===390){await click('#app-nav [data-page=dues]');await settled();await center();await shot(`glass-nav-390-${mode}`);}
  }
  await click('.appearance-toggle [data-mode=light]');await dims(1440);

  // GN10: reduced motion switches pages and the highlight instantly.
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await click('#app-nav [data-page=dashboard]');
  assert.deepEqual(await evaluate("[document.querySelectorAll('.glass-ghost').length,document.querySelector('#app-nav .glass-pill').getAnimations().length,location.hash]"),[0,0,'#a/dashboard']);
  await click('#app-body .due-row');
  assert.equal(await ghosts(),0,'no push animation');
  await click('#app-header [data-action=back]');
  // GN13 (part): under reduced motion a switch's pill moves at once.
  await click('#app-nav [data-page=calendar]');
  await click('#app-body [data-calendar-view=week]');
  assert.equal(await segAnimating(view),false,'no pill slide');
  await segOn(view,'[data-calendar-view=week]');
  await click('#app-body [data-calendar-view=month]');
  await send('Emulation.setEmulatedMedia',{features:[]});

  // Leave the stored style as the other flows expect it.
  await evaluate("localStorage.setItem('duewise.glass-nav.v1',JSON.stringify({style:'bar'}))");
  console.log('PASS: glass bar and iOS-style motion; frosted floating Focus bar with the same tabs and centred Add; sliding highlight; tab cross-slide, push/pop with parallax and dim; Add/Cancel; rapid taps; no motion for in-page updates; content and Save clear the bar; sliding frosted pill on Calendar Month/Week and Settings switches (only the touched switch moves); today\'s bar comparison persists; lab and compare unchanged; 320/390/430 light/dark; reduced motion.');
};
