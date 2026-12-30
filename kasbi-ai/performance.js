(function(root){
'use strict';
const R=typeof module==='object'?require('./ref15.js'):root.KRef
const sources={manual:'ثبت دستی',done:'درصد تکمیل اقدامات',income:'دریافت‌ها',cost:'پرداخت‌ها',win:'درصد برد فرصت‌های مختومه',quote:'تعداد پیش‌فاکتور تأییدشده',physical:'میانگین پیشرفت پروژه‌ها'}
const modules=[
['objectives','اهداف و نتایج کلیدی · OKR','هدف','برنامه‌ریزی|فعال|محقق شد|متوقف'],
['metrics','شاخص‌های عملکرد · KPI','شاخص','پیش‌نویس|فعال|بایگانی'],
['risks','ریسک‌ها و موانع','ریسک','شناسایی|اقدام اصلاحی|رفع شد'],
['process','فرایندها و مسئولیت‌ها · RACI','فرایند','طراحی|اجرا|بازبینی|بایگانی'],
['sop','دستورالعمل اجرایی · SOP','دستورالعمل','پیش‌نویس|بازبینی|معتبر|بایگانی'],
['canvas','بوم کسب‌وکار و ارزش پیشنهادی','بوم','پیش‌نویس|فعال|بازبینی'],
['letters','مکاتبات و معرفی‌نامه','نامه','پیش‌نویس|وارده|صادره|بایگانی'],
['circular','بخشنامه و ابلاغ','بخشنامه','پیش‌نویس|ابلاغ|تأیید'],
['invest','پیشنهاد سرمایه‌گذاری','طرح','بررسی|مذاکره|تأیید|رد شده'],
['content','تقویم تولید محتوا','محتوا','ایده|تولید|بازبینی|انتشار'],
['reviews','بازبینی مدیریتی','بازبینی','باز|در جریان|انجام شد']
].map(([id,name,noun,s])=>({id,name,noun,title:'عنوان '+noun,owner:'مسئول',group:'راهبری',icon:'project',statuses:s.split('|'),...(id==='invest'?{money:'سرمایه پیشنهادی'}:{})}))
for(const [id,p] of Object.entries(R.MP))modules.push({id,name:p.n,noun:p.n,title:'عنوان '+p.n,owner:'مسئول',group:'تخصصی',icon:'box',quantity:p.q,statuses:p.s.map(x=>x[0])})
function number(v){const s=String(v??'').trim().replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[٬,]/g,'').replace(/٫/g,'.');return s&&Number.isFinite(+s)?+s:null}
const pct=n=>Math.min(100,Math.max(0,Math.round(n)))
function metric(s,m){
 const x=m.extra||{},k=x.measure||'manual',a=number(x.base)??0,b=number(x.target)
 const rows=id=>s.ops.disabled.includes(id)?[]:(s.ops.records[id]||[]).filter(r=>(!x.projectId||(id==='projects'?r.id:r.extra?.projectId)===x.projectId)&&(!x.start||r.date>=x.start)&&(!m.date||(r.date&&r.date<=m.date)))
 let v=number(x.actual)
 if(k==='income'||k==='cost'){const l=rows('finance').filter(r=>r.status===(k==='cost'?'پرداخت':'دریافت'));v=l.length?l.reduce((n,r)=>n+r.amount,0):null}
 if(k==='done'||k==='win'){const win=k==='win',l=rows(win?'leads':'tasks').filter(r=>win?['برنده','از دست رفته'].includes(r.status):r.status!=='لغو شد');v=l.length?100*l.filter(r=>r.status===(win?'برنده':'انجام شد')).length/l.length:null}
 if(k==='quote'){const l=rows('quotes');v=l.length?l.filter(r=>r.status==='تأیید').length:null}
 if(k==='physical'){const l=rows('projects').map(r=>number(r.extra?.physical)).filter(v=>v!==null);v=l.length?l.reduce((a,b)=>a+b,0)/l.length:null}
 return {value:v,progress:v===null||b===null||a===b?null:pct((v-a)/(b-a)*100)}
}
function project(r){const x=r.extra||{},p=number(x.planned),a=number(x.physical),c=number(x.spent),earned=a===null||!r.amount?null:r.amount*a/100;return {spi:a!==null&&p>0?a/p:null,cpi:earned!==null&&c>0?earned/c:null}}
function migrate(data){
 const rows=[],lab=data.k10?.lab||{}
 function add(k,x,title,owner,extra,note=''){if(title)rows.push({k,title,owner,extra,note,ref:x.id})}
 for(const x of (Array.isArray(lab.kpi)?lab.kpi:[]).slice(0,10000))if(x)add('metrics',x,x.n,x.o,{base:'0',target:String(x.tg??''),actual:String(x.ac??''),measure:'manual'})
 for(const x of (Array.isArray(data.sop)?data.sop:[]).slice(0,10000))if(x)add('sop',x,x.t,x.u,{code:x.no||''},Array.isArray(x.steps)?x.steps.map(s=>s?.t||s?.text||s).join('\n'):x.steps)
 for(const x of (Array.isArray(data.k10?.proc)?data.k10.proc:[]).slice(0,10000))if(x)add('process',x,x.n||x.t||x.name,x.own||x.o||x.owner,{input:x.inp||x.input,output:x.out||x.output,a:x.appr},[x.goal,x.kpi,x.risk,x.docs,x.d,x.desc].filter(v=>typeof v==='string').join(' · '))
 for(const x of (Array.isArray(lab.raci)?lab.raci:[]).slice(0,10000))if(x?.t&&x.r){
 const values=Object.fromEntries(['R','A','C','I'].map(k=>[k.toLowerCase(),Object.entries(x.r).filter(([,v])=>v===k).map(([role])=>role).join('، ')]))
 add('process',x,x.t,values.r,values,'RACI')
 }
 const cm=data.k12?.cm
 for(const m of (Array.isArray(cm?.mods)?cm.mods:[]).slice(0,150)){
 const k=Object.keys(R.MP).find(id=>String(m?.id).startsWith('cm_'+id+'_'))
 if(!k||!Array.isArray(cm.recs?.[m.id]))continue
 const def=R.MP[k]
 for(const r of cm.recs[m.id].slice(0,10000)){
 if(!r?.v)continue
 const extra=Object.fromEntries(def.f.map((f,i)=>['item'+i,r.v['f'+i]??'']))
 const stage=m.stages?.[r.st]?.n
 rows.push({k,title:extra.item0||def.n,extra,owner:r.by,ref:r.id,amount:number(r.q),status:def.s.some(a=>a[0]===stage)?stage:'نیاز به بررسی',due:extra['item'+def.f.findIndex(f=>f[1]==='date')]})
 }
 }
 for(const r of (Array.isArray(data.k12?.otd)?data.k12.otd:[]).slice(0,10000))if(r?.item){
 rows.push({k:'orders',title:r.item,ref:r.id||r.no,amount:number(r.amt),owner:r.cust,extra:{},note:[r.no,r.nt].filter(t=>typeof t==='string').join(' · '),status:'نیاز به بررسی',due:r.due})
 }
 const canvas=Object.fromEntries([...R.BMC,...R.VPC].map(([k])=>[k,lab.bmc?.[k]||lab.vpc?.[k]]).filter(([,v])=>typeof v==='string'&&v))
 if(Object.keys(canvas).length)add('canvas',{},'بوم مرجع بناگر','',canvas)
 return rows
}
const api={metric,project,modules,sources,migrate,number};if(typeof module==='object')module.exports=api;else root.KPerf=api
})(globalThis)
