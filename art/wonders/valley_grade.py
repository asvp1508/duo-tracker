import OpenEXR,numpy as np,sys
from PIL import Image
e=OpenEXR.File('valley.exr'); ch={}
for p in e.parts:
    for k,c in p.channels.items(): ch[k]=np.array(c.pixels)
if len(sys.argv)>1 and sys.argv[1]=='ls': print({k:v.shape for k,v in ch.items()})
def get(s): 
    return next(v for k,v in ch.items() if k.lower().endswith(s.lower()))
def rgba(name):
    for k,v in ch.items():
        if name in k and v.ndim==3: return v
    return np.stack([get(name+'.'+c) for c in 'RGBA'],-1)
C=rgba('Combined').astype(np.float32); Z=get('Depth.V') if any('Depth.V' in k for k in ch) else get('Depth.Z')
if Z.ndim==3: Z=Z[...,0]
pk=[v for k,v in ch.items() if 'Position' in k]; pos=pk[0] if pk[0].ndim==3 else np.stack([get('Position.'+c) for c in 'XYZ'],-1)
a=np.clip(C[...,3:4],0,1); col=C[...,:3]/np.maximum(a,1e-4)
z=np.minimum(Z,400)[...,None]; h=np.maximum(pos[...,2:3],0)
haze=np.array([.030,.060,.125]); mist=np.array([.065,.115,.20])
col=col*np.array([.92,.97,1.10])
k=1-np.exp(-np.clip(z-3,0,None)/170); col=col*(1-k)+haze*k
m=(1-np.exp(-np.clip(z-4,0,None)/38))*np.exp(-h/1.5)*.85; col=col*(1-m)+mist*m
def tone(c): c=c*1.5; return np.clip(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0,1)
o=tone(col)**(1/2.2)
out=np.concatenate([o,a],-1); im=Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGBA'); im.save('valley.png')
b=Image.new('RGBA',im.size,(16,30,62,255)); b.alpha_composite(im); b.convert('RGB').save('v.jpg',quality=92)
