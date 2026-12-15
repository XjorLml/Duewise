'use strict';
// Selected-tab proposal (specs/nav-selected-state, NS01–NS08). Presentation only: the Focus bar keeps
// its four destinations, its labels and the centred Add; this compares how the current tab is marked
// (today's lime tile, a filled icon, a soft pill or a dot) and a sharper icon set (Home, receipt, gear).
// Like GlassNav it applies to the selected Focus phone outside the interaction lab.
const NavTabs={
  key:'duewise.nav-tabs.v1',
  tab:'filled',icons:'proposal',
  tabs:{
    lime:{name:'Lime tile',tag:'Today',note:'Today’s marker: a lime tile behind the icon (the glass bar slides a lime pill).'},
    filled:{name:'Filled icon',tag:'Recommended',note:'No pill. The current tab’s icon fills and its label turns Primary and bold; the others stay outline in grey. Lime is left to the Add disc.'},
    soft:{name:'Soft pill',tag:'Option',note:'A quiet pill in a Primary tint behind a filled icon, so the marker stays without the bright block.'},
    dot:{name:'Dot',tag:'Option',note:'Outline icons only; a small Primary dot under the current label. The lightest marker, and the easiest to miss.'}
  },
  sets:{today:'Today’s icons',proposal:'Home & receipt'},
  // Outline shapes on the 24-unit grid; the filled shapes mark the current tab. `.cut` strokes and
  // fills take the colour behind the icon (--nav-cut), so details read as holes in a solid glyph.
  outline:{
    home:'<path d="M4 10.5 12 4l8 6.5V19a2 2 0 0 1-2 2h-3.5v-5.5h-5V21H6a2 2 0 0 1-2-2z"/>',
    receipt:'<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 11.5h6M9 15h3"/>',
    // The native nav_settings.svg gear, which is cleaner than the prototype's polygon.
    gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  },
  filled:{
    dashboard:'<g fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="11" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="M14 18h7v3h-7z"/></g>',
    home:'<path fill="currentColor" d="M4 10.5 12 4l8 6.5V19a2 2 0 0 1-2 2h-3.5v-5.5h-5V21H6a2 2 0 0 1-2-2z"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3" fill="currentColor"/><path d="M7 3v4M17 3v4"/><path class="cut" d="M4 10h16M8 14h2M14 14h2M8 17h2"/>',
    dues:'<rect x="5" y="3" width="14" height="18" rx="3" fill="currentColor"/><path class="cut" d="M9 8h6M9 12h6M9 16h3"/>',
    receipt:'<path fill="currentColor" d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-3-2-3 2-3-2-3 2z"/><path class="cut" d="M9 8h6M9 11.5h6M9 15h3"/>',
    settings:'<path fill="currentColor" d="m10 3-1 3-3 1-3 3 2 2-1 3 3 3 3-1 2 2 3-1 1-3 3-1 2-3-2-2 1-3-3-2-3 1-1-2z"/><circle class="cut-fill" cx="12" cy="12" r="3"/>',
    gear:null // built in init() from the outline gear
  },
  // Which glyph each destination uses in each set.
  glyphs:{today:{dashboard:'dashboard',calendar:'calendar',dues:'dues',settings:'settings'},proposal:{dashboard:'home',calendar:'calendar',dues:'receipt',settings:'gear'}},
  init(){
    const gear=this.outline.gear.match(/<path d="([^"]+)"/)[1];
    this.filled.gear=`<path fill="currentColor" d="${gear}"/><circle class="cut-fill" cx="12" cy="12" r="3"/>`;
    try{const saved=JSON.parse(localStorage.getItem(this.key)||'{}');if(saved.tab in this.tabs)this.tab=saved.tab;if(saved.icons in this.sets)this.icons=saved.icons;}catch{/* The preview works without storage. */}
    document.addEventListener('click',event=>{
      const t=event.target.closest('[data-nav-tab-choice]'),s=event.target.closest('[data-nav-icons-choice]');
      if(t)this.set({tab:t.dataset.navTabChoice},t);else if(s)this.set({icons:s.dataset.navIconsChoice},s);
    });
  },
  get eligible(){return state.view==='explore'&&!Lab.enabled&&Lab.focusSelected;},
  // nav() asks for the look of the bar: null keeps today's bar exactly (gallery, lab, other concepts).
  look(){return this.eligible?{tab:this.tab,icons:this.icons}:null;},
  name(id,look){return look?.icons==='proposal'&&id==='dashboard'?'Home':rootNames[id];},
  icon(id,current,look){
    const glyph=look&&this.glyphs[look.icons][id],solid=!!look&&current&&['filled','soft'].includes(look.tab);
    // Today's outline glyphs keep today's exact markup, so "Lime (today)" with today's icons is the shipped bar.
    if(!look||look.icons==='today'&&!solid)return icon(id);
    return `<svg viewBox="0 0 24 24" aria-hidden="true" data-glyph="${glyph}${solid?'-filled':''}">${solid?this.filled[glyph]:this.outline[glyph]||paths[glyph]}</svg>`;
  },
  set(change,button){
    const next={tab:change.tab??this.tab,icons:change.icons??this.icons};
    if(!(next.tab in this.tabs)||!(next.icons in this.sets)||next.tab===this.tab&&next.icons===this.icons)return;
    Object.assign(this,next);
    try{localStorage.setItem(this.key,JSON.stringify(next));}catch{/* Session-only preview. */}
    renderPhone();
    button?.focus({preventScroll:true});
  },
  // renderPhone() calls this before GlassNav places its pill, so the pill follows the chosen marker.
  afterRender(){
    const look=this.look(),panel=$('#nav-tabs-panel');
    $('#phone').dataset.navTab=look?look.tab:'lime';
    panel.hidden=!look;
    if(!look)return;
    panel.querySelectorAll('[data-nav-tab-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.navTabChoice===this.tab)));
    panel.querySelectorAll('[data-nav-icons-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.navIconsChoice===this.icons)));
    $('#nav-tabs-note').innerHTML=`<strong>${this.tabs[this.tab].name} · ${this.tabs[this.tab].tag}.</strong> ${this.tabs[this.tab].note}`;
    this.renderSamples();
  },
  // Light and dark side by side for every marker, so the four can be compared without switching.
  renderSamples(){
    const c=concept(),set=this.icons,page=roots.includes(state.page)?state.page:'dashboard';
    $('#nav-tabs-samples').innerHTML=Object.entries(this.tabs).map(([tab,t])=>`<div class="nav-tabs-row ${tab===this.tab?'chosen':''}"><button class="nav-tabs-row-label" data-nav-tab-choice="${tab}" aria-pressed="${tab===this.tab}"><b>${t.name}</b><span>${t.tag}</span></button>${['light','dark'].map(mode=>`<div class="nav-sample" data-nav-tab="${tab}" data-concept="${c.id}" data-mode="${mode}" style="${paletteStyle(c,mode)}" aria-hidden="true" inert><div class="app-nav">${nav(page,{tab,icons:set})}</div></div>`).join('')}</div>`).join('');
    $('#nav-tabs-samples').querySelectorAll('.nav-sample button').forEach(b=>{b.tabIndex=-1;b.removeAttribute('data-page');});
  }
};
