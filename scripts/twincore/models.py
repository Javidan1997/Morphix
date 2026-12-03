"""Export the original TWINCORE cab, trailer and electric forklift as named GLB nodes."""
import math
import sys

import bpy

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)


def material(name, color, roughness=.65, metallic=0):
    value = bpy.data.materials.new(name)
    value.diffuse_color = (*color, 1)
    value.use_nodes = True
    bsdf = value.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return value


white = material("Pearl fleet paint", (.69, .75, .75), .38, .18)
blue = material("Petrol steel paint", (.06, .15, .20), .35, .23)
amber = material("Safety amber", (.82, .44, .055), .45)
trim = material("Graphite", (.045, .065, .075), .7)
glass = material("Smoked glass", (.06, .15, .19), .2, .4)
rubber = material("Rubber", (.018, .023, .025), .86)
chrome = material("Brushed steel", (.42, .47, .48), .44, .55)
red = material("Rear lamps", (.72, .054, .031), .32)


def root(name):
    value = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(value)
    return value


def cube(parent, name, xyz, dimensions, paint, bevel=.045):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(xyz[0], -xyz[2], xyz[1]))
    obj = bpy.context.object
    obj.name = name
    obj.parent = parent
    obj.dimensions = (dimensions[0], dimensions[2], dimensions[1])
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(paint)
    if bevel:
        modifier = obj.modifiers.new("Rounded painted edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 2
        bpy.ops.object.modifier_apply(modifier=modifier.name)
        normal = obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
        bpy.ops.object.modifier_apply(modifier=normal.name)
    return obj


def wheel(parent, x, y, z, radius):
    for offset, depth, size, finish in [(0, .37, radius, rubber), (.2 * (1 if x > 0 else -1), .028, radius*.58, chrome)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=size, depth=depth, location=(x+offset, -z, y), rotation=(0, math.pi/2, 0))
        obj = bpy.context.object
        obj.parent = parent
        obj.data.materials.append(finish)


truck = root("LogisticsTruck")
cube(truck, "Chassis", (0, .67, 0), (2.45, .44, 10.2), trim)
cube(truck, "Trailer body", (0, 2.31, -1.45), (2.7, 2.72, 7.62), white, .10)
cube(truck, "Cab", (0, 1.55, 3.6), (2.45, 2.19, 2.58), blue, .18)
cube(truck, "Raised cab roof", (0, 2.74, 3.17), (2.40, .48, 1.71), blue, .18)
cube(truck, "Windshield", (0, 2.08, 4.88), (2.02, .77, .065), glass, .035)
cube(truck, "Grille", (0, 1.24, 4.90), (1.38, .51, .088), trim)
cube(truck, "Rear trailer door", (0, 2.30, -5.271), (2.47, 2.51, .07), chrome)
for side in (-1, 1):
    cube(truck, "Cab side glazing", (1.218*side, 2.10, 3.68), (.06, .68, 1.38), glass)
    cube(truck, "Cab mirror", (1.34*side, 2.03, 4.12), (.19, .32, .22), trim)
    cube(truck, "Headlight", (.92*side, 1.04, 4.91), (.43, .18, .1), white)
    cube(truck, "Rear light", (.99*side, .97, -5.3), (.41, .13, .13), red)
    cube(truck, "Trailer side guard", (1.31*side, .94, -1.45), (.08, .12, 7.62), chrome)
    cube(truck, "Door locking rail", (.61*side, 2.29, -5.32), (.09, 2.46, .05), trim)
    for z in (3.65, .9, -3.65, -4.54):
        wheel(truck, 1.17*side, .54, z, .52)

lift = root("ElectricForklift")
cube(lift, "Electric drive", (0, .66, -.22), (1.42, .73, 2.27), amber, .14)
cube(lift, "Counterweight", (0, .95, -1.04), (1.37, .72, .48), amber, .13)
cube(lift, "Operator seat", (0, 1.29, -.33), (.62, .3, .57), rubber, .07)
cube(lift, "Overhead guard", (0, 2.42, -.26), (1.49, .13, 1.7), trim)
for side in (-1, 1):
    cube(lift, "Safety pillar", (.65*side, 1.67, -.94), (.105, 1.46, .105), trim)
    cube(lift, "Mast", (.57*side, 1.59, 1.01), (.13, 2.5, .17), trim)
    cube(lift, "Fork carriage", (.32*side, .61, 1.18), (.12, .66, .22), chrome)
    cube(lift, "Fork blade", (.32*side, .27, 1.83), (.15, .105, 1.34), chrome)
    for z in (-.73, .66):
        wheel(lift, .68*side, .32, z, .32)
cube(lift, "Beacon", (.55, 2.55, -.67), (.16, .19, .17), amber)

output = sys.argv[sys.argv.index("--")+1]
bpy.ops.export_scene.gltf(filepath=output, export_format="GLB", export_yup=True)
