"""Blender scenes for the site's images and closing film. Needs `pip install bpy` (Python 3.13).
Stills: python scenes.py stills OUT [names]     Film frames: python scenes.py film OUT"""
import bpy,sys,math,os,random
from mathutils import Vector
R=math.radians
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def reset(w,h,spp):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=10; c.transmission_bounces=8; c.sample_clamp_indirect=5; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.file_format='PNG'
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
def nodes(m):
    try: m.use_nodes=True
    except Exception: pass
    return next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def mat(col,rough,metal=0,trans=0,coat=0,bump=0,scale=(60,60,60),aniso=0):
    m=bpy.data.materials.new('m'); b=nodes(m); i=b.inputs
    i['Base Color'].default_value=lin(col); i['Roughness'].default_value=rough; i['Metallic'].default_value=metal; i['Transmission Weight'].default_value=trans
    i['Coat Weight'].default_value=coat; i['Coat Roughness'].default_value=.12; i['Anisotropic'].default_value=aniso
    if bump:
        n=m.node_tree.nodes; L=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1; t.inputs['Detail'].default_value=5; bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
        L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs['Vector']); L.new(t.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
glass=lambda:mat('#dfeaf0',.04,trans=1)
cobalt=lambda:mat('#2454f5',.3)
metal=lambda:mat('#c9d0d2',.34,metal=1,bump=.18,scale=(3,160,160),aniso=.5)
ceramic=lambda:mat('#e4e6e1',.42,coat=.25,bump=.06)
dark=lambda:mat('#46555b',.5,coat=.2,bump=.08)
def box(size,loc,m,bev=.06,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=5; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def fins(size,loc,m,n=46):
    w,d,h=size; x,y,z=loc; p=w/n
    for k in range(n): box((p*.52,d,h),(x-w/2+p*(k+.5),y,z),m,.018)
    for s in (-1,1): box((w-.06,d*.1,h*.36),(x,y+s*d*.26,z),m,.02)
def glassy(size,loc,rot=(0,0,0)):
    w,d,h=size; box(size,loc,glass(),.07,rot); box((w*.93,d*.88,.03),(loc[0],loc[1],loc[2]-h*.22),cobalt(),.008,rot)
def light(loc,target,sx,sy,e,col='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=lin(col)[:3]; o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o)
    o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,target,lens,focus=None,f=2.8):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.lens=lens; bpy.context.scene.camera=o
    if focus: c.dof.use_dof=True; c.dof.focus_distance=(Vector(focus)-Vector(loc)).length; c.dof.aperture_fstop=f
def studio(floor='#2c3437',key=1.0,world='#969fa1',ws=.42):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w
    try: w.use_nodes=True
    except Exception: pass
    b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); b.inputs[0].default_value=lin(world); b.inputs[1].default_value=ws
    v=[];prof=[(-60,0)]+[(4+10*math.sin(a),10-10*math.cos(a)) for a in [i*math.pi/2/24 for i in range(25)]]+[(14,60)]
    for y,z in prof: v+=[(-80,y,z),(80,y,z)]
    me=bpy.data.meshes.new('c'); me.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)])
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o); me.materials.append(mat(floor,.55,bump=.03))
    light((-7,-16,9),(1,0,1.5),12,7,1100*key); light((3,2,13),(3,13,4),14,2,1500*key,'#dfe9ef')
    light((-6,-3,11),(1,0,1),7,3,1500*key); light((9,1,6),(1,0,2),2,7,700*key,'#e6eefc'); light((-9,-9,3),(0,0,1.5),1.2,8,260*key,'#fff3e2')
VIEW=((-7,-16,6.6),(-1.6,0,1.9),52)
def wordpress():
    studio(); random.seed(4)
    for r in range(3):
        x=-2.6+r*1.6
        for k,wd in enumerate([[3,1.6,2.6],[1.6,3.4,2.2],[2.4,2.6,2.2]][r]):
            hot=(r,k)==(2,1); s=(wd-.05,3.8,1.25); p=(x+wd/2+.9,0,.64+r*1.28+(.9 if hot else 0))
            glassy(s,p) if hot else box(s,p,ceramic(),.05); x+=wd
    cam((-6.4,-17,7.4),(-.4,0,2.35),50)
def web():
    studio()
    for i in range(9):
        p=(.2+i*1.02,-1.2+i*.5,2.5); rz=R(-26+i*1.4)
        if i%3==1: box((3.8,.1,5),p,cobalt() if i==4 else ceramic(),.02,(0,0,rz))
        else: box((3.8,.12,5),p,glass(),.03,(0,0,rz))
    cam((-6.5,-16,5),(-1.2,0,2.4),50)
def software():
    studio()
    for i in range(3):
        x=(1-i)*2.1+2.4; z=.6+i*1.75
        if i==1: glassy((7.6,3.4,1),(x,0,z))
        else: fins((7.6,3.4,1),(x,0,z),metal())
    cam((-6.6,-16,6.4),(-.6,0,2.5),52)
def hosting():
    studio()
    for j,n in enumerate((5,8,6)):
        for i in range(n):
            hot=(i,j) in((3,0),(5,1),(1,2)); p=(-.6+j*3.4-(.3 if hot else 0),j*.7-(.25 if hot else 0),.3+i*.68)
            glassy((2.9,3.2,.54),p) if hot else box((2.9,3.2,.54),p,(dark if i%2 else metal)(),.035)
    cam((-7,-16,6.4),(-1.1,0,2.6),50)
def support():
    studio()
    box((8,3.8,1.1),(1.2,0,.56),ceramic(),.05); box((8,3.8,1.1),(4.2,0,3.35),ceramic(),.05,(0,0,0)); glassy((8,3.8,1.1),(1.4,-1.1,1.95))
    cam(*VIEW)
def trio(z=(.55,1.95,3.35)):
    box((7.6,3.4,1),(0,0,z[0]),ceramic(),.06); fins((7.6,3.4,1),(1.4,0,z[1]),metal()); glassy((7.6,3.4,1),(2.8,0,z[2]))
def macro():
    studio(); trio((.55,1.72,2.89)); cam((-7.2,-6.4,4.6),(-1.2,-1.4,2.0),62,(-2.2,-1.7,2.2),1.6)
def film(t=0):
    studio(); trio((.55,1.72,2.89)); a=2*math.pi*t
    light((-3+7*math.cos(a),-5,6),(1,0,2),.6,6,420); cam((-5.4+.9*math.sin(a),-8.6,3.7+.25*math.cos(a)),(-.2+.5*math.sin(a),0,1.75),50,(-.6,-1.7,2.2),2)
S=dict(wordpress=(wordpress,1920,1080),web=(web,1920,1080),software=(software,1920,1080),hosting=(hosting,1920,1080),support=(support,1920,1080),macro=(macro,1200,1500),film=(film,1280,720))
if __name__=='__main__':
    job,out=sys.argv[1:3]; k=float(os.environ.get('SCALE','1')); os.makedirs(out,exist_ok=True)
    if job=='stills':
        for n in (sys.argv[3].split(',') if len(sys.argv)>3 else [x for x in S if x!='film']):
            f,w,h=S[n]; reset(int(w*k),int(h*k),int(96*max(k,.35))); f(); bpy.context.scene.render.filepath=f'{out}/{n}.png'; bpy.ops.render.render(write_still=True)
    else:
        # 48 frames per eight-second loop, raised to 24 fps by film.sh
        for i in range(48):
            p=f'{out}/{i:03}.png'
            if os.path.exists(p): continue
            reset(1280,720,28); film(i/48); bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
