"""The name of the game. An old park sign says that dogs must be on leash, and somebody has fixed it with a spray can."""
import sys; from bigthings import *
from scipy.interpolate import splprep, splev
def fit(im,box,t,c,track=0):
    """Put a word in a box so that its capitals fill it from edge to edge."""
    x0,y0,x1,y1=box; f=F('overpass-900',400); b=f.getbbox(t,anchor='ls'); m=Image.new('L',(int(b[2]-b[0]+track*(len(t)-1))+8,b[3]-b[1]+8),0); q=ImageDraw.Draw(m); x=4-b[0]
    for ch in t: q.text((x,4-b[1]),ch,font=f,fill=255,anchor='ls'); x+=f.getlength(ch)+track
    m=m.crop(m.getbbox()).resize((x1-x0,y1-y0),Image.LANCZOS); im.paste(Image.new('RGB',m.size,c),(x0,y0),m)
def rounded(w,h,r):
    S=2; m=Image.new('L',(w*S,h*S),0); ImageDraw.Draw(m).rounded_rectangle([2,2,w*S-3,h*S-3],r*S,fill=255); return np.asarray(m.resize((w,h),Image.LANCZOS)).astype(float)/255
def dog(im,x,y,h,black,ink,tan):
    """His head and chest, printed in three inks. title-dog.png was taken from a picture of him in the game and holds one shape for each ink. His eyes are drawn here."""
    m=Image.open(HERE+'/title-dog.png').convert('RGB'); k=h/m.height; sz=(round(m.width*k),h); f=k/.973; d=ImageDraw.Draw(im)
    for q,c in zip(m.split(),(black,tan,ink)): im.paste(Image.new('RGB',sz,c),(x,y),q.resize(sz,Image.LANCZOS))
    for s,ex in((-1,252),(1,535)):
        cx,cy=x+ex*k,y+340*k; d.polygon([(cx+s*a*f,cy+b*f) for a,b in((-40,13),(-20,-14),(8,-20),(36,-4),(18,17),(-8,22))],fill=tan); d.ellipse([cx-15*f,cy-15*f,cx+15*f,cy+15*f],fill=black); d.ellipse([cx-9*f,cy-13*f,cx+1*f,cy-3*f],fill=ink)
# the strokes of his hand, one list of points for each stroke, in a box from 0 to 1
HAND={'O':[[(.54,.03),(.24,.08),(.05,.38),(.07,.74),(.36,.98),(.74,.93),(.97,.62),(.90,.22),(.56,.02),(.38,.05)]],'F':[[(.15,.03),(.12,.5),(.09,1.02)],[(.06,.06),(.52,.045),(1.0,-.01)],[(.13,.50),(.46,.49),(.80,.455)]]}
def letter(ch,x0,y0,x1,y1,rnd): return [[(x0+(x+rnd.normal(0,.008))*(x1-x0),y0+(y+rnd.normal(0,.008))*(y1-y0)) for x,y in P] for P in HAND[ch]]
def can(w,h,strokes,r,seed,drips=()):
    """Paint out of a can: soft edges, a mist of dots around them, and it runs."""
    rnd=np.random.default_rng(seed); near=np.full((h,w),1e6); wob=(fbm(h,w,60,4,seed)-.5)*r*.34
    for P in strokes:
        P=np.array(P,float); tck,_=splprep(P.T,s=0,k=min(3,len(P)-1)); X,Y=splev(np.linspace(0,1,260),tck); line=np.ones((h,w),np.uint8); cv2.polylines(line,[np.stack([X,Y],1).round().astype(np.int32).reshape(-1,1,2)],False,0,1); near=np.minimum(near,cv2.distanceTransform(line,cv2.DIST_L2,5))
    core=step(r*1.10,r*.76,near+wob); mist=np.exp(-np.maximum(near-r*.9,0)/(r*.62)); dots=np.zeros((h,w),np.uint8); n=int(w*h*.0075)
    for x,y,q in zip(rnd.integers(0,w,n),rnd.integers(0,h,n),rnd.random(n)):
        if q<mist[y,x]*.62 and core[y,x]<.9: cv2.circle(dots,(int(x)*8,int(y)*8),int(8*rnd.uniform(.7,2.5)),255,-1,cv2.LINE_AA,3)
    run=np.zeros((h,w),np.uint8)
    for x,y,L,q in drips: cv2.line(run,(int(x),int(y)),(int(x+rnd.normal(0,2)),int(y+L)),255,int(q),cv2.LINE_AA); cv2.circle(run,(int(x),int(y+L)),int(q*.78),255,-1,cv2.LINE_AA)
    return np.clip(np.maximum(core*(.93+.07*fbm(h,w,26,3,seed+1)),np.maximum(cv2.GaussianBlur(run,(0,0),1.1)/255.,dots/255.*.85))+mist*.10,0,1)
def logo(name='logo', px=112, samples=64):
    # the crossarm of a power pole, with two glass insulators
    stage(17.2,6.4,px,samples,shadow=False,key=1.3,fill=.52,soft=2.2); a=rbox(16.4,1.25,1.0,.05,(0,.10,-1.02),'arm',rz=.05); give(a,wood('#8f8370','#33291f',9,'x',.62))
    for x in(-7.55,7.45): insulator(x,.98,-.45,.86)
    for P in([(-7.55,1.86,-.05),(-7.9,1.80,.0),(-8.4,1.62,-.2),(-9.2,1.30,-.3)],[(7.45,1.86,-.05),(7.8,1.78,.0),(8.3,1.55,-.2),(9.2,1.10,-.3)]): wire(P,.035,'#5c5a55')
    for P in([(-7.95,1.72,.02),(-7.55,1.60,.62),(-7.15,1.72,.02)],[(7.05,1.72,.02),(7.45,1.60,.62),(7.85,1.72,.02)]): wire(P,.03,'#5c5a55')
    for x in(-7.0,7.05): bolt(x,.10,-.02,.13,x)
    # the sign as it was printed
    w,h=1960,700; ink='#e9e0cb'; im=canvas(w,h,'#452916'); dog(im,40,30,h-60,'#171412',ink,'#b9722c'); X=806; R=w-96
    fit(im,(X,62,X+580,114),'DOGS MUST BE',ink,5); fit(im,(X,176,X+326,384),'ON',ink,6); fit(im,(X,432,R,638),'LEASH',ink,6)
    edge=Image.new('L',(w,h),0); ImageDraw.Draw(edge).rounded_rectangle([24,24,w-25,h-25],34,outline=255,width=9); im.paste(Image.new('RGB',(w,h),ink),(0,0),edge); al=rounded(w,h,46)*cut(w,h,[(0,0,.0),(1,0,.0),(1,1,.0),(0,1,.0)],3,1)
    # five years of weather, and somebody shot at it
    a,H,Ro,A=wear(im,al,11,rust=.56,fade=.18,dirt=.30,holes=[(.965,.5,13),(.0285,.5,13),(.885,.690,15),(.392,.88,15),(.655,.945,12)],bolts=[(.965,.5,26),(.0285,.5,26)],sc=100)
    # the red paint that power crews mark their lines with. He still had a can.
    r=np.random.default_rng(6); S=[]; Y0,Y1=150,392
    for ch,(l,q) in zip('OFF',((1190,1416),(1476,1662),(1704,1880))): S+=letter(ch,l,Y0+r.normal(0,5),q,Y1+r.normal(0,5),r)
    word=can(w,h,S,30,3,[(1238,372,92,8),(1360,380,50,6),(1486,392,124,9),(1712,390,64,7),(1846,150,54,6)]); cross=can(w,h,[[(X-26,372),(X+140,284),(X+350,204)],[(X-18,212),(X+170,278),(X+346,374)]],17,5,[(X+344,374,42,6),(X-24,372,66,7)]); p=np.maximum(word,cross)
    a=lay(a,np.ones_like(a)*rgb('#f2401a')*(.90+.22*fbm(h,w,70,4,41))[...,None],p*.97); Ro=Ro*(1-p*.6)+.42*p*.6; H=H+p*.05
    plate('sign',None,al,12.7,(0,.0),-1.1,.16,11,bend=.07,seen=(np.clip(a,0,1),np.clip(H,0,1),np.clip(Ro,0,1),A)); bolt(-5.98,.12,.30,.15,1); bolt(5.90,-.12,.30,.15,4); shoot(name,crop=True)
if __name__=='__main__':
    for a in sys.argv[1:]: {'logo':logo}[a]()
