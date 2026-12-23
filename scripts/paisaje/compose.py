"""Step 2 of 3 (see scene.py): compose.py d|m f|p <work>: the light passes become the four hours; air, sky, sea and stars are added here."""
import sys, os, numpy as np, math
import bpy
from PIL import Image, ImageFilter
c,q,H=sys.argv[1:4]
def lin(h): v=np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]); return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
def load(p):
    i=bpy.data.images.load(f'{H}/{q}-{c}-{p}.exr'); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1].astype(np.float64)
L={p:load(p) for p in ('data','sky','sl','sr','sd','mo','lamp')}
A=np.clip(L['data'][...,3:],0,1); h,w=A.shape[:2]; un=np.where(A>1e-3,1/np.maximum(A,1e-3),0)
D=10**(L['data'][...,:1]*un); Z=L['data'][...,1:2]*un/.001-20; M=np.clip(L['data'][...,2:3]*un,0,1)
# geometry of the view, for the sky
CAM={'d':((1.9,40,.35),31),'m':((-.5,40,.7),37.5)}[c]; t=np.array(CAM[0],float); f=t/np.linalg.norm(t); rt=np.cross(f,[0,0,1]); rt/=np.linalg.norm(rt); up=np.cross(rt,f); s=36/CAM[1]
xx,yy=np.meshgrid((np.arange(w)+.5)/w-.5,(.5-(np.arange(h)+.5)/h)*h/w); R=f+rt*(xx*s)[...,None]+up*(yy*s)[...,None]; R/=np.linalg.norm(R,axis=2,keepdims=True); el=np.degrees(np.arcsin(R[...,2])); az=np.degrees(np.arctan2(R[...,0],R[...,1]))
rng=np.random.default_rng(3)
def vnoise(x,y,sd):
    r=np.random.default_rng(sd).random((256,256)); xi=np.floor(x).astype(int); yi=np.floor(y).astype(int); u=x-xi; v=y-yi; u=u*u*(3-2*u); v=v*v*(3-2*v); g=lambda a,b:r[a%256,b%256]
    return (g(xi,yi)*(1-u)+g(xi+1,yi)*u)*(1-v)+(g(xi,yi+1)*(1-u)+g(xi+1,yi+1)*u)*v
def fbm(x,y,sd,o=7):
    a=.5; s=0; n=0
    for k in range(o): s=s+a*vnoise(x*2**k+k*17,y*2**k+k*9,sd+k); n+=a; a*=.52
    return s/n
E=np.maximum(el,.4); X=az*.055; Y=1/np.tan(np.radians(E+3))   # clouds lie on a plane overhead: flatter toward the horizon
cl=fbm(X*1.6+4,Y*.55,1); cl2=fbm(X*4,Y*1.6,9,6); cloud=np.clip((cl*.75+cl2*.25-.50)/.2,0,1)[...,None]; cloud=cloud*cloud*(3-2*cloud)
sm=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grad(st): 
    p=[a for a,_ in st]; v=np.array([lin(b) for _,b in st]); return np.stack([np.interp(el,p,v[:,k]) for k in range(3)],-1)
def aces(x): x=x*.62; return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def enc(x): x=np.clip(x,0,1); return np.where(x<=.0031308,x*12.92,1.055*x**(1/2.4)-.055)
INK=np.array([0,0x14,0x2e])/255
H4={
 'alba': dict(sky=[(-2,'#ffd9b0'),(1,'#ffcf9f'),(4,'#f9c9b4'),(8,'#d9cfe0'),(14,'#e8e4ee')],cloud='#ff9f7c',cloudk=.5,amb=('#9fb2d8',.75),s=('sl','#ffb37a',1.0),fog=('#f3c9b0','#c6c0da'),fk=4200,mist=.95,front=('#ffc9b0',.16),lamp=.25,sun=(-16.6,2.0,'#fff1cf','#ffb469'),exp=1.0,sea='#ffcaa4'),
 'dia': dict(sky=[(-2,'#dcebf4'),(1,'#d3e7f4'),(5,'#a9d0ec'),(10,'#8fc0e6'),(15,'#a9cfec')],cloud='#ffffff',cloudk=.95,amb=('#bcd6f2',.95),s=('sd','#fff0d8',.95),fog=('#b9d6ea','#8db9dc'),fk=5600,mist=.28,lamp=0,sun=None,exp=1.0,sea='#8fd6e2'),
 'tarde': dict(sky=[(-2,'#ffc27a'),(1,'#ffb26b'),(4,'#f79a72'),(8,'#c98aa0'),(14,'#cfb2c8')],cloud='#ff7f55',cloudk=.75,amb=('#8f86bd',.6),s=('sr','#ff9a4d',1.05),fog=('#f6a877','#b48bab'),fk=4200,mist=.55,front=('#ff9f7a',.10),lamp=.7,sun=(-17.5,1.6,'#fff0c0','#ff9a4a'),exp=1.0,sea='#ffb27c'),
 'noche': dict(sky=[(-2,'#48629a'),(1,'#435c95'),(5,'#33508c'),(10,'#2b4680'),(15,'#4a62a0')],cloud='#8fa4d2',cloudk=.4,amb=('#5474bd',.36),s=('mo','#a9c0f0',.10),fog=('#46609a','#34508c'),fk=4200,mist=.5,lamp=2.1,sun=(-17.5,5.1,'#fdfbf0','#7f9ad8'),exp=1.0,sea='#5a78b8'),
}
near=(1-sm(*((26,34) if c=='d' else (22,25)),D))*(A>0)
outs=[]
for n,k in H4.items():
    sky=grad(k['sky']); cc=lin(k['cloud']); sky=sky*(1-cloud*k['cloudk']*.75)+cc*cloud*k['cloudk']*.75; glow=np.zeros((h,w,1))
    if k['sun']:
        sa,se,c1,c2=k['sun']; sa=-20.2 if c=='m' else sa; d=np.hypot((az-sa),(el-se))[...,None]; glow=np.exp(-d/7)*.55+np.exp(-d/2.2)*.5; sky=sky+lin(c2)*glow; rad=(.5 if n=='noche' else .52)*(1 if c=='d' else 1.35); disk=1-sm(rad-.06,rad+.06,d); sky=sky*(1-disk)+lin(c1)*(1.0 if n=='noche' else 3)*disk
    if n=='noche':
        sr_=np.random.default_rng(8); st=np.zeros((h,w)); ns=int(230*w*h/1843200); yy_=(sr_.random(ns)**1.2*h*.55).astype(int); xx_=(sr_.random(ns)*w).astype(int); st[yy_,xx_]=sr_.random(ns)**2.5*.9+.08; st=np.maximum(st,.22*np.maximum.reduce([np.roll(st,1,0),np.roll(st,1,1),np.roll(st,-1,0),np.roll(st,-1,1)])); sky=sky+(st*(1-cloud[...,0]))[...,None]*.9
    sky0=sky
    for on in ((1,0) if n in ('tarde','noche') else (1,)):
     sky=sky0; p,col,ex=k['s']; x=L['sky'][...,:3]*lin(k['amb'][0])*k['amb'][1]+L[p][...,:3]*lin(col)*ex+L['lamp'][...,:3]*lin('#ffb45e')*k['lamp']*on+(L['sd'][...,:3]*lin(k['front'][0])*k['front'][1] if 'front' in k else 0)
     # the sea mirrors the sky near the horizon
     if M.max()>.5:
         ref=L['sky'][...,:3].mean(-1,keepdims=True); x=x*(1-M)+M*(lin('#1f8fa0' if n=='dia' else '#24507a' if n!='noche' else '#0c2048')*.35+lin(k['sea'])*np.clip(ref*1.5,0,1)*.8+L[p][...,:3]*lin(col)*ex*.5)
         if k['sun']: b=np.exp(-((az-(-20.2 if c=='m' else k['sun'][0]))/ (1.3+ .16*np.maximum(0,-el)))**2)[...,None]; sp=np.clip(ref*3-.75,0,1)**2; x=x+M*b*lin(k['sun'][3])*(1.1 if n!='noche' else 1.2)*(.25+sp)
     fg=lin(k['fog'][1])*(1-glow)+lin(k['fog'][0])*np.minimum(1,glow+.25)
     low=np.exp(-np.maximum(Z+11,0)/ (14+D*.02)); fog=1-np.exp(-D/k['fk']*(.55+.6*low*k['mist']*2)); fog=np.where(D<70,fog*.5,fog); fog=np.clip(fog,0,.86)*(1-near)
     x=x*un*(1-fog)+(fg*1.0)*fog; x=x*A+sky*(1-A)
     x=enc(aces(x*k['exp']*1.25)); 
     x=x*(1-near*A)+(INK+ (x-INK)*.05)*near*A
     im=Image.fromarray((np.clip(x,0,1)*255+.5).astype(np.uint8)); im.save(f'{H}/{q}-{c}-{n}{"" if on else "-off"}.png'); on and outs.append(im)
S=Image.new('RGB',(w,4*h+12)); [S.paste(i,(0,j*(h+4))) for j,i in enumerate(outs)]; S.save(f'{H}/{q}-{c}-sheet.png')
