"""The hood of his truck, loose leaves, strips of tape, and the Polaroid. All of it clean: he looks after his things."""
import sys; from table import *; import cv2
def png16(name, a): cv2.imwrite(TEX+name, (np.clip(a,0,1)*65535).astype(np.uint16)); return TEX+name
def rgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
def full(h,w,c): return np.ones((h,w,3))*rgb(c)
def lay(a,b,m): m=m[...,None]; return a*(1-m)+b*m
def keep(name,a,al=None): a=np.clip(a,0,1)[...,::-1]*255; cv2.imwrite(TEX+name,(a if al is None else np.dstack([a,al*255])).astype(np.uint8)); return TEX+name
# ------------------------------------------------------------ the hood of the truck: good paint with the sky in it, and the two folds pressed into the steel
def hood(name='hood', W=19.2, H=12, px=100, seed=3, samples=40):
    w,h=2400,1500; big=fbm(h,w,1300,3,seed); yy,xx=np.mgrid[0:h,0:w]; u=xx/w; v=yy/h
    sky=np.clip(1.05-.95*np.hypot((u-.40)*1.0,(v-.56)*1.25)+(big-.5)*.30,0,1)**1.4; col=lay(full(h,w,'#1f5b6b'),full(h,w,'#3f8c9c'),sky); keep(name+'_c.png',col)
    stage(W,H,px,samples,shadow=False,key=1.35,fill=.74,soft=4.5,look='Standard')
    def fn(x,y):
        u=x/W+.5; vv=.5-y/H; ln=.168+.030*math.sin(u*2.2); t=(vv-ln)*H; l2=(u-.880-.02*(vv-.5))*W
        return .17*math.tanh(-t*6.0)-.010*x*x*.12+.14*math.tanh(l2*6.5)
    o=sheet(W*1.03,H*1.03,420,270,0,fn); m=Mat('hood'); c=m.image(TEX+name+'_c.png'); m.set(color=c.outputs[0],rough=.42,spec=.42,coat=.35,coatr=.30); give(o,m); shoot(name,nofade=True)
# ------------------------------------------------------------ a leaf off an aspen, blown in from somewhere
def leaf(name, seed=1, col='#f2b92c', deep='#d98d1a', px=150, samples=64, turn=.4):
    S=2.6; stage(S,S,px,samples,key=1.15,fill=.7,soft=1.5); w=640; r=np.random.default_rng(seed); yy,xx=np.mgrid[0:w,0:w]; x=(xx/w-.5)*2.3; y=(.5-yy/w)*2.3+.08; a=np.arctan2(x,y); R=np.hypot(x,y)
    edge=.80*(1+.20*np.exp(-(a/.30)**2)-.11*np.exp(-((np.abs(a)-math.pi)/.42)**2)+.05*np.cos(a*2))+(.006+.010*fbm(w,w,60,2,seed+5))*np.sin(a*54+r.random()*6)*np.clip(np.abs(a)*3,0,1); al=step(.010,-.010,R-edge)
    vein=np.exp(-(x/.012)**2)
    for k in range(6):
        y0=-.62+k*.22
        for s in(-1,1): d=(y-y0)-np.abs(x)*(1.05-.06*k); vein=np.maximum(vein,np.exp(-(d/.013)**2)*(x*s>0)*.75)
    n=fbm(w,w,170,4,seed); c=lay(full(w,w,col),full(w,w,deep),np.clip(step(.45,1.0,R/edge)*.55+(n-.5)*.7,0,1)); c=lay(c,full(w,w,'#fbe08a'),np.clip(vein,0,1)*.55*al)
    st=(np.abs(x-.10*(y+.70)**2)<.020)&(y<-.60)&(y>-1.10); al=np.maximum(al,cv2.GaussianBlur(st.astype(float),(0,0),1.2)); c=lay(c,full(w,w,'#c98b2c'),st.astype(float)); keep(name+'_c.png',c,al); png16(name+'_h.png',.5-.35*vein+.1*(n-.5)); p=r.random(3)*6
    o=sheet(2.3,2.3,60,60,0,lambda x,y:.05+.10*(x*math.cos(p[0])+y*math.sin(p[0]))**2+.05*math.sin(x*2.2+p[1])*math.sin(y*2+p[2])+.05); q=Mat('leaf'); t=q.image(TEX+name+'_c.png'); q.set(color=t.outputs[0],alpha=t.outputs[1],rough=.5,spec=.35,sss=.1); hh=q.image(TEX+name+'_h.png',True); q.bump(hh.outputs[0],.35,.03); give(o,q); o.rotation_euler=(0,0,turn); shoot(name)
# ------------------------------------------------------------ tape, cut off on the little teeth of the holder
def tape(name, L=8.0, B=1.05, color='#f0e6cd', dark='#e2d3ae', seed=1, crepe=1.0, px=120, shine=.62, samples=48, silver=False, m=.28):
    w,h=int(L*160),int(B*160); r=np.random.default_rng(seed); yy,xx=np.mgrid[0:h,0:w]; cr=fbm(h,w,26,4,seed,sx=.16,sy=2.2)*.6+fbm(h,w,9,3,seed+1,sx=.3,sy=3)*.4; big=fbm(h,w,420,3,seed+2)
    n=11; tooth=lambda s: np.abs(((np.arange(h)/h*n+s)%1)-.5)*2*h/n*.62; e1,e2=4+tooth(0),4+tooth(.5); al=step(-1,1.4,xx-e1[:,None])*step(-1,1.4,(w-xx)-e2[:,None])*step(-.6,.9,yy-3)*step(-.6,.9,h-yy-4)
    col=lay(full(h,w,color),full(h,w,dark),np.clip((big-.5)*.5+.14,0,1)); col*=(1+(cr-.5)*.07*crepe)[...,None]
    if silver: col*=(1+np.sin(xx*2*np.pi/7)*np.sin(yy*2*np.pi/7)*.045)[...,None]
    keep(name+'_c.png',col,al); png16(name+'_h.png',.5+(cr-.5)*.30*crepe); stage(L+2*m,B+2*m,px,samples,key=1.05,fill=.66,soft=2.0); p1,p2=r.random()*6,r.random()*6
    def fn(x,y): k=abs(x)/(L/2); return .024+.40*max(0,k-.93)**1.1*(1+.3*math.sin(p1+y*2))+.007*math.sin(x*1.7+p1)*math.sin(y*2.1+p2)
    o=sheet(L,B,160,20,0,fn); q=Mat('tape'); c=q.image(TEX+name+'_c.png'); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=shine,spec=.35,metal=.55 if silver else 0); n=q.image(TEX+name+'_h.png',True); q.bump(n.outputs[0],.45,.05); give(o,q); shoot(name)
# ------------------------------------------------------------ polaroid
def polaroid(name='polaroid', px=110, samples=64, seed=4, W=8.8, H=10.7, win=(7.75,7.75), top=.55, m=.55):
    w,h=1100,1338; mid=fbm(h,w,500,3,seed); fine=fbm(h,w,30,4,seed+1); col=full(h,w,'#f8f5ec')*(1+(mid-.5)*.02+(fine-.5)*.014)[...,None]; keep(name+'_c.png',col); png16(name+'_h.png',.5+fine*.08)
    stage(W+2*m,H+2*m,px,samples,key=1.0,fill=.70,soft=2.4); cu=bpy.data.curves.new('f','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.035; cu.bevel_depth=.03; cu.bevel_resolution=3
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
    q=Mat('pola'); c=q.image(TEX+name+'_c.png'); q.set(color=c.outputs[0],rough=.42,spec=.4); n=q.image(TEX+name+'_h.png',True); q.bump(n.outputs[0],.2,.03); give(o,q); shoot(name)
if __name__=='__main__':
    T={'hood':hood, 'leaf1':lambda: leaf('leaf1',1,turn=.5), 'leaf2':lambda: leaf('leaf2',4,'#f0a72a','#cf7a1c',turn=-.9), 'tape1':lambda: tape('tape1',8,1.05,seed=1), 'tape2':lambda: tape('tape2',5.2,1.05,seed=2), 'tapey':lambda: tape('tapey',8,1.05,'#ffd23c','#f4b820',seed=5,crepe=.35,shine=.4), 'tapes':lambda: tape('tapes',8,1.2,'#b4bcc0','#a2abb0',seed=6,crepe=.3,shine=.34,silver=True), 'polaroid':polaroid}
    for a in sys.argv[1:]: T[a]()
