"""Letters cut out of road signs, for the name of the game."""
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
def plate(name, img, al, W, at=(0,0), rot=0, z=.12, seed=1, bend=.03, thick=.05, emboss=None, buttons=(), holes=(), tin=True, height=None, rough=.34, metal=0):
    """A flat piece of a sign. tin: a road sign, with the fine honeycomb they have and a bright line where the metal was cut."""
    a=np.asarray(img).astype(float)/255 if not isinstance(img,np.ndarray) else img; h,w=al.shape; yy,xx=np.mgrid[0:h,0:w]; big=fbm(h,w,520,3,seed); a=a*(1+(big-.5)*.07)[...,None]; H=np.full((h,w),.5) if height is None else height.copy()
    if tin:
        c=9.; row=np.round(yy/(c*.866)); hx=xx-row%2*c/2; d=np.hypot(hx-np.round(hx/c)*c,yy-row*c*.866); a*=(1-step(c*.40,c*.50,d)*.045)[...,None]
        d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); a=lay(a,full(h,w,'#dfe4e6'),step(4.2,2.2,d)*.85)
    if emboss is not None: H+=emboss*.45
    for x,y,rad in buttons: q=np.hypot(xx-x,yy-y); b=step(rad,rad*.86,q); a=lay(a,full(h,w,'#ffffff'),b*.75); a=lay(a,full(h,w,'#9fb0a8'),np.exp(-((q-rad)/(rad*.16))**2)*.9); H+=np.sqrt(np.clip(1-(q/rad)**2,0,1))*.30
    for x,y,rad in holes: q=np.hypot(xx-x*w,yy-y*h); al=al*step(rad*.9,rad,q); a=lay(a,full(h,w,'#dfe4e6'),np.exp(-((q-rad*1.15)/(rad*.14))**2))
    keep(name+'_c.png',a,al); png16(name+'_h.png',np.clip(H*.6+.1,0,1)); Hh=W*h/w; p=np.random.default_rng(seed+90).random(4)*6
    o=sheet(W,Hh,70,80,0,lambda x,y: bend*(math.sin(x*1.1/W*3+p[0])*.6+math.sin(y*2.0/Hh*2+p[1])*.7+.5*math.sin((x+y)*1.7/W*2+p[2])),name)
    q=Mat(name); c=q.image(TEX+name+'_c.png'); hh=q.image(TEX+name+'_h.png',True); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=rough,spec=.5,metal=metal); q.bump(hh.outputs[0],.55,.10); give(o,q); o.location=(*at,z); o.rotation_euler=(0,0,math.radians(rot)); e=[o]
    for i in range(1,5):      # the same shape a little lower, so the cut edge has a thickness
        u=o.copy(); u.data=o.data.copy(); bpy.context.scene.collection.objects.link(u); u.location.z=z-thick*i/4; q2=Mat(name+'e'); c2=q2.image(TEX+name+'_c.png'); q2.set(color=lin('#b9c0c3' if tin else '#b98f5c'),alpha=c2.outputs[1],rough=.4 if tin else .9,metal=.6 if tin else 0); give(u,q2); e.append(u)
    return e
def zinc(name='zinc',col='#c6cbce',rough=.30): q=Mat(name); n=q.noise(3,4,.5); q.set(color=lin(col),metal=.85,rough=q.math('ADD',rough,q.math('MULTIPLY',n,.12))); return q
def bolt(x,y,z,r=.13,seed=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r*1.5,depth=.03,location=(x,y,z)); w=bpy.context.object; m=w.modifiers.new('b','BEVEL'); m.width=.012; m.segments=2
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=r,depth=.13,location=(x,y,z+.07),rotation=(0,0,seed*1.3)); b=bpy.context.object; m=b.modifiers.new('b','BEVEL'); m.width=.022; m.segments=3
    for o in(w,b): give(o,zinc())
def wire(pts,r=.025,col='#a9aeb1'):
    c=bpy.data.curves.new('w','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    o=bpy.data.objects.new('w',c); bpy.context.scene.collection.objects.link(o); q=Mat('wire'); q.set(color=lin(col),metal=.8,rough=.38); o.data.materials.append(q.m); return o
def letters(Z=.12):
    """S C R A P S, side by side around the middle of the table."""
    # S, from a stop sign
    w,h=760,980; im=canvas(w,h,'#c4221b'); d=ImageDraw.Draw(im); oct_=[(.0,.27),(.30,.0),(1.3,.0),(1.3,1.0),(.30,1.0),(.0,.73)]; d.polygon([(x*w,y*h) for x,y in oct_],fill='#fbf8ef'); ins=[((x-.65)*.915+.65,(y-.5)*.915+.5) for x,y in oct_]; d.polygon([(x*w,y*h) for x,y in ins],fill='#c8231c'); f=F('overpass-900',760); words(d,(.555*w,.525*h),'S',f,'#fffdf5'); words(d,(1.17*w,.525*h),'T',f,'#fffdf5'); al=cut(w,h,[(.0,.27,.05),(.30,.0,.05),(.93,.0,1.2),(.885,.30,1.2),(.965,.52,1.2),(.90,1.0,.05),(.30,1.0,.05),(.0,.73,.05)],3,4)
    plate('s1',im,al,2.72,(-5.55,.05),2.5,Z+.10,3); bolt(-5.55,1.62,Z+.24,.12,1); bolt(-5.62,-1.55,Z+.24,.12,2)
    # C, from a car
    w,h=700,860; im=canvas(w,h,'#fbf7ea'); d=ImageDraw.Draw(im); d.rectangle([0,0,w*1.4,118],fill='#5fb0c8'); words(d,(.17*w,.075*h),'SCENIC',F('barlow-condensed-700',104),'#ffffff','lm',8); f=F('saira-condensed-800',780); mk=Image.new('L',(w,h),0); dm=ImageDraw.Draw(mk); dm.text((.50*w,.60*h),'C',font=f,fill=255,anchor='mm'); dm.text((1.02*w,.60*h),'4',font=f,fill=255,anchor='mm'); em=cv2.GaussianBlur(np.asarray(mk).astype(float)/255,(0,0),7); im.paste(Image.new('RGB',(w,h),'#1f3a6b'),(0,0),mk); al=cut(w,h,[(.05,.0,.05),(.90,.0,1.1),(.94,.42,1.1),(.86,1.0,.05),(.05,1.0,.05),(.0,.955,.05),(.0,.045,.05)],8,4)
    plate('c1',im,al,2.42,(-3.20,-.10),-3,Z+.22,8,bend=.05,emboss=em,holes=[(.085,.075,17)])
    # R, from the highway
    w,h=720,960; im=canvas(w,h,'#17694a'); d=ImageDraw.Draw(im); d.rectangle([0,h-64,w*1.2,h-40],fill='#f6f4ea'); f=F('overpass-800',820); words(d,(.46*w,.50*h),'R',f,'#fbf9ef'); words(d,(1.03*w,.50*h),'E',f,'#fbf9ef'); al=cut(w,h,[(.02,.03,1.1),(.86,.0,1.1),(.915,.55,1.2),(.86,1.0,.05),(.0,1.0,.05),(.04,.48,1.1)],14,4)
    mk=Image.new('L',(w,h),0); ImageDraw.Draw(mk).text((.46*w,.50*h),'R',font=f,fill=255,anchor='mm'); sk=(np.asarray(mk)>128).astype(np.uint8); dt=cv2.distanceTransform(sk,cv2.DIST_L2,5); bt=[]; crest=(dt>=cv2.dilate(dt,np.ones((3,3)))-1e-3)&(dt>34); ys,xs=np.nonzero(crest)
    for i in np.argsort(ys*3+xs):
        if all((xs[i]-a)**2+(ys[i]-b)**2>62**2 for a,b,_ in bt): bt.append((xs[i],ys[i],19))
    plate('r1',im,al,2.48,(-.90,.02),1.5,Z+.12,14,buttons=bt); bolt(-.98,1.50,Z+.26,.12,3); bolt(-1.05,-1.33,Z+.26,.12,4)
    # A, the top corner of a yellow warning sign
    w,h=900,900; im=canvas(w,h,'#ffc62e'); d=ImageDraw.Draw(im); d.line([(-.02*w,1.0*h),(.5*w,.065*h),(1.02*w,1.0*h)],fill='#1b1d21',width=22); words(d,(.5*w,.68*h),'A',F('overpass-900',560),'#1b1d21'); al=cut(w,h,[(.445,.045,.05),(.5,.012,.05),(.555,.045,.05),(1.0,.86,.05),(.985,.985,1.0),(.52,.955,1.2),(.03,1.0,1.0),(.0,.86,.05)],21,4)
    plate('a1',im,al,3.1,(1.42,.30),-2,Z+.24,21); bolt(1.45,1.36,Z+.36,.10,5)
    # P, from where people used to leave their cars
    w,h=700,900; im=canvas(w,h,'#1f62ad'); d=ImageDraw.Draw(im); d.rounded_rectangle([26,26,w-26,h+80],46,outline='#f8f6ee',width=16); words(d,(.51*w,.50*h),'P',F('overpass-900',760),'#fbf9f1'); al=cut(w,h,[(.06,.0,.05),(.94,.0,.05),(1.0,.05,.05),(1.0,.92,1.1),(.55,.965,1.3),(.0,.90,1.1),(.0,.05,.05)],33,4)
    plate('p1',im,al,2.36,(3.72,-.02),3,Z+.14,33); bolt(3.64,1.34,Z+.28,.11,6); bolt(3.79,-1.14,Z+.28,.11,7)
    # and he ran out of S
    w,h=760,960; bx=canvas(w,h,'#d8ae78'); d=ImageDraw.Draw(bx); words(d,(.70*w,.085*h),'THIS SIDE UP',F('barlow-condensed-600',58),'#96683a','mm',5); a=np.asarray(bx).astype(float)/255; mid=fbm(h,w,260,4,5); fine=fbm(h,w,14,4,6,sx=2.5,sy=.6); yy,xx=np.mgrid[0:h,0:w]; flute=np.sin(xx/w*2*np.pi*34); a*=(1+(mid-.5)*.06+(fine-.5)*.06+flute*.018)[...,None]
    mk=Image.new('L',(w*2,h*2),0); dm=ImageDraw.Draw(mk); P=[(.76,.27),(.66,.185),(.50,.165),(.34,.205),(.26,.31),(.32,.42),(.50,.50),(.69,.585),(.755,.71),(.67,.835),(.49,.875),(.32,.845),(.225,.745)]
    from scipy.interpolate import splprep, splev
    tck,_=splprep(np.array(P).T,s=0); X,Y=splev(np.linspace(0,1,400),tck); rr=np.random.default_rng(4)
    for k in range(3):
        ox,oy=rr.normal(0,.006,2)
        for i in range(399): t=i/399; dm.line([((X[i]+ox)*w*2,(Y[i]+oy)*h*2),((X[i+1]+ox)*w*2,(Y[i+1]+oy)*h*2)],fill=255,width=int(150*(.90+.12*math.sin(t*3.1+.4))),joint='curve')
        for t in(0,399): dm.ellipse([(X[t]+ox)*w*2-66,(Y[t]+oy)*h*2-68,(X[t]+ox)*w*2+66,(Y[t]+oy)*h*2+68],fill=255)
    ink=np.asarray(mk.resize((w,h),Image.LANCZOS)).astype(float)/255; a=lay(a,full(h,w,'#1b2230'),np.clip(ink,0,1)*.96); al=cut(w,h,[(.02,.02,.3),(.97,.0,.3),(1.0,.97,.3),(.03,1.0,.3)],41,3,60)
    plate('s2',a,al,2.62,(6.02,-.02),-4,Z+.12,41,bend=.05,thick=.12,tin=False,height=np.clip(.5+flute*.08+(fine-.5)*.12,0,1),rough=.85)
    # tape over the top of it
    w,h=520,150; yy,xx=np.mgrid[0:h,0:w]; g=np.sin(xx*2*np.pi/6.5)*np.sin(yy*2*np.pi/6.5); a=full(h,w,'#b4bcc0')*(1+g*.05)[...,None]; n=11; z=np.abs(((np.arange(h)/h*n)%1)-.5)*2*h/n*.6; al=step(-1,1.2,xx-3-z[:,None])*step(-1,1.2,w-xx-3-z[:,None])*step(0,2,yy-2)*step(0,2,h-yy-3)
    plate('t2',a,al,2.0,(5.75,1.50),6,Z+.30,55,bend=.02,thick=.02,tin=False,rough=.34,metal=.6)
    for k in range(3): wire([(-3.98,1.03+k*.05,-.2),(-4.02+.03*k,1.02+k*.05,.52),(-3.86,.74+k*.04,.56),(-3.80,.70+k*.04,.30)],.022)      # wire that holds the license plate
if __name__=='__main__': print('The name of the game is made by bigthings.py logo')
