#!/usr/bin/env python3
"""Turn data/tokens.json into tokens.css. Standard library only.

  python3 tools/tokens-to-css.py            print the CSS to stdout
  python3 tools/tokens-to-css.py --check    compare with assets/css/tokens.css, exit 1 on any difference
  python3 tools/tokens-to-css.py --write    overwrite assets/css/tokens.css (then run tools/build-kit.py)
"""
import difflib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSS = ROOT / "assets/css/tokens.css"


def value(v, theme):
    if isinstance(v, dict):
        v = v[theme]
    return re.sub(r"\{([\w-]+)\}", r"var(--\1)", v)


def render(t):
    out = [f"/* {t['name']} — generated from tokens.json */"]
    for i, theme in enumerate(t["color"]["themes"]):
        tid = theme["id"]
        out.append(f':root, [data-theme="{tid}"] {{' if i == 0 else f'[data-theme="{tid}"] {{')
        for token in t["color"]["tokens"] + t["shadow"]["tokens"]:
            out.append(f"  --{token['name']}: {value(token['value'], tid)};")
        out.append("}")
    out.append(":root {")
    for group in ("spacing", "radius", "size"):
        out += [f"  --{x['name']}: {x['value']};" for x in t[group]["tokens"]]
    out += [f"  --font-{name}: {stack};" for name, stack in t["type"]["families"].items()]
    out.append("}")
    for group in t["type"]["groups"]:
        for s in group["styles"]:
            family = s.get("family", group["family"])
            rule = (f".{s['name']} {{ font-family: var(--font-{family}); font-size: {s['fontSize']}; "
                    f"line-height: {s['lineHeight']}; font-weight: {s['fontWeight']};")
            if "letterSpacing" in s:
                rule += f" letter-spacing: {s['letterSpacing']};"
            out.append(rule + " }")
    return "\n".join(out) + "\n"


def declarations(css):
    """{(selector, property): value}, ignoring order and comments."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    found = {}
    for selector, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        for decl in body.split(";"):
            if ":" in decl:
                prop, val = decl.split(":", 1)
                found[(selector.strip(), prop.strip())] = val.strip()
    return found


def main():
    css = render(json.loads((ROOT / "data/tokens.json").read_text(encoding="utf-8")))
    args = sys.argv[1:]
    if "--check" in args:
        old = CSS.read_text(encoding="utf-8")
        if css.rstrip() == old.rstrip():
            print("tokens.css matches tokens.json exactly")
            return 0
        a, b = declarations(old), declarations(css)
        if a == b:
            print("tokens.css has the same values as tokens.json (only order or layout differs)")
            return 0
        sys.stdout.writelines(difflib.unified_diff(old.splitlines(True), css.splitlines(True), "tokens.css", "from tokens.json"))
        return 1
    if "--write" in args:
        CSS.write_text(css, encoding="utf-8")
        print(f"wrote {CSS.relative_to(ROOT)}")
        return 0
    sys.stdout.write(css)
    return 0


if __name__ == "__main__":
    sys.exit(main())
