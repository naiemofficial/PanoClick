#!/usr/bin/env python3
"""Makes a blurry stand-in, with the file name on it, for every image not yet in assets/img."""
import os,re,random
from PIL import Image,ImageDraw,ImageFilter,ImageFont
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.join(here,'..','assets','img')
for url in re.findall(r'"(https://[^"]+)"',open(os.path.join(here,'download-images.sh')).read()):
    name=url.split('/')[-1]; path=os.path.join(out,name)
    if os.path.exists(path): continue
    if name.endswith('.svg'):
        open(path,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200"><rect width="400" height="200" rx="20" fill="#9db4e8"/><text x="200" y="105" font-size="18" text-anchor="middle" font-family="sans-serif">{name}</text></svg>')
        continue
    r=random.Random(name); im=Image.new('RGB',(1200,900),(150,170,210)); d=ImageDraw.Draw(im)
    for _ in range(14):
        x,y,w=r.randrange(1200),r.randrange(900),r.randrange(150,420)
        d.ellipse((x-w,y-w,x+w,y+w),fill=tuple(r.randrange(70,230) for _ in range(3)))
    im=im.filter(ImageFilter.GaussianBlur(60)); d=ImageDraw.Draw(im)
    size=40
    while ImageFont.load_default(size).getlength(name)>820: size-=2   # stays readable when cropped
    f=ImageFont.load_default(size); w=f.getlength(name)
    d.rounded_rectangle((600-w/2-18,420,600+w/2+18,490),14,fill=(15,23,42)); d.text((600,455),name,font=f,fill='white',anchor='mm')
    im.save(path,quality=70)
