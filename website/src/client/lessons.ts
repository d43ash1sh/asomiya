// The interactive lessons page (markup: website/content/lessons.mjs). The editor, the Run button
// and the output belong to playground.ts; this script puts the lesson text beside them, and after
// every run (the 'asomiya:run-finished' event) checks the answer and remembers what is done.
// Everything the learner sees is built from text nodes: lesson text is never inserted as HTML.

import { BAR_KEYS, keyInsert, prefersRoman, type BarKey } from '../playground/keybar';
import { drawCertificate } from './certificate';
import { check, compare, slip, toAssameseDigits } from './lessons-check';
import { LESSONS, UI, type Lesson, type Text } from './lessons-data';
import { load, save } from './storage';

const DONE_KEY = 'asomiya-lessons-done';
/** Set once the visitor has pressed Start (or finished anything): the welcome card never returns by itself. */
const WELCOMED_KEY = 'asomiya-lessons-welcomed';
/** After this many wrong tries, "Show the answer" appears. */
const ANSWER_AFTER = 2;

const lang: keyof Text = document.documentElement.lang === 'as' ? 'as' : 'en';
const ui = UI[lang];

function byId(id: string): HTMLElement | null {
  return document.getElementById(id);
}

function textarea(id: string): HTMLTextAreaElement | null {
  const node = document.getElementById(id);
  return node instanceof HTMLTextAreaElement ? node : null;
}

/** ‹code› in lesson text becomes <code>; everything else is plain text. */
function richText(parent: HTMLElement, text: string): void {
  const parts = text.split(/‹([^›]*)›/);
  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      const code = document.createElement('code');
      code.textContent = part;
      parent.append(code);
    } else if (part !== '') {
      parent.append(document.createTextNode(part));
    }
  });
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className !== undefined) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** The keys a beginner needs, so no Assamese keyboard is required. */
const LESSON_KEYS = [
  'কোৱা',
  '" "',
  '( )',
  '{ }',
  '=',
  '+',
  '<',
  'ধৰা',
  'যদি',
  "নহ'লে",
  'যেতিয়ালৈকে',
  'ফাংচন',
  'ঘূৰাইদিয়া',
  'সোধা',
];

/** A row of tap-to-insert keys above the lesson's editor. */
function addKeys(editor: HTMLTextAreaElement): void {
  const row = el('div', 'lesson-keys');
  row.setAttribute('role', 'toolbar');
  row.setAttribute('aria-label', ui.keysLabel);
  const keys: { button: HTMLButtonElement; key: BarKey }[] = [];
  for (const label of LESSON_KEYS) {
    const key = BAR_KEYS.find((k) => k.label === label);
    if (key === undefined) continue;
    const button = el('button', key.roman === undefined ? 'key key-symbol' : 'key');
    button.type = 'button';
    button.addEventListener('click', () => {
      const insert = keyInsert(
        key,
        editor.value,
        editor.selectionStart,
        prefersRoman(editor.value),
      );
      const start = editor.selectionStart;
      editor.focus();
      editor.setRangeText(insert.text, start, editor.selectionEnd, 'end');
      editor.setSelectionRange(start + insert.cursor, start + insert.cursor);
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    });
    keys.push({ button, key });
    row.append(button);
  }
  const relabel = (): void => {
    const roman = prefersRoman(editor.value);
    for (const { button, key } of keys) {
      const word = roman && key.roman !== undefined ? key.roman : key.label;
      button.textContent = key.kind === 'call' ? `${word}()` : word;
    }
  };
  editor.addEventListener('input', relabel);
  relabel();
  editor.closest('.editor')?.before(row);
}

function readDone(): Set<string> {
  try {
    const parsed: unknown = JSON.parse(load(DONE_KEY) ?? '[]');
    if (Array.isArray(parsed)) {
      const ids = LESSONS.map((l) => l.id);
      return new Set(parsed.filter((x): x is string => typeof x === 'string' && ids.includes(x)));
    }
  } catch {
    // Unreadable saved progress: start fresh.
  }
  return new Set();
}

function setupLessons(): void {
  const count = byId('lesson-count');
  const steps = byId('lesson-steps');
  const title = byId('lesson-title');
  const content = byId('lesson-content');
  const feedback = byId('lesson-feedback');
  const actions = byId('lesson-actions');
  const editor = textarea('editor');
  const stdin = textarea('stdin');
  if (!count || !steps || !title || !content || !feedback || !actions || !editor || !stdin) return;

  addKeys(editor);
  const done = readDone();
  let index = 0;
  let failures = 0;
  let hintOpen = false;
  let finished = false;
  /** 'welcome' is the card for first-time visitors (and the list of all lessons); 'lesson' is a lesson. */
  let view: 'welcome' | 'lesson' = 'lesson';

  const first = LESSONS[0];
  if (first === undefined) return;
  const lessonAt = (i: number): Lesson => LESSONS[i] ?? first;
  const text = (t: Text): string => t[lang];

  // A link like /lessons/#4 opens lesson 4; otherwise start at the first lesson not done yet.
  const fromHash = Number.parseInt(location.hash.replace('#', ''), 10);
  const deepLink = Number.isInteger(fromHash) && fromHash >= 1 && fromHash <= LESSONS.length;
  if (deepLink) {
    index = fromHash - 1;
  } else {
    const firstOpen = LESSONS.findIndex((l) => !done.has(l.id));
    index = firstOpen === -1 ? 0 : firstOpen;
  }
  // First visit with no link to a lesson: show the welcome card before anything else.
  if (!deepLink && done.size === 0 && load(WELCOMED_KEY) !== '1') view = 'welcome';

  const cheer = (reaction: 'delighted' | 'wink' | 'surprised'): void => {
    document.dispatchEvent(new CustomEvent('asomiya:mascot', { detail: reaction }));
  };

  const setEditor = (source: string): void => {
    editor.value = source;
    // playground.ts listens for this to redraw the line numbers.
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const say = (message: string, kind: 'idle' | 'ok' | 'wrong' | 'error'): void => {
    feedback.className = `lesson-feedback is-${kind}`;
    feedback.textContent = '';
    if (message === '') return;
    const icon = el(
      'span',
      'lesson-feedback-icon',
      kind === 'ok' ? '✓' : kind === 'idle' ? '▶' : '!',
    );
    icon.setAttribute('aria-hidden', 'true');
    feedback.append(icon, el('span', undefined, message));
    // The next step sits right beside the good news.
    if (kind === 'ok' && index < LESSONS.length - 1) {
      const onward = el('button', 'btn btn-primary btn-sm lesson-onward', `${ui.next} →`);
      onward.type = 'button';
      onward.addEventListener('click', () => {
        goTo(index + 1);
        title.scrollIntoView({ block: 'start' });
      });
      feedback.append(onward);
    }
  };

  /** Expected and printed output side by side, with the lines that differ marked. */
  const showDifference = (expected: string, got: string): void => {
    const table = el('table', 'lesson-diff');
    const head = el('tr');
    head.append(el('th', undefined, ui.expected), el('th', undefined, ui.yours));
    table.append(head);
    for (const row of compare(expected, got).slice(0, 12)) {
      const tr = el('tr', row.same ? undefined : 'is-different');
      tr.append(
        el('td', undefined, toAssameseDigits(row.expected)),
        el('td', undefined, toAssameseDigits(row.got)),
      );
      table.append(tr);
    }
    feedback.append(table);
  };

  /** Name box and buttons for the picture a learner can keep or share. */
  const certificate = (): HTMLElement => {
    const box = el('div', 'lesson-cert');
    box.append(el('h3', undefined, ui.certHeading));
    const name = el('input', 'lesson-cert-name');
    name.type = 'text';
    name.maxLength = 40;
    name.placeholder = ui.certName;
    name.setAttribute('aria-label', ui.certName);
    const picture = async (): Promise<File | null> => {
      const blob = await drawCertificate(name.value, LESSONS.length, lang);
      return blob === null ? null : new File([blob], 'asomiya-lessons.png', { type: 'image/png' });
    };
    const download = el('button', 'btn btn-primary btn-sm', ui.certDownload);
    download.type = 'button';
    download.addEventListener('click', () => {
      void picture().then((file) => {
        if (file === null) return;
        const link = el('a');
        link.href = URL.createObjectURL(file);
        link.download = file.name;
        link.click();
        setTimeout(() => {
          URL.revokeObjectURL(link.href);
        }, 1000);
      });
    });
    const buttons = el('div', 'lesson-buttons');
    buttons.append(download);
    // Only phones and some browsers can hand a picture to another app.
    const probe = new File([], 'a.png', { type: 'image/png' });
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [probe] })) {
      const share = el('button', 'btn btn-secondary btn-sm', ui.certShare);
      share.type = 'button';
      share.addEventListener('click', () => {
        void picture().then(async (file) => {
          if (file === null) return;
          try {
            await navigator.share({ files: [file], text: 'https://asomiya.codes/lessons/' });
          } catch {
            // The learner closed the share sheet.
          }
        });
      });
      buttons.append(share);
    }
    box.append(name, buttons);
    return box;
  };

  const showInput = (lesson: Lesson): void => {
    const panel = stdin.closest('details');
    if (panel !== null) panel.hidden = lesson.stdin === undefined;
  };

  const goTo = (i: number): void => {
    view = 'lesson';
    save(WELCOMED_KEY, '1');
    index = Math.max(0, Math.min(LESSONS.length - 1, i));
    failures = 0;
    hintOpen = false;
    finished = false;
    const lesson = lessonAt(index);
    setEditor(lesson.starter);
    stdin.value = lesson.stdin ?? '';
    showInput(lesson);
    byId('clear')?.click();
    history.replaceState(null, '', `#${index + 1}`);
    render();
    say(ui.runPrompt, 'idle');
  };

  /** The welcome card: what the lessons are, the list of all ten, and one big button. */
  const renderWelcome = (): void => {
    count.textContent = ui.progress(done.size, LESSONS.length);
    title.textContent = ui.welcomeTitle;
    steps.replaceChildren();
    say('', 'idle');

    const intro = el('p', 'lesson-welcome-intro', ui.welcomeIntro);
    const meta = el('p', 'lesson-note', ui.welcomeMeta);
    const list = el('ol', 'lesson-list');
    LESSONS.forEach((lesson, i) => {
      const item = el('li');
      const button = el('button', 'lesson-list-item');
      button.type = 'button';
      const number = el('span', 'lesson-list-number', String(i + 1));
      number.setAttribute('aria-hidden', 'true');
      button.append(number, el('span', 'lesson-list-title', text(lesson.title)));
      if (done.has(lesson.id)) {
        const tick = el('span', 'lesson-list-done', '✓');
        tick.setAttribute('aria-hidden', 'true');
        button.append(tick);
        button.classList.add('is-done');
      }
      button.addEventListener('click', () => {
        goTo(i);
      });
      item.append(button);
      list.append(item);
    });
    const section = el('section', 'lesson-section');
    section.append(el('h2', 'lesson-label', ui.welcomeList), list);

    // The Start button comes first, so it is on screen without scrolling.
    const startAt = Math.max(
      0,
      LESSONS.findIndex((l) => !done.has(l.id)),
    );
    const resuming = done.size > 0 && done.size < LESSONS.length;
    const start = el(
      'button',
      'btn btn-primary',
      resuming ? ui.welcomeContinue(startAt + 1) : ui.welcomeStart,
    );
    start.type = 'button';
    start.addEventListener('click', () => {
      goTo(resuming ? startAt : 0);
    });
    const playground = el('a', 'btn btn-ghost btn-sm', ui.welcomePlayground);
    playground.href = '../playground/';
    const buttons = el('div', 'lesson-buttons lesson-welcome-buttons');
    buttons.append(start, playground);

    content.replaceChildren(intro, meta, buttons, section);
    if (done.size === LESSONS.length) content.prepend(certificate());
    actions.replaceChildren();
  };

  const renderSteps = (): void => {
    steps.replaceChildren(
      ...LESSONS.map((lesson, i) => {
        const item = el('li');
        const button = el('button', 'lesson-step', String(i + 1));
        button.type = 'button';
        button.title = text(lesson.title);
        button.setAttribute('aria-label', `${i + 1}. ${text(lesson.title)}`);
        if (i === index) button.setAttribute('aria-current', 'step');
        if (done.has(lesson.id)) button.classList.add('is-done');
        button.addEventListener('click', () => {
          goTo(i);
        });
        item.append(button);
        return item;
      }),
    );
  };

  const renderActions = (): void => {
    const lesson = lessonAt(index);
    const row = el('div', 'lesson-buttons');
    const button = (label: string, onClick: () => void, className = 'btn btn-secondary btn-sm') => {
      const b = el('button', className, label);
      b.type = 'button';
      b.addEventListener('click', onClick);
      return b;
    };
    row.append(
      button(hintOpen ? ui.hideHint : ui.hintButton, () => {
        hintOpen = !hintOpen;
        render();
      }),
    );
    if (failures >= ANSWER_AFTER) {
      row.append(
        button(ui.answerButton, () => {
          setEditor(lesson.solution);
          say(ui.runPrompt, 'idle');
        }),
      );
    }
    row.append(
      button(
        ui.resetButton,
        () => {
          goTo(index);
        },
        'btn btn-ghost btn-sm',
      ),
      button(
        ui.allLessons,
        () => {
          view = 'welcome';
          render();
        },
        'btn btn-ghost btn-sm',
      ),
    );
    const nav = el('div', 'lesson-nav');
    const previous = button(
      ui.previous,
      () => {
        goTo(index - 1);
      },
      'btn btn-ghost btn-sm',
    );
    previous.disabled = index === 0;
    const next = button(
      ui.next,
      () => {
        goTo(index + 1);
      },
      done.has(lesson.id) ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm',
    );
    next.disabled = index === LESSONS.length - 1;
    nav.append(previous, next);
    actions.replaceChildren(row, nav);
  };

  const renderContent = (): void => {
    const lesson = lessonAt(index);
    const nodes: HTMLElement[] = [];

    const idea = el('section', 'lesson-section');
    idea.append(el('h2', 'lesson-label', ui.learnLabel));
    const ideaText = el('p');
    richText(ideaText, text(lesson.learn));
    idea.append(ideaText);
    if (index === 0) {
      const note = el('p', 'lesson-note');
      richText(note, ui.keywordsNote);
      idea.append(note);
    }
    nodes.push(idea);

    const task = el('section', 'lesson-section lesson-task');
    task.append(el('h2', 'lesson-label', ui.taskLabel));
    const taskText = el('p');
    richText(taskText, text(lesson.task));
    task.append(taskText);
    task.append(el('p', 'lesson-expect-label', ui.expectLabel));
    task.append(el('pre', 'lesson-expect', toAssameseDigits(lesson.expect)));
    nodes.push(task);

    if (hintOpen) {
      const hint = el('section', 'lesson-section lesson-hint');
      const hintText = el('p');
      richText(hintText, text(lesson.hint));
      hint.append(hintText);
      nodes.push(hint);
    }

    if (finished) {
      const card = el('section', 'lesson-finished');
      card.append(el('h2', undefined, ui.finishedTitle), el('p', undefined, ui.finishedText));
      const links = el('p', 'lesson-finished-links');
      const playground = el('a', 'btn btn-primary btn-sm', ui.finishedPlayground);
      playground.href = '../playground/';
      const guide = el('a', 'btn btn-secondary btn-sm', ui.finishedLearn);
      guide.href = '../learn/';
      const again = el('button', 'btn btn-ghost btn-sm', ui.finishedRestart);
      again.type = 'button';
      again.addEventListener('click', () => {
        goTo(0);
      });
      links.append(playground, guide, again);
      card.append(certificate(), links);
      nodes.push(card);
    }

    content.replaceChildren(...nodes);
  };

  const render = (): void => {
    if (view === 'welcome') {
      renderWelcome();
      return;
    }
    const lesson = lessonAt(index);
    count.textContent = `${ui.lesson(index + 1, LESSONS.length)}  ·  ${ui.progress(done.size, LESSONS.length)}`;
    title.textContent = text(lesson.title);
    renderSteps();
    renderContent();
    renderActions();
  };

  // ── after every run: is it right? ───────────────────────────────────
  document.addEventListener('asomiya:run-finished', (event) => {
    if (view !== 'lesson') return;
    const detail = (event as CustomEvent<{ source: string; output: string; error: string | null }>)
      .detail;
    const lesson = lessonAt(index);
    const verdict = check(lesson, detail.source, detail.output, detail.error);
    if (verdict.kind === 'ok') {
      done.add(lesson.id);
      save(DONE_KEY, JSON.stringify([...done]));
      const last = index === LESSONS.length - 1 || done.size === LESSONS.length;
      finished = done.size === LESSONS.length;
      render();
      say(last && finished ? ui.okLast : ui.ok, 'ok');
      if (matchMedia('(max-width: 920px)').matches) feedback.scrollIntoView({ block: 'nearest' });
      cheer('delighted');
      return;
    }
    failures += 1;
    // On a phone the answer is below the editor and output: bring it into view.
    if (matchMedia('(max-width: 920px)').matches) {
      requestAnimationFrame(() => {
        feedback.scrollIntoView({ block: 'nearest' });
      });
    }
    if (verdict.kind === 'error') {
      render();
      say(ui.hasError, 'error');
      const mistake = slip(detail.source);
      if (mistake !== null) {
        const tip = mistake === 'quote' ? ui.tipQuote : ui.tipBracket;
        feedback.append(el('p', 'lesson-tip', tip));
      }
      cheer('surprised');
    } else if (verdict.kind === 'wrong') {
      render();
      say(verdict.got === '' ? ui.printedNothing : ui.compare, 'wrong');
      if (verdict.got !== '') showDifference(lesson.expect, verdict.got);
      cheer('wink');
    } else {
      render();
      say(ui.needsWord(verdict.words.join(' / ')), 'wrong');
      cheer('wink');
    }
  });

  if (view === 'welcome') {
    // Behind the card the editor shows the first lesson's code, so the page is not empty.
    setEditor(lessonAt(index).starter);
    stdin.value = lessonAt(index).stdin ?? '';
    showInput(lessonAt(index));
    render();
  } else {
    goTo(index);
  }
}

setupLessons();
