# Keyword & Vocabulary Glossary — শব্দকোষ

This glossary is the source of truth for the language vocabulary. The same data lives in code at
[`src/language/glossary.ts`](../src/language/glossary.ts); the keyword table used by the lexer is derived from it.

**Status** means:

- **stable** — natural, unambiguous Assamese; not expected to change.
- **provisional** — works and is documented, but a better native term may exist. Changes need
  native-speaker review and a CHANGELOG entry. Old spellings would be kept as aliases for one release.

## Keywords — মূল শব্দ

| Keyword                  | Concept                     | Literal meaning / usage                                                                                  | Status      |
| ------------------------ | --------------------------- | -------------------------------------------------------------------------------------------------------- | ----------- |
| `ধৰা`                    | variable declaration        | "suppose / let". Assamese maths texts say _ধৰা হওক x = ৫_ ("let x = 5"). `ধৰা ক = ৫` reads the same way. | stable      |
| `কোৱা`                   | print a line                | "say / tell" (imperative of কোৱ).                                                                        | stable      |
| `যদি`                    | if                          | "if" — the ordinary conditional conjunction.                                                             | stable      |
| `নহ'লে`                  | else                        | "otherwise / if not" (নহয় + হ'লে). Also accepted: `নহলে`, and `নহ’লে` with a typographic apostrophe.     | stable      |
| `যেতিয়ালৈকে`             | while loop                  | "for as long as". With a positive clause (_মই যেতিয়ালৈকে জীয়াই থাকিম_) it means "as long as".            | provisional |
| `প্ৰতিটো`                 | for-each loop               | "each one / every". `প্ৰতিটো ফল ফলবোৰ মাজত { … }` reads "each fruit among the fruits".                    | provisional |
| `মাজত`                   | ends a for-each header      | "among / in the midst of", the postposition in _ফলবোৰৰ মাজত_. Written after the list.                    | provisional |
| `ফাংচন`                  | function declaration        | Loanword ("function"), widely understood in Assamese technical writing.                                  | provisional |
| `ঘূৰাইদিয়া` / `ঘূৰাই দিয়া` | return from a function      | "give back". Both the two-word spelling (`ঘূৰাই দিয়া`) and the joined spelling (`ঘূৰাইদিয়া`) are accepted. | provisional |
| `ৰখা`                    | break out of a loop         | "stop / halt" (imperative of ৰখ).                                                                        | stable      |
| `আগবাঢ়া`                 | skip to the next iteration  | "go ahead / move forward" (imperative of আগবাঢ়).                                                         | provisional |
| `সঁচা`                    | boolean true                | "true".                                                                                                  | stable      |
| `মিছা`                   | boolean false               | "false / untrue".                                                                                        | stable      |
| `খালী`                   | null (absence of a value)   | "empty".                                                                                                 | stable      |
| `আৰু`                     | logical AND (same as `&&`)  | "and".                                                                                                   | stable      |
| `বা`                     | logical OR (same as `\|\|`) | "or".                                                                                                    | stable      |
| `নহয়`                    | logical NOT (same as `!`)   | "not / is not".                                                                                          | stable      |

Every keyword and built-in also has romanised spellings (`dhora`, `kowa`, `jodi` …), listed in
[ROMAN.md](ROMAN.md).

### Notes on provisional keywords

- **`যেতিয়ালৈকে`** — With a negated clause, `…লৈকে` can mean "until" (_তুমি নহালৈকে_ = "until you
  come"), which is the opposite of what a loop does. In this language the condition is always read
  positively: the loop runs **as long as** it is `সঁচা` (as in everyday Assamese _যেতিয়ালৈকে বৰষুণ দি থাকিব, ঘৰতে থাকা_ = "while it keeps raining, stay home"). Better than `যিমানলৈকে`, which refers more to extent/amount than time/condition.
- **`প্ৰতিটো` … `মাজত`** — Follows Assamese word order: the postposition `মাজত` comes after the list,
  as in _ফলবোৰৰ মাজত_ ("among the fruits"). The genitive `ৰ` is left off so the list can be any
  expression (`প্ৰতিটো ক [১, ২] মাজত`). Writing it in English order (`প্ৰতিটো ক মাজত ল`) is error P013,
  which shows the right order.
- **`ফাংচন`** — Chosen because learners and SEBA/AHSEC computer-science students recognise it straight away (e.g. _এই ফাংচনটোৱে দুটা সংখ্যা যোগ কৰে_). Native candidates `ফলন` (mathematical function) and `কাৰ্য` ("task / act") remain useful notes for future aliases if desired.
- **`ঘূৰাইদিয়া` / `ঘূৰাই দিয়া`** — Both the two-word form (`ঘূৰাই দিয়া`, Roman `ghurai diya` / `ghurai dia`, matching everyday Assamese _কিতাপখন ঘূৰাই দিয়া_) and the joined form (`ঘূৰাইদিয়া`) are accepted by the lexer. `ঘূৰাই` on its own remains usable as an ordinary identifier.
- **`আগবাঢ়া`** — Natural everyday imperative ("go ahead / move forward", as in _এইটো এৰি আগবাঢ়া_ = "skip this and move on"); clear for advancing to the next loop round.

### Words reserved for later

These are **not** keywords yet. They are listed here so they are not given conflicting meanings:

| Candidate            | Possible meaning |
| -------------------- | ---------------- |
| (none at the moment) |                  |

## Built-in functions — অন্তৰ্নিৰ্মিত ফাংচন

Built-ins are ordinary names, not keywords. A program can shadow them with its own `ধৰা` declaration,
but cannot reassign them (R020).

| Name       | Meaning          | Behaviour                                                                                                                            |
| ---------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `দৈৰ্ঘ্য`    | "length"         | `দৈৰ্ঘ্য(x)` — length of a পাঠ (in grapheme clusters) or a তালিকা.                                                                     |
| `প্ৰকাৰ`    | "type/kind"      | `প্ৰকাৰ(x)` — the type name of `x` as a পাঠ, e.g. `"সংখ্যা"`.                                                                          |
| `সংখ্যা`    | "number"         | `সংখ্যা(x)` — converts a পাঠ to a সংখ্যা. Returns `খালী` if it can't.                                                                  |
| `পাঠ`      | "text"           | `পাঠ(x)` — converts any value to its display text.                                                                                   |
| `পূৰ্ণাংক`   | "integer"        | `পূৰ্ণাংক(x)` — drops the fractional part (truncates toward zero).                                                                     |
| `পৰমমান`   | "absolute value" | `পৰমমান(x)` — non-negative magnitude of a সংখ্যা.                                                                                     |
| `আসন্ন`     | "rounded"        | `আসন্ন(x)` — rounds to the nearest whole number (halves round up).                                                                    |
| `সৰ্বোচ্চ`   | "maximum"        | `সৰ্বোচ্চ(a, b, …)` — largest of two or more numbers.                                                                                  |
| `সৰ্বনিম্ন`  | "minimum"        | `সৰ্বনিম্ন(a, b, …)` — smallest of two or more numbers.                                                                                |
| `বিভাজন`   | "split"          | `বিভাজন(পাঠ, বিভাজক)` — splits text on grapheme-cluster boundaries into a list.                                                      |
| `যোৰা`     | "join"           | `যোৰা(তালিকা, সংযোজক)` — joins a list of texts with a separator.                                                                     |
| `আছে`      | "contains"       | `আছে(পাঠ, উপপাঠ)` — `সঁচা` if text contains sub on grapheme-cluster boundaries, else `মিছা`.                                          |
| `সংযোজন`   | "appending"      | `সংযোজন(তালিকা, মান)` — adds a value to the end of a list.                                                                           |
| `আঁতৰোৱা`   | "removing"       | `আঁতৰোৱা(তালিকা)` / `আঁতৰোৱা(তালিকা, সূচী)` — removes and returns the last element (or element at index). Error R023 if empty.          |
| `সোধা`     | "ask"            | `সোধা()` or `সোধা(প্ৰশ্ন)` — reads one line of input. `খালী` at end of input.                                                          |
| `ভাস্কৰাব্দ` | "Bhaskarabda"    | `ভাস্কৰাব্দ()` or `ভাস্কৰাব্দ(বছৰ, মাহ, দিন)` — returns `[বছৰ, মাহ, দিন, বাৰ, ঋতু]` in the Assamese solar calendar, or `খালী` if invalid. |
| `তাৰিখ`    | "date"           | `তাৰিখ()` or `তাৰিখ(বছৰ, মাহ, দিন)` — formats today's or a given Gregorian date in Assamese, or `খালী` if invalid.                   |

## Type names — মানৰ প্ৰকাৰ

| Type name  | Meaning       | Corresponds to |
| ---------- | ------------- | -------------- |
| `সংখ্যা`    | number        | number         |
| `পাঠ`      | text          | string         |
| `সঁচা-মিছা` | true-or-false | boolean        |
| `খালী`     | empty         | null           |
| `তালিকা`   | list          | list / array   |
| `ফাংচন`    | function      | function       |

## Other terminology used in messages and docs

| Assamese | English          |
| -------- | ---------------- |
| চলক      | variable         |
| মান      | value            |
| প্ৰাচল    | parameter        |
| সূচী      | index            |
| পৰিসৰ    | scope            |
| লুপ       | loop             |
| বাক্য     | statement        |
| মন্তব্য    | comment          |
| পদক্ষেপ   | (execution) step |
| বাক্য-গঠন | syntax           |
