"""The dead vehicles. python models.py name name ..."""
import sys, math, random
sys.path.insert(0, __file__.rsplit('/',1)[0])
import kit as K
from kit import *

# ---- cutting with memory: every tool leaves its own stuff behind
class Shell:
    def __init__(s,o,like=None): s.o=o; s.like=like or copy(o); s.tools=[]
    def carve(s,tool,stuff='dark',worn=0):
        me=tool.data; me.calc_loop_triangles(); s.tools.append((BVHTree.FromPolygons([v.co.copy() for v in me.vertices],[tuple(t.vertices) for t in me.loop_triangles]),stuff,worn)); cut(s.o,tool); return s
    def sort(s,stuff,worn,group='all',deg=34,edge=None,by=None):
        """Split the finished shell by what each face is. by(center, normal, stuff) can pick a group."""
        me=s.o.data; bins={}
        for p in me.polygons:
            c=p.center.copy(); st,w=stuff,worn
            if len(p.vertices)>4:       # the middle of a big face can lie in a hole: take a point near its edge
                a=me.vertices[p.vertices[0]].co; b=me.vertices[p.vertices[1]].co; c2=(a+b)/2
            else: c2=c
            for tree,ts,tw in s.tools:
                ok=True
                for v in list(p.vertices)[:4]:
                    q,n,i,d=tree.find_nearest(me.vertices[v].co)
                    if q is None or d>.0006: ok=False; break
                if ok:
                    q,n,i,d=tree.find_nearest(c2)
                    if d<.0006 and abs(n@p.normal)>.92: st,w=ts,tw; break
            g=by(p.center,p.normal,st) if by else group; bins.setdefault((st,g),[w,[]])[1].append(p.index)
        for (st,g),(w,fs) in bins.items():
            idx={}; vs=[]; F=[]
            for f in fs:
                t=[]
                for v in me.polygons[f].vertices:
                    if v not in idx: idx[v]=len(vs); vs.append(me.vertices[v].co.copy())
                    t.append(idx[v])
                F.append(t)
            m=bpy.data.meshes.new('s'); m.from_pydata(vs,[],F); part(link(m),st,w,g,deg,s.like if st==stuff else None,edge)
        drop(s.o)

def slitx(y,z0,z1,x=.86,w=.30,t=.009): return [box(w,t,z1-z0,sx*x,y,(z0+z1)/2) for sx in(1,-1)]
def body_worn(low=.25,high=.62):
    r=random.Random(3)
    def f(p,n): return .16+.44*smooth(high,low,p.z)+.20*smooth(.55,.95,n.z)+.10*smooth(.3,.9,-n.z)
    return f
CAR=[(.24,.780),(.40,.893),(.52,.915),(.62,.922),(.86,.905)]; TRUCK=[(.42,.84),(.59,.942),(.72,.972),(.84,.983),(1.06,.970)]
def side_x(tab,z):
    for (a,p),(b,q) in zip(tab,tab[1:]):
        if z<=b: return lerp(p,q,max(0,(z-a)/(b-a)))
    return tab[-1][1]
def arch(x,y,z,r,a0=None,a1=None,n=16,sec=.014,out=.010,tab=None):
    if a0 is None: a0=-12; a1=192
    if tab: low=tab[0][0]+.03; a0=math.degrees(math.asin(max(-1,(low-z)/r))); a1=180-a0
    return sweep([((side_x(tab,z+math.sin(math.radians(lerp(a0,a1,i/n)))*r) if tab else x),y+math.cos(math.radians(lerp(a0,a1,i/n)))*r,z+math.sin(math.radians(lerp(a0,a1,i/n)))*r) for i in range(n+1)],[(-sec,-.03),(sec,-.03),(sec*.8,out),(-sec*.8,out)],up=(1,0,0))
def pane(q,state,seed,stuff='glass',group='all',back=False):
    if state=='ok': o=make(q,[tuple(range(len(q)))]); 
    elif state=='broken': o=shards(q,seed,7,.40,.18)
    else: o=shards(q,seed,5,.16,.62)
    n=Vector((0,0,0)); 
    for p in o.data.polygons: n+=p.normal*p.area
    o['out']=1; return o
def facing(o,d):
    d=Vector(d)
    def f(b):
        b.faces.ensure_lookup_table()
        for p in b.faces:
            p.normal_update()
            if p.normal@d<0: p.normal_flip()
    return edit(o,f)
def glass(q,state,seed,d,group='all',two=False):
    o=facing(pane(q,state,seed),d); part(o,'glass',.0,group)
    if two or state!='ok': part(flipped(o),'glass',.0,group)
def onside(poly,xz):
    """Outline (y,z) put on the slanted side of a car: xz gives x for a height."""
    return [(xz(z),y,z) for y,z in poly]
def bench(y,z,w,color='seat',back=.60,group='all',x=0,tilt=-.22,deep=.52):
    part(box(w,deep,.17,x,y,z,.05,segs=2),color,.4,group,60); part(box(w,.15,back,x,y+deep*.5+.03+back*.10,z+.05+back*.45,.05,(tilt,0,0),2),color,.4,group,60)
def steering(x,y,z,tilt=1.05,r=.19,group='all'):
    m=16; ring=sweep([(math.cos(i/m*math.tau)*r,math.sin(i/m*math.tau)*r,0) for i in range(m)],[(-.012,-.010),(.012,-.010),(.012,.012),(-.012,.012)],closed=True); sp=join(box(r*1.9,.03,.012),box(.03,r*.95,.012,0,-r*.5,0),tube((0,0,0),(0,0,-.35),.02,n=6)); o=join(ring,sp); move(o,x,y,z,(tilt,0,0)); part(o,'black',.1,group,50)

# ---------------------------------------------------------------- cars
def S(y,w=1,low=.24,z3=.62,z4=.86,z5=.915,g=(.80,.925,.62,.945,.965)): return (y,[(0,low),(.78*w,low,.03),(.90*w,low+.16,.08),(.925*w,z3,.15),(.905*w,z4,.05),(.86*w,z5,.03),(g[0]*w,g[1],.02),(g[2]*w,g[3],.06),(0,g[4])])
def car(wagon=False,hood_up=False,door_open=False,win=None,luggage=False):
    W=dict(front='broken',back='ok',fl='gone',fr='ok',rl='ok',rr='broken',cl='ok',cr='gone'); W.update(win or {}); gb=.94
    st=[S(-2.42,.955,.40,.60,.765,.79,(.80,.795,.62,.80,.805)),S(-2.39,.985,.38,.60,.795,.825,(.80,.83,.62,.838,.845)),S(-2.28,1,.34,.62,.81,.845,(.80,.852,.62,.862,.872)),S(-1.6,1,.24,.62,.845,.885,(.80,.893,.62,.906,.92)),S(-.98,1,.24,.62,.865,.915,(.80,.925,.66,.945,.962)),
        S(-.38,1,.24,.62,.875,.925,(.815,gb,.605,1.365,1.405)),S(-.25,1,.24,.62,.875,.925,(.815,gb,.60,1.388,1.432)),S(.35,1,.24,.62,.875,.925,(.815,gb,.60,1.397,1.447))]
    if wagon: st+=[S(1.4,1,.24,.62,.875,.925,(.815,gb,.60,1.395,1.445)),S(2.08,1,.26,.62,.875,.925,(.815,gb,.60,1.385,1.43)),S(2.18,1,.30,.62,.875,.92,(.812,.935,.595,1.35,1.39)),S(2.38,.99,.36,.62,.865,.90,(.80,.91,.66,.93,.945)),S(2.43,.96,.40,.61,.80,.83,(.80,.835,.62,.84,.845))]
    else: st+=[S(.88,1,.24,.62,.875,.925,(.815,gb,.595,1.378,1.427)),S(.99,1,.24,.62,.875,.925,(.815,gb,.59,1.35,1.392)),S(1.52,1,.24,.62,.875,.925,(.80,.935,.66,.955,.975)),S(2.26,1,.30,.62,.865,.91,(.80,.92,.62,.935,.95)),S(2.37,.99,.36,.62,.85,.885,(.80,.892,.62,.90,.91)),S(2.42,.96,.40,.61,.80,.83,(.80,.835,.62,.84,.845))]
    b=Shell(loft(st,2)); end=2.26 if wagon else 1.46
    cv=[(max(-.92,min(end,y)),p) for y,p in inset(st,.045,.042,.30)]; cv=[q for i,q in enumerate(cv) if st[i][0]>=-.99 and st[i][0]<=(2.19 if wagon else 1.53)]
    cav=loft(cv,2); cut(cav,*[box(.5,.98,.60,s*.84,1.45,.52) for s in(1,-1)]); 
    if not wagon: cut(cav,box(2,1,.62,0,1.55,.57))
    b.carve(cav,'panel',.3)
    for s in(1,-1):
        for y in(-1.50,1.42): b.carve(tube((s*.60,y,.33),(s*1.1,y,.33),.395,n=26),'black',.5)
    sx=lambda z:lerp(.815,.605,(z-gb)/(1.365-gb))
    F=rounded([(-.80,.972),(-.345,1.322),(.29,1.335),(.29,.972)],.035,2); R=rounded([(.38,.972),(.38,1.335),(.93,1.330),(.93,.972)] if wagon else [(.38,.972),(.38,1.335),(.84,1.318),(1.13,.972)],.035,2); C=rounded([(1.02,.972),(1.02,1.328),(1.98,1.318),(2.10,.972)],.035,2)
    sides=[('f',F),('r',R)]+([('c',C)] if wagon else [])
    for k,p in sides:
        for s in(1,-1): b.carve(prism(p,'x',s*.50,s*1.0),'black',.4)
    wsq=[(.615,-.928,.992),(-.615,-.928,.992),(-.548,-.425,1.350),(.548,-.425,1.350)]; b.carve(slab(wsq,-.14,.14),'black',.4)
    bq=[(-.60,2.345,.99),(.60,2.345,.99),(.535,2.20,1.325),(-.535,2.20,1.325)] if wagon else [(-.60,1.47,1.005),(.60,1.47,1.005),(.535,1.035,1.335),(-.535,1.035,1.335)]; b.carve(slab(bq,-.14,.14),'black',.4)
    # the gaps between doors, hood and trunk
    for y,z0,z1 in((-.865,.33,.94),(.335,.33,1.345),(.985 if not wagon else .975,.62 if not wagon else .62,.94)):
        for q in slitx(y,z0,z1): b.carve(q,'dark')
    for s in(1,-1): b.carve(box(.30,1.30,.009,s*.86,.05-.27,.333),'dark'); b.carve(box(.30,.62,.009,s*.86,.33+.31,.333),'dark')
    if not hood_up:
        for s in(1,-1): b.carve(box(.009,1.33,.16,s*.735,-1.665,.90),'dark')
        b.carve(box(1.47,.009,.12,0,-1.003,.94),'dark')
    if not wagon:
        for s in(1,-1): b.carve(box(.009,.86,.12,s*.70,2.02,.93),'dark')
        b.carve(box(1.40,.009,.12,0,1.592,.95),'dark'); b.carve(box(1.40,.05,.009,0,2.42,.655),'dark')
    else:
        for s in(1,-1): b.carve(box(.009,.09,.55,s*.70,2.42,.72),'dark')
        b.carve(box(1.40,.09,.009,0,2.42,.47),'dark')
    # the face: grille and lamps set back into the front
    b.carve(box(.84,.16,.175,0,-2.42,.665),'dark')
    for s in(1,-1): b.carve(box(.36,.12,.155,s*.645,-2.42,.665),'steel',.5)
    for s in(1,-1): b.carve(box(.50 if not wagon else .16,.05,.16,s*(.60 if not wagon else .80),2.42,.715 if not wagon else .72),'black',.4)
    b.carve(box(.36,.04,.15,0,2.42,.58 if not wagon else .60),'black',.4)
    wear=body_worn(); extra=[]
    if hood_up:
        hp=[(-.728,-2.33),(.728,-2.33),(.728,-1.006),(-.728,-1.006)]; hood=both(copy(b.o),prism(hp,'z',.805,1.05)); cut(b.o,prism([(-.735,-2.337),(.735,-2.337),(.735,-1),(-.735,-1)],'z',.80,1.1)); cut(hood,box(1.42,1.27,.30,0,-1.668,.672,rot=(.055,0,0))); move(hood,0,.02,.02,(-.98,0,0),(0,-1.0,.93)); part(hood,'paint',wear,like=None)
        b.carve(box(1.36,1.24,.62,0,-1.665,.76),'black',.6)
        for q,sf,w in((box(.42,.62,.26,0,-1.50,.62,.03),'steel',.8),(box(.16,.60,.14,.23,-1.50,.77,.03),'steel',.75),(box(.16,.60,.14,-.23,-1.50,.77,.03),'steel',.75),(tube((0,-1.52,.76),(0,-1.52,.87),.17,n=16),'black',.6),(tube((0,-1.52,.87),(0,-1.52,.885),.19,.18,n=16),'steel',.7),(box(1.0,.07,.42,0,-2.18,.66,.01),'black',.7),(box(.22,.18,.20,-.52,-1.95,.70,.01),'black',.2),(tube((0,-2.10,.62),(0,-2.13,.62),.20,n=12),'black',.5)): part(q,sf,w,smooth_deg=45)
        part(tube((.60,-2.20,.84),(.52,-1.55,1.52),.008,n=5),'steel',.6)
    if door_open:
        dp=[(-.859,.339),(.329,.339),(.329,1.36),(-.37,1.352),(-.859,.985)]; d=both(copy(b.o),prism(dp,'x',.45,1.15)); cut(b.o,prism([(-.866,.332),(.337,.332),(.337,1.368),(-.375,1.36),(-.866,.99)],'x',.45,1.15)); ds=Shell(d,b.like); ds.tools=b.tools; n=len(PARTS); ds.sort('paint',wear); mv=PARTS[n:]; ang=-.95
        part(box(.02,.12,.025,.915,.22,.80,.006),'chrome',.3); part(box(.10,.02,.10,.89,-.72,1.0,.01),'chrome',.3); mv=PARTS[n:]
        for q in mv: q['like']=None; move(q['o'],0,0,-.02,(0,0,ang),(.90,-.862,0))
    # wood along the wagon's sides
    if wagon:
        ov=loft([(y,[(p[0]+(.004 if i else 0),*p[1:]) if i<6 else p for i,p in enumerate(pr)]) for y,pr in st],2); wp=[(-2.16,.50),(2.28,.50),(2.28,.80),(-2.16,.80)]
        for s in(1,-1):
            o=both(copy(ov),prism(wp,'x',s*.85,s*1.1)); 
            for y in(-1.50,1.42): cut(o,tube((s*.60,y,.33),(s*1.2,y,.33),.425,n=26))
            for y in(-.865,.335,.975): cut(o,box(.5,.012,.6,s*.9,y,.6))
            if door_open and s>0: cut(o,box(.5,1.21,.6,.9,-.265,.6))
            keep_faces(o,lambda c,n:n.x*s>.6); part(o,'wood',.4)
            for z in(.50,.80): 
                for y0,y1 in(((-2.16,-1.90),(-1.10,-.875),(.345,1.0),(1.84,2.28)) if door_open and s>0 else ((-2.16,-1.90),(-1.10,1.0),(1.84,2.28))) if z<.6 else (((-2.16,-.875),(.345,2.28)) if door_open and s>0 else ((-2.16,2.28),)): 
                    t=sweep([(s*(.921 if z<.6 else .918),y,z) for y in(y0,y1)],[(-.004,-.014),(.014,-.010),(.014,.010),(-.004,.014)]); part(t,'chrome',.25)
        drop(ov)
    b.sort('paint',wear)
    # glass
    for s,t in((1,'l'),(-1,'r')):
        for k,p in sides:
            if door_open and s>0 and k=='f': continue
            glass([(s*(sx(z)-.018),y,z) for y,z in p],W[k+t],hash(k+t)%97,(s,0,.4))
    glass([Vector(q)+Vector((0,.012,-.016)) for q in wsq],W['front'],5,(0,-1,1)); glass([Vector(q)+Vector((0,-.012,-.016)) for q in bq],W['back'],6,(0,1,.8))
    # chrome and lamps
    for s in(1,-1):
        for y in(-1.50,1.42): a=arch(.918,y,.33,.402,tab=CAR); part(a if s>0 else (mirror(a),drop(a))[0],'chrome' if wagon else 'paint',.42)
        for i,x in enumerate((.555,.735)):
            on=not(s<0 and i==1); part(box(.162,.03,.128,s*x,-2.385,.665,.01),'chrome',.3); part(box(.142,.012,.108,s*x,-2.402,.665,.004),'glass' if on else 'dark',0); 
        part(box(.012,.10,.045,s*.905,-2.24,.66),'amber',0)
        if not wagon: part(box(.47,.022,.135,s*.60,2.405,.715,.006),'red',0); part(box(.47,.026,.012,s*.60,2.407,.715),'chrome',.3)
        else: part(box(.13,.022,.145,s*.80,2.405,.72,.006),'red',0)
        part(box(.10,.02,.028,s*.0+s*.0,0,0) if False else box(.022,.12,.026,s*.918,.22,.79,.006),'chrome',.3) if not(door_open and s>0) else None
        part(box(.022,.12,.026,s*.918,.86,.79,.006),'chrome',.3)
        if s<0 or not door_open: part(join(box(.05,.03,.02,s*.90,-.70,.955),box(.10,.035,.09,s*.985,-.70,1.0,.012)),'chrome',.3,smooth_deg=50)
        part(sweep([(s*.80,-.96,.945),(s*.615,-.40,1.372),(s*.607,-.25,1.402),(s*.607,.9,1.405)],[(-.010,-.004),(.010,-.004),(.007,.008),(-.007,.008)]),'chrome',.35)
        if not wagon: part(sweep([(s*.928,-1.05,.585),(s*.931,.95,.585)],[(-.004,-.020),(.012,-.012),(.012,.012),(-.004,.020)] if s>0 else [(-.012,-.012),(.004,-.020),(.004,.020),(-.012,.012)]),'chrome',.25) if not door_open else None
    for i in range(17): part(box(.009,.03,.165,-.392+i*.049,-2.392,.665),'chrome',.35) if i not in(4,5,11) else None
    part(box(.80,.035,.014,0,-2.398,.665),'chrome',.3); part(sweep([(-.425,-2.425,.572),(.425,-2.425,.572),(.425,-2.425,.758),(-.425,-2.425,.758)],[(-.010,-.012),(.010,-.012),(.010,.012),(-.010,.012)],closed=True,up=(0,1,0)),'chrome',.25)
    bs=[(-.05,-.078),(0,-.088),(.028,-.062),(.034,0),(.028,.056),(0,.078),(-.05,.072)]; rs=[(.030,-.016),(.046,-.013),(.046,.013),(.030,.016)]
    fp=[(-.935,-2.12,.45),(-.955,-2.36,.45),(-.915,-2.47,.45),(-.50,-2.535,.45),(0,-2.55,.45),(.50,-2.535,.45),(.915,-2.47,.45),(.955,-2.36,.45),(.935,-2.12,.45)]; rp=[(x,-y+.0 if True else y,z) for x,y,z in reversed(fp)]
    f=sweep(fp,bs); part(f,'chrome',.30,smooth_deg=50); part(sweep(fp,rs),'black',.2); r=sweep(rp,bs); move(r,0,0,.02,(0,0,.035)); part(r,'chrome',.36,smooth_deg=50); r2=sweep(rp,rs); move(r2,0,0,.02,(0,0,.035)); part(r2,'black',.2)
    part(box(.31,.012,.155,0,2.44,.60 if wagon else .585,rot=(0,.05,0)),'white',.35); part(box(1.0,1.5,.06,0,.2,.235),'black',.8); part(tube((-.45,1.2,.24),(-.47,2.50,.27),.028,n=8),'steel',.9)
    for s in(1,-1): part(tube((s*.35,-.965,.975),(s*.05,-.80,1.09),.007,n=5),'black',.3)
    if not wagon: part(tube((-.80,-1.05,.92),(-.86,-1.0,1.72),.004,.002,n=4),'steel',.5)
    # inside
    bench(-.02,.46,1.42); bench(.86 if not wagon else .92,.46,1.36,back=.52); part(box(1.52,.30,.24,0,-.74,.82,.05,segs=2),'panel',.3,smooth_deg=60); part(box(.40,.04,.13,.36,-.585,.86),'dark',0); steering(.37,-.47,.88)
    if wagon: part(box(1.2,.9,.05,0,1.80,.62),'panel',.4); part(box(.55,.38,.34,-.22,1.75,.82,.02),'cloth2',.3); part(box(.40,.5,.22,.33,1.9,.76,.05),'cloth',.3)
    if luggage:
        for x in(.50,-.50): part(sweep([(x,.0,1.45),(x,.05,1.50),(x,1.85,1.50),(x,1.90,1.45)],[(-.012,-.012),(.012,-.012),(.012,.012),(-.012,.012)]),'chrome',.3)
        for y in(.15,.95,1.75): part(box(1.0,.03,.022,0,y,1.495),'chrome',.35)
        for w,l,h,x,y,rz,c in((.72,.48,.20,-.08,.40,.06,'cloth2'),(.60,.42,.24,.12,.92,-.12,'seat'),(.50,.36,.17,-.12,.44,.16,'cloth')): part(box(w,l,h,x,y,1.51+h/2+(.21 if c=='cloth' else 0),.03,(0,0,rz),2),c,.3,smooth_deg=50); part(box(w+.006,.022,h+.006,x,y+.1*math.sin(rz),1.51+h/2+(.21 if c=='cloth' else 0),0,(0,0,rz)),'panel',.3)
        roll=tube((-.52,1.42,1.60),(.50,1.46,1.60),.11,.115,n=12); part(roll,'cloth',.3,smooth_deg=50)
        for x in(-.3,.28): part(sweep([(x,1.44+math.cos(a)*.122,1.60+math.sin(a)*.122) for a in[i/12*math.tau for i in range(12)]],[(-.012,-.008),(.012,-.008),(.012,.008),(-.012,.008)],closed=True,up=(1,0,0)),'panel',.3)
    for q in PARTS: move(q['o'],0,0,-.045); q['like'] and None
    seen=set()
    for q in PARTS:
        if q['like'] is not None and id(q['like']) not in seen and q['like'].name not in seen: seen.add(q['like'].name); move(q['like'],0,0,-.045)
    for s in(1,-1):
        for y in(-1.50,1.42): gone=wagon and s>0 and y>0; wheel(s*.80,y,.335,.10,.055,s,'steel' if (s,y)==(-1,1.42) else 'paint2',hub=not((s,y)==(-1,1.42) or (s>0 and y<0 and not wagon)),spin=y+s)
def sedan(): car(False,win=dict(front='broken',fl='gone',rr='broken')); finish('sedan',.60)
def wagon(): car(True,hood_up=True,door_open=True,luggage=True,win=dict(front='ok',cr='broken',fr='gone',back='broken')); finish('wagon',.60)

# ---------------------------------------------------------------- the truck cab, used three times
def T(y,w=1,low=.42,z3=.84,z4=1.06,z5=1.12,g=(.86,1.13,.66,1.155,1.17)): return (y,[(0,low),(.84*w,low,.03),(.95*w,low+.17,.06),(.985*w,z3,.16),(.97*w,z4,.05),(.93*w,z5,.03),(g[0]*w,g[1],.02),(g[2]*w,g[3],.06),(0,g[4])])
def cab(win=None,wheels=True,grille='bars',sink=.05,lampgone=None,door=False):
    W=dict(front='ok',back='ok',l='ok',r='broken'); W.update(win or {})
    st=[T(-2.62,.96,.58,.82,1.0,1.03,(.86,1.035,.66,1.04,1.045)),T(-2.585,.99,.56,.82,1.03,1.065,(.86,1.072,.66,1.08,1.088)),T(-2.46,1,.50,.84,1.045,1.085,(.86,1.095,.66,1.108,1.12)),T(-1.8,1,.42,.84,1.055,1.105,(.86,1.115,.66,1.135,1.15)),T(-1.14,1,.42,.84,1.06,1.12,(.86,1.13,.70,1.15,1.17)),T(-.66,1,.42,.84,1.06,1.12,(.905,1.14,.75,1.675,1.715)),T(-.52,1,.42,.84,1.06,1.12,(.905,1.14,.745,1.705,1.755)),T(0,1,.42,.84,1.06,1.12,(.905,1.14,.745,1.712,1.765)),T(.40,1,.42,.84,1.06,1.12,(.905,1.14,.742,1.70,1.752)),T(.52,.995,.42,.84,1.06,1.12,(.90,1.14,.74,1.665,1.705)),T(.56,.97,.44,.84,1.05,1.10,(.87,1.12,.70,1.60,1.645))]
    b=Shell(loft(st,2)); cv=[(max(-1.06,min(.505,y)),p) for y,p in inset(st,.05,.045,.52)][4:-1]; cv[-1]=(.505,cv[-1][1]); b.carve(loft(cv,2),'panel',.35)
    for s in(1,-1): b.carve(tube((s*.62,-1.92,.44),(s*1.2,-1.92,.44),.455,n=26),'black',.5)
    P=rounded([(-.98,1.172),(-.60,1.640),(.29,1.655),(.29,1.172)],.04,2); sx=lambda z:lerp(.905,.75,(z-1.14)/(1.675-1.14))
    for s in(1,-1): b.carve(prism(P,'x',s*.55,s*1.1),'black',.4)
    wq=[(.655,-1.098,1.198),(-.655,-1.098,1.198),(-.665,-.692,1.645),(.665,-.692,1.645)]; b.carve(slab(wq,-.14,.14),'black',.4); bq=[(-.56,.545,1.21),(.56,.545,1.21),(.54,.545,1.575),(-.54,.545,1.575)]; b.carve(box(1.12,.3,.365,0,.545,1.392,.03),'black',.4)
    for y,z0,z1 in((-1.02,.50,1.15),(.335,.50,1.66)):
        for q in slitx(y,z0,z1,x=.88,w=.36): b.carve(q,'dark')
    for s in(1,-1): b.carve(box(.36,1.36,.009,s*.88,-.342,.503),'dark'); b.carve(box(.009,1.36,.15,s*.80,-1.86,1.10),'dark')
    b.carve(box(1.60,.009,.12,0,-1.18,1.14),'dark'); b.carve(box(1.62,.14,.27,0,-2.62,.845),'dark'); w=body_worn(.45,.92); b.sort('paint',w)
    for s,t in((1,'l'),(-1,'r')): glass([(s*(sx(z)-.02),y,z) for y,z in P],W[t],11+s,(s,0,.3)); part(box(.012,.02,.47,s*.835,-.60,1.41,rot=(0,-s*.28,0)),'black',.4)
    glass([Vector(q)+Vector((0,.012,-.012)) for q in wq],W['front'],15,(0,-1,.8)); glass([(x,y-.012,z) for x,y,z in bq],W['back'],16,(0,1,0))
    for s in(1,-1):
        a=arch(.978,-1.92,.44,.462,tab=TRUCK); part(a if s>0 else (mirror(a),drop(a))[0],'paint',.45)
        l=tube((s*.63,-2.57,.845),(s*.63,-2.60,.845),.112,n=18); part(l,'chrome',.3); gone=lampgone==s; part(tube((s*.63,-2.595,.845),(s*.63,-2.612,.845),.094,.075,n=18),'dark' if gone else 'glass',0,smooth_deg=50); part(box(.13,.02,.05,s*.86,-2.565,.90,.006),'amber',0)
        part(box(.022,.13,.028,s*.985,.22,1.0,.006),'chrome',.35); part(join(tube((s*.97,-.86,1.12),(s*1.10,-.88,1.24),.010,n=5),box(.03,.16,.22,s*1.13,-.88,1.34,.01)),'chrome',.35)
    for i in range(4): part(box(1.02,.03,.022,0,-2.572,.755+i*.062),'chrome',.35)
    part(box(1.66,.03,.03,0,-2.612,.985,.006),'chrome',.35); part(box(1.66,.03,.03,0,-2.612,.705,.006),'chrome',.35)
    part(sweep([(-.98,-2.40,.56),(-1.0,-2.62,.56),(-.90,-2.70,.56),(0,-2.73,.56),(.90,-2.70,.56),(1.0,-2.62,.56),(.98,-2.40,.56)],[(-.03,-.095),(.012,-.095),(.03,-.05),(.03,.05),(.012,.09),(-.03,.09)]),'chrome',.42,smooth_deg=40)
    bench(.12,.80,1.62,back=.58,deep=.50); part(box(1.70,.28,.26,0,-.90,1.02,.05,segs=2),'panel',.4,smooth_deg=60); steering(.42,-.58,1.10,.85,.21)
    for s in(1,-1): part(tube((s*.42,-1.145,1.18),(s*.08,-1.0,1.32),.008,n=5),'black',.3)
    if wheels:
        for s in(1,-1): wheel(s*.845,-1.92,.375,.115,.05,s,'white',hub=s>0,spin=s)
def lower(d):
    seen=set()
    for q in PARTS:
        move(q['o'],0,0,-d); l=q['like']
        if l is not None and l.name not in seen: seen.add(l.name); move(l,0,0,-d)
def rails(y1,x=.38,z=.50): 
    for s in(1,-1): part(box(.07,y1+1.6,.15,s*x,(y1-1.6)/2,z),'black',.85)
def pickup():
    cab(dict(l='gone',front='broken'),wheels=False,lampgone=-1); pr=lambda y,w=1:(y,[(0,.56),(.90*w,.56,.02),(.955*w,.66,.05),(.985*w,.86,.16),(.97*w,1.06,.04),(.965*w,1.115,.012),(0,1.115)]); b=Shell(loft([pr(.63,.985),pr(.65),pr(2.60),pr(2.63,.985)],2)); b.carve(box(1.80,1.90,.8,0,1.66,1.14),'paint',.62); b.carve(box(1.62,.2,.7,0,2.62,1.09),'black',.6)
    for s in(1,-1): b.carve(tube((s*.66,1.74,.44),(s*1.2,1.74,.44),.445,n=26),'black',.5)
    b.sort('paint',body_worn(.5,.98)); wear=.62
    for s in(1,-1):
        a=arch(.978,1.74,.44,.452,tab=[(.56,.90),(.66,.95),(.86,.983),(1.06,.97)]); part(a if s>0 else (mirror(a),drop(a))[0],'paint',.5); tub=tube((s*.62,1.74,.44),(s*.91,1.74,.44),.47,n=20); part(tub,'paint',.6); part(box(.06,.03,.20,s*.90,2.635,.88,.006),'red',0); part(sweep([(s*.93,.66,1.13),(s*.93,2.60,1.13)],[(-.03,-.012),(.03,-.012),(.024,.014),(-.024,.014)]),'steel',.55)
    for i in range(9): part(box(.05,1.86,.016,-.72+i*.18,1.66,.748),'paint',.75)
    gate=box(1.58,.05,.40,0,0,.20,.012); 
    for z in(.10,.30): g=box(1.40,.012,.05,0,-.03,z); part(move(g,0,2.64,.74,(-1.42,0,0)),'paint',.6)
    part(move(gate,0,2.64,.74,(-1.42,0,0)),'paint',.55); part(box(1.70,.10,.12,0,2.70,.55,.012),'chrome',.5); rails(2.6)
    # what somebody left in the back
    part(box(.62,.42,.30,-.35,1.0,.90,.02,(0,0,.2)),'wood',.4); part(tube((.35,.95,.76),(.35,.95,1.22),.17,n=14),'red' if False else 'paint2',.5,smooth_deg=45); part(tube((.35,.95,1.22),(.35,.95,1.235),.172,.165,n=14),'steel',.6); t=lathe([(.20,-.06),(.32,-.10),(.37,-.05),(.37,.05),(.32,.10),(.20,.06)],18); move(t,-.1,1.9,.86,(0,1.35,.4)); part(t,'rubber',.3,smooth_deg=60); part(box(1.2,.09,.035,.05,2.15,.80,0,(0,0,.5)),'wood',.4); part(box(1.35,.12,.03,.1,1.35,.78,0,(0,.02,-.35)),'wood',.4)
    lower(.05)
    for s in(1,-1): wheel(s*.845,-1.92,.375,.115,.06,s,'white',hub=s>0,spin=s); wheel(s*.845,1.74,.375,.115,.06 if s>0 else .10,s,'white',hub=s<0,spin=s*2)
    finish('pickup',.60)
def boxtruck():
    cab(dict(front='gone',l='broken'),wheels=False,lampgone=1); rails(5.0)
    X,Y0,Y1,Z0,Z1=1.13,.78,5.05,.92,3.02
    b=Shell(box(X*2,Y1-Y0,Z1-Z0,0,(Y0+Y1)/2,(Z0+Z1)/2,.012)); b.carve(box(X*2-.09,Y1-Y0-.02,Z1-Z0-.09,0,(Y0+Y1)/2+.06,(Z0+Z1)/2),'panel',.4); b.sort('white',lambda p,n:.16+.35*smooth(1.35,.95,p.z)+.30*smooth(.6,.95,n.z)+.12*smooth(2.75,3.0,p.z))
    for s in(1,-1):
        for i in range(8): part(box(.014,.05,Z1-Z0-.12,s*(X+.006),Y0+.30+i*.52,(Z0+Z1)/2),'white',.28)
        for z in(Z0+.03,Z1-.03): part(sweep([(s*X,Y0,z),(s*X,Y1,z)],[(-.02,-.045),(.02,-.045),(.02,.045),(-.02,.045)]),'steel',.5)
        for y in(Y0+.02,Y1-.02): part(box(.055,.055,Z1-Z0,s*(X-.012),y,(Z0+Z1)/2,.012),'steel',.5)
        part(box(.09,.02,.05,s*.95,Y1+.01,Z0-.10,.005),'red',0); part(box(.02,.05,.03,s*(X+.01),Y0+.1,Z1-.12),'amber',0)
        f=sweep([(s*.90,3.95+math.cos(a)*.56,.50+math.sin(a)*.50) for a in[math.radians(d) for d in range(0,181,20)]],[(-.012,-.16),(.012,-.16),(.012,.16),(-.012,.16)],up=(1,0,0)); part(f,'black',.6,smooth_deg=50)
    # the door at the back, rolled half way up and stuck
    for i in range(6): part(box(2.02,.035,.235,0,Y1-.05-.012*(i%2),2.80-i*.245,.008),'white',.34)
    part(box(2.0,.05,.05,0,Y1-.05,1.44,.01),'black',.6); part(box(2.26,.10,.13,0,Y1+.03,Z0-.05,.01),'steel',.7); part(box(2.16,4.2,.04,0,2.92,Z0+.03),'wood',.5)
    for w,l,h,x,y,z,r in((.9,.8,.62,-.5,4.0,1.27,.1),(.7,.6,.5,.45,3.9,1.21,-.2),(.6,.6,.45,.5,3.85,1.69,.3),(1.0,1.1,.14,.35,2.7,1.05,.05)): part(box(w,l,h,x,y,z,.01,(0,0,r)),'wood' if h<.6 else 'cloth2',.4)
    part(sweep([(-.95,2.0,.55),(-.95,2.9,.55)],[(-.05,-.22),(.35,-.22),(.35,.22),(-.05,.22)]),'steel',.6); lower(.05)
    for s in(1,-1): wheel(s*.86,-1.92,.40,.12,.06,s,'white',hub=False,spin=s); wheel(s*.96,3.95,.40,.12,.06,s,'white',hub=False,spin=s*2)
    finish('boxtruck',.75,snow_cell=.16)
def buckettruck():
    cab(dict(front='ok',l='ok',r='ok'),wheels=False); rails(3.0)
    # bins for tools down both sides, with a deck between them
    for s in(1,-1):
        b=Shell(box(.46,2.42,.74,s*.80,1.90,1.00,.012)); b.carve(tube((s*.50,1.95,.46),(s*1.3,1.95,.46),.46,n=26),'black',.5)
        for y in(1.14,2.66): b.carve(box(.05,.009,.66,s*1.03,y+.34 if y<2 else y-.34,1.0),'dark')
        for z in(1.335,.67): b.carve(box(.05,2.36,.009,s*1.03,1.90,z),'dark')
        b.sort('paint',body_worn(.6,1.0))
        for y in(1.0,2.80): part(box(.02,.10,.05,s*1.035,y,1.06,.005),'chrome',.4)
        part(box(.03,.03,.10,s*.96,3.125,.80,.006),'red',0)
    part(box(1.16,2.42,.05,0,1.90,.80),'steel',.7); part(box(1.9,.09,.14,0,3.16,.60,.01),'steel',.7)
    # the boom he went up in, still raised
    part(tube((0,1.20,.80),(0,1.20,1.62),.20,.17,n=18),'white',.4,smooth_deg=45); part(box(.44,.50,.34,0,1.24,1.76,.03),'white',.42); A=Vector((0,1.36,1.86)); B=Vector((0,3.35,3.72)); C=Vector((0,-.55,5.02))
    def beam(p,q,w,h,stuff,worn): d=(q-p); L=d.length; a=math.atan2(d.z,math.hypot(d.x,d.y)); sg=1 if d.y>0 else -1; o=box(w,L,h,0,0,0,.012); m=(p+q)/2; part(move(o,*m,(a*sg,0,0)),stuff,worn)
    beam(A,B,.20,.24,'white',.36); beam(B+Vector((.20,0,0)),C+Vector((.20,0,0)),.15,.18,'white',.34); part(tube(B+Vector((-.13,0,0)),B+Vector((.30,0,0)),.13,n=16),'steel',.6,smooth_deg=45); part(tube(Vector((0,1.30,1.66)),Vector((0,2.55,2.86)),.045,n=8),'chrome',.4); part(tube(Vector((0,2.0,2.25)),Vector((0,2.62,2.92)),.028,n=8),'chrome',.2)
    # the bucket hangs level at the end
    k=Shell(loft([(-.30,[(0,0),(.27,0,.05),(.31,1.02,.02),(0,1.02)]),(-.27,[(0,0),(.30,0,.05),(.34,1.02,.02),(0,1.02)]),(.27,[(0,0),(.30,0,.05),(.34,1.02,.02),(0,1.02)]),(.30,[(0,0),(.27,0,.05),(.31,1.02,.02),(0,1.02)])],2)); k.carve(box(.56,.50,1.2,0,0,.66),'dark',.2); n=len(PARTS); k.sort('white',.22); part(sweep([(-.345,-.305,1.0),(.345,-.305,1.0),(.345,.305,1.0),(-.345,.305,1.0)],[(-.02,-.02),(.02,-.02),(.02,.025),(-.02,.025)],closed=True),'black',.3)
    for q in PARTS[n:]:
        move(q['o'],-.16,-.62,4.30); q['like'] and move(q['like'],-.16,-.62,4.30) if q['like'] is not None and not q['like'].get('moved') else None
        if q['like'] is not None: q['like']['moved']=1
    lower(-.02)
    for s in(1,-1):       # it stands on wood blocks, the wheels are long gone
        for y in(-1.75,2.0):
            for i in range(3): part(box(.46 if i%2 else .20,.20 if i%2 else .46,.135,s*.40,y,.07+i*.137),'wood',.4)
        d=lathe([(.17,.0),(.17,.05),(.05,.06),(.004,.06)],14,s*.80,-1.92,.44,s); part(d,'steel',.9)
    finish('buckettruck',.60)

# ---------------------------------------------------------------- the school bus
def bus():
    FL,TOP=.80,2.84; pr=lambda y,k=0,low=.50:(y,[(0,low),(1.10-k,low,.04),(1.17-k,.72,.06),(1.185-k,1.50,.04),(1.18-k,1.60,.04),(1.12-k,2.28,.10),(.93-k*.8,2.62-k*.5,.24),(.50,2.79-k,.10),(0,TOP-k)])
    Y0,Y1=-2.30,5.10; st=[pr(Y0,.05),pr(Y0+.04,.012),pr(Y0+.14),pr(0),pr(2.5),pr(Y1-.16),pr(Y1-.05,.02),pr(Y1,.07)]; b=Shell(loft(st,3)); 
    cv=[(max(Y0+.05,min(Y1-.05,y)),[(0,FL)]+[(max(0,x-.05),max(FL,z-(.05 if i>4 else 0)),*r) for i,(x,z,*r) in enumerate(p[1:],1)]) for y,p in st]; b.carve(loft(cv[0:1]+cv[2:6]+cv[7:],3),'panel',.35)
    def zone(c,n,s):
        if s=='floor' or c.z<.98 and abs(c.x)<1.12: return 'base'
        if c.y<Y0+.16: return 'front'
        if c.y>Y1-.17: return 'back'
        if c.z>2.33: return 'roof'
        return 'left' if c.x>0 else 'right'
    N=9; wy=[-1.98+i*.765 for i in range(N)]; z0,z1=1.62,2.24; wx=lambda z:lerp(1.18,1.12,(z-1.6)/.68); quads=[]
    for s in(1,-1):
        for i,y in enumerate(wy):
            if s<0 and i==0: continue
            p=rounded([(y,z0),(y+.64,z0),(y+.64,z1),(y,z1)],.05,2); b.carve(prism(p,'x',s*.95,s*1.4),'black',.45); quads.append((s,i,p))
        b.carve(tube((s*.70,3.30,.44),(s*1.4,3.30,.44),.53,n=26),'black',.5)
    b.carve(box(.5,.80,2.02,-1.15,-1.66,1.32),'black',.5)                                   # the door
    b.carve(box(.56,.80,.5,-.90,-1.66,.60),'black',.6)                                        # the stairwell
    w1=[(-.98,1.58),(-.06,1.58),(-.06,2.30),(-.86,2.30)]; w2=[(-x,z) for x,z in reversed(w1)]
    for w in(w1,w2): b.carve(prism(rounded(w,.07,2),'y',Y0-.3,Y0+.3),'black',.4)
    bd=rounded([(-.40,1.62),(.40,1.62),(.40,2.36),(-.40,2.36)],.06,2); b.carve(prism(bd,'y',Y1-.3,Y1+.3),'black',.4)
    for s in(1,-1): b.carve(prism(rounded([(s*.56,1.62),(s*.96,1.62),(s*.93,2.26),(s*.56,2.26)][::s],.05,2),'y',Y1-.3,Y1+.3),'black',.4); b.carve(box(.009,.2,1.72,s*.47,Y1,1.66),'dark')
    b.carve(box(.95,.2,.009,0,Y1,2.52),'dark'); b.sort('paint',lambda p,n:.13+.42*smooth(1.05,.55,p.z)+.34*smooth(.45,.95,n.z)+.08*smooth(1.7,1.55,p.z),deg=34,by=zone)
    side={1:'left',-1:'right'}
    st_={1:['ok','ok','broken','ok','ok','gone','ok','ok','ok'],-1:['','ok','ok','gone','ok','ok','broken','ok','ok']}
    for s,i,p in quads:
        glass([(s*(wx(z)-.022),y,z) for y,z in p],st_[s][i],20+i+s*3,(s,0,.1),side[s],two=True); y=wy[i]; part(box(.022,.64,.030,s*(wx(1.94)-.012),y+.32,1.95),'black',.4,side[s])
    for w,t in((w1,'ok'),(w2,'broken')): glass([(x,Y0+.03,z) for x,z in rounded(w,.07,2)],t,31,(0,-1,0),'front',two=True)
    glass([(x,Y1-.03,z) for x,z in bd],'ok',33,(0,1,0),'back',two=True)
    for s in(1,-1): glass([(x,Y1-.03,z) for x,z in [(s*.56,1.62),(s*.96,1.62),(s*.93,2.26),(s*.56,2.26)][::s]],'ok' if s>0 else 'gone',35+s,(0,1,0),'back',two=True)
    # black rails down the sides
    for s in(1,-1):
        for z,x in((.80,1.176),(1.18,1.180),(1.50,1.186)):
            for y0,y1 in(((Y0+.10,Y1-.12),) if s>0 or z<.6 else ((-1.24,Y1-.12),)):
                if z<.9: segs=[(y0,2.74),(3.86,y1)]
                else: segs=[(y0,y1)]
                for a,c in segs: part(sweep([(s*x,a,z),(s*x,c,z)],[(-.03,-.045),(.012,-.04),(.018,-.018),(.018,.018),(.012,.04),(-.03,.045)] if s>0 else [(-.012,-.04),(.03,-.045),(.03,.045),(-.012,.04),(-.018,.018),(-.018,-.018)]),'black',.30,side[s])
        part(sweep([(s*1.10,Y0+.12,2.335),(s*1.10,Y1-.14,2.335)],[(-.03,-.012),(.03,-.012),(.03,.012),(-.03,.012)]),'paint',.35,side[s])
        a=arch(1.178,3.30,.44,.54); part(a if s>0 else (mirror(a),drop(a))[0],'black',.5,side[s])
        for x,c in((.58,'amber'),(.80,'red')):
            part(tube((s*x,Y0+.02,2.50),(s*x,Y0-.05,2.50),.085,n=14),'black',.3,'front'); part(tube((s*x,Y0-.045,2.50),(s*x,Y0-.062,2.50),.07,.05,n=14),c,0,'front',50); part(tube((s*x*.96,Y1-.02,2.44),(s*x*.96,Y1+.03,2.44),.085,n=14),'black',.3,'back'); part(tube((s*x*.96,Y1+.028,2.44),(s*x*.96,Y1+.045,2.44),.07,.05,n=14),c,0,'back',50)
        part(tube((s*.94,Y1-.02,1.02),(s*.94,Y1+.03,1.02),.075,n=14),'red',0,'back',50); part(join(tube((s*1.0,Y0+.05,2.0),(s*1.34,Y0-.42,2.02),.012,n=5),tube((s*1.0,Y0+.05,1.6),(s*1.34,Y0-.42,1.72),.012,n=5),box(.17,.05,.27,s*1.36,Y0-.44,1.86,.02)),'black',.4,'base')
    for i in range(5): y=Y0+1.0+i*1.45; part(sweep([(1.125,y,2.27),(.94,y,2.60),(.52,y,2.79),(0,y,2.85),(-.52,y,2.79),(-.94,y,2.60),(-1.125,y,2.27)],[(-.03,-.004),(.03,-.004),(.022,.012),(-.022,.012)],up=(0,1,0)) if False else sweep([(1.125,y,2.275),(.95,y,2.60),(.52,y,2.793),(0,y,2.846),(-.52,y,2.793),(-.95,y,2.60),(-1.125,y,2.275)],[(-.004,-.03),(.012,-.022),(.012,.022),(-.004,.03)],up=(0,1,0)),'paint',.36,'roof')
    # the stop arm, folded out
    part(box(.40,.03,.05,1.36,-1.85,1.35),'black',.4,'left')
    # nose: hood, fenders, grille
    H=lambda y,w,top,low=.70:(y,[(0,low),(w*.98,low,.02),(w,low+.2,.05),(w*.985,top-.20,.10),(w*.90,top-.04,.10),(w*.55,top,.10),(0,top+.02)]); hs=[H(-3.92,.52,1.34),H(-3.88,.56,1.40),H(-3.72,.60,1.44),H(-3.0,.68,1.50),H(-2.31,.78,1.56)]
    h=Shell(loft(hs,2)); h.carve(box(.86,.12,.56,0,-3.92,1.05,.02),'dark'); h.carve(box(2,.009,.10,0,-2.42,1.55),'dark'); 
    for s in(1,-1): h.carve(box(.05,.46,.05,s*.70,-2.95,1.20,rot=(0,0,-s*.13)),'dark'); h.carve(box(.05,.46,.05,s*.70,-2.95,1.10,rot=(0,0,-s*.13)),'dark')
    h.sort('paint',body_worn(.7,1.1),'base')
    for i in range(7): part(box(.84,.03,.018,0,-3.885,.83+i*.074),'chrome',.4,'base')
    part(sweep([(-.45,-3.925,.76),(.45,-3.925,.76),(.45,-3.925,1.34),(-.45,-3.925,1.34)],[(-.018,-.02),(.018,-.02),(.018,.02),(-.018,.02)],closed=True,up=(0,1,0)),'chrome',.4,'base')
    fz=lambda y:[( .60,.60),(1.0,.60)]
    for s in(1,-1):
        fs=[(-3.95,.52,.70),(-3.90,.50,.92),(-3.74,.50,1.10),(-3.40,.50,1.20),(-3.0,.50,1.20),(-2.66,.50,1.10),(-2.40,.50,.96),(-2.28,.50,.86)]; rings=[]
        for y,x0,z in fs: k=.06 if y<-3.92 else 0; o=[Vector((q[0],q[1])) for q in rounded([(x0,.46),(1.10-k,.46),(1.15-k,.62),(1.13-k,z-.08),(1.02-k,z),(x0,z+.02)],.07,2)]; rings.append([(s*q.x,y,q.y) for q in o])
        m=len(rings[0]); vs=[p for r in rings for p in r]; F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(len(rings)-1) for j in range(m)]+[tuple(range(m)),tuple((len(rings)-1)*m+j for j in reversed(range(m)))]; f=Shell(make(vs,F)); f.carve(tube((s*.70,-3.18,.44),(s*1.4,-3.18,.44),.52,n=26),'black',.5); f.sort('paint',body_worn(.5,1.0),'base',40)
        part(tube((s*.80,-3.90,1.02),(s*.80,-3.985,1.02),.115,.125,n=18),'chrome',.35,'base',50); part(tube((s*.80,-3.98,1.02),(s*.80,-4.0,1.02),.10,.07,n=18),'glass' if s>0 else 'dark',0,'base',50); part(box(.14,.05,.07,s*1.0,-3.93,1.10,.01),'amber',0,'base')
    part(sweep([(-1.16,-3.78,.60),(-1.14,-4.02,.60),(-1.0,-4.10,.60),(0,-4.13,.60),(1.0,-4.10,.60),(1.14,-4.02,.60),(1.16,-3.78,.60)],[(-.03,-.13),(.012,-.13),(.025,-.09),(.025,.09),(.012,.13),(-.03,.13)]),'black',.5,'base',40); part(sweep([(1.14,Y1-.05,.62),(1.14,Y1+.10,.62),(-1.14,Y1+.10,.62),(-1.14,Y1-.05,.62)],[(-.02,-.12),(.02,-.12),(.02,.12),(-.02,.12)]),'black',.5,'base')
    # underneath
    for s in(1,-1): part(box(.10,8.6,.18,s*.42,.6,.52),'black',.9,'base')
    part(tube((.9,1.2,.42),(-.9,1.2,.42),.04,n=6),'black',.9,'base')
    # steps and the folding door, pushed open
    for i,(z,x) in enumerate(((.30,-1.04),(.555,-.86))): part(box(.30,.78,.05,x,-1.66,z),'steel',.6,'base')
    part(box(.02,.80,.5,-.63,-1.66,.60),'black',.6,'base')
    for y,a in((-2.05,1.25),(-1.99,1.42)):
        d=[box(.035,.36,.12,0,.18,.06),box(.035,.36,.10,0,.18,1.86),box(.035,.05,1.9,0,.025,.95),box(.035,.05,1.9,0,.335,.95),box(.035,.36,.09,0,.18,.95)]; o=join(*d); move(o,-1.13,y,.38,(0,0,a)); part(o,'paint',.35,'right')
        for z in(.12,1.0): g=make([(0,.05,z),(0,.31,z),(0,.31,z+.80),(0,.05,z+.80)],[(0,1,2,3)]); move(g,-1.13,y,.38,(0,0,a)); part(g,'glass',0,'right'); part(flipped(g),'glass',0,'right')
    # inside: floor, driver's seat, the seats that are left, a rail over the windows
    part(box(2.16,Y1-Y0-.12,.012,0,(Y0+Y1)/2,FL+.006),'floor',.5,'base') if False else None
    fl=box(2.2,Y1-Y0-.12,.02,0,(Y0+Y1)/2,FL+.012); cut(fl,box(.62,.80,.2,-.90,-1.66,FL)); part(fl,'floor',.5,'base')
    part(box(.50,.46,.12,.62,-1.45,FL+.50,.04,segs=2),'seat',.4,'base',60); part(box(.50,.12,.56,.62,-1.20,FL+.84,.04,(-.15,0,0),2),'seat',.4,'base',60); part(tube((.62,-1.45,FL),(.62,-1.45,FL+.45),.05,n=8),'black',.5,'base'); part(box(1.5,.34,.30,.35,Y0+.22,FL+.72,.03),'panel',.4,'base'); steering(.62,-1.86,FL+.94,.75,.24,'base')
    def seat(x,y,torn=False):
        part(box(.92,.40,.13,x,y,FL+.42,.045,segs=2),'seat',.4,'base',60); part(box(.92,.10,.62,x,y+.26,FL+.72,.04,(-.14,0,0),2),'seat',.4,'base',60)
        for q in(-.36,.36): part(tube((x+q,y,FL),(x+q,y,FL+.38),.018,n=6),'steel',.5,'base')
    for y in(4.35,3.55): seat(.62,y)
    seat(-.62,4.35); part(box(.05,.05,1.2,-.42,-1.20,FL+.62),'chrome',.4,'base'); part(box(.62,.03,.66,-.76,-1.20,FL+.42),'panel',.4,'base')
    for s in(1,-1): part(tube((s*.40,Y0+.8,2.60),(s*.40,Y1-.5,2.60),.014,n=6),'chrome',.4,'roof')
    for s in(1,-1): wheel(s*1.02,-3.18,.46,.125,.10,s,'white',hub=False,spin=s,n=24); wheel(s*1.04,3.30,.46,.125,.10,s,'white',hub=False,spin=s*2,n=24)
    finish('bus',.85,snow_cell=.17,groups=('base','roof','left','right','front','back'),snow_low=.6)

ALL=dict(sedan=sedan,wagon=wagon,pickup=pickup,boxtruck=boxtruck,buckettruck=buckettruck,bus=bus)
if __name__=='__main__':
    for n in sys.argv[1:]:
        K.fresh(); K.PARTS=PARTS; PARTS.clear(); ALL[n]()
