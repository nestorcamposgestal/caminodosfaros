"""Láminas estáticas para la vista sin WebGL. Uso: python 4-laminas.py SALIDA/laminas"""
# Lamina estatica por etapa (y del Camiño entero): mapa sin WebGL. Proyeccion Mercator, con la etapa en la zona central segura.
import json,math,os,sys
from PIL import Image
from pintar import Rel,pintar,TS
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);R=Rel();G=json.load(open('trace_osm.json'));W,H=1600,1200
mx=lambda lo:(lo+180)/360;my=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2;info={}
for n in range(0,9):
    c=[q for t in G for q in t['coords']] if n==0 else G[n-1]['coords']
    x=[mx(a) for a,b in c];y=[my(b) for a,b in c];w,h=max(x)-min(x),max(y)-min(y);cx,cy=(max(x)+min(x))/2,(max(y)+min(y))/2
    an=max(w/.58,h/.5*W/H);al=an*H/W
    z=min(13,max(9,math.ceil(math.log2(1250/(an*TS)))));k=2**z*TS;pw,ph=round(an*k),round(al*k)
    im=Image.fromarray(pintar(R,z,round((cx-an/2)*k),round((cy-al/2)*k),pw,ph));print(n,'z',z,pw,ph,end=' ')
    im.resize((W,H),Image.LANCZOS).save(f'{OUT}/lamina-{n}.webp',quality=58,method=6);im.resize((900,675),Image.LANCZOS).save(f'{OUT}/lamina-{n}-900.webp',quality=55,method=6)
    info[n]=[cx-an/2,cy-al/2,an,al];print([os.path.getsize(f'{OUT}/lamina-{n}{s}.webp')//1024 for s in('','-900')],'KB',flush=True)
json.dump(info,open(OUT+'/laminas.json','w'))
