/* Printable/downloadable six-stage case report — local-only until official submission. */
(()=>{
"use strict";
const esc=x=>String(x??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const xml=esc; // Numeric HTML entities are XML-compatible.
const steps=x=>Array.isArray(x?.caseFramework?.steps)?x.caseFramework.steps:[];
const method=[["problem","تعریف مسئله","Problem Definition","ابتدا باید مسئله را روشن کنیم.","مسئله از نگاه من:"],["evidence","شواهد و فرضیه‌ها","Evidence & Assumptions","سپس باید واقعیت‌ها را از برداشت‌ها جدا کنیم.","شواهد و برداشت من:"],["levels","تحلیل با مفاهیم رفتار سازمانی","OB Analysis","در گام سوم، با مفاهیم درس و سطح‌های مرتبط مسئله را تحلیل می‌کنیم.","تحلیل من:"],["explain","تبیین و بررسی پیامدها","Explanation & Prediction","در ادامه، توضیح‌های ممکن و پیامدهای وضعیت را بررسی می‌کنیم.","تبیین من:"],["intervention","انتخاب اقدام اصلاحی","Managerial Intervention","بر مبنای تحلیل، اقدام مدیریتی را پیشنهاد می‌کنیم.","اقدام پیشنهادی من:"],["measurement","سنجش و پیگیری","Measurement & Follow-through","در پایان باید مشخص کنیم چگونه اثربخشی اقدام را بسنجیم.","شیوه سنجش پیشنهادی من:"]];
function build(lesson,enrichment,work,submitted=null){
 const st=steps(enrichment),cfg=window.OB_CASE_CHOICES?.[Number(lesson)]?.steps;
 const instructorPreview=window.OB_ACCESS?.role==="teacher"&&!submitted;
 let user={};if(!instructorPreview)try{user=JSON.parse(localStorage.getItem("mba-ob-classroom-attendance-identity-v1")||"{}")}catch{}
 const rows=st.map(s=>{
  const m=method.find(v=>v[0]===s.key)||[s.key,s.title,s.en||"","",""];
  const raw=String(submitted?.answers?.[s.key]??work?.guidedAnswers?.["case-"+s.key]??"").trim();
  const split=raw.indexOf("\n\nتوضیح تکمیلی: ");
  const answer=split>=0?raw.slice(0,split):raw;
  const note=submitted?(split>=0?raw.slice(split+"\n\nتوضیح تکمیلی: ".length):""):String(work?.guidedAnswers?.["case-"+s.key+"-note"]||"").trim();
  return {key:s.key,title:m[1],english:m[2],question:cfg?.[s.key]?.question||s.prompt||'',answer,note,valid:submitted?answer.length>=8:cfg?.[s.key]?window.OB_CASE_SELECTIONS.valid(lesson,s.key,answer):answer.length>=8};
 });
 const narrative=String(submitted?submitted.answers?.narrative||"":work?.guidedAnswers?.["case-narrative"]||"").trim();
 const completed=rows.filter(s=>s.valid).length;
 return {title:"گزارش تحلیل مطالعه موردی — جلسه "+(Number(lesson)>=30?Math.floor(Number(lesson)/10):lesson)+([3,4,5].includes(Number(lesson))||Number(lesson)>=30?" — کیس "+(Number(lesson)>=30?Number(lesson)%10+1:1):""),caseTitle:enrichment?.caseStudy?.title||"",source:enrichment?.caseStudy||{},student:instructorPreview?"پیش‌نمایش موقت مدرس":submitted?.student_name||user.name||user.full_name||"دانشجو",instructorPreview,rows,completed,narrative,ready:completed===6&&(Boolean(submitted)||narrative.length>=80),submitted:Boolean(submitted),score:submitted?.score,feedback:submitted?.feedback};
}
const pageCSS='@font-face{font-family:Vazirmatn;src:url("https://hassnboudlaie.github.io/hasan-boudlaie/ob-mba-classroom/assets/fonts/Vazirmatn.woff2") format("woff2")}body{font-family:Vazirmatn,Tahoma,Arial,sans-serif;direction:rtl;text-align:right;color:#17283b;max-width:820px;margin:18px auto;line-height:1.9;background:white;padding:0 12px;font-size:13px}h1{font-size:21px;margin:5px 0 12px}h2{font-size:16px;border-bottom:1px solid #9aacae;padding-bottom:5px;margin:18px 0 8px}h3{font-size:14px;margin:8px 0 4px}p{margin:4px 0 8px;white-space:pre-wrap;overflow-wrap:anywhere}.meta{color:#4b6067}.report-head{border-bottom:3px solid #12665e;padding-bottom:12px}.report-step{break-inside:avoid;padding:7px 0;border-bottom:1px solid #ddd}.answer{border-right:3px solid #12665e;padding-right:10px}table{border-collapse:collapse;width:100%;font-size:12px}td,th{border:1px solid #b9c4c6;padding:5px;text-align:right}th{background:#edf3f3}h2,h3{break-after:avoid}.report-narrative{border:1px solid #9aacae;padding:10px}';
const missing="در نسخه قبلی سامانه، روایت مستقل دانشجو دریافت نشده است.";
const sourceFacts=info=>Array.isArray(info.source?.facts)?info.source.facts:[];
const sourceTable=info=>Array.isArray(info.source?.dataTable)?info.source.dataTable:[];
function inlineReport(info){
 return '<section class="case-integrated-report" data-case-complete="'+String(info.ready)+'"><p class="meta">'+info.completed+' از ۶ گام تکمیل شده است.</p><p>'+esc(info.instructorPreview?(info.ready?"روایت آزمایشی آماده بازبینی است؛ هیچ ثبت رسمی انجام نمی‌شود.":"برای تکمیل پیش‌نمایش، شش گام و روایت مستقل را آزمایشی کامل کنید."):info.submitted?(info.narrative?"روایت مستقل در سامانه ثبت شده است.":missing):info.ready?"پاسخ‌ها و روایت مستقل برای بازبینی و ارسال آماده‌اند.":"برای ارسال، شش گام و روایت مستقل را کامل کنید.")+'</p></section>';
}
function reportHTML(info){
 const table=sourceTable(info);
 return '<header class="report-head"><strong>دانشگاه علامه طباطبایی | MBA</strong><h1>'+esc(info.title)+'</h1><p><strong>درس:</strong> مدیریت رفتار سازمانی</p><p><strong>'+(info.instructorPreview?'نمای آزمایشی:':'دانشجو:')+'</strong> '+esc(info.student)+' | <strong>وضعیت:</strong> '+(info.instructorPreview?"ثبت رسمی نیست":info.submitted?"ثبت‌شده":"پیش‌نویس")+'</p><p><strong>عنوان کیس:</strong> '+esc(info.caseTitle)+'</p></header>'+
 '<h2>۱. صورت کیس و داده‌ها</h2>'+sourceFacts(info).map(x=>'<p>'+esc(x)+'</p>').join("")+(table.length?'<table><thead><tr>'+table[0].map(v=>'<th>'+esc(v)+'</th>').join("")+'</tr></thead><tbody>'+table.slice(1).map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table>':"")+(info.source.decision?'<p><strong>موقعیت تصمیم‌گیری:</strong> '+esc(info.source.decision)+'</p>':"")+
 '<h2>۲. پرسش‌ها و پاسخ‌های انتخاب‌شده</h2>'+info.rows.map((r,i)=>'<section class="report-step"><h3>گام '+(i+1)+' — '+esc(r.title)+'</h3><p><strong>پرسش:</strong> '+esc(r.question)+'</p><div class="answer"><strong>پاسخ انتخاب‌شده:</strong>'+r.answer.split("\n").filter(Boolean).map(a=>'<p>• '+esc(a)+'</p>').join("")+(r.note?'<p><strong>توضیح تکمیلی دانشجو:</strong> '+esc(r.note)+'</p>':"")+'</div></section>').join("")+
 '<h2>۳. روایت مستقل دانشجو</h2><p class="report-narrative">'+esc(info.narrative||(info.submitted?missing:"هنوز نوشته نشده است."))+'</p>'+
 (info.feedback||info.score!=null?'<h2>۴. ارزیابی مدرس</h2><p><strong>نمره:</strong> '+esc(info.score??"—")+' از ۲۰</p><p>'+esc(info.feedback||"")+'</p>':"");
}
function preview(info){
 let old=document.getElementById("obCaseReportPreview");if(old)old.remove();
 const modal=document.createElement("div");modal.id="obCaseReportPreview";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-label","پیش‌نمایش گزارش تحلیل کیس");
 modal.innerHTML='<div class="ob-report-backdrop" data-close-report="1"></div><section class="ob-report-pane"><div class="ob-report-toolbar"><strong>پیش‌نمایش گزارش یکپارچه</strong><span>'+info.completed+' / '+info.rows.length+' مرحله</span><button type="button" data-close-report="1">بستن</button></div><div class="ob-report-paper" id="obReportPaper">'+reportHTML(info)+'</div></section>';
 document.body.appendChild(modal);modal.querySelector("button")?.focus();
 modal.addEventListener("click",ev=>{if(ev.target.closest("[data-close-report]"))modal.remove()});
}
const utf8=t=>new TextEncoder().encode(t);
function zip(files){
 const data=[],entries=[];let position=0;
 const concat=x=>{data.push(x);position+=x.length};
 const u16=(x)=>new Uint8Array([x&255,(x>>8)&255]);
 const u32=(x)=>new Uint8Array([x&255,(x>>8)&255,(x>>16)&255,(x>>>24)&255]);
 const crc32=bytes=>{let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
 for(const [name,value] of files){
  const n=utf8(name),v=utf8(value),crc=crc32(v),start=position;
  concat(new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(v.length),...u32(v.length),...u16(n.length),...u16(0)]));concat(n);concat(v);entries.push({n,v,crc,start});
 }
 const offset=position;
 for(const e of entries){concat(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0),...u32(e.crc),...u32(e.v.length),...u32(e.v.length),...u16(e.n.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(e.start)]));concat(e.n)}
 const centralSize=position-offset;concat(new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(entries.length),...u16(entries.length),...u32(centralSize),...u32(offset),...u16(0)]));
 return new Blob(data,{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
}
function wordXml(info){
 const p=(s,bold=false)=>'<w:p><w:pPr><w:bidi/><w:jc w:val="right"/><w:spacing w:after="150"/></w:pPr><w:r><w:rPr><w:rtl/>'+(bold?'<w:b/>':'')+'<w:sz w:val="'+(bold?30:24)+'"/></w:rPr><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>';
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+p("دانشگاه علامه طباطبایی | MBA",true)+p(info.title,true)+p("درس: مدیریت رفتار سازمانی | "+(info.instructorPreview?"پیش‌نمایش موقت مدرس؛ ثبت رسمی نیست":"دانشجو: "+info.student))+p("عنوان کیس: "+info.caseTitle)+p("۱. صورت کیس و داده‌ها",true)+sourceFacts(info).map(x=>p(x)).join("")+sourceTable(info).map(row=>p(row.join(" | "))).join("")+p(info.source.decision||"")+p("۲. پرسش‌ها و پاسخ‌های انتخاب‌شده",true)+info.rows.map((r,i)=>p("گام "+(i+1)+" — "+r.title,true)+p("پرسش: "+r.question)+r.answer.split("\n").filter(Boolean).map(a=>p("• "+a)).join("")+(r.note?p("توضیح تکمیلی دانشجو: "+r.note):"")).join("")+p("۳. روایت مستقل دانشجو",true)+p(info.narrative||(info.submitted?missing:"هنوز نوشته نشده است."))+(info.feedback||info.score!=null?p("۴. ارزیابی مدرس",true)+p("نمره: "+(info.score??"—")+" از ۲۰")+p(info.feedback||""):"")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1100" w:right="1100" w:bottom="1100" w:left="1100"/></w:sectPr></w:body></w:document>';
}
function downloadWord(info){
 const blob=zip([["[Content_Types].xml",'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],["_rels/.rels",'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],["word/document.xml",wordXml(info)]]);
 const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="OB-Case-Session-"+info.title.match(/\d+/)?.[0]+".docx";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function printPDF(info){
 const w=window.open("","_blank");if(!w){alert("برای ذخیره PDF، اجازه بازشدن پنجره جدید را به مرورگر بدهید.");return}
 w.document.open();w.document.write('<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>'+esc(info.title)+'</title><style>'+pageCSS+'@media print{body{margin:12mm auto;padding:0}}@page{size:A4;margin:18mm}</style></head><body>'+reportHTML(info)+'<script>window.onload=async()=>{try{await document.fonts.ready}catch{}window.focus();window.print()}<\/script></body></html>');w.document.close();
}
window.OB_CASE_EXPORT={build,inlineReport,reportHTML,preview,downloadWord,printPDF};
})();
