# Renders the paper lantern in Blender (pip install bpy). lantern.py FIRST LAST SIZE SAMPLES [half], angles out of 16 over a quarter turn;
# 'half' does the in-between ones (lbn_*). Everything is written to /tmp/art; pack.py then makes img/wonders/lanterns.webp.
import bpy, math, sys
HALF=sys.argv[-1]=='half'
if HALF: sys.argv.pop()
N0,N1,RES,SPP=[int(x) for x in sys.argv[-4:]]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True
sc.cycles.max_bounces=10; sc.cycles.transmission_bounces=8
sc.render.film_transparent=True; sc.render.resolution_x=RES; sc.render.resolution_y=RES
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=0
def nt(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); return m,n,n.nodes.new('ShaderNodeOutputMaterial')
# paper: translucent + a little diffuse, fibres, faint creases
m,n,o=nt('paper'); tc=n.nodes.new('ShaderNodeTexCoord')
tr=n.nodes.new('ShaderNodeBsdfTranslucent'); df=n.nodes.new('ShaderNodeBsdfDiffuse'); mx=n.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.22
def noise(scale,vec=(1,1,1),det=8,dist=0):
    mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=vec; n.links.new(tc.outputs['Object'],mp.inputs[0])
    t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=det; t.inputs['Distortion'].default_value=dist
    n.links.new(mp.outputs[0],t.inputs['Vector']); return t.outputs[0]
def ramp(v,a,b,c0,c1):
    r=n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=a; r.color_ramp.elements[1].position=b
    r.color_ramp.elements[0].color=c0; r.color_ramp.elements[1].color=c1; n.links.new(v,r.inputs[0]); return r.outputs[0]
fib=ramp(noise(34,(1,1,.55),12,.9),.28,.72,(.80,.62,.42,1),(.97,.88,.72,1))
cloud=ramp(noise(2.6),.3,.75,(.80,.76,.70,1),(1,1,1,1))
mul=n.nodes.new('ShaderNodeMixRGB'); mul.blend_type='MULTIPLY'; mul.inputs[0].default_value=1; n.links.new(fib,mul.inputs[1]); n.links.new(cloud,mul.inputs[2])
bump=n.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.35; bump.inputs['Distance'].default_value=.02; n.links.new(noise(9,(1,1,.5),6,.6),bump.inputs['Height'])
for s in (tr,df): n.links.new(mul.outputs[0],s.inputs['Color']); n.links.new(bump.outputs[0],s.inputs['Normal'])
n.links.new(tr.outputs[0],mx.inputs[1]); n.links.new(df.outputs[0],mx.inputs[2]); n.links.new(mx.outputs[0],o.inputs[0]); paper=m
m,n,o=nt('wood'); tc=n.nodes.new('ShaderNodeTexCoord'); p=n.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value=.55
n.links.new(ramp(noise(7,(6,1,1),8,1.2),.3,.7,(.035,.016,.008,1),(.13,.062,.028,1)),p.inputs['Base Color']); n.links.new(p.outputs[0],o.inputs[0]); wood=m
m,n,o=nt('flame'); e=n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,.55,.18,1); e.inputs[1].default_value=60; n.links.new(e.outputs[0],o.inputs[0]); flame=m
m,n,o=nt('wax'); p=n.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value=(.9,.8,.6,1); n.links.new(p.outputs[0],o.inputs[0]); wax=m
root=bpy.data.objects.new('root',None); sc.collection.objects.link(root)
def add(me,mat,bev=0):
    ob=bpy.data.objects.new('o',me); sc.collection.objects.link(ob); ob.parent=root; me.materials.append(mat)
    if bev: b=ob.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return ob
def box(c,s,mat,bev=.006):
    x,y,z=[v/2 for v in s]; v=[(c[0]+a*x,c[1]+b*y,c[2]+d*z) for a in(-1,1) for b in(-1,1) for d in(-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; me=bpy.data.meshes.new('b'); me.from_pydata(v,[],f); me.update(); return add(me,mat,bev)
H=1.12; wb,wt=.44,.50  # half widths, slightly wider at the top
import random; random.seed(4)
# four paper walls, bowed a touch so they read as paper, not plastic
for k in range(4):
    a=k*math.pi/2; U,V=28,36; vs=[]
    for j in range(V+1):
        for i in range(U+1):
            u=i/U*2-1; v=j/V; w=wb+(wt-wb)*v; d=w-.030*(1-u*u)*math.sin(math.pi*v)+.006*math.sin(u*7+v*9+k)*(1-u*u)*math.sin(math.pi*v)
            z=.10+v*H+(.012*math.sin(u*5+k*2) if j==V else 0); x,y=u*w,d
            vs.append((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z))
    fs=[(j*(U+1)+i,j*(U+1)+i+1,(j+1)*(U+1)+i+1,(j+1)*(U+1)+i) for j in range(V) for i in range(U)]
    me=bpy.data.meshes.new('p'); me.from_pydata(vs,[],fs); me.update(); ob=add(me,paper); [setattr(q,'use_smooth',True) for q in me.polygons]
# posts, rails, a cross bar in each wall
def bar(a,b,r,mat=wood):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3; s=cu.splines.new('POLY'); s.points.add(1); s.points[0].co=(*a,1); s.points[1].co=(*b,1); cu.use_fill_caps=True
    ob=bpy.data.objects.new('c',cu); sc.collection.objects.link(ob); ob.parent=root; cu.materials.append(mat)
for sx in(-1,1):
    for sy in(-1,1): bar((sx*wb,sy*wb,.04),(sx*(wt+.004),sy*(wt+.004),.10+H+.07),.021)
for z,w in((.10,wb),(.10+H,wt)):
    for s in(-1,1): bar((-w,s*w,z),(w,s*w,z),.015); bar((s*w,-w,z),(s*w,w,z),.015)
box((0,0,.02),(1.22,1.22,.09),wood,.02); box((0,0,-.05),(1.0,1.0,.07),wood,.01)
import bmesh
def lathe(prof,mat,seg=28):
    vs=[];fs=[]
    for r,z in prof:
        for i in range(seg): t=2*math.pi*i/seg; vs.append((r*math.cos(t),r*math.sin(t),z))
    for j in range(len(prof)-1):
        for i in range(seg): fs.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.update(); [setattr(q,'use_smooth',True) for q in me.polygons]; return add(me,mat)
lathe([(0.001,.06),(.11,.06),(.11,.26),(.09,.27),(.001,.262)],wax)
lathe([(.001,.29),(.026,.31),(.036,.35),(.028,.41),(.012,.47),(.001,.52)],flame)
L=bpy.data.lights.new('L','POINT'); L.energy=34; L.color=(1,.43,.115); L.shadow_soft_size=.05; lo=bpy.data.objects.new('L',L); lo.location=(0,0,.40); sc.collection.objects.link(lo)
# faint moonlight so the wood isn't pure black
S=bpy.data.lights.new('S','SUN'); S.energy=.25; S.color=(.5,.66,1); so=bpy.data.objects.new('S',S); so.rotation_euler=(math.radians(50),0,math.radians(35)); sc.collection.objects.link(so)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.05,.08,.16,1); bg.inputs[1].default_value=.25
cam=bpy.data.cameras.new('c'); cam.lens=135; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
el=math.radians(11); D=7.4; tz=.60; co.location=(0,-D*math.cos(el),tz+D*math.sin(el)); co.rotation_euler=(math.pi/2-el,0,0)
for k in range(N0,N1):
    root.rotation_euler=(0,0,math.radians(90*(k+.5*HALF)/16)); sc.render.filepath=f'/tmp/art/l{"b" if HALF else "a"}n_{k:02d}.png'; bpy.ops.render.render(write_still=True)
