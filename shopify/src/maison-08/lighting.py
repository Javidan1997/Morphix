"""Bake the static sun, interior luminaires and bounce light into a second UV set."""

import bpy
import numpy as np
from mathutils import Vector

ATLAS_MATERIAL = 'Maison lighting'
BAKED_UV = 'Maison Lightmap'


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()


def lamp(name, location, target, color, power, size, shape='DISK', width=None):
    source = bpy.data.lights.new(name, 'AREA')
    source.energy = power
    source.color = color
    source.shape = shape
    source.size = size
    if width:
        source.size_y = width
    obj = bpy.data.objects.new(name, source)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    aim(obj, target)


def light_house():
    scene = bpy.context.scene
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get('Background')
    background.inputs['Color'].default_value = (.34, .45, .64, 1)
    background.inputs['Strength'].default_value = .40

    sun = bpy.data.lights.new('Low evening sun', 'SUN')
    sun.energy = 1.3
    sun.angle = .15
    sun.color = (1.0, .78, .56)
    obj = bpy.data.objects.new(sun.name, sun)
    bpy.context.collection.objects.link(obj)
    obj.location = (-5, -10, 8)
    aim(obj, (2, 1, 0))
    warm = (1, .66, .33)
    neutral = (1, .81, .61)
    lamp('Living room wall wash', (-4.8, -1.04, 2.36), (-4.8, -.44, .9), warm, 89, 2.95, 'RECTANGLE', .13)
    lamp('Living reading lamp', (-5.95, -1.86, 1.02), (-5.95, -1.86, .04), warm, 25, .29)
    lamp('Dining paper pendant', (-.19, -.40, 2.14), (-.19, -.40, .65), neutral, 138, .91)
    lamp('Kitchen recess', (-1.66, 3.45, 1.70), (-1.66, 3.14, 1.00), warm, 65, 2.95, 'RECTANGLE', .16)
    lamp('Bedroom wall wash', (4.89, 3.89, 1.34), (4.89, 4.14, 2.05), warm, 54, 2.50, 'RECTANGLE', .12)
    for x in (3.26, 6.52):
        lamp('Bedroom reading lamp', (x, 3.50, 1.02), (x, 3.50, .50), warm, 16, .22)
    for x, y in ((-6.93, -3.76), (-2.18, -4.45), (2.92, -4.7), (6.82, -4.17), (7.0, -.38)):
        lamp('Landscape uplight', (x+.24, y-.20, .22), (x, y, 1.02), warm, 28, .24)


def smooth_light_atlas(atlas):
    width, height = atlas.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    atlas.pixels.foreach_get(pixels)
    rgba = pixels.reshape((height, width, 4))
    color = rgba[:, :, :3].copy()
    for step in (1, 2, 2):
        luminance = color.mean(axis=2)
        padded = np.pad(color, ((step, step), (step, step), (0, 0)), mode='edge')
        values = color * 4
        weights = np.full((height, width), 4, dtype=np.float32)
        for dy, dx, spatial in ((-1,0,2),(1,0,2),(0,-1,2),(0,1,2),(-1,-1,1),(-1,1,1),(1,-1,1),(1,1,1)):
            y, x = step*(dy+1), step*(dx+1)
            sample = padded[y:y+height, x:x+width]
            other = sample.mean(axis=2)
            weight = spatial / (1 + ((other-luminance) / .14)**2)
            weight *= (other > .005) & (luminance > .005)
            values += sample * weight[:, :, None]
            weights += weight
        color = values / weights[:, :, None]
    rgba[:, :, :3] = color
    atlas.pixels.foreach_set(pixels)
    atlas.update()


def bake_lighting(objects, size, samples):
    if not size:
        return
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 2
    scene.cycles.transparent_max_bounces = 3

    # One shared atlas keeps the number of WebGL texture fetches constant.
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    if len(objects) > 1:
        bpy.ops.object.join()
    mesh = bpy.context.object
    mesh.name = 'Baked architectural surfaces'
    mesh.data.uv_layers.new(name=BAKED_UV, do_init=False)
    mesh.data.uv_layers.active_index = len(mesh.data.uv_layers) - 1
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.12, island_margin=.004, margin_method='FRACTION')
    bpy.ops.object.mode_set(mode='OBJECT')

    atlas = bpy.data.images.new(ATLAS_MATERIAL, width=size, height=size, alpha=False)
    materials = {slot.material for slot in mesh.material_slots}
    for material in materials:
        nodes = material.node_tree.nodes
        output = nodes.new('ShaderNodeTexImage')
        output.name = ATLAS_MATERIAL
        output.image = atlas
        nodes.active = output
    bpy.ops.object.bake(
        type='DIFFUSE', uv_layer=BAKED_UV, pass_filter={'DIRECT', 'INDIRECT'},
        margin=5, margin_type='EXTEND', use_clear=True,
    )
    smooth_light_atlas(atlas)
    atlas.pack()

    # glTF has no lightmap slot. The emissive texture carries the baked
    # atlas and UV index. The viewer recognizes its material name and
    # composites a small amount of physically lit specular on top.
    for material in materials:
        nodes = material.node_tree.nodes
        bsdf = nodes.get('Principled BSDF')
        uv = nodes.new('ShaderNodeUVMap')
        uv.uv_map = BAKED_UV
        material.node_tree.links.new(uv.outputs['UV'], nodes[ATLAS_MATERIAL].inputs['Vector'])
        material.node_tree.links.new(nodes[ATLAS_MATERIAL].outputs['Color'], bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value = 1
        material.name += ' [Baked]'
    mesh.data.uv_layers.active_index = 0
