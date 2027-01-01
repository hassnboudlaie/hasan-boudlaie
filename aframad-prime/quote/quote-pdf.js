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
  const fruit=root.dataset.fruit||'apple',variant=root.dataset.variety||'red',priced=root.dataset.priced==='true';
  const accent=fruit==='grape'?'#684675':fruit==='date'?'#9a6435':variant==='green'?'#4e713a':variant==='white'?'#9b7b30':'#a71330';
  const tint=fruit==='grape'?'#f3edf5':fruit==='date'?'#f7efe4':variant==='green'?'#edf3e7':variant==='white'?'#f7f0dd':'#faecee';

  const font=(size,bold=false)=>ctx.font=(bold?'700 ':'400 ')+size+'px '+face+',Arial,sans-serif';
  function fit(text,w,size,bold=false){font(size,bold);return wrap(ctx,text,w,dir)}
  function paint(lines,x,top,width,size,bold,color,align='start'){
   font(size,bold);ctx.fillStyle=color;ctx.direction=dir;ctx.textAlign=align==='end'?(RTL?'left':'right'):(RTL?'right':'left');ctx.textBaseline='top';
   let px=align==='end'?(RTL?x:x+width):(RTL?x+width:x);for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],px,top+i*Math.ceil(size*1.43));
   return lines.length*Math.ceil(size*1.43);
  }
  function box(x,top,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,top,w,h)}
  function rule(y0,color=C.line){box(M,y0,INNER,1.5,color)}
  // Original botanical illustration, a decorative motif, never a product/lot photograph.
  function motif(){
   ctx.save();ctx.translate(W/2,H*.52);ctx.scale(1.32,1.32);ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.lineCap='round';ctx.fillStyle=tint;ctx.strokeStyle=tint;
   const draw=()=>{ctx.fill();ctx.save();ctx.globalAlpha=.12;ctx.strokeStyle=accent;ctx.stroke();ctx.restore()};
   if(fruit==='grape'){
    ctx.beginPath();ctx.moveTo(-22,-133);ctx.bezierCurveTo(-38,-195,30,-211,76,-195);ctx.bezierCurveTo(75,-161,20,-135,-22,-133);draw();
    ctx.beginPath();ctx.moveTo(-18,-130);ctx.bezierCurveTo(-25,-180,12,-198,32,-219);ctx.strokeStyle='#e6e8e0';ctx.lineWidth=9;ctx.stroke();ctx.lineWidth=3.5;
    for(let [x,z,r] of [[-86,-89,50],[4,-96,54],[90,-83,47],[-128,-4,45],[-42,-3,51],[53,-1,50],[133,1,43],[-89,79,46],[0,83,51],[85,77,46],[-39,155,44],[46,155,44],[2,218,35]]){ctx.beginPath();ctx.arc(x,z,r,0,2*Math.PI);draw()}
   }else if(fruit==='date'){
    for(let [x,z,angle] of [[-77,-29,-.24],[53,-10,.22],[-9,105,-.06]]){ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.beginPath();ctx.ellipse(0,0,68,120,0,0,2*Math.PI);draw();ctx.beginPath();ctx.moveTo(-17,-74);ctx.bezierCurveTo(-29,-31,-17,34,-2,69);ctx.strokeStyle='#eee2d4';ctx.lineWidth=6;ctx.stroke();ctx.restore()}
    ctx.beginPath();ctx.moveTo(-28,-149);ctx.bezierCurveTo(-4,-182,34,-188,83,-181);ctx.strokeStyle='#e1e9df';ctx.lineWidth=7;ctx.stroke();
   }else{
    ctx.beginPath();ctx.moveTo(0,-86);ctx.bezierCurveTo(-146,-182,-214,-53,-165,76);ctx.bezierCurveTo(-116,225,-42,187,0,179);ctx.bezierCurveTo(55,209,123,200,169,64);ctx.bezierCurveTo(211,-60,143,-169,0,-86);ctx.closePath();draw();
    ctx.beginPath();ctx.moveTo(0,-89);ctx.bezierCurveTo(-5,-140,2,-177,-22,-209);ctx.strokeStyle='#e9dfd3';ctx.lineWidth=10;ctx.stroke();
    ctx.beginPath();ctx.moveTo(4,-128);ctx.bezierCurveTo(32,-207,111,-211,153,-180);ctx.bezierCurveTo(116,-129,62,-109,4,-128);ctx.fillStyle='#e9f0e5';ctx.fill();ctx.beginPath();ctx.moveTo(13,-131);ctx.quadraticCurveTo(81,-167,136,-178);ctx.strokeStyle='#dbe8d7';ctx.lineWidth=3;ctx.stroke();
    ctx.beginPath();ctx.moveTo(-100,-58);ctx.bezierCurveTo(-132,-26,-125,27,-106,52);ctx.strokeStyle='#ffffff';ctx.lineWidth=9;ctx.stroke();
   }ctx.restore();
  }
  function header(){
   box(M,M,INNER,120,C.deep);box(M,M+116,INNER,4,C.gold);box(M,M+116,100,4,accent);
   const lw=198,lh=77,lx=RTL?W-M-lw-18:M+18,ly=M+17;
   box(lx-8,ly-6,lw+16,lh+12,C.paper);
   const aspect=logo.naturalWidth/logo.naturalHeight,w2=Math.min(lw,lh*aspect),h2=w2/aspect;
   ctx.drawImage(logo,lx+(lw-w2)/2,ly+(lh-h2)/2,w2,h2);
   const tx=RTL?M+18:lx+lw+20,tw=INNER-lw-56,head=printableText(root.querySelector('#print-title'));
   const lines=fit(head,tw,33,true);paint(lines,tx,M+12,tw,33,true,C.paper);
   const sub=fit('AFRAMAD PRIME · info@aframad.com · +98 21 66932283',tw,16,false);
   paint(sub,tx,M+23+Math.min(lines.length,2)*43,tw,16,false,C.gold);y=M+134;
  }
  function newPage(){if(canvas)pages.push(canvas);canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d',{alpha:false});box(0,0,W,H,C.paper);motif();pageNo++;header();}
  function ensure(h){if(y+h>H-M-55)newPage();}
  function pairs(container,meta=false){
   const rows=Array.from(container.children);
   for(let i=0;i<rows.length;i+=2){const pair=rows.slice(i,i+2),col=(INNER-24)/2;
    const layouts=pair.map(el=>({lab:fit(printableText(el.querySelector('small')),col-22,16),value:fit(printableText(el.querySelector('strong')),col-22,19,true)}));
    const rowH=Math.max(...layouts.map(o=>o.lab.length*23+o.value.length*28+11));ensure(rowH+4);
    layouts.forEach((o,j)=>{let k=RTL?1-j:j,x=M+k*(col+24)+8;if(meta){box(x-4,y-2,col-8,rowH+1,'#f1f5ee');box(x-4,y-2,3,rowH+1,accent)}let n=paint(o.lab,x+3,y,col-22,16,false,C.muted);paint(o.value,x+3,y+n,col-22,19,true,meta?C.forest:C.ink);box(x,y+rowH,col-16,1.4,C.line)});
    y+=rowH+5;
   }
  }
  newPage();pairs(root.querySelector('#print-meta'),true);y+=12;pairs(root.querySelector('#print-specs'));y+=16;
  const table=root.querySelector('.print-table'),cols=Array.from(table.querySelectorAll('thead th')),headHeight=38;
  const c1=INNER*.64,c2=INNER-c1,x1=RTL?M+c2:M,x2=RTL?M:M+c1;
  const tableHeight=Array.from(root.querySelectorAll('#print-lines tr')).reduce((sum,r)=>sum+Math.max(fit(printableText(r.children[0]),c1-24,19).length,fit(printableText(r.children[1]),c2-24,19,true).length)*28+10,headHeight);
  const estimateSize=priced?26:22,estimateHeight=fit(printableText(root.querySelector('#print-total')),INNER-24,estimateSize,true).length*Math.ceil(estimateSize*1.43)+56;ensure(tableHeight+estimateHeight);box(M,y,INNER,headHeight,C.forest);
  paint(fit(printableText(cols[0]),c1-24,17,true),x1+12,y+8,c1-24,17,true,C.paper);paint(fit('USD',c2-24,17,true),x2+12,y+8,c2-24,17,true,C.paper,'end');y+=headHeight;
  for(const row of root.querySelectorAll('#print-lines tr')){
   let cells=row.children, a=fit(printableText(cells[0]),c1-24,19),b=fit(printableText(cells[1]),c2-24,19,true),h=Math.max(a.length,b.length)*28+10;ensure(h);paint(a,x1+12,y+5,c1-24,19,false,C.ink);paint(b,x2+12,y+5,c2-24,19,true,row.dataset.status==='pending'?C.ruby:row.dataset.status==='excluded'?C.muted:C.forest,'end');rule(y+h);y+=h;
  }
  y+=12;let totalSize=priced?26:22,total=fit(printableText(root.querySelector('#print-total')),INNER-24,totalSize,true),h=total.length*Math.ceil(totalSize*1.43)+22;ensure(h);box(M,y,INNER,h,priced?C.deep:'#f4ead6');box(M,y,INNER,4,priced?C.gold:accent);paint(total,M+12,y+9,INNER-24,totalSize,true,priced?C.paper:C.ruby);y+=h+13;
  let notes=fit(printableText(root.querySelector('#print-notes')),INNER-16,15);for(let line of notes){ensure(23);paint([line],M+8,y,INNER-16,15,false,demo&&line.toLowerCase().includes('demo')?C.ruby:C.muted);y+=23}
  y+=14;let sig=root.querySelector('.print-signature'),sigLines=Array.from(sig.children[0].children).map(printableText),height=20+sigLines.length*27+20;ensure(height);box(M,y,INNER,2,C.forest);box(M,y,80,3,accent);y+=12;
  const sWidth=INNER*.60;sigLines.forEach((line,i)=>{const fs=i===1?23:15;paint(fit(line,sWidth-8,fs,i===1),RTL?W-M-sWidth:M,y+i*27,sWidth-8,fs,i===1,C.ink)});
  const addrX=RTL?M:W-M-(INNER-sWidth),addrW=INNER-sWidth;paint(['AFRAMAD PRIME','info@aframad.com','\u200e+98 21 66932283\u200e'],addrX,y,addrW,19,true,C.forest,'end');y+=height;
  pages.push(canvas);
  // Footer page number on every page; document is explicitly raster, with no JS or links embedded.
  pages.forEach((cv,i)=>{let x=cv.getContext('2d');x.font='14px Arial';x.fillStyle=C.muted;x.textAlign='center';x.fillText('AFRAMAD PRIME · '+(i+1)+' / '+pages.length,W/2,H-37);x.fillStyle=accent;x.fillRect(M,H-55,INNER,1.5)});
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
