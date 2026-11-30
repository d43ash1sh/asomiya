// A short announcement for the lessons. It slides in soon after a page opens, counts down five
// seconds with a thin line along its bottom edge, and leaves by itself. The × closes it at once
// (and keeps it away for two weeks). It only appears once per visit, never on the lessons or
// playground pages, and never for someone who has already started the lessons.
//
// Hovering or focusing it pauses the countdown, so anyone who wants to read or press the button
// has time. Everything on it is built from text nodes; the styles are in styles.css.

import { load, save } from './storage';

const CLOSED_KEY = 'asomiya-lessons-banner-closed';
const SEEN_KEY = 'asomiya-lessons-banner-seen';
const WELCOMED_KEY = 'asomiya-lessons-welcomed';
/** How long a closed banner stays away. */
const AWAY_DAYS = 14;
/** The pause after the page opens, so the banner doesn't compete with the page loading. */
const DELAY_MS = 900;

const WORDS = {
  en: {
    region: 'Announcement',
    label: 'New',
    title: 'Learn Asomiya in 10 short lessons',
    text: 'Write code, press Run, and the page checks your answer. Free, in your browser.',
    cta: 'Start lesson 1',
    close: 'Close',
  },
  as: {
    region: 'ঘোষণা',
    label: 'নতুন',
    title: '১০টা চুটি পাঠত অসমীয়া শিকক',
    text: "ক'ড লিখক, চলাওক টিপক, উত্তৰ পৰীক্ষা কৰক। বিনামূলীয়া, ব্ৰাউজাৰতেই।",
    cta: 'পাঠ ১ আৰম্ভ কৰক',
    close: 'বন্ধ কৰক',
  },
} as const;

function seenThisVisit(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Without session storage the banner may show again on the next page: harmless.
  }
}

function recentlyClosed(): boolean {
  const closedAt = Number(load(CLOSED_KEY));
  return Number.isFinite(closedAt) && Date.now() - closedAt < AWAY_DAYS * 24 * 60 * 60 * 1000;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function setupBanner(): void {
  // Not on the pages where people are already learning or coding.
  if (document.body.classList.contains('layout-playground')) return;
  if (seenThisVisit() || recentlyClosed() || load(WELCOMED_KEY) === '1') return;
  // The "Lessons" link in the top menu knows the right address from any page.
  const menuLink = document.querySelector<HTMLAnchorElement>('.topnav-links a[href$="lessons/"]');
  if (menuLink === null) return;

  const words = WORDS[document.documentElement.lang === 'as' ? 'as' : 'en'];

  const banner = element('aside', 'lesson-banner');
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', words.region);

  // The gold অ key from the logo.
  const mark = element('div', 'lesson-banner-mark', 'অ');
  mark.setAttribute('aria-hidden', 'true');

  const body = element('div', 'lesson-banner-body');
  body.append(
    element('span', 'lesson-banner-label', words.label),
    element('p', 'lesson-banner-title', words.title),
    element('p', 'lesson-banner-text', words.text),
  );
  const cta = element('a', 'btn btn-primary btn-sm lesson-banner-cta', words.cta);
  cta.href = menuLink.href;
  body.append(cta);

  const close = element('button', 'lesson-banner-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', words.close);

  // A line along the bottom edge shrinks over five seconds; when it ends, the banner leaves.
  const timer = element('span', 'lesson-banner-timer');
  timer.setAttribute('aria-hidden', 'true');

  banner.append(mark, body, close, timer);

  let leaving = false;
  const leave = (remember: boolean): void => {
    if (leaving) return;
    leaving = true;
    if (remember) save(CLOSED_KEY, String(Date.now()));
    document.removeEventListener('keydown', onKey);
    banner.classList.remove('is-in');
    banner.classList.add('is-out');
    // Gone from the page once the exit has played (or at once if there is no animation).
    const remove = (): void => {
      banner.remove();
    };
    banner.addEventListener('transitionend', remove, { once: true });
    setTimeout(remove, 600);
  };
  function onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') leave(true);
  }

  close.addEventListener('click', () => {
    leave(true);
  });
  // Pressing the button means the visitor is on their way: no need to remember a dismissal.
  cta.addEventListener('click', () => {
    markSeen();
  });
  timer.addEventListener('animationend', () => {
    leave(false);
  });
  document.addEventListener('keydown', onKey);

  setTimeout(() => {
    document.body.append(banner);
    markSeen();
    // One frame later, so the slide-in plays.
    requestAnimationFrame(() => {
      banner.classList.add('is-in');
    });
  }, DELAY_MS);
}

setupBanner();
