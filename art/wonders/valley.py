# Builds and renders the moonlit valley in Blender: python valley.py 4096 40, then valley_grade.py adds mist and colour.
import bpy, math, sys, numpy as np
W,SPP=int(sys.argv[-2]),int(sys.argv[-1]); Hh=W//4
rng=np.random.default_rng(11)
P=rng.permutation(4096); P=np.concatenate([P,P,P]); G=rng.random(4096)*2*np.pi
def pn(x,y):
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);xf=x-xi;yf=y-yi;u=xf**3*(xf*(xf*6-15)+10);v=yf**3*(yf*(yf*6-15)+10)
    def g(a,b): t=G[P[(P[(xi+a)&4095]+yi+b)&4095]]; return np.cos(t)*(xf-a)+np.sin(t)*(yf-b)
    return (g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v
def ridged(x,y,o):
    s=0;a=1.;w=1.;f=1.
    for i in range(o):
        n=(1-np.abs(pn(x*f+i*19.7,y*f-i*7.3))*1.9)**2; n=n*w; w=np.clip(n*1.7,0,1); s=s+n*a; f*=2.07;a*=.5
    return s/1.7
def fb(x,y,o): 
    s=0;a=1.;f=1.
    for i in range(o): s=s+pn(x*f+i*31.1,y*f+i*3.3)*a; f*=2.;a*=.5
    return s
def center(y): return .9*np.sin(y*.045+.3)*np.minimum(y/20,1.5)+y*.012
def height(x,y):
    dx=np.abs(x-center(y)+.5*fb(x*.25,y*.25,3)); half=2.6+.012*y; d=dx-half
    bank=np.clip(d,0,None); wx=x+2.2*fb(x*.09,y*.09,4); wy=y+2.2*fb(x*.09+7,y*.09+3,4)
    r=ridged(wx*.030+3.1,wy*.030+8.2,8); amp=1-np.exp(-(np.clip(bank-1.5,0,None)/16)**1.5)
    foot=(.04+.10*fb(x*.8,y*.8,4))*np.clip(bank*2,0,1)+.13*bank/(1+bank*.06)
    h=foot+amp*(1.5+r*11.5)*(1+.35*np.clip((y-60)/90,0,1))
    ry=np.clip((y-125)/70,0,1); ry=ry*ry*(3-2*ry)
    close=ry*(4+ridged((x+6*fb(x*.03,y*.03,3))*.0165+8.4,y*.0165+1.2,8)*33)
    return np.maximum(np.where(d<0,-.05,np.maximum(h,0)-.02),close-.05)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
NA,ND=int(W*.42),1250
t=np.tan(np.radians(41)); ax=np.linspace(-t,t,NA); dist=2.2*(330/2.2)**np.linspace(0,1,ND)
A,Dd=np.meshgrid(ax,dist); X=A*Dd; Y=Dd; Z=height(X,Y)
co=np.stack([X,Y,Z],-1).reshape(-1,3).astype(np.float32); idx=np.arange(NA*ND).reshape(ND,NA)
f=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4)
me=bpy.data.meshes.new('t'); me.vertices.add(len(co)); me.vertices.foreach_set('co',co.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
ob=bpy.data.objects.new('t',me); sc.collection.objects.link(ob)
m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.8
geo=n.nodes.new('ShaderNodeNewGeometry'); sx=n.nodes.new('ShaderNodeSeparateXYZ'); sn=n.nodes.new('ShaderNodeSeparateXYZ'); n.links.new(geo.outputs['Position'],sx.inputs[0]); n.links.new(geo.outputs['Normal'],sn.inputs[0])
ns=n.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=1.6; ns.inputs['Detail'].default_value=12; n.links.new(geo.outputs['Position'],ns.inputs['Vector'])
def ma(op,a,b2,c=None):
    q=n.nodes.new('ShaderNodeMath'); q.operation=op
    for i,v in enumerate((a,b2) if c is None else (a,b2,c)):
        if isinstance(v,(int,float)): q.inputs[i].default_value=v
        else: n.links.new(v,q.inputs[i])
    return q.outputs[0]
def mp(v,a,c): 
    q=n.nodes.new('ShaderNodeMapRange'); q.interpolation_type='SMOOTHSTEP'; n.links.new(v,q.inputs[0]); q.inputs[1].default_value=a; q.inputs[2].default_value=c; return q.outputs[0]
snow=ma('MULTIPLY',mp(ma('ADD',sx.outputs[2],ma('MULTIPLY',ns.outputs[0],5)),6.5,10.5),mp(ma('ADD',sn.outputs[2],ma('MULTIPLY',ns.outputs[0],.25)),.62,.80))
def mix(fac,a,b2):
    q=n.nodes.new('ShaderNodeMixRGB'); n.links.new(fac,q.inputs[0])
    for i,v in((1,a),(2,b2)):
        if isinstance(v,tuple): q.inputs[i].default_value=v
        else: n.links.new(v,q.inputs[i])
    return q.outputs[0]
rock=mix(ns.outputs[0],(.055,.06,.07,1),(.17,.17,.18,1)); forest=mix(ns.outputs[0],(.008,.013,.012,1),(.03,.045,.035,1))
c=mix(mp(ma('ADD',sx.outputs[2],ma('MULTIPLY',ns.outputs[0],4)),3.6,6.2),forest,rock); c=mix(snow,c,(.80,.85,.92,1)); n.links.new(c,b.inputs['Base Color'])
bp=n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.6; bp.inputs['Distance'].default_value=.25; n.links.new(ns.outputs[0],bp.inputs['Height']); n.links.new(bp.outputs[0],b.inputs['Normal']); me.materials.append(m)
# conifers: whorls of drooping branches, a few shapes, instanced
tm=bpy.data.materials.new('tree'); tm.use_nodes=True; tb=tm.node_tree.nodes['Principled BSDF']; tb.inputs['Base Color'].default_value=(.012,.022,.018,1); tb.inputs['Roughness'].default_value=.9
trees=[]
for k in range(5):
    vs=[];fs=[]; wh=26; 
    for j in range(wh):
        z=.10+.88*j/wh; r=(1-z)**.85*.21*(.75+.5*rng.random()); nb=9
        for i in range(nb):
            a=2*np.pi*(i+rng.random()*.8)/nb; rr=r*(.7+.6*rng.random()); ww=.020+.05*(1-z); i0=len(vs); ca,sa=np.cos(a),np.sin(a)
            vs+= [(0,0,z+.035),(ca*rr*.6-sa*ww,sa*rr*.6+ca*ww,z-rr*.20),(ca*rr,sa*rr,z-rr*.45),(ca*rr*.6+sa*ww,sa*rr*.6-ca*ww,z-rr*.20)]; fs+=[(i0,i0+1,i0+2,i0+3)]
    i0=len(vs); vs+=[(-.012,0,0),(.012,0,0),(0,0,1.03),(0,-.012,0),(0,.012,0)]; fs+=[(i0,i0+1,i0+2),(i0+3,i0+4,i0+2)]
    q=bpy.data.meshes.new('tr'); q.from_pydata(vs,[],fs); q.update(); q.materials.append(tm); trees.append(q)
n0=0
cand=260000; yy=4.5*(95/4.5)**rng.random(cand); xx=(rng.random(cand)*2-1)*t*yy; hh=height(xx,yy); den=fb(xx*.7,yy*.7,3)
ok=(hh>.03)&(hh<3.2)&(den>-.45); xx,yy,hh=xx[ok][:70000],yy[ok][:70000],hh[ok][:70000]
for x,y,z in zip(xx,yy,hh):
    o=bpy.data.objects.new('i',trees[n0%5]); s=.17*(.55+.9*rng.random()); o.location=(x,y,z-.01); o.scale=(s,s,s*(1+.35*rng.random())); o.rotation_euler=(0,0,rng.random()*6.28); sc.collection.objects.link(o); n0+=1
S=bpy.data.lights.new('S','SUN'); S.energy=3.2; S.color=(.62,.76,1); S.angle=.02; so=bpy.data.objects.new('S',S); so.rotation_euler=(math.radians(58),0,math.radians(-128)); sc.collection.objects.link(so)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.10,.17,.36,1); bg.inputs[1].default_value=.35
cam=bpy.data.cameras.new('c'); cam.sensor_width=36; cam.lens=18/.767; cam.shift_y=Hh/2/W; cam.clip_end=2000; cam.clip_start=.01; c=bpy.data.objects.new('c',cam); c.location=(0,0,.016); c.rotation_euler=(math.pi/2,0,0); sc.collection.objects.link(c); sc.camera=c
sc.render.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; sc.render.film_transparent=True; sc.render.resolution_x=W; sc.render.resolution_y=Hh
sc.view_layers[0].use_pass_z=True; sc.view_layers[0].use_pass_position=True
im=sc.render.image_settings
try: im.media_type='MULTI_LAYER_IMAGE'
except Exception as e: print(e)
im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='32'; sc.render.filepath='/tmp/art/valley.exr'; bpy.ops.render.render(write_still=True); print('trees',n0)
