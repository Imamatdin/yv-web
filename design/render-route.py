"""Reproducible relief atlas (Python, Pillow, NumPy, SciPy).
Natural Earth 110m coast/lake polygons, public domain.
Elevation: Tom Patterson / Natural Earth III via Bjorn Sandvik's WebGL Earth
(https://github.com/turban/webgl-earth/blob/master/images/elev_bump_4k.jpg).
Lambert azimuthal equal-area projection, no political boundaries. The line
is the spherical shortest geographic connection, not a flight itinerary.
"""
from pathlib import Path
import math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import map_coordinates, gaussian_filter, sobel

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'public/assets'
PAPER = np.array((247,244,237),dtype=np.float32)
INK = np.array((41,70,61),dtype=np.float32)
COPPER = (166,62,33)
TASHKENT = (41.2995,69.2401)
SF = (37.7749,-122.4194)
LAT0,LON0 = np.radians((57,162))
# Project around the northern Pacific. The azimuthal projection avoids the
# enormous distortion of a polar route on an equirectangular chart.
def project(lat, lon):
    lat,lon=np.radians(lat),np.radians(lon)
    dl=lon-LON0
    k=np.sqrt(2/(1+np.sin(LAT0)*np.sin(lat)+np.cos(LAT0)*np.cos(lat)*np.cos(dl)))
    return k*np.cos(lat)*np.sin(dl), k*(np.cos(LAT0)*np.sin(lat)-np.sin(LAT0)*np.cos(lat)*np.cos(dl))
def inverse(x,y):
    rho=np.hypot(x,y);c=2*np.arcsin(np.minimum(rho/2,1))
    r=np.maximum(rho,1e-9)
    lat=np.arcsin(np.clip(np.cos(c)*np.sin(LAT0)+y*np.sin(c)*np.cos(LAT0)/r,-1,1))
    lon=LON0+np.arctan2(x*np.sin(c),r*np.cos(LAT0)*np.cos(c)-y*np.sin(LAT0)*np.sin(c))
    return np.degrees(lat), (np.degrees(lon)+180)%360-180

def polygons(path):
    for feature in json.loads(path.read_text())['features']:
        g=feature['geometry']
        yield from ([g['coordinates']] if g['type']=='Polygon' else g['coordinates'])
RW,RH=4096,2048
mask=Image.new('L',(RW,RH),0);md=ImageDraw.Draw(mask)
def source_xy(ring):return [((lon+180)*RW/360,(90-lat)*RH/180) for lon,lat,*_ in ring]
for poly in polygons(HERE/'ne_110m_land.geojson'):
    for j,ring in enumerate(poly):md.polygon(source_xy(ring),fill=255 if j==0 else 0)
for poly in polygons(HERE/'ne_110m_lakes.geojson'):
    for ring in poly:md.polygon(source_xy(ring),fill=0)
source_mask=np.asarray(mask,dtype=np.float32)/255
source_height=np.asarray(Image.open(HERE/'earth-elevation.jpg').convert('L'),dtype=np.float32)/255
assert source_height.shape==(RH,RW)
def unit(loc):
    lat,lon=map(math.radians,loc)
    return np.array((math.cos(lat)*math.cos(lon),math.cos(lat)*math.sin(lon),math.sin(lat)))
a,b=unit(TASHKENT),unit(SF)
theta=math.acos(float(np.dot(a,b)))
route=[]
for t in np.linspace(0,1,500):
    v=(math.sin((1-t)*theta)*a+math.sin(t*theta)*b)/math.sin(theta)
    route.append(project(math.degrees(math.atan2(v[2],math.hypot(v[0],v[1]))), math.degrees(math.atan2(v[1],v[0]))))
print('Great-circle distance:',round(theta*6371),'km', 'endpoint XY', route[0],route[-1])

def smooth(v):
    v=np.clip(v,0,1);return v*v*(3-2*v)

def render(name,W,H,left,right,top,rotate=0):
    angle=math.radians(rotate)
    ca,sa=math.cos(angle),math.sin(angle)
    def px(x,y):
        u,v=ca*x+sa*y,-sa*x+ca*y
        return (u-left)*W/(right-left),(top-v)*W/(right-left)
    yy,xx=np.mgrid[:H,:W]
    x=left+xx*(right-left)/W;y=top-yy*(right-left)/W
    lat,lon=inverse(ca*x-sa*y,sa*x+ca*y)
    coords=np.array([(90-lat)*RH/180,(lon+180)*RW/360])
    land=map_coordinates(source_mask,coords,order=1,mode='wrap')
    height=map_coordinates(source_height,coords,order=1,mode='wrap')
    # Multi-resolution relief: hillshade from real elevations, with subtle
    # engraved fine topography instead of a flat grey silhouette.
    broad=gaussian_filter(height,2.4)
    fine=gaussian_filter(height,.8)
    dx=sobel(broad,axis=1)/8;dy=sobel(broad,axis=0)/8
    shadow=np.clip((dx+dy)*27,-.36,.46)
    texture=np.clip(np.abs(fine-broad)*8,0,.22)
    level=np.clip(height*2.7,0,1)
    # Ink density rises over highlands; elevation bands create finely spaced
    # contours rather than inventing mountain features.
    band=np.abs(np.sin(np.pi*height*54))
    contours=(1-smooth(band/.13))*smooth(height/.045)*.12
    rng=np.random.default_rng(20270101)
    grain=rng.random((H,W),dtype=np.float32)
    # Offset dot screen on a fine grain of ink. Retains geographical detail at 390px.
    halftone=((np.sin(xx*np.pi/2.5+yy*.53)*np.sin(yy*np.pi/2.5)>.45)).astype(np.float32)
    ink=land*np.clip(.16+.21*level+.44*shadow+texture+contours+.052*grain+.038*halftone,.06,.7)
    coast=np.clip(np.hypot(sobel(land,axis=0),sobel(land,axis=1))/4,0,1)
    ink=np.maximum(ink,coast*.39)
    # Faint curved geographic graticule, integrated into the print.
    grid=Image.new('L',(W,H),0);gd=ImageDraw.Draw(grid)
    for lon0 in range(-180,180,30):
        points=[px(*project(l,lon0)) for l in np.linspace(0,88,180)]
        gd.line(points,fill=19,width=1)
    for lat0 in (15,30,45,60,75):
        points=[px(*project(lat0,l)) for l in np.linspace(-180,180,721)]
        gd.line(points,fill=19,width=1)
    ink=np.maximum(ink,np.asarray(grid,dtype=np.float32)/255*(1-land*.55))
    # Melt into the same cream stock on every side, not a painted rectangle.
    fade=smooth(xx/(W*.065))*smooth((W-1-xx)/(W*.065))*smooth(yy/(H*.09))*smooth((H-1-yy)/(H*.14))
    ink*=fade
    rgb=np.round(PAPER[None,None,:]*(1-ink[:,:,None])+INK[None,None,:]*ink[:,:,None]).astype('uint8')
    art=Image.fromarray(rgb,'RGB');d=ImageDraw.Draw(art)
    points=[px(*p) for p in route]
    scale=W/(1000 if rotate else 1600)
    d.line(points,fill=tuple(PAPER.astype(int)),width=max(4,round(11*scale)),joint='curve')
    d.line(points,fill=COPPER,width=max(2,round(5.5*scale)),joint='curve')
    for x0,y0 in (points[0],points[-1]):
        for r,fill in [(12,tuple(PAPER.astype(int))),(8,COPPER),(3,tuple(PAPER.astype(int)))]:
            r*=scale;d.ellipse((x0-r,y0-r,x0+r,y0+r),fill=fill)
    art.save(OUT/name,quality=91,method=6)
    print(name,'endpoint percentages',[(round(x0/W*100,3),round(y0/H*100,3)) for x0,y0 in (points[0],points[-1])])

# Independently composed plates: desktop landscape, mobile portrait projection.
# The portrait rotation is not a rotation of the rendered raster; geography,
# elevation shade, graticule and route are projected afresh.
render('route-relief.webp',1600,920,-1.36,1.36,.98)
render('route-portrait.webp',1000,1220,-.72,1.02,1.23,rotate=55)
