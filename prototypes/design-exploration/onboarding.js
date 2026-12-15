/* specs/f06-onboarding: the first-run introduction over the live phone, as built in
   src/DueDateChecker.App/Pages/OnboardingPage.xaml. The app shows it only after a fresh install; here it opens from
   Screen → "Onboarding (new install)" or a #a/onboarding link, so the other browser flows start on Dues as before.
   The hero pictures are the app's own files, cut from the user's Gemini mockups (OD9). Loaded before app.js;
   it reads BRAND_MARK and the phone's palette only when it opens. */
(() => {
  const STEPS = [
    ['Every due date in one place', 'Bills, subscriptions and tasks, each with its date and amount. Saved on this phone, with no account to create.'],
    ['Add a due in a few taps', 'Tap + in the bar, then enter a title, amount and date. Pick a category, and let bills that come back repeat on their own.'],
    ['Reminders when you want them', 'Reminders start off. Turn them on in Settings for a nudge the day before and on the due date. Android may deliver them a little late.'],
    ["See what's due and what's paid", "Today shows what you owe before your next payday, and Calendar shows each day's dues. Mark a due paid once you've paid it."],
  ];
  const image = n => `../../src/DueDateChecker.App/Resources/Images/onboarding_step_${n}.png`;
  const startHash = location.hash; // app.js replaces the hash when it first renders
  let index = 0, overlay = null, swipeX = null;

  function render() {
    const [title, body] = STEPS[index], last = index === STEPS.length - 1;
    overlay.innerHTML = `
      <div class="onb-top">
        <span class="onb-brand" aria-hidden="true"><span class="onb-mark">${typeof BRAND_MARK === 'string' ? BRAND_MARK : ''}</span>duewise</span>
        ${last ? '' : '<button class="onb-skip" data-onb="skip">Skip</button>'}
      </div>
      <div class="onb-body">
        <div class="onb-hero"><img src="${image(index + 1)}" alt="" width="384" height="288"></div>
        <h1 id="onb-title" class="onb-title" tabindex="-1">${title}</h1>
        <p class="onb-copy">${body}</p>
      </div>
      <div class="onb-footer">
        <div class="onb-dots" role="img" aria-label="Step ${index + 1} of ${STEPS.length}">${STEPS.map((_, i) => `<span${i === index ? ' class="current"' : ''}></span>`).join('')}</div>
        <div class="onb-actions${index ? '' : ' single'}">
          ${index ? '<button class="onb-back" data-onb="back">Back</button>' : ''}
          <button class="onb-next" data-onb="next">${last ? 'Get started' : 'Next'}</button>
        </div>
      </div>`;
    overlay.querySelector('#onb-title').focus({ preventScroll: true });
  }

  function open() {
    const phone = document.querySelector('#phone');
    if (!phone) return;
    index = 0;
    if (!overlay) {
      overlay = document.createElement('section');
      overlay.id = 'onboarding';
      overlay.className = 'onb';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'onb-title');
      overlay.addEventListener('click', onClick);
      overlay.addEventListener('pointerdown', e => { swipeX = e.clientX; });
      overlay.addEventListener('pointerup', e => {
        if (swipeX === null || e.target.closest('button')) { swipeX = null; return; }
        const dx = e.clientX - swipeX; swipeX = null;
        if (dx < -50 && index < STEPS.length - 1) go(index + 1); // never finishes by swiping
        if (dx > 50 && index > 0) go(index - 1);
      });
      phone.append(overlay);
    }
    overlay.hidden = false;
    render();
  }

  function go(next) { index = next; render(); }

  // Skip or Get started: the app then shows Dues, its start tab.
  function finish() {
    overlay.hidden = true;
    const selector = document.querySelector('#screen-selector');
    selector.value = 'dues';
    selector.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('#app-body')?.focus({ preventScroll: true });
  }

  function onClick(e) {
    const action = e.target.closest('[data-onb]')?.dataset.onb;
    if (action === 'skip') finish();
    if (action === 'back' && index > 0) go(index - 1);
    if (action === 'next') index === STEPS.length - 1 ? finish() : go(index + 1);
  }

  // Runs before app.js's own change handler, which only knows the app's real pages.
  document.addEventListener('change', e => {
    if (e.target.id !== 'screen-selector' || e.target.value !== 'onboarding') return;
    e.stopImmediatePropagation();
    open();
  }, true);

  window.addEventListener('load', () => { if (/^#[a-d]\/onboarding$/.test(startHash)) open(); });
  window.Onboarding = { open, isOpen: () => !!overlay && !overlay.hidden };
})();
