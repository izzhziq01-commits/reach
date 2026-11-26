"""Prepare render sizes and record separation between the shared camera layers."""
import sys
import json
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
target = root / 'public/media/products'
target.mkdir(parents=True, exist_ok=True)

def rgba(name):
    return Image.open(source / f'{name}.png').convert('RGBA')

for move, base in [('phone','phone-puck'),('glasses','glasses-dock'),('cuff','cuff-case')]:
    obj, accessory = rgba(move), rgba(base)
    box, base_box = obj.getbbox(), accessory.getbbox()
    poses = ['phone','phone-charging'] if move=='phone' else [move]
    for name in poses:
        rgba(name).crop(box).save(target/f'{name}.webp',quality=94,method=6,alpha_quality=100)
    accessory.crop(base_box).save(target/f'{base}.webp',quality=94,method=6,alpha_quality=100)
    width = box[2]-box[0]
    cx = ((base_box[2]+base_box[0])-(box[2]+box[0]))/2
    cy = ((base_box[3]+base_box[1])-(box[3]+box[1]))/2
    print(move, 'object / accessory', obj.crop(box).size, accessory.crop(base_box).size,
          'center offset', [round(n/width,4) for n in (cx,cy)],
          'accessory scale',round((base_box[2]-base_box[0])/width,4))

for name in ('pen','inkwell','binding-fork','line-plug'):
    if (source / f'{name}.png').exists():
        item=rgba(name)
        item.crop(item.getbbox()).save(target/f'{name}.webp',quality=94,method=6,alpha_quality=100)

if (source/'desktop-datums.json').exists():
    datums = json.loads((source/'desktop-datums.json').read_text())
    box=rgba('desktop-rear').getbbox()
    width=box[2]-box[0]
    for name in ('desktop-rear','desktop-front','desktop-seated-iec','desktop-seated-ethernet',
                 'desktop-plug-iec','desktop-plug-ethernet'):
        im=rgba(name)
        im.crop(box if 'plug' not in name else im.getbbox()).save(target/f'{name}.webp',quality=93,method=6,alpha_quality=100)
    print('Desktop datum deltas as fraction of panel width', {
        k:[[round((x-(box[0]+box[2])/2)/width,4), round((y-(box[1]+box[3])/2)/width,4)] for x,y in v]
        for k,v in datums.items()
    })

for plate in source.glob('*.png'):
    name = plate.stem
    if name.endswith(('-hero','-inside','-surface','-active')):
        im = Image.open(plate).convert('RGB')
        if name.endswith('-surface'):
            offset = (im.height-round(im.width*.52))//2
            im = im.crop((0,offset,im.width,im.height-offset))
        im.thumbnail((1360,960), Image.Resampling.LANCZOS)
        im.save(target/f'{name}.jpg',quality=91,optimize=True)
