// Deciding whether a learner's program solves a lesson. Pure functions, no page access, so the
// same code runs in the browser and in tests/website/lessons.test.ts.

import type { Lesson } from './lessons-data';

const ASSAMESE_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Output as a comparable string: ASCII digits, tidy spaces, no trailing blank lines. */
export function normalise(text: string): string {
  return text
    .replace(/[০-৯]/g, (digit) => String(ASSAMESE_DIGITS.indexOf(digit)))
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .join('\n')
    .trim();
}

/** Digits as the program prints them by default: Assamese-script programs print ০–৯. */
export function toAssameseDigits(text: string): string {
  return text.replace(/[0-9]/g, (digit) => ASSAMESE_DIGITS.charAt(Number(digit)));
}

/** The source without comments (// to the end of the line), so a word in a comment doesn't count. */
function withoutComments(source: string): string {
  return source
    .split('\n')
    .map((line) => {
      const at = line.indexOf('//');
      return at === -1 ? line : line.slice(0, at);
    })
    .join('\n');
}

export type Verdict =
  | { readonly kind: 'ok' }
  | { readonly kind: 'error' }
  | { readonly kind: 'wrong'; readonly got: string }
  | { readonly kind: 'missing'; readonly words: readonly string[] };

/** What a run of `source` that printed `output` (or failed with `error`) means for `lesson`. */
export function check(
  lesson: Lesson,
  source: string,
  output: string,
  error: string | null,
): Verdict {
  if (error !== null) return { kind: 'error' };
  const got = normalise(output);
  if (got !== normalise(lesson.expect)) return { kind: 'wrong', got };
  const code = withoutComments(source);
  for (const group of lesson.uses ?? []) {
    if (!group.some((word) => code.includes(word))) return { kind: 'missing', words: group };
  }
  return { kind: 'ok' };
}
