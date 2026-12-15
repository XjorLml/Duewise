/* UX decision lab: draws the native app as built ("Today") next to each proposed option so the user
   can choose visually. Round 4 (open) follows specs/ux-improvements-4/spec.md, round 2 (open)
   specs/ux-improvements-2/spec.md and round 1 (decided and shipped) specs/ux-improvements/spec.md. Drawings are illustrations of the Android app, not
   the HTML Focus prototype, and choices are preferences until confirmed. */
(function(){
'use strict';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---- Drawing helpers (decorative, aria-hidden; each option also has a text description) ---- */
const STATUS={overdue:['!','Overdue'],today:['●','Due today'],upcoming:['○','Upcoming'],paid:['✓','Paid']};
const badge=(s,label='')=>`<span class="m-badge m-${s}">${STATUS[s][0]} ${label||STATUS[s][1]}</span>`;
const row=(title,meta,amount,status,cls='',label='')=>`<div class="m-row ${cls}"><div class="m-row-main"><b>${esc(title)}</b><small>${esc(meta)}</small></div><div class="m-row-end"><span class="m-amt${amount==='No amount'?' m-absent':''}">${esc(amount)}</span>${badge(status,label)}</div></div>`;
const tap=n=>`<i class="m-tap">${n}</i>`;
const btn=(text,kind='primary',extra='')=>`<span class="m-btn m-${kind}">${text}${extra}</span>`;
const field=(label,value,{hint='',placeholder=false,focus=false,error=''}={})=>`<div class="m-field"><span class="m-label">${label}</span><span class="m-input${focus?' m-focus':''}${error?' m-error-box':''}${placeholder?' m-placeholder':''}">${value}</span>${[].concat(hint).filter(Boolean).map(h=>`<small>${h}</small>`).join('')}${error?`<small class="m-error">${error}</small>`:''}</div>`;
const heading=(h,caption)=>`<div class="m-heading"><b>${h}</b>${caption?`<small>${caption}</small>`:''}</div>`;
const brand=`<div class="m-brand"><span class="m-logo">✓</span>Duewise</div>`;
const NAV=[['dashboard','Dashboard','▦'],['calendar','Calendar','▤'],['add','Add',''],['dues','Dues','☰'],['settings','Settings','⚙']];
function nav(active,{labels=null,big=false,addLabel=true}={}){
  return `<div class="m-nav${big?' m-nav-big':''}">${NAV.map(([id,name,icon],i)=>{
    if(id==='add')return `<span class="m-nav-add"><span class="m-disc">+</span>${addLabel?'<small>Add</small>':''}</span>`;
    const label=labels?labels[i]:name;
    return `<span class="m-nav-item${id===active?' m-active':''}"><span class="m-nav-icon">${icon}</span>${label===null?'':`<small>${label}</small>`}</span>`;
  }).join('')}</div>`;
}
function phone(body,{active='dues',push=null,action='',footer='',overlay='',navOpts={},cls='',keyboard=''}={}){
  const top=push?`<div class="m-appbar"><span>←</span><b>${push}</b>${action?`<em class="m-appbar-action">${action}</em>`:''}</div>`:'';
  const bar=push?'':nav(active,navOpts);
  return `<div class="m-phone ${cls}" aria-hidden="true"><div class="m-status"></div>${top}<div class="m-body">${body}</div>${footer}${keyboard}${bar}${overlay}</div>`;
}
const sticky=(a,b)=>`<div class="m-footer">${btn(a,'secondary')}${btn(b,'primary')}</div>`;
const caption=t=>`<p class="m-caption">${t}</p>`;
const pair=(a,b,la,lb)=>`<div class="m-pair"><figure>${a}<figcaption>${la}</figcaption></figure><figure>${b}<figcaption>${lb}</figcaption></figure></div>`;

/* Sample dues used by every drawing (the emulator's seed plus a little history). */
const HISTORY=[['Tuition','15 Sep · Bill','₱8,500.00'],['Electricity','02 Oct · Bill','₱2,140.00'],['Water bill','03 Oct · Bill','₱790.00'],['Phone load','03 Oct · Bill','₱299.00'],['Rent','05 Oct · Bill','₱12,000.00'],['Internet','07 Oct · Bill','₱1,699.00'],['Spotify','12 Oct · Subscription','₱149.00'],['Phone load','03 Nov · Bill','₱299.00']];
const historyRows=n=>HISTORY.slice(0,n).map(([t,m,a])=>row(t,m,a,'paid')).join('');
const currentRows=row('Water bill','03 Nov · Bill','₱850.00','overdue')+row('Rent','05 Nov · Bill','₱12,000.00','overdue')+row('Renew passport','06 Nov · Task','No amount','today')+row('Internet','07 Nov · Bill','₱1,699.00','upcoming');
const duesHead=brand+heading('Your dues.','Date order · all active saved dues · amounts in PHP')+`<span class="m-chip">Reminders</span>`;
const detailsBody=(extra='',amount='₱1,699.00',st='upcoming')=>`<small class="m-eyebrow">Bill</small><b class="m-title">Internet</b><b class="m-hero">${amount}</b>${badge(st)}<div class="m-facts"><span><small>Due date</small>07 Nov 2026</span><span><small>Type</small>Bill</span><span class="m-notes"><small>Notes</small>No notes.</span></div>${extra}`;
const editorTop=(fields)=>`<p class="m-caption">Title, amount and date first. Everything else is optional.</p>${fields}`;
const keypad=(keys)=>`<div class="m-keypad">${keys.map(k=>`<span${k===''?' class="m-blank"':''}>${k}</span>`).join('')}</div>`;

/* ---- Round 1 decisions (ranked by impact; see specs/ux-improvements/plan.md). Drawings show the
   app before Waves 1–5 and are kept unchanged as the record the user chose from on 2026-11-06. ---- */
const D1=[
{id:'UX01',rank:1,wave:1,title:'Mark as paid',score:[3,3,2],effort:'S',
 finding:'Marking a due paid, the most frequent action, takes about five taps and a scroll: row → Details → Edit due → scroll → Payment switch → Save changes.',
 rule:'PRD F01 ("Details offers Edit and Back to dues"); DESIGN item detail',
 today:{what:'Details offers only Edit due and Back to list. Paid is a switch at the bottom of the editor and applies on Save.',
  draw:()=>pair(phone(detailsBody(`${btn('Edit due'+tap(2),'primary')}${btn('Back to list','secondary')}`),{push:'Due details'}),
   phone(editorTop(field('Notes (optional)','Add a reference or anything useful',{placeholder:true}))+`<div class="m-card"><span class="m-label">Payment status</span><span class="m-switch">${tap(4)}</span> Unpaid<small>Changes apply when you save.</small></div>`,{push:'Edit due',footer:sticky('Cancel','Save changes'+tap(5))}),'Details (tap 1 opened it)','Editor, after scrolling (3)')},
 options:[
 {key:'A',name:'Mark as paid on Details',rec:true,what:'A primary "Mark as paid" button on Details saves at once; "Edit due" becomes secondary. On a paid due it reads "Mark as unpaid".',
  pros:['Two taps from the list, one from a reminder','Hard to tap by accident; one clear primary action','Reuses the existing guarded save'],cons:['Still opens Details first'],
  draw:()=>pair(phone(detailsBody(`${btn('Mark as paid'+tap(2),'primary')}${btn('Edit due','secondary')}${btn('Back to list','quiet')}`),{push:'Due details'}),
   phone(detailsBody(`${btn('Mark as unpaid','secondary')}${btn('Edit due','secondary')}`,'₱1,699.00','paid'),{push:'Due details',overlay:'<span class="m-toast">Marked paid</span>'}),'Tap 2: Mark as paid','Result: badge shows Paid')},
 {key:'B',name:'Swipe a row',what:'Swiping a row in Dues reveals a green "Paid" action.',
  pros:['One gesture from the list'],cons:['Hidden: nothing shows the gesture','Needs a separate TalkBack action','Swipes are easy to trigger while scrolling'],
  draw:()=>phone(duesHead+row('Water bill','03 Nov · Bill','₱850.00','overdue')+`<div class="m-swipe">${row('Rent','05 Nov · Bill','₱12,000.00','overdue','m-shifted')}<span class="m-rail">✓ Paid</span></div>`+row('Internet','07 Nov · Bill','₱1,699.00','upcoming'))},
 {key:'C',name:'Checkbox on every row',what:'Each Dues row gets a round checkbox that marks it paid.',
  pros:['One tap from the list','Visible'],cons:['Easy to mark the wrong row by accident','Crowds rows that already hold amount and badge','No room left at 200% text'],
  draw:()=>phone(duesHead+['Water bill|03 Nov · Bill|₱850.00|overdue','Rent|05 Nov · Bill|₱12,000.00|overdue','Internet|07 Nov · Bill|₱1,699.00|upcoming'].map(s=>{const[t,m,a,st]=s.split('|');return `<div class="m-check-row"><span class="m-check"></span>${row(t,m,a,st)}</div>`;}).join(''))}
 ]},
{id:'UX02',rank:2,wave:1,title:'Dues shows what is next',score:[3,3,2],effort:'M',
 finding:'Dues, the start page, lists every active due in ascending date order including paid ones, so after a few months the first screen is paid history and what is next sinks below it.',
 rule:'PRD R03 presentation; DESIGN Dues list (as built)',
 today:{what:'After two months of use, the first screen shows only paid history.',draw:()=>phone(duesHead+historyRows(6)+caption('… 2 more paid, then Water bill, Rent, Renew passport, Internet'))},
 options:[
 {key:'A',name:'Collapse earlier paid dues',rec:true,what:'Paid dues dated before today fold into one row at the top. Tapping it expands them in place. Order stays by date; unpaid overdue dues always show.',
  pros:['What is next is on the first screen','Keeps the date order R03 promises','Smallest change; history is one tap away'],cons:['One extra row at the top'],
  draw:()=>phone(duesHead+`<div class="m-collapsed">Show 8 earlier paid dues <span>›</span></div>`+currentRows)},
 {key:'B',name:'Sections: Overdue, Upcoming, Paid',what:'The list is grouped under headings, with Paid collapsed at the bottom.',
  pros:['Very clear grouping','Paid history out of the way'],cons:['A new list structure to build and test','Date order is broken across sections'],
  draw:()=>phone(duesHead+`<div class="m-section">Overdue · 2</div>`+row('Water bill','03 Nov · Bill','₱850.00','overdue')+row('Rent','05 Nov · Bill','₱12,000.00','overdue')+`<div class="m-section">Today and upcoming · 2</div>`+row('Renew passport','06 Nov · Task','No amount','today')+row('Internet','07 Nov · Bill','₱1,699.00','upcoming')+`<div class="m-section">Paid · 8 <span>›</span></div>`)},
 {key:'C',name:'Open scrolled to today',what:'Nothing is hidden; the list opens already scrolled to the first due on or after today, with a "Today" marker.',
  pros:['No hidden items'],cons:['A jump that is easy to miss','Screen readers start mid-list','Overdue items end up above the fold'],
  draw:()=>phone(`<div class="m-scrolled">${row('Rent','05 Oct · Bill','₱12,000.00','paid')}${row('Internet','07 Oct · Bill','₱1,699.00','paid')}${row('Spotify','12 Oct · Subscription','₱149.00','paid')}${row('Phone load','03 Nov · Bill','₱299.00','paid')}${row('Water bill','03 Nov · Bill','₱850.00','overdue')}${row('Rent','05 Nov · Bill','₱12,000.00','overdue')}<div class="m-today-line">Today · 06 Nov</div>${row('Renew passport','06 Nov · Task','No amount','today')}${row('Internet','07 Nov · Bill','₱1,699.00','upcoming')}</div>`)}
 ]},
{id:'UX03',rank:3,wave:2,title:'Recurring dues',score:[2,3,3],effort:'L',
 finding:'There is no Repeat. Rent, utilities and subscriptions must be re-entered every month, and forgetting to re-enter one defeats the app\'s purpose.',
 rule:'PRD exclusions (recurrence deferred); roadmap F07 recurrence; SDD schema 5',
 today:{what:'The editor has no Repeat. After paying November\'s rent you add December\'s yourself.',draw:()=>phone(editorTop(field('What is due?','Rent')+field('Amount (PHP)','12000','',{hint:'Required for Bill.'})+field('Due date','2026-11-05')+field('Type','Bill')),{push:'Add due',footer:sticky('Cancel','Save due')})},
 options:[
 {key:'A',name:'Next one appears when you mark paid',rec:true,what:'Choose Repeat (Never, Weekly, Monthly, Yearly). When you mark this one paid, the next one is created on the next date with the same title, amount, type and notes. A 31st falls back to the last day of shorter months.',
  pros:['The list only shows what is due now','Paying is what moves you to the next one','Works with Mark as paid (UX01)'],cons:['You do not see next month\'s bill until this one is paid'],
  draw:()=>pair(phone(editorTop(field('What is due?','Rent')+field('Amount (PHP)','12000','',{hint:'Required for Bill.'})+field('Due date','05 Nov 2026')+field('Repeat','Monthly ▾',{focus:true})),{push:'Add due',footer:sticky('Cancel','Save due')}),
   phone(detailsBody(`${btn('Mark as unpaid','secondary')}`,'₱12,000.00','paid').replace('Internet','Rent').replace('07 Nov 2026','05 Nov 2026'),{push:'Due details',overlay:'<span class="m-toast">Paid. Next one added for 05 Dec 2026</span>'}),'Repeat in the editor','After Mark as paid')},
 {key:'B',name:'Next one always visible ahead',what:'The next occurrence exists as soon as you save, so December\'s rent already shows in the list and calendar.',
  pros:['You can see future bills on the Calendar'],cons:['The list doubles every repeating bill','Editing one occurrence vs all needs extra choices','More reminder rows to manage'],
  draw:()=>phone(duesHead+row('Rent','05 Nov · Bill','₱12,000.00','overdue')+row('Internet','07 Nov · Bill','₱1,699.00','upcoming')+row('Rent','05 Dec · Bill','₱12,000.00','upcoming')+row('Internet','07 Dec · Bill','₱1,699.00','upcoming'))}
 ]},
{id:'UX04',rank:4,wave:2,title:'Reminder reliability on Xiaomi-type phones',score:[2,3,2],effort:'S',
 finding:'MIUI/HyperOS and similar systems can stop background work, so reminders arrive late. The app shows what Android reports and an app-settings button, but cannot see Xiaomi\'s Autostart setting.',
 rule:'F05 spec; DESIGN notification settings',
 today:{what:'Reminders shows Android\'s status and one settings button.',draw:()=>phone(`<b class="m-title">Reminders</b>`+`<div class="m-card"><b>Background delivery</b><small>Battery optimization is active. Review Android app battery settings if reminders arrive late.</small></div>`+btn('Open Android app settings','secondary'),{push:'Reminders'})},
 options:[
 {key:'A',name:'Steps for your phone\'s maker',rec:true,what:'On Xiaomi, Redmi and POCO phones, the page adds two plain steps next to the existing button. Other makers follow later.',
  pros:['Works on every MIUI/HyperOS version','No risk of a crash or a dead button'],cons:['You still navigate Android settings yourself'],
  draw:()=>phone(`<b class="m-title">Reminders</b><div class="m-card"><b>Background delivery</b><small>Battery optimization is active.</small></div><div class="m-card m-hint"><b>On Xiaomi, Redmi and POCO</b><small>1. Settings › Apps › Duewise › Autostart: On</small><small>2. Battery saver: No restrictions</small></div>`+btn('Open Android app settings','secondary'),{push:'Reminders'})},
 {key:'B',name:'Buttons that open Xiaomi\'s screens',what:'Two buttons jump straight into Xiaomi\'s Autostart and battery screens.',
  pros:['One tap closer'],cons:['Those screens move between versions; a button can open nothing or crash','Needs testing on each version'],
  draw:()=>phone(`<b class="m-title">Reminders</b><div class="m-card"><b>Background delivery</b><small>Battery optimization is active.</small></div>`+btn('Open Autostart settings','secondary')+btn('Open Battery saver settings','secondary')+caption('May not open on some versions.'),{push:'Reminders'})}
 ]},
{id:'UX05',rank:5,wave:3,title:'Export and import your data',score:[3,1,3],effort:'L',
 finding:'There is no export or backup, and Android backup is deliberately off. Losing or replacing the phone loses every due; the 2026-11-06 near-loss showed it.',
 rule:'PRD exclusions (export) and F04; SDD data-loss limits; ADR needed',
 today:{what:'Settings says data stays on this phone. There is no way to copy it out.',draw:()=>phone(heading('Make it feel like you.','')+`<div class="m-card"><b>Appearance</b><span class="m-seg"><i class="on">System</i><i>Light</i><i>Dark</i></span></div><div class="m-card"><small>Your dues are stored only on this phone. There is no backup.</small></div>`+btn('Save preferences','primary'),{active:'settings'})},
 options:[
 {key:'A',name:'Export to a file you choose',rec:true,what:'"Export dues" saves a file where you pick (Downloads, Drive, a USB stick). "Import" restores it into an empty app on a new phone.',
  pros:['Nothing leaves the phone unless you move the file','Keeps today\'s privacy choice','Works without a Google account'],cons:['You have to remember to export'],
  draw:()=>pair(phone(heading('Make it feel like you.','')+`<div class="m-card"><b>Your data</b><small>Save a copy of all dues to a file you choose.</small></div>`+btn('Export dues','primary')+btn('Import from a file','secondary')+caption('Import works on an empty app only.'),{active:'settings'}),
   phone(`<b class="m-title">Save to</b><div class="m-picker"><span>📁 Downloads</span><span>☁ Google Drive</span><span>📁 Documents</span></div><div class="m-field"><span class="m-label">File name</span><span class="m-input">duewise-dues-2026-11-06.json</span></div>`+btn('Save','primary'),{push:'Android file picker'}),'Settings','Android picks the place')},
 {key:'B',name:'Android backup to your Google account',what:'Turn Android Auto Backup back on so a new phone restores dues automatically.',
  pros:['Automatic','Nothing to remember'],cons:['Copies financial data to Google backup','Reverses the deliberate allowBackup=false','Restore timing is controlled by Android'],
  draw:()=>phone(heading('Make it feel like you.','')+`<div class="m-card"><b>Backup</b><small>Duewise is included in your Google account backup.</small><span class="m-switch on"></span></div>`,{active:'settings'})}
 ]},
{id:'UX06',rank:6,wave:4,title:'Confirmation after actions',score:[3,3,1],effort:'M',
 finding:'After Save, a payment change or Delete, the only feedback is the changed list.',
 rule:'DESIGN toasts (future); PRD keeps no Undo',
 today:{what:'You return to the list; nothing says the save worked.',draw:()=>phone(duesHead+currentRows)},
 options:[
 {key:'A',name:'Short message, no Undo',rec:true,what:'"Saved", "Marked paid" or "Deleted" shows above the bottom bar for 3 seconds and is read aloud by TalkBack.',
  pros:['Clear feedback','No PRD change'],cons:['Cannot undo a delete'],draw:()=>phone(duesHead+currentRows,{overlay:'<span class="m-toast m-toast-nav">Saved</span>'})},
 {key:'B',name:'Message with Undo for delete',what:'After Delete, the message offers Undo for 5 seconds.',
  pros:['Recovers from a mistaken delete'],cons:['Needs a PRD change (v1 has no Undo) and restore rules','More states to test'],draw:()=>phone(duesHead+currentRows,{overlay:'<span class="m-toast m-toast-nav">Due deleted <u>Undo</u></span>'})}
 ]},
{id:'UX07',rank:7,wave:4,title:'Editor date format',score:[3,2,1],effort:'S',
 finding:'The editor shows the date as 2026-11-06 while every other page shows 06 Nov 2026.',rule:'PRD business rule ("the editor uses yyyy-MM-dd")',
 today:{what:'ISO date in the editor.',draw:()=>phone(editorTop(field('What is due?','Internet')+field('Amount (PHP)','1699')+field('Due date','2026-11-07')),{push:'Edit due',footer:sticky('Cancel','Save changes')})},
 options:[
 {key:'A',name:'06 Nov 2026',rec:true,what:'The date field reads like the rest of the app.',pros:['Consistent with lists and Details','Month name avoids day/month mix-ups'],cons:['Slightly longer'],draw:()=>phone(editorTop(field('What is due?','Internet')+field('Amount (PHP)','1699')+field('Due date','07 Nov 2026',{focus:true})),{push:'Edit due',footer:sticky('Cancel','Save changes')})},
 {key:'B',name:'Keep 2026-11-06',what:'The date field keeps the year-month-day form, unlike the rest of the app.',pros:['Unambiguous for technical users'],cons:['Inconsistent with every other page'],same:true,draw:()=>phone(editorTop(field('Due date','2026-11-07')),{push:'Edit due',footer:sticky('Cancel','Save changes')})}
 ]},
{id:'UX08',rank:8,wave:4,title:'Amount keyboard',score:[3,2,1],effort:'S',
 finding:'The number keyboard offers "," and "-", which the amount check then rejects.',rule:'None',
 today:{what:'Number keyboard with comma and minus.',draw:()=>phone(editorTop(field('Amount (PHP)','1,000',{focus:true,error:'Enter a valid PHP amount, for example 1250.50.'})),{push:'Add due',keyboard:keypad(['1','2','3','-','4','5','6',',','7','8','9','⌫','.','0','_','✓'])})},
 options:[{key:'A',name:'Digits and decimal point only',rec:true,what:'The keyboard shows only digits and ".". Validation stays as the real guard. Needs a check on the phone\'s own keyboard.',pros:['Fewer invalid entries'],cons:['Some keyboards ignore the hint'],draw:()=>phone(editorTop(field('Amount (PHP)','1000',{focus:true})),{push:'Add due',keyboard:keypad(['1','2','3','','4','5','6','','7','8','9','⌫','.','0','','✓'])})}]},
{id:'UX09',rank:9,wave:4,title:'Dues and Dashboard roles',score:[3,2,1],effort:'M',
 finding:'Dues and Dashboard both list the same dues; only Dashboard can search. Decide after UX02 has been used.',rule:'PRD F02/R03 page roles (for B or C)',
 today:{what:'Dues: full list, no search. Dashboard: summary, search, filters.',draw:()=>pair(phone(duesHead+currentRows),phone(heading('A clear plan for today.','Friday, 06 Nov 2026')+`<b class="m-hero">₱1,699.00</b><small class="m-meta">2 unpaid · today to 30 Nov</small>`+field('Find a due','Search a bill or task',{placeholder:true}),{active:'dashboard'}),'Dues','Dashboard')},
 options:[
 {key:'A',name:'Keep as is',rec:true,what:'Dues stays the full list; search stays on Dashboard.',pros:['No change'],cons:['Two lists remain'],same:true,draw:()=>phone(duesHead+currentRows)},
 {key:'B',name:'Search on Dues too',what:'A search field at the top of Dues.',pros:['Find a due from the start page'],cons:['Duplicates Dashboard search'],draw:()=>phone(duesHead+field('Search','Search a bill or task',{placeholder:true})+currentRows)},
 {key:'C',name:'Open on Dashboard; rename Dues "All dues"',what:'The app starts on Dashboard; Dues becomes the archive of everything.',pros:['Next date first on launch'],cons:['Changes the start page users know'],draw:()=>phone(heading('A clear plan for today.','Friday, 06 Nov 2026')+`<b class="m-hero">₱1,699.00</b><small class="m-meta">Next date · 06 Nov · Renew passport</small>`,{active:'dashboard',navOpts:{labels:['Dashboard','Calendar','Add','All dues','Settings']}})}
 ]},
{id:'UX10',rank:10,wave:4,title:'Counters as real buttons',score:[1,3,2],effort:'S',
 finding:'The Overdue / Today / Paid counters are tappable boxes, not native buttons, so screen readers do not announce them as buttons.',rule:'DESIGN summary counters',
 today:{what:'Looks like buttons; TalkBack reads "2 overdue. Shows overdue dues" with no button role.',draw:()=>phone(`<div class="m-counters"><span><b class="m-red">2</b>Overdue</span><span><b class="m-amber">1</b>Today</span><span><b class="m-green">1/5</b>Paid</span></div>`+caption('TalkBack: "2 overdue. Shows overdue dues"'),{active:'dashboard'})},
 options:[{key:'A',name:'Native buttons, same look',rec:true,what:'Same appearance; TalkBack adds "button" and they work with switch access.',pros:['Correct role for assistive technology'],cons:['None visible'],draw:()=>phone(`<div class="m-counters"><span><b class="m-red">2</b>Overdue</span><span><b class="m-amber">1</b>Today</span><span><b class="m-green">1/5</b>Paid</span></div>`+caption('TalkBack: "2 overdue. Shows overdue dues, button"'),{active:'dashboard'})}]},
{id:'UX11',rank:11,wave:4,title:'Type before Amount',score:[2,2,1],effort:'S',
 finding:'Type comes after Amount, so someone adding a Task first reads "Required for Bill".',rule:'DESIGN and Focus adoption editor order',
 today:{what:'Title → Amount → Date → Type.',draw:()=>phone(editorTop(field('What is due?','Renew passport')+field('Amount (PHP)','1250.50',{placeholder:true,hint:'Required for Bill.'})+field('Due date','06 Nov 2026')+field('Type','Bill')),{push:'Add due',footer:sticky('Cancel','Save due')})},
 options:[
 {key:'A',name:'Title → Type → Amount → Date',rec:true,what:'Choose Type right after the title, so the amount hint is already right.',pros:['No misleading "Required" for Tasks'],cons:['Amount moves one field down'],draw:()=>phone(editorTop(field('What is due?','Renew passport')+field('Type','Task',{focus:true})+field('Amount (PHP)','Optional',{placeholder:true,hint:'Optional for Task.'})+field('Due date','06 Nov 2026')),{push:'Add due',footer:sticky('Cancel','Save due')})},
 {key:'B',name:'Keep current order',what:'Title, Amount, Date, then Type, as today; the amount hint follows Type once it is changed.',pros:['Amount stays near the top'],cons:['Hint is wrong until Type is changed'],same:true,draw:()=>phone(editorTop(field('What is due?','Renew passport')+field('Amount (PHP)','1250.50',{placeholder:true,hint:'Required for Bill.'})),{push:'Add due',footer:sticky('Cancel','Save due')})}
 ]},
{id:'UX12',rank:12,wave:4,title:'Times on Details',score:[3,1,1],effort:'S',
 finding:'Details shows Created and Last updated in UTC, eight hours behind Manila.',rule:'PRD F01 ("explicit UTC labels")',
 today:{what:'"Created 06 Nov 2026, 03:11 UTC" for something added at 11:11.',draw:()=>phone(detailsBody(`<small class="m-meta">Created 06 Nov 2026, 03:11 UTC</small><small class="m-meta">Last updated 06 Nov 2026, 03:11 UTC</small>`),{push:'Due details'})},
 options:[
 {key:'A',name:'Manila time',rec:true,what:'"Created 06 Nov 2026, 11:11 Manila".',pros:['Matches the clock on the wall'],cons:['None for local users'],draw:()=>phone(detailsBody(`<small class="m-meta">Created 06 Nov 2026, 11:11 Manila</small><small class="m-meta">Last updated 06 Nov 2026, 11:11 Manila</small>`),{push:'Due details'})},
 {key:'B',name:'Keep UTC',what:'Created and Last updated stay in UTC with the UTC label, eight hours behind Manila.',pros:['Matches stored values'],cons:['Confusing for everyone in Manila'],same:true,draw:()=>phone(detailsBody(`<small class="m-meta">Created 06 Nov 2026, 03:11 UTC</small>`),{push:'Due details'})}
 ]},
{id:'UX13',rank:13,wave:5,title:'Bottom bar labels at large text',score:[1,3,1],effort:'M',
 finding:'At 200% text or on 320 dp screens the labels cut off ("Dash…", "Settin…").',rule:'DESIGN bottom bar',
 today:{what:'200% text: labels truncate.',draw:()=>phone(duesHead+currentRows,{cls:'m-big',navOpts:{big:true,labels:['Dash…','Calen…','Add','Dues','Settin…']}})},
 options:[
 {key:'A',name:'Cap label size in the bar',rec:true,what:'Labels stop growing past a set size; icons still identify tabs and TalkBack reads full names.',pros:['Always readable','No layout change'],cons:['Labels do not follow very large text'],draw:()=>phone(duesHead+currentRows,{cls:'m-big'})},
 {key:'B',name:'Two-line labels',what:'Long labels wrap onto two lines.',pros:['Follows text size'],cons:['Taller bar, less list space'],draw:()=>phone(duesHead+currentRows,{cls:'m-big',navOpts:{big:true,labels:['Dash-<br>board','Calen-<br>dar','Add','Dues','Set-<br>tings']}})},
 {key:'C',name:'Label only on the selected tab',what:'Unselected tabs show icons only.',pros:['Room for large text'],cons:['Icons alone are harder to learn'],draw:()=>phone(duesHead+currentRows,{cls:'m-big',navOpts:{big:true,labels:[null,null,'Add','Dues',null]}})}
 ]},
{id:'UX14',rank:14,wave:5,title:'"No amount" on Details',score:[2,1,1],effort:'S',
 finding:'"No amount" uses the same large style as a peso amount.',rule:'DESIGN F07 optional-amount adaptation',
 today:{what:'Large hero text.',draw:()=>phone(detailsBody('', 'No amount','today').replace('Internet','Renew passport').replace('<small class="m-eyebrow">Bill','<small class="m-eyebrow">Task'),{push:'Due details'})},
 options:[
 {key:'A',name:'Quieter body text',rec:true,what:'"No amount" in secondary colour at body size.',pros:['The title stays the focus','Clearly not a number'],cons:['Less symmetrical with paid bills'],draw:()=>phone(detailsBody('', '<span class="m-quiet">No amount</span>','today').replace('Internet','Renew passport').replace('<small class="m-eyebrow">Bill','<small class="m-eyebrow">Task'),{push:'Due details'})},
 {key:'B',name:'Keep large',what:'"No amount" keeps the large amount style used for peso values.',pros:['Same layout as other dues'],cons:['Shouts an absence'],same:true,draw:()=>phone(detailsBody('', 'No amount','today').replace('Internet','Renew passport'),{push:'Due details'})}
 ]},
{id:'UX15',rank:15,wave:5,title:'Calendar on very narrow phones',score:[1,2,1],effort:'S',
 finding:'At 320 dp the seven 44 dp day columns do not fit, so the grid scrolls sideways and Sunday needs a swipe.',rule:'DESIGN calendar grid / 44 dp targets',
 today:{what:'Six columns visible, swipe for Sunday.',draw:()=>phone(heading('A date for everything.','')+`<div class="m-cal m-cal-6">${['M','Tu','W','Th','F','Sa'].map(d=>`<i>${d}</i>`).join('')}${[2,3,4,5,6,7,9,10,11,12,13,14].map(n=>`<span${n===6?' class="on"':''}>${n}</span>`).join('')}</div>`+caption('Swipe sideways for Sunday →'),{active:'calendar',cls:'m-narrow'})},
 options:[
 {key:'A',name:'Keep 44 dp cells and scroll',rec:true,what:'No change: target size wins on rare 320 dp phones.',pros:['Every day stays easy to tap'],cons:['Sunday needs a swipe there'],same:true,draw:()=>phone(`<div class="m-cal m-cal-6">${['M','Tu','W','Th','F','Sa'].map(d=>`<i>${d}</i>`).join('')}${[2,3,4,5,6,7].map(n=>`<span${n===6?' class="on"':''}>${n}</span>`).join('')}</div>`,{active:'calendar',cls:'m-narrow'})},
 {key:'B',name:'Shrink cells to fit',what:'Below 340 dp, cells shrink so all seven columns fit.',pros:['Whole week visible'],cons:['Cells drop below the 44 dp touch target'],draw:()=>phone(`<div class="m-cal m-cal-7">${['M','Tu','W','Th','F','Sa','Su'].map(d=>`<i>${d}</i>`).join('')}${[2,3,4,5,6,7,8].map(n=>`<span${n===6?' class="on"':''}>${n}</span>`).join('')}</div>`,{active:'calendar',cls:'m-narrow'})}
 ]},
{id:'UX16',rank:16,wave:5,title:'Landscape headings',score:[1,1,1],effort:'S',
 finding:'In landscape the big page headings leave room for about one row.',rule:'DESIGN layout',
 today:{what:'One row visible.',draw:()=>phone(duesHead+row('Water bill','03 Nov · Bill','₱850.00','overdue'),{cls:'m-land'})},
 options:[
 {key:'A',name:'Smaller headings in landscape',rec:true,what:'Root pages use a compact heading when the screen is wider than tall.',pros:['Three or four rows visible'],cons:['Less brand presence sideways'],draw:()=>phone(`<div class="m-heading m-compact"><b>Your dues.</b></div>`+row('Water bill','03 Nov · Bill','₱850.00','overdue')+row('Rent','05 Nov · Bill','₱12,000.00','overdue')+row('Internet','07 Nov · Bill','₱1,699.00','upcoming'),{cls:'m-land'})},
 {key:'B',name:'Leave as is',what:'Landscape is rare for this app.',pros:['No work'],cons:['Cramped sideways'],same:true,draw:()=>phone(duesHead+row('Water bill','03 Nov · Bill','₱850.00','overdue'),{cls:'m-land'})}
 ]}
];
const WAVES1={1:'Wave 1 · daily friction',2:'Wave 2 · never miss a payment',3:'Wave 3 · protect the data',4:'Wave 4 · polish',5:'Wave 5 · low impact'};
// Round 1 choices as recorded in specs/ux-improvements/spec.md#decision-log (decided 2026-11-06, shipped in Waves 1–5).
const DECIDED1={UX01:'A',UX02:'A',UX03:'A',UX04:'A',UX05:'A',UX06:'B',UX07:'A',UX08:'A',UX09:'A',UX10:'A',UX11:'A',UX12:'A',UX13:'A',UX14:'A',UX15:'B',UX16:'A'};

/* ---- Round 2 drawings (docs/delivery/UX-REVIEW-2026-11-07.md): the app as built after Waves 1–5,
   texts from the working-tree pages on 2026-11-07. Sample date Saturday 07 Nov 2026: ₱12,850.00 is
   overdue (Water bill, Rent) and the upcoming total to 30 Nov is ₱1,699.00 (Internet). ---- */
const DUES2=[['Water bill','03 Nov','Bill','₱850.00','overdue',4],['Rent','05 Nov','Bill · Monthly','₱12,000.00','overdue',2],['Renew passport','07 Nov','Task','No amount','today'],['Internet','09 Nov','Bill · Monthly','₱1,699.00','upcoming'],['Spotify','02 Dec','Subscription · Monthly','₱149.00','upcoming'],['Electricity','04 Dec','Bill','₱2,140.00','upcoming'],['Tuition','15 Dec','Bill','₱8,500.00','upcoming']];
const late=n=>`${n} day${n===1?'':'s'} late`;
const rows2=({lateMeta=false,lateBadge=false}={})=>DUES2.map(([t,d,ty,a,s,days])=>row(t,`${d} · ${ty}${lateMeta&&days?` · ${late(days)}`:''}`,a,s,'',lateBadge&&days?late(days):'')).join('');
const rowC=(t,meta,a,s)=>`<div class="m-row m-row-c"><div class="m-row-main"><b>${esc(t)}</b><small>${badge(s)}<span>${esc(meta)}</span></small></div><div class="m-row-end"><span class="m-amt${a==='No amount'?' m-absent':''}">${esc(a)}</span></div></div>`;
const rowsC=()=>DUES2.map(([t,d,ty,a,s])=>rowC(t,`${d} · ${ty}`,a,s)).join('');
const fold2='<div class="m-collapsed">Show 8 earlier paid dues <span>›</span></div>';
const chip2=(s='')=>s==='off'?'<span class="m-chip m-chip-off">🔕 Reminders off</span>':s==='on'?'<span class="m-chip m-chip-on">🔔 Reminders on · 09:00</span>':'<span class="m-chip">Reminders</span>';
const dues2=(c=chip2(),body=fold2+rows2())=>brand+heading('Your dues.','Date order · all active saved dues · amounts in PHP')+c+body;
const compactDues=c=>`<div class="m-brandrow">${brand}${c}</div>`+heading('Your dues.','')+fold2+rowsC();
const DASH_CAPTION='Counts cover all saved dues. The total covers known unpaid amounts from today to month end.';
const counters2='<div class="m-counters"><span><b class="m-red">2</b>Overdue</span><span><b class="m-amber">1</b>Today</span><span><b class="m-green">8/15</b>Paid</span></div>';
const summary2=({label='Upcoming · November',total='₱1,699.00',meta='2 unpaid · today to 30 Nov',extra=''}={})=>`<div class="m-summary"><small class="m-label">${label}</small><b class="m-hero">${total}</b><small class="m-meta">${meta}</small>${extra}<span class="m-next"><small>Next date · 07 Nov</small><u>Renew passport</u></span></div>`;
const dash2=(opts={},{cap=DASH_CAPTION,top=''}={})=>heading('A clear plan for today.','Saturday, 07 Nov 2026')+top+summary2(opts)+counters2+(cap?caption(cap):'')+field('Find a due','Search a bill or task',{placeholder:true});
const overdueLine='<span class="m-overdue-line">! ₱12,850.00 overdue · 2 dues <span>›</span></span>';
const details2=({cap=true,late:lateText='',label='',actions=null}={})=>`${cap?caption('Saved information · Amounts in PHP · Dates use Asia/Manila'):''}<small class="m-eyebrow">Bill</small><b class="m-title">Water bill</b><b class="m-hero">₱850.00</b><span class="m-status-line">${badge('overdue',label)}${lateText?`<small>${lateText}</small>`:''}</span><div class="m-facts"><span><small>Due date</small>03 Nov 2026</span><span><small>Type</small>Bill</span><span class="m-notes"><small>Notes</small>No notes.</span></div>${actions??btn('Mark as paid','primary')+btn('Edit due','secondary')+btn('Back to list','secondary')}`;
const AMOUNT_RULE='Use a decimal point, without commas or a peso symbol. Zero is allowed.';
const TYPE_HINT='Bill and Subscription need an amount. Task and Other can leave it blank.';
const editor2=({cap=true,hints=['Required for Bill.',AMOUNT_RULE,'₱1,699.00'],typeHint=TYPE_HINT}={})=>(cap?caption('Title, type, amount and date first. Everything else is optional.'):'')+field('What is due?','Internet')+field('Type','Bill ▾',{hint:typeHint})+field('Amount (PHP)','1699',{hint:hints})+field('Due date','09 Nov 2026');
const seg=(items,on)=>`<span class="m-seg">${items.map(i=>`<i${i===on?' class="on"':''}>${i}</i>`).join('')}</span>`;
const settings2=({appearance='System',hint='System follows your device. Save to apply.',data='',save=true}={})=>heading('Make it feel like you.','A few preferences. A clearer routine. Saved on this device.')+`<div class="m-card"><b>Appearance</b><small>${hint}</small>${seg(['System','Light','Dark'],appearance)}</div><div class="m-card"><b>Start of week</b>${seg(['Monday','Sunday'],'Monday')}</div><div class="m-card m-linkrow"><b>◷ Reminders</b><small>Off ›</small></div><div class="m-card"><b>Your data</b><small>Export saves every due, deleted ones included, to a file you choose.</small>${data}${btn('Export dues','secondary')}${btn('Import dues','secondary')}<small>The file isn't encrypted: keep it somewhere private.</small></div>`+(save?caption('Save applies both preferences. Back discards unsaved choices.')+btn('Save preferences','primary'):'');
const toggleRow=(text,on)=>`<span class="m-toggle-row">${text}<span class="m-switch${on?' on':''}"></span></span>`;
const remSchedule=(intro=true)=>`<b class="m-sub">Schedule</b>${intro?'<small class="m-meta">A reminder is scheduled on each unpaid due date. Include the day before for an additional reminder.</small>':''}${toggleRow('Also one day before',true)}${field('Reminder time (Asia/Manila)','09:00')}<b class="m-sub">Quiet hours</b>${intro?'<small class="m-meta">Reminders inside quiet hours move to the next permitted time. Equal start and end times turn quiet hours off.</small>':''}<div class="m-two">${field('Start','22:00')}${field('End','08:00')}</div>`;
const remStatusNow='<p class="m-caption">Local reminders for unpaid dues. All times below use Asia/Manila.</p><div class="m-card"><b>Reminders are off</b><small>Android notification permission and Due reminders channel are allowed.</small><small>Battery optimization is active. Review Android app battery settings if reminders arrive late.</small></div><small class="m-meta">No future reminder is currently scheduled.</small>';
const remLate=`<b class="m-sub">If reminders arrive late</b><small class="m-meta">Android may delay reminders to save battery.</small>${btn('Android app / battery settings','secondary')}`;
const dialog=(title,body,actions)=>`<div class="m-dim"><div class="m-dialog"><b>${title}</b>${body?`<small>${body}</small>`:''}<span class="m-dialog-actions">${actions.map((a,i)=>`<i${i===actions.length-1?' class="on"':''}>${a}</i>`).join('')}</span></div></div>`;
const CAL_COUNTS={3:2,5:1,7:1,9:1};
function calendar2(mode,{cap="Find your day. See what's on it. Dates use Asia/Manila."}={}){
  const cells=['','','','','','',...Array.from({length:15},(_,i)=>i+1)].map(n=>{
    if(n==='')return '<span class="m-blank"></span>';
    const c=CAL_COUNTS[n]||0,cls=n===7?' class="on"':'';
    const mark=!c?'':mode==='badge'?`<em class="m-cnt">${c}</em>`:mode==='dots'?`<small class="m-dots">${'•'.repeat(Math.min(c,3))}</small>`:`<small>${c}</small>`;
    return `<span${cls}>${n}${mark}</span>`;
  }).join('');
  return heading('A date for everything.',cap)+`<div class="m-cal-bar"><b>November 2026</b><span>‹ › Today</span></div><div class="m-cal2">${['M','Tu','W','Th','F','Sa','Su'].map(d=>`<i>${d}</i>`).join('')}${cells}</div><small class="m-meta">Saturday, 07 Nov 2026 · 1 saved due</small>`+row('Renew passport','07 Nov · Task','No amount','today');
}

const D2=[
{id:'UX17',rank:1,wave:6,title:'Reminder state on Dues',score:[2,2,3],effort:'S',
 finding:'Reminders are off on every installation, and nothing on Dues, Dashboard or Details says so. The Dues chip reads "Reminders" either way; only Settings shows "Off". A user who never opens Reminders gets no warning before a due date.',
 rule:'DESIGN Dues list (as built); PRD F05 ("Reminders start off… no permission request on launch") for B or C',
 today:{what:'The chip says "Reminders" whether reminders are on or off.',draw:()=>phone(dues2())},
 options:[
 {key:'A',name:'State on the chip',rec:true,what:'The chip reads "Reminders off" with a bell-off icon and an amber outline, or "Reminders on · 09:00". Tapping it still opens Reminders. Nothing pops up.',
  pros:['Visible every time the app opens','No prompt and no permission request','Smallest change'],cons:['Easy to ignore'],
  draw:()=>pair(phone(dues2(chip2('off'))),phone(dues2(chip2('on'))),'Reminders off','Reminders on')},
 {key:'B',name:'Chip state plus a one-time card',what:'As A, and after the first unpaid due is saved, Dues shows one card: "Get a reminder before dues are due?" with Set up reminders and Not now. Not now hides it for good.',
  pros:['Asks at the moment reminders become useful','Explains why they matter'],cons:['A card above the dues once','Needs a stored dismissal and a PRD review'],
  draw:()=>phone(brand+heading('Your dues.','Date order · all active saved dues · amounts in PHP')+chip2('off')+`<div class="m-card m-hint"><b>Get a reminder before dues are due?</b><small>Reminders are off. Android asks for permission only when you turn them on.</small><span class="m-actions">${btn('Set up reminders','primary')}${btn('Not now','quiet')}</span></div>`+rows2())},
 {key:'C',name:'Turn on with the first due',what:'Saving the first due turns reminders on and Android asks for notification permission right then.',
  pros:['Reminders work without a visit to Settings'],cons:['Reverses "Reminders start off" in the PRD','A permission prompt the user did not ask for'],
  draw:()=>phone(dues2(chip2('on')),{overlay:dialog('Allow Duewise to send you notifications?','',['Don\'t allow','Allow'])})}
 ]},
{id:'UX18',rank:2,wave:6,title:'Overdue amount on Dashboard',score:[2,3,2],effort:'S',
 finding:'The Dashboard\'s large peso figure covers known unpaid amounts from today to month end only. With ₱12,850.00 overdue it shows "₱1,699.00", which reads as what is owed. The caption under the counters explains it in small text.',
 rule:'PRD F02 summary rules; DESIGN dashboard (as built)',
 today:{what:'The big figure leaves out the ₱12,850.00 already overdue.',draw:()=>phone(dash2(),{active:'dashboard'})},
 options:[
 {key:'A',name:'Separate overdue line',rec:true,what:'The upcoming figure stays. Directly under it, "! ₱12,850.00 overdue · 2 dues" appears whenever overdue dues have amounts; tapping it shows the overdue dues.',
  pros:['Nothing owed is hidden','The upcoming total keeps its meaning','One tap to the overdue dues'],cons:['Two amounts to read'],
  draw:()=>phone(dash2({extra:overdueLine}),{active:'dashboard'})},
 {key:'B',name:'One figure, overdue included',what:'The big figure becomes everything unpaid through 30 Nov, overdue included, with "₱12,850.00 of it overdue" below.',
  pros:['The big number is what you owe now'],cons:['Changes the F02 total rule','The month figure mixes old and new bills'],
  draw:()=>phone(dash2({label:'Unpaid · to 30 Nov',total:'₱14,549.00',meta:'4 unpaid · overdue included',extra:'<small class="m-red">₱12,850.00 of it overdue</small>'}),{active:'dashboard'})},
 {key:'C',name:'Clearer label only',what:'The figure stays; its label reads "Due today to 30 Nov · overdue not included".',
  pros:['Smallest change'],cons:['Still reads as what you owe at a glance'],
  draw:()=>phone(dash2({label:'Due today to 30 Nov · overdue not included'}),{active:'dashboard'})}
 ]},
{id:'UX19',rank:3,wave:6,title:'Reminders page by state',score:[3,1,3],effort:'M',
 finding:'Reminders is a long form ending in seven stacked buttons. Two are primary ("Save schedule", "Save and enable reminders"), turning reminders on is near the bottom, and Disable, Test and Refresh show even while reminders are off. Status lines read technically.',
 rule:'DESIGN F05 reminder adaptation and notification settings; principle 2',
 today:{what:'The schedule comes first; "Save and enable reminders" is the second of seven buttons below it.',
  draw:()=>pair(phone(remStatusNow+remSchedule(),{push:'Reminders'}),phone(caption('Save applies this schedule. Save and enable asks Android for permission. Notification text hides titles, amounts and notes.')+btn('Save schedule','primary')+btn('Save and enable reminders','primary')+btn('Disable reminders','secondary')+btn('Test notification','secondary')+btn('Android notification settings','secondary')+btn('Android app / battery settings','secondary')+btn('Refresh / Retry','secondary'),{push:'Reminders'}),'Top of the page','After scrolling')},
 options:[
 {key:'A',name:'Layout by state',rec:true,what:'Off: one card says reminders are off, sums up the schedule and offers "Turn on reminders". On: the card shows the next reminder, the schedule has "Save schedule", then quiet Test and Turn off. Android settings move under "If reminders arrive late".',
  pros:['One primary action, at the top','Only actions that work right now','Plain status wording'],cons:['Two layouts to build and test'],
  draw:()=>pair(phone(`<div class="m-card m-state"><b>Reminders are off</b><small>On each due date at 09:00 · also the day before</small>${btn('Turn on reminders','primary')}</div><b class="m-sub">Change schedule</b>${toggleRow('Also one day before',true)}${field('Reminder time (Asia/Manila)','09:00')}<div class="m-two">${field('Quiet from','22:00')}${field('Until','08:00')}</div>`+remLate,{push:'Reminders'}),
   phone(`<div class="m-card m-state m-on"><b>Reminders on</b><small>Next reminder: 09 Nov, 09:00</small></div>${toggleRow('Also one day before',true)}${field('Reminder time (Asia/Manila)','09:00')}<div class="m-two">${field('Quiet from','22:00')}${field('Until','08:00')}</div>${btn('Save schedule','primary m-disabled')}${btn('Test notification','secondary')}${btn('Turn off reminders','quiet')}`+remLate,{push:'Reminders'}),'While off','While on')},
 {key:'B',name:'Two pages',what:'Reminders keeps the status, an on/off switch and Test; the schedule moves to its own page.',
  pros:['Each page is short'],cons:['One more step to change the time','The switch must still explain the permission request'],
  draw:()=>pair(phone(`<div class="m-card"><b>Reminders</b>${toggleRow('Reminders are off',false)}</div><div class="m-card m-linkrow"><b>Schedule</b><small>09:00 · day before · quiet 22:00–08:00 ›</small></div>${btn('Test notification','secondary')}`+remLate,{push:'Reminders'}),phone(remSchedule(false)+btn('Save schedule','primary'),{push:'Schedule'}),'Reminders','Schedule page')},
 {key:'C',name:'Same order, fewer buttons',what:'The page keeps today\'s order. "Save and enable reminders" becomes the only primary button, and Disable, Test and Refresh hide while reminders are off.',
  pros:['Smallest change'],cons:['Turning on is still at the bottom'],
  draw:()=>phone(remSchedule(false)+btn('Save schedule','secondary')+btn('Save and enable reminders','primary')+btn('Android notification settings','secondary')+btn('Android app / battery settings','secondary'),{push:'Reminders'})}
 ]},
{id:'UX20',rank:4,wave:7,title:'More dues per screen',score:[3,3,1],effort:'M',
 finding:'The start page shows few dues per screen. Brand, heading, caption and chip take about 28% of the screen at 100% text and about half at 200%; each row is about 88 dp tall because the badge sits under the amount.',
 rule:'DESIGN Dues list (as built) and ledger row',
 today:{what:'The header takes about 28% of the screen at 100% text and about half at 200%, where two and a half rows fit.',draw:()=>pair(phone(dues2()),phone(dues2(),{cls:'m-big'}),'100% text','200% text')},
 options:[
 {key:'A',name:'Compact header and rows',rec:true,what:'The chip moves onto the brand row and the caption goes (UX26). The badge moves to the start of the date line, so the amount stands alone and each row is two short lines.',
  pros:['More dues on the first screen','Status stays as icon and word'],cons:['The date line gets longer and can wrap at 200%'],
  draw:()=>pair(phone(compactDues(chip2())),phone(compactDues(chip2()),{cls:'m-big'}),'100% text','200% text')},
 {key:'B',name:'Compact rows only',what:'Rows as in A; the header stays as it is.',
  pros:['Header unchanged'],cons:['Fewer extra rows than A'],
  draw:()=>pair(phone(dues2(chip2(),fold2+rowsC())),phone(dues2(chip2(),fold2+rowsC()),{cls:'m-big'}),'100% text','200% text')},
 {key:'C',name:'Keep',what:'The roomy Focus rows and header stay.',pros:['No change'],cons:['Few dues per screen, worst at 200% text'],same:true,draw:()=>phone(dues2())}
 ]},
{id:'UX21',rank:5,wave:8,title:'Remember to export',score:[3,1,3],effort:'M',
 finding:'Export is manual and silent: there is no "last exported" date and no suggestion after many changes. A user who never exports is still one lost phone from losing every due.',
 rule:'PRD UX05 (for A and C); SDD preferences; DESIGN Settings and dashboard',
 today:{what:'Your data offers Export and Import; nothing says when a copy was last saved.',draw:()=>phone(settings2(),{active:'settings'})},
 options:[
 {key:'A',name:'Date line plus a monthly suggestion',rec:true,what:'Your data shows "Last exported 05 Oct 2026". When dues changed and the last copy is over 30 days old, Dashboard shows one line, "Save a copy of your dues · Export", which can be closed for 30 days.',
  pros:['Helps people who never think of exporting','At most one quiet line a month'],cons:['One more line on Dashboard now and then','Needs a PRD UX05 change'],
  draw:()=>pair(phone(settings2({data:'<small class="m-strong">Last exported 05 Oct 2026</small>'}),{active:'settings'}),phone(dash2({},{top:'<div class="m-suggest"><span>Save a copy of your dues · <u>Export</u></span><i>✕</i></div>'}),{active:'dashboard'}),'Settings','Dashboard, 33 days later')},
 {key:'B',name:'Date line only',what:'Your data shows the last export date; nothing else changes.',
  pros:['No nudges','No PRD change'],cons:['Only seen by people who open Settings'],
  draw:()=>phone(settings2({data:'<small class="m-strong">Last exported 05 Oct 2026</small>'}),{active:'settings'})},
 {key:'C',name:'Automatic weekly copy',what:'Pick a folder once (Drive, for example); Duewise writes a fresh copy there every week while it runs.',
  pros:['Nothing to remember'],cons:['Copies pile up or overwrite each other','A folder on the same phone is lost with it','Background file work to build and test'],
  draw:()=>phone(settings2({data:`${toggleRow('Weekly copy to a folder',true)}<small>Drive › Duewise · last copy 04 Nov 2026</small>`}),{active:'settings'})}
 ]},
{id:'UX22',rank:6,wave:8,title:'Ask before discarding',score:[3,1,2],effort:'M',
 finding:'Back or Cancel in the editor discards a typed due without asking.',
 rule:'PRD workflow "Back/Cancel" ("An unsaved-changes prompt is not part of approved v1 behavior"); DESIGN dialogs',
 today:{what:'Cancel or Back leaves at once; the typed due is gone.',draw:()=>pair(phone(editor2(),{push:'Add due',footer:sticky('Cancel'+tap(1),'Save due')}),phone(dues2()),'Typed a due, then Cancel','Back on Dues: nothing saved, nothing asked')},
 options:[
 {key:'A',name:'Ask only when something changed',rec:true,what:'With changes, Back, the arrow and Cancel ask "Discard changes?" with Keep editing (default) and Discard. Without changes, nothing is asked.',
  pros:['No lost typing','Matches the approved Essential-first HTML editor'],cons:['One more tap when you do mean to discard'],
  draw:()=>phone(editor2(),{push:'Add due',footer:sticky('Cancel','Save due'),overlay:dialog('Discard changes?','The due you typed will not be saved.',['Discard','Keep editing'])})},
 {key:'B',name:'Keep a draft',what:'Leaving keeps what you typed; the next Add offers "Continue your draft?".',
  pros:['Nothing lost, no question asked'],cons:['A stored draft to manage','Surprising if you meant to throw it away'],
  draw:()=>phone(`<div class="m-card m-hint"><b>Continue your draft?</b><small>Internet · ₱1,699.00 · 09 Nov 2026</small><span class="m-actions">${btn('Continue','primary')}${btn('Start over','quiet')}</span></div>`+caption('Title, type, amount and date first. Everything else is optional.')+field('What is due?','For example, electricity',{placeholder:true})+field('Type','Bill ▾'),{push:'Add due',footer:sticky('Cancel','Save due')})},
 {key:'C',name:'Keep as is',what:'Back and Cancel discard without asking.',pros:['No change'],cons:['A stray Back loses the typing'],same:true,draw:()=>phone(editor2(),{push:'Add due',footer:sticky('Cancel','Save due')})}
 ]},
{id:'UX23',rank:7,wave:7,title:'How late an overdue due is',score:[2,2,1],effort:'S',
 finding:'An overdue due says "Overdue" but not how late it is, in the list, on Details and on Dashboard.',
 rule:'DESIGN status badges and ledger row; PRD F02 status text',
 today:{what:'"Overdue" for 2 days and for 4 days looks the same.',draw:()=>pair(phone(dues2()),phone(details2(),{push:'Due details'}),'Dues','Details')},
 options:[
 {key:'A',name:'Days late beside the badge',rec:true,what:'Rows add it to the date line ("03 Nov · Bill · 4 days late"); Details shows "4 days late" next to the badge. The badge keeps the word Overdue.',
  pros:['The badge stays the same everywhere','TalkBack reads it after the status'],cons:['Longer date line'],
  draw:()=>pair(phone(dues2(chip2(),fold2+rows2({lateMeta:true}))),phone(details2({late:'4 days late'}),{push:'Due details'}),'Dues','Details')},
 {key:'B',name:'The badge says it',what:'The Overdue badge reads "! 4 days late".',
  pros:['Short rows'],cons:['The word Overdue leaves the rows while the filter still says Overdue','Badges change width'],
  draw:()=>pair(phone(dues2(chip2(),fold2+rows2({lateBadge:true}))),phone(details2({label:'4 days late'}),{push:'Due details'}),'Dues','Details')},
 {key:'C',name:'Keep',what:'"Overdue" only.',pros:['No change'],cons:['Late fees are easier to miss'],same:true,draw:()=>phone(dues2())}
 ]},
{id:'UX24',rank:8,wave:9,title:'Calendar counts',score:[2,2,1],effort:'S',
 finding:'Calendar day counts are bare digits under the day number, which read like part of the date; the explanation is a caption above the grid.',
 rule:'DESIGN calendar grid (day cell)',
 today:{what:'Day 3 shows a small "2" under the "3", which reads like part of the date.',draw:()=>phone(calendar2('digits'),{active:'calendar'})},
 options:[
 {key:'A',name:'Corner count badge',rec:true,what:'The count sits in a small lime badge in the cell\'s top-right corner, visible on the selected day too. TalkBack still says "2 saved dues".',
  pros:['Count kept, clearly not part of the date','A familiar pattern'],cons:['A little busier'],draw:()=>phone(calendar2('badge'),{active:'calendar'})},
 {key:'B',name:'Dots',what:'Up to three dots under the day number.',pros:['Calm and familiar'],cons:['Four or more look the same as three'],draw:()=>phone(calendar2('dots'),{active:'calendar'})},
 {key:'C',name:'Keep digits, clearer caption',what:'Digits stay; the caption explains them.',pros:['Smallest change'],cons:['Captions are easy to skip'],draw:()=>phone(calendar2('digits',{cap:'Small numbers under a day count its dues.'}),{active:'calendar'})}
 ]},
{id:'UX25',rank:9,wave:8,title:'Settings apply on tap',score:[2,1,2],effort:'M',
 finding:'Appearance and Start of week change nothing until "Save preferences" further down the page; tapping "Dark" gives no visible result.',
 rule:'PRD F04 ("Changes are drafts until explicit Save… Back discards unsaved choices"); DESIGN Settings (as built)',
 today:{what:'Dark is selected, but the app stays light until Save, which is below the fold.',draw:()=>phone(settings2({appearance:'Dark'}),{active:'settings'})},
 options:[
 {key:'A',name:'Apply on tap',rec:true,what:'Tapping Dark switches the app at once and saves it; the Save button goes. If saving fails, the choice returns and an error shows. Reminders keeps its own Save.',
  pros:['What Android settings do','Instant, visible result'],cons:['Changes the PRD F04 draft rule'],
  draw:()=>phone(settings2({appearance:'Dark',hint:'System follows your device.',save:false}),{active:'settings',cls:'m-dark'})},
 {key:'B',name:'Preview, then Save',what:'The theme previews at once; "Not saved yet" and Save stay pinned at the bottom until you save.',
  pros:['Keeps the explicit Save'],cons:['Two steps for one choice','Back still discards'],
  draw:()=>phone(settings2({appearance:'Dark',hint:'Preview. Save to keep it.',save:false}),{active:'settings',cls:'m-dark',footer:`<div class="m-footer m-unsaved"><small>Not saved yet</small>${btn('Save preferences','primary')}</div>`})},
 {key:'C',name:'Keep',what:'Choices wait for Save.',pros:['No change'],cons:['Tapping Dark seems to do nothing'],same:true,draw:()=>phone(settings2({appearance:'Dark'}),{active:'settings'})}
 ]},
{id:'UX26',rank:10,wave:7,title:'Plainer, fewer captions',score:[3,1,1],effort:'S',
 finding:'Captions that read like developer notes repeat across pages and push content down. The amount field has three helper lines plus a preview, and Details repeats "Back to list" under the app bar\'s back arrow.',
 rule:'DESIGN voice and page anatomy; PRD F01 ("Edit and Back to dues")',
 today:{what:'Details opens with a facts caption and ends with Back to list; the amount field has three helper lines.',draw:()=>pair(phone(details2(),{push:'Due details'}),phone(editor2(),{push:'Edit due',footer:sticky('Cancel','Save changes')}),'Details','Editor')},
 options:[
 {key:'A',name:'Plainer, fewer captions',rec:true,what:'PHP and Asia/Manila are stated once, in Settings. Dues and Details lose their fact captions, the amount keeps one hint plus the preview, and Details drops Back to list.',
  pros:['Content moves up','Each caption helps the next step'],cons:['Some wording to agree (see the plan\'s rewrite table)'],
  draw:()=>pair(phone(details2({cap:false,actions:btn('Mark as paid','primary')+btn('Edit due','secondary')}),{push:'Due details'}),phone(editor2({hints:['Required for Bill.','₱1,699.00'],typeHint:''}),{push:'Edit due',footer:sticky('Cancel','Save changes')}),'Details','Editor')},
 {key:'B',name:'No captions at all',what:'Every caption and helper line goes except errors; the amount preview stays.',
  pros:['The cleanest pages'],cons:['Loses "Optional for Task" and the total\'s scope','Errors carry all the guidance'],
  draw:()=>pair(phone(details2({cap:false,actions:btn('Mark as paid','primary')+btn('Edit due','secondary')}),{push:'Due details'}),phone(editor2({cap:false,hints:['₱1,699.00'],typeHint:''}),{push:'Edit due',footer:sticky('Cancel','Save changes')}),'Details','Editor')},
 {key:'C',name:'Keep',what:'Captions stay as they are.',pros:['No change'],cons:['Less room for dues'],same:true,draw:()=>phone(details2(),{push:'Due details'})}
 ]},
{id:'UX27',rank:11,wave:9,title:'Where Delete lives',score:[2,1,1],effort:'—',
 finding:'Delete is reachable only through Details → Edit due → the "Delete" text in the editor\'s app bar.',
 rule:'None for A; V1.3 soft-delete spec and PRD F01 for B or C',
 today:{what:'Details → Edit due → Delete in the app bar; Undo follows for 5 seconds.',draw:()=>pair(phone(details2({actions:btn('Mark as paid','primary')+btn('Edit due'+tap(2),'secondary')+btn('Back to list','secondary')}),{push:'Due details'}),phone(editor2(),{push:'Edit due',action:'Delete'+tap(3),footer:sticky('Cancel','Save changes')}),'Details (tap 1 opened it)','Editor')},
 options:[
 {key:'A',name:'Keep as is',rec:true,what:'Delete stays in the editor; Undo covers mistakes and Details keeps one primary action.',
  pros:['No new destructive button','No work'],cons:['Three taps to delete'],same:true,draw:()=>phone(editor2(),{push:'Edit due',action:'Delete',footer:sticky('Cancel','Save changes')})},
 {key:'B',name:'Delete on Details',what:'A quiet red "Delete due" at the bottom of Details, with the same confirmation and Undo.',
  pros:['Two taps to delete','Easy to find'],cons:['A destructive control near Mark as paid'],
  draw:()=>phone(details2({actions:btn('Mark as paid','primary')+btn('Edit due','secondary')+btn('Back to list','secondary')+'<span class="m-danger-link">Delete due</span>'}),{push:'Due details'})},
 {key:'C',name:'Long-press a row',what:'Holding a row in a list opens a menu with Delete due.',
  pros:['Fast for people who know it'],cons:['Hidden: nothing shows the gesture','Needs a separate TalkBack action'],
  draw:()=>phone(dues2(),{overlay:'<div class="m-dim"><div class="m-sheet"><b>Rent</b><i class="m-danger">Delete due</i><i>Cancel</i></div></div>'})}
 ]}
];
const WAVES2={6:'Wave 6 · never miss a payment',7:'Wave 7 · more dues, plainer words',8:'Wave 8 · protect data and typing',9:'Wave 9 · small'};

/* ---- Round 4 drawings (docs/delivery/UX-REVIEW-2026-12-14.md): the app as built on branch
   calendar-perf-glass-nav (0f725df), with no Add caption. Sample date Monday 14 Dec 2026, paydays 15
   and 30. Close-ups (.m-crop) are drawn at actual size, 1 dp = 1 CSS px, in the app's own Plus Jakarta
   Sans, so digit widths, strokes and line breaks follow the phone closely (the browser's line breaking
   is close to Android's, not identical). ---- */
const GLYPH={ // 24-unit paths from src/DueDateChecker.App/Pages/Glyph.cs, plus proposals marked below
  bell:'M6 9A6 6 0 0 1 18 9C18 16 21 16 21 18H3C3 16 6 16 6 9M10 21H14',next:'M9 6L15 12L9 18',
  check:'M5 12L9 16L19 6',plus:'M12 5V19M5 12H19',minus:'M5 12H19',
  repeat:'M17 2L21 6L17 10M3 11V8A2 2 0 0 1 5 6H21M7 22L3 18L7 14M21 13V16A2 2 0 0 1 19 18H3',
  calendar:'M6 5H18A3 3 0 0 1 21 8V18A3 3 0 0 1 18 21H6A3 3 0 0 1 3 18V8A3 3 0 0 1 6 5ZM7 3V7M17 3V7M3 10H21M8 14H10M14 14H16M8 17H10',
  bill:'M6 3H18V21L15 19L12 21L9 19L6 21ZM9 7H15M9 11H15M9 15H12',
  task:'M8 4H16A4 4 0 0 1 20 8V16A4 4 0 0 1 16 20H8A4 4 0 0 1 4 16V8A4 4 0 0 1 8 4ZM8 12L11 15L16 9',
  subscription:'M12 3L20 8V16L12 21L4 16V8ZM4 8L12 13L20 8M12 13V21',
  other:'M9 4H15A5 5 0 0 1 20 9V15A5 5 0 0 1 15 20H9A5 5 0 0 1 4 15V9A5 5 0 0 1 9 4ZM8 12H16M12 8V16',
  // Proposed (UX42/UX47/UX53): disclosure chevrons, an alert mark and a wider Bill.
  down:'M6 9L12 15L18 9',up:'M6 15L12 9L18 15',alert:'M12 5V13M12 18.5V19',
  billWide:'M4 3H20V21L16 19L12 21L8 19L4 21ZM8 7H16M8 11H16M8 15H13',
  // Approximations of the bar drawables (Resources/Images/nav_*.svg), for UX54 only.
  dash:'M4 4H10V14H4ZM14 4H20V9H14ZM14 13H20V20H14ZM4 18H10V20H4Z',dues:'M6 3H18V21H6ZM9 8H15M9 12H15M9 16H13',
  gear:'M12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8ZM12 2V5M12 19V22M2 12H5M19 12H22'};
const svg=(k,size=24,stroke=1.8)=>`<svg class="n-ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPH[k]}"/></svg>`;
const icoNow=(k,s)=>svg(k,s);                        // today: 1.8 units, so the stroke shrinks with the icon
const icoFixed=(k,s)=>svg(k,s,+(2*24/s).toFixed(3)); // proposed: 2 dp at every size
const crop=(body,{dark=false,cls='',label='Actual size'}={})=>`<div class="m-phone m-crop${dark?' m-dark':''}${cls?' '+cls:''}" aria-hidden="true"><span class="n-scale">${label}</span>${body}</div>`;
const lbl=t=>`<span class="n-lbl">${t}</span>`;
const say=t=>`<p class="n-say">${t}</p>`;
const ST4={overdue:['!','Overdue'],today:['●','Due today'],upcoming:['○','Upcoming'],paid:['✓','Paid']};
const drawnMark=s=>s==='today'?'<svg class="n-ico" width="12" height="12" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>'
  :s==='upcoming'?'<svg class="n-ico" width="12" height="12" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="3.5"/></svg>'
  :s==='overdue'?`<svg class="n-ico" width="4" height="12" viewBox="8 0 8 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="${GLYPH.alert}"/></svg>` // narrow box: no gap beside the bar
  :svg('check',12,4);
const nStatus=(s,drawn=false)=>`<span class="n-status n-${s}">${drawn?drawnMark(s):`<i>${ST4[s][0]}</i>`}${ST4[s][1]}</span>`;
const nRow=(t,meta,amt,s,{pressed=false,chevron=false,glyph='bill',ico=icoNow}={})=>`<div class="n-row${pressed?' n-pressed':''}${chevron?' n-chev':''}"><span class="n-circle">${ico(glyph,20)}</span><span class="n-main"><b>${t}</b><small>${meta}</small></span><span class="n-end"><b class="n-amt${amt==='No amount'?' n-absent':''}">${amt}</b>${nStatus(s)}</span>${chevron?`<span class="n-chevron">${icoNow('next',16)}</span>`:''}</div>`;
const nCounters=({cls=''}={})=>`<div class="n-counters ${cls}">${[['2','Overdue','overdue'],['1','Today','today'],['8/15','Paid','paid']].map(([n,l,s])=>`<span class="n-counter"><b class="n-${s}">${n}</b><small>${l}</small></span>`).join('')}</div>`;
const nSettingsRow=(cls='')=>`<div class="n-card ${cls}">${icoNow('bell',24)}<span><b>Reminders</b><small>Off</small></span>${icoNow('next',24)}</div>`;

// Phone-level drawings of today's pages (scaled; no Add caption since 2026-12-14).
const phone4=(body,o={})=>phone(body,o); // the as-built bar, Add caption included (restored 2026-12-14)
const root4=`<div class="m-brandrow"><div class="m-brand"><span class="m-logo">✓</span>duewise</div><span class="m-bell">${svg('bell',11)}</span></div>`;
const S4={overdue:'! Overdue',today:'● Due today',upcoming:'○ Upcoming',paid:'✓ Paid'};
const row4=(t,meta,a,s)=>`<div class="m-row"><div class="m-row-main"><b>${esc(t)}</b><small>${esc(meta)}</small></div><div class="m-row-end"><span class="m-amt${a==='No amount'?' m-absent':''}">${esc(a)}</span><span class="m-sline m-s-${s}">${S4[s]}</span></div></div>`;
const counters4='<div class="m-counters"><span><b class="m-red">2</b>Overdue</span><span><b class="m-amber">1</b>Today</span><span><b class="m-green">8/15</b>Paid</span></div>';
const attention4=`<div class="m-sechead"><b>Needs attention</b><u>All dues ›</u></div>`+row4('Water bill','10 Dec · Bill','₱850.00','overdue')+row4('Rent','12 Dec · Bill · Monthly','₱12,000.00','overdue')+row4('Renew passport','14 Dec · Task','No amount','today');
const summary4=`<div class="m-summary"><small class="m-label">Before payday · 15 Dec</small><b class="m-hero">₱12,850.00</b><small class="m-meta">3 unpaid · ₱12,850.00 overdue included</small><span class="m-next"><small>14 Dec</small><u>Renew passport →</u></span></div>`;
function dash4({top='tagline',loading=false,progress=false}={}){
  const head=top==='tagline'?heading('A clear plan for today.','Monday, 14 Dec 2026')
    :top==='small'?'<div class="m-heading m-compact"><b>A clear plan for today.</b><small>Monday, 14 Dec 2026</small></div>'
    :'<small class="m-meta">Monday, 14 Dec 2026</small><span class="m-overdue-line">! 2 overdue · ₱12,850.00 <span>›</span></span>';
  return root4+(progress?'<span class="m-progress"></span>':'')+head+(loading?'<span class="m-loading"><span class="m-spin"></span>Loading your dashboard…</span>':'')+summary4+counters4+attention4;
}
const facts4='<div class="m-facts"><span><small>Due date</small>10 Dec 2026</span><span><small>Due type</small>Bill</span><span><small>Category</small>Water</span><span><small>Currency / timezone</small>PHP / Asia/Manila</span></div>';
const details4=({payTop=false}={})=>`<span class="m-tcircle">${svg('bill',11)}</span><b class="m-title">Water bill</b><b class="m-hero">₱850.00</b>${badge('overdue')}${payTop?btn('✓ Mark as paid','primary m-start'):''}${facts4}${payTop?'':btn('✓ Mark as paid','primary m-start')}<div class="m-card"><b>Notes</b><small>No notes.</small></div>`;
const settings4=()=>root4+heading('Make it feel like you.','A few preferences. A clearer routine.')+`<div class="m-card"><b>Appearance</b><small>System follows your device. Save to apply.</small>${seg(['System','Light','Dark'],'System')}</div><div class="m-card"><b>Start of week</b>${seg(['Monday','Sunday'],'Monday')}</div><div class="m-card"><b>Paydays</b><small>First 15 · Second 30</small></div>`;
const saveBar4=state=>state==='always'?`<div class="m-footer m-end">${btn('✓ Save','primary')}</div>`
  :`<div class="m-footer m-unsaved"><small>${state==='clean'?'No changes':'Unsaved changes'}</small>${btn('✓ Save',state==='clean'?'primary m-off':'primary')}</div>`;
const editor4=()=>field('What is due?','Water bill')+'<span class="m-toggle-row"><b>Type: Bill</b><u class="m-link">Change</u></span>'+field('Amount (PHP)','850')+field('Due date','10 Dec 2026');
const DELETE_NOW='Delete “Water bill”? It will be removed from your dues list. You cannot undo this in the app.';
const dialog4=themed=>`<div class="m-dim"><div class="m-dialog ${themed?'m-themed':'m-native'}"><b>Delete due?</b><small>${themed?'Delete “Water bill”? It leaves your dues list. You can undo right after.':DELETE_NOW}</small><span class="m-dialog-actions"><i>Cancel</i><i${themed?' class="m-danger"':''}>Delete</i></span></div></div>`;
const sheet4=themed=>`<div class="m-dim"><div class="m-dialog ${themed?'m-themed':'m-native'}"><b>Due type</b>${['Bill','Subscription','Task','Other'].map(t=>`<span class="m-opt${themed&&t==='Bill'?' on':''}">${t}${themed&&t==='Bill'?svg('check',10,3):''}</span>`).join('')}<span class="m-dialog-actions"><i>Cancel</i></span></div></div>`;
const duesEmpty4=cta=>root4+heading('Your dues.','Date order · all active saved dues')+field('Find by title','Search a bill or task',{placeholder:true})+`<div class="m-card m-empty"><span class="m-logo m-logo-big">✓</span><b>Room for your first due.</b><small>${cta?'No dues yet. Add a bill, subscription or task.':'No dues yet. Tap Add in the bottom bar to add a bill, subscription or task.'}</small>${cta?btn('Add a due','primary'):''}</div>`;

// Close-up builders.
const edges4=mode=>crop(lbl('Counters and a settings row on the page')+nCounters({cls:mode==='none'?'':'n-strong'})+nSettingsRow(mode==='none'?'':'n-strong')+`<div class="${mode==='all'?'n-strong-div':''}">${nRow('Internet','16 Dec · Bill','₱1,699.00','upcoming')}</div>`+say(mode==='none'?'Card edge 1.57:1 on white, 1.48:1 on the page':mode==='tap'?'Tappable cards 3.38:1; list dividers stay hairline':'Every edge and divider 3.38:1'));
const AMTS=['₱1,111.00','₱850.00','₱12,000.00','₱8,888.00','₱149.00'];
const digits4=(rows,hero)=>crop(lbl('Row amounts, end-aligned')+`<div class="n-col ${rows}">${AMTS.map(a=>`<span>${a}</span>`).join('')}</div>`+lbl('Hero, before and after a payment')+`<b class="n-hero ${hero}">₱12,850.00</b><b class="n-hero ${hero}">₱11,111.00</b>`);
const focus4=(mode,dark)=>crop(lbl('Save, focused')+`<span class="n-btn ${mode}">Save</span>`+lbl('Selected chip, focused')+`<span class="n-chip on ${mode}">Overdue</span>`,{dark});
const icons4=(ico,typed)=>crop(`<div class="n-icons">${[24,20,14].map(s=>`<span>${ico('bell',s)}${ico('calendar',s)}${ico('repeat',s)}<small>${s} dp icon · ${ico===icoNow?(1.8*s/24).toFixed(2):'2.00'} dp line</small></span>`).join('')}</div>`+say('Bar icons: 2 dp')
  +`<span class="n-btn">${typed?'✓&nbsp; Save':icoFixed('check',20)+'Save'}</span><div class="n-inline">${nStatus('paid',!typed)}${nStatus('overdue',!typed)}</div>`);
// mode: 'now' (today), 'full' (A: press, motion and haptic) or 'press' (B: stronger press only).
const press4=mode=>crop(`<div class="n-pair"><span>${lbl('At rest')}<span class="n-btn">Save</span></span><span>${lbl('Pressed')}<span class="n-btn ${mode==='now'?'n-op90':'n-op75'}">Save</span></span></div>`
  +lbl('Repeat row, tapped')+`<div class="n-disc"><b>Repeat</b><small>Monthly</small>${mode==='full'?`<span class="n-turn">${icoNow('up',20)}<em>160 ms</em></span>`:icoNow('minus',20)}</div>`
  +say(mode==='full'?'Pressed 75%; the chevron turns and the row opens over 160 ms (cut with reduced motion); a short confirm haptic on Mark as paid'
    :mode==='press'?'Pressed 75%; the row still opens at once; no haptic':'Pressed 90%; the row opens at once; no haptic anywhere'));
const spacing4=fix=>crop(`<div class="${fix?'n-g-4':'n-g-now'}">${nRow('Rent','12 Dec · Bill · Monthly','₱12,000.00','overdue')}<div class="n-stack"><b>Start of week</b><small>Your dates stay in Asia/Manila.</small><div class="n-seg"><i class="on">Monday</i><i>Sunday</i></div></div></div>`
  +say(fix?'Row: top 16 · columns 12 · lines 4. Card: gaps 8. Page sections 20 everywhere':'Row: top 14 · columns 14 · lines 3. Card: gaps 10. Page sections 16 or 20'));
const SPEC_NOW=[[34,'₱12,850.00',1],[26,'Page heading',0],[22,'duewise',1],[20,'Card heading',0],[17,'Due details',1],[16,'Body text',0],[15,'Type: Bill',1],[14,'Supporting',0],[13,'Overdue',1],[12,'Caption',0],[10,'1 due',1]];
const SPEC_NEW=[[34,'₱12,850.00 amount',0],[26,'Page heading',0],[20,'Card heading',0],[16,'Body, titles, Type row',0],[14,'Supporting',0],[12,'Caption, status, chips',0]];
const type4=(spec,count)=>crop(`<div class="n-spec">${spec.map(([s,t,off])=>`<span class="${off?'n-off':''}"><b class="t${s}">${t}</b><i>${s}${off?' · off scale':''}</i></span>`).join('')}</div>`+lbl('Calendar day')+`<div class="n-inline">${['12','13','14'].map((d,i)=>`<span class="n-day${i===2?' on':''}"><b>${d}</b><small class="t${count}">${i===1?'':'1 due'}</small></span>`).join('')}</div>`);
const disclosure4=fix=>crop(`<div class="n-disc"><b>Repeat</b><small>Monthly</small>${icoNow(fix?'down':'plus',20)}</div><div class="n-disc"><b>Notes</b><small>Empty</small>${icoNow(fix?'down':'plus',20)}</div><div class="n-disc"><b>Notification readiness &amp; privacy</b><small></small>${icoNow(fix?'up':'minus',20)}</div>`
  +lbl('Pickers')+`<div class="n-field"><span>Type · All</span>${icoNow(fix?'down':'next',20)}</div><div class="n-field"><span>First payday · 15</span>${fix?icoNow('down',20):''}</div>`);
// Measured in the app font: at 100% no page heading wraps in a 320 dp column (the widest is 272 dp);
// at 130% "A clear plan for today." is 353 dp and "Make it feel like you." 327 dp; at 200% card headings wrap.
const balance4=bal=>crop(lbl('320 dp column · 130% text')+['A clear plan for today.','Make it feel like you.'].map(t=>`<div class="n-h1 n-130${bal?' n-balance':''}">${t}</div>`).join('')+lbl('200% text')+`<div class="n-h2 n-200${bal?' n-balance':''}">Nothing matches just yet.</div>`,{cls:'m-wide'});
const radius4=fix=>crop(lbl('Category row corner, 3× zoom: card outline (ink) and pressed tint (orange)')+`<div class="n-corner"><div class="n-cat"><span class="n-press ${fix?'r14':'r12'}"></span></div></div>`
  +lbl(`Status badge at 200% text · about 47 dp tall · radius ${fix?'half the height':'16'}`)+`<span class="n-badge n-big ${fix?'rpill':'r16'}">! Overdue</span>`
  +lbl('Radii in use')+`<div class="n-radii">${(fix?[['Chip',10],['Counter',14],['Fold row',14],['Card',14],['Badge','pill']]:[['Chip',9],['Counter',11],['Fold row',12],['Card',14],['Badge',16]]).map(([n,r])=>`<span class="n-rs r${r}">${n}<small>${r}</small></span>`).join('')}</div>`);
const roles4=fix=>crop(`<div class="n-brand"><span class="n-mark">${svg('check',18,3)}</span>duewise</div><span class="n-btn">Mark as paid</span><div class="n-inline"><span class="n-chip on">Overdue</span><span class="n-link${fix?' n-soft':''}">All dues ›</span></div><div class="n-inline">${['bill','task','subscription'].map(k=>`<span class="n-circle${fix?' n-tint-soft':''}">${icoNow(k,20)}</span>`).join('')}</div><div class="n-seg${fix?' n-raised':''}"><i>System</i><i>Light</i><i class="on">Dark</i></div>`
  +say(fix?'Lime: the button, the selected chip, the bar. Links and icons step back; the selected segment rises. The brand tile waits for the brand owner.':'One lime for the button, chip, link, icons and focus; the selected segment sits darker than its track; the brand tile is 1.51:1 on the page'),{dark:true});
const optical4=fix=>crop(lbl('Type icons in 40 dp circles')+`<div class="n-inline">${['bill','task','subscription','other'].map(k=>`<span class="n-circle">${icoNow(fix&&k==='bill'?'billWide':k,20)}</span>`).join('')}</div>`
  +lbl('Status marks')+`<div class="n-inline n-wrap">${['overdue','today','upcoming','paid'].map(s=>nStatus(s,fix)).join('')}</div>`+lbl('Counters')+nCounters({cls:fix?'n-baseline':''}));
const bar4=(shadow,note)=>crop(`<div class="n-bar${shadow?' n-shadow':''}"><span class="n-on"><i>${svg('dash',24,2)}</i>Dashboard</span><span>${svg('calendar',24,2)}Calendar</span><span></span><span>${svg('dues',24,2)}Dues</span><span>${svg('gear',24,2)}Settings</span><b class="n-disc56">${svg('plus',24,2.2)}</b></div>`+say(note),{cls:'m-wide'});

const D4=[
{id:'UX36',rank:1,wave:10,title:'No loading flash on return',score:[3,3,2],effort:'S',
 finding:'Dashboard and Dues reload each time they appear and show "Loading…" while they do, so every return pushes the page down and lets it jump back. Calendar had the same cause and was fixed on 14 Dec.',
 rule:'None (DESIGN skeleton loaders already ask for a 150 ms delay)',
 today:{what:'Back on Dashboard, the loading row drops in above the figure, then disappears and the page jumps back up. Dues does the same.',
  draw:()=>pair(phone4(dash4({loading:true}),{active:'dashboard'}),phone4(dash4(),{active:'dashboard'}),'Tap Dashboard: the page drops','A moment later it jumps back')},
 options:[
 {key:'A',name:'Loading row on first load only',rec:true,what:'The loading row shows only before the first successful load and on Retry after an error. Later visits keep the page in place and update what changed.',
  pros:['Same fix and tests as Calendar','Nothing moves on a tab switch'],cons:['A change made elsewhere appears without a signal'],
  draw:()=>pair(phone4(dash4({loading:true}),{active:'dashboard'}),phone4(dash4(),{active:'dashboard'}),'First open only','Every return after that')},
 {key:'B',name:'Thin progress line after a delay',what:'Reloads draw a 2 dp line under the header, only when loading takes longer than 150 ms. The content never moves.',
  pros:['Shows that a refresh happens'],cons:['More code for loads that take milliseconds','Rarely seen at all'],
  draw:()=>phone4(dash4({progress:true}),{active:'dashboard'})}
 ]},
{id:'UX37',rank:2,wave:10,title:'Rows that respond to a tap',score:[3,3,2],effort:'S',
 finding:'Dashboard rows and Settings → Reminders are tap gestures on a layout, not buttons: pressing them changes nothing and TalkBack does not say "button". Dues rows define a selected tint that likely never shows. Counters and header icons already use a native button laid over the drawing.',
 rule:'DESIGN §7 universal state contract (pressed)',
 today:{what:'At rest and pressed look the same, and TalkBack reads the row without "button".',
  draw:()=>crop(lbl('At rest')+nRow('Rent','12 Dec · Bill · Monthly','₱12,000.00','overdue')+lbl('Pressed')+nRow('Rent','12 Dec · Bill · Monthly','₱12,000.00','overdue')+say('TalkBack: the row’s description, no “button”'))},
 options:[
 {key:'A',name:'Native button over each row',rec:true,what:'A transparent button covers each Dashboard row and the Settings Reminders row, like the counters. Pressing tints the row and TalkBack adds "button". Dues rows get their selected tint back.',
  pros:['Feedback where the finger is','Correct role for TalkBack and switch access','Reuses a tested pattern'],cons:['One more view per row'],
  draw:()=>crop(lbl('At rest')+nRow('Rent','12 Dec · Bill · Monthly','₱12,000.00','overdue')+lbl('Pressed')+nRow('Rent','12 Dec · Bill · Monthly','₱12,000.00','overdue',{pressed:true})+say('TalkBack: the row’s description, then “button”'))},
 {key:'B',name:'Chevron on each row',what:'Rows gain a › at the end to show they open. Pressing still changes nothing.',
  pros:['A visible sign that rows open'],cons:['No feedback and no button role','Crowds the amount column'],
  draw:()=>crop(lbl('At rest and pressed')+nRow('Rent','12 Dec · Bill','₱12,000.00','overdue',{chevron:true})+nRow('Internet','16 Dec · Bill','₱1,699.00','upcoming',{chevron:true}))},
 {key:'C',name:'Keep',same:true,what:'Rows stay tap gestures without feedback.',pros:['No work'],cons:['A tap can feel unregistered'],
  draw:()=>crop(nRow('Rent','12 Dec · Bill · Monthly','₱12,000.00','overdue'))}
 ]},
{id:'UX38',rank:3,wave:11,title:'Card edges you can see',score:[2,3,2],effort:'S',
 finding:'In light mode the card border (#C9D0CC) is 1.57:1 on white and 1.48:1 on the page, and a white card on the page is 1.06:1. For counters, the Settings Reminders row and category rows, the edge is the only sign of a control: below the 3:1 WCAG asks for, and easy to lose outdoors. Dark mode passes (3.10:1).',
 rule:'DESIGN §3 colour tokens (border)',
 today:{what:'Tappable cards are faint outlines on an almost-white page.',draw:()=>edges4('none')},
 options:[
 {key:'A',name:'Stronger edge on tappable cards',rec:true,what:'A new borderStrong token (#848E88, 3.38:1 on white) outlines counters, settings rows and category rows. List dividers and plain cards keep the hairline.',
  pros:['Controls read as controls','Lists stay light'],cons:['A second border colour to keep apart'],draw:()=>edges4('tap')},
 {key:'B',name:'Darker border everywhere',what:'The border token itself becomes #848E88, so every card edge and divider darkens.',
  pros:['One token, one change'],cons:['Lists of rows get busy','Heavier look overall'],draw:()=>edges4('all')},
 {key:'C',name:'Keep',same:true,what:'Edges stay as they are.',pros:['The softest look'],cons:['Fails non-text contrast for tappable cards'],draw:()=>edges4('none')}
 ]},
{id:'UX39',rank:4,wave:10,title:'Digits that line up',score:[3,3,1],effort:'S',
 finding:'Plus Jakarta Sans draws proportional digits by default: a "1" is 392 units wide and a "0" is 716. End-aligned amounts do not line up, the hero changes width when it updates, and counters and calendar numbers shift. All four bundled weights include tabular figures (tnum), so this is a setting, not a new font.',
 rule:'DESIGN §4 typography (no figure rule today)',
 today:{what:'Proportional digits: the decimal points wander and "₱11,111.00" is much narrower than "₱12,850.00".',draw:()=>digits4('n-pnum','n-pnum')},
 options:[
 {key:'A',name:'Tabular figures for every number',rec:true,what:'Amounts, counters, calendar days, dates in facts and times use tabular figures (one Android text setting on the styles that show numbers).',
  pros:['Decimal points line up','Numbers keep their width when they change'],cons:['"1" gets more air around it'],draw:()=>digits4('n-tnum','n-tnum')},
 {key:'B',name:'Tabular in lists only',what:'Rows, counters and the calendar use tabular figures; the big hero keeps proportional digits for its look.',
  pros:['Lists line up','The hero keeps its tighter shape'],cons:['The hero still changes width'],draw:()=>digits4('n-tnum','n-pnum')}
 ]},
{id:'UX40',rank:5,wave:11,title:'A focus ring you can see',score:[1,3,3],effort:'M',
 finding:'The Focus colour equals Primary in both themes, and the focused state draws a 3 dp border in Focus on a button filled with Primary. The ring is the colour of the fill, so keyboard, D-pad and switch users cannot see which button is focused. Selected filter chips have the same problem.',
 rule:'DESIGN §3 focus token; §7 universal state contract ("buttons get an outer ring")',
 today:{what:'Both buttons are focused; nothing shows it.',draw:()=>pair(focus4('n-focus-in',false),focus4('n-focus-in',true),'Light','Dark')},
 options:[
 {key:'A',name:'Outer ring with a gap',rec:true,what:'A 2 dp gap in the page colour, then a 2 dp ring in Focus, drawn outside the control, as DESIGN describes. Brand colours stay.',
  pros:['Visible on any fill, both themes','No new colour'],cons:['Needs an Android drawable for the focused state'],draw:()=>pair(focus4('n-focus-out',false),focus4('n-focus-out',true),'Light','Dark')},
 {key:'B',name:'Separate focus colour',what:'Focus gets its own colour, blue in both themes, drawn as an outer ring.',
  pros:['Unmistakable'],cons:['A colour outside the brand palette'],draw:()=>pair(focus4('n-focus-blue',false),focus4('n-focus-blue',true),'Light','Dark')}
 ]},
{id:'UX41',rank:6,wave:12,title:'Dashboard leads with what matters',score:[3,3,1],effort:'M',
 finding:'Dashboard opens with the tagline "A clear plan for today." in 26 bold before the payday figure. The overdue count, the most urgent fact, is the smallest thing on the page (16 sp in the first of three equal counters), and nothing at the top changes when dues are overdue.',
 rule:'DESIGN Home / dashboard (as built)',
 today:{what:'Tagline, date, then the figure; the 2 overdue dues show only in a small counter.',draw:()=>phone4(dash4(),{active:'dashboard'})},
 options:[
 {key:'A',name:'Overdue first when there is any',rec:true,what:'The tagline goes; the date stays as a small line. When dues are overdue, a red row "! 2 overdue · ₱12,850.00 ›" leads the page and opens the overdue dues. Otherwise the payday figure leads.',
  pros:['The urgent fact is the first thing read','More of the page for dues'],cons:['Loses the brand voice line'],draw:()=>phone4(dash4({top:'overdue'}),{active:'dashboard'})},
 {key:'B',name:'Smaller tagline only',what:'The tagline drops to a small heading; the order stays.',
  pros:['Keeps the voice'],cons:['Overdue is still the smallest signal'],draw:()=>phone4(dash4({top:'small'}),{active:'dashboard'})},
 {key:'C',name:'Keep',same:true,what:'The tagline leads, as today.',pros:['No change'],cons:['The urgent fact stays small'],draw:()=>phone4(dash4(),{active:'dashboard'})}
 ]},
{id:'UX42',rank:7,wave:10,title:'Even icon lines, drawn checks',score:[3,3,1],effort:'S',
 finding:'In-page icons scale a 1.8-unit line with their size: 1.8 dp at 24, 1.5 at 20 and 1.05 at 14, while bar icons are 2 dp. "✓ Save", "✓ Mark as paid" and the Paid status use a typed ✓, which Plus Jakarta Sans does not contain, so it comes from a fallback font with another weight and baseline. Settings and Reminders put ✓ on Save; the editor does not.',
 rule:'DESIGN §6 iconography',
 today:{what:'The smaller the icon, the thinner its line; the checks are typed characters from another font.',draw:()=>icons4(icoNow,true)},
 options:[
 {key:'A',name:'2 dp lines and drawn checks',rec:true,what:'Every in-page icon draws a 2 dp line at any size, matching the bar. Checks and status marks are drawn icons, not characters, and Save uses the same check everywhere (or nowhere).',
  pros:['One consistent weight','Marks sit on the text baseline'],cons:['14 dp icons look a little bolder'],draw:()=>icons4(icoFixed,false)},
 {key:'B',name:'Even lines, keep typed marks',what:'Icons get the constant 2 dp line; ✓ ! ● ○ stay typed characters.',
  pros:['Smaller change'],cons:['The ✓ still comes from another font'],draw:()=>icons4(icoFixed,true)}
 ]},
{id:'UX43',rank:8,wave:11,title:'Presses and changes you can feel',score:[3,3,1],effort:'M',
 finding:'Filled buttons dim to 90% when pressed, which is hard to see; overlay, counter and link buttons have no pressed state of their own (an Android ripple may show; verify). Disclosure rows, chips, segments and Mark as paid change instantly, with no 160 ms transition and no haptic. The glass tab bar motion proposal (GQ1–GQ4) is separate.',
 rule:'DESIGN §9 interaction and motion',
 today:{what:'Pressed is 90% opacity; the Repeat row opens at once and swaps + for −.',draw:()=>press4('now')},
 options:[
 {key:'A',name:'Visible press and short transitions',rec:true,what:'Pressed drops to 75% (or the Material ripple on every button). Disclosure chevrons turn and rows open over 160 ms, cut with reduced motion. Mark as paid gives a short confirm haptic where Android supports it and the user allows it.',
  pros:['Every tap answers','Motion explains what opened'],cons:['Needs a DESIGN §9 change','Haptics to test on the phone'],draw:()=>press4('full')},
 {key:'B',name:'Stronger press only',what:'Pressed drops to 75%; everything else stays instant and silent.',
  pros:['Smallest change'],cons:['Disclosure still jumps'],draw:()=>press4('press')}
 ]},
{id:'UX44',rank:9,wave:11,title:'Spacing on the 4-unit grid',score:[3,3,1],effort:'S',
 finding:'About 40 of some 140 spacing values in the page markup leave the 4-unit rhythm: 10 (17 times), 6 (10), 2 (6), 14, 11, 5 and 3. Page sections are 20 apart on Dashboard, Details and the editor, but 16 on Dues, Settings and Reminders.',
 rule:'DESIGN §5 base grid ("4-unit rhythm")',
 today:{what:'A due row and a settings card with today\'s values.',draw:()=>spacing4(false)},
 options:[
 {key:'A',name:'Snap to the grid',rec:true,what:'10 becomes 8 or 12, 6 becomes 4 or 8, 14 becomes 12 or 16, 2 and 3 become 4. Page sections are 20 apart on every root page.',
  pros:['Neighbouring pages feel the same','Easier to keep consistent'],cons:['Many small edits to review'],draw:()=>spacing4(true)},
 {key:'B',name:'Keep',same:true,what:'Values stay as they are.',pros:['No work'],cons:['Pages keep drifting apart'],draw:()=>spacing4(false)}
 ]},
{id:'UX45',rank:10,wave:11,title:'Fewer type sizes, none too small',score:[2,2,2],effort:'S',
 finding:'The scale is 26/20/16/14/12, but the app also uses 34, 22, 17, 15, 13 and 10. Captions are overridden to 14 on the counters. The calendar\'s "1 due" is 10 sp, below the 12 sp caption floor.',
 rule:'DESIGN §4 type scale',
 today:{what:'Eleven sizes; "1 due" at 10 sp.',draw:()=>type4(SPEC_NOW,10)},
 options:[
 {key:'A',name:'The scale plus a named amount',rec:true,what:'The 34 sp hero becomes a named amount size; 17 and 15 become 16, 13 becomes 12 or 14, and the calendar count becomes 12. The 22 sp wordmark stays as part of the logo.',
  pros:['Clear steps between levels','Calendar counts readable'],cons:['Status words and chips change size slightly'],draw:()=>type4(SPEC_NEW,12)},
 {key:'B',name:'Fix the calendar count only',what:'Only "1 due" grows to 12 sp.',pros:['The readability problem is fixed'],cons:['The scale keeps drifting'],draw:()=>type4(SPEC_NOW.map(x=>x[0]===10?[12,'1 due',0]:x),12)}
 ]},
{id:'UX46',rank:11,wave:11,title:'Empty states with an action',score:[3,1,2],effort:'S',
 finding:'The first-run cards on Dashboard and Dues say "Tap Add in the bottom bar" but have no button, though DESIGN\'s empty state asks for a 48 dp action. The category picker says "clear the search" with no button to do it.',
 rule:'DESIGN §7 empty states',
 today:{what:'A friendly card that points at the bar.',draw:()=>phone4(duesEmpty4(false))},
 options:[
 {key:'A',name:'"Add a due" in the card',rec:true,what:'The card gets a filled "Add a due" button that opens the same editor as the disc. The category picker\'s empty text gets "Clear search".',
  pros:['The next step is where the eye is','Matches DESIGN'],cons:['Two ways to Add on an empty screen'],draw:()=>phone4(duesEmpty4(true))},
 {key:'B',name:'Keep',same:true,what:'The disc stays the only Add.',pros:['One Add everywhere'],cons:['New users must find the disc'],draw:()=>phone4(duesEmpty4(false))}
 ]},
{id:'UX47',rank:12,wave:11,title:'Disclosure icons that say what happens',score:[3,2,1],effort:'S',
 finding:'Collapsible rows (Repeat, Notes, Notification readiness & privacy) use + and −, which read as "add". The Dues Type picker uses a right chevron, which means "opens a page", for a drop-down. Payday and reminder-time pickers have no sign at all.',
 rule:'DESIGN §7 text inputs and pickers',
 today:{what:'+ to open a row, › on a drop-down, nothing on a payday picker.',draw:()=>disclosure4(false)},
 options:[
 {key:'A',name:'Down chevrons',rec:true,what:'Collapsible rows show a down chevron that turns up when open. Every picker field ends in a down chevron; the date keeps its calendar icon.',
  pros:['The usual signs for "expands" and "choose"'],cons:['Notes loses its "add" hint'],draw:()=>disclosure4(true)},
 {key:'B',name:'Keep',same:true,what:'The + and › icons stay as they are.',pros:['No work'],cons:['+ keeps reading as "add"'],draw:()=>disclosure4(false)}
 ]},
{id:'UX48',rank:13,wave:10,title:'Balanced headings',score:[3,2,1],effort:'S',
 finding:'Labels use default line breaking. Measured in the app font, no page heading wraps at 100% text in a 320 dp column (a 360 dp phone). At 130%, "A clear plan for today." and "Make it feel like you." wrap with one word on the last line, and at 200% card headings such as "Nothing matches just yet." do too. Android can balance lines with one setting (break strategy "balanced").',
 rule:'DESIGN §4 typography',
 today:{what:'At 130% and 200% text the last line holds one word.',draw:()=>balance4(false)},
 options:[
 {key:'A',name:'Balance headings',rec:true,what:'Page and card headings and empty-state headlines use balanced breaking; body text keeps today\'s breaking.',
  pros:['Even lines, no lone word'],cons:['A heading can use the full width less'],draw:()=>balance4(true)},
 {key:'B',name:'Keep',same:true,what:'Default breaking everywhere.',pros:['No work'],cons:['Lone words at some widths'],draw:()=>balance4(false)}
 ]},
{id:'UX49',rank:14,wave:11,title:'Fewer radii, nested correctly',score:[3,2,1],effort:'S',
 finding:'Nine radii are in use (7, 9, 10, 11, 12, 14, 16, 22, 28) against three DESIGN tokens, and values 1 dp apart cannot be told apart. The segmented control nests correctly (10, padding 3, 7). A category row lays a radius-12 tint with no inset inside a radius-14 card, and the status "pill" is a fixed 16, so it stops being a pill when large text makes it taller.',
 rule:'DESIGN §5 radius tokens; §7 chips and badges',
 today:{what:'The pressed tint\'s corner pokes past the card\'s curve; the badge turns into a rounded box at 200% text.',draw:()=>radius4(false)},
 options:[
 {key:'A',name:'Four radii, inner = outer − padding',rec:true,what:'10 for controls inside hosts, 14 for cards, fields and buttons, 22 for the bar, and pills at half their height. A shape inside another uses the outer radius minus the padding.',
  pros:['Shapes nest cleanly','Fewer values to remember'],cons:['Chips and counters change shape slightly'],draw:()=>radius4(true)},
 {key:'B',name:'Keep',same:true,what:'The nine radii stay as they are.',pros:['No work'],cons:['Near-identical values keep multiplying'],draw:()=>radius4(false)}
 ]},
{id:'UX50',rank:15,wave:11,title:'One lime, fewer jobs (dark mode)',score:[2,3,1],effort:'M',
 finding:'In dark mode #D9F27E is Primary, Accent, Focus and Info at once: the filled button, links, the selected chip, selected segment text, type icons, the focus ring, the bar pill and the disc share it. The selected segment (#1C251A) is darker than its track (#2A3524), and the brand tile is 1.51:1 on the page.',
 rule:'DESIGN §3 dark palette; §2 brand mark rules',
 today:{what:'Lime everywhere; the selected segment looks pressed in.',draw:()=>roles4(false)},
 options:[
 {key:'A',name:'Lime for actions and selection',rec:true,what:'Lime stays on the filled button, the selected chip, the bar pill and the disc. Links use the soft light green already defined as HeroText, icon tints use secondary text, and the selected segment sits lighter than its track. The brand tile needs the brand owner, because outlining or recolouring the mark is not allowed.',
  pros:['The main action stands out again','Uses an existing unused token'],cons:['Links look less like the light theme\'s'],draw:()=>roles4(true)},
 {key:'B',name:'Keep',same:true,what:'Lime keeps all roles.',pros:['No change'],cons:['Action, selection and decoration look alike'],draw:()=>roles4(false)}
 ]},
{id:'UX51',rank:16,wave:11,title:'Dialogs in the app\'s style',score:[3,1,2],effort:'M',
 finding:'Discard, Delete and Import use Android\'s plain alert dialog and Type uses its list dialog: another font, another corner radius, Delete not in red, and no mark on the current type. The Delete dialog also says "You cannot undo this in the app" although "Due deleted." with Undo follows. The look is drawn approximately; verify on the phone.',
 rule:'DESIGN §7 dialogs; delete wording (V1.3 soft delete and UX06 Undo)',
 today:{what:'Android\'s default dialogs; the Delete text contradicts the Undo that follows.',draw:()=>pair(phone(editor4(),{push:'Edit due',action:'🗑',overlay:dialog4(false)}),phone(editor4(),{push:'Edit due',overlay:sheet4(false)}),'Delete','Due type')},
 options:[
 {key:'A',name:'Themed dialogs, true wording',rec:true,what:'A dialog theme gives every Android dialog the app\'s font and 14 dp corners, with Delete and Discard in red. The Type list marks the current type. The Delete text says Undo is available.',
  pros:['Dialogs look like the app','No false warning'],cons:['A theme to test in light and dark'],draw:()=>pair(phone(editor4(),{push:'Edit due',action:'🗑',overlay:dialog4(true)}),phone(editor4(),{push:'Edit due',overlay:sheet4(true)}),'Delete','Due type')},
 {key:'B',name:'Fix the wording only',what:'Dialogs keep Android\'s look; only the Delete text changes.',
  pros:['Smallest change','Removes the false warning'],cons:['Dialogs still look foreign'],draw:()=>phone(editor4(),{push:'Edit due',action:'🗑',overlay:dialog4(false).replace(DELETE_NOW,'Delete “Water bill”? It leaves your dues list. You can undo right after.')})}
 ]},
{id:'UX52',rank:17,wave:12,title:'Main actions where they belong',score:[3,2,1],effort:'M',
 finding:'In Details, "Mark as paid" comes after five fact rows and falls below the fold at 130% text and up. Settings\' "✓ Save" is always enabled, so nothing shows whether there is anything to save. A Dues search with no matches shows two "Reset filters" actions.',
 rule:'DESIGN Details and Settings screens; PRD F04 draft presentation (UX25 kept Save)',
 today:{what:'Mark as paid sits under the facts; Save looks the same with or without changes.',draw:()=>pair(phone(details4(),{push:'Due details',action:'✎'}),phone4(settings4(),{active:'settings',footer:saveBar4('always')}),'Details','Settings')},
 options:[
 {key:'A',name:'Action up top; Save when changed',rec:true,what:'Mark as paid moves directly under the status. Settings Save is dimmed with "No changes" until a preference changes, then reads "Unsaved changes". The link-style Reset filters hides while the no-match card shows its own.',
  pros:['The main action is in reach','Save says whether it is needed'],cons:['Changes the F04 Save presentation (needs PRD/DESIGN review)'],
  draw:()=>pair(phone(details4({payTop:true}),{push:'Due details',action:'✎'}),phone4(settings4(),{active:'settings',footer:saveBar4('clean')}),'Details','Settings, nothing changed')},
 {key:'B',name:'Details only',what:'Mark as paid moves up; Settings stays.',pros:['No PRD change'],cons:['Save still gives no state'],draw:()=>phone(details4({payTop:true}),{push:'Due details',action:'✎'})},
 {key:'C',name:'Keep',same:true,what:'Details and Settings stay as they are.',pros:['No change'],cons:['Mark as paid below the fold at large text'],draw:()=>phone(details4(),{push:'Due details',action:'✎'})}
 ]},
{id:'UX53',rank:18,wave:11,title:'Optically balanced icons and labels',score:[3,2,1],effort:'S',
 finding:'The Bill icon, the most common type, is 12 units wide against 16–18 for the other types, so in identical circles it looks smaller and lighter. Status marks are characters from two fonts and sit on different baselines. Counter numbers (16 bold) and labels (14) are centred rather than aligned on their baseline as DESIGN §4 asks.',
 rule:'DESIGN §4 (baseline alignment); §6 (optical adjustment ≤1 dp)',
 today:{what:'A slim Bill icon; marks from two fonts; counters centred.',draw:()=>optical4(false)},
 options:[
 {key:'A',name:'Balance icons and baselines',rec:true,what:'Bill widens to 16 units, status marks become drawn icons sized to the text, and counter numbers and labels share a baseline.',
  pros:['Types look equally weighted','Marks and words sit together'],cons:['Small icon redraw'],draw:()=>optical4(true)},
 {key:'B',name:'Keep',same:true,what:'Icons, marks and counters stay as they are.',pros:['No work'],cons:['Bill looks lighter than the rest'],draw:()=>optical4(false)}
 ]},
{id:'UX54',rank:19,wave:11,title:'Write down the shadows that ship',score:[1,2,1],effort:'S',
 finding:'DESIGN §5 says the elevation-6 shadow is used "only by the Add disc" and the bar relies on colour and a border. DESIGN §7 and the code give the bar card elevation 6 and the disc 12, which keeps it above the bar for touches. In dark mode the shadow is invisible, so the bar\'s 3.1:1 border does the work.',
 rule:'DESIGN §5 shadows; §7 bottom bar and Add disc',
 today:{what:'The bar floats on a soft shadow, the disc on a stronger one; DESIGN §5 says otherwise.',draw:()=>bar4(true,'Code: bar elevation 6, disc 12. DESIGN §5: only the disc, elevation 6.')},
 options:[
 {key:'A',name:'Record what ships',rec:true,same:true,what:'DESIGN §5 states the bar card at elevation 6 and the disc at 12, and why. Nothing on screen changes.',
  pros:['Docs match the app'],cons:['None'],draw:()=>bar4(true,'DESIGN and code: bar 6, disc 12 (stays above the bar for touches).')},
 {key:'B',name:'Flatten the bar',what:'The bar loses its shadow and relies on its border, as §5 says; the disc keeps its shadow.',
  pros:['Matches the old rule'],cons:['The floating bar loses its lift','Works against the glass bar proposal'],draw:()=>bar4(false,'Bar: border only. Disc: elevation 12.')}
 ]}
];
const WAVES4={10:'Wave 10 · feel and feedback',11:'Wave 11 · system tokens and styles',12:'Wave 12 · page decisions'};

/* ---- Round 5: the top five fixes from the 14 Dec Laws of UX audit (docs/delivery/UX-AUDIT-LAWS-2026-12-14.md,
   specs/ux-improvements-5). UX36, UX37 and UX38 are round 4's decisions shown again: `shared:'r4'` keeps
   one choice and one note for both rounds. Three things respond: the loading row replays, the fixed row
   tints while pressed, and UX57 has a real field to paste into (an accessible demo below the cards). ---- */
Object.assign(GLYPH,{back:'M15 6L9 12L15 18'});
const share=(id,rank,extra={})=>({...D4.find(x=>x.id===id),...extra,rank,shared:'r4'});
const liveRow=html=>html.replace('class="n-row','class="n-row n-live');
const ROW5=['Rent','12 Dec · Bill · Monthly','₱12,000.00','overdue'];
// UX56: dashed outlines are the tap areas, drawn at actual size.
function targets5(mode){
  const now=mode==='now',chipHit=now?44:48,chipLook=mode==='B'?32:chipHit,arrow=now?44:48,gap=now?4:8;
  const chips=['All','Overdue','Due today','Upcoming','Paid'].map((t,i)=>`<span class="n-hit" data-h="${chipHit}" style="height:${chipHit}px"><span class="n-chip${i===0?' on':''}" style="min-height:${chipLook}px;height:${chipLook}px">${t}</span></span>`).join('');
  const note={now:'Tap areas 44 dp. Month arrows 44 × 44 dp, 4 dp apart. DESIGN asks for 48 dp.',
    A:'Tap areas 48 dp, chips 4 dp taller. Month arrows 48 × 48 dp, 8 dp apart.',
    B:'Chips drawn 32 dp high inside a 48 dp tap area, as Material chips are. Month arrows 48 × 48 dp, 8 dp apart.'}[mode];
  return crop(lbl('Dues filters')+`<div class="n-chips">${chips}</div>`+lbl('Calendar month')
    +`<div class="n-month"><b>December 2026</b><span class="n-arrows" style="gap:${gap}px">${['back','next'].map(k=>`<span class="n-hit n-arrow" style="width:${arrow}px;height:${arrow}px">${icoNow(k,24)}</span>`).join('')}</span></div>`+say(note),{cls:'m-wide'});
}
// UX57: the Amount field as built and with each proposal.
const AMOUNT_ERR='Enter a valid PHP amount, for example 1250.50, within the supported range.';
const amount5=(value,{error='',note='',fix=''}={})=>crop(lbl('Add a due')+`<span class="n-flabel">Amount (PHP) <i>*</i></span><span class="n-field${error?' n-err':''}">${value}</span>`
  +(error?`<span class="n-error">${error}</span>`:'')+(fix?`<span class="n-fix">${fix}</span>`:'')+(note?say(note):''));
// The app's rule (DueEditViewModel.TryGetAmount): digits with an optional decimal part, rounded to centavos.
const strictAmount=t=>/^[0-9]+(?:\.[0-9]+)?$/.test(t)?Math.round(Number(t)*100)/100:null;
const peso=v=>'₱'+v.toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
function amountRules(raw){
  const t=String(raw??'').trim();
  if(!t)return {now:'Type or paste an amount.',A:'Type or paste an amount.',B:'Type or paste an amount.'};
  // Option A reuses the reviewed Essential-editor normalizer: a leading ₱ or PHP, and thousands commas.
  const now=strictAmount(t),norm=globalThis.DuewiseEssential?globalThis.DuewiseEssential.normalizeAmount(t):t,a=strictAmount(norm);
  return {now:now===null?`Refused: “${AMOUNT_ERR}”`:`Saved as ${peso(now)}`,
    A:a===null?`Refused: “${AMOUNT_ERR}”`:`${norm!==t?`Field shows ${norm}. `:''}Saved as ${peso(a)}`,
    B:now!==null?`Saved as ${peso(now)}`:a!==null?`Refused, with a fix: “Remove the ₱ sign and commas.” and a Use ${norm} button`:`Refused: “${AMOUNT_ERR}”`};
}
const SAMPLES5=['₱1,250.00','1,250','PHP 850','₱ 12,000','850.50','1 250'];
const amountOut=raw=>{const r=amountRules(raw);return [['Today',r.now],['A',r.A],['B',r.B]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');};
const amountDemo=()=>`<section class="dl-demo" aria-labelledby="dl-demo-title"><h4 id="dl-demo-title">Try it: paste or type an amount</h4>
  <label class="dl-demo-field" for="dl-amount">Amount (PHP)</label><input id="dl-amount" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" value="₱1,250.00">
  <div class="dl-demo-samples" role="group" aria-label="Sample amounts">${SAMPLES5.map(s=>`<button type="button" class="studio-secondary" data-dl-sample="${esc(s)}">${esc(s)}</button>`).join('')}</div>
  <dl id="dl-amount-out" class="dl-demo-out" aria-live="polite">${amountOut('₱1,250.00')}</dl></section>`;

const D5=[
share('UX36',1,{today:{what:'Every return to Dashboard (or Dues) drops the loading row in above the figure, then the page jumps back. The drawing replays it.',
  draw:()=>`<div class="m-pair m-single m-replay"><figure>${phone4(dash4({loading:true}),{active:'dashboard'})}<figcaption>Replays the jump on each return</figcaption></figure></div>`}}),
share('UX37',2,{today:{what:'Press and hold the row: nothing changes, and TalkBack reads it without “button”.',
  draw:()=>crop(lbl('Press and hold the row')+nRow(...ROW5)+say('No pressed state. TalkBack: the row’s description, no “button”'))},
 options:D4.find(x=>x.id==='UX37').options.map(o=>o.key!=='A'?o:{...o,draw:()=>crop(lbl('Press and hold the row')+liveRow(nRow(...ROW5))+say('Tints while pressed. TalkBack: the row’s description, then “button”'))})}),
share('UX38',3),
{id:'UX56',rank:4,wave:11,title:'Tap areas of 48 dp',score:[3,3,1],effort:'S',
 finding:'Filter chips, link buttons, counters and icon buttons have a 44 dp minimum (Styles.xaml), against DESIGN’s own rule of 48 dp for buttons, fields and calendar dates. Calendar’s previous and next arrows are 44 × 44 dp with 4 dp between them. The narrow day cells are the approved UX15 exception.',
 rule:'None if A or B (the code meets DESIGN); C changes DESIGN touch targets',
 today:{what:'Chips and month arrows have 44 dp tap areas; the arrows sit 4 dp apart.',draw:()=>targets5('now')},
 options:[
 {key:'A',name:'48 dp in the four styles',rec:true,what:'FilterChip, LinkButton, CounterButton and OverlayButton get a 48 dp minimum, and the month arrows become 48 × 48 dp, 8 dp apart. Chips look 4 dp taller.',
  pros:['Four values in one file','The code meets DESIGN and Android guidance'],cons:['Chip rows take 8 dp more when they wrap'],draw:()=>targets5('A')},
 {key:'B',name:'Smaller chips, 48 dp tap area',what:'Chips are drawn 32 dp high inside a 48 dp tap area, as Material filter chips are. Arrows as in A.',
  pros:['Lighter chip row','Meets 48 dp'],cons:['Needs a custom chip with an inset background','The visible chip is smaller than other controls'],draw:()=>targets5('B')},
 {key:'C',name:'Keep 44 and change DESIGN',same:true,what:'DESIGN’s rule changes to 44 dp (Apple’s size) to match the code.',
  pros:['No code change'],cons:['Below the Android 48 dp guidance','Arrows stay 4 dp apart'],draw:()=>targets5('now')}
 ]},
{id:'UX57',rank:5,wave:10,title:'Amounts pasted as they are written',score:[2,2,2],effort:'S',
 finding:'The Amount field accepts only digits with an optional decimal part. A value pasted from a bank or e-wallet message, such as “₱1,250.00”, or typed with a comma, is refused, although the message does give an example. The prototype editor already accepts a leading ₱ or PHP and thousands commas.',
 rule:'None (PRD amount rules keep exact centavos; this only reads the input more kindly)',
 today:{what:'Pasting “₱1,250.00” shows the error and keeps the field as pasted.',draw:()=>amount5('₱1,250.00',{error:AMOUNT_ERR,note:'Pasted from a bank message'})},
 options:[
 {key:'A',name:'Accept ₱, PHP and commas',rec:true,what:'A leading ₱ or PHP and thousands commas are removed before checking, and the field shows the plain number. Anything else ambiguous, such as “1 250”, is still refused with today’s message.',
  pros:['Paste just works','Same rule as the reviewed prototype editor','The saved value is unchanged: exact centavos'],cons:['One more rule to test'],
  draw:()=>amount5('1250.00',{note:'Pasted “₱1,250.00”. Saved as ₱1,250.00'})},
 {key:'B',name:'Refuse, but offer the fix',what:'Input stays strict. When the value would be valid without ₱, PHP or commas, the error says so and offers a button with the cleaned number.',
  pros:['Nothing is changed without the user seeing it'],cons:['Still an error and an extra tap for a common paste'],
  draw:()=>amount5('₱1,250.00',{error:'Remove the ₱ sign and commas.',fix:'Use 1250.00'})},
 {key:'C',name:'Keep',same:true,what:'Only digits and a decimal point are accepted.',pros:['No work'],cons:['Common pastes fail'],
  draw:()=>amount5('₱1,250.00',{error:AMOUNT_ERR})}
 ],demo:amountDemo}
];
/* ---- Round 6 (specs/distinctive-design): DG1–DG4 against today's app. Sample facts follow round 4's
   14 Dec 2026 drawings: ₱12,850.00 before payday, 2 overdue, 1 due today, 8 of 15 paid. ---- */
const both6=(body,o={})=>`<div class="d6-both">${crop(body,o)}${crop(body,{...o,dark:true,label:(o.label||'Actual size')+' · dark'})}</div>`;
const COPY6={
 now:[['Dashboard','A clear plan for today.','Monday, 14 Dec 2026'],['Dues','Your dues.','Date order · all active saved dues'],['Calendar','A date for everything.','Find your day. See what’s on it.'],['Settings','Make it feel like you.','A few preferences. A clearer routine.'],['Reminders','A gentle nudge.','Only when you ask for one.'],['Calendar, a day with nothing due','Nothing due. A little breathing room.','']],
 A:[['Dashboard','Today','Mon 14 Dec · ₱12,850.00 before payday'],['Dues','Dues','7 unpaid · 2 overdue'],['Calendar','Calendar','December 2026 · 7 unpaid'],['Settings','Settings','Saved on this device'],['Reminders','Reminders','Off'],['Calendar, a day with nothing due','Nothing due on 16 Dec','']],
 B:[['Dashboard','2 overdue, 1 due today','Monday, 14 Dec 2026'],['Dues','7 dues to pay','Date order · all active saved dues'],['Calendar','7 dues in December','Tap a day to see its dues'],['Settings','Your preferences','Saved on this device'],['Reminders','Reminders are off','Only when you ask for one'],['Calendar, a day with nothing due','Nothing due on 16 Dec','']]};
const titles6=k=>both6(COPY6[k].map(([page,t,sub],i)=>`${lbl(page)}<div class="${i===5?'d6-empty':'d6-title'}">${esc(t)}</div>${sub?`<small class="d6-sub">${esc(sub)}</small>`:''}`).join(''));

// DG2: the review page around the phone, scaled down (the page has no dark theme).
const page6=k=>crop(k==='A'
  ?`<div class="d6-page"><b class="d6-ph">Duewise — design review</b><small>Focus layout, sample data from 4 Nov 2026. Choices stay in this browser.</small><div class="d6-tools"><span>Screen <i>Dues</i></span><span>Theme <i>Light</i></span></div><div class="d6-panel"><b>Notes</b><small>What to change in the layout you chose</small><span class="d6-box"></span><u>Export notes</u></div></div>`
  :`<div class="d6-page${k==='B'?'':' d6-now'}"><small class="d6-eyebrow"><i></i>${k==='B'?'FOCUS LAYOUT / DUES':'FOCUS / PHILIPPINE DUES'}</small><b class="d6-ph">${k==='B'?'Review the <em>Focus</em> layout':'Less noise. More <em>financial calm.</em>'}</b><small>${k==='B'?'Cancel and Save stay below the form.':'Sticky actions. Room to focus.'}</small><div class="d6-panel"><small class="d6-eyebrow">${k==='B'?'NOTES':'YOUR CALL'}</small><b>${k==='B'?'Your notes':'Make it your Duewise.'}</b><small>${k==='B'?'Focus layout':'Revolut × Wise · interpreted'}</small><span class="d6-giant">A</span></div></div>`,{label:'Scaled'});

// DG3: a week of the calendar, the next due on Dashboard and amounts.
const amt6=(v,split)=>split?v.replace(/(\.\d\d)$/,'<small class="d6-cents">$1</small>'):v;
const sig6=(k,{dark=false}={})=>{
  const dot=k==='A',split=k==='A',serif=k==='B';
  const days=[['14','1 due',true],['15','',false],['16','1 due',false],['17','',false],['18','2 due',false]];
  return `${lbl('Calendar week · today selected')}<div class="n-inline d6-week">${days.map(([d,c,on])=>`<span class="n-day${on?' on':''}"><b>${d}${dot&&c?'<i class="d6-dot"></i>':''}</b><small>${c}</small></span>`).join('')}</div>`
   +`${lbl('Dashboard · next due')}<span class="d6-next">${dot?'<i class="d6-dot"></i>':''}<small>14 Dec</small><u>Renew passport →</u></span>`
   +`${lbl('Amounts')}<b class="n-hero d6-hero${serif?' d6-serif':''}">${amt6('₱12,850.00',split)}</b><div class="d6-amts">${['₱1,699.00','₱850.00','₱12,000.00','₱149.50'].map(a=>`<span>${amt6(a,split)}</span>`).join('')}</div>`
   +(serif?`<div class="d6-title d6-serif">Dues</div>`:'')
   +say(k==='A'?(dark?'Coral dot 5.33:1 on the page, 4.63:1 on cards; on the lime selected day only 2.75:1, so it keeps a dark ring there. “1 due” stays: the dot is never the only cue':'Coral dot 3.41:1 on white (3:1 needed for a graphic). “1 due” stays: the dot is never the only cue. Centavos smaller and lighter, tabular')
    :k==='B'?'Stand-in serif only: no family is chosen, and a new font needs DESIGN §4 and the brief’s no-new-fonts rule to change':'Days with dues show a count only. Every amount is one size; coral appears only in the logo');
};
const sigDraw6=k=>`<div class="d6-both">${crop(sig6(k))}${crop(sig6(k,{dark:true}),{dark:true,label:'Actual size · dark'})}</div>`;

// DG4: the mark and three concepts, in the asset-refresh geometry (1024 units inside a 456 tile).
const MARK6={
 now:`<g fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"><path d="M 359 356 H 394 M 426 356 H 589 M 621 356 H 665 A 36 36 0 0 1 701 392 V 675 A 36 36 0 0 1 665 711 H 359 A 36 36 0 0 1 323 675 V 392 A 36 36 0 0 1 359 356 Z M 323 452 H 701"/><rect x="394" y="311" width="32" height="88" rx="16"/><rect x="589" y="311" width="32" height="88" rx="16"/></g><path d="M 418 580 L 476 636 L 606 506" fill="none" stroke="#FFFFFF" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><circle cx="623" cy="632" r="23" fill="#E85D5D" stroke="none"/>`,
 // The prototype's global svg rule sizes and strokes every svg: size set inline, stroke="none" on filled shapes.
 // 1: the dot is the due date, sitting where a date would be; the check stays, smaller.
 date:`<g fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"><path d="M 359 356 H 394 M 426 356 H 589 M 621 356 H 665 A 36 36 0 0 1 701 392 V 675 A 36 36 0 0 1 665 711 H 359 A 36 36 0 0 1 323 675 V 392 A 36 36 0 0 1 359 356 Z M 323 452 H 701"/><rect x="394" y="311" width="32" height="88" rx="16"/><rect x="589" y="311" width="32" height="88" rx="16"/></g><path d="M 380 592 L 428 640 L 520 548" fill="none" stroke="#FFFFFF" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><circle cx="612" cy="582" r="54" fill="#E85D5D" stroke="none"/>`,
 // 2: the check's long stroke is the stem of ₱; bowl and two bars complete the sign.
 peso:`<g fill="none" stroke="#FFFFFF" stroke-linecap="round" stroke-linejoin="round"><path d="M 352 560 L 440 650 L 566 330" stroke-width="40"/><path d="M 566 330 H 612 A 82 82 0 0 1 612 494 H 502" stroke-width="34"/><path d="M 470 384 H 712 M 452 440 H 712" stroke-width="22"/></g><circle cx="650" cy="650" r="50" fill="#E85D5D" stroke="none"/>`,
 // 3: a lowercase d; the dot is its foot. Breaks DESIGN §2 "no letters in the app icon".
 d:`<g fill="none" stroke="#FFFFFF" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"><circle cx="470" cy="590" r="112"/><path d="M 600 320 V 650"/></g><circle cx="655" cy="702" r="50" fill="#E85D5D" stroke="none"/>`};
const mark6=(k,size,tile=true)=>`<svg class="d6-mark" width="${size}" height="${size}" style="width:${size}px;height:${size}px" viewBox="0 0 456 456" aria-hidden="true">${tile?'<rect width="456" height="456" rx="96" fill="#253C20" stroke="none"/>':''}<g transform="translate(228 230) scale(0.739) translate(-512 -511)">${MARK6[k]}</g></svg>`;
const strip6=(k,note)=>{const one=dark=>crop(`${lbl(dark?'Dark: glyph only':'Light: ink tile')}<div class="d6-sizes">${[16,24,32,48].map(s=>`<span>${mark6(k,s,!dark)}<small>${s}</small></span>`).join('')}</div><div class="d6-big">${mark6(k,192,!dark)}<small>192</small></div>`+(dark?'':say(note)),{dark,label:'Actual size'});
  return `<div class="d6-both">${one(false)}${one(true)}</div>`;};

const D6=[
{id:'DG1',rank:1,wave:'N1',title:'Page titles that say something',score:[3,3,2],effort:'S',
 finding:'The root headings are taglines with full stops: “A clear plan for today.”, “Your dues.”, “A date for everything.”, “Make it feel like you.”, “A gentle nudge.”. Some subtitles and an empty state use the same two-fragment rhythm (“Find your day. See what’s on it.”, “Nothing due. A little breathing room.”). DESIGN asks for calm, direct and specific copy but has no rule for titles.',
 rule:'DESIGN voice table (a “Plain” row for titles) and §8; app tests that pin copy',
 today:{what:'Five sentence titles with full stops; subtitles are slogans except Dashboard’s date.',draw:()=>titles6('now')},
 options:[
 {key:'A',name:'Plain titles, live facts below',rec:true,what:'Titles become nouns with no full stop. The subtitle carries a fact from the page’s own data: a date, a count or an amount. Empty states state the fact.',
  pros:['Reads like a tool, not an advert','The subtitle answers “how am I doing?” before scrolling','Shorter titles never wrap at 200% text'],cons:['Loses the warmth some people like','“Today” differs from the Dashboard tab name','Live subtitles need ViewModel properties and tests'],draw:()=>titles6('A')},
 {key:'B',name:'Specific sentences, no full stops',what:'Titles stay sentences but each says something true right now (“2 overdue, 1 due today”). Subtitles lose the slogans.',
  pros:['Keeps a voice','Specific instead of generic'],cons:['Titles change length with the data and may wrap','A count in the title repeats the counters below it'],draw:()=>titles6('B')},
 {key:'C',name:'Keep',same:true,what:'Today’s titles and subtitles stay.',pros:['No work'],cons:['The most generic part of the app stays'],draw:()=>titles6('now')}
 ]},
{id:'DG3',rank:2,wave:'N2',title:'One signature Duewise owns',score:[3,3,1],effort:'M',
 finding:'Forest green with a lime accent and Plus Jakarta Sans is close to what app generators produce by default. No single element is wrong; no element is Duewise’s own. The coral dot in the logo is its only distinctive part, and coral is not used in the app.',
 rule:'A: DESIGN §3 (coral’s role), §4 (amount style), §7 calendar grid. B: DESIGN §4 and the no-new-fonts rule',
 today:{what:'Days with dues show a count; amounts are one size; coral appears only in the logo.',draw:()=>sigDraw6('now')},
 options:[
 {key:'A',name:'Coral due-date dot and smaller centavos',rec:true,what:'The coral dot marks a due date and nothing else: on calendar days with a due, beside the next due on Dashboard, and in the logo. Centavos are set smaller and lighter than pesos, always tabular. The palette stays.',
  pros:['Ties the app to its logo','Amounts read faster: pesos first','No new font or colour family'],cons:['Coral becomes a UI token: a contrast review','The calendar cell gets one more element','Every amount needs the split style, with tests'],draw:()=>sigDraw6('A')},
 {key:'B',name:'A less common heading face',what:'Headings and the hero amount use another locally bundled family; body text stays in Plus Jakarta Sans.',
  pros:['Changes the feel the most'],cons:['Breaks DESIGN §4’s one-family rule and the no-new-fonts rule','A second font file in the app','No family has been chosen'],draw:()=>sigDraw6('B')},
 {key:'C',name:'Keep',same:true,what:'Palette, type and amounts stay as they are.',pros:['No work'],cons:['Still nothing Duewise owns'],draw:()=>sigDraw6('now')}
 ]},
{id:'DG4',rank:3,wave:'N3',title:'A mark with an idea of its own',score:[3,1,2],effort:'M',
 finding:'A calendar with a check is the expected mark for a due-date app, and generating concepts in Gemini pulled it towards the average. The coral dot is its only distinctive part, and below 32 px it almost disappears.',
 rule:'DESIGN §2 (at most three shapes; no letters or numbers in the app icon: concept 3 needs that rule changed)',
 today:{what:'The asset-refresh mark: calendar, check and a small coral dot. Ink tile in light, glyph only in dark.',draw:()=>strip6('now','At 16 and 24 px the dot is under a pixel across; the rings and check carry the mark')},
 options:[
 {key:'A1',name:'Concept 1: the dot is the due date',rec:true,what:'The coral dot sits where a date would be, as if circled on a wall calendar; the check stays, smaller. Builds on DG3 A, where the same dot marks due dates in the app.',
  pros:['Keeps today’s recognisable calendar','The dot survives at 16 px','One idea shared by logo and app'],cons:['Still a calendar','The check is smaller'],draw:()=>strip6('date','The dot is about 2.5 px across at 16 px, and 46 px at 192')},
 {key:'A2',name:'Concept 2: a check that is ₱',what:'The check’s long stroke is the stem of the peso sign; a bowl and two bars complete it. No calendar.',
  pros:['Says “Philippine money, done” in one shape','Unlike other due-date apps'],cons:['The bars blur below 24 px','Reads as a currency app before a due-date app'],draw:()=>strip6('peso','At 16 px the two bars merge into one')},
 {key:'A3',name:'Concept 3: a d with the dot',what:'A lowercase d monogram; the coral dot is its foot.',
  pros:['Simple and bold at every size'],cons:['DESIGN §2 forbids letters in the app icon','Says nothing about dues'],draw:()=>strip6('d','Clear at 16 px, but a letter')},
 {key:'B',name:'Keep the asset-refresh mark',same:true,what:'The mark from the asset refresh stays; nothing is redrawn.',pros:['No brand work; the phone checks AR01–AR13 still apply'],cons:['Stays the expected mark'],draw:()=>strip6('now','Unchanged')}
 ]},
{id:'DG2',rank:4,wave:'P',title:'A plain review page',score:[1,2,2],effort:'S',
 finding:'The prototype page around the phone uses generated-page styling: a sans headline with one serif italic phrase, letterspaced eyebrows with a dot, a giant serif “A”, “Revolut × Wise · interpreted” and two-fragment taglines. Reviewers see it before they see the app.',
 rule:'None: the prototype is non-normative. DESIGN’s exploration register records it',
 today:{label:'Today on the review page',what:'Eyebrow with a dot, a serif-accent headline, a tagline, “YOUR CALL” and a giant letter.',draw:()=>page6('now')},
 options:[
 {key:'A',name:'Plain review page',rec:true,what:'A functional title (“Duewise — design review”); sections named by what they do (Screen, Theme, Notes, Export); no eyebrows, serif accent, giant letter or brand comparison.',
  pros:['The phone becomes the only design on the page','Every control stays'],cons:['Less “designed” for screenshots'],draw:()=>page6('A')},
 {key:'B',name:'Change the copy only',what:'The layout, eyebrows and serif accent stay; the slogans become plain labels.',
  pros:['Smallest change'],cons:['The visual tropes stay'],draw:()=>page6('B')},
 {key:'C',name:'Keep',same:true,what:'The page stays as it is.',pros:['No work'],cons:['Reviewers still see the generated styling first'],draw:()=>page6('now')}
 ]}
];
const WAVES6={N1:'Wave N1 · native copy',N2:'Wave N2 · signature',N3:'Wave N3 · brand',P:'Prototype page only'};
const impact=d=>d.score[0]*d.score[1]*d.score[2];

/* ---- Rounds. Round 6 (15 Dec, distinctive design) is open and shown first, then round 5 (top five) and round 4 (the 14 Dec craft review); round 2 keeps its open items;
   round 1 is kept as the decided record. Round 3 (16 Nov) was decided in the chat and has no lab page. ---- */
const ROUNDS=[
 {id:'r6',key:'duewise.ux-decisions.r6.v1',label:'Round 6 · distinct',status:'decided',decisions:D6,waves:WAVES6,groupWaves:false,decided:{DG1:'A',DG3:'A',DG4:'A1',DG2:'A'},
  note:'Decided 15 Dec 2026: the recommended options, implemented in the app source and the prototype. "Today" shows the app before.',
  eyebrow:'UX DECISIONS / DISTINCTIVE DESIGN, 15 DEC 2026',heading:'Four choices that make Duewise less generic',
  intro:'From the 15 Dec review of how generic the design looks. Each decision shows <strong>today’s app</strong> next to the options, in light and dark; the review page (DG2) has no dark theme. Close-ups marked <strong>Actual size</strong> are drawn at 1 dp = 1 CSS px in the app font. Ratings and recommendations are the agent’s judgement. Nothing changes in the app until you choose.',
  review:'../../specs/distinctive-design/spec.md#findings',spec:'../../specs/distinctive-design/spec.md#options',plan:'../../specs/distinctive-design/plan.md',
  title:'# Duewise UX decisions, round 6 (distinctive design)',source:'Source: specs/distinctive-design/spec.md and plan.md. These are preferences until confirmed and recorded in the spec, PRD or DESIGN.'},
 {id:'r5',key:'duewise.ux-decisions.r5.v1',label:'Round 5 · top 5',status:'open',decisions:D5,waves:WAVES4,groupWaves:false,
  eyebrow:'UX DECISIONS / TOP FIVE FIXES FROM THE 14 DEC LAWS OF UX AUDIT',heading:'Five fixes. Small changes, biggest gain.',
  intro:'The five fixes with the most impact for the least effort, each a change to one style, file or token. Each shows <strong>today\'s Android app</strong> next to the options. <strong>UX36, UX37 and UX38 are the same decisions as in round 4</strong>: a choice or note here shows there too. Some drawings respond: the loading row replays, the fixed row tints while you press it, and UX57 has a field you can paste into.',
  review:'../../docs/delivery/UX-AUDIT-LAWS-2026-12-14.md',spec:'../../specs/ux-improvements-5/spec.md',plan:'../../specs/ux-improvements-5/plan.md',
  title:'# Duewise UX decisions, round 5 (top five fixes)',source:'Source: docs/delivery/UX-AUDIT-LAWS-2026-12-14.md and specs/ux-improvements-5/spec.md. UX36–UX38 are shared with round 4. These are preferences until confirmed and recorded in the PRD/DESIGN.'},
 {id:'r4',key:'duewise.ux-decisions.r4.v1',label:'Round 4 · 14 Dec',status:'open',decisions:D4,waves:WAVES4,groupWaves:false,
  eyebrow:'UX DECISIONS / FROM THE 14 DEC 2026 CRAFT REVIEW',heading:'Nineteen details. Highest impact first.',
  intro:'Each decision shows <strong>today\'s Android app</strong> next to the proposed options. Close-ups marked <strong>Actual size</strong> are drawn at 1 dp = 1 CSS px in the app\'s own Plus Jakarta Sans, so digit widths, icon lines and line breaks follow the phone closely; the other drawings are scaled-down phones. Choose one option per decision; the recommended one is marked.',
  review:'../../docs/delivery/UX-REVIEW-2026-12-14.md',spec:'../../specs/ux-improvements-4/spec.md',plan:'../../specs/ux-improvements-4/plan.md',
  title:'# Duewise UX decisions, round 4',source:'Source: docs/delivery/UX-REVIEW-2026-12-14.md and specs/ux-improvements-4/spec.md. These are preferences until confirmed and recorded in the PRD/DESIGN.'},
 {id:'r2',key:'duewise.ux-decisions.r2.v1',label:'Round 2 · 7 Nov',status:'open',decisions:D2,waves:WAVES2,groupWaves:false,
  eyebrow:'UX DECISIONS / FROM THE 7 NOV 2026 REVIEW',heading:'Eleven choices. Highest impact first.',
  intro:'Each decision shows <strong>today\'s Android app</strong>, as built after Waves 1–5, next to the proposed options, drawn with the app\'s real colours and layout. Choose one option per decision; the recommended one is marked.',
  review:'../../docs/delivery/UX-REVIEW-2026-11-07.md',spec:'../../specs/ux-improvements-2/spec.md',plan:'../../specs/ux-improvements-2/plan.md',
  title:'# Duewise UX decisions, round 2',source:'Source: docs/delivery/UX-REVIEW-2026-11-07.md and specs/ux-improvements-2/spec.md. These are preferences until confirmed and recorded in the PRD/DESIGN.'},
 {id:'r1',key:'duewise.ux-decisions.v1',label:'Round 1 · 6 Nov',status:'decided',decisions:D1,waves:WAVES1,groupWaves:true,decided:DECIDED1,
  eyebrow:'UX DECISIONS / FROM THE 6 NOV 2026 REVIEW',heading:'Sixteen choices. Decided and shipped.',
  intro:'Decided on 6 Nov 2026 and shipped in Waves 1–5. Kept as a record: <strong>"Today" shows the app before those changes</strong>, and the option marked Decided is what the app does now.',
  note:'Decided 6 Nov 2026 and shipped. "Today" shows the app before Waves 1–5.',
  review:'../../docs/delivery/UX-REVIEW-2026-11-06.md',spec:'../../specs/ux-improvements/spec.md',plan:'../../specs/ux-improvements/plan.md',
  title:'# Duewise UX decisions',source:'Source: docs/delivery/UX-REVIEW-2026-11-06.md and specs/ux-improvements/spec.md. These are preferences until confirmed and recorded in the PRD/DESIGN.'}
];
// A bare ID opens the round that owns the decision; round 5's shared copies use `r5/UX36`.
const roundOf=id=>ROUNDS.find(r=>r.decisions.some(d=>d.id===id&&!d.shared));

/* ---- State: one browser-local preference store per round (round 1 keeps its original key).
   A shared decision reads and writes the store of the round that owns it. ---- */
let active='r6';
const states=Object.fromEntries(ROUNDS.map(r=>[r.id,{current:r.decisions[0].id,choices:{},notes:{}}]));
const R=()=>ROUNDS.find(r=>r.id===active);
const S=()=>states[active];
const owner=d=>d.shared||active;
const store=d=>states[owner(d)];
function load(){for(const r of ROUNDS){try{const s=JSON.parse(localStorage.getItem(r.key)||'null');if(s&&typeof s==='object')states[r.id]={current:r.decisions.some(d=>d.id===s.current)?s.current:r.decisions[0].id,choices:s.choices||{},notes:s.notes||{}};}catch{/* storage unavailable: work in memory */}}}
function save(roundId=active){try{localStorage.setItem(ROUNDS.find(r=>r.id===roundId).key,JSON.stringify(states[roundId]));return true;}catch{return false;}}
const $=s=>document.querySelector(s);
const byId=id=>R().decisions.find(d=>d.id===id)||R().decisions[0];
const hashFor=id=>byId(id).shared?`${active}/${id}`:id;

function renderHead(){
  const r=R();
  $('#dl-eyebrow').textContent=r.eyebrow;$('#decision-heading').textContent=r.heading;$('#dl-intro').innerHTML=r.intro;
  $('#dl-sources').innerHTML=`<a href="${r.review}">UX review</a>, <a href="${r.spec}">options</a>, <a href="${r.plan}">plan</a>`;
  $('#dl-rounds').innerHTML=ROUNDS.map(x=>`<button type="button" data-dl-round="${x.id}" aria-pressed="${x.id===active}">${x.label}<span>${x.status==='open'?`${x.decisions.length} open`:'decided'}</span></button>`).join('');
}
function renderList(){
  const r=R(),st=S();let html='',wave=0;
  for(const d of r.decisions){
    if(r.groupWaves&&d.wave!==wave){wave=d.wave;html+=`<p class="dl-wave">${r.waves[wave]}</p>`;}
    const choice=store(d).choices[d.id];
    html+=`<button type="button" class="dl-item" data-dl-go="${d.id}" aria-current="${d.id===st.current?'true':'false'}"><span class="dl-rank">${d.rank}</span><span class="dl-item-text"><b>${esc(d.title)}</b><small>${d.id} · impact ${impact(d)} · effort ${d.effort}${r.groupWaves?'':` · wave ${d.wave}`}</small></span><span class="dl-chosen">${choice?`✓ ${choice}`:''}</span></button>`;
  }
  $('#dl-list').innerHTML=html;
  // Keep the current item visible when the list is a horizontal strip on narrow screens.
  // Only the strip scrolls sideways; the page itself is not moved.
  const list=$('#dl-list'),current=list?.querySelector?.('.dl-item[aria-current=true]');
  if(current&&list.scrollWidth>list.clientWidth)list.scrollLeft=current.offsetLeft-list.offsetLeft-8;
}
function optionCard(d,o){
  const chosen=store(d).choices[d.id]===o.key,decided=R().decided?.[d.id]===o.key;
  return `<article class="dl-card${chosen?' dl-picked':''}${o.rec?' dl-rec':''}"><header><span class="dl-key">${o.key}</span><h4>${esc(o.name)}</h4>${decided?'<span class="dl-badge dl-decided">Decided</span>':''}${o.rec?'<span class="dl-badge">Recommended</span>':''}${o.same?'<span class="dl-badge dl-same">Same as today</span>':''}</header>
  <div class="dl-figure">${o.draw()}</div><p class="dl-what">${esc(o.what)}</p>
  <ul class="dl-pc">${(o.pros||[]).map(p=>`<li class="pro">${esc(p)}</li>`).join('')}${(o.cons||[]).map(c=>`<li class="con">${esc(c)}</li>`).join('')}</ul>
  <button type="button" class="${chosen?'studio-primary':'studio-secondary'} dl-pick" data-dl-pick="${d.id}:${o.key}" aria-pressed="${chosen}">${chosen?`Chosen: ${o.key}`:`Choose ${o.key}`}</button></article>`;
}
function renderMain(){
  const r=R(),D=r.decisions,d=byId(S().current),i=D.indexOf(d),[rr,f,s]=d.score;
  $('#dl-main').innerHTML=`<div class="dl-decision-head"><p class="dl-meta-line">${d.id} · rank ${d.rank} of ${D.length} · ${esc(r.waves[d.wave])}</p><h3 id="dl-title" tabindex="-1">${esc(d.title)}</h3>
  <p class="dl-finding">${esc(d.finding)}</p>
  <p class="dl-meta"><span>Impact <b>${impact(d)}</b> = reach ${rr} × frequency ${f} × severity ${s}</span><span>Effort <b>${d.effort}</b></span><span>Rule affected: ${esc(d.rule)}</span></p>${r.note?`<p class="dl-round-note">${esc(r.note)}</p>`:''}${d.shared?`<p class="dl-round-note dl-shared">Also in ${ROUNDS.find(x=>x.id===d.shared).label.split(' · ')[0].toLowerCase()}: your choice and note are shared.</p>`:''}</div>
  <div class="dl-cards"><article class="dl-card dl-today"><header><span class="dl-key">Now</span><h4>${esc(d.today.label||'Today in the app')}</h4></header><div class="dl-figure">${d.today.draw()}</div><p class="dl-what">${esc(d.today.what)}</p></article>${d.options.map(o=>optionCard(d,o)).join('')}</div>${d.demo?d.demo():''}
  <label class="dl-note">Your note for ${d.id} (optional)<textarea id="dl-note" rows="2" placeholder="Anything to adjust in the option you chose">${esc(store(d).notes[d.id]||'')}</textarea></label>
  <div class="dl-step"><button type="button" class="studio-secondary" data-dl-go="${D[i-1]?.id||''}" ${i===0?'disabled':''}>← Previous</button><button type="button" class="studio-secondary" data-dl-go="${D[i+1]?.id||''}" ${i===D.length-1?'disabled':''}>Next →</button></div>`;
  $('#dl-note').addEventListener('input',e=>{store(d).notes[d.id]=e.target.value;save(owner(d));});
}
function renderProgress(){
  const D=R().decisions,n=D.filter(d=>store(d).choices[d.id]).length;
  $('#dl-progress').textContent=`${n} of ${D.length} chosen in ${R().label.split(' · ')[0].toLowerCase()}. Choices stay in this browser until you export or copy them.`;
}
function render(id){
  // `r5/UX36` names the round explicitly; a bare ID opens the round that owns it.
  const [rid,did]=id?.includes('/')?id.split('/'):[null,id];
  const r=rid?ROUNDS.find(x=>x.id===rid&&x.decisions.some(d=>d.id===did)):did&&roundOf(did);
  if(r){active=r.id;states[r.id].current=did;}
  renderHead();renderList();renderMain();renderProgress();
}
function markdown(roundId=active){
  const r=ROUNDS.find(x=>x.id===roundId)||R(),st=states[r.id];
  const date=new Intl.DateTimeFormat('en-PH',{dateStyle:'long',timeZone:'Asia/Manila'}).format(new Date());
  const lines=[r.title,'',`Exported ${date} from the HTML decision lab (prototypes/design-exploration/index.html#ux-decisions).`,r.source,'','| Rank | ID | Decision | Choice | Note |','|---|---|---|---|---|'];
  for(const d of r.decisions){const s=d.shared?states[d.shared]:st,k=s.choices[d.id],o=d.options.find(x=>x.key===k);lines.push(`| ${d.rank} | ${d.id} | ${d.title} | ${o?`${k}: ${o.name}`:'Not chosen'} | ${(s.notes[d.id]||'').replace(/\|/g,'/').replace(/\n/g,' ')} |`);}
  return lines.join('\n');
}
function announce(text){const s=$('#dl-progress');s.textContent=text;setTimeout(renderProgress,2500);}
async function command(name){
  if(name==='export'){const url=URL.createObjectURL(new Blob([markdown()],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=active==='r1'?'duewise-ux-decisions.md':`duewise-ux-decisions-round${active.slice(1)}.md`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);announce('Your decisions file is downloading.');}
  if(name==='copy'){try{await navigator.clipboard.writeText(markdown());announce('Copied. Paste it into the chat with Claude.');}catch{const t=$('#dl-export-text');t.hidden=false;t.value=markdown();t.select();announce('Copy the selected text below.');}}
  if(name==='clear'){
    // Shared decisions are cleared in the round that owns them, so both rounds stay in step.
    const shared=R().decisions.filter(d=>d.shared);
    for(const d of shared){delete store(d).choices[d.id];delete store(d).notes[d.id];}
    for(const o of new Set(shared.map(owner)))save(o);
    S().choices={};S().notes={};save();render();
    announce(shared.length?`Choices cleared for this round, including ${shared.map(d=>d.id).join(', ')} in ${ROUNDS.find(x=>x.id===shared[0].shared).label.split(' · ')[0].toLowerCase()}.`:'Choices cleared for this round.');
  }
}
const go=id=>{history.replaceState(null,'',`#ux-decisions/${hashFor(id)}`);};
function init(){
  load();
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||!b.closest('#decision-view'))return;
    if(b.dataset.dlGo){S().current=b.dataset.dlGo;save();render();go(S().current);$('#dl-title')?.focus?.();document.getElementById('dl-main').scrollIntoView({block:'start',behavior:'smooth'});}
    else if(b.dataset.dlRound){active=b.dataset.dlRound;render();go(S().current);$('#decision-heading')?.focus?.();}
    else if(b.dataset.dlSample!==undefined){const f=$('#dl-amount');f.value=b.dataset.dlSample;$('#dl-amount-out').innerHTML=amountOut(f.value);}
    else if(b.dataset.dlPick){const[id,key]=b.dataset.dlPick.split(':'),d=byId(id),st=store(d);st.choices[id]===key?delete st.choices[id]:st.choices[id]=key;const ok=save(owner(d));render();announce(ok?(st.choices[id]?`${id}: option ${key} chosen.`:`${id}: choice removed.`):'Chosen for this visit only: browser storage is unavailable.');}
    else if(b.dataset.dlCmd){command(b.dataset.dlCmd);}
  });
  document.addEventListener('input',e=>{if(e.target.id==='dl-amount')$('#dl-amount-out').innerHTML=amountOut(e.target.value);});
}
window.DecisionLab={init,render,hash:()=>`#ux-decisions/${hashFor(S().current)}`,amountRules,rounds:ROUNDS,get decisions(){return R().decisions;},get round(){return active;},impact,markdown};
init();
})();
