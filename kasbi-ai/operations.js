(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KasbiOps=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const modules=[
 {id:'calendar',name:'روزانه و تقویم',group:'مدیریت',icon:'calendar',noun:'رویداد',title:'عنوان رویداد',owner:'مسئول / شرکت‌کننده',statuses:['برنامه‌ریزی','در جریان','انجام شد','لغو شد']},
 {id:'tasks',name:'اقدامات و پیگیری',group:'مدیریت',icon:'check',noun:'اقدام',title:'عنوان اقدام',owner:'مسئول',statuses:['باز','در جریان','انجام شد','لغو شد']},
 {id:'projects',name:'پروژه‌ها و کنترل پروژه',group:'مدیریت',icon:'project',noun:'پروژه',title:'نام پروژه',owner:'مدیر پروژه',statuses:['نیازسنجی','برآورد','پیشنهاد','اجرا','کنترل کیفیت','تحویل','لغو شد'],money:'بودجه'},
 {id:'contacts',name:'دفترچه مخاطبان و مشتریان',group:'بازرگانی',icon:'contacts',noun:'مخاطب',title:'نام شخص یا سازمان',owner:'شماره تماس / راه ارتباطی',statuses:['جدید','فعال','پیگیری','غیرفعال']},
 {id:'leads',name:'CRM و فرصت‌های فروش',group:'بازرگانی',icon:'sales',noun:'فرصت',title:'نام فرصت',owner:'مشتری / مسئول فروش',statuses:['سرنخ','نیازسنجی','مذاکره','پیشنهاد','برنده','از دست رفته'],money:'ارزش فرصت'},
 {id:'quotes',name:'پیش‌فاکتور و پیشنهاد مالی',group:'بازرگانی',icon:'receipt',noun:'پیش‌فاکتور',title:'شماره / عنوان پیش‌فاکتور',owner:'مشتری',statuses:['پیش‌نویس','ارسال شده','در انتظار','تأیید','رد شده'],money:'مبلغ پیشنهادی'},
 {id:'products',name:'محصولات و خدمات',group:'بازرگانی',icon:'box',noun:'محصول',title:'نام محصول یا خدمت',owner:'کد / تأمین‌کننده',statuses:['موجود','سفارشی','ناموجود','غیرفعال'],money:'قیمت واحد'},
 {id:'suppliers',name:'زنجیره تأمین و پیمانکاران',group:'عملیات',icon:'truck',noun:'تأمین‌کننده',title:'نام تأمین‌کننده',owner:'شخص رابط / تماس',statuses:['در بررسی','تأیید','فعال','غیرفعال']},
 {id:'orders',name:'خرید، سفارش و لجستیک',group:'عملیات',icon:'truck',noun:'سفارش',title:'عنوان سفارش',owner:'تأمین‌کننده / مسئول',statuses:['درخواست','استعلام','خرید','حمل','تحویل','لغو شد'],money:'مبلغ سفارش'},
 {id:'inventory',name:'انبار و لیست مصرفی',group:'عملیات',icon:'box',noun:'قلم موجودی',title:'نام قلم / مصالح',owner:'کد / محل',statuses:['موجود','نیاز به خرید','رزرو','مصرف شد'],quantity:'تعداد / مقدار'},
 {id:'finance',name:'دریافت و پرداخت',group:'مالی',icon:'finance',noun:'تراکنش',title:'شرح تراکنش',owner:'طرف حساب / مرجع',statuses:['دریافت','پرداخت','مطالبات','بدهی'],money:'مبلغ'},
 {id:'proposals',name:'پیشنهاد فنی و نیازسنجی',group:'عملیات',icon:'project',noun:'پیشنهاد',title:'عنوان نیاز / پیشنهاد',owner:'کارفرما / کارشناس',statuses:['نیازسنجی','الگو','مشخصات فنی','مقادیر','پیشنهاد','تأیید','رد شده']},
 {id:'files',name:'فهرست اسناد، کاتالوگ و نقشه',group:'دانش',icon:'file',noun:'سند',title:'نام سند / کاتالوگ',owner:'مرجع / کد سند',statuses:['پیش‌نویس','معتبر','نیاز به بازبینی','بایگانی']},
 {id:'contracts',name:'قراردادها و امور اداری',group:'مالی',icon:'file',noun:'قرارداد',title:'عنوان قرارداد',owner:'طرف قرارداد / مسئول',statuses:['پیش‌نویس','بررسی','امضا شده','خاتمه','لغو شد'],money:'مبلغ قرارداد'},
 {id:'team',name:'همکاران و منابع انسانی',group:'مدیریت',icon:'contacts',noun:'همکار',title:'نام همکار',owner:'واحد / سمت',statuses:['فعال','مرخصی','آموزش','غیرفعال']},
 {id:'campaigns',name:'کمپین و ارتباطات مشتری',group:'بازرگانی',icon:'sales',noun:'کمپین',title:'نام کمپین',owner:'کانال / مسئول',statuses:['برنامه‌ریزی','آماده','در حال اجرا','پایان','لغو شد'],money:'بودجه'},
 {id:'quality',name:'کنترل کیفیت و تحویل',group:'عملیات',icon:'check',noun:'بازرسی',title:'موضوع کنترل کیفیت',owner:'بازرس / مسئول',statuses:['در انتظار','در بررسی','تأیید','نیاز به اصلاح','تحویل']},
 {id:'meetings',name:'جلسات، ابلاغ و یادآوری',group:'مدیریت',icon:'calendar',noun:'جلسه / یادآوری',title:'موضوع جلسه',owner:'مسئول / مدعو',statuses:['برنامه‌ریزی','در جریان','انجام شد','لغو شد']},
];
const perf=typeof module==='object'?require('./performance.js'):globalThis.KPerf;
modules.push(...perf.modules)
for(const m of modules)m.statuses.push('نیاز به بررسی');
const byId=Object.fromEntries(modules.map(m=>[m.id,m]));
const text=(v,n=1000)=>typeof v==='string'?v.trim().slice(0,n):typeof v==='number'&&Number.isFinite(v)?String(v).slice(0,n):'';
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const idOK=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
const amountOK=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=Number.MAX_SAFE_INTEGER;
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function asDate(key){if(typeof key!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(key))return null;const p=key.split('-').map(Number),d=new Date(2000,0,1,12);d.setFullYear(p[0],p[1]-1,p[2]);return dateKey(d)===key?d:null}
const validDate=v=>v===''||!!asDate(v);
const today=()=>dateKey(new Date());
function addDays(key,n){const d=asDate(key)||asDate(today());d.setDate(d.getDate()+n);return dateKey(d)}
const dateFormat=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long',year:'numeric',weekday:'long'});
const partsFormat=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{day:'numeric',month:'numeric',year:'numeric'});
function dateParts(key){return Object.fromEntries(partsFormat.formatToParts(asDate(key)||asDate(today())).filter(p=>p.type!=='literal').map(p=>[p.type,+p.value]))}
function monthStart(key){return addDays(key,1-dateParts(key).day)}
function weekStart(key){return addDays(key,-((asDate(key).getDay()+1)%7))}
function days(key,mode){key=asDate(key)?key:today();const month=monthStart(key);let start=mode==='week'?weekStart(key):weekStart(month), count=7;
 if(mode==='month'){let next=month;while(dateParts(next).month===dateParts(month).month&&count<=60){next=addDays(next,1);if(next===month)break;count++}const last=addDays(next,-1);count=Math.ceil((Math.round((asDate(last)-asDate(start))/86400000)+1)/7)*7;count=Math.min(42,Math.max(28,count));}
 return Array.from({length:count},(_,i)=>{const k=addDays(start,i);return {key:k,day:dateParts(k).day,inMonth:dateParts(k).month===dateParts(key).month,selected:k===key,today:k===today()}})
}
function moveDate(key,mode,n){if(mode==='week')return addDays(key,n*7);let start=monthStart(key),target;if(n<0)target=monthStart(addDays(start,-1));else{target=start;do{target=addDays(target,1)}while(dateParts(target).month===dateParts(start).month)}return target}
function dateLabel(key){const v=Object.fromEntries(dateFormat.formatToParts(asDate(key)||asDate(today())).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));return v.weekday+'، '+v.day+' '+v.month+' '+v.year}
function monthLabel(key){const v=Object.fromEntries(dateFormat.formatToParts(asDate(key)||asDate(today())).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));return v.month+' '+v.year}
function validRecord(r,module){return plain(r)&&(r.extra===undefined||plain(r.extra)&&Object.keys(r.extra).length<=80&&Object.entries(r.extra).every(([k,v])=>/^[a-zA-Z0-9_]{1,48}$/.test(k)&&typeof v==='string'&&v.length<=3000))&&idOK(r.id)&&typeof r.title==='string'&&!!r.title.trim()&&r.title.length<=240&&typeof r.owner==='string'&&r.owner.length<=240&&typeof r.notes==='string'&&r.notes.length<=3000&&typeof r.date==='string'&&validDate(r.date)&&typeof r.time==='string'&&(r.time===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time))&&module.statuses.includes(r.status)&&amountOK(r.amount)&&typeof r.link==='string'&&r.link.length<=240&&typeof r.source==='string'&&r.source.length<=250;}
function freshOps(){return {schema:1,disabled:[],records:{}}}
function validOps(o){if(!plain(o)||o.schema!==1||!Array.isArray(o.disabled)||o.disabled.some(k=>!Object.hasOwn(byId,k))||new Set(o.disabled).size!==o.disabled.length||!plain(o.records))return false;return Object.keys(o.records).every(k=>Object.hasOwn(byId,k)&&Array.isArray(o.records[k])&&o.records[k].length<=10000&&o.records[k].every(r=>validRecord(r,byId[k]))&&new Set(o.records[k].map(r=>r.id)).size===o.records[k].length)}
function linkAction(state,a){if(!a||!idOK(a.id))return;const list=state.ops.records.tasks||(state.ops.records.tasks=[]),source='kasbi:action:'+a.id,existing=list.find(r=>r.source===source);if(existing){existing.title=text(a.title,240)||existing.title;existing.owner=text(a.owner,240);existing.status=a.done?'انجام شد':existing.status==='انجام شد'?'باز':existing.status;return}const r={id:'action-'+a.id,title:text(a.title,240),owner:text(a.owner,240),notes:'',date:'',time:'',status:a.done?'انجام شد':'باز',amount:0,link:'',source};if(validRecord(r,byId.tasks)&&list.length<10000)list.push(r)}
function ensure(state){if(state.ops===undefined){state.ops=freshOps();for(const a of state.actions||[])linkAction(state,a)}if(!validOps(state.ops))throw Error('ساختار ماژول‌ها نامعتبر است');return state}
function rows(state,k){return state.ops?.records?.[k]||[]}
function allRecords(state){return modules.filter(m=>!state.ops?.disabled?.includes(m.id)).flatMap(m=>rows(state,m.id).map(r=>({...r,module:m.id})))}
const closed=r=>['رفع شد','محقق شد','بسته‌شده','سرو/تحویل','ثبت‌نام قطعی','بسته‌بندی و ارسال','تسویه','انتشار','انجام شد','لغو شد','تحویل','خاتمه','غیرفعال','از دست رفته','رد شده','بایگانی','پایان','برنده','تأیید'].includes(r.status);
function summary(state,key){let all=allRecords(state),dated=all.filter(r=>r.date===key),open=all.filter(r=>!closed(r));return {dated,open:open.length,total:all.length,overdue:open.filter(r=>r.date&&r.date<today()).length,done:dated.filter(closed).length}}
// Allowlist based on Banagar 18.6.5 backup schema and owner-supplied v2 backup (field names only).
const mapping={t:'tasks',p:'projects',c:'contacts',by:'contacts',pc:'contacts',f:'finance',l:'files',pr:'products',pf:'quotes',su:'suppliers',po:'orders',fl:'files',dw:'files',catPDFs:'files',ct:'contracts',mt:'meetings',circ:'files',cmp:'campaigns'};
function inferStatus(k,x){
 const mod=byId[k],v=text(x.status??x.st,60);if(mod.statuses.includes(v))return v;
 if(k==='tasks'){if(x.x===true||x.x===1||x.x==='1'||x.done===true)return 'انجام شد';if(x.x===false||x.x===0||x.x==='0')return 'باز'}
 if(k==='finance'){const t=text(x.ty??x.type??x.k,80).toLowerCase();if(['out','expense','cost','پرداخت','هزینه'].includes(t))return 'پرداخت';if(['in','income','دریافت','درآمد'].includes(t))return 'دریافت'}
 if(k==='meetings'&&(x.done===true||x.done===1))return 'انجام شد';
 return 'نیاز به بررسی'
}
const normalizeDigits=s=>s.replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.includes(c)?'۰۱۲۳۴۵۶۷۸۹'.indexOf(c):'٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
function parseDate(v){if(typeof v==='number'&&v>0){const d=new Date(v<100000000000?v*1000:v);return Number.isFinite(+d)?dateKey(d):''}if(typeof v!=='string')return '';const iso=normalizeDigits(v.trim()).replaceAll('/','-').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return '';const [y,m,day]=iso.split('-').map(Number);if(y>=1900&&asDate(iso))return iso;if(y<1300||y>1599||m<1||m>12||day<1||day>31)return '';let start=dateKey(new Date(y+621,2,18,12));for(let i=0;i<8;i++){const p=dateParts(start);if(p.year===y&&p.month===1&&p.day===1){const candidate=addDays(start,(m<=7?(m-1)*31:186+(m-7)*30)+day-1),q=dateParts(candidate);return q.year===y&&q.month===m&&q.day===day?candidate:''}start=addDays(start,1)}return ''}
function slugHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function first(...values){return values.map(v=>text(v,450)).find(Boolean)||''}
function importPreview(p){if(!plain(p)||p.app!=='banagar'||![1,2].includes(p.v)||p.full!==1||!plain(p.data)||!['t','p','c','f','l'].every(k=>Array.isArray(p.data[k])))throw Error('فایل کامل پشتیبان سازگار نسخه ۱ یا ۲ انتخاب شود.');
 const records={},skipped=[];for(const [field,k] of Object.entries(mapping).filter(([field])=>Array.isArray(p.data[field]))){const mod=byId[k];for(const x of p.data[field].slice(0,10000)){if(!plain(x))continue;
 const title=first(...({t:[x.t,x.title],l:[x.sub,x.no],pf:[x.no,x.title],po:[x.it,x.no],f:[x.n,x.title],mt:[x.t,x.title],by:[x.name],dw:[x.title,x.code],ct:[x.title,x.no],circ:[x.title,x.no]}[field]||[x.n,x.title,x.name,x.t])).slice(0,240);if(!title)continue;
 const date=[x.iso,x.due,x.date,x.dt,x.deadline,field==='po'?x.eta:'',['t','mt','f'].includes(field)?x.d:''].map(parseDate).find(Boolean)||'';
 const owner=first(...({t:[x.o],p:[x.o],c:[x.ph],by:[x.tel,x.mob],pc:[x.ph,x.o],su:[x.ph,x.c],pf:[x.cust],l:[x.co],ct:[x.p2],po:[x.s,x.en],mt:[x.by],cmp:[x.ch],circ:[x.to]}[field]||[x.owner,x.assignee,x.contact,x.customer,x.tel,x.phone,x.mob,x.ph,x.by,x.code])).slice(0,240);
 const notes=[x.nt,x.note,x.notes,x.dim,x.remark,x.memo,field==='pr'?x.d:'',field==='ct'?x.txt:'',field==='circ'?x.body:'',field==='cmp'?x.d:'',field==='mt'?x.ag:'',field==='mt'?x.dec:'',field==='po'?x.no:'',field==='l'?x.date:'',field==='f'?x.d:'',field==='pf'?x.terms:''].map(v=>text(v,450)).filter((v,i,a)=>v&&v!==title&&a.indexOf(v)===i).join(' | ').slice(0,3000);
 const raw=({f:x.a,pr:x.p,pf:x.tot,po:x.a})[field]??x.amount??x.amt??x.price??0;
 const am=typeof raw==='number'?Math.abs(raw):typeof raw==='string'&&/^\d+(?:\.\d+)?$/.test(raw)?Number(raw):0;
 const signature=JSON.stringify([title,owner,date,notes,am]),ref=first(x.id,['pf','po','l','ct','circ'].includes(field)?x.no:''),source='banagar:'+field+':'+(ref.slice(0,180)||slugHash(signature)), r={id:'bn-'+slugHash(source),title,owner,date,time:typeof x.tm==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.tm)?x.tm:'',notes,status:inferStatus(k,x),amount:amountOK(am)?am:0,link:first(x.project,x.pid,x.customerId,field==='t'?x.p:'').slice(0,240),source};
 if(field==='t'&&r.link&&Array.isArray(p.data.p)){
 const match=p.data.p.find(item=>item&&item.id&&String(item.id)===r.link)
 if(match)r.extra={projectId:'bn-'+slugHash('banagar:p:'+r.link.slice(0,180))}
 }
 if(!validRecord(r,mod))continue;const list=records[k]||(records[k]=[]);if(!list.some(a=>a.source===source||a.id===r.id))list.push(r);
 }}
 for(const x of perf.migrate(p.data)){
 const k=x.k,title=text(x.title,240),owner=text(x.owner,240),extra=Object.fromEntries(Object.entries(x.extra).map(([k,v])=>[k,text(v,3000)])),notes=text(x.note,3000)
 const source='banagar:'+k+':'+(text(x.ref,180)||slugHash(JSON.stringify([title,owner,extra,notes])))
 const r={id:'bn-'+slugHash(source),source,title,owner,notes,date:parseDate(x.due),time:'',link:'',amount:amountOK(x.amount)?x.amount:0,status:byId[k].statuses.includes(x.status)?x.status:byId[k].statuses[0],extra}
 if(validRecord(r,byId[k])){const a=records[k]||(records[k]=[]);if(!a.some(t=>t.id===r.id))a.push(r)}
 }
 for(const [k,v] of Object.entries(p.data)){if(k==='sop')continue;if(Array.isArray(v)&&v.length&&!Object.hasOwn(mapping,k))skipped.push({key:k,count:v.length})}
 return {records,skipped,attachments:!!p.idb||Array.isArray(p.entries)}
}
function applyImport(state,preview,selected){ensure(state);let count=0;for(const k of selected){if(!Object.hasOwn(byId,k))continue;const list=state.ops.records[k]||(state.ops.records[k]=[]);for(const r of preview.records[k]||[]){if(validRecord(r,byId[k])&&!list.some(a=>a.id===r.id||a.source===r.source)&&list.length<10000){list.push({...r});count++}}}return count}
function registry(raw){if(!plain(raw)||raw.schema!==1||!Array.isArray(raw.ids)||!raw.ids.length||raw.ids.length>100||raw.ids.some(id=>!idOK(id))||new Set(raw.ids).size!==raw.ids.length||!raw.ids.includes(raw.active))return {schema:1,ids:['main'],active:'main'};return {schema:1,ids:[...raw.ids],active:raw.active}}
const stateKey=(base,id)=>id==='main'?base:base+'.'+id;
return {modules,byId,linkAction,plain,text,idOK,validRecord,validOps,ensure,freshOps,rows,allRecords,closed,summary,asDate,today,addDays,dateParts,days,moveDate,dateLabel,monthLabel,importPreview,applyImport,registry,stateKey};
});
