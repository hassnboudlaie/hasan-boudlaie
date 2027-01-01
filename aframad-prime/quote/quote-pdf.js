/* AFRAMAD PRIME self-contained PDF renderer — no network, no third-party libraries.
   Canvas shapes Unicode with locally loaded fonts. Raster PDF at 150 DPI,
   brand letterhead, paginated layout. Browser Print/Save remains text-capable. */
"use strict";
window.AframadQuotePDF=(()=>{
 const W=1240,H=1754,M=68,INNER=W-2*M;
 const C={forest:'#123a2c',deep:'#0d2b21',ink:'#17352a',muted:'#496356',light:'#edf4e9',paper:'#ffffff',line:'#d2e0d5',gold:'#dec191',ruby:'#a71330'};
 const encoder=new TextEncoder(),bytes=s=>encoder.encode(s);
 function printableText(el){return el?.textContent?.trim()||'—'}
 function wrap(ctx,text,max,dir){
  let lines=[];for(const paragraph of String(text).split('\n')){
   let current='';for(const word of paragraph.split(/\s+/)){
    const candidate=current?current+' '+word:word;
    if(ctx.measureText(candidate).width<=max){current=candidate;continue}
    if(current)lines.push(current);current='';
    if(ctx.measureText(word).width<=max){current=word;continue}
    const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word),x=>x.segment):Array.from(word);
    let chunk='';for(const c of chars){if(chunk&&ctx.measureText(chunk+c).width>max){lines.push(chunk);chunk=c}else chunk+=c}current=chunk;
   }lines.push(current);
  }return lines.length?lines:[''];
 }
 async function create({root,lang,dir,logo,title,demo}){
  await document.fonts.ready;if(logo.decode)await logo.decode();if(!logo.naturalWidth)throw new Error('logo unavailable');
  const RTL=dir==='rtl',face=lang==='fa'?'Vazir':lang==='hi'?'NotoHindi':'Arial';
  const pages=[];let canvas,ctx,y,pageNo=0;
  const font=(size,bold=false)=>ctx.font=(bold?'700 ':'400 ')+size+'px '+face+',Arial,sans-serif';
  function fit(text,w,size,bold=false){font(size,bold);return wrap(ctx,text,w,dir)}
  function paint(lines,x,top,width,size,bold,color,align='start'){
   font(size,bold);ctx.fillStyle=color;ctx.direction=dir;ctx.textAlign=align==='end'?(RTL?'left':'right'):(RTL?'right':'left');ctx.textBaseline='top';
   let px=align==='end'?(RTL?x:x+width):(RTL?x+width:x);for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],px,top+i*Math.ceil(size*1.43));
   return lines.length*Math.ceil(size*1.43);
  }
  function box(x,top,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,top,w,h)}
  function rule(y0,color=C.line){box(M,y0,INNER,1.5,color)}
  function header(){
   box(M,M,INNER,117,C.deep);box(M,M+114,INNER,4,C.gold);
   const lw=198,lh=77,lx=RTL?W-M-lw-18:M+18,ly=M+17;
   box(lx-8,ly-6,lw+16,lh+12,C.paper);
   const aspect=logo.naturalWidth/logo.naturalHeight,w2=Math.min(lw,lh*aspect),h2=w2/aspect;
   ctx.drawImage(logo,lx+(lw-w2)/2,ly+(lh-h2)/2,w2,h2);
   const tx=RTL?M+18:lx+lw+20,tw=INNER-lw-56,head=printableText(root.querySelector('#print-title'));
   const lines=fit(head,tw,30,true);paint(lines,tx,M+16,tw,30,true,C.paper);
   const sub=fit('AFRAMAD PRIME · info@aframad.com · +98 21 66932283',tw,16,false);
   paint(sub,tx,M+23+Math.min(lines.length,2)*43,tw,16,false,C.gold);y=M+134;
  }
  function newPage(){if(canvas)pages.push(canvas);canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d',{alpha:false});box(0,0,W,H,C.paper);pageNo++;header();}
  function ensure(h){if(y+h>H-M-55)newPage();}
  function pairs(container){
   const rows=Array.from(container.children);
   for(let i=0;i<rows.length;i+=2){const pair=rows.slice(i,i+2),col=(INNER-24)/2;
    const layouts=pair.map(el=>({lab:fit(printableText(el.querySelector('small')),col-18,14),value:fit(printableText(el.querySelector('strong')),col-18,17,true)}));
    const rowH=Math.max(...layouts.map(o=>o.lab.length*20+o.value.length*25+13));ensure(rowH+4);
    layouts.forEach((o,j)=>{let k=RTL?1-j:j,x=M+k*(col+24)+8;let n=paint(o.lab,x,y,col-16,14,false,C.muted);paint(o.value,x,y+n,col-16,17,true,C.ink);box(x,y+rowH,col-16,1.4,C.line)});
    y+=rowH+5;
   }
  }
  newPage();pairs(root.querySelector('#print-meta'));y+=12;pairs(root.querySelector('#print-specs'));y+=16;
  const table=root.querySelector('.print-table'),cols=Array.from(table.querySelectorAll('thead th')),headHeight=38;ensure(headHeight+40);box(M,y,INNER,headHeight,C.forest);
  const c1=INNER*.64,c2=INNER-c1,x1=RTL?M+c2:M,x2=RTL?M:M+c1;
  paint(fit(printableText(cols[0]),c1-24,17,true),x1+12,y+8,c1-24,17,true,C.paper);paint(fit('USD',c2-24,17,true),x2+12,y+8,c2-24,17,true,C.paper,'end');y+=headHeight;
  for(const row of root.querySelectorAll('#print-lines tr')){
   let cells=row.children, a=fit(printableText(cells[0]),c1-24,17),b=fit(printableText(cells[1]),c2-24,17,true),h=Math.max(a.length,b.length)*25+12;ensure(h);paint(a,x1+12,y+5,c1-24,17,false,C.ink);paint(b,x2+12,y+5,c2-24,17,true,C.ink,'end');rule(y+h);y+=h;
  }
  y+=12;let total=fit(printableText(root.querySelector('#print-total')),INNER-24,21,true),h=total.length*31+19;ensure(h);box(M,y,INNER,h,C.deep);box(M,y,INNER,4,C.gold);paint(total,M+12,y+9,INNER-24,21,true,C.paper);y+=h+13;
  let notes=fit(printableText(root.querySelector('#print-notes')),INNER-16,14);for(let line of notes){ensure(23);paint([line],M+8,y,INNER-16,14,false,demo&&line.toLowerCase().includes('demo')?C.ruby:C.muted);y+=21}
  y+=14;let sig=root.querySelector('.print-signature'),sigLines=Array.from(sig.children[0].children).map(printableText),height=20+sigLines.length*27+20;ensure(height);box(M,y,INNER,2,C.forest);y+=12;
  const sWidth=INNER*.60;sigLines.forEach((line,i)=>{const fs=i===1?20:14;paint(fit(line,sWidth-8,fs,i===1),RTL?W-M-sWidth:M,y+i*27,sWidth-8,fs,i===1,C.ink)});
  const addrX=RTL?M:W-M-(INNER-sWidth),addrW=INNER-sWidth;paint(['AFRAMAD PRIME','info@aframad.com','\u200e+98 21 66932283\u200e'],addrX,y,addrW,17,true,C.forest,'end');y+=height;
  pages.push(canvas);
  // Footer page number on every page; document is explicitly raster, with no JS or links embedded.
  pages.forEach((cv,i)=>{let x=cv.getContext('2d');x.font='14px Arial';x.fillStyle=C.muted;x.textAlign='center';x.fillText('AFRAMAD PRIME · '+(i+1)+' / '+pages.length,W/2,H-37)});
  const imgs=pages.map(cv=>{const str=cv.toDataURL('image/jpeg',.94).split(',')[1];return Uint8Array.from(atob(str),c=>c.charCodeAt(0))});
  return makePDF(imgs,title);
 }
 function makePDF(imgs,title){
  let parts=[],offsets=[0],length=0,add=v=>{let a=typeof v==='string'?bytes(v):v;parts.push(a);length+=a.length},object=(id,body)=>{offsets[id]=length;add(id+' 0 obj\n');add(body);add('\nendobj\n')};
  add('%PDF-1.4\n%AFRAMAD-PRIME\n');
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  const kids=imgs.map((_,i)=>(3+i*3)+' 0 R').join(' ');object(2,'<< /Type /Pages /Count '+imgs.length+' /Kids ['+kids+'] >>');
  imgs.forEach((jpeg,i)=>{const id=3+i*3,img=id+1,cont=id+2;object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+img+' 0 R >> >> /Contents '+cont+' 0 R >>');
   offsets[img]=length;add(img+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');add(jpeg);add('\nendstream\nendobj\n');
   const stream='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';object(cont,'<< /Length '+bytes(stream).length+' >>\nstream\n'+stream+'endstream');
  });
  const start=length;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'});
 }
 return {create};
})();
