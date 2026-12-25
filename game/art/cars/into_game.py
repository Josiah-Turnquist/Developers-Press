"""Packs the finished cars into js/wrecks-data.js for the game."""
import json,os,sys
H=os.path.dirname(os.path.abspath(__file__)); names=['sedan','wagon','pickup','boxtruck','buckettruck','bus']; out=["'use strict';\n/* The packed models that wrecks.js unpacks. Made by code, do not edit by hand. n: points, box: size, snow: a grid of heights seen from above. */\nconst WRECK_DATA = {\n"]; tot=0
for n in names:
    f=f'{H}/out/{n}.json'
    if not os.path.exists(f): continue
    d=json.load(open(f)); d['groups']={k:v for k,v in d['groups'].items() if v[1]}; tot+=len(d['data'])
    out.append(f"  {n}: {{ n: {d['n']}, groups: {json.dumps(d['groups'])}, box: {json.dumps(d['box'])}, snow: {json.dumps(d['snow'])},\n    data: '{d['data']}',\n    snowData: '{d['snowData']}' }},\n")
out.append('};\n'); G=H+'/../../js/wrecks-data.js'; open(G+'.new','w').write(''.join(out)); os.replace(G+'.new',G); print('wrecks-data.js',os.path.getsize(G)//1024,'KB')
