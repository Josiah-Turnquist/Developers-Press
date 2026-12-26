"""Metal signs: words, cut edges, rust, bolts and wire."""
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
if __name__=='__main__':
    T={'hood':lambda: hood(), 'hoodt':lambda: hood('hoodt',px=50,samples=24)}
    for a in sys.argv[1:]: T[a]()
