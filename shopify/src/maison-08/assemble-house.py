"""Assemble the MAISON 08 architectural cutaway in Blender 4.3."""

import argparse
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from lighting import bake_lighting, light_house

parser = argparse.ArgumentParser()
parser.add_argument('--textures', type=Path, required=True)
parser.add_argument('--chair', type=Path, required=True)
parser.add_argument('--bake-size', type=int, default=1792)
parser.add_argument('--samples', type=int, default=72)
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
rng = random.Random(8)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)


def material(name, color, roughness=0.65, metal=0.0, glow=0.0, texture=None, alpha=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Alpha'].default_value = alpha
    bsdf.inputs['Emission Color'].default_value = (*color, 1)
    bsdf.inputs['Emission Strength'].default_value = glow
    if texture:
        albedo = mat.node_tree.nodes.new('ShaderNodeTexImage')
        albedo.image = bpy.data.images.load(str(args.textures / f'{texture}.jpg'))
        uv = mat.node_tree.nodes.new('ShaderNodeUVMap')
        uv.uv_map = 'Surface'
        mat.node_tree.links.new(uv.outputs['UV'], albedo.inputs['Vector'])
        mat.node_tree.links.new(albedo.outputs['Color'], bsdf.inputs['Base Color'])
    mat.diffuse_color = (*color, 1)
    return mat


stone = material('Honed limestone', (0.49, 0.36, 0.25), texture='limestone')
plaster = material('Soft plaster', (0.62, 0.48, 0.33), texture='plaster')
walnut = material('Warm walnut', (0.21, 0.091, 0.035), texture='walnut')
oak = material('Natural teak', (0.37, 0.20, 0.084), texture='teak')
ivory = material('Ivory bouclé', (0.88, 0.73, 0.52), texture='boucle')
linen = material('Natural linen', (0.62, 0.49, 0.34), texture='linen')
rug = material('Woven wool', (0.46, 0.35, 0.24), texture='wool')
metal = material('Bronzed steel', (0.06, 0.036, 0.019), 0.34, 0.65)
bronze = material('Patinated bronze', (0.36, 0.18, 0.052), 0.3, 0.48)
light = material('Warm light', (1.0, 0.54, 0.22), glow=2.0)
bark = material('Weathered olive bark', (.17, .12, .072), .9)
soil = material('Dry planter soil', (.07, .056, .035), .95)
glass = material('Smoked architectural glass', (.33, .39, .34), .12, .22, alpha=.065)
paper = material('Warm rice paper', (.85, .65, .37), .84, glow=.8)
brass = material('Brushed brass', (.39, .25, .084), .29, .63)
ink = material('Warm charcoal', (.059, .041, .025), .83)
ceramic = material('Glazed sand ceramic', (.58, .37, .22), .32)
greens = [
    material(f'Olive leaf {i}', color, .62)
    for i, color in enumerate(((.055,.092,.026),(.12,.17,.057),(.185,.22,.095),(.26,.30,.13)))
]
lit_materials = {stone,plaster,walnut,oak,ivory,linen,rug,ceramic,ink,bark,soil}


def finish(name, mat, bevel=0, smooth=False):
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    if bevel:
        modifier = obj.modifiers.new('Soft edge', 'BEVEL')
        modifier.width = bevel
        modifier.segments = 3
        normal = obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
        normal.keep_sharp = True
    if smooth:
        for face in obj.data.polygons:
            face.use_smooth = True
    return obj


def box(name, x, y, z, w, d, h, mat, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    obj = bpy.context.object
    obj.dimensions = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(name, mat, bevel)


def oval(name, x, y, z, w, d, h, mat, vertices=28):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=1, depth=h, location=(x, y, z))
    obj = bpy.context.object
    obj.scale = (w/2, d/2, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(name, mat, min(h/5, 0.05), True)


def sphere(name, x, y, z, w, d, h, mat, detail=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail, radius=1, location=(x, y, z))
    obj = bpy.context.object
    obj.scale = (w/2, d/2, h/2)
    return finish(name, mat, smooth=True)


def wall(x, y, w, d, h=2.55):
    box('Limestone wall', x, y, h/2, w, d, h, plaster, 0.018)


def glazing(x, y, width, along_y=False):
    for height in (0.09, 2.12):
        box('Glazing rail', x, y, height, 0.055 if along_y else width, width if along_y else 0.055, 0.07, metal)
    for panel in range(4):
        offset = width*((panel+.5)/4-.5)
        pane = box('Safety glass', x if along_y else x+offset, y+offset if along_y else y, 1.10,
                   .012 if along_y else width/4-.043, width/4-.043 if along_y else .012, 2.01, glass)
        pane.visible_shadow = False
    for j in range(5):
        offset = width*(j/4-.5)
        box('Glazing mullion', x if along_y else x+offset, y+offset if along_y else y, 1.10, 0.05, 0.05, 2.13, metal)


def lamp(x, y, z):
    oval('Lamp base', x, y, z+0.023, .27, .27, .045, bronze)
    oval('Lamp stem', x, y, z+.22, .065, .065, .40, bronze)
    sphere('Dome shade', x, y, z+.43, .47, .47, .23, bronze)
    oval('Warm diffuser', x, y, z+.39, .38, .38, .024, light)


def branch(start, end, broad, narrow, mat=bark):
    direction = Vector(end) - Vector(start)
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=broad, radius2=narrow,
                                   depth=direction.length, location=Vector(start)+direction/2)
    obj = finish('Tapered branch', mat, smooth=True)
    obj.rotation_euler = direction.to_track_quat('Z', 'Y').to_euler()


def foliage(buds, leaves, reach, leaf_size):
    vertices, faces, colors = [], [], []
    for bud in buds:
        for i in range(leaves):
            theta = rng.uniform(0, 2*math.pi)
            direction = Vector((math.cos(theta), math.sin(theta), rng.uniform(-.22,.62))).normalized()
            side = Vector((-direction.y,direction.x,rng.uniform(-.6,.6))).normalized()
            p = Vector(bud) + direction*rng.uniform(.04,reach) + Vector((0,0,rng.gauss(0,reach*.23)))
            end = p + direction*leaf_size*rng.uniform(.67,1.35)
            middle = (p+end)*.5
            tip = middle + Vector((0,0,leaf_size*.10))
            base = len(vertices)
            vertices.extend((p, middle+side*leaf_size*.20, end, middle-side*leaf_size*.20, tip))
            faces.extend(((base,base+1,base+2,base+4), (base,base+4,base+2,base+3)))
            colors.extend((rng.choices(range(4),(4,3,2,1))[0],rng.randrange(4)))
    mesh = bpy.data.meshes.new('Individual olive leaves')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(mesh.name, mesh)
    bpy.context.collection.objects.link(obj)
    for color in greens:
        mesh.materials.append(color)
    for face, color in zip(mesh.polygons, colors):
        face.material_index = color


def tree(x, y, scale=1):
    oval('Tapered travertine pot', x, y, .22*scale, .67*scale, .67*scale, .44*scale, stone)
    oval('Planter soil', x, y, .445*scale, .57*scale, .57*scale, .014*scale, soil)
    root = Vector((x,y,.45*scale))
    elbow = root + Vector((-.09,.035,.44))*scale
    fork = root + Vector((.02,.01,.90))*scale
    branch(root, elbow, .095*scale, .074*scale)
    branch(elbow, fork, .074*scale, .051*scale)
    buds = []
    for j in range(7):
        angle = j*2.399+rng.uniform(-.25,.25)
        radial = Vector((math.cos(angle),math.sin(angle),0))
        side = Vector((-radial.y,radial.x,0))
        tip = fork + (radial*rng.uniform(.36,.68) + Vector((0,0,rng.uniform(.37,.81))))*scale
        base = fork + Vector((0,0,-rng.uniform(0,.26)*scale))
        branch(base, tip, .041*scale, .015*scale)
        for k in range(5):
            twig = tip + (radial*rng.uniform(.04,.35) + side*rng.uniform(-.26,.26) + Vector((0,0,rng.uniform(-.12,.36))))*scale
            branch(tip, twig, .012*scale, .004*scale)
            buds.append(twig)
    foliage(buds, 32, .31*scale, .089*scale)


def books(x, y, z):
    for index, (color, angle) in enumerate(((ink,.17),(ivory,-.05),(walnut,.04))):
        book = box('Bound volume',x,y,z+.021+index*.039,.37-index*.029,.24,.038,color,.006)
        book.rotation_euler.z = angle


def vessel(x, y, z, scale, color=ceramic):
    sphere('Ceramic vessel', x, y, z+.13*scale, .32*scale, .32*scale, .26*scale, color, 3)
    oval('Vessel lip', x, y, z+.265*scale, .11*scale, .11*scale, .044*scale, color)
    tip = (x+.04*scale,y,z+.54*scale)
    branch((x,y,z+.24*scale), tip, .009*scale, .004*scale)
    foliage([Vector(tip)+Vector((dx,dy,dz))*scale for dx,dy,dz in
             ((-.16,.10,.10),(.14,.10,.09),(.12,-.07,.14),(-.07,-.10,.19))], 8, .12*scale, .064*scale)


box('Raised stone foundation', 0, 0, -.39, 15.50, 10.55, .69, stone, .075)
box('Dark recessed foundation course', 0, 0, -.77, 15.38, 10.42, .19, ink, .035)
box('Carved upper sill', 0, 0, -.092, 15.55, 10.60, .13, plaster, .025)
box('Front planting soil', -.06, -4.9, .08, 14.98, .58, .15, soil, .018)
box('Low stone planter wall', -.06, -5.22, .12, 15.25, .12, .25, stone, .018)
for ix in range(19):
    for iy in range(13):
        x, y = (ix-9)*.79, (iy-6)*.79
        box('Limestone paver', x, y, -.025, .777, .777, .075, (stone, plaster)[rng.random() > .88])

wall(-4.7, -.44, 5.0, .18)
box('Stone fascia above living wall', -4.7, -.44, 2.56, 5.02, .214, .076, stone, .012)
wall(-6.9, .89, .19, 2.65)
wall(-2.0, 3.97, 8.65, .21)
wall(-6.22, 2.93, .21, 2.15)
wall(5.12, 4.25, 5.00, .21)
wall(7.46, 2.67, .21, 3.25)
wall(2.20, 3.0, .22, 2.12)
glazing(-4.52, -4.55, 4.6)
glazing(-2.05, -2.50, 3.85, True)
glazing(.25, -3.7, 4.35)
glazing(3.0, .04, 3.65, True)
glazing(6.8, .85, 3.05)

box('Living room rug', -4.44, -2.67, .038, 4.32, 3.28, .04, rug, .035)
def curved_sofa(name, height, depth, rise, radius_bias):
    vertices = []
    faces = []
    turns, sides = 32, 18
    for i in range(turns+1):
        phase = i/turns
        theta = math.radians(29+phase*122)
        taper = .045 + .955*math.sin(math.pi*phase)**.40
        for j in range(sides):
            angle = 2*math.pi*j/sides
            radius = depth*math.cos(angle)*taper + radius_bias
            vertices.append((-4.65+(1.84+radius)*math.cos(theta), -2.59+(1.12+radius)*math.sin(theta),
                             height + rise*math.sin(angle)*taper))
    for i in range(turns):
        for j in range(sides):
            k = (j+1)%sides
            faces.append((i*sides+j, (i+1)*sides+j, (i+1)*sides+k, i*sides+k))
    faces.extend([tuple(reversed(range(sides))), tuple(range(turns*sides, (turns+1)*sides))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(ivory)
    for face in mesh.polygons:
        face.use_smooth = True


curved_sofa('Cloud Sofa seat', .34, .49, .32, 0)
curved_sofa('Cloud Sofa back', .63, .26, .34, .23)
oval('Low walnut coffee table', -4.43, -2.79, .34, 1.49, .82, .17, walnut)
oval('Coffee table base', -4.43, -2.79, .19, .75, .60, .32, walnut)
box('Travertine side table', -5.95, -1.86, .28, .55, .57, .52, plaster, .035)
lamp(-5.95, -1.86, .54)
box('Framed wall art', -4.79, -.553, 1.64, 1.96, .06, 1.02, walnut, .035)
box('Linen canvas', -4.79, -.591, 1.64, 1.81, .01, .88, linen)
box('Art, charcoal field', -5.29, -.604, 1.78, .66, .01, .58, ink)
box('Art, weathered stone field', -4.29, -.604, 1.42, .72, .01, .24, plaster)
books(-4.75,-2.9,.425)
vessel(-4.16,-2.70,.425,.92)
for x, y, angle in ((-4.98,-1.52,.29),(-4.34,-1.49,-.33)):
    cushion = box('Sofa pillow', x,y,.71,.36,.24,.34,linen,.10)
    cushion.rotation_euler.z = angle
    cushion.rotation_euler.x = .26
box('Linear uplight', -4.48, -4.3, .085, 4.30, .024, .024, light)

box('Dining wool rug', -.05, -.29, .035, 3.84, 3.50, .035, linen, .04)
oval('Arc Dining Table', -.17, -.38, .865, 2.98, 1.33, .115, walnut)
for x in (-.93, .60):
    oval('Walnut pedestal', x, -.38, .44, .55, .55, .83, walnut)
for x in (-1.14, -.21, .70):
    for y, direction in ((-1.37, -1), (.62, 1)):
        box('Dining seat', x, y, .49, .58, .53, .17, ivory, .08)
        back = box('Dining upholstered back', x, y+.22*direction, .72, .56, .14, .48, ivory, .069)
        back.rotation_euler.x = .12*direction
        for side in (-1,1):
            box('Cove chair upholstered arm', x+.246*side, y+.04*direction, .68, .12, .40, .15, ivory, .059)
        for offset_x in (-.2, .2):
            for offset_y in (-.16, .16):
                box('Chair leg', x+offset_x, y+offset_y, .25, .06, .06, .46, walnut)
sphere('Elliptical paper shade', -.15, -.37, 2.26, 1.33, .91, .38, paper, 4)
for i in range(44):
    angle = i*math.tau/44
    rib = sphere('Fine paper rib', -.15, -.37, 2.26, 1.355, .017, .394, paper, 2)
    rib.rotation_euler.z = angle
    rib.scale.x *= .78 + .22*math.cos(angle)**2
oval('Pendant wire', -.15,-.37,2.56,.012,.012,.35,metal,8)
vessel(-.45,-.36,.92,1.22)
oval('Low ceramic dish', .39,-.31,.947,.37,.27,.052,ceramic)
for x in (-1.47,-.72,.03):
    oval('Walnut counter stool', x, 1.31, .55, .44,.43,.09,walnut)
    for sx in (-.14,.14):
        for sy in (-.14,.14):
            box('Counter stool leg',x+sx,1.31+sy,.245,.049,.049,.48,oak,.012)
for i in range(15):
    x = -4.45 + i*.418
    if 3 <= i <= 10:
        box('Walnut overhead cabinet', x, 3.70, 2.15, .399, .37, .82, walnut, .012)
        box('Walnut lower cabinet', x, 3.70, .48, .399, .42, .93, walnut, .012)
    else:
        box('Walnut tall cabinet', x, 3.70, 1.35, .399, .37, 2.39, walnut, .012)
box('Kitchen limestone counter', -1.74, 3.55, .985, 3.47, .63, .105, plaster, .015)
box('Recessed sink', -.53, 3.47, 1.044, .58,.30,.024,metal,.012)
oval('Kitchen mixer', -.53,3.65,1.18,.051,.051,.245,brass,14)
box('Kitchen mixer spout', -.53,3.59,1.29,.04,.16,.04,brass,.016)
vessel(-2.94,3.43,1.04,.71)
box('Kitchen niche', -1.64, 3.49, 1.42, 3.4, .06, .66, stone, .015)
box('Kitchen strip light', -1.65, 3.45, 1.75, 3.34, .03, .035, light)
box('Walnut island', -.77, 2.03, .47, 3.11, .95, .92, walnut, .025)
box('Travertine island top', -.77, 2.03, .975, 3.24, 1.04, .10, plaster, .024)

box('Bedroom rug', 4.91, 2.32, .045, 3.58, 3.36, .044, rug, .04)
box('Lune upholstered frame', 4.89, 2.42, .26, 2.22, 2.75, .43, linen, .16)
box('Lune mattress', 4.89, 2.40, .55, 2.21, 2.61, .30, ivory, .14)
box('Walnut headboard', 4.89, 3.81, .83, 2.61, .16, 1.44, walnut, .05)
for x in (4.35, 5.37):
    box('Linen pillow', x, 3.27, .76, .87, .55, .22, ivory, .10)
box('Loose linen duvet', 4.89,2.18,.72,2.28,1.77,.13,ivory,.060)
box('Woven bed throw', 4.88, 1.80, .795, 2.30, .73, .046, linen, .022)
for i in range(42):
    x = 3.17+i*.081
    box('Walnut acoustic slat', x,4.087,1.66,.037,.057,1.73,walnut,.008)
box('Warm headboard strip', 4.89,4.032,1.34,2.56,.026,.031,light)
box('Bed end bench',4.89,.92,.24,1.55,.49,.43,linen,.15)
books(6.52,3.25,.60)
for x in (3.26, 6.52):
    box('Travertine nightstand', x, 3.50, .31, .59, .58, .57, plaster, .03)
    lamp(x, 3.50, .61)

oval('Outdoor teak table', 5.43, -2.82, .81, 1.89, .94, .13, oak)
for x in (4.92, 5.96):
    oval('Outdoor table pedestal', x, -2.82, .40, .22, .22, .74, oak)
oval('Parasole stem', 5.43, -2.82, 1.5, .063, .063, 2.92, bronze)
bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=1.55, radius2=.13, depth=.45, location=(5.43, -2.82, 2.82))
finish('Canvas parasol', ivory)
oval('Terrace planter pedestal', 7.01, -.55, .15, .91, .91, .28, stone)
for x, y, angle in ((4.30,-2.81,.04),(6.60,-2.82,.07),(5.43,-3.60,math.pi/2),(5.43,-2.08,math.pi/2)):
    seat = box('Outdoor table seat', x,y,.45,.53,.51,.102,oak,.055)
    seat.rotation_euler.z = angle
    for dx in (-.19,.19):
        for dy in (-.19,.19):
            box('Outdoor chair leg',x+dx,y+dy,.226,.049,.049,.435,oak,.007)
vessel(5.33,-2.49,.875,.62)
tree(7.03, -.40, 1.13)
tree(6.86, -4.17, .85)
tree(-6.91, -3.76, 1.05)
tree(-5.36, 2.52, .82)
tree(6.83, 3.64, .69)
foliage([(x, -4.91 + rng.uniform(-.18,.18), rng.uniform(.12,.32)) for x in
         [-7.43+i*.15 for i in range(100)]], 16, .19, .083)
for x, y in ((-6.97, -4.82), (-2.18,-4.82), (2.92,-4.82), (6.82,-4.82)):
    oval('Landscape light', x, y, .12, .14, .14, .15, light)

# Export one mesh per static material so the browser can draw the house cheaply.
material_groups = {}
bake_targets = []
for obj in tuple(bpy.context.scene.objects):
    if obj.type == 'MESH' and len(obj.data.materials) == 1:
        material_groups.setdefault(obj.data.materials[0].name, []).append(obj)
for name, group in material_groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in group:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = group[0]
    bpy.ops.object.convert(target='MESH')
    if len(group) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    if obj.data.materials[0] in lit_materials:
        bake_targets.append(obj)
    obj.name = name
    uv = obj.data.uv_layers.active or obj.data.uv_layers.new(name='Surface')
    uv.name = 'Surface'
    if not any(node.type == 'TEX_IMAGE' for node in obj.data.materials[0].node_tree.nodes):
        continue
    for face in obj.data.polygons:
        axis = max(range(3), key=lambda i: abs(face.normal[i]))
        for idx in face.loop_indices:
            co = obj.matrix_world @ obj.data.vertices[obj.data.loops[idx].vertex_index].co
            u, v = ((co.y, co.z), (co.x, co.z), (co.x, co.y))[axis]
            uv.data[idx].uv = (u*.86, v*.86)

bpy.ops.import_scene.gltf(filepath=str(args.chair))
chairs = [obj for obj in bpy.context.selected_objects if obj.type == 'MESH']
points = [obj.matrix_world @ Vector(corner) for obj in chairs for corner in obj.bound_box]
if not points:
    raise RuntimeError('The imported chair contains no meshes.')
mins = Vector(tuple(min(p[i] for p in points) for i in range(3)))
maxs = Vector(tuple(max(p[i] for p in points) for i in range(3)))
center = (mins + maxs)/2
parent = bpy.data.objects.new('CC0 terrace lounge chair', None)
bpy.context.collection.objects.link(parent)
parent.location = (6.76, -1.72, .02)
scale = 1.28 / max(maxs - mins)
parent.scale = (scale,)*3
parent.rotation_euler.z = -.48
for obj in chairs:
    transform = obj.matrix_world.copy()
    transform.translation -= Vector((center.x, center.y, mins.z))
    obj.parent = parent
    obj.matrix_basis = transform
    if len(obj.data.polygons) > 4000:
        modifier = obj.modifiers.new('Web mesh simplification', 'DECIMATE')
        modifier.ratio = .45
for image in bpy.data.images:
    if image.size[0] > 512 or image.size[1] > 512:
        factor = 512/max(image.size)
        image.scale(round(image.size[0]*factor), round(image.size[1]*factor))

light_house()
bake_lighting(bake_targets, args.bake_size, args.samples)
bpy.ops.export_scene.gltf(filepath=str(args.output), export_format='GLB', export_apply=True, export_lights=False,
                          export_image_format='JPEG', export_jpeg_quality=85)
