"""Letters cut out of old road signs, for the name of the game."""
import sys; from strips import *; from PIL import ImageDraw, ImageFont
F=lambda n,s: ImageFont.truetype(HERE+'/ttf/'+n+'.ttf',s)
def canvas(w,h,c): return Image.new('RGB',(w,h),c)
def words(d,xy,t,f,c,anchor='mm',track=0):
    if not track: d.text(xy,t,font=f,fill=c,anchor=anchor); return
    ws=[f.getlength(q) for q in t]; tot=sum(ws)+track*(len(t)-1); x=xy[0]-(tot/2 if anchor[0]=='m' else 0)
    for q,wq in zip(t,ws): d.text((x,xy[1]),q,font=f,fill=c,anchor='l'+anchor[1]); x+=wq+track
def cut(w,h,pts,seed,rough=3.0,seg=26):
    """A shape cut out with tin snips: straight little bites. pts in 0..1."""
    r=np.random.default_rng(seed); P=[]
    n=len(pts)
    for i in range(n):
        a=np.array(pts[i][:2])*[w,h]; b=np.array(pts[(i+1)%n][:2])*[w,h]; j=pts[i][2] if len(pts[i])>2 else 1; L=np.hypot(*(b-a)); k=max(1,int(L/seg)); nrm=np.array([-(b-a)[1],(b-a)[0]])/max(L,1e-6)
        for t in range(k): P.append(a+(b-a)*(t/k)+nrm*(r.normal(0,rough)*j if t else 0))
    S=2; im=np.zeros((h*S,w*S),np.uint8); cv2.fillPoly(im,[(np.array(P)*S).round().astype(np.int32)],255,cv2.LINE_AA); return cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)/255.
def wear(img, al, seed, rust=.5, fade=.35, dirt=.4, holes=(), bolts=(), emboss=None, sc=60, tint='#b7ad93', buttons=()):
    """Eleven years outside: sun, scratches, rust from the edges and from every hole."""
    a=np.asarray(img).astype(float)/255; h,w=al.shape; r=np.random.default_rng(seed); yy,xx=np.mgrid[0:h,0:w]; big=fbm(h,w,340,5,seed); mid=fbm(h,w,90,6,seed+1); fine=fbm(h,w,18,4,seed+2); grit=r.random((h,w)); lum=a.mean(2,keepdims=True)
    a=a*(1-fade*.55)+(lum*.45+rgb(tint)*.55)*fade*.55; a*=(1+(big-.5)*.30+(fine-.5)*.08)[...,None]
    d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); near=np.exp(-d/ (w*.035)); hm=np.zeros((h,w)); hole=np.zeros((h,w)); ring=np.zeros((h,w))
    for x,y,rad in holes:
        q=np.hypot(xx-x*w,yy-y*h)+ (fine-.5)*rad*.5; hole=np.maximum(hole,step(rad,rad*.82,q)); ring=np.maximum(ring,np.exp(-((q-rad*1.25)/(rad*.32))**2)); near=np.maximum(near,.95*np.exp(-np.maximum(q-rad,0)/(rad*1.1))); hm+=.35*np.exp(-((q-rad*1.2)/(rad*.4))**2)-.5*step(rad*2.6,rad,q)
    for x,y,rad in bolts:
        q=np.hypot(xx-x*w,yy-y*h); near=np.maximum(near,.9*np.exp(-np.maximum(q-rad,0)/(rad*.75))); dr=np.exp(-np.abs(xx-x*w+(mid-.5)*16)/(rad*.55))*step(0,rad,yy-y*h)*np.exp(-np.maximum(yy-y*h,0)/(rad*7)); near=np.maximum(near,dr*.62)
    k=near*.62+mid*.55+fine*.10-(1.02-rust*.42); R=step(0,.06,k); lip=np.clip(step(-.05,0,k)-R,0,1); halo=cv2.GaussianBlur(R,(0,0),w*.012); s1=scratches(h,w,sc,seed+4,.14,(1,3)); s2=scratches(h,w,max(3,sc//7),seed+5,.3,(2,5)); chip=step(.74,.80,fbm(h,w,22,3,seed+6))*step(.45,.75,fbm(h,w,150,3,seed+7))
    a=lay(a,np.ones_like(a)*rgb('#7b5a3c'),np.clip(halo*.55,0,1)*(1-R)); a=lay(a,np.ones_like(a)*rgb('#d6d0c0'),np.clip(s1*.30+lip*.45,0,1)); a=lay(a,np.ones_like(a)*rgb('#8f8a80'),np.clip(chip*.8+s2*.55,0,1)); rc=fbm(h,w,40,6,seed+8); rcol=lay(np.ones_like(a)*rgb('#2c1810'),np.ones_like(a)*rgb('#8c4522'),step(.2,.65,rc)); rcol=lay(rcol,np.ones_like(a)*rgb('#bf7539'),step(.62,.95,rc*.7+fine*.3)); rcol*=(1+(grit-.5)*.25)[...,None]; a=lay(a,rcol,R)
    du=np.clip(step(.45,.95,fbm(h,w,240,6,seed+9))*.5+np.clip(yy/h-.62,0,1)*.5+near*.25,0,1)*dirt; a=lay(a,np.ones_like(a)*rgb('#6e5b41'),du*.7); a=lay(a,np.ones_like(a)*rgb('#0c0a08'),np.clip(hole+ring*.30,0,1)); H=.5+hm*.5+(fine-.5)*.06-R*.12+R*grit*.06-s2*.06-chip*.05+(mid-.5)*.05
    if emboss is not None: H+=emboss*.45
    for x,y,rad in buttons: q=np.hypot(xx-x,yy-y); b=step(rad,rad*.86,q); a=lay(a,np.ones_like(a)*rgb('#d9d6c8'),b*.55); a=lay(a,np.ones_like(a)*rgb('#6d6a60'),np.exp(-((q-rad)/(rad*.18))**2)*.8); H+=np.sqrt(np.clip(1-(q/rad)**2,0,1))*.30
    return np.clip(a,0,1),np.clip(H*.6+.1,0,1),np.clip(.36+R*.5+du*.5+chip*.1+(1-lum[...,0])*.05,0,1),al*(1-step(.4,.9,hole))
def plate(name, img, al, W, at=(0,0), rot=0, z=.12, seed=1, bend=.05, bump=.6, thick=.05, metal=0, wearing={}, seen=None):
    a,H,R,A=wear(img,al,seed,**wearing) if seen is None else seen; h,w=al.shape; cv2.imwrite(TEX+name+'_c.png',np.dstack([a[...,::-1]*255,A*255]).astype(np.uint8)); png16(name+'_h.png',H); png16(name+'_r.png',R); Hh=W*h/w; r=np.random.default_rng(seed+90); p=r.random(4)*6
    o=sheet(W,Hh,70,80,0,lambda x,y: bend*(math.sin(x*1.1/W*3+p[0])*.6+math.sin(y*2.0/Hh*2+p[1])*.7+ .5*math.sin((x+y)*1.7/W*2+p[2])),name)
    # the same shape a little lower and dark, so the cut edge has a thickness
    q=Mat(name); c=q.image(TEX+name+'_c.png'); rr=q.image(TEX+name+'_r.png',True); hh=q.image(TEX+name+'_h.png',True); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=rr.outputs[0],spec=.5,metal=metal); q.bump(hh.outputs[0],bump,.10); give(o,q); o.location=(*at,z); o.rotation_euler=(0,0,math.radians(rot)); e=[o]
    for i in range(1,5):
        u=o.copy(); u.data=o.data.copy(); bpy.context.scene.collection.objects.link(u); u.location.z=z-thick*i/4; q2=Mat(name+'e'); c2=q2.image(TEX+name+'_c.png'); q2.set(color=lin('#6d6257'),alpha=c2.outputs[1],rough=.5,metal=.3); give(u,q2); e.append(u)
    return e
def bolt(x,y,z,r=.13,seed=0,rusty=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r*1.5,depth=.03,location=(x,y,z)); w=bpy.context.object; m=w.modifiers.new('b','BEVEL'); m.width=.012; m.segments=2
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=r,depth=.13,location=(x,y,z+.07),rotation=(0,0,seed*1.3)); b=bpy.context.object; m=b.modifiers.new('b','BEVEL'); m.width=.022; m.segments=3
    for o in(w,b):
        q=Mat('bolt'); n=q.noise(7,8,.6,seed=seed); c=q.ramp(n,(.32,lin('#3b2417')),(.5,lin('#8a5230') if rusty else lin('#8d8b85')),(.72,lin('#a8a49a'))); q.set(color=c,rough=.55,metal=.75); q.bump(n,.4,.02); give(o,q)
def wire(pts,r=.025,col='#7d6f5e'):
    c=bpy.data.curves.new('w','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    o=bpy.data.objects.new('w',c); bpy.context.scene.collection.objects.link(o); q=Mat('wire'); n=q.noise(9,5); q.set(color=q.ramp(n,(.35,lin('#5a3621')),(.65,lin(col))),metal=.7,rough=.5); o.data.materials.append(q.m); return o
def letters(name='logo', px=112, samples=64, table=False):
    W,H=15.2,4.9; stage(W,H,px,samples,shadow=table,key=1.25,fill=.52,soft=2.2)
    # a length of guard rail behind them
    def rail(x,y):
        t=(y/1.75)*math.pi*2.0; return .26*math.cos(t)-.10*abs(y)/1.4
    o=sheet(13.9,2.95,60,80,0,rail,'rail'); w,h=1800,380; r=np.random.default_rng(2); base=canvas(w,h,'#a3a39c'); al=cut(w,h,[(0.004,.02,.6),(.996,.01,1),(.999,.97,.6),(.006,.99,1)],5,4); seen=wear(base,al,12,rust=.62,fade=.1,dirt=.55,holes=[(.03,.5,13),(.052,.25,9),(.968,.5,13)],sc=120)
    cv2.imwrite(TEX+'rail_c.png',np.dstack([seen[0][...,::-1]*255,seen[3]*255]).astype(np.uint8)); png16('rail_h.png',seen[1]); q=Mat('rail'); c=q.image(TEX+'rail_c.png'); hh=q.image(TEX+'rail_h.png',True); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=.55,metal=.45); q.bump(hh.outputs[0],.5,.08); give(o,q); o.location=(0,-.05,-.55)
    y0=0; Z=.12
    # S, from a stop sign
    w,h=760,980; im=canvas(w,h,'#a3231d'); d=ImageDraw.Draw(im); oct_=[(.0,.27),(.30,.0),(1.3,.0),(1.3,1.0),(.30,1.0),(.0,.73)]; big=[(x*w,y*h) for x,y in oct_]; d.polygon(big,fill='#e9e2d2'); ins=[((x-.65)*.915+.65,(y-.5)*.915+.5) for x,y in oct_]; d.polygon([(x*w,y*h) for x,y in ins],fill='#a5251e'); f=F('overpass-900',760); words(d,(.555*w,.525*h),'S',f,'#efe8d8'); words(d,(1.17*w,.525*h),'T',f,'#efe8d8'); al=cut(w,h,[(.0,.27,.05),(.30,.0,.05),(.93,.0,1.6),(.885,.30,1.6),(.965,.52,1.6),(.90,1.0,.05),(.30,1.0,.05),(.0,.73,.05)],3,4)
    plate('s1',im,al,2.72,(-5.55,.05),2.5,Z+.10,3,wearing=dict(rust=.55,fade=.32,dirt=.35,holes=[(.24,.80,15),(.66,.13,12)],bolts=[(.52,.045,17),(.52,.955,17)],sc=70)); bolt(-5.55,1.62,Z+.24,.12,1); bolt(-5.62,-1.55,Z+.24,.12,2)
    # C, from a car
    w,h=700,860; im=canvas(w,h,'#ded6bf'); d=ImageDraw.Draw(im); d.rectangle([0,0,w*1.4,118],fill='#5c7f86'); words(d,(.10*w,.075*h),'SCENIC',F('barlow-condensed-700',104),'#ece6d4','lm',8); f=F('saira-condensed-800',780); mk=Image.new('L',(w,h),0); dm=ImageDraw.Draw(mk); dm.text((.50*w,.60*h),'C',font=f,fill=255,anchor='mm'); dm.text((1.02*w,.60*h),'4',font=f,fill=255,anchor='mm'); em=cv2.GaussianBlur(np.asarray(mk).astype(float)/255,(0,0),7); im.paste(Image.new('RGB',(w,h),'#27364f'),(0,0),mk); al=cut(w,h,[(.05,.0,.05),(.90,.0,1.4),(.94,.42,1.4),(.86,1.0,.05),(.05,1.0,.05),(.0,.955,.05),(.0,.045,.05)],8,4)
    plate('c1',im,al,2.42,(-3.20,-.10),-3,Z+.22,8,bend=.07,wearing=dict(rust=.46,fade=.22,dirt=.45,holes=[(.12,.20,17)],bolts=[(.12,.20,17)],emboss=em,sc=80))
    # R, from the highway
    w,h=720,960; im=canvas(w,h,'#1f5b41'); d=ImageDraw.Draw(im); d.rectangle([0,h-64,w*1.2,h-40],fill='#e6e2d3'); f=F('overpass-800',820); words(d,(.46*w,.50*h),'R',f,'#ece8da'); words(d,(1.03*w,.50*h),'E',f,'#ece8da'); al=cut(w,h,[(.02,.03,1.4),(.86,.0,1.4),(.915,.55,1.5),(.86,1.0,.05),(.0,1.0,.05),(.04,.48,1.4)],14,4)
    mk=Image.new('L',(w,h),0); ImageDraw.Draw(mk).text((.46*w,.50*h),'R',font=f,fill=255,anchor='mm'); sk=(np.asarray(mk)>128).astype(np.uint8); dt=cv2.distanceTransform(sk,cv2.DIST_L2,5); bt=[]; crest=(dt>=cv2.dilate(dt,np.ones((3,3)))-1e-3)&(dt>34)
    ys,xs=np.nonzero(crest); order=np.argsort(ys*3+xs)
    for i in order:
        if all((xs[i]-a)**2+(ys[i]-b)**2>62**2 for a,b,_ in bt): bt.append((xs[i],ys[i],19))
    plate('r1',im,al,2.48,(-.90,.02),1.5,Z+.12,14,wearing=dict(rust=.42,fade=.36,dirt=.4,holes=[],bolts=[(.44,.052,15),(.44,.90,15)],sc=70,buttons=bt)); bolt(-.98,1.50,Z+.26,.12,3); bolt(-1.05,-1.33,Z+.26,.12,4)
    # A, the top corner of a yellow warning sign
    w,h=900,900; im=canvas(w,h,'#cf9a1f'); d=ImageDraw.Draw(im); d.line([(-.02*w,1.0*h),(.5*w,.065*h),(1.02*w,1.0*h)],fill='#1c1a16',width=22); words(d,(.5*w,.68*h),'A',F('overpass-900',560),'#1a1814'); al=cut(w,h,[(.445,.045,.05),(.5,.012,.05),(.555,.045,.05),(1.0,.86,.05),(.985,.985,1.4),(.52,.955,1.6),(.03,1.0,1.4),(.0,.86,.05)],21,4)
    plate('a1',im,al,3.1,(1.42,.30),-2,Z+.24,21,wearing=dict(rust=.44,fade=.25,dirt=.42,holes=[(.5,.155,16),(.82,.80,12)],bolts=[(.5,.155,16)],sc=70)); bolt(1.45,1.36,Z+.36,.10,5)
    # P, from where people used to leave their cars
    w,h=700,900; im=canvas(w,h,'#2e5a86'); d=ImageDraw.Draw(im); d.rounded_rectangle([26,26,w-26,h+80],46,outline='#e4e0d2',width=16); words(d,(.51*w,.50*h),'P',F('overpass-900',760),'#e9e5d8'); al=cut(w,h,[(.06,.0,.05),(.94,.0,.05),(1.0,.05,.05),(1.0,.92,1.4),(.55,.965,1.7),(.0,.90,1.4),(.0,.05,.05)],33,4)
    plate('p1',im,al,2.36,(3.72,-.02),3,Z+.14,33,wearing=dict(rust=.50,fade=.45,dirt=.4,holes=[(.80,.72,14),(.70,.80,11)],bolts=[(.5,.055,15),(.5,.86,15)],sc=80)); bolt(3.64,1.34,Z+.28,.11,6); bolt(3.79,-1.14,Z+.28,.11,7)
    # and he ran out of S
    w,h=760,960; bx=canvas(w,h,'#b08a5a'); d=ImageDraw.Draw(bx); words(d,(.70*w,.085*h),'THIS SIDE UP',F('barlow-condensed-600',58),'#7a5a36','mm',5); a=np.asarray(bx).astype(float)/255; mid=fbm(h,w,120,6,5); fine=fbm(h,w,14,4,6,sx=2.5,sy=.6); yy,xx=np.mgrid[0:h,0:w]; flute=np.sin(xx/w*2*np.pi*34); a*=(1+(mid-.5)*.22+(fine-.5)*.12+flute*.022)[...,None]
    mk=Image.new('L',(w*2,h*2),0); dm=ImageDraw.Draw(mk); P=[(.76,.27),(.66,.185),(.50,.165),(.34,.205),(.26,.31),(.32,.42),(.50,.50),(.69,.585),(.755,.71),(.67,.835),(.49,.875),(.32,.845),(.225,.745)]
    from scipy.interpolate import splprep, splev
    tck,_=splprep(np.array(P).T,s=0); X,Y=splev(np.linspace(0,1,400),tck); rr=np.random.default_rng(4)
    for k in range(3):
        ox,oy=rr.normal(0,.008,2)
        for i in range(399): t=i/399; dm.line([((X[i]+ox)*w*2,(Y[i]+oy)*h*2),((X[i+1]+ox)*w*2,(Y[i+1]+oy)*h*2)],fill=255,width=int(150*(.82+.22*math.sin(t*3.1+.4)+.05*math.sin(t*40+k))),joint='curve')
        for t in(0,399): dm.ellipse([(X[t]+ox)*w*2-58,(Y[t]+oy)*h*2-62,(X[t]+ox)*w*2+58,(Y[t]+oy)*h*2+62],fill=255)
    ink=np.asarray(mk.resize((w,h),Image.LANCZOS)).astype(float)/255; dry=fbm(h,w,70,5,9,sx=.14,sy=1.4); ink*=1-step(.60,.80,dry)*.55*step(.35,.95,yy/h); a=lay(a,np.ones_like(a)*rgb('#1b1916'),np.clip(ink,0,1)*.94)
    al=cut(w,h,[(.02,.02,1.2),(.97,.0,1.2),(1.0,.80,1.0),(.93,.865,3.2),(.86,.90,3.2),(.84,.975,2.5),(.05,1.0,1.2),(.0,.5,1.2)],41,5,30); d1=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); a=lay(a,np.ones_like(a)*rgb('#d3b68a'),np.exp(-d1/5)*.6); a=lay(a,np.ones_like(a)*rgb('#6f4f2f'),step(.62,.95,fbm(h,w,260,5,19))*.4)
    plate('s2',None,al,2.62,(6.02,-.02),-4,Z+.12,41,bend=.09,bump=.35,thick=.12,seen=(np.clip(a,0,1),np.clip(.5+flute*.10+(fine-.5)*.2+(mid-.5)*.1,0,1),np.ones((h,w))*.85,al))
    # duct tape over the top of it
    w,h=520,150; im=canvas(w,h,'#9ea3a3'); yy,xx=np.mgrid[0:h,0:w]; g=np.sin(xx*2*np.pi/6.5)*np.sin(yy*2*np.pi/6.5); a=np.asarray(im).astype(float)/255; a*=(1+g*.05+(fbm(h,w,90,5,3)-.5)*.25)[...,None]; al=cut(w,h,[(.02,.04,.1),(.98,.0,.1),(.99,.98,3.2),(.0,.97,.1),(.015,.5,3.2)],55,3,9)
    plate('t2',None,al,2.0,(5.75,1.50),6,Z+.30,55,bend=.03,bump=.35,thick=.02,seen=(np.clip(a,0,1),np.clip(.5+(fbm(h,w,40,5,4)-.5)*.6,0,1),np.ones((h,w))*.36,al),metal=.6)
    # wire that holds the plate
    for k in range(3): wire([(-3.98,1.03+k*.05,-.2),(-4.02+.03*k,1.02+k*.05,.52),(-3.86,.74+k*.04,.56),(-3.80,.70+k*.04,.30)],.022)
    shoot(name,crop=True)
if __name__=='__main__':
    T={'logo':lambda: letters(), 'logot':lambda: letters('logot',56,24), 'hood':lambda: hood(), 'hoodt':lambda: hood('hoodt',px=50,samples=24)}
    for a in sys.argv[1:]: T[a]()
