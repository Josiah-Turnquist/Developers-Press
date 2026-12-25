"""Turns the free web fonts into files the picture scripts can read. See the README next door for where they come from."""
from fontTools.ttLib import TTFont
import os
HERE=os.path.dirname(os.path.abspath(__file__)); os.makedirs(HERE+'/ttf',exist_ok=True)
for f, w in [('overpass','800'),('overpass','900'),('barlow-condensed','600'),('barlow-condensed','700'),('saira-condensed','800')]:
    p=f'{HERE}/node_modules/@fontsource/{f}/files/{f}-latin-{w}-normal.woff2'
    if not os.path.exists(p): print('missing',p); continue
    t=TTFont(p); t.flavor=None; t.save(f'{HERE}/ttf/{f}-{w}.ttf'); print(f,w)
