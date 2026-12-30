(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KasbiAssistant=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const normalize=s=>String(s??'').normalize('NFKC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[\u200c\u200d]/g,' ').replace(/[؟?!،,:؛.]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
const aliases=[
 ['page','home','خانه|اتاق فرمان|صفحه نخست|صفحه اصلی|داشبورد'],
 ['page','daily','امروز|روزانه|تقویم|برنامه روزانه|برنامه امروز'],
 ['page','org','سازمان|چارت سازمانی|ساختار تیم|مسئولیت ها'],
 ['page','flows','گردش کار|اتوماسیون|فرایندها'],
 ['page','goals15','اهداف و شاخص ها|اهداف|شاخص ها|شاخص عملکرد|kpi|okr|کی پی آی|او کی آر'],
 ['page','agent15','موتور کسبی|پیشنهادها|پیشنهاد هوشمند|تحلیل هوشمند'],
 ['page','insights','عملکرد|تحلیل عملکرد'],['page','hub15','مرکز مدیریت|همه منوها'],
 ['page','brand','هویت برند|برند'],['page','knowledge','دانش|کتابخانه دانش'],
 ['page','plugins','ابزارها|افزونه ها'],['page','voice','ارتباطات|یادداشت صوتی|کامنت صوتی'],
 ['page','launch','عرضه'],['page','spaces','کسب و کارها|فضاهای کاری'],
 ['page','plans','اعتبار|پلن ها'],
 ['module','projects','پروژه ها|پروژه|کنترل پروژه'],
 ['module','tasks','اقدامات|اقدام ها|کارها|وظایف|پیگیری ها'],
 ['module','contacts','مشتریان|مشتری|مخاطبان|دفترچه تلفن'],
 ['module','leads','فروش|فرصت فروش|crm'],
 ['module','quotes','پیش فاکتورها|پیش فاکتور'],
 ['module','finance','مالی|امور مالی|دریافت و پرداخت|تراز مالی'],
 ['module','files','اسناد|کتابخانه|کاتالوگ|مدارک'],
 ['module','team','همکاران|تیم|منابع انسانی'],
 ['module','products','محصولات|محصول|خدمات'],
 ['module','inventory','انبار|موجودی'],['module','suppliers','تامین|تأمین|تامین کنندگان|تأمین کنندگان'],
 ['module','orders','سفارش ها|سفارش|خرید'],['module','campaigns','بازاریابی|کمپین ها'],
 ['module','quality','کیفیت|کنترل کیفیت'],['module','meetings','جلسات|جلسه'],
 ['module','proposals','پیشنهاد فنی|نیازسنجی'],['module','contracts','قراردادها|قرارداد'],
 ['module','risks','ریسک ها|ریسک'],['module','metrics','شاخص ها kpi|شاخص عملکرد'],
 ['module','objectives','اهداف okr|هدف ها'],['module','process','فرایندها|فرآیندها'],
 ['module','canvas','بوم کسب و کار|بوم'],['module','sop','دستورالعمل ها|دستورالعمل']
].flatMap(([kind,id,words])=>words.split('|').map(word=>({kind,id,word:normalize(word)})));
const draftTypes=[['tasks','اقدام|وظیفه|کار'],['projects','پروژه'],['calendar','رویداد|برنامه'],['meetings','جلسه|یادآوری'],['contacts','مشتری|مخاطب'],['quotes','پیش فاکتور'],['leads','فرصت فروش'],['objectives','هدف'],['metrics','شاخص']].flatMap(([id,words])=>words.split('|').map(word=>({id,word}))).sort((a,b)=>b.word.length-a.word.length);
const help='نمونه: «پروژه‌ها را باز کن»، «گزارش امروز»، «گزارش مالی»، «جستجو مشتری»، «ثبت اقدام تماس با مشتری فردا».';
function parse(input,modules=[],today){
 const original=String(input??'').trim().slice(0,320),q=normalize(original).replace(/^(?:(?:سلام|کسبی|لطفا|لطفاً) )+/,'');
 if(!q||/^(سلام|راهنما|کمک|چه کارهایی می توانی انجام دهی)$/.test(q))return {type:'help'};
 if(/^(?:گزارش|وضعیت|خلاصه|آمار)(?: |$)/.test(q)){
 const p=q.replace(/^(?:گزارش|وضعیت|خلاصه|آمار)\s*/,'').replace(/ (?:را )?(?:بده|بگو|نشان بده)$/,'');
 if(!p||/^(کسب و کار|کلی|مدیریتی|عملکرد|اتاق فرمان)$/.test(p))return {type:'report',scope:'overall'};
 if(/^(امروز|روزانه|برنامه امروز|کارهای امروز)$/.test(p))return {type:'report',scope:'today'};
 if(/^(تأخیرها|تاخیرها|عقب افتاده|کارهای عقب افتاده|مهلت ها|یادآوری ها)$/.test(p))return {type:'report',scope:'late'};
 if(/^(مالی|فروش و مالی|تراز مالی|درآمد و هزینه)$/.test(p))return {type:'report',scope:'finance'};
 if(/^(پروژه ها|پروژه|پروژه های فعال)$/.test(p))return {type:'report',scope:'projects'};
 if(/^(اقدامات|کارها|اقدامات باز|وظایف)$/.test(p))return {type:'report',scope:'tasks'};
 }
 if(/^(?:جستجو|جست وجو|جست و جو|جستجوی|جست وجوی|پیدا کن|بگرد دنبال)\s+/.test(q))return {type:'search',query:q.replace(/^(?:جستجو|جست وجو|جست و جو|جستجوی|جست وجوی|پیدا کن|بگرد دنبال)\s+/,'').slice(0,100)};
 const start=q.match(/^(?:ثبت|بساز|ایجاد|افزودن|اضافه کن)\s+(?:یک\s+)?/);
 if(start){
 const rest=q.slice(start[0].length);
 for(const d of draftTypes){
 if(rest===d.word||rest.startsWith(d.word+' ')){
 let title=rest.slice(d.word.length).trim().replace(/^(?:با عنوان|به نام|با نام|برای)\s+/,'');
 let date='';
 if(today&&/(?:^| )(امروز|فردا)$/.test(title)){const future=title.endsWith('فردا');title=title.replace(/(?:^| )(امروز|فردا)$/,'').trim();date=future?today.tomorrow:today.now}
 return {type:'draft',id:d.id,title:title.slice(0,240),date:date||''};
 }
 }
 return {type:'unknown'};
 }
 let route=q.replace(/^(?:برو به|باز کن|نمایش بده|ورود به|بخش|صفحه)\s+/,'').replace(/\s+(?:را |رو )?(?:باز کن|نمایش بده|نشان بده|برو|بیار)$/,'').trim();
 const all=[...aliases,...modules.map(m=>({kind:'module',id:m.id,word:normalize(m.name)})),...modules.filter(m=>m.noun).map(m=>({kind:'module',id:m.id,word:normalize(m.noun)}))];
 const match=all.find(a=>a.word===route);
 if(match)return {type:'open',kind:match.kind,id:match.id};
 return {type:'unknown'};
}
function search(state,O,query){const q=normalize(query);if(!q)return [];return O.allRecords(state).filter(r=>[r.title,r.owner,r.notes,r.link,r.status].some(v=>normalize(v).includes(q))).slice(0,12)}
function report(state,O,E,C,scope,today=O.today()){
 const m=C.derive(state,O,E,today),f=n=>new Intl.NumberFormat('fa-IR').format(n),on=k=>!state.ops.disabled.includes(k),unavailable='افزونه برای این کسب‌وکار خاموش است.';
 const rows=r=>r.slice(0,8).map(x=>({module:x.module,id:x.id,title:x.title,subtitle:x.date?O.dateLabel(x.date):x.status}));
 if(scope==='finance')return {message:on('finance')?'دریافت '+f(m.inc)+' تومان، پرداخت '+f(m.out)+' تومان، خالص نقدی '+f(m.net)+' تومان. فقط از تراکنش‌های ثبت شده.':unavailable,items:[]};
 if(scope==='projects')return {message:on('projects')?f(m.projectOpen)+' پروژه فعال از '+f(m.projectCount)+' پروژه ثبت شده.':unavailable,items:rows(O.allRecords(state).filter(r=>r.module==='projects'&&!O.closed(r)))};
 if(scope==='tasks')return {message:on('tasks')?f(m.taskOpen)+' اقدام باز از '+f(m.taskCount)+' اقدام ثبت شده.':unavailable,items:rows(O.allRecords(state).filter(r=>r.module==='tasks'&&!O.closed(r)))};
 if(scope==='today'||scope==='late'){const list=scope==='today'?O.allRecords(state).filter(r=>r.date===today):m.due.filter(r=>r.date<today);return {message:f(list.length)+(scope==='today'?' مورد برای امروز ثبت شده است.':' مورد باز با مهلت گذشته وجود دارد.'),items:rows(list)}}
 return {message:'خلاصه فضای کاری: '+f(m.projectOpen)+' پروژه فعال، '+f(m.taskOpen)+' اقدام باز، '+f(m.due.length)+' مورد نیاز به پیگیری و '+f(m.progress)+' درصد پیشرفت گردش کار. اعداد از افزونه‌های فعال گرفته می‌شوند.',items:rows(m.due)};
}
return {normalize,parse,search,report,help};
});
