"""His two handwritings, made a little bigger and with only the letters the game can show. python3 hand.py writes fonts/marker.woff2 and fonts/pen.woff2 (see the README next door for where the originals come from)."""
import os; from fontTools.ttLib import TTFont; from fontTools import subset
HERE=os.path.dirname(os.path.abspath(__file__)); FROM=HERE+'/node_modules/@fontsource/'; TO=HERE+'/../../fonts/'
def one(src,to,bigger):
    f=TTFont(FROM+src); o=subset.Options(); o.layout_features=['kern','liga','calt','ccmp','mark','mkmk','locl']; o.hinting=False; o.name_IDs=['*']; o.notdef_outline=True
    s=subset.Subsetter(o); s.populate(unicodes=[*range(0x20,0x7f),*range(0xa0,0x180),0x2018,0x2019,0x201c,0x201d,0x2026,0x2022,0x20ac]); s.subset(f)
    u=round(f['head'].unitsPerEm/bigger); f['head'].unitsPerEm=u; up,down=round(.937*u),round(.312*u); h=f['hhea']; h.ascent,h.descent,h.lineGap=up,-down,0
    q=f['OS/2']; q.sTypoAscender,q.sTypoDescender,q.sTypoLineGap,q.usWinAscent,q.usWinDescent=up,-down,0,up,down; q.fsSelection|=1<<7 if q.version>=4 else 0
    f.flavor='woff2'; f.save(TO+to); print(to,os.path.getsize(TO+to)//1024,'KB')
one('caveat-brush/files/caveat-brush-latin-400-normal.woff2','marker.woff2',1.18)
one('patrick-hand/files/patrick-hand-latin-400-normal.woff2','pen.woff2',1.17)
