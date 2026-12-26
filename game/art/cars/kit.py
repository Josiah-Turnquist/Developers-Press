"""Tools for modeling old vehicles from simple shapes. Sizes in meters, z up, the front looks toward -y, +x is the left side.
Everything ends as corner points with a place, a normal, what stuff it is, how dark the corner is (shade) and how worn it is."""
import bpy, bmesh, math, os, sys, json, base64, random, numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
HERE=os.path.dirname(os.path.abspath(__file__))
STUFF=['paint','paint2','steel','chrome','black','glass','rubber','dark','seat','red','amber','lamp','wood','cloth','panel','cloth2','floor','white']
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); global PARTS, BASE; PARTS=[]; BASE=[]; random.seed(5)
PARTS=[]; BASE=[]
def link(me,name='o'): o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def make(vs,fs,name='o'):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],fs); o=link(me,name); fix(o); return o
def fix(o,dist=1e-5,turn=True):
    b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b,verts=b.verts,dist=dist); bmesh.ops.dissolve_degenerate(b,edges=b.edges,dist=dist)
    if turn: bmesh.ops.recalc_face_normals(b,faces=b.faces)      # not after a cut: a hollow inside must stay turned inward
    b.to_mesh(o.data); b.free(); o.data.update(); return o
def edit(o,fn):
    b=bmesh.new(); b.from_mesh(o.data); fn(b); b.to_mesh(o.data); b.free(); o.data.update(); return o
def copy(o): return link(o.data.copy(),o.name)
def drop(o): bpy.data.objects.remove(o,do_unlink=True)
def warp(o,fn):
    for v in o.data.vertices: v.co=fn(v.co.copy())
    o.data.update(); return o
def move(o,x=0,y=0,z=0,rot=None,about=(0,0,0)):
    m=Matrix.Translation((x,y,z))
    if rot: a=Vector(about); m=m@Matrix.Translation(a)@Euler(rot).to_matrix().to_4x4()@Matrix.Translation(-a)
    o.data.transform(m); o.data.update(); return o
def box(w,l,h,x=0,y=0,z=0,bevel=0,rot=None,segs=1):
    """w: across, l: along the car, h: up. x, y, z: its middle."""
    b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=(w,l,h),verts=b.verts)
    if bevel: bmesh.ops.bevel(b,geom=b.edges[:],offset=bevel,segments=segs,profile=.6,affect='EDGES',clamp_overlap=True)
    me=bpy.data.meshes.new('box'); b.to_mesh(me); b.free(); o=link(me)
    m=Matrix.Translation((x,y,z)); 
    if rot: m=m@Euler(rot).to_matrix().to_4x4()
    me.transform(m); return o
def tube(a,b,r,r2=None,n=10,caps=True):
    A,B=Vector(a),Vector(b); d=B-A; q=Vector((0,0,1)).rotation_difference(d.normalized()); r2=r if r2 is None else r2; vs=[]; fs=[]
    for i in range(n):
        t=i/n*math.tau; p=Vector((math.cos(t),math.sin(t),0)); vs.append(A+q@(p*r)); vs.append(A+q@(p*r2+Vector((0,0,d.length))))
    for i in range(n): j=(i+1)%n; fs.append((i*2,j*2,j*2+1,i*2+1))
    if caps: fs.append(tuple(i*2 for i in reversed(range(n)))); fs.append(tuple(i*2+1 for i in range(n)))
    return make(vs,fs,'tube')
def lathe(prof,n=22,x=0,y=0,z=0,side=1):
    """prof: [(r, out)], turned around an axis that points sideways (x)."""
    vs=[]; fs=[]; m=len(prof)
    for i in range(n):
        t=i/n*math.tau
        for r,o in prof: vs.append((x+o*side,y+math.cos(t)*r,z+math.sin(t)*r))
    for i in range(n):
        j=(i+1)%n
        for k in range(m-1): fs.append((i*m+k,j*m+k,j*m+k+1,i*m+k+1))
    return make(vs,fs,'lathe')
def prism(poly,axis,a,b):
    """A flat outline pushed along an axis. axis x: outline is (y,z). axis y: (x,z). axis z: (x,y)."""
    put={'x':lambda p,t:(t,p[0],p[1]),'y':lambda p,t:(p[0],t,p[1]),'z':lambda p,t:(p[0],p[1],t)}[axis]; n=len(poly); vs=[put(p,a) for p in poly]+[put(p,b) for p in poly]; fs=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return make(vs,fs,'prism')
def slab(quad,t0,t1):
    """A block standing on a slanted 4 corner outline, from t0 to t1 along its normal."""
    q=[Vector(p) for p in quad]; n=(q[1]-q[0]).cross(q[3]-q[0]).normalized(); m=len(q); vs=[p+n*t0 for p in q]+[p+n*t1 for p in q]; fs=[tuple(range(m)),tuple(range(2*m-1,m-1,-1))]+[(i,(i+1)%m,(i+1)%m+m,i+m) for i in range(m)]
    return make(vs,fs,'slab')
def rounded(poly,r,segs=3):
    """Round the corners of an outline."""
    out=[]; n=len(poly)
    for i in range(n):
        a,b,c=Vector(poly[i-1]),Vector(poly[i]),Vector(poly[(i+1)%n]); u=(a-b); v=(c-b); t=min(r,u.length*.45,v.length*.45); u.normalize(); v.normalize(); p,q=b+u*t,b+v*t
        for k in range(segs+1): s=k/segs; out.append(tuple(p*(1-s)**2+b*2*s*(1-s)+q*s*s))
    return out
def arc(cy,cz,r,a0,a1,n): return [(cy+math.cos(lerp(a0,a1,i/n))*r,cz+math.sin(lerp(a0,a1,i/n))*r) for i in range(n+1)]
def lerp(a,b,t): return a+(b-a)*t
def smooth(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def half(prof,segs):
    """The right half of a cross section, corners rounded: always the same number of points."""
    out=[]; n=len(prof)
    for i,p in enumerate(prof):
        b=Vector(p[:2])
        if i in(0,n-1): out.append((b.x,b.y)); continue
        r=max(.004,p[2] if len(p)>2 else 0); a,c=Vector(prof[i-1][:2]),Vector(prof[i+1][:2]); u,v=a-b,c-b; lu,lv=u.length,v.length
        if lu<1e-6 or lv<1e-6: out+= [(b.x,b.y)]*(segs+1); continue
        t=min(r,lu*.46,lv*.46); u/=lu; v/=lv; p0,p1=b+u*t,b+v*t
        for k in range(segs+1): s=k/segs; q=p0*(1-s)**2+b*2*s*(1-s)+p1*s*s; out.append((q.x,q.y))
    return out
def loft(stations,segs=2,caps=True):
    """A body: cross sections [(y, [(x, z, corner), ...])] from the middle of the bottom to the middle of the top, joined along y and mirrored."""
    rings=[]
    for y,prof in stations: h=half(prof,segs); rings.append([(x,y,z) for x,z in h]+[(-x,y,z) for x,z in reversed(h[1:-1])])
    m=len(rings[0]); vs=[p for r in rings for p in r]; fs=[]
    for i in range(len(rings)-1):
        for j in range(m): k=(j+1)%m; fs.append((i*m+j,i*m+k,(i+1)*m+k,(i+1)*m+j))
    if caps: fs.append(tuple(range(m))); e=(len(rings)-1)*m; fs.append(tuple(e+j for j in reversed(range(m))))
    return make(vs,fs,'loft')
def inset(stations,side,top,floor):
    """The same body made smaller, for the inside of the shell and for the glass."""
    out=[]
    for y,prof in stations:
        q=[]
        for i,p in enumerate(prof): x,z,r=p[0],p[1],(p[2] if len(p)>2 else 0); q.append((max(0,x-side) if x>0 else 0, max(floor,z-top*(1 if i>=len(prof)-3 else .5)) if i>1 else floor, r))
        out.append((y,q))
    return out
def sweep(path,sec,closed=False,up=(0,0,1)):
    """A long piece with the same outline all the way. path: [(x,y,z)], sec: [(out, up)]."""
    P=[Vector(p) for p in path]; U=Vector(up); n=len(P); m=len(sec); vs=[]; fs=[]
    for i,p in enumerate(P):
        a=P[i-1] if i or closed else None; c=P[(i+1)%n] if i<n-1 or closed else None; d1=(p-a).normalized() if a is not None else (c-p).normalized(); d2=(c-p).normalized() if c is not None else d1; s1=d1.cross(U).normalized(); s2=d2.cross(U).normalized(); s=(s1+s2); s.normalize(); k=1/max(.4,s.dot(s1)); d=(d1+d2).normalized(); u=s.cross(d).normalized()
        for o,h in sec: vs.append(p+s*o*k+u*h)
    for i in range(n if closed else n-1):
        j=(i+1)%n
        for q in range(m): r=(q+1)%m; fs.append((i*m+q,i*m+r,j*m+r,j*m+q))
    if not closed: fs.append(tuple(range(m))); fs.append(tuple((n-1)*m+q for q in reversed(range(m))))
    return make(vs,fs,'sweep')
def cut(o,*tools,op='DIFFERENCE',keep=False):
    for t in tools:
        m=o.modifiers.new('b','BOOLEAN'); m.operation=op; m.solver='EXACT'; m.object=t; 
        try: m.use_self=False; m.use_hole_tolerant=False
        except Exception: pass
        dg=bpy.context.evaluated_depsgraph_get(); dg.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); old=o.data; o.data=me; bpy.data.meshes.remove(old)
        if not len(o.data.polygons): print('  !! a cut left nothing',t.name,op)
        if not keep: drop(t)
    return fix(o,2e-5,False)
def both(o,*tools): return cut(o,*tools,op='INTERSECT')
def join(*os_):
    vs=[]; fs=[]
    for o in os_: k=len(vs); vs+=[v.co.copy() for v in o.data.vertices]; fs+=[tuple(k+i for i in p.vertices) for p in o.data.polygons]; drop(o)
    me=bpy.data.meshes.new('j'); me.from_pydata(vs,[],fs); return link(me)
def mirror(o):
    c=copy(o); c.data.transform(Matrix.Scale(-1,4,(1,0,0))); c.data.flip_normals(); c.data.update(); return c
def keep_faces(o,test):
    def f(b): bad=[p for p in b.faces if not test(p.calc_center_median(),p.normal)]; bmesh.ops.delete(b,geom=bad,context='FACES')
    return edit(o,f)
def flipped(o): c=copy(o); c.data.flip_normals(); return c
def shards(corners,seed=1,n=6,size=.32,gone=.25):
    """What is left in the frame of a smashed window."""
    r=random.Random(seed); C=[Vector(c) for c in corners]; mid=sum(C,Vector())/len(C); vs=[]; fs=[]
    for i,a in enumerate(C):
        b=C[(i+1)%len(C)]; L=(b-a).length; k=max(2,round(n*L/.6)); ts=sorted([0]+[ (j+r.uniform(-.25,.25))/k for j in range(1,k)]+[1])
        for s,e in zip(ts,ts[1:]):
            if r.random()<gone: continue
            p,q=a.lerp(b,s),a.lerp(b,e); m=p.lerp(q,r.uniform(.2,.8)); tip=m.lerp(mid,r.uniform(.12,.55)*size/.32*(.5+.5*min(1,(e-s)*L/.12))); j=len(vs); vs+=[p,q,tip]; fs.append((j,j+1,j+2))
    me=bpy.data.meshes.new('shards'); me.from_pydata(vs,[],fs); o=link(me); return o
def part(o,stuff,worn=.3,group='all',smooth_deg=34,like=None,edge=None,tilt=None):
    """Finished: remember what it is made of. like: the smooth shape it was cut from, for soft shading."""
    PARTS.append(dict(o=o,stuff=stuff,worn=worn,group=group,deg=smooth_deg,like=like,edge=edge)); return o
def wheel(x,y,r=.335,w=.105,flat=.05,side=1,rim='chrome',hub=True,n=22,bare=False,cap='chrome',spin=0):
    """A tire with its rim. flat: how far it has sunk. side: +1 left, -1 right. z=0 is the ground, so its middle sits at r-flat."""
    z=r-flat; ri=r*.60
    if not bare:
        t=lathe([(ri,-w*.75),(r*.80,-w),(r*.94,-w*.86),(r,-w*.50),(r,w*.50),(r*.94,w*.86),(r*.86,w),(r*.70,w*1.0),(ri*1.03,w*.80),(ri*.98,w*.62)],n,x,y,z,side)
        def sag(p):
            if p.z<0: b=-p.z; p.z=0; p.x+=side*(1 if (p.x-x)*side>0 else -1)*b*.75; p.y+=(p.y-y)*b*.5
            return p
        warp(t,sag); part(t,'rubber',.3,smooth_deg=50)
    d=lathe([(ri*1.0,w*.70),(ri*.93,w*.72),(ri*.90,w*.42),(ri*.72,w*.30),(ri*.58,w*.52),(ri*.34,w*.60),(ri*.30,w*.86),(.004,w*.90)],n,x,y,z,side); part(d,rim,.42,smooth_deg=40)
    for k in range(6):
        a=k/6*math.tau+spin; hole=tube((x+side*w*.33,y+math.cos(a)*ri*.80,z+math.sin(a)*ri*.80),(x+side*w*.40,y+math.cos(a)*ri*.80,z+math.sin(a)*ri*.80),ri*.085,n=6); part(hole,'dark',0)
    if hub: h=lathe([(ri*.80,w*.60),(ri*.76,w*.78),(ri*.50,w*.98),(ri*.22,w*1.04),(.004,w*1.05)],n,x,y,z,side); part(h,cap,.2,smooth_deg=40)

# ---- finishing: soft normals, shade, wear, and packing
def corners(o,deg,like):
    """For every corner of every triangle: place and normal. Faces that meet softly share a normal."""
    me=o.data; me.calc_loop_triangles(); co=np.array([v.co for v in me.vertices]); pn=np.array([p.normal for p in me.polygons]); pa=np.array([p.area for p in me.polygons]); at=[[] for _ in me.vertices]
    for p in me.polygons:
        for v in p.vertices: at[v].append(p.index)
    lim=math.cos(math.radians(deg)); memo={}
    def nor(v,f):
        k=(v,f)
        if k in memo: return memo[k]
        n=np.zeros(3)
        for g in at[v]:
            if g==f or pn[g]@pn[f]>lim: n=n+pn[g]*(pa[g]+1e-6)
        l=np.linalg.norm(n); n=n/l if l>1e-9 else pn[f]; memo[k]=n; return n
    soft=None
    if like is not None:
        lm=like.data; lm.calc_loop_triangles(); T=[tuple(t.vertices) for t in lm.loop_triangles]; tree=BVHTree.FromPolygons([v.co for v in lm.vertices],T); _,_,lnor=corners(like,deg,None); lco=[v.co for v in lm.vertices]; soft=(tree,T,lnor,lco)
    P=[];N=[];tris=[]
    for t in me.loop_triangles:
        f=t.polygon_index
        for v in t.vertices:
            p=co[v]; n=nor(v,f)
            if soft:
                q,qn,i,d=soft[0].find_nearest(Vector(p)+Vector(pn[f])*.0002)
                if q is not None and d<.0012 and qn@Vector(pn[f])>.80:
                    a,b,c=[soft[3][k] for k in soft[1][i]]; w=bary(q,a,b,c); m=soft[2][i*3]*w[0]+soft[2][i*3+1]*w[1]+soft[2][i*3+2]*w[2]; l=np.linalg.norm(m)
                    if l>1e-6 and (m/l)@pn[f]>.70: n=m/l
            P.append(p); N.append(n); tris.append(f)
    return np.array(P).reshape(-1,3),np.array(tris),np.array(N).reshape(-1,3)
def bary(p,a,b,c):
    v0,v1,v2=b-a,c-a,p-a; d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; d=d00*d11-d01*d01
    if abs(d)<1e-14: return (1,0,0)
    v=max(0,min(1,(d11*d20-d01*d21)/d)); w=max(0,min(1-v,(d00*d21-d01*d20)/d)); return (1-v-w,v,w)
def finer(o,longest):
    """Split long edges, so shade and wear can change across big panels."""
    def f(b):
        bmesh.ops.triangulate(b,faces=b.faces[:],quad_method='BEAUTY',ngon_method='BEAUTY')
        for _ in range(4):
            e=[x for x in b.edges if x.calc_length()>longest]
            if not e: break
            bmesh.ops.subdivide_edges(b,edges=e,cuts=1,use_grid_fill=False); bmesh.ops.triangulate(b,faces=[p for p in b.faces if len(p.verts)>3])
    return edit(o,f)
RAYS=None
def rays(n=40):
    out=[]; g=(math.sqrt(5)-1)/2
    for i in range(n): u=(i+.5)/n; t=i*g*math.tau; r=math.sqrt(u); out.append((r*math.cos(t),r*math.sin(t),math.sqrt(1-u)))
    return out
def finish(name,longest=.55,ground=True,snow_cell=.13,groups=('all',),snow_low=.35,snow_hide=None):
    global RAYS; RAYS=RAYS or rays()
    for q in PARTS: 
        if q['stuff'] in('paint','paint2','panel','floor','white'): finer(q['o'],longest)
    V=[];T=[]
    for q in PARTS:
        me=q['o'].data; me.calc_loop_triangles(); k=len(V); V+=[v.co.copy() for v in me.vertices]; T+=[tuple(k+i for i in t.vertices) for t in me.loop_triangles]
    n0=len(T)
    if ground: k=len(V); V+=[Vector(p) for p in((-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0))]; T+=[(k,k+1,k+2),(k,k+2,k+3)]
    tree=BVHTree.FromPolygons(V,T); keys={}; out=[]; G={g:[] for g in groups}; memo={}
    for q in PARTS:
        P,F,N=corners(q['o'],q['deg'],q['like']); pn=[p.normal.copy() for p in q['o'].data.polygons]; si=STUFF.index(q['stuff']); sharp={}
        for p,n in zip(P,N): sharp.setdefault((round(p[0]*2000),round(p[1]*2000),round(p[2]*2000)),set()).add((round(n[0]*4),round(n[1]*4),round(n[2]*4)))
        idx=[]
        for i,(p,n) in enumerate(zip(P,N)):
            key=(round(p[0]*4096),round(p[1]*4096),round(p[2]*4096),round(n[0]*127),round(n[1]*127),round(n[2]*127),si)
            if key not in keys:
                f=Vector(pn[F[i]]); nn=Vector(n).normalized(); a=max((Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))),key=lambda e:-abs(e@nn)); t1=nn.cross(a).normalized(); t2=nn.cross(t1); o=Vector(p)+f*.004; hit=0
                for x,y,z in RAYS:
                    d=t1*x+t2*y+nn*z
                    if d@f<.02: d=d-f*(d@f-.02)
                    r=tree.ray_cast(o,d,1.5); gone=0
                    for _ in range(3):      # a point that sits inside another piece (a panel behind a rail) looks out through it
                        if r[0] is None or r[1]@d<=0: break
                        gone+=r[3]+.002; r=tree.ray_cast(o+d*gone,d,1.5-gone) if gone<1.45 else (None,None,None,None)
                    if r[0] is not None: hit+=1-smooth(.15,1.5,r[3]+gone)*.85
                ao=1-hit/len(RAYS); ao=max(.03,ao)**1.15
                w=q['worn'](Vector(p),nn) if callable(q['worn']) else q['worn']
                if len(sharp[(round(p[0]*2000),round(p[1]*2000),round(p[2]*2000))])>1 and si<5: w+=.13 if q['edge'] is None else q['edge']
                keys[key]=len(out); out.append((*key[:6],si,round(max(0,min(1,ao))*255),round(max(0,min(1,w))*255)))
            idx.append(keys[key])
        G[q['group'] if q['group'] in G else groups[0]]+= [t for t in zip(idx[0::3],idx[1::3],idx[2::3]) if len(set(t))==3]
    # snow lies on whatever can be seen from straight above
    xs=[v.x for v in V[:n0*3] if abs(v.x)<30]; xs=[v.x for v in V if abs(v.x)<30]; ys=[v.y for v in V if abs(v.x)<30]; x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys); nx=int((x1-x0)/snow_cell)+2; ny=int((y1-y0)/snow_cell)+2; H=[]
    for j in range(ny):
        for i in range(nx):
            x=x0+(i-.25)*snow_cell; y=y0+(j-.25)*snow_cell; r=tree.ray_cast(Vector((x,y,12)),Vector((0,0,-1)),20); z=r[0].z if r[0] is not None else 0; ok=r[0] is not None and z>snow_low and r[1].z>.58 and not(snow_hide and snow_hide(x,y,z)); H.append(round(z*2000) if ok else -1)
    I=[]; info={}
    for g in groups: info[g]=[len(I)*3,len(G[g])*3]; I+=G[g]
    A=np.array(out,dtype=np.int64); buf=bytearray(); buf+=A[:,:3].astype('<i2').T.tobytes(); buf+=A[:,3:6].astype('i1').T.tobytes(); buf+=A[:,6:9].astype('u1').T.tobytes()
    big=len(A)>65535; ix=np.array(I,dtype=np.uint32); buf+=ix.astype('<u4' if big else '<u2').tobytes(); sn=np.array(H,dtype='<i2').tobytes()
    res=dict(n=len(A),t=len(I),groups=info,box=[round(v,3) for v in(x0,x1,y0,y1,max(v.z for v in V))],snow=[round(x0-.25*snow_cell,3),round(y0-.25*snow_cell,3),nx,ny,snow_cell],data=base64.b64encode(bytes(buf)).decode(),snowData=base64.b64encode(sn).decode())
    os.makedirs(HERE+'/out',exist_ok=True); json.dump(res,open(f'{HERE}/out/{name}.json','w')); print(f'{name}: {len(A)} points, {len(I)} triangles, {len(res["data"])//1024} KB, box {res["box"]}',flush=True)
