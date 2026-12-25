"""The inside of the ice box at the gas station, seen from right above it: white enamel and a steel floor, wiped clean by Ruth."""
import sys; from cardboard import *
def icebox(name='icebox', W=19.2, H=12, px=100, samples=36):
    stage(W,H,px,samples=samples,shadow=False,key=1.9,fill=.42,soft=2.8,persp=True,height=20); D=4.6
    # the floor: brushed steel in two sheets, with a row of rivets where they meet and a drain
    h,w=1000,1600; yy,xx=np.mgrid[0:h,0:w]; br=fbm(h,w,70,4,3,sx=10,sy=.05); big=fbm(h,w,700,3,1); v=.62+.10*(br-.5)+.12*(big-.5); c=np.stack([v*.95,v*1.0,v*1.035],-1); seam=np.exp(-((yy-h*.505)/5.)**2); dr=np.hypot(xx-w*.905,yy-h*.86); hole=step(25,22,dr); c*=(1-.45*seam[...,None]); c*=(1-.95*hole[...,None]); ht=.5+.06*(br-.5)-.6*seam-.9*step(46,30,dr)
    for x0 in np.linspace(60,w-60,17): q=np.hypot(xx-x0,yy-h*.505-24); b=step(9,6.5,q); ht+=.55*b; c=c*(1-.18*(step(14,8,q)*(1-b))[...,None])
    save_tex('ice_c.png',np.clip(c,0,1)); save_tex('ice_h.png',np.clip(ht,0,1)); fl=sheet(W-1.5,H-1.5,2,2,-D,None,'floor'); m=Mat('floor'); a=m.image(TEX+'ice_c.png'); b=m.image(TEX+'ice_h.png',True); m.set(color=a.outputs[0],rough=.40,metal=.45,spec=.5); m.bump(b.outputs[0],.6,.08); give(fl,m)
    rim=plain('#f7f6f0',.22,'rim',spec=.55,coat=.4); inside=plain('#e3ebec',.28,'inside',spec=.5); gas=plain('#23272b',.55,'gasket')
    def box(x,y,z,a,b,c,m,bev=.0):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(a,b,c); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        if bev: e=o.modifiers.new('b','BEVEL'); e.width=bev; e.segments=4
        for p in o.data.polygons: p.use_smooth=True
        give(o,m); return o
    I=.78; X=W/2-I; Y=H/2-I
    for s in(-1,1):
        box(s*(X+1.2),0,-.525,2.4,H+4,1.0,rim,.16); box(0,s*(Y+1.2),-.5,W+4,2.4,1.0,rim,.16); box(s*(X+.10),0,-D/2-.5,.2,H,D,inside); box(0,s*(Y+.10),-D/2-.5,W,.2,D,inside); box(s*(X+.03),0,-.30,.16,Y*2+.1,.18,gas,.07); box(0,s*(Y+.03),-.30,X*2+.1,.16,.18,gas,.07)
    for s in(-1,1):                                                                                      # two rails a wire basket hung from
        for x0 in(-1,1): box(x0*(X-.16),s*(Y-1.7),-1.5,.34,.5,.07,zinc(),.02)
    shoot(name,nofade=True)
if __name__=='__main__': icebox()
