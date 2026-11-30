import { keywordWord } from '../language/keywords';
import { typeName, type MessageLanguage, type ValueKind } from '../language/types';
import { asciiDigitsToAssamese } from '../lexer/unicode';
import type {
  DiagnosticCode,
  DiagnosticParams,
  Found,
  NameRole,
  Phase,
  PythonLimit,
} from './diagnostic';

type MessageDef<C extends DiagnosticCode> = Readonly<
  Record<MessageLanguage, (p: DiagnosticParams[C]) => string>
>;

/** Assamese number text: ৩০ */
const n = (value: number): string => asciiDigitsToAssamese(String(value));

const PYTHON_LIMITS: Readonly<
  Record<PythonLimit, Readonly<Record<MessageLanguage, (limit: string) => string>>>
> = {
  loops: {
    as: (l) => `Python ত এটাৰ ভিতৰত আনটোকৈ সৰ্বোচ্চ ${l}টা লুপ থাকিব পাৰে`,
    en: (l) => `Python allows at most ${l} loops inside each other`,
  },
  blocks: {
    as: (l) => `Python ত সৰ্বোচ্চ ${l} স্তৰৰ ব্লক (ব্লকৰ ভিতৰত ব্লক) থাকিব পাৰে`,
    en: (l) => `Python allows at most ${l} levels of blocks inside blocks`,
  },
  brackets: {
    as: (l) => `Python ৰূপটোত এটাৰ ভিতৰত আনটোকৈ ${l}টাতকৈ বেছি বন্ধনী লাগিব, Python ত ইমান নচলে`,
    en: (l) => `the Python version would need more than ${l} brackets inside each other`,
  },
  expression: {
    as: () => `এই অংশটো অনুবাদৰ বাবে অতি দীঘল বা গভীৰ; ইয়াক সৰু সৰু অংশত ভাগ কৰক`,
    en: () => `this part is too long or too deeply nested; split it into smaller parts`,
  },
};

const codePoint = (ch: string): string =>
  `U+${(ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}`;

const found = (f: Found, lang: MessageLanguage): string => {
  switch (f.kind) {
    case 'eof':
      return lang === 'as' ? 'ফাইলৰ শেষ' : 'end of input';
    case 'newline':
      return lang === 'as' ? 'নতুন শাৰী' : 'a line break';
    case 'token':
      return `"${f.text}"`;
  }
};

const ROLE_NAMES: Readonly<Record<NameRole, Readonly<Record<MessageLanguage, string>>>> = {
  variable: { as: 'চলকৰ', en: 'variable' },
  function: { as: 'ফাংচনৰ', en: 'function' },
  parameter: { as: 'প্ৰাচলৰ', en: 'parameter' },
};

const types = (kinds: readonly ValueKind[], lang: MessageLanguage): string =>
  kinds.map((k) => typeName(k, lang)).join(lang === 'as' ? ' বা ' : ' or ');

const arityText = (min: number, max: number, lang: MessageLanguage): string => {
  if (max === Infinity) return lang === 'as' ? `অন্ততঃ ${n(min)}টা` : `at least ${min}`;
  if (lang === 'as') return min === max ? `${n(min)}টা` : `${n(min)}ৰ পৰা ${n(max)}টা`;
  return min === max ? `${min}` : `${min} to ${max}`;
};

export const MESSAGES: { readonly [C in DiagnosticCode]: MessageDef<C> } = {
  L001: {
    as: (p) => `অচিনাকি আখৰ "${p.char}" (${codePoint(p.char)}) ইয়াত ব্যৱহাৰ কৰিব নোৱাৰি`,
    en: (p) => `Unexpected character "${p.char}" (${codePoint(p.char)})`,
  },
  L002: {
    as: () => `পাঠটো বন্ধ কৰা হোৱা নাই — একে শাৰীতে শেষত " চিহ্ন লাগিব`,
    en: () => `Unterminated string — a closing " is required on the same line`,
  },
  L003: {
    as: () => `মন্তব্যটো বন্ধ কৰা হোৱা নাই — শেষত */ লাগিব`,
    en: () => `Unterminated block comment — a closing */ is required`,
  },
  L004: {
    as: (p) => `অগ্ৰাহ্য এস্কেপ চিহ্ন "\\${p.sequence}"। ব্যৱহাৰ কৰিব পৰা চিহ্নবোৰ: \\n \\t \\r \\" \\\\`,
    en: (p) => `Invalid escape sequence "\\${p.sequence}". Allowed: \\n \\t \\r \\" \\\\`,
  },
  L005: {
    as: (p) => `একেটা সংখ্যাত অসমীয়া আৰু ইংৰাজী অংক মিহলাই লিখিব নোৱাৰি: ${p.text}`,
    en: (p) => `A number cannot mix Assamese and ASCII digits: ${p.text}`,
  },
  L006: {
    as: (p) => `ভুল সংখ্যা: ${p.text}`,
    en: (p) => `Malformed number: ${p.text}`,
  },
  L007: {
    as: (p) => `"${p.char}" (${codePoint(p.char)}) চিহ্নটোৰ আগত কোনো আখৰ নাই`,
    en: (p) => `Combining mark "${p.char}" (${codePoint(p.char)}) has no base letter before it`,
  },
  L008: {
    as: (p) =>
      `অদৃশ্য নিয়ন্ত্ৰণ আখৰ ${codePoint(p.char)} পাঠ বা মন্তব্যত ব্যৱহাৰ কৰিব নোৱাৰি (ই ক'ডটো যিদৰে দেখা যায় তাতকৈ বেলেগ দেখুৱাব পাৰে)`,
    en: (p) =>
      `Invisible control character ${codePoint(p.char)} is not allowed in text or comments (it can make code look different from what runs)`,
  },

  P001: {
    as: (p) => `ইয়াত "${p.expected}" আশা কৰা হৈছিল, কিন্তু পোৱা গ'ল ${found(p.found, 'as')}`,
    en: (p) => `Expected "${p.expected}" but found ${found(p.found, 'en')}`,
  },
  P002: {
    as: (p) => `ইয়াত এটা মান আশা কৰা হৈছিল, কিন্তু পোৱা গ'ল ${found(p.found, 'as')}`,
    en: (p) => `Expected an expression but found ${found(p.found, 'en')}`,
  },
  P003: {
    as: () => `মান সলনি কৰিবলৈ "="ৰ বাওঁফালে কেৱল চলকৰ নাম বা তালিকাৰ উপাদানহে থাকিব পাৰে`,
    en: () =>
      `Invalid assignment target — only a variable or a list element may appear left of "="`,
  },
  P004: {
    as: () =>
      `"${keywordWord('break')}" কেৱল লুপৰ ("${keywordWord('while')}" বা "${keywordWord('forEach')}") ভিতৰত ব্যৱহাৰ কৰিব পাৰি`,
    en: () => `"${keywordWord('break')}" (break) can only be used inside a loop`,
  },
  P005: {
    as: () => `"${keywordWord('return')}" কেৱল ফাংচনৰ ভিতৰত ব্যৱহাৰ কৰিব পাৰি`,
    en: () => `"${keywordWord('return')}" (return) can only be used inside a function`,
  },
  P006: {
    as: (p) => `ফাংচনত "${p.name}" নামৰ প্ৰাচলটো এবাৰতকৈ বেছি ব্যৱহাৰ কৰা হৈছে`,
    en: (p) => `Duplicate parameter "${p.name}"`,
  },
  P007: {
    as: (p) =>
      `বাক্যৰ পিছত নতুন শাৰী বা ";" লাগিব, কিন্তু পোৱা গ'ল ${found(p.found, 'as')}` +
      (p.suggestion === undefined ? '' : ` — আপুনি ${p.suggestion} লিখিব বিচাৰিছিল নেকি?`),
    en: (p) =>
      `Expected a line break or ";" after the statement, but found ${found(p.found, 'en')}` +
      (p.suggestion === undefined ? '' : ` — did you mean ${p.suggestion}?`),
  },
  P008: {
    as: (p) =>
      `ইয়াত ${ROLE_NAMES[p.role].as} নাম আশা কৰা হৈছিল, কিন্তু পোৱা গ'ল ${found(p.found, 'as')}`,
    en: (p) => `Expected a ${ROLE_NAMES[p.role].en} name but found ${found(p.found, 'en')}`,
  },
  P009: {
    as: (p) => `"${p.keyword}" এটা সংৰক্ষিত শব্দ; ইয়াক নাম হিচাপে ব্যৱহাৰ কৰিব নোৱাৰি`,
    en: (p) => `"${p.keyword}" is a reserved keyword and cannot be used as a name`,
  },
  P010: {
    as: (p) => `প্ৰগ্ৰামটোৰ গঠন অতি গভীৰ: ${n(p.limit)}তকৈ বেছি স্তৰৰ বন্ধনী বা ব্লক`,
    en: (p) => `Program is nested too deeply: more than ${p.limit} levels of brackets or blocks`,
  },

  P011: {
    as: () =>
      `"${keywordWord('continue')}" কেৱল লুপৰ ("${keywordWord('while')}" বা "${keywordWord('forEach')}") ভিতৰত ব্যৱহাৰ কৰিব পাৰি`,
    en: () => `"${keywordWord('continue')}" (continue) can only be used inside a loop`,
  },

  P012: {
    as: (p) => `Python লৈ অনুবাদ কৰিব নোৱাৰি: ${PYTHON_LIMITS[p.what].as(n(p.limit))}`,
    en: (p) => `Cannot translate to Python: ${PYTHON_LIMITS[p.what].en(String(p.limit))}`,
  },

  P013: {
    as: (p) =>
      `"${keywordWord('in')}"ৰ আগত তালিকাখন লিখক: ${keywordWord('forEach')} ${p.name} তালিকা ${keywordWord('in')} { … }`,
    en: (p) =>
      `Write the list before "${keywordWord('in')}": ${keywordWord('forEach')} ${p.name} <list> ${keywordWord('in')} { … }`,
  },

  R001: {
    as: (p) =>
      p.suggestion === undefined
        ? `"${p.name}" নামৰ কোনো চলক ঘোষণা কৰা হোৱা নাই (প্ৰথমে "${keywordWord('let')} ${p.name} = …" লিখক)`
        : `"${p.name}" নামৰ কোনো চলক ঘোষণা কৰা হোৱা নাই — আপুনি ${p.suggestion} লিখিব বিচাৰিছিল নেকি?`,
    en: (p) =>
      p.suggestion === undefined
        ? `Undefined variable "${p.name}" (declare it first with "${keywordWord('let')}")`
        : `Undefined variable "${p.name}" — did you mean ${p.suggestion}?`,
  },
  R002: {
    as: (p) => `"${p.name}" এই পৰিসৰত ইতিমধ্যে ঘোষণা কৰা হৈছে`,
    en: (p) => `"${p.name}" is already declared in this scope`,
  },
  R003: {
    as: (p) =>
      `"${p.op}" ব্যৱহাৰ কৰিব নোৱাৰি: বাওঁফালে ${typeName(p.left, 'as')}, সোঁফালে ${typeName(p.right, 'as')}`,
    en: (p) => `Cannot apply "${p.op}" to ${typeName(p.left, 'en')} and ${typeName(p.right, 'en')}`,
  },
  R004: {
    as: () => `শূন্যৰে হৰণ কৰিব নোৱাৰি`,
    en: () => `Division by zero`,
  },
  R005: {
    as: (p) => `${typeName(p.type, 'as')} এটা ফাংচন নহয়, গতিকে ইয়াক মাতিব নোৱাৰি`,
    en: (p) => `Cannot call a value of type ${typeName(p.type, 'en')}`,
  },
  R006: {
    as: (p) =>
      `"${p.name}" ফাংচনে ${arityText(p.min, p.max, 'as')} মান বিচাৰে, কিন্তু ${n(p.got)}টা দিয়া হৈছে`,
    en: (p) => `"${p.name}" expects ${arityText(p.min, p.max, 'en')} argument(s) but got ${p.got}`,
  },
  R007: {
    as: (p) => `চৰ্তটো সঁচা বা মিছা হ'ব লাগিব, কিন্তু ইয়াৰ প্ৰকাৰ ${typeName(p.type, 'as')}`,
    en: (p) => `A condition must be a boolean (সঁচা/মিছা) but got ${typeName(p.type, 'en')}`,
  },
  R008: {
    as: (p) => `${n(p.limit)}টা পদক্ষেপৰ সীমা পাৰ হ'ল — হয়তো লুপটো শেষ নোহোৱাকৈ চলি আছে`,
    en: (p) => `Execution step limit of ${p.limit} exceeded — possible infinite loop`,
  },
  R009: {
    as: (p) =>
      `ফাংচন মতাৰ গভীৰতা ${n(p.limit)} পাৰ হ'ল — হয়তো ফাংচনটোৱে শেষ নোহোৱাকৈ নিজকে মাতি আছে`,
    en: (p) => `Maximum call depth of ${p.limit} exceeded — possible infinite recursion`,
  },
  R010: {
    as: (p) => `${n(p.index)} নম্বৰ সূচীটো সীমাৰ বাহিৰত আছে; মুঠ দৈৰ্ঘ্য ${n(p.length)}`,
    en: (p) => `Index ${p.index} is out of range for length ${p.length}`,
  },
  R011: {
    as: (p) => `সূচী এটা পূৰ্ণ সংখ্যা হ'ব লাগিব, কিন্তু পোৱা গ'ল ${p.value}`,
    en: (p) => `An index must be a whole number but got ${p.value}`,
  },
  R012: {
    as: (p) => `${typeName(p.type, 'as')}ত সূচী ব্যৱহাৰ কৰিব নোৱাৰি`,
    en: (p) => `Cannot index into a value of type ${typeName(p.type, 'en')}`,
  },
  R013: {
    as: (p) => `"${p.op}" ${typeName(p.type, 'as')}ৰ ওপৰত প্ৰয়োগ কৰিব নোৱাৰি`,
    en: (p) => `Cannot apply unary "${p.op}" to ${typeName(p.type, 'en')}`,
  },
  R014: {
    as: (p) =>
      `"${p.name}" ফাংচনৰ ${n(p.position)} নম্বৰ মানটো ${types(p.expected, 'as')} হ'ব লাগিব, কিন্তু পোৱা গ'ল ${typeName(p.got, 'as')}`,
    en: (p) =>
      `Argument ${p.position} of "${p.name}" must be ${types(p.expected, 'en')} but got ${typeName(p.got, 'en')}`,
  },
  R015: {
    as: () => `ইয়াত ইনপুট পঢ়াৰ সুবিধা উপলব্ধ নহয়`,
    en: () => `Input is not available here`,
  },
  R016: {
    as: () => `পাঠৰ আখৰ সলনি কৰিব নোৱাৰি; তাৰ সলনি নতুন পাঠ এটা বনাওক`,
    en: () => `Text values are immutable; build a new text instead`,
  },
  R017: {
    as: (p) => `"${p.op}"ৰ দুয়োফালে সঁচা বা মিছা লাগিব, কিন্তু পোৱা গ'ল ${typeName(p.type, 'as')}`,
    en: (p) => `Operands of "${p.op}" must be boolean but got ${typeName(p.type, 'en')}`,
  },
  R018: {
    as: () =>
      `ফাংচন মতাৰ গভীৰতা অতি বেছি হোৱাত মেমৰি শেষ হ'ল; নিজকে বাৰে বাৰে মতাৰ (ৰিকাৰ্চন) গভীৰতা কমাওক`,
    en: () =>
      `Nesting too deep: the interpreter ran out of stack space; reduce the recursion depth`,
  },
  R019: {
    as: (p) =>
      `${p.type === 'string' ? 'পাঠটো' : 'তালিকাখন'} অতি দীঘল হ'ল — সৰ্বোচ্চ দৈৰ্ঘ্য ${n(p.limit)}`,
    en: (p) =>
      `${p.type === 'string' ? 'Text' : 'List'} is too long — the maximum length is ${p.limit}`,
  },
  R020: {
    as: (p) =>
      `"${p.name}" এটা অন্তৰ্নিৰ্মিত ফাংচন; ইয়াক সলনি কৰিব নোৱাৰি (নিজৰ বাবে "${keywordWord('let')} ${p.name} = …" লিখক)`,
    en: (p) =>
      `"${p.name}" is a built-in and cannot be reassigned (declare your own with "${keywordWord('let')}")`,
  },
  R021: {
    as: (p) =>
      `"${keywordWord('forEach')}" লুপে কেৱল তালিকা বা পাঠৰ উপাদানবোৰহে ঘূৰাব পাৰে, কিন্তু পোৱা গ'ল ${typeName(p.type, 'as')}`,
    en: (p) =>
      `"${keywordWord('forEach')}" can only loop over a list or text, but got ${typeName(p.type, 'en')}`,
  },
  R022: {
    as: (p) =>
      `প্ৰগ্ৰামটোৱে অতি বেছি ছপা কৰিলে — সৰ্বোচ্চ ${n(p.limit)} আখৰ; কোনো লুপ শেষ নোহোৱাকৈ চলি আছে নেকি চাওক`,
    en: (p) =>
      `The program printed too much output — the maximum is ${p.limit} characters; check for a loop that never ends`,
  },
  R023: {
    as: () => `খালী তালিকাৰ পৰা উপাদান আঁতৰাব নোৱাৰি`,
    en: () => `Cannot remove an element from an empty list`,
  },
};

export const PHASE_LABELS: Readonly<Record<Phase, Readonly<Record<MessageLanguage, string>>>> = {
  lexer: { as: 'শব্দ-বিশ্লেষণৰ ভুল', en: 'lexical error' },
  parser: { as: 'বাক্য-গঠনৰ ভুল', en: 'syntax error' },
  runtime: { as: 'চলোৱাৰ সময়ৰ ভুল', en: 'runtime error' },
};

export function renderMessage<C extends DiagnosticCode>(
  code: C,
  params: DiagnosticParams[C],
  lang: MessageLanguage,
): string {
  // `code` and `lang` come from the public API, so plain JavaScript callers can pass anything:
  // only look up the table's own entries (never inherited ones like `constructor`), and pick the
  // language explicitly instead of calling a method by a caller-supplied name.
  if (!Object.hasOwn(MESSAGES, code)) {
    throw new TypeError(`Unknown message code: ${code}`);
  }
  const def: MessageDef<C> = MESSAGES[code];
  const render = lang === 'en' ? def.en : def.as;
  return render(params);
}
