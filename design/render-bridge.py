"""Procedural Blender artwork: great-circle between Tashkent and San Francisco.
Run: blender -b -t 8 --python design/render-bridge.py
All geometry is original; city coordinates are ordinary geographic reference points.
"""
import bpy, math, pathlib
from mathutils import Vector
from math import pi, cos, sin, radians, acos
root=pathlib.Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=48
scene.cycles.use_denoising=False
scene.render.resolution_x=1200;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.film_transparent=False
scene.view_settings.view_transform='AgX'
scene.world.color=(0.15,0.15,0.15)
def material(name,rgb,rough=.6,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m
paper=material('warm ceramic',(.045,.07,.055),.52)
grid=material('engraved sage',(.38,.42,.32),.65)
orange=material('terracotta enamel',(.68,.16,.035),.36,.1)
marker=material('warm brass',(.8,.47,.19),.27,.5)
back=material('oat paper',(.82,.78,.68),.94)
def curve(name,points,mat,radius=.008):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=2;c.bevel_depth=radius;c.bevel_resolution=3
 spl=c.splines.new('POLY');spl.points.add(len(points)-1)
 for p,co in zip(spl.points,points):p.co=(*co,1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(mat);return o
def geo(lat,lon,r=1.):
 phi,lam=radians(lat),radians(lon);return Vector((r*cos(phi)*cos(lam),r*cos(phi)*sin(lam),r*sin(phi)))
def sphere(name,r,location,mat):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=r,location=location)
 o=bpy.context.object;o.name=name;o.data.materials.append(mat)
 for p in o.data.polygons:p.use_smooth=True
 return o
# Geographic locations: actual reference coordinates, not flight or transport routing.
a=geo(41.2995,69.2401);b=geo(37.7749,-122.4194)
sphere('Globe',1,(0,0,0),paper)
for lat in range(-60,61,30):
 curve('Latitude '+str(lat),[geo(lat,j*3,1.005) for j in range(121)],grid,.0034)
for lon in range(-180,180,30):
 curve('Longitude '+str(lon),[geo(-89.9+j*179.8/100,lon,1.005) for j in range(101)],grid,.0034)
omega=acos(a.dot(b));s=sin(omega)
def gc(t):return ((sin((1-t)*omega)/s)*a+(sin(t*omega)/s)*b).normalized()
route=[gc(i/160)*(1.015+.29*sin(pi*i/160)**1.15) for i in range(161)]
curve('Raised Tashkent-San Francisco connection',route,orange,.0185)
for name,v in [('Tashkent',a),('San Francisco',b)]:
 sphere(name+' enamel marker',.047,v*1.018,orange)
 sphere(name+' brass center',.017,v*1.059,marker)
# Orthographic camera aligned with the midpoint of the route.
view=((a+b).normalized()+.55*a.cross(b).normalized()).normalized()
bpy.ops.object.camera_add(location=view*5.0)
camera=bpy.context.object;camera.rotation_euler=(-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=3.12;scene.camera=camera
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view
for label, point in [('Tashkent', a), ('San Francisco', b)]:
 print(label, tuple(world_to_camera_view(scene,camera,point*1.04)))
# Backdrop perpendicular to the view direction.
bpy.ops.mesh.primitive_plane_add(size=200,location=-view*1.56)
plane=bpy.context.object;plane.name='Paper backdrop';plane.rotation_euler=view.to_track_quat('Z','Y').to_euler();plane.data.materials.append(back)
def area_light(name,pos,power,size):
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
right=camera.rotation_euler.to_matrix()@Vector((1,0,0));up=camera.rotation_euler.to_matrix()@Vector((0,1,0))
area_light('Window key',view*4-right*3+up*4,470,4)
area_light('Soft fill',view*3+right*3+up*1,150,5)
area_light('Rim',-view*.5+right*3+up*3,240,3)
scene.render.filepath=str(root/'design'/'bridge-render.png')
bpy.ops.render.render(write_still=True)
