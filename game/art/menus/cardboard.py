"""More things out of the box: cardboard, cassette, reel, keys, sign plate, ribbon, paper."""
import sys; from letters import *
def rbox(w,h,d,r,at=(0,0,0),name='b',seg=6,rz=None):
    """A box with round upright corners and soft rims. at: middle of its underside."""
    import bmesh
    pts=[]; n=10
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    me=bpy.data.meshes.new(name); k=len(pts); vs=[(x,y,0) for x,y in pts]+[(x,y,d) for x,y in pts]; fs=[list(range(k))[::-1],[k+i for i in range(k)]]+[[i,(i+1)%k,k+(i+1)%k,k+i] for i in range(k)]
    me.from_pydata(vs,[],fs); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.location=at
    m=o.modifiers.new('b','BEVEL'); m.width=rz if rz is not None else min(d*.3,.08); m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=math.radians(50); m.harden_normals=False
    for p in me.polygons: p.use_smooth=True
    m2=o.modifiers.new('n','WEIGHTED_NORMAL'); return o
def cyl(r,d,at,name='c',v=64,bev=.02,seg=3,rot=(0,0,0),r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=d,location=at,rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r2,depth=d,location=at,rotation=rot)
    o=bpy.context.object; o.name=name
    for p in o.data.polygons: p.use_smooth=True
    if bev: m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=seg; m.limit_method='ANGLE'
    o.modifiers.new('n','WEIGHTED_NORMAL'); return o
def cutout(o,c):
    m=o.modifiers.new('cut','BOOLEAN'); m.object=c; m.operation='DIFFERENCE'; m.solver='EXACT'; c.hide_render=True; c.hide_viewport=True
    i=list(o.modifiers).index(m); bpy.context.view_layer.objects.active=o
    with bpy.context.temp_override(object=o): bpy.ops.object.modifier_move_to_index(modifier=m.name,index=0)
    return o
def plain(col,rough=.6,name='plain',**k): q=Mat(name); q.set(color=lin(col),rough=rough,**k); return q
def plastic(col,rough=.40,bump=.06,scale=1.0,seed=0,spec=.5,name='plastic'):
    """Good plastic: one color, a very fine grain, and a shine that is not the same everywhere."""
    q=Mat(name); f=q.noise(26*scale,4,.6,seed=seed+3); n=q.noise(1.3*scale,3,.5,seed=seed); q.set(color=lin(col),rough=q.math('ADD',rough-.03,q.math('MULTIPLY',n,.06)),spec=spec); q.bump(f,bump,.01); return q
# ------------------------------------------------------------ cardboard: the flap of a moving box, cut off with a knife
def card(name, W, H, seed, px=100, samples=40, m=.35, tint='#d2a873', prints=(), fold=None):
    w,h=int(W*130),int(H*130); mid=fbm(h,w,260,4,seed); fine=fbm(h,w,16,4,seed+1,sx=2.5,sy=.55); yy,xx=np.mgrid[0:h,0:w]; flute=np.sin(xx*2*np.pi/21); a=full(h,w,tint)*(1+(mid-.5)*.05+(fine-.5)*.055+flute*.016)[...,None]
    im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)); d=ImageDraw.Draw(im); INK='#96683a'
    for kind,x,y,t,s in prints:
        if kind=='t': words(d,(x*w,y*h),t,F('barlow-condensed-700',int(s*130)),INK,'mm',int(s*8))
        if kind=='up':
            k=s*130
            for ox in(-.62,.62): d.polygon([(x*w+ox*k,y*h-k*.7),(x*w+ox*k+k*.42,y*h),(x*w+ox*k-k*.42,y*h)],fill=INK); d.rectangle([x*w+ox*k-k*.16,y*h,x*w+ox*k+k*.16,y*h+k*.6],fill=INK)
            d.rectangle([x*w-k*1.25,y*h+k*.75,x*w+k*1.25,y*h+k*.87],fill=INK)
    a=lay(a,np.asarray(im).astype(float)/255,np.full((h,w),.86)); J=130; mk=Image.new('L',(w*2,h*2),0); ImageDraw.Draw(mk).rounded_rectangle([6,6,w*2-7,h*2-7],int(.10*J*2),fill=255); al=np.asarray(mk.resize((w,h),Image.LANCZOS))/255.
    dd=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))-3.; a=lay(a,full(h,w,'#ecca9b'),np.exp(-np.clip(dd,0,99)/2.6)*.55); H_=.5+flute*.06+(fine-.5)*.09+(mid-.5)*.04
    if fold: q=yy-fold*h; a=lay(a,full(h,w,'#a97f4e'),np.exp(-(q/2.6)**2)*.55); a=lay(a,full(h,w,'#e8c795'),np.exp(-((q-7)/4)**2)*.4); H_-=np.exp(-(q/6)**2)*.25
    keep(name+'_c.png',a,al); png16(name+'_h.png',H_); stage(W+2*m,H+2*m,px,samples,key=1.0,fill=.66,soft=2.2); p=np.random.default_rng(seed).random(4)*6; b_=.016
    f=lambda x,y: .08+b_*(math.sin(x*.8+p[0])*math.sin(y*.9+p[1]))+b_*.5*math.sin(x*.35+y*.4+p[2])+b_
    for i in range(4):
        o=sheet(W,H,110,70,-.028*i,f); q=Mat('card'+str(i)); c=q.image(TEX+name+'_c.png'); q.set(color=c.outputs[0] if i==0 else lin('#c49a66'),alpha=c.outputs[1],rough=.9,spec=.15)
        if i==0: hh=q.image(TEX+name+'_h.png',True); q.bump(hh.outputs[0],.4,.06)
        give(o,q)
    shoot(name)
# ------------------------------------------------------------ cassette, with see-through holes where the reels turn
def cassette(name='cassette', px=100, samples=48, col='#ece6d6', m=1.0, band='#d1392b', side=''):
    W,H=10.0,6.38; stage(W+2*m,H+2*m,px,samples,key=1.15,fill=.6,soft=2.0)
    b=rbox(W,H,.62,.28,(0,0,.0),'shell',rz=.07); wy=.18
    cutout(b,rbox(3.5,1.16,3,.30,(0,wy,-1),'w',rz=0))
    for x in(-2.12,2.12): cutout(b,cyl(.56,3,(x,wy,0),'h',bev=0))
    give(b,plastic(col,.34,seed=3)); ft=rbox(6.6,1.05,.17,.10,(0,-H/2+.56,.60),'foot',rz=.05); give(ft,plastic(col,.34,seed=4))      # raised foot at the bottom
    for x in(-2.5,-1.1,1.1,2.5): d=cyl(.16 if abs(x)>2 else .22,.05,(x,-H/2+.52,.785),'dot',bev=0); give(d,plain('#23262b',.8))
    for x,y in((-4.68,2.88),(4.68,2.88),(-4.68,-2.88),(4.68,-2.88),(0,-1.55)):
        s=cyl(.15,.06,(x,y,.635),'scr',bev=.015); give(s,plain('#b9bcbe',.3,metal=.9)); k=rbox(.20,.035,.04,.01,(x,y,.655),'k',rz=0); k.rotation_euler=(0,0,x*1.7+y); give(k,plain('#34383d',.8))
    w,h=1500,690; im=canvas(w,h,'#fbf6e8'); d=ImageDraw.Draw(im); d.rectangle([0,h*.415,w,h*.86],fill=band); d.rectangle([0,h*.885,w,h*.905],fill=band); d.rectangle([0,h*.93,w,h*.95],fill='#f0b02c')      # paper label
    for i in range(2): d.line([(w*.13,h*(.185+i*.165)),(w*.965,h*(.185+i*.165))],fill='#bcc6cb',width=3)
    words(d,(w*.066,h*.165),side,F('overpass-900',150),'#1f2937'); words(d,(w*.083,h*.64),'C-90',F('overpass-900',62),'#fff7e2'); words(d,(w*.895,h*.60),'NORMAL',F('barlow-condensed-700',46),'#fff7e2','mm',3); words(d,(w*.895,h*.68),'90 MIN',F('barlow-condensed-700',46),'#fff7e2','mm',3)
    a=np.asarray(im).astype(float)/255; fi=fbm(h,w,14,4,6); a*=(1+(fi-.5)*.025)[...,None]
    LW,LH=9.0,4.14; lx=lambda x:(x/LW+.5)*w; ly=lambda y:(.5-(y-.62)/LH)*h; mk=Image.new('L',(w,h),255); dm=ImageDraw.Draw(mk); dm.rounded_rectangle([lx(-3.05),ly(wy+.86),lx(3.05),ly(wy-.86)],int(.62*w/LW),fill=0); al=np.asarray(mk)/255.; mk=Image.new('L',(w,h),0); ImageDraw.Draw(mk).rounded_rectangle([1,1,w-2,h-2],18,fill=255); al=al*np.asarray(mk)/255.
    keep(name+'_c.png',a,al); png16(name+'_h.png',.5+(fi-.5)*.08); o=sheet(LW,LH,40,20,.632); o.location=(0,.62,0); q=Mat('label'); c=q.image(TEX+name+'_c.png'); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=.6,spec=.3); give(o,q)
    fr=rbox(6.0,1.62,.10,.80,(0,wy,.60),'fr',rz=.03); cutout(fr,rbox(3.5,1.16,3,.30,(0,wy,-1),'w2',rz=0))      # the frame around the window
    for x in(-2.12,2.12): cutout(fr,cyl(.56,3,(x,wy,0),'h2',bev=0))
    give(fr,plastic('#d6d0c0',.33,seed=8)); shoot(name)
def reel(name='reel', px=100, samples=64, big=2.35):
    """What you see through the holes: a white hub with six teeth, brown tape wound around it."""
    S=5.2; stage(S,S,px,samples,shadow=False,key=1.1,fill=.7,soft=2.0)
    t=cyl(big,.3,(0,0,.0),'wound',160,.01); q=Mat('wound'); co=q.uv().outputs['Object']; sp=q.node('SeparateXYZ'); q.link(co,sp.inputs[0]); rr=q.math('SQRT',q.math('ADD',q.math('MULTIPLY',sp.outputs[0],sp.outputs[0]),q.math('MULTIPLY',sp.outputs[1],sp.outputs[1]))); wv=q.math('SINE',q.math('MULTIPLY',rr,150)); nn=q.node('TexNoise'); nn.inputs['Scale'].default_value=1; cmb=q.node('CombineXYZ'); q.link(q.math('MULTIPLY',rr,9),cmb.inputs[0]); q.link(cmb.outputs[0],nn.inputs['Vector']); q.set(color=q.ramp(nn.outputs[0],(.3,lin('#2b1a12')),(.7,lin('#4f3322'))),rough=.28,spec=.6); q.bump(wv,.10,.01); give(t,q)
    h=cyl(1.12,.42,(0,0,.05),'hub',96,.03); cutout(h,cyl(.62,3,(0,0,0),'hole',bev=0)); give(h,plastic('#f4f0e4',.36,seed=2))
    for i in range(6): a=i*math.pi/3; k=rbox(.17,.24,.40,.03,(math.cos(a)*.52,math.sin(a)*.52,.05),'tooth',rz=.02); k.rotation_euler=(0,0,a+math.pi/2); give(k,plastic('#f4f0e4',.36,seed=5))
    g=rbox(.30,.10,.03,.02,(0,.86,.255),'mark',rz=0); give(g,plain('#d1392b',.6)); shoot(name)      # one red mark, so you can see it turn
# ------------------------------------------------------------ a key off a keyboard
def key(name, units=1.0, px=90, samples=48, col='#e9e3d2', seed=1, m=.62, tall=1.0):
    U=1.9; w=U*units-.08; h=U*tall-.08; stage(w+2*m,h+2*m,px,samples,key=1.1,fill=.62,soft=1.8); import bmesh
    me=bpy.data.meshes.new('key'); bm=bmesh.new(); rings=[(w,h,.12,0,0),(w*.995,h*.995,.13,.10,0),(w-.46,h-.44,.17,.78,.05),(w-.56,h-.54,.17,.86,.05)]; vv=[]; n=7
    for W_,H_,r,z,oy in rings:
        pts=[]
        for cx,cy,a0 in((W_/2-r,H_/2-r,0),(-W_/2+r,H_/2-r,90),(-W_/2+r,-H_/2+r,180),(W_/2-r,-H_/2+r,270)):
            for i in range(n+1): a=math.radians(a0+90*i/n); pts.append(bm.verts.new((cx+r*math.cos(a),cy+r*math.sin(a)+oy,z)))
        vv.append(pts)
    k=len(vv[0])
    for a,b in zip(vv,vv[1:]):
        for i in range(k): bm.faces.new((a[i],a[(i+1)%k],b[(i+1)%k],b[i]))
    top=vv[-1]; inner=top      # a scooped top
    for s in(.82,.6,.36,.14):
        ring=[bm.verts.new((v.co.x*s,(v.co.y-.05)*s+.05,.86-.085*(1-s**2))) for v in top]
        for i in range(k): bm.faces.new((inner[i],inner[(i+1)%k],ring[(i+1)%k],ring[i]))
        inner=ring
    bm.faces.new(inner); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('key',me); bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=True
    m_=o.modifiers.new('s','SUBSURF'); m_.levels=m_.render_levels=2; give(o,plastic(col,.40,.08,seed=seed)); shoot(name)
# ------------------------------------------------------------ a blank road sign
def sign(name, W, H, col='#17694a', px=100, samples=48, seed=1, line='#f3f0e4', m=.3, r=.35):
    w,h=int(W*130),int(H*130); im=canvas(w,h,col); d=ImageDraw.Draw(im); g=int(.13*130); d.rounded_rectangle([g,g,w-g,h-g],int(r*130),outline=line,width=int(.085*130)); S=2; mk=Image.new('L',(w*S,h*S),0); ImageDraw.Draw(mk).rounded_rectangle([3,3,w*S-3,h*S-3],int((r+.1)*130*S),fill=255); al=np.asarray(mk.resize((w,h),Image.LANCZOS))/255.
    bx=.55/W; stage(W+2*m,H+2*m,px,samples,key=1.15,fill=.60,soft=2.0); plate(name,im,al,W,(0,0),0,.10,seed,bend=.010)
    for i,x in enumerate((bx,1-bx)): bolt((x-.5)*W,0,.13,.10,i+seed)
    shoot(name)
# ------------------------------------------------------------ the brown ribbon pulled out of a cassette
def ribbon(name='ribbon', L=12.0, B=1.0, px=100, seed=3, samples=48, m=.3):
    stage(L+2*m,B+2*m+.2,px,samples,key=1.3,fill=.8,soft=2.6); r=np.random.default_rng(seed); p=r.random(6)*6
    def fn(x,y):
        e=max(0,abs(x)/(L/2)-.93)/.07; return (0,.05*math.sin(x*.45+p[0])+(.16*e*e*(1 if x>0 else -1)),.05+.02*math.sin(x*1.3+p[1])+.28*e**2+y*.05*math.sin(x*.8+p[2]))
    o=sheet(L,B,300,12,0,fn); q=Mat('rib'); n=q.noise(1.2,5,stretch=(.5,6,1),seed=1); f=q.noise(3,4,stretch=(.3,40,1),seed=2); q.set(color=q.ramp(n,(.3,lin('#1d1410')),(.75,lin('#33251e'))),rough=.26,spec=.6); q.bump(f,.08,.01); give(o,q); shoot(name)
# ------------------------------------------------------------ paper: dry, flat, folded once at most
def paper(name, W, H, kind='pad', px=100, seed=1, samples=40, m=.3):
    J=130; w,h=int(W*J),int(H*J); base={'pad':'#ffe98c','note':'#fbf9f1','receipt':'#faf9f5','napkin':'#fbf8ef','post':'#fbf4e2'}[kind]; im=canvas(w,h,base); d=ImageDraw.Draw(im); al=np.ones((h,w)); yy,xx=np.mgrid[0:h,0:w]
    if kind=='pad':
        for y in np.arange(1.02,H,.52): d.line([(0,y*J),(w,y*J)],fill='#a8c1cf',width=2)
        for x in(.86,.92): d.line([(x*J,0),(x*J,h)],fill='#e08a7c',width=2)
    if kind=='note':
        for y in np.arange(.9,H,.50): d.line([(0,y*J),(w,y*J)],fill='#a9cbe4',width=2)
        d.line([(.95*J,0),(.95*J,h)],fill='#ee9a92',width=2)
        for y in(.13,.5,.87): al*=step(.115*J,.135*J,np.hypot(xx-.42*J,yy-y*h))
    if kind=='post':
        C='#8d99a3'; d.line([(w*.52,h*.12),(w*.52,h*.90)],fill=C,width=3)
        for i in range(4): d.line([(w*.57,h*(.46+i*.12)),(w*.94,h*(.46+i*.12))],fill=C,width=2)
        x0,y0,x1,y1=w*.82,h*.07,w*.945,h*.33; d.rectangle([x0,y0,x1,y1],fill='#ffffff',outline='#c9cfd3',width=2); d.rectangle([x0+9,y0+9,x1-9,y1-9],fill='#7fbfd0'); d.polygon([(x0+9,y1-9),(x0+(x1-x0)*.40,y0+(y1-y0)*.34),(x0+(x1-x0)*.72,y1-9)],fill='#3f6f7c'); d.polygon([(x0+(x1-x0)*.42,y1-9),(x0+(x1-x0)*.74,y0+(y1-y0)*.52),(x1-9,y1-(y1-y0)*.22),(x1-9,y1-9)],fill='#2f7a55')      # a stamp with a mountain on it
    a=np.asarray(im).astype(float)/255; mi=fbm(h,w,420,3,seed); fi=fbm(h,w,9,3,seed+1); a*=(1+(mi-.5)*.030+(fi-.5)*.022)[...,None]; top=np.zeros(w)+2.; bot=np.zeros(w)+2.
    if kind=='receipt': z=np.abs(((np.arange(w)/w*34)%1)-.5)*2*.075*J; top=z+2; bot=z+2      # torn off on the teeth of the till
    if kind=='pad': top=2.+np.abs(np.sin(np.arange(w)*2*np.pi/9.))*3.5      # torn off along the little holes
    dd=np.minimum(np.minimum(yy-top[None,:],h-yy-bot[None,:]),np.minimum(xx,w-xx)-2.); al*=step(0,2,dd); H_=np.full((h,w),.5)+(fi-.5)*.07
    if kind=='napkin':      # two pressed lines and little diamonds along the rim
        e=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))/J
        for e0 in(.30,.62): H_-=np.exp(-((e-e0)/.018)**2)*.42; a*=(1-np.exp(-((e-e0)/.020)**2)*.05)[...,None]
        q=np.abs((xx/J*5)%1-.5)+np.abs((yy/J*5)%1-.5); k=step(.30,.20,q)*step(.34,.37,e)*step(.58,.55,e); H_-=k*.30; a*=(1-k*.035)[...,None]
    folds={'pad':[],'note':[('h',.5)],'receipt':[('h',.5)],'napkin':[('h',.5),('v',.5)],'post':[]}[kind]
    for k,f in folds: q=(yy-f*h) if k=='h' else (xx-f*w); a=lay(a,full(h,w,'#c9c2b0'),np.exp(-(q/1.8)**2)*.40); a=lay(a,full(h,w,'#ffffff'),np.exp(-((q-5)/4)**2)*.45)
    keep(name+'_c.png',a,al); png16(name+'_h.png',H_); stage(W+2*m,H+2*m,px,samples,key=1.0,fill=.72,soft=2.2); p=np.random.default_rng(seed).random(4)*6
    def fn(x,y):
        z=.03+.012*math.sin(x*1.1+p[0])*math.sin(y*1.3+p[1])+.012
        for k,f in folds: t=abs(y-(.5-f)*H) if k=='h' else abs(x-(f-.5)*W); z+=.09*math.exp(-t/.45)*(.9 if k=='h' else .6)
        if kind!='napkin': z+=.45*max(0,x/(W/2)-.70)*max(0,-y/(H/2)-.70)*6      # one corner lifts a little
        return z
    o=sheet(W,H,110,130,0,fn); q=Mat('paper'); c=q.image(TEX+name+'_c.png'); hh=q.image(TEX+name+'_h.png',True); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=.8,spec=.2); q.bump(hh.outputs[0],.25 if kind!='napkin' else .6,.03); give(o,q); shoot(name)
T3={'cassette':cassette,'reel':reel,'key1':lambda:key('key1',1),'sign1':lambda:sign('sign1',7.2,1.75,seed=3),'signy':lambda:sign('signy',5.2,1.6,'#ffc62e',seed=8,line='#1c1f24'),'ribbon':ribbon,
 'card1':lambda:card('card1',7.0,4.4,3,prints=[('up',.88,.74,'',.36)]),'card2':lambda:card('card2',11,7.4,5,prints=[('t',.5,.945,'KEEP DRY',.36)]),'card3':lambda:card('card3',5.6,7.2,9),'strip':lambda:card('strip',8.2,1.7,12),
 'pad':lambda:paper('pad',6.4,8.6,'pad',seed=2),'note':lambda:paper('note',6.6,6.2,'note',seed=4),'receipt':lambda:paper('receipt',3.6,8.2,'receipt',seed=6),'napkin':lambda:paper('napkin',5.6,5.6,'napkin',seed=8),'post':lambda:paper('post',8.4,5.4,'post',seed=10)}
if __name__=='__main__':
    for a in sys.argv[1:]: T3[a]()
