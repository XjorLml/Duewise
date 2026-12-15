/* DG5 (specs/distinctive-design, scenario DG06): the prototype shows the app's brand mark and drawn status marks.
   Called from browser-check.cjs; `--brand` runs only this flow. */
const assert=require('node:assert/strict');
module.exports=async({evaluate,waitFor,click,page,dims,shot,noOverflow,delay})=>{
  await waitFor("document.querySelector('#app-nav')!==null");
  // Studio header: the drawn mark, no typed check.
  assert.equal(await evaluate("!!document.querySelector('.studio-header .brand-symbol svg.brand-mark')&&!document.querySelector('.studio-header .brand-symbol').textContent.includes('\\u2713')"),true,'Studio header shows the brand mark');
  // The kind each status draws, read from the markup (Pages/Glyph.cs: check, alert, dot, ring).
  const kinds=`[...document.querySelectorAll('#phone .row-status')].map(s=>{const m=s.querySelector('svg.status-mark');const k=!m?'none':m.querySelector('.mark-fill')?'dot':m.querySelector('path[d^="M20 6"]')?'check':m.querySelector('path[d^="M12 5"]')?'alert':m.querySelector('circle')?'ring':'other';return [s.textContent.trim(),k];})`;
  const expected={Paid:'check',Overdue:'alert','Due today':'dot',Upcoming:'ring'};
  for(const width of [390,320]){
    await dims(width);await delay(80);
    for(const mode of ['light','dark']){
      await click(`[data-mode=${mode}]`);
      for(const name of ['dues','dashboard']){
        await page(name);await delay(80);
        const brand=await evaluate("(()=>{const m=document.querySelector('#phone .app-mark');const t=m?.querySelector('.mark-tile');return {svg:!!m?.querySelector('svg.brand-mark'),typed:m?.textContent.trim()||'',tile:t?getComputedStyle(t).display:'missing',w:Math.round(m?.getBoundingClientRect().width||0)};})()");
        assert.deepEqual(brand,{svg:true,typed:'',tile:mode==='dark'?'none':'inline',w:28},`${name} ${mode} ${width}: header mark ${JSON.stringify(brand)}`);
        const rows=await evaluate(kinds);
        assert.ok(rows.length>0,`${name} ${mode} ${width}: rows with a status`);
        for(const [status,kind] of rows)assert.equal(kind,expected[status],`${name} ${mode} ${width}: ${status} draws ${kind}`);
        if(name==='dues'){
          const chips=await evaluate("[...document.querySelectorAll('#phone .filter-wrap .chip')].map(c=>Math.round(c.offsetTop))");
          assert.equal(new Set(chips).size,1,`${mode} ${width}: status chips on one row ${chips}`);
        }
        await noOverflow(`brand ${name} ${mode} ${width}`);
        await shot(`dg5-${name}-${mode}-${width}`);
      }
    }
  }
  await click('[data-mode=light]');await dims(1280);await delay(80);
  // Chosen 2026-12-15: DG1 A plain titles with live facts, DG2 A a plain review page, DG3 A centavos and the due-date dot.
  const titles={};
  for(const name of ['dashboard','dues','calendar','settings','reminders']){await page(name);await delay(60);titles[name]=await evaluate("[document.querySelector('#phone .page-title')?.textContent,document.querySelector('#phone .day-caption')?.textContent]");}
  assert.deepEqual(Object.values(titles).map(t=>t[0]),['Today','Dues','Calendar','Settings','Reminders']);
  assert.match(titles.dashboard[1],/^Wed 04 Nov · ₱[\d,]+\.\d\d upcoming$/);assert.match(titles.dues[1],/^\d+ unpaid( · \d+ overdue)?$/);
  assert.match(titles.calendar[1],/^November 2026 · \d+ unpaid$/);assert.deepEqual(titles.settings[1],'Saved on this device');assert.match(titles.reminders[1],/^(On|Off)$/);
  await page('calendar');
  const days=await evaluate("[...document.querySelectorAll('#phone .day')].map(d=>[d.querySelector('.date-count').textContent!=='',!!d.querySelector('.due-dot')&&getComputedStyle(d.querySelector('.due-dot')).display!=='none'])");
  assert.ok(days.some(d=>d[0]),'some days have dues');for(const [has,dot] of days)assert.equal(dot,has,'a dot exactly where a day has dues');
  await page('dues');
  const cents=await evaluate("(()=>{const a=document.querySelector('#phone .row-amount:not(.absent)'),c=a.querySelector('.cents');return [c.textContent,Math.round(parseFloat(getComputedStyle(c).fontSize)/parseFloat(getComputedStyle(a).fontSize)*100),getComputedStyle(a).fontVariantNumeric];})()");
  assert.deepEqual(cents,['.00',62,'tabular-nums']);
  const page2=await evaluate("({h1:document.querySelector('.introduction h1').textContent,tropes:document.querySelectorAll('.introduction .eyebrow,.selection-panel .eyebrow,.section-heading .eyebrow,.lab-heading .eyebrow,.large-letter,.reference,.introduction h1 span').length,panel:document.querySelector('.selection-panel h2').textContent})");
  assert.deepEqual(page2,{h1:'Duewise — design review',tropes:0,panel:'Notes'});
  await evaluate('scrollTo(0,0)');await shot('dg2-review-page-1280');
  await page('dashboard');
  console.log('PASS: DG1 A titles and live facts on five pages, DG2 A plain review page, DG3 A coral dot exactly on days with dues and 62% tabular centavos.');
  console.log('PASS: DG5 prototype hygiene; the brand mark in the studio and phone headers (tile hidden in dark), drawn check/alert/dot/ring status marks matching each status, Dues status chips on one row; Dues and Dashboard at 390 and 320 px, light and dark, without overflow.');
};
