// Source: raadh3722-dotcom/banagar.app bn-workflow30.js and bn-org-engine25.js
export const TYPES=Object.freeze({
  campaign:{label:'کمپین بازاریابی',route:'mkt',steps:['انتخاب مخاطبان مجاز و مدرک رضایت','انتخاب اصل کاتالوگ و متن پیشنهادی','تأیید مدیر','آماده‌سازی تک‌به‌تک بسته','ثبت ارسال واقعی و بازخورد']},
  lead:{label:'فروش و پیگیری مشتری',route:'sales',steps:['ثبت نیاز مشتری','بررسی مدارک و مشخصات','تأیید مدیر','پیگیری و ثبت نتیجه']},
  rfq:{label:'استعلام قیمت و وندور',route:'sales',steps:['انتخاب تأمین‌کننده','ثبت مشخصات و مقدار','تأیید مدیر','دریافت قیمت/شرایط و ثبت نتیجه']},
  specification:{label:'مشخصات فنی و مهندسی',route:'orgIntel25',steps:['ثبت نیاز و مرجع فنی','بازبینی سند و مشخصات','تأیید مدیر','ثبت نسخه تأییدشده و نتیجه']},
  execution:{label:'کارگاه و اجرای پروژه',route:'projects',steps:['تعیین پروژه و مسئول','ثبت پیش‌نیاز اجرایی','تأیید مدیر','ثبت پیشرفت و مستند نتیجه']},
  consortium:{label:'همکاری و کنسرسیوم',route:'org',steps:['شرح همکاری و شریک پیشنهادی','بررسی مسئولیت و مدارک','تأیید مدیر','ثبت توافق/عدم توافق']},
  office:{label:'اقدام اداری / گزارش ایراد',route:'tasks',steps:['شرح درخواست و مسئول','بررسی نظام‌نامه','تأیید مدیر','ثبت نتیجه و شواهد']}
});
const MAX_BYTES=40*1024*1024,MAX_PAGES=100,MAX_TEXT=24000,MAX_TOTAL=320000,MAX_RECORDS=120;
const arr=v=>Array.isArray(v)?v:[];
const clean=(v,n=240)=>String(v??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim().slice(0,n);
const norm=v=>clean(v,MAX_TEXT).normalize('NFKC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u200d]/g,' ').replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).toLowerCase().replace(/\s+/g,' ');
const tokens=v=>[...new Set(norm(v).match(/[\p{L}\p{N}]+/gu)||[])].filter(x=>x.length>1&&!['از','به','در','با','را','که','این','یک','برای','چه','است','شود','کن','من','هم','های','شده','هست'].includes(x)).slice(0,20);
function classify(v){
 const t=norm(v);let tags=[];
 const rules=[['sales',/فروش|پیش[ -]?فاکتور|استعلام|مشتری|crm|quote|invoice|customer/],['engineering',/مهندسی|نقشه|محاسبات|سازه|ابعاد|متراژ|technical|drawing/],['production',/تولید|کنترل کیفیت|انبار|مصالح|تامین|تأمین|production|quality/],['finance',/مالی|تسویه|پرداخت|مطالبات|بودجه|financial|payment/],['project',/پروژه|تحویل|حمل|نصب|زمان بندی|project|delivery/],['organization',/نظام نامه|نظامنامه|دستورالعمل|مسئول|واحد|فرایند|آیین نامه|سازمان|policy|procedure/]];
 for(const [id,re] of rules)if(re.test(t))tags.push(id);return tags
}

export {classify,norm};
