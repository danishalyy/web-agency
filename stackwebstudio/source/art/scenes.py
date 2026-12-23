"""Blender scenes for public/art. Needs `pip install bpy` (Python 3.13).
Stills: python scenes.py stills OUT      Hero film frames: python scenes.py film OUT"""
import bpy,sys,math,random,os
from mathutils import Vector
from math import radians as R
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def reset(w,h,spp,transp=6):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=8; c.sample_clamp_indirect=6
    c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.threads=4
    s.render.image_settings.file_format='PNG'; s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - High Contrast'
    return s
def mat(name,col,rough=.4,metal=0,coat=0,trans=0,sheen=0,sss=0):
    m=bpy.data.materials.new(name); 
    try: m.use_nodes=True
    except Exception: pass
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
    b['Base Color'].default_value=srgb(col); b['Roughness'].default_value=rough; b['Metallic'].default_value=metal
    b['Coat Weight'].default_value=coat; b['Coat Roughness'].default_value=.08; b['Transmission Weight'].default_value=trans
    b['Sheen Weight'].default_value=sheen; b['Subsurface Weight'].default_value=sss; b['Subsurface Radius'].default_value=(.3,.3,.3)
    return m
def box(size,loc,m,bev=.12,rot=(0,0,0),seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object
    o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=seg
        bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o
def ball(r,loc,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=96,ring_count=48); o=bpy.context.object
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def area(loc,target,size,energy,col='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=energy; l.color=srgb(col)[:3]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,target,lens=60,shift=(0,0)):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o)
    o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    c.lens=lens; c.shift_x,c.shift_y=shift; bpy.context.scene.camera=o; return o
def world(col,st):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w
    try: w.use_nodes=True
    except Exception: pass
    b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); b.inputs[0].default_value=srgb(col); b.inputs[1].default_value=st
def cyc(m,y=14,z=0):
    # floor sweeping up into a wall
    v=[];f=[];prof=[(-40,z)]+[(y-6+6*math.sin(a),z+6-6*math.cos(a)) for a in [i*math.pi/2/24 for i in range(25)]]+[(y,z+40)]
    for i,(yy,zz) in enumerate(prof): v+=[(-60,yy,zz),(60,yy,zz)]
    f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]
    me=bpy.data.meshes.new('cyc'); me.from_pydata(v,[],f); 
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new('cyc',me); bpy.context.collection.objects.link(o); me.materials.append(m); return o
def render(path):
    s=bpy.context.scene; s.render.filepath=path; bpy.ops.render.render(write_still=True)
def sun(loc,energy,ang=1.2,col='#ffffff'):
    l=bpy.data.lights.new('s','SUN'); l.energy=energy; l.angle=R(ang); l.color=srgb(col)[:3]
    o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o)
    o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def grain(m,scale=60,strength=.12,rv=.12):
    # Fine cast texture so surfaces read as a real material, in object space
    n=m.node_tree.nodes; L=m.node_tree.links; b=next(x for x in n if x.type=='BSDF_PRINCIPLED')
    tc=n.new('ShaderNodeTexCoord'); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=6
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=strength; bp.inputs['Distance'].default_value=.02
    L.new(tc.outputs['Object'],t.inputs['Vector']); L.new(t.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
P=False
def cm(col,r=.5,**k): return grain(mat('m',col,r,**k))
def view(land,port):
    a=port if P else land; return cam(*a)
def light(k=4,fill=250,fc='#ffffff',loc=(-7,-1.6,5.6)):
    sun(loc,k*1.25); area((9,-12,5),(1,0,2),8,fill,fc)
TAU=2*math.pi
def hero(t=0):
    cyc(cm('#1237d6',.6),13); m=cm('#1f52ff',.42); gl=mat('g','#5f8dff',.12,trans=1); 
    world('#2a55ff',.28)
    for i in range(3):
        a=TAU*t+i*1.3
        box((9,4.4,1.05),((i-1)*1.75+.55*math.sin(a)+2.4,0,.95+i*1.7),gl if i==1 else m,.045)
    light(5,350,'#ffb08a')
    view(((-7,-17,6.4),(-1.6,0,2.6),50),((-7,-19,6.6),(1.4,0,1.2),46))
def blocks(t=0):
    cyc(cm('#ee4e14',.6),13); m=cm('#ff6426',.5); w=cm('#fff3ea',.5); world('#ff8a50',.35)
    for r in range(3):
        x=-3.4+r*1.6; widths=[[3,1.6,2.6],[1.6,3.4,2.2],[2.4,2.6,2.2]][r]
        for k,wd in enumerate(widths):
            hot=(r,k)==(2,1); lift=(.95+.55*math.sin(TAU*t)) if hot else 0
            box((wd-.04,4.2,1.35),(x+wd/2+.9,0,.69+r*1.38+lift),w if hot else m,.035); x+=wd
    light(4.4,200); view(((-7,-17,7.4),(-1.2,0,2.7),50),((-7,-19,7.4),(1.9,0,1.0),44))
def pages(t=0):
    cyc(cm('#e79bad',.6),13); m=cm('#ffe3e8',.6); d=cm('#d0154a',.4); world('#ffc4d0',.4)
    for i in range(11):
        w=.5+.5*math.cos(TAU*(t-i/11))
        box((4.2,.07,5.6),(-1.6+i*.95,-1.4+i*.42,2.82),d if i==4 else m,.012,(0,0,R(-30+i*1.5+7*w)))
    light(4,150); view(((-7,-17,5.6),(-2.0,0,2.7),47),((-6,-20,5.6),(2.6,0,.9),44))
def flow(t=0):
    cyc(cm('#0c5a41',.6),13); m=cm('#12805e',.45); b=mat('b','#e4ffb8',.18,coat=.5); world('#2f9d78',.3)
    for i in range(3): box((8.4,3.8,1.25),((1-i)*2.5+2.4,0,.64+i*1.9),m,.045)
    for i in range(2): box((3.4,2.4,.66),((1-i)*2.5+1.2,.3,1.59+i*1.9),m,.02)
    x=[-2.8,1.0,4.4][0]
    ball(.8,(-1.4+1.4*math.sin(TAU*t),-.5,5.87),b); 
    light(5,300,'#c9ffe0'); view(((-7.5,-17,7.8),(-1.3,0,3.75),47),((-6.5,-20,7.6),(1.9,0,1.3),45))
def rack(t=0):
    cyc(cm('#3b1c86',.6),13); m=cm('#5228b4',.42); l=cm('#ffc0ee',.4); world('#6a3ad0',.3)
    for j in range(3):
        n=[5,8,6][j]
        for i in range(n):
            hot=(i,j) in((3,0),(5,1),(1,2)); a=.32*(1+math.sin(TAU*t+j*2)) if hot else 0
            box((3,3.4,.6),(-1.6+j*3.5-a,j*.55-a*.6,.31+i*.72),l if hot else m,.035)
    light(5,380,'#ff9adf'); view(((-7.5,-17,7),(-1.9,0,2.8),48),((-7,-20,7),(1.9,0,1.3),44))
def care(t=0):
    cyc(cm('#e6a90e',.6),13); m=cm('#ffc42e',.5); d=cm('#7a2c12',.45); world('#ffd766',.4)
    q=.5+.5*math.sin(TAU*t)
    for i in range(3):
        box((9,4,1.15),((i-1)*1.9+2.6-(q*1.6 if i==1 else 0),-(q*1.2 if i==1 else 0),.585+i*1.17),d if i==1 else m,.045)
    light(4.3,200); view(((-7,-17,7),(-1,0,2.2),50),((-7,-20,7),(1.8,0,.7),44))
S=dict(hero=hero,blocks=blocks,pages=pages,flow=flow,rack=rack,care=care)
if __name__=='__main__':
    job,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
    for suffix,w,h in (('',1920,1080),('-tall',900,1600)):
        P=h>w
        if job=='stills':
            for name,scene in S.items(): reset(w,h,64); scene(0); render(f'{out}/{name}{suffix}.png')
        else:
            # 40 frames per loop, raised to 24 fps with film.sh
            for i in range(40): reset(1440 if not P else 720,810 if not P else 1280,20); hero(i/40); render(f'{out}/hero{suffix}-{i:03}.png')
