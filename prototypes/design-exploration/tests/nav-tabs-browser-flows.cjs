// Browser checks for the selected-tab and icon proposal (specs/nav-selected-state, NS01–NS08).
const assert=require('node:assert/strict');
module.exports=async({url,send,evaluate,waitFor,reloadAndWait,click,page,dims,shot,noOverflow,delay})=>{
  const center=()=>evaluate("document.querySelector('#phone').scrollIntoView({block:'center'})");
  const panelShot=async name=>{await evaluate("document.querySelector('#nav-tabs-panel').scrollIntoView({block:'start'})");await shot(name);};
  // Facts about the live bar: marker, labels, glyphs, the current icon's colour and tile, the glass pill.
  const bar=()=>evaluate(`(()=>{const p=document.querySelector('#phone'),n=p.querySelector('#app-nav'),cur=n.querySelector('[aria-current=page]'),svg=cur.querySelector('svg'),s=getComputedStyle(svg),pill=n.querySelector('.glass-pill'),v=k=>getComputedStyle(p).getPropertyValue(k).trim();
    const rgb=c=>{const e=document.createElement('i');e.style.color=c;document.body.append(e);const r=getComputedStyle(e).color;e.remove();return r;};
    return {tab:p.dataset.navTab,style:p.dataset.navStyle,labels:[...n.querySelectorAll('[data-page]:not(.floating-add)')].map(b=>b.querySelector('span').textContent),
      glyphs:[...n.querySelectorAll('[data-page]:not(.floating-add) svg')].map(g=>g.dataset.glyph||'today'),current:cur.dataset.page,
      iconIsPrimary:s.color===rgb(v('--c-primary')),tile:s.backgroundColor,shadow:s.boxShadow,weight:getComputedStyle(cur).fontWeight,
      pill:pill?getComputedStyle(pill).display:null,pillBg:pill?getComputedStyle(pill).backgroundColor:null,accent:rgb(v('--c-accent')),
      disc:getComputedStyle(n.querySelector('.fab-disc')).backgroundColor,dot:getComputedStyle(cur,'::after').content,
      panel:document.querySelector('#nav-tabs-panel').hidden};})()`);

  await dims(1440);
  await send('Page.navigate',{url:url+'#a/dashboard'});
  await waitFor("document.readyState==='complete'&&typeof NavTabs==='object'");
  await evaluate("localStorage.removeItem('duewise.nav-tabs.v1');localStorage.removeItem('duewise.glass-nav.v1')");
  await reloadAndWait("typeof NavTabs==='object'&&document.querySelector('#app-nav .glass-pill')");

  // NS01: the proposal opens on the recommended marker: filled Home icon in Primary, no lime pill; labels stay; lime only on Add.
  let b=await bar();
  assert.deepEqual([b.tab,b.style,b.labels,b.glyphs,b.iconIsPrimary,b.tile,b.shadow,b.pill,b.panel],
    ['filled','glass',['Home','Calendar','Dues','Settings'],['home-filled','calendar','receipt','gear'],true,'rgba(0, 0, 0, 0)','none','none',false]);
  assert.equal(b.disc,b.accent,'the Add disc keeps the lime');
  assert.ok(Number(b.weight)>=700,'current label is bold');
  // Filled glyph details are cut out in the colour behind the icon.
  assert.equal(await evaluate("(()=>{const n=document.querySelector('#app-nav [data-page=calendar]');n.click();return 1;})()"),1);
  await waitFor("document.querySelector('#app-nav [data-page=calendar][aria-current=page] svg[data-glyph=calendar-filled]')");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('#app-nav [aria-current=page] svg .cut')).stroke===getComputedStyle(document.querySelector('#phone')).getPropertyValue('--c-surface').trim().replace(/^#(..)(..)(..)$/,(m,r,g,bl)=>`rgb(${parseInt(r,16)}, ${parseInt(g,16)}, ${parseInt(bl,16)})`)"),true,'cut-outs use the surface colour');
  b=await bar();
  assert.deepEqual([b.current,b.glyphs],['calendar',['home','calendar-filled','receipt','gear']]);
  await page('dashboard');await waitFor("!document.querySelector('.glass-ghost')");
  await center();await shot('nav-tabs-filled-glass-light');

  // NS02: the same marker on today's bar style (no glass); the current icon has no tile.
  await click('[data-nav-style=bar]');
  b=await bar();
  assert.deepEqual([b.style,b.tab,b.tile,b.shadow,b.pill,b.iconIsPrimary],['bar','filled','rgba(0, 0, 0, 0)','none',null,true]);
  await center();await shot('nav-tabs-filled-bar-light');
  await click('.appearance-toggle [data-mode=dark]');
  b=await bar();assert.equal(b.iconIsPrimary,true,'dark current icon is Primary');
  await center();await shot('nav-tabs-filled-bar-dark');
  await click('.appearance-toggle [data-mode=light]');

  // NS03: Soft pill: a Primary-tint pill (not lime) behind a filled icon; on glass the sliding pill takes the tint.
  await click('[data-nav-tab-choice=soft]');
  b=await bar();
  assert.equal(b.tab,'soft');
  assert.notEqual(b.tile,'rgba(0, 0, 0, 0)');assert.notEqual(b.tile,b.accent,'soft tint is not lime');
  assert.equal(b.glyphs[0],'home-filled');
  assert.deepEqual(await evaluate("(()=>{const s=getComputedStyle(document.querySelector('#app-nav [aria-current=page] svg'));return [s.paddingLeft,s.paddingTop,s.marginLeft];})()"),['16px','4px','-16px']);
  await center();await shot('nav-tabs-soft-bar-light');
  await click('[data-nav-style=glass]');
  b=await bar();
  assert.deepEqual([b.style,b.pill,b.pillBg!==b.accent,b.tile],['glass','block',true,'rgba(0, 0, 0, 0)']);
  await center();await shot('nav-tabs-soft-glass-light');

  // NS04: Dot: outline icons, a Primary dot under the current label, no pill.
  await click('[data-nav-tab-choice=dot]');
  b=await bar();
  assert.deepEqual([b.tab,b.glyphs[0],b.pill,b.dot,b.iconIsPrimary],['dot','home','none','""',true]);
  await click('[data-nav-style=bar]');
  await center();await shot('nav-tabs-dot-bar-light');

  // NS05: Lime with today's icons renders today's bar exactly (the baseline to compare against).
  await click('[data-nav-tab-choice=lime]');await click('[data-nav-icons-choice=today]');
  b=await bar();
  assert.deepEqual([b.tab,b.labels,b.glyphs,b.tile===b.accent],['lime',['Dashboard','Calendar','Dues','Settings'],['today','today','today','today'],true]);
  assert.equal(await evaluate("(()=>{const t=document.createElement('nav');t.innerHTML=nav(state.page,null);return t.innerHTML===document.querySelector('#app-nav').innerHTML;})()"),true,'identical to today\'s markup');
  // The proposal icons can be reviewed with any marker, including the lime tile.
  await click('[data-nav-icons-choice=proposal]');
  b=await bar();assert.deepEqual([b.labels[0],b.glyphs],['Home',['home','calendar','receipt','gear']]);

  // NS06: the panel compares every marker in light and dark; a row name applies it; the choice persists.
  assert.deepEqual(await evaluate("(()=>{const s=[...document.querySelectorAll('#nav-tabs-samples .nav-sample')];return [s.length,s.map(x=>x.dataset.navTab+':'+x.dataset.mode).join(),s.every(x=>x.querySelectorAll('[aria-current=page]').length===1),s.every(x=>x.inert&&x.getAttribute('aria-hidden')==='true'),s.every(x=>!x.querySelector('[data-page]'))];})()"),
    [8,'lime:light,lime:dark,filled:light,filled:dark,soft:light,soft:dark,dot:light,dot:dark',true,true,true]);
  await click('.nav-tabs-row-label[data-nav-tab-choice=filled]');
  assert.deepEqual(await evaluate("[document.querySelector('#phone').dataset.navTab,JSON.parse(localStorage.getItem('duewise.nav-tabs.v1')).tab,document.querySelector('.nav-tabs-controls [data-nav-tab-choice=filled]').getAttribute('aria-pressed'),document.querySelector('.nav-tabs-row.chosen [data-nav-tab-choice]').dataset.navTabChoice]"),['filled','filled','true','filled']);
  await reloadAndWait("typeof NavTabs==='object'&&document.querySelector('#phone').dataset.navTab==='filled'");
  assert.match(await evaluate("document.querySelector('#nav-tabs-note').textContent"),/Filled icon · Recommended/);
  await panelShot('nav-tabs-panel');

  // NS07: scope: the interaction lab and the compare cards keep today's bar and hide the panel.
  await send('Page.navigate',{url:url+'#interaction-lab/dashboard'});
  await waitFor("document.readyState==='complete'&&document.body.dataset.interactionLab==='true'");
  b=await bar();
  assert.deepEqual([b.tab,b.labels[0],b.glyphs[0],b.panel],['lime','Dashboard','today',true]);
  await click('[data-lab=exit]');await waitFor("location.hash==='#a/dashboard'&&document.querySelector('#phone').dataset.navTab==='filled'");
  await click('.view-toggle [data-view=compare]');
  assert.equal(await evaluate("[...document.querySelectorAll('.mock-frame .app-nav span')].some(s=>s.textContent==='Home')"),false,'compare cards unchanged');

  // NS08: every marker fits phone widths in both themes without overflow; labels never wrap.
  await send('Page.navigate',{url:url+'#a/dashboard'});await waitFor("document.querySelector('#phone').dataset.navTab==='filled'");
  for(const width of [320,390])for(const mode of ['light','dark'])for(const tab of ['filled','soft','dot']){
    await dims(width);await click(`.appearance-toggle [data-mode=${mode}]`);await click(`.nav-tabs-controls [data-nav-tab-choice=${tab}]`);
    for(const p of ['dashboard','settings']){await page(p);await waitFor("!document.querySelector('.glass-ghost')");await noOverflow(`nav-tabs ${width} ${mode} ${tab} ${p}`);}
    assert.equal(await evaluate("[...document.querySelectorAll('#app-nav [data-page] span')].every(s=>s.getClientRects().length===1&&s.scrollWidth<=s.clientWidth+1)"),true,`labels fit ${width} ${mode} ${tab}`);
  }
  await click('.appearance-toggle [data-mode=light]');await dims(1440);

  // Leave stored choices as the other flows expect them.
  await evaluate("localStorage.setItem('duewise.nav-tabs.v1',JSON.stringify({tab:'lime',icons:'today'}));localStorage.setItem('duewise.glass-nav.v1',JSON.stringify({style:'bar'}))");
  console.log('PASS: selected-tab proposal; filled Home icon in Primary with no pill by default (glass and bar), labels kept and lime only on Add; cut-outs match the surface; soft tint pill (bar and sliding glass pill); dot marker; lime + today\'s icons equals today\'s markup; light/dark comparison panel applies and persists the choice; lab and compare unchanged; 320/390 light/dark fit.');
};
