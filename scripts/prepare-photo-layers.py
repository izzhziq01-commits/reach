"""Bake antialiased photographic mattes from the credited exhibit originals.

Coordinates are normalized to the retained source canvases. Registration stays
stable across the separated masks, keyboard control positions and close-ups.
Requires Pillow, NumPy and SciPy.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

MEDIA = Path(__file__).resolve().parents[1] / 'public/media'
DEST = MEDIA / 'objects'
DEST.mkdir(exist_ok=True)

def read(name):
    path = MEDIA / (name + '.jpg')
    return np.asarray(Image.open(path).convert('RGB'), dtype=np.float32)

def extent(pixels):
    return pixels.shape[1], pixels.shape[0]

def trace(size, points, curved=True):
    w, h = size
    xy = np.array(points, float)/100
    if curved:
        before,after = np.roll(xy,1,axis=0),np.roll(xy,-1,axis=0)
        tangents=after-before
        tangents/=np.linalg.norm(tangents,axis=1)[:,None]
        step=np.minimum(np.linalg.norm(xy-before,axis=1),np.linalg.norm(after-xy,axis=1))
        d=tangents*(step*.27)[:,None]
        t=np.linspace(0,1,28,endpoint=False)[None,:,None]
        current,end=xy[:,None,:],after[:,None,:]
        c1=current+d[:,None,:]
        c2=end-np.roll(d,-1,axis=0)[:,None,:]
        xy=((1-t)**3*current+3*(1-t)**2*t*c1+3*(1-t)*t*t*c2+t**3*end).reshape(-1,2)
    mask = Image.new('L', (w*3, h*3))
    ImageDraw.Draw(mask).polygon([tuple(p) for p in xy*[w*3, h*3]], fill=255)
    return np.asarray(mask.resize((w,h), Image.Resampling.LANCZOS), dtype=np.float32)/255

def ellipse(size, x,y, rx,ry):
    w,h = size
    mask = Image.new('L',(w*3,h*3))
    ImageDraw.Draw(mask).ellipse(((x-rx)*w*.03,(y-ry)*h*.03,(x+rx)*w*.03,(y+ry)*h*.03), fill=255)
    return np.asarray(mask.resize((w,h),Image.Resampling.LANCZOS),dtype=np.float32)/255

def rgb_image(pixels, mask, replace_edge=True):
    # Extend clean interior colors under the antialiased contour. JPEG
    # edge pixels can contain the old backdrop even after it is masked.
    if replace_edge:
        solid = ndimage.binary_erosion(mask > .98, iterations=2)
        indices = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        interior = pixels[tuple(indices)]
        keep = np.clip((mask-.92)*12,0,1)[...,None]
        pixels = pixels*keep+interior*(1-keep)
    pixels=np.where(mask[...,None]>0,pixels,0)
    rgba = np.dstack((np.clip(pixels,0,255),np.clip(mask,0,1)*255)).round().astype(np.uint8)
    return Image.fromarray(rgba)

def export(name, pixels, mask, replace_edge=True, crop=False):
    image = rgb_image(pixels,mask,replace_edge)
    if crop:
        image = image.crop(image.getbbox())
    image.save(DEST / (name+'.webp'), format='WEBP', lossless=True, method=6, exact=True)

def isolate(name, points, trim=False):
    pixels=read('physical/'+name)
    export(name,pixels,trace(extent(pixels),points),crop=trim)

isolate('nokia-front', [(6.4,19),(9.2,9),(16.8,3),(27,1.35),(49,.8),(72,1.2),(86.9,3.1),(93.2,9.1),(96,20.3),(96.9,37),(96.1,55),(94.5,74),(92.2,87.2),(86.6,95.2),(73,98.1),(49,98.8),(25,98.3),(13.3,96.1),(7.5,91.5),(4.6,79),(3,62),(2.6,39)])
isolate('nokia-rear', [(7.7,13),(12,5.5),(22.5,2.4),(48,1.45),(75,2.15),(87,4.2),(93.5,11.4),(96.1,25),(97.2,46.7),(96,68),(93.3,88.1),(88.6,95.5),(77.2,98.1),(50,98.9),(22,98.1),(11,95.6),(7,88.3),(4.8,68),(3.9,44),(4.7,24)])
isolate('nokia-inner', [(5.1,16),(10.2,7),(16.6,2.7),(32,1.2),(66,1.3),(85,3.1),(91.1,8.8),(95.3,18.5),(97.1,34),(97,56),(95.1,73),(91.8,90.8),(85.2,96.8),(67,98.7),(47,98.4),(23,97.9),(13.2,95.4),(7,89),(4.1,73),(2.7,50),(2.9,28)])
isolate('rotary-receiver', [(4.3,21),(11,16),(22,9),(39,3),(58,1.6),(76,4),(89,10),(95,17),(97.9,33),(99.6,52),(99,70),(95.5,84),(89,90.6),(81,91.9),(74,84.7),(70,70),(67,57),(64,51),(49,48),(36,48),(29,52),(25,63),(22,78),(16,92),(11,96),(5.6,92),(1.8,83),(0,68),(0,51),(1.7,35)])

pixels=read('physical/chester-key')
size=extent(pixels)
r,g,b=pixels.transpose(2,0,1)
brass=np.maximum((r-b-9)/14,(218-(r+g+b)/3)/24).clip(0,1)
key_bounds=trace(size,[(3,22),(29,15),(49,18),(59,29),(74,41),(96,39),(99,56),(95,73),(74,86),(52,83),(42,88),(17,89),(3,82),(3,61)],False)
# Shrink the JPEG-derived fringe before feathering. Keep the edges of the
# metal opaque inside the silhouette, including the ivory finger knob.
mask=(brass*key_bounds)>.54
# Restore only pinhole-sized bright reflections. The larger opening
# below the lever is real negative space between mechanical pieces.
holes, _ = ndimage.label(ndimage.binary_fill_holes(mask) & ~mask)
sizes=np.bincount(holes.ravel())
mask|=(holes>0)&(sizes[holes]<=18)
mask=ndimage.binary_opening(mask,iterations=1)
key=ndimage.gaussian_filter(ndimage.binary_erosion(mask,iterations=1).astype(np.float32),.55)
export('chester-key',pixels,key)
pivot=trace(size,[(22.8,40),(25.8,36.5),(29.9,35.25),(34,38),(36.3,43),(37.6,49.8),(36.95,57.6),(35.4,63),(34.8,67),(35.9,71.5),(37.7,75.8),(37.7,83),(21.34,83),(21.55,76.2),(23.23,69.9),(23.3,65.45),(21.65,60.5),(20.4,54.1),(20.6,46)])
body=trace(size,[(4.9,68),(18,65.5),(22,62),(31,62),(40.5,65),(42,62),(48,60),(53,63),(54,72),(53,80.6),(40,82.4),(37.5,85),(20.7,86),(20.3,81.6),(6.5,81.7)],False)
flying_lead=trace(size,[(49,70.4),(55,63.2),(60,65.1),(69.5,71.1),(69.2,73.8),(59.9,66),(55,65.3),(50,72)],False)
body=np.maximum(body,flying_lead*trace(size,[(47,65),(54,64),(57,65),(57,67),(49,72)],False))
arm=trace(size,[(3.2,28),(16.4,24.4),(17,31),(12.5,35),(13,43),(17,46),(21,34),(28,20.5),(36,24.8),(41.2,31.6),(43.1,34.1),(42.2,25.5),(44.7,20),(49.8,19.3),(53,23.4),(52.6,35.9),(50,41.2),(56.6,48.1),(68.4,60),(76.9,64.8),(80.2,64.5),(80.7,59),(76.7,55),(75,49.7),(81,47.8),(95,51.2),(97,57.6),(92,61.4),(91,68),(85.6,74.6),(79.7,76.4),(72.2,74),(62.1,66.3),(51.4,58.7),(43.5,52.5),(39.1,50.5),(32.5,50.8),(24.1,53.2),(18.2,58),(13.5,60.2),(10,62.7),(7.9,62.1),(7.2,60),(5.7,59.6),(5.6,51.6),(4.6,46.8),(7.7,44),(9.7,42.8),(9.1,33),(5.1,33)],False)
export('chester-base',pixels,np.maximum(body,pivot)*key)
export('chester-arm',pixels,arm*key)
export('chester-pivot',pixels,pivot*key)

pixels=read('physical/rotary-open')
size=extent(pixels)
body=trace(size,[(40.5,34),(42,24),(43.4,13),(45.8,8.2),(50.5,6.7),(52.9,6.1),(53,1.6),(57.9,1.6),(58.5,7.1),(74.8,8.6),(76.3,3.5),(80.3,2.7),(81.9,4.4),(82.2,6.7),(84.35,9.6),(86.1,15),(87.7,22),(89.5,27),(89.8,44.8),(89.4,57.8),(88,63.5),(85.2,67.2),(74,67.2),(57.4,66.5),(42.4,65.4),(40,62.5),(41.25,55.8),(41.15,41.1)])
export('rotary-cradle',pixels,body*np.clip((np.min(pixels,axis=2)-67)/37,0,1),crop=True)
stop_points=[(74.8,46.15),(76,46.02),(78.5,46.78),(80.45,47.2),(82.05,46.65),(82.55,46.74),(82.8,47.45),(82.45,48.3),(81.8,49.1),(81.18,50.4),(80.3,50.42),(80.08,50.05),(80.6,49.17),(79,49),(77.15,48.35),(75.45,47.37)]
stop=trace(size,stop_points)
export('rotary-stop',pixels,stop)
# Recover the static dial plate under the finger wheel from its exposed
# radial color. The center spindle and surrounding printed dial stay photographic.
h,w=pixels.shape[:2]
left,top,diam=round(w*.511),round(h*.297),round(w*.304)
y,x=np.indices((diam,diam),dtype=float)
center=(diam-1)/2
rr=np.hypot(x-center,y-center)
theta=np.arctan2(y-center,x-center)
wheel_rgb=pixels[top:top+diam,left:left+diam].copy()
stop_in_wheel=stop[top:top+diam,left:left+diam]
alt_coordinates=np.array([center+rr*np.sin(theta-.83),center+rr*np.cos(theta-.83)]).clip(0,diam-1)
replacement=np.stack([ndimage.map_coordinates(wheel_rgb[:,:,i],alt_coordinates,order=1) for i in range(3)],axis=-1)
ratio=ndimage.gaussian_filter(ndimage.maximum_filter(stop_in_wheel,size=7),.7)[...,None]
wheel_rgb=wheel_rgb*(1-ratio)+replacement*ratio
outer=ellipse((diam,diam),49.4,49.25,48.15,47.55)
holes=[(76,26),(60,16),(40.8,15.1),(24.2,23.6),(14.3,39.6),(13.5,58.3),(22.4,75.4),(38.1,85.7),(57.2,86.4),(73.9,78.2)]
opening=np.maximum.reduce([ellipse((diam,diam),a,b,6.2,6.2) for a,b in holes])
export('rotary-wheel',wheel_rgb,outer*(1-opening),replace_edge=False)
under=pixels.copy()
# Local matte behind the rotating openings, matched to the ivory plate beside it.
scale = 1 - .11*(x/diam) + .057*(y/diam)
bed = np.array([212.,207.,196.])[None,None,:]*scale[...,None]
visible_ring=(1-np.clip((np.abs(rr-diam*.345)-diam*.108)/2,0,1))*outer
patch_alpha=np.maximum(visible_ring,stop_in_wheel)
under[top:top+diam,left:left+diam]=wheel_rgb*(1-patch_alpha[...,None])+bed*patch_alpha[...,None]
Image.fromarray(under.clip(0,255).astype(np.uint8)).save(DEST/'rotary-bed.webp',quality=93,method=6)

pixels=read('nokia-layout')
size=extent(pixels)
r,g,b=pixels.transpose(2,0,1)
red=r-(.53*g+.47*b)
substrate=np.clip((red-16)/19,0,1)
parts = {
    'cover': [(4.05,48),(5.15,38.2),(7.65,35.7),(14,35.4),(18.06,36.0),(19.43,38),(20,46.3),(19.9,61),(19.4,74.7),(17.7,82.7),(16.55,84.6),(10.01,84.9),(5.95,84),(4.85,81),(4.0,71.3),(3.92,59.3)],
    'chassis': [(20.8,54),(22.14,43),(23.18,39.4),(24.03,38),(26.4,38),(28.38,37.85),(31.3,38.05),(34.32,38.62),(35.6,40.5),(36.2,44),(35.86,61.6),(35.05,77.6),(34.2,83.5),(33.0,86.16),(31.7,86.86),(29.4,86.2),(23.4,86.48),(21.93,86.15),(20.92,84.8),(20.54,81.5),(20.41,77),(20.81,73),(20.46,67.6)],
    'battery': [(83.82,44.75),(88.7,44.55),(94.45,44.55),(96.38,44.75),(96.46,52),(96.46,62.6),(96.3,67.85),(94.9,68.1),(89.8,68.1),(85,68.13),(83.75,67.82),(83.7,61),(83.63,50.4)],
    'board': [(37.3,58),(37.81,43.7),(38.38,40.5),(39.5,39.96),(39.88,38.49),(40.78,38.19),(43.17,38.26),(46.94,38.7),(48.85,38.6),(49.4,39.1),(49.64,40.05),(50.43,40.22),(51.24,44.82),(51.07,56.4),(50.37,70.3),(49.91,79.38),(49.07,84.35),(48.48,85.95),(43.45,86.03),(39.69,85.95),(38.54,85.78),(37.52,83.8),(37.08,79.3),(36.72,70.3)],
    'lcd': [(51.88,56.5),(52.02,46.45),(53.07,42.73),(52.4,41.82),(53.1,40.46),(54.12,38.98),(55.99,38.33),(58.2,38.39),(59.96,38.03),(62.3,38.4),(64.07,38.8),(65.29,40.1),(65.83,43.3),(65.99,53.4),(65.55,64.75),(65.29,74.45),(64.32,81.67),(63.7,84.6),(62.75,85.77),(57.44,85.69),(54.06,85.27),(52.91,84.35),(52.5,82.35),(51.94,76.2),(51.66,65)],
    'keymat': [(22.42,19.06),(22.84,15.44),(23.48,13.33),(24.5,13.28),(25.14,14.02),(29.3,13.65),(33.36,13.65),(34.24,13.45),(34.27,12.5),(35.67,12.43),(35.89,13.76),(36.71,14.3),(37.75,16.71),(38.2,20.65),(37.96,24.46),(37.28,27.95),(35.96,29.1),(35.53,31.6),(34.17,31.6),(33.91,30.47),(30.96,30.46),(25.42,30.3),(24.36,31.01),(23.17,30.63),(22.59,27.15),(22.4,23.2)],
    'face': [(66.66,49.5),(67.17,42.78),(68.16,39.29),(69.49,37.81),(72.52,37.0),(76.16,37.0),(79.33,37.54),(80.46,39.0),(81.16,42.67),(81.9,48.3),(82.03,58.41),(82.1,73.2),(81.68,79.7),(80.75,84.61),(79.27,86.62),(77.1,87.26),(72.8,87.59),(68.98,87.21),(67.11,86.18),(66.47,83.4),(65.9,76.1),(65.94,66.6),(66.13,57.39)]
}
for name,points in parts.items():
    alpha=trace(size,points,curved=name!='battery')
    if name in {'battery','board','cover'}:
        alpha*=1-substrate*(1-ndimage.binary_erosion(alpha>.9,iterations=7))
    content=pixels.copy()
    if name in {'face','keymat'}:
        edge=1-ndimage.binary_erosion(alpha>.975,iterations=6)
        alpha*=1-np.clip(ndimage.gaussian_filter(substrate,1)*1.12,0,1)*edge
    if name=='chassis':
        alpha*=1-.98*substrate
    if name=='face':
        # Through-holes have explicit surfaces. The lens keeps only its
        # tinted transmission and photographed specular reflection.
        window=trace(size,[(69.13,50.25),(72.8,50.14),(77.35,50.14),(79.72,50.3),(79.76,53.0),(79.55,57.72),(79.52,59.6),(79.25,60.75),(77.73,60.85),(72.11,60.72),(69.16,60.7),(68.93,59.85),(68.92,56.72),(68.82,52.86)])
        brightness=ndimage.gaussian_filter((g+b)/2,1.5)
        glazing=np.clip(.11+(brightness-73)/270,.10,.74)
        alpha*=1-window*(1-glazing)
        grey=np.stack((brightness*.93,brightness*.97,brightness),axis=-1)
        content=content*(1-window[...,None])+grey*window[...,None]
        cuts=[
            [(70.55,63.85),(72.4,63.46),(74.31,63.18),(76.26,63.36),(77.36,63.65),(76.36,64.65),(74.17,65.1),(72.1,64.83)],
            [(67.66,64.82),(68.6,64.12),(70,64.99),(71.74,66.0),(71.45,66.93),(70.23,67.78),(69.19,67.28),(68.5,66.47)],
            [(75.11,66.0),(76.63,65.64),(77.78,65.1),(78.84,64.24),(79.45,64.5),(79.95,65.15),(79.37,66.67),(77.94,68.04),(75.7,68.92)],
        ]
        for pts in cuts:
            alpha*=1-trace(size,pts)
        keys = [
          (69.44,71.23,1.47,.96),(74.02,72.03,1.61,1.02),(78.74,71.27,1.44,.95),
          (69.44,74.77,1.44,1.01),(74.0,75.61,1.58,1.07),(78.60,74.94,1.39,1.03),
          (69.51,78.46,1.40,1.01),(73.96,79.22,1.55,1.07),(78.46,78.51,1.44,1.03),
          (69.7,82.03,1.42,1.05),(73.87,82.92,1.56,1.08),(78.35,82.05,1.38,1.00),
        ]
        for x,y,rx,ry in keys:
            # Restrict color keying to the rims; keep the empty centers uniform.
            rim=ellipse(size,x,y,rx*1.13,ry*1.12)*np.clip(ndimage.gaussian_filter(substrate,.65)*1.5,0,1)
            alpha*=1-np.maximum(ellipse(size,x,y,rx,ry),rim)
        rim_lift=(1-window)[...,None]
        content=content*(1-.12*rim_lift)+np.array([141,143,142])*.12*rim_lift
    elif name=='lcd':
        translucent=trace(size,[(52.2,63.5),(58.85,63.67),(65.05,63.45),(65.24,70.8),(64.31,77.86),(63.91,83.2),(62.78,85.57),(54.24,85.5),(52.89,83.47),(52.27,76.11),(51.93,68.7)])
        brightness=(g+b)/2
        reflectance=ndimage.gaussian_filter(brightness,.65)
        light=np.clip((reflectance-56)/153,0,1)
        alpha*=1-translucent*(.68-.54*light)
        neutral=np.stack((light*187+79,light*183+80,light*177+82),axis=-1)
        content=content*(1-translucent[...,None])+neutral*translucent[...,None]
        upper=trace(size,[(52.36,37.8),(55,37.92),(57,39.6),(61,38.3),(65,38.9),(65.79,44.34),(63.98,43.96),(61.85,44.05),(60.3,44.2),(55.89,44.21),(53.52,44.4),(52.21,44.9)],False)
        alpha*=1-upper*np.clip(ndimage.gaussian_filter(substrate,.61)*1.75,0,1)
        openings=[(58.7,64.35,.48,.64),(54.28,65.85,.43,.58),(63.52,65.53,.47,.6),
                  (53.6,70.74,.45,.59),(58.62,71.56,.44,.64),(63.45,71.06,.47,.61),
                  (53.65,74.51,.44,.61),(58.60,75.21,.43,.63),(63.12,74.84,.43,.62),
                  (53.78,78.22,.39,.6),(58.52,79.03,.44,.59),(62.79,78.57,.41,.57),
                  (53.91,81.67,.38,.57),(58.5,82.51,.42,.63),(62.64,82.31,.41,.61)]
        for x,y,rx,ry in openings:
            alpha*=1-ellipse(size,x,y,rx,ry)
    elif name=='keymat':
        apertures = [
            [(31.75,22.82),(32.43,22.37),(34.16,21.98),(33.01,22.75),(32.54,23.53),(32.55,24.95),(32.31,25.46),(31.95,24.58)],
            [(32.59,17.55),(32.91,17.7),(33.16,19.05),(33.56,19.65),(33.32,20.23),(33.25,21.07),(32.93,21.07),(32.85,20.38),(32.47,19.73),(32.8,19.18)]
        ]
        for pts in apertures:
            alpha*=1-trace(size,pts)
    export('nokia-part-'+name,content,alpha,name not in {'lcd','face','keymat'})
    if name=='battery':
        export('battery',content,alpha,crop=True)

# Carrier-branded mini-SIM from the same verified 3310 teardown. This is the
# printed face, which the visitor sees with the contacts facing the holder.
points=[(92.88,16.95),(94.03,16.76),(96.8,16.95),(97.59,17.55),
    (97.61,26.15),(97.45,27.57),(95.69,27.65),(92.99,27.39),(92.78,26.84),(92.72,22.16)]
alpha=trace(size,points,False)
alpha*=1-substrate*(1-ndimage.binary_erosion(alpha>.95,iterations=10))
sim=rgb_image(pixels,alpha)
sim.crop(sim.getbbox()).transpose(Image.Transpose.ROTATE_90).save(DEST/'sim.webp',lossless=True,method=6)

# Neutral, tileable cloth/paper grain for the period worktops.
noise=np.random.default_rng(1850).normal(0,1,(528,640))
y,x=np.indices(noise.shape)
value=128+2.9*noise+21*ndimage.gaussian_filter(noise,4,mode='wrap')+104*ndimage.gaussian_filter(noise,18,mode='wrap')
value+=.8*np.sin(x*np.pi*.5)+1.3*np.sin(y*np.pi*.5)
Image.fromarray(value.clip(0,255).astype('uint8')).save(DEST/'bench-texture.webp',lossless=True,method=6)
