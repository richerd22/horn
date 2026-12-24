# The Horn - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    HORN_REPORT=src/content HORN_OUT=. STRICT=1 python3 src/build.py
    HORN_OUT=. python3 src/og.py <source count>

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
Datasets (`*-horns.json`, `*-signals.json`) become /horns/ and /signals/, each also published as JSON.
The hub's horns are drawn in `horn_art.py`; the blast and the road live in `app.js` and `style.css` (`.hn`). Sound is made in the browser, no audio files. Each blast is delayed by distance / 343 m/s and dulled by the air on the way.
`og.py` needs Pillow and cairosvg.
