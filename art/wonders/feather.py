# A peacock eye feather drawn barb by barb: each barb is a curved hair whose colour comes from where it crosses the eye.
import numpy as np, math
from PIL import Image
try: import skia
except ImportError: raise SystemExit('need skia')
W,H,S=640,1280,3
rng=np.random.default_rng(5)
sf=skia.Surface(W*S,H*S); c=sf.getCanvas(); c.clear(0); c.scale(W*S,W*S)   # units: width=1, height=2, y down
ex,ey=.5,.50
def lerp(a,b,t): return [a[i]+(b[i]-a[i])*t for i in range(3)]
def ramp(v,st):
    for (a,ca),(b,cb) in zip(st,st[1:]):
        if v<=b: return lerp(ca,cb,max(0,min(1,(v-a)/(b-a))))
    return st[-1][1]
GR=(.30,.36,.07);GD=(.74,.60,.16);BR=(.42,.21,.06);GN=(.20,.52,.22);TQ=(.03,.66,.66);TB=(.04,.42,.80);IN=(.05,.05,.30);LO=(.42,.46,.12)
def eye(x,y):
    dx,dy=(x-ex),(y-ey); 
    r=math.hypot(dx/.235,dy/.29)                      # outer rings, egg shaped
    hx,hy=dx/.098,(dy-.035)/.108                       # the dark heart, notched at the top
    hr=math.hypot(hx,hy*(1 if hy>0 else 1.0))+max(0,-hy)*max(0,.62-abs(hx))*1.15
    if hr<1: return lerp(IN,(.10,.05,.34),hr*.6)
    if hr<1.10: return lerp((.06,.10,.45),TB,(hr-1)/.10)
    q=math.hypot(dx/.158,(dy-.012)/.178)
    if q<1: return lerp(TB,TQ,min(1,max(0,(q-.55)/.40)))
    return ramp(r,[(.62,(.10,.55,.42)),(.68,BR),(.90,(.56,.33,.09)),(.97,GD),(1.04,(.62,.62,.16)),(1.14,GN),(1.3,LO),(1.7,GR),(3,(.24,.30,.07))])
def barb(p0,p1,p2,w0,al,dens):
    n=46; pts=[]
    for i in range(n+1):
        t=i/n; a=(1-t)**2;b=2*t*(1-t);d=t*t; pts.append((a*p0[0]+b*p1[0]+d*p2[0],a*p0[1]+b*p1[1]+d*p2[1]))
    sh=.72+.5*rng.random(); 
    for i in range(n):
        x,y=pts[i]; x2,y2=pts[i+1]; t=i/n; r,g,b=eye((x+x2)/2,(y+y2)/2)
        in_eye=math.hypot((x-ex)/.25,(y-ey)/.31)<1
        k=sh*(.80+.35*math.sin(t*9+p0[1]*40)**2); w=w0*(1-t**3*.75)*(1.25 if in_eye else 1); a=al*(1 if t<.8 else (1-t)/.2)
        p=skia.Paint(AntiAlias=True,StrokeWidth=w,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap,Color4f=skia.Color4f(min(1,r*k),min(1,g*k),min(1,b*k),a)); c.drawLine(x,y,x2+(x2-x)*.12,y2+(y2-y)*.12,p)
        if dens and i%2==0 and t>.1:   # barbules: the fine fuzz along each barb
            L=.010*(1-t*.5); ang=math.atan2(y2-y,x2-x)
            for s in(-1,1):
                q=skia.Paint(AntiAlias=True,StrokeWidth=.0009,Style=skia.Paint.kStroke_Style,Color4f=skia.Color4f(min(1,r*k*1.15),min(1,g*k*1.15),min(1,b*k*1.1),.42*a)); c.drawLine(x,y,x+L*math.cos(ang+s*.75),y+L*math.sin(ang+s*.75),q)
rx=lambda y:.5+.012*math.sin(y*2.2)
bs=[]
for i in range(520):                                  # from the base up to the crown
    u=i/520; y=1.93-u*1.31
    for s in(-1,1):
        near=max(0,min(1,(1.18-y)/.45)); L=(.20+.22*near)*(.86+.22*rng.random()); 
        if y>1.45: L*=.55+.45*(1.93-y)/.48
        up=.62+.50*near; loose=(1-near)*.10*rng.normal()
        if (1-near)>.4 and rng.random()<.45: continue
        an=math.radians(62-34*near+rng.normal()*3); ex2=s*math.sin(an)*L; ey2=-math.cos(an)*L*up-.05
        x0=rx(y); bs.append(((x0,y),(x0+ex2*.55,y+ey2*.35),(x0+ex2+loose*.4,y+ey2+loose+.03*(1-near)),.0030+.0012*near,.95,True))
for i in range(300):                                  # the crown fan over the eye
    a=math.radians(-112+224*i/299+rng.normal()*.8); y=.46+.0*rng.random(); L=(.36-.015*abs(math.sin(a)))*(.90+.14*rng.random())
    bs.append(((.5+.03*math.sin(a),y+.10),(.5+math.sin(a)*L*.45,y-math.cos(a)*L*.42),(.5+math.sin(a)*L*1.02,y-math.cos(a)*L*1.02+.05*abs(math.sin(a))),.0042,.97,True))
for i in range(7000):                                  # fine fill so the eye reads as one velvet surface
    a=rng.random()*6.283; r=math.sqrt(rng.random())*.222; x=.5+r*math.cos(a); y=ey+.01+r*1.2*math.sin(a); d=math.atan2(x-.5,1.05-y); L=.055
    bs.insert(0,((x,y),(x+math.sin(d)*L*.5,y-math.cos(d)*L*.5),(x+math.sin(d)*L,y-math.cos(d)*L),.0052,.9,False))
for b in bs: barb(*b)
for i in range(240):                                  # the quill
    t=i/240; y=1.985-t*1.30; w=.0125*(1-t*.88); col=lerp((.80,.72,.50),(.35,.28,.10),t)
    for dx,k in((0,1),(-w*.22,1.25)):
        p=skia.Paint(AntiAlias=True,StrokeWidth=w if not dx else w*.3,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap,Color4f=skia.Color4f(*[min(1,v*k) for v in col],1)); c.drawLine(rx(y)+dx,y,rx(y-.009)+dx,y-.009,p)
a=sf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType)
im=Image.fromarray(a,'RGBA').resize((W,H),Image.LANCZOS); im.save('/tmp/art/feather.png')
b=Image.new('RGBA',im.size,(22,14,6,255)); b.alpha_composite(im); b.convert('RGB').save('/tmp/art/f.jpg',quality=93)
