# Renders the small clay lamp with marigolds. Borrows the set-up from the top of lantern.py.
import os,sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lantern.py')).read().split("H=1.12;")[0].replace("N0,N1,RES,SPP=[int(x) for x in sys.argv[-4:]]","RES,SPP=512,192"))
import math
def lathe(prof,mat,seg=96,wob=None):
    vs=[];fs=[]
    for r,z in prof:
        for i in range(seg):
            t=2*math.pi*i/seg; k=1
            if wob: k=1+wob*max(0,math.cos(t+math.pi/2))**8*(r/.5)
            vs.append((r*k*math.cos(t),r*k*math.sin(t),z))
    for j in range(len(prof)-1):
        for i in range(seg): fs.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.update(); [setattr(q,'use_smooth',True) for q in me.polygons]; return add(me,mat)
m,n,o=nt('clay'); tc=n.nodes.new('ShaderNodeTexCoord'); p=n.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value=.7
n.links.new(ramp(noise(8),.3,.7,(.20,.055,.020,1),(.42,.14,.055,1)),p.inputs['Base Color']); n.links.new(p.outputs[0],o.inputs[0]); clay=m
m,n,o=nt('oil'); p=n.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value=(.55,.25,.03,1); p.inputs['Roughness'].default_value=.05; n.links.new(p.outputs[0],o.inputs[0]); oil=m
m,n,o=nt('petal'); a=n.nodes.new('ShaderNodeBsdfTranslucent'); b=n.nodes.new('ShaderNodeBsdfDiffuse'); x=n.nodes.new('ShaderNodeMixShader'); a.inputs[0].default_value=(.95,.42,.10,1); b.inputs[0].default_value=(.85,.30,.06,1); n.links.new(a.outputs[0],x.inputs[1]); n.links.new(b.outputs[0],x.inputs[2]); n.links.new(x.outputs[0],o.inputs[0]); petal=m
m,n,o=nt('leaf'); p=n.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value=(.02,.06,.015,1); n.links.new(p.outputs[0],o.inputs[0]); leaf=m
lathe([(.001,-.02),(.62,.0),(.70,.05),(.68,.055),(.60,.02),(.001,.0)],leaf)
lathe([(.001,.05),(.20,.05),(.36,.15),(.43,.28),(.44,.31),(.415,.31),(.34,.18),(.18,.10),(.001,.09)],clay,wob=.22)
lathe([(.001,.245),(.385,.245)],oil)
import random; random.seed(3)
for ring,(n0,r,tilt,L) in enumerate([(26,.50,.25,.13),(24,.54,.55,.12),(22,.58,.05,.13)]):     # marigolds round the leaf
    for i in range(n0):
        t=2*math.pi*(i+random.random()*.5)/n0; vs=[];U=6;V=5
        for a in range(U+1):
            for b in range(V+1):
                u=a/U;v=b/V*2-1; w=.055*math.sin(math.pi*min(1,u*.85+.12)); rr=r+u*L*math.cos(tilt)-.05; z=.05+ring*.012+u*L*math.sin(tilt)+.03*u*u+.012*v*v; y=v*w; vs.append((rr*math.cos(t)-y*math.sin(t),rr*math.sin(t)+y*math.cos(t),z))
        fs=[(a*(V+1)+b,a*(V+1)+b+1,(a+1)*(V+1)+b+1,(a+1)*(V+1)+b) for a in range(U) for b in range(V)]
        me=bpy.data.meshes.new('p'); me.from_pydata(vs,[],fs); me.update(); add(me,petal)
f=lathe([(.001+.056*math.sin(math.pi*(k/24)**.62)**1.15*(1-.25*k/24),.34*k/24) for k in range(25)],flame,32); f.location=(0,-.36,.30)
L=bpy.data.lights.new('L','POINT'); L.energy=20; L.color=(1,.50,.17); L.shadow_soft_size=.05; lo=bpy.data.objects.new('L',L); lo.location=(0,-.30,.74); sc.collection.objects.link(lo)
G=bpy.data.lights.new('G','POINT'); G.energy=26; G.color=(1,.50,.18); G.shadow_soft_size=.4; go=bpy.data.objects.new('G',G); go.location=(.3,-1.5,1.0); sc.collection.objects.link(go)
S=bpy.data.lights.new('S','SUN'); S.energy=.25; S.color=(.5,.66,1); so=bpy.data.objects.new('S',S); so.rotation_euler=(math.radians(50),0,math.radians(35)); sc.collection.objects.link(so)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.05,.08,.16,1); bg.inputs[1].default_value=.25
cam=bpy.data.cameras.new('c'); cam.lens=135; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
el=math.radians(17); D=7.4; tz=.60; co.location=(0,-D*math.cos(el),tz+D*math.sin(el)); co.rotation_euler=(math.pi/2-el,0,0)
flame.node_tree.nodes['Emission'].inputs[1].default_value=9
sc.render.filepath='/tmp/art/lamp.png'; bpy.ops.render.render(write_still=True)
