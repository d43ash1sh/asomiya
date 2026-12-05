# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.8.0] — 2026-12-05

### Changed

- **Node.js 22.12 or newer is now required** (#67). Node.js 20 reached end of life in April 2026,
  and the test and CLI tools now need Node 22.12. CI tests Node 22 and 24 on Linux, macOS and
  Windows. The browser playground, lessons and VS Code extension are not affected.
- Updated commander to 15.
- Development tools updated: vitest 5, tsup 9, and fixes for the cross-spawn and minimatch
  advisories (#51, #52, #53, #63; dev-only).

### Website

- Interactive lessons at asomiya.codes/lessons: now 12 lessons, with tap-to-insert Assamese keys,
  a layout for phones, side-by-side feedback on wrong answers, and a finish card (#60, #61).

## [0.7.0] — 2026-12-02

### Added

- **Assamese calendar & date built-ins**: `ভাস্কৰাব্দ` (`bhaskarabda`, converts today or a Gregorian
  date `(year, month, day)` to `[year, month, day, weekday, season]` in the Assamese Bhaskarabda
  solar calendar) and `তাৰিখ` (`tarikh`, formats today or a Gregorian date in Assamese), with
  Python translation, VS Code syntax support, docs, and tests. Thanks to Arnab Sharmah (#56).
  Month starts use fixed dates, so a day can differ by one or two from a printed panjika.

## [0.6.0] — 2026-11-30

### Added

- **Maths built-ins** (#8): `পৰমমান` (`poromman`, absolute value), `আসন্ন` (`axonno`, round to
  nearest whole number), `সৰ্বোচ্চ` (`xorbosso`, largest of two or more numbers), and `সৰ্বনিম্ন`
  (`xorbonimno`, smallest of two or more numbers), with Python translation, editor support, and
  docs.
- **`আঁতৰোৱা` (`atorowa`) list removal built-in** (#9): `আঁতৰোৱা(তালিকা)` removes and returns the
  last element of a list, and `আঁতৰোৱা(তালিকা, সূচী)` removes and returns the element at `সূচী`.
  Added runtime error **R023** for removing from an empty list, Python translation (`remove_at`),
  VS Code support, and docs.

## [0.5.1] — 2026-11-30

### Security

- **R022, output limit.** A short print loop such as `যেতিয়ালৈকে (সঁচা) { কোৱা("…") }` could build
  up ~1 GB of output before the step budget stopped it, freezing the playground tab or crashing
  the MCP server. Hosts that keep output in memory now stop the program at 1,000,000 characters
  with R022: `runSource`, the playground, the MCP server and the VS Code extension. The terminal
  streams its output and is unchanged (`maxOutput` option, default `Infinity` on `Interpreter`).

### Fixed

- **Wrong line in a host-error message** (#29): after a function call returned, a later top-level
  stack overflow (R018/R019) pointed at that old call, and the REPL kept it across inputs. The
  call position is now reset for each run and restored when a call ends.
- **`--ascii-digits` with `--assamese-digits`** (#33): the CLI silently picked one. It now stops
  with a usage error (exit code 2).
- **MCP server** (#31): reading an unknown example is now "resource not found" (`-32602`) instead
  of an internal error, and the in-chat playground keeps the `digits` and `lang` the assistant
  asked for when you press Run or open the Python view.
- **VS Code extension** (#32): errors no longer reappear for a file closed within 250 ms of an
  edit, the Python preview no longer keeps timers and open-file entries after it closes, and the
  panel goes back to "running" after Ctrl+D.
- **Website playground** (#34): if the worker fails to load or start (for example offline), Run
  and the Python view say so straight away instead of waiting out the timeout.
- **Tests** (#30): the MCP Python check is skipped on Windows when `python3` is only the
  Microsoft Store shortcut.

### Added

- Examples: added `examples/guess.asom` (number-guessing game with `সোধা`), `examples/text.asom`
  (text indexing and grapheme clusters), `examples/marks.asom`, and `examples/marks_roman.asom`
  (student marks calculator in both scripts) (#7).
- **Text built-ins** (#10): `বিভাজন` (`bibhajon`, split text), `যোৰা` (`jura`, join a list of
  texts), and `আছে` (`ase`, check whether text contains another). `বিভাজন` and `আছে` operate on
  grapheme-cluster boundaries so Assamese conjuncts and vowel signs never split mid-cluster.
  Includes Python translation, VS Code support, website docs, and differential tests.
- **Two-word `ঘূৰাই দিয়া` for return** (`ghurai diya`, `ghurai dia`): the lexer now joins `ঘূৰাই`
  followed by horizontal whitespace and `দিয়া` into the same `return` token as `ঘূৰাইদিয়া`, while
  keeping the one-word form working (#4).
- **asomiya-mcp**, an MCP server for AI assistants (Claude, ChatGPT, VS Code, Cursor…): tools to
  run, check and explain Asomiya code and show it in Python, a tested guide for AI models, the
  docs and examples as resources, lesson and translation prompts, and an in-chat playground (MCP
  App). Published separately on npm; see [mcp/README.md](mcp/README.md).
- Website: a "Use with AI" page (asomiya.codes/ai/), an AI card on the home page, an AI section in
  Installation, and `llms.txt` / `llms-full.txt` so AI assistants that read the web find the same
  tested guide the MCP server gives them.
- Docs: the MCP server in ARCHITECTURE, CONTRIBUTING and SECURITY.

### Changed

- Docs: recorded Assamese-speaker language review notes on provisional keywords in
  `docs/KEYWORDS.md` (#5).
- Errors: polished Assamese diagnostic wording in `src/errors/messages.ts` (`L004`, `L006`, `P003`,
  `P006`, `R008`–`R011`, `R018`, `R021`) into clearer, more natural student-friendly Assamese and
  regenerated `docs/ERRORS.md` (#6).
- Website: the Join page's test count and help-wanted ideas are up to date (the for-each loop
  shipped in 0.5.0).

### Fixed

- Website: the header no longer overflows between 920 and 1100 pixels wide; the menu button takes
  over earlier.

## [0.5.0] — 2026-11-26

### Added

- **`প্ৰতিটো` … `মাজত` (for-each loop)**, Roman `protito … majot`:
  `প্ৰতিটো ফল ফলবোৰ মাজত { কোৱা(ফল) }` runs the body once for each element of a list, or each
  letter (grapheme cluster) of a text. The loop goes over a copy of the list, so changing the list in
  the body is safe; each iteration gets a new variable; `ৰখা` and `আগবাঢ়া` work as in `যেতিয়ালৈকে`.
  Translates to Python `for … in …`. New errors: R021 (looping over something that isn't a list or
  text) and P013 (`মাজত` written before the list).

### Changed

- `প্ৰতিটো`, `মাজত` and their Roman spellings (`protito`, `pratito`, `protitu`, `majot`, `majat`,
  `maajot`, `majhot`) are now keywords, so a program that used one as a name must rename it.

## [0.4.0] — 2026-11-24

### Added

- **`নহয়` / `nohoy` (logical NOT)**, the same as `!`. Also spelled `nohoi` and `nahoy`. With
  `আৰু` and `বা`, all three logic operators now have Assamese words. Contributed by Nitish
  ([@Nitishsarma45678](https://github.com/Nitishsarma45678)) in
  [#3](https://github.com/d43ash1sh/asomiya/pull/3).

### Changed

- `নহয়`, `nohoy`, `nohoi` and `nahoy` are now keywords, so a program that used one of them as a
  variable name must rename it.

## [0.3.3] — 2026-11-21

### Changed

- Bigratom Saikia ([@saikiabigratom-design](https://github.com/saikiabigratom-design)) is listed
  as a contributor. No code changes.

## [0.3.2] — 2026-11-20

### Changed

- README: real screenshots of the playground and the VS Code extension. No code changes.

## [0.3.1] — 2026-11-20

### Added

- **VS Code extension** (`editors/vscode`, also for Cursor, Windsurf and VSCodium): syntax
  colours in both scripts (generated from the language's own glossary), errors as you type with
  error codes, hover help with the Python name of each word, completions, Run in a terminal with
  input and Stop (the interpreter runs on a worker thread; no Node.js install needed), a live
  Show in Python view, and snippets. Released from `vscode-v*` tags by
  `.github/workflows/vscode.yml`. The website has a new page for it: https://asomiya.codes/extension/. Published on the
  [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=asomiya.asomiya) and
  [Open VSX](https://open-vsx.org/extension/asomiya/asomiya).

### Fixed

- The test suite now passes on Windows (a Unix-only timer, path separators, and UTF-8 input), and
  the Python comparison tests no longer hang occasionally on macOS.

## [0.3.0] — 2026-11-20

### Added

- **Website** (`website/`, deployed to https://asomiya.codes): home page, a 14-page tutorial, a
  reference (keywords, built-ins, every error code, CLI, JavaScript API, limits), a community page,
  and the playground. Every page is in English and Assamese, every code sample has Assamese-script
  and English-letter versions, and every sample is run when the site is built.
- The playground now runs programs in a Web Worker with a **Stop** button, so the page never
  freezes.
- **Show in Python.** The playground's **Python** button shows the program in Python, side by
  side and updated as you type, with Copy and Download. `asomiya python <file>` does the same in
  the terminal, and `toPython()` in the library. The translation is exact: the Python program
  prints the same output byte for byte and fails at the same point. Plain Python is used wherever
  it behaves like Asomiya (a static type and scope analysis decides); small helper functions,
  included only when needed, cover the differences: number formatting and Assamese digits,
  `%` on negative numbers, strict types in `+`, `==` and conditions, letter-based text indexing
  (`ক্ষ` is one letter), block scopes and per-iteration loop variables. Tested by running every
  example, 75 edge-case programs and thousands of random programs in both languages.

### Security

- Website: strict Content Security Policy on every page (no inline scripts, no network access),
  share links are size-limited and never run automatically, and tests check these rules plus every
  internal link on each build.
- Show in Python: a program with thousands of lists took minutes to translate (the type analysis
  grew with the cube of the number of lists). It now stays fast for any program, and the
  playground stops a translation that takes longer than 5 seconds instead of waiting forever.
- Dependencies: the build tool esbuild is pinned to 0.28.2 or newer (GHSA-g7r4-m6w7-qqqr, a dev
  server file read on Windows; it was never part of the published package).

### Fixed

- Show in Python: a very long expression such as `ক + ক + … + ক` crashed the translator with an
  internal error. Programs that Python itself cannot run (more than 20 loops inside each other,
  more than 99 levels of blocks, or more than 200 brackets inside each other) produced Python
  that failed with a SyntaxError. Both now give the new error **P012** with the exact place.

## [0.2.0] — 2026-11-18

### Added

- **Romanised Assamese.** Every keyword and built-in can also be written in English letters, the
  way Assamese is typed in chats (`dhora`, `kowa`, `jodi`, `nohole`, `xosa` …). Because there is no
  standard romanisation, several common spellings are accepted per word. Roman spellings are
  lower-case only, so capitalised names (`Jodi`, `Misha`) stay usable. Both scripts can be mixed in
  one program. See `docs/ROMAN.md`.
- An undefined name that is close to a romanised keyword or built-in now gets a suggestion:
  `"kowaa" … did you mean kowa (কোৱা)?` (R001). A misspelt keyword at the start of a statement
  (`jodii (…) {`, `dhoraa x`) gets one too (P007).
- **`আগবাঢ়া` (continue)**, Roman `aagbara`: skips to the next loop iteration. Outside a loop it is
  a syntax error (P011).
- `examples/roman.asom`, also in the playground.
- Programs written in English letters print numbers with 0-9; Assamese-script programs keep ০-৯.
  New `--assamese-digits` flag, and an **Auto** digit option (the default) in the playground.
- Programs written in English letters also print `xosa`/`misa`/`khali`, and `prokar()` returns
  Roman type names (`xonkhya`, `path`, `talika` …).

### Changed

- Website and playground moved to **https://asomiya.codes**.
- Siddhartha Borah ([@siddharthaborah](https://github.com/siddharthaborah)) is listed in
  `contributors`.

### Breaking

- The lower-case Roman spellings (`ba`, `aru`, `misa`, `khali`, `jodi` …) are now keywords, so 0.1.x
  programs that used them as variable names must rename them.

### Security

- **Denial of service:** text length and indexing used `Intl.Segmenter`, which is quadratic in V8.
  A single long string (from a program, `সোধা` input or a shared playground link) could freeze the
  CLI or the browser tab for minutes. Text is now segmented in chunks, so this is linear (1 000 000
  characters: >60 s before, ~0.4 s now).
- **Trojan Source / terminal escapes:** invisible control characters (bidi overrides, ESC, NUL, …)
  are rejected in strings and comments (new error **L008**). Diagnostics show any control character
  as a visible symbol (␛, �) and clip very long names and lines, so a crafted file can't send escape
  sequences to the terminal through an error message or file name.
- ZWJ/ZWNJ are allowed in names only after Assamese characters, so `naam` and `na‍am` can't be two
  different names that look the same.
- Playground: added a Content Security Policy (only its own script may run; no network access) and
  `no-referrer`.
- CI: GitHub Actions are pinned to commit SHAs, checkout no longer keeps the token, the Pages
  publish permission is limited to the deploy job, and CI now also runs on the `beta` branch.

## [0.1.1] — 2026-11-17

### Added

- **Browser playground** at https://d43ash1sh.github.io/asomiya/ runs the real interpreter
  client-side. It has the bundled examples, an input box for `সোধা`, Assamese/English errors, a digit
  style option, share links and a keyword cheat sheet. It deploys to GitHub Pages from `main`.

### Changed

- The npm page's **Homepage** link now points to the playground.
- Arnab Sharma ([@arnabsmh](https://github.com/arnabsmh)) is listed in `contributors`.

## [0.1.0] — 2026-11-17

First published release. It includes the initial implementation and the fixes from the repository
audit.

### Language

- Keywords: `ধৰা`, `কোৱা`, `যদি`, `নহ'লে` (also `নহলে`, `নহ’লে`), `যেতিয়ালৈকে`, `ৰখা`, `ফাংচন`,
  `ঘূৰাইদিয়া`, `সঁচা`, `মিছা`, `খালী`, `আৰু`, `বা`.
- Types: number, text, boolean, null, list, function (first-class, closures).
- Operators: `+ - * / %`, `== != < <= > >=`, `&& || !` with short-circuiting; precedence as in
  `docs/GRAMMAR.md`.
- Assamese (`০-৯`) and ASCII digits; numbers print in Assamese digits by default.
- Unicode identifiers with NFC normalisation; grapheme-aware text length and indexing.
- Statements end at a newline, `;` or `।`; comments `//` and `/* */`.
- Built-ins: `দৈৰ্ঘ্য`, `প্ৰকাৰ`, `সংখ্যা`, `পাঠ`, `পূৰ্ণাংক`, `সংযোজন`, `সোধা`.
- Execution step budget (R008), call-depth limit (R009), parser nesting limit (P010).

### Tooling

- `asomiya run <file>` and an interactive REPL, with Assamese/English diagnostics.
- File extension `.asom`.
- Library API: `runSource`, `Interpreter`, `parse`, `tokenize`, `formatDiagnostic`.

### Fixed during the pre-release audit

- **REPL:** replaced Node's `readline` line editor, whose redraws garbled the screen with Assamese
  input, with plain synchronous line reads. Output appears immediately and the prompt is never
  redrawn.
- **REPL:** `সোধা` now works inside the REPL (it reads the next typed line).
- **REPL:** a result too large or too deep to display is reported as an error instead of crashing.
- A program that grows a list without bound crashed Node with a fatal out-of-memory error. Text and
  lists now have size limits (new error **R019**), and size-proportional work costs extra steps.
- Text that grows past JavaScript's limit was reported as R018 ("nesting too deep"). It is now R019.
- Built-ins could be overwritten by plain assignment (`দৈৰ্ঘ্য = ৫`). This is now **R020**; shadowing
  with `ধৰা` still works.
- `"…\` at the end of a line or file is reported as an unterminated string (L002) instead of an
  invalid escape (L004).
- Lone `\r` (classic Mac) line endings are treated as line breaks, including in error excerpts.
- CLI output is written synchronously, so prompts always appear before input is read.

### Added

- REPL command `.বাতিল` / `.cancel` to discard an unfinished multi-line statement.
- `npm run docs:errors`, which regenerates `docs/ERRORS.md` from the message catalogue.

### Changed

- Ctrl+C in the REPL now quits, including while a program is running (it previously only cleared
  unfinished input and could not stop a running loop).
- The npm package no longer ships source maps.
- vitest 3.2.7 → 4.1.12 (fixes critical advisories in vitest/tinypool; dev-only).
- ESLint config uses ESLint core's `defineConfig()` instead of the deprecated `tseslint.config()`.
