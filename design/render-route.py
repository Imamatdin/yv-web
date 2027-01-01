"""Reproducible Pacific-centered atlas illustration using public-domain Natural Earth data.
Run from any directory: python design/render-route.py (Pillow and NumPy).
The city locations and line are geographic; this is NOT a commercial flight itinerary.
"""
from pathlib import Path
import math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'public/assets'
W, H = 1800, 1080
WEST, EAST, SOUTH, NORTH = 40, 275, 3, 91
PAPER = (247,244,237)
INK = (66,86,72)
COPPER = (166,62,33)
TASHKENT = (41.2995,69.2401)
SF = (37.7749,-122.4194)
def xy(lat, lon):
    return ((lon-WEST)/(EAST-WEST)*W, (NORTH-lat)/(NORTH-SOUTH)*H)

def polygons(path):
    for feature in json.loads(path.read_text())['features']:
        g=feature['geometry']
        yield from ([g['coordinates']] if g['type']=='Polygon' else g['coordinates'])

def rings_on_map(ring):
    # Preserve the Natural Earth split at the antimeridian; draw neighboring
    # world copies so Asian and North American land meet naturally at 180°.
    lo = min(p[0] for p in ring)
    hi = max(p[0] for p in ring)
    for shift in (-360,0,360,720):
        if lo+shift>EAST or hi+shift<WEST: continue
        yield [xy(lat, lon+shift) for lon,lat,*_ in ring]

mask=Image.new('L',(W,H),0)
coast=Image.new('L',(W,H),0)
md=ImageDraw.Draw(mask)
cd=ImageDraw.Draw(coast)
for poly in polygons(HERE/'ne_110m_land.geojson'):
    for j,ring in enumerate(poly):
        for points in rings_on_map(ring):
            md.polygon(points,fill=255 if j==0 else 0)
            cd.line(points,fill=155,width=2)
# The source geometry has an antimeridian cut. It belongs to the data, not
# the coastline. Remove that artificial seam from the outline.
seam=round(xy(0,180)[0])
cd.rectangle((seam-2,0,seam+2,H),fill=0)
for poly in polygons(HERE/'ne_110m_lakes.geojson'):
    for ring in poly:
        for points in rings_on_map(ring):
            md.polygon(points,fill=0)
            cd.line(points,fill=90,width=1)
land=np.asarray(mask,dtype=np.float32)/255
edge=np.asarray(coast,dtype=np.float32)/255
yy,xx=np.mgrid[:H,:W]
# Small paper-coloured holes and irregular fine stippling are generated from
# a fixed seed to give this the character of an ink-printed travel atlas.
rng=np.random.default_rng(20270101)
stipple=Image.new('L',(W,H),0)
sd=ImageDraw.Draw(stipple)
for y in range(2,H,5):
    for x in range(2,W,5):
        px=x+int(rng.integers(-1,2));py=y+int(rng.integers(-1,2))
        if land[min(H-1,py),min(W-1,px)]<.5:continue
        radius=float(rng.choice([.55,.8,1.05,1.25]))
        sd.ellipse((px-radius,py-radius,px+radius,py+radius),fill=int(rng.integers(85,210)))
dots=np.asarray(stipple,dtype=np.float32)/255
grain=rng.random((H,W),dtype=np.float32)
alpha=land*(.30+.045*grain+.53*dots)
alpha=np.maximum(alpha,edge*.70)
# Hand-set geographic graticule, not a UI border.
grid=Image.new('L',(W,H),0); gd=ImageDraw.Draw(grid)
for lon in range(60,271,30):
    x,_=xy(0,lon)
    gd.line((x,0,x,H),fill=30,width=1)
for lat in (15,30,45,60,75):
    _,y=xy(lat,0)
    gd.line((0,y,W,y),fill=32,width=1)
alpha=np.maximum(alpha,np.asarray(grid,dtype=np.float32)/255*(1-land))
# No rectangular panel: ink vanishes into the same page paper at its edges.
def smooth(v):
    v=np.clip(v,0,1);return v*v*(3-2*v)
fade=smooth(xx/(W*.075))*smooth((W-1-xx)/(W*.075))*smooth(yy/(H*.055))*smooth((H-1-yy)/(H*.15))
alpha*=fade
rgb=np.round(np.array(PAPER)[None,None,:]*(1-alpha[:,:,None])+np.array(INK)[None,None,:]*alpha[:,:,None]).astype('uint8')
art=Image.fromarray(rgb,'RGB')
draw=ImageDraw.Draw(art)
def unit(loc):
    lat,lon=map(math.radians,loc)
    return np.array((math.cos(lat)*math.cos(lon), math.cos(lat)*math.sin(lon),math.sin(lat)))
a,b=unit(TASHKENT),unit(SF)
theta=math.acos(float(np.dot(a,b)))
points=[]
for t in np.linspace(0,1,401):
    v=(math.sin((1-t)*theta)*a+math.sin(t*theta)*b)/math.sin(theta)
    lat=math.degrees(math.atan2(v[2],math.hypot(v[0],v[1])))
    lon=math.degrees(math.atan2(v[1],v[0]))%360
    points.append(xy(lat,lon))
# Thin paper keyline preserves contrast over both land and sea.
draw.line(points,fill=PAPER,width=15,joint='curve')
draw.line(points,fill=COPPER,width=8,joint='curve')
for x,y in (points[0],points[-1]):
    draw.ellipse((x-15,y-15,x+15,y+15),fill=PAPER)
    draw.ellipse((x-10,y-10,x+10,y+10),fill=COPPER)
    draw.ellipse((x-4,y-4,x+4,y+4),fill=PAPER)
OUT.mkdir(exist_ok=True)
art.save(OUT/'pacific-atlas.webp',quality=90,method=6)
print('Great-circle distance:',round(theta*6371),'km')
print('Endpoint positions:',[(round(x/W*100,3),round(y/H*100,3)) for x,y in (points[0],points[-1])])
