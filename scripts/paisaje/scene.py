"""The landscape above the footer (views/partials/paisaje.ejs), step 1 of 3: the scene, modelled in code with Blender's Python (pip install bpy).

    python scripts/paisaje/scene.py d final <work>     # the wide picture, 2560x720
    python scripts/paisaje/scene.py m final <work>     # the phone picture, its own camera, 1040x540
    python scripts/paisaje/compose.py d f <work>       # ... and m: the light passes become dawn, day, dusk and night
    python scripts/paisaje/export.py f <work> public/img/paisaje

One geometry, seven passes (data, sky light, four suns, lamps) saved as EXR in <work>; compose.py mixes them, so an hour
can be retouched without rendering again. Without "final" it renders small and fast. Textures and shrubs are CC0 scans
from Poly Haven, downloaded once into $PH_DIR. kit3d.py, assets3d.py and rd3d.py are the modelling helpers."""
import sys, os, time, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); H = os.path.abspath(sys.argv[-1]); os.makedirs(H, exist_ok=True); t0 = time.time()
import rd3d; from rd3d import *
import kit3d
FIN='final' in sys.argv; ONLY=[a for a in sys.argv[1:] if a in('d','m')] or ['d']
reset(5)
N3=lambda x,y,z=0: noise.noise(Vector((x,y,z)))
fbm=lambda x,y,s,o=5: noise.fractal(Vector((x,y,s)),1,2.1,o)
ss=lambda t: 0 if t<=0 else 1 if t>=1 else t*t*(3-2*t)
SEA=-11.5; CZ=4.6; PH='m' in ONLY; OX,OY=(4,17) if PH else (0,0); EYE=CZ+1.0 if PH else CZ; BK=2.12 if PH else 1.62
def coast(y): return -13-.10*max(0,60-y)+ (.045*(y-60) if y>60 else 0)+ min(40,y*.05)*N3(y*.012,3.3)*1.5
def hz(x,y):
    d=x-coast(y); far=ss((y-75)/160)
    z=SEA-1.5+(-SEA+1.5)*ss((d+14)/ (26+.05*y))
    z-=far*7*(1-ss((d-60)/300))
    z+=ss((d-30-.05*y)/ (120+.45*y))*ss((y-85)/420)*(.075*y)*(.62+.75*fbm(x*.0032,y*.0032,2)) 
    z+=.25*fbm(x*.09,y*.09,5,4)*ss(d/20)*(1+far*3)
    return max(z,SEA-2)
def grid():
    v=[];f=[];nx=420;ny=230
    for j in range(ny+1):
        y=6*(2600/6)**(j/ny)
        for i in range(nx+1):
            x=(i/nx-.5)*2*1.05*(y*.85+6); v.append((x,y,hz(x,y)))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; f.append((a,a+1,a+nx+2,a+nx+1))
    t=NT('tierra'); n=t.noise(t.map((.05,.05,.05)),1,12,.72); n2=t.noise(t.map((.9,.9,.9)),1,8,.7)
    t.l(t.ramp(n,[(.34,'#2f4d20'),(.52,'#56772f'),(.7,'#8b9a4c')]),t.b.inputs['Base Color']); t.set(Roughness=1,Specular_IOR_Level=0); t.bump(n2,.8,.35); return mesh('tierra',v,f,t.mat,sm=True)
grid()
def ridge(y,h,seed,x0,x1,left,freq,depth=.5,n=520,m=60):
    v=[];f=[]
    for i in range(n+1):
        x=x0+(x1-x0)*i/n
        for j in range(m+1):
            q=j/m; p=Vector((x*freq+seed*7,q*1.5+seed,0)); rg=noise.ridged_multi_fractal(p,1,2.13,8,1,2)*.40
            env=ss((x-left)/((x1-x0)*.42))
            z=SEA+env*h*((.2+rg)*math.sin(math.pi*min(.5,q*.62))**1.05*(.6+.5*N3(x*freq*.45,seed)))+h*.018*noise.fractal(p*11,1,2,4)*env-(1-env)*4
            v.append((x,y+q*depth*h*4,z))
    for i in range(n):
        for j in range(m): a=i*(m+1)+j; f.append((a,a+m+1,a+m+2,a+1))
    k=NT('monte%d'%seed); k.l(k.ramp(k.noise(k.map([14/h]*3),1,14,.72),[(.35,'#27431f'),(.65,'#587a3a')]),k.b.inputs['Base Color']); k.set(Roughness=1,Specular_IOR_Level=0); k.bump(k.noise(k.map([26/h]*3),1,10,.75),1,h*.02)
    mesh('monte',v,f,k.mat,sm=True)
ridge(2300,330,3,-1100,2600,-420,.00125); ridge(4300,820,8,-3600,4600,-2300,.00062); ridge(8200,1750,5,-7500,8500,-6200,.00036)
# the sea
v=[(-12000,-20,SEA),(12000,-20,SEA),(12000,60000,SEA),(-12000,60000,SEA)]; t=NT('mar'); t.set(Base_Color=srgb('#0f6f86'),Roughness=.16,Specular_IOR_Level=.5)
w1=t.noise(t.map((.16,.5,1)),1,8,.62,.5); t.bump(w1,.55,1.1); mesh('mar',v,[(0,1,2,3)],t.mat).pass_index=2
# palms, by instance
def clone(root,loc,s,rz,lean=0):
    e=D.objects.new('i',None); bpy.context.scene.collection.objects.link(e)
    for o in root.children_recursive:
        if o.type!='MESH': continue
        q=o.copy(); q.parent=e; q.hide_render=False; bpy.context.scene.collection.objects.link(q)
        q.matrix_parent_inverse.identity(); q.matrix_basis=root.matrix_world.inverted()@o.matrix_world
    e.location=loc; e.scale=[s]*3; e.rotation_euler=(math.radians(lean*math.cos(rz)),math.radians(lean*math.sin(rz)),rz); return e
bpy.context.view_layer.update()
P=[palma((0,0,-500),h,1,k) for k,h in ((1,9),(4,11),(9,12.5))]
for p in P: p.rotation_euler=(0,0,0)
bpy.context.view_layer.update()
r=random.Random(11)
def put(k,x,y,s=1,lean=0): return clone(P[k],(x,y,hz(x,y)-.1),s,r.uniform(0,6.28),lean)
for k,x,y,s,l in ((1,5.2,50,.86,2),(0,20.5,56,.9,3),(2,31,64,.95,2),(0,8.4,57,.85,3),(1,-9.5,66,.86,8),(0,-12.5,72,.84,11),(2,-7,80,.8,5),(0,39,70,1,3),(1,26,82,.95,2),(2,45,76,.9,4),(2,-31,40,.0,0)):
    if s: put(k,x,y,s,l)
for i in range(46):
    y=r.uniform(95,520); c=coast(y); x=c+r.uniform(3,46+.35*y)
    if hz(x,y)>SEA+1: put(r.randrange(3),x,y,r.uniform(.8,1.15),r.uniform(0,7))
# broad-leaved trees: a trunk with limbs and clouds of small leaves (mango; flamboyan in flower)
import numpy as np
def arbol(seed,R0=2.6,H0=3.4,flat=.62,leaves=5200,mat=None,ls=.17):
    q=np.random.default_rng(seed); e=D.objects.new('arbol',None); bpy.context.scene.collection.objects.link(e); bk=tex('bark_brown_01',1,'1k'); C=[]
    for i in range(15):
        a=i*2.4+q.uniform(-.4,.4); rr=R0*math.sqrt((i+.5)/15)*q.uniform(.75,1.05); C.append((rr*math.cos(a),rr*math.sin(a),H0+(R0*flat)*(1-(rr/R0)**2)*q.uniform(.7,1.2)+q.uniform(-.25,.25),R0*q.uniform(.30,.46)))
    for c in C[::2]:
        a=Vector((0,0,H0*.35)); b=Vector(c[:3]); d=(b-a); o=lathe([(.10,0),(.03,d.length)],a,bk,8); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o.parent=e
    lathe([(.26,-.3),(.17,H0*.5)],(0,0,0),bk,12).parent=e
    n=leaves; k=q.integers(0,len(C),n); C=np.array(C); u=q.normal(size=(n,3)); u/=np.linalg.norm(u,axis=1,keepdims=True); r_=q.random(n)**.28; p=C[k,:3]+u*(C[k,3]*r_)[:,None]*np.array([1,1,.72]); nn=u*.7+np.array([0,0,.5])+q.normal(size=(n,3))*.45; nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    t=np.cross(nn,q.normal(size=(n,3))); t/=np.linalg.norm(t,axis=1,keepdims=True); b=np.cross(nn,t); L=ls*q.uniform(.6,1.3,n)[:,None]; V=np.stack([p-t*L,p+b*L*.42,p+t*L,p-b*L*.42],1).reshape(-1,3)
    me=D.meshes.new('copa'); me.from_pydata(V.tolist(),[],(np.arange(n*4).reshape(n,4)).tolist()); obj('copa',me,mat).parent=e; e.location=(0,0,-700); return e
T=[arbol(1,2.8,3.2,.62,6500,leafmat('mango','#1d3f14','#55802e',.3)),arbol(2,2.3,3.0,.85,5500,leafmat('mango2','#2a4d17','#7a9a3a',.3)),arbol(3,3.3,3.4,.5,7000,leafmat('mango','','',.3))]
FL=arbol(4,3.1,3.1,.42,7600,leafmat('flamboyan','#a8280f','#e8662a',.45),.15); bpy.context.view_layer.update()
def bosque(n,ys,s,seed,dmin=4):
    q=random.Random(seed)
    for _ in range(n):
        y=ys[0]*(ys[1]/ys[0])**q.random(); c=coast(y); x=c+dmin+q.random()**1.2*(y*.9+8-c); zz=hz(x,y)
        if zz<SEA+.8 or (y<72 and -11<x<44): continue
        clone(q.choice(T),(x,y,zz-.6),s*q.uniform(.7,1.4)*(1+y*.0009),q.uniform(0,6.28))
bosque(230,(76,260),.8,3); bosque(700,(200,1900),1.05,8)
for x,y,s in ((7.2,58,1.0),(20.5,60,1.15),(35.5,60,1.2),(-9,61,.8)): clone(r.choice(T),(x,y,hz(x,y)-.2),s,r.uniform(0,6))
clone(FL,(19.6,51.5,hz(19.6,51.5)-.2),1.05,1); clone(T[1],(-6.5,60,hz(-6.5,60)-.2),.75,3)
# the houses
z=lambda x,y: hz(x,y)
casita((13.2,47,z(13,45)-.05),-24,wall='#58b0ab',door='#c8553d',shut='#f0e6d0',roof='#d9c0aa')
casita((26.5,54,z(26,52)-.05),-32,wall='#e08a72',trim='#fbf3e2',shut='#2f7d78',door='#2f7d78',roof='#e2ded6',w=6.6)
casita((-1.6,57,z(-1.6,55)-.05),12,wall='#e8bd58',trim='#fbf3e2',shut='#3f7fae',door='#3f7fae',roof='#cfa98c',w=5.4)
for x,y,s,q in ((17.6,44.5,1.25,2),(18.6,46,1.05,5),(8.1,46.5,1.2,8),(7.2,48,1,3),(22.3,50.5,1.15,11),(32,52.5,1.2,4),(3,54,1.1,6),(-6.2,56,1.05,7),(34,50,1.1,9)): platano((x,y,z(x,y)),s,q)
AV=[(8.8,18,40,50),(21,32,46,58),(-5,2.5,51,60)]
for o,n,s in (('shrub_02',26,1.4),('shrub_03',14,1.2)):
    src=model(o,(0,0,-600)); bpy.context.view_layer.update()
    for _ in range(n):
        x,y=r.uniform(-11,40),r.uniform(38,66)
        if any(a<x<b and c<y<d for a,b,c,d in AV): continue
        clone(src,(x,y,z(x,y)-.05),s*r.uniform(.6,1.4),r.uniform(0,6))
model('Rockingchair_01',(10.9,43.6,z(11,43)+.35),10)
# the light line: poles and sagging wires, a wire to each house
def pole(x,y,h=8.2):
    zz=z(x,y); a=lathe([(.13,0),(.085,h)],(x,y,zz-.1),tex('bark_brown_01',1,'1k',tint='#b9a78f'),14); box((1.5,.1,.12),(x,y,zz+h-.6),paint('cruceta','#6b5a45'),(0,0,.2)); return Vector((x,y,zz+h-.5))
def wire(a,b,sag,rr=.018):
    c=D.curves.new('w','CURVE'); c.dimensions='3D'; c.bevel_depth=rr; s=c.splines.new('POLY'); n=22; s.points.add(n)
    for i in range(n+1): u=i/n; p=a.lerp(b,u); s.points[i].co=(p.x,p.y,p.z-sag*4*u*(1-u),1)
    o=D.objects.new('w',c); o.data.materials.append(plain('cable','#141416',.6)); bpy.context.scene.collection.objects.link(o)
A=[pole(-4.5,45.5,7.6),pole(18.9,41,7.6),pole(40,44,8)]
for a,b in zip(A,A[1:]):
    for d in (-.6,0,.6): wire(a+Vector((d,0,.1)),b+Vector((d,0,.1)),.75)
wire(A[1],Vector((14.8,45,z(13,45)+3.3)),.3); wire(A[0],Vector((-1.2,53.5,z(-1,54)+3.2)),.3); wire(A[1],Vector((24.5,51,z(26,52)+3.4)),.4)
# two yolas in the bay
for x,y,q,c in ((-56,185,70,('#1f8f96','#f2ead6','#d8432f')),(-120,300,100,('#e9c04a','#f2ead6','#1d5f8f'))): yola((x,y,SEA-.12),q,L=7.5,B=2.1,H=1.0,cols=c)
# near edge, always dark: fence of posts and wire, tall grass, leaves (their colour becomes the footer's)
NEAR=[]; pre=set(D.objects)
def gz(x,y): x-=OX; y-=OY; return EYE-BK+.30*N3(x*.13,1.7)+.010*abs(x+1)**1.35+.10*N3(x*.5,4)
for i in range(13):
    x=OX-13.5+i*2.25+r.uniform(-.25,.25); y=OY+12.5+.6*N3(x*.2,8); h=r.uniform(.72,.9)*(.75 if PH else 1); q=lathe([(.055,-1.2),(.06,h*.6),(.05,h),(.03,h+.03),(0,h+.02)],(x,y,gz(x,y)),plain('poste','#241a10',.9),10); q.rotation_euler=(r.uniform(-.06,.06),r.uniform(-.1,.1),0); NEAR.append((x,y,gz(x,y)+h))
for hh in (.1,.36):
    for a,b in zip(NEAR,NEAR[1:]): wire(Vector(a)-Vector((0,0,hh)),Vector(b)-Vector((0,0,hh)),.03,.006)
def bank():
    R=np.random.default_rng(4); v=[];f=[]
    def blade(x,y,zb,L,w,a,bend):
        b=len(v)
        for k in range(6):
            u=k/5; ww=w*(1-u)**.7; cx=x+math.sin(a)*bend*u*u; cz=zb+L*(u-.18*abs(bend)/max(L,.1)*u*u); v.extend([(cx-ww,y,cz),(cx+ww,y,cz)])
        for k in range(5): q=b+2*k; f.append((q,q+1,q+3,q+2))
    for _ in range(5200):
        x=OX+R.uniform(-15,15); y=OY+R.uniform(10.5,13.5); cl=.5+.9*max(0,N3(x*.55,9.1))*2+.4*max(0,N3(x*2.1,3)); L=R.uniform(.18,.62)*cl; blade(x,y,gz(x,y)-.1,L,R.uniform(.004,.011),R.choice([-1,1])*1.57,L*R.uniform(.05,.75))
    n=200
    for i in range(n+1):
        x=OX-15+30*i/n; b=len(v); v.extend([(x,OY+12,gz(x,OY+12)-4),(x,OY+12,gz(x,OY+12)+.02)])
        if i: f.append((b-2,b,b+1,b-1))
    mesh('orilla',v,f,plain('orilla','#1a2412',1))
bank()
if not PH: clone(P[0],(-7.45,16,CZ-1.95),.355,1.2,0).rotation_euler=(0,math.radians(-9),1.2); clone(P[1],(-6.2,17,CZ-2.1),.245,3,0).rotation_euler=(0,math.radians(9),3)
else: clone(P[0],(OX-8.3,OY+17,EYE-2.9),.42,1.2,0).rotation_euler=(0,math.radians(8),1.2)
near=set(D.objects)-pre
for mt in D.materials:
    if 'corrugated' in mt.name and mt.use_nodes:
        bb=next(n for n in mt.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); 
        for lk in list(bb.inputs['Metallic'].links): mt.node_tree.links.remove(lk)
        bb.inputs['Metallic'].default_value=.1; bb.inputs['Roughness'].default_value=.55
        for lk in list(bb.inputs['Roughness'].links): mt.node_tree.links.remove(lk)
# ---- passes
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.render.film_transparent=True; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.render.threads_mode='FIXED'; S.render.threads=4; S.render.use_persistent_data=True
S.view_settings.view_transform='Raw'; S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_depth='16'; S.render.image_settings.exr_codec='DWAA'
w=D.worlds.new('w'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(1,1,1,1)
suns={'sl':sun(9,-118,4,1.2,(1,1,1)),'sr':sun(9,118,4,1.2,(1,1,1)),'sd':sun(44,-38,4,.6,(1,1,1)),'mo':sun(30,150,4,1,(1,1,1))}   # low from the sea side, low from the hills, high day, moon from behind
dark=kit3d._m.get('dark'); db=next(n for n in dark.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); db.inputs['Emission Color'].default_value=(1,1,1,1)
bulbs=[]
for x,y,zz,e in ((12.4,43.8,2.55,60),(24.6,51.2,2.55,55),(-1.3,53.6,2.5,55),(15,43.9,2.5,30)):
    l=D.lights.new('b','POINT'); l.energy=e; l.shadow_soft_size=.06; bulbs.append(obj('b',l,loc=(x,y,z(x,y)+zz)))
l=D.lights.new('b','POINT'); l.energy=130; l.shadow_soft_size=.12; bulbs.append(obj('b',l,loc=(18.4,40.5,z(18.9,41)+5.6)))
CAM={'d':((0,0,CZ),(1.9,40,CZ+.35),2560,720,31),'m':((OX,OY,EYE),(OX-.5,OY+40,EYE+1.0),1040,540,37.5)}
om=NT('dato'); g=om.t.nodes.new('ShaderNodeNewGeometry'); cd=om.t.nodes.new('ShaderNodeCameraData'); oi=om.t.nodes.new('ShaderNodeObjectInfo'); sp=om.t.nodes.new('ShaderNodeSeparateXYZ'); om.l(g.outputs['Position'],sp.inputs[0])
def mth(op,a,b): 
    q=om.n('ShaderNodeMath',operation=op); 
    for k,vv in enumerate((a,b)):
        if isinstance(vv,(int,float)): q.inputs[k].default_value=vv
        else: om.l(vv,q.inputs[k])
    return q.outputs[0]
cc=om.t.nodes.new('ShaderNodeCombineColor'); om.l(mth('LOGARITHM',mth('MAXIMUM',cd.outputs['View Distance'],1),10),cc.inputs[0]); om.l(mth('MULTIPLY',mth('ADD',sp.outputs[2],20),.001),cc.inputs[1]); om.l(mth('MULTIPLY',oi.outputs['Object Index'],.5),cc.inputs[2])
em=om.t.nodes.new('ShaderNodeEmission'); om.l(cc.outputs[0],em.inputs[0]); out=next(n for n in om.t.nodes if n.type=='OUTPUT_MATERIAL'); om.l(em.outputs[0],out.inputs[0])
print('built',time.time()-t0,flush=True)
k0=1 if FIN else .4
for c in ONLY:
    loc,tg,W,HH,lens=CAM[c]; camera(loc,tg,lens); S.camera.data.dof.use_dof=False; S.camera.data.clip_end=60000; S.camera.data.clip_start=.5
    S.render.resolution_x=int(W*k0); S.render.resolution_y=int(HH*k0)
    for p in ('data','sky','sl','sr','sd','mo','lamp'):
        for k,o in suns.items(): o.hide_render=k!=p
        for o in bulbs: o.hide_render=p!='lamp'
        bg.inputs[1].default_value=1 if p=='sky' else 0; db.inputs['Emission Strength'].default_value=3 if p=='lamp' else 0
        S.view_layers[0].material_override=om.mat if p=='data' else None; S.cycles.use_denoising=p!='data'; S.cycles.samples=(24 if p=='data' else 56) if FIN else 12
        S.render.filepath=f'{H}/{"f" if FIN else "p"}-{c}-{p}.exr'
        t1=time.time(); bpy.ops.render.render(write_still=True)
        print(c,p,round(time.time()-t1,1),flush=True)
