"""Small things: the watch, tape spines, paint chips, marbles, a pencil, what the dog brings you, and everything that goes in the pack."""
import sys; from bigthings import *
def decal(o,name,im,W,H,al=None,z=None,rough=.6,bump=None): 
    """Lay a flat picture on top of something."""
    a=np.asarray(im.convert('RGB')).astype(float)/255; h,w=a.shape[:2]; cv2.imwrite(TEX+name+'.png',np.dstack([a[...,::-1]*255,(np.ones((h,w)) if al is None else al)*255]).astype(np.uint8)); s=sheet(W,H,20,20); q=Mat(name); c=q.image(TEX+name+'.png'); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=rough); give(s,q); return s
def printed(im,seed):
    """Ink on paper: a very fine grain, nothing else."""
    a=np.asarray(im.convert('RGB')).astype(float)/255; h,w=a.shape[:2]; fi=fbm(h,w,7,3,seed); mi=fbm(h,w,w*.4,3,seed+1); return Image.fromarray((np.clip(a*(1+(fi-.5)*.035+(mi-.5)*.03)[...,None],0,1)*255).astype(np.uint8))
# ------------------------------------------------------------ his watch
def watch(name='watch', px=90, samples=64):
    S=6.4; stage(S,S,px,samples,key=1.2,fill=.6,soft=2.0)
    for sy in(1,-1): st=rbox(2.2,2.4,.24,.10,(0,sy*2.55,.10),'strap',rz=.09); give(st,plastic('#7a4a2b',.55,.30,2.2,seed=3+sy))
    for sy in(1,-1):
        for x in(-.86,.86): wire([(x,sy*(1.6+i*.14),.36) for i in range(14)],.022,'#e2c89a')
    c=lathe([(0,.10),(1.86,.10),(1.98,.20),(1.98,.46),(1.86,.60),(1.66,.66),(1.60,.60),(1.58,.40),(0,.40)],(0,0,0),128); give(c,metal('#d0d5d8',.20,seed=5,scale=.8)); k=lathe([(0,0),(.20,0),(.22,.04),(.22,.26),(.18,.30),(0,.30)],(1.95,0,.33),32,(0,math.pi/2,0)); give(k,metal('#d0d5d8',.24,seed=6))
    w=800; im=canvas(w,w,'#fbf8ee'); d=ImageDraw.Draw(im); C=w/2; f=F('overpass-800',84)
    for i in range(60):
        a=i/60*2*math.pi; r0=.445*w; r1=(.405 if i%5==0 else .428)*w; d.line([(C+math.sin(a)*r0,C-math.cos(a)*r0),(C+math.sin(a)*r1,C-math.cos(a)*r1)],fill='#1f2937',width=9 if i%5==0 else 3)
    for i in range(1,13): a=i/12*2*math.pi; words(d,(C+math.sin(a)*.335*w,C-math.cos(a)*.335*w+4),str(i),f,'#1f2937')
    words(d,(C,C+.155*w),'WIND DAILY',F('barlow-condensed-600',34),'#d1392b','mm',4); im=printed(im,8); s=decal(None,'dial',im,3.24,3.24,al=(np.hypot(*np.meshgrid(np.arange(w)-C,np.arange(w)-C))<w*.49).astype(float)); s.location=(0,0,.415); shoot(name)
# ------------------------------------------------------------ the thin side of a cassette case, where the title goes
def spine(name, band, px=80, samples=40, seed=1):
    W,H=11.2,1.62; m=.45; stage(W+2*m,H+2*m,px,samples,key=1.15,fill=.65,soft=2.0); b=rbox(W,H,.55,.10,(0,0,0),'case',rz=.07); give(b,plastic('#4b545c',.18,.03,seed=seed,spec=.8)); w,h=int(10.75*130),int(1.30*130); im=canvas(w,h,'#fbf6e8'); d=ImageDraw.Draw(im); d.rectangle([0,0,w*.085,h],fill=band); d.rectangle([w*.095,0,w*.103,h],fill=band); d.line([(w*.13,h*.80),(w*.97,h*.80)],fill='#bcc6cb',width=3); d.rectangle([0,h*.93,w,h],fill=band); s=decal(None,name+'_p',printed(im,seed+4),10.75,1.30,rough=.7); s.location=(0,0,.556)
    g=rbox(W-.12,H-.12,.02,.08,(0,0,.58),'clear',rz=.0); q=Mat('clr'); q.set(color=(1,1,1),rough=.05,spec=1.0,alpha=.05); give(g,q); shoot(name)      # clear plastic over it
def pencil(name='pencil', px=100, samples=48):
    stage(1.4,9.4,px,samples,shadow=True,key=1.2,fill=.55,soft=1.8); o=cyl(.30,6.4,(0,-.01,.30),'body',6,.02,rot=(math.pi/2,math.pi/6,0))
    for p in o.data.polygons: p.use_smooth=False
    give(o,plastic('#ffbe2b',.34,seed=4)); c=cyl(.30,1.1,(0,-3.76,.30),'wood',40,0,rot=(math.pi/2,0,0),r2=.075); give(c,plain('#eecb98',.7)); t=cyl(.080,.34,(0,-4.44,.30),'lead',20,0,rot=(math.pi/2,0,0),r2=.012); give(t,plain('#26292e',.35)); f=cyl(.315,.62,(0,3.44,.30),'tin',48,.02,rot=(math.pi/2,0,0)); give(f,metal('#dcc270',.26,seed=2)); e=cyl(.29,.55,(0,3.96,.30),'rub',40,.09,rot=(math.pi/2,0,0)); give(e,plastic('#e57a70',.75,seed=5)); shoot(name)
def marble(name, c1, c2, px=110, samples=96, seed=1):
    stage(2.6,2.6,px,samples,key=1.25,fill=.7,soft=1.6); bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=.92,location=(0,0,.92)); o=bpy.context.object; bpy.ops.object.shade_smooth(); q=Mat('mar'); n=q.noise(1.05,5,.55,seed=seed,distort=2.4); q.set(color=q.ramp(n,(.36,lin(c1)),(.50,q_mid(c1,c2)),(.62,lin(c2))),rough=.05,spec=1.0,coat=1.0,sss=.12); give(o,q); shoot(name); round_shadow(name,.92*px*(.5 if os.environ.get('QUICK') else 1))
def round_shadow(name, r):
    # the shadow of a ball fades out as a round spot, so it is never cut off by the edge of the picture. r: the ball, in pixels
    a=np.asarray(Image.open(OUT+name+'.png').convert('RGBA')).copy(); h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; x=(x-(w-1)/2)/r; y=(y-(h-1)/2)/r; f=np.clip((1.08-np.hypot(x-.30,y-.30))/.62,0,1); f=f*f*(3-2*f); a[...,3]=np.where(np.hypot(x,y)>1.0,a[...,3]*f,a[...,3]).astype(np.uint8); Image.fromarray(a).save(OUT+name+'.png')
def chip(name='chip', px=90, samples=40):
    W,H=3.6,4.9; m=.4; stage(W+2*m,H+2*m,px,samples,key=1.05,fill=.62,soft=2.0); w,h=int(W*130),int(H*130); im=printed(canvas(w,h,'#fbf9f2'),6); mk=Image.new('L',(w,h),0); d=ImageDraw.Draw(mk); d.rounded_rectangle([1,1,w-2,h-2],22,fill=255); d.ellipse([w/2-24,h-70,w/2+24,h-22],fill=0); d.rectangle([22,22,w-22,int(h*.66)],fill=0); s=decal(None,'chip_p',im,W,H,al=np.asarray(mk).astype(float)/255,rough=.6)
    p=random_bend(3); me=s.data
    for v in me.vertices: v.co.z=.05+.05*math.sin(v.co.x*.9+p)+.04*(v.co.y/H)**2*4
    shoot(name)
def random_bend(s): return np.random.default_rng(s).random()*6
# ------------------------------------------------------------ what is in the pack. Seen from above and a little to the front
def thing(name, build, S=3.4, px=80, samples=64, tilt=.62):
    stage(S,S,px,samples,key=1.25,fill=.60,soft=1.8,tilt=tilt); build(); shoot(name)
def lab(o_pts,im,name,r,z0,z1,at=(0,0,0),rot=(0,0,0),turn_=0,rough=.55,seg=96):
    """A paper label wrapped around something round."""
    im.save(TEX+name+'.png'); o=lathe([(r,z0),(r,z1)],at,seg,rot,name); o.rotation_euler.rotate_axis('Z',turn_); q=Mat(name); c=q.image(TEX+name+'.png',extend='REPEAT'); q.set(color=c.outputs[0],rough=rough,spec=.35); give(o,q); return o
def t_food():
    P=[(0,0),(.86,0),(.90,.05),(.90,.10),(.86,.13),(.86,2.02),(.90,2.05),(.90,2.12),(.86,2.16),(.82,2.12),(.82,2.08),(0,2.08)]
    def one(at,rot,seed,cols,word,turn_):
        o=lathe(P,at,96,rot); give(o,metal('#d2d6d8',.22,seed=seed)); w,h=1200,440; im=canvas(w,h,cols[0]); d=ImageDraw.Draw(im); d.rectangle([0,h*.72,w,h],fill=cols[1]); d.rectangle([0,h*.69,w,h*.71],fill='#fff7e2')
        for k in(0,1): words(d,(w*(.25+.5*k),h*.35),word,F('overpass-900',150),'#fff7e2'); words(d,(w*(.25+.5*k),h*.86),'NET WT 15 OZ',F('barlow-condensed-700',52),'#fff7e2','mm',3)
        lab(None,printed(im,seed),f'lab{seed}',.875,.18,1.96,at,rot,turn_)
    one((-.62,-.35,0),(0,0,.0),3,('#d1392b','#ffc62e'),'BEANS',.22); one((1.45,-.55,.88),(0,-math.pi/2,.55),5,('#ffc62e','#2f8a5f'),'CORN',1.75)
def bottle(at,rot,water,s=1.0,seed=1,capc='#2f7fc4'):
    P=[(0,0),(.55,0),(.66,.08),(.66,.66),(.62,.74),(.66,.82),(.66,1.40),(.62,1.48),(.66,1.56),(.66,2.10),(.52,2.42),(.28,2.66),(.25,2.72),(.25,2.92)]; P=[(r*s,z*s) for r,z in P]
    if water: w=lathe([(r*.93,z+.03) for r,z in P[:-3]]+[(0,2.44*s)],at,80,rot); q=Mat('w'); q.set(color=lin(water),rough=.10,spec=.8,coat=1); give(w,q)
    o=lathe(P,at,80,rot); q=Mat('pet'); lw=q.node('LayerWeight'); lw.inputs[0].default_value=.4; q.set(color=lin('#e6f1ee'),rough=.10,spec=1.0,alpha=q.ramp(lw.outputs[1],(.1,.16),(.6,.42),(.95,.9)),coat=1.0); give(o,q); from mathutils import Euler,Vector
    v=Vector((0,0,2.86*s)); v.rotate(Euler(rot)); c=lathe([(0,0),(.30*s,0),(.31*s,.04),(.31*s,.30*s),(.27*s,.34*s),(0,.34*s)],(at[0]+v.x,at[1]+v.y,at[2]+v.z),48,rot); give(c,plastic(capc,.34,seed=seed))
def t_water(): bottle((.60,-1.45,.60),(math.radians(-84),0,math.radians(28)),'#58b8e0',.88,1,'#2f7fc4')
def t_dirty(): bottle((.60,-1.45,.60),(math.radians(-84),0,math.radians(28)),'#8c8a3c',.88,2,'#d1392b')
def t_wood():
    r=np.random.default_rng(3)
    for i,(x,y,z,a,R,L) in enumerate([(-.55,-.24,.40,.10,.40,2.7),(.42,-.19,.42,-.06,.43,2.6),(-.05,-.26,1.08,.03,.38,2.7)]):
        o=cyl(R,L,(x,y,z),'log',48,.03,rot=(math.pi/2,0,a)); me=o.data; q=Mat('bark'); st=(1.4,.35,1.4); n=q.noise(3.2,9,.68,stretch=(6,1.1,6),seed=i); n2=q.noise(1.1,4,seed=i+5); c=q.ramp(n,(.32,lin('#3a2a1e')),(.52,lin('#7a5d42')),(.72,lin('#a88a66'))); q.set(color=c,rough=.9,spec=.15); q.bump(n,1.0,.16); give(o,q)
        for sy in(-1,1):
            e=lathe([(0,.012),(R*.93,.012),(R*.93,0)],(x-math.sin(a)*sy*-L/2*1.004*-1,y+sy*L/2*1.004,z),48,(sy*-math.pi/2,0,a)); q=Mat('cut'); co=q.uv().outputs['Object']; sp=q.node('SeparateXYZ'); q.link(co,sp.inputs[0]); rr=q.math('SQRT',q.math('ADD',q.math('MULTIPLY',sp.outputs[0],sp.outputs[0]),q.math('MULTIPLY',sp.outputs[1],sp.outputs[1]))); nz=q.noise(2.2,4,seed=i); wv=q.math('SINE',q.math('MULTIPLY',q.math('ADD',rr,q.math('MULTIPLY',nz,.08)),88)); q.set(color=q.ramp(q.math('ADD',q.math('MULTIPLY',wv,.25),nz),(.25,lin('#c39a63')),(.75,lin('#f0cf9c'))),rough=.85); give(e,q)
def t_raw():
    pts=[(-1.15,-.25),(-.95,.45),(-.30,.75),(.45,.70),(1.05,.62),(1.25,.10),(.95,-.45),(.25,-.60),(-.45,-.80)]; from scipy.interpolate import splprep,splev
    def slab(k,z,h,col,bv,rough=.3,seed=0,fat=False):
        t,_=splprep(np.array([(x*k,y*k) for x,y in pts]+[(pts[0][0]*k,pts[0][1]*k)]).T,s=0,per=1); X,Y=splev(np.linspace(0,1,80)[:-1],t); cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=h; cu.bevel_depth=bv; cu.bevel_resolution=5; s=cu.splines.new('POLY'); s.points.add(len(X)-1); s.use_cyclic_u=True
        for i in range(len(X)): s.points[i].co=(X[i],Y[i],0,1)
        o=bpy.data.objects.new('s',cu); bpy.context.scene.collection.objects.link(o); o.location.z=z; q=Mat('meat'); n=q.noise(1.5,7,.6,stretch=(1,2.6,1),seed=seed); f=q.noise(9,4,seed=seed+1)
        q.set(color=lin(col) if fat else q.ramp(n,(.30,lin('#5c1512')),(.50,lin('#8d2a22')),(.62,lin('#a63c30')),(.70,lin('#d8a38e'))),rough=rough,spec=.6,coat=.5,sss=.15); q.bump(f,.35,.03); o.data.materials.append(q.m)
    slab(1.0,.22,.10,'#dcc4ab',.10,.45,1,True); slab(.90,.27,.10,'',.09,.26,2); b=lathe([(.10,0),(.20,0),(.22,.06),(.20,.14),(.10,.14)],(.55,.12,.34),40); give(b,plastic('#f1e8d2',.45,seed=3))
def t_hide():
    out=[(.02,.92),(.32,.86),(.58,.95),(.72,.76),(.56,.55),(.51,.18),(.54,-.18),(.60,-.50),(.80,-.71),(.62,-.92),(.35,-.78),(.12,-.87),(.07,-1.18),(-.07,-1.18),(-.12,-.87),(-.35,-.78),(-.62,-.92),(-.80,-.71),(-.60,-.50),(-.54,-.18),(-.51,.18),(-.56,.55),(-.72,.76),(-.58,.95),(-.32,.86)]; w,h=900,1100; al=cut(w,h,[((x/1.9+.5),(.5-y/2.5),1) for x,y in out],5,4,30); al=(cv2.GaussianBlur(al,(0,0),6)>.5).astype(float); fi=fbm(h,w,10,4,2,sx=.35,sy=2.2); mi=fbm(h,w,160,6,3); a=lay(np.ones((h,w,3))*rgb('#6d5136'),np.ones((h,w,3))*rgb('#a98a62'),step(.25,.8,mi*.7+fi*.3)); a*=(1+(fi-.5)*.55)[...,None]; yy,xx=np.mgrid[0:h,0:w]; a=lay(a,np.ones_like(a)*rgb('#3f2c1d'),np.exp(-((xx-w/2)/(w*.09))**2)*.55*(yy<h*.86)); d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); a=lay(a,np.ones_like(a)*rgb('#d9c49c'),np.exp(-d/16)*.8); edge=al*(1-(np.random.default_rng(2).random((h,w))<.5)*np.exp(-d/5)); cv2.imwrite(TEX+'hide_c.png',np.dstack([np.clip(a,0,1)[...,::-1]*255,cv2.GaussianBlur(edge,(0,0),.8)*255]).astype(np.uint8)); png16('hide_h.png',.4+fi*.4+np.clip(d/60,0,1)*.2)
    for i in range(4): o=sheet(2.5,3.2,70,80,.05*i,lambda x,y:.10+.10*math.sin(x*2.4+1)*math.sin(y*1.9)+.05*math.sin(y*4)); q=Mat('hide'); c=q.image(TEX+'hide_c.png'); hh=q.image(TEX+'hide_h.png',True); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=.85,spec=.2,sheen=.4); q.bump(hh.outputs[0],.8,.08); give(o,q); o.rotation_euler=(0,0,.35)
def t_cord():
    r=np.random.default_rng(5); q=Mat('rope'); co=q.uv().outputs['UV']; wv=q.node('TexWave'); wv.inputs['Scale'].default_value=30; wv.inputs['Distortion'].default_value=1.2; wv.bands_direction='DIAGONAL'; q.link(co,wv.inputs['Vector']); n=q.noise(5,5); q.set(color=q.mix(.5,q.ramp(wv.outputs[1],(.2,lin('#7a6034')),(.7,lin('#c9ad72'))),q.ramp(n,(.3,lin('#8a6e40')),(.7,lin('#cdb47e')))),rough=.9,spec=.15); q.bump(wv.outputs[1],.7,.03)
    pts=[]; 
    for i in range(420): a=i/420*2*math.pi*9; R=.92+.10*math.sin(i*.21)+.05*r.normal(); pts.append((math.cos(a)*R*1.12,math.sin(a)*R*.86,.12+.40*(i/420)+.05*math.sin(i*.6)))
    pts+=[(1.2,-.3,.3),(1.35,-.75,.12),(1.05,-1.1,.09),(.5,-1.25,.09)]
    def rope(pts,rad):
        c=bpy.data.curves.new('r','CURVE'); c.dimensions='3D'; c.bevel_depth=rad; c.bevel_resolution=5; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=4
        for i,p in enumerate(pts): s.points[i].co=(*p,1)
        o=bpy.data.objects.new('r',c); bpy.context.scene.collection.objects.link(o); o.data.materials.append(q.m)
    rope(pts,.085)
    for k in range(5): rope([(-.16+k*.085+.02*math.sin(t),.42+.62*math.sin(t/14*2*math.pi)*.55+.33,.40+.46*math.cos(t/14*2*math.pi)) for t in range(15)],.07)
def t_cloth():
    def fold(x,y,s): return .10*math.sin(x*3.1+s)*math.sin(y*2.3+s*2)+.07*math.sin((x+y)*5.2+s)+.05*math.sin(x*9+y*3+s)
    w,h=900,800; im=canvas(w,h,'#c4372b'); d=ImageDraw.Draw(im,'RGBA')
    for i in range(0,14): d.rectangle([i*70,0,i*70+30,h],fill=(28,32,46,120)); d.rectangle([0,i*70,w,i*70+30],fill=(28,32,46,120)); d.rectangle([i*70+44,0,i*70+50,h],fill=(230,215,180,110)); d.rectangle([0,i*70+44,w,i*70+50],fill=(230,215,180,110))
    im=printed(im,4); al=cut(w,h,[(.02,.03,.4),(.97,.0,.4),(1,.95,.4),(.03,.96,.4)],5,6,14); a=np.asarray(im).astype(float)/255; cv2.imwrite(TEX+'cloth_c.png',np.dstack([a[...,::-1]*255,al*255]).astype(np.uint8))
    for i in range(3): o=sheet(2.6-.25*i,2.2-.25*i,90,80,.10*i,lambda x,y,i=i:.24+fold(x,y,i*2.1)*(1+.4*i)); q=Mat('cloth'); c=q.image(TEX+'cloth_c.png'); f=q.noise(60,2,uv='UV'); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=.95,spec=.1,sheen=.3); q.bump(f,.3,.01); give(o,q); o.rotation_euler=(0,0,.3-i*.5)
def t_scrap():
    r=np.random.default_rng(6)
    def bent(W,H,at,rot,seed,col,b=.5): o=sheet(W,H,40,40,0,lambda x,y:b*max(0,x-.1)**1.4+.03*math.sin(y*5+x*3)); al=cut(500,int(500*H/W),[(.02,.05,.4),(.98,.0,.4),(1,.97,.4),(.0,1,.4)],seed,4,30); cv2.imwrite(TEX+f'sc{seed}.png',(al*255).astype(np.uint8)); q=metal(col,.28,seed=seed,scale=.8); t=q.image(TEX+f'sc{seed}.png',True); q.set(alpha=t.outputs[0]); give(o,q); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=.03; o.location=at; o.rotation_euler=rot
    bent(1.9,1.3,(-.35,.25,.18),(0,0,.5),4,'#c9ced1'); bent(1.4,.8,(.45,-.35,.30),(.1,.1,-.6),8,'#4f9dad',.35)
    p=cyl(.16,2.2,(.35,.55,.42),'pipe',40,.01,rot=(math.pi/2,0,1.2)); give(p,metal('#b7bdc1',.30,seed=12))
    for i,(x,y) in enumerate([(-.9,-.75),(-.35,-.95),(.95,-.95)]):
        b=cyl(.13,.55,(x,y,.17),'bolt',24,.01,rot=(math.pi/2,0,i*1.1)); give(b,zinc()); n=cyl(.25,.18,(x+math.sin(i*1.1)*.30,y-math.cos(i*1.1)*.30,.22),'head',6,.02,rot=(math.pi/2,0,i*1.1)); give(n,zinc())
    g=lathe([(.22,0),(.52,0),(.56,.05),(.56,.16),(.52,.21),(.22,.21),(.22,0)],(.05,-.55,.06),14); 
    for f in g.data.polygons: f.use_smooth=False
    give(g,metal('#d9b45e',.28,seed=41))
def t_tape():
    o=lathe([(.62,0),(1.12,0),(1.14,.03),(1.14,.72),(1.12,.75),(.62,.75),(.62,0)],(-.22,.05,0),128); q=metal('#c0c7cb',.30,seed=3); give(o,q); c=lathe([(.55,0),(.64,0),(.64,.76),(.55,.76),(.55,0)],(-.22,.05,0),96); give(c,plastic('#d2a873',.85,seed=4)); s=sheet(1.5,.74,30,10,0,lambda x,y:.06*math.sin(x*3)+.02); s.location=(.62,-1.05,.37); s.rotation_euler=(math.pi/2,0,.10); give(s,q)
def t_med():
    o=lathe([(0,0),(.62,0),(.66,.05),(.66,1.75),(.60,1.88),(.50,1.92),(.50,2.0)],(-.35,-.75,0),96); q=Mat('amber'); lw=q.node('LayerWeight'); lw.inputs[0].default_value=.4; q.set(color=lin('#c9691c'),rough=.12,spec=.9,alpha=q.ramp(lw.outputs[1],(.1,.72),(.8,.96)),coat=1); give(o,q); c=lathe([(0,0),(.72,0),(.74,.04),(.74,.42),(.70,.47),(0,.47)],(-.35,-.75,1.92),96); give(c,plastic('#fbf9f2',.42,seed=3)); w,h=1200,380; im=canvas(w,h,'#ffffff'); d=ImageDraw.Draw(im)
    for k in(0,1,2): x=k*400; d.rectangle([x+18,20,x+190,60],fill='#d1392b'); [d.rectangle([x+18,90+i*46,x+(340-i*34),108+i*46],fill='#5a6470') for i in range(5)]; d.rectangle([x+280,16,x+300,76],fill='#d1392b'); d.rectangle([x+260,36,x+320,56],fill='#d1392b')
    lab(None,printed(im,7),'rx',.672,.25,1.55,(-.35,-.75,0),(0,0,0),-1.9)
    for x,y,a in((.78,-.75,.3),(1.08,-.25,1.4),(.62,-1.25,2.2)): p=lathe([(0,0),(.17,.02),(.20,.08),(.17,.14),(0,.16)],(x,y,0),32); give(p,plastic('#fdfbf4',.5,seed=int(x*9)))
# ------------------------------------------------------------ what the dog brings you: his ball, and a stick
def ball(name='ball', px=110, samples=96):
    stage(2.9,2.9,px,samples,key=1.25,fill=.72,soft=1.7); R=1.0; bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=R,location=(0,0,R)); o=bpy.context.object; bpy.ops.object.shade_smooth(); q=Mat('felt'); n=q.noise(34,3,.7,seed=2); m=q.noise(5,4,.6,seed=5); q.set(color=q.mix(q.math('MULTIPLY',n,.8,True),lin('#b9cc33'),lin('#e4f069')),rough=.95,spec=.1,sheen=.7); q.bump(q.math('ADD',n,q.math('MULTIPLY',m,.3)),.55,.05); give(o,q)
    c=bpy.data.curves.new('seam','CURVE'); c.dimensions='3D'; c.bevel_depth=.045; c.bevel_resolution=4; sp=c.splines.new('POLY'); N=240; sp.points.add(N-1); sp.use_cyclic_u=True; a,b=.72,.28; k=2*math.sqrt(a*b)
    for i in range(N): t=i/N*2*math.pi; v=np.array([a*math.cos(t)+b*math.cos(3*t),a*math.sin(t)-b*math.sin(3*t),k*math.sin(2*t)]); v=v/np.linalg.norm(v)*R*.975; sp.points[i].co=(*v,1)
    e=bpy.data.objects.new('seam',c); bpy.context.scene.collection.objects.link(e); e.location=(0,0,R); e.rotation_euler=(.55,.35,.4); e.data.materials.append(plain('#fbf9f0',.8).m); shoot(name); round_shadow(name,R*px*(.5 if os.environ.get('QUICK') else 1))
def stick(name='stick', px=90, samples=64):
    W,H=8.2,2.6; stage(W,H,px,samples,key=1.2,fill=.66,soft=1.8); r=np.random.default_rng(7); bark=Mat('bark'); n=bark.noise(2.6,8,.62,stretch=(1.0,7,7),seed=3); bark.set(color=bark.ramp(n,(.30,lin('#4a3525')),(.50,lin('#8a6a4a')),(.72,lin('#b99a74'))),rough=.85,spec=.2); bark.bump(n,.8,.08); raw=wood('#f0d3a2','#d0a56c',4,'x',1.6)
    def branch(P,R0,R1,mat):
        c=bpy.data.curves.new('b','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('NURBS'); s.points.add(len(P)-1); s.use_endpoint_u=True; s.order_u=4
        for i,p in enumerate(P): s.points[i].co=(*p,1); s.points[i].radius=(R0+(R1-R0)*i/(len(P)-1))*(1+r.normal(0,.05))
        o=bpy.data.objects.new('b',c); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat.m); return o
    P=[(-3.3+6.6*i/11,.26*math.sin(i*.62+.4)+.05*r.normal(),.30+.05*math.sin(i*1.1)) for i in range(12)]; branch(P,.25,.18,bark); branch([P[7],(P[7][0]+.42,P[7][1]+.42,.36),(P[7][0]+.70,P[7][1]+.82,.40)],.13,.08,bark); a,b=np.array(P[0]),np.array(P[1]); d=(a-b)/np.linalg.norm(a-b); branch([tuple(a-d*.30),tuple(a+d*.10),tuple(a+d*.42)],.225,.13,raw); a,b=np.array(P[-1]),np.array(P[-2]); d=(a-b)/np.linalg.norm(a-b); branch([tuple(a-d*.25),tuple(a+d*.10),tuple(a+d*.36)],.165,.10,raw)
    tp=np.array([P[7][0]+.70,P[7][1]+.82,.40]); shoot(name)
# ------------------------------------------------------------ what a page lies on or hangs on
def blanket(name='blanket', W=19.2, H=12, px=100, samples=36):
    """His wool blanket, dark blue with three stripes."""
    w,h=1920,1200; yy,xx=np.mgrid[0:h,0:w]; fuzz=fbm(h,w,5,3,5); mid=fbm(h,w,60,4,4); big=fbm(h,w,900,3,3); tw=np.sin((xx+yy)*2*np.pi/7.)*.5+np.sin((xx-yy*.5)*2*np.pi/5.)*.25; a=full(h,w,'#2a4a68')
    wob=(fbm(1,w,200,3,9)[0]-.5)*4
    for y0,y1,c in((.795,.838,'#f3ead2'),(.858,.901,'#d1392b'),(.921,.964,'#ffc62e')): a=lay(a,full(h,w,c),step(-1.5,1.5,yy-y0*h-wob[None,:]+(fuzz-.5)*5)*step(-1.5,1.5,y1*h-yy+wob[None,:]+(fuzz-.5)*5))
    a*=(1+tw*.055+(fuzz-.5)*.26+(mid-.5)*.07+(big-.5)*.10)[...,None]; keep('blanket_c.png',a); png16('blanket_h.png',.5+tw*.06+(fuzz-.5)*.30); stage(W,H,px,samples,shadow=False,key=1.45,fill=.62,soft=2.8)
    o=sheet(W*1.03,H*1.03,280,180,0,lambda x,y:.12*math.sin(x*.42+y*.16+.6)+.09*math.sin(x*.80-y*.55+2)+.05*math.sin(x*1.7+y*.5)*math.sin(y*1.1+1)); q=Mat('wool'); c=q.image(TEX+'blanket_c.png'); hh=q.image(TEX+'blanket_h.png',True); q.set(color=c.outputs[0],rough=.95,spec=.12,sheen=.35); q.bump(hh.outputs[0],.55,.05); give(o,q); shoot(name,nofade=True)
def wall(name='wall', W=19.2, H=12, px=100, samples=32):
    """The side of the bus: yellow paint, two black rails, a row of rivets along every seam."""
    w,h=2400,1500; big=fbm(h,w,1200,3,13); yy,xx=np.mgrid[0:h,0:w]; u,v=xx/w,yy/h; a=lay(full(h,w,'#f0a81c'),full(h,w,'#ffc53a'),np.clip(1.1-.9*np.hypot(u-.42,(v-.45)*1.1)+(big-.5)*.3,0,1)); H_=np.full((h,w),.5); shine=np.full((h,w),.30); seams=[int(h*.105),int(h*.905)]; vs=[int(w*.335),int(w*.70)]
    for s in seams: q=yy-s; k=np.exp(-(q/34.)**8); a=lay(a,full(h,w,'#22262b'),k*.97); H_+=.22*np.exp(-(q/40.)**8); shine+=k*.12
    for s in vs: q=xx-s; a*=(1-.30*np.exp(-(q/3.2)**2))[...,None]; H_-=.22*np.exp(-(q/4.5)**2)
    for s in vs:
        for y in range(40,h,96):
            for dx in(-34,34): X,Y=s+dx,y; sl=(slice(max(0,Y-30),Y+30),slice(X-30,X+30)); d=np.hypot(xx[sl]-X,yy[sl]-Y); H_[sl]+=np.sqrt(np.clip(1-(d/13)**2,0,1))*.30
    keep('wall_c.png',a); png16('wall_h.png',np.clip(H_,0,1)); png16('wall_r.png',shine); stage(W,H,px,samples,shadow=False,key=.95,fill=.80,soft=5.0)
    o=sheet(W*1.03,H*1.03,220,140,0,lambda x,y:.04*math.sin(x*.7)*math.sin(y*.8+1)); q=Mat('wall'); c=q.image(TEX+'wall_c.png'); hh=q.image(TEX+'wall_h.png',True); rr=q.image(TEX+'wall_r.png',True); q.set(color=c.outputs[0],rough=rr.outputs[0],spec=.35); q.bump(hh.outputs[0],.9,.09); give(o,q); shoot(name,nofade=True)
T5={'watch':watch,'spine1':lambda:spine('spine1','#d1392b',seed=1),'spine2':lambda:spine('spine2','#2f8a5f',seed=5),'spine3':lambda:spine('spine3','#f0a81c',seed=9),'pencil':pencil,'mar1':lambda:marble('mar1','#2f1a0d','#8a5426',seed=1),'mar2':lambda:marble('mar2','#4f93c9','#c6e6f7',seed=3),'mar3':lambda:marble('mar3','#5fa6d8','#6b3f1f',seed=6),'mar4':lambda:marble('mar4','#a86a12','#efb648',seed=8),'chip':chip,'ball':ball,'stick':stick,'blanket':blanket,'wall':wall,
 'food':lambda:thing('food',t_food,4.3),'water':lambda:thing('water',t_water),'dirty':lambda:thing('dirty',t_dirty),'wood':lambda:thing('wood',t_wood,3.95),'raw':lambda:thing('raw',t_raw),'hide':lambda:thing('hide',t_hide),'cord':lambda:thing('cord',t_cord,3.6),'cloth':lambda:thing('cloth',t_cloth),'scrap':lambda:thing('scrap',t_scrap),'tapeit':lambda:thing('tapeit',t_tape),'med':lambda:thing('med',t_med,3.5)}
if __name__=='__main__':
    for a in sys.argv[1:]: T5[a]()
