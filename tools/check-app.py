#!/usr/bin/env python3
"""Lint a web app for Toolkit violations. Standard library only.

  python3 tools/check-app.py <dir> [--strict]

Exit 0: no errors. Exit 1: errors (or warnings with --strict). Exit 2: bad usage.
Add the comment `tk-check-ignore` to a line to skip it.
It reads source text, so it cannot replace looking at the app in Night, Day, 390px and 1080p.
"""
import argparse
import re
import sys
from collections import Counter
from pathlib import Path

EXTENSIONS = {".html", ".htm", ".css", ".js", ".mjs", ".ts", ".jsx", ".tsx", ".vue", ".svelte"}
SKIP_DIRS = {"node_modules", ".git", "vendor", "dist", "build"}
# tokens.css is the one place colours live. bundle.css is the verbatim spec file.
TOKEN_FILES = {"tokens.css"}
KIT = Path(__file__).resolve().parent.parent / "kit"
VERBATIM = {"tokens.css", "bundle.css"}
KIT_CSS = VERBATIM | {"layout.css", "fonts.css", "scrollbar.css"}

NAMED_BLUES = r"blue|navy|royalblue|dodgerblue|cornflowerblue|steelblue|skyblue|deepskyblue|mediumblue|darkblue|lightblue|indigo|slateblue"
BANNED_CLASS = {"card": "Panel", "cards": "Panels", "modal": "Dialog", "drawer": "Sheet or Nav menu",
                "dropdown": "Action menu or Popover", "popup": "Dialog or Popover", "flyout": "Popover",
                "tile": "Panel", "hovercard": "Peek"}
BANNED_COPY = [(r"\bcards?\b", "Panel"), (r"\bmodals?\b", "Dialog"), (r"\bdrawers?\b", "Sheet or Nav menu"),
               (r"\bdrop-?downs?\b", "Action menu or Popover"), (r"\bpop-?ups?\b", "Dialog or Popover"),
               (r"\bfly-?outs?\b", "Popover"), (r"\bhover[ -]card\b", "Peek"),
               (r"\bnotification cent(?:re|er)\b", "Notice tray")]
EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-✒✔-✔✖-➿⭐⭕️]")
# A hex colour in a colour position: a style property, attribute or a quoted colour string.
HEX = r"#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])"
HEX_PATTERNS = [
    re.compile(r"(?:color|background|border|outline|shadow|fill|stroke|gradient|--[\w-]+)[\w-]*[\"']?\s*[:=(]\s*[\"'`]?[^;\"'`{}<>]*?(" + HEX + ")", re.I),
    re.compile(r"[\"'`](#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}))[\"'`]"),
]
COPY_ATTRS = re.compile(r"\b(?:aria-label|placeholder|title|alt|data-tip|data-tk-toast|data-tk-message|label)\s*=\s*(\"[^\"]*\"|'[^']*')", re.I)


def blank(match):
    """Remove text but keep the line numbers."""
    return "\n" * match.group(0).count("\n")


def strip_comments(text, ext):
    if ext in {".html", ".htm", ".vue", ".svelte"}:
        text = re.sub(r"<!--.*?-->", blank, text, flags=re.S)
    text = re.sub(r"/\*.*?\*/", blank, text, flags=re.S)
    if ext != ".css":
        text = re.sub(r"(?m)^\s*//.*$", "", text)
    return text


class Report:
    def __init__(self):
        self.items = []

    def add(self, level, path, line, message):
        self.items.append((level, str(path), line, message))


def check_file(path, rel, report):
    ext = path.suffix.lower()
    raw = path.read_text(encoding="utf-8", errors="replace")
    ignored = {n for n, line in enumerate(raw.split("\n"), 1) if "tk-check-ignore" in line}
    text = strip_comments(raw, ext)

    def add(level, line, message):
        if line not in ignored:
            report.add(level, rel, line, message)

    def each(pattern, level, message, flags=re.I, source=text):
        for m in re.finditer(pattern, source, flags):
            add(level, source.count("\n", 0, m.start()) + 1, message(m) if callable(message) else message)

    if path.name not in TOKEN_FILES:
        for n, line in enumerate(text.split("\n"), 1):
            hit = next((m.group(1) for p in HEX_PATTERNS for m in [p.search(line)] if m), None)
            if hit:
                add("error", n, f"hex colour {hit}: use a token, e.g. var(--text-primary)")
            if path.name != "bundle.css" and re.search(r"(?:color|background|border|fill|stroke)[\w-]*\s*[:=][^;\n]*\b(?:rgba?|hsla?|oklch)\(\s*\d", line, re.I):
                add("warning", n, "literal colour function: use a token")

        each(r"(?:color|background|border|outline|fill|stroke|accent-color)[\w-]*\s*[:=]\s*[\"']?[^;\"'{}<>\n]*?(?<![\w-])(" + NAMED_BLUES + r")(?![\w-])",
             "error", lambda m: f"blue accent '{m.group(1)}': Toolkit has no blue; use the accent tokens")
        each(r"\b(?:bg|text|border|ring|from|to)-(?:blue|sky|indigo)-\d{2,3}\b", "error", "blue utility class: Toolkit has no blue")
        if path.name != "bundle.css":
            each(r"var\(--signature-blue\)(?![^<>{}]*)", "warning", "signature-blue is for the App mark and Title bar dot only")

    each(r"font-weight\s*[:=]\s*[\"']?\s*(?:[789]00|bold|bolder)\b", "error", "weight above 600: use 400, 500 or 600")
    each(r"fontWeight\s*:\s*[\"']?(?:[789]00|bold)", "error", "weight above 600: use 400, 500 or 600")
    each(r"(?<![\w-])font\s*:\s*(?:italic\s+|oblique\s+)?(?:[789]00|bold)\b", "error", "weight above 600: use 400, 500 or 600")
    each(r"font-style\s*[:=]\s*[\"']?(?:italic|oblique)|fontStyle\s*:\s*[\"'](?:italic|oblique)|(?<![\w-])font\s*:\s*(?:italic|oblique)\b",
         "error", "italic: Toolkit never uses it")
    if ext != ".css":
        each(r"<(?:em|i)(?:\s[^>]*)?>(?=[^<]*[A-Za-z])", "warning", "<em>/<i> renders italic")

    for n, line in enumerate(text.split("\n"), 1):
        m = EMOJI.search(line)
        if m:
            add("error", n, f"emoji or pictograph U+{ord(m.group(0)):04X}: use an outline SVG icon or a word")
    each(r"\bsuccessfully\b", "error", "'successfully': state what happened instead")

    # Requests that leave your own server.
    each(r"<(?:script|img|iframe|source|video|audio|embed)\b[^>]*?\ssrc\s*=\s*[\"']?(?:https?:)?//", "error", "external request: self-host this file")
    each(r"<link\b(?![^>]*rel\s*=\s*[\"'](?:canonical|alternate))[^>]*?\shref\s*=\s*[\"']?(?:https?:)?//", "error", "external request: self-host this file")
    each(r"url\(\s*[\"']?(?:https?:)?//(?!www\.w3\.org)", "error", "external url(): self-host this file")
    each(r"@import\s+[\"'](?:https?:)?//", "error", "external @import: self-host this file")
    each(r"(?:\bfetch|\bimport|\bfrom|new\s+(?:WebSocket|EventSource|Worker))\s*\(?\s*[\"'`](?:https?|wss?):", "warning", "request to another host: check that it is your API, not an asset")

    # Class names.
    class_names = []
    if ext == ".css":
        for m in re.finditer(r"\.(-?[A-Za-z_][\w-]*)(?=[^{};]*\{)", text):
            class_names.append((m.group(1), text.count("\n", 0, m.start()) + 1))
    else:
        for m in re.finditer(r"(?:\bclass|\bclassName)\s*=\s*(?:\"([^\"]*)\"|'([^']*)')|classList\.\w+\(([^)]*)\)", text):
            value = next((g for g in m.groups() if g is not None), "")
            class_names += [(c, text.count("\n", 0, m.start()) + 1) for c in re.findall(r"[\w-]+", value)]
    for name, line in class_names:
        parts = [p.lower() for p in re.findall(r"[A-Z]?[a-z]+|[A-Z]+(?![a-z])", name)]
        if "hover" in parts and "card" in parts:
            parts = ["hovercard"]
        for part in parts:
            if part in BANNED_CLASS:
                add("error", line, f"class '{name}': say {BANNED_CLASS[part]}, not '{part}'")
                break
        if "blue" in parts and "signature" not in parts:
            add("error", line, f"class '{name}': Toolkit has no blue")

    # The app's own CSS must not restyle the kit's classes.
    if ext == ".css" and path.name not in KIT_CSS:
        for m in re.finditer(r"([^{}]+)\{", text):
            for selector in m.group(1).split(","):
                last = re.split(r"[\s>+~]+", selector.strip())[-1]
                if re.search(r"\.tk-", last):
                    add("warning", text.count("\n", 0, m.start(1) + len(m.group(1).rstrip())) + 1,
                        f"'{selector.strip()}' restyles a tk-* class: use your own class")

    if ext != ".css":
        each(r"<(?:select|textarea)\b|<input\b[^>]*\btype\s*=\s*[\"']?(?:checkbox|radio)", "warning",
             "no Toolkit design for this control: ask the owner")

    # Words the user reads.
    if ext in {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"}:
        copy = re.sub(r"<(script|style)\b.*?</\1\s*>", blank, text, flags=re.S | re.I)
        pieces = [(m.group(1), m.start()) for m in COPY_ATTRS.finditer(copy)]
        pieces += [(m.group(1), m.start(1)) for m in re.finditer(r">([^<>{}]+)<", copy)]
        for piece, at in pieces:
            for pattern, instead in BANNED_COPY:
                m = re.search(pattern, piece, re.I)
                if m:
                    add("error", copy.count("\n", 0, at + m.start()) + 1, f"copy says '{m.group(0)}': say {instead}")
        each(r"<button\b[^>]*>\s*(?:OK|Submit)\s*</button>", "warning", "button label: start with a verb that says what happens", source=copy)
        each(r"<span\b[^>]*class=\"tk-status\b[^\"]*\"[^>]*>\s*</span>", "error", "Status badge without a word", source=copy)
        each(r"<button\b(?![^>]*aria-label)[^>]*tk-button--icon[^>]*>", "error", "Icon button without aria-label", source=copy)
    else:
        for m in re.finditer(r"(?:textContent|innerText|placeholder|title|message|label)\s*[:=]\s*([\"'`])((?:(?!\1).)*)\1", text):
            for pattern, instead in BANNED_COPY:
                hit = re.search(pattern, m.group(2), re.I)
                if hit:
                    add("error", text.count("\n", 0, m.start()) + 1, f"copy says '{hit.group(0)}': say {instead}")

    if ext in {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"}:
        primaries = Counter()
        for name, line in class_names:
            if name == "tk-button--primary":
                primaries[line] += 1
        if sum(primaries.values()) > 1:
            add("warning", sorted(primaries)[-1], f"{sum(primaries.values())} Primary buttons in one file: one per view")


def main():
    parser = argparse.ArgumentParser(description="Lint a web app for Toolkit violations.")
    parser.add_argument("dir", type=Path, help="app folder or single file")
    parser.add_argument("--strict", action="store_true", help="fail on warnings too")
    args = parser.parse_args()
    root = args.dir
    if not root.exists():
        parser.error(f"{root} does not exist")
    files = [root] if root.is_file() else sorted(
        p for p in root.rglob("*")
        if p.is_file() and p.suffix.lower() in EXTENSIONS and not SKIP_DIRS & set(p.relative_to(root).parts[:-1]))
    if not files:
        parser.error(f"no web files under {root}")
    report = Report()
    names = {p.name for p in files}
    for path in files:
        check_file(path, path.name if root.is_file() else path.relative_to(root), report)
    for path in files:
        source = KIT / path.name
        if path.name in VERBATIM and source.exists() and path.read_bytes() != source.read_bytes():
            report.add("error", path.name if root.is_file() else path.relative_to(root), 0, "differs from the kit: never edit it, copy it again")
    if not root.is_file():
        for needed in ("tokens.css", "bundle.css"):
            if needed not in names:
                report.add("warning", needed, 0, "not found: copy it from the kit unchanged")
    for level, path, line, message in sorted(set(report.items), key=lambda i: (i[1], i[2], i[3])):
        print(f"{path}:{line}: {level}: {message}")
    errors = sum(1 for i in set(report.items) if i[0] == "error")
    warnings = len(set(report.items)) - errors
    print(f"{len(files)} files checked: {errors} errors, {warnings} warnings")
    return 1 if errors or (args.strict and warnings) else 0


if __name__ == "__main__":
    sys.exit(main())
