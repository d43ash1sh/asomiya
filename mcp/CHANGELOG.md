# Changelog — asomiya-mcp

## [Unreleased]

## [0.4.0] — 2026-12-05

- Runs on Asomiya 0.8.0.
- Node.js 22.12 or newer is now required (Node.js 20 reached end of life in April 2026).

## [0.3.0] — 2026-12-02

- Runs on Asomiya 0.7.0: the Assamese calendar built-ins `ভাস্কৰাব্দ` and `তাৰিখ`.

## [0.2.0] — 2026-11-30

- Runs on Asomiya 0.6.0: new built-ins for maths (`পৰমমান`, `আসন্ন`, `সৰ্বোচ্চ`, `সৰ্বনিম্ন`), text
  (`বিভাজন`, `যোৰা`, `আছে`) and removing from a list (`আঁতৰোৱা`), in the tools, the guide and the examples.

## [0.1.1] — 2026-11-30

- An unknown example now returns "resource not found" (`-32602`) instead of an internal error, and the
  in-chat playground keeps the `digits` and `lang` the assistant asked for (#31).

## [0.1.0] — 2026-11-26

First release, with Asomiya 0.5.0.

- Tools: `run_asomiya`, `check_asomiya`, `asomiya_to_python`, `lookup_keyword`, `explain_error`.
- Resources: a tested guide for AI assistants, the language docs, and the example programs.
- Prompts: `teach_asomiya` and `translate_to_asomiya`.
- An in-chat playground (MCP App) for `run_asomiya`: highlighted, editable code, its output, a
  Python view, and a link to asomiya.codes, in light and dark themes.
- `asomiya-mcp --guide` prints the guide for AI assistants.
- A Claude Desktop extension (`.mcpb`), and a listing in the MCP Registry as
  `io.github.d43ash1sh/asomiya`.
