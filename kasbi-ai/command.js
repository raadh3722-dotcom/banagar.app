(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KasbiCommand=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const tiles=[
 ['daily','روزانه','تقویم و برنامه','daily','cyan','page','daily','برنامه امروز، رویدادها و مهلت‌های همه واحدها را در تقویم فارسی ببینید.'],
 ['projects','پروژه‌ها','پایش و اجرا','project','amber','module','projects','پروژه‌ها را از نیازسنجی تا تحویل، با مسئول، وضعیت و بودجه ثبت و پیگیری کنید.'],
 ['tasks','اقدامات','وظایف و پیگیری','check','violet','module','tasks','کارهای باز را به مسئول و تاریخ مشخص بسپارید و وضعیت تکمیل را ثبت کنید.'],
 ['leads','فروش','فرصت و CRM','sales','blue','module','leads','فرصت‌های فروش، ارزش پیشنهادی و وضعیت مذاکره تا نتیجه را مدیریت کنید.'],
 ['contacts','مشتریان','دفترچه مخاطبان','contacts','violet','module','contacts','مشتریان و ارتباط‌های کسب‌وکار را در یک فهرست مستقل مدیریت کنید.'],
 ['quotes','پیش‌فاکتور','پیشنهاد مالی','receipt','amber','module','quotes','پیشنهادهای مالی، مبلغ و وضعیت ارسال یا تأیید را ثبت کنید.'],
 ['finance','مالی','دریافت و پرداخت','finance','emerald','module','finance','تراکنش‌ها، مطالبات و بدهی را ثبت کنید؛ خالص نقدی از دریافت و پرداخت محاسبه می‌شود.'],
 ['products','محصولات','کاتالوگ و خدمات','box','blue','module','products','کالا و خدمات، قیمت و وضعیت موجودی یا سفارش را مدیریت کنید.'],
 ['suppliers','تأمین','تأمین‌کنندگان','truck','cyan','module','suppliers','اطلاعات پیمانکاران و تأمین‌کنندگان و وضعیت همکاری را نگه دارید.'],
 ['inventory','انبار','موجودی و مصرف','box','amber','module','inventory','اقلام، محل، میزان و وضعیت رزرو یا مصرف را ثبت کنید.'],
 ['orders','سفارش','خرید و لجستیک','truck','blue','module','orders','خرید و سفارش‌ها را از درخواست و استعلام تا حمل و تحویل پیگیری کنید.'],
 ['files','اسناد','فهرست و کاتالوگ','file','cyan','module','files','فهرست اسناد، کاتالوگ‌ها و نقشه‌های کسب‌وکار و وضعیت بازبینی را مرتب کنید.'],
 ['team','همکاران','منابع انسانی','contacts','violet','module','team','همکاران، واحدها و وضعیت اشتغال را در فضای کاری فعلی ثبت کنید.'],
 ['org','سازمان','چارت و مسئولیت','org','blue','page','org','واحدها، شرح وظایف و مسئول هر نقش را تعیین کنید.'],
 ['flows','گردش کار','اتوماسیون','flows','emerald','page','flows','فرآیندها و مراحل انجام کار را تعریف کنید و پیشرفت واقعی آن‌ها را ثبت کنید.'],
 ['campaigns','بازاریابی','کمپین و ارتباط','launch','amber','module','campaigns','کمپین‌های مشتری، کانال انتشار و بودجه را برنامه‌ریزی و پیگیری کنید.'],
 ['proposals','پیشنهاد فنی','نیازسنجی','project','blue','module','proposals','درخواست، الگو، مشخصات فنی و مراحل پیشنهاد را ثبت کنید.'],
 ['contracts','قراردادها','امور اداری','file','violet','module','contracts','طرف قرارداد، مبلغ و وضعیت بررسی یا امضا را ثبت کنید.'],
 ['quality','کیفیت','کنترل و تحویل','check','emerald','module','quality','کنترل کیفیت، مسئول بازرسی و وضعیت اصلاح یا تحویل را پیگیری کنید.'],
 ['meetings','جلسات','ابلاغ و یادآوری','calendar','cyan','module','meetings','جلسات، یادآوری‌های زمان‌دار و ابلاغ‌ها را ثبت کنید.'],
 ['brand','هویت برند','رنگ و نشان','brand','violet','page','brand','نام، نشان، رنگ سازمانی و اصول هویت برند همین کسب‌وکار را تنظیم کنید.'],
 ['knowledge','دانش','راهنما و تجربه','knowledge','blue','page','knowledge','دستورالعمل‌ها و تجربه‌های سازمانی متنی را ثبت و جستجو کنید.'],
 ['insights','عملکرد','گزارش و تحلیل','insights','amber','page','insights','نقش‌های دارای مسئول، پیشرفت گردش‌ها و اقدامات را تحلیل کنید.'],
 ['launch','عرضه','رشد و معرفی','launch','emerald','page','launch','چک‌لیست عرضه، متن معرفی و کانال‌های انتشار را مدیریت کنید.'],
 ['plugins','ابزارها','مدیریت افزونه','plugins','violet','page','plugins','افزونه‌ها را برای همین کسب‌وکار فعال یا غیرفعال کنید؛ داده‌ها حذف نمی‌شوند.'],
 ['voice','ارتباطات','یادداشت صوتی','voice','cyan','page','voice','یادداشت متنی یا صوتی محلی ثبت کنید و به یک اقدام قابل پیگیری تبدیل کنید.']
].map(([id,title,sub,icon,tint,kind,target,description])=>({id,title,sub,icon,tint,kind,target,description}));
const byId=Object.fromEntries(tiles.map(t=>[t.id,t]));
const projectBands=[['آماده‌سازی',['نیازسنجی','برآورد','پیشنهاد','نیاز به بررسی'],'#49bbf4'],['اجرا',['اجرا','کنترل کیفیت'],'#ffb456'],['تحویل',['تحویل'],'#68d7b6'],['لغو',['لغو شد'],'#a1aabc']];
const amount=(rows,status)=>rows.filter(r=>r.status===status).reduce((s,r)=>s+r.amount,0);
function derive(state,O,E,today=O.today()){
 const rows=k=>state.ops?.disabled?.includes(k)?[]:O.rows(state,k),projects=rows('projects'),tasks=rows('tasks'),quotes=rows('quotes'),finance=rows('finance'),m=E.dashboard(state);
 const inc=amount(finance,'دریافت'),out=amount(finance,'پرداخت');
 const bands=projectBands.map(([title,statuses,color])=>({title,color,n:projects.filter(r=>statuses.includes(r.status)).length}));
 const trend=Array.from({length:7},(_,i)=>{const key=O.addDays(today,i-6),r=finance.filter(x=>x.date===key);return{key,income:amount(r,'دریافت'),expense:amount(r,'پرداخت')}});
 const due=O.allRecords(state).filter(r=>['calendar','tasks','projects','meetings','orders','leads','quotes','proposals','quality','contracts','campaigns'].includes(r.module)&&r.date&&r.date<=today&&!O.closed(r)).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'99').localeCompare(b.time||'99'));
 return {projectCount:projects.length,projectOpen:projects.filter(r=>!['تحویل','لغو شد'].includes(r.status)).length,taskCount:tasks.length,taskOpen:tasks.filter(r=>!O.closed(r)).length,quoteCount:quotes.length,net:inc-out,inc,out,bands,trend,progress:m.percent,doneSteps:m.doneSteps,allSteps:m.allSteps,due,todayCount:O.allRecords(state).filter(r=>r.date===today).length,activePlugins:O.modules.length-(state.ops?.disabled?.length||0)};
}
return {tiles,byId,derive};
});
