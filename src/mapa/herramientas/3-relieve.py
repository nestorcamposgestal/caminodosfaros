"""Teselas de relieve Terrarium (WebP sin pérdida, z8-z13). Uso: python 3-relieve.py SALIDA/relieve"""
import json,math,os,io,shutil,sys,random,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from shapely.geometry import LineString,MultiLineString,box
OUT=sys.argv[1];M=json.load(open('dem_z13.json'));dem=np.load('dem_z13.npy');TS=512
line=MultiLineString([LineString(t['coords']) for t in json.load(open('trace_osm.json'))])
bufs={13:line.buffer(.016),12:line.buffer(.05)}
Q={13:.5,12:.5,11:1,10:2,9:4,8:4}
def lon(x,z): return x/2**z*360-180
def lat(y,z): return math.degrees(math.atan(math.sinh(math.pi*(1-2*y/2**z))))
def enc(a,q):
    sea=a<=0.2;v=np.round(np.maximum(a,q)/q)*q;v[sea]=0;v=v.astype('float64')+32768
    r=np.floor(v/256);g=np.floor(v-r*256);b=np.floor((v-r*256-g)*256)
    return np.stack([r,g,b],-1).astype('uint8')
def fmt(im,kind):
    f=io.BytesIO()
    if kind=='webp': Image.fromarray(im).save(f,'WEBP',lossless=True,quality=100,method=6,exact=True)
    else: Image.fromarray(im).save(f,'PNG',optimize=True)
    return f.getvalue()
if len(sys.argv)>2:
    random.seed(1);sel=[]
    for y in range(0,dem.shape[0],TS):
        for x in range(0,dem.shape[1],TS):
            X=M['X0']+x//TS;Y=M['Y0']+y//TS
            if box(lon(X,13),lat(Y+1,13),lon(X+1,13),lat(Y,13)).intersects(bufs[13]): sel.append((x,y))
    print('teselas z13',len(sel));sel=random.sample(sel,8)
    for q in (1/256,.25,.5,1):
        for k in('webp','png'): print('precision %.4f m'%q,k,round(sum(len(fmt(enc(dem[y:y+TS,x:x+TS],q),k)) for x,y in sel)/8/1024,1),'KB/tesela')
    sys.exit()
shutil.rmtree(OUT,ignore_errors=True);tot={}
a=dem;X0,Y0=M['X0'],M['Y0'];ex=ThreadPoolExecutor(4)
for z in range(13,7,-1):
    jobs=[]
    for y in range(0,a.shape[0],TS):
        for x in range(0,a.shape[1],TS):
            X=X0+x//TS;Y=Y0+y//TS
            if z in bufs and not box(lon(X,z),lat(Y+1,z),lon(X+1,z),lat(Y,z)).intersects(bufs[z]): continue
            jobs.append((X,Y,a[y:y+TS,x:x+TS]))
    def do(j):
        X,Y,t=j
        if t.shape!=(TS,TS): t=np.pad(t,((0,TS-t.shape[0]),(0,TS-t.shape[1])))
        d=fmt(enc(t,Q[z]),'webp');os.makedirs(f'{OUT}/{z}/{X}',exist_ok=True);open(f'{OUT}/{z}/{X}/{Y}.webp','wb').write(d);return len(d)
    s=list(ex.map(do,jobs));tot[z]=(len(s),sum(s));print(z,len(s),'teselas %.2f MB  media %.1f KB'%(sum(s)/1e6,sum(s)/len(s)/1024),flush=True)
    px,py=X0%2,Y0%2
    if px or py: a=np.pad(a,((py*TS,0),(px*TS,0)));X0-=px;Y0-=py
    if (a.shape[0]//TS)%2: a=np.pad(a,((0,TS),(0,0)))
    if (a.shape[1]//TS)%2: a=np.pad(a,((0,0),(0,TS)))
    h,w=a.shape;sea=(a<=0).reshape(h//2,2,w//2,2).mean((1,3));a=a.reshape(h//2,2,w//2,2).mean((1,3));a[sea>.5]=0;X0//=2;Y0//=2
print('TOTAL',sum(v[0] for v in tot.values()),'teselas %.2f MB'%(sum(v[1] for v in tot.values())/1e6))

ind={}
for z,x,f in((*r.replace(os.sep,'/').split('/')[-2:],f) for r,_,fs in os.walk(OUT) for f in fs if f.endswith('.webp')): ind.setdefault(z,{}).setdefault(x,[]).append(int(f[:-5]))
json.dump(ind,open(OUT+'/indice.json','w'),separators=(',',':'))
