"""Make a small parked-car GLB from Khronos Toy Car (CC0). See docs/templates/twincore.md."""
import math
import sys

import bpy
from mathutils import Vector

source, output = sys.argv[sys.argv.index("--")+1:]
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=source)
parts = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
for obj in list(bpy.context.scene.objects):
    if obj.type != "MESH":
        bpy.data.objects.remove(obj, do_unlink=True)

root = bpy.data.objects.new("VisitorCar", None)
bpy.context.collection.objects.link(root)
for obj in parts:
    matrix = obj.matrix_world.copy()
    obj.parent = root
    obj.matrix_world = matrix
    bpy.context.view_layer.objects.active = obj
    remesh = obj.modifiers.new("Reduce distant parking geometry", "DECIMATE")
    remesh.ratio = .19
    bpy.ops.object.modifier_apply(modifier=remesh.name)
    obj.data.materials.clear()
    finish = bpy.data.materials.new(f"Parking {obj.name}")
    finish.use_nodes = True
    shader = finish.node_tree.nodes["Principled BSDF"]
    surfaces = {"Glass": ((.044,.105,.142,1),.23,.37), "Fabric": ((.07,.095,.10,1),.79,0)}
    color, roughness, metallic = surfaces.get(obj.name, ((.26,.37,.40,1),.42,.29))
    shader.inputs["Base Color"].default_value = color
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(finish)


def bounds():
    bpy.context.view_layer.update()
    corners = [obj.matrix_world @ Vector(corner) for obj in parts for corner in obj.bound_box]
    return Vector(tuple(min(item[i] for item in corners) for i in range(3))), Vector(tuple(max(item[i] for item in corners) for i in range(3)))


minimum, maximum = bounds()
if maximum.x-minimum.x > maximum.y-minimum.y:
    root.rotation_euler.z = math.pi/2
minimum, maximum = bounds()
scale = 3.72 / (maximum.y - minimum.y)
root.scale = (scale,)*3
minimum, maximum = bounds()
shift = Vector(((minimum.x+maximum.x)/2,(minimum.y+maximum.y)/2,minimum.z))
for obj in parts:
    obj.location -= shift / scale if root.rotation_euler.z == 0 else root.matrix_world.inverted().to_3x3() @ shift
bpy.ops.export_scene.gltf(filepath=output, export_format="GLB", export_yup=True)
