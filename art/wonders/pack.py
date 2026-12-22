# Colour-grade the renders toward candle gold and pack the thirty-two lantern angles into one 8 by 4 picture.
import numpy as np, os, sys
from PIL import Image, ImageFilter
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../img/wonders/')  # run it from the folder with the renders
def grade(im,gain,tint,g=1.15):
    a=np.asarray(im).astype(np.float32)/255; c=a[...,:3]**2.2; l=c@np.array([.3,.55,.15],np.float32)
    k=np.clip(l/.55,0,1)[...,None]; t=np.array(tint,np.float32)*(1-k)+np.array([1.25,.98,.62],np.float32)*k
    c=(c**g)*gain*t; c=c/(1+np.maximum(c-.75,0)*.6); return np.dstack([np.clip(c,0,1)**(1/2.2),a[...,3]])
def out(a): return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),'RGBA')
S=Image.new('RGBA',(4096,2048)); fs=[f'l{"ab"[k%2]}n_{k//2:02d}.png' for k in range(32)]; fs=[f if os.path.exists(f) else 'lan_05.png' for f in fs]
for k,f in enumerate(fs): S.paste(out(grade(Image.open(f),2.0,(1.45,.62,.20))),((k%8)*512,(k//8)*512))
S.save(D+'lanterns.webp',quality=93,alpha_quality=96,method=6)
im=Image.open('lamp.png'); r=np.asarray(im).astype(np.float32)/255; fl=((r[...,:3].min(-1)>.62)*255).astype(np.uint8); m=np.asarray(Image.fromarray(fl).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)/255
ys=np.nonzero(fl.any(1))[0]; v=np.clip((np.arange(512)-ys[0])/(ys[-1]-ys[0]),0,1)[:,None]; core=np.clip((m-.45)*2,0,1)*np.clip(.35+v*1.1,0,1)
a=grade(im,2.3,(1.5,.66,.22),1.05); F=(fl>0)[...,None]; col=np.dstack([np.ones_like(core),.55+.42*core,.12+.62*core**1.5]); a[...,:3]=np.where(F,col,a[...,:3]); out(a).save(D+'lamp.webp',quality=94,alpha_quality=96,method=6)
b=Image.new('RGBA',(1024,512),(8,14,30,255)); b.alpha_composite(S.crop((512,512,1024,1024)),(0,0)); b.alpha_composite(out(a),(512,0)); b.convert('RGB').save('p.jpg',quality=93)
