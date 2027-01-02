# Bake the actual source's procedural planetary surface colors into compact UV maps.
import bpy, sys, math, json, bmesh, os
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.open_mainfile(filepath=src)
sources=[bpy.data.objects[n] for n in ('Icosphere.001','Icosphere.003','Icosphere.002')]
bpy.context.scene.render.engine='CYCLES'
bpy.context.scene.cycles.samples=1
bpy.context.scene.cycles.device='CPU'
bpy.context.scene.render.threads_mode='FIXED';bpy.context.scene.render.threads=4
outputs=[]
for i,srcob in enumerate(sources):
 name='SpectrumPlanet'+str(i)
 ob=srcob.copy();ob.data=srcob.data.copy();bpy.context.collection.objects.link(ob);ob.name=name
 # The source mesh holds three concentric shells; keep its actual surface shell.
 bm=bmesh.new();bm.from_mesh(ob.data)
 bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index!=1],context='FACES')
 bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
 bm.to_mesh(ob.data);bm.free()
 original=srcob.data.materials[1].copy()
 ob.data.materials.clear();ob.data.materials.append(original)
 for f in ob.data.polygons:f.material_index=0;f.use_smooth=True
 ob.parent=None;ob.location=(0,0,0);ob.rotation_euler=(0,0,0);ob.scale=(1,1,1)
 bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
 # UV projection on a sphere; bake the linked base color through emission.
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.sphere_project();bpy.ops.object.mode_set(mode='OBJECT')
 nt=original.node_tree;nodes=nt.nodes;links=nt.links;bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED');outnode=next(n for n in nodes if n.type=='OUTPUT_MATERIAL')
 tex=nodes.new('ShaderNodeTexImage');img=bpy.data.images.new(name+'_baked',1024,512,alpha=False);img.colorspace_settings.name='sRGB';tex.image=img;nodes.active=tex
 em=nodes.new('ShaderNodeEmission');base=bs.inputs['Base Color'];em.inputs['Color'].default_value=base.default_value
 if base.is_linked:links.new(base.links[0].from_socket,em.inputs['Color'])
 links.new(em.outputs[0],outnode.inputs['Surface'])
 # Isolate source to avoid intersections with old clouds/atmosphere during bake.
 for o in bpy.context.scene.objects:o.hide_render=(o!=ob)
 bpy.ops.object.bake(type='EMIT',margin=8)
 img.pack()
 image_path=os.path.join(os.path.dirname(out),name+'.jpg');img.filepath_raw=image_path;img.file_format='JPEG';img.save()
 # Replace procedural material with the actual baked map.
 m=bpy.data.materials.new(name+'_baked');m.use_nodes=True;bs2=m.node_tree.nodes.get('Principled BSDF');bs2.inputs['Roughness'].default_value=.9
 t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(image_path,check_existing=False);m.node_tree.links.new(t.outputs['Color'],bs2.inputs['Base Color']);ob.data.materials.clear();ob.data.materials.append(m)
 d=ob.modifiers.new('WebXR','DECIMATE');d.ratio=.18;bpy.ops.object.modifier_apply(modifier=d.name)
 radius=max(v.co.length for v in ob.data.vertices)
 for v in ob.data.vertices:v.co/=radius
 ob.location=(i*3.0,0,0);ob.hide_render=False;outputs.append(ob)
for o in list(bpy.context.scene.objects):
 if o not in outputs:bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_animations=False,export_cameras=False,export_lights=False)
for i in range(3):os.remove(os.path.join(os.path.dirname(out),'SpectrumPlanet'+str(i)+'.jpg'))
print('PLANET_CONVERSION',json.dumps({'triangles':sum(len(o.data.polygons) for o in outputs),'models':[o.name for o in outputs]}))
