"""The hood of his truck, strips of tape, and the Polaroid."""
import sys; from table import *; import cv2
def png16(name, a): cv2.imwrite(TEX+name, (np.clip(a,0,1)*65535).astype(np.uint16)); return TEX+name
def rgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
def lay(a,b,m): m=m[...,None]; return a*(1-m)+b*m
def scratches(h,w,n,seed,long=.25,thin=(1,2),curve=.15):
    r=np.random.default_rng(seed); im=np.zeros((h,w),np.uint8)
    for _ in range(n):
        x,y=r.random()*w,r.random()*h; a=r.normal(.5,.7); L=r.exponential(long)*w; pts=[]; 
        for t in np.linspace(0,1,12): pts.append((x+np.cos(a)*L*t,y+np.sin(a)*L*t)); a+=r.normal(0,curve/6)
        cv2.polylines(im,[np.array(pts,np.float32).round().astype(np.int32)],False,int(r.integers(70,255)),int(r.integers(*thin)),cv2.LINE_AA)
    return im/255.
# ------------------------------------------------------------ the hood of the old truck
def hood(name='hood', W=19.2, H=12, px=100, seed=3, samples=40):
    w,h=2400,1500; r=np.random.default_rng(seed); big=fbm(h,w,900,4,seed); mid=fbm(h,w,240,6,seed+1); fine=fbm(h,w,36,5,seed+2); grit=r.random((h,w)); yy,xx=np.mgrid[0:h,0:w]; u=xx/w; v=yy/h
    paint=lay(np.ones((h,w,3))*rgb('#3f5f61'),np.ones((h,w,3))*rgb('#6d8783'),step(.25,.8,big*.6+mid*.4)); paint=lay(paint,np.ones((h,w,3))*rgb('#93a097'),step(.62,.95,big*.5+mid*.5)*.5); paint*=(1+(fine-.5)*.07)[...,None]
    edge=np.minimum(np.minimum(u,1-u)*w,np.minimum(v,1-v)*h)/h      # how far from the rim
    ridge=np.abs(v-(.17+.03*np.sin(u*2.2)))*h; ridge2=np.abs(u-.875-.02*(v-.5))*w
    want=.52+.36*np.exp(-edge/.06)+.17*np.exp(-ridge/40)+.13*np.exp(-ridge2/40)-.20*np.exp(-(((u-.47)/.42)**2+((v-.55)/.40)**2))
    n=mid*.55+fbm(h,w,90,6,seed+5)*.33+fine*.12; k=n*want*1.62-.545; rust=step(.0,.05,k); near=step(-.022,.0,k)
    # chips along scratches
    sc=scratches(h,w,150,seed+7,.10,(1,2)); deep=scratches(h,w,26,seed+8,.16,(1,4)); chip=step(.80,.86,fbm(h,w,16,3,seed+9))*step(.5,.75,fbm(h,w,160,3,seed+10))
    rc=fbm(h,w,60,6,seed+11); rcol=lay(np.ones((h,w,3))*rgb('#2e1a12'),np.ones((h,w,3))*rgb('#8a4322'),step(.2,.62,rc)); rcol=lay(rcol,np.ones((h,w,3))*rgb('#c27a3e'),step(.60,.92,rc*.7+fine*.3)); rcol*=(1+(grit-.5)*.22)[...,None]
    halo=cv2.GaussianBlur(rust,(0,0),16); col=lay(paint,np.ones((h,w,3))*rgb('#8f6a4a'),np.clip(halo*.75,0,1)*(1-rust)); run=np.zeros((h,w))
    blur=cv2.GaussianBlur(rust,(0,0),3); lip=np.clip((near-rust)*1.0,0,1)
    col=lay(col,np.ones((h,w,3))*rgb('#a79f8d'),lip*.42); col=lay(col,np.ones((h,w,3))*rgb('#c4bfae'),np.clip(sc*.35+chip*.0,0,1)); col=lay(col,np.ones((h,w,3))*rgb('#6d4a35'),np.clip(deep*.9,0,1)); col=lay(col,np.ones((h,w,3))*rgb('#b9b3a4'),chip*.8*(1-rust)); col=lay(col,rcol,rust)
    # a ring where a mug stood, and dust
    ring=np.zeros((h,w)); cx,cy,rad=.855*w,.80*h,82; d=np.hypot(xx-cx,yy-cy)+ (fine-.5)*7; ring+=np.exp(-((d-rad)/3.2)**2)*(.4+.6*step(.3,.7,fbm(h,w,120,3,seed+20)))+step(rad,rad-30,d)*.10; col=lay(col,np.ones((h,w,3))*rgb('#3f2a1c'),np.clip(ring*.62,0,1)*(1-rust*.6))
    dust=step(.45,.95,fbm(h,w,520,7,seed+13))*.36+step(.40,.0,edge*4)*.15+step(.5,.9,mid)*.06; dust*=.75+.5*grit; col=lay(col,np.ones((h,w,3))*rgb('#b7a988'),np.clip(dust,0,.55)); g2=cv2.GaussianBlur(grit,(0,0),1.6); spots=step(.655,.70,g2)*step(.45,.8,fbm(h,w,200,3,seed+31)); col=lay(col,np.ones((h,w,3))*rgb('#5a4a36'),spots*.55)
    height=.5+fine*.02-rust*(.16-.12*rc)+lip*.05+rust*grit*.05-deep*.10-sc*.04-chip*.06+mid*.03; rough=np.clip(.34+.22*mid+dust*.9+rust*.5+chip*.2+ring*.1,0,1)
    cv2.imwrite(TEX+name+'_c.png',(np.clip(col,0,1)[...,::-1]*255).astype(np.uint8)); png16(name+'_h.png',height); png16(name+'_r.png',rough)
    s=stage(W,H,px,samples,shadow=False,key=1.5,fill=.62,soft=3.4,look='Standard')
    def fn(x,y):
        a=-.17*(H)+0; u=x/W+.5; vv=.5-y/H; ln=(.17+.03*math.sin(u*2.2)); t=(vv-ln)*H; l2=(u-.875-.02*(vv-.5))*W
        return .16*math.tanh(-t*3.2)*1.0 -.018*x*x*.12 + .13*math.tanh(l2*3.4)
    o=sheet(W*1.03,H*1.03,300,190,0,fn); m=Mat('hood'); c=m.image(TEX+name+'_c.png'); rr=m.image(TEX+name+'_r.png',True); hh=m.image(TEX+name+'_h.png',True); m.set(color=c.outputs[0],rough=rr.outputs[0],spec=.45); m.bump(hh.outputs[0],.9,.09); give(o,m); shoot(name,nofade=True)
# ------------------------------------------------------------ tape
def tape(name, L=8.0, B=1.05, color='#dccba0', dark='#b59f6c', seed=1, crepe=1.0, px=120, shine=.62, grime=.5, samples=48, yellow=False, silver=False, m=.28):
    w,h=int(L*160),int(B*160); r=np.random.default_rng(seed); yy,xx=np.mgrid[0:h,0:w]
    cr=fbm(h,w,26,4,seed,sx=.16,sy=2.2)*.6+fbm(h,w,9,3,seed+1,sx=.3,sy=3)*.4; big=fbm(h,w,420,4,seed+2); mid=fbm(h,w,110,5,seed+3)
    # torn ends
    def torn(sd): 
        rr=np.random.default_rng(sd); a=np.interp(np.arange(h),np.linspace(0,h,9),rr.random(9)*46)+np.interp(np.arange(h),np.linspace(0,h,34),rr.random(34)*15)+rr.random(h)*4; return a+4
    e1,e2=torn(seed+10),torn(seed+11); al=np.ones((h,w)); al*=step(-1,1.4,xx-e1[:,None]); al*=step(-1,1.4,(w-xx)-e2[:,None]); wob=(fbm(1,w,120,3,seed+12)[0]-.5)*3; al*=step(-.6,.9,yy-2.2-wob[None,:]); al*=step(-.6,.9,h-yy-3-wob[None,:])
    # creases
    cre=np.zeros((h,w),np.uint8)
    for _ in range(r.integers(3,6)):
        x=r.random()*w*.9+w*.05; a=r.normal(1.57,.35); cv2.line(cre,(int(x-np.cos(a)*h),int(h/2-np.sin(a)*h)),(int(x+np.cos(a)*h),int(h/2+np.sin(a)*h)),int(r.integers(90,230)),1,cv2.LINE_AA)
    cre=cv2.GaussianBlur(cre/255.,(0,0),1.3)*1.6; C,D=rgb(color),rgb(dark); col=lay(np.ones((h,w,3))*C,np.ones((h,w,3))*D,np.clip((big-.5)*.5+(mid-.5)*.35+.16,0,1)); col*=(1+(cr-.5)*.10*crepe)[...,None]
    ed=np.minimum(yy,h-yy)/h; dirt=np.clip(np.exp(-ed/.035)*.45+np.clip(1-(xx-e1[:,None])/18,0,1)*.4+np.clip(1-((w-xx)-e2[:,None])/18,0,1)*.4+step(.72,1,mid)*.25,0,1)*grime; col=lay(col,np.ones((h,w,3))*rgb('#6b5636'),dirt); col=lay(col,np.ones((h,w,3))*rgb('#8a7446'),cre*.35)
    if silver: 
        g=(np.sin(xx*2*np.pi/7)*np.sin(yy*2*np.pi/7)); col*=(1+g*.045)[...,None]
    hh=.5+(cr-.5)*.34*crepe+cre*.35+(mid-.5)*.28; cv2.imwrite(TEX+name+'_c.png',np.dstack([(np.clip(col,0,1)[...,::-1]*255),al*255]).astype(np.uint8)); png16(name+'_h.png',hh)
    stage(L+2*m,B+2*m,px,samples,key=1.05,fill=.62,soft=2.0); p1,p2=r.random()*6,r.random()*6
    def fn(x,y): 
        k=abs(x)/(L/2); return .012+.055*max(0,k-.90)**1.1*9*(1+.5*math.sin(p1+y*3))+.010*math.sin(x*1.7+p1)*math.sin(y*2.1+p2)+.012
    o=sheet(L,B,160,20,0,fn); q=Mat('tape'); c=q.image(TEX+name+'_c.png'); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=shine,spec=.35,metal=.55 if silver else 0); n=q.image(TEX+name+'_h.png',True); q.bump(n.outputs[0],.55,.05); give(o,q); shoot(name)
# ------------------------------------------------------------ polaroid
def polaroid(name='polaroid', px=110, samples=64, seed=4, W=8.8, H=10.7, win=(7.75,7.75), top=.55, m=.55):
    w,h=1100,1338; mid=fbm(h,w,300,5,seed); fine=fbm(h,w,30,5,seed+1); yy,xx=np.mgrid[0:h,0:w]; ed=np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy))/w; col=lay(np.ones((h,w,3))*rgb('#efe9da'),np.ones((h,w,3))*rgb('#ddd0b2'),np.clip(step(.45,.9,mid)*.5+np.exp(-ed/.025)*.55,0,1)); col*=(1+(fine-.5)*.035)[...,None]; sc=scratches(h,w,30,seed+3,.12,(1,2)); col=lay(col,np.ones((h,w,3))*rgb('#b3a585'),sc*.25)
    cv2.imwrite(TEX+name+'_c.png',(np.clip(col,0,1)[...,::-1]*255).astype(np.uint8)); png16(name+'_h.png',.5+fine*.10-sc*.2)
    stage(W+2*m,H+2*m,px,samples,key=1.0,fill=.66,soft=2.4); cu=bpy.data.curves.new('f','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.035; cu.bevel_depth=.03; cu.bevel_resolution=3
    def loop(x0,y0,x1,y1,rad,n=6):
        pts=[]
        for cx,cy,a0 in((x1-rad,y1-rad,0),(x0+rad,y1-rad,90),(x0+rad,y0+rad,180),(x1-rad,y0+rad,270)):
            for i in range(n+1): a=math.radians(a0+90*i/n); pts.append((cx+rad*math.cos(a),cy+rad*math.sin(a)))
        s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
        for i,p in enumerate(pts): s.points[i].co=(*p,0,1)
    loop(-W/2+.03,-H/2+.03,W/2-.03,H/2-.03,.16); t=H/2-top; loop(-win[0]/2,t-win[1],win[0]/2,t,.06)
    o=bpy.data.objects.new('f',cu); bpy.context.scene.collection.objects.link(o); o.location.z=.07; bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o=bpy.context.object; me=o.data; u=me.uv_layers.new(name='UVMap') if not me.uv_layers else me.uv_layers[0]
    for p in me.polygons:
        for li in p.loop_indices: v=me.vertices[me.loops[li].vertex_index].co; u.data[li].uv=(v.x/W+.5,v.y/H+.5)
    q=Mat('pola'); c=q.image(TEX+name+'_c.png'); q.set(color=c.outputs[0],rough=.42,spec=.4); n=q.image(TEX+name+'_h.png',True); q.bump(n.outputs[0],.25,.03); give(o,q); shoot(name)
if __name__=='__main__':
    T={'hood':lambda: hood(), 'hoodt':lambda: hood('hoodt',px=50,samples=24), 'tape1':lambda: tape('tape1',8,1.05,seed=1), 'tape2':lambda: tape('tape2',5.2,1.05,seed=2), 'tape3':lambda: tape('tape3',3.2,1.05,seed=3), 'tapey':lambda: tape('tapey',8,1.05,'#e3b23a','#c48a1f',seed=5,crepe=.35,shine=.4,grime=.35), 'tapes':lambda: tape('tapes',8,1.2,'#9aa0a0','#7d8484',seed=6,crepe=.3,shine=.36,silver=True), 'tapek':lambda: tape('tapek',10,1.3,'#26241f','#151411',seed=8,crepe=.7,shine=.62,grime=.0), 'polaroid':polaroid}
    for a in sys.argv[1:]: T[a]()
