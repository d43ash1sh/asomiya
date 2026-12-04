import { describe, expect, it } from 'vitest';
import {
  check,
  compare,
  normalise,
  slip,
  toAssameseDigits,
} from '../../website/src/client/lessons-check';
import { LESSONS, UI, type Lesson } from '../../website/src/client/lessons-data';
import { BUILTIN_NAMES, BUILTIN_ROMAN, KEYWORD_GLOSSARY } from '../../src/language/glossary';
import { runSource } from '../../src/run';

/** Runs a lesson's program the way the page does: the lesson's input lines, no prompts. */
function run(lesson: Lesson, source: string) {
  const lines = lesson.stdin === undefined ? [] : [lesson.stdin];
  let next = 0;
  const result = runSource(source, {
    readLine: () => (next < lines.length ? (lines[next++] ?? null) : null),
  });
  return { output: result.output, error: result.error === null ? null : result.error.message };
}

const KNOWN_WORDS = new Set<string>([
  ...KEYWORD_GLOSSARY.flatMap((k) => [k.word, ...k.aliases, ...k.roman]),
  ...Object.values(BUILTIN_NAMES),
  ...Object.values(BUILTIN_ROMAN).flat(),
]);

describe('lessons', () => {
  it('has unique ids and text in both languages', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const lesson of LESSONS) {
      for (const field of ['title', 'learn', 'task', 'hint'] as const) {
        for (const lang of ['en', 'as'] as const) {
          expect(lesson[field][lang].trim(), `${lesson.id} ${field} ${lang}`).not.toBe('');
        }
      }
      expect(lesson.expect.trim(), `${lesson.id} expect`).not.toBe('');
    }
  });

  it('marks code with matching ‹ › pairs', () => {
    for (const lesson of LESSONS) {
      for (const field of ['learn', 'task', 'hint'] as const) {
        for (const lang of ['en', 'as'] as const) {
          const text = lesson[field][lang];
          expect(text.split('‹').length, `${lesson.id} ${field} ${lang}`).toBe(
            text.split('›').length,
          );
        }
      }
    }
  });

  for (const lesson of LESSONS) {
    describe(lesson.id, () => {
      it('is solved by its own solution', () => {
        const { output, error } = run(lesson, lesson.solution);
        expect(error).toBeNull();
        expect(check(lesson, lesson.solution, output, error)).toEqual({ kind: 'ok' });
      });

      it('is not already solved by its starter code', () => {
        const { output, error } = run(lesson, lesson.starter);
        expect(check(lesson, lesson.starter, output, error).kind).not.toBe('ok');
      });

      it('only asks for words the language really has', () => {
        for (const group of lesson.uses ?? []) {
          expect(group.length).toBeGreaterThan(0);
          for (const word of group) expect(KNOWN_WORDS.has(word), word).toBe(true);
        }
      });
    });
  }

  it('accepts the same answer written with English letters and ASCII digits', () => {
    const sum = LESSONS.find((l) => l.id === 'sum');
    expect(sum).toBeDefined();
    if (sum === undefined) return;
    const roman =
      'dhora jogfol = 0\ndhora k = 1\njetialoike (k <= 10) {\n    jogfol = jogfol + k\n    k = k + 1\n}\nkowa(jogfol)';
    const { output, error } = run(sum, roman);
    expect(check(sum, roman, output, error)).toEqual({ kind: 'ok' });
  });

  it('does not count a keyword that only appears in a comment', () => {
    const hello = LESSONS[0];
    if (hello === undefined) return;
    const source = '// কোৱা\nprint_something';
    expect(check(hello, source, hello.expect, null).kind).toBe('missing');
  });

  it('compares output without caring about digit script or spacing', () => {
    expect(normalise('৫  ৬\r\n\r\n')).toBe('5 6');
    expect(normalise(' a \n b ')).toBe('a\nb');
  });

  it('shows expected output in the digits an Assamese program prints, and still accepts them', () => {
    expect(toAssameseDigits('Total: 100')).toBe('Total: ১০০');
    expect(normalise(toAssameseDigits('1\n2'))).toBe('1\n2');
  });

  it('marks only the lines of output that differ', () => {
    expect(compare('1\n2', '১\n3\n4').map((row) => row.same)).toEqual([true, false, false]);
  });

  it('spots an unpaired quotation mark or bracket', () => {
    expect(slip('কোৱা("অসম)')).toBe('quote');
    expect(slip('কোৱা("অসম"')).toBe('bracket');
    expect(slip('}')).toBe('bracket');
    expect(slip('কোৱা("( \\" {") // (')).toBeNull();
    for (const lesson of LESSONS) expect(slip(lesson.solution), lesson.id).toBeNull();
  });

  it('has the same words in both interface languages', () => {
    expect(Object.keys(UI.as).sort()).toEqual(Object.keys(UI.en).sort());
  });
});
