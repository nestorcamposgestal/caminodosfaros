"""trazas.json, vuelo/N.json y mar.geojson. Uso: python 5-publicar.py SALIDA [etapas-osm.geojson]"""
# Datos ligeros para la web: trazas.json, vuelo/N.json y mar.geojson (mascaras para la foto aerea)
import json,math,sys,os,numpy as np,rasterio.features,contourpy
from scipy.ndimage import distance_transform_edt,gaussian_filter,gaussian_filter1d,map_coordinates,maximum_filter,label
from shapely.geometry import shape,mapping,LineString,Polygon,box
from shapely.ops import unary_union,transform as sht
from pyproj import Transformer
from affine import Affine
OUT=sys.argv[1];os.makedirs(OUT+'/vuelo',exist_ok=True)
M=json.load(open('dem_z13.json'));dem=np.load('dem_z13.npy',mmap_mode='r');EX=1.35
inv=Transformer.from_crs(3857,4326,always_xy=True);fw=Transformer.from_crs(4326,3857,always_xy=True);utm=Transformer.from_crs(4326,25829,always_xy=True)
G=json.load(open(sys.argv[2] if len(sys.argv)>2 else 'etapas-osm.geojson'))['features']
def z_at(X,Y): return map_coordinates(dem,[(M['oy']-np.asarray(Y))/M['res']-.5,(np.asarray(X)-M['ox'])/M['res']-.5],order=1)
wr=lambda f,o:json.dump(o,open(f'{OUT}/{f}','w'),ensure_ascii=False,separators=(',',':'))
# trazas: [lon,lat,metros] simplificadas a 3 m y perfil cada 100 m
T=[]
for f in G:
    c=np.asarray(f['geometry']['coordinates']);x,y=utm.transform(c[:,0],c[:,1]);d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(x),np.diff(y)))]);p=f['properties'];d*=p['distancia_km']*1000/d[-1]
    s=LineString(np.column_stack([x,y,np.arange(len(x))])).simplify(3,preserve_topology=False);i=[int(round(q[2])) for q in s.coords]
    pf=p['perfil_km_m'];pf=pf[::2]+([pf[-1]] if (len(pf)-1)%2 else [])
    T.append(dict(n=p['etapa'],km=p['distancia_km'],sube=p['desnivel_subida_m'],baja=p['desnivel_bajada_m'],max=p['altitud_max_m'],linea=[[round(c[k,0],5),round(c[k,1],5),round(d[k])] for k in i],perfil=[[round(a,2),round(b)] for a,b in pf]))
wr('trazas.json',T)
# vuelo
def vuelo(c,tot,st,D,sube,sg):
    X,Y=fw.transform(c[:,0],c[:,1]);X=np.asarray(X);Y=np.asarray(Y);kk=math.cos(math.radians(43.1));dd=np.concatenate([[0],np.cumsum(np.hypot(np.diff(X),np.diff(Y))*kk)]);dd*=tot/dd[-1]
    S=np.append(np.arange(0,tot,st),tot);g=lambda a,s:gaussian_filter1d(a,s*sg,mode='nearest');px,py=np.interp(S,dd,X),np.interp(S,dd,Y);tx,ty=g(px,4),g(py,4)
    th=g(np.unwrap(np.arctan2(g(np.gradient(g(px,9)),6),g(np.gradient(g(py,9)),6))),14);side=np.zeros(len(S))
    for q in(400,800,1300,1900):
        for s in(-1,1): a=th+s*math.pi/2;side+=s*(z_at(tx+np.sin(a)*q/kk,ty+np.cos(a)*q/kk)<=0)
    side=g(np.clip(side/3,-1,1),14);va=th+math.pi-side*math.radians(42);cx=tx+np.sin(va)*D/kk;cy=ty+np.cos(va)*D/kk
    zt=np.maximum(z_at(tx,ty),0);zs=g(zt,10);alt=zs+sube;fr=np.linspace(.02,.93,40)
    for i in range(len(S)):
        ter=z_at(cx[i]+(tx[i]-cx[i])*fr,cy[i]+(ty[i]-cy[i])*fr);need=(ter+45-zt[i]*fr)/(1-fr);alt[i]=max(alt[i],min(need.max(),sube*3.5),z_at([cx[i]],[cy[i]])[0]+160)
    alt=g(maximum_filter(alt,max(3,int(15*sg))),9);lo,la=inv.transform(cx,cy);tl,tb=inv.transform(tx,ty)
    return dict(paso=st,total=round(tot),v=[[round(a,5),round(b,5),round(float(h*EX)),round(e,5),round(f,5),round(float(z*EX))] for a,b,h,e,f,z in zip(lo,la,alt,tl,tb,zs)])
for f in G: wr(f"vuelo/{f['id']}.json",vuelo(np.asarray(f['geometry']['coordinates']),f['properties']['distancia_km']*1000,60.,1350.,400,1))
wr('vuelo/0.json',vuelo(np.vstack([np.asarray(f['geometry']['coordinates']) for f in G]),sum(f['properties']['distancia_km'] for f in G)*1000,200.,2600.,900,.6))
# mascaras de mar para la ortofoto
s=2;d2=np.asarray(dem[::s,::s]);r=M['res']*s;TR=Affine(r,0,M['ox'],0,-r,M['oy']);W,H=d2.shape[1]*r,d2.shape[0]*r
land=d2>0;lb,n=label(land);sz=np.bincount(lb.ravel());land&=sz[lb]>=30
F=[];gran=box(M['ox']-4e5,M['oy']-H-4e5,M['ox']+W+4e5,M['oy']+4e5);ext=box(M['ox'],M['oy']-H,M['ox']+W,M['oy'])
ll=lambda g:mapping(sht(lambda a,b:tuple(np.round(v,5) for v in inv.transform(a,b)),g))
fs=gaussian_filter(land.astype('float32'),.9)>.5
mar=[shape(g).simplify(14) for g,v in rasterio.features.shapes((~fs).astype('uint8'),transform=TR) if v==1];mar=[p.buffer(0) for p in mar if p.area>9e4]
F.append(dict(type='Feature',properties=dict(d=0),geometry=ll(unary_union(mar+[gran.difference(ext.buffer(-r))]))))
dist=gaussian_filter(distance_transform_edt(~land)*r*.73,5);xs=M['ox']+(np.arange(d2.shape[1])+.5)*r;ys=M['oy']-(np.arange(d2.shape[0])+.5)*r
cg=contourpy.contour_generator(xs[::2],ys[::2],dist[::2,::2],fill_type='OuterOffset')
for m in(500,700,900):
    P=[]
    for pts,off in zip(*cg.filled(m,1e9)):
        a=[LineString(pts[o:e]).simplify(20).coords for o,e in zip(off[:-1],off[1:])]
        if len(a[0])>3: P.append(Polygon(a[0],[q for q in a[1:] if len(q)>3]).buffer(0))
    g=unary_union(P+[gran.difference(ext.buffer(-60))]);g=max(g.geoms,key=lambda p:p.area) if hasattr(g,'geoms') else g;F.append(dict(type='Feature',properties=dict(d=m),geometry=ll(g)))
wr('mar.geojson',dict(type='FeatureCollection',features=F))
