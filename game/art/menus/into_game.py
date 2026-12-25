"""Turns the finished pictures into small files the game can load. python into_game.py [names...]"""
import sys, os; from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); S=HERE+'/out/'; G=HERE+'/../../pictures/'
# name: (folder/new name, widest side in the game, quality)
L={'hood':('box/hood',1920,74),'blanket':('box/blanket',1600,70),'wall':('box/wall',1760,74),'icebox':('box/icebox',1600,72),'logo':('box/logo',1500,86),'pole':('box/pole',None,82),'polaroid':('box/polaroid',760,84),'cassette':('box/cassette',1000,84),'reel':('box/reel',440,82),
 'tape1':('box/tape1',900,82),'tape2':('box/tape2',620,82),'tapey':('box/tapey',900,82),'tapes':('box/tapes',760,82),'ribbon':('box/ribbon',None,82),'sign1':('box/sign1',None,84),'signy':('box/signy',None,84),'key1':('box/key1',None,84),
 'card1':('box/card1',None,78),'card2':('box/card2',1050,76),'card3':('box/card3',None,76),'strip':('box/strip',None,80),'pad':('box/pad',None,78),'note':('box/note',None,78),'receipt':('box/receipt',None,78),'napkin':('box/napkin',None,78),'post':('box/post',None,78),
 'deck':('box/deck',1240,82),'knob':('box/knob',None,84),'gauges':('box/gauges',None,86),'cap1':('box/cap1',240,84),'cap2':('box/cap2',240,84),'cap3':('box/cap3',240,84),'cap4':('box/cap4',240,84),'lid':('box/lid',340,84),'hub':('box/hub',360,84),'watch':('box/watch',480,84),'pencil':('box/pencil',None,84),
 'spine1':('box/spine1',None,82),'spine2':('box/spine2',None,82),'spine3':('box/spine3',None,82),'mar1':('box/marble1',200,86),'mar2':('box/marble2',200,86),'mar3':('box/marble3',200,86),'mar4':('box/marble4',200,86),'chip':('box/chip',300,84),'leaf1':('box/leaf1',240,84),'leaf2':('box/leaf2',240,84),'ball':('box/ball',300,86),'stick':('box/stick',None,84),
 'food':('pack/food',None,84),'water':('pack/water',None,84),'dirty':('pack/dirty',None,84),'wood':('pack/wood',None,84),'raw':('pack/raw',None,84),'hide':('pack/hide',None,84),'cord':('pack/cord',None,84),'cloth':('pack/cloth',None,84),'scrap':('pack/scrap',None,84),'tapeit':('pack/tape',None,84),'med':('pack/med',None,84)}
def endless(i, b=64):      # the pole repeats on tall phones, so its top has to carry on where its bottom ends
    import numpy as np; a=np.asarray(i).astype(float); k=np.linspace(0,1,b)[:,None,None]; a[:b]=a[-b:]*(1-k)+a[:b]*k; return Image.fromarray(a[:-b].round().astype('uint8'))
def soft(i):      # a shadow has to fade to nothing before the picture ends, or you can see the box it was cut from
    import numpy as np; a=np.asarray(i).astype(float); al=a[...,3]; h,w=al.shape; body=(al>=250)&(a[...,:3].max(-1)>10); y=np.where(body.any(1))[0]; x=np.where(body.any(0))[0]
    if not len(y): return i
    ramp=lambda n,room: (lambda k: k*k*(3-2*k))(np.clip(np.arange(n)/room,0,1)) if room>2 else np.ones(n)
    fade=np.minimum(ramp(h,y[0])[:,None],ramp(h,h-1-y[-1])[::-1][:,None])*np.minimum(ramp(w,x[0])[None],ramp(w,w-1-x[-1])[::-1][None]); a[...,3]=np.where(body,al,al*fade); return Image.fromarray(a.round().clip(0,255).astype('uint8'),'RGBA')
os.makedirs(G+'box',exist_ok=True); os.makedirs(G+'pack',exist_ok=True); tot=0; miss=[]
for n in (sys.argv[1:] or L):
    to,big,q=L[n]
    if not os.path.exists(S+n+'.png'): miss.append(n); continue
    i=Image.open(S+n+'.png'); solid=n in('hood','blanket','wall','icebox'); i=i.convert('RGB' if solid else 'RGBA')
    if big and max(i.size)>big: k=big/max(i.size); i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS)
    if n=='pole': i=endless(i)
    elif not solid and n not in('gauges','logo'): i=soft(i)
    i.save(G+to+'.webp',quality=q,method=6,alpha_quality=88); tot+=os.path.getsize(G+to+'.webp')
print('KB',tot//1024,'missing',miss)
