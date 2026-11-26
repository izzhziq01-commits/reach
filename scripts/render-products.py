"""Original exhibition product plates. Run with Blender -b -t 8 -P this_file -- output."""
import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

OUT = Path(sys.argv[sys.argv.index('--') + 1])
OUT.mkdir(parents=True, exist_ok=True)
PI = math.pi
TAU = math.tau

def rgb(hex_code):
    values = [int(hex_code[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in values)

def material(name, color, metal=0, rough=.36, coat=.18, grain=0, glow=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    p = tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*rgb(color), 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Emission Color'].default_value = (*rgb(color), 1)
    p.inputs['Emission Strength'].default_value = glow
    if grain:
        noise = tree.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 67
        noise.inputs['Detail'].default_value = 3
        coord = tree.nodes.new('ShaderNodeTexCoord')
        tree.links.new(coord.outputs['Object'], noise.inputs['Vector'])
        bump = tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = grain
        bump.inputs['Distance'].default_value = .015
        tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'], p.inputs['Normal'])
    return m

def optical_material():
    m = bpy.data.materials.new('Sightline · transparent optical polymer')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    transparent = n.new('ShaderNodeBsdfTransparent')
    transparent.inputs[0].default_value = (.93, .97, .98, 1)
    glossy = n.new('ShaderNodeBsdfGlossy')
    glossy.inputs['Color'].default_value = (.57, .84, .91, 1)
    glossy.inputs['Roughness'].default_value = .14
    mix = n.new('ShaderNodeMixShader')
    fresnel = n.new('ShaderNodeFresnel')
    fresnel.inputs['IOR'].default_value = 1.33
    l.new(fresnel.outputs[0], mix.inputs[0])
    l.new(transparent.outputs[0], mix.inputs[1])
    l.new(glossy.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], n.new('ShaderNodeOutputMaterial').inputs[0])
    return m

def mesh(name, vertices, faces, m, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(m)
    if smooth:
        for face in data.polygons:
            face.use_smooth = True
    return ob

def bevel(ob, radius, segments=5):
    mod = ob.modifiers.new('Machined edge', 'BEVEL')
    mod.width, mod.segments = radius, segments
    mod.limit_method = 'ANGLE'
    normal = ob.modifiers.new('Face-weighted normals', 'WEIGHTED_NORMAL')
    normal.keep_sharp = True
    return ob

def path(w, h, r, offset=(0,0), segments=14):
    x, y = offset
    return [(x + sx*(w/2-r) + r*math.cos((q+j/segments)*PI/2),
             y + sy*(h/2-r) + r*math.sin((q+j/segments)*PI/2))
            for q,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1)))
            for j in range(segments+1)]

def slab(name,w,h,d,r,xyz,m,edge=.05):
    x,y,z = xyz
    outline = path(w,h,r,(x,y))
    count = len(outline)
    verts = [(u,v,z+q*d/2) for q in (-1,1) for u,v in outline]
    faces = [tuple(range(count-1,-1,-1)), tuple(range(count,2*count))]
    faces += [(i,(i+1)%count,(i+1)%count+count,i+count) for i in range(count)]
    return bevel(mesh(name, verts, faces, m),edge)

def cylinder(name,r,d,xyz,m,edge=.027):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=d,location=xyz)
    ob = bpy.context.object
    ob.name = name
    ob.data.materials.append(m)
    for poly in ob.data.polygons:
        poly.use_smooth = len(poly.vertices) == 4
    return bevel(ob,edge)

def tube(name,points,r,m,closed=False):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions='3D'
    curve.bevel_depth,curve.bevel_resolution,curve.resolution_u = r, 5, 16
    curve.use_fill_caps=True
    s = curve.splines.new('BEZIER')
    s.bezier_points.add(len(points)-1)
    for p,co in zip(s.bezier_points,points):
        p.co=co
        p.handle_left_type=p.handle_right_type='AUTO'
    s.use_cyclic_u=closed
    ob=bpy.data.objects.new(name,curve)
    bpy.context.collection.objects.link(ob)
    curve.materials.append(m)
    return ob

def text(name,value,xyz,size,m):
    curve=bpy.data.curves.new(name,'FONT')
    curve.body,curve.size,curve.align_x,curve.align_y = value,size,'CENTER','CENTER'
    ob=bpy.data.objects.new(name,curve)
    bpy.context.collection.objects.link(ob)
    ob.location=xyz
    curve.materials.append(m)
    return ob

def transform(items, turn=0, xyz=(0,0,0)):
    rig=bpy.data.objects.new('Product datum',None)
    bpy.context.collection.objects.link(rig)
    for obj in items:
        obj.parent=rig
    rig.rotation_euler.z=math.radians(turn)
    rig.location=xyz
    return rig

def setup(color, scale, angle=(2.8,-8.8,14)):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    s=bpy.context.scene
    s.render.engine='CYCLES'
    s.cycles.samples=36
    s.cycles.use_denoising=True
    s.cycles.transparent_max_bounces=12
    s.render.resolution_x=1440
    s.render.resolution_y=1008
    s.render.resolution_percentage=100
    s.render.image_settings.file_format='PNG'
    s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX'
    s.world=bpy.data.worlds.new('Warm studio fill')
    s.world.use_nodes=True
    s.world.node_tree.nodes['Background'].inputs[0].default_value=(.30,.29,.32,1)
    s.world.node_tree.nodes['Background'].inputs[1].default_value=.32
    bpy.ops.object.camera_add(location=angle)
    camera=bpy.context.object
    camera.rotation_euler=(-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.type='ORTHO'
    camera.data.ortho_scale=scale
    s.camera=camera
    for name, pos, energy, warmth, size in [
        ('Key softbox',(-5,-3,9),2100,(1,.88,.75),5.3),
        ('Long edge reflector',(3,6,7),1640,(.77,.87,1),4),
        ('Front bounce',(6,-5,5),360,(1,.95,.90),4.8)]:
        bpy.ops.object.light_add(type='AREA',location=pos)
        ob=bpy.context.object
        ob.name=name
        ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
        ob.data.energy,ob.data.color,ob.data.size=energy,warmth,size
    surface=slab('Seamless studio surface',100,100,.1,2,(0,0,-.051),material('Fine-grained dyed surface',color,rough=.82,coat=0,grain=.20))
    return surface

def render(name, visible, surface=None, scale=None, shift=(0,0)):
    s=bpy.context.scene
    for ob in s.objects:
        if ob.type not in {'EMPTY','LIGHT','CAMERA'}:
            ob.hide_render = ob not in visible and ob != surface
    s.render.film_transparent=surface is None
    previous=s.camera.data.ortho_scale
    if scale:
        s.camera.data.ortho_scale=scale
    s.camera.data.shift_x,s.camera.data.shift_y=shift
    s.render.filepath=str(OUT/f'{name}.png')
    bpy.ops.render.render(write_still=True)
    s.camera.data.ortho_scale=previous
    s.camera.data.shift_x,s.camera.data.shift_y=0,0

def phone(surface):
    rail=material('Graphite anodized aluminum','4a5553',.69,.27,grain=.14)
    cut=material('Polished bevel','7e9291',.78,.23)
    black=material('Ceramic front glass','161b23',.19,.24,.35)
    screen=material('Layered OLED','303b3c',.16,.29,.27,glow=.075)
    print_white=material('Live display digits','e1e9e3',rough=.38,glow=.62)
    green=material('Charging OLED phosphor','82d6ad',rough=.32,glow=.7)
    polymer=material('Charger · ceramic-loaded polymer','ccbeb0',.13,.34,.24,grain=.17)
    ceramic=material('Charger face','dcd3c5',.08,.43,grain=.2)
    silicone=material('Braided lead / bumper ring','75736d',.1,.51,grain=.32)
    puck=[cylinder('Wireless charger machined shell',1.55,.23,(0,0,.145),polymer),
          cylinder('Inset ceramic charging face',1.48,.06,(0,0,.252),ceramic),
          cylinder('Silicone foot',1.42,.07,(0,0,.047),silicone)]
    puck += [tube('Fine perimeter join',[(1.40*math.cos(a*TAU/36),1.40*math.sin(a*TAU/36),.282) for a in range(36)],.012,polymer,True)]
    puck += [slab('USB-C strain relief',.3,.54,.18,.12,(0,1.57,.13),polymer,.035),
             slab('USB-C braided overmould',.24,.46,.14,.11,(0,1.86,.097),silicone,.018),
             tube('Braided charging cable',[(0,1.95,.09),(-.10,2.58,.09),(-.68,3.2,.09),(-1.80,3.37,.09),(-3.05,2.94,.09),(-4.1,2.46,.09)],.071,silicone)]
    transform(puck,-24)
    handset=[slab('Anodized frame',3.55,7.24,.34,.45,(0,0,.461),rail,.073),
             slab('Diamond-cut rim',3.50,7.17,.051,.44,(0,0,.625),cut,.017),
             slab('Continuous cover glass',3.44,7.11,.065,.43,(0,0,.649),black,.026),
             slab('Inset OLED perimeter',3.20,6.86,.021,.37,(0,0,.682),screen,.008),
             slab('Front sensor capsule',.62,.16,.013,.075,(0,3.11,.70),black,.004)]
    for x,y,l in [(-1.785,1.63,.48),(-1.785,2.21,.37),(1.785,1.2,.66)]:
        handset.append(slab('Separate sealed side key',.078,l,.104,.036,(x,y,.462),cut,.017))
    for n in (-1,1):
        handset.append(slab('Antenna isolator',.06,.035,.24,.016,(1.786,n*2.65,.47),black,.006))
    for x in (-.64,-.49,-.34,.34,.49,.64):
        handset.append(slab('Speaker machining',.082,.031,.065,.015,(x,-3.614,.448),black,.007))
    handset.append(slab('Recessed charge port',.35,.038,.117,.018,(0,-3.622,.453),black,.007))
    charging = [
        text('Lock screen time','15:00',(0,1.58,.698),.70,print_white),
        text('Charge state','CHARGING',(0,-.45,.698),.20,green),
        slab('Battery indicator gasket',1.12,.42,.009,.11,(0,.15,.702),green,.004),
        slab('Battery indicator inset',1.02,.32,.009,.075,(0,.15,.712),screen,.004),
        slab('Battery level',.76,.238,.009,.065,(-.104,.15,.722),green,.004),
        slab('Battery terminal',.065,.133,.009,.027,(.599,.15,.702),green,.004),
    ]
    transform(handset+charging,-24)
    render('phone',handset)
    render('phone-charging',handset+charging)
    render('phone-puck',puck)
    render('phone-surface',[],surface)
    render('phone-hero',puck+handset+charging,surface,10.2)
    # The inside study uses the same exterior and shows an original documented layout.
    back=material('Rear graphite glass','48534f',.17,.34)
    battery=material('Pouch cell wrap','263134',.12,.46,grain=.15)
    board=material('PCB solder mask','22645c',.22,.32)
    steel=material('Shielding and fasteners','a9a39b',.79,.28)
    copper=material('Flexible cable and induction coil','9e5b36',.65,.29)
    internal=[slab('Machined rear tub',3.55,7.24,.25,.45,(0,0,.17),rail,.065),
              slab('Rear glass insert',3.42,7.12,.06,.42,(0,0,.289),back,.018),
              slab('Battery bay',3.14,6.77,.035,.33,(0,0,.323),black,.01),
              slab('Pouch cell with tabs',1.98,3.97,.11,.16,(-.28,-.37,.391),battery,.04),
              slab('Phone logic board',.76,3.38,.08,.18,(1.13,.67,.41),board,.03),
              slab('Folded camera bracket',1.27,1.27,.14,.18,(-.77,2.50,.435),cut,.04)]
    for x,y in [(-1.08,2.70),(-.50,2.35)]:
        internal += [cylinder('Camera barrel',.28,.13,(x,y,.55),steel),cylinder('Optical element',.217,.025,(x,y,.626),black,.01)]
    for i in range(5):
        internal.append(slab('Board RF shield',.64,.34,.022,.067,(1.13,-.54+.55*i,.463),steel,.009))
    for i in range(7):
        internal.append(tube('Copper power route',[(.67,-2.46+i*.052,.454),(1.23,-2.46+i*.052,.454),(1.23,-1.5,.454)],.012,copper))
    for x in (-1.45,1.45):
        for y in (-2.78,2.88):
            internal.append(cylinder('Tamper screw',.055,.03,(x,y,.36),steel,.008))
    transform(internal,-24)
    render('phone-inside',internal,surface,10.1)

def lens_outline(side, center):
    w,h=1.45,.95
    pts=[]
    for j in range(48):
        a=j*TAU/48
        x=math.copysign(abs(math.cos(a))**.72, math.cos(a))
        y=math.copysign(abs(math.sin(a))**.84, math.sin(a))
        pts.append((center+w*x+side*.13*y,-.21+.145*(x*x)+side*.085*x,1.22+h*y+.062*side*x))
    return pts

def glasses(surface):
    titanium=material('SIGHTLINE · satin titanium','83664f',.78,.26,.18,grain=.14)
    bright=material('Polished titanium bevel','b4a184',.75,.22)
    dark=material('Molded temple liners','342922',.11,.43,.18,grain=.14)
    contact=material('PVD-coated dock contacts','b9a480',.78,.25)
    ceramic=material('SIGHTLINE sand ceramic','b7a28a',.08,.35,.21,grain=.23)
    suede=material('Recessed liner','756355',.02,.60,.05,grain=.3)
    optical=optical_material()
    frame=[]
    for side in (-1,1):
        center=side*1.68
        contour=lens_outline(side,center)
        frame.append(tube('Shaped titanium eyewire',contour,.076,titanium,True))
        frame.append(tube('Optical gasket / polished front rim',[(x,y-.047,z) for x,y,z in contour],.036,bright,True))
        frame.append(mesh('See-through curved optical lens',[(center,-.30,1.22)]+contour,[(0,i+1,(i+1)%len(contour)+1) for i in range(len(contour))],optical,True))
        frame.append(tube('Nose-pad arm',[(center-side*1.34,-.10,1.54),(center-side*1.25,.13,1.31),(center-side*1.18,.13,1.03)],.034,bright))
        frame.append(tube('Soft-fit nose pad',[(center-side*1.18,.142,1.07),(center-side*1.07,.174,.88)],.065,ceramic))
        frame.append(slab('Titanium hinge housing',.25,.40,.22,.12,(side*3.09,.09,1.50),titanium))
        frame.append(cylinder('Hinge pin',.065,.017,(side*3.09,.13,1.62),bright,.005))
        frame.append(tube('Titanium temple spine',[(side*3.11,.2,1.50),(side*3.13,1.12,1.48),(side*2.81,2.34,1.43),(side*1.51,3.39,1.24),(side*1.31,3.58,1.08)],.080,titanium))
        frame.append(tube('Overmolded temple end',[(side*2.73,2.47,1.43),(side*1.51,3.39,1.24),(side*1.31,3.58,1.08)],.088,dark))
        frame.append(slab('Inset optical engine',.42,.80,.12,.12,(side*2.91,.66,1.40),dark))
        frame.append(slab('Optical engine cap',.28,.57,.075,.12,(side*2.91,.66,1.49),titanium))
    frame.append(tube('Forged bridge',[(x,-.12,1.41+.25*(1-(x/.48)**2)) for x in (-.48,-.32,-.12,.12,.32,.48)],.076,titanium))
    dock=[
        slab('Dock die-cast seam',6.8,4.67,.16,.54,(0,1.27,.104),titanium),
        slab('Dock mineral-ceramic shell',6.82,4.68,.34,.54,(0,1.27,.282),ceramic,.12),
        slab('Molded recessed microfiber cradle',6.47,4.36,.048,.43,(0,1.27,.453),suede,.018),
        slab('Recessed indicator',.18,.09,.033,.04,(0,-.966,.401),contact,.013),
        text('Sightline product mark','S I G H T L I N E',(0,2.85,.483),.18,bright),
    ]
    for side in (-1,1):
        dock += [slab('Contoured hinge saddle',.71,.71,.68,.23,(side*2.97,.5,.718),ceramic,.14),
                 slab('Soft contact saddle',.42,.46,.064,.15,(side*2.94,.47,1.064),dark,.026)]
        for y in (.28,.46,.65):
            dock.append(cylinder('Flush magnetic dock electrode',.041,.031,(side*2.94,y,1.105),contact,.009))
    transform(frame+dock, -14, (0,-1.25,0))
    render('glasses',frame)
    render('glasses-dock',dock)
    render('glasses-surface',[],surface)
    render('glasses-hero',frame+dock,surface,9.3)
    # Same frame and optics, separated on one optical work axis for the concept plate.
    for item in frame:
        if item.name.startswith('See-through'):
            item.location.y-=1.1
        elif 'engine' in item.name:
            item.location.y+=1.02
            item.location.z+=.44
    render('glasses-inside',frame,surface,9.7)

def cuff(surface, active_only=False):
    titanium=material('TACIT · bead-blasted champagne titanium','a79a84',.77,.29,grain=.22)
    polished=material('Polished titanium witness line','d1be9f',.78,.22)
    pebble=material('Soft ivory ceramic','d6c7b2',.11,.31,.28,grain=.15)
    dark=material('Charcoal silicone contact pads','423c3a',.04,.55,.05,grain=.24)
    suede=material('Stone microfiber bed','87776e',.04,.58,.06,grain=.32)
    shell=material('Case · mineral filled polymer','a7998c',.13,.39,.23,grain=.26)
    light=material('Tiny power indicator','b7cbbc',.08,.36,glow=.12)
    # Open, asymmetrical C in the physical model. Both bands connect the same pods.
    def arc(a,z):
        return (1.39*math.cos(a),1.82*math.sin(a),z+.13*math.sin(a))
    angles=[math.radians(47+266*n/28) for n in range(29)]
    wearable=[]
    for z,r in ((.99,.156),(1.28,.093)):
        wearable.append(tube('Sculpted spring band',[arc(a,z) for a in angles],r,titanium))
        wearable.append(tube('Polished band edge',[(x*1.044,y*1.037,z+.015) for x,y,z in [arc(a,z) for a in angles]],.027,polished))
    for i,a in enumerate((angles[0],angles[-1])):
        x,y,_=arc(a,1.07)
        pod=slab('Ceramic sensor pod',.79,1.17,.53,.32,(0,0,0),pebble,.156)
        pad=slab('Sculpted soft contact',.57,.87,.16,.23,(0,0,.21),dark,.066)
        jewel=cylinder('Fine sensor contact',.077,.025,(0,-.24,.297),polished,.012)
        transform([pod,pad,jewel],(-31 if i==0 else 31),(x-.04,y,1.03))
        wearable += [pod,pad,jewel]
    kit=[slab('Case lower shell',4.05,4.79,.55,1.32,(0,0,.307),shell,.205),
         slab('Case perimeter seam',3.99,4.74,.06,1.29,(0,0,.518),titanium,.02),
         slab('Case lip',4.02,4.77,.11,1.30,(0,0,.605),shell,.035),
         slab('Formed microfiber bed',3.74,4.45,.058,1.20,(0,0,.668),suede,.026),
         slab('Hinged cover knuckle',1.79,.38,.19,.18,(0,2.235,.518),titanium,.048),
         slab('Recessed front catch',.82,.131,.163,.061,(0,-2.374,.412),titanium,.033),
         slab('Tiny status diode',.219,.071,.027,.034,(0,-2.425,.485),light,.01)]
    kit.append(tube('Contoured inner seat',[arc(a,.709) for a in angles],.185,dark))
    kit.append(tube('Cradle low rim',[arc(a,.735) for a in angles[6:-6]],.076,pebble))
    for a in (angles[0],angles[-1]):
        x,y,_=arc(a,0)
        kit.append(slab('Soft pod insert',.84,1.12,.22,.31,(x,y,.755),dark,.092))
        for d in (-.15,.15):
            kit.append(cylinder('Recessed case contact',.057,.032,(x,y+d,.87),polished,.01))
    all_items=wearable+kit
    existing_rigs={o.parent for o in wearable if o.parent}
    transform([o for o in all_items if not o.parent]+list(existing_rigs),-23)
    if active_only:
        # The open case stays behind the fitted product in the activation scene.
        rig=next(o.parent for o in wearable if o.parent and o.parent.name.startswith('Product datum'))
        rig=rig.parent if rig.parent else rig
        for item in wearable:
            if item.parent==rig:
                item.location.x+=1.6
                item.location.z-=.58
        for ob in existing_rigs:
            ob.location.x+=1.6
            ob.location.z-=.58
        for item in kit:
            item.location.x-=2.37
        render('cuff-active',all_items,surface,9.6,shift=(-.015,.018))
        return
    render('cuff',wearable)
    render('cuff-case',kit)
    render('cuff-surface',[],surface)
    render('cuff-hero',all_items,surface,6.7)
    # Inside view exposes one pod and the same spring assembly.
    cover=next(o for o in wearable if o.name.startswith('Ceramic sensor pod'))
    pad=next(o for o in wearable if o.name.startswith('Sculpted soft contact'))
    cover.location.x+=.74
    pad.location.x+=1.12
    electronic=slab('Simulated consent circuit',.30,.61,.056,.12,(0,0,.08),titanium,.016)
    electronic.parent=cover.parent
    render('cuff-inside',wearable+[electronic],surface,7.4)


def historical_objects():
    setup('464a53',10,(2,-8,13))
    silver=material('Blued steel pen nib','8e9290',.73,.27,.19)
    brass=material('Drawn brass ferrule','9f7948',.74,.31,grain=.15)
    walnut=material('Turned and sealed walnut','72452b',.07,.34,.36,grain=.23)
    bottle=material('Cobalt-black ink bottle','1c2340',.11,.22,.44,grain=.12)
    ink=material('Dense blue-black ink','111424',.06,.26,.38)
    shaft=tube('Walnut shaft',[(x,0,.18) for x in (-1.65,-.9,.07,1.33)],.105,walnut)
    ferrule=tube('Brass swaged ferrule',[(-1.33,0,.18),(-1.66,0,.18),(-1.91,0,.18)],.119,brass)
    nib=mesh('Curved sheet-steel dip nib',[(-1.87,-.093,.238),(-1.87,.093,.238),(-2.11,.092,.251),(-2.37,.062,.232),(-2.63,0,.197),(-2.37,-.061,.232),(-2.11,-.091,.251),(-2.1,0,.287),(-2.42,0,.244)],[(0,1,7),(1,2,7),(2,3,8,7),(3,4,8),(4,5,8),(5,6,7,8),(6,0,7)],silver,True)
    pen=[shaft,ferrule,nib,tube('Nib slit',[(-2.63,0,.198),(-2.44,0,.239),(-2.32,0,.257)],.006,ink)]
    transform(pen,22)
    well=[slab('Faceted heavy ink bottle',1.88,1.7,1.14,.28,(0,0,.62),bottle,.132),
          cylinder('Ground neck',.565,.33,(0,0,1.22),bottle,.061),
          cylinder('Visible ink reservoir',.521,.024,(0,0,1.39),ink,.015),
          tube('Rolled mouth',[(.563*math.cos(a*TAU/54),.563*math.sin(a*TAU/54),1.42) for a in range(54)],.079,bottle,True)]
    render('pen',pen,scale=7.5)
    render('inkwell',well,scale=4.35,shift=(0,.11))
    setup('765045',7,(3,-8,12))
    dark=material('Molded strain relief','3c3130',.03,.49,grain=.17)
    steel=material('Fork terminal metal','b29a6f',.77,.27,grain=.16)
    fork=[tube('Pressed open fork',[(-.19,-.25,.14),(-.57,-.25,.145),(-.74,0,.147),(-.57,.25,.145),(-.19,.25,.14)],.085,steel),
          slab('Crimped terminal stem',.52,.29,.17,.13,(-.76,0,.142),steel,.035),
          slab('Dark insulator',.66,.29,.24,.135,(-1.10,0,.143),dark,.05)]
    # Fork opening points right, into the terminal.
    transform(fork)
    render('binding-fork',fork,scale=3.5)
    clear=optical_material()
    nylon=material('Amber aged RJ11 Nylon','a19476',.07,.36)
    phosphor=material('Phosphor bronze modular contacts','bf9b56',.67,.28)
    plug=[slab('Molded modular connector',.89,.69,.35,.055,(.21,0,.20),clear,.035),
          slab('Modular boot',.68,.44,.32,.12,(-.46,0,.185),nylon,.08),
          tube('Latch ramp',[(-.18,0,.391),(.09,0,.492),(.58,0,.423)],.08,nylon)]
    for y in (-.214,-.073,.073,.214):
        plug.append(slab('Flush terminal',.49,.051,.042,.022,(.42,y,.405),phosphor,.011))
    render('line-plug',plug,scale=2.5)

def desktop():
    setup('326863',18,(2.6,-5.8,19))
    steel=material('Folded zinc-plated steel','8d8a7e',.64,.39,.08,grain=.22)
    enamel=material('Dark grey powder-coated enclosure','4c5052',.23,.45,.12,grain=.22)
    paper=material('Stamped label ink','c8c2aa',.0,.59)
    black=material('Recessed sockets','26282b',.05,.40)
    ivory=material('PVC patch lead','a79a88',.02,.47,grain=.12)
    metal=material('RJ45 open shield','b8ab91',.71,.25)
    gold=material('Plug contact plating','b2924e',.77,.26)
    clear=optical_material()
    light=material('Dull green link indicator','91ad60',.03,.41,glow=.48)
    rear = [
        slab('Rear enclosure',10.7,9.26,.66,.31,(0,0,.44),enamel,.15),
        slab('Galvanized back plate',10.15,8.82,.13,.22,(0,0,.823),steel,.045),
        slab('Rear power-supply bonnet',4.18,2.61,.057,.15,(-2.46,2.38,.927),enamel),
        slab('I/O shield',3.41,4.39,.058,.17,(-2.42,-1.38,.924),metal,.025),
        slab('Intake over folded lugs',3.85,6.45,.045,.13,(2.31,.38,.94),enamel,.019),
        slab('PCI bracket support',9.21,1.0,.034,.11,(0,-3.83,.928),enamel,.01)
    ]
    for i in range(9):
        for j in range(13):
            rear.append(cylinder('Stamped vent opening',.089,.011,(.77+i*.383,-2.47+j*.438,.965),black,.003))
    for i in range(10):
        rear.append(slab('Vented PCI blank',.69,.18,.013,.087,(-4.10+i*.91,-3.88,.954),steel,.004))
    for x,y in [(4.74,-3.92),(-4.72,-3.92),(4.71,3.98),(-4.71,3.98),(3.92,3.20),(.58,3.20)]:
        rear.extend([cylinder('Captive cross-head screw',.129,.053,(x,y,.908),metal,.016),
            slab('Cross recess',.16,.035,.009,.011,(x,y,.939),black,.002),
            slab('Cross recess',.035,.16,.009,.011,(x,y,.939),black,.002)])
    for x,y,w,h in [(-1.39,-.72,1.27,.55),(-1.95,-1.45,1.27,.55),(-2.78,-2.37,2.45,.92),(-2.90,0,1.20,.50)]:
        rear.append(slab('Fixed legacy I/O port',w,h,.026,.11,(x,y,.966),enamel,.008))
    iec = (-2.82,2.26,.982)
    lan = (-3.03,-.72,.989)
    seated = []
    kits=[]
    for name,anchor,w,h,m in [('iec',iec,1.60,1.15,black),('ethernet',lan,1.24,.94,ivory)]:
        x,y,z=anchor
        is_power=name=='iec'
        opening= [
          slab('Port frame · '+name,w*1.12,h*1.14,.105,.12,(x,y,z),metal,.031),
          slab('Inset port well · '+name,w,h,.042,.11,(x,y,z+.06),black,.013),
        ]
        count=3 if is_power else 8
        for i in range(count):
            opening.append(slab('Recessed contact',.083 if is_power else .037,.25 if is_power else .18,.018,.013,
                (x+(.33 if is_power else .108)*(i-(count-1)/2),y+(.17 if is_power and i==1 else -.12),z+.079),gold,.004))
        rear+=opening
        rear.append(text('Port marking','IEC C14' if is_power else 'RJ-45',(x,y-h*.77,z+.015),.19,paper))
        # The seated boot bends out toward the cable and leaves the connector face inside the port.
        plug=[slab('Seated molded head',w*.92,h*.85,.37,.16,(x,y,z+.23),m,.067),
            tube('Bend relief in PVC',[(x,y,z+.34),(x-.31,y-.09,z+.42),(x-.69,y-.18,z+.28),(x-1.01,y-.26,z+.17)],.20 if is_power else .145,m)]
        for j in range(4):
            plug.append(slab('Stamped grip rib',.11,h*.64,.083,.05,(x-.11+j*.15,y,z+.43),m,.011))
        rear_lamp=slab('Panel link LED',.116,.116,.036,.034,(x+w*.73,y+.12,z+.07),light,.011)
        plug.append(rear_lamp)
        seated.append(plug)
        # The loose keyed connector shares materials and body with its seated counterpart.
        plug_width=1.55 if is_power else 1.17
        tip = [
            slab('Connector molded housing',1.73,plug_width,.54,.17,(0,0,.39),m,.09),
            slab('Keyed front tip',.73,plug_width*.92,.38,.11,(.78,0,.38),black if is_power else clear,.053),
            slab('Strain relief molding',1.06,plug_width*.72,.40,.18,(-1.07,0,.30),m,.05),
        ]
        for n in range(4):
            tip.append(slab('Grip ridge',.09,plug_width*.68,.067,.037,(-1.41+n*.17,0,.51),m,.01))
        for i in range(count):
            tip.append(slab('Recessed female terminal' if is_power else 'Stamped gold contacts',.28,.088 if is_power else .059,.017,.019,
                (.97,(.35 if is_power else .104)*(i-(count-1)/2),.574),enamel if is_power else gold,.006))
        kits.append((name,tip))
    # A single camera datum keeps all panel states pixel-registered.
    for name, items in [('desktop-rear',rear),('desktop-seated-iec',seated[0]),('desktop-seated-ethernet',seated[1])]:
        render(name,items,scale=19.1)
    for name,tip in ([] if '--panel-only' in sys.argv else kits):
        transform(tip,16)
        render('desktop-plug-'+name,tip,scale=4.85)
    actuator=(3.14,-2.50,1.03)
    front=[
        slab('Powder-coated front enclosure',10.7,9.26,.66,.31,(0,0,.44),enamel,.15),
        slab('Injection-molded front bezel',10.23,8.81,.23,.32,(0,0,.83),black,.075),
        slab('Optical drive face',7.8,.86,.11,.17,(-.45,2.91,.99),enamel,.043),
        slab('Optical drive seam',6.3,.07,.032,.031,(-.79,2.98,1.061),black,.009),
        slab('Optical eject key',.58,.17,.065,.081,(2.95,2.74,1.065),steel,.014),
        slab('Second bay blank',7.8,.86,.11,.17,(-.45,1.71,.99),enamel,.034),
        slab('Power button collar',.67,.67,.072,.32,actuator,steel,.034),
        cylinder('Real push button',.27,.11,(actuator[0],actuator[1],1.123),black,.028),
        slab('Green status window',.14,.056,.023,.027,(3.13,-1.98,1.01),light,.004),
    ]
    for k in range(4):
        for j in range(11):
            front.append(slab('Lower grille slot',.32,.13,.022,.057,(-4.14+j*.55,-.92-k*.39,1.037),enamel,.008))
    render('desktop-front',front,scale=19.1)
    camera=bpy.context.scene.camera
    camera.data.ortho_scale=19.1
    def pixel(p):
        uv=world_to_camera_view(bpy.context.scene,camera,Vector(p))
        return [round(1440*uv.x,2),round(1008*(1-uv.y),2)]
    with (OUT/'desktop-datums.json').open('w') as f:
        json.dump(dict(ports=[pixel(iec),pixel(lan)], led=[pixel(actuator)],
                       leads=[pixel((p[0]-1.01,p[1]-.26,p[2]+.17)) for p in (iec,lan)]),f)


if '--desktop' in sys.argv:
    desktop()
elif '--studio' in sys.argv:
    for name,color,scale,angle in [
        ('phone','af503e',14.1,(2.8,-8.8,14)),
        ('glasses','c79c64',12.6,(3.6,-11,11)),
        ('cuff','a79683',11.1,(2.7,-8,12)),
    ]:
        surface=setup(color,scale,angle)
        bpy.context.scene.cycles.samples=18
        render(name+'-surface',[],surface)
    cuff(setup('a79683',11.1,(2.7,-8,12)),active_only=True)
elif '--details' in sys.argv:
    historical_objects()
else:
    phone(setup('af503e',14.1))
    glasses(setup('c79c64',12.6,(3.6,-11,11)))
    cuff(setup('a79683',11.1,(2.7,-8,12)))

