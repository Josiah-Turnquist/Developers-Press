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
def plastic(col,rough=.42,grime=.5,bump=.12,scale=1.0,seed=0,spec=.5,name='plastic',dark='#3a2f22'):
    q=Mat(name); n=q.noise(2.2*scale,8,.62,seed=seed); f=q.noise(26*scale,4,.6,seed=seed+3); d=q.ramp(n,(.44,0),(.74,1)); c=q.mix(q.math('MULTIPLY',d,grime),lin(col),lin(dark)); q.set(color=c,rough=q.math('ADD',rough,q.math('MULTIPLY',d,.25)),spec=spec); q.bump(f,bump,.01); return q
# ------------------------------------------------------------ cardboard, torn along two sides
def card(name, W, H, seed, px=100, torn='rb', samples=40, m=.35, tint='#b48f60', prints=(), dark=False, chew=None):
    w,h=int(W*130),int(H*130); r=np.random.default_rng(seed); mid=fbm(h,w,150,6,seed); fine=fbm(h,w,16,4,seed+1,sx=2.5,sy=.55); big=fbm(h,w,520,4,seed+2); yy,xx=np.mgrid[0:h,0:w]; flute=np.sin(xx*2*np.pi/21); a=np.ones((h,w,3))*rgb(tint); a*=(1+(mid-.5)*.16+(big-.5)*.18+(fine-.5)*.10+flute*.020)[...,None]
    im=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)); d=ImageDraw.Draw(im)
    for kind,x,y,t,s in prints:
        if kind=='t': words(d,(x*w,y*h),t,F('barlow-condensed-700',int(s*130)),'#7d5a34','mm',int(s*8))
        if kind=='up':
            k=s*130
            for ox in(-.62,.62): d.polygon([(x*w+ox*k,y*h-k*.7),(x*w+ox*k+k*.42,y*h),(x*w+ox*k-k*.42,y*h)],fill='#7d5a34'); d.rectangle([x*w+ox*k-k*.16,y*h,x*w+ox*k+k*.16,y*h+k*.6],fill='#7d5a34')
            d.rectangle([x*w-k*1.25,y*h+k*.75,x*w+k*1.25,y*h+k*.87],fill='#7d5a34')
    b=np.asarray(im).astype(float)/255; keep=.55+.45*step(.30,.62,fbm(h,w,60,5,seed+4)); a=lay(a,b,keep)
    # edges: cut with a knife, or torn so the inner paper shows
    J=130; inset=.03*J
    def edge(k,ln,amp,sd): 
        rr=np.random.default_rng(sd); return np.interp(np.arange(ln),np.linspace(0,ln,max(3,int(ln/95))),rr.random(max(3,int(ln/95)))*amp)+np.interp(np.arange(ln),np.linspace(0,ln,max(4,int(ln/17))),rr.random(max(4,int(ln/17)))*amp*.32)+rr.random(ln)*amp*.05
    T={k:edge(k,w if k in 'tb' else h,(.34*J if k in torn else .045*J),seed+20+i) for i,k in enumerate('tblr')}
    dT,dB,dL,dR=yy-T['t'][None,:]-inset,(h-yy)-T['b'][None,:]-inset,xx-T['l'][:,None]-inset,(w-xx)-T['r'][:,None]-inset; dd=np.minimum(np.minimum(dT,dB),np.minimum(dL,dR))
    if chew:
        for cx,cy,cr in chew: dd=np.minimum(dd,np.hypot(xx-cx*w,yy-cy*h)-cr*J+(fine-.5)*8)
    al=step(-1,1.2,dd); inner=np.zeros((h,w))
    for k,dk in(('t',dT),('b',dB),('l',dL),('r',dR)):
        if k in torn: ww=(.10+.16*fbm(h,w,46,4,seed+30))*J; inner=np.maximum(inner,step(ww+3,ww-3,dk))
    if chew: inner=np.maximum(inner,step(10,4,dd))
    ln=np.ones((h,w,3))*rgb('#cda979'); ln*=(1+flute*.16+(fine-.5)*.18)[...,None]; a=lay(a,ln,inner); a=lay(a,np.ones_like(a)*rgb('#6a4a2a'),np.exp(-np.abs(dd)/3.0)*.35)
    st=step(.60,.86,fbm(h,w,330,5,seed+8)); rim=np.exp(-((fbm(h,w,330,5,seed+8)-.62)/.012)**2); a=lay(a,np.ones_like(a)*rgb('#7a5730'),np.clip(st*.18+rim*.34,0,1)); sc=scratches(h,w,int(W*H*.7),seed+9,.08,(1,2)); a=lay(a,np.ones_like(a)*rgb('#e0c59b'),sc*.35)
    crease=np.zeros((h,w),np.uint8)
    for _ in range(max(1,int(W/6))): x=r.random()*w; cv2.line(crease,(int(x),0),(int(x+r.normal(0,30)),h),200,2,cv2.LINE_AA)
    cr=cv2.GaussianBlur(crease/255.,(0,0),2.2)*2; a=lay(a,np.ones_like(a)*rgb('#7c5a34'),np.clip(cr*.30,0,1)); H_=.5+flute*.075+(fine-.5)*.12-inner*.20-cr*.22+(mid-.5)*.10
    cv2.imwrite(TEX+name+'_c.png',np.dstack([np.clip(a,0,1)[...,::-1]*255,al*255]).astype(np.uint8)); png16(name+'_h.png',H_); stage(W+2*m,H+2*m,px,samples,key=1.0,fill=.60,soft=2.2); p=r.random(4)*6; b_=.035
    f=lambda x,y: .08+b_*(math.sin(x*.8+p[0])*math.sin(y*.9+p[1]))+b_*.5*math.sin(x*.35+y*.4+p[2])+b_
    for i in range(4):
        o=sheet(W,H,110,70,-.028*i,f); q=Mat('card'+str(i)); c=q.image(TEX+name+'_c.png'); q.set(color=c.outputs[0] if i==0 else lin('#a78253'),alpha=c.outputs[1],rough=.9,spec=.15)
        if i==0: hh=q.image(TEX+name+'_h.png',True); q.bump(hh.outputs[0],.5,.06)
        give(o,q)
    shoot(name)
# ------------------------------------------------------------ cassette, with see-through holes where the reels turn
def cassette(name='cassette', px=100, samples=48, col='#d8d0ba', m=1.0, band='#a5372a', side=''):
    W,H=10.0,6.38; stage(W+2*m,H+2*m,px,samples,key=1.15,fill=.6,soft=2.0); 
    b=rbox(W,H,.62,.28,(0,0,.0),'shell',rz=.07); win=(3.7,1.45); wy=.18
    cutout(b,rbox(3.5,1.16,3,.30,(0,wy,-1),'w',rz=0)); 
    for x in(-2.12,2.12): cutout(b,cyl(.56,3,(x,wy,0),'h',bev=0))
    give(b,plastic(col,.38,.42,seed=3))
    # raised foot at the bottom
    ft=rbox(6.6,1.05,.17,.10,(0,-H/2+.56,.60),'foot',rz=.05); give(ft,plastic(col,.38,.5,seed=4))
    for x in(-2.5,-1.1,1.1,2.5): d=cyl(.16 if abs(x)>2 else .22,.05,(x,-H/2+.52,.785),'dot',bev=0); q=Mat('d'); q.set(color=lin('#1a1712'),rough=.8); give(d,q)
    for x,y in((-4.68,2.88),(4.68,2.88),(-4.68,-2.88),(4.68,-2.88),(0,-1.55)):
        s=cyl(.15,.06,(x,y,.635),'scr',bev=.015); q=Mat('s'); q.set(color=lin('#8b8272'),metal=.9,rough=.4); give(s,q); k=rbox(.20,.035,.04,.01,(x,y,.655),'k',rz=0); k.rotation_euler=(0,0,x*1.7+y); q=Mat('k'); q.set(color=lin('#2a2218'),rough=.8); give(k,q)
    # paper label
    w,h=1500,690; im=canvas(w,h,'#e9dfc6'); d=ImageDraw.Draw(im); d.rectangle([0,h*.415,w,h*.86],fill=band); d.rectangle([0,h*.885,w,h*.905],fill=band); d.rectangle([0,h*.93,w,h*.95],fill='#c98a2c')
    for i in range(2): d.line([(w*.13,h*(.185+i*.165)),(w*.965,h*(.185+i*.165))],fill='#b9ab8c',width=3)
    words(d,(w*.066,h*.165),side,F('overpass-900',150),'#26221c'); words(d,(w*.083,h*.64),'C-90',F('overpass-900',62),'#efe4ca'); words(d,(w*.895,h*.60),'NORMAL',F('barlow-condensed-700',46),'#efe4ca','mm',3); words(d,(w*.895,h*.68),'90 MIN',F('barlow-condensed-700',46),'#efe4ca','mm',3)
    a=np.asarray(im).astype(float)/255; mi=fbm(h,w,200,6,5); fi=fbm(h,w,14,4,6); a*=(1+(mi-.5)*.12+(fi-.5)*.05)[...,None]; yy,xx=np.mgrid[0:h,0:w]; ed=np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy)); a=lay(a,np.ones_like(a)*rgb('#a58856'),np.clip(np.exp(-ed/26)*.5+step(.60,.9,mi)*.35,0,1)); sc=scratches(h,w,60,9,.1,(1,3)); a=lay(a,np.ones_like(a)*rgb('#efe6d2'),sc*.5)
    LW,LH=9.0,4.14; lx=lambda x:(x/LW+.5)*w; ly=lambda y:(.5-(y-.62)/LH)*h; mk=Image.new('L',(w,h),255); dm=ImageDraw.Draw(mk); dm.rounded_rectangle([lx(-3.05),ly(wy+.86),lx(3.05),ly(wy-.86)],int(.62*w/LW),fill=0); al=np.asarray(mk)/255.; rim=cv2.GaussianBlur(1-al,(0,0),4)*al; a=lay(a,np.ones_like(a)*rgb('#5b4a34'),np.clip(rim*.6,0,1)); cor=cut(w,h,[(.012,.0,.0),(.988,.0,.0),(1,.02,.0),(1,.98,.0),(.93,1.0,2.4),(.60,.985,2.2),(.012,1,.0),(0,.98,.0),(0,.02,.0)],4,2.4,16)
    cv2.imwrite(TEX+name+'_c.png',np.dstack([np.clip(a,0,1)[...,::-1]*255,al*cor*255]).astype(np.uint8)); png16(name+'_h.png',.5+(fi-.5)*.12+(mi-.5)*.2); o=sheet(LW,LH,40,20,.632); o.location=(0,.62,0); q=Mat('label'); c=q.image(TEX+name+'_c.png'); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=.8,spec=.2); hh=q.image(TEX+name+'_h.png',True); q.bump(hh.outputs[0],.3,.03); give(o,q)
    # the frame around the window
    fr=rbox(6.0,1.62,.10,.80,(0,wy,.60),'fr',rz=.03); cutout(fr,rbox(3.5,1.16,3,.30,(0,wy,-1),'w2',rz=0))
    for x in(-2.12,2.12): cutout(fr,cyl(.56,3,(x,wy,0),'h2',bev=0))
    give(fr,plastic('#bcb39b',.35,.5,seed=8)); shoot(name)
def reel(name='reel', px=100, samples=64, big=2.35):
    """What you see through the holes: a white hub with six teeth, brown tape wound around it."""
    S=5.2; stage(S,S,px,samples,shadow=False,key=1.1,fill=.7,soft=2.0)
    t=cyl(big,.3,(0,0,.0),'wound',160,.01); q=Mat('wound'); co=q.uv().outputs['Object']; sp=q.node('SeparateXYZ'); q.link(co,sp.inputs[0]); rr=q.math('SQRT',q.math('ADD',q.math('MULTIPLY',sp.outputs[0],sp.outputs[0]),q.math('MULTIPLY',sp.outputs[1],sp.outputs[1]))); wv=q.math('SINE',q.math('MULTIPLY',rr,150)); n=q.noise(1.3,4); nn=q.node('TexNoise'); nn.inputs['Scale'].default_value=1; cmb=q.node('CombineXYZ'); q.link(q.math('MULTIPLY',rr,9),cmb.inputs[0]); q.link(cmb.outputs[0],nn.inputs['Vector']); q.set(color=q.ramp(nn.outputs[0],(.3,lin('#2a1a10')),(.7,lin('#53351f'))),rough=.32,spec=.6); q.bump(wv,.10,.01); give(t,q)
    h=cyl(1.12,.42,(0,0,.05),'hub',96,.03); cutout(h,cyl(.62,3,(0,0,0),'hole',bev=0)); give(h,plastic('#e4dcc6',.4,.4,seed=2))
    for i in range(6): a=i*math.pi/3; k=rbox(.17,.24,.40,.03,(math.cos(a)*.52,math.sin(a)*.52,.05),'tooth',rz=.02); k.rotation_euler=(0,0,a+math.pi/2); give(k,plastic('#e4dcc6',.4,.4,seed=5))
    g=rbox(.30,.10,.03,.02,(0,.86,.255),'mark',rz=0); q=Mat('mark'); q.set(color=lin('#a5372a'),rough=.6); give(g,q)      # one red mark, so you can see it turn
    shoot(name)
# ------------------------------------------------------------ keys from an old keyboard
def key(name, units=1.0, px=90, samples=48, col='#cfc5aa', seed=1, m=.62, tall=1.0, press=False):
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
    # a scooped top
    top=vv[-1]; W_,H_=rings[-1][:2]; inner=top
    for s in(.82,.6,.36,.14): 
        ring=[bm.verts.new((v.co.x*s,(v.co.y-.05)*s+.05,.86-.085*(1-s**2))) for v in top]
        for i in range(k): bm.faces.new((inner[i],inner[(i+1)%k],ring[(i+1)%k],ring[i]))
        inner=ring
    bm.faces.new(inner); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('key',me); bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=True
    m_=o.modifiers.new('s','SUBSURF'); m_.levels=m_.render_levels=2
    q=Mat('key'); n1=q.noise(1.6,8,.65,seed=seed); n2=q.noise(40,3,.6,seed=seed+1); sp=q.node('SeparateXYZ'); q.link(q.uv().outputs['Object'],sp.inputs[0]); side=q.ramp(sp.outputs[2],(.0,1),(.62,.45),(.78,0)); g=q.math('ADD',q.math('MULTIPLY',side,.62),q.math('MULTIPLY',q.ramp(n1,(.5,0),(.8,1)),.42)); c=q.mix(q.math('MULTIPLY',g,.80,True),lin(col),lin('#5e4a30')); shine=q.ramp(n1,(.3,.30),(.7,.52)); q.set(color=c,rough=shine,spec=.5); q.bump(n2,.10,.008); give(o,q); shoot(name)
# ------------------------------------------------------------ a blank road sign
def sign(name, W, H, col='#1d5a41', px=100, samples=48, seed=1, line='#e6e2d3', m=.3, holes=True, rust=.42, fade=.34, r=.35, bolts=True):
    w,h=int(W*130),int(H*130); im=canvas(w,h,col); d=ImageDraw.Draw(im); g=int(.13*130); d.rounded_rectangle([g,g,w-g,h-g],int(r*130),outline=line,width=int(.085*130)); S=2; mk=Image.new('L',(w*S,h*S),0); ImageDraw.Draw(mk).rounded_rectangle([3,3,w*S-3,h*S-3],int((r+.1)*130*S),fill=255); al=np.asarray(mk.resize((w,h),Image.LANCZOS))/255.
    bx=.55/W; B=[(bx,.5,14),(1-bx,.5,14)] if H<1.9 else [(.5,.30/H,14),(.5,1-.30/H,14)]; r_=np.random.default_rng(seed); hs=[(r_.uniform(.70,.92),r_.uniform(.2,.35),11),(r_.uniform(.05,.12),r_.uniform(.72,.84),9)] if holes else []
    stage(W+2*m,H+2*m,px,samples,key=1.15,fill=.56,soft=2.0); plate(name,im,al,W,(0,0),0,.10,seed,bend=.022,wearing=dict(rust=rust,fade=fade,dirt=.36,holes=hs,bolts=B if bolts else [],sc=int(30+W*6)))
    if bolts:
        for i,(x,y,_) in enumerate(B): bolt((x-.5)*W,(.5-y)*H,.13,.10,i+seed)
    shoot(name)
# ------------------------------------------------------------ the brown ribbon pulled out of a cassette
def ribbon(name='ribbon', L=12.0, B=1.0, px=100, seed=3, samples=48, m=.3):
    stage(L+2*m,B+2*m+.2,px,samples,key=1.3,fill=.8,soft=2.6); r=np.random.default_rng(seed); p=r.random(6)*6
    def fn(x,y):
        e=max(0,abs(x)/(L/2)-.93)/.07; return (0,.05*math.sin(x*.45+p[0])+(.16*e*e*(1 if x>0 else -1)),.05+.02*math.sin(x*1.3+p[1])+.28*e**2+y*.05*math.sin(x*.8+p[2]))
    o=sheet(L,B,300,12,0,fn); q=Mat('rib'); n=q.noise(1.2,5,stretch=(.5,6,1),seed=1); f=q.noise(3,4,stretch=(.3,40,1),seed=2); q.set(color=q.ramp(n,(.3,lin('#1b120c')),(.75,lin('#33221a'))),rough=.30,spec=.55); q.bump(f,.10,.01); give(o,q); shoot(name)
# ------------------------------------------------------------ paper
def paper(name, W, H, kind='pad', px=100, seed=1, samples=40, m=.3):
    w,h=int(W*130),int(H*130); base={'pad':'#e7d48f','note':'#e8e0cb','receipt':'#ece7da','napkin':'#e6ddca','post':'#e9dcc0'}[kind]; im=canvas(w,h,base); d=ImageDraw.Draw(im); J=130
    if kind=='pad':
        for y in np.arange(1.02,H,.52): d.line([(0,y*J),(w,y*J)],fill='#a9b4b0',width=2)
        for x in(.86,.92): d.line([(x*J,0),(x*J,h)],fill='#c98877',width=2)
    if kind=='note':
        for y in np.arange(.9,H,.50): d.line([(0,y*J),(w,y*J)],fill='#a9bccb',width=2)
        d.line([(.95*J,0),(.95*J,h)],fill='#d59a90',width=2)
    if kind=='post':
        d.line([(w*.52,h*.12),(w*.52,h*.90)],fill='#8f7a5c',width=3)
        for i in range(4): d.line([(w*.57,h*(.46+i*.12)),(w*.94,h*(.46+i*.12))],fill='#8f7a5c',width=2)
        d.rectangle([w*.84,h*.08,w*.95,h*.30],outline='#8f7a5c',width=3)
    a=np.asarray(im).astype(float)/255; mi=fbm(h,w,260,6,seed); fi=fbm(h,w,9,3,seed+1); yy,xx=np.mgrid[0:h,0:w]; a*=(1+(mi-.5)*.14+(fi-.5)*.05)[...,None]; r=np.random.default_rng(seed)
    def e(ln,amp,sd): rr=np.random.default_rng(sd); k=max(4,int(ln/14)); return np.interp(np.arange(ln),np.linspace(0,ln,k),rr.random(k)*amp)+rr.random(ln)*amp*.12
    top=e(w,.16*J if kind in('pad','note','receipt') else 3,seed+2); bot=e(w,3 if kind!='receipt' else .10*J,seed+3); lf=e(h,3,seed+4); rt=e(h,3 if kind!='note' else .10*J,seed+5); dd=np.minimum(np.minimum(yy-top[None,:],h-yy-bot[None,:]),np.minimum(xx-lf[:,None],w-xx-rt[:,None])); al=step(0,2,dd)
    a=lay(a,np.ones_like(a)*rgb('#f4eede'),np.exp(-np.clip(dd,0,99)/5)*.6); st=fbm(h,w,360,5,seed+8); a=lay(a,np.ones_like(a)*rgb('#a98651'),np.clip(step(.62,.9,st)*.25+np.exp(-((st-.63)/.010)**2)*.40,0,1)); a=lay(a,np.ones_like(a)*rgb('#b59663'),np.clip(np.exp(-np.clip(dd,0,999)/90)*.32,0,1)); H_=np.full((h,w),.5)+(fi-.5)*.10
    folds=[('h',.5)] if kind!='receipt' else [('h',.33),('h',.68)]; folds+=[('v',.5)] if kind in('note','pad') else []
    for k,f in folds: q=(yy-f*h) if k=='h' else (xx-f*w); q=q+(mi-.5)*10; a=lay(a,np.ones_like(a)*rgb('#8f7244'),np.exp(-(q/2.2)**2)*.45); a=lay(a,np.ones_like(a)*rgb('#fbf5e4'),np.exp(-((q-5)/4)**2)*.35)
    cv2.imwrite(TEX+name+'_c.png',np.dstack([np.clip(a,0,1)[...,::-1]*255,al*255]).astype(np.uint8)); png16(name+'_h.png',H_); stage(W+2*m,H+2*m,px,samples,key=1.0,fill=.66,soft=2.2); p=r.random(4)*6
    def fn(x,y):
        z=.03+.02*math.sin(x*1.1+p[0])*math.sin(y*1.3+p[1])+.02
        for k,f in folds: t=abs(y-(.5-f)*H) if k=='h' else abs(x-(f-.5)*W); z+=.10*math.exp(-t/.45)*(.9 if k=='h' else .6)
        cx,cy=abs(x)/(W/2),abs(y)/(H/2); z+=.22*max(0,cx-.82)*max(0,cy-.78)*25*.25; return z
    o=sheet(W,H,110,130,0,fn); q=Mat('paper'); c=q.image(TEX+name+'_c.png'); hh=q.image(TEX+name+'_h.png',True); q.set(color=c.outputs[0],alpha=c.outputs[1],rough=.85,spec=.2); q.bump(hh.outputs[0],.25,.03); give(o,q); shoot(name)
T3={'cassette':cassette,'cassette2':lambda:cassette('cassette2',col='#3a3a37',band='#c98a2c',side='B'),'reel':reel,'reel2':lambda:reel('reel2',big=1.55),
 'key1':lambda:key('key1',1),'key15':lambda:key('key15',1.6,seed=4),'key25':lambda:key('key25',2.4,seed=7),'space':lambda:key('space',5.2,seed=9),'keyr':lambda:key('keyr',1,col='#b5432f',seed=11),
 'sign1':lambda:sign('sign1',7.2,1.75,seed=3),'sign2':lambda:sign('sign2',5.2,1.75,seed=6),'signy':lambda:sign('signy',5.2,1.6,'#cf9a1f',seed=8,line='#1c1a16'),
 'ribbon':ribbon,'card1':lambda:card('card1',7.0,4.4,3,torn='rb',prints=[('up',.86,.70,'',.42)]),'card2':lambda:card('card2',11,7.4,5,torn='tr',prints=[('t',.5,.93,'KEEP DRY',.44)]),'card3':lambda:card('card3',5.6,7.2,9,torn='b',prints=[('t',.72,.90,'FRAGILE',.40)]),'strip':lambda:card('strip',8.2,1.7,12,torn='rl'),
 'pad':lambda:paper('pad',6.4,8.6,'pad',seed=2),'note':lambda:paper('note',6.6,6.2,'note',seed=4),'receipt':lambda:paper('receipt',3.6,8.2,'receipt',seed=6),'napkin':lambda:paper('napkin',5.6,5.6,'napkin',seed=8),'post':lambda:paper('post',8.4,5.4,'post',seed=10)}
if __name__=='__main__':
    for a in sys.argv[1:]: T3[a]()
