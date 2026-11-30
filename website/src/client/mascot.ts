// The character at the top of the home page (markup in website/lib/mascot.mjs). A port of the
// page-mascot React component (MIT, Kamran Ahmed: https://github.com/nilbuild/page-mascot) to
// plain TypeScript: its head turns toward the pointer, and booping it plays a reaction.

const DIRECTIONS = [
  'up-left',
  'up',
  'up-right',
  'left',
  'center',
  'right',
  'down-left',
  'down',
  'down-right',
] as const;

const REACTIONS = [
  'blink',
  'heart',
  'sparkle',
  'surprised',
  'wink',
  'bashful',
  'sleepy',
  'dizzy',
  'delighted',
] as const;

type Direction = (typeof DIRECTIONS)[number];
type Reaction = (typeof REACTIONS)[number];

// Clockwise from the right, matching atan2 with y pointing down.
const CLOCKWISE: readonly Direction[] = [
  'right',
  'down-right',
  'down',
  'down-left',
  'left',
  'up-left',
  'up',
  'up-right',
];
const SECTOR = (Math.PI * 2) / CLOCKWISE.length;
/** How far past a sector's edge the pointer must go before the head turns. */
const HYSTERESIS = 0.12;
/** Closer than this to the face, it looks straight ahead. */
const DEAD_ZONE = 70;

const PAYOFFS: readonly Reaction[] = ['heart', 'sparkle', 'delighted'];
const BOOP_PAYOFF = 120;
const BOOP_END = 560;
const SQUASH_MS = 420;
const DIZZY_AFTER = 4;
const DIZZY_WINDOW = 1600;
const DIZZY_END = 1100;

const SQUASH: Keyframe[] = [
  { transform: 'scale(1, 1)', easing: 'ease-in' },
  { transform: 'scale(1.10, 0.86)', offset: 0.18, easing: 'ease-out' },
  { transform: 'scale(0.95, 1.08)', offset: 0.45, easing: 'ease-in-out' },
  { transform: 'scale(1.03, 0.97)', offset: 0.72, easing: 'ease-in-out' },
  { transform: 'scale(1, 1)' },
];

/** A 3x3 sheet drawn at 300%: each cell is a clean 0/50/100% step on both axes. */
function showCell(layer: HTMLElement, index: number): void {
  layer.style.backgroundPosition = `${(index % 3) * 50}% ${Math.floor(index / 3) * 50}%`;
}

const wrap = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

function setupMascot(): void {
  const root = document.querySelector<HTMLButtonElement>('[data-mascot]');
  const body = root?.querySelector<HTMLElement>('[data-mascot-body]');
  const directions = root?.querySelector<HTMLElement>('[data-mascot-directions]');
  const reactions = root?.querySelector<HTMLElement>('[data-mascot-reactions]');
  if (!root || !body || !directions || !reactions) return;

  const look = (direction: Direction): void => {
    showCell(directions, DIRECTIONS.indexOf(direction));
  };
  const react = (reaction: Reaction | null): void => {
    showCell(reactions, REACTIONS.indexOf(reaction ?? 'blink'));
    reactions.classList.toggle('is-off', reaction === null);
    directions.classList.toggle('is-off', reaction !== null);
  };
  look('center');
  react(null);

  // ── the head follows the pointer (only with a mouse or trackpad) ───
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let sector = -1;
    let pointer: { x: number; y: number } | null = null;
    const aim = (): void => {
      if (pointer === null) return;
      const box = root.getBoundingClientRect();
      const dx = pointer.x - (box.left + box.width / 2);
      const dy = pointer.y - (box.top + box.height / 2);
      if (Math.hypot(dx, dy) < DEAD_ZONE) {
        sector = -1;
        look('center');
        return;
      }
      // Hold the current sector until the pointer is well past its edge.
      const angle = Math.atan2(dy, dx);
      if (sector !== -1 && Math.abs(wrap(angle - sector * SECTOR)) < SECTOR / 2 + HYSTERESIS) {
        return;
      }
      sector = (Math.round(angle / SECTOR) + CLOCKWISE.length) % CLOCKWISE.length;
      look(CLOCKWISE[sector] ?? 'center');
    };
    window.addEventListener(
      'pointermove',
      (event) => {
        pointer = { x: event.clientX, y: event.clientY };
        aim();
      },
      { passive: true },
    );
    window.addEventListener('scroll', aim, { passive: true });
  }

  // ── boop: a blink, then a heart, sparkle or grin; four quick boops make it dizzy ──
  let timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, next: Reaction | null): void => {
    timers.push(
      setTimeout(() => {
        react(next);
      }, ms),
    );
  };

  // Other scripts can ask for a reaction (the lessons page cheers when an answer is right).
  document.addEventListener('asomiya:mascot', (event) => {
    const asked: unknown = (event as CustomEvent<unknown>).detail;
    const reaction = REACTIONS.find((r) => r === asked);
    if (reaction === undefined) return;
    for (const timer of timers) clearTimeout(timer);
    timers = [];
    react(reaction);
    later(1400, null);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      body.animate(SQUASH, { duration: SQUASH_MS, easing: 'linear' });
    }
  });

  const boops = { count: 0, at: 0 };
  root.addEventListener('click', () => {
    for (const timer of timers) clearTimeout(timer);
    timers = [];

    const now = Date.now();
    boops.count = now - boops.at < DIZZY_WINDOW ? boops.count + 1 : 1;
    boops.at = now;
    if (boops.count >= DIZZY_AFTER) {
      boops.count = 0;
      react('dizzy');
      later(DIZZY_END, null);
    } else {
      react('blink');
      later(BOOP_PAYOFF, PAYOFFS[(boops.count - 1) % PAYOFFS.length] ?? 'heart');
      later(BOOP_END, null);
    }

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    body.animate(SQUASH, { duration: SQUASH_MS, easing: 'linear' });
  });
}

setupMascot();
