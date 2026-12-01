import { runtimeError } from '../errors/runtime-error';
import { BUILTIN_NAMES, BUILTIN_ROMAN, type BuiltinKey } from '../language/glossary';
import { ROMAN_TYPE_NAMES, typeName, type ValueKind } from '../language/types';
import { assameseDigitsToAscii, graphemes } from '../lexer/unicode';
import { formatGregorianAssamese, isValidGregorianDate, todayYmd, toBhaskarabda } from './calendar';
import { reprValue } from './display';
import { MAX_LIST_LENGTH, MAX_TEXT_LENGTH } from './limits';
import {
  NULL,
  bool,
  list,
  num,
  str,
  type BuiltinContext,
  type BuiltinFunctionValue,
  type ListValue,
  type NumberValue,
  type StringValue,
  type Value,
} from './values';

function builtin(
  name: string,
  minArgs: number,
  maxArgs: number,
  call: BuiltinFunctionValue['call'],
): BuiltinFunctionValue {
  return { kind: 'function', variant: 'builtin', name, minArgs, maxArgs, call };
}

function argAt(args: readonly Value[], index: number): Value {
  return args[index] ?? NULL;
}

function typeError(
  name: string,
  index: number,
  expected: readonly ValueKind[],
  got: Value,
  ctx: BuiltinContext,
): never {
  throw runtimeError(
    'R014',
    { name, position: index + 1, expected, got: got.kind },
    ctx.argSpans[index] ?? ctx.callSpan,
  );
}

const ASCII_NUMBER = /^-?[0-9]+(\.[0-9]+)?$/;
const ASSAMESE_NUMBER = /^-?[০-৯]+(\.[০-৯]+)?$/u;

/** Parses "২৪", "-3.5" … Returns null for anything that isn't a plain decimal number. */
function parseNumberText(text: string): number | null {
  const trimmed = text.trim();
  if (!ASCII_NUMBER.test(trimmed) && !ASSAMESE_NUMBER.test(trimmed)) return null;
  return Number(assameseDigitsToAscii(trimmed));
}

const length = builtin(BUILTIN_NAMES.length, 1, 1, (args, ctx) => {
  const x = argAt(args, 0);
  if (x.kind === 'string') {
    ctx.chargeFor(x.value.length);
    return num(graphemes(x.value).length);
  }
  if (x.kind === 'list') return num(x.elements.length);
  return typeError(BUILTIN_NAMES.length, 0, ['string', 'list'], x, ctx);
});

const typeOf = builtin(BUILTIN_NAMES.typeOf, 1, 1, (args, ctx) => {
  const kind = argAt(args, 0).kind;
  return str(ctx.roman ? ROMAN_TYPE_NAMES[kind] : typeName(kind, 'as'));
});

const toNumber = builtin(BUILTIN_NAMES.toNumber, 1, 1, (args, ctx): NumberValue | typeof NULL => {
  const x = argAt(args, 0);
  if (x.kind === 'number') return x;
  if (x.kind === 'string') {
    const parsed = parseNumberText(x.value);
    return parsed === null ? NULL : num(parsed);
  }
  return typeError(BUILTIN_NAMES.toNumber, 0, ['string', 'number'], x, ctx);
});

const toText = builtin(BUILTIN_NAMES.toText, 1, 1, (args, ctx): StringValue =>
  str(ctx.display(argAt(args, 0))),
);

const toInteger = builtin(BUILTIN_NAMES.toInteger, 1, 1, (args, ctx) => {
  const x = argAt(args, 0);
  if (x.kind !== 'number') return typeError(BUILTIN_NAMES.toInteger, 0, ['number'], x, ctx);
  return num(Math.trunc(x.value) + 0); // `+ 0` turns -0 into 0
});

const abs = builtin(BUILTIN_NAMES.abs, 1, 1, (args, ctx) => {
  const x = argAt(args, 0);
  if (x.kind !== 'number') return typeError(BUILTIN_NAMES.abs, 0, ['number'], x, ctx);
  return num(Math.abs(x.value) + 0);
});

const round = builtin(BUILTIN_NAMES.round, 1, 1, (args, ctx) => {
  const x = argAt(args, 0);
  if (x.kind !== 'number') return typeError(BUILTIN_NAMES.round, 0, ['number'], x, ctx);
  return num(Math.round(x.value) + 0);
});

function extrema(
  name: string,
  pick: (...values: number[]) => number,
  args: readonly Value[],
  ctx: BuiltinContext,
): NumberValue {
  const numbers: number[] = [];
  for (let i = 0; i < args.length; i++) {
    const v = argAt(args, i);
    if (v.kind !== 'number') return typeError(name, i, ['number'], v, ctx);
    numbers.push(v.value);
  }
  const result = pick(...numbers);
  return num(result === 0 ? 0 : result);
}

const max = builtin(BUILTIN_NAMES.max, 2, Infinity, (args, ctx) =>
  extrema(BUILTIN_NAMES.max, Math.max, args, ctx),
);

const min = builtin(BUILTIN_NAMES.min, 2, Infinity, (args, ctx) =>
  extrema(BUILTIN_NAMES.min, Math.min, args, ctx),
);
function matchGraphemesAt(
  haystack: readonly string[],
  needle: readonly string[],
  at: number,
): boolean {
  if (at + needle.length > haystack.length) return false;
  for (let j = 0; j < needle.length; j++) {
    if (haystack[at + j] !== needle[j]) return false;
  }
  return true;
}

const split = builtin(BUILTIN_NAMES.split, 2, 2, (args, ctx) => {
  const textVal = argAt(args, 0);
  if (textVal.kind !== 'string') return typeError(BUILTIN_NAMES.split, 0, ['string'], textVal, ctx);
  const sepVal = argAt(args, 1);
  if (sepVal.kind !== 'string') return typeError(BUILTIN_NAMES.split, 1, ['string'], sepVal, ctx);

  ctx.chargeFor(textVal.value.length + sepVal.value.length);
  const clusters = graphemes(textVal.value).map((g) => g.normalize('NFC'));
  const sepClusters = graphemes(sepVal.value).map((g) => g.normalize('NFC'));

  if (sepClusters.length === 0) {
    if (clusters.length > MAX_LIST_LENGTH) {
      throw runtimeError('R019', { type: 'list', limit: MAX_LIST_LENGTH }, ctx.callSpan);
    }
    return list(clusters.map(str));
  }

  const parts: StringValue[] = [];
  let start = 0;
  let i = 0;
  while (i <= clusters.length - sepClusters.length) {
    if (matchGraphemesAt(clusters, sepClusters, i)) {
      if (parts.length >= MAX_LIST_LENGTH) {
        throw runtimeError('R019', { type: 'list', limit: MAX_LIST_LENGTH }, ctx.callSpan);
      }
      parts.push(str(clusters.slice(start, i).join('').normalize('NFC')));
      i += sepClusters.length;
      start = i;
    } else {
      i++;
    }
  }
  if (parts.length >= MAX_LIST_LENGTH) {
    throw runtimeError('R019', { type: 'list', limit: MAX_LIST_LENGTH }, ctx.callSpan);
  }
  parts.push(str(clusters.slice(start).join('').normalize('NFC')));
  return list(parts);
});

const join = builtin(BUILTIN_NAMES.join, 2, 2, (args, ctx) => {
  const target = argAt(args, 0);
  if (target.kind !== 'list') return typeError(BUILTIN_NAMES.join, 0, ['list'], target, ctx);
  const sepVal = argAt(args, 1);
  if (sepVal.kind !== 'string') return typeError(BUILTIN_NAMES.join, 1, ['string'], sepVal, ctx);

  ctx.chargeFor(target.elements.length + sepVal.value.length);
  const parts: string[] = [];
  let totalLength =
    target.elements.length > 1 ? (target.elements.length - 1) * sepVal.value.length : 0;
  if (totalLength > MAX_TEXT_LENGTH) {
    throw runtimeError('R019', { type: 'string', limit: MAX_TEXT_LENGTH }, ctx.callSpan);
  }
  for (const el of target.elements) {
    if (el.kind !== 'string') return typeError(BUILTIN_NAMES.join, 0, ['string'], el, ctx);
    totalLength += el.value.length;
    ctx.chargeFor(el.value.length);
    if (totalLength > MAX_TEXT_LENGTH) {
      throw runtimeError('R019', { type: 'string', limit: MAX_TEXT_LENGTH }, ctx.callSpan);
    }
    parts.push(el.value);
  }
  const joined = parts.join(sepVal.value).normalize('NFC');
  if (joined.length > MAX_TEXT_LENGTH) {
    throw runtimeError('R019', { type: 'string', limit: MAX_TEXT_LENGTH }, ctx.callSpan);
  }
  return str(joined);
});

const contains = builtin(BUILTIN_NAMES.contains, 2, 2, (args, ctx) => {
  const textVal = argAt(args, 0);
  if (textVal.kind !== 'string') {
    return typeError(BUILTIN_NAMES.contains, 0, ['string'], textVal, ctx);
  }
  const subVal = argAt(args, 1);
  if (subVal.kind !== 'string') {
    return typeError(BUILTIN_NAMES.contains, 1, ['string'], subVal, ctx);
  }

  ctx.chargeFor(textVal.value.length + subVal.value.length);
  const clusters = graphemes(textVal.value).map((g) => g.normalize('NFC'));
  const subClusters = graphemes(subVal.value).map((g) => g.normalize('NFC'));

  if (subClusters.length === 0) return bool(true);
  for (let i = 0; i <= clusters.length - subClusters.length; i++) {
    if (matchGraphemesAt(clusters, subClusters, i)) return bool(true);
  }
  return bool(false);
});

const append = builtin(BUILTIN_NAMES.append, 2, 2, (args, ctx) => {
  const target = argAt(args, 0);
  if (target.kind !== 'list') return typeError(BUILTIN_NAMES.append, 0, ['list'], target, ctx);
  if (target.elements.length >= MAX_LIST_LENGTH) {
    throw runtimeError('R019', { type: 'list', limit: MAX_LIST_LENGTH }, ctx.callSpan);
  }
  (target satisfies ListValue).elements.push(argAt(args, 1));
  return NULL;
});

const remove = builtin(BUILTIN_NAMES.remove, 1, 2, (args, ctx) => {
  const target = argAt(args, 0);
  if (target.kind !== 'list') return typeError(BUILTIN_NAMES.remove, 0, ['list'], target, ctx);
  if (args.length === 1) {
    if (target.elements.length === 0) throw runtimeError('R023', {}, ctx.callSpan);
    return target.elements.pop() ?? NULL;
  }
  const indexValue = argAt(args, 1);
  if (indexValue.kind !== 'number' || !Number.isInteger(indexValue.value)) {
    throw runtimeError(
      'R011',
      { value: reprValue(indexValue, ctx.roman ? 'ascii' : 'assamese', 60, ctx.roman) },
      ctx.argSpans[1] ?? ctx.callSpan,
    );
  }
  if (target.elements.length === 0) throw runtimeError('R023', {}, ctx.callSpan);
  if (indexValue.value < 0 || indexValue.value >= target.elements.length) {
    throw runtimeError(
      'R010',
      { index: indexValue.value, length: target.elements.length },
      ctx.argSpans[1] ?? ctx.callSpan,
    );
  }
  const [removed] = target.elements.splice(indexValue.value, 1);
  return removed ?? NULL;
});

const input = builtin(BUILTIN_NAMES.input, 0, 1, (args, ctx) => {
  if (ctx.readLine === null) throw runtimeError('R015', {}, ctx.callSpan);
  const prompt = args[0];
  if (prompt !== undefined) ctx.write(ctx.display(prompt));
  const line = ctx.readLine();
  if (line === null) return NULL;
  // Input is text like any other, so it obeys the same size limit.
  if (line.length > MAX_TEXT_LENGTH) {
    throw runtimeError('R019', { type: 'string', limit: MAX_TEXT_LENGTH }, ctx.callSpan);
  }
  return str(line);
});

function resolveCalendarArgs(
  name: string,
  args: readonly Value[],
  ctx: BuiltinContext,
): readonly [number, number, number] | null {
  if (args.length === 0) return todayYmd();
  if (args.length !== 3) {
    throw runtimeError('R006', { name, min: 3, max: 3, got: args.length }, ctx.callSpan);
  }
  const y = argAt(args, 0);
  if (y.kind !== 'number') return typeError(name, 0, ['number'], y, ctx);
  const m = argAt(args, 1);
  if (m.kind !== 'number') return typeError(name, 1, ['number'], m, ctx);
  const d = argAt(args, 2);
  if (d.kind !== 'number') return typeError(name, 2, ['number'], d, ctx);
  if (!isValidGregorianDate(y.value, m.value, d.value)) return null;
  return [y.value, m.value, d.value];
}

const bhaskarabda = builtin(BUILTIN_NAMES.bhaskarabda, 0, 3, (args, ctx) => {
  const ymd = resolveCalendarArgs(BUILTIN_NAMES.bhaskarabda, args, ctx);
  if (ymd === null) return NULL;
  const cal = toBhaskarabda(ymd[0], ymd[1], ymd[2]);
  return list([num(cal.year), str(cal.month), num(cal.day), str(cal.weekday), str(cal.season)]);
});

const tarikh = builtin(BUILTIN_NAMES.tarikh, 0, 3, (args, ctx) => {
  const ymd = resolveCalendarArgs(BUILTIN_NAMES.tarikh, args, ctx);
  if (ymd === null) return NULL;
  return str(formatGregorianAssamese(ymd[0], ymd[1], ymd[2], (v) => ctx.display(num(v))));
});

/** All built-ins, keyed by their (already NFC) names. */
export function createBuiltins(): ReadonlyMap<string, BuiltinFunctionValue> {
  const byKey: Readonly<Record<BuiltinKey, BuiltinFunctionValue>> = {
    length,
    typeOf,
    toNumber,
    toText,
    toInteger,
    abs,
    round,
    max,
    min,
    split,
    join,
    contains,
    append,
    remove,
    input,
    bhaskarabda,
    tarikh,
  };
  const out = new Map<string, BuiltinFunctionValue>();
  for (const key of Object.keys(byKey) as BuiltinKey[]) {
    const fn = byKey[key];
    out.set(fn.name.normalize('NFC'), fn);
    // Romanised names (BUILTIN_ROMAN) call the same function; messages use the Assamese name.
    for (const spelling of BUILTIN_ROMAN[key]) out.set(spelling, fn);
  }
  return out;
}
