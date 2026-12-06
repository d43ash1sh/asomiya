// The downloads milestone (MILESTONE in site.config.mjs). Two parts, both written into the page by
// the site generator:
//
// - a thin bar above the top menu. Its × hides it and remembers that; theme.ts reads the same key
//   before the page paints, so a closed bar never flashes on the next page.
// - a popup in a <template>. It opens once, a moment after the first page of a visit loads, and
//   stays away for 30 days after it is closed. It uses <dialog>, so focus, Escape and the dimmed
//   backdrop behave the way the browser's own dialogs do. Clicking outside the card closes it too.
//
// While the popup shows, the smaller lessons banner (banner.ts) stays away for that visit, so the
// two never stack.

import { load, MILESTONE_BAR_KEY, save } from './storage';

const POPUP_KEY = 'asomiya-milestone-popup-closed';
const LESSONS_SEEN_KEY = 'asomiya-lessons-banner-seen';
const AWAY_DAYS = 30;
const DELAY_MS = 1200;

const id = document.documentElement.dataset['milestone'] ?? '';

function setupBar(): void {
  const bar = document.querySelector<HTMLElement>('[data-announce]');
  const close = bar?.querySelector<HTMLButtonElement>('[data-announce-close]');
  if (bar == null || close == null) return;
  close.addEventListener('click', () => {
    save(MILESTONE_BAR_KEY, id);
    bar.classList.add('is-closing');
    const remove = (): void => {
      document.documentElement.dataset['announce'] = 'closed';
    };
    bar.addEventListener('transitionend', remove, { once: true });
    setTimeout(remove, 400);
  });
}

function closedRecently(): boolean {
  const saved = load(POPUP_KEY);
  if (saved === null) return false;
  const [savedId, at] = saved.split('|');
  return savedId === id && Date.now() - Number(at) < AWAY_DAYS * 24 * 60 * 60 * 1000;
}

function setupPopup(): void {
  const template = document.querySelector<HTMLTemplateElement>('#milestone-template');
  if (template === null || closedRecently()) return;
  const dialog = template.content.querySelector('dialog');
  if (dialog === null || typeof dialog.showModal !== 'function') return;

  // Keep the lessons banner away for this visit (banner.ts checks this as it starts).
  try {
    sessionStorage.setItem(LESSONS_SEEN_KEY, '1');
  } catch {
    // Without session storage both may show on one visit: harmless.
  }

  const remember = (): void => {
    save(POPUP_KEY, `${id}|${Date.now()}`);
  };
  const shut = (): void => {
    if (!dialog.open) return;
    dialog.classList.add('is-closing');
    const done = (): void => {
      dialog.close();
    };
    dialog.addEventListener('animationend', done, { once: true });
    setTimeout(done, 320);
  };

  dialog.querySelector('[data-ms-close]')?.addEventListener('click', () => {
    remember();
    shut();
  });
  for (const link of dialog.querySelectorAll('[data-ms-go]'))
    link.addEventListener('click', remember);
  // Escape: the browser closes the dialog itself; play the exit instead.
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    remember();
    shut();
  });
  // A click on the backdrop lands on the <dialog> element itself, outside the card.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      remember();
      shut();
    }
  });
  dialog.addEventListener('close', () => {
    dialog.remove();
  });

  setTimeout(() => {
    document.body.append(dialog);
    dialog.showModal();
    // Focus the card, not the × button, so it opens without a focus ring; Tab still reaches ×.
    dialog.focus();
    remember();
  }, DELAY_MS);
}

if (id !== '') {
  setupBar();
  setupPopup();
}
