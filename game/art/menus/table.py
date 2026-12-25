"""Shared set-up for the menu objects: one table, one lamp from the top left, a camera straight above.
QUICK=1 makes small rough pictures in outq/ to check an idea. Without it the full pictures land in out/."""
import bpy, math, os, sys, time, numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); TEX=HERE+('/texq/' if os.environ.get('QUICK') else '/tex/'); OUT=HERE+('/outq/' if os.environ.get('QUICK') else '/out/')
for f in (TEX,OUT): os.makedirs(f,exist_ok=True)
def stage(w, h, px, samples=64, shadow=True, key=1.0, fill=.55, soft=2.2, persp=False, height=20, look='Standard', exposure=0.0, tilt=0):
    """w, h: size of the picture in units. px: pixels for one unit."""
    if os.environ.get('QUICK'): px=px*.5; samples=14
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.transparent_max_bounces=12; c.use_adaptive_sampling=True; c.adaptive_threshold=.02
    s.render.film_transparent=True; s.render.resolution_x=round(w*px); s.render.resolution_y=round(h*px); s.render.resolution_percentage=100; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'
    s.view_settings.view_transform=look; s.view_settings.exposure=exposure
    cam=bpy.data.cameras.new('cam'); o=bpy.data.objects.new('cam',cam); s.collection.objects.link(o); s.camera=o
    if persp: cam.type='PERSP'; cam.sensor_fit='HORIZONTAL' if w>=h else 'VERTICAL'; cam.angle=2*math.atan(max(w,h)/2/height); o.location=(0,0,height)
    else: cam.type='ORTHO'; cam.ortho_scale=max(w,h); o.location=(0,0,height)
    if tilt: o.location=(0,-math.sin(tilt)*height,math.cos(tilt)*height); o.rotation_euler=(tilt,0,0)
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; bg=W.node_tree.nodes['Background']; bg.inputs[0].default_value=(.80,.88,1,1); bg.inputs[1].default_value=fill
    l=bpy.data.lights.new('key','AREA'); l.energy=1500*key; l.size=soft*2; l.color=(1,.955,.88); lo=bpy.data.objects.new('key',l); s.collection.objects.link(lo); lo.location=(-7,8,11); aim(lo,(0,0,0))
    if shadow:
        bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0)); p=bpy.context.object; p.is_shadow_catcher=True; p.name='table'
    return s
def aim(o, at):
    from mathutils import Vector
    d=Vector(at)-o.location; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
def save_tex(name, arr, mode=None):
    a=np.clip(arr*255 if arr.dtype.kind=='f' else arr,0,255).astype(np.uint8); Image.fromarray(a, mode).save(TEX+name); return TEX+name
class Mat:
    """A small helper to wire up a material without a page of code each time."""
    def __init__(s, name='m'):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.b=s.n['Principled BSDF']; s.out=s.n['Material Output']; s._uv=None
    def link(s,a,b): s.t.links.new(a,b)
    def node(s,kind,**k):
        n=s.n.new('ShaderNode'+kind)
        for a,v in k.items(): setattr(n,a,v)
        return n
    def uv(s):
        if not s._uv: s._uv=s.node('TexCoord')
        return s._uv
    def image(s,path,noncolor=False,uv='UV',extend='EXTEND',interp='Cubic'):
        n=s.node('TexImage'); n.image=bpy.data.images.load(path,check_existing=True); n.extension=extend; n.interpolation=interp
        if noncolor: n.image.colorspace_settings.name='Non-Color'
        s.link(s.uv().outputs[uv],n.inputs['Vector']); return n
    def set(s,**k):
        names={'color':'Base Color','rough':'Roughness','metal':'Metallic','spec':'Specular IOR Level','alpha':'Alpha','trans':'Transmission Weight','ior':'IOR','coat':'Coat Weight','coatr':'Coat Roughness','sss':'Subsurface Weight','sssr':'Subsurface Radius','ssss':'Subsurface Scale','sheen':'Sheen Weight','emit':'Emission Color','emits':'Emission Strength'}
        for a,v in k.items():
            i=s.b.inputs[names[a]]
            if hasattr(v,'is_linked') or hasattr(v,'links'): s.link(v,i)
            else: i.default_value=(*v,1) if isinstance(v,(tuple,list)) and len(v)==3 and a in('color','emit') else v
        return s
    def bump(s,height,strength=.4,dist=.02,normal=None):
        n=s.node('Bump'); n.inputs['Strength'].default_value=strength; n.inputs['Distance'].default_value=dist; s.link(height,n.inputs['Height'])
        if normal is not None: s.link(normal,n.inputs['Normal'])
        s.link(n.outputs[0],s.b.inputs['Normal']); return n.outputs[0]
    def noise(s,scale=5,detail=6,rough=.55,stretch=None,uv='Object',seed=0,distort=0):
        n=s.node('TexNoise'); n.noise_dimensions='4D'; n.inputs['W'].default_value=seed; n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough; n.inputs['Distortion'].default_value=distort; v=s.uv().outputs[uv]
        if stretch: m=s.node('Mapping'); m.inputs['Scale'].default_value=stretch; s.link(v,m.inputs['Vector']); v=m.outputs[0]
        s.link(v,n.inputs['Vector']); return n.outputs[0]
    def ramp(s,val,*stops,smooth=True):
        n=s.node('ValToRGB'); e=n.color_ramp.elements; n.color_ramp.interpolation='EASE' if smooth else 'LINEAR'
        while len(e)>1: e.remove(e[-1])
        for i,(p,c) in enumerate(stops):
            c=(c,c,c) if isinstance(c,(int,float)) else c; q=e[0] if i==0 else e.new(p); q.position=p; q.color=(*c,1)
        s.link(val,n.inputs[0]); return n.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        n=s.node('Mix',data_type='RGBA',blend_type=mode); fi=n.inputs[0]
        if hasattr(f,'links'): s.link(f,fi)
        else: fi.default_value=f
        for v,i in((a,n.inputs[6]),(b,n.inputs[7])):
            if hasattr(v,'links'): s.link(v,i)
            else: i.default_value=(*v,1) if len(v)==3 else v
        return n.outputs[2]
    def math(s,op,a,b=None,clamp=False):
        n=s.node('Math',operation=op,use_clamp=clamp)
        for v,i in((a,n.inputs[0]),(b,n.inputs[1])):
            if v is None: continue
            if hasattr(v,'links'): s.link(v,i)
            else: i.default_value=v
        return n.outputs[0]
def lin(h):
    """'#rrggbb' to the light values Blender wants."""
    h=h.lstrip('#'); f=lambda c: c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))
def sheet(w,h,nx=60,ny=20,z=0.0,fn=None,name='sheet',thick=0):
    """A flat piece w by h in the middle of the table, with uv 0..1. fn(x,y) gives its height."""
    import bmesh
    me=bpy.data.meshes.new(name); vs=[]; fs=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=(i/nx-.5)*w; y=(j/ny-.5)*h; r=fn(x,y) if fn else 0; vs.append((x,y,z+r) if not isinstance(r,tuple) else (x+r[0],y+r[1],z+r[2]))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a,a+1,a+nx+2,a+nx+1))
    me.from_pydata(vs,[],fs); u=me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        p.use_smooth=True
        for li in p.loop_indices:
            v=me.loops[li].vertex_index; u.data[li].uv=((v%(nx+1))/nx,(v//(nx+1))/ny)
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    if thick: m=o.modifiers.new('t','SOLIDIFY'); m.thickness=thick; m.offset=1
    return o
def give(o,m): o.data.materials.clear(); o.data.materials.append(m.m if isinstance(m,Mat) else m); return o
def shoot(name, webp=None, q=86, crop=False, nofade=False, fade=14):
    s=bpy.context.scene; s.render.filepath=OUT+name+'.png'; t=time.time(); 
    fd=os.dup(1); null=os.open(os.devnull,os.O_WRONLY); os.dup2(null,1)
    try: bpy.ops.render.render(write_still=True)
    finally: os.dup2(fd,1); os.close(null)
    im=Image.open(OUT+name+'.png').convert('RGBA')
    if s.render.film_transparent and not nofade:      # a shadow must fade out before the picture ends
        a=np.asarray(im).copy(); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; d=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy)); a[...,3]=(a[...,3]*np.clip(d/fade,0,1)).astype(np.uint8); im=Image.fromarray(a); im.save(OUT+name+'.png')
    if crop: im=im.crop(im.getbbox()); im.save(OUT+name+'.png')
    print(name, im.size, f'{time.time()-t:.1f}s', flush=True); return im
# ---- noise made with numbers, for textures
def fbm(h,w,scale,octaves=5,seed=0,gain=.5,sx=1,sy=1):
    import scipy.ndimage as nd
    r=np.random.default_rng(seed); out=np.zeros((h,w)); amp=1; tot=0
    for o in range(octaves):
        s=max(1.01,scale/2**o); gh=max(2,int(h/(s*sy))+3); gw=max(2,int(w/(s*sx))+3); g=r.random((gh,gw)); yy=np.arange(h)/(s*sy); xx=np.arange(w)/(s*sx)
        z=nd.map_coordinates(g,np.meshgrid(yy,xx,indexing='ij'),order=3,mode='reflect'); out+=z*amp; tot+=amp; amp*=gain
    out/=tot; return (out-out.min())/(out.max()-out.min())
def step(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
