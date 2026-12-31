"""Generate the personal HB monogram PWA icons; no independent apps changed."""
from pathlib import Path
from PIL import Image,ImageDraw
import re
root=Path(__file__).resolve().parent
NAVY='#2E3A57'; ICE='#C6DCEA'; PAPER='#F9F7F1'
# Path commands are intentionally shared with compact vector icon.
H="M 141 159 C 157 164 177 164 206 159 L 206 169 C 192 172 187 179 187 194 L 187 244 L 248 244 L 248 194 C 248 179 243 172 230 169 L 230 159 C 252 164 274 164 290 159 L 290 169 C 277 172 272 180 272 195 L 272 318 C 272 333 277 341 290 344 L 290 354 C 270 349 250 349 230 354 L 230 344 C 243 341 248 333 248 318 L 248 266 L 187 266 L 187 318 C 187 333 192 341 206 344 L 206 354 C 178 349 157 349 141 354 L 141 344 C 155 341 160 333 160 318 L 160 195 C 160 180 155 172 141 169 Z"
B="M 230 159 L 303 159 C 354 159 376 183 376 211 C 376 237 359 251 336 257 C 366 263 387 280 387 307 C 387 337 361 354 311 354 L 230 354 L 230 344 C 244 341 248 335 248 318 L 248 195 C 248 179 244 172 230 169 Z"
H1="M 274 176 L 301 176 C 332 176 348 191 348 213 C 348 237 332 250 302 250 L 274 250 Z"
H2="M 274 266 L 305 266 C 340 266 358 282 358 308 C 358 332 340 337 308 337 L 274 337 Z"
# Small deterministic parser for M/L/C/Z. Use points from the same vector paths.
def polygon(src):
 tokens=re.findall(r'[MLCZ]|-?\d+(?:\.\d+)?',src); i=0; pts=[];cur=None
 while i<len(tokens):
  c=tokens[i];i+=1
  if c in ('M','L'):
   cur=(float(tokens[i]),float(tokens[i+1]));i+=2;pts.append(cur)
  elif c=='C':
   a=cur;b=(float(tokens[i]),float(tokens[i+1]));c1=(float(tokens[i+2]),float(tokens[i+3]));d=(float(tokens[i+4]),float(tokens[i+5]));i+=6
   for k in range(1,21):
    t=k/20;u=1-t;pts.append(tuple(u**3*a[j]+3*u*u*t*b[j]+3*u*t*t*c1[j]+t**3*d[j] for j in (0,1)))
   cur=d
  elif c=='Z':break
 return pts
for size in (192,512):
 scale=size*3/512
 image=Image.new('RGB',(size*3,size*3),PAPER); draw=ImageDraw.Draw(image)
 def box(r):return tuple(round(x*scale) for x in (256-r,256-r,256+r,256+r))
 draw.ellipse(box(246),fill=NAVY)
 draw.ellipse(box(220),outline=ICE,width=max(1,round(10*scale)))
 draw.ellipse(box(202),outline=ICE,width=max(1,round(3*scale)))
 for p,color in [(H,ICE),(B,ICE),(H1,NAVY),(H2,NAVY)]:
  draw.polygon([(round(x*scale),round(y*scale)) for x,y in polygon(p)],fill=color)
 image.resize((size,size),Image.Resampling.LANCZOS).save(root/f'icon-{size}.png',optimize=True)
