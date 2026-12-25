"""The big pieces: the utility pole, his sign, the tape deck, gauges, caps, and the things you carry."""
import sys; from cardboard import *
def lathe(pts, at=(0,0,0), seg=96, rot=(0,0,0), name='lathe', smooth=True):
    """Turn a side view into a round thing. pts: (radius, height) from the bottom up."""
    me=bpy.data.meshes.new(name); vs=[]; fs=[]; n=len(pts)
    for i in range(seg):
        a=2*math.pi*i/seg; vs+=[(r*math.cos(a),r*math.sin(a),z) for r,z in pts]
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1): fs.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me.from_pydata(vs,[],fs); me.validate(); u=me.uv_layers.new(name='UVMap'); H=pts[-1][1]-pts[0][1] or 1
    for p in me.polygons:
        p.use_smooth=smooth; ii=[me.loops[l].vertex_index//n for l in p.loop_indices]; wrap=max(ii)==seg-1 and min(ii)==0
        for l in p.loop_indices: v=me.loops[l].vertex_index; i=v//n; u.data[l].uv=((1 if wrap and i==0 else i/seg),(me.vertices[v].co.z-pts[0][1])/H)
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.location=at; o.rotation_euler=rot
    import bmesh
    b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free(); return o
def glass(col, name='glass', rough=.04, ior=1.45, dens=0):
    q=Mat(name); q.set(color=lin(col),rough=rough,trans=1.0,ior=ior,spec=.5); return q
def metal(col, rough=.30, seed=0, scale=1.0, bump=.05, name='metal'):
    q=Mat(name); f=q.noise(22*scale,4,.6,seed=seed+3); n=q.noise(1.6*scale,4,.5,seed=seed); q.set(color=lin(col),metal=.9,rough=q.math('ADD',rough-.04,q.math('MULTIPLY',n,.10))); q.bump(f,bump,.01); return q
def wood(col='#b79f7d', dark='#7d6346', seed=0, along='y', scale=1.0, name='wood', rough=.72):
    q=Mat(name); st=(9*scale,.55*scale,9*scale) if along=='y' else (.55*scale,9*scale,9*scale); a=q.noise(1.3,8,.58,stretch=st,seed=seed,distort=.5); b=q.noise(3.6,4,.55,stretch=st,seed=seed+1); c=q.ramp(a,(.26,lin(dark)),(.46,q_mid(col,dark)),(.68,lin(col))); line=q.ramp(b,(.315,1),(.35,0)); c=q.mix(q.math('MULTIPLY',line,.40),c,lin('#57422d')); q.set(color=c,rough=rough,spec=.25); q.bump(q.math('SUBTRACT',a,q.math('MULTIPLY',line,.25)),.45,.05); return q
def q_mid(a,b): A,B=lin(a),lin(b); return tuple((x+y)/2 for x,y in zip(A,B))
def staple(x,y,z,a,s=.16): wire([(x-math.cos(a)*s,y-math.sin(a)*s,z-.04),(x-math.cos(a)*s,y-math.sin(a)*s,z+.03),(x+math.cos(a)*s,y+math.sin(a)*s,z+.03),(x+math.cos(a)*s,y+math.sin(a)*s,z-.04)],.017,'#c3c8cb')
def nail(x,y,z,r=.075): o=lathe([(0,.05),(r*.7,.05),(r,.035),(r,.01),(0,0)][::-1],(x,y,z),24); give(o,zinc())
def turn(o,a=0,b=0,c=0): o.rotation_euler=(a,b,c); return o
# ------------------------------------------------------------ the pole, and what people hung on it the week before
def flyer(k,w,h):
    """0: the county fair. 1: a lost cat, with phone numbers to tear off. 2: a tin sign of the power company."""
    f=lambda n,s: F(n,int(s*h)); im=canvas(w,h,('#fff3cf','#ffffff','#ffc62e')[k]); d=ImageDraw.Draw(im); mk=Image.new('L',(w,h),255); m=ImageDraw.Draw(mk)
    if k==0:
        d.rectangle([0,0,w,h*.52],fill='#4ba3b7'); d.ellipse([w*.30,h*.12,w*.70,h*.12+w*.40],fill='#ffc62e'); d.polygon([(0,h*.40),(w*.28,h*.24),(w*.52,h*.41),(w*.76,h*.28),(w,h*.40),(w,h*.56),(0,h*.56)],fill='#2c7a57'); d.rectangle([0,h*.49,w,h*.56],fill='#1f5b41')
        for x in(.30,.44,.58): d.ellipse([w*x,h*.425,w*(x+.115),h*.495],fill='#fffaf0'); d.ellipse([w*(x+.09),h*.43,w*(x+.145),h*.47],fill='#23262b')
        words(d,(w/2,h*.655),'COUNTY FAIR',f('overpass-900',.108),'#c8231c'); words(d,(w/2,h*.775),'SHEEPDOG TRIALS',f('barlow-condensed-700',.092),'#1f3a6b'); words(d,(w/2,h*.885),'SEPT 18 TO 20',f('barlow-condensed-700',.092),'#1f3a6b')
    if k==1:
        words(d,(w/2,h*.12),'LOST CAT',f('overpass-900',.155),'#c8231c'); d.rectangle([w*.17,h*.22,w*.83,h*.58],fill='#dfe8ea'); d.ellipse([w*.34,h*.30,w*.66,h*.56],fill='#e08a2e'); d.polygon([(w*.355,h*.36),(w*.38,h*.24),(w*.47,h*.315)],fill='#e08a2e'); d.polygon([(w*.645,h*.36),(w*.62,h*.24),(w*.53,h*.315)],fill='#e08a2e')
        for x in(.42,.545): d.ellipse([w*x,h*.385,w*(x+.04),h*.425],fill='#23262b')
        d.polygon([(w*.48,h*.445),(w*.525,h*.445),(w*.5025,h*.465)],fill='#23262b'); words(d,(w/2,h*.68),'ANSWERS TO PICKLES',f('barlow-condensed-700',.080),'#23262b')
        for i in range(1,8): m.line([(w*i/8,h*.79),(w*i/8,h)],fill=0,width=max(2,w//110))
        for i in(2,5): m.rectangle([w*i/8,h*.80,w*(i+1)/8,h],fill=0)
        for i in(0,1,3,4,6,7):
            for j in range(4): d.rectangle([w*(i+.38)/8,h*(.835+j*.036),w*(i+.62)/8,h*(.848+j*.036)],fill='#8d99a3')
    if k==2: d.rounded_rectangle([w*.05,h*.05,w*.95,h*.95],w//14,outline='#1b1d21',width=w//30); words(d,(w/2,h*.33),'POWER CREW',f('overpass-900',.20),'#1b1d21'); words(d,(w/2,h*.66),'PARK HERE',f('overpass-900',.20),'#1b1d21')
    return im,np.asarray(mk)/255.
def pole(name='pole', px=80, samples=48, H=27.0, R=1.72):      # long enough to run past the top and the bottom of the window without showing the same flyer twice
    stage(2*R+.5,H,px,samples,shadow=False,key=1.35,fill=.58,soft=2.6); me=bpy.data.meshes.new('pole'); n=120; m=430; vs=[]; fs=[]; r=np.random.default_rng(5); chk=[(r.uniform(-1.2,1.2),r.uniform(-H/2,H/2),r.uniform(1.5,4),r.uniform(.010,.020)) for _ in range(11)]
    for j in range(m+1):
        y=(j/m-.5)*H*1.04
        for i in range(n+1):
            a=math.pi*(i/n)*1.06-.03*math.pi; rr=R+.02*math.sin(a*5+y*.22)+.010*math.sin(a*13+y*.5)
            for ca,cy,cl,cw in chk:
                d=abs((a-math.pi/2)-ca-.05*math.sin(y*.7+ca*9)); e=max(0,1-abs(y-cy)/cl)
                if e>0 and d<cw*4: rr-=.09*math.sqrt(e)*math.exp(-(d/cw)**2)
            vs.append((-rr*math.cos(a),y,rr*math.sin(a)-R))
    for j in range(m):
        for i in range(n): a=j*(n+1)+i; fs.append((a,a+1,a+n+2,a+n+1))
    me.from_pydata(vs,[],fs); o=bpy.data.objects.new('pole',me); bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=True
    give(o,wood('#b59b78','#876a4b',3,'y',.55))
    for i,(x,y,ro,wd,hd) in enumerate([(-.08,H/2-19.62,-.05,1.95,2.45),(.10,H/2-22.85,.06,1.75,2.15),(.0,H/2-1.8,0,1.9,1.10)]):
        w,h=int(wd*190),int(hd*190); im,al=flyer(i,w,h); a=np.asarray(im).astype(float)/255; fi=fbm(h,w,9,3,i+3); a*=(1+(fi-.5)*.03)[...,None]; keep(f'bit{i}.png',a,al)
        def wrap(u,v,x=x,ro=ro,hd=hd,tin=i==2): X=max(-R*.98,min(R*.98,x+u*math.cos(ro)-v*math.sin(ro))); return (0,0,(R*R-X*X)**.5-R+.055+(0 if tin else .05*max(0,abs(v)/(hd/2)-.8)))      # paper follows the round of the pole, also when it hangs a little crooked
        b=sheet(wd,hd,40,20,0,wrap); b.location=(x,y,0); b.rotation_euler=(0,0,ro); m_=Mat('bit'); t=m_.image(TEX+f'bit{i}.png'); m_.set(color=t.outputs[0],alpha=t.outputs[1],rough=.35 if i==2 else .8); give(b,m_)
        for sx in(-.42,.42):
            for sy in(-.44,.44):
                if i==1 and sy<0: continue
                X=x+sx*wd-ro*sy*hd; Z=math.sqrt(max(.01,R*R-X*X))-R+.05; (nail if i==2 else (lambda a,b,c: staple(a,b,c,.15*sx,.09)))(X,y+sy*hd,Z)
    for _ in range(12): x,y=r.uniform(-.9,.9),r.uniform(-H*.45,H*.45); staple(x,y,math.sqrt(R*R-x*x)-R,r.uniform(-.5,.5),.09)
    shoot(name,nofade=True)
# ------------------------------------------------------------ the name on a crossarm, with two glass insulators
def insulator(x,y,z,s=1.0,col='#7fdccf'):
    P=[(.0,0),(.30,0),(.33,.05),(.33,.25),(.62,.24),(.72,.20),(.76,.30),(.70,.62),(.52,.80),(.47,.92),(.52,1.02),(.55,1.10),(.46,1.18),(.36,1.28),(.40,1.42),(.46,1.56),(.42,1.74),(.26,1.88),(0,1.92)]; o=lathe([(a*s,b*s) for a,b in P],(x,y,z),72,(-math.pi/2,0,0)); q=Mat('glass'); q.set(color=lin(col),rough=.08,trans=.55,ior=1.4,spec=.8,coat=.6); give(o,q); p=cyl(.20*s,1.0,(x,y-.30*s,z),'pin',32,.02,rot=(math.pi/2,0,0)); give(p,zinc()); return o
def sign_letters(name='logo', px=112, samples=64):
    W,H=17.2,6.4; stage(W,H,px,samples,shadow=False,key=1.3,fill=.60,soft=2.2); arm=rbox(16.4,1.25,1.0,.05,(0,.10,-1.02),'arm',rz=.05); give(arm,wood('#c3a57c','#8f6f4b',9,'x',.62))
    for x in(-7.55,7.45): insulator(x,.98,-.45,.86)
    wire([(-7.55,1.86,-.05),(-7.9,1.80,.0),(-8.4,1.62,-.2),(-9.2,1.30,-.3)],.035,'#5f666b'); wire([(7.45,1.86,-.05),(7.8,1.78,.0),(8.3,1.55,-.2),(9.2,1.10,-.3)],.035,'#5f666b'); wire([(-7.95,1.72,.02),(-7.55,1.60,.62),(-7.15,1.72,.02)],.03,'#5f666b'); wire([(7.05,1.72,.02),(7.45,1.60,.62),(7.85,1.72,.02)],.03,'#5f666b')
    for x in(-7.0,-3.9,3.0,7.05): bolt(x,.10,-.02,.13,x)
    letters(); shoot(name,crop=True)
# ------------------------------------------------------------ the tape deck: a speaker, three sliders
def deck(name='deck', px=100, samples=48, W=12.4, H=6.2, m=.7):
    stage(W+2*m,H+2*m,px,samples,key=1.2,fill=.58,soft=2.2); b=rbox(W,H,.9,.38,(0,0,0),'body',rz=.10); give(b,plastic('#33393f',.38,.10,seed=2)); J=130
    w,h=int(8.0*J),int(5.3*J); im=canvas(w,h,'#d5d9db'); d=ImageDraw.Draw(im)
    for i in range(3):
        y=(1.18+i*1.62)*J; x0,x1=1.05*J,7.0*J
        for k in range(11): x=x0+(x1-x0)*k/10; d.line([(x,y-.40*J),(x,y-(.24 if k%5 else .16)*J)],fill='#20252b',width=4 if k%5==0 else 2)
    a=np.asarray(im).astype(float)/255; br=fbm(h,w,60,4,3,sx=9,sy=.05); a*=(1+(br-.5)*.09)[...,None]; keep('face_c.png',a); png16('face_h.png',.5+(br-.5)*.08)
    f=rbox(8.0,5.3,.10,.10,(1.85,0,.88),'face',rz=.03); f.data.uv_layers.new(name='UVMap'); u=f.data.uv_layers[0]
    for p in f.data.polygons:
        for l in p.loop_indices: v=f.data.vertices[f.data.loops[l].vertex_index].co; u.data[l].uv=(v.x/8.0+.5,v.y/5.3+.5)
    for i in range(3): c=rbox(6.25,.16,3,.08,(1.85+.025,2.65-1.18-i*1.62,-1),'slot',rz=0); cutout(f,c); c2=rbox(6.25,.16,.6,.08,(1.85+.025,2.65-1.18-i*1.62,.45),'slot2',rz=0); cutout(b,c2)
    q=Mat('face'); c=q.image(TEX+'face_c.png'); hh=q.image(TEX+'face_h.png',True); q.set(color=c.outputs[0],metal=.55,rough=.36); q.bump(hh.outputs[0],.2,.03); give(f,q)
    for x,y in((-1.9,2.4),(5.6,2.4),(-1.9,-2.4),(5.6,-2.4)): s=lathe([(0,0),(.13,0),(.13,.03),(.09,.055),(0,.06)],(x,y,.98),32); give(s,zinc()); k=rbox(.18,.03,.03,.005,(x,y,1.02),'k',rz=0); k.rotation_euler=(0,0,x+y); give(k,plain('#2a2f35'))
    # speaker: a dark bowl behind a pressed metal sheet full of holes
    sp=cyl(1.52,.04,(-4.15,.62,.885),'back',96,0); give(sp,plain('#0c0e10',.95)); w=700; yy,xx=np.mgrid[0:w,0:w]; u_,v_=(xx/w-.5)*3.2,(yy/w-.5)*3.2; al=(np.hypot(u_,v_)<1.52).astype(float); row=np.round(v_/.150); off=np.where(row%2==0,0,.0866); cx=np.round((u_-off)/.1732)*.1732+off; q_=np.hypot(u_-cx,v_-row*.150); hole=(q_<.058)&(np.hypot(cx,row*.15)<1.36); al=cv2.GaussianBlur(al*(1-hole),(0,0),.8); keep('gr.png',full(w,w,'#c4c9cc'),al)
    g_=sheet(3.2,3.2,60,60,0,lambda x,y:.10-.045*(x*x+y*y)*.45); g_.location=(-4.15,.62,.94); q=Mat('gr'); t=q.image(TEX+'gr.png'); q.set(color=t.outputs[0],alpha=t.outputs[1],metal=.8,rough=.36); give(g_,q); rg=lathe([(1.50,.0),(1.72,.0),(1.72,.10),(1.62,.16),(1.50,.12)],(-4.15,.62,.88),96); give(rg,metal('#d3d7da',.24,seed=8))
    # three square buttons under it
    for i,cc in enumerate(('#d1392b','#ece6d6','#ece6d6')): o=rbox(.86,.62,.34,.06,(-5.18+i*1.03,-1.95,.86),'btn',rz=.07); give(o,plastic(cc,.36,seed=20+i))
    for i in range(3):
        g=plain('#fff7e2' if i==0 else '#23262b')
        if i==0: o=cyl(.13,.02,(-5.18,-1.95,1.21),'dot',32,0)
        if i==1: bpy.ops.mesh.primitive_cylinder_add(vertices=3,radius=.18,depth=.02,location=(-4.15,-1.95,1.21),rotation=(0,0,-math.pi/2)); o=bpy.context.object
        if i==2: o=rbox(.24,.24,.02,.01,(-3.12,-1.95,1.20),'sq',rz=0)
        give(o,g)
    shoot(name)
def knob(name='knob', px=100, samples=64):
    stage(1.7,2.1,px,samples,key=1.2,fill=.58,soft=1.8); o=rbox(.62,1.06,.62,.07,(0,0,.15),'knob',rz=.10); give(o,plastic('#23272c',.32,seed=3))
    for i in(-2,-1,1,2): r=rbox(.62,.05,.06,.01,(0,i*.15,.745),'rib',rz=.02); give(r,plastic('#23272c',.32,seed=4))
    l=rbox(.06,1.0,.03,.01,(0,0,.765),'line',rz=0); give(l,plain('#fdf8ea',.5)); shoot(name)
# ------------------------------------------------------------ bottle caps and a jar lid: round buttons for a phone
def crown(name, col, px=120, samples=64, seed=1, m=.5):
    stage(2.4+2*m,2.4+2*m,px,samples,key=1.2,fill=.55,soft=1.8); R=1.16; me=bpy.data.meshes.new('cap'); n=252; rings=[(0,.34),(.30,.342),(.62,.345),(.86,.34),(.95,.325),(1.02,.28),(1.07,.18),(1.12,.05),(1.17,-.0)]; vs=[(0,0,.34)]; fs=[]
    for r,z in rings[1:]:
        for i in range(n): a=2*math.pi*i/n; k=max(0,(r-.98)/.19); rr=r*(1+.052*k*math.cos(a*21)); vs.append((rr*math.cos(a)*R/1.17,rr*math.sin(a)*R/1.17,z))
    for i in range(n): fs.append((0,1+i,1+(i+1)%n))
    for j in range(len(rings)-2):
        for i in range(n): a=1+j*n+i; b=1+j*n+(i+1)%n; fs.append((a,a+n,b+n,b))
    me.from_pydata(vs,[],fs); o=bpy.data.objects.new('cap',me); bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=True
    q=Mat('cap'); f=q.noise(24,3,.5,seed=seed); sp=q.node('SeparateXYZ'); q.link(q.uv().outputs['Object'],sp.inputs[0]); bare=q.ramp(sp.outputs[2],(.0,1),(.07,.0)); q.set(color=q.mix(bare,lin(col),lin('#d5d9db')),metal=q.math('ADD',.25,q.math('MULTIPLY',bare,.6)),rough=.26,coat=.5); q.bump(f,.03,.01); give(o,q); shoot(name)
def lid(name='lid', px=100, samples=64, col='#e0bd66'):
    stage(4.8,4.8,px,samples,key=1.2,fill=.55,soft=1.9); o=lathe([(0,.30),(1.20,.30),(1.26,.36),(1.44,.36),(1.52,.30),(1.62,.30),(1.72,.36),(1.86,.36),(1.95,.28),(1.97,.0)][::-1],(0,0,0),160); give(o,metal(col,.30,seed=6,scale=.8)); shoot(name)
def ring_(name='hub', px=90, samples=48):
    """The ring a thumb steers in: the rim of a big paint can."""
    stage(6.6,6.6,px,samples,key=1.2,fill=.55,soft=1.9); o=lathe([(2.30,.02),(2.36,.22),(2.46,.27),(2.58,.20),(2.68,.20),(2.78,.27),(2.90,.22),(2.95,.0)],(0,0,0),180); give(o,metal('#cfd4d7',.26,seed=12,scale=.6)); shoot(name)
# ------------------------------------------------------------ gauges: each is drawn empty and full, the page shows part of the full one
def gauges(name='gauges', px=100, samples=64):
    CW,CH=1.9,4.4; stage(CW*4,CH*2,px,samples,shadow=False,key=1.1,fill=.85,soft=2.2)
    def glassy(o,t=.16,edge=.9,col='#dfeeea'):
        q=Mat('gl'); lw=q.node('LayerWeight'); lw.inputs[0].default_value=.35; a=q.ramp(lw.outputs[1],(.1,t),(.55,t+.22),(.9,edge)); q.set(color=lin(col),rough=.08,spec=1.0,alpha=a,coat=1.0); give(o,q)
    for row,full in((0,False),(1,True)):
        y=CH/2 if row==0 else -CH/2; xs=[(i-1.5)*CW for i in range(4)]
        # water: a plastic bottle, lying flat to the camera
        x=xs[0]; P=[(0,-1.95),(.52,-1.95),(.62,-1.86),(.62,-1.2),(.58,-1.12),(.62,-1.04),(.62,-.35),(.58,-.27),(.62,-.19),(.62,.55),(.52,.95),(.30,1.28),(.25,1.36),(.25,1.55)]
        if full: w=lathe([(r*.90,z+.05) for r,z in P[:-1]]+[(0,1.45)],(x,y,-.8),72,(-math.pi/2,0,0)); q=Mat('w'); q.set(color=lin('#4f9fc4'),rough=.12,spec=.7,emit=lin('#2b6f96'),emits=.25); give(w,q)
        o=lathe(P,(x,y,0),72,(-math.pi/2,0,0)); glassy(o); c=cyl(.31,.36,(x,y+1.70,0),'cap',40,.03,rot=(math.pi/2,0,0)); give(c,plastic('#d1392b',.34,seed=2))
        # food: a glass jar with beans in it
        x=xs[1]; P=[(0,-1.85),(.62,-1.85),(.74,-1.74),(.74,.95),(.66,1.15),(.56,1.24),(.56,1.38)]
        if full:
            r=np.random.default_rng(3); me=None
            back=lathe([(r_*.88,z+.05) for r_,z in P[:-1]]+[(0,1.2)],(x,y,-.9),48,(-math.pi/2,0,0)); q=Mat('bk'); q.set(color=lin('#7c3f1d'),rough=.7); give(back,q); q=Mat('bean'); oi=q.node('ObjectInfo'); q.set(color=q.ramp(oi.outputs['Random'],(0,lin('#8f4a22')),(.4,lin('#b5682f')),(.75,lin('#c98a4a')),(1,lin('#7a371b'))),rough=.32,spec=.6,coat=.4)
            for i in range(230):
                a=r.uniform(-1.35,1.35); yy=r.uniform(-1.72,1.12); rr=.60*(1 if yy<.95 else .8); bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=.115,location=(x+math.sin(a)*rr,y+yy,math.cos(a)*rr-.28)); b=bpy.context.object; b.scale=(1.35,.85,.8); b.rotation_euler=(r.random()*3,r.random()*3,r.random()*3); bpy.ops.object.shade_smooth(); give(b,q)
        o=lathe(P,(x,y,0),72,(-math.pi/2,0,0)); glassy(o,.10); c=cyl(.66,.40,(x,y+1.50,0),'lid',48,.05,rot=(math.pi/2,0,0)); give(c,metal('#e0bd66',.28,seed=5))
        # warmth: a tin thermometer
        x=xs[2]; o=rbox(1.12,3.95,.14,.54,(x,y,0),'tin',rz=.05); give(o,plastic('#f7f3e6',.36,seed=7))
        for k in range(9): t=rbox(.20 if k%2 else .30,.035,.02,.005,(x+.33,y-1.05+k*.31,.145),'tick',rz=0); give(t,plain('#23262b'))
        tb=cyl(.13,2.95,(x,y+.22,.16),'tube',32,.02,rot=(math.pi/2,0,0)); bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=.27,location=(x,y-1.42,.18)); bl=bpy.context.object; bpy.ops.object.shade_smooth(); q=Mat('red'); q.set(color=lin('#c4281c'),rough=.15,spec=.8,coat=1); give(bl,q); q2=Mat('tube'); q2.set(color=lin('#c4281c') if full else lin('#c9c8bd'),rough=.12,spec=.9,coat=1); give(tb,q2)
        # health: a heart cut out of a tail light
        x=xs[3]; pts=[]
        for i in range(90): t=2*math.pi*i/90; pts.append((16*math.sin(t)**3/16*.80,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16*.80))
        for _ in range(3): pts=[((pts[i-1][0]+pts[i][0]*2+pts[(i+1)%90][0])/4,(pts[i-1][1]+pts[i][1]*2+pts[(i+1)%90][1])/4) for i in range(90)]
        cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.10; cu.bevel_depth=.05; cu.bevel_resolution=4; s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
        for i,p in enumerate(pts): s.points[i].co=(p[0],p[1]*1.30,0,1)
        h=bpy.data.objects.new('h',cu); bpy.context.scene.collection.objects.link(h); h.location=(x,y,.1); q=Mat('tail'); co=q.uv().outputs['Object']; sp=q.node('SeparateXYZ'); q.link(co,sp.inputs[0]); wv=q.math('SINE',q.math('MULTIPLY',sp.outputs[0],46)); wv2=q.math('SINE',q.math('MULTIPLY',sp.outputs[1],46)); rib=q.math('MULTIPLY',wv,wv2); n=q.noise(1.6,6,seed=4)
        if full: q.set(color=lin('#b81f12'),rough=.18,spec=.8,coat=.8,emit=q.ramp(n,(.3,lin('#8f1208')),(.7,lin('#e8351a'))),emits=.30)
        else: q.set(color=q.ramp(n,(.3,lin('#3a120d')),(.7,lin('#5a1d15'))),rough=.24,spec=.8,coat=.7)
        q.bump(rib,.55,.03); h.data.materials.append(q.m)
        for sx,sy in((-.36,.40),(.36,.40)): s_=lathe([(0,0),(.09,0),(.09,.03),(0,.05)],(x+sx*1.25,y+sy*1.75,.27),24); give(s_,zinc())
    shoot(name,nofade=True)
if __name__=='__main__':
    T4={'pole':pole,'logo':sign_letters,'deck':deck,'knob':knob,'cap1':lambda:crown('cap1','#f3eee0',seed=1),'cap2':lambda:crown('cap2','#ffc62e',seed=4),'cap3':lambda:crown('cap3','#d1392b',seed=7),'cap4':lambda:crown('cap4','#2f8a5f',seed=9),'lid':lid,'hub':ring_,'gauges':gauges}
    for a in sys.argv[1:]: T4[a]()
