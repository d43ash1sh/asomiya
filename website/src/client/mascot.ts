// The logo on the "i" of the footer wordmark (markup in website/lib/mascot.mjs). It leans toward
// the pointer, presses a key now and then as if someone were typing, and types অ আ ক খ when it
// is pressed. All of it is decoration: without this script it is the still logo.

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Plays a CSS animation class again from the start, even if it is still running. */
function replay(element: Element, className: string): void {
  element.classList.remove(className);
  // Reading the layout makes the browser forget the old animation before the class returns.
  element.getBoundingClientRect();
  element.classList.add(className);
}

/** How far the logo leans toward the pointer, in degrees. */
const LEAN = 16;

function setupMascot(): void {
  const root = document.querySelector<HTMLElement>('[data-mascot]');
  if (root === null) return;
  const keys = [...root.querySelectorAll<SVGGElement>('[data-key]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const press = async (key: SVGGElement | undefined, ms = 130): Promise<void> => {
    if (key === undefined) return;
    key.classList.add('is-down');
    await pause(ms);
    key.classList.remove('is-down');
  };

  // ── it only wakes up while the footer is on screen ─────────────────
  // An object, so the type checker sees the observer change it.
  const state = { shown: false, landed: false };
  new IntersectionObserver((entries) => {
    state.shown = entries.some((e) => e.isIntersecting);
    // The first time: it drops onto the "i".
    if (state.shown && !state.landed) {
      state.landed = true;
      if (!calm.matches) replay(root, 'is-landing');
    }
  }).observe(root);

  // ── leans toward the pointer ───────────────────────────────────────
  let frame = 0;
  let pointer = { x: 0, y: 0 };
  const lean = (): void => {
    frame = 0;
    const box = root.getBoundingClientRect();
    const dx = pointer.x - (box.left + box.width / 2);
    const dy = pointer.y - (box.top + box.height / 2);
    // Full lean once the pointer is about half a screen away.
    const reach = Math.max(window.innerWidth, window.innerHeight) / 2;
    const x = Math.max(-1, Math.min(1, dx / reach));
    const y = Math.max(-1, Math.min(1, dy / reach));
    root.style.setProperty('--lean-x', `${(x * LEAN).toFixed(1)}deg`);
    root.style.setProperty('--lean-y', `${(-y * LEAN).toFixed(1)}deg`);
  };
  window.addEventListener(
    'pointermove',
    (event) => {
      if (!state.shown || calm.matches) return;
      pointer = { x: event.clientX, y: event.clientY };
      if (frame === 0) frame = requestAnimationFrame(lean);
    },
    { passive: true },
  );

  // ── now and then a key goes down, as if someone were typing ────────
  void (async () => {
    for (;;) {
      await pause(2400 + Math.random() * 3600);
      if (!state.shown || document.hidden || calm.matches) continue;
      await press(keys[Math.floor(Math.random() * keys.length)]);
      if (Math.random() < 0.3) {
        await pause(120);
        await press(keys[Math.floor(Math.random() * keys.length)]);
      }
    }
  })();

  // ── pressed: it types অ আ ক খ ──────────────────────────────────────
  let typing = false;
  root.addEventListener('click', () => {
    if (typing) return;
    typing = true;
    void (async () => {
      for (const key of keys) {
        await press(key, 110);
        await pause(40);
      }
      typing = false;
    })();
  });
}

setupMascot();
