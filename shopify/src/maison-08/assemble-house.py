"""Assemble the MAISON 08 architectural cutaway in Blender 4.3."""

import argparse
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument('--textures', type=Path, required=True)
parser.add_argument('--chair', type=Path, required=True)
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
rng = random.Random(8)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)


def material(name, color, roughness=0.65, metal=0.0, glow=0.0, texture=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Emission Color'].default_value = (*color, 1)
    bsdf.inputs['Emission Strength'].default_value = glow
    if texture:
        albedo = mat.node_tree.nodes.new('ShaderNodeTexImage')
        albedo.image = bpy.data.images.load(str(args.textures / f'{texture}.jpg'))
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
greens = [material('Olive foliage ' + str(i), (0.09+i*.025, 0.12+i*.022, 0.05+i*.008)) for i in range(3)]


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
    for j in range(5):
        offset = width*(j/4-.5)
        box('Glazing mullion', x if along_y else x+offset, y+offset if along_y else y, 1.10, 0.05, 0.05, 2.13, metal)


def lamp(x, y, z):
    oval('Lamp base', x, y, z+0.023, .27, .27, .045, bronze)
    oval('Lamp stem', x, y, z+.22, .065, .065, .40, bronze)
    sphere('Dome shade', x, y, z+.43, .47, .47, .23, bronze)
    oval('Warm diffuser', x, y, z+.39, .38, .38, .024, light)


def tree(x, y, scale=1):
    oval('Travertine planter', x, y, .22*scale, .72*scale, .72*scale, .44*scale, stone)
    stem = oval('Olive trunk', x, y, .85*scale, .13*scale, .13*scale, 1.45*scale, walnut, 10)
    stem.rotation_euler.y = .14
    for j in range(13):
        angle = j * 2.399
        radius = rng.uniform(.22, .55) * scale
        sphere('Olive canopy', x+math.cos(angle)*radius, y+math.sin(angle)*radius, rng.uniform(1.35, 2.10)*scale, .70*scale, .65*scale, .50*scale, greens[j%3])


box('Raised stone foundation', 0, 0, -.43, 15.5, 10.55, .82, stone, .09)
for ix in range(19):
    for iy in range(13):
        x, y = (ix-9)*.79, (iy-6)*.79
        box('Limestone paver', x, y, -.025, .777, .777, .075, (stone, plaster)[rng.random() > .88])

wall(-4.7, -.44, 5.0, .18)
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
box('Linear uplight', -4.48, -4.3, .085, 4.30, .024, .024, light)

box('Dining wool rug', -.05, -.29, .035, 3.84, 3.50, .035, linen, .04)
oval('Arc Dining Table', -.17, -.38, .865, 2.98, 1.33, .115, walnut)
for x in (-.93, .60):
    oval('Walnut pedestal', x, -.38, .44, .55, .55, .83, walnut)
for x in (-1.14, -.21, .70):
    for y, direction in ((-1.37, -1), (.62, 1)):
        box('Dining seat', x, y, .49, .58, .53, .17, ivory, .08)
        box('Dining back', x, y+.22*direction, .72, .57, .13, .51, ivory, .065)
        for offset_x in (-.2, .2):
            for offset_y in (-.16, .16):
                box('Chair leg', x+offset_x, y+offset_y, .25, .06, .06, .46, walnut)
sphere('Paper dining pendant', -.15, -.37, 2.27, 1.33, .88, .43, light)
for i in range(15):
    box('Walnut cabinet panel', -4.45 + i*.418, 3.70, 1.35, .399, .37, 2.39, walnut, .012)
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
box('Woven bed throw', 4.88, 1.80, .71, 2.25, 1.04, .07, linen, .03)
for x in (3.26, 6.52):
    box('Travertine nightstand', x, 3.50, .31, .59, .58, .57, plaster, .03)
    lamp(x, 3.50, .61)

oval('Outdoor teak table', 5.43, -2.82, .81, 1.89, .94, .13, oak)
for x in (4.92, 5.96):
    oval('Outdoor table pedestal', x, -2.82, .40, .22, .22, .74, oak)
oval('Parasole stem', 5.43, -2.82, 1.5, .063, .063, 2.92, bronze)
bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=1.55, radius2=.13, depth=.45, location=(5.43, -2.82, 2.82))
finish('Canvas parasol', ivory)
tree(7.03, -.40, 1.13)
tree(6.86, -4.17, .85)
tree(-6.91, -3.76, 1.05)
tree(-5.36, 2.52, .82)
tree(6.83, 3.64, .69)
for i in range(22):
    for x, y in ((-7.35+i*.65, -4.95),):
        sphere('Landscaped border', x, y, .18, .73, .42, rng.uniform(.24,.42), greens[i%3], 1)
for x, y in ((-6.97, -4.82), (-2.18,-4.82), (2.92,-4.82), (6.82,-4.82)):
    oval('Landscape light', x, y, .12, .14, .14, .15, light)

# Export one mesh per static material so the browser can draw the house cheaply.
material_groups = {}
for obj in tuple(bpy.context.scene.objects):
    if obj.type == 'MESH':
        material_groups.setdefault(obj.data.materials[0].name, []).append(obj)
for name, group in material_groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in group:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = group[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    if not any(node.type == 'TEX_IMAGE' for node in obj.data.materials[0].node_tree.nodes):
        continue
    uv = obj.data.uv_layers.active or obj.data.uv_layers.new(name='Surface')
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
scale = 1.10 / max(maxs - mins)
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

bpy.ops.export_scene.gltf(filepath=str(args.output), export_format='GLB', export_apply=True, export_image_format='JPEG', export_jpeg_quality=80)
