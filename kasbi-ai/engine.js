(function(root,factory){const e=factory();if(typeof module!=='undefined'&&module.exports)module.exports=e;root.KasbiEngine=e})(typeof globalThis!=='undefined'?globalThis:this,function(){
const catalogs={
 'خدمات حرفه‌ای':[['توسعه مشتری','بازاریابی، جلسه و پیشنهاد'],['اجرای خدمات','تحویل کار و کنترل کیفیت'],['پشتیبانی و ارتباط','پیگیری رضایت و تمدید']],
 'فروش و بازرگانی':[['فروش و مشتریان','سرنخ تا سفارش'],['تأمین و انبار','موجودی و خرید'],['ارسال و پشتیبانی','تحویل و خدمات پس از فروش']],
 'ساخت‌وساز و تولید':[['مهندسی و برنامه‌ریزی','برآورد و مشخصات'],['عملیات و تولید','زمان‌بندی و اجرا'],['کنترل کیفیت و تأمین','تأیید مواد و تحویل']],
 'آموزش و محتوا':[['طراحی آموزش','برنامه و محتوا'],['ثبت‌نام و ارتباط','جذب و خدمات فراگیر'],['ارائه و ارزیابی','برگزاری و سنجش']],
 'فناوری و استارتاپ':[['محصول و توسعه','نیازسنجی، طراحی و انتشار'],['رشد و فروش','جذب و نگهداشت مشتری'],['پشتیبانی و عملیات','پایداری و تجربه کاربر']],
 'سایر':[['بازاریابی و فروش','رشد و ارتباط با مشتری'],['عملیات','تحویل و کنترل کار'],['پشتیبانی','پیگیری و بهبود تجربه']]
};
const plans=[{id:'start',name:'آغاز',credit:50,limit:4,description:'برای کسب‌وکار کوچک و نظم اولیه',features:['فضاهای کاری محلی مستقل','چهار گردش کار فعال','چارت و هویت برند']},{id:'growth',name:'رشد',credit:150,limit:12,description:'برای تیم در حال توسعه',features:['هویت برند قابل ویرایش','۱۲ گردش کار فعال','گزارش عملکرد و کیف اعتبار']},{id:'pro',name:'سازمانی',credit:400,limit:50,description:'برای تیم‌های چندواحدی',features:['تا ۵۰ گردش کار فعال','ساختار قابل توسعه','صادرات اطلاعات و گزارش'] }];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
function roles(industry,size){const core=catalogs[industry]||catalogs['سایر'];return [{id:uid(),title:'مدیر کسب‌وکار',duty:'راهبری، اهداف و تأیید تصمیم‌ها',assignee:'',level:'lead'},...core.map(([title,duty])=>({id:uid(),title,duty,assignee:'',level:'unit'})),{id:uid(),title:'مالی و اداری',duty:'بودجه، دریافت و پرداخت، اسناد',assignee:'',level:'unit'},...(size==='بیش از ۵۰ نفر'?[{id:uid(),title:'منابع انسانی',duty:'جذب، آموزش و ارزیابی',assignee:'',level:'unit'}]:[]) ]}
function flows(industry,selected){let list=[{title:'ورود مشتری تا تحویل',trigger:'ثبت درخواست مشتری',steps:['ثبت نیاز مشتری','بررسی و برآورد','تأیید مدیر','اجرا و تحویل','پیگیری رضایت']},{title:'درخواست داخلی و تأیید',trigger:'ثبت درخواست همکار',steps:['ثبت درخواست','بررسی مسئول واحد','تأیید یا بازگشت','پیگیری اقدام']},{title:'کنترل مالی ماهانه',trigger:'ابتدای ماه',steps:['جمع‌آوری اسناد','تطبیق دریافت و پرداخت','گزارش مالی','تأیید مدیر']}];if(industry==='ساخت‌وساز و تولید')list[0]={title:'سفارش تا تحویل پروژه',trigger:'ثبت سفارش پروژه',steps:['نیازسنجی','برآورد فنی','تأیید پیشنهاد','اجرا و کنترل کیفیت','تحویل']};if(industry==='فروش و بازرگانی')list[0]={title:'سرنخ تا ارسال سفارش',trigger:'ثبت سرنخ فروش',steps:['ثبت مشتری','پیشنهاد و پیش‌فاکتور','تأیید سفارش','آماده‌سازی و ارسال','پیگیری رضایت']};return list.filter((f,i)=>!selected||selected.includes(String(i))).map(f=>({...f,id:uid(),done:0,active:true}))}
const compare=(a,b)=>{let x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){let d=(x[i]||0)-(y[i]||0);if(d)return Math.sign(d)}return 0};
function initial(){return {schema:1,business:null,roles:[],flows:[],plan:'start',balance:50,ledger:[{id:uid(),label:'اعتبار آزمایشی اولیه',amount:50,date:new Date().toISOString()}]}}
function useCredit(state,amount,label){if(!Number.isSafeInteger(state.balance)||!Number.isSafeInteger(amount)||amount<=0||state.balance<amount)return false;state.balance-=amount;state.ledger.unshift({id:uid(),label,amount:-amount,date:new Date().toISOString()});return true}
function charge(state,amount){if(![50,100,300].includes(amount)||!Number.isSafeInteger(state.balance)||state.balance<0||state.balance>1000000-amount)return false;state.balance+=amount;state.ledger.unshift({id:uid(),label:'شارژ آزمایشی',amount,date:new Date().toISOString()});return true}
const isText=(v,max=160)=>typeof v==='string'&&v.length<=max;
const isId=v=>typeof v==='string'&&/^[a-z0-9_-]{1,80}$/i.test(v);
const isHex=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
const isDate=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const safeImage=v=>typeof v==='string'&&v.length<=1400000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
const safeAudio=v=>typeof v==='string'&&v.length<=1000000&&/^data:audio\/(webm|ogg|mp4|mpeg|wav)(;codecs=[a-zA-Z0-9._-]+)?;base64,[A-Za-z0-9+/=]+$/.test(v);
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const clone=v=>JSON.parse(JSON.stringify(v));
function contrastText(hex){if(!isHex(hex))return '#ffffff';let rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));let l=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];return (l+.05)/.05>=1.05/(l+.05)?'#000000':'#ffffff'}
function validateState(x,{allowEmpty=false}={}) {
 if(!plain(x)||x.schema!==1||!plans.some(p=>p.id===x.plan)||!Number.isSafeInteger(x.balance)||x.balance<0||x.balance>1000000)return false;
 if(x.business===null){if(!allowEmpty)return false;}else{
  let b=x.business;if(!plain(b)||!isText(b.name)||!b.name.trim()||!isText(b.industry)||!isText(b.size)||!isText(b.goal)||!isHex(b.primary)||!isHex(b.secondary)||!isText(b.symbol,8)||!isText(b.brandNotes,4000)||typeof b.logo!=='string'||(b.logo&&!safeImage(b.logo)))return false;
 }
 if(!Array.isArray(x.roles)||x.roles.length>1000||!x.roles.every(r=>plain(r)&&isId(r.id)&&isText(r.title)&&r.title.trim()&&isText(r.duty)&&isText(r.assignee)&&['lead','unit'].includes(r.level))||new Set(x.roles.map(r=>r.id)).size!==x.roles.length)return false;
 if(!Array.isArray(x.flows)||x.flows.length>1000||!x.flows.every(f=>plain(f)&&isId(f.id)&&isText(f.title)&&f.title.trim()&&isText(f.trigger)&&Array.isArray(f.steps)&&f.steps.length>=1&&f.steps.length<=20&&f.steps.every(s=>isText(s,2000)&&s.trim())&&Number.isInteger(f.done)&&f.done>=0&&f.done<=f.steps.length&&typeof f.active==='boolean')||new Set(x.flows.map(f=>f.id)).size!==x.flows.length)return false;
 if(x.flows.filter(f=>f.active).length>plans.find(p=>p.id===x.plan).limit)return false;
 if(!Array.isArray(x.ledger)||x.ledger.length>20000||!x.ledger.every(l=>plain(l)&&isId(l.id)&&isText(l.label,250)&&Number.isSafeInteger(l.amount)&&l.amount!==0&&isDate(l.date))||x.ledger.reduce((sum,l)=>sum+l.amount,0)!==x.balance)return false;
 if(x.comments!==undefined&&(!Array.isArray(x.comments)||!x.comments.every(c=>plain(c)&&isId(c.id)&&isText(c.target,80)&&isText(c.text,2000)&&isDate(c.date)&&typeof c.audio==='string'&&(!c.audio||safeAudio(c.audio)))))return false;
 if(x.actions!==undefined&&(!Array.isArray(x.actions)||!x.actions.every(a=>plain(a)&&isId(a.id)&&isText(a.title,2000)&&isText(a.owner)&&typeof a.done==='boolean'&&isId(a.commentId))))return false;
 if(x.docs!==undefined&&(!Array.isArray(x.docs)||!x.docs.every(d=>plain(d)&&isId(d.id)&&isText(d.title)&&isText(d.body,12000))))return false;
 if(x.launch!==undefined&&(!plain(x.launch)||!plain(x.launch.channels)||!isText(x.launch.copy,4000)||!isText(x.launch.url)))return false;
 return true
}
function extendState(x){const y=clone(x);y.comments=y.comments||[];y.actions=y.actions||[];y.docs=y.docs||[];y.launch=y.launch||{channels:{},copy:'',url:''};return y}
function normalizeTone(v){const n=Number(v);return Number.isFinite(n)?Math.round(Math.max(0,Math.min(100,n))):78}
function dashboard(s){const flows=s.flows||[],roles=s.roles||[],actions=s.actions||[];const allSteps=flows.reduce((n,f)=>n+f.steps.length,0),doneSteps=flows.reduce((n,f)=>n+Math.min(f.steps.length,Math.max(0,f.done)),0),assigned=roles.filter(r=>r.assignee.trim()).length;return {flows:flows.length,active:flows.filter(f=>f.active&&f.done<f.steps.length).length,completed:flows.filter(f=>f.done===f.steps.length).length,roles:roles.length,assigned,unassigned:roles.length-assigned,actions:actions.length,openActions:actions.filter(a=>!a.done).length,allSteps,doneSteps,percent:allSteps?Math.round(doneSteps/allSteps*100):0}}
function devicePlatform(ua='',platform='',touch=0){return /Android/i.test(ua)?'android':(/iPhone|iPad|iPod/i.test(ua)||(/Mac/i.test(platform)&&Number(touch)>1))?'ios':'windows'}
function installMode(selected,current,hasPrompt,installed){if(selected!==current)return 'other';if(installed)return 'installed';return hasPrompt&&selected!=='ios'?'prompt':'manual'}
return {devicePlatform,installMode,dashboard,normalizeTone,catalogs,plans,uid,roles,flows,compare,initial,useCredit,charge,contrastText,validateState,extendState,clone,safeImage,safeAudio};
});
