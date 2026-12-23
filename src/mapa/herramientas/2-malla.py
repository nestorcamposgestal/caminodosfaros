"""Une MDT05 y MDT25 en una malla Web Mercator de unos 7 m, con el mar a 0. Uso (desde la carpeta de trabajo): python 2-malla.py"""
import glob,math,json,numpy as np,rasterio
from rasterio.warp import reproject,Resampling
from rasterio.merge import merge
from scipy.ndimage import gaussian_filter
R=20037508.342789244
def m(lon,lat): return R*lon/180,R*math.asinh(math.tan(math.radians(lat)))/math.pi
Z=13;TS=512
def txy(lon,lat,z): n=2**z;return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
# contexto: alineado a teselas z9 para que las teselas bajas esten completas
BB=(-9.60,42.65,-8.20,43.55)
x0,y0=[int(math.floor(v)) for v in txy(BB[0],BB[3],10)];x1,y1=[int(math.ceil(v)) for v in txy(BB[2],BB[1],10)]
k=2**(Z-10);X0,Y0,X1,Y1=x0*k,y0*k,x1*k,y1*k;W,H=(X1-X0)*TS,(Y1-Y0)*TS
res=2*R/2**Z/TS;T=rasterio.transform.from_origin(-R+X0*TS*res,R-Y0*TS*res,res,res);print('lienzo',W,H,'res',res)
def warp(fs,sig):
    a,t=merge(fs);a=a[0].astype('float32');sea=a<=0
    # suavizado normalizado solo en tierra (el WCS entrega metros enteros -> escalones)
    w=(~sea).astype('float32');g=gaussian_filter(np.where(sea,0,a),sig)/np.maximum(gaussian_filter(w,sig),1e-3);g=np.where(sea,0,np.maximum(g,.75))
    o=np.zeros((H,W),'float32')
    reproject(g,o,src_transform=t,src_crs='EPSG:4326',dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.cubic if sig<1 else Resampling.bilinear)
    cov=np.zeros((H,W),'uint8');reproject(np.ones(a.shape,'uint8'),cov,src_transform=t,src_crs='EPSG:4326',dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.nearest)
    return np.maximum(o,0),cov
ctx,_=warp(['ctxA.tif','ctxB.tif'],1.0)
cells=glob.glob('c5_*.tif');base=ctx
# celdas de 5 m: mosaico con nodata=-9999 fuera
a,t=merge(cells,nodata=-9999);a=a[0].astype('float32');valid=a>-9000;sea=(a<=0)
w=(valid&~sea).astype('float32');g=gaussian_filter(np.where(w>0,a,0),.9)/np.maximum(gaussian_filter(w,.9),1e-3);g=np.where(sea|~valid,0,np.maximum(g,.75)).astype('float32')
hi=np.zeros((H,W),'float32');cv=np.zeros((H,W),'float32')
reproject(g,hi,src_transform=t,src_crs='EPSG:4326',dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.bilinear)
reproject(valid.astype('float32'),cv,src_transform=t,src_crs='EPSG:4326',dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.bilinear)
dem=np.where(cv>.99,hi,base);del hi,cv,base,ctx
dem[dem<.25]=0;print('max',dem.max(),'tierra',(dem>0).mean())
np.save('dem_z13.npy',dem);json.dump(dict(X0=X0,Y0=Y0,W=W,H=H,res=res,ox=T.c,oy=T.f),open('dem_z13.json','w'))
