"""Teselas de grabado: tintas planas, rayado de gubia y líneas de agua. Uso: python pintar.py SALIDA/grabado   (o: python pintar.py prueba)"""
# Pinta el relieve como un grabado: tintas planas por altitud, rayado de gubia segun la luz y lineas de agua junto a la costa.
import json,math,os,io,sys,shutil,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt,map_coordinates,label
from shapely.geometry import LineString,MultiLineString,box
from concurrent.futures import ThreadPoolExecutor
M=json.load(open('dem_z13.json'));TS=512
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],'float32')
TINTA,MAR,HONDO,PALIDO,ESP=h('#0f2b2c'),h('#0a7c93'),h('#07495a'),h('#cfe6ea'),h('#ffffff')
BANDAS=[(0,'#ffedb3'),(4,'#f1f4d6'),(28,'#e5ebc3'),(75,'#d6dfae'),(140,'#c6d0a0'),(215,'#cdd4b4'),(320,'#dde3cf'),(480,'#f3f6ec')]
DATOS=(-9.60,42.65,-8.20,43.55) # marco del MDT25 descargado
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
_r=np.random.default_rng(7);RU=[gaussian_filter(_r.standard_normal((512,512)),s,mode='wrap') for s in(3,9)];RU=[a/a.std() for a in RU]
def ruido(X,Y,esc,i=0): return map_coordinates(RU[i],[(Y/esc)%512,(X/esc)%512],order=1,mode='grid-wrap')
class Rel:
    def __init__(s):
        s.p={13:(np.load('dem_z13.npy',mmap_mode='r'),M['X0']*TS,M['Y0']*TS)}
        a=np.asarray(s.p[13][0]);ox,oy=s.p[13][1:]
        d=a[::2,::2]>0
        # fuera de los datos no hay costa: se prolonga el ultimo pixel valido para no dibujar lineas de agua en el corte
        x0,x1,y0,y1=[int(round(v)) for v in s.marco(12,ox/2,oy/2)];d=np.pad(d[y0:y1,x0:x1],((y0,d.shape[0]-y1),(x0,d.shape[1]-x1)),mode='edge');lb,n=label(d);sz=np.bincount(lb.ravel());d&=sz[lb]>=12
        s.dist=(gaussian_filter(distance_transform_edt(~d)*M['res']*2*.73,4).astype('float32'),ox/2,oy/2) # en px z12
        for z in range(12,7,-1):
            a=a[:a.shape[0]//2*2,:a.shape[1]//2*2]
            hh,w=a.shape;a=a.reshape(hh//2,2,w//2,2).mean((1,3));ox/=2;oy/=2;s.p[z]=(a,ox,oy)
    @staticmethod
    def marco(z,ox,oy,m=6):
        n=2**z*TS;fx=lambda lo:(lo+180)/360*n-ox;fy=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n-oy
        return fx(DATOS[0])+m,fx(DATOS[2])-m,fy(DATOS[3])+m,fy(DATOS[1])-m
    def alt(s,z,X,Y):
        zz=min(z,13);a,ox,oy=s.p[zz];k=2**(z-zz);return map_coordinates(a,[(Y+.5)/k-.5-oy,(X+.5)/k-.5-ox],order=1,mode='nearest')
    def agua(s,z,X,Y):
        d,ox,oy=s.dist;k=2.**(z-12);return map_coordinates(d,[(Y+.5)/k-.5-oy,(X+.5)/k-.5-ox],order=1,mode='nearest')
def pintar(R,z,x0,y0,w,hh,pad=24):
    X,Y=np.meshgrid(np.arange(x0-pad,x0+w+pad,dtype='float64'),np.arange(y0-pad,y0+hh+pad,dtype='float64'))
    e=R.alt(z,X,Y).astype('float32')
    if z>=14: e=np.where(e>0,gaussian_filter(e,1.1),0)
    mpp=40075016.7*.73/2**z/TS;ex={8:5,9:4.2,10:3.2,11:2.5,12:2.1,13:1.9,14:1.8}[z]
    g=gaussian_filter(e,{14:1.6,13:1.1,12:1.2,11:1.7}.get(z,1.9));gy,gx=np.gradient(g,mpp);gx*=ex;gy*=ex
    n=1/np.sqrt(gx*gx+gy*gy+1);az,al=math.radians(318),math.radians(42);lx,ly,lz=math.sin(az)*math.cos(al),math.cos(az)*math.cos(al),math.sin(al)
    s=(-gx*lx+gy*ly+lz)*n/lz                    # 1 = llano; <1 sombra; >1 luz
    out=np.empty(e.shape+(3,),'float32');out[:]=h(BANDAS[0][1])
    j=e+ruido(X,Y,3.1)*.02*e
    for a,c in BANDAS[1:]: m=ss(a*.985,a*1.015+.25,j)[...,None];out=out*(1-m)+h(c)*m
    # rayado: lineas inclinadas que se curvan con la altitud y engordan en la sombra
    P=7.;u=(X*.52+Y*.86+e/mpp*ex*.55+ruido(X,Y,5.5,1)*1.6)/P;tri=np.abs((u%1)-.5)*2
    gr=ss(.9 if z>12 else .84,.4,s)*(1+.25*ruido(X,Y,2.3));gr=np.clip(gr,0,.93);aa=.26
    tin=(1-ss(gr-aa,gr+aa,tri))*ss(.02,.16,gr)
    tin=np.maximum(tin,ss(.34,.12,s))           # cantil en sombra: tinta plana
    out=out*(1-.80*tin[...,None])+TINTA*.80*tin[...,None]
    lu=np.clip(ss(1.12,1.42,s)*(.5+.2*ruido(X,Y,2.9)),0,.6);cl=(1-ss(lu-aa,lu+aa,tri))*ss(.05,.2,lu);out=out*(1-.72*cl[...,None])+ESP*.72*cl[...,None]
    # mar
    d=R.agua(z,X,Y);mar=np.empty_like(out);mar[:]=MAR
    fondo=MAR*.4+HONDO*.6;dj=d*(1+.05*ruido(X*mpp,Y*mpp,420,1)) # ruido en metros: las franjas casan entre niveles
    for a,q in((2600,.5),(4600,1)):
        f=ss(-2,2,(dj-a)/mpp)[...,None];mar=mar*(1-f)+(MAR*(1-q)+fondo*q)*f
    esc=max(1,{8:9,9:6,10:3.6,11:2.2,12:1.45}.get(z,1))
    for i,m in enumerate([70,170,310,500,750,1070,1480,2000]):
        m*=esc;q=(d-m)/mpp;gros=(2.1-.17*i)*np.clip(.62+.55*ruido(X,Y,4.6+i*.6,1)+.12*ruido(X,Y,2,0),0,1.25)*(1 if z>12 else .8)
        l=ss(gros+.75,gros-.45,np.abs(q))*(gros>.12);l*=(.9-.095*i);mar=mar*(1-l[...,None])+PALIDO*l[...,None]
    t=ss(.12,.62,e)[...,None];orla=ss(3.2,1.2,d/mpp)[...,None]*(1-t);mar=mar*(1-orla)+ESP*orla
    o=mar*(1-t)+out*t
    # bruma: el mapa se pierde en el color del mar abierto antes de llegar al corte de los datos
    x0,x1,y0,y1=R.marco(z,0,0,0);b=np.minimum(np.minimum(X-x0,x1-X),np.minimum(Y-y0,y1-Y))*mpp
    b=ss(900,8500,b*(1+.16*ruido(X*mpp,Y*mpp,900,1)))[...,None];o=o*b+fondo*(1-b)
    return np.clip(o[pad:-pad,pad:-pad],0,255).astype('uint8')
if __name__=='__main__':
    R=Rel()
    def tl(lon,lat,z): n=2**z*TS;return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
    if sys.argv[1]=='prueba':
        for z,lon,lat in((14,-9.212,43.160),(13,-9.24,43.09),(11,-9.15,43.13)):
            x,y=tl(lon,lat,z);Image.fromarray(pintar(R,z,int(x)-450,int(y)-350,900,700)).save(f'prueba_{z}.png')
        sys.exit()
    OUT=sys.argv[1];shutil.rmtree(OUT,ignore_errors=True)
    line=MultiLineString([LineString(t['coords']) for t in json.load(open('trace_osm.json'))])
    B={14:line.buffer(.011),13:line.buffer(.03),12:box(-9.46,42.80,-8.60,43.42),11:box(-9.58,42.68,-8.32,43.52)}
    lo=lambda x,z:x/2**z*360-180;la=lambda y,z:math.degrees(math.atan(math.sinh(math.pi*(1-2*y/2**z))));tot=0;N=0;ind={}
    for z in range(8,15):
        q=13-z;x0,y0=M['X0']>>q if q>=0 else M['X0']<<-q,M['Y0']>>q if q>=0 else M['Y0']<<-q;x1,y1=math.ceil((M['X0']+M['W']/TS)*2.**-q),math.ceil((M['Y0']+M['H']/TS)*2.**-q)
        L=[(x,y) for x in range(x0,x1) for y in range(y0,y1) if z not in B or box(lo(x,z),la(y+1,z),lo(x+1,z),la(y,z)).intersects(B[z])]
        def do(p):
            x,y=p;im=pintar(R,z,x*TS,y*TS,TS,TS);f=io.BytesIO();Image.fromarray(im).save(f,'WEBP',quality=72,method=6);os.makedirs(f'{OUT}/{z}/{x}',exist_ok=True);open(f'{OUT}/{z}/{x}/{y}.webp','wb').write(f.getvalue());return len(f.getvalue())
        with ThreadPoolExecutor(4) as e: s=list(e.map(do,L))
        for x,y in L: ind.setdefault(str(z),{}).setdefault(str(x),[]).append(y)
        tot+=sum(s);N+=len(s);print(z,len(s),'%.2f MB'%(sum(s)/1e6),flush=True)
    json.dump(ind,open(OUT+'/indice.json','w'),separators=(',',':'));print('TOTAL',N,'%.2f MB'%(tot/1e6))
