'use strict';
// Glass tab bar with iOS-style motion (specs/glass-nav-transitions, GN01–GN10). Presentation only:
// the Focus bottom bar keeps its destinations and centred Add, gains a frosted surface and a sliding
// highlight, and page changes animate (tabs cross-slide, pushed pages slide over, Back slides away).
// It runs on the selected Focus phone outside the interaction lab; "Today's bar" restores the original.
const GlassNav={
  key:'duewise.glass-nav.v1',
  style:'glass',snap:null,shown:null,pillFrom:null,segFrom:null,ghost:null,dim:null,running:[],
  // In-page segmented switches (GN11–GN13): Calendar Month/Week and Settings' Appearance and Week start.
  // Each group is keyed by its aria-label, so a re-render of the same page can slide from the old choice.
  segments:'.calendar-view-toggle,.preference-segments',
  ease:'cubic-bezier(.32,.72,0,1)', // the iOS sheet/navigation curve
  depth:{details:1,reminders:1,catalog:1,add:2,edit:2},
  reduced:matchMedia('(prefers-reduced-motion:reduce)'),
  init(){
    try{const saved=JSON.parse(localStorage.getItem(this.key)||'{}');if(['glass','bar'].includes(saved.style))this.style=saved.style;}catch{/* The preview works without storage. */}
    document.addEventListener('click',event=>{const b=event.target.closest('[data-nav-style]');if(b)this.setStyle(b.dataset.navStyle);});
  },
  get eligible(){return state.view==='explore'&&!Lab.enabled&&Lab.focusSelected;},
  get active(){return this.eligible&&this.style==='glass';},
  get still(){return this.reduced.matches;},
  setStyle(style){
    if(!['glass','bar'].includes(style)||style===this.style)return;
    this.style=style;
    try{localStorage.setItem(this.key,JSON.stringify({style}));}catch{/* Session-only preview. */}
    renderPhone();
    document.querySelector(`[data-nav-style="${style}"]`)?.focus({preventScroll:true});
  },
  // renderPhone() calls this before replacing the screen, so the old screen can animate away.
  beforeRender(){
    this.snap=null;this.pillFrom=null;this.segFrom=null;
    if(!this.active||this.still)return;
    this.segFrom={page:this.shown,at:this.segmentChoices()};
    const nav=$('#app-nav'),current=nav.hidden?null:nav.querySelector('[aria-current=page]');
    if(current){const n=nav.getBoundingClientRect(),c=current.getBoundingClientRect();this.pillFrom={x:c.left-n.left,w:c.width};}
    const clone=el=>el.hidden?null:el.cloneNode(true);
    // navigate() has already set state.page, so the screen still showing belongs to `shown`.
    this.snap={page:this.shown,scroll:$('#app-body').scrollTop,header:clone($('#app-header')),body:clone($('#app-body')),actions:clone($('#app-actions')),nav:clone(nav)};
  },
  afterRender(){
    const phone=$('#phone'),nav=$('#app-nav'),on=this.active;
    phone.dataset.navStyle=on?'glass':'bar';
    this.syncControl();
    const snap=this.snap;this.snap=null;this.shown=state.page;
    const segFrom=this.segFrom;this.segFrom=null;
    if(!on){this.finish();nav.querySelector('.glass-pill')?.remove();return;}
    if(!nav.hidden)this.placePill(nav);
    // Only a re-render of the same page slides a switch; arriving on a page places it still.
    this.placeSegments(segFrom&&segFrom.page===state.page?segFrom.at:null);
    if(!snap||snap.page===state.page||this.still){this.pillFrom=null;return;}
    const from=this.depth[snap.page]||0,to=this.depth[state.page]||0;
    this.transition(to>from?'push':to<from?'pop':'tab',snap);
  },
  syncControl(){
    const control=$('#nav-style-toggle'),note=$('#glass-nav-note');
    control.hidden=note.hidden=!this.eligible;
    control.querySelectorAll('[data-nav-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.navStyle===this.style)));
    note.innerHTML=this.style==='glass'?'<strong>Proposal · glass bar with iOS-style motion.</strong> Switch tabs to watch the highlight slide. Open a due to see the page slide over; Back slides it away.':'<strong>Today’s bar.</strong> Switch to Glass & motion to review the proposal.';
  },
  // The highlight is one element behind the tab buttons, moved with a transform (and a brief
  // stretch, like a drop of liquid) from the previous tab to the current one.
  placePill(nav){
    const current=nav.querySelector('[aria-current=page]');
    $('#phone').style.setProperty('--glass-nav-h',nav.offsetHeight+'px');
    if(!current)return;
    const pill=document.createElement('span');pill.className='glass-pill';pill.setAttribute('aria-hidden','true');nav.prepend(pill);
    const n=nav.getBoundingClientRect(),c=current.getBoundingClientRect(),x=c.left-n.left,w=c.width;
    Object.assign(pill.style,{width:w+'px',top:c.top-n.top+'px',height:c.height+'px',transform:`translateX(${x}px)`});
    const f=this.pillFrom;this.pillFrom=null;
    if(!f||Math.abs(f.x-x)<1||this.still)return;
    current.classList.add('glass-arriving');
    const stretch=1+Math.min(.18,Math.abs(x-f.x)/1200),mid=(f.x+x)/2-w*(stretch-1)/2;
    pill.animate([{transform:`translateX(${f.x}px) scaleX(${f.w/w})`},{transform:`translateX(${mid}px) scale(${stretch},.9)`,offset:.45},{transform:`translateX(${x}px)`}],{duration:520,easing:this.ease});
  },
  // Where each switch's chosen segment sits, relative to its track.
  segmentChoices(){
    const at={};
    for(const g of $('#app-body').querySelectorAll(this.segments)){const b=g.querySelector('[aria-pressed=true]');if(b)at[g.getAttribute('aria-label')]={x:b.offsetLeft,w:b.offsetWidth};}
    return at;
  },
  // The same liquid slide as the bar, on a frosted pill behind each switch's buttons.
  placeSegments(from){
    for(const g of $('#app-body').querySelectorAll(this.segments)){
      const b=g.querySelector('[aria-pressed=true]');if(!b)continue;
      g.classList.add('glass-segments');
      const pill=document.createElement('span');pill.className='glass-seg-pill';pill.setAttribute('aria-hidden','true');g.prepend(pill);
      const x=b.offsetLeft,w=b.offsetWidth;
      this.fitSegment(g);this.segWatch.observe(g);
      const f=from?.[g.getAttribute('aria-label')];
      if(!f||Math.abs(f.x-x)<1||this.still)continue;
      b.classList.add('glass-arriving');
      const stretch=1+Math.min(.14,Math.abs(x-f.x)/900),mid=(f.x+x)/2-w*(stretch-1)/2;
      pill.animate([{transform:`translateX(${f.x}px) scaleX(${f.w/w})`},{transform:`translateX(${mid}px) scale(${stretch},.92)`,offset:.45},{transform:`translateX(${x}px)`}],{duration:440,easing:this.ease});
    }
  },
  // Sits the pill exactly behind the chosen segment. The track can change width after the
  // screen is drawn (a scrollbar settling, a phone-width change), so a resize re-fits it at once.
  fitSegment(g){
    const pill=g.querySelector(':scope>.glass-seg-pill'),b=g.querySelector('[aria-pressed=true]');if(!pill||!b)return;
    const x=b.offsetLeft,w=b.offsetWidth,size=[w+'px',b.offsetTop+'px',b.offsetHeight+'px',`translateX(${x}px)`];
    if(pill.style.width===size[0]&&pill.style.top===size[1]&&pill.style.height===size[2]&&pill.style.transform===size[3])return;
    // A slide under way keeps going, now towards the new spot.
    for(const a of pill.getAnimations()){const k=a.effect.getKeyframes();k[k.length-1].transform=size[3];a.effect.setKeyframes(k);}
    Object.assign(pill.style,{width:size[0],top:size[1],height:size[2],transform:size[3]});
  },
  get segWatch(){return this._segWatch??=new ResizeObserver(entries=>{for(const e of entries)this.fitSegment(e.target);});},
  transition(kind,snap){
    this.finish();
    const phone=$('#phone'),header=$('#app-header'),body=$('#app-body');
    const ghost=document.createElement('div');ghost.className=`glass-ghost ${kind}`;ghost.setAttribute('aria-hidden','true');ghost.inert=true;
    const parts=kind==='tab'?[snap.body]:[snap.header,snap.body,snap.actions,snap.nav];
    for(const part of parts.filter(Boolean)){part.removeAttribute('id');part.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));ghost.append(part);}
    ghost.style.top=(kind==='tab'?body.offsetTop:header.offsetTop)+'px';
    $('#app-toast').before(ghost);
    ghost.querySelector('.app-body').scrollTop=snap.scroll;
    this.ghost=ghost;
    const real=[header,body,$('#app-actions'),$('#app-nav')].filter(el=>!el.hidden);
    const opts={duration:460,easing:this.ease,fill:'both'},run=(el,frames,o=opts)=>{const a=el.animate(frames,o);this.running.push(a);return a;};
    let last;
    if(kind==='tab'){
      // Tabs are peers: the old page drifts away and fades while the new one settles in from the side of the tab you chose.
      const dir=roots.indexOf(state.page)>roots.indexOf(snap.page)?1:-1;
      run(ghost,[{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-dir*24}px)`}],{duration:220,easing:'ease-out',fill:'both'});
      last=run(body,[{opacity:0,transform:`translateX(${dir*24}px)`},{opacity:1,transform:'none'}],{duration:380,easing:this.ease,fill:'both'});
    }else{
      // Push: the new page slides over from the right while the old one parallaxes left and dims. Pop reverses it.
      const dim=document.createElement('div');dim.className='glass-dim';dim.setAttribute('aria-hidden','true');this.dim=dim;
      if(kind==='push'){
        phone.classList.add('glass-pushing');ghost.append(dim);
        run(ghost,[{transform:'none'},{transform:'translateX(-30%)'}]);
        run(dim,[{opacity:0},{opacity:.14}]);
        for(const el of real)last=run(el,[{transform:'translateX(100%)'},{transform:'none'}]);
      }else{
        ghost.before(dim);
        run(dim,[{opacity:.14},{opacity:0}]);
        for(const el of real)run(el,[{transform:'translateX(-30%)'},{transform:'none'}]);
        last=run(ghost,[{transform:'none'},{transform:'translateX(100%)'}]);
      }
    }
    last.finished.then(()=>{if(this.ghost===ghost)this.finish();},()=>{});
  },
  // Ends any running transition at once (rapid taps start the next one from a clean screen).
  finish(){
    for(const a of this.running)a.cancel();
    this.running=[];this.ghost?.remove();this.dim?.remove();this.ghost=this.dim=null;
    $('#phone').classList.remove('glass-pushing');
  }
};
