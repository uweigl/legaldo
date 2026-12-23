"""Step 3 of 3 (see scene.py): export.py f|p <work> <out dir>: the four hours as AVIF (and WebP for old browsers), plus the lamps-off strips"""
import sys, os
from PIL import Image, ImageFilter, ImageDraw
q,H,O=sys.argv[1:4]; os.makedirs(O,exist_ok=True); big={}
def av(im,n,ql): im.save(f'{O}/{n}.avif',quality=ql,speed=3,subsampling='4:2:0'); return os.path.getsize(f'{O}/{n}.avif')//1024
def fit(im,w): 
    h=round(im.height*w/im.width); im=im.resize((w,h),Image.LANCZOS) if im.width!=w else im; ImageDraw.Draw(im).rectangle((0,int(h*.985),w,h),fill='#00142e'); return im
for n in ('alba','dia','tarde','noche'):
    d=Image.open(f'{H}/{q}-d-{n}.png').convert('RGB'); m=Image.open(f'{H}/{q}-m-{n}.png').convert('RGB'); r=[]
    a=fit(d,1600); r.append(av(a,n+'-1600',58)); a.save(f'{O}/{n}-1600.webp',quality=72,method=6); r.append(os.path.getsize(f'{O}/{n}-1600.webp')//1024)
    r.append(av(fit(d,2560),n+'-2560',50)); a=fit(m,1040); r.append(av(a,n+'-m',56)); a.save(f'{O}/{n}-m.webp',quality=70,method=6); r.append(os.path.getsize(f'{O}/{n}-m.webp')//1024)
    if n in ('tarde','noche'):
        for k,w,x0,x1,name in (('d',1600,.36,.98,'off'),('m',1040,.26,1.0,'off-m')):
            o=fit(Image.open(f'{H}/{q}-{k}-{n}-off.png').convert('RGB'),w); h=o.height; o=o.crop((round(w*x0),round(h*.34),round(w*x1),round(h*.94)))
            mk=Image.new('L',o.size,0); ImageDraw.Draw(mk).rectangle((10,10,o.width-(0 if k=='m' else 11)+(0 if k!='m' else 0),o.height-11),fill=255); mk=mk.filter(ImageFilter.GaussianBlur(4)); o.putalpha(mk); r.append(av(o,f'{n}-{name}',50))
    print(n,'1600avif,1600webp,2560,m,mwebp,(off,off-m) KB',r,flush=True)
