#!/usr/bin/env python3
"""Contrast check for src/styles/stories.css. Every text and mark colour must clear 4.5:1
on its own ground (mark-2 to mark-6 included, because they colour text too)."""
import re, sys, pathlib

css = (pathlib.Path(__file__).parent.parent / 'src/styles/stories.css').read_text()
lin = lambda v: v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
rgb = lambda h: [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
lum = lambda c: sum(w * lin(v) for w, v in zip((.2126, .7152, .0722), c))
def contrast(a, b):
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + .05) / (lo + .05)

palettes = {n: dict(re.findall(r'--([\w-]+):\s*(#[0-9A-Fa-f]{6})', b)) for n, b in re.findall(r'/\* palette (\w+) \*/[^{]*\{([^}]*)\}', css)}
bad = 0
for name, sel_polarity, body in re.findall(r"/\* story (\w+) (light|dark) \*/[^{]*\{([^}]*)\}", css):
    own = dict(re.findall(r'--([\w-]+):\s*(#[0-9A-Fa-f]{6})', body))
    v = {**palettes[sel_polarity], **own}
    g, ink = rgb(v['ground']), rgb(v['ink'])
    mix = lambda p: [i * p + b * (1 - p) for i, b in zip(ink, g)]
    raised = mix(.08)
    rows = {'ink': contrast(ink, g), 'secondary': contrast(mix(.88), g), 'muted': contrast(mix(.80), g), 'muted on raised': contrast(mix(.80), raised)}
    rows.update({k: contrast(rgb(v[k]), g) for k in ('mark', 'warm', 'gold-ish', 'cool', 'sky', 'leaf', 'plum', 'pink') if k in v})
    low = {k: round(r, 2) for k, r in rows.items() if r < 4.5}
    bad += len(low)
    print(f"{name:12} lowest {min(rows.values()):.2f} ({min(rows, key=rows.get)})", 'FAIL ' + str(low) if low else 'ok')
sys.exit(1 if bad else 0)
