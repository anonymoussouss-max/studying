// Keep the original controls as the source of truth. Some only exist during
// a study block or when the shared desk has connected.
(() => {
  const bar = document.getElementById('kg-bar');
  if (!bar || !('showPopover' in HTMLElement.prototype)) return;
  const companions = document.createElement('div');
  companions.id = 'desk-companions';
  companions.setAttribute('role', 'group');
  companions.setAttribute('aria-label', 'Companion chats');
  for (const [name, image, target] of [
    ['Iroha', 'iroha-idle.webp', 'iroha-gif'],
    ['Kaguya', 'kaguya-p-idle.webp', 'ame-gif']
  ]) {
    const portrait = document.createElement('button');
    portrait.type = 'button';
    portrait.title = 'Talk to ' + name;
    portrait.setAttribute('aria-label', portrait.title);
    const img = new Image();
    img.src = image;
    img.alt = '';
    portrait.append(img);
    portrait.onclick = () => document.getElementById(target)?.click();
    companions.append(portrait);
  }
  bar.append(companions);
  const panel = document.createElement('section');
  panel.id = 'desk-tools';
  panel.popover = 'auto';
  panel.setAttribute('aria-label', 'Desk tools');
  document.body.append(panel);

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = 'desk-tools-trigger';
  trigger.popoverTargetElement = panel;
  trigger.innerHTML = '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 6h4m4 0h8M2 14h8m4 0h4"/><circle cx="8" cy="6" r="2"/><circle cx="12" cy="14" r="2"/></svg> Tools';
  function place() {
    // The writing table has no header.
    const parent = document.body.classList.contains('kt-p-table') ? document.body : bar;
    if (trigger.parentNode !== parent) {
      if (panel.matches(':popover-open')) panel.hidePopover();
      parent.append(trigger);
    }
  }
  place();
  new MutationObserver(place).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function action(text, run, stayOpen = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.onclick = () => {
      if (!stayOpen) panel.hidePopover();
      run();
    };
    panel.append(button);
  }
  function shortcut(selector, label) {
    const original = document.querySelector(selector);
    if (!original || original.hidden || original.disabled) return;
    action(label || original.textContent.trim(), () => original.click());
  }
  panel.addEventListener('beforetoggle', event => {
    if (event.newState !== 'open') {
      // Cancel the existing interruption picker if dismissed with Escape.
      panel.querySelector('[data-intr=""]')?.click();
      return;
    }
    panel.replaceChildren();
    const home = document.body.classList.contains('kt-p-home');
    const status = home && document.querySelector('.kqp-painted > .kqp-id');
    if (status) {
      const progress = status.cloneNode(true);
      progress.className = 'desk-progress';
      progress.addEventListener('click', e => {
        if (e.target.closest('button')) panel.hidePopover();
      });
      panel.append(progress);
    }
    if (window.MoonLab?.lecPicker) action('Lecture scroll', () => window.MoonLab.lecPicker());
    shortcut('#kqp-sun [data-srs]');
    const interrupt = document.getElementById('kg-intr');
    if (interrupt) action('Log interruption', () => {
      interrupt.click();
      const reasons = document.getElementById('kg-intr-menu');
      if (!reasons) return;
      panel.replaceChildren(reasons);
      reasons.querySelector('button')?.focus();
      reasons.addEventListener('click', e => {
        if (e.target.closest('[data-intr]') && panel.matches(':popover-open')) panel.hidePopover();
      });
    }, true);
    shortcut('#kg-park', 'Park a thought');
    shortcut('#kg-council-launch', 'Talk to Iroha');
    const stats = document.getElementById('ame-stat');
    if (stats?.textContent.trim()) shortcut('#ame-stat');
    const study = document.getElementById('kg-hw');
    if (study && !study.hidden && study.textContent) {
      const buddy = document.createElement('p');
      buddy.textContent = study.textContent;
      panel.append(buddy);
    }
    if (home && bar.querySelector('.kqp-live')) {
      for (const mode of bar.querySelectorAll('#kg-mode [data-mode]')) {
        action(mode.getAttribute('aria-label'), () => mode.click());
        panel.lastElementChild.setAttribute('aria-pressed', mode.getAttribute('aria-pressed'));
      }
    }
    shortcut('#kdl-pill');
    shortcut('#kl-pill');
    shortcut('#fy-pop .fy-pill', 'Fang Yuan');
    if (home && window.KgQuarters) {
      const labels = document.querySelector('.kqp-guide [data-qlabels]');
      if (labels) action(labels.textContent, () => labels.click());
    }
  });
  document.addEventListener('click', event => {
    if (event.target.closest?.('[data-room-chat]')) document.getElementById('kg-dock-launch')?.click();
  });
  document.body.classList.add('desk-organized');
})();
