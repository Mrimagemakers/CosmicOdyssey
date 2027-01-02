# Run with Blender 4.3+ in background, using a user-authorized FBX input.
import bpy, sys, math, json
from mathutils import Vector
from collections import Counter
src,out=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=src)
# The source has multi-million-polygon trees and missing external textures.
# Retain landmark, sculpted terrain, and the actual waterfall/pool surface;
# leave the scenery-only clouds, oversized reflectors, tree cards and planes out.
budget={'defaultMaterial.267':8800,'Landscape':2500,'Landscape.001':2500,'Landscape.002':3500,'Landscape.003':3500,'Landscape.004':16,'Landscape.005':4100}
keep=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.name in budget]
if len(keep)!=len(budget):raise RuntimeError('Unexpected source object set')
for o in keep:
 o.matrix_world=o.matrix_world.copy()
 o.parent=None
for o in list(bpy.context.scene.objects):
 if o not in keep:bpy.data.objects.remove(o,do_unlink=True)
def material(name,base,rough,metal=0,emission=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*base,1);n.inputs['Roughness'].default_value=rough;n.inputs['Metallic'].default_value=metal
 if emission:n.inputs['Emission Color'].default_value=(*base,1);n.inputs['Emission Strength'].default_value=emission
 return m
rock=material('Verdantia basalt',(.24,.31,.29),.88)
moss=material('Verdantia wet moss',(.17,.31,.18),.9)
ruin=material('Ancient mineral stone',(.45,.46,.35),.78)
water=material('Water - pool',(.09,.45,.50),.24,.12,.10)
cascade=material('Water - waterfall',(.50,.82,.84),.26,.05,.22)
for o in keep:
 bpy.context.view_layer.objects.active=o
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
 bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
 tri=o.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
 target=budget[o.name]
 if len(o.data.polygons)>target:
  dec=o.modifiers.new('WebXR triangle budget','DECIMATE');dec.ratio=target/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier=dec.name)
 old=list(o.data.materials)
 if o.name=='Landscape.005' or o.name=='Landscape.004':
  for i in range(len(old)):
   o.data.materials[i]=cascade if 'Water 06' in old[i].name or o.name=='Landscape.004' else water
 else:
  o.data.materials.clear()
  o.data.materials.append(ruin if o.name.startswith('default') else rock)
  if not o.name.startswith('default'):o.data.materials.append(moss)
  for f in o.data.polygons:
   if len(o.data.materials)==2:f.material_index=1 if f.normal.z>.53 else 0
  # Preserve the relief using direction/elevation-dependent subtle vertex shade.
  attr=o.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
  for v in o.data.vertices:
   f=.84+.12*math.sin(v.co.x*1.53+v.co.y*.75)*math.cos(v.co.z*.95)+.07*math.sin(v.co.x*5.1-v.co.y*4.3)
   attr.data[v.index].color=(f,f,f,1)
  o.data.color_attributes.active_color=attr
 for f in o.data.polygons:f.use_smooth=True
 # Remove unused external UVs and preserve only valid geometry.
 o.data.validate(verbose=False);o.data.update()
bpy.context.view_layer.update()
coords=[o.matrix_world@Vector(c) for o in keep for c in o.bound_box]
low=Vector(tuple(min(v[i] for v in coords) for i in range(3)));high=Vector(tuple(max(v[i] for v in coords) for i in range(3)))
center=Vector(((low.x+high.x)/2,(low.y+high.y)/2,low.z))
extent=high-low
for o in keep:o.location-=center
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_cameras=False,export_lights=False,export_animations=False,export_texcoords=True,export_normals=True,export_all_vertex_colors=True)
print('CONVERSION',json.dumps({'source':src,'destination':out,'triangles':sum(len(o.data.polygons) for o in keep),'meshes':len(keep),'bounds':list(extent)}))
