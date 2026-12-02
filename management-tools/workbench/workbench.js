(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const id = new URLSearchParams(location.search).get('tool');
  const tool = window.HB_TOOL_CATALOG?.flatMap(section=>section.tools).find(entry=>entry.id===id);
  const model = tool && window.HB_TOOL_MODELS && Object.hasOwn(window.HB_TOOL_MODELS, id) ? window.HB_TOOL_MODELS[id] : null;
  if (!model) {
    el('notice').textContent = 'برای این نشانی ابزار اجرایی پیدا نشد. از فهرست کتابخانه وارد شوید.';
    return;
  }

  const toolKey = 'hb-management-toolkit:v1:'+id+':';
  const format = value => value.toLocaleString('fa-IR');
  const strings = ['نوع سازمان','صنعت','اندازه سازمان','واحد سازمانی','نقش پاسخ‌دهنده','هدف استفاده','مسئله اصلی','شرایط محیطی','افق زمانی'];
  const contextChoices = [
    ['خصوصی','عمومی','دانشگاهی','غیرانتفاعی'],
    ['تولید و صنعت','نفت و پتروشیمی','بیمه و بانکداری','خرده‌فروشی','هتل و گردشگری','آموزش','خدمات'],
    ['کوچک','متوسط','بزرگ'],null,['مدیر','مشاور','کارشناس','مدرس','دانشجو'],null,null,null,
    ['کمتر از سه ماه','سه تا دوازده ماه','بیش از یک سال']
  ];
  const actions = ['مسئله یا فرصت','اقدام','اولویت','مسئول','منابع','موعد','شاخص موفقیت','وضعیت','تاریخ بازنگری','توضیحات'];
  const steps = ['معرفی و نمونه‌ها','زمینه پروژه',...model.groups.map(g=>g.title),'تحلیل و برنامه اقدام'];
  const last = steps.length - 1;
  let project, step, stage, analyzed;
  const drafts = new Map();

  function node(tag, value, attrs = {}) {
    const element = document.createElement(tag);
    if (value !== undefined) element.textContent = value;
    for (const [name,val] of Object.entries(attrs)) element.setAttribute(name,val);
    return element;
  }
  function button(text, handler, attrs = {}) {
    const control = node('button',text,{type:'button',...attrs});
    control.addEventListener('click',handler);
    return control;
  }
  function field(label, control, attrs = {}) {
    const wrapper = node('label',undefined,attrs);
    wrapper.append(node('span',label),control);
    return wrapper;
  }
  function input(value, handler, attrs = {}, tag = 'input') {
    const control = node(tag,undefined,attrs);
    control.value=value ?? '';
    control.addEventListener('input',()=>handler(control.value));
    return control;
  }
  function select(value, options, handler, attrs = {}) {
    const control = node('select',undefined,attrs);
    for (const [key,name] of options) control.add(new Option(name,key));
    control.value=value ?? '';
    control.addEventListener('change',()=>handler(control.value));
    return control;
  }
  function notify(message) {
    el('notice').textContent = message;
  }
  function coach(title, guidance) {
    const details=node('details',undefined,{class:'coach'});
    details.append(node('summary',title),node('p',guidance));
    return details;
  }
  function create(name='', groups) {
    return {id:crypto.randomUUID(),name,groups:groups?structuredClone(groups):model.groups.map(()=>[{}]),
      actions:[],snapshots:[],context:{},step:groups?last:0,mode:'consulting',updated:Date.now()};
  }
  function saved() {
    const records=new Map();
    try {
      for(let index=0;index<localStorage.length;index++) {
        const key=localStorage.key(index);
        if(!key?.startsWith(toolKey)) continue;
        try {
          const item=JSON.parse(localStorage.getItem(key));
          if(item?.id && Array.isArray(item.groups) && item.groups.length===model.groups.length) records.set(item.id,item);
        } catch { /* Ignore unreadable entries without changing them. */ }
      }
    } catch { /* Current session remains usable through memory and exports. */ }
    for(const [key,value] of drafts) records.set(key,value);
    return [...records.values()].sort((a,b)=>b.updated-a.updated);
  }
  function persist(updateList=false) {
    project.step=step;
    project.updated=Date.now();
    try {
      localStorage.setItem(toolKey+project.id,JSON.stringify(project));
      drafts.delete(project.id);
    } catch {
      drafts.set(project.id,project);
      notify('مرورگر نتوانست پروژه را ذخیره کند. برای نگهداری داده‌ها، پشتیبان JSON بگیرید.');
    }
    if(updateList) projectList();
  }
  function projectList() {
    const picker=el('projects');
    const projects=saved();
    if(!projects.some(item=>item.id===project.id)) projects.unshift(project);
    picker.replaceChildren(...projects.map(item=>new Option(item.name||'پروژه بی‌نام',item.id)));
    picker.value=project.id;
  }
  function open(item) {
    project=item;
    step=Number.isInteger(item.step)?Math.max(0,Math.min(item.step,last)):0;
    el('mode').value=item.mode;
    projectList();
    render(false);
  }
  function launch(item) {
    open(item);
    persist(true);
  }
  function normalizedNumeric(value) {
    return value.trim().replace(/[۰-۹٠-٩]/g,digit=>String(digit.charCodeAt(0)-(digit>='۰'?1776:1632)))
      .replace(/٫/g,'.').replace(/−/g,'-');
  }
  function readChoices(raw) {
    try {
      const result=JSON.parse(raw);
      return Array.isArray(result)?result:[];
    } catch {return [];}
  }
  function validValue(spec, value='') {
    const clean=value.trim();
    if(!clean) return !spec.required;
    if(spec.type==='number') {
      const v=normalizedNumeric(clean);
      return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v) && Number.isFinite(Number(v)) &&
        (spec.min===undefined || Number(v)>=spec.min) && (spec.max===undefined || Number(v)<=spec.max);
    }
    if(spec.type==='multiple') {
      const values=readChoices(clean);
      return (!spec.required||values.length>0)&&values.every(v=>spec.options.includes(v));
    }
    if(spec.type==='scale') return (spec.options||['1','2','3','4','5','اطلاعات کافی ندارم']).includes(clean);
    return spec.type!=='choice' || spec.options.includes(clean);
  }
  function validGroup(i) {
    const rows=project.groups[i], group=model.groups[i];
    return rows.length>0 && rows.every(row=>group.fields.every(spec=>(spec.when&&!spec.when(row))||validValue(spec,row[spec.id]))) &&
      (!group.validate || rows.every(group.validate));
  }
  function updateProgress() {
    const progress=el('progress');
    progress.max=model.groups.length;
    progress.value=model.groups.filter((_,i)=>validGroup(i)).length;
    progress.title=format(progress.value)+' از '+format(progress.max)+' بخش پرسشنامه';
  }
  function go(next) {
    step=next;
    persist();
    render(true);
  }

  function introduction() {
    stage.append(node('p',model.purpose),node('h3','روش تحلیل و محدودیت‌ها'),node('p',model.method));
    if(model.source.length) {
      stage.append(node('h3','منابع'));
      const list=node('ul');
      for(const [title,url] of model.source) {
        const item=node('li');
        item.append(node('a',title,{href:url,target:'_blank',rel:'noopener noreferrer',dir:'auto'}));
        list.append(item);
      }
      stage.append(list);
    }
    stage.append(node('h3','مشاهده نمونه تکمیل‌شده'));
    const examples=node('div',undefined,{class:'controls'});
    for(const example of model.examples) examples.append(button(example.title,()=>launch(create('نمونه آموزشی · '+example.title,example.groups))));
    stage.append(examples,coach('راهنمای انتخاب مسئله','در پایان این ارزیابی، قرار است کدام تصمیم را با شواهد بهتری بگیرید؟'));
  }
  function context() {
    const grid=node('div',undefined,{class:'grid'});
    grid.append(field('نام پروژه',input(project.name,value=>{project.name=value;persist(true);},{maxlength:'120'})));
    strings.forEach((label,index)=>{
      const choices=contextChoices[index];
      const attrs={maxlength:'600'};
      if(!choices) {
        grid.append(field(label,input(project.context[index],value=>{project.context[index]=value;persist();},attrs,'textarea')));
        return;
      }
      const area=node('div',undefined,{class:'stack'});
      const current=project.context[index]||'';
      const custom=Boolean(current)&&!choices.includes(current);
      const text=input(custom?current:'',value=>{project.context[index]=value;persist();},attrs);
      const customField=field('توضیح اختصاصی',text);
      customField.hidden=!custom;
      area.append(field(label,select(custom?'other':current,[['','انتخاب کنید'],...choices.map(c=>[c,c]),['other','سایر؛ توضیح دهید']],value=>{
        customField.hidden=value!=='other';
        if(value==='other') text.focus();
        project.context[index]=value==='other'?text.value:value;
        persist();
      })),customField);
      grid.append(area);
    });
    stage.append(grid,coach('راهنمای شناخت زمینه','چه کسانی از این تصمیم اثر می‌پذیرند؟ برای قضاوت درباره نتیجه، چه بازه زمانی و چه مرزی در نظر دارید؟'));
  }
  function questionControl(spec,row) {
    const value=row[spec.id];
    const change=next=>{
      row[spec.id]=spec.type==='number'?normalizedNumeric(next):next;
      persist();
      updateProgress();
      if(model.groups[step-2].fields.some(other=>other.dependsOn===spec.id)) render(false);
    };
    if(spec.type==='choice'||spec.type==='scale') {
      const opts=spec.options||['1','2','3','4','5','اطلاعات کافی ندارم'];
      const display=['۱ · بسیار کم','۲ · کم','۳ · متوسط','۴ · زیاد','۵ · بسیار زیاد'];
      return select(value,[['','انتخاب کنید'],...opts.map((o,i)=>[o,spec.type==='scale'?(display[i]||o):o])],change,
        {'aria-required':String(spec.required)});
    }
    if(spec.type==='multiple') {
      const box=node('div',undefined,{class:'stack',role:'group','aria-label':spec.label});
      for(const option of spec.options) {
        const checkbox=node('input',undefined,{type:'checkbox'});
        const current=()=>new Set(readChoices(row[spec.id]));
        checkbox.checked=current().has(option);
        checkbox.addEventListener('change',()=>{
          const selected=current();
          if(checkbox.checked) selected.add(option); else selected.delete(option);
          change(JSON.stringify([...selected]));
        });
        box.append(field(option,checkbox,{class:'check'}));
      }
      return box;
    }
    const numeric=spec.type==='number';
    return input(value,change,{
      maxlength:numeric?'24':'3000',
      ...(numeric?{inputmode:'decimal',dir:'ltr'}:{}),
      'aria-required':String(spec.required)
    },numeric?'input':'textarea');
  }
  function questionnaire(index) {
    const group=model.groups[index], rows=project.groups[index];
    const stack=node('div',undefined,{class:'stack'});
    rows.forEach((row,rowIndex)=>{
      const panel=node('fieldset');
      panel.append(node('legend',group.repeat?'ردیف '+format(rowIndex+1):group.title));
      const fields=node('div',undefined,{class:'grid'});
      for(const spec of group.fields) {
        if(spec.when && !spec.when(row)) continue;
        const cell=node('div');
        const control=questionControl(spec,row);
        cell.append(spec.type==='multiple'?control:field(spec.label,control));
        if(spec.type==='number') {
          const error=node('small','عدد و دامنه مجاز را بررسی کنید.',{id:'validation-'+index+'-'+rowIndex+'-'+spec.id});
          const validate=()=>{
            const invalid=Boolean(control.value.trim())&&!validValue(spec,control.value);
            control.setAttribute('aria-invalid',String(invalid));
            error.hidden=!invalid;
          };
          control.setAttribute('aria-describedby',error.id);
          control.addEventListener('input',validate);
          validate();
          cell.append(error);
        }
        const guidance=spec.type==='number' && (spec.min!==undefined || spec.max!==undefined)
          ? [spec.hint,spec.min===undefined?'':'حداقل '+format(spec.min),spec.max===undefined?'':'حداکثر '+format(spec.max)].filter(Boolean).join(' · ')
          : spec.hint;
        if(guidance) {
          const detail=coach('راهنمای پاسخ',guidance);
          if(project.mode==='learning') detail.open=true;
          cell.append(detail);
        }
        fields.append(cell);
      }
      panel.append(fields);
      if(group.repeat && rows.length>1) panel.append(button('حذف این ردیف',()=>{
        if(Object.values(row).some(Boolean) && !confirm('این ردیف و پاسخ‌های آن حذف شود؟')) return;
        rows.splice(rowIndex,1);persist();render(false);
      },{class:'no-print'}));
      stack.append(panel);
    });
    if(group.repeat) stack.append(button('افزودن ردیف',()=>{rows.push({});persist();render(false);},
      {class:'no-print',...(rows.length>=30?{disabled:''}:{})}));
    stage.append(stack);
  }

  function analysisTable(columns, rows, meter) {
    const wrapper=node('div',undefined,{class:'table-wrap',tabindex:'0','aria-label':'جدول تحلیل'});
    const table=node('table'), head=node('thead'), body=node('tbody');
    const headers=node('tr');
    columns.forEach(name=>headers.append(node('th',name,{scope:'col'})));
    head.append(headers);
    for(const row of rows) {
      const tr=node('tr');
      row.forEach((v,i)=>{
        const cell=node(i===0?'th':'td',typeof v==='number'?format(v):v,i===0?{scope:'row'}:{});
        if(meter?.column===i && Number.isFinite(Number(v))) {
          cell.append(node('meter',undefined,{min:0,max:meter.max,value:v,'aria-label':row[0]+' · '+columns[i]}));
        }
        tr.append(cell);
      });
      body.append(tr);
    }
    table.append(head,body);
    wrapper.append(table);
    return wrapper;
  }
  function analysis() {
    if(project.name.trim()) stage.append(node('p','پروژه · '+project.name,{class:'muted'}));
    const missing=model.groups.filter((_,i)=>!validGroup(i)).length;
    if(missing) {
      stage.append(node('p',format(missing)+' بخش پرسشنامه نیاز به تکمیل یا اصلاح دارد. تحلیل از ردیف‌های معتبر استفاده می‌کند.',{class:'muted'}));
    }
    const validRows=project.groups.map((rows,i)=>rows.filter(row=>{
      const group=model.groups[i];
      return (model.allowPartial || group.fields.every(spec=>(spec.when&&!spec.when(row))||validValue(spec,row[spec.id]))) &&
        (!group.validate||group.validate(row));
    }));
    analyzed=model.analyze(validRows);
    stage.append(node('p',analyzed.summary));
    if(analyzed.matrix) {
      const matrix=node('div',undefined,{class:'matrix',style:'--columns:'+(analyzed.columnsCount||2)});
      for(const [title,text] of analyzed.matrix) {
        const cell=node('article');
        cell.append(node('h3',title),node('p',text));
        matrix.append(cell);
      }
      stage.append(matrix);
    }
    if(analyzed.rows.length) stage.append(analysisTable(analyzed.columns,analyzed.rows,analyzed.meter));
    if(analyzed.details?.length) {
      stage.append(node('h3','شکاف‌های اولویت‌دار'),analysisTable(['معیار','امتیاز'],analyzed.details));
    }
    const evidenceRows=project.groups.flatMap((rows,i)=>rows.flatMap(row=>model.groups[i].fields
      .filter(spec=>!spec.required && typeof row[spec.id]==='string' && row[spec.id].trim())
      .map(spec=>[model.groups[i].title,spec.label,row[spec.id]])));
    if(evidenceRows.length) {
      const evidencePanel=node('details');
      evidencePanel.open=true;
      evidencePanel.append(node('summary','شواهد ثبت‌شده'),analysisTable(['بخش','عنوان','شواهد'],evidenceRows));
      stage.append(evidencePanel);
    }
    const method=coach('روش محاسبه و حدود تفسیر',model.method);
    method.open=project.mode==='learning';
    stage.append(method,coach('راهنمای تبدیل نتیجه به اقدام','کدام اقدام نتیجه را زودتر قابل مشاهده می‌کند؟ چه کسی پیگیری می‌کند و چه شواهدی نشان می‌دهد اقدام مؤثر بوده است؟'));
    actionPlan();
    history();
    stage.append(node('h3','گزارش و خروجی'));
    const output=node('div',undefined,{class:'controls no-print'});
    output.append(button('چاپ / ذخیره PDF',()=>window.print()),
      button('دریافت CSV گزارش',()=>download('csv',reportCsv(),'text/csv;charset=utf-8')),
      button('پشتیبان JSON',backup));
    const share=node('details',undefined,{class:'coach no-print'});
    const draft=[tool.fa,analyzed.summary,...analyzed.suggestions].join('\n');
    const shareText=input(draft,()=>{}, {maxlength:'12000'},'textarea');
    share.append(node('summary','بازبینی خلاصه برای اشتراک'),field('متن قابل ویرایش خلاصه',shareText),
      button('دریافت فایل خلاصه',()=>download('txt',shareText.value,'text/plain;charset=utf-8')));
    stage.append(output,share);
    stage.append(node('a','درخواست مشاوره، آموزش یا استقرار', {href:'../try/?tool='+encodeURIComponent(id)+'#request',class:'no-print'}));
  }
  function actionPlan() {
    stage.append(node('h3','برنامه اقدام'));
    const suggestions=node('div',undefined,{class:'stack no-print'});
    for(const text of new Set(analyzed.suggestions)) {
      suggestions.append(button('افزودن پیشنهاد · '+text,()=>addAction(text),project.actions.some(a=>a.suggestion===text)?{disabled:''}:{}));
    }
    suggestions.append(button('افزودن اقدام',()=>addAction('')));
    stage.append(suggestions);
    project.actions.forEach((action,index)=>{
      const panel=node('fieldset');
      panel.append(node('legend','اقدام '+format(index+1)));
      const grid=node('div',undefined,{class:'grid'});
      actions.forEach((label,i)=>{
        const options=i===2?['زیاد','متوسط','کم']:i===7?['پیشنهادی','تأییدشده','در حال اجرا','انجام‌شده','متوقف']:null;
        const handler=value=>{action.values[i]=value;persist();};
        const control=options?select(action.values[i],[['','انتخاب کنید'],...options.map(o=>[o,o])],handler)
          : input(action.values[i],handler,{maxlength:'1200',...([5,8].includes(i)?{type:'date'}:{})});
        grid.append(field(label,control));
      });
      panel.append(grid,button('حذف اقدام',()=>{
        if(!confirm('این اقدام حذف شود؟'))return;
        project.actions.splice(index,1);persist();render(false);
      },{class:'no-print'}));
      stage.append(panel);
    });
  }
  function addAction(suggestion) {
    const values=Array(actions.length).fill('');
    values[1]=suggestion;
    values[7]='پیشنهادی';
    project.actions.push({suggestion,values});
    persist();
    render(false);
  }
  function history() {
    stage.append(node('h3','سوابق ارزیابی',{class:'no-print'}),button('ثبت وضعیت فعلی برای مقایسه',()=>{
      const time=new Date().toISOString();
      project.snapshots.push({time,result:structuredClone(analyzed)});
      persist();render(false);
    },{class:'no-print',...(project.snapshots.length>=40?{disabled:''}:{})}));
    if(!project.snapshots.length) return;
    const comparison=node('details',undefined,{class:'no-print coach'});
    comparison.append(node('summary','مقایسه گزارش فعلی با ارزیابی قبلی'));
    const output=node('div');
    const options=project.snapshots.map((item,i)=>[String(i),new Date(item.time).toLocaleString('fa-IR')]);
    comparison.append(field('انتخاب ارزیابی',select('',[['','انتخاب کنید'],...options],value=>{
      output.replaceChildren();
      if(value==='')return;
      const previous=project.snapshots[Number(value)].result;
      output.append(analysisTable(['ارزیابی','جمع‌بندی'],[['قبلی',previous.summary],['فعلی',analyzed.summary]]));
      if(previous.rows.length) output.append(analysisTable(previous.columns,previous.rows));
    })),output);
    stage.append(comparison);
  }
  function download(ext, text, mime) {
    const url=URL.createObjectURL(new Blob([text],{type:mime}));
    const link=node('a',undefined,{href:url,download:id+'-report.'+ext});
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function backup() {
    download('json',JSON.stringify({version:1,tool:id,project},null,2),'application/json');
  }
  function restoreBackup(payload) {
    const source=payload?.project;
    if(payload?.version!==1||payload.tool!==id||!source||!Array.isArray(source.groups)||source.groups.length!==model.groups.length) {
      throw new Error('incompatible backup');
    }
    const clean=(value,limit=3000)=>typeof value==='string'?value.slice(0,limit):'';
    const current=create(clean(source.name,120));
    current.groups=source.groups.map((rows,i)=>{
      if(!Array.isArray(rows)||!rows.length||rows.length>(model.groups[i].repeat?30:1)) throw new Error('invalid rows');
      return rows.map(row=>Object.fromEntries(model.groups[i].fields.map(spec=>[spec.id,clean(row?.[spec.id])])));
    });
    current.context=Object.fromEntries(strings.map((_,i)=>[i,clean(source.context?.[i],600)]));
    if(['consulting','learning','executive'].includes(source.mode)) current.mode=source.mode;
    current.step=Number.isInteger(source.step)?Math.max(0,Math.min(last,source.step)):0;
    current.actions=(Array.isArray(source.actions)?source.actions:[]).slice(0,300).map(action=>({
      suggestion:clean(action?.suggestion),values:actions.map((_,i)=>clean(action?.values?.[i],1200))
    }));
    current.snapshots=(Array.isArray(source.snapshots)?source.snapshots:[]).slice(0,40).filter(snapshot=>
      snapshot?.result && Number.isFinite(Date.parse(snapshot.time)) && Array.isArray(snapshot.result.columns) && Array.isArray(snapshot.result.rows))
      .map(({time,result})=>({time,result:{
        summary:clean(result.summary),columns:result.columns.slice(0,30).map(value=>clean(value)),
        rows:result.rows.slice(0,300).filter(Array.isArray).map(row=>row.slice(0,30).map(value=>clean(String(value??''))))
      }}));
    return current;
  }
  function reportCsv() {
    const escape=value=>{
      const text=String(value??'');
      const clean=/^[\s\u200b\ufeff]*[=+\-@]/u.test(text) && !/^-\d+(\.\d+)?$/.test(text)?"'"+text:text;
      return '"'+clean.replaceAll('"','""')+'"';
    };
    const answerRows=project.groups.flatMap((rows,i)=>rows.flatMap((row,j)=>model.groups[i].fields
      .filter(spec=>!spec.when||spec.when(row)).map(spec=>
      [model.groups[i].title,j+1,spec.label,spec.type==='multiple'?readChoices(row[spec.id]).join('، '):row[spec.id]||''])));
    return '\ufeff'+[[tool.fa,project.name],[analyzed.summary],[],['زمینه','پاسخ'],
      ...strings.map((label,i)=>[label,project.context[i]||'']),[],
      analyzed.columns,...analyzed.rows,...(analyzed.details||[]),[],['بخش','ردیف','سؤال','پاسخ'],...answerRows,[],
      actions,...project.actions.map(action=>action.values)].map(row=>row.map(escape).join(',')).join('\r\n');
  }

  function render(focus) {
    stage=el('stage');
    const title=node('h2',steps[step],{id:'stage-title',tabindex:'-1'});
    stage.replaceChildren(title);
    el('steps').replaceChildren(...steps.map((label,i)=>button(label,()=>go(i),i===step?{'aria-current':'step'}:{})));
    updateProgress();
    const navigation=el('navigation');
    navigation.replaceChildren();
    if(step>0) navigation.append(button('مرحله قبل',()=>go(step-1)));
    if(step<last) navigation.append(button('مرحله بعد',()=>go(step+1),{class:'primary'}));
    navigation.append(button('ذخیره پیش‌نویس',()=>{
      persist(true);
      if(!drafts.has(project.id)) notify('پیش‌نویس ذخیره شد.');
    }),button('پشتیبان JSON',backup));
    if(step===0) introduction();
    else if(step===1) context();
    else if(step===last) analysis();
    else questionnaire(step-2);
    if(focus) title.focus();
  }

  el('title').textContent=tool.fa;
  el('english').textContent=tool.en;
  el('intro').textContent=tool.desc;
  document.title=tool.fa+' | HB Management Toolkit';
  el('workspace').hidden=false;
  el('projects').addEventListener('change',event=>{
    const next=saved().find(item=>item.id===event.target.value);
    if(next) open(next);
  });
  el('restore').addEventListener('click',()=>el('restore-file').click());
  el('restore-file').addEventListener('change',async event=>{
    const file=event.target.files?.[0];
    event.target.value='';
    if(!file)return;
    try {
      if(file.size>5_000_000) throw new Error('large backup');
      const restored=restoreBackup(JSON.parse(await file.text()));
      launch(restored);
      if(!drafts.has(restored.id)) notify('پشتیبان بازیابی شد و به‌عنوان یک پروژه مستقل در فهرست قرار گرفت.');
    } catch {notify('فایل معتبر نیست یا به همین ابزار تعلق ندارد.');}
  });
  el('new').addEventListener('click',()=>{const fresh=create();fresh.step=1;launch(fresh);});
  el('delete').addEventListener('click',()=>{
    if(!confirm('پروژه و سوابق آن از همین مرورگر حذف شود؟'))return;
    try {localStorage.removeItem(toolKey+project.id);} catch {notify('مرورگر اجازه حذف داده ذخیره‌شده را نداد.');return;}
    drafts.delete(project.id);
    open(saved()[0]||create());
  });
  el('mode').addEventListener('change',event=>{
    project.mode=event.target.value;
    if(project.mode==='executive') go(last);
    else {persist();render(false);}
  });
  el('theme').addEventListener('click',event=>{
    event.target.setAttribute('aria-pressed',String(document.documentElement.toggleAttribute('data-dark')));
  });
  el('projector').addEventListener('click',event=>{
    event.target.setAttribute('aria-pressed',String(document.body.classList.toggle('projector')));
  });
  open(saved()[0]||create());
})();
