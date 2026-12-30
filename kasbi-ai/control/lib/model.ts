import {z} from 'zod'
export const states=['در حال انجام','در حال تست','انجام شده','برنامه‌ریزی','خطا']
export const priorities=['فوری','بالا','متوسط','پایین']
export const types=['کار','نیاز','امکان','پلاگین','تم','تست','خطا','تغییر','مشترک']
export const systems=['هادی و جارویس','اتصال گوشی و ویندوز','به‌روزرسانی درون‌برنامه‌ای','پشتیبان‌گیری','کتابخانه مرکزی پروژه']
export const channels=['برنامه‌ریزی','در توسعه','آزمایشی','منتشر شده','متوقف','مرجع']
export const platforms=['ثبت نشده','در انتظار تست','آزمایشی','منتشر شده','متوقف']
const str=z.string().max(4000),short=z.string().max(160),id=z.string().regex(/^[a-zA-Z0-9_-]{1,60}$/),url=z.string().refine(x=>!x||safeUrl(x))
export function safeUrl(s:string){try{let u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.password&&!u.username&&!u.search&&!u.hash}catch{return false}}
const unique=(xs:{id:string}[])=>xs.length===new Set(xs.map(x=>x.id)).size
export const schema=z.object({
 name:short.min(1),industry:short,goal:str,theme:z.enum(['night','light','purple']),current:short,
 versions:z.array(z.object({id:short.regex(/^\d+(\.\d+){1,3}$/),status:z.enum(channels as [string,...string[]]),notes:str,date:short,pwa:z.enum(platforms as [string,...string[]]),apk:z.enum(platforms as [string,...string[]]),pwaUrl:url,apkUrl:url,features:str,plugins:str,skin:str})).min(1).refine(unique),
 items:z.array(z.object({id,title:short.min(1),type:z.enum(types as [string,...string[]]),version:short,status:z.enum(states as [string,...string[]]),priority:z.enum(priorities as [string,...string[]]),notes:str,owner:short,date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),sample:z.boolean()})).refine(unique),
 links:z.array(z.object({id:short,status:short,address:url,notes:str,at:short})).refine(unique),
 files:z.array(z.object({id:z.string().uuid(),name:z.string().max(300),size:z.number().int().positive().max(8000000000000),group:short,date:short})).refine(unique),
 log:z.array(z.object({at:short,title:str})),auto:z.boolean()
}).refine(x=>x.versions.some(v=>v.id===x.current)&&x.items.every(t=>x.versions.some(v=>v.id===t.version)))
export type Project=z.infer<typeof schema>
export type Item=Project['items'][number]
export type Version=Project['versions'][number]
export const iso=(offset=0)=>new Date(Date.now()+12600000+offset*86400000).toISOString().slice(0,10)
export function version(id:string,status=channels[0],notes='',features='',plugins='',skin='',pwa=platforms[0],date=''):Version{return {id,status,notes,features,plugins,skin,pwa,date,apk:platforms[0],pwaUrl:'',apkUrl:''}}
export function seed(key:string,name='کسبی'):Project{
 const k=key==='kasbi',b=key==='banagar',current=k?'1.5.0':b?'18.6.5':'1.0.0'
 const versions=k?[
 version('1.6.0',channels[0],'هدف بعدی پس از تأیید تست‌ها','مجوز سازمانی، همگام‌سازی عملیاتی','پل ویندوز، موتور صوتی','اتاق فرمان'),
 version(current,channels[2],'مهمان، داده‌های محلی و بدون ورود به حساب','اهداف و شاخص‌های عملکرد، کنترل پروژه، پیشنهاد فنی و تحلیل محلی','۳۷ افزونه و ۹ الگوی شغلی','۱۷ تم شامل نوآر و استودیو',platforms[2],'2026-12-30'),
 version('1.4.0',channels[5],'نسخه مهمان با ذخیره‌سازی محلی و بدون ورود به حساب','مرکز توسعه، مقایسه، ورود و خروج فایل، پایش اتصال و پشتیبان','۱۸ افزونه عملیاتی، ورود کاتالوگ بناگر، گردش کار و آرشیو','۱۵ تم دفتر کار و ۳ ظاهر مرکز توسعه',platforms[2],'2026-12-29'),
 version('1.3.0',channels[5],'سورس قبلی کسبی، اتاق فرمان با ۲۵ میانبر','اتاق فرمان، راهنمای تصویری، جست‌وجو، اقدامات روزانه','۱۸ افزونه عملیاتی','۱۵ تم با قالب Command',platforms[2],'2026-12-29'),
 version('1.0.3',channels[5],'نسخه آغازین تعریف کسب‌وکار','هویت برند، ساختار سازمانی، گردش کار','مدیریت محلی','روشن، تیره و تمرکز')]:
 b?[version(current,channels[2],'بر اساس version.json و README مخزن مستقل، تأیید نصب عمومی ثبت نشده است.','گفتار فارسی، اتصال خصوصی، دفتر متحرک، پیشنهاد فنی','CRM، فروش، پل اندروید، پشتیبان چرخشی','VIP و اتاق فرمان',platforms[1],'2026-12-27'),version('18.2.9',channels[5],'نسخه ثبت‌شده در version.json شاخه اصلی','گفت‌وگو با هادی و برنامه هفتگی','تحلیل محلی و اسناد','اتاق فرمان',platforms[0],'2026-12-22')]:[version(current,channels[1])]
 const rows=[
 'اتصال هادی و جارویس به هسته صوتی|0|3|0|بررسی گفت‌وگوی فارسی و توقف با یک میکروفن',
 'همگام‌سازی گوشی و ویندوز|1|5|0|پایداری بعد از راه‌اندازی مجدد و تأیید دو دستگاه',
 'خطای ۴۰۰ در ارتباط سرویس صوتی|4|6|0|گزارش مرجع بناگر، بازتولید در کسبی لازم است',
 'پشتیبان‌گیری خودکار هر ۴۸ ساعت|1|2|1|بررسی بازیابی فایل‌ها و داده‌ها پس از جایگزینی نسخه',
 'انتشار بسته امضاشده اندروید|3|0|1|بررسی امضا، به‌روزرسانی و حفظ داده‌های قبلی',
 'ورود کاتالوگ فروش از بناگر|2|3|1','به‌روزرسانی از داخل برنامه|1|5|1','نمای تاریک اتاق فرمان|2|4|2','ارتباط کتابخانه با پرونده مشتری|0|1|1','تأخیر تشخیص گفتار فارسی|4|6|1','مدیریت نسخه‌های محصول|2|2|2','مقایسه تغییرات و خروجی نسخه|2|2|1','اعلان پیگیری پیش‌فاکتور|0|3|2','مجوزهای دسترسی سازمانی|3|1|1','پیشنهاد فنی و برآورد مصالح|0|2|2','قالب شیشه‌ای راهنمای منو|2|4|3','مدیریت مخاطبان و مشتریان|2|3|2','ثبت اقدامات روزانه|2|3|2','انبار و لیست مصرفی|2|3|2','کنترل کیفیت و تحویل|1|5|2','ورود و بازیابی اسناد بزرگ|1|5|1','تأمین‌کنندگان و استعلام قیمت|2|3|2','کتابخانه نقشه‌ها و کاتالوگ‌ها|2|8|2','محدودیت حافظه دستگاه|4|6|2','آزمون نصب روی ویندوز|3|5|2','موتور جست‌وجوی فارسی|2|2|2','فرم نیازسنجی اولیه مشتری|2|8|2','دفتر کار متحرک|0|4|2','آزمون نصب روی اندروید|3|5|1','مستندات و قراردادهای فروش|2|8|2','گزارش عملکرد واحدها|0|0|2','پشتیبانی از چند کسب‌وکار|2|2|2','پیگیری کمپین‌های گروهی|0|3|2','ثبت نتیجه تست روی دستگاه ضعیف|3|5|2','بررسی سطح دسترسی تیم فروش|0|0|2','پرونده فنی مشتری|2|3|2'
 ]
 if(k)versions[1].pwaUrl='https://kasbi-ai.springbolt128.chatgpt.site/'
 const items=(!k&&!b?[]:b?rows.slice(0,22):rows).map((s,i)=>{
 const [title,st,tp,pr,notes='']=s.split('|')
 return {title,status:states[+st],type:types[+tp],priority:priorities[+pr],id:'r'+i,notes,version:current,owner:['تیم توسعه','کنترل کیفیت','تیم محصول'][i%3],date:iso(-([0,2,1,5,0,3,7,10,6,9,10,8,12,16,14,13,16,20,19,17,14,21,24,17,27,19,25,24,26,22,10,4,0,7,3,1][i])),sample:true}
 })
 return {name,industry:k?'فناوری و استارتاپ':b?'ساخت‌وساز و تولید':'سایر',goal:k?'یکپارچه‌سازی توسعه و آماده‌سازی عرضه':b?'مرجع اتوماسیون سازمانی و فروش':'',theme:'night',current,versions,items,auto:true,files:[],log:[],links:b?[]:systems.map((id,i)=>({id,status:['نیاز به تنظیم','نیاز به تنظیم','در تست','در تست','در تست','مرجع'][i],address:'',at:'',notes:['صدای فارسی و میکروفن در برنامه اصلی باید روی دستگاه بررسی شود.','آدرس سرویس ویندوز را بدون کلید ذخیره کنید. تأیید جفت‌سازی روی دستگاه انجام می‌شود.','دفتر کار ← نسخه ← بررسی به‌روزرسانی','هر دو روز هنگام استفاده از برنامه','فایل‌های ورودی، خروجی و اسناد','نسخه مرجع ۱۸.۶.۵ • برداشت دستی از مخزن'][i]}))}
}
