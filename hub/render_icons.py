"""Render the approved HB signature from the same stroke geometry."""
from pathlib import Path
from PIL import Image,ImageDraw
import re,math
root=Path(__file__).resolve().parent
NAVY="#2E3A57"; ICE="#C6DCEA"; PAPER="#F9F7F1"
paths=[('M46 141 C66 115 88 77 103 42 C110 24 118 18 123 23 C131 33 115 68 111 81 L87 166 C84 178 79 174 82 158 C87 130 106 103 131 93 L177 75', '7.5'), ('M178 37 C169 78 151 126 134 165 C131 174 126 172 128 161 L170 45 C180 19 215 27 224 46 C237 73 200 93 178 99 C213 85 239 97 237 119 C234 148 193 167 165 159', '7.5'), ('M39 188 C115 192 203 174 280 163', '4')]
def points(src):
 tokens=re.findall(r'[MLC]|-?\d+(?:\.\d+)?',src); i=0; pts=[];cur=None
 while i<len(tokens):
  c=tokens[i];i+=1
  if c in ('M','L'):
   cur=(float(tokens[i]),float(tokens[i+1]));i+=2;pts.append(cur)
  elif c=='C':
   a=cur;b=(float(tokens[i]),float(tokens[i+1]));c1=(float(tokens[i+2]),float(tokens[i+3]));d=(float(tokens[i+4]),float(tokens[i+5]));i+=6
   for k in range(1,31):
    t=k/30;u=1-t;pts.append(tuple(u**3*a[j]+3*u*u*t*b[j]+3*u*t*t*c1[j]+t**3*d[j] for j in (0,1)))
   cur=d
 return pts
for size in (192,512):
 scale=size*3/512
 im=Image.new('RGB',(size*3,size*3),PAPER); draw=ImageDraw.Draw(im)
 draw.rounded_rectangle((0,0,size*3-1,size*3-1),radius=round(82*scale),fill=NAVY)
 for p,w in paths:
  xy=[(round((95+1.25*(x+math.tan(math.radians(-5))*y))*scale),round((126+1.25*y)*scale)) for x,y in points(p)]
  width=max(1,round(float(w)*1.25*scale))
  draw.line(xy,fill=ICE,width=width,joint='curve')
  for x,y in (xy[0],xy[-1]):
   r=width/2;draw.ellipse((round(x-r),round(y-r),round(x+r),round(y+r)),fill=ICE)
 im.resize((size,size),Image.Resampling.LANCZOS).save(root/f'icon-{size}.png',optimize=True)
