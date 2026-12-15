// Data checks for the UX decision lab: round 1 (specs/ux-improvements, DL01–DL03), round 2
// (specs/ux-improvements-2, DL09, DL10 and the export part of DL12) and round 4
// (specs/ux-improvements-4, DL14–DL16), round 5 (specs/ux-improvements-5, DL19–DL22) and round 6
// (specs/distinctive-design, DG01 and DG05).
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');

function loadLab(extra={}){
  const store=new Map();
  const sandbox={...extra,
    window:{},
    document:{addEventListener(){},querySelector(){return null;},getElementById(){return null;}},
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))},
    history:{replaceState(){}},
    Intl,Blob:class{},URL,setTimeout,navigator:{}
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','decision-lab.js'),'utf8'),sandbox);
  return sandbox.window.DecisionLab;
}
const round=(lab,id)=>lab.rounds.find(r=>r.id===id);

// The ranking tables in specs/ux-improvements/plan.md and specs/ux-improvements-2/plan.md
// (rank, id, reach, frequency, severity).
const PLAN1=[[1,'UX01',3,3,2],[2,'UX02',3,3,2],[3,'UX03',2,3,3],[4,'UX04',2,3,2],[5,'UX05',3,1,3],[6,'UX06',3,3,1],[7,'UX07',3,2,1],[8,'UX08',3,2,1],
  [9,'UX09',3,2,1],[10,'UX10',1,3,2],[11,'UX11',2,2,1],[12,'UX12',3,1,1],[13,'UX13',1,3,1],[14,'UX14',2,1,1],[15,'UX15',1,2,1],[16,'UX16',1,1,1]];
const PLAN2=[[1,'UX17',2,2,3],[2,'UX18',2,3,2],[3,'UX19',3,1,3],[4,'UX20',3,3,1],[5,'UX21',3,1,3],[6,'UX22',3,1,2],[7,'UX23',2,2,1],[8,'UX24',2,2,1],
  [9,'UX25',2,1,2],[10,'UX26',3,1,1],[11,'UX27',2,1,1]];
// specs/ux-improvements-4/plan.md (docs/delivery/UX-REVIEW-2026-12-14.md findings table).
const PLAN4=[[1,'UX36',3,3,2],[2,'UX37',3,3,2],[3,'UX38',2,3,2],[4,'UX39',3,3,1],[5,'UX40',1,3,3],[6,'UX41',3,3,1],[7,'UX42',3,3,1],[8,'UX43',3,3,1],
  [9,'UX44',3,3,1],[10,'UX45',2,2,2],[11,'UX46',3,1,2],[12,'UX47',3,2,1],[13,'UX48',3,2,1],[14,'UX49',3,2,1],[15,'UX50',2,3,1],[16,'UX51',3,1,2],
  [17,'UX52',3,2,1],[18,'UX53',3,2,1],[19,'UX54',1,2,1]];
// The round 1 decision log in specs/ux-improvements/spec.md.
const DECIDED1={UX01:'A',UX02:'A',UX03:'A',UX04:'A',UX05:'A',UX06:'B',UX07:'A',UX08:'A',UX09:'A',UX10:'A',UX11:'A',UX12:'A',UX13:'A',UX14:'A',UX15:'B',UX16:'A'};

// specs/ux-improvements-5/plan.md: the audit's top five, ordered by the lab's impact.
const PLAN5=[[1,'UX36',3,3,2],[2,'UX37',3,3,2],[3,'UX38',2,3,2],[4,'UX56',3,3,1],[5,'UX57',2,2,2]];

// specs/distinctive-design/plan.md scores, ordered by the lab's impact (DG5 is prototype hygiene, not a decision).
const PLAN6=[[1,'DG1',3,3,2],[2,'DG3',3,3,1],[3,'DG4',3,1,2],[4,'DG2',1,2,2]];

for(const [id,plan] of [['r1',PLAN1],['r2',PLAN2],['r4',PLAN4],['r5',PLAN5],['r6',PLAN6]]){
  test(`${id}: decisions match the plan ranking and are ordered by impact`,()=>{
    const lab=loadLab(),decisions=round(lab,id).decisions;
    assert.equal(decisions.length,plan.length);
    decisions.forEach((d,i)=>{
      const [rank,ux,r,f,s]=plan[i];
      assert.equal(d.rank,rank,ux);assert.equal(d.id,ux);assert.deepEqual([...d.score],[r,f,s],ux);
      if(i>0)assert.ok(lab.impact(decisions[i-1])>=lab.impact(d),`${ux} must not outrank the previous item`);
    });
  });

  test(`${id}: every decision has a today drawing and exactly one recommended option with unique keys`,()=>{
    const lab=loadLab();
    for(const d of round(lab,id).decisions){
      assert.equal(d.options.filter(o=>o.rec).length,1,d.id);
      const keys=d.options.map(o=>o.key);assert.equal(new Set(keys).size,keys.length,d.id);
      for(const drawing of [d.today,...d.options]){
        const html=drawing.draw();
        assert.match(html,/class="m-phone/,d.id);
        assert.match(html,/aria-hidden="true"/,`${d.id} drawings are decorative`);
        assert.ok(drawing.what&&drawing.what.length>10,`${d.id} has a text description`);
      }
    }
  });
}

test('round 6 opens by default, IDs are unique across rounds apart from shared copies, and each round has its own storage key',()=>{
  const lab=loadLab();
  assert.equal(lab.round,'r6');
  assert.deepEqual([...lab.rounds.map(r=>r.id)],['r6','r5','r4','r2','r1']);
  assert.deepEqual([...lab.decisions.map(d=>d.id)],PLAN6.map(p=>p[1]));
  assert.equal(new Set(lab.rounds.map(r=>r.key)).size,5);
  const ids=lab.rounds.flatMap(r=>r.decisions.filter(d=>!d.shared).map(d=>d.id));assert.equal(new Set(ids).size,ids.length);
  // Round 5's copies of UX36–UX38 point at round 4, which owns them, and keep its options.
  const r4=round(lab,'r4'),shared=round(lab,'r5').decisions.filter(d=>d.shared);
  assert.equal(shared.map(d=>`${d.id}:${d.shared}`).join(),'UX36:r4,UX37:r4,UX38:r4');
  for(const d of shared)assert.equal(d.options.map(o=>o.key).join(),r4.decisions.find(x=>x.id===d.id).options.map(o=>o.key).join(),d.id);
  assert.equal(round(lab,'r1').key,'duewise.ux-decisions.v1','round 1 keeps the key the user already chose under');
  assert.notEqual(round(lab,'r2').key,round(lab,'r1').key);
});

test('round 1 marks exactly the options recorded in the decision log',()=>{
  const lab=loadLab(),r1=round(lab,'r1');
  assert.deepEqual({...r1.decided},DECIDED1);
  for(const d of r1.decisions)assert.ok(d.options.some(o=>o.key===DECIDED1[d.id]),`${d.id} decided option exists`);
  assert.equal(round(lab,'r2').decided,undefined,'round 2 is not decided yet');
  assert.equal(round(lab,'r4').decided,undefined,'round 4 is not decided yet');
});

test('exported markdown lists every decision of the chosen round and marks unchosen ones',()=>{
  const lab=loadLab();
  const one=lab.markdown('r1'),two=lab.markdown('r2');
  for(const d of round(lab,'r1').decisions)assert.match(one,new RegExp(`\\| ${d.rank} \\| ${d.id} \\| `),d.id);
  assert.equal((one.match(/Not chosen/g)||[]).length,16);
  assert.match(one,/UX-REVIEW-2026-11-06/);
  for(const d of round(lab,'r2').decisions)assert.match(two,new RegExp(`\\| ${d.rank} \\| ${d.id} \\| `),d.id);
  assert.equal((two.match(/Not chosen/g)||[]).length,11);
  assert.doesNotMatch(two,/\| UX0\d \|/,'round 2 export holds only UX17–UX27');
  assert.match(two,/UX-REVIEW-2026-11-07/);
  const four=lab.markdown('r4');
  for(const d of round(lab,'r4').decisions)assert.match(four,new RegExp(`\\| ${d.rank} \\| ${d.id} \\| `),d.id);
  assert.equal((four.match(/Not chosen/g)||[]).length,19);
  assert.doesNotMatch(four,/\| UX(0\d|1\d|2\d|3[0-5]) \|/,'round 4 export holds only UX36–UX54');
  assert.match(four,/UX-REVIEW-2026-12-14/);
  const five=lab.markdown('r5');
  for(const [rank,id] of PLAN5)assert.match(five,new RegExp(`\\| ${rank} \\| ${id} \\| `),id);
  assert.equal((five.match(/Not chosen/g)||[]).length,5);
  assert.match(five,/UX-AUDIT-LAWS-2026-12-14/);assert.match(five,/shared with round 4/);
  const six=lab.markdown('r6');
  for(const [rank,id] of PLAN6)assert.match(six,new RegExp(`\\| ${rank} \\| ${id} \\| `),id);
  assert.equal((six.match(/Not chosen/g)||[]).length,4);
  assert.match(six,/specs\/distinctive-design/);assert.doesNotMatch(six,/\| UX\d\d \|/,'round 6 export holds only DG1–DG4');
  for(const text of [one,two,four,five,six])assert.match(text,/preferences until confirmed/);
});

// DL16: the close-ups show the measured difference, not a restyled copy of today.
test('round 4 close-ups draw the measured details each option changes',()=>{
  const lab=loadLab(),d=id=>round(lab,'r4').decisions.find(x=>x.id===id),opt=(id,k)=>d(id).options.find(o=>o.key===k).draw();
  // UX39: today proportional digits, A tabular everywhere, B tabular rows with a proportional hero.
  assert.match(d('UX39').today.draw(),/n-col n-pnum/);assert.doesNotMatch(d('UX39').today.draw(),/n-tnum/);
  assert.doesNotMatch(opt('UX39','A'),/n-pnum/);assert.match(opt('UX39','B'),/n-col n-tnum[\s\S]*n-hero n-pnum/);
  // UX42: today's line scales (1.8 units at every size); A keeps 2 dp (2 × 24 / size units).
  const widths=html=>[...html.matchAll(/width="(\d+)" height="\d+" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="([\d.]+)"/g)].map(m=>+m[1]*+m[2]/24);
  assert.ok(widths(d('UX42').today.draw()).some(w=>Math.abs(w-1.05)<0.01),'14 dp icon draws a 1.05 dp line today');
  for(const w of widths(opt('UX42','A')))assert.ok(Math.abs(w-2)<0.01,`A draws 2 dp lines, got ${w}`);
  assert.match(d('UX42').today.draw(),/✓&nbsp; Save/);assert.doesNotMatch(opt('UX42','A'),/✓/);
  // UX40 and UX48: the focus ring and balanced headings are the only changes.
  assert.match(d('UX40').today.draw(),/n-focus-in/);assert.match(opt('UX40','A'),/n-focus-out/);
  assert.doesNotMatch(d('UX48').today.draw(),/n-balance/);assert.match(opt('UX48','A'),/n-balance/);
  // UX51: today's Delete text is the app's own wording; A tells the truth about Undo.
  assert.match(d('UX51').today.draw(),/You cannot undo this in the app/);assert.match(opt('UX51','A'),/You can undo right after/);
  // Every round 4 drawing is either a scaled phone or an actual-size close-up, and a drawn bar shows the Add caption as built.
  for(const x of round(lab,'r4').decisions)for(const dr of [x.today,...x.options]){
    const html=dr.draw();
    assert.ok(/class="m-phone m-crop/.test(html)||/class="m-phone /.test(html),x.id);
    if(html.includes('m-nav-add'))assert.match(html,/m-nav-add"><span class="m-disc">\+<\/span><small>Add/,`${x.id}: Add caption restored 2026-12-14`);
  }
});

// DL20–DL22: round 5 draws what each fix changes, and the amount demo follows the app's rule.
test('round 5 drawings show each fix and the amount rules match the app and the prototype normalizer',()=>{
  const lab=loadLab(),d=id=>round(lab,'r5').decisions.find(x=>x.id===id),opt=(id,k)=>d(id).options.find(o=>o.key===k).draw();
  // UX36 replays the jump today; UX37's fixed row responds to a press, today's does not.
  assert.match(d('UX36').today.draw(),/m-replay[\s\S]*m-loading/);
  assert.doesNotMatch(d('UX37').today.draw(),/n-live/);assert.match(opt('UX37','A'),/n-row n-live/);
  // UX56: 44 dp tap areas and a 4 dp arrow gap today; 48 dp and 8 dp proposed; B draws 32 dp chips in 48 dp areas.
  assert.match(d('UX56').today.draw(),/data-h="44"[\s\S]*gap:4px[\s\S]*width:44px;height:44px/);assert.doesNotMatch(d('UX56').today.draw(),/data-h="48"/);
  assert.match(opt('UX56','A'),/data-h="48"[\s\S]*min-height:48px[\s\S]*gap:8px[\s\S]*width:48px;height:48px/);
  assert.match(opt('UX56','B'),/data-h="48" style="height:48px"><span class="n-chip on" style="min-height:32px/);
  // UX57: today refuses the paste; A shows the plain number; B offers the cleaned value.
  assert.match(d('UX57').today.draw(),/n-field n-err">₱1,250.00/);assert.match(opt('UX57','A'),/n-field">1250.00/);assert.match(opt('UX57','B'),/Use 1250.00/);
  // Without the normalizer loaded, A falls back to today's rule rather than guessing.
  assert.match(lab.amountRules('₱1,250.00').A,/Refused/);
  const {normalizeAmount}=require('../essential-model.js'),withNormalizer=loadLab({DuewiseEssential:{normalizeAmount}});
  {
    const r=s=>{const x=withNormalizer.amountRules(s);return [x.now.startsWith('Saved')?x.now:'refused',x.A.replace(/^Field shows \S+\. /,'').startsWith('Saved')?x.A.replace(/^Field shows \S+\. /,''):'refused',/Use /.test(x.B)?'fix':x.B.startsWith('Saved')?'saved':'refused'];};
    assert.deepEqual(r('₱1,250.00'),['refused','Saved as ₱1,250.00','fix']);
    assert.deepEqual(r('1,250'),['refused','Saved as ₱1,250.00','fix']);
    assert.deepEqual(r('PHP 850'),['refused','Saved as ₱850.00','fix']);
    assert.deepEqual(r('₱ 12,000'),['refused','Saved as ₱12,000.00','fix']);
    assert.deepEqual(r('850.50'),['Saved as ₱850.50','Saved as ₱850.50','saved']);
    assert.deepEqual(r('1 250'),['refused','refused','refused'],'spaces inside a number are not guessed');
    assert.deepEqual(r('12.345'),['Saved as ₱12.35','Saved as ₱12.35','saved'],'rounded to centavos, half away from zero');
    assert.match(withNormalizer.amountRules('').now,/Type or paste/);
  }
});

// DG01 and DG05: round 6 draws today next to each option, in both themes, with the spec's copy and concepts.
test('round 6 drawings: titles, the coral signature and logo concepts at every size, light and dark',()=>{
  const lab=loadLab(),d=id=>round(lab,'r6').decisions.find(x=>x.id===id),opt=(id,k)=>d(id).options.find(o=>o.key===k).draw();
  // Decided 2026-12-15 (specs/distinctive-design decision log): the recommended options.
  assert.deepEqual({...round(lab,'r6').decided},{DG1:'A',DG3:'A',DG4:'A1',DG2:'A'});
  for(const x of round(lab,'r6').decisions)assert.ok(x.options.find(o=>o.key===round(lab,'r6').decided[x.id]).rec,`${x.id} decided option is the recommendation`);
  // Recommendations come first (spec: "The first option in each row is the recommendation").
  for(const x of round(lab,'r6').decisions)assert.ok(x.options[0].rec,`${x.id} recommends its first option`);
  // DG1: today's five taglines; A's plain nouns carry no full stop; no option keeps the two-fragment empty state.
  const now=d('DG1').today.draw();
  for(const t of ['A clear plan for today.','Your dues.','A date for everything.','Make it feel like you.','A gentle nudge.'])assert.ok(now.includes(t),t);
  const titles=html=>[...html.matchAll(/class="d6-title">([^<]*)</g)].map(m=>m[1]);
  assert.deepEqual([...new Set(titles(opt('DG1','A')))],['Today','Dues','Calendar','Settings','Reminders']);
  for(const k of ['A','B']){
    for(const t of titles(opt('DG1',k)))assert.doesNotMatch(t,/\.$/,`${k}: ${t}`);
    assert.doesNotMatch(opt('DG1',k),/breathing room|See what’s on it\./,k);
  }
  assert.match(opt('DG1','A'),/₱12,850.00 before payday/,'A subtitle states a live amount from the sample data');
  // DG1 and DG3 are drawn in light and dark; DG2's review page has no dark theme.
  for(const id of ['DG1','DG3','DG4'])for(const dr of [d(id).today,...d(id).options])assert.equal((dr.draw().match(/class="m-phone m-crop m-dark/g)||[]).length,1,id);
  // DG3: only A adds the coral dot and the centavo split, and it keeps the "1 due" count beside the dot.
  assert.doesNotMatch(d('DG3').today.draw(),/d6-dot|d6-cents/);
  assert.match(opt('DG3','A'),/14<i class="d6-dot"><\/i><\/b><small>1 due/);
  assert.match(opt('DG3','A'),/₱12,850<small class="d6-cents">.00<\/small>/);
  assert.doesNotMatch(opt('DG3','B'),/d6-dot/);assert.match(opt('DG3','B'),/Stand-in serif/);
  // DG4 (DG05): every concept at 16, 24, 32, 48 and 192 px, with a tile in light and the glyph alone in dark.
  for(const dr of [d('DG4').today,...d('DG4').options]){
    const html=dr.draw(),sizes=[...html.matchAll(/class="d6-mark" width="(\d+)"/g)].map(m=>+m[1]);
    assert.deepEqual(sizes,[16,24,32,48,192,16,24,32,48,192]);
    assert.equal((html.match(/<rect width="456" height="456" rx="96"/g)||[]).length,5,'tiles only in the light strip');
    assert.ok(!/fill="#(E85D5D|253C20)"(?! stroke="none")/.test(html),'filled shapes are not stroked by the global svg rule');
  }
  assert.deepEqual([...d('DG4').options.map(o=>o.key)],['A1','A2','A3','B']);
  assert.match(d('DG4').options.find(o=>o.key==='A3').cons.join(),/letters/,'concept 3 names its DESIGN §2 conflict');
  // DG2: A drops the tropes the spec lists; today and B keep them.
  assert.doesNotMatch(opt('DG2','A'),/d6-eyebrow|<em>|d6-giant|Revolut/);
  assert.match(d('DG2').today.draw(),/Revolut × Wise/);assert.match(opt('DG2','B'),/d6-eyebrow/);
});
