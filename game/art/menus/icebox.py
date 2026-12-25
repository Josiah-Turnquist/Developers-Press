"""The inside of the old ice box at the gas station, seen from right above it."""
import sys; from table import *
from scipy.spatial import cKDTree
def icebox(name='icebox', W=19.2, H=12, px=100, samples=36):
    stage(W,H,px,samples=samples,shadow=False,key=1.9,fill=.30,soft=2.6,persp=True,height=20); D=4.6
    # the steel floor: grown like frost, with rings, rust along the seams and a drain
    h,w=1000,1600; r=np.random.default_rng(5); pts=r.random((5200,2))*[h,w]; yy,xx=np.mgrid[0:h,0:w]; d,i=cKDTree(pts).query(np.stack([yy.ravel(),xx.ravel()],1)); tone=r.random(5200)[i].reshape(h,w)
    n1=fbm(h,w,420,5,1); n2=fbm(h,w,120,5,2); n3=fbm(h,w,26,4,3); v=.40+.075*(tone-.5)+.16*(n1-.5)+.10*(n3-.5); c=np.stack([v*.93,v*1.0,v*1.045],-1)
    white=step(.56,.70,n2+.12*(n3-.5)); c=c*(1-.34*white[...,None])+np.array([.68,.70,.69])*.34*white[...,None]                                  # chalky water marks
    edge=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy)); seam=np.exp(-((yy-h*.505)/7.)**2); rust=step(.60,.74,n2*.55+n3*.25+.62*np.exp(-edge/46.)+.34*np.exp(-((yy-h*.505)/20.)**2)*n1); dr=np.hypot(xx-w*.905,yy-h*.86); rust=np.maximum(rust,step(118,52,dr+34*n3)); col=np.array([.32,.135,.055])*(.55+.9*n3[...,None]); c=c*(1-rust[...,None])+col*rust[...,None]; c*=(1-.55*seam[...,None])
    for cx,cy,R in((.21,.80,74),(.255,.70,74),(.80,.24,96)): q=np.abs(np.hypot(xx-w*cx,yy-h*cy)-R-4*(n3-.5)); k=np.exp(-(q/3.4)**2)*step(.30,.62,n2+.3*n3); c=c*(1-.55*k[...,None])+np.array([.25,.12,.06])*.55*k[...,None]
    hole=step(25,22,dr); c*=(1-.97*hole[...,None]); ht=.5+.10*(tone-.5)+.25*n1-.30*rust*n3-.8*seam-.9*step(46,30,dr)
    for x0 in np.linspace(60,w-60,17): q=np.hypot(xx-x0,yy-h*.505-24); b=step(9,6.5,q); ht+=.55*b; c=c*(1-.25*step(15,8,q)*(1-b))[...,None] if False else c*(1-.25*(step(15,8,q)*(1-b))[...,None])
    save_tex('ice_c.png',c[::-1][::-1]); save_tex('ice_h.png',np.clip(ht,0,1)); save_tex('ice_r.png',np.clip(.47+.40*rust+.16*white,0,1))
    fl=sheet(W-1.5,H-1.5,2,2,-D,None,'floor'); m=Mat('floor'); a=m.image(TEX+'ice_c.png'); b=m.image(TEX+'ice_h.png',True); q=m.image(TEX+'ice_r.png',True); m.set(color=a.outputs[0],rough=q.outputs[0],metal=.35,spec=.5); m.bump(b.outputs[0],.8,.08); give(fl,m)
    # its walls and the thick white rim, chipped down to the rust
    def enamel(name,base,worn,seed):
        m=Mat(name); a=m.noise(1.15,7,.62,seed=seed); b=m.noise(9,5,.6,seed=seed+3); s=m.math('ADD',m.math('MULTIPLY',a,.72),m.math('MULTIPLY',b,.28)); k=m.ramp(s,(worn,1),(worn+.018,0)); halo=m.ramp(s,(worn+.01,1),(worn+.075,0)); paint=m.mix(m.ramp(m.noise(3.1,5,.6,seed=seed+9),(.3,0),(.75,1)),lin(base),lin('#a89f88')); paint=m.mix(m.math('MULTIPLY',halo,.55),paint,lin('#a8713f')); ru=m.mix(m.noise(22,4,.6,seed=seed+4),lin('#5b2611'),lin('#9a4c1f')); m.set(color=m.mix(k,paint,ru),rough=m.mix(k,(.26,.26,.26),(.85,.85,.85)),spec=.5); m.bump(m.math('SUBTRACT',m.math('MULTIPLY',b,.12),m.math('MULTIPLY',k,.5)),.6,.05); return m
    rim=enamel('rim','#d5d1c2',.405,2); wall=enamel('wall','#8f9b9c',.43,7); gas=Mat('gasket').set(color=lin('#191a19'),rough=.62,spec=.35)
    def box(x,y,z,a,b,c,m,bev=.0):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(a,b,c); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        if bev: e=o.modifiers.new('b','BEVEL'); e.width=bev; e.segments=4
        for p in o.data.polygons: p.use_smooth=True
        give(o,m); return o
    I=.78; X=W/2-I; Y=H/2-I
    for s in(-1,1):
        box(s*(X+1.2),0,-.525,2.4,H+4,1.0,rim,.16); box(0,s*(Y+1.2),-.5,W+4,2.4,1.0,rim,.16); box(s*(X+.10),0,-D/2-.5,.2,H,D,wall); box(0,s*(Y+.10),-D/2-.5,W,.2,D,wall); box(s*(X+.03),0,-.30,.16,Y*2+.1,.18,gas,.07); box(0,s*(Y+.03),-.30,X*2+.1,.16,.18,gas,.07)
    zinc=Mat('zinc').set(color=(.42,.43,.43),rough=.42,metal=.8)
    for s in(-1,1):                                                                                      # two rails a wire basket hung from
        for x0 in(-1,1): box(x0*(X-.16),s*(Y-1.7),-1.5,.34,.5,.07,zinc,.02)
    shoot(name,nofade=True)
if __name__=='__main__': icebox()
